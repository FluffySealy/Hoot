import {test} from 'node:test';import assert from 'node:assert/strict';import {isNewer,validateNotice,checkOwnerUpdate} from './updates.mjs';
const release={version:'0.4.5-beta.3',appId:'com.hoot.developerbeta',delivery:'private-owner',commit:'a'.repeat(40),saveSchema:1,sha256:'b'.repeat(64)};
test('update notice rejects wrong package, schema and version; never opens or downloads code',async()=>{
 const data={schema:1,channel:'beta',developerAndroid:release};assert.equal(validateNotice(data).version,release.version);assert.equal(validateNotice({schema:1,channel:'beta',ownerAndroid:{...release,appId:'com.hoot.localbeta'}}),null);
 assert.throws(()=>validateNotice({...data,developerAndroid:{...release,appId:'anything'}}));assert.throws(()=>validateNotice({...data,developerAndroid:{...release,saveSchema:2}}));assert.equal(isNewer('0.4.5-beta.10','0.4.5-beta.2'),true);assert.equal(isNewer('0.4.5-beta.2','0.4.5'),false);
 const fetcher=async(u,opts)=>{assert.match(u,/raw\.githubusercontent\.com\/FluffySealy\/Hoot/);assert.equal(opts.credentials,'omit');return {ok:true,json:async()=>data}};
 assert.match(await checkOwnerUpdate('0.4.5-beta.2',{fetcher}),/available/);assert.match(await checkOwnerUpdate('0.4.5-beta.3',{fetcher}),/latest/);
});
