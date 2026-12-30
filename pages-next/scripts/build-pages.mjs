import {readFile,mkdir,cp,readdir,rm,writeFile,lstat} from 'node:fs/promises';
import {join} from 'node:path';
import {writeManifest} from '../beta-local/release/manifest.mjs';
// A deliberate publishing gate. Do not deploy the scaffold or stale v0.1.
const required=['index.html','app.mjs','style.css','simulation.mjs','hoot-motion.mjs','world.mjs'];
const source='frontend-reviewed';
const origin=process.env.HOOT_API_ORIGIN;
if(process.env.HOOT_PAGES_RELEASE_APPROVED!=='yes')throw Error('Production Pages release has not been approved.');
if(!origin||new URL(origin).origin!==origin||!origin.startsWith('https://'))throw Error('Set the public Worker origin.');
const files=await readdir(source);
if(files.some(x=>!required.includes(x)))throw Error('Unexpected file; only reviewed static source is allowed.');
for(const name of required){const st=await lstat(join(source,name));if(!st.isFile()||st.size>1_000_000)throw Error('Invalid build file '+name);let s=await readFile(join(source,name),'utf8');if(/chatgpt\.site|OAI-Sites-Authorization|HOOT_ADAPTER_SECRET|HOOT_MIGRATION_SECRET|data:image\//i.test(s))throw Error('Private configuration or embedded art detected in '+name);}
if(!(await readFile('core/client/simulation.mjs')).equals(await readFile(join(source,'simulation.mjs'))))throw Error('Reviewed simulation drift from canonical core.');
await rm('dist',{recursive:true,force:true});await mkdir('dist');for(const name of required)await cp(name==='simulation.mjs'?'core/client/simulation.mjs':join(source,name),join('dist',name));
const html=await readFile(join('dist','index.html'),'utf8');
if(html.split('__HOOT_API_ORIGIN__').length!==2)throw Error('Exactly one backend CSP placeholder required.');
await writeFile(join('dist','index.html'),html.replace('__HOOT_API_ORIGIN__',origin));
await cp('public/pages-transport.mjs','dist/pages-transport.mjs');
await cp('public/device-store.mjs','dist/device-store.mjs');
await writeFile('dist/backend-config.mjs','export const API_ORIGIN='+JSON.stringify(origin)+';\n');
await writeFile('dist/.nojekyll','');

await writeManifest('dist',{channel:'stable',target:'cloud-web',audience:'public-code',version:process.env.HOOT_VERSION||'0.4.0',commit:process.env.GITHUB_SHA||'local',saveSchema:1});
