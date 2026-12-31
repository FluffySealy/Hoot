import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../core/client/simulation.mjs';
import {outfitTheme,themeProgress,wornTheme} from '../frontend-reviewed/outfit-versions.mjs';
const t=Date.UTC(2027,0,1,12);
const item=(s,id)=>({instanceId:'fixture-'+s.nextId++,itemId:id,receivedAt:new Date(t).toISOString(),nickname:'',days:{play:[],bed:[],trip:[]}});
const ready=r=>{const s=S.initial(t);s.totalXP=S.xpAtLevel(r.level);Object.assign(s.skills,r.requires);return s};
test('all permanent outfits have four meaningful pieces; archived items are preserved but not needed',()=>{
 for(const name of ['fern','blackberry','marigold','kingfisher','midnight','aurora']){
 const theme=outfitTheme(name),s=S.initial(t);assert.deepEqual(theme.itemIds,['beanie','cardigan','wellies','satchel'].map(x=>name+'-'+x));
 s.inventory.push(item(s,name+'-monocle'),item(s,name+'-wizard-hat'));
 assert.equal(themeProgress(s,theme).owned,0);assert.equal(S.retiredCollectible(name+'-wizard-hat'),true);
 s.inventory.push(...theme.itemIds.map(id=>item(s,id)));assert.equal(themeProgress(s,theme).owned,4);S.validateSave(s);
 }
});
test('all full journeys award snacks, zero or one unique keepsake, and never promote exhausted rarity',()=>{
 for(const r of [...S.ROUTES,...S.SEASONAL_ROUTES]){
 const from=r.season?Date.UTC(2027,r.startMonth-1,1,12):t,s=ready(r);
 let rolls=0,seed=90210;const rng=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 for(let n=0;n<250;n++){
 const owned=new Set(s.inventory.filter(i=>S.isCollectible(i.itemId)).map(i=>i.itemId));
 assert.ok(S.startTrip(s,from+n,r.skillOnly||S.routeSkills(r)[0],null,rng,r.id));S.validateSave(s);
 assert.equal(s.trip.ruleVersion,3);assert.equal(S.ITEMS[s.trip.fruit].kind,'fruit');assert.equal(S.ITEMS[s.trip.standard].kind,'fruit');
 const result=S.settleTrip(s,s.trip.end);if(S.isCollectible(result.final)){rolls++;assert.ok(!owned.has(result.final));assert.equal(S.retiredCollectible(result.final),false)}
 assert.equal(s.inventory.filter(i=>S.isCollectible(i.itemId)).length,new Set(s.inventory.filter(i=>S.isCollectible(i.itemId)).map(i=>i.itemId)).size);
 assert.equal(result.xp,r.xp);
 }
 // Exhaust every remaining tier artificially. All future final rolls become fruit.
 for(const id of S.availableFinds([...r.pool,...(r.seasonalPool||[])],s))s.inventory.push(item(s,id));
 const odds=S.adventureFindOdds(r,s);assert.equal(odds.consumable,100);assert.deepEqual(odds.rows,[]);
 assert.ok(rolls>0);
 assert.ok(S.startTrip(s,from+1000,r.skillOnly||S.routeSkills(r)[0],null,()=>0,r.id));assert.equal(S.ITEMS[s.trip.final].kind,'fruit');
 }
});
test('legacy trip replay and duplicates keep saves compatible and substitute an apple only for already owned finds',()=>{
 const s=S.initial(t);s.inventory.push(item(s,'fern-cardigan'));const base={id:'legacy-trip',route:'Garden Gate',start:t,end:t+300000,skill:'Run',passenger:null,fruit:'apple',standard:'fern-cardigan',final:'fern-cardigan',ruleVersion:1};s.trip=base;S.validateSave(s);
 const p=S.settleTrip(s,base.end);assert.equal(p.standard,'apple');assert.equal(p.final,'apple');assert.equal(s.inventory.filter(i=>i.itemId==='fern-cardigan').length,1);assert.equal(s.totalXP,10);assert.equal(S.settleTrip(s,base.end),null);
 assert.deepEqual(s.rewardReceipts.find(r=>r.type==='adventure').items,['apple','apple','apple']);
});
test('owning a common design never raises another rarity probability',()=>{
 const r=S.ROUTES[0],s=ready(r);const initial=S.adventureFindOdds(r,s);
 for(const id of S.availableFinds(r.pool,s).filter(id=>S.ITEMS[id].rarity==='Common'))s.inventory.push(item(s,id));
 const after=S.adventureFindOdds(r,s);assert.ok(after.consumable>initial.consumable);
 for(const row of after.rows)assert.equal(row.percent,initial.rows.find(o=>o.tier===row.tier&&o.seasonal===row.seasonal).percent);
});
