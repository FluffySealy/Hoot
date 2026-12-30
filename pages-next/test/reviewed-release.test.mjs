import {test} from 'node:test';
import assert from 'node:assert/strict';
import {verifyMarker} from '../scripts/check-reviewed-release.mjs';
test('reviewed release only accepts the exact pinned main source and both explicit confirmations',()=>{
 const tree='a'.repeat(40),m={schema:1,version:'0.5.0-beta.4',reviewedTree:tree,worker:'DEPLOY-HOOT',pages:'PUBLISH-HOOT'};
 assert.equal(verifyMarker(m,tree,'refs/heads/main'),'0.5.0-beta.4');
 assert.throws(()=>verifyMarker(m,'b'.repeat(40),'refs/heads/main'));
 assert.throws(()=>verifyMarker(m,tree,'refs/heads/other'));
 assert.throws(()=>verifyMarker({...m,worker:'verify'},tree,'refs/heads/main'));
 assert.equal(verifyMarker({...m,worker:'VERIFY-HOOT'},tree,'refs/heads/main'),'0.5.0-beta.4');
 assert.throws(()=>verifyMarker({...m,pages:''},tree,'refs/heads/main'));
});
