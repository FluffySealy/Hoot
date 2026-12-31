import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BADGES} from '../core/client/simulation.mjs';
import {badgeArt,BADGE_ART_CELLS,ITEM_ART_FILES} from '../frontend-reviewed/item-art.mjs';

test('each catalogue badge has its own illustrated atlas cell',()=>{
 assert.deepEqual(Object.keys(BADGE_ART_CELLS).sort(),BADGES.map(([id])=>id).sort());
 assert.equal(new Set(Object.values(BADGE_ART_CELLS)).size,BADGES.length);
 assert.ok(ITEM_ART_FILES['m5-badge-medals.webp']);
 for(const [id] of BADGES){
  const html=badgeArt(id);
  assert.match(html,/aria-hidden="true"/);
  assert.match(html,/badge-art/);
  assert.match(html,/m5-badge-medals\.webp/);
  assert.match(html,/--detail-size:400% 400%/);
  assert.doesNotMatch(html,/NaN|undefined|Infinity/);
 }
 assert.equal(new Set(BADGES.map(([id])=>badgeArt(id))).size,BADGES.length);
 assert.equal(badgeArt('__proto__'),'');
 assert.equal(badgeArt('nothing'),'');
});
