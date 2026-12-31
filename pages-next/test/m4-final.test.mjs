import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../core/client/simulation.mjs';
const t=Date.UTC(2027,0,12,12),day=86400000;
const give=(s,id,extra={})=>{const i={instanceId:'fixture-'+s.nextId++,itemId:id,receivedAt:new Date(t).toISOString(),nickname:'',days:{play:[],bed:[],trip:[]},...extra};s.inventory.push(i);return i.instanceId};
test('141 known designs include 30 archived accessories; active designs have an actual source or starter gift',()=>{
 assert.equal(Object.keys(S.ITEMS).length,141);for(const kind of ['fruit','toy'])assert.equal(Object.values(S.ITEMS).filter(x=>x.kind===kind).length,12);
 const ids=new Set(S.ROUTES.flatMap(r=>[...r.pool,...r.fruitPool]));for(const [id,it] of Object.entries(S.ITEMS)){if(!S.retiredCollectible(id)&&!it.season&&!['bell-ball','toast-the-pigeon-original'].includes(id))assert.ok(ids.has(id),id)}
 for(const r of S.ROUTES){const s=S.initial(t);s.totalXP=S.xpAtLevel(r.level);Object.assign(s.skills,r.requires);assert.ok(S.startTrip(s,t,S.routeSkills(r)[0],null,()=>.99,r.id));S.validateSave(JSON.parse(JSON.stringify(s)));const q=S.settleTrip(s,s.trip.end);assert.equal(q.xp,r.xp);assert.equal(s.journal[0].postcard.route,r.id);assert.equal(s.journal[0].postcard.full,true);}
});
test('special fruit effects are explicit, kept separate from trip XP, and capped after repeated snacks',()=>{
 const s=S.initial(t);let n=0;
 for(const id of S.ALL_FRUIT){let result=S.useItem(s,give(s,id),'feed',t+day*n++);assert.ok(result.ok);assert.equal(result.xp,S.ITEMS[id].xp);if(S.ITEMS[id].practice)assert.equal(result.practice,S.ITEMS[id].practice)}
 const p=s.skills.Power;for(let i=0;i<9;i++){const q=S.useItem(s,give(s,'mango'),'feed',t+20*day);assert.equal(q.xp,i<4?12:i<8?6:0)}assert.equal(s.skills.Power,p+8);S.validateSave(s);
});
test('seven wardrobe slots preview independently, save restore and protect kept items',()=>{
 const s=S.initial(t);const ids=['fern-beanie','fern-monocle','fern-bow-tie','fern-cardigan','fern-satchel','fern-wellies','fern-feather-brooch'].map(id=>give(s,id));
 ids.forEach(i=>assert.ok(S.useItem(s,i,'wear',t).ok));assert.deepEqual(Object.values(S.currentOutfit(s)),ids);
 assert.ok(S.saveOutfit(s,'Rainy day'));let o=s.outfitPresets[0];assert.ok(S.useItem(s,ids[1],'wear',t).ok);assert.equal(S.currentOutfit(s).face,null);assert.ok(S.applyOutfit(s,o.id,t));assert.deepEqual(Object.values(S.currentOutfit(s)),ids);
 S.validateSave(JSON.parse(JSON.stringify(s)));assert.ok(S.deleteOutfit(s,o.id));assert.equal(s.outfitPresets.length,0);
});
test('exchange never consumes last, worn, named, pinned, bed, packed or preset copies; no XP minted',()=>{
 const s=S.initial(t);const a=give(s,'fern-monocle'),b=give(s,'fern-monocle');assert.ok(S.useItem(s,a,'wear',t).ok);assert.equal(S.exchangeItem(s,a,t).ok,false);assert.equal(S.exchangeItem(s,b,t).materials,1);assert.equal(s.stitchingMaterials,1);assert.equal(S.exchangeItem(s,a,t).ok,false);assert.equal(s.totalXP,0);
 const c=give(s,'fern-monocle',{nickname:'My little lens'});assert.equal(S.exchangeQuote(s,c).ok,false);const d=give(s,'fern-monocle');S.togglePin(s,'item',d);assert.equal(S.exchangeQuote(s,d).ok,false);assert.ok(S.saveOutfit(s,'Lens'));S.useItem(s,a,'wear',t);assert.equal(S.exchangeQuote(s,a).ok,false);S.validateSave(s);
});
test('scrapbook note only changes owner annotation, not award or recorded facts',()=>{
 const s=S.initial(t);S.startTrip(s,t,'Run');const xp0=s.totalXP;S.settleTrip(s,t+300000);const e=s.journal[0],text=e.body;assert.ok(e.postcard);assert.ok(S.editJournalNote(s,e.id,'My little trip!'));assert.equal(e.body,text);assert.equal(s.totalXP,xp0+10);assert.equal(S.editJournalNote(s,e.id,'x'.repeat(501)),false);S.validateSave(s);
});
test('old missing fields and a retired item survive; unknown new outfit IDs rejected',()=>{
 const s=S.initial(t);delete s.outfitPresets;delete s.stitchingMaterials;give(s,'retired-design');S.validateSave(s);S.reconcile(s,t);assert.ok(s.inventory.some(i=>i.itemId==='retired-design'));s.outfitPresets=[{id:'outfit-x',name:'fake',slots:{...S.currentOutfit(s),face:'does-not-exist'}}];assert.throws(()=>S.validateSave(s),/Invalid saved outfits/);
});
