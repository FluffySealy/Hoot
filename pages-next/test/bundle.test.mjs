import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import worker from '../worker/bundle.mjs';
test('standalone Worker has no external module imports, no private config, and fails closed until configured',async()=>{
 const code=readFileSync(new URL('../worker/bundle.mjs',import.meta.url),'utf8');
 assert.doesNotMatch(code,/^\s*import\s/m);assert.doesNotMatch(code,/chatgpt\.site|humanelatch|appgprj_|postconnor|fk_[a-f0-9]{32}|data:image\//i);
 assert.equal(typeof worker.fetch,'function');assert.equal((await worker.fetch(new Request('https://fixture.invalid/api/save'),{})).status,503);
});
