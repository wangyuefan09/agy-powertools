import test from 'node:test';
import assert from 'node:assert/strict';
import {nativeReasoningChoices} from '../lib/reasoning-slider.mjs';
import {createSettingsStore} from '../lib/settings.mjs';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const label=(effort,{selected=false,disabled=false,ariaDisabled=false,missing=false}={})=>{
 const button={getAttribute:key=>key==='aria-checked'?String(selected):key==='aria-disabled'?String(ariaDisabled):null,hasAttribute:key=>key==='data-disabled'&&disabled};
 return {dataset:{effort},textContent:effort==='xhigh'?'Extra':effort,closest:()=>missing?null:button};
};
test('slider reads native ordering, labels and selected state instead of assuming levels',()=>{
 const labels=[label('auto'),label('low'),label('medium',{selected:true}),label('xhigh')];
 const choices=nativeReasoningChoices({querySelectorAll:()=>labels});
 assert.deepEqual(choices.map(c=>c.value),['auto','low','medium','xhigh']);
 assert.equal(choices[3].label,'Extra');assert.equal(choices[2].selected,true);assert.equal(choices[0].selected,false);
 assert.equal(choices[2].button,labels[2].closest());
});
test('unsupported and disabled native levels are not exposed by the slider',()=>{
 const choices=nativeReasoningChoices({querySelectorAll:()=>[label('low',{disabled:true}),label('medium',{ariaDisabled:true}),label('high',{missing:true}),label(''),label('max',{selected:true})]});
 assert.deepEqual(choices.map(c=>c.value),['max']);
 assert.deepEqual(nativeReasoningChoices({querySelectorAll:()=>[]}),[]);
});
test('slider preference is independent and preserves local-only, proxy and language settings',()=>{
 const dir=mkdtempSync(join(tmpdir(),'agy-slider-'));
 try{const store=createSettingsStore(dir);assert.equal(store.get().appearanceReasoningSlider,false);store.set({appearanceReasoningSlider:true,appearanceTheme:'native',appearanceHome:true,language:'zh-CN',hostLanguage:'en',proxyEnabled:true,proxyUrl:'http://127.0.0.1:7890'});const next=createSettingsStore(dir).get();assert.equal(next.appearanceReasoningSlider,true);assert.equal(next.appearanceTheme,'native');assert.equal(next.appearanceHome,true);assert.equal(next.localStatsOnly,true);assert.equal(next.multiAccount,false);assert.equal(next.hostLanguage,'en');assert.equal(next.proxyEnabled,true);assert.throws(()=>store.set({appearanceReasoningSlider:'yes'}));assert.equal(store.set({appearanceReasoningSlider:false}).appearanceReasoningSlider,false);}
 finally{rmSync(dir,{recursive:true,force:true});}
});
