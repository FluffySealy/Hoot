// A browser save export has no network dependency.
export async function downloadSave(value,day){
 const file=new Blob([JSON.stringify(value,null,2)],{type:'application/json'}),url=URL.createObjectURL(file),link=document.createElement('a');
 link.href=url;link.download='hoot-save-'+day+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
 return 'Save exported. Keep the file outside Hoot.';
}
