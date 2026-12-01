// 3.61: extra buttons at the foot of the rail, beside the Yggdrasil button, for your extensions.
// ui.shortcuts = [{ kind: 'wand' | 'settings', label, fa, set, name }]
// - 3.69: without an icon of yours (name), a button follows the page's icon set when Button icons → Follow the icon set is on
// - 'wand': clicks that extension's entry in the wand menu (what it does there, it does here)
// - 'settings': opens SillyTavern's Extensions panel at that extension's settings (a second click closes it)
// - 'ygg' (3.70): opens Yggdrasil's Customize window, as the rail's own Yggdrasil button did (it has none now)
// - 'go' (3.73): opens another extension's own window straight away, through what it offers on window
//   (Living World: its workspace for the chat that is open)
// Found by their label, so a button keeps working after a reload; a missing one says so.

import { faStyle, faContent, iconName, setIcon, followSet, followIcon, followStage, followLoad } from '../theme/icons.js';

const visible = el => el && getComputedStyle(el).display !== 'none';
const text = el => (el?.textContent || '').replace(/\s+/g, ' ').trim();

export const YGG_LABEL = 'Customize Yggdrasil';
// 3.73: other extensions' windows a button can open directly. `ready` says whether the extension is on.
const GO = [
    { label: 'Living World for this chat', fa: 'earth-europe', ready: () => typeof window.LivingWorld?.open === 'function', open: () => window.LivingWorld.open() },
];
/** What a button can open: Yggdrasil's Customize window, the wand menu's entries and the extensions' settings */
export function shortcutTargets() {
    const out = [{ kind: 'ygg', label: YGG_LABEL, fa: 'tree' }];   // 3.70
    for (const g of GO) if (g.ready()) out.push({ kind: 'go', label: g.label, fa: g.fa });   // 3.73
    const seen = new Set();
    for (const ic of document.querySelectorAll('#extensionsMenu .extensionsMenuExtensionButton')) {
        const row = ic.closest('.list-group-item') || ic.parentElement;
        const label = text(row);
        if (!label || !visible(row) || row.id === 'lrt-wand' || seen.has('w' + label)) continue;
        seen.add('w' + label);
        const fa = [...ic.classList].find(c => c.startsWith('fa-') && !/^fa-(solid|regular|brands|fw)$/.test(c))?.slice(3) || '';
        out.push({ kind: 'wand', label, fa });
    }
    for (const d of topDrawers()) {
        const label = settingsLabel(d);
        if (!label || seen.has('s' + label)) continue;
        seen.add('s' + label);
        out.push({ kind: 'settings', label, fa: 'puzzle-piece' });
    }
    return out.sort((a, b) => a.kind === b.kind ? a.label.localeCompare(b.label) : 0);
}
// each extension's own drawer: the outermost ones, however deep the extension put them
const topDrawers = () => [...document.querySelectorAll('#extensions_settings .inline-drawer, #extensions_settings2 .inline-drawer')].filter(d => !d.parentElement.closest('.inline-drawer'));
function settingsLabel(d) {
    const h = d.querySelector(':scope > .inline-drawer-header, :scope > .inline-drawer-toggle');
    return text(h?.querySelector('b') || h).replace(/\s*\?$/, '');   // some headers end with a help link's '?'
}

function findWand(label) {
    for (const ic of document.querySelectorAll('#extensionsMenu .extensionsMenuExtensionButton')) {
        const row = ic.closest('.list-group-item') || ic.parentElement;
        if (text(row) === label) return row;
    }
    return null;
}
function findSettings(label) {
    return topDrawers().find(d => settingsLabel(d) === label) || null;
}

function run(sc) {
    // 3.70: rail.js opens it (an event, so this file doesn't import rail.js and the load order stays as it was)
    if (sc.kind === 'ygg') { closePop(); window.dispatchEvent(new Event('lrt-toggle-ygg')); return; }
    if (sc.kind === 'go') {   // 3.73
        const g = GO.find(x => x.label === sc.label);
        if (!g?.ready()) return toastr.info(`"${sc.label}" can't open now. Is the extension on?`);
        closePop();
        try { g.open(); } catch (err) { console.error('[Yggdrasil]', err); toastr.error(`"${sc.label}" didn't open.`); }
        return;
    }
    if (sc.kind === 'wand') {
        const row = findWand(sc.label);
        if (!row) return toastr.info(`"${sc.label}" isn't in the wand menu now. Is the extension on?`);
        row.click();
        return;
    }
    const d = findSettings(sc.label);
    if (!d) return toastr.info(`No settings called "${sc.label}" in the Extensions panel now. Is the extension on?`);
    openPop(sc, d);
}

