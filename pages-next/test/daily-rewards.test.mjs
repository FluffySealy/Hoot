import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../core/client/simulation.mjs';
import {applyGameAction} from '../core/client/actions.mjs';
const now=Date.UTC(2027,0,15,12);
const fresh=()=>({...S.initial(now),actionReceipts:[]});
let seq=0;
const action=(s,kind,time=now,args={})=>applyGameAction(s,{id:'ritual-fixture-'+(++seq),kind,...args},time,{random:()=>.47});
test('old save migration is additive and never invents quest XP, old badges or receipts',()=>{
 const s=fresh();delete s.daily;delete s.rewardReceipts;s.totalXP=222;s.badges['first-flight']=new Date(now-86400000).toISOString();const bag=structuredClone(s.inventory);
 S.validateSave(s);S.reconcile(s,now);assert.equal(s.totalXP,222);assert.deepEqual(s.inventory,bag);assert.deepEqual(S.pendingRewards(s),[]);
 assert.equal(action(s,'daily_open'),true);assert.equal(s.totalXP,222);assert.equal(S.dailyView(s,now).loginClaimed,false);S.validateSave(s);
});
test('daily login gift exactly once per London day, even with different IDs; no streak loss for missed days or rollback',()=>{
 const s=fresh(),summer=Date.UTC(2027,5,1,22,59);
 assert.equal(action(s,'claim_login',summer).ok,true);assert.equal(s.totalXP,S.DAILY_LOGIN_XP);assert.equal(s.inventory.length,4);
 assert.equal(action(s,'claim_login',summer).ok,false);
 const next=summer+60000;assert.equal(S.londonParts(next).date,'2027-06-02');assert.equal(action(s,'claim_login',next).ok,true);assert.equal(s.daily.loginDays,2);assert.equal(action(s,'claim_login',summer).ok,false);
 const later=next+5*86400000;assert.equal(action(s,'claim_login',later).ok,true);assert.equal(s.daily.loginDays,3);assert.equal(s.totalXP,3*S.DAILY_LOGIN_XP);assert.equal(s.inventory.length,6);assert.equal(S.pendingRewards(s).length,3);S.validateSave(s);
});
test('real actions complete quests once; replay, failed item, idle, early recall never earn a second or false reward',()=>{
 const s=fresh();action(s,'daily_open');const pet={id:'repeat-fixture-pet',kind:'pet'};
 assert.equal(applyGameAction(s,pet,now),2);assert.equal(applyGameAction(s,pet,now),2);assert.equal(s.daily.counts.pet,1);
 action(s,'pet');action(s,'pet');assert.equal(s.daily.counts.pet,3);assert.equal(s.totalXP,10);
 action(s,'pet');assert.equal(s.daily.counts.pet,3);assert.equal(s.totalXP,12);
 const ball=s.inventory.find(x=>x.itemId==='bell-ball');assert.equal(action(s,'use',now,{item:'nope',action:'play'}).ok,false);assert.equal(s.daily.counts.play,0);
 action(s,'use',now,{item:ball.instanceId,action:'play'});action(s,'use',now,{item:ball.instanceId,action:'play'});assert.equal(s.daily.counts.play,1);assert.equal(s.totalXP,17);
 const trip={skill:'Run',passenger:null,route:'garden-gate'};action(s,'depart',now,trip);action(s,'recall',now+1000);assert.equal(s.daily.counts.adventure,0);
 action(s,'depart',now+2000,trip);const r=S.reconcile(s,now+302000);assert.equal(r.result.xp,10);assert.equal(s.daily.counts.adventure,1);assert.equal(s.totalXP,35);
 assert.equal(S.reconcile(s,now+302000).result,null);assert.equal(s.totalXP,35);
 const receipts=S.pendingRewards(s);assert.equal(receipts.filter(x=>x.type==='quest').length,3);assert.equal(receipts.filter(x=>x.type==='adventure').length,2);assert.equal(receipts.find(x=>x.type==='adventure'&&x.full).items.length,3);
 assert.equal(receipts.find(x=>x.type==='adventure'&&x.full).points,1);assert.equal(receipts.find(x=>x.ref==='first-flight').xp,0);assert.equal(S.dailyView(s,now).quests.filter(q=>q.complete).length,3);
 const ids=receipts.map(r=>r.id);action(s,'ack_rewards',now,{reward_ids:ids});assert.equal(S.pendingRewards(s).length,0);assert.equal(s.totalXP,35);action(s,'ack_rewards',now,{reward_ids:ids});assert.equal(s.totalXP,35);S.validateSave(s);
});
test('rollover resets only quest counters and gift availability, retains previous receipts and possessions',()=>{
 const s=fresh();action(s,'claim_login');action(s,'pet');const oldXp=s.totalXP;const oldItems=structuredClone(s.inventory);
 action(s,'daily_open',now+86400000);assert.equal(s.daily.counts.pet,0);assert.equal(s.daily.loginDays,1);assert.equal(s.daily.loginClaimed,false);assert.equal(s.totalXP,oldXp);assert.deepEqual(s.inventory,oldItems);assert.equal(S.pendingRewards(s).length,1);
 const corrupt=structuredClone(s);corrupt.daily.counts.pet=999;assert.throws(()=>S.validateSave(corrupt),/Invalid daily/);
 const corruptReceipt=structuredClone(s);corruptReceipt.rewardReceipts[0].xp=999;assert.throws(()=>S.validateSave(corruptReceipt),/Invalid login receipt/);
});

