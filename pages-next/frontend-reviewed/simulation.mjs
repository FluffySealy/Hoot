export const SAVE_VERSION = 1;
export const TIMEZONE = 'Europe/London';
export const ITEMS = Object.freeze({
  apple: {name:'Apple',kind:'fruit',rarity:'Common',icon:'🍎',xp:10,energy:0,happy:0,description:'A crisp little orchard apple.'},
  banana:{name:'Banana',kind:'fruit',rarity:'Common',icon:'🍌',xp:5,energy:8,happy:0,description:'A sweet energy boost.'},
  strawberry:{name:'Strawberry',kind:'fruit',rarity:'Common',icon:'🍓',xp:8,energy:0,happy:3,description:'A little burst of joy.'},
  'bell-ball':{name:'Bell Ball',kind:'toy',rarity:'Common',icon:'🟡',description:'Roll it and listen to the gentle jingle.'},
  'toast-the-pigeon-original':{name:'Toast the Pigeon',kind:'plushie',rarity:'Common',icon:'🕊️',description:'Iridescent neck, soft wings. Hoot’s first companion.'},
  'pip-the-robin-original':{name:'Pip · Original',kind:'plushie',rarity:'Common',icon:'🐦',description:'Red bib and soft brushed cotton.'},
  'pip-the-robin-bedtime':{name:'Pip · Bedtime',kind:'plushie',rarity:'Uncommon',icon:'🐦',description:'A little robin in a powder-blue sleep cap.'},
  'pip-the-robin-patchwork':{name:'Pip · Patchwork',kind:'plushie',rarity:'Rare',icon:'🐦',description:'Mismatched corduroy and a red bib.'},
  'fern-wizard-hat':{name:'Fern Wizard Hat',kind:'hat',rarity:'Common',icon:'🧙',color:'#769665',description:'Sage green, with a dangling charm.'},
  'blackberry-wizard-hat':{name:'Blackberry Wizard Hat',kind:'hat',rarity:'Uncommon',icon:'🧙',color:'#725286',description:'Plum with lilac trim.'},
  'marigold-wizard-hat':{name:'Marigold Wizard Hat',kind:'hat',rarity:'Rare',icon:'🧙',color:'#d3a344',description:'Saffron with floral stitching.'}
});
export const FRUIT=['apple','banana','strawberry'];
const ROUTE_POOL=['pip-the-robin-original','pip-the-robin-bedtime','pip-the-robin-patchwork','fern-wizard-hat','blackberry-wizard-hat','marigold-wizard-hat'];
export const SKILLS=['Run','Fly','Power','Stamina'];
export const BADGES=[
  ['first-flight','First Flight','🪽','Complete your first adventure.'],
  ['home-before-tea','Home Before Tea','🫖','Recall Hoot before his trip ends.'],
  ['berries','Pocket Full of Berries','🍓','Find ten fruit on adventures.'],
  ['soft-spot','Soft Spot','🧸','Choose a plushie to sleep beside.'],
  ['flock','Flock Together','🐦','Collect five different bird plushies.'],
  ['four-seasons','Four Seasons','🍂','Visit all four seasonal routes. Later update.'],
  ['hello-world','Hello World','💻','Finish a coding project. Chat sync not enabled.'],
  ['one-year','One Year Together','🕯️','Spend one year together.']
];
const clamp=(v,lo=0,hi=100)=>Math.max(lo,Math.min(hi,v));
const iso=n=>new Date(n).toISOString();
export function londonParts(now){
  const vals=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:TIMEZONE,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).map(p=>[p.type,p.value]));
  return {date:vals.year+'-'+vals.month+'-'+vals.day,minute:Number(vals.hour)*60+Number(vals.minute),month:Number(vals.month)};
}
export function asleep(s,now){const m=londonParts(now).minute;return !s.trip&&(m>=1350||m<420)&&!(s.awakeUntil&&now<s.awakeUntil);}
// V2 curve: later levels require an increasingly meaningful amount of XP.
// The first two boundaries remain unchanged, and the original save's already
// earned levels/areas are retained. No synthetic XP is added by migration.
export const AREA_LEVELS=Object.freeze({attic:1,garden:5,greenhouse:10,troopers:15});
export function levelCost(level){return 100+20*(level-1)+5*(level-1)*(level-2)}
export function xpAtLevel(level){let sum=0;for(let l=1;l<level;l++)sum+=levelCost(l);return sum}
export function levelInfo(total,floor=1){
 let level=1,remaining=Math.max(0,total),next=levelCost(1);
 while(remaining>=next&&level<10000){remaining-=next;level++;next=levelCost(level)}
 if(floor>level){level=Math.min(10000,floor);remaining=Math.max(0,total-xpAtLevel(level));next=levelCost(level)}
 return {level,xp:remaining,next,perkPoints:level-1};
}
function legacyLevel(total){let level=1,remaining=Math.max(0,total),next=100;while(remaining>=next&&level<10000){remaining-=next;level++;next+=20}return level}
export function profileLevel(s){return levelInfo(s.totalXP,s.earnedLevelFloor||1)}
export function syncProgression(s){
 let changed=false;
 if(s.progressionVersion!==2){
  const old=legacyLevel(s.totalXP);
  s.progressionVersion=2;s.earnedLevelFloor=old;
  s.unlockedAreas=['attic',...(old>=2?['garden']:[]),...(old>=4?['greenhouse']:[])];changed=true;
 }
 if(!Array.isArray(s.unlockedAreas)){s.unlockedAreas=['attic'];changed=true}
 const level=profileLevel(s).level;
 for(const [id,required] of Object.entries(AREA_LEVELS))if(level>=required&&!s.unlockedAreas.includes(id)){s.unlockedAreas.push(id);changed=true}
 return changed;
}
export function initial(now=Date.now()){
  const s={version:1,progressionVersion:2,earnedLevelFloor:1,unlockedAreas:['attic'],createdAt:now,totalXP:0,energy:76,happiness:80,affection:0,fullness:60,curiosity:50,luck:10,bond:0,skills:Object.fromEntries(SKILLS.map(k=>[k,1])),
    interests:{Intelligence:1,Creativity:1,Wisdom:1,Focus:1,Exploration:1,Empathy:1},inventory:[],nextId:1,equipped:null,companion:null,shelfCompanion:null,bedCompanion:null,bedNights:{},trip:null,completedTrips:[],badges:{},journal:[],awakeUntil:0,petDay:'',petCount:0,fruitFinds:0,settings:{motion:true,haptics:false},lastTab:'Hoot',lastCollection:'Owned'};
  for(const item of ['apple','bell-ball','toast-the-pigeon-original'])addItem(s,item,now);
  journal(s,'home','A little attic to call home','Hoot has moved in. Apple, Bell Ball and Toast are waiting in the bag.',now);
  return s;
}
function journal(s,type,title,body,now){s.journal.unshift({id:'journal-'+s.nextId++,type,title,body,at:iso(now)});}
function badge(s,id,now){if(!s.badges[id])s.badges[id]=iso(now)}
function addItem(s,item,now){const i={instanceId:'item-'+s.nextId++,itemId:item,receivedAt:iso(now),nickname:'',days:{play:[],bed:[],trip:[]}};s.inventory.push(i);return i;}
const itemById=(s,id)=>s.inventory.find(i=>i.instanceId===id);
function noteDay(i,kind,now){const day=londonParts(now).date;if(!i.days[kind].includes(day))i.days[kind].push(day);}
function xp(s,n){s.totalXP+=n;return n}
export function pet(s,now){if(s.trip)return 0;if(asleep(s,now))s.awakeUntil=now+300000;else if(londonParts(now).minute>=1350||londonParts(now).minute<420)s.awakeUntil=now+300000;const day=londonParts(now).date;if(s.petDay!==day){s.petDay=day;s.petCount=0;}const reward=s.petCount<4?2:s.petCount<8?1:0;s.petCount++;s.affection=clamp(s.affection+1);s.bond++;s.energy=clamp(s.energy+1);s.happiness=clamp(s.happiness+1);return xp(s,reward);}
export function poke(s,now){if(s.trip)return false;if(asleep(s,now)){s.awakeUntil=now+300000;return true}return false;}
export function useItem(s,instanceId,action,now){const i=itemById(s,instanceId),it=i&&ITEMS[i.itemId];if(!it||s.trip)return {ok:false,reason:'Hoot is away or the item is missing.'};if(asleep(s,now)&&action!=='bed')return {ok:false,reason:'Hoot is asleep. A gentle poke wakes him.'};
 if(action==='feed'&&it.kind==='fruit'){s.inventory=s.inventory.filter(x=>x.instanceId!==instanceId);s.fullness=clamp(s.fullness+10);s.energy=clamp(s.energy+it.energy);s.happiness=clamp(s.happiness+it.happy);xp(s,it.xp);journal(s,'play','A little snack',it.name+' earned '+it.xp+' XP.',now);return {ok:true,xp:it.xp};}
 if(action==='wear'&&it.kind==='hat'){s.equipped=s.equipped===instanceId?null:instanceId;noteDay(i,'play',now);return {ok:true,xp:0}}
 if(action==='give'&&it.kind==='plushie'){s.companion=instanceId;if(s.shelfCompanion===instanceId)s.shelfCompanion=null;noteDay(i,'play',now);s.happiness=clamp(s.happiness+3);return {ok:true,xp:0};}
 if(action==='shelf'&&it.kind==='plushie'){if(s.companion===instanceId)s.companion=null;s.shelfCompanion=instanceId;return {ok:true,xp:0};}
 if(action==='bed'&&it.kind==='plushie'){s.bedCompanion=instanceId;return {ok:true,xp:0};}
 if(action==='play'&&(it.kind==='toy'||it.kind==='plushie')){noteDay(i,'play',now);s.happiness=clamp(s.happiness+2);s.curiosity=clamp(s.curiosity+1);return {ok:true,xp:0};}
 return {ok:false,reason:'That action does not fit this item.'};}
