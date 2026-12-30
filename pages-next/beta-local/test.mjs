import {test} from 'node:test';import assert from 'node:assert/strict';import {pathToFileURL} from 'node:url';import {resolve} from 'node:path';
const dir=process.env.HOOT_BETA_TEST_DIR;if(!dir)throw Error('Set isolated beta build directory.');const {makeLocalGame,makeBackup,validateBackup}=await import(pathToFileURL(resolve(dir,'local-game.mjs')));
const Sim=await import(pathToFileURL(resolve(dir,'simulation.mjs')));
const t=Date.UTC(2027,0,15,12);let serial=0;const act=(kind,args={})=>({id:'action-fixture-'+(++serial),kind,...args});function memory(){let rec;let chain=Promise.resolve();return {transact(fn){const p=chain.then(()=>{const r=fn(rec?structuredClone(rec):undefined);rec=structuredClone(r.record);return r.response});chain=p.catch(()=>{});return p}}}
const json=async(g,path,o)=>{const r=await g.request(path,o);return {status:r.status,data:await r.json()}};const action=(g,body)=>json(g,'/api/action',{method:'POST',body});
test('fresh profile plays offline, isolated installs and reload without real user, account, key or network',async()=>{
 const store=memory(),other=memory();let now=t,g=makeLocalGame({store,clock:()=>now});let a=(await json(g,'/api/save')).data;assert.equal(a.state.totalXP,0);assert.equal(a.state.chatEnabled,false);assert.equal(a.state.inventory.length,3);const p=act('pet');await action(g,p);await action(g,p);assert.equal((await json(g,'/api/save')).data.state.totalXP,2);g=makeLocalGame({store,clock:()=>now});assert.equal((await json(g,'/api/save')).data.state.totalXP,2);assert.equal((await json(makeLocalGame({store:other,clock:()=>now}),'/api/save')).data.state.totalXP,0);assert.equal((await action(g,act('chat_switch',{value:true}))).status,400);assert.equal((await json(g,'/api/weather')).data.available,false)
});
test('offline trip continues after application restart and settles exactly once across concurrent tabs',async()=>{
 const store=memory();let now=t,g=makeLocalGame({store,clock:()=>now});let a=await action(g,act('depart',{route:'garden-gate',skill:'Run',passenger:null}));assert.equal(a.data.result,true);now+=300000;const next=makeLocalGame({store,clock:()=>now});const outcomes=await Promise.all([json(g,'/api/save'),json(next,'/api/save')]);assert.equal(outcomes.filter(x=>x.data.returned).length,1);assert.ok(outcomes.every(x=>x.data.state.totalXP===10&&x.data.state.trip===null));assert.equal((await json(next,'/api/save')).data.state.completedTrips.length,1)
});
test('backup/restore round-trips local save and refuses cloud or damaged backups',async()=>{
 const store=memory(),g=makeLocalGame({store,clock:()=>t});await action(g,act('pet'));let s=(await json(g,'/api/save')).data.state,backup=makeBackup(s);
 await action(g,act('pet'));assert.equal((await json(g,'/api/save')).data.state.totalXP,4);
 let restored=await json(g,'/api/local-restore',{method:'POST',body:backup});assert.equal(restored.status,200);assert.equal(restored.data.state.totalXP,2);assert.equal(restored.data.state.inventory.length,3);
 assert.throws(()=>validateBackup(s,t));assert.throws(()=>validateBackup({...backup,state:{...s,chatEnabled:true}},t));assert.throws(()=>validateBackup({...backup,state:{...s,totalXP:-500}},t));assert.equal((await json(g,'/api/local-restore',{method:'POST',body:{format:'hoot-local-beta/v1',state:{...s,chatEvents:[{xp:999}]}}})).status,400);assert.equal((await json(g,'/api/save')).data.state.totalXP,2)
});
test('upgrade retains active trip, possessions and journal; imported old-format backup restores on a fresh install',async()=>{
 const store=memory();let now=t,g=makeLocalGame({store,clock:()=>now});
 await action(g,act('pet'));
 await action(g,act('depart',{route:'garden-gate',skill:'Run',passenger:null}));
 const old=(await json(g,'/api/save')).data.state,backup=makeBackup(old);assert.ok(old.trip);
 now+=300000;
 const upgraded=makeLocalGame({store,clock:()=>now}),state=(await json(upgraded,'/api/save')).data.state;
 assert.equal(state.totalXP,12);assert.equal(state.trip,null);assert.equal(state.completedTrips.length,1);assert.ok(state.inventory.length>=3);
 const newInstall=makeLocalGame({store:memory(),clock:()=>now}),restored=await json(newInstall,'/api/local-restore',{method:'POST',body:backup});
 assert.equal(restored.status,200);assert.equal(restored.data.state.totalXP,12);assert.equal(restored.data.state.trip,null);
 assert.deepEqual(restored.data.state.inventory,state.inventory);
 assert.equal(restored.data.state.completedTrips.length,1);
});

test('M5 daily gifts and receipt acknowledgment are atomic across two local tabs and survive export/restart',async()=>{
 const store=memory();let now=t;let first=makeLocalGame({store,clock:()=>now}),second=makeLocalGame({store,clock:()=>now});
 const [a,b]=await Promise.all([action(first,act('claim_login')),action(second,act('claim_login'))]);assert.equal([a,b].filter(x=>x.data.result.ok).length,1);
 let state=(await json(first,'/api/save')).data.state;assert.equal(state.totalXP,4);assert.equal(state.inventory.length,4);assert.equal(Sim.pendingRewards(state).length,1);
 const receipt=Sim.pendingRewards(state)[0].id;await action(second,act('ack_rewards',{reward_ids:[receipt]}));first=makeLocalGame({store,clock:()=>now});state=(await json(first,'/api/save')).data.state;
 assert.equal(Sim.pendingRewards(state).length,0);assert.equal(state.totalXP,4);assert.equal(validateBackup(makeBackup(state),now).daily.loginDays,1);
 now+=86400000;await action(first,act('daily_open'));assert.equal((await action(first,act('claim_login'))).data.result.ok,true);assert.equal((await json(second,'/api/save')).data.state.totalXP,8);
});

