// Deterministic dependency-free bundle of the reviewed Hoot core + gateway.
// The private source is NOT accessed by this script. It uses code-only files.
import {readFile,writeFile} from 'node:fs/promises';
async function moduleSource(file,expectedImports=[]){
 let text=await readFile(file,'utf8');const imports=text.match(/^import[^\n]*$/gm)||[];
 if(JSON.stringify(imports)!==JSON.stringify(expectedImports))throw Error('Unexpected imports in '+file);
 for(const item of imports)text=text.replace(item,'');
 // The selected modules use only named const/function exports and the core's
 // default worker. Fail closed if a new export style isn't supported.
 text=text.replace(/^export default createWorker\(\);\s*$/m,'');
 const names=[...text.matchAll(/^export (?:async )?(?:const|function) ([a-zA-Z_$][\w$]*)/gm)].map(x=>x[1]);
 text=text.replace(/^export (?=(?:async )?(?:const|function) )/gm,'');
 if(/^\s*(?:import|export)\s/m.test(text))throw Error('Unsupported ES module form in '+file);
 return {text,names};
}
const sim=await moduleSource('core/client/simulation.mjs');
const actions=await moduleSource('core/client/actions.mjs',["import * as Sim from './simulation.mjs';"]);
const core=await moduleSource('core/worker/index.mjs',["import * as Sim from '../client/simulation.mjs';","import * as Actions from '../client/actions.mjs';"]);
const gateway=await moduleSource('worker/gateway.mjs');
const wrap=(name,m)=>'const '+name+'=(()=>{\n'+m.text+'\nreturn Object.freeze({'+m.names.join(',')+'});\n})();\n';
const bundle='// Hoot authenticated API – generated from reviewed code-only sources. No runtime secrets or assets.\n'+wrap('Sim',sim)+wrap('Actions',actions)+wrap('Core',core)+wrap('Gateway',gateway)+'export default Gateway.createGateway({core:Core.createWorker(),validateSave:Sim.validateSave});\n';
if(/chatgpt\.site|humanelatch|appgprj_|postconnor|@outlook\.com|fk_[a-f0-9]{32}|data:image\//i.test(bundle.replaceAll('https://hoot-offline-home.humanelatch6.chatgpt.site','[approved-public-pwa]')))throw Error('Private material detected in bundle.');
await writeFile('worker/bundle.mjs',bundle);
console.log('Self-contained Worker generated: '+Buffer.byteLength(bundle)+' bytes.');
