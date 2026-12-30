// Fetch only the game-specific asset from the owner's already-published
// standalone game. Validate the exact reviewed digest; never fetch originals.
import {writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {SFX_BANK_SHA256} from '../frontend-reviewed/sfx-cues.mjs';
const out=process.argv[2];if(!out)throw Error('Specify a temporary asset path.');
const url='https://hoot-offline-home.humanelatch6.chatgpt.site/assets/sfx-bank.mp3';
const response=await fetch(url,{redirect:'error',credentials:'omit',signal:AbortSignal.timeout(30_000)});
if(!response.ok)throw Error('Reviewed game sound asset unavailable.');
const data=Buffer.from(await response.arrayBuffer());if(data.length>2_000_000||createHash('sha256').update(data).digest('hex')!==SFX_BANK_SHA256)throw Error('Reviewed game sound asset digest mismatch.');
await writeFile(out,data);console.log('Verified integrated Hoot game sound bank.');
