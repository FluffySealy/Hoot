import {test} from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
test('reviewed frontend contains precisely the canonical simulation, not a divergent game engine',async()=>{
 const core=await readFile(new URL('../core/client/simulation.mjs',import.meta.url));
 const frontend=await readFile(new URL('../frontend-reviewed/simulation.mjs',import.meta.url));
 assert.deepEqual(frontend,core,'Change canonical simulation first and regenerate the reviewed frontend.');
});
