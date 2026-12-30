import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bagView} from '../frontend-reviewed/bag-view.mjs';
import {ITEMS,itemSource,OUTFIT_SLOTS} from '../core/client/simulation.mjs';
const info=i=>ITEMS[i.itemId]||{name:'Retired keepsake',kind:'retired',rarity:'Common'};
const options={info,label:i=>i.nickname||info(i).name,source:itemSource,outfitSlots:OUTFIT_SLOTS};
const mk=(id,n,extra={})=>({itemId:id,instanceId:'item-'+n,receivedAt:new Date(Date.UTC(2027,0,n%28+1)).toISOString(),nickname:'',days:{play:[],bed:[],trip:[]},...extra});
test('large bag stacks identical unprotected spares without changing inventory, while keepsakes stay separate',()=>{
 const apples=Array.from({length:240},(_,n)=>mk('apple',n+20));
 const state={inventory:[...apples,mk('fern-monocle',3),mk('fern-monocle',4),mk('fern-monocle',5,{nickname:'Grandad'}),mk('fern-monocle',6),mk('fern-monocle',7),mk('fern-monocle',8),mk('bell-ball',9),mk('toast-the-pigeon-original',10),mk('retired-old-item',11)],pinnedItems:['item-4'],worn:{face:'item-6'},favourites:{possession:'item-7'},outfitPresets:[{slots:{hat:'item-8'}}]};
 const before=JSON.stringify(state),v=bagView(state,{},options);assert.equal(JSON.stringify(state),before);
 assert.equal(v.total,249);assert.equal(v.visible,249);assert.equal(v.designs,5);assert.equal(v.counts.get('fruit'),240);assert.equal(v.counts.get('clothing'),6);
 const fruit=v.sections.find(s=>s.id==='fruit').rows[0];assert.equal(fruit.count,240);assert.equal(fruit.items.length,240);assert.ok(apples.includes(fruit.representative));
 const clothing=v.sections.find(s=>s.id==='clothing').rows;assert.equal(clothing.length,6);assert.equal(clothing[0].representative.instanceId,'item-4');
 assert.equal(new Set(v.sections.flatMap(s=>s.rows.flatMap(r=>r.items.map(i=>i.instanceId)))).size,state.inventory.length);
});
test('spares are grouped, copy identities remain addressable, category and search are independent of sort',()=>{
 const state={inventory:[mk('fern-cardigan',1),mk('fern-cardigan',2),mk('blackberry-cardigan',3),mk('aurora-cardigan',4),mk('apple',5),mk('bell-ball',6,{nickname:'Jingle'})]};
 let result=bagView(state,{category:'clothing',sort:'rarity'},options),clothing=result.sections[0].rows;
 assert.equal(result.visible,4);assert.equal(clothing[0].itemId,'aurora-cardigan');assert.equal(clothing[2].count,2);
 const spares=clothing[2].items;assert.deepEqual(spares.map(i=>i.instanceId),['item-1','item-2']);
 result=bagView(state,{category:'clothing',sort:'newest',query:'Fern'},options);assert.equal(result.visible,2);assert.equal(result.sections[0].rows[0].representative.instanceId,'item-2');
 result=bagView(state,{category:'clothing',sort:'oldest',query:'Fern'},options);assert.equal(result.sections[0].rows[0].representative.instanceId,'item-1');
 assert.equal(bagView(state,{query:'Jingle'},options).visible,1);
 assert.equal(bagView(state,{query:'Jingle',category:'fruit'},options).visible,0);
 assert.equal(bagView(state,{query:'Garden Gate'},options).visible>=1,true);
 assert.equal(bagView(state,{category:'clothing',query:'nothing'},options).sections.length,0);
});
