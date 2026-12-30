import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {createGateway,hash,proofMessage} from '../worker/gateway.mjs';
import {createSiteAdapter} from '../site/adapter.mjs';
import {createPagesTransport} from '../public/pages-transport.mjs';
import {createWorker} from '../core/worker/index.mjs';
import {initial,validateSave} from '../core/client/simulation.mjs';
const PAGES='https://code.example',BACKEND='https://backend.example',SITE='https://private.example';
const adapter='a'.repeat(64),migration='b'.repeat(64),OWNER='fixture-owner';
function db(){
 const d=new DatabaseSync(':memory:');d.exec(readFileSync(new URL('../worker/schema.sql',import.meta.url),'utf8'));
 function prepare(sql){return {bind(...args){args=args.map(x=>x instanceof ArrayBuffer?new Uint8Array(x):x);return {sql,args,async first(){return d.prepare(sql).get(...args)||null},async all(){return {results:d.prepare(sql).all(...args)}},async run(){return {meta:{changes:Number(d.prepare(sql).run(...args).changes)}}}}}}}
 const DB={prepare,async batch(statements){d.exec('BEGIN');try{const out=statements.map(({sql,args})=>({meta:{changes:Number(d.prepare(sql).run(...args).changes)}}));d.exec('COMMIT');return out}catch(e){d.exec('ROLLBACK');throw e}}};
 return {d,DB};
}
function harness(artRelease=undefined){
 const {d,DB}=db();let time=Date.UTC(2027,0,1,12);
 const env={DB,PAGES_ORIGIN:PAGES,HOOT_ADAPTER_SECRET:adapter,HOOT_MIGRATION_SECRET:migration},gateway=createGateway({core:createWorker({},()=>time),validateSave,clock:()=>time,...(artRelease?{artRelease}:{})});
 const req=(path,method='GET',body,headers={})=>gateway.fetch(new Request(BACKEND+path,{method,headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...headers},...(body===undefined?{}:{body:JSON.stringify(body)})}),env);
 const admin=(path,method='GET',body)=>req('/admin/'+path,method,body,{'X-Hoot-Service':migration});
 const svc=(path,method='GET',body)=>req('/adapter/'+path,method,body,{'X-Hoot-Service':adapter});
 const browser=(path,method='GET',body,token)=>req(path,method,body,{Origin:PAGES,...(token?{'X-Hoot-Session':token}:{})});
 const rpc=(name,args={})=>svc('mcp','POST',{jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}});
 async function migrate(){
  const s=initial(time);s.chatEnabled=true;s.chatEvents=[];s.actionReceipts=[];
  // Start with existing real-format cloud history, including a prior receipt.
  s.totalXP=150;s.earnedLevelFloor=3;s.unlockedAreas=['attic','garden'];s.chatEvents.push({id:'event-000001',milestone:'milestone-001',type:'substantial_feature',xp:150,interest:'Focus',interestDelta:1,happyDelta:0,affectionDelta:0,at:new Date(time).toISOString(),undone:false});
  s.actionReceipts.push({id:'receipt-0001',kind:'pet',result:2});const state_json=JSON.stringify(s),sha256=await hash(state_json),snapshot={revision:7,state_json,updated_at:time,sha256};
  const imported=await admin('import-save','POST',snapshot);assert.equal(imported.status,201);
  return snapshot;
 }
 async function activate(){const s=await migrate();assert.equal((await admin('activate','POST',{revision:s.revision,sha256:s.sha256})).status,200);return s}
 async function keypair(){const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']),{kty,crv,x,y}=await crypto.subtle.exportKey('jwk',k.publicKey);return {...k,jwk:{kty,crv,x,y}}}
 async function pair(){const r=await svc('pair','POST',{});assert.equal(r.status,200);const p=await r.json(),k=await keypair();const e=await browser('/api/pages/exchange','POST',{code:p.code,publicKey:k.jwk,label:'Fixture phone'});assert.equal(e.status,200);return {p,k,...await e.json()}}
 async function sign(id,c,k){const b=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},k.privateKey,proofMessage(id,c));return Buffer.from(b).toString('hex')}
 return {d,env,req,admin,svc,browser,rpc,migrate,activate,keypair,pair,sign,now:()=>time,advance:ms=>time+=ms,gateway};
}
const rpcData=async r=>JSON.parse((await r.json()).result.content[0].text);
test('snapshot is exact, immutable, idle before activation, and rejects wrong digest',async()=>{
 const h=harness(),snap=await h.migrate();assert.equal((await h.svc('pair','POST',{})).status,503);
 assert.deepEqual(await(await h.admin('verify-snapshot')).json(),{active:false,exists:true,revision:7,sha256:snap.sha256,recordedRevision:7,recordedSha256:snap.sha256,updatedAt:snap.updated_at});
 assert.equal((await h.admin('import-save','POST',{...snap,sha256:'0'.repeat(64)})).status,400);
 assert.equal((await h.admin('import-save','POST',{...snap,revision:8})).status,409);
 assert.equal((await h.admin('activate','POST',{revision:8,sha256:snap.sha256})).status,409);
 assert.equal((await h.admin('activate','POST',{revision:7,sha256:snap.sha256})).status,200);
 assert.equal((await h.admin('import-save','POST',snap)).status,409);
 // Remove migration credential after cutover; regular service still works.
 delete h.env.HOOT_MIGRATION_SECRET;
 const r=await h.svc('api/save');assert.equal(r.status,200);const result=(await r.json()).state;assert.equal(result.totalXP,150);assert.equal(result.progressionVersion,2);assert.equal(result.earnedLevelFloor,3);assert.ok(result.unlockedAreas.includes('garden'));
});
test('CORS, spoofed identity and MCP/action scopes fail closed',async()=>{
 const h=harness();await h.activate();
 assert.equal((await h.req('/api/save','GET',undefined,{'oai-authenticated-user-id':'hoot-owner'})).status,403);
 assert.equal((await h.browser('/api/save')).status,401);
 assert.equal((await h.req('/adapter/pair','POST',{}, {Origin:PAGES,'X-Hoot-Service':adapter})).status,401);
 const p=await h.pair();
 assert.equal((await h.req('/api/save','GET',undefined,{Origin:'https://evil.example','X-Hoot-Session':p.token})).status,403);
 assert.equal((await h.browser('/mcp','POST',{method:'tools/call'},p.token)).status,404);
 const r=await h.req('/api/save','OPTIONS',undefined,{Origin:PAGES,'Access-Control-Request-Method':'GET','Access-Control-Request-Headers':'X-Hoot-Session'});assert.equal(r.status,204);assert.equal(r.headers.get('access-control-allow-origin'),PAGES);
 assert.equal((await h.req('/api/save','OPTIONS',undefined,{Origin:PAGES,'Access-Control-Request-Method':'GET','Access-Control-Request-Headers':'X-Hoot-Service'})).status,403);
});
test('pairing replay/concurrency, expired code, device proof and revocation',async()=>{
 const h=harness();await h.activate();const {p,k,token,deviceId}=await h.pair();
 assert.equal(k.privateKey.extractable,false);
 assert.equal((await h.browser('/api/pages/exchange','POST',{code:p.code,publicKey:k.jwk,label:'Replay'})).status,401);
 const another=await(await h.svc('pair','POST',{})).json();h.advance(60_001);
 assert.equal((await h.browser('/api/pages/exchange','POST',{code:another.code,publicKey:k.jwk,label:'Expired'})).status,401);
 // Original token expires at 15 minutes, durable key still works silently.
 h.advance(15*60_000);assert.equal((await h.browser('/api/save','GET',undefined,token)).status,401);
 const {challenge}=await(await h.browser('/api/pages/challenge','POST',{deviceId})).json();
 const wrong=await h.keypair();assert.equal((await h.browser('/api/pages/refresh','POST',{deviceId,challenge,signature:await h.sign(deviceId,challenge,wrong)})).status,401);
 const signature=await h.sign(deviceId,challenge,k);
 const refreshes=await Promise.all([h.browser('/api/pages/refresh','POST',{deviceId,challenge,signature}),h.browser('/api/pages/refresh','POST',{deviceId,challenge,signature})]);assert.deepEqual(refreshes.map(r=>r.status).sort(),[200,401]);
 const newToken=(await refreshes.find(r=>r.ok).json()).token;assert.notEqual(token,newToken);
 assert.equal((await h.browser('/api/save','GET',undefined,newToken)).status,200);
 assert.equal((await h.svc('revoke','POST',{deviceId})).status,200);
 assert.equal((await h.browser('/api/save','GET',undefined,newToken)).status,401);
 assert.equal((await h.browser('/api/pages/challenge','POST',{deviceId})).status,401);
});
test('existing reward and action ledgers survive migration and adapters share same state',async()=>{
 const h=harness();await h.activate();const p=await h.pair();
 assert.equal((await rpcData(await h.rpc('record_hoot_milestone',{event_id:'event-000001',milestone_id:'milestone-001',event_type:'substantial_feature'}))).duplicate,true);
 const result=await rpcData(await h.rpc('record_hoot_milestone',{event_id:'event-000002',milestone_id:'milestone-001',event_type:'major_project'}));assert.equal(result.xp,350);
 const replay=await h.browser('/api/action','POST',{kind:'pet',id:'receipt-0001'},p.token);assert.equal(replay.status,200);assert.equal((await replay.json()).state.totalXP,500);
 const a=await h.browser('/api/action','POST',{kind:'pet',id:'new-pet-001'},p.token);assert.equal(a.status,200);
 assert.equal((await rpcData(await h.rpc('get_hoot_progress_status'))).total_xp,502);
});
test('private asset bytes are authenticated and do not use public cache',async()=>{
 const h=harness(),s=await h.migrate(),bytes=Uint8Array.of(1,2,3);
 const body=new Request(BACKEND+'/admin/assets/a.webp',{method:'PUT',headers:{'Content-Type':'image/webp','X-Hoot-Service':migration,'X-Content-SHA256':await hash(bytes)},body:bytes});
 assert.equal((await h.gateway.fetch(body,h.env)).status,201);
 assert.equal((await h.admin('activate','POST',{revision:s.revision,sha256:s.sha256})).status,200);
 assert.equal((await h.browser('/assets/a.webp')).status,401);
 const p=await h.pair(),r=await h.browser('/assets/a.webp','GET',undefined,p.token);assert.equal(r.status,200);assert.match(r.headers.get('cache-control'),/no-store/);assert.deepEqual(new Uint8Array(await r.arrayBuffer()),bytes);
});
test('Site adapter only accepts trusted configured owner and same-origin authorization',async()=>{
 const h=harness();await h.activate();const site=createSiteAdapter((url,opts)=>h.gateway.fetch(new Request(url,opts),h.env));
 const env={HOOT_SITE_OWNER_ID:OWNER,HOOT_ADAPTER_SECRET:adapter,HOOT_BACKEND_ORIGIN:BACKEND,HOOT_PAGES_URL:PAGES+'/Hoot/'};
 const req=origin=>new Request(SITE+'/api/pages/authorize',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:'{}'});
 assert.equal((await site(req(SITE),env,'other')).status,403);assert.equal((await site(req(PAGES),env,OWNER)).status,403);
 const r=await site(req(SITE),env,OWNER);assert.equal(r.status,200);
 const launch=await r.json(),u=new URL(launch.launchUrl);assert.equal(u.origin,PAGES);assert.match(u.hash,/^#code=[a-f0-9]{64}$/);assert.ok(!launch.launchUrl.includes(adapter));
});
test('browser transport reconnects silently after a fresh page load, no plaintext token persisted',async()=>{
 const h=harness();await h.activate();const p=await(await h.svc('pair','POST',{})).json();
 let saved;const store=()=>({get:async()=>saved,set:async v=>{saved=v},clear:async()=>{saved=undefined}});
 const fetcher=(url,opts)=>{const headers=new Headers(opts.headers);headers.set('Origin',PAGES);return h.gateway.fetch(new Request(url,{...opts,headers}),h.env)};
 let stripped=false;
 const transport=createPagesTransport(BACKEND,{fetcher,deviceStore:store,clock:h.now,location:{hash:'#code='+p.code,pathname:'/Hoot/',search:''},history:{state:{},replaceState(){stripped=true}}});
 await transport.exchange('Fixture device');assert.ok(stripped);assert.ok(saved.key);assert.equal(saved.key.extractable,false);assert.equal(saved.token,undefined);
 const t2=createPagesTransport(BACKEND,{fetcher,deviceStore:store,clock:h.now});await t2.reconnect();assert.equal((await t2.request('/api/save')).status,200);
 h.advance(16*60_000);assert.equal((await t2.request('/api/save')).status,200);await t2.logout();assert.equal(saved,undefined);
});

