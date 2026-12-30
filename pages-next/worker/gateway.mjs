// Standalone gateway for the existing game core. No Site bearer or real save.
const OWNER='hoot-owner';
export const AUTHORIZED_ART_RELEASE=Object.freeze({"plush-collection-m4.webp":"e4beabaa7e73b6683d4d747bf1538867d25e0e705d9b66b6467a05828d977a6e","seasonal-wear-m4.webp":"4a50fec4211ef5949ca006cfd1ba55c72e956d64c79680667c2ccf564c837a7b","sleeping-plushies-m4.webp":"db22ee901f8f10827aeb7c4408795f1cd698d857b3479538610cfe30c7dfe0ab"});
const PAIR_TTL=60_000, CHALLENGE_TTL=60_000, SESSION_TTL=15*60_000;
const DEVICE_TTL=365*24*60*60_000, INACTIVE_TTL=90*24*60*60_000;
const TOKEN=/^[a-f0-9]{64}$/;
const COORD=/^[A-Za-z0-9_-]{43}$/;
const SIG=/^[a-f0-9]{128}$/;
const KEY=/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,100}$/;
const MIMES=new Set(['image/webp','image/png','image/jpeg','image/gif']);
const SAVE_LIMIT=900_000, IMPORT_LIMIT=1_900_000, ASSET_LIMIT=1_850_000;
const encoder=new TextEncoder();
const bytesHex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('');
export const hash=async input=>bytesHex(await crypto.subtle.digest('SHA-256',typeof input==='string'?encoder.encode(input):input));
const random=()=>bytesHex(crypto.getRandomValues(new Uint8Array(32)));
const unhex=s=>Uint8Array.from(s.match(/../g),x=>Number.parseInt(x,16));
export const proofMessage=(id,challenge)=>encoder.encode('hoot-device-refresh-v1\n'+id+'\n'+challenge);
const security={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const json=(obj,status=200)=>new Response(JSON.stringify(obj),{status,headers:{...security,'Content-Type':'application/json; charset=utf-8'}});
const err=(status,error)=>json({error},status);
const validSecret=v=>typeof v==='string'&&TOKEN.test(v);
function secretEqual(a,b){if(!validSecret(a)||!validSecret(b))return false;let x=0;for(let i=0;i<64;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0;}
function config(env){try{const u=new URL(env.PAGES_ORIGIN);return u.protocol==='https:'&&u.origin===env.PAGES_ORIGIN&&validSecret(env.HOOT_ADAPTER_SECRET)&&(!env.HOOT_MIGRATION_SECRET||(validSecret(env.HOOT_MIGRATION_SECRET)&&!secretEqual(env.HOOT_ADAPTER_SECRET,env.HOOT_MIGRATION_SECRET)))&&!!env.DB}catch{return false}}
const query=(env,sql,...args)=>env.DB.prepare(sql).bind(...args);
const control=env=>query(env,'SELECT active,snapshot_sha256,snapshot_revision FROM bridge_control WHERE id=1').first();
const save=env=>query(env,'SELECT revision,state_json,updated_at FROM home_saves WHERE owner_id=?',OWNER).first();
async function readBytes(request,max){
 const n=request.headers.get('content-length');if(n!==null&&(!/^[0-9]+$/.test(n)||Number(n)>max))throw new Error('Request too large.');
 if(!request.body)throw new Error('Body required.');
 const reader=request.body.getReader(),chunks=[];let total=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>max){await reader.cancel();throw new Error('Request too large.')}chunks.push(value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(total);let offset=0;for(const ch of chunks){bytes.set(ch,offset);offset+=ch.byteLength}return bytes;
}
async function readJson(request,max=SAVE_LIMIT){
 if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))throw new Error('JSON required.');
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await readBytes(request,max)));
}
const allowed=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>keys.includes(k));
function cors(response,origin){const h=new Headers(response.headers);h.set('Access-Control-Allow-Origin',origin);h.set('Vary','Origin');return new Response(response.body,{status:response.status,headers:h})}
function protectedResponse(response){const h=new Headers(response.headers);for(const[k,v]of Object.entries(security))h.set(k,v);return new Response(response.body,{status:response.status,headers:h})}
function serviceAuth(request,secret){return !request.headers.has('origin')&&secretEqual(request.headers.get('x-hoot-service'),secret)}
const WEATHER_ORIGINS=new Set(['https://hoot-offline-home.humanelatch6.chatgpt.site','https://localhost','capacitor://localhost']);
const gamePaths=new Map([['/api/save','GET'],['/api/weather','GET'],['/api/action','POST']]);

