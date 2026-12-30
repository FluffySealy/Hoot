import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as Sim from '../core/client/simulation.mjs';
import {applyGameAction} from '../core/client/actions.mjs';
const now=Date.UTC(2027,0,15,12);
function fresh(){return {...Sim.initial(now),chatEnabled:false,chatEvents:[],actionReceipts:[]}}
const action=(kind,id,args={})=>({kind,id:'shared-fixture-'+id,...args});
test('normal reducer has one deterministic action/receipt path, clock and randomness injected',()=>{
 const a=fresh(),b=fresh(),pet=action('pet','pet');
 assert.equal(applyGameAction(a,pet,now),2);
 assert.equal(applyGameAction(a,pet,now),2);assert.equal(a.totalXP,2);
 applyGameAction(b,pet,now);
 const input=action('depart','depart',{skill:'Run',route:'garden-gate',passenger:null});
 assert.equal(applyGameAction(a,input,now,{random:()=>0.5}),applyGameAction(b,input,now,{random:()=>0.5}));
 assert.deepEqual(a,b);
 assert.throws(()=>applyGameAction(a,action('poke','pet'),now),/already used/);
});
test('cloud-only actions are rejected by game core unless a trusted adapter provides extension',()=>{
 const s=fresh(),c=action('chat_switch','chat',{value:true});
 assert.throws(()=>applyGameAction(s,c,now),/Unknown action/);assert.equal(s.chatEnabled,false);assert.equal(s.actionReceipts.length,0);
 const adapter=(state,act)=>{assert.equal(act.kind,'chat_switch');state.chatEnabled=act.value;return true};
 assert.equal(applyGameAction(s,c,now,{extension:adapter}),true);assert.equal(s.chatEnabled,true);
 assert.equal(applyGameAction(s,c,now,{extension:()=>{throw Error('duplicate called extension')}}),true);
});
