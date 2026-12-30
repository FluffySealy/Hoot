// Local-only music preference; never a gameplay mutation or synced save.
export const MUSIC_KEY='hoot-cottage-music-v1';
export function createCottageMusic({storage=globalThis.localStorage,Audio=globalThis.AudioContext||globalThis.webkitAudioContext,load=globalThis.fetch?.bind(globalThis)}={}){
 let enabled=true,volume=.3;
 try{const p=JSON.parse(storage?.getItem(MUSIC_KEY)||'null');if(typeof p?.enabled==='boolean')enabled=p.enabled;if(Number.isFinite(p?.volume))volume=Math.max(0,Math.min(1,p.volume))}catch{}
 let ducked=false,active=false,unlocked=false,context=null,gain=null,buffer=null,pending=null,source=null,error=false;
 function save(){try{storage?.setItem(MUSIC_KEY,JSON.stringify({enabled,volume}))}catch{}}
 function status(){return {enabled,volume,playing:!!source&&!error&&context?.state==='running',needsGesture:enabled&&!unlocked,error}}
 function stop(){if(source){try{source.stop();source.disconnect()}catch{}source=null}}
 function setGain(){if(gain){const value=volume*.55*(ducked ? .42 : 1);if(gain.gain.setTargetAtTime)gain.gain.setTargetAtTime(value,context.currentTime,.06);else gain.gain.value=value}}
 function setDucking(value){ducked=!!value;setGain()}
 async function start(){
  if(!enabled||!active||!unlocked||!Audio||!load||source||pending)return;
  try{
   context??=new Audio();if(!gain){gain=context.createGain();gain.connect(context.destination);setGain()}
   // Resume in the same trusted user interaction before awaiting the file.
   const resumed=context.resume();pending=(async()=>{await resumed;if(!buffer){const r=await load(new URL('./cottage-piano.mp3',import.meta.url),{credentials:'omit'});if(!r.ok)throw Error('Music unavailable');buffer=await context.decodeAudioData(await r.arrayBuffer())}if(!enabled||!active)return;const node=context.createBufferSource();node.buffer=buffer;node.loop=true;node.connect(gain);node.start();source=node;error=false})();
   await pending;
  }catch{error=true;stop()}finally{pending=null}
 }
 function gesture(){unlocked=true;return start()}
 function setActive(value){active=!!value;if(!active){stop();return}return start()}
 function setEnabled(value){enabled=!!value;save();if(!enabled){stop();return}return gesture()}
 function setVolume(value){const n=Number(value);if(!Number.isFinite(n))return;volume=Math.max(0,Math.min(1,n));setGain();save()}
 return {status,gesture,setActive,setEnabled,setVolume,setDucking};
}
