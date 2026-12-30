import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ITEMS,initial,useItem,favourite,favouriteChoice,itemLifetime,itemSource,syncFavourites,startTrip,settleTrip,reconcile,togglePin,validateSave} from '../core/client/simulation.mjs';
const t=Date.UTC(2027,0,1,12),day=86400000;
const fruit=(s,id,seq)=>{const i={instanceId:'fixture-fruit-'+seq,itemId:id,receivedAt:new Date(t).toISOString(),nickname:'',days:{play:[],bed:[],trip:[]}};s.inventory.push(i);return i};
test('favourite fruits are tracked by design across consumed instances and genuine distinct interaction days only',()=>{
 const s=initial(t);
 for(let k=0;k<4;k++)useItem(s,fruit(s,'banana',k).instanceId,'feed',t+1000*k);
 assert.equal(favouriteChoice(s,'fruit'),null);assert.equal(s.preferenceCounts.fruit.banana,4);
 for(let k=1;k<=2;k++)useItem(s,fruit(s,'banana',k+4).instanceId,'feed',t+k*day);
 syncFavourites(s);assert.equal(favouriteChoice(s,'fruit').id,'banana');assert.equal(favouriteChoice(s,'fruit').lifetime,6);
 for(let k=0;k<3;k++)useItem(s,fruit(s,'apple',k+10).instanceId,'feed',t+k*day);
 syncFavourites(s);assert.equal(favouriteChoice(s,'fruit').id,'banana');
 for(let d=3;d<40;d++)s.activeDays.push(new Date(t+d*day).toISOString().slice(0,10));s.activeDays=s.activeDays.slice(-30);syncFavourites(s);
 assert.equal(favouriteChoice(s,'fruit'),null);assert.equal(s.preferenceCounts.fruit.banana,6);
 validateSave(JSON.parse(JSON.stringify(s)));
});
test('favourite routes track distinct actual completed days, not departure/recall and not synthetic counts',()=>{
 const s=initial(t);
 for(let k=0;k<3;k++){const n=t+k*600000;assert.ok(startTrip(s,n,'Run',null,()=>.1));settleTrip(s,n+300000)}
 assert.equal(favouriteChoice(s,'route'),null);assert.equal(s.preferenceCounts.route['garden-gate'],3);
 startTrip(s,t+day,'Run',null,()=>.1);settleTrip(s,t+day+75000);assert.equal(s.preferenceCounts.route['garden-gate'],3);
 for(let d=1;d<=2;d++){const n=t+d*day+3600000;startTrip(s,n,'Run',null,()=>.1);settleTrip(s,n+300000)}
 syncFavourites(s);assert.equal(favouriteChoice(s,'route').id,'garden-gate');assert.equal(favouriteChoice(s,'route').lifetime,5);
});
test('bedtime preferences and lifetime counter are distinct; automatic visual sleep is not an interaction; pins do not count',()=>{
 const s=initial(t),toast=s.inventory.find(i=>i.itemId==='toast-the-pigeon-original');
 for(let d=0;d<3;d++)reconcile(s,t+d*day+11*3600000);
 assert.equal(favourite(s,'bedtime'),null);assert.equal(itemLifetime(toast).bed,0);
 useItem(s,toast.instanceId,'bed',t);
 for(let d=0;d<3;d++){const midnight=t+d*day+13*3600000;reconcile(s,midnight);reconcile(s,midnight+3600000)}
 syncFavourites(s);assert.equal(favourite(s,'bedtime').instanceId,toast.instanceId);assert.equal(itemLifetime(toast).bed,3);
 const before=JSON.stringify(toast.days);assert.ok(togglePin(s,'item',toast.instanceId));assert.ok(togglePin(s,'badge','soft-spot'));assert.equal(togglePin(s,'item','no-owned-item'),false);assert.equal(JSON.stringify(toast.days),before);assert.ok(togglePin(s,'item',toast.instanceId));assert.deepEqual(s.pinnedItems,[]);
});
test('previous saves without counters retain inventory and measured lower-bound counts; new exact explicit interactions increment',()=>{
 const s=initial(t);const i=s.inventory.find(x=>x.itemId==='toast-the-pigeon-original');i.days.play=['2026-12-29','2026-12-30'];assert.equal(itemLifetime(i).play,2);useItem(s,i.instanceId,'play',t);useItem(s,i.instanceId,'play',t+1000);assert.equal(itemLifetime(i).play,4);assert.equal(i.days.play.length,3);
 assert.equal(itemSource('fern-wizard-hat'),'Garden Gate');assert.match(itemSource('apple'),/Starter/);validateSave(s);
});
