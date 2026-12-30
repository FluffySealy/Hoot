// Run after cap add/sync. Pinned generated platforms; never permit remote WebView or OS cloud backup.
import {readFile,writeFile} from 'node:fs/promises';
const mode=process.argv[2],pkg=JSON.parse(await readFile('www/release.json','utf8'));
if(!['ci-fixture','owner-local','owner-skeleton'].includes(mode))throw Error('Specify package mode.');
if(pkg.audience!==(mode==='owner-local'?'owner-private':'ci-fixture')||pkg.target!=='native-bundle')throw Error('Wrong package audience');
const expected=mode==='ci-fixture'?'com.hoot.localbeta.fixture':'com.hoot.developerbeta';
const config=JSON.parse(await readFile('capacitor.config.json','utf8'));if(config.appId!==expected||config.server?.url||config.server?.allowNavigation)throw Error('Wrong native isolation or remote server');
const manifest='android/app/src/main/AndroidManifest.xml',gradle='android/app/build.gradle';
let xml=await readFile(manifest,'utf8');if(!xml.includes('android:allowBackup="true"')&&!xml.includes('android:allowBackup="false"'))throw Error('Unexpected application manifest');
xml=xml.replace('android:allowBackup="true"','android:allowBackup="false" android:usesCleartextTraffic="false"');
await writeFile(manifest,xml);
let g=await readFile(gradle,'utf8');const parts=/^(\d+)\.(\d+)\.(\d+)(?:-beta\.(\d+))?$/.exec(pkg.version);if(!parts)throw Error('Native version requires numeric semver and optional beta number');
const [,ma,mi,pa,beta='99']=parts;if([mi,pa,beta].some(x=>+x>99)||+ma>1999)throw Error('Version component out of range');
const code=+ma*1_000_000+ +mi*10_000+ +pa*100+ +beta;
g=g.replace(/versionCode \d+/, 'versionCode '+code).replace(/versionName "[^"]+"/,'versionName "'+pkg.version+'"');
if(!g.includes('versionCode '+code)||!g.includes('versionName "'+pkg.version+'"'))throw Error('Android version not applied');
await writeFile(gradle,g);
