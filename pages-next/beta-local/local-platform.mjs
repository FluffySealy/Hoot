// Local adapters share game data and receipt semantics but never request owner cloud routes.
import {createLocalTransport,makeBackup,validateBackup} from './local-game.mjs';
import {profileLevel} from './simulation.mjs';
import {downloadSave} from './browser-export.mjs';
import {RELEASE} from './release-info.mjs';
import {makeLocalWeatherReader} from './local-weather.mjs';
import {browserHaptic} from './hoot-motion.mjs';
export function watchOfflineCache(onStatus,{serviceWorker=globalThis.navigator?.serviceWorker}={}){
 if(!serviceWorker){onStatus('Offline shell caching is unavailable in this browser. Local saves still work.');return;}
 serviceWorker.register('./sw.js',{scope:'./'}).then(reg=>{
  const check=()=>{if(reg.waiting)onStatus('Update ready. Close all beta windows and reopen when convenient.');else if(reg.active)onStatus('Offline shell: ready on this device.');};
  const watch=()=>{const w=reg.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='redundant'&&!reg.active)onStatus('Offline cache failed integrity check. Open again when online.');else check()});check();};
  reg.addEventListener('updatefound',watch);watch();return serviceWorker.ready;
 }).then(reg=>onStatus(reg.waiting?'Update ready. Close all beta windows and reopen when convenient.':'Offline shell: ready on this device.')).catch(()=>onStatus('Offline shell could not be cached. Keep the app available until retrying.'));
}
export function createLocalPlatform({transport=createLocalTransport(),versionInfo=RELEASE,native=false,saveExport=downloadSave,checkUpdate=null,offlineCache=watchOfflineCache,readWeather=makeLocalWeatherReader(),haptic=browserHaptic,hapticsAvailable=typeof globalThis.navigator?.vibrate==='function'}={}){
 return Object.freeze({
  mode:'local',readWeather,haptic,capabilities:Object.freeze({chatRewards:false,restore:true,desktopCompanion:!native,signOut:false,haptics:hapticsAvailable,checkUpdate:typeof checkUpdate==='function'}),transport,versionInfo,
  storage:Object.freeze({room:'hoot-local-beta-room',unpack:'hoot-local-beta-unpack',broadcast:'hoot-home-local-beta-v1'}),
  text:Object.freeze({
   pairing:'Opening local device storage.',loading:'Loading local artwork and your device save.',
   unavailableTitle:'Local storage unavailable',unavailable:'This device could not open its local save. Try again without clearing browser data.',
   safe:'Your local save is not intentionally changed. Check device storage.',refreshFailure:'Local storage did not respond. Try again without clearing data.',
   reconnect:'Open local storage before making changes.',saveUnavailable:'Local save unavailable.',saveMissing:'Local save not found.',
   notConfirmed:'Local save did not confirm the change: ',mutationFailure:'The change was not confirmed. Reopen local storage to see your latest saved progress.',
   weatherUnavailable:'Bristol · offline weather',weatherSource:'Live Bristol weather when available; offline fallback',footer:'No ChatGPT connection or cloud save. Only public Bristol weather is fetched when online.'
  }),
  connect:()=>transport.reconnect(),exportSave:async(state,day)=>saveExport(makeBackup(state),day),
  previewBackup:backup=>{const state=validateBackup(backup);return {level:profileLevel(state).level,xp:state.totalXP,items:state.inventory.length,memories:state.journal.length,created:new Date(state.createdAt).toLocaleDateString('en-GB')}},
  checkUpdate,initialOfflineStatus:native?'Offline shell: bundled on this device.':'Offline cache: preparing…',
  startOfflineCache:onStatus=>native?onStatus('Offline shell: bundled on this device.'):offlineCache(onStatus)
 });
}
export const createPlatform=createLocalPlatform;
