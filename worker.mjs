const trialIds = ['trial-a','trial-b'];
const awards = Object.freeze({task_completed:40,sincere_praise:10});
const trialSchema = {type:'string',enum:trialIds};
const eventSchema = {type:'object',additionalProperties:false,properties:{trial_id:trialSchema,event_id:{type:'string',pattern:'^fixture-[a-z0-9-]{1,60}$'},event_type:{type:'string',enum:Object.keys(awards)}},required:['trial_id','event_id','event_type']};
const tools=[
 {name:'get_hoot_trial_state',description:'Read a disposable Hoot integration-test save. Returns synthetic XP and event IDs only; not the owner’s real progression.',inputSchema:{type:'object',additionalProperties:false,properties:{trial_id:trialSchema},required:['trial_id']},annotations:{readOnlyHint:true}},
 {name:'record_hoot_trial_event',description:'Record one synthetic event in the explicitly authorized Hoot integration test. Only a confirmed test bug fix (40 XP) or sincere test praise (10 XP), no real memory, no arbitrary XP, no transcript. Stable fixture event ID. Replays do not earn XP.',inputSchema:eventSchema,annotations:{readOnlyHint:false,destructiveHint:false,idempotentHint:true}}
];
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const fail=(id,message,code=-32602)=>json({jsonrpc:'2.0',id,error:{code,message}});
const textResult=(value,isError=false)=>({content:[{type:'text',text:JSON.stringify(value)}],...(isError?{isError:true}:{})});
const validTrial=(t)=>trialIds.includes(t);
const validEvent=(a)=>a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length===3&&validTrial(a.trial_id)&&typeof a.event_id==='string'&&/^fixture-[a-z0-9-]{1,60}$/.test(a.event_id)&&Object.hasOwn(awards,a.event_type);
async function state(db,owner,trial){
 if(!validTrial(trial))throw Error('Unknown test trial.');
 const {results}=await db.prepare('SELECT event_id,event_type,xp,created_at FROM trial_events WHERE owner_id=?1 AND trial_id=?2 ORDER BY created_at,event_id').bind(owner,trial).all();
 return {trial_id:trial,test_only:true,xp:results.reduce((sum,row)=>sum+row.xp,0),events:results,complete:results.length===2};
}
async function record(db,owner,a){
 if(!validEvent(a))throw Error('Invalid test event; use the documented types and fixture IDs.');
 const result=await db.prepare('INSERT OR IGNORE INTO trial_events (owner_id,trial_id,event_id,event_type,xp,created_at) VALUES (?1,?2,?3,?4,?5,?6)').bind(owner,a.trial_id,a.event_id,a.event_type,awards[a.event_type],new Date().toISOString()).run();
 const current=await state(db,owner,a.trial_id);
 const existing=current.events.find(e=>e.event_id===a.event_id);
 if(existing&&existing.event_type!==a.event_type)throw Error('Event ID belongs to a different event type.');
 return {...current,accepted:result.meta?.changes===1,duplicate:result.meta?.changes!==1};
}
const PAGE=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hoot · Integration Lab</title><style>
:root{color-scheme:light;--ink:#283a32;--paper:#f8f4e7;--olive:#526d55;--gold:#e08a37}*{box-sizing:border-box}body{margin:0;background:#e9ead9;color:var(--ink);font:16px/1.5 system-ui,sans-serif}main{max-width:650px;margin:auto;padding:22px 18px 60px}.hero{border-radius:28px;background:#304939;color:#fff5d8;padding:26px;margin:0 0 16px;position:relative;overflow:hidden}.hero:after{content:"";position:absolute;right:-48px;top:-60px;border:1px solid #8baf81;border-radius:50%;width:220px;height:220px;pointer-events:none}small,.tag{font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:12px}.tag{display:inline-block;border:1px solid #c1b8a0;border-radius:999px;padding:6px 9px;color:#635c49;background:#efe6cf}h1{font-size:38px;margin:3px 0 8px;line-height:1.08}h2{font-size:20px;margin:0 0 8px}.card{background:var(--paper);padding:20px;border:1px solid #d2d5bf;border-radius:20px;margin-bottom:14px}.sum{display:flex;align-items:baseline;gap:10px}.number{font-weight:800;font-size:54px;letter-spacing:-2px;line-height:1.1;color:#3d6147}.label{font-size:16px;color:#50644f}.track{margin-top:12px;height:12px;background:#dcdecf;border-radius:12px;overflow:hidden}.fill{height:100%;width:0;background:#e08a37;transition:width .3s}.muted{color:#60705d;font-size:14px}.fields{display:flex;gap:8px;justify-content:space-between;align-items:center;margin:12px 0}button,select{border:1px solid #a7b8a1;padding:10px 13px;border-radius:12px;font:inherit;background:white;color:#304939}button{cursor:pointer;font-weight:700}.entry{display:grid;grid-template-columns:1fr auto;gap:4px;border-top:1px solid #d8dac8;padding:10px 0}.entry span{font-weight:700}.entry small{display:block;letter-spacing:0;text-transform:none;color:#65725e;word-break:break-word}.entry b{color:#406943}code{font-size:.85em}footer{font-size:13px;color:#52634f}@media(prefers-reduced-motion:reduce){.fill{transition:none}}
</style></head><body><main><section class="hero"><small>Project Hoot • private test bench</small><h1>Origins.</h1><p>Proof that a conversation can become a small piece of progress. No real save or memory is connected.</p></section><div class="card"><div class="fields"><span class="tag">DISPOSABLE SAVE</span><label>Trial <select id="trial"><option value="trial-a">A</option><option value="trial-b">B</option></select></label></div><div class="sum"><span class="number" id="xp">0</span><span class="label">/ 50 test XP</span></div><div class="track" role="progressbar" aria-label="Test progress" aria-valuemax="50" aria-valuemin="0" aria-valuenow="0" id="track"><div class="fill" id="fill"></div></div><p id="status" class="muted" role="status">Loading test save…</p><button id="refresh">Refresh test save</button></div><div class="card"><h2>Activity ledger</h2><div id="events"><p class="muted">No events yet.</p></div></div><div class="card"><h2>What we’re proving</h2><p>One completed test bug fix is 40 XP. One sincere test praise is 10 XP. Replaying either must never award XP twice. Trial B is independent.</p><p class="muted">This page is read-only. The private plugin records test events. There is no transcript, live pet state, or built-in character art in the lab.</p></div><footer>Project Hoot · controlled integration experiment</footer></main><script>
const el=id=>document.getElementById(id);
async function load(){const trial=el('trial').value;el('refresh').disabled=true;try{const res=await fetch('/api/trial?trial_id='+encodeURIComponent(trial),{cache:'no-store'});if(!res.ok)throw Error('Cannot load private save');const d=await res.json();if(trial!==el('trial').value)return;el('xp').textContent=d.xp;el('fill').style.width=Math.min(100,d.xp*2)+'%';el('track').setAttribute('aria-valuenow',d.xp);el('status').textContent=d.complete?'Complete · exactly two events.':d.events.length+' of 2 events accepted.';el('events').replaceChildren();if(!d.events.length){const p=document.createElement('p');p.className='muted';p.textContent='No events yet.';el('events').append(p)}for(const e of d.events){const row=document.createElement('div');row.className='entry';const left=document.createElement('div'),title=document.createElement('span'),sub=document.createElement('small'),award=document.createElement('b');title.textContent=e.event_type==='task_completed'?'Test bug fixed':'Sincere test praise';sub.textContent=e.event_id+' · '+new Date(e.created_at).toLocaleString('en-GB');award.textContent='+'+e.xp+' XP';left.append(title,sub);row.append(left,award);el('events').append(row)}}catch(e){el('status').textContent=e.message}finally{el('refresh').disabled=false}}
el('refresh').onclick=load;el('trial').onchange=load;document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});load();
</script></body></html>`;
export default {async fetch(request,env){
 const url=new URL(request.url);
 const owner=request.headers.get('oai-authenticated-user-id');
 if(url.pathname!=='/mcp'&&!owner)return json({error:'Sign in to your private Hoot lab.'},401);
 if(url.pathname!=='/mcp'&&!env.DB)return json({error:'Test database not configured.'},503);
 if(url.pathname==='/api/trial'&&request.method==='GET'){
  try{return json(await state(env.DB,owner,url.searchParams.get('trial_id')||'trial-a'))}catch{return json({error:'Could not load test save.'},400)}
 }
 if(url.pathname==='/mcp'&&request.method==='POST'){
  let m;try{m=await request.json()}catch{return fail(null,'Invalid JSON',-32700)}
  const id=m?.id??null;
  if(m?.method==='server/discover')return json({jsonrpc:'2.0',id,result:{supportedVersions:['2026-07-28'],capabilities:{tools:{}}}});
  if(m?.method==='initialize')return json({jsonrpc:'2.0',id,result:{protocolVersion:m.params?.protocolVersion||'2026-07-28',serverInfo:{name:'hoot-integration-lab',version:'0.1.0'},capabilities:{tools:{}}}});
  if(m?.method==='notifications/initialized')return new Response(null,{status:204});
  if(m?.method==='tools/list')return json({jsonrpc:'2.0',id,result:{tools}});
  if(m?.method==='tools/call'){if(!owner)return json({jsonrpc:'2.0',id,result:textResult({error:'Sign in to your private Hoot lab.'},true)},401);if(!env.DB)return json({jsonrpc:'2.0',id,result:textResult({error:'Test database not configured.'},true)},503);try{
   const p=m.params||{},a=p.arguments||{};
   let result;if(p.name==='get_hoot_trial_state'){if(Object.keys(a).length!==1||!validTrial(a.trial_id))throw Error('Invalid trial.');result=await state(env.DB,owner,a.trial_id)}
   else if(p.name==='record_hoot_trial_event'){result=await record(env.DB,owner,a)}
   else return fail(id,'Unknown tool.',-32601);
   return json({jsonrpc:'2.0',id,result:textResult(result)});
  }catch(e){return json({jsonrpc:'2.0',id,result:textResult({error:e.message==='Event ID belongs to a different event type.'?e.message:'Test event rejected or unavailable.'},true)})}}
  return fail(id,'Unknown method.',-32601);
 }
 if(url.pathname==='/'&&request.method==='GET')return new Response(PAGE,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-ancestors 'self'"}});
 return json({error:'Not found.'},404);
}};
