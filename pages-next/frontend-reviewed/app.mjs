import {OUTFIT_SLOTS,currentOutfit,saveOutfit,applyOutfit,deleteOutfit,exchangeQuote,exchangeItem,editJournalNote,ITEMS,BADGES,SKILLS,ROUTES,SEASONS,SEASONAL_ROUTES,currentSeasonalRoutes,seasonalTierOdds,snackReward,routeInfo,routeAvailability,routeSkills,adventureFindOdds,availableFinds,retiredCollectible,PERKS,availablePerkPoints,perkAvailability,learnPerk,profileLevel,xpAtLevel,asleep,tripPreview,favourite,favouriteChoice,itemLifetime,itemSource,togglePin,validateSave,londonParts,dailyView,DAILY_QUESTS,DAILY_LOGIN_XP,pendingRewards,cuddleCompanion,canCuddle,homeDecorView,gardenView,DECOR_SLOTS,HOME_DESIGNS,WILDLIFE_FRIENDS,wildlifeVisitor,wildlifeView,yearlyScrapbook} from './simulation.mjs';
import {createPlatform} from './platform.mjs';
import {BAG_CATEGORIES,BAG_SORTS,bagView} from './bag-view.mjs';
import {createCottageMusic} from './music.mjs';
import {createSfxController} from './sfx.mjs';
import {detailedArt,homeArt,friendArt,postcardImage,polishIcon,badgeArt,fittedCardiganArt,richWornSprite,SPECTACLE_PATCH_IMAGE} from './item-art.mjs';
import {outfitTheme,themeForItem,hasOutfitArt,unlockedTheme,themeProgress,wornTheme,wardrobeVersions,outfitTarget,unpackSatchel} from './outfit-versions.mjs';
import {ROOMS,availableRooms,safeRoom,nextRoom,drawWorld} from './world.mjs';
import {createAnimation,duration,addStrokePoint,classifyStroke,chooseReaction,strokeEffectPulse,dressWardrobeFrame} from './hoot-motion.mjs';
const $=id=>document.getElementById(id);
function uiIcon(id,cls=''){return '<span aria-hidden="true" class="polish-icon '+cls+'">'+polishIcon(id)+'</span>'}
function routeIcon(r){return uiIcon(r?.season||r?.id||'adventure')}
$('bag-btn').innerHTML=uiIcon('bag')+'<span>Bag</span>';
$('reward-dismiss').innerHTML='<span>Lovely!</span>'+uiIcon('heart');
const el={decor:$('home-decor'),visitor:$('wildlife-visitor'),home:$('home'),scene:$('scene'),owl:$('owl'),img:$('owl-img'),hat:$('hat'),companion:$('companion'),postcard:$('postcard'),time:$('postcard-time'),speech:$('speech'),effects:$('effects'),sheet:$('sheet'),scrim:$('scrim'),title:$('sheet-title'),kicker:$('sheet-kicker'),tabs:$('tabs'),panel:$('panel'),controls:$('controls'),toast:$('toast'),ghost:$('drag-ghost')};
const wardrobeNodes={sprite:el.img,head:$('wear-head'),body:$('wear-body'),neck:$('wear-neck'),face:$('wear-face'),back:$('wear-back'),pin:$('wear-pin'),feet:$('wear-feet'),hat:el.hat,strap:$('wear-strap'),faceBase:$('wear-face-base'),foreground:[$('wear-foreground-a'),$('wear-foreground-b')]};

