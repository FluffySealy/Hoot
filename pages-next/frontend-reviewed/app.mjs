import {ITEMS,BADGES,SKILLS,ROUTES,routeInfo,routeAvailability,routeSkills,rareTierOdds,PERKS,availablePerkPoints,perkAvailability,learnPerk,profileLevel,xpAtLevel,asleep,tripPreview,favourite,validateSave,londonParts} from './simulation.mjs';
import {createPagesTransport} from './pages-transport.mjs';
import {API_ORIGIN} from './backend-config.mjs';
import {ROOMS,availableRooms,safeRoom,nextRoom,drawWorld} from './world.mjs';
import {createAnimation,duration} from './hoot-motion.mjs';
const $=id=>document.getElementById(id);
const el={home:$('home'),scene:$('scene'),owl:$('owl'),img:$('owl-img'),hat:$('hat'),companion:$('companion'),postcard:$('postcard'),time:$('postcard-time'),speech:$('speech'),effects:$('effects'),sheet:$('sheet'),scrim:$('scrim'),title:$('sheet-title'),kicker:$('sheet-kicker'),tabs:$('tabs'),panel:$('panel'),controls:$('controls'),toast:$('toast'),ghost:$('drag-ghost')};
const animation=createAnimation(el.img);
const transport=createPagesTransport(API_ORIGIN);
const assets=new Map();
const assetUrl=name=>assets.get(name)||'';
let ready=false,initializing=false,appEpoch=0;
const escape=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const item=(id)=>s.inventory.find(i=>i.instanceId===id);
const info=i=>ITEMS[i?.itemId]||{name:'Retired keepsake',kind:'retired',icon:'📦',rarity:'Common',description:'An older design preserved in your save.'};
const label=i=>i?.nickname||info(i).name;
const ITEM_SPRITES=Object.freeze({'toast-the-pigeon-original':'toast.webp','bell-ball':'bell-ball.webp'});
function itemArt(id,emoji=''){const file=ITEM_SPRITES[id];return file?'<img class="item-sprite" src="'+escape(assetUrl(file))+'" alt="">':escape(emoji)}
function displayItem(node,i){const id=i?.instanceId||'';if((node.dataset.instance||'')===id)return;node.dataset.instance=id;node.replaceChildren();if(!i)return;const sprite=ITEM_SPRITES[i.itemId];if(sprite){const im=document.createElement('img');im.src=assetUrl(sprite);im.alt='';im.className='item-sprite';node.append(im)}else node.textContent=info(i).icon}
let ballTimer;
function rollBall(){const el=$('play-toy');el.hidden=false;el.classList.remove('rolling');void el.offsetWidth;el.classList.add('rolling');clearTimeout(ballTimer);ballTimer=setTimeout(()=>{el.hidden=true;el.classList.remove('rolling')},2200)}

let roomId='attic',weather=null,weatherFrame=0,lastSceneRoom=null,lastWeatherPoll=0;
const roomArt={attic:'cottage-detail',garden:'garden-detail',greenhouse:'greenhouse-detail',troopers:'troopers-detail'},roomArtCache=new Map();
const PROTECTED_ASSETS=Object.freeze([...Object.values(roomArt).map(x=>x+'.webp'),'hoot-runtime-atlas.webp','hoot-original-profile.webp',...Object.values(ITEM_SPRITES)]);
function preloadRoom(id){if(roomArtCache.has(id))return roomArtCache.get(id);const pic=new Image();pic.src=assetUrl(roomArt[id]+'.webp');const ready=pic.decode().catch(()=>{});roomArtCache.set(id,ready);return ready}
try{roomId=localStorage.getItem('hoot-room')||'attic'}catch{}
let cloud=false, cloudUnavailable=false, revision=0, serverOffset=0, cloudQueue=Promise.resolve();
const now=()=>Date.now()+(cloud?serverOffset:0);

