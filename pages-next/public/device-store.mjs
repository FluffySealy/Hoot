// Non-exportable private key is persisted in IndexedDB as a CryptoKey.
// Other same-origin apps are still in the same browser trust boundary.
const DB='hoot-paired-device-v1';
export async function openDeviceStore(){
 const db=await new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('credentials');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Device store blocked.'))});
 function tx(mode,fn){return new Promise((resolve,reject)=>{const t=db.transaction('credentials',mode),r=fn(t.objectStore('credentials'));t.oncomplete=()=>resolve(r.result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error('Device store aborted.'))})}
 return {get:()=>tx('readonly',s=>s.get('device')),set:v=>tx('readwrite',s=>s.put(v,'device')),clear:()=>tx('readwrite',s=>s.delete('device'))};
}
