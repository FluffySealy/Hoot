// Presentation-only bag index. Grouping never alters real inventory instances.
export const BAG_CATEGORIES=Object.freeze([
 ['all','All items'],['fruit','Fruit'],['plushie','Plushies'],['toy','Toys'],['clothing','Clothing'],['other','Other']
]);
export const BAG_SORTS=Object.freeze([
 ['newest','Newest first'],['rarity','Rarity'],['name','Name A–Z'],['oldest','Oldest first']
]);
const RANK=['Common','Uncommon','Rare','Epic','Legendary','Mythic'];
const dateOf=i=>Date.parse(i.receivedAt)||0;
function categoryFor(kind,outfitSlots){
 return outfitSlots.includes(kind)?'clothing':['fruit','plushie','toy'].includes(kind)?kind:'other';
}
export function bagProtectedIds(state){
 return new Set([state.equipped,state.companion,state.shelfCompanion,state.bedCompanion,state.trip?.passenger,...Object.values(state.worn||{}),...(state.pinnedItems||[]),...Object.values(state.favourites||{}),...(state.outfitPresets||[]).flatMap(x=>Object.values(x.slots||{}))].filter(Boolean));
}
export function bagView(state,filters,{info,label,source,outfitSlots}){
 const protectedIds=bagProtectedIds(state),pins=new Set(state.pinnedItems||[]);
 const query=String(filters.query||'').trim().toLowerCase(),category=filters.category||'all',sort=filters.sort||'newest';
 const all=state.inventory||[],counts=new Map(BAG_CATEGORIES.map(([k])=>[k,0]));counts.set('all',all.length);
 const grouped=new Map();
 for(const i of all){
  const it=info(i),kind=categoryFor(it.kind,outfitSlots);
  counts.set(kind,counts.get(kind)+1);
  if(category!=='all'&&category!==kind)continue;
  if(query&&![it.name,it.kind,it.rarity,it.season,it.edition,i.itemId,i.nickname,source(i.itemId)].filter(Boolean).join(' ').toLowerCase().includes(query))continue;
  const single=!!i.nickname||protectedIds.has(i.instanceId);
  const key=kind+':'+(single?'instance:'+i.instanceId:'design:'+i.itemId);
  if(!grouped.has(key))grouped.set(key,{key,category:kind,itemId:i.itemId,items:[],pinned:pins.has(i.instanceId)});
  grouped.get(key).items.push(i);
 }
 const entries=[...grouped.values()];
 for(const row of entries){
  // Keep copies in acquisition order. The representative is a real instance
  // rather than a synthetic design id; use, drag and exchange remain instance-safe.
  row.items.sort((a,b)=>dateOf(a)-dateOf(b)||String(a.instanceId).localeCompare(String(b.instanceId)));
  row.representative=row.items[sort==='newest'?row.items.length-1:0];
  row.count=row.items.length;row.newest=dateOf(row.items[row.items.length-1]);row.oldest=dateOf(row.items[0]);
 }
 const byName=(a,b)=>label(a.representative).localeCompare(label(b.representative),'en-GB',{sensitivity:'base'});
 const byRarity=(a,b)=>RANK.indexOf(info(b.representative).rarity)-RANK.indexOf(info(a.representative).rarity);
 const comparator=(a,b)=>Number(b.pinned)-Number(a.pinned)||(sort==='name'?byName(a,b):sort==='rarity'?byRarity(a,b):sort==='oldest'?a.oldest-b.oldest:b.newest-a.newest)||byName(a,b)||a.key.localeCompare(b.key);
 const sections=BAG_CATEGORIES.slice(1).map(([id,name])=>({id,name,rows:entries.filter(r=>r.category===id).sort(comparator)})).filter(section=>section.rows.length);
 return {sections,counts,total:all.length,designs:new Set(all.map(i=>i.itemId)).size,visible:entries.reduce((n,row)=>n+row.count,0),rows:entries.length};
}
