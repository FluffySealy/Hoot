import {cp,rm,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {build} from 'esbuild';
import {verifyManifest,writeManifest} from '../release/manifest.mjs';
const [input,mode]=process.argv.slice(2);
if(!input||!['owner-local','ci-fixture','owner-skeleton'].includes(mode))throw Error('Specify verified input and owner-local, ci-fixture or owner-skeleton.');
const m=await verifyManifest(input,{audience:mode==='owner-local'?'owner-private':'ci-fixture',target:'local-pwa'});
// Platform projects are generated from pinned dependencies for each build.
await rm('android',{recursive:true,force:true});await rm('ios',{recursive:true,force:true});
const config=JSON.parse(await readFile('capacitor.config.json','utf8'));config.appId=mode==='ci-fixture'?'com.hoot.localbeta.fixture':'com.hoot.localbeta';config.appName=mode==='ci-fixture'?'Hoot CI Fixture':'Hoot Beta';if(config.server.url||config.server.allowNavigation)throw Error('Native app cannot load remote game code.');await writeFile('capacitor.config.json',JSON.stringify(config,null,2)+'\n');
const out=resolve('www');await rm(out,{recursive:true,force:true});await cp(input,out,{recursive:true});
await rm(join(out,'sw.js'));await rm(join(out,'offline-shell.json'));await rm(join(out,'manifest.webmanifest'));
// Packaged WebView does not register service workers or load a remote URL.
let app=await readFile(join(out,'app.mjs'),'utf8');const check="if(globalThis.Capacitor?.isNativePlatform?.())";if(!app.includes(check))throw Error('Native guard missing');
app=app.replace(check,'if(true)');
const start=app.indexOf(" if(a==='export'){"),end=app.indexOf("\n if(a==='local-restore')",start);
if(start<0||end<0||!app.slice(start,end).includes('makeBackup(s)'))throw Error('Expected backup control not found');
app=app.slice(0,start)+` if(a==='export'){try{await exportNativeBackup(makeBackup(s),londonParts(now()).date);message('Keep the exported backup outside Hoot, especially before reinstalling.')}catch(e){message('Backup not shared: '+e.message)}return}`+app.slice(end);
if(mode==='owner-local'){
 const mark=" if(a==='local-restore')";if(!app.includes(mark))throw Error('Missing local restore marker');
 app=app.replace(mark," if(a==='native-update'){try{message(await checkOwnerUpdate("+JSON.stringify(m.version)+"))}catch{message('Update catalogue could not be checked. Your offline game is safe.')}return}"+mark);
 const restore="button('Restore local backup','local-restore','subtle')";if(!app.includes(restore))throw Error('Missing Settings control');
 app=app.replace(restore,restore+"+button('Check for update','native-update','subtle')");
 app="import {checkOwnerUpdate} from './updates.mjs';\n"+app;await cp('updates.mjs',join(out,'updates.mjs'));
 }
 app="import {exportNativeBackup} from './native-bridge.mjs';\n"+app;
await build({entryPoints:['bridge.mjs'],outfile:join(out,'native-bridge.mjs'),bundle:true,platform:'browser',format:'esm',minify:true,legalComments:'inline'});
await writeFile(join(out,'app.mjs'),app);
let html=await readFile(join(out,'index.html'),'utf8');if(mode==='owner-local')html=html.replace("connect-src 'none'","connect-src https://raw.githubusercontent.com/FluffySealy/Hoot/m4.5-local-beta/pages-next/beta-local/release/updates.json");await writeFile(join(out,'index.html'),html.replace('<link rel="manifest" href="./manifest.webmanifest">',''));
await writeManifest(out,{channel:m.channel,target:'native-bundle',audience:m.audience,version:m.version,commit:m.commit,saveSchema:m.saveSchema});
await verifyManifest(out,{audience:m.audience,target:'native-bundle'});
console.log('Native shell prepared:',mode,m.version);