async function request(path,body){const res=await transport.request(path,body===undefined?{method:'GET'}:{method:'POST',body});let data;try{data=await res.json()}catch{data=null}if(!res.ok){const e=Error(data?.error||'Cloud save unavailable.');e.status=res.status;throw e}if(!data)throw Error('Invalid server response.');return data;}
function acceptCloud(r){if(!r.exists||!Number.isSafeInteger(r.revision)||!Number.isFinite(r.serverTime))return false;if(!cloud||r.revision>=revision){validateSave(r.state);cloud=true;cloudUnavailable=false;revision=r.revision;serverOffset=r.serverTime-Date.now();s=r.state;return true;}return false;}
const actionId=()=>crypto.randomUUID();
const timeString=ms=>{const sec=Math.max(0,Math.ceil(ms/1000));return (sec>=3600?Math.floor(sec/3600)+':'+String(Math.floor(sec/60)%60).padStart(2,'0'):Math.floor(sec/60))+':'+String(sec%60).padStart(2,'0')};
let holdTriggered=false;
let s,mode=null,tab='Hoot',collect='Owned',selected=null,selectedBadge=null,scrolls={},speechTimer,toastTimer,awakeBefore=false,gesture=null,drag=null,busy=false,hiddenControls=false,sceneHold=null,channel=null,tripChoices={route:'garden-gate',skill:'Run',passenger:''};
function message(text){el.toast.textContent=text;el.toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.toast.hidden=true,3500)}
function say(text,ms=2500){el.speech.textContent=text;el.speech.hidden=false;clearTimeout(speechTimer);speechTimer=setTimeout(()=>el.speech.hidden=true,ms)}
function particle(text,heart=false){const span=document.createElement('span');span.className='particle'+(heart?' heart':'');span.textContent=text;span.style.left=(46+Math.random()*8)+'%';el.effects.append(span);setTimeout(()=>span.remove(),1300);}
function hop(){animation.play('hop')}
function feedback(xp=0,hearts=false){if(hearts)animation.play('pleased');if(xp)particle('+'+xp+' XP');if(hearts)particle('♥',true);if(s.settings.haptics&&navigator.vibrate)navigator.vibrate(35);}
function mood(){return s.trip?'Exploring':asleep(s,now())?'Sleepy':s.happiness>=85?'Delighted':s.happiness>=60?'Content':'A little quiet'}
// Pages always operates on the existing authenticated cloud save. No local
// game save, no import/initialize route and no offline progress simulation.
function gate(title,text,retry=true){$('access-heading').textContent=title;$('access-message').textContent=text;$('access-retry').hidden=!retry;$('access').hidden=false;el.home.hidden=true;el.home.inert=true}
function suspend(title='Connection interrupted',text='Your private save is safe. Reconnect to resume.'){
 appEpoch++;ready=false;cloud=false;cloudUnavailable=true;s=null;revision=0;serverOffset=0;mode=null;selected=null;selectedBadge=null;gesture=null;drag=null;lastSceneRoom=null;
 el.panel.replaceChildren();el.effects.replaceChildren();el.speech.textContent='';el.speech.hidden=true;el.toast.hidden=true;weather=null;el.companion.replaceChildren();$('shelf-plushie').replaceChildren();el.ghost.replaceChildren();el.ghost.hidden=true;el.sheet.hidden=true;el.scrim.hidden=true;el.img.style.removeProperty('--hoot-atlas');$('scene-art').removeAttribute('src');$('play-toy').querySelector('img').removeAttribute('src');$('play-toy').hidden=true;
 delete el.companion.dataset.instance;delete $('shelf-plushie').dataset.instance;delete el.ghost.dataset.instance;
 assets.clear();roomArtCache.clear();transport.disconnect();gate(title,text);
}
async function mutate(action,{redraw=true,announce=true}={}){
 if(!ready||!s){message('Reconnect before making changes.');return null}
 const payload={...action,id:actionId()},epoch=appEpoch;
 const task=cloudQueue.then(async()=>{if(!ready||appEpoch!==epoch)return null;try{
  const r=await request('/api/action',payload);if(!ready||appEpoch!==epoch)return null;
  if(!r.exists)throw Error('Cloud save unavailable.');acceptCloud(r);
  if(r.returned&&announce){message('Hoot is home! +'+r.returned.xp+' XP');hop();feedback(r.returned.xp)}
  if(channel)channel.postMessage('save');renderScene();if(redraw&&mode)renderPanel(true);return r.result;
 }catch(e){if(appEpoch!==epoch)return null;if(e.status===400||e.status===409){message('Cloud save did not confirm the change: '+e.message);return null}suspend('Connection interrupted','The change was not confirmed. Reconnect to see your latest saved progress.');return null}});
 cloudQueue=task.catch(()=>{});return task;
}
async function refresh(){
 if(!ready||!s||busy)return;busy=true;const epoch=appEpoch;
 try{const previous=revision,prior=s.trip?.id,oldXP=s.totalXP||0,r=await request('/api/save');if(!ready||appEpoch!==epoch)return;
  if(!r.exists)throw Error('Cloud save not found.');acceptCloud(r);renderScene();
  if(r.returned){message('Hoot is home! +'+r.returned.xp+' XP');feedback(r.returned.xp);hop()}else if(prior&&prior!==s.trip?.id)message('Hoot has returned. Check your journal.');else if(s.totalXP>oldXP&&previous)feedback(s.totalXP-oldXP);
  if(mode&&revision!==previous)renderPanel(true);else updateTripLive();
 }catch{if(appEpoch===epoch)suspend('Connection interrupted','Your shared save is safe. Reconnect this paired browser to continue.')}finally{busy=false}
}
function renderCloud(){return '<div class="box"><strong>☁ Private cloud save active</strong><p>Your phone and computer share one authenticated save. This browser is paired, so it reconnects automatically. No game progress is saved locally.</p><label class="switch">Allow conversation rewards<input type="checkbox" data-chat-switch '+(s.chatEnabled?'checked':'')+'></label><p>Opt in to reward meaningful completed tasks and sincere praise while talking with Hoot here. Only a type, opaque ID and server-calculated XP are saved; no transcripts. Turn off anytime, and undo individual rewards in Journal.</p><div class="actions">'+button('Sign out this device','sign-out','subtle')+'</div><p>To manage or revoke other devices, use Settings in your original private Home.</p></div>'}
function renderWorld(){
 if(!s)return;const level=profileLevel(s).level,room=safeRoom(roomId,level,s.unlockedAreas||[]);
 roomId=room.id;const unlocked=availableRooms(level,s.unlockedAreas||[]),next=ROOMS.find(r=>!unlocked.some(u=>u.id===r.id));
 $('area-name').textContent=room.name;$('room-prev').disabled=$('room-next').disabled=unlocked.length<2;
 $('room-unlock').textContent=next?'Next: '+next.name+' · Lv '+next.level:'All four areas unlocked';
 $('world').setAttribute('aria-label',room.name+' in original pixel art, Bristol');
 el.scene.dataset.area=roomId;
 if(lastSceneRoom!==roomId){lastSceneRoom=roomId;$('scene-art').src=assetUrl(roomArt[roomId]+'.webp');$('scene-art').alt=room.name+' · detailed pixel art';drawWorld($('world'),roomId,weather,weatherFrame)}
}
let roomSwitching=false;
async function cycleRoom(dir){if(!ready||!s||roomSwitching)return;const epoch=appEpoch;const r=nextRoom(roomId,profileLevel(s).level,dir,s.unlockedAreas||[]);if(r.id===roomId)return;roomSwitching=true;await preloadRoom(r.id);roomSwitching=false;if(!ready||!s||epoch!==appEpoch)return;if(!s.trip&&!asleep(s,now()))animation.play(dir===1?'right':'left');roomId=r.id;try{localStorage.setItem('hoot-room',roomId)}catch{};renderWorld();say(r.subtitle,1500)}
$('room-prev').onclick=()=>cycleRoom(-1);$('room-next').onclick=()=>cycleRoom(1);
function weatherLabel(w){return ({clear:'Clear',cloud:'Cloudy',fog:'Fog',rain:'Rain',snow:'Snow',thunder:'Thunderstorm',unknown:'Weather unavailable'})[w?.kind]||'Weather unavailable'}
async function loadWeather(){
 if(!ready||Date.now()-lastWeatherPoll<60000)return;const epoch=appEpoch;lastWeatherPoll=Date.now();
 try{const w=await request('/api/weather');if(!ready||epoch!==appEpoch)return;if(!w.available)throw Error('unavailable');weather=w;$('bristol-weather').textContent='Bristol · '+weatherLabel(w)+' '+Math.round(w.temp)+'°'+(w.stale?' · last known':'');$('bristol-weather').title=w.source+(w.openweather==='key_not_accepted'?' (OpenWeather key awaiting activation)':'')+' · updated '+new Date(w.at).toLocaleTimeString('en-GB',{timeZone:'Europe/London'})+(w.stale?' · stale':'');}
 catch{if(!ready||epoch!==appEpoch)return;if(weather){$('bristol-weather').textContent='Bristol · '+weatherLabel(weather)+' · last known'}else{$('bristol-weather').textContent='Bristol · weather unavailable';const h=londonParts(Date.now()).minute;weather={kind:'unknown',isDay:h>=420&&h<1020}}}
 if(s){drawWorld($('world'),roomId,weather,weatherFrame)}
}
function renderScene(){
 if(!s)return;renderWorld();const sleeping=asleep(s,now());el.home.classList.toggle('reduced',!s.settings.motion);el.scene.classList.toggle('sleeping',sleeping);el.owl.classList.toggle('sleep',sleeping);el.owl.classList.toggle('away',!!s.trip);el.owl.tabIndex=s.trip?-1:0;el.owl.setAttribute('aria-label',sleeping?'Hoot is asleep. Tap gently to wake him.':'Hoot is '+mood()+'. Tap for mood; stroke to pet.');el.postcard.hidden=!s.trip;
 const hat=item(s.equipped);el.owl.classList.toggle('dressed',!!hat&&info(hat).kind==='hat');if(hat)el.hat.style.setProperty('--hat-color',info(hat).color||'#78945c');
 const companion=item(sleeping?s.bedCompanion||s.companion:s.companion);displayItem(el.companion,s.trip?null:companion);
 animation.setRest(sleeping,s.settings.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches);if(sleeping!==awakeBefore){if(!sleeping&&awakeBefore)animation.play('wave');awakeBefore=sleeping;}
 const shelf=$('shelf-plushie');const shelfItem=item(s.shelfCompanion);displayItem(shelf,s.trip?null:shelfItem);if(s.trip)$('play-toy').hidden=true;
 if(s.trip){el.time.textContent=timeString(s.trip.end-now())+' left';$('postcard-route').textContent=s.trip.route;}
}
function open(modeNext,tabNext){if(!ready||!s)return;if(mode)scrolls[mode+tab]=el.panel.scrollTop;mode=modeNext;if(tabNext)tab=tabNext;selected=null;selectedBadge=null;el.scrim.hidden=false;el.sheet.hidden=false;renderPanel(false);el.panel.scrollTop=scrolls[mode+tab]||0;$('close-sheet').focus({preventScroll:true})}
function close(){if(!mode)return;scrolls[mode+tab]=el.panel.scrollTop;mode=null;selected=null;selectedBadge=null;el.sheet.hidden=true;el.scrim.hidden=true;el.controls.querySelector('button').focus({preventScroll:true})}
function card(i){const it=info(i),equipped=s.equipped===i.instanceId||s.companion===i.instanceId;return '<button class="card item-card rare-'+it.rarity+'" data-item="'+escape(i.instanceId)+'"><span class="icon">'+itemArt(i.itemId,it.icon)+'</span><span class="details"><strong>'+escape(label(i))+'</strong><small class="'+(equipped?'active-item':'')+'">'+(equipped?'With Hoot':it.rarity+' · '+it.kind)+'</small></span></button>';}
function button(text,action,cls='action',extra=''){return '<button class="'+cls+'" data-action="'+action+'" '+extra+'>'+escape(text)+'</button>';}
function selectedDetail(){const i=item(selected);if(!i)return '';const it=info(i);let actions=[];if(it.kind==='fruit')actions=[['Feed · +'+it.xp+' XP','feed']];if(it.kind==='hat')actions=[[s.equipped===i.instanceId?'Take off':'Wear','wear']];if(it.kind==='toy')actions=[['Play together','play']];if(it.kind==='plushie')actions=[['Give to Hoot','give'],['Play together','play'],['Place on shelf','shelf'],['Bedtime companion','bed'],['Pack on next trip','pack']];
return '<div class="detail"><strong>'+escape(label(i))+'</strong><p>'+escape(it.description)+'</p><div class="actions">'+actions.map(([t,a])=>button(t,a,'action')).join('')+'</div>'+(it.kind==='fruit'?'':'<label class="field">Nickname<input maxlength="36" data-field="nickname" value="'+escape(i.nickname)+'" placeholder="Give it a little name"></label>'+button('Save nickname','rename','subtle'))+'<p>Received '+new Date(i.receivedAt).toLocaleDateString('en-GB')+' · '+i.days.play.length+' play days · '+i.days.bed.length+' nights · '+i.days.trip.length+' trip days</p></div>'}
function renderBag(){return '<p class="intro">Tap an item to use it, or drag it onto Hoot. Your starter gifts are waiting.</p><div class="cards">'+s.inventory.map(card).join('')+'</div>'+(s.inventory.length?'':'<p>Your bag is empty. Garden Gate is a lovely place to find something.</p>')+selectedDetail()}
function meter(k,v){return '<div class="stat"><label><span>'+k+'</span><b>'+Math.round(v)+'</b></label><div class="progress"><i style="width:'+Math.min(100,v)+'%"></i></div></div>'}
function areaProgress(){const l=profileLevel(s),open=availableRooms(l.level,s.unlockedAreas||[]);return '<h2>World milestones</h2><div class="list">'+ROOMS.map(r=>{const unlocked=open.some(x=>x.id===r.id);return '<div class="box area-milestone"><img src="'+escape(assetUrl(roomArt[r.id]+'.webp'))+'" alt="" class="area-preview'+(unlocked?'':' locked-preview')+'"><div><strong>'+escape(r.name)+'</strong><small>'+(unlocked?(r.level>l.level?'Early explorer · kept from your original home':'Unlocked'):'Unlocks at Level '+r.level+' · '+Math.max(0,xpAtLevel(r.level)-s.totalXP).toLocaleString('en-GB')+' XP to go')+'</small></div></div>'}).join('')+'</div>'}
function renderHoot(){const l=profileLevel(s),fav=favourite(s,'plushie');return '<div class="box hero-stat"><img src="'+escape(assetUrl('hoot-original-profile.webp'))+'" alt=""><div style="flex:1"><h2>Hoot · Level '+l.level+'</h2><strong>'+mood()+'</strong><div class="progress"><i style="width:'+(l.xp/l.next*100)+'%"></i></div><small>'+l.xp+'/'+l.next+' XP · '+s.totalXP+' lifetime XP</small></div></div><div class="actions">'+button('Pet Hoot','pet','primary',s.trip?'disabled':'')+button('Gentle poke','poke','subtle',s.trip?'disabled':'')+'</div><h2>How Hoot is feeling</h2><div class="stats">'+[['Energy',s.energy],['Happiness',s.happiness],['Affection',s.affection],['Fullness',s.fullness],['Curiosity',s.curiosity],['Luck',s.luck]].map(([k,v])=>meter(k,v)).join('')+'</div><h2>Skills</h2><div class="skills">'+SKILLS.map(k=>'<div><small>'+k+'</small><strong>'+s.skills[k]+'</strong></div>').join('')+'</div><p>Bond '+s.bond+' · '+availablePerkPoints(s)+' unspent perk points.</p>'+areaProgress()+perkPanel()+favouritePanel()+'<h2>Settings</h2>'+renderCloud()+'<div class="box"><strong>Bristol weather</strong><p>'+escape(weather?.source||'Checking live weather')+(weather?.openweather==='key_not_accepted'?' · OpenWeather key awaiting activation':'')+(weather?.stale?' · last known reading':'')+'</p></div>'+'<label class="switch">Gentle motion<input data-setting="motion" type="checkbox" '+(s.settings.motion?'checked':'')+'></label><label class="switch">Touch haptics<input data-setting="haptics" type="checkbox" '+(s.settings.haptics?'checked':'')+'></label><p>Sleep: 22:30–07:00 London time. Your bond, skills and possessions are never lost while you are away.</p><div class="actions">'+button('Export save','export','subtle')+'</div><p>The separate chat lab is always test-only.</p>'}
function durationLabel(minutes){return minutes<60?minutes+' min':(minutes/60)+' hr'}
function perkPanel(){const points=availablePerkPoints(s);return '<h2>Little tricks & perks</h2><p>'+points+' perk point'+(points===1?'':'s')+' available. Earn another with each level; practice skills on adventures to unlock tricks.</p><div class="perk-list">'+PERKS.map(p=>{const learned=(s.perks||[]).includes(p.id),a=perkAvailability(s,p.id);return '<article class="box perk-card"><div><small>'+escape(p.skill)+' · Lv '+p.req+' · '+p.cost+' pt</small><strong>'+escape(p.name)+'</strong><p>'+escape(p.description)+'</p></div>'+(learned?button('Practise','perform-perk','subtle','data-perk="'+p.id+'" '+(s.trip||asleep(s,now())?'disabled':'')):button(a.ok?'Learn':a.reason,'learn-perk','subtle','data-perk="'+p.id+'" '+(!a.ok||s.trip?'disabled':'')))+'</article>'}).join('')+'</div>'}
function favouritePanel(){return '<h2>Favourite things</h2><div class="list">'+[['plushie','Companion'],['toy','Toy'],['hat','Hat']].map(([kind,name])=>{const f=favourite(s,kind);return '<div class="box"><small>'+name+'</small><p>'+ (f?escape(label(f))+' · '+f.days.play.length+' play days, '+f.days.bed.length+' nights and '+f.days.trip.length+' trip days':'Still discovering')+'</p></div>'}).join('')+'</div><p>Favourites emerge after three distinct days, from the last 30 active days. Spontaneous habits do not count toward them.</p>'}
function renderAdventure(){
 if(s.trip){const p=tripPreview(s.trip,now()),r=routeInfo(s.trip.route);return '<div class="box adventure-feature"><div class="route-head"><div class="symbol">'+(r?.icon||'✉️')+'</div><div><h2>'+escape(s.trip.route)+'</h2><small>Hoot is out exploring</small></div></div><h2 id="trip-time">'+timeString(s.trip.end-now())+' remaining</h2><div class="progress"><i id="trip-progress" style="width:'+p.progress*100+'%"></i></div><p>Return '+new Date(s.trip.end).toLocaleString('en-GB',{timeZone:'Europe/London',weekday:'short',hour:'2-digit',minute:'2-digit'})+' London time.</p><div id="secured">'+secured(p)+'</div><div class="actions">'+button('Call Hoot home','recall','primary wide')+'</div><p>All secured finds are kept. Full completion awards the final roll and '+(s.trip.practicePoints||1)+' '+escape(s.trip.skill)+' practice point(s). '+(s.trip.passenger?escape(label(item(s.trip.passenger)))+' comes home safely with Hoot.':'')+'</p></div>'}
 const r=routeInfo(tripChoices.route)||ROUTES[0],a=routeAvailability(s,r.id),skills=routeSkills(r);if(!skills.includes(tripChoices.skill))tripChoices.skill=skills[0];
 const possible=r.pool.map(id=>ITEMS[id]);const rare=rareTierOdds(r).map(o=>o.tier+' '+Number(o.percent.toFixed(2))+'%').join(' · ');
 const checkpoints=[['25% · Fruit',r.minutes*.25],['60% · Standard find',r.minutes*.6],['100% · Final find',r.minutes]].map(([name,m])=>'<li><span>'+name+'</span><strong>'+timeString(m*60000)+'</strong></li>').join('');
 return '<div class="adventure-heading"><small>THE LITTLE WORLD</small><h2>Where shall Hoot explore?</h2><p>Eight permanent routes · discoveries get rarer and practice grows on longer trips.</p></div><div class="route-map">'+ROUTES.map(x=>{const v=routeAvailability(s,x.id),visits=s.routeVisits?.[x.id]||0;return '<button class="route-tile '+(x.id===r.id?'current':'')+(!v.ok?' route-locked':'')+'" data-route="'+x.id+'" aria-pressed="'+(x.id===r.id)+'"><span class="route-icon">'+x.icon+'</span><span><strong>'+escape(x.name)+'</strong><small>'+durationLabel(x.minutes)+' · '+x.xp+' XP · '+(v.ok?(visits?visits+' completed':'Ready'):v.reason)+'</small></span><b>'+(v.ok?'›':'🔒')+'</b></button>'}).join('')+'</div><div class="box adventure-feature"><div class="route-head"><span class="symbol">'+r.icon+'</span><div><h2>'+escape(r.name)+'</h2><small>'+escape(a.reason)+'</small></div></div><p>'+escape(r.description)+'</p><div class="route-facts"><span>'+durationLabel(r.minutes)+'</span><span>'+r.xp+' XP</span><span>'+r.rareOrBetterPercent+'% rare or better</span></div><div class="route-checkpoints"><ul>'+checkpoints+'</ul></div><label class="field">Practise a skill<select data-choice="skill">'+skills.map(k=>'<option '+(tripChoices.skill===k?'selected':'')+'>'+k+'</option>').join('')+'</select></label><label class="field">Bring a companion<select data-choice="passenger"><option value="">Just Hoot</option>'+s.inventory.filter(i=>info(i).kind==='plushie').map(i=>'<option value="'+escape(i.instanceId)+'" '+(tripChoices.passenger===i.instanceId?'selected':'')+'>'+escape(label(i))+'</option>').join('')+'</select></label><p>Full reward: '+r.xp+' XP, '+r.practice+' '+escape(tripChoices.skill)+' practice, and a final find. Early recall keeps secured finds and prorated XP. Final rare tiers: '+escape(rare)+'.</p><p>Possible treasures: '+escape(possible.map(i=>i.name).join(' · '))+'.</p>'+button(a.ok?'Pack bag & explore':'Locked · '+a.reason,'depart','primary wide',a.ok?'':'disabled')+'</div><div class="box"><strong>Seasonal expeditions</strong><p>Four dated seasonal routes are planned for the next art and seasonal-content drop. Permanent routes are available now as Hoot earns access.</p></div>';
}
function secured(p){return '<div class="box"><strong>Secured so far</strong><p>'+p.xp+' XP'+(p.fruit?' · '+escape(ITEMS[p.fruit].name):' · Fruit not yet secured')+(p.standard?' · '+escape(ITEMS[p.standard].name):'')+(p.final?' · '+escape(ITEMS[p.final].name):'')+'</p></div>'}
function updateTripLive(){if(!s.trip||mode!=='Menu'||tab!=='Adventures')return;const p=tripPreview(s.trip,now());if($('trip-time'))$('trip-time').textContent=timeString(s.trip.end-now())+' remaining';if($('trip-progress'))$('trip-progress').style.width=(p.progress*100)+'%';if($('secured'))$('secured').innerHTML=secured(p)}
function renderCollection(){let html='<div class="actions">'+['Owned','All designs','Badges'].map(t=>button(t,'collect','subtle'+(collect===t?' selected':''),'data-value="'+t+'"')).join('')+'</div>';
 if(collect==='Badges'){html+='<div class="badge-grid">'+BADGES.map(([id,name,icon])=>'<button class="badge '+(s.badges[id]?'earned':'locked')+'" data-badge="'+id+'"><span>'+icon+'</span><small>'+name+'</small></button>').join('')+'</div>';const badge=BADGES.find(b=>b[0]===selectedBadge);if(badge)html+='<div class="detail"><strong>'+badge[1]+'</strong><p>'+badge[3]+'</p><p>'+(s.badges[badge[0]]?'Earned '+new Date(s.badges[badge[0]]).toLocaleDateString('en-GB'):badge[0]==='berries'?s.fruitFinds+'/10 fruit found':'Locked')+'</p></div>';return html}
 if(collect==='All designs'){html+='<p>'+Object.keys(ITEMS).length+' playable designs. Discover items gradually on adventures; new keepsakes use catalogue icons until their dedicated artwork arrives.</p><div class="cards">'+Object.entries(ITEMS).map(([id,it])=>'<div class="card item-card rare-'+it.rarity+'"><span class="icon">'+itemArt(id,it.icon)+'</span><span class="details"><strong>'+escape(it.name)+'</strong><small>'+escape(it.rarity)+' · '+(s.inventory.some(i=>i.itemId===id)?'Owned':'Not found yet')+'</small></span></div>').join('')+'</div>';return html}
 return html+'<div class="cards">'+s.inventory.filter(i=>info(i).kind!=='fruit').map(card).join('')+'</div>'+selectedDetail()}
