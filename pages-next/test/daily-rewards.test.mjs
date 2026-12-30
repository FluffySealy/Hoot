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
