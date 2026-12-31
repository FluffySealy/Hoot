// Whole-character versions. All eligible keepsakes remain in the catalogue.
// A theme unlock requires every distinct real, owned design in its set.
// Clothing can only be exchanged if a spare remains, so current ownership
// is the persistent discovery record. No artificial awards or save migration.
import {ITEMS,OUTFIT_SLOTS,currentOutfit,CORE_OUTFIT_PIECES} from './simulation.mjs';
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
 itemIds:Object.freeze(index<permanent.length?CORE_OUTFIT_PIECES.map(piece=>id+'-'+piece):Object.keys(ITEMS).filter(k=>k.startsWith(id+'-')&&OUTFIT_SLOTS.includes(ITEMS[k].kind)))
})));
const classic=Object.freeze({id:'classic',name:'Classic Hoot',description:'The original little owl.',rarity:null,file:null,itemIds:[],color:'#f1a044'});
const byId=new Map(OUTFIT_THEMES.map(t=>[t.id,t]));
const byItem=new Map(OUTFIT_THEMES.flatMap(t=>t.itemIds.map(id=>[id,t])));
export const outfitTheme=id=>id==='classic'?classic:byId.get(id)||null;
export const themeForItem=id=>byItem.get(id)||null;
export const hasOutfitArt=theme=>theme?.id==='classic'||!!(theme?.file&&Object.hasOwn(ITEM_ART_FILES,theme.file));
export function ownedThemeItems(save,theme){return !theme||theme.id==='classic'?[]:save.inventory.filter(i=>themeForItem(i.itemId)?.id===theme.id)}
export function themeProgress(save,theme){
 const discovered=new Set(ownedThemeItems(save,theme).map(i=>i.itemId));
 const pieces=(theme?.itemIds||[]).map(itemId=>({itemId,owned:discovered.has(itemId)}));
 const total=pieces.length,owned=pieces.filter(p=>p.owned).length;
 return {pieces,total,owned,missing:pieces.filter(p=>!p.owned).map(p=>p.itemId)};
}
export function unlockedTheme(save,theme){
 const progress=themeProgress(save,theme);
 return theme?.id==='classic'||(progress.total>0&&progress.owned===progress.total);
}
export function wornTheme(save){
 const outfit=currentOutfit(save);
 // Existing legacy outfits can contain several families. Use the first real
 // completed selection deterministically (hat first). An old partial set
 // falls back to Classic without rewriting or discarding its keepsakes.
 for(const slot of OUTFIT_SLOTS){
  const i=save.inventory.find(i=>i.instanceId===outfit[slot]);
  const t=i&&(themeForItem(i.itemId)||OUTFIT_THEMES.find(t=>!t.seasonal&&i.itemId.startsWith(t.id+'-')));
  if(t&&hasOutfitArt(t)&&unlockedTheme(save,t))return t;
 }
 return classic;
}
export function wardrobeVersions(save){
 const selected=wornTheme(save).id;
 return [classic,...OUTFIT_THEMES].map(t=>({...t,...themeProgress(save,t),unlocked:unlockedTheme(save,t),ready:hasOutfitArt(t),selected:selected===t.id}));
}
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

// Only an actually owned satchel of the selected, complete outfit is a prop.
export function unpackSatchel(save){
 const theme=wornTheme(save),id=theme.id+'-satchel';
 return theme.id!=='classic'&&theme.itemIds.includes(id)&&save.inventory.some(i=>i.itemId===id)?id:null;
}
