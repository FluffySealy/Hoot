import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {webcrypto} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {resolve} from 'node:path';
const dir=process.env.HOOT_BETA_TEST_DIR;if(!dir)throw Error('Build a fixture shell first.');
async function sandbox({corrupt=null}={}){
 const handlers={},cached=new Map(),scope='https://local-test.example/beta/';
 const old='hoot-private-local-beta-'+encodeURIComponent(scope)+'-previous';cached.set(old,new Map([['old','old']]));
 const outside='hoot-private-local-beta-'+encodeURIComponent('https://local-test.example/stable/')+'-previous';cached.set(outside,new Map());
 const stores={async open(name){if(!cached.has(name))cached.set(name,new Map());const c=cached.get(name);return{async put(url,r){c.set(new URL(url,scope).href,r)},async match(url){return c.get(new URL(typeof url==='string'?url:url.url,scope).href)}}},async delete(name){return cached.delete(name)},async keys(){return [...cached.keys()]}};
 const self={registration:{scope},location:{origin:'https://local-test.example'},clients:{async claim(){}},addEventListener(n,fn){handlers[n]=fn}};
 const fetch=async url=>{const f=new URL(typeof url==='string'?url:url.url,scope).pathname.slice('/beta/'.length);let bytes=await readFile(resolve(dir,f));if(f===corrupt)bytes=Buffer.concat([bytes,Buffer.from('\nmodified')]);return new Response(bytes,{status:200})};
 runInNewContext(await readFile(resolve(dir,'sw.js'),'utf8'),{self,caches:stores,fetch,URL,Response,Uint8Array,crypto:webcrypto,Promise,Set,Array,Error});
 async function event(kind,extra={}){let promise;handlers[kind]({...extra,waitUntil(p){promise=p},respondWith(p){promise=p}});return await promise}
 return {event,cached,old,outside,scope};
}
test('new exact generation installs fully, preserves previous until activation and other scope always',async()=>{
 const x=await sandbox();await x.event('install');assert.ok(x.cached.has(x.old));assert.ok(x.cached.has(x.outside));assert.equal(x.cached.size,3);
 await x.event('activate');assert.ok(!x.cached.has(x.old));assert.ok(x.cached.has(x.outside));assert.equal(x.cached.size,2);
 const res=await x.event('fetch',{request:{method:'GET',url:x.scope,mode:'navigate'}});assert.equal(res.status,200);assert.match(await res.text(),/Hoot/);
});
test('host-wrapped online HTML does not change verified offline shell',async()=>{const x=await sandbox({corrupt:'index.html'});await x.event('install');await x.event('activate');const r=await x.event('fetch',{request:{method:'GET',url:x.scope,mode:'navigate'}});assert.equal(await r.text(),await readFile(resolve(dir,'index.html'),'utf8'));});
test('changed offline-shell payload fails closed; prior active release remains',async()=>{
 const x=await sandbox({corrupt:'offline-shell.json'});await assert.rejects(x.event('install'),/Mixed or corrupt update/);assert.ok(x.cached.has(x.old));assert.ok(x.cached.has(x.outside));assert.equal(x.cached.size,2);
});

test('offline soundtrack is served from the verified cache',async()=>{const x=await sandbox();await x.event('install');await x.event('activate');const r=await x.event('fetch',{request:{method:'GET',url:x.scope+'cottage-piano.mp3'}});assert.equal(r.status,200);assert.deepEqual(Buffer.from(await r.arrayBuffer()),await readFile(resolve(dir,'cottage-piano.mp3')))});

test('integrated sound-effect bank is offline-cached and checksum verified',async()=>{const x=await sandbox();await x.event('install');await x.event('activate');const r=await x.event('fetch',{request:{method:'GET',url:x.scope+'assets/sfx-bank.mp3'}});assert.equal(r.status,200);assert.deepEqual(Buffer.from(await r.arrayBuffer()),await readFile(resolve(dir,'assets/sfx-bank.mp3')))});
test('all five detailed item sheets are present offline and checksum-verified',async()=>{
 const x=await sandbox();await x.event('install');await x.event('activate');
 for(const name of ['m4-wear-refresh-1','m4-wear-refresh-2','m4-wear-refresh-3','m4-toy-refresh','m4-fruit-refresh']){
  const path='assets/'+name+'.webp',r=await x.event('fetch',{request:{method:'GET',url:x.scope+path}});
  assert.equal(r.status,200);assert.deepEqual(Buffer.from(await r.arrayBuffer()),await readFile(resolve(dir,path)));
 }
 const bad=await sandbox({corrupt:'assets/m4-wear-refresh-1.webp'});await assert.rejects(bad.event('install'),/Mixed or corrupt update/);assert.ok(bad.cached.has(bad.old));
});
test('home studio artwork and garden growth cells stay available offline',async()=>{
 const x=await sandbox();await x.event('install');await x.event('activate');
 const path='assets/m5-home-studio.webp',r=await x.event('fetch',{request:{method:'GET',url:x.scope+path}});
 assert.equal(r.status,200);assert.deepEqual(Buffer.from(await r.arrayBuffer()),await readFile(resolve(dir,path)));
});
test('new wildlife poses and adventure postcards are available offline',async()=>{
 const x=await sandbox();await x.event('install');await x.event('activate');
 for(const path of ['assets/m5-wildlife-friends.webp','assets/m5-adventure-postcards.webp']){
  const r=await x.event('fetch',{request:{method:'GET',url:x.scope+path}});assert.equal(r.status,200);assert.deepEqual(Buffer.from(await r.arrayBuffer()),await readFile(resolve(dir,path)));
 }
});

test('compact query uses the same offline shell and no extra store',async()=>{const x=await sandbox();await x.event('install');await x.event('activate');const r=await x.event('fetch',{request:{method:'GET',url:x.scope+'?view=mini',mode:'navigate'}});assert.equal(r.status,200);assert.match(await r.text(),/id="full-view" hidden/);});

test('polished wizard hats, icons and houseplants load from the exact offline cache',async()=>{
 const x=await sandbox();await x.event('install');await x.event('activate');
 for(const path of ['assets/m5-polish-wear-and-ui.webp','assets/m5-polish-route-and-skill.webp','assets/m5-polish-interests.webp']){
  const r=await x.event('fetch',{request:{method:'GET',url:x.scope+path}});assert.equal(r.status,200);assert.deepEqual(Buffer.from(await r.arrayBuffer()),await readFile(resolve(dir,path)));
 }
 const corrupt=await sandbox({corrupt:'assets/m5-polish-wear-and-ui.webp'});await assert.rejects(corrupt.event('install'),/Mixed or corrupt update/);assert.ok(corrupt.cached.has(corrupt.old));
});

test('fitted wearable and conditional eyewear patches are cached in the offline shell',async()=>{const x=await sandbox();await x.event('install');await x.event('activate');for(const path of ['assets/m5-rich-worn-fern-beanie.webp','assets/m5-rich-worn-fern-cardigan.webp','assets/m5-rich-worn-fern-wellies.webp','assets/m5-fitted-spectacle-base.webp']){const r=await x.event('fetch',{request:{method:'GET',url:x.scope+path}});assert.equal(r.status,200);assert.deepEqual(Buffer.from(await r.arrayBuffer()),await readFile(resolve(dir,path)))}});
