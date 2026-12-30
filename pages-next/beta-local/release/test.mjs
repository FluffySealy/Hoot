import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {writeManifest,verifyManifest,validateManifest} from './manifest.mjs';
const meta={channel:'beta',target:'local-pwa',audience:'ci-fixture',version:'0.4.5-beta.2',commit:'a'.repeat(40),saveSchema:1};
test('checksums and file list validate, any mutated or added element fails closed',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'hoot-release-'));try{
 await writeFile(join(dir,'app.mjs'),'test');const m=await writeManifest(dir,meta);assert.deepEqual(await verifyManifest(dir),m);
 await assert.rejects(verifyManifest(dir,{audience:'owner-private'}));
 await writeFile(join(dir,'app.mjs'),'tampered');await assert.rejects(verifyManifest(dir),/checksum/);
 await writeFile(join(dir,'app.mjs'),'test');await writeFile(join(dir,'extra'),'extra');await assert.rejects(verifyManifest(dir),/checksum/);
 await rm(join(dir,'extra'));await symlink(join(dir,'app.mjs'),join(dir,'bad'));await assert.rejects(verifyManifest(dir),/Symlink/);
 }finally{await rm(dir,{recursive:true,force:true})}
});
test('reject stable fixture or private releases, duplicate files, path traversal',()=>{
 const base={schema:1,...meta,build:'b'.repeat(64),files:[{path:'app.mjs',bytes:4,sha256:'c'.repeat(64)}]};
 assert.doesNotThrow(()=>validateManifest(base));assert.throws(()=>validateManifest({...base,channel:'stable'}));assert.throws(()=>validateManifest({...base,channel:'stable',audience:'owner-private'}));assert.throws(()=>validateManifest({...base,files:[...base.files,...base.files]}));assert.throws(()=>validateManifest({...base,files:[{...base.files[0],path:'../secret'}]}));
});
