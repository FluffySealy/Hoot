import assert from 'node:assert/strict';
import worker from './worker.mjs';
const rows=[];
const db={prepare(sql){let args;return {bind(...v){args=v;return this},async run(){const [owner_id,trial_id,event_id,event_type,xp,created_at]=args;if(rows.some(r=>r.owner_id===owner_id&&r.trial_id===trial_id&&(r.event_id===event_id||r.event_type===event_type)))return{meta:{changes:0}};rows.push({owner_id,trial_id,event_id,event_type,xp,created_at});return{meta:{changes:1}}},async all(){const[o,t]=args;return{results:rows.filter(r=>r.owner_id===o&&r.trial_id===t).map(({event_id,event_type,xp,created_at})=>({event_id,event_type,xp,created_at}))}}}}};
const req=(path,owner,body)=>new Request('https://test.example'+path,{headers:{...(owner?{'oai-authenticated-user-id':owner}:{}),...(body?{'Content-Type':'application/json'}:{})},method:body?'POST':'GET',...(body?{body:JSON.stringify(body)}:{})});
const call=async(owner,name,args)=>{const res=await worker.fetch(req('/mcp',owner,{jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}}),{DB:db});const d=await res.json();return {status:res.status,error:d.result?.isError,data:JSON.parse(d.result?.content[0].text||'{}')}};
const state=async(o,t)=>(await call(o,'get_hoot_trial_state',{trial_id:t})).data;
const record=(o,t,id,type)=>call(o,'record_hoot_trial_event',{trial_id:t,event_id:id,event_type:type});
const bug=await record('owner-a','trial-a','fixture-bug-one','task_completed');assert.equal(bug.data.xp,40);assert.equal(bug.data.accepted,true);
const praise=await record('owner-a','trial-a','fixture-praise-one','sincere_praise');assert.equal(praise.data.xp,50);assert.equal(praise.data.events.length,2);
for(const [id,type] of [['fixture-bug-one','task_completed'],['fixture-praise-one','sincere_praise'],['fixture-bug-two','task_completed']]){const r=await record('owner-a','trial-a',id,type);assert.equal(r.data.duplicate,true);assert.equal(r.data.xp,50);}
const conflict=await record('owner-a','trial-a','fixture-bug-one','sincere_praise');assert.equal(conflict.error,true);
assert.equal((await state('owner-b','trial-a')).xp,0);assert.equal((await state('owner-a','trial-b')).xp,0);
assert.equal((await call(null,'get_hoot_trial_state',{trial_id:'trial-a'})).status,401);
assert.equal((await call('owner-a','record_hoot_trial_event',{trial_id:'trial-a',event_id:'fixture-inject',event_type:'task_completed',xp:500})).error,true);
assert.equal((await worker.fetch(req('/api/trial?trial_id=trial-a',null),{DB:db})).status,401);
const dashboard=await worker.fetch(req('/api/trial?trial_id=trial-a','owner-a'),{DB:db});assert.equal((await dashboard.json()).xp,50);
const discover=await worker.fetch(req('/mcp',null,{jsonrpc:'2.0',id:2,method:'tools/list'}),{DB:db});assert.equal((await discover.json()).result.tools.length,2);
console.log('Two-event XP, duplicate IDs, type conflict, second-owner isolation, trial isolation, injected XP and anonymous rejection passed.');