export function rename(s,id,name){const i=itemById(s,id);if(i)i.nickname=String(name).trim().slice(0,36);}
function pick(arr,rng){return arr[Math.min(arr.length-1,Math.max(0,Math.floor(rng()*arr.length)))];}
function roll(pool,rarity,s,rng){const tier=pool.filter(id=>ITEMS[id].rarity===rarity);const unowned=tier.filter(id=>!s.inventory.some(i=>i.itemId===id));return pick(unowned.length?unowned:tier,rng)}
export function startTrip(s,now,skill='Run',passenger=null,rng=Math.random){if(s.trip||!SKILLS.includes(skill))return false;if(passenger&&ITEMS[itemById(s,passenger)?.itemId]?.kind!=='plushie')return false;
 const fruit=pick(FRUIT,rng),standard=roll(ROUTE_POOL,rng()<.75?'Common':'Uncommon',s,rng);
 // Lock both outcomes at departure. Prefer a different design for the final roll.
 const provisional={inventory:[...s.inventory,{itemId:standard}]};const final=roll(ROUTE_POOL,rng()<.05?'Rare':rng()<.75?'Common':'Uncommon',provisional,rng);
 s.trip={id:'trip-'+s.nextId++,route:'Garden Gate',start:now,end:now+300000,ruleVersion:1,skill,passenger,fruit,standard,final};return true;}
