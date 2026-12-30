import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ITEMS,OUTFIT_SLOTS} from '../core/client/simulation.mjs';
import {OUTFIT_THEMES,outfitTheme,themeForItem,unlockedTheme,ownedThemeItems,outfitTarget,wornTheme,hasOutfitArt,wardrobeVersions} from '../frontend-reviewed/outfit-versions.mjs';
const save=(items=[])=>({inventory:items.map((itemId,i)=>({itemId,instanceId:'i'+i})),equipped:null,worn:{}});
test('every current wearable belongs to exactly one complete theme, non-wearables do not',()=>{
 assert.equal(OUTFIT_THEMES.length,14);
 const items=Object.keys(ITEMS).filter(id=>OUTFIT_SLOTS.includes(ITEMS[id].kind));
 assert.equal(items.length,70);
 assert.equal(new Set(OUTFIT_THEMES.flatMap(t=>t.itemIds)).size,items.length);
 for(const id of Object.keys(ITEMS)){
  const theme=themeForItem(id);
  if(items.includes(id)){assert.ok(theme,id);assert.equal(OUTFIT_THEMES.filter(t=>t.itemIds.includes(id)).length,1);}
  else assert.equal(theme,null,id);
 }
});
test('one fern item (including old monocle, wizard hat or satchel) unlocks the complete character',()=>{
 for(const id of outfitTheme('fern').itemIds){
  const g=save([id]);const theme=themeForItem(id);
  assert.equal(unlockedTheme(g,theme),true);assert.equal(ownedThemeItems(g,theme).length,1);
  assert.deepEqual(outfitTarget(g,theme),{[ITEMS[id].kind]:'i0'});
  assert.equal(wornTheme(g).id,'classic');
  if(ITEMS[id].kind==='hat')g.equipped='i0';else g.worn[ITEMS[id].kind]='i0';
  assert.equal(wornTheme(g).id,'fern');
 }
});
test('locked wardrobe is never tryable and actual owned keepsakes are untouched',()=>{
 const g=save(['apple']);const before=JSON.stringify(g);
 assert.equal(wardrobeVersions(g).filter(t=>t.unlocked).length,1);
 for(const t of OUTFIT_THEMES){assert.equal(outfitTarget(g,t),null);assert.equal(unlockedTheme(g,t),false)}
 assert.deepEqual(outfitTarget(g,outfitTheme('classic')),{});assert.equal(JSON.stringify(g),before);
});
test('each theme unlocks from any associated piece regardless of counterpart ownership',()=>{
 for(const t of OUTFIT_THEMES){
  for(const id of t.itemIds){const g=save([id]);assert.equal(unlockedTheme(g,t),true);assert.equal(wardrobeVersions(g).filter(v=>v.unlocked).length,2);assert.ok(hasOutfitArt(t),t.id);assert.deepEqual(outfitTarget(g,t),{[ITEMS[id].kind]:'i0'})}
 }
});
test('select a specific collected copy when equipping from Bag, do not generate items',()=>{
 const g=save(['fern-monocle','fern-cardigan','fern-monocle']);g.worn.face='i0';
 const before=JSON.stringify(g);
 assert.deepEqual(outfitTarget(g,outfitTheme('fern'),'i2'),{face:'i2'});
 assert.deepEqual(outfitTarget(g,outfitTheme('fern')),{face:'i0'});
 assert.equal(JSON.stringify(g),before);
});
