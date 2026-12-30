// Execute the real built controller in an isolated DOM/IDB/API test harness.
// No actual browser binary required, and no live app, art or private state.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import {createGateway,hash} from '../worker/gateway.mjs';
import {createWorker} from '../core/worker/index.mjs';
import {initial,validateSave,xpAtLevel,syncProgression,wildlifeVisitor} from '../core/client/simulation.mjs';
const ROOT=new URL('../',import.meta.url),ORIGIN='https://code.example',BACKEND='https://backend.example';
const FILES=['cottage-detail.webp','garden-detail.webp','greenhouse-detail.webp','troopers-detail.webp','hoot-runtime-atlas.webp','hoot-original-profile.webp','toast.webp','bell-ball.webp','plush-collection-m4.webp','seasonal-wear-m4.webp','sleeping-plushies-m4.webp'];
const adapter='a'.repeat(64),migration='b'.repeat(64);
const realTimeout=setTimeout,realInterval=setInterval;
function harnessDOM(){
 const elements=new Map();
 class Element{
  constructor(){this.hidden=false;this.inert=false;this.dataset={};this.children=[];this.attributes={};this.events={};this.style={setProperty:(k,v)=>this.style[k]=v,removeProperty:k=>delete this.style[k]};this.classList={add(){},remove(){},toggle(){},contains(){return false}};this.textContent='';this.innerHTML='';this.scrollTop=0;this.offsetWidth=1}
  addEventListener(e,fn){this.events[e]=fn}
  async dispatch(e,o={}){return this.events[e]?.(o)}
  setAttribute(k,v){this.attributes[k]=v}
  removeAttribute(k){delete this.attributes[k];delete this[k]}
  getAttribute(k){return this.attributes[k]??this[k]??null}
  replaceChildren(...c){this.children=c;this.textContent='';this.innerHTML=''}
  append(c){this.children.push(c)}
  remove(){}focus(){}scrollIntoView(){}showModal(){this.open=true}close(){this.open=false}
  querySelector(q){if(q==='img')return this.image??=(new Element());if(q==='button')return new Element();return null}
  getContext(){return new Proxy({},{get:(target,p)=>target[p]??(()=>{}),set:(target,p,v)=>(target[p]=v,true)})}
 }
 const el=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id)};
 el('home').hidden=true;el('home').inert=true;el('access').hidden=false;el('sheet').hidden=true;
 const docEvents={};
 const document={hidden:false,getElementById:el,createElement:()=>new Element(),addEventListener:(e,fn)=>docEvents[e]=fn,dispatchEvent:e=>docEvents[e.type]?.(e)};
 return {document,el,Element};
}
test('real Bag entry point groups a large inventory and uses the chosen individual copy',async()=>{
 execFileSync(process.execPath,['scripts/build-pages.mjs'],{cwd:ROOT,env:{...process.env,HOOT_API_ORIGIN:BACKEND,HOOT_PAGES_RELEASE_APPROVED:'yes'}});
 const now=Date.UTC(2027,0,15,12),d=new DatabaseSync(':memory:');d.exec(readFileSync(new URL('../worker/schema.sql',import.meta.url),'utf8'));
 const DB={prepare(sql){return {bind(...args){args=args.map(x=>x instanceof ArrayBuffer?new Uint8Array(x):x);return {async first(){return d.prepare(sql).get(...args)||null},async all(){return {results:d.prepare(sql).all(...args)}},async run(){return {meta:{changes:Number(d.prepare(sql).run(...args).changes)}}}}}}}};
 const s=initial(now);s.chatEnabled=true;s.chatEvents=[];s.actionReceipts=[];s.totalXP=343;s.skills.Run=2;s.earnedLevelFloor=3;s.unlockedAreas=['attic','garden'];s.awakeUntil=now+5_000_000;
 const copies=[];
 for(let n=0;n<80;n++){const i={itemId:'apple',instanceId:'item-'+s.nextId++,receivedAt:new Date(now-(80-n)*60_000).toISOString(),nickname:'',days:{play:[],bed:[],trip:[]}};s.inventory.push(i);copies.push(i.instanceId)}
 const kept=[];for(let n=0;n<4;n++){const i={itemId:'fern-monocle',instanceId:'item-'+s.nextId++,receivedAt:new Date(now-n*60_000).toISOString(),nickname:n===1?'Grandad':'',days:{play:[],bed:[],trip:[]}};s.inventory.push(i);kept.push(i.instanceId)}s.pinnedItems=[kept[2]];
 d.prepare('INSERT INTO home_saves VALUES(?,?,?,?)').run('hoot-owner',7,JSON.stringify(s),now);d.exec('UPDATE bridge_control SET active=1 WHERE id=1');
 for(const name of FILES){const bytes=Uint8Array.of(1,2,3);d.prepare('INSERT INTO private_assets VALUES(?,?,?,?)').run(name,'image/png',bytes,await hash(bytes))}
 const env={DB,PAGES_ORIGIN:ORIGIN,HOOT_ADAPTER_SECRET:adapter,HOOT_MIGRATION_SECRET:migration},mockWeather=async()=>new Response(JSON.stringify({current:{temperature_2m:8,is_day:1,weather_code:3,time:'2027-01-01T12:00'}}));
 const gateway=createGateway({core:createWorker({},()=>now,mockWeather),validateSave,clock:()=>now});
 const svc=(path,body={})=>gateway.fetch(new Request(BACKEND+'/adapter/'+path,{method:'POST',headers:{'Content-Type':'application/json','X-Hoot-Service':adapter},body:JSON.stringify(body)}),env);
 const {code}=await(await svc('pair')).json(),paths=[];let persistentDevice;
 const restore=new Map(),save=(key,value)=>{restore.set(key,Object.getOwnPropertyDescriptor(globalThis,key));Object.defineProperty(globalThis,key,{value,configurable:true,writable:true})};
 const eventual=async(check)=>{for(let i=0;i<160;i++){if(check())return;await new Promise(r=>realTimeout(r,5))}throw Error('Controller did not reach expected state.')};
 const store=new Map();
 const fakeIdb={open(){const r={};queueMicrotask(()=>{r.result={createObjectStore(){},transaction(){const t={};t.objectStore=()=>({get(){const x={result:persistentDevice};queueMicrotask(()=>t.oncomplete());return x},put(v){persistentDevice=v;queueMicrotask(()=>t.oncomplete());return {}},delete(){persistentDevice=undefined;queueMicrotask(()=>t.oncomplete());return {}}});return t}};r.onsuccess()});return r}};
 function globals(dom,hashStr){
  globalThis.document=dom.document;globalThis.location={hash:hashStr,pathname:'/Hoot/',search:'',href:ORIGIN+'/Hoot/'+hashStr};globalThis.history={state:{},replaceState(_s,_t,url){globalThis.location.hash='';if(url){const next=new URL(String(url),ORIGIN+'/Hoot/');globalThis.location.href=next.href;globalThis.location.search=next.search}}};
 }
 try{
  save('confirm',()=>true);save('document',null);save('location',null);save('history',null);save('window',{addEventListener(){}});save('localStorage',{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)});save('indexedDB',fakeIdb);save('BroadcastChannel',undefined);save('matchMedia',()=>({matches:false}));save('Image',class{async decode(){}});
  save('setInterval',()=>0);save('setTimeout',(fn,ms)=>{const t=realTimeout(fn,ms);t.unref?.();return t});
  save('fetch',async(url,opts)=>{const headers=new Headers(opts.headers);headers.set('Origin',ORIGIN);const path=new URL(url).pathname;paths.push({path,method:opts.method||'GET',hasSession:headers.has('x-hoot-session')});return gateway.fetch(new Request(url,{...opts,headers}),env)});
  let dom=harnessDOM();globals(dom,'');await import('../dist/app.mjs?anonymous');await eventual(()=>!dom.el('access-retry').hidden);
  assert.equal(dom.el('home').hidden,true);assert.ok(!paths.some(x=>x.path==='/api/save'||x.path.startsWith('/assets/')));
  dom=harnessDOM();globals(dom,'#code='+code);await import('../dist/app.mjs?pair');await eventual(()=>!dom.el('home').hidden);
  assert.equal(dom.el('access').hidden,true);assert.equal(globalThis.location.hash,'');
  await eventual(()=>dom.el('reward-dialog').open);assert.match(dom.el('reward-list').innerHTML,/daily welcome gift/);assert.match(dom.el('reward-total').textContent,/4 XP/);await dom.el('reward-dismiss').onclick();assert.equal(dom.el('reward-dialog').open,false);
  assert.match(dom.el('scene-art').src,/^blob:/);assert.match(dom.el('owl-img').style['--hoot-atlas'],/blob:/);
  assert.deepEqual(paths.filter(x=>x.path.startsWith('/assets/')).map(x=>x.path.slice(8)).sort(),FILES.sort());assert.ok(paths.filter(x=>x.path.startsWith('/assets/')).every(x=>x.hasSession));
  assert.match(dom.el('bag-btn').innerHTML,/polish-icon-art/);assert.match(dom.el('reward-dismiss').innerHTML,/polish-icon-art/);

  const panel=dom.el('panel'),click=dataset=>panel.dispatch('click',{target:{closest:()=>({dataset})}}),change=(dataset,value)=>panel.dispatch('change',{target:{dataset,value}}),input=(dataset,value)=>panel.dispatch('input',{target:{dataset,value}});
  dom.el('bag-btn').onclick();
  assert.equal(dom.el('sheet-title').textContent,'Bag');
  assert.doesNotMatch(panel.innerHTML,/Preview the Fern outfit|Wear Fern outfit|outfit-versions/);
  assert.match(panel.innerHTML,/Find a treasure|Search items/);assert.match(panel.innerHTML,/Category/);assert.match(panel.innerHTML,/Sort by/);
  assert.match(panel.innerHTML,/×82/);assert.match(panel.innerHTML,/Clothing/);assert.match(panel.innerHTML,/Grandad/);
  assert.match(panel.innerHTML,/★ Fern Monocle/);
  await change({bagFilter:'category'},'clothing');const results=dom.el('bag-results');assert.match(results.innerHTML,/Grandad/);assert.doesNotMatch(results.innerHTML,/Bell Ball|Apple/);
  await input({bagFilter:'query'},'Grandad');assert.match(results.innerHTML,/Grandad/);assert.doesNotMatch(results.innerHTML,/★ Fern Monocle/);
  await input({bagFilter:'query'},'no matches');assert.match(results.innerHTML,/No treasures match these filters/);
  await click({action:'bag-reset'});await change({bagFilter:'category'},'fruit');await change({bagFilter:'sort'},'oldest');assert.match(results.innerHTML,/×82/);
  await click({item:copies[0]});assert.match(panel.innerHTML,/Choose an individual copy/);assert.match(panel.innerHTML,/Feed/);
  await change({bagCopy:''},copies[12]);assert.match(panel.innerHTML,new RegExp('value="'+copies[12]+'" selected'));
  const before=JSON.parse(d.prepare('SELECT state_json FROM home_saves WHERE owner_id=?').get('hoot-owner').state_json);
  await click({action:'feed'});const after=JSON.parse(d.prepare('SELECT state_json FROM home_saves WHERE owner_id=?').get('hoot-owner').state_json);
  assert.equal(after.inventory.length,before.inventory.length-1);assert.ok(!after.inventory.some(i=>i.instanceId===copies[12]));assert.ok(after.inventory.some(i=>i.instanceId===copies[0]));
  assert.ok(after.inventory.some(i=>i.instanceId===kept[1]&&i.nickname==='Grandad'));assert.ok(after.pinnedItems.includes(kept[2]));
  assert.match(panel.innerHTML,/×81/);
 }finally{for(const [key,desc] of restore){if(desc)Object.defineProperty(globalThis,key,desc);else delete globalThis[key]}}
});
