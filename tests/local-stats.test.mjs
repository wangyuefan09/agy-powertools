import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import { createSettingsStore, sanitizeImportedSettings, SETTINGS_EXPORT_FORMAT } from '../lib/settings.mjs';

test('local-only profile survives legacy settings, attempted feature enabling, reset and corrupt settings', () => {
  const dir = mkdtempSync(join(tmpdir(), 'agy-local-stats-'));
  try {
    const forbidden = ['multiAccount', 'autoSwitchAccount', 'overviewQuota', 'overviewCodexQuota', 'composerQuota', 'composerQuotaHalo', 'autoCheckUpdates', 'autoInstallUpdates'];
    const legacy = Object.fromEntries(forbidden.map(key => [key, true]));
    writeFileSync(join(dir, 'settings.json'), JSON.stringify({ ...legacy, overviewRange: 'weeklyQuota' }));
    const store = createSettingsStore(dir);
    for (const result of [store.get(), store.set(legacy), store.reset()]) {
      assert.equal(result.localStatsOnly, true);
      for (const key of forbidden) assert.equal(result[key], false, key);
      assert.equal(result.overviewRange, 'today');
      assert.equal(result.contextRing, true);
      assert.equal(result.speedStats, true);
    }
    const imported = sanitizeImportedSettings({ format: SETTINGS_EXPORT_FORMAT, schemaVersion: 1, settings: { localStatsOnly: false, compact: false } });
    assert.ok(imported.skippedKeys.includes('localStatsOnly'));
    assert.equal(store.set(imported.patch).localStatsOnly, true);
    writeFileSync(join(dir, 'settings.json'), '{broken');
    assert.equal(store.get().localStatsOnly, true);
    assert.equal(store.get().autoCheckUpdates, false);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('local-only adapter refuses login before touching the native auth service', async () => {
  let reads = 0;
  const context = vm.createContext({ document: { querySelector() { reads++; throw new Error('native auth must not be accessed'); } } });
  vm.runInContext(readFileSync(new URL('../lib/native-client.js', import.meta.url), 'utf8'), context);
  reads = 0;
  await assert.rejects(context.__agyNativeAdapter.startAccountLogin(), /本地统计模式/);
  assert.equal(reads, 0);
});


test('local-only adapter also blocks new auth-code login paths and excludes cloud quota adapters', async () => {
  let reads=0;
  const context=vm.createContext({document:{querySelector(){reads++;throw new Error('auth must not be accessed');}}});
  vm.runInContext(readFileSync(new URL('../lib/native-client.js',import.meta.url),'utf8'),context);
  reads=0;
  await assert.rejects(context.__agyNativeAdapter.switchAccountLoginToAuthCode({openBrowser:true}),/本地统计模式/);
  await assert.rejects(context.__agyNativeAdapter.submitAccountLoginAuthCode('fixture-code'),/本地统计模式/);
  assert.equal(await context.__agyNativeAdapter.cancelAccountLogin(),false);
  assert.equal(reads,0);
  assert.equal(context.__agyNativeAdapter.cloudCodeService,undefined);
  assert.equal(context.__agyNativeAdapter.retrieveUserQuotaSummary,undefined);
});


test('local profile keeps telemetry and new external wakeup hook disabled', () => {
  const hooks=JSON.parse(readFileSync(new URL('../hooks.json',import.meta.url),'utf8'));
  assert.equal(hooks['agy-powertools-telemetry'].enabled,false);
  assert.equal(hooks['agy-powertools/external-wakeup'].enabled,false);
});
