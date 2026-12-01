// 3.23.1: keeping the browser's copy of Yggdrasil in step with the files on disk.
// Stylesheets carry the version in their address (?v=3.23.1), so a new release is never drawn with
// an old cached sheet. Scripts can't be re-addressed that way (they import each other by plain
// path), so at start-up the installed manifest is read fresh and compared with the version these
// scripts were written for. When they differ, the browser is running cached scripts from an older
// release: every Yggdrasil file it has loaded is fetched again past the cache, and a reload is offered.

import { VERSION } from '../settings/defaults.js';

export const EXT_ROOT = new URL('../../', import.meta.url).href;

/** The address of one of the extension's files, with the version on the end. */
export const assetUrl = path => `${EXT_ROOT}${path}?v=${encodeURIComponent(VERSION)}`;

const TRIED = 'lrt-refresh-tried';

export async function checkFresh() {
    let installed = '';
    try {
        const r = await fetch(EXT_ROOT + 'manifest.json', { cache: 'no-store' });
        installed = r.ok ? String((await r.json()).version || '') : '';
    } catch { return; }
    if (!installed || installed === VERSION) { try { sessionStorage.removeItem(TRIED); } catch { /* private mode */ } return; }
    console.warn(`[Yggdrasil] ${installed} is installed, but the browser is running cached scripts from ${VERSION}`);
    let tried = '';
    try { tried = sessionStorage.getItem(TRIED) || ''; } catch { /* private mode */ }
    const { Popup } = SillyTavern.getContext();
    if (tried === installed) {
        // a reload didn't take: only a hard refresh (or clearing the site's cached files) will
        toastr.warning(`Yggdrasil ${installed} is installed, but this browser is still running ${VERSION}. Hard-refresh the page (Ctrl+Shift+R; on a phone, clear the site's cached files) to finish the update.`, 'Yggdrasil', { timeOut: 0, extendedTimeOut: 0, closeButton: true });
        return;
    }
    // fetch every Yggdrasil file this page loaded again, past the cache, so the reload gets the new ones
    const urls = new Set(performance.getEntriesByType('resource').map(e => e.name.split('?')[0]).filter(u => u.startsWith(EXT_ROOT)));
    urls.add(EXT_ROOT + 'index.js');
    await Promise.allSettled([...urls].map(u => fetch(u, { cache: 'reload' })));
    try { sessionStorage.setItem(TRIED, installed); } catch { /* private mode */ }
    const ok = await Popup.show.confirm('Yggdrasil was updated', `Version ${installed} is installed, but this page is still running ${VERSION} from the browser's cache. Reload now to finish the update?`);
    if (ok) location.reload();
}
