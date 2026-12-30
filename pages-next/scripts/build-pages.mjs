import {readFile,mkdir,cp,readdir,rm,writeFile,lstat} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {ITEM_ART_FILES} from '../frontend-reviewed/item-art.mjs';
import {SFX_BANK_SHA256,SFX_FIXTURE_SHA256} from '../frontend-reviewed/sfx-cues.mjs';
import {writeManifest} from '../beta-local/release/manifest.mjs';
import {renderShell} from './render-shell.mjs';
// A deliberate publishing gate. Do not deploy the scaffold or stale v0.1.
const required=['index.html','app.mjs','style.css','simulation.mjs','hoot-motion.mjs','world.mjs','browser-export.mjs','music.mjs','sfx.mjs','sfx-cues.mjs','item-art.mjs','outfit-versions.mjs','bag-view.mjs'];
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
await writeFile(join('dist','index.html'),renderShell(html,{target:'cloud',apiOrigin:origin}));
await cp('soundtrack/cottage-piano.mp3','dist/cottage-piano.mp3');
await cp('soundtrack/NOTICE.md','dist/MUSIC-NOTICE.md');
const bankPath=process.env.HOOT_SFX_BANK,requiresBank=process.env.HOOT_REQUIRE_SFX_BANK==='yes';
if(requiresBank&&!bankPath)throw Error('Production Pages requires the approved game sound bank.');
const bank=await readFile(bankPath||'audio/fixture-silent.mp3'),expected=bankPath?SFX_BANK_SHA256:SFX_FIXTURE_SHA256;
if(createHash('sha256').update(bank).digest('hex')!==expected)throw Error('SFX bank integrity mismatch.');
await mkdir('dist/assets');
for(const [name,sha] of Object.entries(ITEM_ART_FILES)){const bytes=await readFile(join('item-art',name));if(createHash('sha256').update(bytes).digest('hex')!==sha)throw Error('Reviewed item art integrity mismatch: '+name);await writeFile(join('dist/assets',name),bytes);}await writeFile('dist/assets/sfx-bank.mp3',bank);await cp('audio/NOTICE.md','dist/SFX-NOTICE.md');
await cp('public/platform.mjs','dist/platform.mjs');
await cp('public/pages-transport.mjs','dist/pages-transport.mjs');
await cp('public/device-store.mjs','dist/device-store.mjs');
await writeFile('dist/backend-config.mjs','export const API_ORIGIN='+JSON.stringify(origin)+';\n');
await writeFile('dist/.nojekyll','');

await writeManifest('dist',{channel:'stable',target:'cloud-web',audience:'public-code',version:process.env.HOOT_VERSION||'0.4.0',commit:process.env.GITHUB_SHA||'local',saveSchema:1});
