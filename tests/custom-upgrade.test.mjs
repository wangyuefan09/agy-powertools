import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {DEFAULT_SETTINGS,createSettingsStore} from '../lib/settings.mjs';
import {nativeSource} from '../lib/native-host.mjs';
import {installPlugin} from '../lib/lifecycle.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));

test('merged 2.20.20 full renderer compiles with custom home, independent languages and compatibility diagnostics',()=>{
  const dir=mkdtempSync(join(tmpdir(),'agy-custom-bundle-'));
  try{
    const source=nativeSource('http://127.0.0.1:1234',[],{dataDir:dir,settingsObj:{...DEFAULT_SETTINGS,hostLanguage:'en',language:'zh-CN'}});
    assert.doesNotThrow(()=>new vm.Script(source));
    assert.ok(source.includes('globalThis.__agyDashboard={buildHomeDashboard,modelIdentity,modelDisplayName,'));
    assert.ok(source.includes('native.compatBlocked'));
    assert.ok(source.includes('createAppearanceController'));
    assert.ok(source.includes('createReasoningSliderController'));
    assert.ok(source.includes("renderRoot('home-dashboard', layout, greeting, greeting, ()=>h(panels.HomeDashboard)"));
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test('custom install in isolated home preserves another plugin and chats, restores custom settings and verifies installed bytes',async()=>{
  const home=mkdtempSync(join(tmpdir(),'agy-custom-install-'));
  try{
    const config=join(home,'.gemini/config'),data=join(home,'.gemini/antigravity/plugin_data/agy-powertools'),brain=join(home,'.gemini/antigravity/brain/fixture');
    mkdirSync(config,{recursive:true});mkdirSync(data,{recursive:true});mkdirSync(brain,{recursive:true});
    writeFileSync(join(config,'config.json'),JSON.stringify({plugins:{other:{enabled:true}}}));
    writeFileSync(join(brain,'transcript.jsonl'),'fixture-chat');
    writeFileSync(join(data,'settings.json'),JSON.stringify({proxyEnabled:true,proxyUrl:'http://127.0.0.1:7890',language:'zh-CN',hostLanguage:'en',localStatsOnly:true,appearanceHome:true,appearanceReasoningSlider:true}));
    await installPlugin({source:root,home,stop:async()=>{}});
    const installed=join(config,'plugins/agy-powertools'),receipt=JSON.parse(readFileSync(join(installed,'.agy-install.json'),'utf8'));
    assert.equal(receipt.version,'2.20.20');
    for(const file of receipt.files)assert.equal(createHash('sha256').update(readFileSync(join(installed,file.path))).digest('hex'),file.sha256,file.path);
    assert.deepEqual(JSON.parse(readFileSync(join(config,'config.json'),'utf8')).plugins.other,{enabled:true});
    assert.equal(readFileSync(join(brain,'transcript.jsonl'),'utf8'),'fixture-chat');
    const settings=createSettingsStore(data).get();
    assert.equal(settings.localStatsOnly,true);assert.equal(settings.appearanceHome,true);assert.equal(settings.appearanceReasoningSlider,true);assert.equal(settings.hostLanguage,'en');assert.equal(settings.proxyUrl,'http://127.0.0.1:7890');
    assert.equal(settings.multiAccount,false);assert.equal(settings.composerQuota,false);assert.equal(settings.autoInstallUpdates,false);
  }finally{rmSync(home,{recursive:true,force:true});}
});
