import * as Sim from '../client/simulation.mjs';
const AWARDS=Object.freeze({
 question_resolved:{xp:5,interest:'Intelligence'},brainstorm:{xp:15,interest:'Creativity'},difficult_bug_fixed:{xp:40,interest:'Focus'},story_completed:{xp:50,interest:'Creativity'},research_finished:{xp:60,interest:'Exploration'},substantial_feature:{xp:150,interest:'Focus'},major_project:{xp:500,interest:'Intelligence'},sincere_praise:{xp:10,interest:'Empathy'}
});
const WORK_CATEGORIES=Object.freeze({coding:'Power',creative:'Fly',research:'Stamina',organisation:'Run',sustained:'Stamina',general:null});
const ID=/^[a-zA-Z0-9][a-zA-Z0-9_-]{7,79}$/;
const JSON_HEADERS={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:JSON_HEADERS});
const error=(message,status=400)=>json({error:message},status);
const parse=async request=>{const length=Number(request.headers.get('content-length')||0);if(length>1000000)throw new Error('Request is too large.');const raw=await request.text();if(raw.length>1000000)throw new Error('Request is too large.');return JSON.parse(raw);};
const keys=(value,names)=>value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(k=>names.includes(k));
function enrich(s){s.chatEnabled=Boolean(s.chatEnabled);s.chatEvents=Array.isArray(s.chatEvents)?s.chatEvents:[];s.actionReceipts=Array.isArray(s.actionReceipts)?s.actionReceipts:[];return s;}
function validatedImport(s,time){
 Sim.validateSave(s);if(s.createdAt>time+300000||s.createdAt<0||s.totalXP>10000000||s.inventory.length>3000||s.journal.length>3000||s.completedTrips.length>10000)throw Error('Save exceeds import limits.');
 // The old local version had no real chat events. Never import synthetic, enabled or forged chat rewards.
 for(const k of ['Intelligence','Creativity','Wisdom','Focus','Exploration','Empathy'])if(!Number.isSafeInteger(s.interests[k])||s.interests[k]<1||s.interests[k]>1000000)throw Error('Invalid interest.');
 const allowed=Object.keys(Sim.initial(time)).concat(['shelfCompanion']);const fresh={};for(const k of allowed)if(Object.hasOwn(s,k))fresh[k]=s[k];
 for(const i of fresh.inventory){if(typeof i.nickname!=='string'||i.nickname.length>36||!Number.isFinite(Date.parse(i.receivedAt)))throw Error('Invalid inventory metadata.');}
 for(const e of fresh.journal){if(!e||typeof e.id!=='string'||typeof e.title!=='string'||typeof e.body!=='string'||!Number.isFinite(Date.parse(e.at))||e.type==='chat_reward')throw Error('Invalid local journal.');}
 fresh.chatEnabled=false;fresh.chatEvents=[];fresh.actionReceipts=[];
 if(fresh.trip){if(fresh.trip.start>time+300000)throw Error('Trip begins in the future.');if(fresh.trip.start>time){const delta=fresh.trip.start-time;fresh.trip.start-=delta;fresh.trip.end-=delta;}}
 return enrich(Sim.validateSave(fresh));
}
async function row(db,owner){return db.prepare('SELECT revision,state_json,updated_at FROM home_saves WHERE owner_id=?1').bind(owner).first();}
const resultState=(r,s,now)=>({exists:true,revision:r.revision,state:s,serverTime:now});
async function initialize(db,owner,local,now){
 const s=local?validatedImport(local,now):enrich(Sim.initial(now));Sim.reconcile(s,now);
 const r=await db.prepare('INSERT OR IGNORE INTO home_saves(owner_id,revision,state_json,updated_at) VALUES(?1,1,?2,?3)').bind(owner,JSON.stringify(s),now).run();
 const current=await row(db,owner);
 return {...resultState(current,enrich(JSON.parse(current.state_json)),now),created:r.meta.changes===1};
}
async function update(db,owner,fn,now=Date.now()){
 for(let attempt=0;attempt<8;attempt++){
  const old=await row(db,owner);if(!old)return {exists:false,serverTime:now};
  const s=enrich(Sim.validateSave(JSON.parse(old.state_json)));const rec=Sim.reconcile(s,now);const before=JSON.stringify(s);const result=fn(s);Sim.syncProgression(s);Sim.syncFavourites(s);const text=JSON.stringify(s);if(text.length>900000)throw Error('Save is too large. Export it and contact Hoot before proceeding.');
  if(text===before&&!rec.changed)return {...resultState(old,s,now),result,returned:rec.result};
  const cas=await db.prepare('UPDATE home_saves SET revision=revision+1,state_json=?1,updated_at=?2 WHERE owner_id=?3 AND revision=?4').bind(text,now,owner,old.revision).run();
  if(cas.meta.changes===1)return {...resultState({revision:old.revision+1},s,now),result,returned:rec.result};
 }
 throw Error('Save changed on another device. Please retry.');
}
function applyAction(s,act,now){
 if(!keys(act,['kind','id','item','action','name','skill','passenger','setting','value','tab','collection','journal','event_id','route','perk','pin_kind','pin_id','outfit','note'])||!ID.test(act.id||''))throw Error('Invalid action.');
 const receipt=s.actionReceipts.find(x=>x.id===act.id);if(receipt){if(receipt.kind!==act.kind)throw Error('Action ID is already used.');return receipt.result;}
 let r;
 switch(act.kind){
 case 'pet':r=Sim.pet(s,now);break;
 case 'poke':r=Sim.poke(s,now);break;
 case 'use':if(typeof act.item!=='string'||!['feed','wear','give','shelf','bed','play'].includes(act.action))throw Error('Invalid item action.');r=Sim.useItem(s,act.item,act.action,now);break;
 case 'rename':if(typeof act.item!=='string'||typeof act.name!=='string'||act.name.length>36)throw Error('Invalid nickname.');Sim.rename(s,act.item,act.name);r=true;break;
 case 'depart':if(!Sim.SKILLS.includes(act.skill)||(act.passenger!==null&&typeof act.passenger!=='string')||(act.route!==undefined&&!Sim.routeInfo(act.route)))throw Error('Invalid trip.');r=Sim.startTrip(s,now,act.skill,act.passenger,Math.random,act.route||'garden-gate');break;
 case 'learn_perk':if(typeof act.perk!=='string'||!Sim.PERKS.some(p=>p.id===act.perk))throw Error('Invalid perk.');r=Sim.learnPerk(s,act.perk,now);break;
 case 'recall':r=Sim.settleTrip(s,now);break;
 case 'setting':if(!['motion','haptics','sound'].includes(act.setting)||typeof act.value!=='boolean')throw Error('Invalid setting.');s.settings[act.setting]=act.value;r=true;break;
 case 'tab':if(!['Hoot','Adventures','Collection','Journal'].includes(act.tab))throw Error('Invalid tab.');s.lastTab=act.tab;r=true;break;
 case 'collection':if(!['Owned','All designs','Badges'].includes(act.collection))throw Error('Invalid collection.');s.lastCollection=act.collection;r=true;break;
 case 'pin':if(!['item','badge'].includes(act.pin_kind)||typeof act.pin_id!=='string')throw Error('Invalid pin.');r=Sim.togglePin(s,act.pin_kind,act.pin_id);break;
 case 'save_outfit':if(typeof act.name!=='string'||!act.name.trim()||act.name.length>36)throw Error('Invalid outfit name.');r=Sim.saveOutfit(s,act.name);break;
 case 'apply_outfit':if(typeof act.outfit!=='string')throw Error('Invalid outfit ID.');r=Sim.applyOutfit(s,act.outfit,now);break;
 case 'delete_outfit':if(typeof act.outfit!=='string')throw Error('Invalid outfit ID.');r=Sim.deleteOutfit(s,act.outfit);break;
 case 'exchange':if(typeof act.item!=='string')throw Error('Invalid item ID.');r=Sim.exchangeItem(s,act.item,now);break;
 case 'edit_journal':if(typeof act.journal!=='string'||typeof act.note!=='string'||act.note.length>500)throw Error('Invalid journal note.');r=Sim.editJournalNote(s,act.journal,act.note);break;
 case 'delete_journal':if(typeof act.journal!=='string')throw Error('Invalid journal ID.');s.journal=s.journal.filter(e=>e.id!==act.journal);r=true;break;
 case 'chat_switch':if(typeof act.value!=='boolean')throw Error('Invalid chat setting.');s.chatEnabled=act.value;r=true;break;
 case 'undo_reward':{const event=s.chatEvents.find(e=>e.id===act.event_id);if(!event||event.undone){r=false;break;}event.undone=true;s.totalXP=Math.max(0,s.totalXP-event.xp);if(event.practice&&Sim.SKILLS.includes(event.practice))s.skills[event.practice]=Math.max(1,s.skills[event.practice]-1);s.interests[event.interest]=Math.max(1,s.interests[event.interest]-event.interestDelta);if(event.type==='sincere_praise'){s.happiness=Math.max(0,s.happiness-event.happyDelta);s.affection=Math.max(0,s.affection-event.affectionDelta);}s.journal=s.journal.filter(e=>e.rewardEvent!==event.id);r=true;break;}
 default:throw Error('Unknown action.');
 }
 s.actionReceipts.push({id:act.id,kind:act.kind,result:r??null});if(s.actionReceipts.length>200)s.actionReceipts.splice(0,s.actionReceipts.length-200);return r??null;
}
function reward(s,args,now){
 if(!keys(args,['event_id','event_type','milestone_id','category'])||!ID.test(args.event_id||'')||!Object.hasOwn(AWARDS,args.event_type)||!ID.test(args.milestone_id||'')||(args.category!==undefined&&!Object.hasOwn(WORK_CATEGORIES,args.category)))throw Error('Invalid reward event. Use opaque stable IDs and a fixed type.');
 if(!s.chatEnabled)return {accepted:false,disabled:true,xp:0};
 const existing=s.chatEvents.find(x=>x.id===args.event_id);if(existing){if(existing.type!==args.event_type||existing.milestone!==args.milestone_id||(existing.category||null)!==(args.category||null))throw Error('Event ID was already used for a different reward.');return {accepted:false,duplicate:true,xp:0};}
 if(s.chatEvents.length>=5000)throw Error('Reward history is full. Export before adding more.');
 const rule=AWARDS[args.event_type];const previous=s.chatEvents.filter(x=>x.milestone===args.milestone_id&&!x.undone).reduce((sum,e)=>sum+e.xp,0);
 if(!previous&&s.chatEvents.some(e=>e.milestone===args.milestone_id&&e.undone))return {accepted:false,duplicateMilestone:true,xp:0};const gain=Math.max(0,rule.xp-previous);if(!gain)return {accepted:false,duplicateMilestone:true,xp:0};
 const interest=rule.interest;const interestDelta=previous===0?1:0;
 const oldHappy=s.happiness,oldAffection=s.affection;if(args.event_type==='sincere_praise'){s.happiness=Math.min(100,s.happiness+3);s.affection=Math.min(100,s.affection+2)}
 s.totalXP+=gain;s.interests[interest]+=interestDelta;const practice=(previous===0&&args.event_type!=='sincere_praise'&&WORK_CATEGORIES[args.category])||null;if(practice)s.skills[practice]++;if(args.category==='coding'&&['difficult_bug_fixed','substantial_feature','major_project'].includes(args.event_type))Sim.badge(s,'hello-world',now);
 s.chatEvents.push({id:args.event_id,milestone:args.milestone_id,type:args.event_type,xp:gain,category:args.category||null,practice,interest,interestDelta,happyDelta:s.happiness-oldHappy,affectionDelta:s.affection-oldAffection,at:new Date(now).toISOString(),undone:false});
 s.journal.unshift({id:'journal-'+s.nextId++,type:'chat_reward',title:args.event_type.replaceAll('_',' '),body:'+'+gain+' XP · conversation reward (no transcript saved).',at:new Date(now).toISOString(),rewardEvent:args.event_id});
 return {accepted:true,xp:gain};
}
const toolDefinitions=[
 {name:'get_hoot_weather_status',description:'Read the live Bristol city weather that Hoot’s private home is using. Returns only temperature, weather category, day/night, source, freshness and whether the configured OpenWeather provider responded; never an API key, user location or save data.',inputSchema:{type:'object',additionalProperties:false,properties:{}},annotations:{readOnlyHint:true}},
 {name:'get_hoot_progress_status',description:'Read whether the owner has activated the real Hoot cloud save and explicitly enabled chat rewards. Returns level/XP and opt-in status only, not history, conversation text or personal information.',inputSchema:{type:'object',additionalProperties:false,properties:{}},annotations:{readOnlyHint:true}},
 {name:'record_hoot_milestone',description:'After the owner explicitly enables chat rewards in Hoot’s private home, record one completed meaningful milestone or sincere praise during an actual conversation with the owner. No transcript, personal information, speculative rewards or test events. Use stable opaque event and milestone IDs; same milestone upgrades award only the difference. Do not call for routine followups. Check opt-in first.',inputSchema:{type:'object',additionalProperties:false,properties:{event_id:{type:'string',pattern:'^[a-zA-Z0-9][a-zA-Z0-9_-]{7,79}$'},milestone_id:{type:'string',pattern:'^[a-zA-Z0-9][a-zA-Z0-9_-]{7,79}$'},event_type:{type:'string',enum:Object.keys(AWARDS)},category:{type:'string',enum:Object.keys(WORK_CATEGORIES),description:'Optional coarse category for one game skill point; no project names or conversation text.'}},required:['event_id','milestone_id','event_type']},annotations:{readOnlyHint:false,destructiveHint:false,idempotentHint:true}}
];
function progress(r){if(!r.exists)return {exists:false,chat_enabled:false};return {exists:true,chat_enabled:r.state.chatEnabled,level:Sim.profileLevel(r.state).level,total_xp:r.state.totalXP};}
const rpc=(id,result)=>json({jsonrpc:'2.0',id,result});
const rpcError=(id,message,code=-32602)=>json({jsonrpc:'2.0',id,error:{code,message}});
const block=(v,isError=false)=>({content:[{type:'text',text:JSON.stringify(v)}],...(isError?{isError:true}:{})});
// Weather is city-level only; no user/device location is sent. No API key
// reaches the browser. A configured OpenWeather key takes precedence.
export function wmoKind(code){return code===0?'clear':code<=3?'cloud':code<=48?'fog':code>=95?'thunder':(code>=71&&code<=77||code===85||code===86)?'snow':'rain'}
export function openWeatherKind(code){return code===800?'clear':code>800?'cloud':code>=700?'fog':code>=600?'snow':code>=300?'rain':'thunder'}
export function makeWeatherReader(fetcher=fetch){
 let last=null,pending=null;
 return async function readWeather(env,time){
  if(last&&time-last.checkedAt<15*60000)return {...last.value,available:true,stale:false};
  if(pending)return pending;
  pending=(async()=>{let primary=env.OPENWEATHER_API_KEY?'unavailable':'not_configured',value;
   try{
    if(env.OPENWEATHER_API_KEY){
     try{
      const url=new URL('https://api.openweathermap.org/data/2.5/weather');url.search=new URLSearchParams({lat:'51.4545',lon:'-2.5879',units:'metric',appid:env.OPENWEATHER_API_KEY});
      const res=await fetcher(url,{signal:AbortSignal.timeout(7000)});
      if(!res.ok){primary=res.status===401?'key_not_accepted':res.status===429?'rate_limited':'unavailable';throw Error('OpenWeather unavailable')}
      const w=await res.json(),code=w.weather?.[0]?.id,icon=w.weather?.[0]?.icon;
      if(!Number.isFinite(code)||!Number.isFinite(w.main?.temp)||!Number.isFinite(w.dt)||typeof icon!=='string')throw Error('Invalid weather');
      primary='connected';value={kind:openWeatherKind(code),temp:w.main.temp,isDay:icon.endsWith('d'),source:'OpenWeather',at:w.dt*1000};
     }catch{/* Keep the exact failure category, never expose the request URL or key. */}
    }
    if(!value){
     const url='https://api.open-meteo.com/v1/forecast?latitude=51.4545&longitude=-2.5879&current=temperature_2m,is_day,weather_code&timezone=UTC';
     const res=await fetcher(url,{signal:AbortSignal.timeout(7000)});if(!res.ok)throw Error('Weather unavailable');
     const w=(await res.json()).current;if(!Number.isFinite(w?.weather_code)||!Number.isFinite(w?.temperature_2m)||![0,1].includes(w.is_day)||!Number.isFinite(Date.parse(w.time+'Z')))throw Error('Invalid weather');
     value={kind:wmoKind(w.weather_code),temp:w.temperature_2m,isDay:w.is_day===1,source:'Open-Meteo',at:Date.parse(w.time+'Z')};
    }
    value.openweather=primary;last={value,checkedAt:time};return {...value,available:true,stale:false};
   }catch{return last?{...last.value,openweather:primary,available:true,stale:true}:{available:false,openweather:primary}}finally{pending=null}
  })();return pending;
 };
}
export function createWorker(assets={},clock=Date.now,fetcher=fetch){
 const readWeather=makeWeatherReader(fetcher);
 return {async fetch(request,env){
  const url=new URL(request.url),owner=request.headers.get('oai-authenticated-user-id'),time=clock();
  const path=url.pathname;
  if(path==='/mcp'&&request.method==='POST'){
   let m;try{m=await parse(request)}catch{return rpcError(null,'Invalid JSON',-32700)}
   const id=m?.id??null;
   if(m?.method==='server/discover')return rpc(id,{supportedVersions:['2026-07-28'],capabilities:{tools:{}}});
   if(m?.method==='initialize')return rpc(id,{protocolVersion:m.params?.protocolVersion||'2026-07-28',serverInfo:{name:'hoot-home',version:'0.2.0'},capabilities:{tools:{}}});
   if(m?.method==='notifications/initialized')return new Response(null,{status:204});
   if(m?.method==='tools/list')return rpc(id,{tools:toolDefinitions});
   if(m?.method==='tools/call'){if(!owner)return rpc(id,block({error:'Owner authentication required.'},true));if(!env.DB)return rpc(id,block({error:'Cloud save unavailable.'},true));try{
    let r;const a=m.params?.arguments||{};if(m.params?.name==='get_hoot_weather_status'&&Object.keys(a).length===0)r=await readWeather(env,time);else if(m.params?.name==='get_hoot_progress_status'&&Object.keys(a).length===0)r=progress(await update(env.DB,owner,()=>null,time));else if(m.params?.name==='record_hoot_milestone'){const v=await update(env.DB,owner,s=>reward(s,a,time),time);r={...progress(v),...(v.result||{accepted:false,disabled:true,xp:0})};}else return rpcError(id,'Unknown tool or arguments.',-32601);return rpc(id,block(r));
   }catch(e){return rpc(id,block({error:e.message},true))}}
   return rpcError(id,'Unknown method.',-32601);
  }
  if(!owner)return error('Sign in to your private Hoot home.',401);
  if(path==='/api/weather'&&request.method==='GET')return json(await readWeather(env,time));
  if(path.startsWith('/api/')){
   if(!env.DB)return error('Cloud save is temporarily unavailable.',503);
   if(request.method==='POST'&&(request.headers.get('origin')!==url.origin||!request.headers.get('content-type')?.startsWith('application/json')))return error('Same-origin JSON requests only.',403);
   try{
    if(path==='/api/save'&&request.method==='GET')return json(await update(env.DB,owner,()=>null,time));
    if(path==='/api/save/initialize'&&request.method==='POST'){const body=await parse(request);if(!keys(body,['local'])||!Object.hasOwn(body,'local'))return error('Invalid activation request.');return json(await initialize(env.DB,owner,body.local,time))}
    if(path==='/api/action'&&request.method==='POST'){const act=await parse(request);const result=await update(env.DB,owner,s=>applyAction(s,act,time),time);return json(result,result.exists?200:409)}
   }catch(e){return error(e.message,400)}
   return error('Not found.',404);
  }
  const entry=assets[path==='/'?'/index.html':path];if(request.method==='GET'&&entry){const bytes=entry.binary?Uint8Array.from(atob(entry.data),c=>c.charCodeAt(0)):entry.data;return new Response(bytes,{headers:{'Content-Type':entry.type,'Cache-Control':entry.binary?'private,max-age=86400':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; img-src 'self' data:; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'"}});}
  return error('Not found.',404);
 }};
}
export default createWorker();