const dressFrame=(row,col)=>{
 // Every selectable look is a complete character, not layered accessories.
 el.img.style.clipPath='';for(const node of [...wardrobeNodes.foreground,wardrobeNodes.faceBase,wardrobeNodes.strap])node.hidden=true;
};
const animation=createAnimation(el.img,()=>performance.now(),dressFrame);
wardrobeNodes.faceBase.style.setProperty('--fit-face-patch',SPECTACLE_PATCH_IMAGE);
const platform=createPlatform(),transport=platform.transport;
// A view preference only: no save, credentials or URL fragment ever travels with it.
let compact=platform.capabilities.desktopCompanion&&new URLSearchParams(globalThis.location?.search||'').get('view')==='mini';
function viewURL(mini){const url=new URL(globalThis.location.href);url.search='';url.hash='';if(mini)url.searchParams.set('view','mini');return url}
function applyCompact(mini,updateURL=false){
 compact=!!mini;el.home.classList.toggle('desk-companion',compact);$('full-view').hidden=!compact;
 if(updateURL)try{globalThis.history.replaceState(null,'',viewURL(compact))}catch{}
}
applyCompact(compact);
$('full-view').onclick=()=>{applyCompact(false,true);message('Full view restored.')};
function openDeskWindow(){
 if(!platform.capabilities.desktopCompanion)return;
 const url=viewURL(true);let popup=null;
 try{popup=window.open('about:blank','_blank','popup,width=360,height=520');if(popup){popup.opener=null;popup.location.replace(url.href);message('Desk companion opened.');return}}catch{try{popup?.close()}catch{}}
 close();applyCompact(true,true);message('Compact view opened here.');
}
const exportKey=platform.storage.room+'-last-export';
function lastExport(){try{const n=Number(localStorage.getItem(exportKey));if(n>0&&n<=Date.now())return 'Last export requested: '+new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short'}).format(n)+'.'}catch{}return 'No backup export recorded on this device.'}
function recordExport(){try{localStorage.setItem(exportKey,String(Date.now()))}catch{}}
const music=createCottageMusic(),sfx=createSfxController({onBusy:busy=>music.setDucking(busy)});
let lastInteractionAt=Date.now(),lastAttentionAt=0;
function musicGesture(){if(ready&&!document.hidden){lastInteractionAt=Date.now();music.gesture();sfx.gesture()}}
document.addEventListener('pointerup',musicGesture,{passive:true});
document.addEventListener('keydown',musicGesture);
let offlineStatus=platform.initialOfflineStatus;
function setOfflineStatus(t){offlineStatus=t;const e=document.getElementById('offline-cache-status');if(e)e.textContent=t;}
const assets=new Map();
const assetUrl=name=>assets.get(name)||'';
let ready=false,initializing=false,appEpoch=0;
const escape=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const item=(id)=>s.inventory.find(i=>i.instanceId===id);
const info=i=>ITEMS[i?.itemId]||{name:'Retired keepsake',kind:'retired',icon:'📦',rarity:'Common',description:'An older design preserved in your save.'};
const label=i=>i?.nickname||info(i).name;
const ITEM_SPRITES=Object.freeze({'toast-the-pigeon-original':'toast.webp','bell-ball':'bell-ball.webp'});
// The exact original Toast and generated companion families are separate protected images.
// Non-exact variants reuse the family illustration with a small visual rarity accent.
const plushFamilies=[['pip-the-robin',0],['bramble-the-fox',1],['puddle-the-frog',2],['sprout-the-rabbit',3],['nell-the-otter',4],['crumb-the-dormouse',5],['orbit-the-whale',6],['luna-the-moon',7],['bloom-the-lamb',8],['sunny-the-crab',9],['conker-the-squirrel',10],['snowdrop-the-stoat',11]];
function atlasCell(id){
 const variant={'pip-the-robin-patchwork':12,'bramble-the-fox-bedtime':13,'puddle-the-frog-wildflower':14,'sprout-the-rabbit-bedtime':15};
 if(variant[id]!==undefined)return {sheet:'plush',cell:variant[id]};
 const species=plushFamilies.find(([key])=>id.includes(key));if(species)return {sheet:'plush',cell:species[1]};
 const clothing=['cherry-blossom-bonnet','cherry-blossom-shawl','bluebell-cloak','bluebell-crown','lemon-sorbet-bonnet','lemon-sorbet-shawl','firefly-cloak','firefly-crown','russet-maple-bonnet','russet-maple-shawl','harvest-moon-cloak','harvest-moon-crown','frosted-pine-bonnet','frosted-pine-shawl','northern-star-cloak','northern-star-crown'];const n=clothing.findIndex(k=>id===k+'-2027');
 return n>=0?{sheet:'wear',cell:n}:null;
}
function sleepAtlas(id){if(id.includes('toast-the-pigeon'))return {sheet:'sleep',cell:12};const a=atlasCell(id);return a?.sheet==='plush'?{sheet:'sleep',cell:a.cell===12?0:a.cell}:null}
function atlasAttrs(a){return '--atlas-x:'+(a.cell%4*100/3)+'%;--atlas-y:'+((a.cell-a.cell%4)/4*100/3)+'%';}
function variantClass(id){return /moonlit|stargazer|wildflower|patchwork|bedtime|bluebell-bloom|firefly-sunny|harvest-moon-conker|northern-star-snowdrop/.test(id)?' variant-'+(ITEMS[id]?.rarity||'Common'):''}

let unpacked=null;function unpackLatest(sleeping){if(s.trip)return;const e=s.journal.find(j=>j.postcard);if(!e||unpacked===e.id||now()-Date.parse(e.postcard.returnedAt)>86400000)return;let seen=false;try{seen=localStorage.getItem(platform.storage.unpack)===e.id||sessionStorage.getItem(platform.storage.unpack)===e.id}catch{}if(seen)return;if(sleeping){el.scene.dataset.awaitingUnpack='yes';return}delete el.scene.dataset.awaitingUnpack;unpacked=e.id;try{localStorage.setItem(platform.storage.unpack,e.id)}catch{}if(motionAllowed()){const satchel=unpackSatchel(s);if(satchel){const elBag=document.createElement('span');elBag.className='unpack-prop';elBag.innerHTML=itemArt(satchel);el.effects.append(elBag);setTimeout(()=>elBag.remove(),2200)}animation.play('wave')}}
function playToy(i){const t=$('play-toy');if(!i)return;clearTimeout(ballTimer);t.innerHTML=itemArt(i.itemId,info(i).icon);t.className='play-toy';t.hidden=false;void t.offsetWidth;t.classList.add(i.itemId==='bell-ball'?'rolling':'toy-'+info(i).motion);ballTimer=setTimeout(()=>{t.hidden=true;t.className='play-toy'},2600);if(info(i).motion==='bubble')for(let n=0;n<3;n++)setTimeout(()=>particle('○'),n*300);if(info(i).motion==='planet'||info(i).motion==='kaleido')particle('✦');sfx.play('pickup');}
function postcardArt(route,night=false){
 const n=route?.season?({Spring:8,Summer:9,Autumn:10,Winter:11}[route.season]):ROUTES.findIndex(x=>x.id===route?.id);
 return postcardImage(n>=0?n:0,night);
}
function outfitProgress(t,progress=themeProgress(s,t)){
 return '<div class="outfit-set-progress"><strong>'+progress.owned+' / '+progress.total+' pieces discovered</strong><small>'+(progress.missing.length?progress.missing.length+' missing':'Complete set')+'</small><div class="progress" role="progressbar" aria-label="'+escape(t.name)+' set progress" aria-valuemin="0" aria-valuemax="'+progress.total+'" aria-valuenow="'+progress.owned+'"><i style="width:'+Math.round(progress.owned/progress.total*100)+'%"></i></div></div>';
}
function outfitPieces(t,progress=themeProgress(s,t),expand=false){
 return '<details class="outfit-set-pieces"'+(expand?' open':'')+'><summary>Set pieces · '+progress.owned+' / '+progress.total+'</summary><ul class="outfit-piece-list">'+progress.pieces.map(({itemId,owned})=>{const it=ITEMS[itemId];return '<li class="outfit-piece '+(owned?'piece-owned':'piece-missing')+'"><span class="piece-art" aria-hidden="true">'+itemArt(itemId,it.icon)+'</span><span><strong>'+escape(it.name)+'</strong><small>'+(owned?'Discovered':'Missing')+'</small>'+(!owned?'<small class="piece-source">'+escape(itemSource(itemId))+'</small>':'')+'</span><span class="piece-mark" aria-hidden="true">'+(owned?'✓':uiIcon('lock'))+'</span></li>'}).join('')+'</ul></details>';
}
function wardrobePanel(){
 const all=wardrobeVersions(s),ready=all.filter(t=>t.unlocked&&t.ready),notReady=all.filter(t=>t.unlocked&&!t.ready),locked=all.filter(t=>!t.unlocked).sort((a,b)=>b.owned/b.total-a.owned/a.total);
 const art=t=>'<span aria-hidden="true" class="outfit-minisprite '+(t.id==='classic'?'classic':'themed')+'"'+(t.file?' style="--outfit-atlas:url(assets/'+escape(t.file)+')"':'')+'></span>';
 const tile=t=>'<div class="outfit-version rare-'+escape(t.rarity||'Common')+'">'+art(t)+'<div><strong>'+escape(t.name)+'</strong><small>'+escape(t.description)+'</small>'+(t.id==='classic'?'<small>Always available</small>':outfitProgress(t,t))+button(t.selected?'Wearing':'Wear outfit','wear-theme',t.selected?'subtle selected':'primary','data-theme="'+escape(t.id)+'"'+(t.selected?' disabled':''))+'</div>'+(t.id==='classic'?'':outfitPieces(t,t))+'</div>';
 const lockedTile=t=>'<article class="locked-outfit rare-'+escape(t.rarity)+'"><div class="locked-outfit-head">'+uiIcon('lock')+'<div><strong>'+escape(t.name)+'</strong><small>'+escape(t.rarity)+' · Collect every piece to unlock</small></div></div>'+outfitProgress(t,t)+outfitPieces(t,t,t.owned>0)+'</article>';
 return '<section class="box wardrobe"><h2>Hoot’s wardrobe</h2><p>Discover the essential pieces to unlock each complete character. Permanent sets need four pieces; seasonal sets need two. Clothes, toys and plushies are one-time finds.</p><div class="wardrobe-summary"><strong>'+all.filter(t=>t.id!=='classic'&&t.unlocked).length+' / '+(all.length-1)+' outfits unlocked</strong><small>'+all.reduce((n,t)=>n+t.owned,0)+' / '+all.reduce((n,t)=>n+t.total,0)+' set pieces discovered</small></div><div class="outfit-versions">'+ready.map(tile).join('')+'</div>'+(notReady.length?'<h3>Unlocked · artwork in progress</h3><div class="list">'+notReady.map(t=>'<div class="box"><strong>'+escape(t.name)+'</strong>'+outfitProgress(t,t)+'<p>Your outfit is unlocked; its animation is being made.</p>'+outfitPieces(t,t)+'</div>').join('')+'</div>':'')+(locked.length?'<h3>Outfits still to discover</h3><div class="locked-outfits">'+locked.map(lockedTile).join('')+'</div>':'')+'<p class="muted">Previous incomplete looks use Classic until the rest of the set is discovered. Every collected keepsake stays yours.</p></section>';
}
let changingOutfit=false;
async function wearTheme(id,preferred){
 if(changingOutfit)return;
 if(!ready||!s||s.trip||asleep(s,now())){message('Hoot needs to be awake and home.');return}
 const theme=outfitTheme(id),target=outfitTarget(s,theme,preferred);
 if(target===null){message(theme&&hasOutfitArt(theme)?'Complete the set first. '+themeProgress(s,theme).missing.length+' pieces still missing.':'This outfit’s artwork is not ready yet.');return}
 changingOutfit=true;try{
 for(const slot of OUTFIT_SLOTS){if(!ready||!s)return;const current=currentOutfit(s)[slot],wanted=target[slot]||null;if(current===wanted)continue;const result=await mutate({kind:'use',item:wanted||current,action:'wear'},{redraw:false});if(!result?.ok){if(ready&&s){renderPanel(true);message('Outfit not fully changed. All keepsakes are safe. Try again.')}return}}
 close();renderScene();say(id==='classic'?'Just as I am.':'A lovely new look!');
 }finally{changingOutfit=false}
}


// Seasonal sprites have their own shapes in a 1254×1254 source atlas. Crop the
// same original cells to their visible fabric rather than stretch their padding.
const seasonalWearBounds=[[14,19,299,308],[1,89,313,258],[0,40,313,287],[0,73,306,245],[12,18,314,302],[0,81,313,251],[0,34,313,305],[0,78,310,250],[7,14,299,300],[1,80,313,253],[0,32,313,289],[0,63,310,244],[7,7,293,301],[0,72,313,254],[0,34,313,293],[0,48,306,251]];
function gearNode(id,i){const node=$(id),a=i&&atlasCell(i.itemId),pix=i&&detailedArt(i.itemId,true),native=i&&richWornSprite(i.itemId);if(!node)return;
 const key=i?.itemId||'';if(node.dataset.gearId===key){if(!i)node.hidden=true;return;}
 node.dataset.gearId=key;node.replaceChildren();
 if(id==='wear-feet'&&!native&&node.dataset.nativeBand!==undefined)Object.assign(node.style,{left:'',top:'',width:'',height:'',right:'',bottom:'',transform:'',transformOrigin:''});
 node.classList.toggle('native-wear',!!native);node.classList.toggle('atlas-wear',!native&&!!a&&a.sheet==='wear');node.classList.toggle('detailed-wear',!native&&!!pix);
 delete node.dataset.nativeBand;delete node.dataset.nativeColumns;node.style.removeProperty('--worn-image');
 if(native){node.hidden=false;node.dataset.shape=native.shape;node.dataset.nativeBand=String(native.band);node.dataset.nativeColumns=String(native.columns);node.style.setProperty('--worn-image',native.image);return}

 if(pix){
  node.hidden=false;node.dataset.shape=info(i).shape||(i.itemId.endsWith('-wizard-hat')?'wizard-hat':'');
  const fitted=node.dataset.shape==='cardigan'?fittedCardiganArt(i.itemId):'';node.innerHTML=id==='wear-feet'?'<span class="rig-boot rig-boot-left">'+pix+'</span><span class="rig-boot rig-boot-right">'+pix+'</span>':fitted||pix;return
 }
 if(!a||a.sheet!=='wear'){node.hidden=true;return}
 node.hidden=false;
 const [l,t,r,b]=seasonalWearBounds[a.cell],dim=1254,cell=dim/4,w=r-l,h=b-t;
 const x=Math.round(a.cell%4*cell)+l,y=Math.round(Math.floor(a.cell/4)*cell)+t;
 node.style.setProperty('--season-size',(dim/w*100)+'% '+(dim/h*100)+'%');
 node.style.setProperty('--season-pos',(x/(dim-w)*100)+'% '+(y/(dim-h)*100)+'%');
 node.dataset.shape=i.itemId.includes('bonnet')?'bonnet':i.itemId.includes('crown')?'crown':i.itemId.includes('shawl')?'shawl':'cloak';
}
function isWorn(i){return !!i&&(s.equipped===i.instanceId||Object.values(s.worn||{}).includes(i.instanceId))}
const artReady=a=>!!assetUrl(a.sheet==='plush'?'plush-collection-m4.webp':'seasonal-wear-m4.webp');
function itemArt(id,emoji=''){const file=ITEM_SPRITES[id]||(id.includes('toast-the-pigeon')?'toast.webp':null);const a=atlasCell(id);if(file)return '<span class="sprite-wrapper'+variantClass(id)+'"><img class="item-sprite" src="'+escape(assetUrl(file))+'" alt=""></span>';if(a&&artReady(a))return '<span aria-hidden="true" class="item-atlas atlas-'+a.sheet+variantClass(id)+'" style="'+atlasAttrs(a)+'"></span>';return detailedArt(id)||escape(emoji)}
function displayItem(node,i,sleeping=false){const id=i?.instanceId||'',visual=sleeping&&i&&info(i).kind==='plushie'?"sleep":"awake";if((node.dataset.instance||'')===id&&node.dataset.sleepVisual===visual)return;node.dataset.instance=id;node.dataset.sleepVisual=visual;node.replaceChildren();if(!i)return;
 const sleepy=visual==='sleep'?sleepAtlas(i.itemId):null;if(sleepy&&assetUrl('sleeping-plushies-m4.webp')){const span=document.createElement('span');span.className='item-atlas atlas-sleep'+variantClass(i.itemId);span.style.setProperty('--atlas-x',(sleepy.cell%4*100/3)+'%');span.style.setProperty('--atlas-y',(Math.floor(sleepy.cell/4)*100/3)+'%');node.append(span);return}const sprite=ITEM_SPRITES[i.itemId]||(i.itemId.includes('toast-the-pigeon')?'toast.webp':null);const a=atlasCell(i.itemId);if(sprite){const im=document.createElement('img');im.src=assetUrl(sprite);im.alt='';im.className='item-sprite'+variantClass(i.itemId);node.append(im)}else if(a&&artReady(a)){const span=document.createElement('span');span.className='item-atlas atlas-'+a.sheet+variantClass(i.itemId);span.style.setProperty('--atlas-x',(a.cell%4*100/3)+'%');span.style.setProperty('--atlas-y',(Math.floor(a.cell/4)*100/3)+'%');node.append(span)}else if(detailedArt(i.itemId))node.innerHTML=detailedArt(i.itemId);else node.textContent=info(i).icon}
let ballTimer;
function rollBall(){const el=$('play-toy');el.hidden=false;el.classList.remove('rolling');void el.offsetWidth;el.classList.add('rolling');clearTimeout(ballTimer);ballTimer=setTimeout(()=>{el.hidden=true;el.classList.remove('rolling')},2200)}

let roomId='attic',weather=null,weatherFrame=0,lastSceneRoom=null,lastWeatherPoll=0;
const roomArt={attic:'cottage-detail',garden:'garden-detail',greenhouse:'greenhouse-detail',troopers:'troopers-detail'},roomArtCache=new Map();
const PROTECTED_ASSETS=Object.freeze([...Object.values(roomArt).map(x=>x+'.webp'),'hoot-runtime-atlas.webp','hoot-original-profile.webp',...Object.values(ITEM_SPRITES)]);
function preloadRoom(id){if(roomArtCache.has(id))return roomArtCache.get(id);const pic=new Image();pic.src=assetUrl(roomArt[id]+'.webp');const ready=pic.decode().catch(()=>{});roomArtCache.set(id,ready);return ready}
try{roomId=localStorage.getItem(platform.storage.room)||'attic'}catch{}
let hasSave=false, revision=0, serverOffset=0, mutationQueue=Promise.resolve();
const now=()=>Date.now()+(hasSave?serverOffset:0);

async function request(path,body){const res=await transport.request(path,body===undefined?{method:'GET'}:{method:'POST',body});let data;try{data=await res.json()}catch{data=null}if(!res.ok){const e=Error(data?.error||platform.text.saveUnavailable);e.status=res.status;throw e}if(!data)throw Error('Invalid server response.');return data;}
function acceptSave(r){if(!r.exists||!Number.isSafeInteger(r.revision)||!Number.isFinite(r.serverTime))return false;if(!hasSave||r.revision>=revision){validateSave(r.state);hasSave=true;revision=r.revision;serverOffset=r.serverTime-Date.now();s=r.state;return true;}return false;}
const actionId=()=>crypto.randomUUID();
const timeString=ms=>{const sec=Math.max(0,Math.ceil(ms/1000));return (sec>=3600?Math.floor(sec/3600)+':'+String(Math.floor(sec/60)%60).padStart(2,'0'):Math.floor(sec/60))+':'+String(sec%60).padStart(2,'0')};
let holdTriggered=false;
let s,mode=null,tab='Hoot',collect='Owned',selected=null,selectedBadge=null,scrolls={},speechTimer,toastTimer,awakeBefore=false,gesture=null,drag=null,busy=false,hiddenControls=false,sceneHold=null,channel=null,tripChoices={route:'garden-gate',skill:'Run',passenger:''};
function message(text){el.toast.textContent=text;el.toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.toast.hidden=true,3500)}
function say(text,ms=2500){el.speech.textContent=text;el.speech.hidden=false;clearTimeout(speechTimer);speechTimer=setTimeout(()=>el.speech.hidden=true,ms)}
function particle(text,heart=false){const span=document.createElement('span');span.className='particle'+(heart?' heart':'');span.textContent=text;span.style.left=(46+Math.random()*8)+'%';el.effects.append(span);setTimeout(()=>span.remove(),1300);}
function hop(){animation.play('hop')}
let reactionTimer,plushTimer,ambientPlush=null,ambientMotion='',petCounts={},plushCounter=0;
const motionAllowed=()=>!!s?.settings?.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
function clearReaction(){clearTimeout(reactionTimer);delete el.owl.dataset.emote;}
function visualReaction(r){clearReaction();if(motionAllowed()){el.owl.dataset.emote=r.motion;animation.play(r.pose);reactionTimer=setTimeout(clearReaction,duration(r.pose)+250)}}
function clearPlush(){clearTimeout(plushTimer);ambientPlush=null;ambientMotion='';if(!s||!asleep(s,now()))delete el.scene.dataset.plushMotion;}
function plushCandidate(sleeping=false){return cuddleCompanion(s,sleeping)}
function showPlushMoment(kind,plush){if(!s||s.trip||asleep(s,now())||!plush||info(plush).kind!=='plushie')return false;if(kind!=='toss'&&!canCuddle(s,plush.instanceId))return false;clearPlush();ambientPlush=plush.instanceId;ambientMotion=kind;renderScene();if(motionAllowed())animation.play(kind==='toss'?'toss':kind==='snuggle'?'snuggle':'cuddle');plushTimer=setTimeout(()=>{clearPlush();if(s)renderScene()},kind==='snuggle'?9000:kind==='hold'?6000:2300);return true;}

function touchFeedback(kind='pet'){if(!s?.settings.haptics||document.hidden)return;try{Promise.resolve(platform.haptic?.(kind)).catch(()=>{})}catch{}}
let featherCount=0,featherSerial=0;
function strokeFeather(x,y){
 if(!motionAllowed()||featherCount>=8)return;
 const rect=el.scene.getBoundingClientRect(),f=document.createElement('span'),n=featherSerial++;
 f.className='stroke-feather';f.setAttribute('aria-hidden','true');
 f.style.left=Math.max(0,Math.min(rect.width,x-rect.left))+'px';f.style.top=Math.max(0,Math.min(rect.height,y-rect.top))+'px';
 f.style.setProperty('--feather-drift',((n%2?1:-1)*(13+n%4*6))+'px');f.style.setProperty('--feather-turn',(n%2?47:-48)+'deg');
 f.innerHTML='<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path d="M2 12h3V9h2V6h2V4h3V2h3v5h-2v3h-3v2H7v2H4v1H2z" fill="#f7dfa6" stroke="#71543c" stroke-width="1"/><path d="M3 14l9-9" stroke="#ad8452" stroke-width="1"/></svg>';
 featherCount++;el.effects.append(f);setTimeout(()=>{f.remove();featherCount=Math.max(0,featherCount-1)},850);
}
function feedback(xp=0,hearts=false){if(hearts)animation.play('pleased');if(xp)particle('+'+xp+' XP');if(hearts)particle('♥',true);touchFeedback('pet');}
function mood(){return s.trip?'Exploring':asleep(s,now())?'Sleepy':s.happiness>=85?'Delighted':s.happiness>=60?'Content':'A little quiet'}
// Persistence and identity are supplied by the explicitly selected platform adapter.
function gate(title,text,retry=true){$('access-heading').textContent=title;$('access-message').textContent=text;$('access-retry').hidden=!retry;$('access').hidden=false;el.home.hidden=true;el.home.inert=true}
let dailyOpening=false,rewardIds=[],dismissingRewards=false;
function maybeOpenDaily(){
 if(!ready||!s||document.hidden||dailyOpening)return;const d=dailyView(s,now());if(d.locked||d.loginClaimed)return;
 dailyOpening=true;mutate({kind:'daily_visit'},{announce:false}).finally(()=>{dailyOpening=false});
}
function rewardTitle(r){
 if(r.type==='adventure')return (r.full?'Home from ':'Recalled from ')+(routeInfo(r.ref)?.name||'an adventure');
 if(r.type==='quest')return 'Quest complete · '+(DAILY_QUESTS.find(q=>q.id===r.ref)?.title||'Daily quest');
 if(r.type==='badge')return 'Badge unlocked · '+(BADGES.find(b=>b[0]===r.ref)?.[1]||'Achievement');
 if(r.type==='growth')return 'Level '+r.ref+' reached!'
 return 'Your daily welcome gift';
}
function receiptItems(r){
 const counts=new Map();for(const id of r.items)counts.set(id,(counts.get(id)||0)+1);
 return counts.size?'<div class="reward-items">'+[...counts].map(([id,n])=>'<div>'+itemArt(id,ITEMS[id]?.icon)+'<small>'+escape(ITEMS[id]?.name||'Keepsake')+(n>1?' ×'+n:'')+'</small><small class="reward-rarity">'+escape(ITEMS[id]?.rarity||'')+'</small></div>').join('')+'</div>':'';
}
function receiptDecor(r){
 const designs=(r.decor||[]).map(id=>HOME_DESIGNS.find(d=>d.id===id)).filter(Boolean);
 return designs.length?'<p class="reward-unlock">New home studio designs</p><div class="reward-items">'+designs.map(d=>'<div>'+homeArt(d.art)+'<small>'+escape(d.name)+'</small><small class="reward-rarity">Home Studio</small></div>').join('')+'</div>':'';
}
function rewardRow(r){
 return '<article class="reward-row"><div class="reward-row-icon">'+(r.type==='adventure'?routeIcon(routeInfo(r.ref)):r.type==='quest'?uiIcon(r.ref):r.type==='login'?uiIcon('gift'):r.type==='badge'?badgeArt(r.ref):'★')+'</div><div><strong>'+escape(rewardTitle(r))+'</strong>'+(r.xp?'<span class="reward-xp">+'+r.xp+' XP</span>':'')+receiptItems(r)+receiptDecor(r)+(r.skill?'<p>+'+r.points+' '+escape(r.skill)+' practice</p>':'')+(r.areas?.length?'<p class="reward-unlock">New places: '+r.areas.map(id=>escape(ROOMS.find(room=>room.id===id)?.name||id)).join(' · ')+'</p>':'')+'</div></article>';
}
function renderRewards(){
 const d=$('reward-dialog'),list=$('reward-list'),total=$('reward-total');if(!ready||!s||!d)return;
 const rows=pendingRewards(s).slice(0,24),ids=rows.map(r=>r.id);
 if(!rows.length){rewardIds=[];if(d.open)d.close();return}
 if(d.open&&ids.join('|')===rewardIds.join('|'))return;
 rewardIds=ids;sfx.reward(rows);const earned=rows.reduce((sum,r)=>sum+r.xp,0);
 total.textContent=earned?'+'+earned+' XP earned':'A new little achievement!';
 list.innerHTML=rows.map(rewardRow).join('');
 const owl=$('reward-owl');owl.style.setProperty('--reward-atlas','url("'+assetUrl('hoot-runtime-atlas.webp')+'")');owl.classList.toggle('still',!motionAllowed());
 if(!d.open)d.showModal();
}
async function dismissRewards(){
 if(dismissingRewards||!rewardIds.length)return;dismissingRewards=true;$('reward-dismiss').disabled=true;
 try{await mutate({kind:'ack_rewards',reward_ids:[...rewardIds]},{announce:false});}
 finally{dismissingRewards=false;$('reward-dismiss').disabled=false;renderRewards()}
}
$('reward-dismiss').onclick=dismissRewards;
$('reward-dialog').addEventListener('cancel',e=>{e.preventDefault();dismissRewards()});
function suspend(title='Connection interrupted',text=platform.text.safe){
 music.setActive(false);sfx.setActive(false);if($('reward-dialog').open)$('reward-dialog').close();rewardIds=[];clearPlush();clearReaction();appEpoch++;ready=false;hasSave=false;s=null;revision=0;serverOffset=0;mode=null;selected=null;selectedBadge=null;gesture=null;drag=null;lastSceneRoom=null;
 el.panel.replaceChildren();el.decor.replaceChildren();decorSceneKey='';el.visitor.replaceChildren();el.visitor.hidden=true;visitorSceneKey='';visitorReaction=null;scrapbookYear=null;el.effects.replaceChildren();el.speech.textContent='';el.speech.hidden=true;el.toast.hidden=true;weather=null;el.companion.replaceChildren();$('shelf-plushie').replaceChildren();el.ghost.replaceChildren();el.ghost.hidden=true;el.sheet.hidden=true;el.scrim.hidden=true;el.img.style.removeProperty('--hoot-atlas');for(const node of wardrobeNodes.foreground)node?.style.removeProperty('--hoot-atlas');wardrobeNodes.faceBase.hidden=true;wardrobeNodes.strap.hidden=true;$('scene-art').removeAttribute('src');$('play-toy').replaceChildren();$('play-toy').hidden=true;
 delete el.companion.dataset.instance;delete $('shelf-plushie').dataset.instance;delete el.ghost.dataset.instance;
 assets.clear();el.home.style.removeProperty('--hoot-atlas');el.home.style.removeProperty('--plush-atlas');el.home.style.removeProperty('--wear-atlas');el.home.style.removeProperty('--sleep-atlas');roomArtCache.clear();transport.disconnect();gate(title,text);
}
async function mutate(action,{redraw=true,announce=true}={}){
 if(!ready||!s){message(platform.text.reconnect);return null}
 const payload={...action,id:actionId()},epoch=appEpoch;
 const task=mutationQueue.then(async()=>{if(!ready||appEpoch!==epoch)return null;try{
  const r=await request('/api/action',payload);if(!ready||appEpoch!==epoch)return null;
  if(!r.exists)throw Error(platform.text.saveUnavailable);acceptSave(r);
  if((r.result===true||r.result?.ok===true)&&['setting','rename','save_outfit','apply_outfit','edit_journal','delete_journal','pin','exchange','delete_outfit','place_decor','plant_bed','water_bed'].includes(action.kind))sfx.play('ui-save');
  if(r.returned&&announce){message('Hoot is home! +'+r.returned.xp+' XP');hop();feedback(r.returned.xp)}
  if(channel)channel.postMessage('save');renderScene();if(redraw&&mode)renderPanel(true);renderRewards();return r.result;
 }catch(e){if(appEpoch!==epoch)return null;if(e.status===400||e.status===409){message(platform.text.notConfirmed+e.message);return null}suspend('Connection interrupted',platform.text.mutationFailure);return null}});
 mutationQueue=task.catch(()=>{});return task;
}
async function refresh(){
 if(!ready||!s||busy)return;busy=true;const epoch=appEpoch;
 try{const previous=revision,prior=s.trip?.id,oldXP=s.totalXP||0,r=await request('/api/save');if(!ready||appEpoch!==epoch)return;
  if(!r.exists)throw Error(platform.text.saveMissing);acceptSave(r);renderScene();
  if(r.returned){message('Hoot is home! +'+r.returned.xp+' XP');feedback(r.returned.xp);hop()}else if(prior&&prior!==s.trip?.id)message('Hoot has returned. Check your journal.');else if(s.totalXP>oldXP&&previous)feedback(s.totalXP-oldXP);
  if(mode&&revision!==previous)renderPanel(true);else updateTripLive();renderRewards();maybeOpenDaily();
 }catch{if(appEpoch===epoch)suspend('Connection interrupted',platform.text.refreshFailure)}finally{busy=false}
}
function renderSaveSettings(){
 const desk=platform.capabilities.desktopCompanion?'<div class="box desk-settings"><strong>✦ Desk companion</strong><p>A little window for Hoot beside your work. Same browser, same save. Browser window sizing varies; this is not an always-on-top system widget.</p><div class="actions">'+button('Open little window','desk-window','primary')+button(compact?'Full view':'Compact here','desk-toggle','subtle')+'</div></div>':'';
 if(platform.mode==='local')return desk+'<div class="box"><strong>✦ Standalone beta · Local device</strong><p>Version '+escape(platform.versionInfo.version)+' · '+escape(platform.versionInfo.label)+'</p><p>Hoot lives on this device. No account, ChatGPT, network or cloud save is needed for gameplay. Export a backup before clearing browser data or reinstalling.</p><p id="offline-cache-status">'+escape(offlineStatus)+'</p><label class="switch">Connect ChatGPT (future optional integration)<input type="checkbox" disabled></label><p>Cloud sync and chat connection are separate future opt-ins. Neither is active.</p>'+ '<div class="backup-box"><h2>Save &amp; move devices</h2><p id="backup-export-status">'+escape(lastExport())+'</p><p>Keep the downloaded JSON somewhere outside the app. Import it on another standalone device or after reinstalling. This does not sync devices.</p><div class="actions">'+button('Export local backup','export','primary')+button('Preview & restore','local-restore','subtle')+'</div></div>'+(platform.capabilities.checkUpdate?button('Check for update','native-update','subtle'):'')+'</div>';
 return desk+'<div class="box"><strong>☁ Private cloud save active</strong><p>Your phone and computer share one authenticated save. This browser is paired, so it reconnects automatically. No game progress is saved locally.</p><label class="switch">Allow conversation rewards<input type="checkbox" data-chat-switch '+(s.chatEnabled?'checked':'')+'></label><p>Opt in to reward meaningful completed tasks and sincere praise while talking with Hoot here. Only a type, opaque ID and server-calculated XP are saved; no transcripts. Turn off anytime, and undo individual rewards in Journal.</p><div class="actions">'+button('Sign out this device','sign-out','subtle')+'</div><p>To manage or revoke other devices, use Settings in your original private Home.</p></div>'}
function renderWorld(){
 if(!s)return;const level=profileLevel(s).level,room=safeRoom(roomId,level,s.unlockedAreas||[]);
 roomId=room.id;const unlocked=availableRooms(level,s.unlockedAreas||[]),next=ROOMS.find(r=>!unlocked.some(u=>u.id===r.id));
 $('area-name').textContent=room.name;$('room-prev').disabled=$('room-next').disabled=unlocked.length<2;
 $('room-unlock').textContent=next?'Next: '+next.name+' · Lv '+next.level:'All four areas unlocked';
 $('world').setAttribute('aria-label',room.name+' in original pixel art, Bristol');
 el.scene.dataset.area=roomId;el.scene.dataset.night=weather?.isDay===false?'yes':'no';
 if(lastSceneRoom!==roomId){lastSceneRoom=roomId;$('scene-art').src=assetUrl(roomArt[roomId]+'.webp');$('scene-art').alt=room.name+' · detailed pixel art';drawWorld($('world'),roomId,weather,weatherFrame)}
 renderDecorScene();renderWildlifeScene();
}
let roomSwitching=false;
async function cycleRoom(dir){if(!ready||!s||roomSwitching)return;const epoch=appEpoch;const r=nextRoom(roomId,profileLevel(s).level,dir,s.unlockedAreas||[]);if(r.id===roomId)return;roomSwitching=true;await preloadRoom(r.id);roomSwitching=false;if(!ready||!s||epoch!==appEpoch)return;if(!s.trip&&!asleep(s,now()))animation.play(dir===1?'right':'left');roomId=r.id;try{localStorage.setItem(platform.storage.room,roomId)}catch{};renderWorld();say(r.subtitle,1500);if(!s.trip&&r.id!=='attic'&&dailyView(s,now()).quests.some(q=>q.id==='scene'&&!q.complete))await mutate({kind:'visit_scene',area:r.id},{redraw:false})}
$('room-prev').onclick=()=>cycleRoom(-1);$('room-next').onclick=()=>cycleRoom(1);
function weatherLabel(w){return ({clear:'Clear',cloud:'Cloudy',fog:'Fog',rain:'Rain',snow:'Snow',thunder:'Thunderstorm',unknown:'Weather unavailable'})[w?.kind]||'Weather unavailable'}
async function loadWeather(){
 if(!ready||Date.now()-lastWeatherPoll<60000)return;const epoch=appEpoch;lastWeatherPoll=Date.now();
 try{const w=await platform.readWeather();if(!ready||epoch!==appEpoch)return;if(!w.available)throw Error('unavailable');weather=w;$('bristol-weather').textContent='Bristol · '+weatherLabel(w)+' '+Math.round(w.temp)+'°'+(w.stale?' · last known':'');$('bristol-weather').title=w.source+(w.openweather==='key_not_accepted'?' (OpenWeather key awaiting activation)':'')+' · updated '+new Date(w.at).toLocaleTimeString('en-GB',{timeZone:'Europe/London'})+(w.stale?' · stale':'');}
 catch{if(!ready||epoch!==appEpoch)return;if(weather){$('bristol-weather').textContent='Bristol · '+weatherLabel(weather)+' · last known'}else{$('bristol-weather').textContent=platform.text.weatherUnavailable;const h=londonParts(Date.now()).minute;weather={kind:'unknown',isDay:h>=420&&h<1020}}}
 if(s){drawWorld($('world'),roomId,weather,weatherFrame)}
}
function renderScene(){
 if(!s)return;renderWorld();const month=londonParts(now()).month;el.scene.dataset.season=month>=3&&month<=5?'spring':month>=6&&month<=8?'summer':month>=9&&month<=11?'autumn':'winter';const sleeping=asleep(s,now());el.home.classList.toggle('reduced',!s.settings.motion);el.scene.classList.toggle('sleeping',sleeping);el.owl.classList.toggle('sleep',sleeping);el.owl.classList.toggle('away',!!s.trip);el.owl.tabIndex=s.trip?-1:0;el.owl.setAttribute('aria-label',sleeping?'Hoot is asleep. Tap gently to wake him.':'Hoot is '+mood()+'. Tap for mood; stroke or draw a circle to pet.');el.postcard.hidden=!s.trip;if(s.trip){const night=londonParts(now()).minute>=1350||londonParts(now()).minute<420;const art=$('postcard-image'),key=s.trip.route+night;if(art&&art.dataset.key!==key){art.dataset.key=key;art.innerHTML=postcardArt(routeInfo(s.trip.route),night)}}
 const version=wornTheme(s);el.owl.classList.remove('dressed');
 el.img.classList.toggle('whole-outfit',version.id!=='classic');
 if(version.file)el.img.style.setProperty('--outfit-atlas','url("assets/'+version.file+'")');else el.img.style.removeProperty('--outfit-atlas');
 el.img.setAttribute('aria-label',version.id==='classic'?'Hoot’s original sprite':'Hoot in the '+version.name.replace(/ Hoot$/,'')+' outfit');
 for(const k of ['head','body','neck','face','back','pin','feet'])gearNode('wear-'+k,null);
 if(s.trip){clearPlush();clearReaction()}if(sleeping&&ambientPlush)clearPlush();
 const companion=sleeping?plushCandidate(true):item(ambientPlush||s.companion);
 const desiredMotion=s.trip?'':sleeping&&companion?'sleep-cuddle':ambientMotion;
 if((el.scene.dataset.plushMotion||'')!==desiredMotion){if(desiredMotion)el.scene.dataset.plushMotion=desiredMotion;else delete el.scene.dataset.plushMotion;}
 displayItem(el.companion,s.trip?null:companion,sleeping);
 animation.setRest(sleeping,s.settings.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches);dressFrame(...(el.img.dataset.frame||'0:0').split(':').map(Number));if(sleeping!==awakeBefore){if(!sleeping&&awakeBefore){clearPlush();animation.play('wave')}awakeBefore=sleeping;}
 const shelf=$('shelf-plushie');const shelfItem=item(s.shelfCompanion);displayItem(shelf,s.trip||shelfItem?.instanceId===companion?.instanceId?null:shelfItem,sleeping);if(s.trip)$('play-toy').hidden=true;
 unpackLatest(sleeping);if(s.trip){el.time.textContent=timeString(s.trip.end-now())+' left';$('postcard-route').textContent=s.trip.route;}
}
function open(modeNext,tabNext){if(!ready||!s)return;if(mode)scrolls[mode+tab]=el.panel.scrollTop;mode=modeNext;if(tabNext)tab=tabNext;renderScene();selected=null;selectedBadge=null;el.scrim.hidden=false;el.sheet.hidden=false;renderPanel(false);el.panel.scrollTop=scrolls[mode+tab]||0;$('close-sheet').focus({preventScroll:true})}
function close(){if(!mode)return;scrolls[mode+tab]=el.panel.scrollTop;mode=null;selected=null;selectedBadge=null;el.sheet.hidden=true;el.scrim.hidden=true;el.controls.querySelector('button').focus({preventScroll:true})}
function card(i){const it=info(i),equipped=(isWorn(i)&&themeForItem(i.itemId)?.id===wornTheme(s).id)||s.companion===i.instanceId;return '<button class="card item-card rare-'+it.rarity+'" data-item="'+escape(i.instanceId)+'"><span class="icon">'+itemArt(i.itemId,it.icon)+'</span><span class="details"><strong>'+((s.pinnedItems||[]).includes(i.instanceId)?'★ ':'')+escape(label(i))+'</strong><small class="'+(equipped?'active-item':'')+'">'+(equipped?'With Hoot':it.rarity+' · '+it.kind)+'</small></span></button>';}
function button(text,action,cls='action',extra='',icon=''){return '<button class="'+cls+(icon?' illustrated-button':'')+'" data-action="'+action+'" '+extra+'>'+(icon?uiIcon(icon):'')+(icon?'<span>'+escape(text)+'</span>':escape(text))+'</button>';}
function selectedDetail(){const i=item(selected);if(!i)return '';const it=info(i),theme=themeForItem(i.itemId);let actions=[];if(it.kind==='fruit')actions=[['Feed · +'+snackReward(s,it,now())+' XP','feed']];if(theme&&hasOutfitArt(theme)&&unlockedTheme(s,theme))actions=[[wornTheme(s).id===theme.id?'Return to Classic':'Wear '+theme.name,'wear']];if(it.kind==='toy')actions=[['Play together','play']];if(it.kind==='plushie')actions=[['Give to Hoot','give'],['Play together','play'],['Place on shelf','shelf'],['Bedtime companion','bed'],['Pack on next trip','pack']];
return '<div class="detail"><div class="detail-item-preview">'+itemArt(i.itemId,it.icon)+'</div><strong>'+escape(label(i))+'</strong><p>'+escape(it.description)+'</p>'+(theme?'<p class="outfit-keepsake-note">Part of '+escape(theme.name)+'. '+(unlockedTheme(s,theme)?'Complete set unlocked.':'Discover every piece to unlock the outfit.')+(!hasOutfitArt(theme)?' Artwork in progress.':'')+'</p>'+outfitProgress(theme)+outfitPieces(theme,themeProgress(s,theme),!unlockedTheme(s,theme)):'')+(it.kind==='fruit'?'<p>Snack effects: +'+snackReward(s,it,now())+' XP'+(it.energy?' · +'+it.energy+' energy':'')+(it.happy?' · +'+it.happy+' happiness':'')+(it.practice&&snackReward(s,it,now())>0?' · +1 '+escape(it.practice):'')+'</p>':'')+'<div class="actions">'+actions.map(([t,a])=>button(t,a,'action')).join('')+'</div>'+(it.kind==='fruit'?'':'<label class="field">Nickname<input maxlength="36" data-field="nickname" value="'+escape(i.nickname)+'" placeholder="Give it a little name"></label>'+button('Save nickname','rename','subtle'))+'<p>Source: '+escape(itemSource(i.itemId))+' · Received '+new Date(i.receivedAt).toLocaleDateString('en-GB')+' · '+itemLifetime(i).play+' interactions · '+itemLifetime(i).bed+' nights · '+itemLifetime(i).trip+' completed trips. '+i.days.play.length+' distinct play days.</p>'+(it.kind==='fruit'?'':button((s.pinnedItems||[]).includes(i.instanceId)?'Unpin item':'Pin item','pin-item','subtle','data-id="'+escape(i.instanceId)+'"'))+(exchangeQuote(s,i.instanceId).ok?button('Exchange spare · +'+exchangeQuote(s,i.instanceId).materials+' 🧵','exchange','subtle'):'')+'</div>'}
const bagFilters={category:'all',query:'',sort:'newest'};
function bagIndex(){return bagView(s,bagFilters,{info,label,source:itemSource,outfitSlots:OUTFIT_SLOTS})}
function bagCard(row){
 const i=row.items.find(x=>x.instanceId===selected)||row.representative,it=info(i),equipped=(isWorn(i)&&themeForItem(i.itemId)?.id===wornTheme(s).id)||s.companion===i.instanceId;
 return '<button class="card item-card bag-card rare-'+escape(it.rarity)+(selected===i.instanceId?' bag-selected':'')+'" data-item="'+escape(i.instanceId)+'" aria-pressed="'+(selected===i.instanceId)+'"><span class="icon">'+itemArt(i.itemId,it.icon)+'</span><span class="details"><strong>'+((s.pinnedItems||[]).includes(i.instanceId)?'★ ':'')+escape(label(i))+'</strong><small class="'+(equipped?'active-item':'')+'">'+(equipped?'With Hoot':escape(it.rarity)+(row.count===1?'':' · '+row.count+' copies'))+'</small></span>'+(row.count>1?'<span class="bag-qty" aria-label="'+row.count+' copies">×'+row.count+'</span>':'')+'<span class="bag-drag" data-bag-drag aria-hidden="true" title="Drag onto Hoot">⠿</span></button>';
}
function bagCopyLabel(i,n){
 const play=itemLifetime(i).play;
 return 'Copy '+(n+1)+' · '+new Date(i.receivedAt).toLocaleDateString('en-GB')+(play?' · '+play+' interactions':'');
}
function bagResults(view=bagIndex()){
 const group=view.sections.flatMap(x=>x.rows).find(r=>r.items.some(i=>i.instanceId===selected));
 const detail=group?'<section class="bag-selection"><div class="bag-selection-head"><small>SELECTED TREASURE</small>'+button('Back to items','bag-dismiss','subtle')+'</div>'+(group.count>1?'<label class="field bag-copy-select">Choose an individual copy<select data-bag-copy>'+group.items.map((i,n)=>'<option value="'+escape(i.instanceId)+'" '+(selected===i.instanceId?'selected':'')+'>'+escape(bagCopyLabel(i,n))+'</option>').join('')+'</select></label>':'')+selectedDetail()+'</section>':'';
 const list=view.sections.map(section=>'<section class="bag-section"><h2>'+escape(section.name)+' <small>'+section.rows.reduce((n,r)=>n+r.count,0)+'</small></h2><div class="bag-grid">'+section.rows.map(bagCard).join('')+'</div></section>').join('');
 return detail+'<p class="bag-result-count" role="status">'+view.visible+' of '+view.total+' items'+(view.rows!==view.visible?' · '+view.rows+' stacks or individual keepsakes':'')+'</p>'+list+(view.visible?'':view.total?'<p>No treasures match these filters.</p>'+button('Clear filters','bag-reset','subtle'):'<p>Your bag is empty. Garden Gate is a lovely place to find something.</p>');
}
function bagOption(key,values,labelText){return '<label class="field">'+labelText+'<select data-bag-filter="'+key+'">'+values.map(([v,name])=>'<option value="'+escape(v)+'" '+(bagFilters[key]===v?'selected':'')+'>'+escape(name)+'</option>').join('')+'</select></label>'}
function renderBag(){const view=bagIndex();return '<div class="bag-heading"><strong>'+view.total+' items · '+view.designs+' designs</strong><p class="intro">Tap a treasure to use it, or drag its handle onto Hoot. Identical spares stack; named, pinned and treasured copies stay separate.</p></div><div class="bag-tools"><label class="field">Find a treasure<input type="search" data-bag-filter="query" maxlength="70" placeholder="Search items, names or sources" value="'+escape(bagFilters.query)+'"></label><div class="bag-tool-row">'+bagOption('category',BAG_CATEGORIES.map(([id,name])=>[id,name+' ('+view.counts.get(id)+')']),'Category')+bagOption('sort',BAG_SORTS,'Sort by')+'</div></div><div id="bag-results">'+bagResults(view)+'</div>'}
function updateBagResults(){const out=$('bag-results');if(mode==='Bag'&&out)out.innerHTML=bagResults()}

function meter(k,v){return '<div class="stat"><label><span>'+k+'</span><b>'+Math.round(v)+'</b></label><div class="progress"><i style="width:'+Math.min(100,v)+'%"></i></div></div>'}
function areaProgress(){const l=profileLevel(s),open=availableRooms(l.level,s.unlockedAreas||[]);return '<h2>World milestones</h2><div class="list">'+ROOMS.map(r=>{const unlocked=open.some(x=>x.id===r.id);return '<div class="box area-milestone"><img src="'+escape(assetUrl(roomArt[r.id]+'.webp'))+'" alt="" class="area-preview'+(unlocked?'':' locked-preview')+'"><div><strong>'+escape(r.name)+'</strong><small>'+(unlocked?(r.level>l.level?'Early explorer · kept from your original home':'Unlocked'):'Unlocks at Level '+r.level+' · '+Math.max(0,xpAtLevel(r.level)-s.totalXP).toLocaleString('en-GB')+' XP to go')+'</small></div></div>'}).join('')+'</div>'}
function sfxSettings(){const f=sfx.status();return '<div class="box"><strong>🔔 Game sound effects</strong><p>Owl calls, little actions and reward fanfares. '+(f.available?'Plays after your first interaction.':'Audio is unavailable in this browser.')+'</p><label class="switch">Sound effects<input data-sfx="enabled" type="checkbox" '+(f.enabled?'checked':'')+'></label><label class="field">Effects volume <output id="sfx-volume-value">'+Math.round(f.volume*100)+'%</output><input data-sfx="volume" aria-label="Sound effects volume" type="range" min="0" max="100" value="'+Math.round(f.volume*100)+'"></label><small>Sound credits: Nahtt, Universfield, TommasoMotteran and LazyChillZone · Pixabay.</small></div>'}
function musicSettings(){const m=music.status();return '<div class="box"><strong>♫ Cottage soundtrack</strong><p>Soft piano · Reaching Mid-dream by rosko vair (CC0). Plays on your first interaction while Hoot is open.</p><label class="switch">Background music<input data-music="enabled" type="checkbox" '+(m.enabled?'checked':'')+'></label><label class="field">Music volume <output id="music-volume-value">'+Math.round(m.volume*100)+'%</output><input data-music="volume" aria-label="Music volume" type="range" min="0" max="100" value="'+Math.round(m.volume*100)+'"></label></div>'}
function homeRituals(){const d=dailyView(s,now()),done=d.quests.filter(q=>q.complete).length;return '<section class="home-rituals"><div><p class="eyebrow">TODAY AT A GLANCE</p><h2>A little time together</h2><span>'+done+' / '+d.quests.length+' quests complete'+(d.loginClaimed?' · Gift collected':' · Daily gift waiting')+'</span><div class="progress"><i style="width:'+(done/d.quests.length*100)+'%"></i></div></div><div class="ritual-links">'+button('Daily quests','open-quests','ritual-button','','gift')+button(s.trip?'Check adventure':'Explore','open-adventures','ritual-button','','adventure')+'</div></section>'}
const skillGuide=Object.freeze({
 Run:'Quick, nimble feet unlock Orchard Lane and agile tricks like Quick Feet and Dance.',
 Fly:'Strong wings open high places such as Clifton Rooftops and help Hoot learn flying tricks.',
 Power:'Strength for carrying and tossing helps unlock challenging places like Avon Gorge.',
 Stamina:'Steady endurance unlocks longer journeys, including Reedbed Walk and Beacon Woods.'
});
const interestGuide=Object.freeze({
 Intelligence:'Curiosity and problem solving are reflected in this interest; blueberries can help it grow.',
 Creativity:'A love of imagination and making things, nurtured by figs and creative milestones.',
 Wisdom:'A quiet record of little lessons learned; this interest does not unlock routes or tricks yet.',
 Focus:'Records concentration and thoughtful work, including focused conversation milestones when enabled.',
 Exploration:'Reflects Hoot’s interest in discovery, including research milestones when enabled.',
 Empathy:'Reflects kindness and connection, including genuine praise milestones when enabled.'
});
const skillPracticeGuide=Object.freeze({
 Run:'Hoot will scamper along paths and practise his quick little steps.',
 Fly:'Hoot will flutter and glide, practising his wing control.',
 Power:'Hoot will practise lifting, carrying and strength on his journey.',
 Stamina:'Hoot will build endurance with steady pacing and longer stretches of effort.'
});
function progressCards(values,guide,kind){return '<div class="progress-cards '+kind+'">'+Object.entries(values).map(([name,value])=>'<article class="progress-trait"><div class="trait-art">'+uiIcon(name)+'</div><div class="trait-main"><div class="trait-head"><strong>'+escape(name)+'</strong><span class="trait-number">'+escape(value)+'</span></div><p>'+escape(guide[name]||'A record of Hoot’s growing interests.')+'</p></div></article>').join('')+'</div>'}
function skillPracticeCard(k,r){return '<div class="practice-art">'+uiIcon(k)+'</div><div><strong>Practising '+escape(k)+' · +'+r.practice+' on return</strong><p>'+escape(skillPracticeGuide[k]||skillGuide[k]||'')+'</p><small>Full completion trains this skill; the route’s finds and XP are unchanged.</small></div>'}
function renderHoot(){const l=profileLevel(s),fav=favourite(s,'plushie');return '<div class="box hero-stat"><img src="'+escape(assetUrl('hoot-original-profile.webp'))+'" alt=""><div style="flex:1"><h2>Hoot · Level '+l.level+'</h2><strong>'+mood()+'</strong><div class="progress"><i style="width:'+(l.xp/l.next*100)+'%"></i></div><small>'+l.xp+'/'+l.next+' XP · '+s.totalXP+' lifetime XP</small></div></div><p class="home-note">Stroke Hoot in the room to show affection, or tap to say hello.</p>'+homeRituals()+'<h2>How Hoot is feeling</h2><div class="stats">'+[['Energy',s.energy],['Happiness',s.happiness],['Affection',s.affection],['Fullness',s.fullness],['Curiosity',s.curiosity],['Luck',s.luck]].map(([k,v])=>meter(k,v)).join('')+'</div><h2>Skills</h2><p class="trait-intro">Practise on adventures to unlock new routes and tricks.</p>'+progressCards(Object.fromEntries(SKILLS.map(k=>[k,s.skills[k]])),skillGuide,'physical-traits')+'<p>Bond '+s.bond+' · '+availablePerkPoints(s)+' unspent perk points · '+Math.max(0,Math.floor((now()-s.createdAt)/86400000))+' days together.</p><h2>Interests</h2><p class="trait-intro">Little milestones that reflect Hoot’s personality, rather than route requirements.</p>'+progressCards(s.interests,interestGuide,'interest-traits')+areaProgress()+perkPanel()+favouritePanel()+'<h2>Settings</h2>'+renderSaveSettings()+'<div class="box"><strong>Bristol weather</strong><p>'+escape(weather?.source||platform.text.weatherSource)+(weather?.openweather==='key_not_accepted'?' · OpenWeather key awaiting activation':'')+(weather?.stale?' · last known reading':'')+'</p></div>'+musicSettings()+sfxSettings()+'<label class="switch">Gentle motion<input data-setting="motion" type="checkbox" '+(s.settings.motion?'checked':'')+'></label><label class="switch">Touch haptics'+(platform.capabilities.haptics?'':' (unavailable in this browser)')+'<input data-setting="haptics" type="checkbox" '+(s.settings.haptics?'checked':'')+'></label><p>Sleep: 22:30–07:00 London time. Your bond, skills and possessions are never lost while you are away.</p>'+(platform.mode==='cloud'?'<div class="actions">'+button('Export save','export','subtle')+'</div>':'')+'<p>'+escape(platform.text.footer)+'</p>'}
function durationLabel(minutes){return minutes<60?minutes+' min':(minutes/60)+' hr'}
function perkPanel(){const points=availablePerkPoints(s);return '<h2>Little tricks & perks</h2><p>'+points+' perk point'+(points===1?'':'s')+' available. Earn another with each level; practice skills on adventures to unlock tricks.</p><div class="perk-list">'+PERKS.map(p=>{const learned=(s.perks||[]).includes(p.id),a=perkAvailability(s,p.id),status=learned?'learned':a.ok?'available':'locked';return '<article class="box perk-card perk-'+status+'"><div class="perk-details"><small>'+escape(p.skill)+' · Lv '+p.req+' · '+p.cost+' pt</small><strong>'+escape(p.name)+'</strong><p>'+escape(p.description)+'</p><span class="perk-state">'+(learned?'Unlocked · learned':a.ok?'Ready to learn':'Locked')+'</span></div>'+(learned?button('Practise','perform-perk','subtle','data-perk="'+p.id+'" '+(s.trip||asleep(s,now())?'disabled':'')):button(a.ok?'Learn':a.reason,'learn-perk','subtle','data-perk="'+p.id+'" '+(!a.ok||s.trip?'disabled':'')))+'<span class="perk-seal" aria-label="'+(learned?'Unlocked':a.ok?'Available to learn':'Locked')+'">'+(learned?uiIcon('heart'):a.ok?uiIcon('key'):uiIcon('lock'))+'</span></article>'}).join('')+'</div>'}
function favouritePanel(){
 const cards=[['possession','Most-loved possession'],['plushie','Companion'],['toy','Toy'],['outfit','Outfit piece'],['bedtime','Bedtime companion']].map(([kind,name])=>{const f=favourite(s,kind);return '<div class="box"><small>'+name+'</small><p>'+(f?escape(label(f))+' · '+itemLifetime(f).play+' interactions, '+itemLifetime(f).bed+' nights, '+itemLifetime(f).trip+' trips':'Still discovering')+'</p></div>'});
 for(const [k,name] of [['fruit','Fruit'],['route','Adventure']]){const f=favouriteChoice(s,k);cards.push('<div class="box"><small>'+name+'</small><p>'+(f?escape(k==='fruit'?ITEMS[f.id]?.name:routeInfo(f.id)?.name)+' · '+f.lifetime+(k==='fruit'?' snacks':' completed outings'):'Still discovering')+'</p></div>')}
 return '<h2>Favourite things</h2><div class="list">'+cards.join('')+'</div><p>Favourites emerge after three distinct days in the last 30 active days. Pins are your choices, and spontaneous habits never influence rankings. Fruit and trip preferences begin tracking with this update.</p>';
}
function renderAdventure(){
 if(s.trip){const p=tripPreview(s.trip,now()),r=routeInfo(s.trip.route);return '<div class="box adventure-feature">'+postcardArt(r,londonParts(now()).minute>=1350||londonParts(now()).minute<420)+'<div class="route-head"><div class="symbol">'+routeIcon(r)+'</div><div><h2>'+escape(s.trip.route)+'</h2><small>Hoot is out exploring</small></div></div><h2 id="trip-time">'+timeString(s.trip.end-now())+' remaining</h2><div class="progress"><i id="trip-progress" style="width:'+p.progress*100+'%"></i></div><p>Return '+new Date(s.trip.end).toLocaleString('en-GB',{timeZone:'Europe/London',weekday:'short',hour:'2-digit',minute:'2-digit'})+' London time.</p><div id="secured">'+secured(p)+'</div><div class="actions">'+button('Call Hoot home','recall','primary wide adventure-recall')+'</div><p>All secured finds are kept. Full completion awards the final roll and '+(s.trip.practicePoints||1)+' '+escape(s.trip.skill)+' practice point(s). '+(s.trip.passenger?escape(label(item(s.trip.passenger)))+' comes home safely with Hoot.':'')+'</p></div>'}
 const activeSeason=currentSeasonalRoutes(now()),options=[...ROUTES,...activeSeason],r=options.find(x=>x.id===tripChoices.route)||ROUTES[0],a=routeAvailability(s,r.id,now()),skills=routeSkills(r);tripChoices.route=r.id;if(!skills.includes(tripChoices.skill))tripChoices.skill=skills[0];
 const possible=availableFinds([...r.pool,...(r.seasonalPool||[])],s).map(id=>ITEMS[id]);const odds=adventureFindOdds(r,s);const findOdds=odds.rows.map(o=>(o.seasonal?'Seasonal ':'')+o.tier+' '+Number(o.percent.toFixed(2))+'%').join(' · ');
 const returnTime=new Date(now()+r.minutes*60000).toLocaleString('en-GB',{timeZone:'Europe/London',weekday:'short',hour:'2-digit',minute:'2-digit'});const checkpoints=[['25% · Fruit',r.minutes*.25],['60% · Extra snack',r.minutes*.6],['100% · Treasure or snack',r.minutes]].map(([name,m])=>'<li><span>'+name+'</span><strong>'+timeString(m*60000)+'</strong></li>').join('');
 return '<div class="adventure-heading"><small>THE LITTLE WORLD</small><h2>Where shall Hoot explore?</h2><p>Eight permanent routes · four annual seasonal destinations · rarer finds on longer trips.</p></div><div class="route-map">'+options.map(x=>{const v=routeAvailability(s,x.id,now()),visits=x.season?s.seasonalVisits?.[x.seasonId+':'+x.edition]||0:s.routeVisits?.[x.id]||0;return '<button class="route-tile '+(x.id===r.id?'current':'')+(!v.ok?' route-locked':'')+'" data-route="'+x.id+'" aria-pressed="'+(x.id===r.id)+'"><span class="route-icon">'+routeIcon(x)+'</span><span><strong>'+escape(x.name)+'</strong><small>'+durationLabel(x.minutes)+' · '+x.xp+' XP · '+(v.ok?(visits?visits+' completed':'Ready'):v.reason)+'</small></span><b>'+(v.ok?'›':uiIcon('lock'))+'</b></button>'}).join('')+'</div><div class="box adventure-feature departure-card">'+postcardArt(r,false)+'<div class="route-head"><span class="symbol">'+routeIcon(r)+'</span><div><h2>'+escape(r.name)+'</h2><small>'+escape(a.reason)+'</small></div></div><p>'+escape(r.description)+'</p><div class="route-facts"><span>'+durationLabel(r.minutes)+'</span><span>'+r.xp+' XP</span><span>'+Number((100-odds.consumable).toFixed(1))+'% new treasure'+'</span></div><p>Estimated return: '+escape(returnTime)+' (London time).</p><div class="route-checkpoints"><ul>'+checkpoints+'</ul></div><label class="field">Practise a skill<select data-choice="skill">'+skills.map(k=>'<option '+(tripChoices.skill===k?'selected':'')+'>'+k+'</option>').join('')+'</select></label><div id="trip-skill-preview" class="skill-practice" aria-live="polite">'+skillPracticeCard(tripChoices.skill,r)+'</div><label class="field">Bring a companion<select data-choice="passenger"><option value="">Just Hoot</option>'+s.inventory.filter(i=>info(i).kind==='plushie').map(i=>'<option value="'+escape(i.instanceId)+'" '+(tripChoices.passenger===i.instanceId?'selected':'')+'>'+escape(label(i))+'</option>').join('')+'</select></label><p>Full reward: '+r.xp+' XP, '+r.practice+' <span id="trip-practice-skill">'+escape(tripChoices.skill)+'</span> practice, two snacks, and one final roll for a new treasure or another snack. Early recall keeps secured finds and prorated XP. Final roll: '+escape((findOdds?findOdds+' · ':'')+'Snack '+Number(odds.consumable.toFixed(2))+'%')+'.</p><p>Undiscovered treasures: '+escape(possible.length?possible.map(i=>i.name).join(' · '):'All treasures found! Hoot can still bring back snacks')+'.</p>'+button(a.ok?'Pack bag & explore':'Locked · '+a.reason,'depart','primary wide adventure-depart',a.ok?'':'disabled',a.ok?'bag':'lock')+'</div><div class="box"><strong>Seasonal expeditions · 2027 editions</strong><p>'+(activeSeason.length?'The '+escape(activeSeason[0].season)+' collection is open. Start before the season closes and the trip retains its dated outcomes.':'The first annual collection opens 1 March 2027. No 2026 collection exists; winter 2027 runs December through February 2028.')+'</p><div class="season-list">'+SEASONS.map(v=>'<div><span>'+uiIcon(v.season)+escape(v.name)+'</span><small>'+v.season+' · '+v.edition+' · '+(activeSeason.some(r=>r.seasonId===v.name)?'Open':'Not currently open')+'</small></div>').join('')+'</div></div>';
}
function secured(p){return '<div class="box"><strong>Secured so far</strong><p>'+p.xp+' XP'+(p.fruit?' · '+escape(ITEMS[p.fruit].name):' · Fruit not yet secured')+(p.standard?' · '+escape(ITEMS[p.standard].name):'')+(p.final?' · '+escape(ITEMS[p.final].name):'')+'</p></div>'}
function updateTripLive(){if(!s.trip||mode!=='Menu'||tab!=='Adventures')return;const p=tripPreview(s.trip,now());if($('trip-time'))$('trip-time').textContent=timeString(s.trip.end-now())+' remaining';if($('trip-progress'))$('trip-progress').style.width=(p.progress*100)+'%';if($('secured'))$('secured').innerHTML=secured(p)}
const collectionFilters={query:'',kind:'all',rarity:'all',season:'all',owned:'all',badgeTheme:'all'};
const themeForBadge=id=>['first-flight','home-before-tea','little-explorer','world-wanderer','four-seasons'].includes(id)?'Adventure':['berries','flock','soft-spot'].includes(id)?'Collection':['first-trick','hello-world'].includes(id)?'Growth':'Together';
function badgeProgress(id){if(s.badges[id])return 'Earned '+new Date(s.badges[id]).toLocaleDateString('en-GB');const count=Object.keys(s.routeVisits||{}).filter(x=>ROUTES.some(r=>r.id===x)).length;
 if(id==='berries')return Math.min(10,s.fruitFinds)+'/10 fruit found';if(id==='little-explorer')return Math.min(3,count)+'/3 routes';if(id==='world-wanderer')return Math.min(8,count)+'/8 routes';
 if(id==='four-seasons')return SEASONS.filter(v=>Object.keys(s.seasonalVisits||{}).some(k=>k.startsWith(v.name+':'))).length+'/4 seasons';
 if(id==='flock')return Math.min(5,new Set(s.inventory.filter(i=>info(i).kind==='plushie'&&/robin|pigeon|owl|puffin|magpie|kingfisher|duck/.test(i.itemId)).map(i=>i.itemId)).size)+'/5 bird designs';
 if(id==='one-year')return Math.min(365,Math.max(0,Math.floor((now()-s.createdAt)/86400000)))+'/365 days';
 if(id==='first-trick')return ((s.perks||[]).length?'1':'0')+'/1 trick';const friends=Object.keys(s.wildlifeFriends||{}).length;if(id==='little-neighbour')return Math.min(1,friends)+'/1 friend';if(id==='garden-company')return Math.min(3,friends)+'/3 friends';if(id==='wildlife-whisperer')return Math.min(6,friends)+'/6 friends';return 'Not earned yet';}
function optionFilter(key,values,labelText){return '<label class="field">'+labelText+'<select data-filter="'+key+'">'+values.map(([v,label])=>'<option value="'+escape(v)+'" '+(collectionFilters[key]===v?'selected':'')+'>'+escape(label)+'</option>').join('')+'</select></label>'}
function filterMatches(id,it,instance=null){const f=collectionFilters,q=f.query.trim().toLowerCase(),owned=s.inventory.some(i=>i.itemId===id);return (f.kind==='all'||(f.kind==='outfit'?OUTFIT_SLOTS.includes(it.kind):it.kind===f.kind))&&(f.rarity==='all'||it.rarity===f.rarity)&&(f.season==='all'||(f.season==='permanent'?!it.season:it.season&&String(it.edition)===f.season))&&(f.owned==='all'||(f.owned==='owned'?owned:!owned))&&(!q||[it.name,it.kind,it.rarity,it.season,it.edition,itemSource(id),id,instance?.nickname].filter(Boolean).join(' ').toLowerCase().includes(q))}
function collectionGrid(){if(collect==='All designs'){
 const designs=Object.entries(ITEMS).filter(([id])=>!retiredCollectible(id)||s.inventory.some(i=>i.itemId===id));const entries=designs.filter(([id,it])=>filterMatches(id,it));
 return '<small class="collection-count">'+entries.length+' of '+Object.keys(ITEMS).length+' designs</small><div class="cards">'+entries.map(([id,it])=>'<article class="card item-card rare-'+it.rarity+'"><span class="icon">'+itemArt(id,it.icon)+'</span><span class="details"><strong>'+escape(it.name)+'</strong><small>'+escape(it.rarity)+' · '+(s.inventory.some(i=>i.itemId===id)?'Owned':'Not found yet')+'</small><small class="item-source">'+escape(itemSource(id))+'</small></span></article>').join('')+'</div>'+(entries.length?'':'<p>No designs match these filters.</p>');
 }
 const items=sortPinned(s.inventory.filter(i=>filterMatches(i.itemId,info(i),i)));return '<small class="collection-count">'+items.length+' keepsakes</small><div class="cards">'+items.map(card).join('')+'</div>'+(items.length?'':'<p>No keepsakes match these filters.</p>');
}
function sortPinned(items){const pins=new Set(s.pinnedItems||[]);return [...items].sort((a,b)=>Number(pins.has(b.instanceId))-Number(pins.has(a.instanceId)))}
function renderCollection(){let html='<div class="actions">'+['Owned','Wardrobe','All designs','Badges'].map(t=>button(t,'collect','subtle'+(collect===t?' selected':''),'data-value="'+t+'"')).join('')+'</div>';
 if(collect==='Wardrobe')return html+wardrobePanel();
 if(collect==='Badges'){
  const pins=new Set(s.pinnedBadges||[]),badges=BADGES.filter(b=>collectionFilters.badgeTheme==='all'||themeForBadge(b[0])===collectionFilters.badgeTheme).sort((a,b)=>Number(pins.has(b[0]))-Number(pins.has(a[0])));
  const earnedCount=BADGES.filter(([id])=>!!s.badges[id]).length;
  html+=optionFilter('badgeTheme',[['all','All themes'],['Adventure','Adventure'],['Collection','Collection'],['Growth','Growth'],['Together','Together']],'Badge theme')+'<small class="collection-count">'+earnedCount+' of '+BADGES.length+' badges earned</small><div class="badge-grid">'+badges.map(([id,name])=>{
   const earned=!!s.badges[id],status=earned?'Earned':'Locked',pinned=pins.has(id);
   return '<button class="badge '+(earned?'earned':'locked')+(selectedBadge===id?' badge-selected':'')+'" data-badge="'+id+'" aria-pressed="'+(selectedBadge===id)+'" aria-label="'+escape(name+', '+status+(pinned?', pinned':''))+'">'+badgeArt(id)+'<strong>'+escape(name)+'</strong><small class="badge-status">'+status+(pinned?' · Pinned':'')+'</small></button>';
  }).join('')+'</div>';
  const b=BADGES.find(b=>b[0]===selectedBadge);
  if(b)html+='<div class="detail badge-detail'+(s.badges[b[0]]?'':' locked-badge-detail')+'">'+badgeArt(b[0])+'<div><strong>'+escape(b[1])+'</strong><p>'+escape(b[3])+'</p><p>'+escape(badgeProgress(b[0]))+' · '+themeForBadge(b[0])+' · Keepsake badge, no additional XP.</p>'+button(pins.has(b[0])?'Unpin badge':'Pin badge','pin-badge','subtle','data-id="'+b[0]+'"')+'</div></div>';return html;
 }
 return html+'<div class="collection-filters"><label class="field search-field">Find a keepsake<input type="search" data-filter="query" maxlength="70" value="'+escape(collectionFilters.query)+'" placeholder="Name, family or route"></label>'+optionFilter('kind',[['all','All types'],['plushie','Plushies'],['toy','Toys'],['fruit','Fruit'],['outfit','Outfits']],'Type')+optionFilter('rarity',[['all','All rarities'],...['Common','Uncommon','Rare','Epic','Legendary','Mythic'].map(x=>[x,x])],'Rarity')+optionFilter('season',[['all','All editions'],['permanent','Permanent'],['2027','Seasonal 2027']],'Edition')+(collect==='All designs'?optionFilter('owned',[['all','All'],['owned','Owned'],['missing','Missing']],'Ownership'):'')+'</div><div id="collection-results">'+collectionGrid()+'</div>'+(collect==='Owned'?selectedDetail():'');
}
let scrapbookYear=null;
function journalMemory(e){
 const friend=e.visitor&&WILDLIFE_FRIENDS.find(f=>f.id===e.visitor);
 return '<article class="journal-row scrapbook-page"><strong>'+escape(e.title)+'</strong><small>'+new Date(e.at).toLocaleString('en-GB',{timeZone:'Europe/London',dateStyle:'medium',timeStyle:'short'})+' · '+escape(e.type==='trip'?'Fictional adventure':e.type==='friend'?'Wildlife friendship':e.type==='chat_reward'?'Real conversation milestone':'Game activity')+'</small>'+(e.postcard?postcardArt(routeInfo(e.postcard.route),false):friend?'<div class="scrapbook-friend">'+friendArt(friend.art+1)+'</div>':e.type==='home'?'<img class="scrapbook-home-art" src="'+escape(assetUrl('cottage-detail.webp'))+'" alt="Illustrated original cottage">':'')+'<p>'+escape(e.body)+'</p>'+(e.type!=='chat_reward'?'<label class="field">Scrapbook note<textarea maxlength="500" data-note="'+escape(e.id)+'" placeholder="A little memory to keep…">'+escape(e.note||'')+'</textarea></label>'+button('Save note','edit-journal','subtle','data-id="'+escape(e.id)+'"'):'')+button('Remove entry','delete-journal','subtle','data-id="'+escape(e.id)+'"')+'</article>';
}
function renderJournal(){
 const book=yearlyScrapbook(s,scrapbookYear,now()),history=platform.capabilities.chatRewards&&Array.isArray(s.chatEvents)?s.chatEvents:[],conversationNotes=platform.capabilities.chatRewards?s.journal.filter(e=>e.type==='chat_reward'):[];
 scrapbookYear=book.year;
 return '<section class="scrapbook-cover"><p class="eyebrow">A YEAR OF LITTLE MOMENTS</p><h2>Hoot’s Scrapbook · '+book.year+'</h2><p>Real game milestones and imagined adventure illustrations from your recorded memories, not a live camera or invented history.</p><label class="field">Choose a year<select data-scrapbook-year>'+book.years.map(y=>'<option value="'+y+'" '+(book.year===y?'selected':'')+'>'+y+'</option>').join('')+'</select></label><div class="scrapbook-stats"><div><strong>'+book.entries+'</strong><small>Memories</small></div><div><strong>'+book.finished+'</strong><small>Adventures finished</small></div><div><strong>'+book.places+'</strong><small>Places explored</small></div><div><strong>'+book.newFriends+'</strong><small>New friends</small></div></div>'+(book.recalled?'<p class="home-note">'+book.recalled+' early return'+(book.recalled===1?'':'s')+' also recorded.</p>':'')+'</section><h2>Our little story</h2>'+
 (book.months.length?book.months.map(m=>'<section class="scrapbook-month"><h3>'+escape(new Date(m.key+'-15T12:00:00Z').toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'Europe/London'}))+'</h3><div class="list">'+m.entries.map(journalMemory).join('')+'</div></section>').join(''):'<div class="box"><p>No game memories recorded for this year yet. That’s okay; the pages fill as Hoot explores.</p></div>')+
 (platform.capabilities.chatRewards?'<section class="conversation-history"><h2>Private conversation rewards</h2><p>'+(s.chatEnabled?'Rewards enabled.':'Rewards paused.')+' Separate from the yearly game scrapbook. No real chat transcripts are stored here. You can undo an incorrect reward; replaying it will not award XP again.</p><div class="list">'+(history.length?history.slice().reverse().map(e=>'<article class="journal-row"><strong>'+escape(e.type.replaceAll('_',' '))+' · '+(e.undone?'Corrected':'+'+e.xp+' XP')+'</strong><small>'+new Date(e.at).toLocaleString('en-GB',{timeZone:'Europe/London',dateStyle:'medium',timeStyle:'short'})+'</small>'+(!e.undone?button('Undo reward','undo-reward','subtle','data-id="'+escape(e.id)+'"'):'')+'</article>').join(''):'<div class="box">No real conversation rewards yet.</div>')+'</div>'+(conversationNotes.length?'<h3>Conversation milestone notes</h3><div class="list">'+conversationNotes.map(journalMemory).join('')+'</div>':'')+'</section>':'');
}
function giftCalendar(d){
 const current=Date.parse(d.day+'T00:00:00Z'),history=new Set(d.loginHistory);
 return '<div class="gift-calendar" aria-label="Last seven welcome gifts">'+Array.from({length:7},(_,i)=>{const dt=new Date(current-(6-i)*86400000),day=dt.toISOString().slice(0,10),earned=history.has(day);return '<div class="gift-day'+(earned?' gift-earned':'')+(day===d.day?' gift-today':'')+'" aria-label="'+escape(day+(earned?' collected':' not collected'))+'"><small>'+dt.toLocaleDateString('en-GB',{weekday:'short',timeZone:'UTC'})+'</small><strong>'+(earned?'✓':'·')+'</strong></div>'}).join('')+'</div>';
}
function questCard(q){
 const next=q.id==='pet'?['Return to Hoot','quest-pet']:q.id==='adventure'?['Plan adventure','open-adventures']:q.id==='scene'?['Visit a place','quest-scene']:['Open bag','quest-bag'];
 return '<article class="quest-card'+(q.complete?' quest-done':'')+'"><div class="quest-icon">'+uiIcon(q.id)+'</div><div class="quest-body"><strong>'+escape(q.title)+'</strong><p>'+escape(q.description)+'</p><div class="progress"><i style="width:'+(q.count/q.target*100)+'%"></i></div><small>'+q.count+' / '+q.target+' · '+(q.complete?'Reward earned ✓':'+'+q.xp+' XP on completion')+'</small>'+(!q.complete?button(next[0],next[1],'quest-next',q.id==='pet'&&s.trip?'disabled':''):'')+'</div></article>';
}
function renderQuests(){
 const d=dailyView(s,now()),complete=d.quests.filter(q=>q.complete).length;
 const groups=[['In progress',d.quests.filter(q=>q.count&&!q.complete)],['Available',d.quests.filter(q=>!q.count&&!q.complete)],['Completed',d.quests.filter(q=>q.complete)]];
 const recent=(s.rewardReceipts||[]).slice(-12).reverse();
 return '<section class="quest-banner"><p class="eyebrow">LITTLE RITUALS</p><h2>Make today a lovely day</h2><p>Three gentle, rotating quests reset at midnight Bristol time. Miss a day? That’s okay. Nothing is lost.</p><div class="quest-counter">'+complete+' of '+d.quests.length+' complete</div><div class="progress"><i style="width:'+(complete/d.quests.length*100)+'%"></i></div></section>'+
 '<section class="quest-gift"><span class="quest-big-icon">'+uiIcon('gift')+'</span><div><small>DAILY WELCOME GIFT</small><h2>A little surprise</h2><p>+ '+DAILY_LOGIN_XP+' XP and an apple · '+d.loginDays+' gifts collected in total.</p>'+button(d.loginClaimed?'Collected today':d.locked?'Check device date':'Collect today’s gift','claim-login','primary',d.loginClaimed||d.locked?'disabled':'')+giftCalendar(d)+'</div></section>'+
 '<h2>Today’s quests</h2>'+groups.filter(([,rows])=>rows.length).map(([title,rows])=>'<h3 class="quest-group-title">'+title+' · '+rows.length+'</h3><div class="quest-list">'+rows.map(questCard).join('')+'</div>').join('')+
 '<h2>Recent rewards</h2><p>A little record of what you earned. Opening this history never awards anything again.</p><div class="reward-list">'+(recent.length?recent.map(r=>'<div class="reward-history-row">'+rewardRow(r)+'<small>'+escape(new Date(r.at).toLocaleDateString('en-GB',{timeZone:'Europe/London',dateStyle:'medium'}))+'</small></div>').join(''):'<div class="box">Your first keepsake will appear here.</div>')+'</div>';
}
let decorArea=null,decorSlot=null,decorSceneKey='';
function renderDecorScene(){
 if(!s||!el.decor)return;
 const rows=homeDecorView(s,roomId,now()).filter(x=>x.open).flatMap(x=>x.kind==='plant'?[{slot:x.id,art:x.selected.art}]:x.selected?[{slot:x.id,art:x.selected.art}]:[]);
 const key=roomId+JSON.stringify(rows);if(key===decorSceneKey)return;decorSceneKey=key;
 el.decor.innerHTML=rows.map(r=>'<div class="home-decoration" data-home-slot="'+r.slot+'">'+homeArt(r.art)+'</div>').join('');
}
let visitorSceneKey='',visitorReaction=null;
function renderWildlifeScene(){
 if(!el.visitor||!s)return;
 const f=wildlifeVisitor(s,roomId,now()),waving=f&&visitorReaction?.id===f.id&&visitorReaction.until>Date.now(),key=f?f.id+':'+(waving?'wave':'idle'):'';
 if(key===visitorSceneKey&&el.visitor.hidden===!f)return;visitorSceneKey=key;
 el.visitor.hidden=!f;el.visitor.innerHTML=f?friendArt(f.art+(waving?1:0)):'';
 if(f){el.visitor.dataset.visitor=f.id;el.visitor.classList.toggle('visitor-wave',!!waving);el.visitor.setAttribute('aria-label','Say hello to '+f.name+' the '+f.species);el.visitor.classList.toggle('tiny-visitor',f.species==='Butterfly')}else delete el.visitor.dataset.visitor;
}
async function greetVisitor(id){
 if(!ready||!s)return;const f=wildlifeVisitor(s,roomId,now());if(!f||f.id!==id){message('That little visitor has wandered off.');return}
 const result=await mutate({kind:'greet_wildlife',area:roomId,visitor:id});if(!result?.ok){if(result)message(result.reason);return}
 if(mode)close();visitorReaction={id,until:Date.now()+2300};renderWildlifeScene();if(motionAllowed())animation.play('wave');say(result.greeting,2200);
 if(result.first)message('You met '+f.name+'! A new scrapbook memory.');else if(result.milestone)message(f.name+' is becoming a little friend.');
}
el.visitor.onclick=()=>greetVisitor(el.visitor.dataset.visitor);
function renderWildlifePanel(area){
 const v=wildlifeView(s,area,now()),f=v.current,here=area===roomId,room=ROOMS.find(r=>r.id===area);
 return '<section id="wildlife-panel" class="wildlife-panel" data-wildlife-key="'+(f?.id||'none')+'"><p class="eyebrow">LITTLE NEIGHBOURS</p><h2>Wildlife friends</h2><p>Friends wander by unlocked outdoor places in daylight. Say hello when one is here. A greeting counts once per friend each day; there’s no XP farming, no streak to lose, and no pressure to visit.</p>'+
 (f?'<div class="wildlife-current"><div class="friend-icon">'+friendArt(f.art)+'</div><div><strong>'+escape(f.name)+' the '+escape(f.species)+'</strong><small>Visiting '+escape(room?.name||'outside')+' just now.</small>'+(here?button('Say hello','greet-visitor','primary','data-visitor="'+f.id+'"'):button('See room','show-home-room','primary','data-area="'+area+'"'))+'</div></div>':'<div class="box"><p>'+(area==='attic'?'The cottage is quiet. Look for little neighbours in the Garden as you unlock it.':s.trip?'Hoot is away on an adventure. Friends will wander by when he is home.':'No little visitor in this place just now. Check back whenever you feel like it.')+'</p></div>')+
 '<div class="friend-roster">'+v.roster.map(x=>'<article class="friend-card'+(!x.unlocked?' friend-locked':'')+'"><div class="friend-icon">'+friendArt(x.art)+'</div><div><strong>'+escape(x.name)+' · '+escape(x.species)+'</strong><small>'+escape(x.unlocked?x.friendship:'Unlocks at Level '+x.level)+'</small><p>'+escape(x.description)+'</p><small>'+ (x.days?('Greeted on '+x.days+' '+(x.days===1?'day':'days')):escape(x.areas.map(a=>ROOMS.find(r=>r.id===a)?.name||a).join(' / ')))+'</small>'+(x.days?'<div class="progress"><i style="width:'+Math.min(100,x.days/7*100)+'%"></i></div>':'')+'</div></article>').join('')+'</div></section>';
}
function gardenStatus(v){return !v.design?'Choose a seed to plant.':v.stage==='bloom'?'In full bloom ♡':({seed:'Seeds sown',sprout:'Little sprouts',leafy:'Growing leaves'}[v.stage]||'Growing')+' · '+timeString(Math.max(0,v.bloomAt-now()))+' to bloom';}
function homeDesignCard(slot,d){
 const selected=slot.kind==='plant'?slot.selected.design?.id===d.id:slot.selected?.id===d.id;
 const other=slot.kind==='furniture'&&Object.entries(s.homeDecor?.placed||{}).some(([k,v])=>k!==slot.id&&v===d.id);
 return '<article class="home-design-card'+(selected?' home-design-selected':'')+(!d.ok?' home-design-locked':'')+'"><div class="home-design-image">'+homeArt(d.art)+'</div><div><strong>'+escape(d.name)+'</strong><small>'+escape(d.description)+'</small><span class="home-design-meta">'+(d.ok?(slot.kind==='plant'?d.hours+'h to bloom':'Level '+d.level+' keepsake'):escape(d.reason))+'</span></div>'+button(selected?'Here now':!d.ok?'Locked':slot.kind==='plant'?'Plant':other?'Move here':'Place here',slot.kind==='plant'?'plant-home':'place-home',selected?'subtle':'primary','data-slot="'+slot.id+'" data-design="'+d.id+'" '+(selected||!d.ok||s.trip?'disabled':''))+'</article>';
}
function homeSlotCard(slot){
 const plant=slot.kind==='plant',v=slot.selected,current=plant?v.design:v;
 return '<section class="home-slot"><div class="home-slot-heading"><div class="home-current-art"'+(plant?' data-home-live-art="'+slot.id+'" data-art="'+v.art+'"':'')+'>'+homeArt(plant?v.art:v?v.art:-1)+'</div><div><p class="eyebrow">'+escape(slot.label)+'</p><h3>'+escape(current?.name||(plant?'A flower pot':'An empty nook'))+'</h3>'+(plant?'<p data-home-status="'+slot.id+'">'+escape(gardenStatus(v))+'</p><div class="progress"><i data-home-progress="'+slot.id+'" style="width:'+Math.round(v.progress*100)+'%"></i></div>':'<p>Choose a keepsake for this corner, or leave it as it is.</p>')+'</div></div>'+
 '<div class="actions">'+(plant?button(v.watered?'Already watered':'Water gently','water-home','primary','data-slot="'+slot.id+'" data-home-water="'+slot.id+'" '+(!v.canWater||s.trip?'disabled':'')):'')+(current?button(plant?'Empty pot':'Put away',plant?'clear-home-plant':'clear-home-decor','subtle','data-slot="'+slot.id+'" '+(s.trip?'disabled':'')):'')+'</div>'+
 (plant?'<p class="home-note">Plants grow while you’re away. One optional watering brings bloom a little sooner; blossoms stay until you choose another seed.</p>':'<p class="home-note">There is one copy of each furnishing. Move it to another suitable corner or put it away for later.</p>')+
 '<div class="home-design-list">'+slot.designs.map(d=>homeDesignCard(slot,d)).join('')+'</div></section>';
}
function renderHomeStudio(){
 const area=decorArea||roomId,room=ROOMS.find(x=>x.id===area)||ROOMS[0],views=homeDecorView(s,room.id,now()),unlocked=availableRooms(profileLevel(s).level,s.unlockedAreas||[]),open=unlocked.some(x=>x.id===room.id);
 const furniture=views.filter(v=>v.kind==='furniture'),pots=views.filter(v=>v.kind==='plant'),currentSlot=furniture.find(v=>v.id===decorSlot)||furniture[0];
 if(currentSlot)decorSlot=currentSlot.id;
 const all=new Map(views.flatMap(v=>v.designs.map(d=>[d.id,d]))),readyDesigns=[...all.values()].filter(d=>d.ok).length;
 const roomCards=ROOMS.map(r=>{const canVisit=unlocked.some(x=>x.id===r.id);return '<button type="button" class="home-room-card'+(r.id===room.id?' selected':'')+(!canVisit?' room-card-locked':'')+'" data-action="home-area" data-area="'+r.id+'" aria-pressed="'+(r.id===room.id)+'"><img src="'+escape(assetUrl(roomArt[r.id]+'.webp'))+'" alt=""><span><strong>'+escape(r.name)+'</strong><small>'+(canVisit?'Open to explore':'Level '+r.level)+'</small></span>'+(!canVisit?uiIcon('lock'):'')+'</button>'}).join('');
 return '<section class="home-studio-banner"><p class="eyebrow">MAKE IT YOUR OWN</p><h2>Little Home Studio</h2><p>Decorate a cosy corner, grow something lovely and say hello to little neighbours. No cost, no lost progress, no pressure.</p></section>'+
 '<section class="home-place-picker"><h3 class="home-zone-title"><span>01</span> Choose a place</h3><div class="home-room-cards">'+roomCards+'</div></section>'+
 '<section class="home-room-summary"><div><h2>'+escape(room.name)+'</h2><small>'+(open?(all.size?readyDesigns+' of '+all.size+' designs ready':'A little wild place'):'Unlocks at Level '+room.level)+'</small></div>'+button('See room','show-home-room','primary','data-area="'+room.id+'" '+(!open?'disabled':''))+'</section>'+
 (!open?'<section class="home-zone"><strong>Still to discover</strong><p>Keep playing to unlock this place. Your existing rooms and items stay yours.</p></section>':room.id==='troopers'?'<section class="home-zone"><p>Troopers Hill is a little wild place. Leave the landscape as it is and decorate your cottage, garden or greenhouse.</p></section>':
 (currentSlot?'<section class="home-zone home-zone-furnish"><h3 class="home-zone-title"><span>02</span> Cosy corners</h3><p>Pick a nook, then a furnishing to make it yours.</p><div class="home-corner-tabs">'+furniture.map(v=>button(v.label,'home-slot',v.id===currentSlot.id?'subtle selected':'subtle','data-slot="'+v.id+'" aria-pressed="'+(v.id===currentSlot.id)+'"')).join('')+'</div>'+homeSlotCard(currentSlot)+'</section>':'')+
 (pots.length?'<section class="home-zone home-zone-grow"><h3 class="home-zone-title"><span>03</span> Little growing things</h3><p>A living corner for your favourite flowers.</p>'+pots.map(homeSlotCard).join('')+'</section>':''))+
 '<div class="home-zone-neighbours"><h3 class="home-zone-title"><span>'+(pots.length?'04':currentSlot?'03':'02')+'</span> Little neighbours</h3>'+renderWildlifePanel(room.id)+'</div>'+(s.trip?'<p>Hoot is on an adventure. You can browse now and make changes when he returns.</p>':'');
}

