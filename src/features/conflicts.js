// Other full themes restyle the same rail and win on specificity; say so.

import { store } from '../settings/store.js';

export const sheetLoaded = part => [...document.querySelectorAll('link[rel="stylesheet"], style')]
    .some(n => !n.disabled && (n.getAttribute('href') || n.dataset?.source || '').includes(part));
export const CONFLICTS = [
    [() => document.body.classList.contains('yodayo-tavern'), 'Yodayo Tavern Theme'],
    [() => sheetLoaded('SillyTavern-MoonlitEchoesTheme/style.css'), 'Moonlit Echoes'],
];
export function checkConflicts(toast = false) {
    if (!store().enabled) { $('#lrt-conflict').prop('hidden', true); return; }
    const on = CONFLICTS.filter(([test]) => { try { return test(); } catch { return false; } }).map(([, name]) => name);
    const msg = on.length
        ? `${on.join(' and ')} ${on.length > 1 ? 'are' : 'is'} also switched on. ${on.length > 1 ? 'They restyle' : 'It restyles'} the same rail, chat and menus, so parts of Yggdrasil (like the rail's green and gold) won't show. Turn ${on.length > 1 ? 'them' : 'it'} off in ${on.length > 1 ? 'their' : 'its'} own settings or in Manage Extensions.`
        : '';
    $('#lrt-conflict').text(msg).prop('hidden', !on.length);
    // 3.23.1: at start-up this is a pop-up, once per browser session for the same set of themes
    if (toast && on.length) {
        const key = 'lrt-conflict-told', what = on.join('|');
        let told = '';
        try { told = sessionStorage.getItem(key) || ''; } catch { /* private mode */ }
        if (told === what) return;
        try { sessionStorage.setItem(key, what); } catch { /* private mode */ }
        const { Popup } = SillyTavern.getContext();
        if (Popup?.show?.text) Popup.show.text('Another theme is switched on', msg);
        else toastr.warning(msg, 'Yggdrasil', { timeOut: 12000 });
    }
}