function renderJournal(){const history=cloud&&Array.isArray(s.chatEvents)?s.chatEvents:[];return '<p>Little moments, discoveries and fictional trip stories. No real chat transcripts are stored here.</p>'+(cloud?'<h2>Conversation reward history</h2><p>'+(s.chatEnabled?'Rewards enabled.':'Rewards paused.')+' This history is separate from the fictional journal. You can undo an incorrect reward; replaying it will not award XP again.</p><div class="list">'+(history.length?history.slice().reverse().map(e=>'<article class="journal-row"><strong>'+escape(e.type.replaceAll('_',' '))+' · '+(e.undone?'Corrected':'+'+e.xp+' XP')+'</strong><small>'+new Date(e.at).toLocaleString('en-GB',{timeZone:'Europe/London',dateStyle:'medium',timeStyle:'short'})+'</small>'+(!e.undone?button('Undo reward','undo-reward','subtle','data-id="'+escape(e.id)+'"'):'')+'</article>').join(''):'<div class="box">No real conversation rewards yet.</div>')+'</div><h2>Scrapbook</h2>':'')+'<div class="list">'+s.journal.map(e=>'<article class="journal-row"><strong>'+escape(e.title)+'</strong><small>'+new Date(e.at).toLocaleString('en-GB',{timeZone:'Europe/London',dateStyle:'medium',timeStyle:'short'})+' · '+escape(e.type==='trip'?'Fictional adventure':e.type==='chat_reward'?'Real conversation milestone':'Game activity')+'</small><p>'+escape(e.body)+'</p>'+button('Remove entry','delete-journal','subtle','data-id="'+escape(e.id)+'"')+'</article>').join('')+'</div>'}
function renderPanel(preserve=true){if(!mode||!s)return;const y=preserve?el.panel.scrollTop:0;el.title.textContent=mode==='Bag'?'Bag':tab;el.kicker.textContent=mode==='Bag'?'LITTLE TREASURES':'THE LITTLE ATTIC';el.tabs.hidden=mode==='Bag';if(mode==='Menu')el.tabs.innerHTML=['Hoot','Adventures','Collection','Journal'].map(t=>'<button class="'+(t===tab?'selected':'')+'" data-tab="'+t+'">'+t+'</button>').join('');el.panel.innerHTML=mode==='Bag'?renderBag():tab==='Hoot'?renderHoot():tab==='Adventures'?renderAdventure():tab==='Collection'?renderCollection():renderJournal();el.panel.scrollTop=y;}
async function doUse(id,action){const res=await mutate({kind:'use',item:id,action});if(!ready||!s)return;if(!res?.ok){message(res?.reason||'That item could not be used.');return}if(action==='feed'){feedback(res.xp,true);hop();say('Mmm, delicious!');selected=null;}else if(action==='play'){const i=item(id);if(i?.itemId==='bell-ball'){close();rollBall();hop();say('Jingle jingle!')}else{hop();feedback(0,true);say('That was fun!')}}else if(action==='give'){hop();say('A friend for me!')}else if(action==='wear'){hop();say('A rather splendid hat.')}else if(action==='bed'){message('Bedtime companion chosen.')}else if(action==='shelf'){message('Placed on the shelf.')}if(mode)renderPanel(true)}
async function doPet(){if(!ready||!s||s.trip)return;const xp=await mutate({kind:'pet'});if(!ready||!s||xp===null)return;feedback(xp??0,true);hop();say('A little hoot of happiness.')}
$('bag-btn').onclick=()=>open('Bag');$('menu-btn').onclick=()=>open('Menu',s?.lastTab||tab);$('close-sheet').onclick=close;el.scrim.onclick=close;el.postcard.onclick=()=>open('Menu','Adventures');
el.tabs.addEventListener('click',ev=>{const t=ev.target.closest('[data-tab]')?.dataset.tab;if(t){scrolls[mode+tab]=el.panel.scrollTop;tab=t;selected=null;selectedBadge=null;mutate({kind:'tab',tab:t},{redraw:false});renderPanel(false);el.panel.scrollTop=scrolls[mode+tab]||0;}});
el.panel.addEventListener('click',async ev=>{
 if(drag||!ready||!s)return;const b=ev.target.closest('button');if(!b)return;
 if(b.dataset.item){selected=b.dataset.item;renderPanel(true);el.panel.querySelector('.detail')?.scrollIntoView({block:'nearest',behavior:'smooth'});return}
 if(b.dataset.badge){selectedBadge=b.dataset.badge;renderPanel(true);return}
 if(b.dataset.route){tripChoices.route=b.dataset.route;renderPanel(true);return}
 const a=b.dataset.action;if(!a)return;
 if(a==='collect'){collect=b.dataset.value;selected=null;selectedBadge=null;mutate({kind:'collection',collection:collect},{redraw:false});renderPanel(false);return}
 if(a==='pack'){tripChoices.passenger=selected;open('Menu','Adventures');return}
 if(a==='pet'){await doPet();return}
 if(a==='poke'){const woke=await mutate({kind:'poke'});say(woke?'Oh! Hello again.' :'Hello there!');return}
 if(a==='rename'){const value=el.panel.querySelector('[data-field=nickname]')?.value;await mutate({kind:'rename',item:selected,name:String(value||'').trim().slice(0,36)});message('Nickname saved.');return}
 if(a==='depart'){const r=routeInfo(tripChoices.route);if(!r||!routeAvailability(s,r.id).ok)return;const ok=await mutate({kind:'depart',route:r.id,skill:tripChoices.skill,passenger:tripChoices.passenger||null});if(ok){close();say('Off to '+r.name+'!');setTimeout(()=>el.speech.hidden=true,1700)}else message('This route is not ready yet.');return}
 if(a==='learn-perk'){const p=PERKS.find(x=>x.id===b.dataset.perk);if(!p||!perkAvailability(s,p.id).ok)return;const ok=await mutate({kind:'learn_perk',perk:p.id});if(ok){message('Learned '+p.name+'!');animation.play(p.motion)}return}
 if(a==='perform-perk'){const p=PERKS.find(x=>x.id===b.dataset.perk);if(p&&(s.perks||[]).includes(p.id)&&!s.trip&&!asleep(s,now())){close();animation.play(p.motion);say(p.name+'!');}return}
 if(a==='recall'){const p=tripPreview(s.trip,now());if(!p)return;const names=[p.fruit,p.standard,p.final].filter(Boolean).map(id=>ITEMS[id].name);if(!confirm('Call Hoot home? You keep '+p.xp+' XP'+(names.length?' and '+names.join(', '):'')+'. Finishing awards the full '+p.baseXP+' XP, final find and practice.'))return;const result=await mutate({kind:'recall'});if(result){close();hop();feedback(result.xp);say('Home, safe and sound!');}return}
 if(a==='export'){const file=new Blob([JSON.stringify(s,null,2)],{type:'application/json'}),url=URL.createObjectURL(file),link=document.createElement('a');link.href=url;link.download='hoot-save-'+londonParts(now()).date+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),3000);message('Save exported.');return}
 if(a==='sign-out'){if(confirm('Sign out and revoke this paired device? You will need to pair it again from your private Home.')){try{await transport.logout();suspend('This device is signed out','Open your private Hoot Home and choose Connect Pages to pair again.')}catch{message('Could not revoke this device. Try again while connected.')}}return}
 if(a==='undo-reward'){if(confirm('Undo this reward? Its XP is removed and it cannot be awarded again.')){await mutate({kind:'undo_reward',event_id:b.dataset.id});message('Reward corrected.')}return}
 if(a==='delete-journal'){if(confirm('Remove this journal entry? Rewards and possessions remain.'))await mutate({kind:'delete_journal',journal:b.dataset.id});return}
 if(selected)await doUse(selected,a);
});
el.panel.addEventListener('change',ev=>{if(!ready||!s)return;const x=ev.target;if(x.dataset.setting)mutate({kind:'setting',setting:x.dataset.setting,value:x.checked});if(x.hasAttribute('data-chat-switch'))mutate({kind:'chat_switch',value:x.checked}).then(ok=>{if(ok)message(x.checked?'Chat rewards enabled. Only minimal event data is saved.':'Chat rewards switched off.');});if(x.dataset.choice)tripChoices[x.dataset.choice]=x.value});
el.owl.addEventListener('pointerdown',ev=>{if(!ready||!s||s.trip||ev.button!==0)return;ev.stopPropagation();gesture={id:ev.pointerId,x:ev.clientX,y:ev.clientY,moved:false};el.owl.setPointerCapture(ev.pointerId);if(!asleep(s,now()))animation.play('wave');});
el.owl.addEventListener('pointermove',ev=>{if(!gesture||gesture.id!==ev.pointerId)return;const dx=ev.clientX-gesture.x,dy=ev.clientY-gesture.y;if(Math.hypot(dx,dy)>10){gesture.moved=true;el.owl.classList.remove('squish');if(animation.isResting())animation.play(dx<0?'left':'right')}});
function endPet(ev,cancel=false){if(!gesture||!ready||!s)return;const moved=gesture.moved;gesture=null;el.owl.classList.remove('squish','lean-left','lean-right');if(cancel)return;if(moved){doPet();}else if(asleep(s,now())){mutate({kind:'poke'}).then(()=>{hop();say('Oh, hello! A sleepy little hoot.');})}else{say('Level '+profileLevel(s).level+' · '+mood()+' · '+s.totalXP+' XP');}}
el.owl.addEventListener('pointerup',ev=>endPet(ev));el.owl.addEventListener('pointercancel',ev=>endPet(ev,true));el.owl.addEventListener('click',ev=>{if(ev.detail===0)doPet()});
el.scene.addEventListener('pointerdown',ev=>{if(ev.target.closest('button'))return;holdTriggered=false;sceneHold=setTimeout(()=>{holdTriggered=true;hiddenControls=true;el.controls.classList.add('hidden-controls');el.scene.classList.add('quiet-view')},650)});
el.scene.addEventListener('pointerup',ev=>{clearTimeout(sceneHold);if(hiddenControls&&!holdTriggered&&!ev.target.closest('button')){hiddenControls=false;el.controls.classList.remove('hidden-controls');el.scene.classList.remove('quiet-view')}});el.scene.addEventListener('pointercancel',()=>clearTimeout(sceneHold));
el.panel.addEventListener('pointerdown',ev=>{const b=ev.target.closest('[data-item]');if(!b||mode!=='Bag'||ev.button!==0)return;drag={id:ev.pointerId,instance:b.dataset.item,x:ev.clientX,y:ev.clientY,active:false};});
window.addEventListener('pointermove',ev=>{if(!drag||ev.pointerId!==drag.id)return;if(!drag.active&&Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)>16&&Math.abs(ev.clientY-drag.y)>8){drag.active=true;try{el.home.setPointerCapture(ev.pointerId)}catch{};displayItem(el.ghost,item(drag.instance));el.ghost.hidden=false;el.sheet.hidden=true;el.scrim.hidden=true;}if(drag.active){ev.preventDefault();el.ghost.style.left=ev.clientX+'px';el.ghost.style.top=ev.clientY+'px';}},{passive:false});
function finishDrag(ev,cancel=false){if(!drag)return;const d=drag;drag=null;if(!d.active)return;el.ghost.hidden=true;const r=el.owl.getBoundingClientRect(),onOwl=ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom;const it=info(item(d.instance));if(cancel||!ready||!s||s.trip||(!onOwl&&it.kind!=='plushie')){el.sheet.hidden=false;el.scrim.hidden=false;message('Back in your bag.');return;}mode=null;selected=null;if(onOwl){const action={fruit:'feed',hat:'wear',toy:'play',plushie:'give'}[it.kind];if(action)doUse(d.instance,action)}else if(it.kind==='plushie'){doUse(d.instance,'shelf');}else{open('Bag')}}
window.addEventListener('pointerup',ev=>finishDrag(ev));window.addEventListener('pointercancel',ev=>finishDrag(ev,true));window.addEventListener('keydown',ev=>{if(ev.key==='Escape'){if(drag)finishDrag(ev,true);else close()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){refresh();loadWeather()}});

