// Deploy exactly one existing Worker using the Individual Workers Editor token.
// No account-wide discovery, new resources, route changes, D1 API or secret writes.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const WORKER='hoot-home-api';
const PAGES_ORIGIN='https://fluffysealy.github.io';
const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const SHA=/^[a-f0-9]{40}$/i;
const hash=b=>createHash('sha256').update(b).digest('hex');
const deny=message=>{throw Error(message)};
function safeVersionId(x){if(!UUID.test(x||''))deny('Unexpected Worker version identifier.');return x}
function normalize(v){if(Array.isArray(v))return v.map(normalize);if(v&&typeof v==='object')return Object.fromEntries(Object.keys(v).sort().map(k=>[k,normalize(v[k])]));return v}
const equal=(a,b)=>JSON.stringify(normalize(a))===JSON.stringify(normalize(b));

export function describeBindings(version,expectedD1){
 if(!Array.isArray(version?.bindings)||!version.bindings.length)deny('No binding metadata returned; cannot prove preservation.');
 const byName=new Map();
 for(const b of version.bindings){
  if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(b?.name||'')||byName.has(b.name)||!['d1','plain_text','json','secret_text'].includes(b.type))deny('Unknown or duplicate binding; review dashboard configuration rather than guessing.');
  if(b.type==='d1'){const id=b.database_id||b.id;if(!UUID.test(id||'')||(b.database_id&&b.id&&b.database_id!==b.id))deny('Unverifiable D1 binding.');byName.set(b.name,{name:b.name,type:b.type,id})}
  else if(b.type==='plain_text'){if(typeof b.text!=='string')deny('Unverifiable runtime variable.');byName.set(b.name,{name:b.name,type:b.type,value:b.text})}
  else if(b.type==='json'){if(b.json===undefined)deny('Unverifiable JSON runtime variable.');byName.set(b.name,{name:b.name,type:b.type,value:normalize(b.json)})}
  else byName.set(b.name,{name:b.name,type:b.type}); // No secret text ever read, copied or logged.
 }
 if(byName.get('DB')?.type!=='d1'||byName.get('DB').id!==expectedD1)deny('DB does not match the expected existing Hoot D1 database.');
 if([...byName.values()].filter(x=>x.type==='d1').length!==1)deny('Unexpected additional database binding; no deploy.');
 if(byName.has('PAGES_ORIGIN')&&(byName.get('PAGES_ORIGIN').type!=='plain_text'||byName.get('PAGES_ORIGIN').value!==PAGES_ORIGIN))deny('PAGES_ORIGIN disagrees with the intended public Pages origin.');
 for(const name of ['HOOT_ADAPTER_SECRET','HOOT_MIGRATION_SECRET','OPENWEATHER_API_KEY'])if(byName.has(name)&&byName.get(name).type!=='secret_text')deny('A required sensitive binding is not a dashboard Secret.');
 return [...byName.values()].sort((a,b)=>a.name.localeCompare(b.name));
}
function deploymentId(result){
 const a=result?.deployments?.[0];
 if(!a||!UUID.test(a.id||'')||a.versions?.length!==1||a.versions[0].percentage!==100)deny('No single active version at 100%; review any gradual deployment first.');
 return {deployment:a.id,version:safeVersionId(a.versions[0].version_id)}
}
function versionSettings(v){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(v?.compatibility_date||''))deny('Missing existing compatibility date; no deploy.');
 if(v.assets&&(v.assets.jwt||v.assets.config&&Object.keys(v.assets.config).length))deny('Existing static assets detected; this code-only workflow is not for asset-backed Workers.');
 if(v.containers?.length||v.migration_tag||Object.values(v.exports||{}).some(x=>x?.type==='durable-object'))deny('Existing container or Durable Object configuration detected; no deploy.');
 if(v.usage_model&&v.usage_model!=='standard')deny('Unexpected Worker usage model; review Free plan settings.');
 const settings={compatibility_date:v.compatibility_date,compatibility_flags:v.compatibility_flags||[]};
 for(const k of ['limits','placement','cache_options','usage_model'])if(v[k]!==undefined&&v[k]!==null)settings[k]=v[k];
 return settings;
}
function verifyModule(v,bundle){
 if(v.main_module!=='bundle.mjs'||!Array.isArray(v.modules)||v.modules.length!==1)deny('Candidate does not contain exactly the reviewed single module.');
 const m=v.modules[0];if(m.name!=='bundle.mjs')deny('Unexpected candidate module.');
 if(m.content_base64!==undefined){if(hash(Buffer.from(m.content_base64,'base64'))!==hash(bundle))deny('Uploaded module digest differs from the reviewed bundle.')}
 else if(m.content_sha256!==hash(bundle)&&m.content_sha256!==createHash('sha256').update(bundle).digest('base64'))deny('Cloudflare did not return a verifiable module digest.');
}
export async function deployWorker({token,accountId,expectedD1,mode,bundle,commit,fetcher=fetch}){
 if(typeof token!=='string'||token.length<16||/\s/.test(token)||!/^([a-f0-9]{32})$/i.test(accountId||'')||!UUID.test(expectedD1||'')||!['verify','verify-existing','deploy'].includes(mode)||!SHA.test(commit||''))deny('Set only the scoped Worker deployment token and the expected account/database identifiers.');
 if(!Buffer.isBuffer(bundle)||!bundle.length||bundle.length>1_000_000||/^\s*import\s/m.test(bundle.toString('utf8')))deny('Expected one bundled ES module with no external imports.');
 const api='https://api.cloudflare.com/client/v4/accounts/'+accountId+'/workers';
 const versions='/workers/'+WORKER+'/versions',deployments='/scripts/'+WORKER+'/deployments';
 async function request(path,method='GET',body){
  let res;try{res=await fetcher(api+path,{method,headers:{'Authorization':'Bearer '+token,'Accept':'application/json',...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)}),redirect:'error',signal:AbortSignal.timeout(25_000)})}catch{deny('Cloudflare request could not complete. Inspect the target Worker; do not automatically retry a write.')}
  let data;try{data=await res.json()}catch{deny('Unexpected Cloudflare response; no further writes.')}
  if(!res.ok||data?.success!==true){const codes=(Array.isArray(data?.errors)?data.errors:[]).map(e=>e?.code).filter(Number.isInteger).slice(0,4).join(',');deny('Cloudflare '+method+' request failed (HTTP '+res.status+(codes?', codes '+codes:'')+'). No broader token or fallback.')}
  return data.result;
 }
 const getActive=async()=>deploymentId(await request(deployments));
 const getLatest=async()=>{const list=await request(versions+'?per_page=1');if(!Array.isArray(list)||!list[0])deny('No latest Worker version found.');return safeVersionId(list[0].id)};
 // A frontend-only release may prove the active module is already byte-for-byte
 // the reviewed bundle. This mode cannot upload or deploy a Worker version.
 if(mode==='verify-existing'){
  const base=await getActive(),active=await request(versions+'/'+base.version+'?include=modules');
  const bindings=describeBindings(active,expectedD1);versionSettings(active);verifyModule(active,bundle);
  if(['PAGES_ORIGIN','HOOT_ADAPTER_SECRET'].some(name=>!bindings.some(b=>b.name===name)))deny('Active Worker runtime bindings are incomplete.');
  if(!equal(await getActive(),base))deny('Active Worker changed during read-only verification.');
  return {mode,activeVersion:base.version,deploymentId:base.deployment,bindings:bindings.map(({name,type})=>({name,type})),sha256:hash(bundle)};
 }
 const base=await getActive(),latest=await getLatest();
 if(base.version!==latest)deny('A newer undeployed version exists. Review dashboard drafts before deploying; no write made.');
 const before=await request(versions+'/'+base.version),bindings=describeBindings(before,expectedD1),settings=versionSettings(before);
 const missingRuntime=['PAGES_ORIGIN','HOOT_ADAPTER_SECRET'].filter(name=>!bindings.some(b=>b.name===name));
 if(mode==='verify')return {mode,activeVersion:base.version,bindings:bindings.map(({name,type})=>({name,type})),missingRuntime,sha256:hash(bundle)};
 // A dormant first upload is allowed; code returns 503 until runtime secrets
 // are provisioned. Existing bindings remain untouched.
 const candidateBody={...settings,main_module:'bundle.mjs',modules:[{name:'bundle.mjs',content_type:'application/javascript+module',content_base64:bundle.toString('base64')}],
  bindings:bindings.map(b=>({name:b.name,type:'inherit',version_id:base.version})),
  annotations:{'workers/message':'Hoot reviewed code '+commit.slice(0,12),'workers/tag':'hoot-'+commit.slice(0,12)}};
 const staged=await request(versions+'?deploy=false','POST',candidateBody),id=safeVersionId(staged?.id);
 if(id===base.version)deny('Cloudflare returned the original version instead of a new candidate.');
 const candidate=await request(versions+'/'+id+'?include=modules');
 if(!equal(describeBindings(candidate,expectedD1),bindings))deny('Candidate bindings differ. Stopped before deploying.');
 if(!equal(versionSettings(candidate),settings))deny('Candidate version settings differ. Stopped before deploying.');
 verifyModule(candidate,bundle);
 const activeNow=await getActive(),latestNow=await getLatest();
 if(!equal(activeNow,base)||latestNow!==id)deny('Worker configuration changed during review. Candidate not deployed.');
 const deployed=await request(deployments,'POST',{strategy:'percentage',versions:[{version_id:id,percentage:100}]});
 if(!UUID.test(deployed?.id||''))deny('Deployment response did not contain a valid ID. Inspect dashboard; do not retry automatically.');
 const activeAfter=await getActive();
 if(activeAfter.version!==id||activeAfter.deployment!==deployed.id)deny('Deployment request returned, but current production version could not be verified. Inspect dashboard; do not retry automatically.');
 const final=await request(versions+'/'+id);if(!equal(describeBindings(final,expectedD1),bindings))deny('Active version metadata does not match pre-upload bindings. Inspect dashboard.');
 return {mode,previousVersion:base.version,activeVersion:id,deploymentId:deployed.id,bindings:bindings.map(({name,type})=>({name,type})),missingRuntime,sha256:hash(bundle)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{
  const mode=process.env.HOOT_DEPLOY_MODE||'verify';
  if(mode==='deploy'&&process.env.HOOT_DEPLOY_CONFIRM!=='DEPLOY-HOOT')deny('Explicit deployment confirmation required.');
  const bundle=await readFile(new URL('../worker/bundle.mjs',import.meta.url));
  const result=await deployWorker({token:process.env.HOOT_WORKER_DEPLOY_TOKEN,accountId:process.env.HOOT_CLOUDFLARE_ACCOUNT_ID,expectedD1:process.env.HOOT_EXPECTED_D1_ID,mode,bundle,commit:process.env.GITHUB_SHA});
  console.log(JSON.stringify(result,null,2));
 }catch(e){console.error('Hoot Worker:',e.message);process.exitCode=1}
}