test('M4 immutable private art release rejects forged origin, wrong digest, unreviewed names, and never changes game save',async()=>{
 const bytes=Uint8Array.of(1,3,3,7),sha=await hash(bytes),name='fixture-m4.webp',h=harness({[name]:sha});const snap=await h.activate();
 const release=(file,body,headers={})=>h.gateway.fetch(new Request(BACKEND+'/adapter/release-assets/'+file,{method:'PUT',headers:{'X-Hoot-Service':adapter,'Content-Type':'image/webp','X-Content-SHA256':sha,...headers},body}),h.env);
 delete h.env.HOOT_MIGRATION_SECRET;
 assert.equal((await release(name,bytes,{Origin:PAGES})).status,401);
 assert.equal((await release(name,bytes,{'X-Hoot-Service':'0'.repeat(64)})).status,401);
 assert.equal((await release('other.webp',bytes)).status,403);
 assert.equal((await release(name,Uint8Array.of(4,4))).status,400);
 assert.equal((await release(name,bytes)).status,201);assert.equal((await release(name,bytes)).status,200);
 const row=h.d.prepare('SELECT revision,state_json FROM home_saves WHERE owner_id=?').get('hoot-owner');assert.equal(row.revision,snap.revision);assert.equal(row.state_json,snap.state_json);
 assert.equal((await h.req('/assets/'+name)).status,403);const paired=await h.pair();const img=await h.browser('/assets/'+name,'GET',undefined,paired.token);assert.deepEqual(new Uint8Array(await img.arrayBuffer()),bytes);
});
test('explicit coding milestone awards one skill point and coding badge once, with reward correction',async()=>{
 const h=harness();await h.activate();
 const request={event_id:'m4-event-004',milestone_id:'m4-milestone-04',event_type:'difficult_bug_fixed',category:'coding'};
 const receipt=await rpcData(await h.rpc('record_hoot_milestone',request));assert.ok(receipt.accepted);
 const state=()=>JSON.parse(h.d.prepare('SELECT state_json FROM home_saves WHERE owner_id=?').get('hoot-owner').state_json);
 assert.equal(state().skills.Power,2);assert.ok(state().badges['hello-world']);
 assert.equal((await rpcData(await h.rpc('record_hoot_milestone',request))).duplicate,true);
 assert.equal(state().skills.Power,2);
 const p=await h.pair();await h.browser('/api/action','POST',{kind:'undo_reward',id:'correction-004',event_id:request.event_id},p.token);
 assert.equal(state().skills.Power,1);
});
test('pin changes are owner-authenticated, idempotent, and do not fabricate pet preferences',async()=>{
 const h=harness();await h.activate();const a=await h.pair();const b=await h.pair();const copy=JSON.parse(h.d.prepare('SELECT state_json FROM home_saves WHERE owner_id=?').get('hoot-owner').state_json);const item=copy.inventory.find(i=>i.itemId==='toast-the-pigeon-original');
 const action={kind:'pin',id:'pin-007777',pin_kind:'item',pin_id:item.instanceId};
 assert.equal((await h.browser('/api/action','POST',action,a.token)).status,200);assert.equal((await h.browser('/api/action','POST',action,a.token)).status,200);
 const s=(await(await h.browser('/api/save','GET',undefined,b.token)).json()).state;
 assert.deepEqual(s.pinnedItems,[item.instanceId]);assert.deepEqual(s.inventory.find(i=>i.instanceId===item.instanceId).days,item.days);assert.equal(s.totalXP,copy.totalXP);
});