async function init(){
 if(initializing||ready)return;initializing=true;const epoch=++appEpoch;
 gate('Opening your home…','Checking this browser’s private device pairing.',false);
 try{
  if(location.hash.includes('code='))await transport.exchange();else await transport.reconnect();
  gate('Opening your home…','Retrieving your existing cloud save and protected artwork.',false);
  const remote=await request('/api/save');if(!acceptCloud(remote))throw Error('Your existing save is not available yet.');
  // Decode authenticated raster assets before displaying the app. Files never
  // come from the static Pages directory, including locked area thumbnails.
  await Promise.all(PROTECTED_ASSETS.map(async name=>{const url=await transport.asset(name);const image=new Image();image.src=url;await image.decode();if(epoch!==appEpoch)throw Error('Connection changed.');assets.set(name,url)}));
  if(epoch!==appEpoch)throw Error('Connection changed.');
  el.img.style.setProperty('--hoot-atlas','url("'+assetUrl('hoot-runtime-atlas.webp')+'")');
  $('play-toy').querySelector('img').src=assetUrl('bell-ball.webp');
  tab=s.lastTab||'Hoot';collect=s.lastCollection||'Owned';lastWeatherPoll=0;
  ready=true;el.home.hidden=false;el.home.inert=false;$('access').hidden=true;
  renderScene();for(const r of availableRooms(profileLevel(s).level,s.unlockedAreas||[]))preloadRoom(r.id);loadWeather();
  if(remote.returned)message('Hoot returned while you were away! +'+remote.returned.xp+' XP');
 }catch{if(epoch===appEpoch)suspend('Connect to your private Hoot','This device is not paired, is offline, or the shared save is not ready. Try again or pair it once from your existing private Home.')}
 finally{initializing=false}
}
$('access-retry').onclick=init;
if('BroadcastChannel' in window){channel=new BroadcastChannel('hoot-home-pages-v1');channel.onmessage=ev=>{if(ev.data==='save'&&ready)refresh()}}
window.addEventListener('online',()=>{if(!ready)init()});
init();
setInterval(()=>{if(!ready||!s||document.hidden)return;renderScene();updateTripLive();if(s.trip&&now()>=s.trip.end)refresh()},1000);
setInterval(()=>{if(ready&&!document.hidden)refresh()},15000);
setInterval(()=>{if(ready&&!document.hidden)loadWeather()},15*60000);
setInterval(()=>{if(ready&&s&&!document.hidden&&s.settings.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches){weatherFrame++;drawWorld($('world'),roomId,weather,weatherFrame)}},140);
setInterval(()=>{if(ready&&s&&!document.hidden&&!s.trip)animation.render()},60);
let habitCounter=0;
setInterval(()=>{if(!ready||!s||document.hidden||s.trip||asleep(s,now())||!s.settings.motion||!el.sheet.hidden||!animation.isResting())return;const learned=PERKS.filter(p=>(s.perks||[]).includes(p.id));const n=habitCounter++;animation.play(learned.length&&n%3===2?learned[Math.floor(n/3)%learned.length].motion:n%2===0?'book':'notes')},32000);
