import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ITEMS,ROUTES,PERKS,SKILLS,initial,xpAtLevel,routeInfo,routeAvailability,routeSkills,rareTierOdds,startTrip,tripPreview,settleTrip,validateSave,reconcile,useItem,favourite,syncFavourites,availablePerkPoints,learnPerk,perkAvailability} from '../core/client/simulation.mjs';
const t=Date.UTC(2027,0,1,12);
function ready(r){const s=initial(t);s.totalXP=xpAtLevel(r.level);for(const [k,v] of Object.entries(r.requires))s.skills[k]=v;return s}
test('all eight routes have distinct valid pools; every advertised high-tier chance is attainable',()=>{
 assert.equal(ROUTES.length,8);assert.equal(Object.keys(ITEMS).length,141);
 for(const r of ROUTES){assert.ok(r.pool.length>=3);assert.equal(new Set(r.pool).size,r.pool.length);for(const k of ['Common','Uncommon','Rare'])assert.ok(r.pool.some(id=>ITEMS[id].rarity===k));
 assert.ok(Math.abs(rareTierOdds(r).reduce((sum,o)=>sum+o.percent,0)-r.rareOrBetterPercent)<1e-8);
 const s=ready(r);assert.ok(routeAvailability(s,r.id).ok);assert.ok(startTrip(s,t,routeSkills(r)[0],null,(()=>{let n=0;return ()=>[0,0,.46,0][n++]??0})(),r.id));assert.ok(r.pool.includes(s.trip.final));assert.ok(['Rare','Epic','Legendary','Mythic'].includes(ITEMS[s.trip.final].rarity));validateSave(s);
 }
});
test('route gates enforced on server reducer, skill choice bound and no item changes on rejection',()=>{
 const s=initial(t),before=JSON.stringify(s);assert.equal(startTrip(s,t,'Run',null,Math.random,'orchard-lane'),false);assert.equal(JSON.stringify(s),before);
 s.totalXP=xpAtLevel(2);s.skills.Run=2;
 assert.equal(startTrip(s,t,'Fly',null,Math.random,'orchard-lane'),false);
 assert.equal(startTrip(s,t,'Run','not-owned',Math.random,'orchard-lane'),false);
 assert.ok(startTrip(s,t,'Run',null,()=>.2,'orchard-lane'));assert.equal(s.trip.end-t,900000);
});
test('v3 trip preserve exact locked outcomes at 25%, 60%, 100%, recall and reload',()=>{
 for(const r of ROUTES){for(const f of [0,.249,.25,.599,.6,.999,1,1.2]){const s=ready(r),oldXP=s.totalXP,skill=routeSkills(r)[0],oldSkill=s.skills[skill],toast=s.inventory.find(x=>x.itemId==='toast-the-pigeon-original');
 assert.ok(startTrip(s,t,skill,toast.instanceId,()=>.17,r.id));const saved=validateSave(JSON.parse(JSON.stringify(s))),now=t+Math.floor(r.minutes*60000*f),q=tripPreview(saved.trip,now);
 assert.equal(!!q.fruit,f>=.25);assert.equal(!!q.standard,f>=.6);assert.equal(!!q.final,f>=1);assert.equal(q.xp,f>=1?r.xp:Math.floor(.75*r.xp*(now-t)/(r.minutes*60000)));const p=settleTrip(saved,now);assert.equal(saved.totalXP,oldXP+p.xp);assert.equal(saved.skills[skill],oldSkill+(f>=1?r.practice:0));assert.equal(saved.companion,toast.instanceId);
 assert.equal(settleTrip(saved,now),null);validateSave(saved);
 }}
 const s=ready(routeInfo('avon-gorge'));startTrip(s,t,'Power',null,()=>.2,'avon-gorge');assert.equal(tripPreview(s.trip,t+3600000).xp,52);assert.equal(tripPreview(s.trip,t+4320000).standard,s.trip.standard);
 assert.throws(()=>validateSave({...s,trip:{...s.trip,baseXP:9999}}));
});
test('route journal progression survives replay, and no existing property or XP is reset by upgrading a legacy save',()=>{
 const s=initial(t);s.totalXP=654;const fields=['perks','routeVisits','favourites','activeDays'];for(const k of fields)delete s[k];const inv=JSON.stringify(s.inventory);assert.equal(validateSave(s),s);reconcile(s,t);
 assert.equal(s.totalXP,654);assert.equal(JSON.stringify(s.inventory),inv);assert.equal(availablePerkPoints(s),4);
 for(const r of ROUTES){s.totalXP=Math.max(s.totalXP,xpAtLevel(r.level));for(const [k,v] of Object.entries(r.requires))s.skills[k]=Math.max(s.skills[k],v);const now=t+86400000*ROUTES.indexOf(r);assert.ok(startTrip(s,now,routeSkills(r)[0],null,()=>.2,r.id));reconcile(s,s.trip.end);assert.equal(s.routeVisits[r.id],1)}
 assert.ok(s.badges['little-explorer']);assert.ok(s.badges['world-wanderer']);
});
test('one perk point per level; explicit one-time spend, skill and branch gates, persistence and no fake XP',()=>{
 const s=initial(t);s.totalXP=xpAtLevel(5);s.skills.Fly=5;const x=s.totalXP;
 assert.equal(availablePerkPoints(s),4);assert.equal(perkAvailability(s,'glide').ok,false);assert.ok(learnPerk(s,'hover',t));assert.equal(availablePerkPoints(s),3);assert.equal(learnPerk(s,'hover',t),false);assert.ok(learnPerk(s,'glide',t));assert.equal(availablePerkPoints(s),2);assert.equal(learnPerk(s,'aerial-tricks',t),false);assert.equal(s.totalXP,x);assert.ok(s.badges['first-trick']);validateSave(JSON.parse(JSON.stringify(s)));
 s.skills.Fly=9;assert.ok(learnPerk(s,'aerial-tricks',t));assert.equal(availablePerkPoints(s),0);assert.equal(learnPerk(s,'quick-feet',t),false);
});
test('favourites use unique real interaction days in last 30 active days, not taps; ties retain former favourite',()=>{
 const s=initial(t),toast=s.inventory.find(i=>i.itemId==='toast-the-pigeon-original');const second={...structuredClone(toast),instanceId:'fixture-2',itemId:'pip-the-robin-original',days:{play:[],bed:[],trip:[]}};s.inventory.push(second);
 for(let i=0;i<5;i++)useItem(s,toast.instanceId,'play',t+i);assert.equal(favourite(s,'plushie'),null);
 for(let d=1;d<=2;d++)useItem(s,toast.instanceId,'play',t+d*86400000);syncFavourites(s);assert.equal(favourite(s,'plushie').instanceId,toast.instanceId);
 for(let d=0;d<=2;d++)useItem(s,second.instanceId,'play',t+d*86400000);syncFavourites(s);assert.equal(favourite(s,'plushie').instanceId,toast.instanceId);
 for(let d=3;d<=32;d++){s.activeDays??=[];s.activeDays.push(new Date(t+d*86400000).toISOString().slice(0,10));s.activeDays=s.activeDays.slice(-30)}syncFavourites(s);assert.equal(favourite(s,'plushie'),null);
});
