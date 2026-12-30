import {readFile,writeFile,readdir,lstat} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
export const digest=b=>createHash('sha256').update(b).digest('hex');
const CHANNELS=['stable','beta'],TARGETS=['cloud-web','local-pwa','native-bundle'];
export function validateManifest(m){
 if(!m||m.schema!==1||!CHANNELS.includes(m.channel)||!TARGETS.includes(m.target)||!['owner-private','ci-fixture','public-code','approved-public'].includes(m.audience)||!/^\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?$/.test(m.version)||!(/^[a-f0-9]{40}$/.test(m.commit)||m.commit==='local')||!Number.isInteger(m.saveSchema)||m.saveSchema<1||!Array.isArray(m.files)||m.files.length>256)throw Error('Invalid release metadata.');
 if(m.channel==='stable'&&['ci-fixture','owner-private'].includes(m.audience))throw Error('Private or fixture release cannot be stable.');
 const names=new Set();
 for(const f of m.files){if(!/^[a-zA-Z0-9_.-]+(?:\/[a-zA-Z0-9_.-]+)*$/.test(f.path)||f.path.split('/').some(x=>x==='.'||x==='..')||f.path==='release.json'||names.has(f.path)||!Number.isSafeInteger(f.bytes)||f.bytes<0||f.bytes>20_000_000||!/^[a-f0-9]{64}$/.test(f.sha256))throw Error('Invalid release file.');names.add(f.path)}
 if(!/^[a-f0-9]{64}$/.test(m.build))throw Error('Invalid build digest.');
 return m;
}
async function collect(root,sub=''){
 const files=[];
 for(const name of (await readdir(join(root,sub))).sort()){
  const path=sub?sub+'/'+name:name;if(path==='release.json')continue;
  const st=await lstat(join(root,path));if(st.isSymbolicLink())throw Error('Symlink not permitted: '+path);
  if(st.isDirectory())files.push(...await collect(root,path));else if(st.isFile()){const bytes=await readFile(join(root,path));files.push({path,bytes:bytes.length,sha256:digest(bytes)})}else throw Error('Unsupported file '+path);
 }
 return files.sort((a,b)=>a.path.localeCompare(b.path,'en'));
}
export async function writeManifest(root,meta){
 const files=await collect(root),m={schema:1,...meta,files,build:digest(JSON.stringify(files))};validateManifest(m);
 await writeFile(join(root,'release.json'),JSON.stringify(m,null,2)+'\n');return m;
}
export async function verifyManifest(root,{audience,target}={}){
 const m=validateManifest(JSON.parse(await readFile(join(root,'release.json'),'utf8')));
 if(audience&&m.audience!==audience||target&&m.target!==target)throw Error('Release audience/target mismatch.');
 const files=await collect(root);if(JSON.stringify(files)!==JSON.stringify(m.files)||m.build!==digest(JSON.stringify(files)))throw Error('Release checksum or file list mismatch.');
 return m;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [mode,root,channel,target,audience,version,commit='local']=process.argv.slice(2);
 if(mode==='write')console.log((await writeManifest(root,{channel,target,audience,version,commit,saveSchema:1})).build);
 else if(mode==='verify')console.log((await verifyManifest(root,{audience:channel,target})).build);
 else throw Error('Usage: manifest.mjs write ROOT CHANNEL TARGET AUDIENCE VERSION COMMIT | verify ROOT [AUDIENCE] [TARGET]');
}
