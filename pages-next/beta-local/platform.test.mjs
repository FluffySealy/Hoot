import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import * as Sim from '../core/client/simulation.mjs';
import {renderShell} from '../scripts/render-shell.mjs';
const dir=process.env.HOOT_BETA_TEST_DIR;if(!dir)throw Error('Build fixture first.');
const {createLocalPlatform}=await import(pathToFileURL(resolve(dir,'platform.mjs')));
const {createPlatform:createCloudPlatform}=await import('../dist/platform.mjs');
const state=Sim.initial(Date.UTC(2027,0,15,12));
const transport=()=>{const calls=[];return {calls,reconnect:async()=>calls.push('reconnect'),exchange:async()=>calls.push('exchange')}};
test('local, cloud and native-like platform modes share renderer but not identity or storage keys',async()=>{
 const localT=transport(),cloudT=transport();let saved,notify;
 const local=createLocalPlatform({transport:localT,saveExport:async value=>{saved=value;return 'saved'},offlineCache:onStatus=>onStatus('ready')});
 await local.connect();assert.deepEqual(localT.calls,['reconnect']);assert.equal(local.capabilities.chatRewards,false);assert.equal(local.capabilities.restore,true);assert.equal(local.capabilities.desktopCompanion,true);assert.equal(await local.exportSave(state,'2027-01-15'),'saved');assert.deepEqual(saved,{format:'hoot-local-beta/v1',state});const preview=local.previewBackup({...saved,state:{...saved.state,createdAt:Date.now()-1000}});assert.equal(preview.level,1);assert.equal(preview.xp,0);assert.equal(preview.items,state.inventory.length);assert.throws(()=>local.previewBackup({...saved,state:{...state,chatEnabled:true}}),/cloud save/);local.startOfflineCache(x=>notify=x);assert.equal(notify,'ready');
 const cloud=createCloudPlatform({transport:cloudT,location:{hash:'#code=fixture'},saveExport:async value=>{saved=value;return 'cloud-saved'}});
 await cloud.connect();assert.deepEqual(cloudT.calls,['exchange']);assert.equal(cloud.capabilities.restore,false);assert.equal(cloud.capabilities.chatRewards,true);assert.equal(await cloud.exportSave(state,'2027-01-15'),'cloud-saved');assert.deepEqual(saved,state);
 assert.notEqual(local.storage.room,cloud.storage.room);assert.notEqual(local.storage.broadcast,cloud.storage.broadcast);
 const pulses=[];const native=createLocalPlatform({transport:localT,native:true,saveExport:async()=>true,checkUpdate:async()=> 'latest',hapticsAvailable:true,haptic:kind=>pulses.push(kind)});assert.equal(native.capabilities.haptics,true);assert.equal(native.capabilities.desktopCompanion,false);native.haptic('stroke');assert.deepEqual(pulses,['stroke']);native.startOfflineCache(x=>notify=x);assert.match(notify,/bundled/);assert.equal(await native.checkUpdate(),'latest');assert.deepEqual(native.storage,local.storage);
 assert.deepEqual(await readFile(resolve(dir,'app.mjs')),await readFile(new URL('../dist/app.mjs',import.meta.url)));
});
test('HTML target slots keep public local CSP account-free and cloud backend isolated',async()=>{
 const t=await readFile(new URL('../frontend-reviewed/index.html',import.meta.url),'utf8');
 const cloud=renderShell(t,{target:'cloud',apiOrigin:'https://fixture.example'}),pwa=renderShell(t,{target:'pwa'}),native=renderShell(t,{target:'native',fixture:true});
 assert.match(cloud,/connect-src https:\/\/fixture.example/);assert.match(pwa,/connect-src 'self' https:\/\/hoot-home-api\.developmentconnor\.workers\.dev\/public\/weather;/);assert.doesNotMatch(pwa,/fixture\.example/);assert.match(pwa,/manifest.webmanifest/);assert.doesNotMatch(native,/manifest.webmanifest/);assert.match(native,/CI FIXTURE/);assert.throws(()=>renderShell(t,{target:'pwa',apiOrigin:'https://fixture.example'}));
});
