import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCottageMusic,MUSIC_KEY} from '../frontend-reviewed/music.mjs';
import {readFile} from 'node:fs/promises';
function fixture(saved=null){
 const entries=new Map(saved?[[MUSIC_KEY,JSON.stringify(saved)]]:[]),nodes=[];let downloads=0;
 const storage={getItem:k=>entries.get(k),setItem:(k,v)=>entries.set(k,v)};
 class Audio{state='suspended';destination={};resume(){this.state='running';return Promise.resolve()}createGain(){return {gain:{value:0},connect(){}}}decodeAudioData(){return Promise.resolve({duration:77.84})}createBufferSource(){const node={loop:false,started:false,stopped:false,connect(){},disconnect(){},start(){this.started=true},stop(){this.stopped=true}};nodes.push(node);return node}}
 const load=async(url,options)=>{downloads++;assert.match(url.pathname,/cottage-piano.mp3$/);assert.equal(options.credentials,'omit');return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)}}
 return {music:createCottageMusic({storage,Audio,load}),nodes,storage,downloads:()=>downloads}
}
test('music unlocks on interaction, loops, pauses when hidden and resumes without another download',async()=>{
 const f=fixture();await f.music.setActive(true);assert.equal(f.downloads(),0);await f.music.gesture();assert.equal(f.downloads(),1);assert.equal(f.nodes[0].loop,true);assert.equal(f.music.status().playing,true);
 await f.music.gesture();assert.equal(f.nodes.length,1);f.music.setActive(false);assert.equal(f.nodes[0].stopped,true);assert.equal(f.music.status().playing,false);await f.music.setActive(true);assert.equal(f.nodes.length,2);assert.equal(f.downloads(),1);
});
test('music mute and volume are independent local preferences',async()=>{
 const f=fixture({enabled:false,volume:.7});await f.music.setActive(true);await f.music.gesture();assert.equal(f.downloads(),0);await f.music.setEnabled(true);assert.equal(f.nodes.length,1);f.music.setVolume(.42);f.music.setEnabled(false);assert.deepEqual(JSON.parse(f.storage.getItem(MUSIC_KEY)),{enabled:false,volume:.42});assert.equal(f.nodes[0].stopped,true);assert.equal(f.music.status().playing,false);
});
test('bundled MP3 and source attribution are present',async()=>{
 const bytes=await readFile(new URL('../soundtrack/cottage-piano.mp3',import.meta.url));assert.ok(bytes.length>500000&&bytes.length<1000000);assert.ok(bytes[0]===0x49||bytes[0]===0xff);const note=await readFile(new URL('../soundtrack/NOTICE.md',import.meta.url),'utf8');assert.match(note,/rosko vair/);assert.match(note,/CC0/);
});
test('sound-effects ducking preserves loop and configured music volume',async()=>{
 const f=fixture();await f.music.setActive(true);await f.music.gesture();f.music.setDucking(true);assert.equal(f.music.status().playing,true);assert.equal(f.music.status().volume,.3);f.music.setDucking(false);assert.equal(f.nodes.length,1);
});
