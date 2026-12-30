import {SFX_CUES,SFX_BANK_DURATION} from './sfx-cues.mjs';
export const SFX_KEY='hoot-game-sfx-v1',SFX_SEEN='hoot-game-sfx-receipts-v1';
export function rewardCues(rows){
 const result=[],growth=rows.filter(r=>r.type==='growth').sort((a,b)=>Number(b.ref)-Number(a.ref))[0];
 if(growth){const level=Number(growth.ref),from=Number(growth.fromLevel);const milestone=level%5===0||Number.isFinite(from)&&from<level&&Math.floor(level/5)>Math.floor(from/5)||growth.areas?.length;result.push(milestone?'milestone':'level')}
 if(rows.some(r=>r.type==='growth'&&r.areas?.length))result.push('location');
 if(rows.some(r=>r.type==='adventure'&&r.full))result.push('adventure');
 if(rows.some(r=>r.type==='badge'))result.push('achievement');
 if(rows.some(r=>r.type==='quest'||r.type==='login'||r.type==='adventure'&&!r.full&&(r.xp>0||r.items?.length)))result.push('reward');
 const seq=[...new Set(result)].slice(0,3);if(rows.some(r=>r.items?.length))seq.push('pickup');return seq;
}
// A single short sound sprite, sequential cue playback. Independent local
// preference and receipt presentation only; no game state or network dependency.
export function createSfxController({storage=globalThis.localStorage,Audio=globalThis.AudioContext||globalThis.webkitAudioContext,load=globalThis.fetch?.bind(globalThis),clock=Date.now,onBusy=()=>{}}={}){
 let enabled=true,volume=.6,active=false,unlocked=false,context=null,gain=null,bank=null,loading=null,current=null,error=false;
 let queue=[],seen=new Set(),last={};
 try{const p=JSON.parse(storage?.getItem(SFX_KEY)||'null');if(typeof p?.enabled==='boolean')enabled=p.enabled;if(Number.isFinite(p?.volume))volume=Math.max(0,Math.min(1,p.volume));const ids=JSON.parse(storage?.getItem(SFX_SEEN)||'[]');if(Array.isArray(ids))seen=new Set(ids.filter(id=>typeof id==='string').slice(-128))}catch{}
 const save=()=>{try{storage?.setItem(SFX_KEY,JSON.stringify({enabled,volume}))}catch{}};
 const saveSeen=()=>{try{storage?.setItem(SFX_SEEN,JSON.stringify([...seen].slice(-128)))}catch{}};
 const status=()=>({enabled,volume,active,unlocked,playing:!!current,available:!!Audio&&!!load,error});
 function setGain(){if(gain)gain.gain.value=volume*.9}
 function busy(value){try{onBusy(value)}catch{}}
 function stop(){queue=[];if(current){try{current.onended=null;current.stop();current.disconnect()}catch{}current=null}busy(false)}
 function pump(){
  if(!enabled||!active||!unlocked||!bank||!context||current)return;
  const id=queue.shift();if(!id){busy(false);return}const cue=SFX_CUES[id];
  if(!cue){pump();return}
  try{
   if(cue.start+cue.duration>bank.duration+.08)throw Error('Invalid sound bank');
   const node=context.createBufferSource();node.buffer=bank;node.connect(gain);current=node;busy(true);
   node.onended=()=>{if(current!==node)return;try{node.disconnect()}catch{}current=null;pump()};
   node.start(0,cue.start,Math.min(cue.duration,bank.duration-cue.start));error=false;
  }catch{error=true;if(current){try{current.disconnect()}catch{}current=null}queue=[];busy(false)}
 }
 async function prepare(){
  if(!active||!enabled||!unlocked||!Audio||!load)return;
  if(loading)return loading;
  try{
   context??=new Audio();if(!gain){gain=context.createGain();gain.connect(context.destination);setGain()}
   // Resume during a real gesture, before any asynchronous asset decoding.
   const resume=context.resume();
   loading=(async()=>{await resume;if(!bank){const res=await load(new URL('./assets/sfx-bank.mp3',import.meta.url),{credentials:'omit'});if(!res.ok)throw Error('Sound pack unavailable');bank=await context.decodeAudioData(await res.arrayBuffer());if(bank.duration<SFX_BANK_DURATION-.15)throw Error('Incomplete sound pack')}error=false;pump()})();
   await loading;
  }catch{error=true;bank=null;stop()}finally{loading=null}
 }
 function gesture(){unlocked=true;return prepare()}
 function play(id,{cooldown=300}={}){
  if(!active||!enabled||!Audio||!load||!Object.hasOwn(SFX_CUES,id))return false;
  const t=clock();if(last[id]!==undefined&&t-last[id]<cooldown)return false;
  if(queue.length>=7)return false;last[id]=t;queue.push(id);if(unlocked)prepare();return true;
 }
 function reward(rows){
  const unseen=rows.filter(r=>typeof r?.id==='string'&&!seen.has(r.id));if(!unseen.length)return [];
  for(const r of unseen)seen.add(r.id);seen=new Set([...seen].slice(-128));saveSeen();
  const cues=rewardCues(unseen);for(const id of cues)play(id,{cooldown:0});return cues;
 }
 function setActive(value){active=!!value;if(!active)stop();else if(unlocked)prepare()}
 function setEnabled(value){enabled=!!value;save();if(!enabled)stop();else gesture()}
 function setVolume(value){const n=Number(value);if(!Number.isFinite(n))return;volume=Math.max(0,Math.min(1,n));setGain();save()}
 return {status,gesture,play,reward,setActive,setEnabled,setVolume};
}