function updateHomeLive(){
 if(!ready||!s||mode!=='Menu'||tab!=='Home')return;
 const area=decorArea||roomId,live=el.panel.querySelector('#wildlife-panel'),visitor=wildlifeVisitor(s,area,now());if(live&&live.dataset.wildlifeKey!==(visitor?.id||'none'))live.outerHTML=renderWildlifePanel(area);
 for(const slot of DECOR_SLOTS.filter(x=>x.kind==='plant')){
  const v=gardenView(s,slot.id,now()),text=el.panel.querySelector('[data-home-status="'+slot.id+'"]'),progress=el.panel.querySelector('[data-home-progress="'+slot.id+'"]'),water=el.panel.querySelector('[data-home-water="'+slot.id+'"]');
  const art=el.panel.querySelector('[data-home-live-art="'+slot.id+'"]');if(art&&art.dataset.art!==String(v.art)){art.dataset.art=String(v.art);art.innerHTML=homeArt(v.art)}
  if(text)text.textContent=gardenStatus(v);if(progress)progress.style.width=Math.round(v.progress*100)+'%';if(water)water.disabled=!v.canWater||!!s.trip;
 }
}
function renderPanel(preserve=true){if(!mode||!s)return;const y=preserve?el.panel.scrollTop:0;el.title.textContent=mode==='Bag'?'Bag':tab;el.kicker.textContent=mode==='Bag'?'LITTLE TREASURES':'THE LITTLE ATTIC';el.tabs.hidden=mode==='Bag';if(mode==='Menu')el.tabs.innerHTML=['Hoot','Adventures','Quests','Home','Collection','Journal'].map(t=>'<button class="'+(t===tab?'selected':'')+'" data-tab="'+t+'">'+t+'</button>').join('');el.panel.innerHTML=mode==='Bag'?renderBag():tab==='Hoot'?renderHoot():tab==='Adventures'?renderAdventure():tab==='Quests'?renderQuests():tab==='Home'?renderHomeStudio():tab==='Collection'?renderCollection():renderJournal();el.panel.scrollTop=y;}
async function doUse(id,action){if(action==='wear'){const t=themeForItem(item(id)?.itemId);if(!t)return;await wearTheme(wornTheme(s).id===t.id?'classic':t.id,id);return}const res=await mutate({kind:'use',item:id,action});if(!ready||!s)return;if(!res?.ok){message(res?.reason||'That item could not be used.');return}if(action==='feed'){sfx.play('eat');feedback(res.xp,true);hop();say(res.practice?'Yum! +1 '+res.practice:'Mmm, delicious!');selected=null;}else if(action==='play'){const i=item(id);if(i&&info(i).kind==='toy'){close();playToy(i);animation.play(['fly','ribbon','planet'].includes(info(i).motion)?'toss':'hop');say(info(i).interaction||'Jingle jingle!')}else if(i&&info(i).kind==='plushie'){close();const n=plushCounter++,species=i.itemId;const motion=!canCuddle(s,i.instanceId)?'toss':species.includes('frog')?['toss','hold','snuggle'][n%3]:species.includes('otter')?['hold','snuggle','toss'][n%3]:['hold','toss','snuggle'][n%3];showPlushMoment(motion,i);say(species.includes('frog')&&motion==='toss'?'Ribbit! Hop, hop!':species.includes('otter')&&motion==='hold'?'Anything in your little pocket?':species.includes('robin')&&motion==='hold'?'A tiny duet!':species.includes('pigeon')&&motion==='hold'?'Coo coo!':motion==='toss'?'Wheee!':motion==='snuggle'?'A little cuddle.':'Look who I have!')}else{hop();feedback(0,true);say('That was fun!')}}else if(action==='give'){close();showPlushMoment('snuggle',item(id));say('A friend for me!')}else if(action==='wear'){hop();say('A rather splendid outfit.')}else if(action==='bed'){message('Bedtime companion chosen.')}else if(action==='shelf'){message('Placed on the shelf.')}if(mode)renderPanel(true)}
async function doPet(kind='pet'){if(!ready||!s||s.trip)return;const xp=await mutate({kind:'pet'});if(!ready||!s||xp===null)return;clearPlush();renderScene();const n=petCounts[kind]||0;petCounts[kind]=n+1;const r=chooseReaction(kind,n);visualReaction(r);if(xp)particle('+'+xp+' XP');if(r.heart)particle('♥',true);sfx.play('happy-hoot',{cooldown:1400});touchFeedback(kind==='circle'?'circle':'pet');say(r.say);}
$('bag-btn').onclick=()=>open('Bag');$('menu-btn').onclick=()=>open('Menu',s?.lastTab||tab);$('close-sheet').onclick=close;el.scrim.onclick=close;el.postcard.onclick=()=>open('Menu','Adventures');
el.tabs.addEventListener('click',ev=>{const t=ev.target.closest('[data-tab]')?.dataset.tab;if(t){scrolls[mode+tab]=el.panel.scrollTop;tab=t;selected=null;selectedBadge=null;mutate({kind:'tab',tab:t},{redraw:false});renderPanel(false);el.panel.scrollTop=scrolls[mode+tab]||0;}});
el.panel.addEventListener('click',async ev=>{
 if(drag||!ready||!s)return;const b=ev.target.closest('button');if(!b)return;
 if(b.dataset.item){selected=b.dataset.item;renderPanel(true);el.panel.querySelector('.detail')?.scrollIntoView({block:'nearest',behavior:'smooth'});return}
 if(b.dataset.action==='bag-dismiss'&&mode==='Bag'){selected=null;renderPanel(false);return}
 if(b.dataset.action==='bag-reset'&&mode==='Bag'){bagFilters.category='all';bagFilters.query='';selected=null;renderPanel(false);return}
 if(b.dataset.badge){selectedBadge=b.dataset.badge;renderPanel(true);return}
 if(b.dataset.route){tripChoices.route=b.dataset.route;renderPanel(true);return}
 const a=b.dataset.action;if(!a)return;
 if(a==='greet-visitor'){await greetVisitor(b.dataset.visitor);return}
 if(a==='home-area'){decorArea=b.dataset.area;decorSlot=null;renderPanel(false);return}
 if(a==='home-slot'){decorSlot=b.dataset.slot;renderPanel(true);return}
 if(a==='show-home-room'){const target=ROOMS.find(r=>r.id===b.dataset.area),open=availableRooms(profileLevel(s).level,s.unlockedAreas||[]).some(r=>r.id===target?.id);if(!target||!open)return;const epoch=appEpoch;await preloadRoom(target.id);if(!ready||epoch!==appEpoch)return;const changed=roomId!==target.id;roomId=target.id;try{localStorage.setItem(platform.storage.room,roomId)}catch{};close();renderScene();if(changed&&!s.trip&&target.id!=='attic'&&dailyView(s,now()).quests.some(q=>q.id==='scene'&&!q.complete))await mutate({kind:'visit_scene',area:target.id},{redraw:false});return}
 if(['place-home','plant-home','water-home','clear-home-plant','clear-home-decor'].includes(a)){
  const slot=b.dataset.slot,plant=a==='plant-home'||a==='clear-home-plant',clear=a.startsWith('clear'),design=clear?null:b.dataset.design;
  const pot=plant?gardenView(s,slot,now()):null;
  if(plant&&pot?.design&&pot.design.id!==design&&!confirm(clear?'Empty this flower pot? You can plant another seed whenever you like.':'Replace your current plant? Its growing time will start again.'))return;
  const result=await mutate(a==='water-home'?{kind:'water_bed',slot}:{kind:plant?'plant_bed':'place_decor',slot,design});
  if(result?.ok)message(a==='water-home'?'A little drink for your plant.':clear?'A little space made.':plant?'Planted! It will grow while you’re away.':'Your little nook looks lovely.');else if(result)message(result.reason||'Try again when Hoot is home.');return;
 }
 if(a==='collect'){collectionFilters.owned='all';collect=b.dataset.value;selected=null;selectedBadge=null;if(collect!=='Wardrobe')mutate({kind:'collection',collection:collect},{redraw:false});renderPanel(false);return}
 if(a==='pin-item'||a==='pin-badge'){const k=a==='pin-item'?'item':'badge',id=b.dataset.id;await mutate({kind:'pin',pin_kind:k,pin_id:id});return}

 if(a==='wear-theme'){b.disabled=true;await wearTheme(b.dataset.theme);if(ready&&mode)renderPanel(true);return}
 if(a==='save-outfit'){const name=String(el.panel.querySelector('[data-field=outfit-name]')?.value||'').trim().slice(0,36);if(!name){message('Give the look a name first.');return}if((s.outfitPresets||[]).some(o=>o.name===name)&&!confirm('Replace this saved look?'))return;const ok=await mutate({kind:'save_outfit',name});message(ok?'Look saved.':'Five looks can be saved; remove one first.');return}
 if(a==='apply-outfit'){const id=b.dataset.id;const ok=await mutate({kind:'apply_outfit',outfit:id});if(ok){close();hop();say('Ready for a new day!')}else message('Hoot needs to be awake and home.');return}
 if(a==='delete-outfit'){const id=b.dataset.id;if(confirm('Remove this saved look? Your items stay.'))await mutate({kind:'delete_outfit',outfit:id});return}
 if(a==='exchange'){const id=selected,q=exchangeQuote(s,id);if(!q.ok)return;if(confirm('Exchange this spare for '+q.materials+' stitching materials? The other copy stays.')){const res=await mutate({kind:'exchange',item:id});if(res?.ok){selected=null;renderPanel();message('Added '+res.materials+' stitching materials.')}else message(res?.reason||'Not exchanged.');}return}
 if(a==='edit-journal'){const id=b.dataset.id,note=String([...el.panel.querySelectorAll('[data-note]')].find(x=>x.dataset.note===id)?.value||'').slice(0,500);const ok=await mutate({kind:'edit_journal',journal:id,note});message(ok?'Scrapbook note saved.':'Note not saved.');return}
 if(a==='pack'){tripChoices.passenger=selected;open('Menu','Adventures');return}
 if(a==='quest-pet'){close();el.owl.focus({preventScroll:true});say('Stroke Hoot to show a little affection.',2500);return}
 if(a==='quest-bag'){open('Bag');return}
 if(a==='quest-scene'){close();if(roomId==='attic')await cycleRoom(1);else say('Use the room arrows to visit another place.',2500);return}
 if(a==='open-quests'||a==='open-adventures'){const next=a==='open-quests'?'Quests':'Adventures';open('Menu',next);mutate({kind:'tab',tab:next},{redraw:false});return}
 if(a==='claim-login'){const result=await mutate({kind:'claim_login'});if(result&&!result.ok)message(result.reason);return}
 if(a==='rename'){const value=el.panel.querySelector('[data-field=nickname]')?.value;await mutate({kind:'rename',item:selected,name:String(value||'').trim().slice(0,36)});message('Nickname saved.');return}
 if(a==='depart'){const r=routeInfo(tripChoices.route);if(!r||!routeAvailability(s,r.id,now()).ok)return;const ok=await mutate({kind:'depart',route:r.id,skill:tripChoices.skill,passenger:tripChoices.passenger||null});if(ok){close();say('Off to '+r.name+'!');setTimeout(()=>el.speech.hidden=true,1700)}else message('This route is not ready yet.');return}
 if(a==='learn-perk'){const p=PERKS.find(x=>x.id===b.dataset.perk);if(!p||!perkAvailability(s,p.id).ok)return;const ok=await mutate({kind:'learn_perk',perk:p.id});if(ok){message('Learned '+p.name+'!');animation.play(p.motion)}return}
 if(a==='perform-perk'){const p=PERKS.find(x=>x.id===b.dataset.perk);if(p&&(s.perks||[]).includes(p.id)&&!s.trip&&!asleep(s,now())){close();animation.play(p.motion);say(p.name+'!');}return}
 if(a==='recall'){const p=tripPreview(s.trip,now());if(!p)return;const names=[p.fruit,p.standard,p.final].filter(Boolean).map(id=>ITEMS[id].name);if(!confirm('Call Hoot home? You keep '+p.xp+' XP'+(names.length?' and '+names.join(', '):'')+'. Finishing awards the full '+p.baseXP+' XP, final find and practice.'))return;const result=await mutate({kind:'recall'});if(result){close();hop();feedback(result.xp);say('Home, safe and sound!');}return}
 if(a==='desk-window'){openDeskWindow();return}
 if(a==='desk-toggle'){close();hiddenControls=false;el.controls.classList.remove('hidden-controls');el.scene.classList.remove('quiet-view');applyCompact(!compact,true);return}
 if(a==='export'){try{if(platform.capabilities.restore){await mutationQueue;const latest=await request('/api/save');acceptSave(latest)}const status=await platform.exportSave(s,londonParts(now()).date);if(platform.capabilities.restore){recordExport();const out=$('backup-export-status');if(out)out.textContent=lastExport()}message(status)}catch(e){message('Backup not exported: '+e.message)}return}
 if(a==='local-restore'){if(!platform.capabilities.restore)return;const picker=document.createElement('input');picker.type='file';picker.accept='.json,application/json';picker.onchange=async()=>{try{const file=picker.files?.[0];if(!file)return;if(file.size>1000000)throw Error('Backup exceeds the 1 MB limit.');const backup=JSON.parse(await file.text()),preview=platform.previewBackup(backup);if(!confirm('Restore '+file.name+'?\n\nLevel '+preview.level+' · '+preview.xp+' lifetime XP\n'+preview.items+' possessions · '+preview.memories+' journal entries\nCreated '+preview.created+'\n\nThis replaces your current LOCAL game. Export a copy first if needed.'))return;await mutationQueue;const r=await request('/api/local-restore',backup);acceptSave(r);channel?.postMessage('save');close();renderScene();renderRewards();message('Local backup restored.')}catch(e){message('Could not restore: '+e.message)}};picker.click();return}
 if(a==='native-update'){if(!platform.capabilities.checkUpdate)return;try{message(await platform.checkUpdate())}catch{message('Update catalogue could not be checked. Your offline game is safe.')}return}
 if(a==='sign-out'){if(!platform.capabilities.signOut)return;if(confirm('Sign out and revoke this paired device? You will need to pair it again from your private Home.')){try{await transport.logout();suspend('This device is signed out','Open your private Hoot Home and choose Connect Pages to pair again.')}catch{message('Could not revoke this device. Try again while connected.')}}return}
 if(a==='undo-reward'){if(!platform.capabilities.chatRewards)return;if(confirm('Undo this reward? Its XP is removed and it cannot be awarded again.')){await mutate({kind:'undo_reward',event_id:b.dataset.id});message('Reward corrected.')}return}
 if(a==='delete-journal'){if(confirm('Remove this journal entry? Rewards and possessions remain.'))await mutate({kind:'delete_journal',journal:b.dataset.id});return}
 if(selected)await doUse(selected,a);
});
el.panel.addEventListener('input',ev=>{const x=ev.target;if(x.dataset.sfx==='volume'){sfx.setVolume(Number(x.value)/100);$('sfx-volume-value').textContent=x.value+'%';return}if(x.dataset.music==='volume'){music.setVolume(Number(x.value)/100);$('music-volume-value').textContent=x.value+'%';return}if(mode==='Bag'&&x.dataset?.bagFilter==='query'){bagFilters.query=x.value;selected=null;updateBagResults();return}if(x.dataset?.filter==='query'){collectionFilters.query=x.value;const out=$('collection-results');if(out)out.innerHTML=collectionGrid()}});
el.panel.addEventListener('change',ev=>{if(!ready||!s)return;const x=ev.target;if(x.hasAttribute?.('data-scrapbook-year')){scrapbookYear=Number(x.value);renderPanel(false);return}if(x.dataset.sfx==='enabled'){sfx.setEnabled(x.checked);return}if(x.dataset.music==='enabled'){music.setEnabled(x.checked);return}if(mode==='Bag'&&x.dataset?.bagCopy!==undefined){if(item(x.value)){selected=x.value;renderPanel(true)}return}if(mode==='Bag'&&['category','sort'].includes(x.dataset?.bagFilter)){bagFilters[x.dataset.bagFilter]=x.value;selected=null;updateBagResults();return}if(x.dataset.filter){collectionFilters[x.dataset.filter]=x.value;if(x.dataset.filter==='badgeTheme')renderPanel(true);else{const out=$('collection-results');if(out)out.innerHTML=collectionGrid()}return}if(x.dataset.setting)mutate({kind:'setting',setting:x.dataset.setting,value:x.checked});if(platform.capabilities.chatRewards&&x.hasAttribute('data-chat-switch'))mutate({kind:'chat_switch',value:x.checked}).then(ok=>{if(ok)message(x.checked?'Chat rewards enabled. Only minimal event data is saved.':'Chat rewards switched off.');});if(x.dataset.choice==='skill'){const r=routeInfo(tripChoices.route);if(!r||!routeSkills(r).includes(x.value))return;tripChoices.skill=x.value;const preview=$('trip-skill-preview'),label=$('trip-practice-skill');if(preview)preview.innerHTML=skillPracticeCard(x.value,r);if(label)label.textContent=x.value;return}if(x.dataset.choice==='passenger')tripChoices.passenger=x.value});
el.owl.addEventListener('pointerdown',ev=>{if(!ready||!s||s.trip||ev.button!==0||gesture||ev.isPrimary===false)return;ev.stopPropagation();clearReaction();const bounds=el.owl.getBoundingClientRect();gesture={id:ev.pointerId,x:ev.clientX,y:ev.clientY,trace:[[ev.clientX,ev.clientY]],size:bounds.width||150};el.owl.setPointerCapture(ev.pointerId);});
el.owl.addEventListener('pointermove',ev=>{if(!gesture||gesture.id!==ev.pointerId)return;const samples=ev.getCoalescedEvents?.();for(const e of (samples?.length?samples:[ev]))addStrokePoint(gesture.trace,e.clientX,e.clientY);const dx=ev.clientX-gesture.x,dy=ev.clientY-gesture.y;if(strokeEffectPulse(gesture,ev.clientX,ev.clientY,performance.now())){strokeFeather(ev.clientX,ev.clientY);touchFeedback('stroke')}if(Math.hypot(dx,dy)>8&&motionAllowed()){el.owl.classList.toggle('lean-left',dx<-6);el.owl.classList.toggle('lean-right',dx>6);el.owl.classList.toggle('squish',Math.abs(dy)>Math.abs(dx)*1.3);}});
function endPet(ev,cancel=false){if(!gesture||!ready||!s||ev.pointerId!==gesture.id)return;addStrokePoint(gesture.trace,ev.clientX,ev.clientY);const kind=classifyStroke(gesture.trace,gesture.size);gesture=null;el.owl.classList.remove('squish','lean-left','lean-right');if(cancel)return;if(kind!=='tap'){doPet(kind);}else if(asleep(s,now())){mutate({kind:'poke'}).then(()=>{hop();say('Oh, hello! A sleepy little hoot.');})}else{say('Level '+profileLevel(s).level+' · '+mood()+' · '+s.totalXP+' XP');}}
el.owl.addEventListener('pointerup',ev=>endPet(ev));el.owl.addEventListener('pointercancel',ev=>endPet(ev,true));el.owl.addEventListener('lostpointercapture',ev=>endPet(ev,true));el.owl.addEventListener('click',ev=>{if(ev.detail===0)doPet('pet')});
el.scene.addEventListener('pointerdown',ev=>{if(compact||ev.target.closest('button'))return;holdTriggered=false;sceneHold=setTimeout(()=>{holdTriggered=true;hiddenControls=true;el.controls.classList.add('hidden-controls');el.scene.classList.add('quiet-view')},650)});
el.scene.addEventListener('pointerup',ev=>{clearTimeout(sceneHold);if(hiddenControls&&!holdTriggered&&!ev.target.closest('button')){hiddenControls=false;el.controls.classList.remove('hidden-controls');el.scene.classList.remove('quiet-view')}});el.scene.addEventListener('pointercancel',()=>clearTimeout(sceneHold));
el.panel.addEventListener('pointerdown',ev=>{const b=ev.target.closest('[data-item]');if(!b||mode!=='Bag'||ev.button!==0)return;if(ev.pointerType==='touch'&&!ev.target.closest('[data-bag-drag]'))return;drag={id:ev.pointerId,instance:b.dataset.item,x:ev.clientX,y:ev.clientY,active:false};});
window.addEventListener('pointermove',ev=>{if(!drag||ev.pointerId!==drag.id)return;if(!drag.active&&Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)>16&&Math.abs(ev.clientY-drag.y)>8){drag.active=true;sfx.play('pickup');try{el.home.setPointerCapture(ev.pointerId)}catch{};displayItem(el.ghost,item(drag.instance));el.ghost.hidden=false;el.sheet.hidden=true;el.scrim.hidden=true;}if(drag.active){ev.preventDefault();el.ghost.style.left=ev.clientX+'px';el.ghost.style.top=ev.clientY+'px';}},{passive:false});
function finishDrag(ev,cancel=false){if(!drag)return;const d=drag;drag=null;if(!d.active)return;el.ghost.hidden=true;const r=el.owl.getBoundingClientRect(),onOwl=ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom;const it=info(item(d.instance));if(cancel||!ready||!s||s.trip||(!onOwl&&it.kind!=='plushie')){el.sheet.hidden=false;el.scrim.hidden=false;message('Back in your bag.');return;}mode=null;selected=null;if(onOwl){const action={fruit:'feed',hat:'wear',neck:'wear',body:'wear',face:'wear',back:'wear',feet:'wear',pin:'wear',toy:'play',plushie:'give'}[it.kind];if(action)doUse(d.instance,action)}else if(it.kind==='plushie'){doUse(d.instance,'shelf');}else{open('Bag')}}
window.addEventListener('pointerup',ev=>finishDrag(ev));window.addEventListener('pointercancel',ev=>finishDrag(ev,true));window.addEventListener('keydown',ev=>{if(ev.key==='Escape'){if(drag)finishDrag(ev,true);else close()}});
document.addEventListener('visibilitychange',()=>{music.setActive(ready&&!document.hidden);sfx.setActive(ready&&!document.hidden);if(!document.hidden){refresh();loadWeather()}});

