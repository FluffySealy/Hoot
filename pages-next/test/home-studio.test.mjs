import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as Sim from '../core/client/simulation.mjs';
import {applyGameAction} from '../core/client/actions.mjs';
import {homeArt,ITEM_ART_FILES} from '../frontend-reviewed/item-art.mjs';
const T=Date.UTC(2026,11,30,12),hour=3600000;
function save(level=1){const s=Sim.initial(T);s.totalXP=Sim.xpAtLevel(level);s.actionReceipts=[];Sim.syncProgression(s);return s}
test('legacy save stays valid; reading home catalogue never awards or changes progress',()=>{
 const s=save(5),before=structuredClone(s);
 const garden=Sim.homeDecorView(s,'garden',T);assert.equal(garden.length,2);assert.equal(garden[1].selected.stage,'empty');assert.deepEqual(s,before);
 assert.equal(Sim.validateSave(s),s);assert.ok(!s.homeDecor);
});
test('furniture unlocks respect room and level; moving an earned design never duplicates, costs or awards XP',()=>{
 const s=save(6),xp=s.totalXP,inventory=structuredClone(s.inventory);
 assert.equal(Sim.placeHomeDecor(s,'garden-left','moss-birdbath',T).ok,false);
 assert.equal(Sim.placeHomeDecor(s,'greenhouse-left','watering-can',T).ok,false);
 assert.equal(Sim.placeHomeDecor(s,'attic-left','amber-lantern',T).ok,true);
 assert.equal(Sim.placeHomeDecor(s,'garden-left','amber-lantern',T).ok,true);
 assert.deepEqual(s.homeDecor.placed,{'garden-left':'amber-lantern'});
 assert.equal(Sim.placeHomeDecor(s,'garden-left',null,T).ok,true);
 assert.deepEqual(s.homeDecor.placed,{});
 assert.ok(s.homeDecor.unlocked.includes('amber-lantern'));
 s.totalXP=Sim.xpAtLevel(5);Sim.syncProgression(s);
 assert.equal(Sim.placeHomeDecor(s,'attic-right','amber-lantern',T).ok,true);
 assert.equal(s.totalXP,Sim.xpAtLevel(5));assert.ok(xp>s.totalXP);assert.deepEqual(s.inventory,inventory);Sim.validateSave(s);
});
test('garden grows while closed, no wilting, watering only once and bloom stays; no free fruit or XP',()=>{
 const s=save(10),xp=s.totalXP,inventory=structuredClone(s.inventory);
 assert.equal(Sim.plantHomeBed(s,'garden-pot','lavender',T).ok,true);
 assert.equal(Sim.gardenView(s,'garden-pot',T).stage,'seed');
 assert.equal(Sim.gardenView(s,'garden-pot',T+20*60000).stage,'sprout');
 assert.equal(Sim.gardenView(s,'garden-pot',T+75*60000).stage,'leafy');
 assert.equal(Sim.waterHomeBed(s,'garden-pot',T+30*60000).ok,true);
 assert.equal(Sim.waterHomeBed(s,'garden-pot',T+31*60000).ok,false);
 assert.equal(Sim.gardenView(s,'garden-pot',T+1.5*hour).stage,'bloom');
 assert.equal(Sim.gardenView(s,'garden-pot',T+365*24*hour).stage,'bloom');
 const before=structuredClone(s.homeDecor.pots);assert.equal(Sim.plantHomeBed(s,'garden-pot','lavender',T+5*hour).ok,true);assert.deepEqual(s.homeDecor.pots,before);
 assert.equal(Sim.plantHomeBed(s,'greenhouse-pot','alpine-strawberry',T).ok,true);
 assert.equal(Sim.gardenView(s,'greenhouse-pot',T+4*hour).art,12);
 assert.equal(s.totalXP,xp);assert.deepEqual(s.inventory,inventory);
 const restored=Sim.validateSave(JSON.parse(JSON.stringify(s)));
 assert.deepEqual(restored.homeDecor,s.homeDecor);
 assert.equal(Sim.gardenView(restored,'garden-pot',T+5*hour).stage,'bloom');
 assert.equal(Sim.plantHomeBed(s,'garden-pot',null,T+5*hour).ok,true);assert.equal(Sim.gardenView(s,'garden-pot',T+5*hour).stage,'empty');
});
test('shared reducer is strict and idempotent; forged or incompatible layouts rejected',()=>{
 const s=save(10);
 const act={kind:'plant_bed',id:'plant-012345',slot:'garden-pot',design:'lavender'};
 assert.equal(applyGameAction(s,act,T).ok,true);const original=structuredClone(s.homeDecor);
 assert.equal(applyGameAction(s,act,T+1000).ok,true);assert.deepEqual(s.homeDecor,original);
 assert.throws(()=>applyGameAction(s,{kind:'plant_bed',id:'plant-12345',slot:'garden-pot',design:{id:'rose'}},T),/Invalid garden choice/);
 assert.equal(applyGameAction(s,{kind:'place_decor',id:'place-12345',slot:'garden-pot',design:'wool-basket'},T).ok,false);
 s.trip={};assert.equal(Sim.waterHomeBed(s,'garden-pot',T+1000).ok,false);s.trip=null;
 const bad=structuredClone(s);bad.homeDecor.placed['attic-left']='moss-birdbath';assert.throws(()=>Sim.validateSave(bad),/Invalid furniture/);
 const bad2=structuredClone(s);bad2.homeDecor.pots['garden-pot'].wateredAt=T-1;assert.throws(()=>Sim.validateSave(bad2),/Invalid garden pot/);
 const old=structuredClone(s);delete old.homeDecor;assert.equal(Sim.validateSave(old),old);
});
test('houseplants unlock by level, are decorative indoors, and can be moved without creating copies or XP',()=>{
 const s=save(5);assert.equal(Sim.placeHomeDecor(s,'attic-left','fiddle-leaf-fig',T).ok,false);
 s.totalXP=Sim.xpAtLevel(6);Sim.syncProgression(s);
 assert.equal(Sim.placeHomeDecor(s,'attic-left','fiddle-leaf-fig',T).ok,true);
 assert.equal(Sim.placeHomeDecor(s,'attic-right','monstera',T).ok,false);
 assert.equal(Sim.placeHomeDecor(s,'garden-left','fiddle-leaf-fig',T).ok,false);
 assert.equal(Sim.placeHomeDecor(s,'greenhouse-left','fiddle-leaf-fig',T).ok,false);
 s.totalXP=Sim.xpAtLevel(8);Sim.syncProgression(s);
 assert.equal(Sim.placeHomeDecor(s,'attic-right','monstera',T).ok,true);
 s.totalXP=Sim.xpAtLevel(10);Sim.syncProgression(s);
 assert.equal(Sim.placeHomeDecor(s,'greenhouse-left','monstera',T).ok,true);
 assert.deepEqual(s.homeDecor.placed,{'attic-left':'fiddle-leaf-fig','greenhouse-left':'monstera'});
 assert.equal(s.totalXP,Sim.xpAtLevel(10));assert.equal(s.homeDecor.unlocked.includes('fiddle-leaf-fig'),true);
 assert.equal(Sim.validateSave(JSON.parse(JSON.stringify(s))).homeDecor.placed['greenhouse-left'],'monstera');
});
test('all home designs and growth stages have valid shared atlas cells',()=>{
 const nums=new Set(Sim.HOME_DESIGNS.map(d=>d.art));assert.equal(nums.size,15);
 for(const n of [7,8,9])nums.add(n);assert.equal(nums.size,18);
 for(const n of nums){const art=homeArt(n),match=art.match(/assets\/([^;)]+\.webp)/);assert.ok(match,'Missing art cell '+n);assert.ok(ITEM_ART_FILES[match[1]],'Unregistered atlas '+match[1]);if(n<16)assert.equal(match[1],'m5-home-studio.webp');}
 assert.equal(homeArt(-1),'');assert.match(ITEM_ART_FILES['m5-home-studio.webp'],/^[a-f0-9]{64}$/);
});
