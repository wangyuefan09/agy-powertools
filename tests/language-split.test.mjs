import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import { createSettingsStore, normalizeSettings, exportSettingsPayload, sanitizeImportedSettings } from '../lib/settings.mjs';
import { nativeSource, swarmI18nSource } from '../lib/native-host.mjs';
import { getLocalePack } from '../lib/locales/index.mjs';

test('language preferences persist separately, migrate old combined settings, and round-trip exports', () => {
  const dir = mkdtempSync(join(tmpdir(), 'agy-language-split-'));
  try {
    const store = createSettingsStore(dir);
    assert.equal(normalizeSettings({ language: 'ja' }).hostLanguage, 'ja');
    assert.equal(normalizeSettings({ language: 'zh-CN', hostLanguage: 'en' }).hostLanguage, 'en');
    store.set({ language: 'zh-CN', hostLanguage: 'en' });
    store.set({ language: 'fr' });
    assert.equal(store.get().hostLanguage, 'en');
    store.set({ hostLanguage: 'ja' });
    assert.equal(store.get().language, 'fr');
    assert.equal(createSettingsStore(dir).get().hostLanguage, 'ja');
    assert.throws(() => store.set({ hostLanguage: 'unsupported' }), /设置/);
    const imported = sanitizeImportedSettings(exportSettingsPayload(store.get()));
    assert.equal(imported.patch.language, 'fr');
    assert.equal(imported.patch.hostLanguage, 'ja');
    const source = nativeSource('https://127.0.0.1:1234', [], { dataDir: dir, settingsObj: store.get() });
    assert.match(source, /globalThis\.__agyHostLocalePack=\{"lang":"ja"/);
    const swarm = swarmI18nSource(store.get(), { dataDir: dir });
    assert.match(swarm, /"hostLanguage":"ja"/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('native DOM and panel controls use independent locale dictionaries and restore English without changing panel language', () => {
  const parent = { closest: () => null };
  const node = { nodeType: 3, nodeValue: 'Settings', parentElement: parent, isConnected: true };
  const document = { nodeType: 9, createTreeWalker() { let done = false; return { nextNode() { if (done) return null; done = true; return node; } }; }, querySelectorAll: () => [] };
  const context = vm.createContext({ document, NodeFilter: { SHOW_TEXT: 4 }, MutationObserver: class { observe() {} disconnect() {} },
    __agyInitialSettings: { language: 'fr', hostLanguage: 'ja' }, __agyLocalePack: getLocalePack('fr'), __agyHostLocalePack: getLocalePack('ja'),
    __agyCustomI18n: [['Settings', 'PANEL-FR']], __agyHostCustomI18n: [['Settings', 'HOST-JA']] });
  vm.runInContext(readFileSync('lib/native-i18n.js', 'utf8'), context);
  assert.equal(node.nodeValue, 'HOST-JA');
  assert.equal(context.__agyI18n.t('Settings', 'fr'), 'PANEL-FR');
  context.__agyLocalization.apply('en', false);
  assert.equal(node.nodeValue, 'Settings');
  assert.equal(context.__agyI18n.t('Settings', 'fr'), 'PANEL-FR');
  assert.equal(context.__agyLocalization.language, 'en');
  context.__agyLocalization.dispose();
});
