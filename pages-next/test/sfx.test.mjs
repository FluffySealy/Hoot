import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {SFX_CUES,SFX_BANK_DURATION,SFX_FIXTURE_SHA256} from '../frontend-reviewed/sfx-cues.mjs';
import {createSfxController,rewardCues,SFX_KEY,SFX_SEEN} from '../frontend-reviewed/sfx.mjs';
const row=(id,type,more={})=>({id,type,xp:0,items:[],...more});
test('all eleven named cues cover actual receipt types, milestone thresholds and location unlocks with a bounded sequence',()=>{
 assert.equal(Object.keys(SFX_CUES).length,11);
 assert.ok(Object.hasOwn(SFX_CUES,'happy-hoot')&&Object.hasOwn(SFX_CUES,'request-hoot'));
 assert.deepEqual(rewardCues([row('1','adventure',{full:true,xp:10,items:['apple']}),row('2','badge'),row('3','quest')]),['adventure','achievement','reward','pickup']);
 assert.deepEqual(rewardCues([row('a','growth',{ref:'5',areas:['garden']}),row('b','adventure',{full:true,items:['apple']}),row('c','badge')]),['milestone','location','adventure','pickup']);
 assert.deepEqual(rewardCues([row('x','growth',{ref:'21',fromLevel:19})]),['milestone']);
 assert.deepEqual(rewardCues([row('x','growth',{ref:'7',fromLevel:6})]),['level']);
 assert.deepEqual(rewardCues([row('r','adventure',{full:false})]),[]);
 assert.deepEqual(rewardCues([row('g','login',{xp:4,items:['apple']})]),['reward','pickup']);
});
function fixture(store=new Map()){
 const storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},nodes=[],busy=[];let time=1000,downloads=0;
 class Audio{destination={};state='suspended';resume(){this.state='running';return Promise.resolve()}createGain(){return {gain:{value:1},connect(){}}}decodeAudioData(){return Promise.resolve({duration:SFX_BANK_DURATION})}createBufferSource(){const n={connect(){},disconnect(){},start(...args){this.started=args},stop(){this.stopped=true}};nodes.push(n);return n}}
 const load=async (url,o)=>{assert.match(url.pathname,/assets\/sfx-bank\.mp3$/);assert.equal(o.credentials,'omit');downloads++;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)}};
 return {sfx:createSfxController({storage,Audio,load,clock:()=>time,onBusy:x=>busy.push(x)}),nodes,busy,store,downloads:()=>downloads,advance:ms=>time+=ms};
}
test('foreground gesture unlocks the bank; cue offsets play sequentially, only once per receipt',async()=>{
 const f=fixture();f.sfx.setActive(true);const rows=[row('gift-1','login',{xp:4,items:['apple']})];
 assert.deepEqual(f.sfx.reward(rows),['reward','pickup']);assert.equal(f.downloads(),0);assert.equal(f.nodes.length,0);
 await f.sfx.gesture();assert.equal(f.downloads(),1);assert.equal(f.nodes.length,1);assert.deepEqual(f.nodes[0].started,[0,SFX_CUES.reward.start,SFX_CUES.reward.duration]);
 f.nodes[0].onended();assert.equal(f.nodes.length,2);assert.deepEqual(f.nodes[1].started,[0,SFX_CUES.pickup.start,SFX_CUES.pickup.duration]);f.nodes[1].onended();assert.equal(f.sfx.status().playing,false);
 assert.deepEqual(f.sfx.reward(rows),[]);assert.equal(f.nodes.length,2);assert.deepEqual(JSON.parse(f.store.get(SFX_SEEN)),['gift-1']);assert.equal(f.downloads(),1);
 const other=fixture(f.store);other.sfx.setActive(true);assert.deepEqual(other.sfx.reward(rows),[]);await other.sfx.gesture();assert.equal(other.nodes.length,0);
});
test('local mute and volume persist, hibernation stops queued sound, unavailable audio is harmless',async()=>{
 const f=fixture();f.sfx.setActive(true);await f.sfx.gesture();assert.equal(f.sfx.play('happy-hoot'),true);assert.equal(f.sfx.play('happy-hoot',{cooldown:1400}),false);
 await f.sfx.gesture();assert.equal(f.nodes.length,1);f.sfx.setVolume(.25);f.sfx.setEnabled(false);assert.equal(f.nodes[0].stopped,true);assert.deepEqual(JSON.parse(f.store.get(SFX_KEY)),{enabled:false,volume:.25});assert.equal(f.sfx.play('eat'),false);
 f.sfx.setEnabled(true);await f.sfx.gesture();assert.equal(f.sfx.play('eat'),true);await f.sfx.gesture();f.sfx.setActive(false);assert.equal(f.nodes[1].stopped,true);assert.equal(f.sfx.play('request-hoot'),false);
 const unsupported=createSfxController({storage:null,Audio:null,load:null});unsupported.setActive(true);assert.equal(unsupported.play('eat'),false);assert.equal(unsupported.status().available,false);
});
test('bank cue windows never overlap; public fixture contains only the reviewed silent audio file',async()=>{
 const bytes=await readFile(new URL('../audio/fixture-silent.mp3',import.meta.url));assert.equal(createHash('sha256').update(bytes).digest('hex'),SFX_FIXTURE_SHA256);
 let end=0;for(const c of Object.values(SFX_CUES)){assert.ok(c.start>=end-.000001&&c.duration>0);end=c.start+c.duration}assert.ok(end<=SFX_BANK_DURATION);
 const notice=await readFile(new URL('../audio/NOTICE.md',import.meta.url),'utf8');assert.match(notice,/Pixabay Content License/);assert.match(notice,/LazyChillZone/);
});
