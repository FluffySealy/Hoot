import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {ITEMS} from '../core/client/simulation.mjs';
import {ITEM_ART,ITEM_ART_FILES,detailedArt} from '../frontend-reviewed/item-art.mjs';

test('all late M4 wearable and toy designs plus twelve fruit have unique illustrated cells',()=>{
 const expected=Object.entries(ITEMS).filter(([,i])=>i.shape||i.motion||i.kind==='fruit').map(([id])=>id).sort();
 assert.deepEqual(Object.keys(ITEM_ART).sort(),expected);assert.equal(expected.length,71);
 const seen=new Set();
 for(const [id,[file,n,box]] of Object.entries(ITEM_ART)){
  assert.ok(ITEM_ART_FILES[file],id);assert.ok(Number.isInteger(n)&&n>=0&&n<16,id);
  const cell=file+':'+n;assert.ok(!seen.has(cell),cell);seen.add(cell);
  assert.equal(box.length,4);assert.ok(box.every(Number.isInteger));assert.ok(box[0]>=10&&box[1]>=10&&box[2]<=246&&box[3]<=246&&box[0]<box[2]&&box[1]<box[3],id);
  for(const cropped of [false,true]){const html=detailedArt(id,cropped);assert.ok(html.includes(file));assert.doesNotMatch(html,/NaN|Infinity|undefined/);assert.match(html,/--detail-ratio:/)}
 }
 assert.equal(detailedArt('bell-ball'),'');assert.equal(detailedArt('firefly-cloak-2027'),'');
});
test('new public original artwork hashes and 1024px WebP containers are intact',()=>{
 for(const [file,sha] of Object.entries(ITEM_ART_FILES)){
  const bytes=readFileSync(new URL('../item-art/'+file,import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),sha);
  assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 }
});
test('all inventory surfaces use detailed art and do not rebuild the obsolete block sprites',()=>{
 const app=readFileSync(new URL('../frontend-reviewed/app.mjs',import.meta.url),'utf8');
 assert.match(app,/function gearNode.*detailedArt\(i.itemId,true\)/);
 assert.match(app,/return detailedArt\(id\)\|\|escape\(emoji\)/);
 assert.match(app,/elBag.innerHTML=itemArt\('fern-satchel'\)/);
 assert.match(app,/function playToy.*itemArt\(i.itemId/);
 assert.doesNotMatch(app,/function pixelArt/);
});