export function tripPreview(t,now){if(!t)return null;const elapsed=clamp(now-t.start,0,300000),full=elapsed>=300000;return {elapsed,progress:elapsed/300000,full,xp:full?10:Math.floor(7.5*elapsed/300000),fruit:elapsed>=75000?t.fruit:null,standard:elapsed>=180000?t.standard:null,final:full?t.final:null,practice:full?t.skill:null};}
export function settleTrip(s,now){const t=s.trip;if(!t)return null;if(s.completedTrips.includes(t.id)){s.trip=null;return null}const p=tripPreview(t,now);s.completedTrips.push(t.id);s.trip=null;xp(s,p.xp);const names=[];
 for(const id of [p.fruit,p.standard,p.final].filter(Boolean)){addItem(s,id,now);names.push(ITEMS[id].name);}
 if(p.fruit){s.fruitFinds++;if(s.fruitFinds>=10)badge(s,'berries',now)}
 if(p.full){s.skills[t.skill]++;badge(s,'first-flight',now);if(t.passenger){const i=itemById(s,t.passenger);if(i)noteDay(i,'trip',now)}}else badge(s,'home-before-tea',now);
 if(t.passenger&&itemById(s,t.passenger))s.companion=t.passenger;
 if(new Set(s.inventory.filter(i=>ITEMS[i.itemId]?.kind==='plushie').map(i=>i.itemId)).size>=5)badge(s,'flock',now);
 journal(s,'trip',p.full?'Garden Gate · Home again':'Home before tea',p.xp+' XP'+(names.length?' · '+names.join(', '):' · no finds yet')+(p.practice?' · '+p.practice+' practice +1':''),now);return p;}
