// A deliberate main-branch release marker pins every file below pages-next.
// It authorizes exactly the tested frontend/Worker pair, never a PR/fork.
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
export function verifyMarker(marker,tree,ref){
 if(ref!=='refs/heads/main'||!marker||marker.schema!==1||!['DEPLOY-HOOT','VERIFY-HOOT'].includes(marker.worker)||marker.pages!=='PUBLISH-HOOT'||!/^\d+\.\d+\.\d+(?:-beta\.\d+)?$/.test(marker.version||'')||!/^[0-9a-f]{40}$/.test(tree)||marker.reviewedTree!==tree)throw Error('No explicit release for this exact main source tree.');
 return marker.version;
}
if(process.argv[1]&&process.argv[1].endsWith('check-reviewed-release.mjs')){
 try{const marker=JSON.parse(await readFile(new URL('../../.github/hoot-release.json',import.meta.url),'utf8'));const tree=execFileSync('git',['rev-parse','HEAD:pages-next'],{encoding:'utf8'}).trim();console.log(verifyMarker(marker,tree,process.env.GITHUB_REF))}
 catch(e){console.error(e.message);process.exitCode=1}
}
