// Execute the real built controller in an isolated DOM/IDB/API test harness.
// No actual browser binary required, and no live app, art or private state.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import {createGateway,hash} from '../worker/gateway.mjs';
import {createWorker} from '../core/worker/index.mjs';
import {ITEMS,initial,validateSave,xpAtLevel,syncProgression,wildlifeVisitor} from '../core/client/simulation.mjs';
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
test('real Pages controller fails closed, pairs once, fetches protected art, preserves cloud behavior and silently reconnects',async()=>{
 execFileSync(process.execPath,['scripts/build-pages.mjs'],{cwd:ROOT,env:{...process.env,HOOT_API_ORIGIN:BACKEND,HOOT_PAGES_RELEASE_APPROVED:'yes'}});
 const now=Date.UTC(2027,0,15,12),d=new DatabaseSync(':memory:');d.exec(readFileSync(new URL('../worker/schema.sql',import.meta.url),'utf8'));
 const DB={prepare(sql){return {bind(...args){args=args.map(x=>x instanceof ArrayBuffer?new Uint8Array(x):x);return {async first(){return d.prepare(sql).get(...args)||null},async all(){return {results:d.prepare(sql).all(...args)}},async run(){return {meta:{changes:Number(d.prepare(sql).run(...args).changes)}}}}}}}};
 const s=initial(now);s.chatEnabled=true;s.chatEvents=[];s.actionReceipts=[];s.totalXP=343;s.skills.Run=2;s.earnedLevelFloor=3;s.unlockedAreas=['attic','garden'];s.awakeUntil=now+5_000_000;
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
  save('document',null);save('location',null);save('history',null);save('window',{addEventListener(){}});save('localStorage',{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)});save('indexedDB',fakeIdb);save('BroadcastChannel',undefined);save('matchMedia',()=>({matches:false}));save('Image',class{async decode(){}});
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
  assert.ok(persistentDevice.key);assert.equal(persistentDevice.key.extractable,false);assert.equal(persistentDevice.token,undefined);
  await dom.el('room-next').onclick();assert.equal(dom.el('area-name').textContent,'The Garden');
  dom.el('bag-btn').onclick();assert.match(dom.el('panel').innerHTML,/blob:/);dom.el('close-sheet').onclick();
  dom.el('menu-btn').onclick();assert.match(dom.el('panel').innerHTML,/Level 3/);assert.match(dom.el('panel').innerHTML,/Daily quests/);assert.match(dom.el('panel').innerHTML,/Game sound effects/);assert.match(dom.el('panel').innerHTML,/Sound effects volume/);assert.match(dom.el('panel').innerHTML,/progress-trait/);assert.match(dom.el('panel').innerHTML,/Quick, nimble feet/);assert.match(dom.el('panel').innerHTML,/Wisdom/);assert.match(dom.el('panel').innerHTML,/perk-locked/);assert.match(dom.el('panel').innerHTML,/perk-available/);
  assert.match(dom.el('panel').innerHTML,/Desk companion/);const beforeDesk=d.prepare('SELECT state_json FROM home_saves WHERE owner_id=?').get('hoot-owner').state_json;
  await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{action:'desk-toggle'}})}});
  assert.equal(dom.el('full-view').hidden,false);assert.equal(globalThis.location.search,'?view=mini');assert.equal(globalThis.location.hash,'');
  assert.equal(d.prepare('SELECT state_json FROM home_saves WHERE owner_id=?').get('hoot-owner').state_json,beforeDesk);
  dom.el('full-view').onclick();assert.equal(dom.el('full-view').hidden,true);assert.equal(globalThis.location.search,'');
  dom.el('menu-btn').onclick();await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{action:'desk-window'}})}});assert.equal(dom.el('full-view').hidden,false);dom.el('full-view').onclick();dom.el('menu-btn').onclick();

  assert.doesNotMatch(dom.el('panel').innerHTML,/data-action="(?:pet|poke)"/);
  assert.match(dom.el('panel').innerHTML,/Stroke Hoot in the room/);
  await dom.el('close-sheet').onclick();
  await dom.el('owl').dispatch('click',{detail:0});
  await eventual(()=>JSON.parse(d.prepare('SELECT state_json FROM home_saves WHERE owner_id=?').get('hoot-owner').state_json).totalXP===349);
  dom.el('menu-btn').onclick();
  assert.equal(JSON.parse(d.prepare('SELECT state_json FROM home_saves WHERE owner_id=?').get('hoot-owner').state_json).totalXP,349);
  // M4: learnt perk purchase and specific non-Garden route from the actual controller.
  await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{action:'learn-perk',perk:'quick-feet'}})}});
  let state=JSON.parse(d.prepare('SELECT state_json FROM home_saves WHERE owner_id=?').get('hoot-owner').state_json);
  assert.ok(state.perks.includes('quick-feet'));assert.equal(state.totalXP,349);assert.match(dom.el('panel').innerHTML,/perk-learned/);assert.match(dom.el('panel').innerHTML,/Unlocked · learned/);
  assert.equal(dom.el('reward-dialog').open,true);assert.match(dom.el('reward-list').innerHTML,/First Trick/);assert.match(dom.el('reward-list').innerHTML,/badge-art.*?m5-badge-medals\.webp/);
  await dom.el('reward-dismiss').onclick();assert.equal(dom.el('reward-dialog').open,false);
  // Badge UI uses distinct atlas art while preserving earned state and details.
  await dom.el('tabs').dispatch('click',{target:{closest:()=>({dataset:{tab:'Collection'}})}});
  await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{action:'collect',value:'Badges'}})}});
  assert.equal((dom.el('panel').innerHTML.match(/m5-badge-medals\.webp/g)||[]).length,14);
  assert.match(dom.el('panel').innerHTML,/aria-label="First Trick, Earned"/);
  assert.match(dom.el('panel').innerHTML,/aria-label="One Year Together, Locked"/);
  await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{badge:'first-trick'}})}});
  assert.match(dom.el('panel').innerHTML,/badge-detail.*?m5-badge-medals\.webp/);
  assert.match(dom.el('panel').innerHTML,/Learn your first perk/);
  await dom.el('tabs').dispatch('click',{target:{closest:()=>({dataset:{tab:'Quests'}})}});
  assert.match(dom.el('panel').innerHTML,/A little affection/);assert.match(dom.el('panel').innerHTML,/1 of 3|1 \/ 3/);
  assert.match(dom.el('panel').innerHTML,/Collected today/);assert.match(dom.el('panel').innerHTML,/Recent rewards/);assert.match(dom.el('panel').innerHTML,/gift-calendar/);assert.match(dom.el('panel').innerHTML,/quest-icon.*?polish-icon-art/);
  await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{action:'claim-login'}})}});
  assert.equal(dom.el('reward-dialog').open,false);assert.equal(JSON.parse(d.prepare('SELECT state_json FROM home_saves WHERE owner_id=?').get('hoot-owner').state_json).totalXP,349);
  await dom.el('tabs').dispatch('click',{target:{closest:()=>({dataset:{tab:'Home'}})}});
  assert.match(dom.el('panel').innerHTML,/Little Home Studio/);assert.match(dom.el('panel').innerHTML,/Wildlife friends/);assert.match(dom.el('panel').innerHTML,/Rowan/);
  await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{action:'home-area',area:'attic'}})}});
  assert.match(dom.el('panel').innerHTML,/Wicker Wool Basket/);assert.match(dom.el('panel').innerHTML,/home-room-cards/);assert.match(dom.el('panel').innerHTML,/Cosy corners/);assert.match(dom.el('panel').innerHTML,/Fiddle Leaf Fig/);assert.match(dom.el('panel').innerHTML,/Monstera/);
  await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{action:'home-slot',slot:'attic-right'}})}});assert.match(dom.el('panel').innerHTML,/data-slot="attic-right" data-design="wool-basket"/);
  await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{action:'home-slot',slot:'attic-left'}})}});
  await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{action:'place-home',slot:'attic-left',design:'wool-basket'}})}});
  state=JSON.parse(d.prepare('SELECT state_json FROM home_saves WHERE owner_id=?').get('hoot-owner').state_json);
  assert.equal(state.homeDecor.placed['attic-left'],'wool-basket');assert.equal(state.totalXP,349);
  await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{action:'show-home-room',area:'attic'}})}});
  assert.match(dom.el('home-decor').innerHTML,/m5-home-studio.webp/);assert.match(dom.el('home-decor').innerHTML,/attic-left/);
  dom.el('menu-btn').onclick();
  await dom.el('tabs').dispatch('click',{target:{closest:()=>({dataset:{tab:'Adventures'}})}});
  assert.match(dom.el('panel').innerHTML,/Cloud Observatory/);assert.match(dom.el('panel').innerHTML,/adventure-depart/);assert.match(dom.el('panel').innerHTML,/departure-card/);assert.match(dom.el('panel').innerHTML,/Level 22/);assert.match(dom.el('panel').innerHTML,/route-icon.*?polish-icon-art/);assert.match(dom.el('panel').innerHTML,/Practising Run/);
  await dom.el('panel').dispatch('change',{target:{dataset:{choice:'skill'},value:'Fly',hasAttribute:()=>false}});assert.match(dom.el('trip-skill-preview').innerHTML,/Practising Fly/);assert.match(dom.el('trip-skill-preview').innerHTML,/flutter and glide/);assert.equal(dom.el('trip-practice-skill').textContent,'Fly');
  await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{route:'orchard-lane'}})}});
  assert.match(dom.el('panel').innerHTML,/15 min/);assert.match(dom.el('panel').innerHTML,/25 XP/);assert.match(dom.el('panel').innerHTML,/Practising Run/);
  await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{action:'depart'}})}});
  state=JSON.parse(d.prepare('SELECT state_json FROM home_saves WHERE owner_id=?').get('hoot-owner').state_json);
  assert.equal(state.trip.route,'Orchard Lane');assert.equal(state.trip.end-state.trip.start,900000);
  assert.equal(dom.el('postcard-route').textContent,'Orchard Lane');assert.match(dom.el('postcard-image').innerHTML,/m5-adventure-postcards.webp/);

  const paired=paths.filter(x=>x.path==='/api/pages/exchange').length;
  dom=harnessDOM();globals(dom,'');await import('../dist/app.mjs?reload');await eventual(()=>!dom.el('home').hidden);
  assert.equal(paths.filter(x=>x.path==='/api/pages/exchange').length,paired);assert.ok(paths.some(x=>x.path==='/api/pages/refresh'));
  // A separate synthetic level-six fixture in this isolated in-memory account.
  state=JSON.parse(d.prepare('SELECT state_json FROM home_saves WHERE owner_id=?').get('hoot-owner').state_json);
  state.trip=null;state.totalXP=xpAtLevel(6);syncProgression(state);
  // A legacy partial outfit uses Classic, preserves every item and cannot
  // unlock until every distinct piece has truly been discovered.
  const fern={itemId:'fern-cardigan',instanceId:'item-'+state.nextId++,receivedAt:new Date(now).toISOString(),nickname:'',days:{play:[],bed:[],trip:[]}};
  state.inventory=state.inventory.filter(i=>!i.itemId.startsWith('fern-'));
  state.inventory.push(fern,{...fern,instanceId:'item-'+state.nextId++});state.equipped=null;state.worn={body:fern.instanceId};
  validateSave(state);
  d.prepare('UPDATE home_saves SET revision=revision+1,state_json=? WHERE owner_id=?').run(JSON.stringify(state),'hoot-owner');
  await dom.document.dispatchEvent({type:'visibilitychange'});
  if(dom.el('area-name').textContent!=='The Garden')await dom.el('room-next').onclick();
  await eventual(()=>!dom.el('wildlife-visitor').hidden&&dom.el('wear-body').hidden);
  assert.match(dom.el('owl-img').attributes['aria-label'],/original sprite/);
  const before=JSON.parse(d.prepare('SELECT state_json FROM home_saves WHERE owner_id=?').get('hoot-owner').state_json);
  dom.el('bag-btn').onclick();assert.doesNotMatch(dom.el('panel').innerHTML,/Hoot’s wardrobe|Preview the Fern outfit/);
  await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{item:fern.instanceId}})}});
  assert.match(dom.el('panel').innerHTML,/Part of Fern Hoot/);
  assert.match(dom.el('panel').innerHTML,/1 \/ 4 pieces discovered/);assert.match(dom.el('panel').innerHTML,/3 missing/);
  assert.match(dom.el('panel').innerHTML,/Fern Cardigan/i);assert.match(dom.el('panel').innerHTML,/Discovered/);assert.match(dom.el('panel').innerHTML,/Missing/);
  assert.doesNotMatch(dom.el('panel').innerHTML,/Try on|Preview complete outfit|Wear Fern Hoot/);
  await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{action:'wear'}})}});
  assert.match(dom.el('owl-img').attributes['aria-label'],/original sprite/);
  state=JSON.parse(d.prepare('SELECT state_json FROM home_saves WHERE owner_id=?').get('hoot-owner').state_json);
  assert.equal(state.worn.body,fern.instanceId);assert.deepEqual(state.inventory,before.inventory);assert.equal(state.totalXP,before.totalXP);
  dom.el('menu-btn').onclick();await dom.el('tabs').dispatch('click',{target:{closest:()=>({dataset:{tab:'Collection'}})}});
  await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{action:'collect',value:'Wardrobe'}})}});
  assert.match(dom.el('panel').innerHTML,/Fern Hoot/);assert.match(dom.el('panel').innerHTML,/0 \/ 14 outfits unlocked/);
  assert.match(dom.el('panel').innerHTML,/1 \/ 4 pieces discovered/);assert.match(dom.el('panel').innerHTML,/3 missing/);
  assert.doesNotMatch(dom.el('panel').innerHTML,/--outfit-atlas:url\(assets\/m5-fern-complete.webp\)/);
  // Simulate the real missing design finds in our isolated save, not rewards
  // or a migration of any live account. The complete look is now selectable.
  for(const id of Object.keys(ITEMS).filter(id=>id.startsWith('fern-')&&id!=='fern-cardigan'))state.inventory.push({...fern,itemId:id,instanceId:'item-'+state.nextId++});
  state.worn={};validateSave(state);
  d.prepare('UPDATE home_saves SET revision=revision+1,state_json=? WHERE owner_id=?').run(JSON.stringify(state),'hoot-owner');
  await dom.document.dispatchEvent({type:'visibilitychange'});
  dom.el('bag-btn').onclick();await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{item:fern.instanceId}})}});
  await eventual(()=>/4 \/ 4 pieces discovered/.test(dom.el('panel').innerHTML));
  assert.match(dom.el('panel').innerHTML,/4 \/ 4 pieces discovered/);assert.match(dom.el('panel').innerHTML,/Wear Fern Hoot/);
  const completedInventory=state.inventory.map(i=>i.instanceId).sort();
  await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{action:'wear'}})}});
  assert.match(dom.el('owl-img').attributes['aria-label'],/Fern outfit/);
  assert.match(dom.el('owl-img').style['--outfit-atlas'],/m5-fern-complete.webp/);
  for(const slot of ['head','body','feet','face','back','neck','pin'])assert.equal(dom.el('wear-'+slot).hidden,true);
  assert.equal(dom.el('owl-img').style.clipPath,'');assert.equal(dom.el('wear-face-base').hidden,true);
  state=JSON.parse(d.prepare('SELECT state_json FROM home_saves WHERE owner_id=?').get('hoot-owner').state_json);
  assert.equal(state.worn.body,fern.instanceId);assert.equal(state.totalXP,before.totalXP);
  assert.deepEqual(state.inventory.map(i=>i.instanceId).sort(),completedInventory);
  dom.el('menu-btn').onclick();await dom.el('tabs').dispatch('click',{target:{closest:()=>({dataset:{tab:'Collection'}})}});
  await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{action:'collect',value:'Wardrobe'}})}});
  assert.match(dom.el('panel').innerHTML,/Hoot’s wardrobe/);assert.match(dom.el('panel').innerHTML,/Fern Hoot/);assert.match(dom.el('panel').innerHTML,/1 \/ 14 outfits unlocked/);assert.match(dom.el('panel').innerHTML,/4 \/ 4 pieces discovered/);
  assert.doesNotMatch(dom.el('panel').innerHTML,/Preview the Fern outfit/);
  await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{action:'wear-theme',theme:'classic'}})}});
  assert.match(dom.el('owl-img').attributes['aria-label'],/original sprite/);
  state=JSON.parse(d.prepare('SELECT state_json FROM home_saves WHERE owner_id=?').get('hoot-owner').state_json);
  assert.equal(state.equipped,null);assert.ok(Object.values(state.worn).every(v=>v===null));
  assert.ok(state.inventory.some(i=>i.instanceId===fern.instanceId));
  const f=wildlifeVisitor(state,'garden',now);assert.equal(dom.el('wildlife-visitor').dataset.visitor,f.id);
  assert.match(dom.el('wildlife-visitor').innerHTML,/m5-wildlife-friends.webp/);
  await dom.el('wildlife-visitor').onclick();
  state=JSON.parse(d.prepare('SELECT state_json FROM home_saves WHERE owner_id=?').get('hoot-owner').state_json);
  assert.equal(state.wildlifeFriends[f.id].days,1);assert.equal(state.totalXP,xpAtLevel(6));
  assert.ok(state.journal.some(e=>e.visitor===f.id&&e.friendMilestone==='met'));
  if(dom.el('reward-dialog').open)await dom.el('reward-dismiss').onclick();
  dom.el('menu-btn').onclick();await dom.el('tabs').dispatch('click',{target:{closest:()=>({dataset:{tab:'Journal'}})}});
  assert.match(dom.el('panel').innerHTML,/Hoot’s Scrapbook · 2027/);assert.match(dom.el('panel').innerHTML,/New friends/);assert.match(dom.el('panel').innerHTML,/A new little friend/);assert.match(dom.el('panel').innerHTML,/Private conversation rewards/);
  dom.el('close-sheet').onclick();dom.el('bag-btn').onclick();await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{item:fern.instanceId}})}});await dom.el('panel').dispatch('click',{target:{closest:()=>({dataset:{action:'wear'}})}});assert.equal(dom.el('wear-face-base').hidden,true);assert.equal(dom.el('wear-face').hidden,true);assert.equal(dom.el('wear-strap').hidden,true);
  await svc('revoke',{});await dom.document.dispatchEvent({type:'visibilitychange'});await eventual(()=>dom.el('home').hidden);
  assert.equal(dom.el('scene-art').getAttribute('src'),null);assert.equal(dom.el('panel').textContent,'');
 }finally{for(const [key,desc] of restore){if(desc)Object.defineProperty(globalThis,key,desc);else delete globalThis[key]}}
});
