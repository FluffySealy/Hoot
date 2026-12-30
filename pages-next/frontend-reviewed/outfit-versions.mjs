// Whole-character versions. All eligible keepsakes remain in the catalogue.
// A theme unlock is derived from one real, owned item; it is never a preview,
// artificial award, destructive inventory migration or new save field.
import {ITEMS,OUTFIT_SLOTS,currentOutfit} from './simulation.mjs';
import {ITEM_ART_FILES} from './item-art.mjs';

const permanent=[
 ['fern','Fern','Common','Woodland knit and little green wellies.','#788c52'],
 ['blackberry','Blackberry','Uncommon','Plum knit and lavender embroidery.','#9f70ad'],
 ['marigold','Marigold','Rare','Saffron gold and tiny stitched flowers.','#d7aa52'],
 ['kingfisher','Kingfisher','Epic','Teal, copper and river-inspired detail.','#3bb6ad'],
 ['midnight','Midnight','Legendary','Ink-blue knit and silver constellations.','#8598e0'],
 ['aurora','Aurora','Mythic','Polar-light hues and iridescent accents.','#90d9cb']
];
const seasonal=[
 ['cherry-blossom','Cherry Blossom','Rare','Spring · Petal bonnet and shawl.','#eda4b4'],
 ['bluebell','Bluebell','Epic','Spring · Bluebell cloak and floral crown.','#a0a0e0'],
 ['lemon-sorbet','Lemon Sorbet','Rare','Summer · Sunshine-yellow bonnet and shawl.','#f4d97b'],
 ['firefly','Firefly','Epic','Summer · Golden lantern-like cloak and crown.','#dfc46a'],
 ['russet-maple','Russet Maple','Rare','Autumn · Rust and maple-leaf bonnet and shawl.','#c67f49'],
 ['harvest-moon','Harvest Moon','Epic','Autumn · Harvest moon cloak and crown.','#e7b16a'],
 ['frosted-pine','Frosted Pine','Rare','Winter · Pinecone bonnet and frosted shawl.','#9bc4b3'],
 ['northern-star','Northern Star','Epic','Winter · Starry cloak and crown.','#a7b0ee']
];
export const OUTFIT_THEMES=Object.freeze([...permanent,...seasonal].map(([id,name,rarity,description,color],index)=>Object.freeze({
 id,name:name+' Hoot',rarity,description,color,seasonal:index>=permanent.length,
 file:id==='fern'?'m5-fern-complete.webp':'m5-outfit-'+id+'.webp',
 itemIds:Object.freeze(Object.keys(ITEMS).filter(k=>k.startsWith(id+'-')&&OUTFIT_SLOTS.includes(ITEMS[k].kind)))
})));
const classic=Object.freeze({id:'classic',name:'Classic Hoot',description:'The original little owl.',rarity:null,file:null,itemIds:[],color:'#f1a044'});
const byId=new Map(OUTFIT_THEMES.map(t=>[t.id,t]));
const byItem=new Map(OUTFIT_THEMES.flatMap(t=>t.itemIds.map(id=>[id,t])));
export const outfitTheme=id=>id==='classic'?classic:byId.get(id)||null;
export const themeForItem=id=>byItem.get(id)||null;
export const hasOutfitArt=theme=>theme?.id==='classic'||!!(theme?.file&&Object.hasOwn(ITEM_ART_FILES,theme.file));
export function ownedThemeItems(save,theme){return !theme||theme.id==='classic'?[]:save.inventory.filter(i=>themeForItem(i.itemId)?.id===theme.id)}
export function unlockedTheme(save,theme){return theme?.id==='classic'||ownedThemeItems(save,theme).length>0}
export function wornTheme(save){
 const outfit=currentOutfit(save);
 // Existing legacy outfits can contain several families. Use the first real
 // selection deterministically (hat first), without mutating their save.
 for(const slot of OUTFIT_SLOTS){
  const i=save.inventory.find(i=>i.instanceId===outfit[slot]);
  const t=i&&themeForItem(i.itemId);
  if(t&&hasOutfitArt(t))return t;
 }
 return classic;
}
export function wardrobeVersions(save){return [classic,...OUTFIT_THEMES].map(t=>({...t,owned:ownedThemeItems(save,t).length,unlocked:unlockedTheme(save,t),ready:hasOutfitArt(t),selected:wornTheme(save).id===t.id}))}
// Prefer a specifically selected item, then an existing item in the same
// theme, then the earliest real find. One selected item persists the version
// in both cloud and local saves using the existing wear action.
export function outfitTarget(save,theme,preferredId){
 if(!unlockedTheme(save,theme)||!hasOutfitArt(theme))return null;
 if(theme.id==='classic')return {};
 const items=ownedThemeItems(save,theme),worn=new Set(Object.values(currentOutfit(save)));
 const i=items.find(i=>i.instanceId===preferredId)||items.find(i=>worn.has(i.instanceId))||items[0];
 return {[ITEMS[i.itemId].kind]:i.instanceId};
}
