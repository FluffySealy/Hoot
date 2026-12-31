import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ITEMS,OUTFIT_SLOTS,retiredCollectible} from '../core/client/simulation.mjs';
import {OUTFIT_THEMES,outfitTheme,themeForItem,unlockedTheme,ownedThemeItems,themeProgress,outfitTarget,wornTheme,hasOutfitArt,wardrobeVersions,unpackSatchel} from '../frontend-reviewed/outfit-versions.mjs';
const save=(items=[])=>({inventory:items.map((itemId,i)=>({itemId,instanceId:'i'+i})),equipped:null,worn:{}});
test('every active wearable belongs to exactly one complete theme, non-wearables do not',()=>{
 assert.equal(OUTFIT_THEMES.length,14);
 const items=Object.keys(ITEMS).filter(id=>OUTFIT_SLOTS.includes(ITEMS[id].kind)&&!retiredCollectible(id));
 assert.equal(items.length,40);
 assert.equal(new Set(OUTFIT_THEMES.flatMap(t=>t.itemIds)).size,items.length);
 for(const id of Object.keys(ITEMS)){
  const theme=themeForItem(id);
  if(items.includes(id)){assert.ok(theme,id);assert.equal(OUTFIT_THEMES.filter(t=>t.itemIds.includes(id)).length,1);}
  else assert.equal(theme,null,id);
 }
});
test('a partial set and duplicate copies cannot unlock a complete character',()=>{
 for(const id of outfitTheme('fern').itemIds){
  const g=save([id,id,id]);const theme=themeForItem(id),progress=themeProgress(g,theme);
  assert.equal(unlockedTheme(g,theme),false);assert.equal(ownedThemeItems(g,theme).length,3);
  assert.equal(progress.owned,1);assert.equal(progress.total,theme.itemIds.length);
  assert.equal(progress.pieces.filter(p=>p.owned).length,1);assert.deepEqual(progress.missing,theme.itemIds.filter(x=>x!==id));
  assert.equal(outfitTarget(g,theme),null);assert.equal(wornTheme(g).id,'classic');
  if(ITEMS[id].kind==='hat')g.equipped='i0';else g.worn[ITEMS[id].kind]='i0';
  const before=JSON.stringify(g);
  assert.equal(wornTheme(g).id,'classic');assert.equal(JSON.stringify(g),before);
 }
});
test('locked wardrobe is never tryable and actual owned keepsakes are untouched',()=>{
 const g=save(['apple']);const before=JSON.stringify(g);
 assert.equal(wardrobeVersions(g).filter(t=>t.unlocked).length,1);
 assert.equal(unlockedTheme(g,null),false);
 for(const t of OUTFIT_THEMES){assert.equal(outfitTarget(g,t),null);assert.equal(unlockedTheme(g,t),false)}
 assert.deepEqual(outfitTarget(g,outfitTheme('classic')),{});assert.equal(JSON.stringify(g),before);
});
test('every complete set unlocks at its exact distinct-design total, never a design short',()=>{
 for(const t of OUTFIT_THEMES){
  assert.ok(t.itemIds.length,t.id);assert.ok(hasOutfitArt(t),t.id);
  for(const missing of t.itemIds){
   const partial=t.itemIds.filter(id=>id!==missing);
   const g=save([...partial,...partial]);const before=JSON.stringify(g);
   const v=wardrobeVersions(g).find(v=>v.id===t.id);
   assert.equal(v.unlocked,false);assert.equal(v.owned,t.itemIds.length-1);assert.equal(v.total,t.itemIds.length);assert.deepEqual(v.missing,[missing]);
   assert.equal(outfitTarget(g,t),null);assert.equal(JSON.stringify(g),before);
   g.inventory.push({itemId:missing,instanceId:'last'});
   assert.equal(unlockedTheme(g,t),true);const complete=wardrobeVersions(g).find(v=>v.id===t.id);assert.equal(complete.owned,complete.total);assert.deepEqual(complete.missing,[]);
   assert.equal(wardrobeVersions(g).filter(v=>v.unlocked).length,2);
   assert.deepEqual(outfitTarget(g,t,'last'),{[ITEMS[missing].kind]:'last'});
  }
 }
});
test('select a specific collected copy of a complete set without changing real items',()=>{
 const theme=outfitTheme('fern');
 const g=save(['fern-cardigan','fern-cardigan',...theme.itemIds.filter(x=>x!=='fern-cardigan')]);g.worn.body='i0';
 const before=JSON.stringify(g);
 assert.equal(themeProgress(g,theme).owned,theme.itemIds.length);
 assert.equal(wornTheme(g).id,'fern');
 assert.deepEqual(outfitTarget(g,theme,'i1'),{body:'i1'});
 assert.deepEqual(outfitTarget(g,theme),{body:'i0'});
 assert.equal(JSON.stringify(g),before);
});
test('legacy mixed outfits show a completed set only, without rewriting either set',()=>{
 const fern=outfitTheme('fern'),blackberry=outfitTheme('blackberry');
 const g=save(['fern-beanie',...blackberry.itemIds]);
 const selected=g.inventory.find(i=>ITEMS[i.itemId].kind==='body');
 g.equipped='i0';g.worn.body=selected.instanceId;
 const before=JSON.stringify(g);
 assert.equal(wornTheme(g).id,'blackberry');assert.equal(JSON.stringify(g),before);
 g.worn.body=null;
 assert.equal(wornTheme(g).id,'classic');
});

test('unpacking never displays an unowned or unequipped satchel; uses the actual theme',()=>{
 const g=save(['fern-satchel']);assert.equal(unpackSatchel(g),null);g.worn.back='i0';assert.equal(unpackSatchel(g),null);
 const theme=outfitTheme('blackberry');for(const id of theme.itemIds)g.inventory.push({itemId:id,instanceId:'b-'+id});
 g.worn={body:'b-blackberry-cardigan'};assert.equal(unpackSatchel(g),'blackberry-satchel');
 g.worn={};assert.equal(unpackSatchel(g),null);
});
