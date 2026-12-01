// Pin a panel. A pinned panel stays open while you chat: clicking elsewhere
// or opening another panel no longer closes it, and the chat moves aside to
// make room (desktop widths). This uses SillyTavern's own pin mechanism
// (the pinnedOpen class its click-outside and drawer code already skip).
// The character list, AI settings and World Info have SillyTavern pin
// checkboxes of their own; for those the tab simply works that checkbox, so
// SillyTavern remembers it as usual. One panel is pinned at a time.

import { railOn } from '../settings/device.js';
import { layout, store } from '../settings/store.js';
import { save } from '../st.js';

const NATIVE = {
    'right-nav-panel': 'rm_button_panel_pin',
    'left-nav-panel': 'lm_button_panel_pin',
    'WorldInfo': 'WI_panel_pin',
};
const PUSH_MIN = 1001;   // below this a pinned panel sits over the chat
let btn = null;
let target = null;

const drawers = () => [...document.querySelectorAll('#top-settings-holder .drawer-content[id]')];
const iconOf = d => d.closest('.drawer')?.querySelector('.drawer-icon');

function ensureButton() {
    if (btn) return btn;
    btn = document.createElement('div');
    btn.id = 'lrt-pin';
    btn.className = 'fa-solid fa-thumbtack';
    btn.setAttribute('role', 'button');
    btn.tabIndex = 0;
    // SillyTavern closes panels on mousedown outside them; this tab counts as inside
    btn.addEventListener('mousedown', e => e.stopPropagation());
    btn.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
    btn.addEventListener('click', e => { e.stopPropagation(); if (target) setPin(target, !target.classList.contains('pinnedOpen')); });
    btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click(); } });
    document.body.appendChild(btn);
    return btn;
}

export function setPin(drawer, on) {
    if (!drawer) return;
    if (on) for (const d of drawers()) if (d !== drawer && d.classList.contains('pinnedOpen')) setPin(d, false);
    const nat = document.getElementById(NATIVE[drawer.id] || '');
    if (nat) {
        if (nat.checked !== on) nat.click();   // SillyTavern sets the classes and remembers it
    } else {
        drawer.classList.toggle('pinnedOpen', on);
        iconOf(drawer)?.classList.toggle('drawerPinnedOpen', on);
        const l = layout();
        if (on) l.pin = drawer.id; else if (l.pin === drawer.id) l.pin = '';
        save();
    }
    updatePins();
}

// put back the pin you left last time (the three native ones SillyTavern restores itself)
export function restorePin() {
    if (!railOn()) return;   // pins belong to panels beside the rail
    const id = layout().pin;
    const d = id && !NATIVE[id] && document.getElementById(id);
    if (!d) return;
    d.classList.add('pinnedOpen');
    iconOf(d)?.classList.add('drawerPinnedOpen');
}

// The tab beside the open panel, and the room the chat leaves for a pinned one.
export function updatePins(sheet = null, rect = null, side = 'left') {
    const root = document.documentElement;
    const on = store().enabled;
    const pinned = on && railOn() ? document.querySelector('#top-settings-holder .drawer-content.pinnedOpen.openDrawer') : null;
    const push = !!pinned && innerWidth >= PUSH_MIN && layout().pinPush !== false;
    root.classList.toggle('lrt-pinned', push);
    if (push) root.style.setProperty('--lrt-pin-w', Math.round(pinned.getBoundingClientRect().width) + 'px');
    else root.style.removeProperty('--lrt-pin-w');

    const b = ensureButton();
    target = sheet;
    if (!on || !sheet || !rect || !railOn()) { b.classList.remove('is-on'); return; }
    const isPinned = sheet.classList.contains('pinnedOpen');
    b.classList.add('is-on');
    b.classList.toggle('is-pinned', isPinned);
    b.title = isPinned ? 'Unpin this panel' : 'Pin this panel open beside the chat';
    b.style.top = (rect.top + 64) + 'px';   // below the chat's top bar
    b.style.left = (side === 'right' ? rect.left - 36 : rect.right + 6) + 'px';
}
