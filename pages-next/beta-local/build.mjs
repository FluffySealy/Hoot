// Run from pages-next. Local-only, intentionally separate from the deployed Pages build.
// Pass an approved private asset directory at build time. Never commit the resulting dist.
import {readFile,writeFile,cp,mkdir,readdir,rm} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import {deflateSync} from 'node:zlib';
import {writeManifest} from './release/manifest.mjs';
import {renderShell} from '../scripts/render-shell.mjs';
import {ITEM_ART_FILES} from '../frontend-reviewed/item-art.mjs';
import {SFX_BANK_SHA256,SFX_FIXTURE_SHA256} from '../frontend-reviewed/sfx-cues.mjs';
const dir=process.argv[process.argv.indexOf('--asset-dir')+1],out=process.argv[process.argv.indexOf('--out')+1];
const owner=process.argv.includes('--private-owner-test'),fixture=process.argv.includes('--ci-fixture'),publicArt=process.argv.includes('--approved-public-art');
if(!process.argv.includes('--asset-dir')||!process.argv.includes('--out')||[owner,fixture,publicArt].filter(Boolean).length!==1||!dir||!out)throw Error('Specify --asset-dir and --out, exactly one of --private-owner-test, --ci-fixture or --approved-public-art.');
if(publicArt&&process.env.HOOT_PUBLIC_ART_APPROVED!=='yes')throw Error('Public artwork must be explicitly release-approved.');
if(fixture&&!resolve(dir).endsWith('hoot-ci-fixture-art'))throw Error('CI may package only generated placeholder art.');
const versionName=process.env.HOOT_VERSION||'0.4.5-beta.1',commit=process.env.HOOT_SOURCE_COMMIT||'local';
const target=resolve(out);if(!target.endsWith('hoot-local-beta-dist'))throw Error('Choose an isolated hoot-local-beta-dist directory. Never overwrite production.');
const assets=['cottage-detail.webp','garden-detail.webp','greenhouse-detail.webp','troopers-detail.webp','hoot-runtime-atlas.webp','hoot-original-profile.webp','toast.webp','bell-ball.webp','plush-collection-m4.webp','seasonal-wear-m4.webp','sleeping-plushies-m4.webp'];
const src='frontend-reviewed';
await rm(target,{recursive:true,force:true});await mkdir(target,{recursive:true});await mkdir(join(target,'assets'),{recursive:true});
for(const name of assets)await cp(join(resolve(dir),name),join(target,'assets',name));
for(const [name,sha] of Object.entries(ITEM_ART_FILES)){const bytes=await readFile(join('item-art',name));if(createHash('sha256').update(bytes).digest('hex')!==sha)throw Error('Reviewed item art integrity mismatch: '+name);await writeFile(join(target,'assets',name),bytes);assets.push(name);}
if(!(await readFile('core/client/simulation.mjs')).equals(await readFile(join(src,'simulation.mjs'))))throw Error('Reviewed simulation drift from canonical core.');
for(const name of ['simulation.mjs','world.mjs','hoot-motion.mjs','style.css','app.mjs','browser-export.mjs','music.mjs','sfx.mjs','sfx-cues.mjs','item-art.mjs','outfit-versions.mjs','bag-view.mjs'])await cp(name==='simulation.mjs'?'core/client/simulation.mjs':join(src,name),join(target,name));
await cp('soundtrack/cottage-piano.mp3',join(target,'cottage-piano.mp3'));
await cp('soundtrack/NOTICE.md',join(target,'MUSIC-NOTICE.md'));
const bank=await readFile(fixture?'audio/fixture-silent.mp3':join(resolve(dir),'sfx-bank.mp3'));if(createHash('sha256').update(bank).digest('hex')!==(fixture?SFX_FIXTURE_SHA256:SFX_BANK_SHA256))throw Error('SFX bank integrity mismatch.');
await writeFile(join(target,'assets','sfx-bank.mp3'),bank);await cp('audio/NOTICE.md',join(target,'SFX-NOTICE.md'));
await cp('core/client/actions.mjs',join(target,'actions.mjs'));
await cp('beta-local/local-game.mjs',join(target,'local-game.mjs'));
await cp('beta-local/local-weather.mjs',join(target,'local-weather.mjs'));
await cp('beta-local/local-platform.mjs',join(target,'platform.mjs'));
await writeFile(join(target,'release-info.mjs'),'export const RELEASE='+JSON.stringify({version:versionName,label:fixture?'CI placeholder art (not for play)':publicArt?'Account-free public beta':'Private owner test',nativeUpdateEnabled:false})+';\n');
const html=renderShell(await readFile(join(src,'index.html'),'utf8'),{target:'pwa',fixture});
await writeFile(join(target,'index.html'),html);
await writeFile(join(target,'offline-shell.json'),JSON.stringify({schema:1,html}));
await writeFile(join(target,'icon.svg'),'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" shape-rendering="crispEdges"><rect width="64" height="64" rx="7" fill="#3a3026"/><path d="M13 50V35H17V28H21V21H25V15H33V9H49V20H44V28H38V35H30V42H23V50H13Z" fill="#b7c08a"/><path d="M17 48L43 17H46L20 51H17Z" fill="#f1d09a"/></svg>');
// Deterministic, original feather app icon (not a reproduction of the Hoot sprite).
const crc32=b=>{let c=0xffffffff;for(const v of b){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0};
const chunk=(type,body)=>{const name=Buffer.from(type),data=Buffer.concat([name,body]),len=Buffer.alloc(4),crc=Buffer.alloc(4);len.writeUInt32BE(body.length);crc.writeUInt32BE(crc32(data));return Buffer.concat([len,data,crc])};
function iconPNG(n){const raw=Buffer.alloc((n*4+1)*n),h=Buffer.alloc(13);h.writeUInt32BE(n);h.writeUInt32BE(n,4);h[8]=8;h[9]=6;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=Math.floor(x*32/n),b=Math.floor(y*32/n),shaft=a+b>=29&&a+b<=31&&a>=8&&a<=24&&b>=7&&b<=25,leaf=a>=7&&a<=25&&b>=5&&b<=25&&a+b>=19&&a+b<=38&&a-b>=-9&&a-b<=19;const col=shaft?[241,208,154]:leaf?[183,192,138]:[58,48,38];const i=y*(n*4+1)+1+x*4;raw.set([...col,255],i)}return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])}
for(const n of [192,512])await writeFile(join(target,'icon-'+n+'.png'),iconPNG(n));
await writeFile(join(target,'manifest.webmanifest'),JSON.stringify({id:'./',name:fixture?'Hoot CI Fixture':publicArt?'Hoot Offline Home':'Hoot Local Beta (private test)',short_name:'Hoot Beta',start_url:'./',scope:'./',display:'standalone',background_color:'#38291d',theme_color:'#38291d',icons:[{src:'./icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'./icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'}]},null,2));
const files=['index.html','offline-shell.json','app.mjs','simulation.mjs','world.mjs','hoot-motion.mjs','style.css','local-game.mjs','local-weather.mjs','actions.mjs','platform.mjs','release-info.mjs','browser-export.mjs','music.mjs','sfx.mjs','sfx-cues.mjs','item-art.mjs','outfit-versions.mjs','bag-view.mjs','assets/sfx-bank.mp3','SFX-NOTICE.md','cottage-piano.mp3','MUSIC-NOTICE.md','icon.svg','icon-192.png','icon-512.png','manifest.webmanifest',...assets.map(x=>'assets/'+x)];
const hash=createHash('sha256');for(const f of files)hash.update(await readFile(join(target,f)));const version=hash.digest('hex').slice(0,14);
const hashes={};for(const f of files)hashes['./'+f]=createHash('sha256').update(await readFile(join(target,f))).digest('hex');
const sw=`const PREFIX='hoot-private-local-beta-'+encodeURIComponent(self.registration.scope)+'-',CACHE=PREFIX+${JSON.stringify(version)},FILES=${JSON.stringify(files.map(f=>'./'+f))},HASHES=${JSON.stringify(hashes)};const allowed=new Set(FILES.map(f=>new URL(f,self.registration.scope).href));self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);try{const verify=async(b,expected)=>{const h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');if(h!==expected)throw Error('Mixed or corrupt update')};const get=async f=>{const r=await fetch(new URL(f,self.registration.scope).href,{cache:'reload',credentials:'same-origin'});if(!r.ok)throw Error('Incomplete update');await verify(await r.clone().arrayBuffer(),HASHES[f]);return r};const results=await Promise.allSettled(FILES.map(async f=>{const url=new URL(f,self.registration.scope).href;if(f==='./index.html'){const payload=await(await get('./offline-shell.json')).json();if(payload.schema!==1||typeof payload.html!=='string')throw Error('Invalid offline shell');const r=new Response(payload.html,{headers:{'Content-Type':'text/html; charset=utf-8'}});await verify(await r.clone().arrayBuffer(),HASHES[f]);await c.put(url,r)}else await c.put(url,await get(f))}));const failure=results.find(r=>r.status==='rejected');if(failure)throw failure.reason}catch(e){await caches.delete(CACHE);throw e}})()));self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(names=>Promise.all(names.filter(n=>n.startsWith(PREFIX)&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;if(e.request.mode==='navigate'&&u.href.startsWith(self.registration.scope)){e.respondWith(caches.open(CACHE).then(c=>c.match('./index.html')).then(r=>r||Response.error()));return}if(!allowed.has(u.href))return;e.respondWith(caches.open(CACHE).then(c=>c.match(e.request)).then(r=>r||Response.error()))});\n`;
await writeFile(join(target,'sw.js'),sw);
for(const f of ['app.mjs','actions.mjs','local-game.mjs','local-weather.mjs','simulation.mjs','platform.mjs','release-info.mjs','index.html']){const raw=await readFile(join(target,f),'utf8');const s=['index.html','local-weather.mjs'].includes(f)?raw.replaceAll('https://hoot-home-api.developmentconnor.workers.dev/public/weather','[approved-public-weather]'):raw;if(/workers\.dev|chatgpt\.site|HOOT_ADAPTER_SECRET|HOOT_MIGRATION_SECRET|X-Hoot-Session|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(s))throw Error('Private/cloud material in local beta: '+f)}
await writeManifest(target,{channel:'beta',target:'local-pwa',audience:fixture?'ci-fixture':publicArt?'approved-public':'owner-private',version:versionName,commit,saveSchema:1});
console.log(fixture?'CI fixture':publicArt?'Approved public standalone beta':'Private standalone beta',version,files.length,'shell assets, no account or cloud URL.');
