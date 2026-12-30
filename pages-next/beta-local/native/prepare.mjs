import {cp,rm,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {build} from 'esbuild';
import {verifyManifest,writeManifest} from '../release/manifest.mjs';
import {renderShell} from '../../scripts/render-shell.mjs';
const [input,mode]=process.argv.slice(2);
if(!input||!['owner-local','ci-fixture','owner-skeleton'].includes(mode))throw Error('Specify verified input and owner-local, ci-fixture or owner-skeleton.');
const m=await verifyManifest(input,{audience:mode==='owner-local'?'owner-private':'ci-fixture',target:'local-pwa'});
// Platform projects are generated from pinned dependencies for each build.
await rm('android',{recursive:true,force:true});await rm('ios',{recursive:true,force:true});
const config=JSON.parse(await readFile('capacitor.config.json','utf8'));config.appId=mode==='ci-fixture'?'com.hoot.localbeta.fixture':'com.hoot.developerbeta';config.appName=mode==='ci-fixture'?'Hoot CI Fixture':'Hoot Dev Beta';if(config.server.url||config.server.allowNavigation)throw Error('Native app cannot load remote game code.');await writeFile('capacitor.config.json',JSON.stringify(config,null,2)+'\n');
const out=resolve('www');await rm(out,{recursive:true,force:true});await cp(input,out,{recursive:true});
await rm(join(out,'sw.js'));await rm(join(out,'offline-shell.json'));await rm(join(out,'manifest.webmanifest'));
// Explicit adapter selection: renderer and action module are identical to the PWA.
await cp(join(out,'platform.mjs'),join(out,'local-platform.mjs'));
await cp('native-platform.mjs',join(out,'platform.mjs'));
await cp('updates.mjs',join(out,'updates.mjs'));
await writeFile(join(out,'release-info.mjs'),'export const RELEASE='+JSON.stringify({version:m.version,label:mode==='owner-local'?'Private owner test':'CI placeholder art (not for play)',nativeUpdateEnabled:mode==='owner-local'})+';\n');
await build({entryPoints:['bridge.mjs'],outfile:join(out,'native-bridge.mjs'),bundle:true,platform:'browser',format:'esm',minify:true,legalComments:'inline'});
const html=renderShell(await readFile('../../frontend-reviewed/index.html','utf8'),{target:'native',fixture:mode!=='owner-local',nativeUpdateEnabled:mode==='owner-local'});
await writeFile(join(out,'index.html'),html);
await writeManifest(out,{channel:m.channel,target:'native-bundle',audience:m.audience,version:m.version,commit:m.commit,saveSchema:m.saveSchema});
await verifyManifest(out,{audience:m.audience,target:'native-bundle'});
console.log('Native shell prepared:',mode,m.version);
