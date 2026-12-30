// The app fetches only a public, non-personal release notice after a user asks.
// The owner artwork and signed APK are never published in this public repo.
const CATALOG='https://raw.githubusercontent.com/FluffySealy/Hoot/m4.5-local-beta/pages-next/beta-local/release/updates.json';
function parts(version){
 const m=/^(\d+)\.(\d+)\.(\d+)(?:-beta\.(\d+))?$/.exec(version);if(!m)throw Error('Invalid release version');
 return m.slice(1,4).map(Number).concat(m[4]==null?Number.MAX_SAFE_INTEGER:Number(m[4]));
}
export function isNewer(candidate,current){const a=parts(candidate),b=parts(current);for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]>b[i];return false;}
export function validateNotice(data){
 if(!data||data.schema!==1||data.channel!=='beta')throw Error('Unsupported update channel.');
 const r=data.developerAndroid;if(r==null)return null;
 if(!r||r.appId!=='com.hoot.developerbeta'||r.delivery!=='private-owner'||typeof r.version!=='string'||!/^([a-f0-9]{40})$/.test(r.commit)||!Number.isInteger(r.saveSchema)||r.saveSchema!==1||!/^[a-f0-9]{64}$/.test(r.sha256))throw Error('Incompatible release notice.');
 parts(r.version);return r;
}
export async function checkOwnerUpdate(current,{fetcher=fetch}={}){
 const response=await fetcher(CATALOG,{cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
 if(!response.ok)throw Error('Release catalogue unavailable.');
 const r=validateNotice(await response.json());if(!r)return 'No approved Android beta has been announced yet.';
 if(!isNewer(r.version,current))return 'This is the latest announced developer beta.';
 return 'Developer Android beta '+r.version+' is available. Ask Hoot for the signed update file; install it over this app, without uninstalling.';
}
