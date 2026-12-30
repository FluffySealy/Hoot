// Native-specific capabilities are composed here, not patched into the renderer.
import {createLocalPlatform} from './local-platform.mjs';
import {exportNativeBackup,nativeHaptic} from './native-bridge.mjs';
import {checkOwnerUpdate} from './updates.mjs';
import {RELEASE} from './release-info.mjs';
export function createPlatform(){
 const android=globalThis.Capacitor?.getPlatform?.()==='android';
 return createLocalPlatform({
  native:true,haptic:nativeHaptic,hapticsAvailable:true,saveExport:async(backup,day)=>{await exportNativeBackup(backup,day);return 'Keep the exported backup outside Hoot, especially before reinstalling.';},
  checkUpdate:RELEASE.nativeUpdateEnabled&&android?()=>checkOwnerUpdate(RELEASE.version):null
 });
}
