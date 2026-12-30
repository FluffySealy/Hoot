import {openDeviceStore} from './device-store.mjs';
const TOKEN=/^[a-f0-9]{64}$/;
const PATHS=new Map([['/api/save','GET'],['/api/weather','GET'],['/api/action','POST']]);
const proofMessage=(id,challenge)=>new TextEncoder().encode('hoot-device-refresh-v1\n'+id+'\n'+challenge);
const hex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('');
export function createPagesTransport(apiOrigin,{fetcher=fetch,location=globalThis.location,history=globalThis.history,deviceStore=openDeviceStore,clock=Date.now}={}){
 const origin=new URL(apiOrigin);if(origin.protocol!=='https:'||origin.origin!==apiOrigin)throw Error('Invalid backend origin.');
 let session=null,until=0,refreshing=null,storePromise,generation=0;const urls=new Map();
 const store=()=>storePromise||=(Promise.resolve().then(deviceStore));
 function reset(){generation++;session=null;until=0;for(const url of urls.values())URL.revokeObjectURL(url);urls.clear();}
 async function installSession(v){
  if(!TOKEN.test(v.token||'')||!TOKEN.test(v.deviceId||'')||!Number.isFinite(v.expiresAt)||v.expiresAt<=clock())throw Error('Invalid session.');
  session=v.token;until=v.expiresAt;
 }
 const jsonPost=(path,body,headers={})=>fetcher(apiOrigin+path,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body),cache:'no-store',credentials:'omit',redirect:'error'});
 async function exchange(label='Browser'){
  const code=new URLSearchParams(location.hash.slice(1)).get('code');
  history.replaceState(history.state,'',location.pathname+location.search);
  if(!TOKEN.test(code||''))throw Error('Open Hoot’s private Home and choose Connect Pages.');
  const keys=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);
  const {kty,crv,x,y}=await crypto.subtle.exportKey('jwk',keys.publicKey);
  const res=await jsonPost('/api/pages/exchange',{code,publicKey:{kty,crv,x,y},label:String(label).slice(0,40)});
  if(!res.ok)throw Error('Pairing expired or unavailable.');
  const v=await res.json();await installSession(v);
  // No access token, pairing code or exportable private secret persisted.
  try{await(await store()).set({id:v.deviceId,key:keys.privateKey,expiresAt:v.deviceExpiresAt})}catch(e){try{await jsonPost('/api/pages/logout',{}, {'X-Hoot-Session':session})}catch{}reset();throw Error('Browser could not save a device credential. Pairing on this browser is not available.')}
 }
 async function refresh(){
  if(refreshing)return refreshing;
  const epoch=generation;refreshing=(async()=>{
   const d=await(await store()).get();
   if(!d||!TOKEN.test(d.id||'')||!d.key||d.key.extractable||d.expiresAt<=clock())throw Error('Pair this device once from your private Hoot Home.');
   const challengeRes=await jsonPost('/api/pages/challenge',{deviceId:d.id});
   if(challengeRes.status===401){await(await store()).clear();reset();throw Error('Device was revoked or expired. Pair it again.')}
   if(!challengeRes.ok)throw Error('Private backend unavailable; retry when connected.');
   const c=await challengeRes.json();if(!TOKEN.test(c.challenge||'')||!Number.isFinite(c.expiresAt)||c.expiresAt<=clock())throw Error('Invalid challenge.');
   const signature=hex(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},d.key,proofMessage(d.id,c.challenge)));
   const r=await jsonPost('/api/pages/refresh',{deviceId:d.id,challenge:c.challenge,signature});
   if(!r.ok)throw Error('Device refresh failed. Reconnect or pair again.');
   const v=await r.json();if(v.deviceId!==d.id)throw Error('Device response mismatch.');
   if(epoch!==generation)throw Error('Connection changed.');await installSession(v);
  })().finally(()=>{refreshing=null});
  return refreshing;
 }
 async function ensureSession(){if(!session||until-clock()<30_000)await refresh()}
 async function reconnect(){await ensureSession()} // Call on every new page load.
 async function request(path,{method='GET',body}={}){
  if(PATHS.get(path)!==method)throw Error('Unsupported game route.');
  await ensureSession();
  const send=()=>fetcher(apiOrigin+path,{method,headers:{'X-Hoot-Session':session,...(method==='POST'?{'Content-Type':'application/json'}:{})},body:method==='POST'?JSON.stringify(body):undefined,credentials:'omit',cache:'no-store',redirect:'error'});
  let r=await send();if(r.status===401){session=null;until=0;await ensureSession();r=await send()}
  // Action retries keep their original action id; core deduplicates them.
  return r;
 }
 async function asset(name){
  await ensureSession();const epoch=generation;if(!/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,100}$/.test(name))throw Error('Invalid asset name.');
  if(urls.has(name))return urls.get(name);
  const send=()=>fetcher(apiOrigin+'/assets/'+encodeURIComponent(name),{headers:{'X-Hoot-Session':session},credentials:'omit',cache:'no-store',redirect:'error'});
  let r=await send();if(r.status===401){session=null;until=0;await ensureSession();r=await send()}
  if(!r.ok||!['image/png','image/webp','image/jpeg','image/gif'].includes(r.headers.get('content-type')))throw Error('Protected asset unavailable.');
  const blob=await r.blob();if(!session||epoch!==generation)throw Error('Session changed.');
  const url=URL.createObjectURL(blob);urls.set(name,url);return url;
 }
 async function logout(){
  // Do not claim device revocation unless the backend confirms it. If offline,
  // keep the local credential and direct owner to Home's revoke-device control.
  await ensureSession();const r=await jsonPost('/api/pages/logout',{}, {'X-Hoot-Session':session});
  if(!r.ok)throw Error('Could not revoke this device yet.');
  reset();await(await store()).clear();
 }
 async function forgetLocal(){reset();await(await store()).clear()} // Not a server revocation!
 return {exchange,reconnect,request,asset,logout,forgetLocal,disconnect:reset,isConnected:()=>Boolean(session&&clock()<until)};
}
