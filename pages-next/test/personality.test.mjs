import {test} from 'node:test';
import assert from 'node:assert/strict';
import {addStrokePoint,classifyStroke,chooseReaction,frameAt,POSES,duration,createAnimation} from '../frontend-reviewed/hoot-motion.mjs';
test('tap, jitter, broad stroke, vertical scratch and a circular trace are distinct on handset and desktop',()=>{
 assert.equal(classifyStroke([[10,10],[11,11]],140),'tap');
 assert.equal(classifyStroke([[20,20],[25,21],[40,22],[60,24],[41,23],[26,20]],150),'stroke');
 assert.equal(classifyStroke([[20,20],[21,35],[21,60],[22,25]],150),'scratch');
 for(const size of [90,150,210])for(const sign of [1,-1]){
  const points=Array.from({length:33},(_,i)=>[size*.5+size*.23*Math.cos(sign*i*Math.PI/16),size*.5+size*.24*Math.sin(sign*i*Math.PI/16)]);
  assert.equal(classifyStroke(points,size),'circle');
  assert.equal(classifyStroke(points.slice(0,10),size),'stroke');
 }
 const sample=[];for(let i=0;i<400;i++)addStrokePoint(sample,i*3,8);assert.ok(sample.length<=160);
});
test('each kind selects varied authored animations, and every new pose uses only original occupied atlas frames',()=>{
 for(const k of ['circle','stroke','scratch','pet']){
  const a=chooseReaction(k,0),b=chooseReaction(k,1);assert.notEqual(a.motion,b.motion);assert.ok(POSES[a.pose]&&POSES[b.pose]);
 }
 assert.notEqual(chooseReaction('circle',0).pose,chooseReaction('stroke',0).pose);
 const limits=[6,8,8,4,5,8,6,6,6];for(const k of Object.keys(POSES))for(let n=0;n<duration(k);n+=37){const [row,col]=frameAt(k,n);assert.ok(col<limits[row]);}
});
test('animation returns to idle, keeps eyes closed during sleep and respects reduced motion',()=>{
 let time=0;const sprite={dataset:{},style:{}},a=createAnimation(sprite,()=>time);
 a.play('cuddle');assert.equal(sprite.dataset.pose,'cuddle');time=duration('cuddle')+10;a.render();assert.equal(sprite.dataset.pose,'idle');
 a.play('toss');a.setRest(true);assert.equal(sprite.dataset.pose,'sleep');assert.equal(sprite.dataset.frame,'0:2');
 a.setRest(true,false);a.play('delight');assert.equal(sprite.dataset.pose,'sleep');
});
