// Isolated application smoke test. Browser traffic is fully fulfilled locally;
// no user browser, external backend, artwork, credentials or real save is used.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import {createGateway,hash} from '../worker/gateway.mjs';
import {createWorker} from '../core/worker/index.mjs';
import {initial,validateSave} from '../core/client/simulation.mjs';
import {ITEM_ART_FILES} from '../frontend-reviewed/item-art.mjs';
const require=createRequire(import.meta.url);
let chromium;try{({chromium}=require('playwright'))}catch{}
const browserPath=process.env.CHROMIUM_PATH||chromium?.executablePath();
const ROOT=new URL('../',import.meta.url);
const ORIGIN='https://code.example',BACKEND='https://backend.example';
const FILES=['cottage-detail.webp','garden-detail.webp','greenhouse-detail.webp','troopers-detail.webp','hoot-runtime-atlas.webp','hoot-original-profile.webp','toast.webp','bell-ball.webp','plush-collection-m4.webp','seasonal-wear-m4.webp','sleeping-plushies-m4.webp'];
const adapter='a'.repeat(64),migration='b'.repeat(64),png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jv1sAAAAASUVORK5CYII=','base64');
function build(){execFileSync(process.execPath,['scripts/build-pages.mjs'],{cwd:ROOT,env:{...process.env,HOOT_API_ORIGIN:BACKEND,HOOT_PAGES_RELEASE_APPROVED:'yes'}})}
test('Pages artifact contains source only; CSP uses configured public Worker',()=>{
 build();
 const files=readdirSync(new URL('../dist/',import.meta.url));assert.deepEqual(files.sort(),['.nojekyll','app.mjs','assets','bag-view.mjs','backend-config.mjs','browser-export.mjs','cottage-piano.mp3','MUSIC-NOTICE.md','SFX-NOTICE.md','music.mjs','sfx.mjs','sfx-cues.mjs','item-art.mjs','outfit-versions.mjs','device-store.mjs','hoot-motion.mjs','index.html','pages-transport.mjs','platform.mjs','release.json','simulation.mjs','style.css','world.mjs'].sort());
 const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8'),app=readFileSync(new URL('../dist/app.mjs',import.meta.url),'utf8'),css=readFileSync(new URL('../dist/style.css',import.meta.url),'utf8');
 assert.match(html,/id="home"[^>]*hidden inert/);assert.ok(!html.includes('__HOOT_API_ORIGIN__'));assert.match(html,/connect-src https:\/\/backend\.example/);assert.match(html,/img-src 'self' blob:/);
 assert.doesNotMatch(html+app+css,/\.\/assets\/|chatgpt\.site|openStore|api\/save\/initialize|restore-file|store\.transact/);
 for(const name of FILES)if(name.endsWith('-detail.webp'))assert.ok(app.includes(name.slice(0,-5)));else assert.ok(app.includes(name));
});
test('actual Pages UI: anonymous gate, one-time pairing, all protected art, cloud action, silent browser reload, revoke', {skip:!chromium||!browserPath||!existsSync(browserPath)}, async()=>{
 build();
 const now=Date.UTC(2027,0,1,12),d=new DatabaseSync(':memory:');d.exec(readFileSync(new URL('../worker/schema.sql',import.meta.url),'utf8'));
 const DB={prepare(sql){return {bind(...args){args=args.map(x=>x instanceof ArrayBuffer?new Uint8Array(x):x);return {async first(){return d.prepare(sql).get(...args)||null},async all(){return {results:d.prepare(sql).all(...args)}},async run(){return {meta:{changes:Number(d.prepare(sql).run(...args).changes)}}}}}}}};
 const s=initial(now);s.chatEnabled=true;s.chatEvents=[];s.actionReceipts=[];s.totalXP=343;s.earnedLevelFloor=3;s.unlockedAreas=['attic','garden'];
 d.prepare('INSERT INTO home_saves VALUES(?,?,?,?)').run('hoot-owner',7,JSON.stringify(s),now);
 d.exec('UPDATE bridge_control SET active=1 WHERE id=1');
 for(const name of FILES)d.prepare('INSERT INTO private_assets VALUES(?,?,?,?)').run(name,'image/png',png,await hash(png));
 const env={DB,PAGES_ORIGIN:ORIGIN,HOOT_ADAPTER_SECRET:adapter,HOOT_MIGRATION_SECRET:migration};
 const mockWeather=async()=>new Response(JSON.stringify({current:{temperature_2m:8,is_day:1,weather_code:3,time:'2027-01-01T12:00'}}));
 const gateway=createGateway({core:createWorker({},()=>now,mockWeather),validateSave,clock:()=>now});
 const svc=(path,body={})=>gateway.fetch(new Request(BACKEND+'/adapter/'+path,{method:'POST',headers:{'Content-Type':'application/json','X-Hoot-Service':adapter},body:JSON.stringify(body)}),env);
 const {code}=await(await svc('pair')).json();
 const browser=await chromium.launch({executablePath:browserPath,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});let context;
 try{
  context=await browser.newContext();const paths=[],errors=[];await context.route('**/*',async route=>{
   try{
    const req=route.request(),url=new URL(req.url());
    if(url.origin===ORIGIN){
     const name=url.pathname==='/Hoot/'?'index.html':url.pathname.slice('/Hoot/'.length);if(!/^[a-zA-Z0-9_.-]+$/.test(name)&&!(name==='assets/sfx-bank.mp3'||(name.startsWith('assets/')&&Object.hasOwn(ITEM_ART_FILES,name.slice(7)))))return route.abort();
     const content=readFileSync(new URL('../dist/'+name,import.meta.url));const type=name.endsWith('.mjs')?'text/javascript':name.endsWith('.css')?'text/css':name.endsWith('.mp3')?'audio/mpeg':name.endsWith('.webp')?'image/webp':'text/html';return route.fulfill({status:200,contentType:type,body:content});
    }
    if(url.origin===BACKEND){
     const method=req.method(),hdr=await req.allHeaders();paths.push({path:url.pathname,method,hasSession:!!hdr['x-hoot-session']});
     const response=await gateway.fetch(new Request(req.url(),{method,headers:hdr,...(['GET','HEAD','OPTIONS'].includes(method)?{}:{body:req.postDataBuffer()||undefined})}),env);
     return route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
    }
    return route.abort();
   }catch(e){errors.push(String(e));return route.abort()}
  });
  const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(ORIGIN+'/Hoot/');await page.locator('#access-retry').waitFor({state:'visible'});assert.equal(await page.locator('#home').isVisible(),false);
  assert.ok(!paths.some(p=>p.path==='/api/save'||p.path.startsWith('/assets/')));
  await page.goto(ORIGIN+'/Hoot/#code='+code);await page.locator('#home').waitFor({state:'visible',timeout:12000});
  assert.equal(await page.locator('#access').isVisible(),false);assert.equal(new URL(page.url()).hash,'');
  await page.locator('#reward-dialog[open]').waitFor({state:'visible'});assert.match(await page.locator('#reward-total').textContent(),/4 XP/);await page.locator('#reward-dismiss').click();await page.locator('#reward-dialog').waitFor({state:'hidden'});
  assert.equal(await page.locator('#scene-art').getAttribute('src').then(x=>x.startsWith('blob:')),true);
  assert.match(await page.locator('#owl-img').evaluate(x=>x.style.getPropertyValue('--hoot-atlas')),/blob:/);
  assert.deepEqual(paths.filter(p=>p.method==='GET'&&p.path.startsWith('/assets/')).map(p=>p.path.slice(8)).sort(),FILES.sort());
  assert.ok(paths.filter(p=>p.method==='GET'&&p.path.startsWith('/assets/')).every(p=>p.hasSession));
  await page.locator('#room-next').click();await page.waitForFunction(()=>document.getElementById('area-name').textContent==='The Garden');
  await page.locator('#bag-btn').click();assert.equal(await page.locator('#panel img.item-sprite[src^="blob:"]').count(),2);await page.locator('#close-sheet').click();
  await page.locator('#menu-btn').click();assert.match(await page.locator('#panel').textContent(),/Level 3/);
  assert.equal(await page.locator('#panel [data-action=pet], #panel [data-action=poke]').count(),0);
  await page.locator('#close-sheet').click();
  await page.locator('#owl').press('Enter');
  await page.waitForFunction(()=>document.getElementById('speech').textContent.length>0);
  await page.locator('#menu-btn').click();await page.waitForFunction(()=>document.getElementById('panel').textContent.includes('349 lifetime XP'));
  assert.equal(JSON.parse(d.prepare('SELECT state_json FROM home_saves WHERE owner_id=?').get('hoot-owner').state_json).totalXP,349);
  await page.locator('[data-tab=Quests]').click();assert.equal(await page.locator('#panel [data-action=claim-login]').isDisabled(),true);assert.match(await page.locator('#panel').textContent(),/Recent rewards/);
  assert.match(await page.locator('#panel').textContent(),/Collected today/);
  const exchanges=paths.filter(p=>p.path==='/api/pages/exchange'&&p.method==='POST').length;
  await page.reload();await page.locator('#home').waitFor({state:'visible',timeout:12000});
  assert.equal(paths.filter(p=>p.path==='/api/pages/exchange'&&p.method==='POST').length,exchanges);
  assert.ok(paths.some(p=>p.path==='/api/pages/refresh'&&p.method==='POST'));
  await svc('revoke',{});await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await page.locator('#access').waitFor({state:'visible'});
  assert.equal(await page.locator('#home').isVisible(),false);assert.equal(await page.locator('#scene-art').getAttribute('src'),null);assert.equal(await page.locator('#panel').textContent(),'');
  assert.deepEqual(errors,[]);
 }catch(e){throw new Error(e.message+'; browser diagnostics: '+JSON.stringify((context?await context.pages()[0]?.locator('#access-message').textContent().catch(()=>null):null)),{cause:e})}
 finally{await context?.close();await browser.close()}
});
