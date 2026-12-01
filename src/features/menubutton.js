// "One button" menu (Layout → Menu, saved per device). SillyTavern's bar of
// icons is put away and a round button sits in the top-right corner. It opens
// a list of the menus, each with its icon and name: a small card on wide
// screens, a full-screen list of large rows on phones. Picking one clicks
// SillyTavern's own icon, so its panels open and close exactly as before
// (centred on wide screens, full pages with Back on phones).

import { toggleYggdrasil } from './rail.js';
import { iconHtml, runShortcut } from './shortcuts.js';
import { store } from '../settings/store.js';

let btn = null, list = null;

const on = () => document.documentElement.classList.contains('lrt-on') && document.documentElement.classList.contains('lrt-menu-button');
const drawers = () => [...document.querySelectorAll('#top-settings-holder > .drawer')]
    .filter(d => d.id !== 'lrt-quick' && d.querySelector('.drawer-toggle') && getComputedStyle(d).display !== 'none');

function labelOf(drawer) {
    const el = drawer.querySelector('.drawer-toggle [title], .drawer-toggle[title]');
    return el?.getAttribute('title') || drawer.id.replace(/-button$|Holder$/, '').replace(/[-_]/g, ' ');
}
function iconOf(drawer) {
    const icon = drawer.querySelector('.drawer-icon');
    return icon ? [...icon.classList].filter(c => /^fa-/.test(c)).join(' ') : 'fa-solid fa-circle';
}

function ensure() {
    if (btn) return;
    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'lrt-mbtn';
    btn.title = 'Menu';
    btn.setAttribute('aria-label', 'Menu');
    btn.setAttribute('aria-haspopup', 'menu');
    btn.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
    btn.addEventListener('click', e => { e.stopPropagation(); list.hidden ? open() : close(); });
    list = document.createElement('div');
    list.id = 'lrt-mlist';
    list.className = 'lrt-ui';
    list.hidden = true;
    list.setAttribute('role', 'menu');
    // SillyTavern closes its panels on a press outside them; the list counts as inside
    for (const ev of ['mousedown', 'touchstart']) list.addEventListener(ev, e => e.stopPropagation(), { passive: true });
    list.addEventListener('click', e => {
        const item = e.target.closest('.lrt-mlist-item');
        if (!item) return;
        e.stopPropagation();
        close();
        if (item.dataset.drawer === 'yggdrasil') { toggleYggdrasil(); return; }
        if (item.dataset.sc) { runShortcut(Number(item.dataset.sc), store().ui?.shortcuts); return; }   // 3.62: your extension buttons
        const d = document.getElementById(item.dataset.drawer);
        const open = d?.querySelector('.drawer-content.openDrawer');
        // already open: leave it; otherwise open it through SillyTavern's icon
        if (!open) setTimeout(() => d?.querySelector('.drawer-toggle')?.click(), 0);
    });
    document.body.append(btn, list);
    document.addEventListener('click', e => { if (!list.hidden && !list.contains(e.target) && e.target !== btn) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !list.hidden) { e.stopPropagation(); close(); btn.focus(); } }, true);
}

function render() {
    const rows = drawers().map(d => {
        const isOpen = !!d.querySelector('.drawer-content.openDrawer');
        return `<button type="button" class="lrt-mlist-item${isOpen ? ' is-open' : ''}" role="menuitem" data-drawer="${d.id}">
            <i class="${iconOf(d)}" aria-hidden="true"></i><span>${labelOf(d).replace(/[<>&"]/g, '')}</span></button>`;
    });
    (store().ui?.shortcuts || []).forEach((sc, i) => {
        if (sc.kind === 'ygg') return;   // 3.70: the menu has its own Yggdrasil entry, below
        const name = (sc.kind === 'settings' ? `${sc.label} settings` : sc.label).replace(/[<>&"]/g, '');
        rows.push(`<button type="button" class="lrt-mlist-item lrt-mlist-sc" role="menuitem" data-sc="${i}">${iconHtml(sc.set, sc.name, sc.fa || 'puzzle-piece').replace('drawer-icon', 'lrt-mlist-ic')}<span>${name}</span></button>`);
    });
    rows.push('<button type="button" class="lrt-mlist-item" role="menuitem" data-drawer="yggdrasil"><i class="fa-solid fa-tree" aria-hidden="true"></i><span>Yggdrasil</span></button>');
    list.innerHTML = `<div class="lrt-mlist-head"><span>Menu</span><button type="button" class="lrt-mlist-close" aria-label="Close menu"><i class="fa-solid fa-xmark"></i></button></div><div class="lrt-mlist-rows">${rows.join('')}</div>`;
    list.querySelector('.lrt-mlist-close').addEventListener('click', e => { e.stopPropagation(); close(); });
}

function open() {
    // a panel that is open closes first, so the list is not hidden behind it
    const panel = document.querySelector('#top-settings-holder .drawer-content.openDrawer:not(.pinnedOpen)');
    if (panel) panel.closest('.drawer')?.querySelector('.drawer-toggle')?.click();
    render();
    list.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    list.querySelector('.lrt-mlist-item')?.focus({ preventScroll: true });
}
function close() {
    if (!list || list.hidden) return;
    list.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
}

/** Show or hide the button for the current menu mode. */
export function updateMenuButton() {
    ensure();
    btn.hidden = !on();
    if (!on()) close();
    dock();
}

// 3.62: on phones the button sits at the end of the chat bar (Top Info Bar), so no strip of
// screen is kept for it (Phone → Layout → Menu button in the chat bar)
const phone = window.matchMedia('(max-width: 1000px)');
let docked = false, dockWatch = null;
function dock() {
    const bar = document.getElementById('extensionTopBar');
    const want = on() && phone.matches && !!bar && document.documentElement.classList.contains('lrt-ph-dockmenu');
    if (want && btn.parentElement !== bar) bar.prepend(btn);   // first, so it never wraps out of sight
    if (!want && btn.parentElement !== document.body) document.body.append(btn);
    docked = want;
    document.documentElement.classList.toggle('lrt-mbtn-docked', want);
    if (!dockWatch) {
        dockWatch = true;
        phone.addEventListener?.('change', dock);
        // the chat bar is added by its extension after us
        let n = 0; const t = setInterval(() => { if (document.getElementById('extensionTopBar') || ++n > 20) { clearInterval(t); dock(); } }, 500);
    }
}
