import test from 'node:test';
import assert from 'node:assert/strict';
import {deployWorker} from '../scripts/deploy-worker.mjs';
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const token='fixture-worker-token-not-real';
const bundle=Buffer.from('export default {fetch(){return new Response("fixture")}}');
const bindings=[{name:'DB',type:'d1',id:id(1)},{name:'PAGES_ORIGIN',type:'plain_text',text:'https://fluffysealy.github.io'},{name:'HOOT_ADAPTER_SECRET',type:'secret_text'},{name:'OPENWEATHER_API_KEY',type:'secret_text'}];
function fixture({drift=false,wrongDb=false,lostSecret=false,staged=false,tamper=false,activeTamper=false}={}){
 let active=id(2), latest=staged?id(9):active, deployment=id(3), candidate=null;
 const requests=[];
 const current={id:active,bindings:wrongDb?bindings.map(x=>x.name==='DB'?{...x,id:id(9)}:x):bindings,compatibility_date:'2026-12-01',compatibility_flags:[]};
 const versions='/workers/workers/hoot-home-api/versions', deployments='/workers/scripts/hoot-home-api/deployments';
 async function fetcher(url,opt){
  assert.equal(opt.headers.Authorization,'Bearer '+token); assert.equal(opt.redirect,'error');
  const u=new URL(url);assert.equal(u.hostname,'api.cloudflare.com');
  const path=u.pathname.replace('/client/v4/accounts/'+'b'.repeat(32),'');
  const body=opt.body&&JSON.parse(opt.body);
  requests.push({path,method:opt.method,body,query:u.search});
  let result;
  if(path===deployments&&opt.method==='GET')result={deployments:[{id:deployment,versions:[{version_id:active,percentage:100}]}]};
  else if(path===versions&&opt.method==='GET')result=[{id:latest}];
  else if(path===versions+'/'+id(2))result=u.search==='?include=modules'?{...current,main_module:'bundle.mjs',modules:[{name:'bundle.mjs',content_base64:(activeTamper?Buffer.from('wrong'):bundle).toString('base64')}]}:current;
  else if(path===versions&&opt.method==='POST'){
   assert.equal(u.search,'?deploy=false');
   assert.deepEqual(body.bindings,bindings.map(b=>({name:b.name,type:'inherit',version_id:id(2)})).sort((a,b)=>a.name.localeCompare(b.name)));
   assert.equal(body.modules.length,1); assert.equal(body.main_module,'bundle.mjs');
   assert.equal(Buffer.from(body.modules[0].content_base64,'base64').compare(bundle),0);
   assert.ok(!JSON.stringify(body).includes(token));
   candidate={...current,id:id(4),main_module:body.main_module,modules:body.modules,bindings:lostSecret?bindings.slice(0,-1):bindings};
   if(tamper)candidate.modules[0].content_base64=Buffer.from('wrong').toString('base64');
   latest=drift?id(9):candidate.id;result={id:candidate.id};
  }else if(path===versions+'/'+id(4))result=candidate;
  else if(path===deployments&&opt.method==='POST'){assert.deepEqual(body,{strategy:'percentage',versions:[{version_id:id(4),percentage:100}]});active=id(4);deployment=id(5);result={id:deployment}}
  else throw new Error('unexpected fixture API request');
  return new Response(JSON.stringify({success:true,result}));
 }
 return {requests,run:mode=>deployWorker({token,bundle,mode,accountId:'b'.repeat(32),expectedD1:id(1),commit:'a'.repeat(40),fetcher})};
}
test('verify uses only GET and redacts binding values',async()=>{const f=fixture();const r=await f.run('verify');assert.equal(r.activeVersion,id(2));assert.ok(f.requests.every(x=>x.method==='GET'));assert.equal(r.bindings.length,4);assert.ok(!JSON.stringify(r).includes('fluffysealy.github.io'));assert.ok(!JSON.stringify(r).includes(token))});
test('deploy inherits all bindings pinned to active, verifies bytes and final active version',async()=>{const f=fixture();const r=await f.run('deploy');assert.equal(r.activeVersion,id(4));assert.equal(r.deploymentId,id(5));assert.equal(f.requests.filter(x=>x.method==='POST').length,2);assert.ok(f.requests.every(x=>x.path.includes('/workers/')));assert.ok(!JSON.stringify(r).includes(token))});
for(const [name,options,error] of [
 ['wrong D1',{wrongDb:true},/DB does not match/],
 ['newer staged draft',{staged:true},/newer undeployed/],
 ['candidate lost secret',{lostSecret:true},/Candidate bindings differ/],
 ['candidate module modified',{tamper:true},/digest differs/],
 ['concurrent draft',{drift:true},/changed during review/],
]) test(name+' blocks deployment',async()=>{const f=fixture(options);await assert.rejects(f.run('deploy'),error);assert.ok(!f.requests.some(r=>r.method==='POST'&&r.path.endsWith('/deployments')))});

test('frontend-only marker verifies exact active bytes and never writes, even with a staged draft',async()=>{const f=fixture({staged:true});const r=await f.run('verify-existing');assert.equal(r.activeVersion,id(2));assert.ok(f.requests.every(x=>x.method==='GET'));assert.ok(f.requests.some(x=>x.query==='?include=modules'))});
test('frontend-only marker refuses an active bundle mismatch',async()=>{const f=fixture({activeTamper:true});await assert.rejects(f.run('verify-existing'),/digest differs/);assert.ok(f.requests.every(x=>x.method==='GET'))});
