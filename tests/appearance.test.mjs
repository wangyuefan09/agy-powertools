import test from 'node:test';
import assert from 'node:assert/strict';
import { appearanceCss, createAppearanceController } from '../lib/appearance.mjs';
import { createSettingsStore, exportSettingsPayload, sanitizeImportedSettings } from '../lib/settings.mjs';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function fixture() {
  const attrs = new Map();
  let writes = 0;
  const style = { dataset: {}, removed: false, set textContent(value) { this.text = value; writes++; }, get textContent() { return this.text; }, remove() { this.removed = true; } };
  const document = { createElement: () => style, head: { append() {} }, documentElement: { setAttribute: (k,v) => attrs.set(k,v), removeAttribute: k => attrs.delete(k), toggleAttribute: (k,v) => v ? attrs.set(k,'') : attrs.delete(k) } };
  return { document, attrs, style, writes: () => writes };
}

test('appearance switches palettes, avoids repeated style writes, and restores native appearance on disable or dispose', () => {
  const f = fixture(), c = createAppearanceController(f.document);
  const settings = { enabled: true, appearanceTheme: 'cool', appearanceAccent: 'blue', appearanceMotion: true };
  c.apply(settings);
  assert.equal(f.attrs.get('data-agy-appearance-mode'), 'light');
  assert.equal(f.attrs.has('data-agy-appearance-motion'), true);
  const writes = f.writes();
  c.apply(settings); assert.equal(f.writes(), writes);
  c.apply({ ...settings, appearanceTheme: 'midnight', appearanceMotion: false });
  assert.equal(f.attrs.get('data-agy-appearance-mode'), 'dark');
  assert.equal(f.attrs.has('data-agy-appearance-motion'), false);
  c.apply({ ...settings, enabled: false });
  assert.equal(f.attrs.size, 0); assert.equal(f.style.textContent, '');
  c.apply({ ...settings, appearanceTheme: 'native' });
  assert.equal(f.attrs.size, 0);
  c.apply(settings); c.dispose();
  assert.equal(f.attrs.size, 0); assert.equal(f.style.removed, true);
  c.apply(settings); assert.equal(f.attrs.size, 0);
});

test('all themes have readable text and accent contrast in both light and dark palettes', () => {
  const luminance = hex => hex.slice(1).match(/../g).map(v => parseInt(v,16)/255).map(v => v<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4).reduce((n,v,i) => n+v*[.2126,.7152,.0722][i],0);
  const contrast = (a,b) => (Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
  for (const theme of ['cool','paper','midnight','charcoal']) for (const accent of ['blue','iris','jade','amber','graphite']) {
    const css = appearanceCss(theme,accent);
    const value = key => css.match(new RegExp(`--${key}:(#[0-9a-f]{6})!important`))[1];
    assert.ok(contrast(value('foreground'),value('background'))>=7, theme);
    assert.ok(contrast(value('muted-foreground'),value('background'))>=4.5, theme);
    assert.ok(contrast(value('primary'),value('primary-foreground'))>=4.5, theme+':'+accent);
  }
  assert.equal(appearanceCss('native'), '');
});

test('appearance preferences persist and export independently of language, proxy and local-only protections', () => {
  const dir = mkdtempSync(join(tmpdir(),'agy-appearance-'));
  try {
    const store = createSettingsStore(dir);
    store.set({ appearanceTheme: 'paper', appearanceAccent: 'iris', appearanceMotion: false, language: 'zh-CN', hostLanguage: 'en', proxyEnabled: true, proxyUrl: 'http://127.0.0.1:7890' });
    const reopened = createSettingsStore(dir).get();
    assert.equal(reopened.appearanceTheme,'paper'); assert.equal(reopened.hostLanguage,'en'); assert.equal(reopened.proxyEnabled,true); assert.equal(reopened.localStatsOnly,true);
    const restored = store.set(sanitizeImportedSettings(exportSettingsPayload(reopened)).patch);
    assert.equal(restored.appearanceAccent,'iris'); assert.equal(restored.appearanceMotion,false);
    assert.throws(() => store.set({ appearanceTheme: 'unknown' }), /设置/);
    assert.throws(() => store.set({ appearanceAccent: 'red;display:none' }), /设置/);
    assert.equal(store.reset().appearanceTheme,'native');
  } finally { rmSync(dir,{recursive:true,force:true}); }
});