test('old active M5.2 plan remains locked for today; new day rotates a feasible plan and preserves history',()=>{
 const s=fresh(),today=S.londonParts(now).date;
 s.daily={day:today,loginClaimed:true,loginDays:1,counts:{pet:2,play:1,adventure:0}};
 S.validateSave(s);const before=structuredClone(s.daily);action(s,'daily_open',now);assert.deepEqual(s.daily,before);assert.equal(action(s,'daily_visit',now).ok,false);
 const next=now+86400000;action(s,'daily_open',next);assert.deepEqual(s.daily.plan,['pet','snack','adventure']);assert.deepEqual(s.daily.loginHistory,[today]);assert.equal(s.daily.counts.pet,0);
 action(s,'daily_visit',next);assert.equal(s.daily.loginHistory.length,2);const apple=s.inventory.find(i=>i.itemId==='apple');action(s,'use',next,{item:apple.instanceId,action:'feed'});assert.equal(s.daily.counts.snack,1);assert.equal(S.pendingRewards(s).filter(r=>r.type==='quest'&&r.ref==='snack').length,1);S.validateSave(s);
});
test('scene task is offered only when attainable, uses explicit genuine unlocked visit and awards once',()=>{
 const date=now+2*86400000,s=fresh();assert.equal(S.dailyView(s,date).quests.some(q=>q.id==='scene'),false);assert.equal(action(s,'visit_scene',date,{area:'garden'}),false);
 s.totalXP=S.xpAtLevel(5);S.syncProgression(s);action(s,'daily_open',date);assert.equal(s.daily.plan.includes('scene'),true);
 assert.equal(action(s,'visit_scene',date,{area:'troopers'}),false);assert.equal(action(s,'visit_scene',date,{area:'attic'}),false);assert.equal(s.daily.counts.scene,0);
 const before=s.totalXP;assert.equal(action(s,'visit_scene',date,{area:'garden'}),true);assert.equal(s.totalXP,before+5);action(s,'visit_scene',date,{area:'garden'});assert.equal(s.totalXP,before+5);S.validateSave(s);
});
test('growth receipt reflects genuine level and location gained, migration alone grants none',()=>{
 const s=fresh();s.totalXP=S.xpAtLevel(5)-2;S.syncProgression(s);const before=S.progressSnapshot(s);
 action(s,'pet');S.syncProgression(s);S.recordGrowth(s,before,now);
 const growth=S.pendingRewards(s).find(r=>r.type==='growth');assert.deepEqual(growth.areas,['garden']);assert.equal(growth.ref,'5');assert.equal(growth.xp,0);assert.equal(s.totalXP,S.xpAtLevel(5));S.recordGrowth(s,before,now);assert.equal(S.pendingRewards(s).filter(r=>r.type==='growth').length,1);
 const legacy=fresh();delete legacy.progressionVersion;delete legacy.earnedLevelFloor;delete legacy.unlockedAreas;legacy.totalXP=700;const prior=S.progressSnapshot(legacy);S.syncProgression(legacy);S.recordGrowth(legacy,prior,now);assert.equal(S.pendingRewards(legacy).length,0);S.validateSave(s);
});
