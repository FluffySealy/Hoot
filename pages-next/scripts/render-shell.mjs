// The HTML skeleton is common to every target. Only these six explicit slots vary.
// No build-time rewrites of application logic.
const WEATHER_ORIGIN='https://hoot-home-api.developmentconnor.workers.dev/public/weather';
const UPDATE_ORIGIN='https://raw.githubusercontent.com/FluffySealy/Hoot/m4.5-local-beta/pages-next/beta-local/release/updates.json';
const icon='<link rel="icon" href="./icon.svg"><link rel="apple-touch-icon" href="./icon-192.png">';
const pwaHead='<link rel="manifest" href="./manifest.webmanifest">'+icon+'<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">';
export function renderShell(template,{target,apiOrigin,fixture=false,nativeUpdateEnabled=false}={}){
 if(!['cloud','pwa','native'].includes(target))throw Error('Unknown shell target');
 const cloud=target==='cloud',pwa=target==='pwa';
 if(cloud&&(!apiOrigin||new URL(apiOrigin).origin!==apiOrigin||!apiOrigin.startsWith('https://')))throw Error('Invalid cloud backend origin.');
 if(!cloud&&apiOrigin)throw Error('Local shell cannot configure a cloud backend.');
 const fields={
  HOOT_CONNECT_POLICY:cloud?'connect-src '+apiOrigin+" 'self'":pwa?"connect-src 'self' "+WEATHER_ORIGIN+"; worker-src 'self'; manifest-src 'self'":"connect-src 'self' "+WEATHER_ORIGIN+(nativeUpdateEnabled?' '+UPDATE_ORIGIN:''),
  HOOT_TITLE:cloud?'Hoot’s Home':'Hoot · Local Beta',
  HOOT_HEAD_EXTRAS:cloud?'':pwa?pwaHead:icon,
  HOOT_BANNER:fixture?'<div style="padding:8px;background:#ac4d22;color:white;text-align:center">CI FIXTURE — placeholder art only; not a game release.</div>':'',
  HOOT_ACCESS_MESSAGE:cloud?'Checking this browser’s private device pairing.':'Opening local device storage.',
  HOOT_ACCESS_NOTE:cloud?'Only a paired device can open your private save and artwork. To pair a new browser, open your existing private Hoot Home and use <strong>Connect Pages</strong>.':'Your local beta is independent of your private cloud home. No account required.'
 };
 for(const [key,value] of Object.entries(fields)){const token='__'+key+'__';if(template.split(token).length!==2)throw Error('Expected one shell slot '+key);template=template.replace(token,value)}
 if(/__HOOT_[A-Z_]+__/.test(template))throw Error('Unfilled shell slot.');
 return template;
}
