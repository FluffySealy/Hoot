// Authenticated cloud adapter; never initializes or falls back to a local save.
import {createPagesTransport} from './pages-transport.mjs';
import {API_ORIGIN} from './backend-config.mjs';
import {downloadSave} from './browser-export.mjs';
import {browserHaptic} from './hoot-motion.mjs';
export function createPlatform({transport=createPagesTransport(API_ORIGIN),location=globalThis.location,saveExport=downloadSave}={}){
 return Object.freeze({
  mode:'cloud',haptic:browserHaptic,readWeather:async()=>{const r=await transport.request('/api/weather',{method:'GET'});if(!r.ok)throw Error('Weather unavailable');return r.json()},capabilities:Object.freeze({chatRewards:true,restore:false,desktopCompanion:true,signOut:true,haptics:typeof globalThis.navigator?.vibrate==='function',checkUpdate:false}),transport,
  storage:Object.freeze({room:'hoot-room',unpack:'hoot-unpack',broadcast:'hoot-home-pages-v1'}),
  text:Object.freeze({
   pairing:'Checking this browser’s private device pairing.',loading:'Retrieving your existing cloud save and protected artwork.',
   unavailableTitle:'Connect to your private Hoot',unavailable:'This device is not paired, is offline, or the shared save is not ready. Try again or pair it once from your existing private Home.',
   safe:'Your private save is safe. Reconnect to resume.',refreshFailure:'Your shared save is safe. Reconnect this paired browser to continue.',
   reconnect:'Reconnect before making changes.',saveUnavailable:'Cloud save unavailable.',saveMissing:'Cloud save not found.',
   notConfirmed:'Cloud save did not confirm the change: ',mutationFailure:'The change was not confirmed. Reconnect to see your latest saved progress.',
   weatherUnavailable:'Bristol · weather unavailable',weatherSource:'Checking live weather',footer:'The separate chat lab is always test-only.'
  }),
  connect:()=>location?.hash?.includes('code=')?transport.exchange():transport.reconnect(),
  exportSave:(state,day)=>saveExport(state,day),
  startOfflineCache:()=>{},initialOfflineStatus:'',versionInfo:null
 });
}
