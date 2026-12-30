// One canonical shared game reducer; no runtime code extraction.
// This adapter never uses network, a device credential, or an owner's cloud save.
import * as Sim from './simulation.mjs';
import {applyGameAction} from './actions.mjs';
const FORMAT='hoot-local-beta/v1', DB='hoot-local-beta-v1', MAX=1_000_000;
const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json'}});
function enrich(s){s.chatEnabled=false;s.chatEvents=[];s.actionReceipts=Array.isArray(s.actionReceipts)?s.actionReceipts:[];return s}
export function makeBackup(s){return {format:FORMAT,state:structuredClone(s)}}
export function validateBackup(value,now=Date.now()){
 if(!value||value.format!==FORMAT||!value.state)throw Error('Choose a backup exported from the standalone beta. Cloud saves are not imported.');
 const s=structuredClone(value.state);
 if(s.chatEnabled||s.chatEvents?.length||Object.hasOwn(s,'owner_id')||Object.hasOwn(s,'pairedDevice'))throw Error('A cloud save cannot be restored in this local beta.');
 if(JSON.stringify(s).length>MAX||s.createdAt>now+300000||s.createdAt<0||s.inventory?.length>3000||s.journal?.length>3000||s.completedTrips?.length>10000||s.totalXP>10000000)throw Error('Unsupported backup size or dates.');
 const allowed=new Set([...Object.keys(Sim.initial(now)),'chatEnabled','chatEvents','actionReceipts','homeDecor','wildlifeFriends']);
 if(Object.keys(s).some(k=>!allowed.has(k)))throw Error('Unknown save fields.');
 Sim.validateSave(s);
 if(s.journal.some(e=>e.type==='chat_reward'))throw Error('Cloud reward entries cannot be imported.');
 // An imported backup has no server identity or events; keep its local replay receipts.
 if(s.actionReceipts!==undefined&&(!Array.isArray(s.actionReceipts)||s.actionReceipts.length>200||s.actionReceipts.some(r=>!r||typeof r.id!=='string'||typeof r.kind!=='string')))throw Error('Invalid action receipts.');
 if(s.trip?.start>now+300000)throw Error('Trip starts in the future.');
 return enrich(s);
}
export function makeLocalGame({store,clock=Date.now}){
 const transact=async fn=>store.transact(current=>{
  const now=clock();let s=current?.state?enrich(Sim.validateSave(current.state)):enrich(Sim.initial(now));const before=JSON.stringify(s);let growth=Sim.progressSnapshot(s);
  const reconciliation=Sim.reconcile(s,now);let result=fn(s,now);
  if(result?.replacement){s=validateBackup(result.replacement,now);growth=Sim.progressSnapshot(s);Sim.reconcile(s,now);result={restored:true}}
  Sim.syncProgression(s);Sim.syncFavourites(s);Sim.recordGrowth(s,growth,now);Sim.validateSave(s);
  const changed=before!==JSON.stringify(s);
  const revision=(current?.revision||0)+(changed||!current?1:0);
  if(JSON.stringify(s).length>MAX)throw Error('Save exceeds storage limit. Export before continuing.');
  const record={revision,state:s};
  return {record,response:{exists:true,revision,state:s,serverTime:now,result:result??null,returned:reconciliation.result}};
 });
 async function request(path,{method='GET',body}={}){
  try{
   if(path==='/api/weather'&&method==='GET')return reply({available:false,source:'Offline mode'});
   if(path==='/api/save'&&method==='GET')return reply(await transact(()=>null));
   if(path==='/api/action'&&method==='POST'){
    if(['chat_switch','undo_reward'].includes(body?.kind))return reply({error:'ChatGPT is not connected in the local beta.'},400);
    return reply(await transact((s,now)=>applyGameAction(s,body,now)));
   }
   if(path==='/api/local-restore'&&method==='POST'){
    validateBackup(body,clock());return reply(await transact(()=>({replacement:body})));
   }
   return reply({error:'Unsupported local-only action.'},400);
  }catch(e){return reply({error:String(e.message||'Local save unavailable.')},400)}
 }
 return {request};
}
export async function openLocalStore(indexedDBImpl=globalThis.indexedDB){
 if(!indexedDBImpl)throw Error('Device storage is not available.');
 const db=await new Promise((resolve,reject)=>{const r=indexedDBImpl.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('save');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Close another beta tab and try again.'))});
 return {transact(fn){return new Promise((resolve,reject)=>{
  const t=db.transaction('save','readwrite'),st=t.objectStore('save'),req=st.get('game');let result;
  req.onsuccess=()=>{try{const v=fn(req.result);st.put(v.record,'game');result=v.response}catch(e){try{t.abort()}catch{}reject(e)}};
  t.oncomplete=()=>resolve(result);t.onerror=()=>reject(t.error||Error('Local storage error'));t.onabort=()=>reject(t.error||Error('Local save not committed.'));
 })}};
}
export function createLocalTransport(){
 let ready=false,prepare,game;
 async function reconnect(){prepare??=openLocalStore().then(store=>{game=makeLocalGame({store});ready=true});try{await prepare}catch(e){prepare=null;throw e}}
 return {reconnect,exchange:reconnect,async request(p,o){await reconnect();return game.request(p,o)},async asset(name){if(!/^[a-zA-Z0-9_.-]+\.webp$/.test(name))throw Error('Invalid local asset.');return new URL('./assets/'+name,import.meta.url).href},logout:async()=>{throw Error('Local mode has no account to sign out of.')},disconnect(){ready=false;prepare=null},isConnected:()=>ready};
}
