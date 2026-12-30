import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initial,cuddleCompanion,canCuddle,useItem,favourite,reconcile,validateSave} from '../core/client/simulation.mjs';
import {strokeEffectPulse,browserHaptic} from '../frontend-reviewed/hoot-motion.mjs';
const t=Date.UTC(2027,0,1,12),day=86400000;
test('ambient cuddle needs equipped or earned favourite; shelf/collection alone never qualifies',()=>{
 const s=initial(t),toast=s.inventory.find(i=>i.itemId==='toast-the-pigeon-original');
 assert.equal(cuddleCompanion(s),null);assert.equal(cuddleCompanion(s,true),null);
 useItem(s,toast.instanceId,'shelf',t);assert.equal(cuddleCompanion(s),null);assert.equal(cuddleCompanion(s,true),null);
 assert.equal(useItem(s,toast.instanceId,'play',t).ok,true);assert.equal(canCuddle(s,toast.instanceId),false);
 useItem(s,toast.instanceId,'give',t);assert.equal(cuddleCompanion(s).instanceId,toast.instanceId);
 useItem(s,toast.instanceId,'shelf',t);assert.equal(cuddleCompanion(s),null);
 for(let d=1;d<=2;d++)assert.equal(useItem(s,toast.instanceId,'play',t+d*day).ok,true);
 assert.equal(favourite(s,'plushie').instanceId,toast.instanceId);assert.equal(cuddleCompanion(s).instanceId,toast.instanceId);validateSave(s);
});
test('assigned bedtime companion cuddles at night, does not qualify by itself during daytime',()=>{
 const s=initial(t),toast=s.inventory.find(i=>i.itemId==='toast-the-pigeon-original');
 useItem(s,toast.instanceId,'bed',t);assert.equal(cuddleCompanion(s),null);assert.equal(cuddleCompanion(s,true).instanceId,toast.instanceId);assert.equal(canCuddle(s,toast.instanceId,true),true);
 reconcile(s,t+11*3600000);assert.equal(s.badges['soft-spot']!==undefined,true);validateSave(s);
});
test('stroke effects require real motion and throttle each pulse; unsupported haptic quietly does nothing',()=>{
 const g={x:100,y:100};assert.equal(strokeEffectPulse(g,102,104,0),false);
 assert.equal(strokeEffectPulse(g,115,100,0),true);assert.equal(strokeEffectPulse(g,130,100,80),false);
 assert.equal(strokeEffectPulse(g,117,100,200),false);assert.equal(strokeEffectPulse(g,132,100,200),true);
 assert.equal(strokeEffectPulse(g,NaN,100,400),false);
 const pulses=[];const nav={vibrate:value=>{pulses.push(value);return true}};
 assert.equal(browserHaptic('stroke',nav),true);assert.equal(browserHaptic('circle',nav),true);assert.deepEqual(pulses,[8,[18,25,18]]);
 assert.equal(browserHaptic('pet',{}),false);assert.equal(browserHaptic('pet',{vibrate(){throw Error('unavailable')}}),false);
});
