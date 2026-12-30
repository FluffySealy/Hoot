import {readFile,readdir,lstat} from 'node:fs/promises';
import {join} from 'node:path';
import {verifyManifest,writeManifest,digest} from '../release/manifest.mjs';
const [target='android/app/src/main/assets/public']=process.argv.slice(2);
const m=await verifyManifest('www',{target:'native-bundle'});
let seen=new Set();
async function walk(sub=''){
 for(const n of await readdir(join(target,sub))){const p=sub?sub+'/'+n:n,st=await lstat(join(target,p));if(st.isSymbolicLink())throw Error('Native shell contains symlink');if(st.isDirectory()){await walk(p);continue}if(p==='release.json')continue;const b=await readFile(join(target,p)),f=m.files.find(x=>x.path===p);
 if(f){if(f.bytes!==b.length||f.sha256!==digest(b))throw Error('Native sync changed '+p);seen.add(p);}
 else if(!['cordova.js','cordova_plugins.js'].includes(p)||b.length!==0)throw Error('Unexpected native asset '+p);
 }
}
await walk();if(seen.size!==m.files.length)throw Error('Native sync missing verified content');
const {schema,files,build,...meta}=m;await writeManifest(target,meta);await verifyManifest(target,{audience:m.audience,target:'native-bundle'});