test('foreground visits award welcome gift once on current day, passive GET never awards',async()=>{
 const store=memory();let now=t;const a=makeLocalGame({store,clock:()=>now}),b=makeLocalGame({store,clock:()=>now});
 assert.equal((await json(a,'/api/save')).data.state.totalXP,0);
 const res=await Promise.all([action(a,act('daily_visit')),action(b,act('daily_visit'))]);assert.equal(res.filter(r=>r.data.result.ok).length,1);
 let s=(await json(a,'/api/save')).data.state;assert.equal(s.totalXP,4);assert.equal(s.daily.loginHistory.length,1);assert.equal(Sim.pendingRewards(s).filter(r=>r.type==='login').length,1);
 now+=86400000;s=(await json(a,'/api/save')).data.state;assert.equal(s.totalXP,4);assert.equal((await action(b,act('daily_visit'))).data.result.ok,true);s=(await json(a,'/api/save')).data.state;assert.equal(s.totalXP,8);assert.equal(s.daily.loginHistory.length,2);
});
test('real local action crosses a level, creates honest unlock receipt and survives export without re-award',async()=>{
 const store=memory(),g=makeLocalGame({store,clock:()=>t});const old=Sim.initial(t);old.totalXP=Sim.xpAtLevel(5)-2;old.daily=null;delete old.rewardReceipts;Sim.syncProgression(old);
 const restored=(await json(g,'/api/local-restore',{method:'POST',body:makeBackup(old)})).data.state;assert.equal(Sim.pendingRewards(restored).length,0);
 await action(g,act('pet'));const state=(await json(g,'/api/save')).data.state;const growth=Sim.pendingRewards(state).find(r=>r.type==='growth');
 assert.equal(growth.ref,'5');assert.deepEqual(growth.areas,['garden']);assert.deepEqual(growth.decor,['watering-can','lavender']);assert.equal(growth.xp,0);
 const clone=validateBackup(makeBackup(state),t);assert.deepEqual(clone.rewardReceipts,state.rewardReceipts);assert.equal((await json(g,'/api/save')).data.state.totalXP,Sim.xpAtLevel(5));
});

test('M5 furniture and plant choices persist across restart/offline backup, concurrent taps cannot double water',async()=>{
 const store=memory();let now=t,g=makeLocalGame({store,clock:()=>now});const old=Sim.initial(now);old.totalXP=Sim.xpAtLevel(6);Sim.syncProgression(old);await json(g,'/api/local-restore',{method:'POST',body:makeBackup(old)});
 await action(g,act('place_decor',{slot:'attic-left',design:'wool-basket'}));await action(g,act('plant_bed',{slot:'garden-pot',design:'lavender'}));now+=30*60000;
 const other=makeLocalGame({store,clock:()=>now});const water=await Promise.all([action(g,act('water_bed',{slot:'garden-pot'})),action(other,act('water_bed',{slot:'garden-pot'}))]);assert.equal(water.filter(x=>x.data.result.ok).length,1);
 const state=(await json(g,'/api/save')).data.state,backup=makeBackup(state);now+=2*3600000;
 const reloaded=makeLocalGame({store,clock:()=>now});const after=(await json(reloaded,'/api/save')).data.state;
 assert.equal(after.totalXP,old.totalXP);assert.deepEqual(after.inventory,old.inventory);assert.equal(Sim.gardenView(after,'garden-pot',now).stage,'bloom');
 const newInstall=makeLocalGame({store:memory(),clock:()=>now});const restored=await json(newInstall,'/api/local-restore',{method:'POST',body:backup});
 assert.equal(restored.status,200);assert.deepEqual(restored.data.state.homeDecor,after.homeDecor);assert.equal(Sim.gardenView(restored.data.state,'garden-pot',now).stage,'bloom');
});
test('wildlife greeting is atomic across concurrent offline tabs, yearly memories restore without inventing history',async()=>{
 const store=memory();let now=t;const g=makeLocalGame({store,clock:()=>now}),other=makeLocalGame({store,clock:()=>now});const base=Sim.initial(now);base.totalXP=Sim.xpAtLevel(5);Sim.syncProgression(base);
 await json(g,'/api/local-restore',{method:'POST',body:makeBackup(base)});
 const f=Sim.wildlifeVisitor(base,'garden',now);assert.ok(f);
 const result=await Promise.all([action(g,act('greet_wildlife',{area:'garden',visitor:f.id})),action(other,act('greet_wildlife',{area:'garden',visitor:f.id}))]);assert.equal(result.filter(x=>x.data.result.counted).length,1);
 const state=(await json(g,'/api/save')).data.state;assert.equal(state.totalXP,base.totalXP);assert.equal(state.wildlifeFriends[f.id].days,1);assert.equal(Sim.yearlyScrapbook(state,2027,now).newFriends,1);
 const backup=makeBackup(state),clone=makeLocalGame({store:memory(),clock:()=>now});const restored=await json(clone,'/api/local-restore',{method:'POST',body:backup});
 assert.equal(restored.status,200);assert.deepEqual(restored.data.state.wildlifeFriends,state.wildlifeFriends);assert.equal(Sim.yearlyScrapbook(restored.data.state,2027,now).newFriends,1);
});
