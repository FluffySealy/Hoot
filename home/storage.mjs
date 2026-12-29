import {initial,validateSave} from './simulation.mjs';
const DB_NAME='hoot-home-v1';
export async function openStore(){
 let db;
 try{db=await new Promise((resolve,reject)=>{const r=indexedDB.open(DB_NAME,1);r.onupgradeneeded=()=>r.result.createObjectStore('saves');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error('Save database is blocked'));});}
 catch(e){throw new Error('Local save storage is unavailable. Open this page in a browser that allows IndexedDB.');}
 function transact(fn){return new Promise((resolve,reject)=>{const tx=db.transaction('saves','readwrite'),store=tx.objectStore('saves'),get=store.get('home');let result,state;get.onsuccess=()=>{try{state=get.result?validateSave(get.result):initial();result=fn(state);if(result&&result.replacement){state=validateSave(result.replacement);result={restored:true};}store.put(state,'home');}catch(e){tx.abort();reject(e);}};tx.oncomplete=()=>resolve({state,result});tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Save transaction aborted'));});}
 return {transact};
}
