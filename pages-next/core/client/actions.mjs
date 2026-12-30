// Canonical game action reducer. No storage, network, identity or cloud-only reward handling.
// A trusted cloud adapter may supply an explicit extension for cloud-only actions.
import * as Sim from './simulation.mjs';
const ID=/^[a-zA-Z0-9][a-zA-Z0-9_-]{7,79}$/;
const keys=(value,names)=>value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(k=>names.includes(k));
export function applyGameAction(s,act,now,{random=Math.random,extension}={}){
 if(!keys(act,['kind','id','item','action','name','skill','passenger','setting','value','tab','collection','journal','event_id','route','perk','pin_kind','pin_id','outfit','note','reward_ids','area','slot','design','visitor'])||!ID.test(act.id||''))throw Error('Invalid action.');
 const receipt=s.actionReceipts.find(x=>x.id===act.id);if(receipt){if(receipt.kind!==act.kind)throw Error('Action ID is already used.');return receipt.result;}
 let r;
 switch(act.kind){
 case 'pet':r=Sim.pet(s,now);break;
 case 'poke':r=Sim.poke(s,now);break;
 case 'use':if(typeof act.item!=='string'||!['feed','wear','give','shelf','bed','play'].includes(act.action))throw Error('Invalid item action.');r=Sim.useItem(s,act.item,act.action,now);break;
 case 'rename':if(typeof act.item!=='string'||typeof act.name!=='string'||act.name.length>36)throw Error('Invalid nickname.');Sim.rename(s,act.item,act.name);r=true;break;
 case 'depart':if(!Sim.SKILLS.includes(act.skill)||(act.passenger!==null&&typeof act.passenger!=='string')||(act.route!==undefined&&!Sim.routeInfo(act.route)))throw Error('Invalid trip.');r=Sim.startTrip(s,now,act.skill,act.passenger,random,act.route||'garden-gate');break;
 case 'learn_perk':if(typeof act.perk!=='string'||!Sim.PERKS.some(p=>p.id===act.perk))throw Error('Invalid perk.');r=Sim.learnPerk(s,act.perk,now);break;
 case 'recall':r=Sim.settleTrip(s,now);break;
 case 'setting':if(!['motion','haptics','sound'].includes(act.setting)||typeof act.value!=='boolean')throw Error('Invalid setting.');s.settings[act.setting]=act.value;r=true;break;
 case 'daily_open':r=Sim.openDaily(s,now);break;
 case 'daily_visit':r=Sim.claimDailyLogin(s,now);break;
 case 'visit_scene':r=Sim.visitScene(s,act.area,now);break;
 case 'claim_login':r=Sim.claimDailyLogin(s,now);break;
 case 'ack_rewards':r=Sim.acknowledgeRewards(s,act.reward_ids);break;
 case 'greet_wildlife':if(typeof act.area!=='string'||typeof act.visitor!=='string')throw Error('Invalid visitor greeting.');r=Sim.greetWildlife(s,act.area,act.visitor,now);break;
 case 'place_decor':if(typeof act.slot!=='string'||!(act.design===null||typeof act.design==='string'))throw Error('Invalid furniture choice.');r=Sim.placeHomeDecor(s,act.slot,act.design,now);break;
 case 'plant_bed':if(typeof act.slot!=='string'||!(act.design===null||typeof act.design==='string'))throw Error('Invalid garden choice.');r=Sim.plantHomeBed(s,act.slot,act.design,now);break;
 case 'water_bed':if(typeof act.slot!=='string')throw Error('Invalid garden choice.');r=Sim.waterHomeBed(s,act.slot,now);break;
 case 'tab':if(!['Hoot','Adventures','Quests','Home','Collection','Journal'].includes(act.tab))throw Error('Invalid tab.');s.lastTab=act.tab;r=true;break;
 case 'collection':if(!['Owned','All designs','Badges'].includes(act.collection))throw Error('Invalid collection.');s.lastCollection=act.collection;r=true;break;
 case 'pin':if(!['item','badge'].includes(act.pin_kind)||typeof act.pin_id!=='string')throw Error('Invalid pin.');r=Sim.togglePin(s,act.pin_kind,act.pin_id);break;
 case 'save_outfit':if(typeof act.name!=='string'||!act.name.trim()||act.name.length>36)throw Error('Invalid outfit name.');r=Sim.saveOutfit(s,act.name);break;
 case 'apply_outfit':if(typeof act.outfit!=='string')throw Error('Invalid outfit ID.');r=Sim.applyOutfit(s,act.outfit,now);break;
 case 'delete_outfit':if(typeof act.outfit!=='string')throw Error('Invalid outfit ID.');r=Sim.deleteOutfit(s,act.outfit);break;
 case 'exchange':if(typeof act.item!=='string')throw Error('Invalid item ID.');r=Sim.exchangeItem(s,act.item,now);break;
 case 'edit_journal':if(typeof act.journal!=='string'||typeof act.note!=='string'||act.note.length>500)throw Error('Invalid journal note.');r=Sim.editJournalNote(s,act.journal,act.note);break;
 case 'delete_journal':if(typeof act.journal!=='string')throw Error('Invalid journal ID.');s.journal=s.journal.filter(e=>e.id!==act.journal);r=true;break;
 default:if(typeof extension!=='function')throw Error('Unknown action.');r=extension(s,act,now);
 }
 s.actionReceipts.push({id:act.id,kind:act.kind,result:r??null});if(s.actionReceipts.length>200)s.actionReceipts.splice(0,s.actionReceipts.length-200);return r??null;
}
