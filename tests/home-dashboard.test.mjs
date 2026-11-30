import test from 'node:test';
import assert from 'node:assert/strict';
import {buildHomeDashboard} from '../lib/dashboard.mjs';
import {createSettingsStore} from '../lib/settings.mjs';
import {homeDashboardCss} from '../lib/appearance.mjs';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const at=(y,m,d,h=12)=>new Date(y,m-1,d,h).getTime();
const row=(timestampMs,model='model-a',outputTokens=100)=>({timestampMs,model,outputTokens,inputTokens:20,cacheReadTokens:30,status:'success',costUsd:null});
test('home periods exclude future/invalid rows and use local midnight for today',()=>{
 const now=at(2026,11,27),rows=[row(at(2026,11,27,0)),row(at(2026,11,26)),row(at(2026,10,28)),row(at(2026,10,29)),row(now+1),row(NaN)];
 assert.equal(buildHomeDashboard(rows,'today',now).summary.requests.length,1);
 assert.equal(buildHomeDashboard(rows,'30d',now).summary.requests.length,3);
 assert.equal(buildHomeDashboard(rows,'all',now).summary.requests.length,4);
 assert.equal(buildHomeDashboard(rows,'30d',now).activeDays,3);
});
test('heatmap contains 182 real calendar days without fabricated activity',()=>{
 const now=at(2026,11,27),rows=[row(now),row(now),row(at(2026,5,29)),row(at(2026,5,30))];
 const model=buildHomeDashboard(rows,'all',now);
 assert.equal(model.cells.length,182);assert.equal(model.cells[0].date,'2026-05-30');assert.equal(model.cells.at(-1).date,'2026-11-27');
 assert.equal(model.cells.at(-1).requests,2);assert.equal(model.cells.at(-1).tokens,300);
 assert.equal(model.cells.filter(c=>c.requests).length,2);assert.equal(model.cells.filter(c=>!c.requests).every(c=>c.level===0),true);
 assert.equal(new Set(model.cells.map(c=>c.date)).size,182);
});
test('model bars use recorded token share and books use output tokens only',()=>{
 const now=at(2026,11,27),rows=[row(now,'a',100000),row(now,'b',200),row(now,'c',100),row(now,'d',100),row(now,'e',100)];
 const m=buildHomeDashboard(rows,'30d',now);
 assert.equal(m.books,1.005);assert.equal(m.summary.tokens,100750);assert.equal(m.models.length,4);assert.equal(m.models.at(-1).id,'__other__');assert.equal(m.models.at(-1).tokens,300);
 assert.ok(Math.abs(m.models.reduce((n,m)=>n+m.share,0)-100)<1e-9);assert.equal(m.summary.cost,null);
 const empty=buildHomeDashboard([],'30d',now);assert.equal(empty.models.length,0);assert.equal(empty.activeDays,0);assert.equal(empty.books,0);
});
test('calendar remains consecutive through DST transitions',()=>{
 const previous=process.env.TZ;process.env.TZ='America/New_York';
 try {const m=buildHomeDashboard([row(at(2026,11,1))],'30d',at(2026,11,8));assert.equal(new Set(m.cells.map(c=>c.date)).size,182);assert.equal(m.cells.find(c=>c.date==='2026-11-01').requests,1);assert.equal(m.cells.at(-1).date,'2026-11-08');}
 finally {if(previous===undefined)delete process.env.TZ;else process.env.TZ=previous;}
});
test('home is independent of palette and keeps local-only/language/proxy settings',()=>{
 const dir=mkdtempSync(join(tmpdir(),'agy-home-'));
 try {const store=createSettingsStore(dir);store.set({appearanceHome:true,appearanceTheme:'native',language:'zh-CN',hostLanguage:'en',proxyEnabled:true,proxyUrl:'http://127.0.0.1:7890'});const next=createSettingsStore(dir).get();assert.equal(next.appearanceHome,true);assert.equal(next.appearanceTheme,'native');assert.equal(next.localStatsOnly,true);assert.equal(next.overviewQuota,false);assert.equal(next.hostLanguage,'en');assert.equal(next.proxyEnabled,true);assert.equal(store.set({appearanceHome:false}).appearanceHome,false);assert.match(homeDashboardCss(),/prefers-reduced-motion/);assert.match(homeDashboardCss(),/@container/);}
 finally{rmSync(dir,{recursive:true,force:true});}
});