test('fixed public weather reads no game save, exposes no key/identity, refuses other origins and query input, caches results',async()=>{
 let calls=0;const t=Date.UTC(2027,0,1,12),key='fake-weather-key-fixture',core=createWorker({},()=>t,async url=>{
  calls++;assert.equal(new URL(url).searchParams.get('appid'),key);assert.equal(new URL(url).searchParams.get('lat'),'51.4545');
  return new Response(JSON.stringify({weather:[{id:500,icon:'10d'}],main:{temp:8},dt:t/1000}),{status:200});
 });
 const cache=new Map(),gateway=createGateway({core,validateSave,clock:()=>t,weatherCache:()=>({async match(req){return cache.get(req.url)?.clone()},async put(req,res){cache.set(req.url,res)}})});
 const env={OPENWEATHER_API_KEY:key,DB:{prepare(){throw Error('Weather must never access a save or database');}}},origin='https://hoot-offline-home.humanelatch6.chatgpt.site';
 const req=(path,method='GET',o=origin)=>gateway.fetch(new Request(BACKEND+path,{method,headers:{Origin:o}}),env);
 assert.equal((await req('/public/weather','POST')).status,403);
 assert.equal((await req('/public/weather?lat=9')).status,403);
 assert.equal((await req('/public/weather','GET','https://other.example')).status,403);
 assert.equal(calls,0);
 const r=await req('/public/weather');assert.equal(r.status,200);assert.equal(r.headers.get('Access-Control-Allow-Origin'),origin);const b=await r.json();assert.deepEqual(b,{available:true,kind:'rain',temp:8,isDay:true,source:'OpenWeather',at:t,stale:false});assert.doesNotMatch(JSON.stringify(b),/fake-weather-key|"openweather":/i);
 const other=await req('/public/weather','GET','https://localhost');assert.equal(other.headers.get('Access-Control-Allow-Origin'),'https://localhost');assert.equal((await other.json()).temp,8);assert.equal(calls,1);
 assert.equal((await req('/api/save')).status,503); // unrelated private route is still closed
});
