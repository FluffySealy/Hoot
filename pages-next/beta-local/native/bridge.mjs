// Native backup is explicit. The export is a temporary cache file, then the OS
// share/save dialog lets the person keep it outside the application's sandbox.
import {Filesystem,Directory,Encoding} from '@capacitor/filesystem';
import {Share} from '@capacitor/share';
import {Haptics,ImpactStyle} from '@capacitor/haptics';
export async function exportNativeBackup(backup,day){
 const name='hoot-save-'+day+'-'+Date.now()+'.json';
 const result=await Filesystem.writeFile({path:name,data:JSON.stringify(backup,null,2),directory:Directory.Cache,encoding:Encoding.UTF8});
 await Share.share({title:'Keep your Hoot save',text:'Keep this backup somewhere outside Hoot before uninstalling or changing phone.',files:[result.uri],dialogTitle:'Save Hoot backup'});
 return true;
}

export async function nativeHaptic(kind){try{await Haptics.impact({style:kind==='circle'?ImpactStyle.Medium:ImpactStyle.Light});return true}catch{return false}}
