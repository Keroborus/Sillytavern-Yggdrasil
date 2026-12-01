// The rail: side and hiding (tab + shortcut), the Yggdrasil button, the wand entry.

import { railOn } from '../settings/device.js';
import { updatePortrait } from './portrait.js';
import { layout, store } from '../settings/store.js';
import { toggleCustomize } from '../panel/customize.js';

// ------------------------------------------------- rail: side and hiding ---
export const LAYOUT_CLASSES = ['lrt-rail-left', 'lrt-rail-right', 'lrt-rail-top', 'lrt-rail-bottom', 'lrt-rail-h', 'lrt-rail-always', 'lrt-rail-hover', 'lrt-rail-toggle', 'lrt-rail-flip', 'lrt-chat-left', 'lrt-chat-right'];
export let railFlip = false; // the shortcut flips the rail's normal state for this session
export function isRailFlipped() { return railFlip; }
export function resetRailFlip() { railFlip = false; }
export function flipRail() {
    railFlip = !railFlip;
    document.documentElement.classList.toggle('lrt-rail-flip', railFlip);
    ensureRailTab();
    setTimeout(updatePortrait, 260);
}
export function ensureRailTab() {
    let tab = document.getElementById('lrt-rail-tab');
    if (!tab) {
        tab = document.createElement('div');
        tab.id = 'lrt-rail-tab';
        tab.setAttribute('role', 'button');
        tab.tabIndex = 0;
        tab.addEventListener('click', e => { e.stopPropagation(); flipRail(); });
        tab.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flipRail(); } });
        document.body.appendChild(tab);
    }
    const arrow = { left: 'fa-chevron-right', right: 'fa-chevron-left', top: 'fa-chevron-down', bottom: 'fa-chevron-up' };
    tab.className = 'fa-solid ' + (arrow[layout().railSide] || arrow.left);
    tab.title = `Show the menu rail (${layout().railKey || 'no shortcut'})`;
}
export function keyMatch(e, combo) {
    const parts = String(combo || '').split('+').map(x => x.trim().toLowerCase()).filter(Boolean);
    if (!parts.length) return false;
    const key = parts.pop();
    const want = { alt: parts.includes('alt'), ctrl: parts.includes('ctrl'), shift: parts.includes('shift'), meta: parts.includes('meta') || parts.includes('cmd') };
    if (e.altKey !== want.alt || e.ctrlKey !== want.ctrl || e.shiftKey !== want.shift || e.metaKey !== want.meta) return false;
    const code = (e.code || '').toLowerCase();
    return (e.key || '').toLowerCase() === key || code === 'key' + key || code === 'digit' + key;
}
export function comboFromEvent(e) {
    if (['Alt', 'Control', 'Shift', 'Meta', 'AltGraph'].includes(e.key)) return null;
    const mods = [];
    if (e.ctrlKey) mods.push('Ctrl'); if (e.altKey) mods.push('Alt'); if (e.shiftKey) mods.push('Shift'); if (e.metaKey) mods.push('Meta');
    let k = /^Key[A-Z]$/.test(e.code) ? e.code.slice(3) : /^Digit\d$/.test(e.code) ? e.code.slice(5) : e.key;
    if (k === ' ') k = 'Space';
    if (!mods.length && !/^F\d{1,2}$/.test(k)) return '';
    return [...mods, k.length === 1 ? k.toUpperCase() : k].join('+');
}
export function onRailKey(e) {
    const s = store();
    if (!s.enabled || !railOn() || e.target?.id === 'lrt-rail-key') return;
    if (keyMatch(e, layout().railKey)) { e.preventDefault(); e.stopPropagation(); flipRail(); }
}


// ------------------------------------------------- Yggdrasil button ---
// The rail's button (and the one-button menu's entry) opens the Yggdrasil
// Customize window; a second click puts it away.
export function toggleYggdrasil() { toggleCustomize(); }
window.addEventListener('lrt-toggle-ygg', () => toggleYggdrasil());   // 3.70: your Customize Yggdrasil button (shortcuts.js)

export function addRailButton() {
    if (document.getElementById('lrt-quick')) return;
    const holder = document.getElementById('top-settings-holder');
    if (!holder) return;
    const d = document.createElement('div');
    d.id = 'lrt-quick';
    d.className = 'drawer';
    d.innerHTML = '<div class="drawer-toggle" title="Yggdrasil"><div class="drawer-icon fa-solid fa-tree closedIcon" title="Yggdrasil"></div></div>';
    d.querySelector('.drawer-toggle').addEventListener('click', e => { e.stopPropagation(); toggleYggdrasil(); });
    holder.appendChild(d);
}

export function addWandEntry() {
    const menu = document.getElementById('extensionsMenu');
    if (!menu || document.getElementById('lrt-wand')) return;
    const row = document.createElement('div');
    row.id = 'lrt-wand';
    row.className = 'list-group-item flex-container flexGap5';
    row.title = 'Open the Yggdrasil settings in a floating window';
    row.innerHTML = '<div class="fa-solid fa-tree extensionsMenuExtensionButton"></div><span>Yggdrasil</span>';
    // the settings in their pop-out window (a second click puts them away)
    row.addEventListener('click', toggleYggdrasil);
    menu.appendChild(row);
}

