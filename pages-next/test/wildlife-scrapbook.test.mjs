import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as Sim from '../core/client/simulation.mjs';
import {applyGameAction} from '../core/client/actions.mjs';
import {friendArt,postcardImage,ITEM_ART_FILES} from '../frontend-reviewed/item-art.mjs';
const T=Date.UTC(2026,11,30,12),D=86400000,H=3600000;
function save(level){const s=Sim.initial(T);s.totalXP=Sim.xpAtLevel(level);s.actionReceipts=[];Sim.syncProgression(s);return s;}
test('visitors are deterministic daylight fiction, only accessible unlocked places and no passive progress',()=>{
 const s=save(5),before=structuredClone(s);
 assert.equal(Sim.wildlifeVisitor(s,'garden',T).id,'rowan-robin');
 assert.equal(Sim.wildlifeVisitor(s,'garden',T).id,Sim.wildlifeVisitor(s,'garden',T).id);
 assert.equal(Sim.wildlifeVisitor(s,'attic',T),null);assert.equal(Sim.wildlifeVisitor(s,'greenhouse',T),null);
 assert.equal(Sim.wildlifeVisitor(s,'garden',Date.UTC(2026,11,30,12,50)),null);
 assert.equal(Sim.wildlifeVisitor(s,'garden',Date.UTC(2026,11,30,23)),null);
 const v=Sim.wildlifeView(s,'garden',T);assert.equal(v.roster.length,6);assert.equal(v.roster.filter(x=>x.unlocked).length,1);assert.deepEqual(s,before);
 s.trip={};assert.equal(Sim.wildlifeVisitor(s,'garden',T),null);
});
test('a genuine hello is idempotent, daily friendship counts and actual milestones persist without XP or item grants',()=>{
 const s=save(5),xp=s.totalXP,inventory=structuredClone(s.inventory);
 assert.equal(Sim.greetWildlife(s,'garden','fern-mouse',T).ok,false);assert.ok(!s.wildlifeFriends);
 const first=applyGameAction(s,{kind:'greet_wildlife',id:'hello-00001',area:'garden',visitor:'rowan-robin'},T);assert.equal(first.first,true);assert.equal(s.wildlifeFriends['rowan-robin'].days,1);assert.ok(s.badges['little-neighbour']);
 const duplicate=applyGameAction(s,{kind:'greet_wildlife',id:'hello-00001',area:'garden',visitor:'rowan-robin'},T+1);assert.deepEqual(duplicate,first);
 assert.equal(Sim.greetWildlife(s,'garden','rowan-robin',T+1000).counted,false);
 for(let i=1;i<=6;i++)assert.equal(Sim.greetWildlife(s,'garden','rowan-robin',T+i*D).counted,true);
 const r=s.wildlifeFriends['rowan-robin'];assert.equal(r.days,7);assert.equal(Sim.wildlifeView(s,'garden',T+6*D).roster[0].friendship,'Little friend');
 assert.equal(Sim.greetWildlife(s,'garden','rowan-robin',T+2*D).counted,false);
 assert.deepEqual(s.journal.filter(e=>e.type==='friend').map(e=>e.friendMilestone),['friend','familiar','met']);
 assert.equal(s.totalXP,xp);assert.deepEqual(s.inventory,inventory);assert.equal(Sim.pendingRewards(s).filter(r=>r.type==='badge'&&r.ref==='little-neighbour').length,1);
 const restored=Sim.validateSave(JSON.parse(JSON.stringify(s)));assert.deepEqual(restored.wildlifeFriends,s.wildlifeFriends);
 const malformed=structuredClone(s);malformed.wildlifeFriends['rowan-robin'].days=100;assert.throws(()=>Sim.validateSave(malformed),/Invalid wildlife friendship/);
});
test('all six friends are reachable through real unlocked room and timing checks, badges only for actual meetings',()=>{
 const s=save(15),visited=new Set(),xp=s.totalXP;
 for(let d=0;d<16;d++)for(let h=7;h<21;h+=2)for(const area of ['garden','greenhouse','troopers']){
  const t=Date.UTC(2027,0,1+d,h,15),v=Sim.wildlifeVisitor(s,area,t);
  if(v&&!visited.has(v.id)){assert.equal(Sim.greetWildlife(s,area,v.id,t).first,true);visited.add(v.id);}
 }
 assert.equal(visited.size,6);assert.ok(s.badges['garden-company']);assert.ok(s.badges['wildlife-whisperer']);assert.equal(s.totalXP,xp);Sim.validateSave(s);
});
test('yearly scrapbook uses London calendar and actual retained game entries, never counts conversation reward/history',()=>{
 const s=save(5);
 Sim.greetWildlife(s,'garden','rowan-robin',T);
 s.journal.push({id:'test-trip-1',type:'trip',title:'Garden trip',body:'Imagined outing',at:'2026-12-31T23:55:00.000Z',postcard:{route:'garden-gate',full:true,departedAt:'2026-12-31T23:50:00.000Z',returnedAt:'2026-12-31T23:55:00.000Z'}});
 s.journal.push({id:'test-repeat',type:'trip',title:'Garden trip again',body:'Another imagined outing',at:'2026-12-31T23:59:00.000Z',postcard:{route:'garden-gate',full:true,departedAt:'2026-12-31T23:54:00.000Z',returnedAt:'2026-12-31T23:59:00.000Z'}});
 s.journal.push({id:'test-early',type:'trip',title:'Early return',body:'Recalled',at:'2027-01-01T00:05:00.000Z',postcard:{route:'garden-gate',full:false,departedAt:'2027-01-01T00:01:00.000Z',returnedAt:'2027-01-01T00:05:00.000Z'}});
 s.journal.push({id:'test-private-chat',type:'chat_reward',title:'Private',body:'Private milestone',at:'2026-12-31T23:59:30.000Z'});
 const before=structuredClone(s),book=Sim.yearlyScrapbook(s,2026,T+3*D);
 assert.deepEqual(book.years,[2027,2026]);assert.equal(book.finished,2);assert.equal(book.places,1);assert.equal(book.newFriends,1);assert.equal(book.recalled,0);assert.equal(book.entries,4);assert.equal(book.months[0].key,'2026-12');assert.ok(!book.months[0].entries.some(e=>e.type==='chat_reward'));
 const next=Sim.yearlyScrapbook(s,2027,T+3*D);assert.equal(next.entries,1);assert.equal(next.recalled,1);assert.equal(next.finished,0);assert.deepEqual(s,before);
 Sim.validateSave(s);
});
test('visitor poses and all twelve distinct route postcard designs resolve to exact reviewed atlases',()=>{
 assert.equal(Sim.WILDLIFE_FRIENDS.length,6);
 const poses=new Set(Sim.WILDLIFE_FRIENDS.flatMap(f=>[f.art,f.art+1]));assert.equal(poses.size,12);
 for(const i of poses){assert.match(friendArt(i),/m5-wildlife-friends.webp/);assert.match(postcardImage(i),/m5-adventure-postcards.webp/);assert.match(postcardImage(i,true),/Illustrated imagined evening view/)}
 assert.match(ITEM_ART_FILES['m5-wildlife-friends.webp'],/^[a-f0-9]{64}$/);assert.match(ITEM_ART_FILES['m5-adventure-postcards.webp'],/^[a-f0-9]{64}$/);
 assert.equal(friendArt(12),'');assert.equal(postcardImage(-1),'');
});