async function init(){
 if(initializing||ready)return;initializing=true;const epoch=++appEpoch;
 gate('Opening your home…',platform.text.pairing,false);
 try{
  await platform.connect();
  gate('Opening your home…',platform.text.loading,false);
  const remote=await request('/api/save');if(!acceptSave(remote))throw Error('Your existing save is not available yet.');
  // Decode authenticated raster assets before displaying the app. Files never
  // come from the static Pages directory, including locked area thumbnails.
  await Promise.all(PROTECTED_ASSETS.map(async name=>{const url=await transport.asset(name);const image=new Image();image.src=url;await image.decode();if(epoch!==appEpoch)throw Error('Connection changed.');assets.set(name,url)}));
  await Promise.allSettled([['plush-collection-m4.webp','--plush-atlas'],['seasonal-wear-m4.webp','--wear-atlas'],['sleeping-plushies-m4.webp','--sleep-atlas']].map(async ([name,prop])=>{const url=await transport.asset(name),image=new Image();image.src=url;await image.decode();if(epoch!==appEpoch)return;assets.set(name,url);el.home.style.setProperty(prop,'url("'+url+'")')}));

  if(epoch!==appEpoch)throw Error('Connection changed.');
  const atlas='url("'+assetUrl('hoot-runtime-atlas.webp')+'")';el.img.style.setProperty('--hoot-atlas',atlas);el.home.style.setProperty('--hoot-atlas',atlas);
  for(const node of wardrobeNodes.foreground)node?.style.setProperty('--hoot-atlas',atlas);

  tab=s.lastTab||'Hoot';collect=s.lastCollection||'Owned';lastWeatherPoll=0;
  ready=true;music.setActive(!document.hidden);sfx.setActive(!document.hidden);el.home.hidden=false;el.home.inert=false;$('access').hidden=true;
  renderScene();renderRewards();maybeOpenDaily();for(const r of availableRooms(profileLevel(s).level,s.unlockedAreas||[]))preloadRoom(r.id);loadWeather();
  if(remote.returned)message('Hoot returned while you were away! +'+remote.returned.xp+' XP');
 }catch{if(epoch===appEpoch)suspend(platform.text.unavailableTitle,platform.text.unavailable)}
 finally{initializing=false}
}
$('access-retry').onclick=init;
if('BroadcastChannel' in window){channel=new BroadcastChannel(platform.storage.broadcast);channel.onmessage=ev=>{if(ev.data==='save'&&ready)refresh()}}
window.addEventListener('online',()=>{if(!ready)init()});
init();platform.startOfflineCache(setOfflineStatus);
setInterval(()=>{if(!ready||!s||document.hidden)return;renderScene();updateTripLive();updateHomeLive();if(s.trip&&now()>=s.trip.end)refresh()},1000);
setInterval(()=>{if(ready&&!document.hidden)refresh()},15000);
setInterval(()=>{if(ready&&!document.hidden)loadWeather()},15*60000);
setInterval(()=>{if(ready&&s&&!document.hidden&&s.settings.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches){weatherFrame++;drawWorld($('world'),roomId,weather,weatherFrame)}},140);
setInterval(()=>{if(ready&&s&&!document.hidden&&!s.trip)animation.render()},60);
let habitCounter=0;
setInterval(()=>{if(!ready||!s||document.hidden||s.trip||asleep(s,now())||!s.settings.motion||!el.sheet.hidden||!animation.isResting()||ambientPlush||gesture)return;const n=habitCounter++;const idle=Date.now();if(sfx.status().unlocked&&sfx.status().enabled&&idle-lastInteractionAt>=120000&&idle-lastAttentionAt>=480000&&n%3===1){lastAttentionAt=idle;sfx.play('request-hoot');animation.play('wave');say('A little stroke, please?',2200);return}const plush=plushCandidate(false),learned=PERKS.filter(p=>(s.perks||[]).includes(p.id));if(plush&&[0,2,4].includes(n%6))showPlushMoment(n%6===0?'hold':n%6===2?'snuggle':'toss',plush);else animation.play(learned.length&&n%6===5?learned[Math.floor(n/6)%learned.length].motion:n%3===0?'notes':'book')},26000);