// 3.62.3: an extension's settings open in a window of their own, like the wand menu's entries, instead
// of in the Extensions panel. The settings themselves are moved into the window (so everything in them keeps
// working) and moved back to their place in the Extensions panel when it closes.
let pop = null, held = null;   // held: { label, node, home (a marker where it lived), shown (its display before) }
function closePop() {
    if (held) {
        const { node, home, shown } = held;
        if (home.parentNode) home.replaceWith(node);
        node.style.display = shown;
        held = null;
    }
    pop?.classList.remove('is-open');
    document.documentElement.classList.remove('lrt-scpop-open');
}
function openPop(sc, d) {
    if (held?.label === sc.label) { closePop(); return; }   // its button again: close
    closePop();
    const node = d.querySelector(':scope > .inline-drawer-content');
    if (!node) return toastr.info(`"${sc.label}" has no settings to show.`);
    if (!pop) {
        pop = document.createElement('div');
        pop.id = 'lrt-scpop';
        pop.setAttribute('role', 'dialog');
        pop.innerHTML = '<div class="lrt-scpop-head"><span class="lrt-scpop-ic"></span><b class="lrt-scpop-title"></b><button type="button" class="lrt-scpop-full menu_button" title="Show it in the Extensions panel"><i class="fa-solid fa-up-right-from-square"></i></button><button type="button" class="lrt-scpop-x menu_button" title="Close"><i class="fa-solid fa-xmark"></i></button></div><div class="lrt-scpop-body"></div>';
        pop.querySelector('.lrt-scpop-x').addEventListener('click', closePop);
        pop.querySelector('.lrt-scpop-full').addEventListener('click', () => { const lab = held?.label; closePop(); if (lab) inPanel(findSettings(lab)); });
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && held) closePop(); });
        document.body.append(pop);
    }
    const home = document.createComment('lrt-scpop');
    node.replaceWith(home);
    held = { label: sc.label, node, home, shown: node.style.display };
    node.style.display = 'block';
    pop.querySelector('.lrt-scpop-title').textContent = sc.label;
    pop.querySelector('.lrt-scpop-ic').innerHTML = iconHtml(sc.set, sc.name, sc.fa || 'puzzle-piece');
    const body = pop.querySelector('.lrt-scpop-body');
    body.replaceChildren(node);
    body.scrollTop = 0;
    pop.classList.add('is-open');
    document.documentElement.classList.add('lrt-scpop-open');
}
/** The old way: open the Extensions panel at those settings */
function inPanel(d) {
    if (!d) return;
    const panel = document.getElementById('rm_extensions_block');
    const toggle = document.querySelector('#extensions-settings-button > .drawer-toggle');
    const content = d.querySelector(':scope > .inline-drawer-content');
    if (!panel?.classList.contains('openDrawer')) toggle?.click();
    if (!(content && visible(content))) d.querySelector(':scope > .inline-drawer-toggle, :scope > .inline-drawer-header')?.click();
    setTimeout(() => d.scrollIntoView({ block: 'start', behavior: 'smooth' }), 260);
}

/** The icon for a button: a Font Awesome class, or a set's picture
 *  3.68.1: a Font Awesome icon carries lrt-sc-fa, so on the rail it can be drawn at the icon set's size when the set has no picture for it */
export function iconHtml(set, name, fallback = 'puzzle-piece') {
    const own = iconName(name), n = own || fallback;
    const masked = u => `<div class="drawer-icon lrt-sc-set" style="-webkit-mask: ${u.replace(/"/g, '&quot;')} center / contain no-repeat; mask: ${u.replace(/"/g, '&quot;')} center / contain no-repeat;"></div>`;
    if (own && set && set !== 'fa') {
        const u = setIcon(set, n);
        if (u) return masked(u);
    }
    // 3.69: a button without an icon of yours follows the page's icon set, like the rail's own buttons
    const fs = !own && followSet();
    if (fs) {
        const u = followIcon(fs, n);
        if (u) return masked(u);
        if (followStage(fs) < 2) followLoad(fs, true);
    }
    return `<div class="drawer-icon lrt-sc-fa ${faStyle(faContent(n) ? n : fallback)} fa-${faContent(n) ? n : fallback}"></div>`;
}

/** 3.62: run your nth extension button (the one-button menu lists them too) */
export function runShortcut(i, list) { const sc = (list || [])[i]; if (sc) run(sc); }

let drawn = '';
/** Put the buttons on the rail, just above the Yggdrasil button */
export function renderShortcuts(list) {
    const holder = document.getElementById('top-settings-holder');
    if (!holder) return;
    const items = Array.isArray(list) ? list.filter(s => s?.label) : [];
    const fs = followSet();
    const sig = JSON.stringify(items) + '|' + items.map(s => s.set && s.set !== 'fa' ? (setIcon(s.set, s.name) ? 1 : 0) : 1).join('') + '|' + fs + (fs ? followStage(fs) : '');   // 3.69: and the set they follow
    document.documentElement.classList.toggle('lrt-has-sc', items.length > 0);
    if (sig === drawn && holder.querySelectorAll('.lrt-shortcut').length === items.length) return;
    drawn = sig;
    holder.querySelectorAll('.lrt-shortcut').forEach(el => el.remove());
    const before = document.getElementById('lrt-quick');
    items.forEach((sc, i) => {
        const d = document.createElement('div');
        d.id = `lrt-sc-${i}`;
        d.className = 'drawer lrt-shortcut' + (i === 0 ? ' lrt-shortcut-first' : '') + (i === items.length - 1 ? ' lrt-shortcut-last' : '');
        const title = sc.kind === 'settings' ? `${sc.label} settings` : sc.kind === 'ygg' ? 'Yggdrasil' : sc.label;
        d.innerHTML = `<div class="drawer-toggle" title="${title.replace(/"/g, '&quot;')}">${iconHtml(sc.set, sc.name, sc.fa || 'puzzle-piece')}</div>`;
        d.querySelector('.drawer-toggle').addEventListener('click', e => { e.stopPropagation(); run(sc); });
        holder.insertBefore(d, before && before.parentElement === holder ? before : null);
    });
}
