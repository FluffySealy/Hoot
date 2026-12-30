// Copy the exact current, reviewed simulation and game worker into core/
// only after authorization; no user save, artwork or private configuration.
import {createWorker} from '../core/worker/index.mjs';
import {validateSave} from '../core/client/simulation.mjs';
import {createGateway} from './gateway.mjs';
export default createGateway({core:createWorker(),validateSave});