export function createGateway({core,validateSave,clock=Date.now,artRelease=AUTHORIZED_ART_RELEASE,weatherCache=()=>globalThis.caches?.default}){
 if(!core||typeof core.fetch!=='function'||typeof validateSave!=='function')throw new Error('Core and validator required.');

 // Public, fixed-city, read-only weather. It NEVER proxies owner auth or opens D1.
 // Cache key has no user input; CORS metadata is applied only after retrieval.
 async function publicWeather(request,env,time,origin){
  const url=new URL(request.url);
  if(request.method!=='GET'||url.search||!WEATHER_ORIGINS.has(origin)||request.headers.has('x-hoot-session')||request.headers.has('x-hoot-service'))return err(403,'Fixed-city weather only.');
  if(typeof core.readPublicWeather!=='function')return cors(err(503,'Weather unavailable.'),origin);
  const key=new Request(url.origin+'/public/weather');let cache;
  try{cache=weatherCache();const hit=await cache?.match(key);if(hit)return cors(hit,origin);}catch{/* optional edge cache */}
  let out={available:false};
  try{const w=await core.readPublicWeather(env,time);if(w?.available&&['clear','cloud','fog','rain','snow','thunder'].includes(w.kind)&&Number.isFinite(w.temp)&&Number.isFinite(w.at)&&typeof w.isDay==='boolean'&&['OpenWeather','Open-Meteo'].includes(w.source))out={available:true,kind:w.kind,temp:w.temp,isDay:w.isDay,source:w.source,at:w.at,stale:!!w.stale};}catch{}
  const response=new Response(JSON.stringify(out),{headers:{...security,'Cache-Control':'public, max-age='+(out.available&&!out.stale?600:60),'Content-Type':'application/json; charset=utf-8'}});
  try{await cache?.put(key,response.clone())}catch{}
  return cors(response,origin);
 }
 async function proxy(request,env,path,body){
  const origin=new URL(request.url).origin,headers={'oai-authenticated-user-id':OWNER};
  if(body!==undefined){headers['content-type']='application/json';headers.origin=origin}
  return protectedResponse(await core.fetch(new Request(origin+path,{method:request.method,headers,...(body===undefined?{}:{body:JSON.stringify(body)})}),env));
 }
 async function issue(env,time){
  await query(env,'DELETE FROM pairing_codes WHERE expires_at<=? OR used_at IS NOT NULL',time).run();
  await clean(env,time);
  const code=random();await query(env,'INSERT INTO pairing_codes(hash,expires_at) VALUES(?,?)',await hash(code),time+PAIR_TTL).run();return json({code,expiresAt:time+PAIR_TTL});
 }
 async function clean(env,time){
  await query(env,'DELETE FROM browser_sessions WHERE expires_at<=? OR revoked_at IS NOT NULL',time).run();
  await query(env,'DELETE FROM device_challenges WHERE expires_at<=? OR used_at IS NOT NULL',time).run();
 }
 async function device(env,id,time){
  return query(env,'SELECT id,public_jwk,expires_at FROM paired_devices WHERE id=? AND revoked_at IS NULL AND expires_at>? AND last_seen>?',id,time,time-INACTIVE_TTL).first();
 }
 async function issueSession(env,id,time,deviceExpiry){
  await clean(env,time);
  const token=random(),expiresAt=Math.min(time+SESSION_TTL,deviceExpiry);
  await query(env,'INSERT INTO browser_sessions(hash,device_id,expires_at) VALUES(?,?,?)',await hash(token),id,expiresAt).run();
  return json({token,expiresAt,deviceId:id,deviceExpiresAt:deviceExpiry});
 }
 async function exchange(request,env,time){
  const b=await readJson(request,2048);
  if(!allowed(b,['code','publicKey','label'])||!TOKEN.test(b.code||'')||typeof b.label!=='string'||b.label.length>40||!allowed(b.publicKey,['kty','crv','x','y'])||b.publicKey.kty!=='EC'||b.publicKey.crv!=='P-256'||!COORD.test(b.publicKey.x||'')||!COORD.test(b.publicKey.y||''))return err(400,'Invalid pairing data.');
  // Import validates the EC point before consuming the one-time code.
  const jwk={kty:'EC',crv:'P-256',x:b.publicKey.x,y:b.publicKey.y};
  await crypto.subtle.importKey('jwk',jwk,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  const r=await query(env,'UPDATE pairing_codes SET used_at=? WHERE hash=? AND used_at IS NULL AND expires_at>? RETURNING hash',time,await hash(b.code),time).first();
  if(!r)return err(401,'Pairing code expired or invalid.');
  const id=random(),expiry=time+DEVICE_TTL;
  // Avoid retaining arbitrary browser/device fingerprinting. A short
  // user-chosen label is enough to identify devices in the owner UI.
  await query(env,'INSERT INTO paired_devices(id,public_jwk,label,created_at,last_seen,expires_at) VALUES(?,?,?,?,?,?)',id,JSON.stringify(jwk),b.label.trim()||'Browser',time,time,expiry).run();
  return issueSession(env,id,time,expiry);
 }
 async function challenge(request,env,time){
  const b=await readJson(request,1024);if(!allowed(b,['deviceId'])||!TOKEN.test(b.deviceId||''))return err(400,'Invalid device.');
  if(!await device(env,b.deviceId,time))return err(401,'Device pairing expired or revoked.');
  await clean(env,time);
  const challenge=random(),expiresAt=time+CHALLENGE_TTL;
  // Cap outstanding challenges per device to prevent storage exhaustion.
  const count=await query(env,'SELECT COUNT(*) AS n FROM device_challenges WHERE device_id=? AND used_at IS NULL AND expires_at>?',b.deviceId,time).first();
  if(Number(count.n)>=10)return err(429,'Try again shortly.');
  await query(env,'INSERT INTO device_challenges(hash,device_id,expires_at) VALUES(?,?,?)',await hash(challenge),b.deviceId,expiresAt).run();
  return json({challenge,expiresAt});
 }
 async function refresh(request,env,time){
  const b=await readJson(request,2048);
  if(!allowed(b,['deviceId','challenge','signature'])||!TOKEN.test(b.deviceId||'')||!TOKEN.test(b.challenge||'')||!SIG.test(b.signature||''))return err(400,'Invalid device proof.');
  const d=await device(env,b.deviceId,time);if(!d)return err(401,'Device pairing expired or revoked.');
  const digest=await hash(b.challenge);
  const row=await query(env,'SELECT hash FROM device_challenges WHERE hash=? AND device_id=? AND used_at IS NULL AND expires_at>?',digest,b.deviceId,time).first();
  if(!row)return err(401,'Challenge expired or already used.');
  const key=await crypto.subtle.importKey('jwk',JSON.parse(d.public_jwk),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,unhex(b.signature),proofMessage(b.deviceId,b.challenge)))return err(401,'Invalid device proof.');
  const consumed=await query(env,'UPDATE device_challenges SET used_at=? WHERE hash=? AND device_id=? AND used_at IS NULL AND expires_at>? RETURNING hash',time,digest,b.deviceId,time).first();
  if(!consumed)return err(401,'Challenge expired or already used.');
  // Recheck device after proof to close revocation race; session lookup also
  // joins the device row, so no token works after device revocation.
  if(!await device(env,b.deviceId,time))return err(401,'Device revoked.');
  await query(env,'UPDATE paired_devices SET last_seen=? WHERE id=? AND revoked_at IS NULL',time,b.deviceId).run();
  return issueSession(env,b.deviceId,time,d.expires_at);
 }
 async function browserSession(request,env,time){
  const raw=request.headers.get('x-hoot-session');if(!TOKEN.test(raw||''))return null;
  return query(env,'SELECT s.hash,s.device_id FROM browser_sessions s JOIN paired_devices d ON d.id=s.device_id WHERE s.hash=? AND s.revoked_at IS NULL AND s.expires_at>? AND d.revoked_at IS NULL AND d.expires_at>? AND d.last_seen>?',await hash(raw),time,time,time-INACTIVE_TTL).first();
 }
 async function asset(request,env,path){
  const name=path.slice('/assets/'.length);if(!KEY.test(name))return err(404,'Asset not found.');
  const row=await query(env,'SELECT mime,bytes FROM private_assets WHERE name=?',name).first();
  if(!row||!MIMES.has(row.mime))return err(404,'Asset not found.');
  return new Response(new Uint8Array(row.bytes),{headers:{...security,'Content-Type':row.mime}});
 }
 async function importSave(request,env){
  const body=await readJson(request,IMPORT_LIMIT);
  if(!allowed(body,['revision','state_json','updated_at','sha256'])||!Number.isSafeInteger(body.revision)||body.revision<1||!Number.isSafeInteger(body.updated_at)||body.updated_at<0||typeof body.state_json!=='string'||encoder.encode(body.state_json).byteLength>SAVE_LIMIT||!TOKEN.test(body.sha256||''))return err(400,'Invalid snapshot.');
  if(await hash(body.state_json)!==body.sha256)return err(400,'Snapshot digest mismatches.');
  const s=JSON.parse(body.state_json);validateSave(s);
  if(typeof s.chatEnabled!=='boolean'||!Array.isArray(s.chatEvents)||!Array.isArray(s.actionReceipts))return err(400,'Complete cloud state required.');
  // Never import via normal local initialization, which strips reward history.
  const existing=await save(env);if(existing){if(existing.revision===body.revision&&await hash(existing.state_json)===body.sha256&&existing.updated_at===body.updated_at)return json({imported:false,alreadyPresent:true});return err(409,'Existing save; no overwrite.')}
  // Batch is atomic in D1. Conditional update avoids replacing a receipt if
  // concurrent import is attempted. The INSERT fails and rolls back the whole
  // batch if a save was created concurrently.
  await env.DB.batch([
   query(env,'INSERT INTO home_saves(owner_id,revision,state_json,updated_at) VALUES(?,?,?,?)',OWNER,body.revision,body.state_json,body.updated_at),
   query(env,'UPDATE bridge_control SET snapshot_sha256=?,snapshot_revision=? WHERE id=1 AND active=0 AND snapshot_sha256 IS NULL',body.sha256,body.revision)
  ]);
  return json({imported:true,revision:body.revision,sha256:body.sha256},201);
 }
 async function verifySnapshot(env){
  const row=await save(env),c=await control(env);
  return json({active:!!c?.active,exists:!!row,revision:row?.revision??null,sha256:row?await hash(row.state_json):null,recordedRevision:c?.snapshot_revision??null,recordedSha256:c?.snapshot_sha256??null,updatedAt:row?.updated_at??null});
 }
 async function admin(request,env,path,time){
  if(!serviceAuth(request,env.HOOT_MIGRATION_SECRET))return err(401,'Unauthorized.');
  const c=await control(env);
  if(request.method==='GET'&&path==='/admin/verify-snapshot')return verifySnapshot(env);
  if(request.method==='POST'&&path==='/admin/import-save'){if(c?.active)return err(409,'Migration closed.');return importSave(request,env)}
  if(request.method==='POST'&&path==='/admin/activate'){
   if(c?.active)return err(409,'Already active.');const b=await readJson(request,1024),r=await save(env);
   if(!allowed(b,['revision','sha256'])||!r||b.revision!==r.revision||b.revision!==c?.snapshot_revision||b.sha256!==c?.snapshot_sha256||await hash(r.state_json)!==b.sha256)return err(409,'Migration verification failed.');
   await query(env,'UPDATE bridge_control SET active=1 WHERE id=1 AND active=0 AND snapshot_revision=? AND snapshot_sha256=?',b.revision,b.sha256).run();
   return json({active:true});
  }
  if(request.method==='PUT'&&path.startsWith('/admin/assets/')){
   if(c?.active)return err(409,'Migration uploads closed.');
   const name=path.slice('/admin/assets/'.length),mime=request.headers.get('content-type'),digest=request.headers.get('x-content-sha256');
   if(!KEY.test(name)||!MIMES.has(mime)||!TOKEN.test(digest||''))return err(400,'Invalid asset metadata.');
   const bytes=await readBytes(request,ASSET_LIMIT);if(!bytes.byteLength||await hash(bytes)!==digest)return err(400,'Asset digest mismatches.');
   const prior=await query(env,'SELECT sha256,mime FROM private_assets WHERE name=?',name).first();
   if(prior){if(prior.sha256===digest&&prior.mime===mime)return json({alreadyPresent:true});return err(409,'Asset exists; no overwrite.')}
   await query(env,'INSERT INTO private_assets(name,mime,bytes,sha256) VALUES(?,?,?,?)',name,mime,bytes.buffer,digest).run();return json({uploaded:true,sha256:digest},201);
  }
  return err(404,'Unknown admin route.');
 }
 return {async fetch(request,env){
  try{
   const path=new URL(request.url).pathname,time=clock(),origin=request.headers.get('origin');
   if(path==='/public/weather')return await publicWeather(request,env,time,origin);
   if(!config(env))return err(503,'Service is not configured.');
   if(path.startsWith('/admin/'))return await admin(request,env,path,time);
   const c=await control(env);
   if(path.startsWith('/adapter/')){
    if(!serviceAuth(request,env.HOOT_ADAPTER_SECRET))return err(401,'Unauthorized.');
    if(!c?.active)return err(503,'Migration not active.');
    const p=path.slice('/adapter'.length);
    // Immutable release-only asset access: existing service authentication plus a
    // reviewed exact filename and SHA; this cannot overwrite, delete, or touch a save.
    if(p.startsWith('/release-assets/')&&request.method==='PUT'){
     const name=p.slice('/release-assets/'.length),expected=artRelease[name];
     if(!Object.hasOwn(artRelease,name)||request.headers.get('content-type')!=='image/webp'||request.headers.get('x-content-sha256')!==expected)return err(403,'Asset release not authorized.');
     const bytes=await readBytes(request,ASSET_LIMIT);if(!bytes.byteLength||await hash(bytes)!==expected)return err(400,'Asset digest mismatch.');
     const prior=await query(env,'SELECT sha256,mime FROM private_assets WHERE name=?',name).first();
     if(prior)return prior.sha256===expected&&prior.mime==='image/webp'?json({alreadyPresent:true,sha256:expected}):err(409,'Existing asset differs; no overwrite.');
     await query(env,'INSERT OR IGNORE INTO private_assets(name,mime,bytes,sha256) VALUES(?,?,?,?)',name,'image/webp',bytes.buffer,expected).run();
     const verify=await query(env,'SELECT sha256,mime FROM private_assets WHERE name=?',name).first();
     return verify?.sha256===expected&&verify.mime==='image/webp'?json({uploaded:true,sha256:expected},201):err(409,'Asset release not verified.');
    }
    if(p==='/pair'&&request.method==='POST')return await issue(env,time);
    if(p==='/devices'&&request.method==='GET'){const rows=await query(env,'SELECT id,label,created_at,last_seen,expires_at,revoked_at FROM paired_devices ORDER BY last_seen DESC').all();return json({devices:rows.results})}
    if(p==='/revoke'&&request.method==='POST'){
     const b=await readJson(request,1024);if(!allowed(b,['deviceId'])||(b.deviceId!==undefined&&!TOKEN.test(b.deviceId)))return err(400,'Invalid device.');
     if(b.deviceId)await query(env,'UPDATE paired_devices SET revoked_at=? WHERE id=? AND revoked_at IS NULL',time,b.deviceId).run();
     else{await query(env,'UPDATE paired_devices SET revoked_at=? WHERE revoked_at IS NULL',time).run();await query(env,'DELETE FROM pairing_codes').run()}
     return json({revoked:true})
    }
    if(p==='/mcp'&&request.method==='POST')return await proxy(request,env,p,await readJson(request,65_536));
    if(gamePaths.get(p)!==request.method)return err(404,'Unknown adapter route.');
    return await proxy(request,env,p,request.method==='POST'?await readJson(request,65_536):undefined);
   }
   // Browser routes: anonymous requests and any wrong/null origin fail. CORS
   // is not authentication; a server can forge Origin, so require session.
   if(origin!==env.PAGES_ORIGIN)return err(403,'Origin not allowed.');
   if(request.method==='OPTIONS'){
    const m=request.headers.get('access-control-request-method');
    if(!['GET','POST'].includes(m))return cors(err(405,'Method not allowed.'),origin);
    const requested=(request.headers.get('access-control-request-headers')||'').toLowerCase().split(',').map(x=>x.trim()).filter(Boolean);
    if(requested.some(x=>!['x-hoot-session','content-type'].includes(x)))return cors(err(403,'Header not allowed.'),origin);
    return new Response(null,{status:204,headers:{...security,'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, X-Hoot-Session','Access-Control-Max-Age':'600','Vary':'Origin, Access-Control-Request-Method, Access-Control-Request-Headers'}});
   }
   if(!c?.active)return cors(err(503,'Migration not active.'),origin);
   if(path==='/api/pages/exchange'&&request.method==='POST')return cors(await exchange(request,env,time),origin);
   if(path==='/api/pages/challenge'&&request.method==='POST')return cors(await challenge(request,env,time),origin);
   if(path==='/api/pages/refresh'&&request.method==='POST')return cors(await refresh(request,env,time),origin);
   const session=await browserSession(request,env,time);if(!session)return cors(err(401,'Pair Hoot to continue.'),origin);
   if(path==='/api/pages/logout'&&request.method==='POST'){await query(env,'UPDATE paired_devices SET revoked_at=? WHERE id=? AND revoked_at IS NULL',time,session.device_id).run();return cors(json({revoked:true}),origin)}
   if(path.startsWith('/assets/')&&request.method==='GET')return cors(await asset(request,env,path),origin);
   if(gamePaths.get(path)!==request.method)return cors(err(404,'Unknown game route.'),origin);
   return cors(await proxy(request,env,path,request.method==='POST'?await readJson(request,65_536):undefined),origin);
  }catch{
   // Never return SQL errors, request bodies, tokens or real save data in error.
   const response=err(400,'Request could not be processed.');
   return request.headers.get('origin')===env.PAGES_ORIGIN?cors(response,env.PAGES_ORIGIN):response;
  }
 }};
}
