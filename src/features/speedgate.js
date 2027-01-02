// 3.87: the speed check (speedcheck.js, dist/bundle/speed.js) loads only when it's switched on or asked for.
// Imported first by index.js: when it's on, it has to wrap timers and events before anything else starts.
import { VERSION } from '../settings/defaults.js';

export const speedCheckOn = () => { try { return localStorage.getItem('lrt-speedcheck') === '1'; } catch { return false; } };
/** Beside the built file (dist/bundle/), with the version so an update is never mixed with an old copy. */
const SPEED = './speed.js?v=' + VERSION;   // by name: written inside import(), the bundler would take it for a pattern
export const loadSpeed = () => import(SPEED);

if (speedCheckOn()) {
    try { await loadSpeed(); } catch (e) { console.warn('[Yggdrasil] speed check could not load', e); }
}
