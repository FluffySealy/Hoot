import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {ITEMS} from '../core/client/simulation.mjs';
import {ITEM_ART,ITEM_ART_FILES,detailedArt,fittedCardiganArt,richWornSprite,SPECTACLE_PATCH_IMAGE,polishIcon,homeArt} from '../frontend-reviewed/item-art.mjs';

test('all late M4 wearable and toy designs plus twelve fruit and six wizard hats have unique illustrated cells',()=>{
 const expected=Object.entries(ITEMS).filter(([id,i])=>i.shape||i.motion||i.kind==='fruit'||(i.kind==='hat'&&id.endsWith('-wizard-hat'))).map(([id])=>id).sort();
 assert.deepEqual(Object.keys(ITEM_ART).sort(),expected);assert.equal(expected.length,77);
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
 assert.match(app,/const satchel=unpackSatchel\(s\);if\(satchel\)/);assert.match(app,/elBag.innerHTML=itemArt\(satchel\)/);
 assert.match(app,/function playToy.*itemArt\(i.itemId/);
 assert.doesNotMatch(app,/function pixelArt/);
});

test('M5 illustrated interface covers every skill, interest, route, season and quest, and both new furnishings',()=>{
 const icons=['bag','rucksack','heart','lock','gift','key','pet','play','adventure','snack','scene',
  'garden-gate','orchard-lane','reedbed-walk','clifton-rooftops','avon-gorge','beacon-woods','tidal-islands','cloud-observatory',
  'Spring','Summer','Autumn','Winter','Run','Fly','Power','Stamina',
  'Intelligence','Creativity','Wisdom','Focus','Exploration','Empathy'];
 for(const id of icons){
  const html=polishIcon(id);
  assert.match(html,/aria-hidden="true"/,id);
  assert.match(html,/polish-icon-art/,id);
  assert.doesNotMatch(html,/NaN|Infinity|undefined/,id);
 }
 assert.equal(polishIcon('route-garden-gate'),polishIcon('garden-gate'));
 assert.equal(polishIcon('route-bluebell-hollow-short-2027'),polishIcon('Spring'));
 assert.equal(polishIcon('quest-pet'),polishIcon('pet'));
 assert.equal(polishIcon('skill-run'),polishIcon('Run'));
 assert.equal(polishIcon('interest-exploration'),polishIcon('Exploration'));
 assert.equal(polishIcon('__proto__'),'');
 assert.equal(polishIcon('unknown-icon'),'');
 for(const art of [16,17])assert.match(homeArt(art),/m5-polish-wear-and-ui.webp/);
});

test('worn-only cardigan textures keep inventory art and replacement spectacle patches separate',()=>{for(const color of ['fern','blackberry','marigold','kingfisher','midnight','aurora']){const id=color+'-cardigan';assert.match(fittedCardiganArt(id),/fit-cardigan-0/);assert.match(fittedCardiganArt(id),/fit-cardigan-1/);assert.match(fittedCardiganArt(id),/m5-tailored-cardigans.webp/);assert.doesNotMatch(detailedArt(id),/tailored/)}assert.match(SPECTACLE_PATCH_IMAGE,/m5-fitted-spectacle-base.webp/);assert.ok(ITEM_ART_FILES['m5-fitted-spectacle-base.webp']);});

test('approved Fern wardrobe has dedicated full-resolution sprite sheets distinct from Bag art',()=>{
 for(const id of ['fern-beanie','fern-cardigan','fern-wellies']){
  const sprite=richWornSprite(id);assert.ok(sprite);assert.equal(sprite.columns,8);assert.equal(sprite.band,0);assert.ok(ITEM_ART_FILES[sprite.file]);assert.doesNotMatch(detailedArt(id),/m5-rich-worn/);
 }
 assert.equal(richWornSprite('blackberry-cardigan'),null);assert.equal(richWornSprite('apple'),null);
});
