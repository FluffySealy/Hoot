import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ITEMS,ROUTES,SEASONAL_ROUTES,SEASONS,currentSeasonalRoutes,isSeasonOpen,seasonalTierOdds,routeAvailability,routeInfo,initial,xpAtLevel,startTrip,settleTrip,tripPreview,validateSave,useItem,snackReward} from '../core/client/simulation.mjs';
const day=86400000,clock=(y,m,d,h=12)=>Date.UTC(y,m-1,d,h);
test('season edition uses London month, winter 2026 is closed; all 24 designs are in one correct dated pool',()=>{
 assert.equal(currentSeasonalRoutes(clock(2026,12,30)).length,0);assert.equal(currentSeasonalRoutes(clock(2027,2,28)).length,0);
 const dates=[[2027,3,1,'Spring'],[2027,6,1,'Summer'],[2027,9,1,'Autumn'],[2027,12,1,'Winter'],[2028,2,29,'Winter']];
 for(const [y,m,d,season] of dates){const a=currentSeasonalRoutes(clock(y,m,d));assert.equal(a.length,2);assert.equal(a[0].season,season);assert.equal(a[0].edition,2027);assert.equal(a[0].minutes,15);assert.equal(a[1].minutes,120);assert.equal(a[0].seasonalPercent,15);assert.equal(a[1].seasonalPercent,35);for(const route of a){assert.equal(route.seasonalPool.length,6);assert.equal(route.seasonalPool.filter(id=>ITEMS[id].rarity==='Rare').length,2);assert.equal(route.seasonalPool.filter(id=>ITEMS[id].rarity==='Epic').length,2);assert.equal(route.seasonalPool.filter(id=>ITEMS[id].rarity==='Legendary').length,1);assert.equal(route.seasonalPool.filter(id=>ITEMS[id].rarity==='Mythic').length,1);assert.ok(Math.abs(seasonalTierOdds(route).reduce((a,b)=>a+b.percent,0)-route.seasonalPercent)<1e-8)}}
 assert.equal(currentSeasonalRoutes(clock(2028,3,1)).length,0);
 assert.equal(currentSeasonalRoutes(Date.UTC(2027,4,31,23,0))[0].season,'Summer'); // BST midnight
 assert.equal(new Set(SEASONS.flatMap(s=>s.itemIds)).size,24);
});
test('all six seasonal collectibles are attainable in both variants; full XP and recall remain base route values',()=>{
 for(const r of SEASONAL_ROUTES){
  const t=clock(2027,r.startMonth,1),ranks=[[.01,0],[.01,.999],[.70,0],[.70,.999],[.90,0],[.999,0]],seen=new Set();
  for(const [tier,pick] of ranks){
   const s=initial(t);s.totalXP=xpAtLevel(r.level);
   const sequence=[0,0,0,tier,pick];let n=0;assert.ok(startTrip(s,t,r.skillOnly,null,()=>sequence[n++]??.1,r.id));seen.add(s.trip.final);
   assert.ok(r.seasonalPool.includes(s.trip.final));assert.equal(s.trip.seasonEdition,2027);
   const save=validateSave(JSON.parse(JSON.stringify(s)));assert.equal(tripPreview(save.trip,t+r.minutes*60000/2).xp,Math.floor(r.xp*.75/2));const q=settleTrip(save,t+r.minutes*60000);
   assert.equal(q.xp,r.xp);assert.equal(q.practicePoints,r.practice);assert.equal(save.seasonalVisits[r.seasonId+':2027'],1);assert.ok(save.inventory.some(i=>i.itemId===q.final));assert.equal(settleTrip(save,t+r.minutes*60000),null);
  }
  assert.equal(seen.size,6);
 }
});
test('edition remains locked across calendar boundary, no 2026 winter spoof or four-season inflation',()=>{
 const s=initial(clock(2027,2,28));s.totalXP=xpAtLevel(9);const r=SEASONAL_ROUTES.find(x=>x.season==='Winter'&&x.minutes===120);
 assert.equal(startTrip(s,clock(2026,12,30),'Power',null,()=>.01,r.id),false);
 const t=Date.UTC(2028,1,29,23,15);assert.ok(startTrip(s,t,'Power',null,()=>.01,r.id));assert.ok(!isSeasonOpen(r,t+2*3600000));validateSave(s);assert.throws(()=>validateSave({...s,trip:{...s.trip,seasonEdition:2026}}));settleTrip(s,t+2*3600000);
 assert.equal(s.seasonalVisits['Frostglass Lake:2027'],1);assert.equal(s.badges['four-seasons'],undefined);assert.equal(s.badges['world-wanderer'],undefined);
 for(const q of SEASONAL_ROUTES.filter(x=>x.minutes===15&&x.season!=='Winter')){const from=clock(2027,q.startMonth,1);assert.ok(startTrip(s,from,'Run',null,()=>.01,q.id));settleTrip(s,from+900000)}
 assert.ok(s.badges['four-seasons']);assert.equal(s.badges['world-wanderer'],undefined);
});
test('independent head, neck and body wardrobe slots persist; original hat remains backward-compatible',()=>{
 const t=clock(2027,3,2),s=initial(t),ids=['cherry-blossom-bonnet-2027','cherry-blossom-shawl-2027','bluebell-cloak-2027','fern-wizard-hat'];
 for(const id of ids)s.inventory.push({instanceId:id,itemId:id,receivedAt:new Date(t).toISOString(),nickname:'',days:{play:[],bed:[],trip:[]}});
 for(const id of ids.slice(0,3))assert.ok(useItem(s,id,'wear',t).ok);
 assert.equal(s.equipped,ids[0]);assert.equal(s.worn.neck,ids[1]);assert.equal(s.worn.body,ids[2]);
 assert.ok(useItem(s,ids[3],'wear',t).ok);assert.equal(s.equipped,ids[3]);assert.equal(s.worn.body,ids[2]);assert.ok(useItem(s,ids[1],'wear',t).ok);assert.equal(s.worn.neck,null);validateSave(JSON.parse(JSON.stringify(s)));
});
test('snacks preserve effects and normal rewards, taper repetitive fast recalls fairly and reset the following day',()=>{
 const t=clock(2027,1,2),s=initial(t);const apple=s.inventory[0];assert.equal(snackReward(s,ITEMS.apple,t),10);const gains=[];
 for(let n=0;n<9;n++){const i={...structuredClone(apple),instanceId:'fruit-fixture-'+n};s.inventory.push(i);gains.push(useItem(s,i.instanceId,'feed',t).xp)}
 assert.deepEqual(gains,[10,10,10,10,5,5,5,5,0]);assert.equal(s.totalXP,60);assert.equal(s.fullness,100);assert.equal(snackReward(s,ITEMS.apple,t+day),10);validateSave(s);
});