export function reconcile(s,now){let changed=syncProgression(s),result=null;if(s.trip&&now>=s.trip.end){result=settleTrip(s,now);changed=true;}
 const parts=londonParts(now);if(!s.trip&&asleep(s,now)&&s.bedCompanion){const i=itemById(s,s.bedCompanion);const date=parts.minute<420?londonParts(now-12*3600000).date:parts.date;if(i&&!i.days.bed.includes(date)){i.days.bed.push(date);badge(s,'soft-spot',now);changed=true;}}
 if(now-s.createdAt>=365*86400000&&!s.badges['one-year']){badge(s,'one-year',now);changed=true}if(syncProgression(s))changed=true;return {changed,result};}
export function favourite(s,kind){const scored=s.inventory.filter(i=>ITEMS[i.itemId]?.kind===kind).map(i=>({i,count:new Set([...i.days.play,...i.days.bed,...i.days.trip].sort().slice(-30)).size})).filter(o=>o.count>=3).sort((a,b)=>b.count-a.count||a.i.receivedAt.localeCompare(b.i.receivedAt));return scored[0]?.i||null;}
export function validateSave(s){if(!s||s.version!==SAVE_VERSION||!Number.isFinite(s.createdAt)||!Number.isSafeInteger(s.totalXP)||s.totalXP<0||!Number.isSafeInteger(s.nextId)||s.nextId<1||!Array.isArray(s.inventory)||!Array.isArray(s.journal)||!Array.isArray(s.completedTrips)||!s.badges||!s.skills||!s.interests||!s.settings)throw new Error('Unsupported or damaged Hoot save');if(s.progressionVersion!==undefined&&(s.progressionVersion!==2||!Number.isSafeInteger(s.earnedLevelFloor)||s.earnedLevelFloor<1||s.earnedLevelFloor>10000||!Array.isArray(s.unlockedAreas)||s.unlockedAreas.some(x=>!Object.hasOwn(AREA_LEVELS,x))||new Set(s.unlockedAreas).size!==s.unlockedAreas.length))throw Error('Invalid progression metadata');const ids=new Set();for(const i of s.inventory){if(!i||typeof i.instanceId!=='string'||ids.has(i.instanceId)||typeof i.itemId!=='string'||typeof i.receivedAt!=='string'||!i.days||!['play','bed','trip'].every(k=>Array.isArray(i.days[k])))throw new Error('Invalid item instance');ids.add(i.instanceId)}for(const k of SKILLS)if(!Number.isSafeInteger(s.skills[k])||s.skills[k]<1)throw new Error('Invalid skill');for(const k of ['energy','happiness','affection','fullness','curiosity','luck','bond'])if(!Number.isFinite(s[k])||s[k]<0)throw new Error('Invalid stat');if(s.trip&&(!Number.isFinite(s.trip.start)||s.trip.end!==s.trip.start+300000||s.trip.ruleVersion!==1||!SKILLS.includes(s.trip.skill)||!FRUIT.includes(s.trip.fruit)||!ROUTE_POOL.includes(s.trip.standard)||!ROUTE_POOL.includes(s.trip.final)))throw new Error('Invalid trip');return s;}
