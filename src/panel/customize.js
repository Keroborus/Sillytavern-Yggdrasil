// 3.34: the Customize window. Built the first time it opens, so start-up only pays for the short
// Extensions drawer. Pages in a sidebar, each page's sections as tabs, a live preview on the pages
// about the chat, and a gold dot and a reset arrow on every setting changed from the theme's start.

import { PAGES, PART_PAGES, PREVIEW_PAGES, windowHtml } from './template.js';
import { bindWindow, commit, isBuilt, setBuilt, syncPanel } from './panel.js';
import { DEFAULT_PROFILES, ICON_DEFAULTS, LAYOUT_DEFAULTS, isModern } from '../settings/defaults.js';
import { active, effectiveId, layout, migrate, remigrate, store, ui } from '../settings/store.js';
import { isUnsaved, revertTheme, savedOf } from '../features/saved.js';
import { ctx } from '../st.js';
import { assetUrl } from '../util/fresh.js';
import { esc } from '../util/dom.js';
import { frameOf, presetValue, setFrame, settle } from '../settings/avatar.js';
import { partOf } from './partpanel.js';
import { bindChoices, endTry, renderChoices } from './stylespanel.js';   // 3.82, 3.83
import { pieceOf } from '../settings/registry.js';
import { mountPreview, rebuild as rebuildPreview, schedule as schedulePreview, setFocus as setPreviewFocus, setZoom as setPreviewZoom } from './stpreview.js';

const $id = id => document.getElementById(id);
const getPath = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
function setPath(obj, path, v) {
    const keys = path.split('.'), last = keys.pop();
    const o = keys.reduce((acc, k) => (acc[k] ??= {}), obj);
    if (v === undefined) delete o[last]; else o[last] = structuredClone(v);
}

// ------------------------------------------------------- the baseline ---
/** What "changed" is measured against: the style the theme is made from (3.72: always the style, as
 *  every theme is your own); filled in the way every stored theme is (the styles leave most settings to the defaults). */
const baseCache = new Map();
function baseline(srcId) {
    if (!baseCache.has(srcId)) {
        const s = { profiles: { b: structuredClone(DEFAULT_PROFILES[srcId]) }, active: 'b', v38: true, v321: true, v3221: true, v323: true, v372: true, ui: {}, layout: {} };
        try { migrate(s); } catch { /* the raw built-in will do */ }
        s.ui.icons = { ...ICON_DEFAULTS, ...(s.ui.icons || {}) };
        baseCache.set(srcId, s);
    }
    return baseCache.get(srcId);
}
export function baseProfile() {
    const p = active();
    const src = isModern(p.look) && DEFAULT_PROFILES[p.look] ? p.look : 'gilded';
    return baseline(src).profiles.b;
}
const baseUi = () => baseline('gilded').ui;
// a setting's value, its starting value, and how to put it back
const P = path => partOf(path) ? PT(path) : ({ now: () => getPath(active(), path), was: () => getPath(baseProfile(), path), reset: () => setPath(active(), path, getPath(baseProfile(), path)) });
// 3.39: a part's rows (avatar, message box…) are measured against the style the part starts from
const PT = path => {
    const part = partOf(path);
    return {
        now: () => (path === 'chat.avatar' && active().chat?.avatar === 'own' ? 'picture' : getPath(active(), path)),
        was: () => { const v = part.presetValue(active(), path); return path === 'chat.avatar' && v === 'own' ? 'picture' : v; },
        reset: () => { part.write(active(), path, part.presetValue(active(), path)); part.settle(active(), path); },
    };
};
const G = path => ({ now: () => getPath(ui(), path), was: () => getPath(baseUi(), path), reset: () => setPath(ui(), path, getPath(baseUi(), path)) });
const L = key => ({ now: () => layout()[key], was: () => LAYOUT_DEFAULTS[key], reset: () => setPath(layout(), key, LAYOUT_DEFAULTS[key]) });
// settings bound by id
const BY_ID = {
    'lrt-ornate': P('ornate'), 'lrt-bars': P('bars'), 'lrt-seals-show': P('seals.show'), 'lrt-hidebg': P('urls.hideStBg'),
    'lrt-stripeA': P('colors.stripeA'), 'lrt-name-italic': P('names.italic'),
    'lrt-css': P('css'), 'lrt-varlines': P('vars'),
    'lrt-tidy': { now: () => store().tidyMenus !== false, was: () => true, reset: () => { store().tidyMenus = true; } },
    'lrt-w-mode': L('widthMode'), 'lrt-w-pct': L('pct'), 'lrt-w-px': L('px'), 'lrt-rail-side': L('railSide'), 'lrt-rail-show': L('railShow'),
    'lrt-rail-key': L('railKey'), 'lrt-chat-pos': L('chatPos'), 'lrt-portrait-on': L('portrait'), 'lrt-panel-style': L('panelStyle'),
    'lrt-pin-push': L('pinPush'), 'lrt-sections': L('sections'), 'lrt-btn-pos': L('btnPos'),
    'lrt-avframe': { now: () => frameOf(active(), pieceOf), was: () => presetValue(active(), '$frame'), reset: () => { setFrame(active(), presetValue(active(), '$frame')); settle(active(), '$frame', pieceOf); } },   // 3.39
};
const ATTRS = [
    ['data-p', v => P(v)], ['data-seg', v => P(v)], ['data-g', v => G(v)], ['data-gseg', v => G(v)], ['data-lay', v => L(v)], ['data-corners', v => P(v)],
    ['data-pc', v => P('pieces.' + v)], ['data-color', v => P('colors.' + v)], ['data-colortext', v => P('colors.' + v)],
    ['data-url', v => P('urls.' + v)], ['data-name', v => P('names.' + v)], ['data-seal', v => P('seals.' + v)],
];
function bindingOf(row) {
    if (row._lrtB !== undefined) return row._lrtB;
    let b = null;
    for (const el of row.querySelectorAll('input, select, textarea, [data-corners], [data-seg], [data-gseg]')) {
        if (el.closest('.lrt-item') !== row && !el.matches('[data-corners]')) continue;   // a row inside this one
        if (el.id && BY_ID[el.id]) { b = BY_ID[el.id]; break; }
        const a = ATTRS.find(([name]) => el.hasAttribute(name));
        if (a) { b = a[1](el.getAttribute(a[0])); break; }
    }
    if (!b && row.matches('[data-corners]')) b = P(row.dataset.corners);
    return (row._lrtB = b);
}
const norm = v => (v == null || v === '' || v === 'look' ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v));
const isChanged = b => { try { return norm(b.now()) !== norm(b.was()); } catch { return false; } };

// ---------------------------------------------------- changed marks ---
function refreshMarks() {
    const body = $id('lrt-body');
    if (!body) return;
    const counts = {};
    for (const row of body.querySelectorAll('.lrt-tab-panel .lrt-item')) {
        const b = bindingOf(row);
        if (!b) continue;
        const on = isChanged(b);
        row.classList.toggle('is-changed', on);
        if (on && !row.querySelector(':scope > .lrt-rs')) row.insertAdjacentHTML('beforeend', '<button type="button" class="lrt-rs" title="Back to the theme\'s starting value" aria-label="Reset this setting"><i class="fa-solid fa-rotate-left"></i></button>');
        if (on && !row.closest('[hidden]:not(.lrt-tab-panel), [style*="display: none"]')) {   // only settings that apply now
            const pg = row.closest('.lrt-tab-panel').dataset.tabPanel, sec = row.closest('.lrt-sec')?.dataset.sec;
            counts[pg] = (counts[pg] || 0) + 1;
            counts[pg + '|' + sec] = (counts[pg + '|' + sec] || 0) + 1;
        }
    }
    for (const nav of body.querySelectorAll('.lrt-nav')) {
        const n = counts[nav.dataset.tab] || 0;
        let badge = nav.querySelector('.lrt-nav-n');
        if (!badge) { badge = document.createElement('span'); badge.className = 'lrt-nav-n'; nav.append(badge); }
        badge.textContent = n || ''; badge.hidden = !n;
    }
    for (const pill of body.querySelectorAll('.lrt-cz-pill')) pill.classList.toggle('is-changed', !!counts[pill.dataset.page + '|' + pill.dataset.sec]);
    renderCards(counts);
    renderChoices();   // 3.82
    syncPreview();
    const cur = currentSec();
    $id('lrt-cz-tabreset')?.toggleAttribute('disabled', !cur || !cur.querySelector('.lrt-item.is-changed'));
    const id = effectiveId(), sv = savedOf(id), dirty = !sv || isUnsaved(id);
    const st = $id('lrt-cz-saved');
    if (st && !st.dataset.flash) { st.innerHTML = !sv ? 'Not saved yet' : dirty ? '<i class="lrt-cz-dot" aria-hidden="true"></i>Unsaved changes' : 'All saved'; st.classList.toggle('is-dirty', !!sv && dirty); }
    $id('lrt-cz-revert')?.toggleAttribute('disabled', !sv || !dirty);
    $id('lrt-cz-save')?.toggleAttribute('disabled', !dirty);
    const titled = active().name + (sv && dirty ? ' •' : '');
    const note = body.querySelector('.lrt-cz-tabnote');
    if (note) note.textContent = 'Editing ' + titled;
}

// ---------------------------------------------------- overview cards ---
const CARD_TEXT = {
    messages: 'The box, decorations, buttons, thinking, lines and the typing box',
    characters: 'Avatar, details, art and speaker colours',
    fonts: 'Families, names, message text, dialogue and actions',
    general: 'Top bar and rail, panels, controls, scrollbars, chat area',
    background: 'Picture, scene, wallpaper and chat tint',
    colours: 'Palette and main colours',
    icons: 'The icon set',
    speed: 'Speed, motion and glow on computer and phone',
    phone: 'Theme, layout and sizes on phones',
    library: 'Character drawer cards and the favourite mark',
    advanced: 'URL variables, custom CSS, base theme, backup',
};
function renderCards(counts) {
    const box = $id('lrt-cards');
    if (!box) return;
    box.innerHTML = PAGES.filter(([id]) => !['overview', 'library', 'advanced'].includes(id)).map(([id, label, icon]) => {
        const n = counts[id] || 0;
        return `<button type="button" class="lrt-card" data-goto="${id}"><i class="fa-solid ${icon}"></i><b>${esc(label)}</b><small>${esc(CARD_TEXT[id] || '')}</small><span class="lrt-card-n${n ? ' is-changed' : ''}">${n ? `${n} changed` : 'As the theme'}</span></button>`;
    }).join('');
}

// ------------------------------------------------------------ preview ---
const syncPreview = () => schedulePreview();

// -------------------------------------------------------- pages, tabs ---
let page = 'home';
const currentSec = () => $id('lrt-body')?.querySelector(`.lrt-tab-panel[data-tab-panel="${page}"] .lrt-sec.is-current`);
const remember = (k, v) => { try { localStorage.setItem(k, v); } catch { /* not available */ } };
const recall = k => { try { return localStorage.getItem(k); } catch { return null; } };

// 3.84: each part page holds its part's rows, moved from the old pages: { page: [section ids] }
const PART_ROWS = {
    'p-box': ['box', 'pcard', 'decor', 'chatparts', 'thinking'], 'p-avatar': ['avatars', 'avextras', 'details', 'banner', 'speakers', 'onechar'],
    'p-names': ['name'], 'p-text': ['families', 'msgtext', 'speech', 'actions', 'uitext'], 'p-breaks': ['breaks'], 'p-comp': ['composer'],
    'p-pan': ['iface', 'panels', 'panellooks'], 'p-bar': ['rail', 'railicons', 'railbtns'], 'p-bg': ['bgpic', 'scene', 'wallpaper', 'chattint'],
    'p-icons': ['icons', 'iconswaps'], 'p-colours': ['palette', 'maincol', 'allcol'],
};
function moveRows(body) {
    for (const [pg, secs] of Object.entries(PART_ROWS)) {
        const panel = body.querySelector(`.lrt-tab-panel[data-tab-panel="${pg}"]`);
        if (!panel) continue;
        for (const id of secs) {
            const sec = body.querySelector(`.lrt-tab-panel .lrt-sec[data-sec="${id}"]`);
            if (!sec) continue;
            sec.dataset.origPage = sec.closest('.lrt-tab-panel').dataset.tabPanel;
            sec.classList.add('lrt-row-sec');
            panel.append(sec);
        }
    }
}
// 3.84.8: settings shared by every theme (the icon set, panel looks, world band, lore chips, phone…) save
// themselves as you change them and aren't part of a theme, so Save stays greyed for them; the user couldn't
// tell. Each such row says so, and changing one says "Saved for every theme" by Save.
function markShared(body) {
    for (const el of body.querySelectorAll('.lrt-tab-panel [data-g], .lrt-tab-panel [data-gseg]')) {
        const row = el.closest('.lrt-item');
        const label = row?.querySelector('.lrt-item-text > b');
        if (!label || label.querySelector('.lrt-shared')) continue;
        label.insertAdjacentHTML('beforeend', ' <span class="lrt-shared" title="Shared by every theme. Saved as soon as you change it, so there\'s nothing to Save.">all themes · saves itself</span>');
    }
    let t = 0;
    const said = () => {
        const st = $id('lrt-cz-saved');
        if (!st) return;
        clearTimeout(t);
        st.dataset.flash = '1';
        st.innerHTML = '<i class="fa-solid fa-check"></i> Saved for every theme';
        t = setTimeout(() => { delete st.dataset.flash; refreshMarks(); }, 2600);
    };
    body.addEventListener('change', e => { if (e.target.closest('[data-g]')) said(); });
    body.addEventListener('click', e => { if (e.target.closest('[data-gseg] [data-v]')) said(); });
}
const isPart = id => PART_PAGES.some(([, pid]) => pid === id);
/** Open a part page's rows (Edit rows), and show one of them */
export function showRows(on = true, secId) {
    const panel = $id('lrt-body')?.querySelector(`.lrt-tab-panel[data-tab-panel="${page}"]`);
    if (!panel || !isPart(page)) return;
    // 3.84.1: Edit rows is an editor beside the preview (the gallery steps aside), not rows under it
    const body = $id('lrt-body');
    panel.classList.toggle('show-rows', on);
    body.classList.toggle('lrt-cz-editing', on);
    const first = secId ? panel.querySelector(`.lrt-sec[data-sec="${secId}"]`) : panel.querySelector('.lrt-row-sec');
    if (first) setPreviewFocus(first.dataset.origPage, first.dataset.sec);
    body.querySelector('.lrt-cz-content').scrollTop = 0;
    const sc = body.querySelector('.lrt-cz-scroll');
    sc.scrollTop = 0;
    if (on && secId && first) first.scrollIntoView({ block: 'start' });
    refreshMarks();
    schedulePreview();
}
function showPage(id, secId, sel) {
    endTry();   // 3.83
    const body = $id('lrt-body');
    // 3.84: an old page|section (a link, the preview's parts) goes to the page that holds that section now
    if (secId) { const at = body.querySelector(`.lrt-tab-panel .lrt-sec[data-sec="${secId}"]`)?.closest('.lrt-tab-panel')?.dataset.tabPanel; if (at) id = at; }
    if (!body.querySelector(`.lrt-tab-panel[data-tab-panel="${id}"] > .lrt-sec`)) id = 'home';
    if (isPart(id)) {
        page = id;
        clearSearch();
        body.querySelectorAll('.lrt-nav').forEach(b => { const on = b.dataset.tab === id; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', String(on)); });
        body.querySelectorAll('.lrt-tab-panel').forEach(pn => { pn.hidden = pn.dataset.tabPanel !== id; });
        body.dataset.page = id;
        body.classList.add('lrt-cz-haspv', 'lrt-cz-partpg');
        setPreviewZoom({ 'p-box': 'box', 'p-avatar': 'msgs', 'p-names': 'msgs', 'p-text': 'msgs', 'p-breaks': 'breaks', 'p-comp': 'comp' }[id] || 'all');
        body.querySelector('.lrt-cz-tabs').innerHTML = '';
        body.querySelector('.lrt-cz-tabhead').hidden = true;
        remember('lrt-cz-page', id);
        const panel = body.querySelector(`.lrt-tab-panel[data-tab-panel="${id}"]`);
        const rowsOn = !!secId;
        panel.classList.toggle('show-rows', rowsOn);
        body.classList.toggle('lrt-cz-editing', rowsOn);
        const first = panel.querySelector(secId ? `.lrt-sec[data-sec="${secId}"]` : '.lrt-row-sec');
        if (first) setPreviewFocus(first.dataset.origPage, first.dataset.sec);
        body.querySelector('.lrt-cz-scroll').scrollTop = 0; body.querySelector('.lrt-cz-content').scrollTop = 0;
        refreshMarks();
        if (secId && first) {
            const hit = sel ? [...first.querySelectorAll(sel)].map(el => el.closest('.lrt-item') || el).find(el => el.offsetParent) : null;
            (hit || first).scrollIntoView({ block: hit ? 'center' : 'start' });
            if (hit) { hit.classList.remove('lrt-flash'); void hit.offsetWidth; hit.classList.add('lrt-flash'); setTimeout(() => hit.classList.remove('lrt-flash'), 1600); }
        }
        schedulePreview();
        return;
    }
    body.classList.remove('lrt-cz-partpg', 'lrt-cz-editing');
    setPreviewZoom('all');
    page = id;
    clearSearch();
    body.querySelectorAll('.lrt-nav').forEach(b => { const on = b.dataset.tab === id; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', String(on)); });
    body.querySelectorAll('.lrt-tab-panel').forEach(pn => { pn.hidden = pn.dataset.tabPanel !== id; });
    body.dataset.page = id;
    body.classList.toggle('lrt-cz-haspv', PREVIEW_PAGES.includes(id));
    const panel = body.querySelector(`.lrt-tab-panel[data-tab-panel="${id}"]`);
    const secs = [...panel.querySelectorAll(':scope > .lrt-sec')];
    // the tab row: one pill per section, named from its heading
    body.querySelector('.lrt-cz-tabs').innerHTML = secs.length > 1 ? secs.map(s => {
        const head = s.querySelector('.lrt-sec-head');
        return `<button type="button" class="lrt-cz-pill" role="tab" data-page="${id}" data-sec="${s.dataset.sec}">${head.querySelector('i')?.outerHTML || ''}<span>${esc(head.textContent.trim())}</span></button>`;
    }).join('') : '';
    remember('lrt-cz-page', id);
    showTab(secId || recall('lrt-cz-tab-' + id) || secs[0]?.dataset.sec, sel);
    schedulePreview();
}
// 3.45: the preview rings the part the tab changes (and opens a panel for the panel tabs)
function setPreviewParts(sec) { setPreviewFocus(page, sec); }
function showTab(secId, sel) {
    const body = $id('lrt-body');
    const panel = body.querySelector(`.lrt-tab-panel[data-tab-panel="${page}"]`);
    const secs = [...panel.querySelectorAll(':scope > .lrt-sec')];
    const sec = secs.find(s => s.dataset.sec === secId) || secs[0];
    if (!sec) return;
    secs.forEach(s => s.classList.toggle('is-current', s === sec));
    setPreviewParts(sec.dataset.sec);
    body.querySelectorAll('.lrt-cz-pill').forEach(b => { const on = b.dataset.sec === sec.dataset.sec; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', String(on)); });
    body.querySelector('.lrt-cz-tabhead').hidden = ['overview', 'home', 'themes', 'styles'].includes(page);
    remember('lrt-cz-tab-' + page, sec.dataset.sec);
    const scroll = body.querySelector('.lrt-cz-scroll');
    if (!sel) { scroll.scrollTop = 0; refreshMarks(); return; }
    // a setting to show: the first one of those that is showing (some only show with certain choices)
    const hit = [...sec.querySelectorAll(sel)].map(el => el.closest('.lrt-item') || el).find(el => el.offsetParent);
    refreshMarks();
    if (!hit) return;
    hit.scrollIntoView({ block: 'center', behavior: 'smooth' });
    hit.classList.remove('lrt-flash'); void hit.offsetWidth; hit.classList.add('lrt-flash');
    setTimeout(() => hit.classList.remove('lrt-flash'), 1600);
}
function clearSearch() {
    const s = $id('lrt-search');
    if (s?.value) { s.value = ''; $(s).trigger('input'); }
}
/** Go to a page, or a page's tab: "fonts", "fonts|name", or "fonts|name|<a selector>". */
export function goTo(where) {
    const [pg, sec, sel] = String(where).split('|');
    openCustomize();
    showPage(pg, sec, sel);
}

// ------------------------------------------------------------- resets ---
function resetRows(rows) {
    let n = 0;
    for (const row of rows) { const b = bindingOf(row); if (b && isChanged(b)) { b.reset(); n++; } }
    if (n) { remigrate(); commit(); syncPanel(); }
    return n;
}
async function resetAll() {
    // 3.72: every theme is your own. Unsaved changes go back to the last save; otherwise the theme
    // goes back to the style it is made from (its name, and the saved version, are kept)
    const id = effectiveId(), p = active(), sv = savedOf(id);
    if (sv && isUnsaved(id)) {
        if (!await ctx().Popup.show.confirm('Reset all', `Undo the changes to "${esc(p.name)}" since it was saved?`)) return;
        revertTheme(id);
    } else {
        const src = isModern(p.look) && DEFAULT_PROFILES[p.look] ? p.look : 'gilded', base = DEFAULT_PROFILES[src];
        if (!await ctx().Popup.show.confirm('Reset all', `Put every setting of "${esc(p.name)}" back to how the ${esc(base.name)} style has it? Interface settings shared by every theme (menu, panels, speed, icons) are not changed.${sv ? ' Your saved version is kept: Revert brings it back.' : ''}`)) return;
        const name = p.name, locked = p.locked;
        store().profiles[id] = { ...structuredClone(base), name, builtin: false, locked };
    }
    remigrate(); commit(); syncPanel();
}

// ----------------------------------------------------- open and close ---
let cssLoaded = false;
function loadCss() {
    if (cssLoaded || $id('lrt-css-customize')) return;
    cssLoaded = true;
    const l = document.createElement('link');
    l.id = 'lrt-css-customize'; l.rel = 'stylesheet'; l.href = assetUrl('css/customize.css');
    document.head.append(l);
}
function build() {
    loadCss();
    document.body.insertAdjacentHTML('beforeend', windowHtml());
    moveRows($id('lrt-body'));   // 3.84: before the bindings and the first sync
    markShared($id('lrt-body'));   // 3.84.8
    bindWindow();
    bindChoices();   // 3.82
    setBuilt(refreshMarks);
    mountPreview($id('lrt-cz-stage'), w => goTo(w));
    const cz = $id('lrt-cz'), body = $id('lrt-body');
    cz.addEventListener('mousedown', e => { if (e.target === cz) closeCustomize(); });
    $id('lrt-cz-close').addEventListener('click', closeCustomize);
    $id('lrt-cz-export').addEventListener('click', () => $id('lrt-export')?.click());
    $id('lrt-cz-import').addEventListener('click', () => $id('lrt-file')?.click());
    $id('lrt-cz-reset').addEventListener('click', resetAll);
    // 3.39: Save and Revert in the window too (the drawer's buttons do the work)
    $id('lrt-cz-save').addEventListener('click', () => { $id('lrt-save')?.click(); setTimeout(refreshMarks, 300); });
    $id('lrt-cz-revert').addEventListener('click', () => { $id('lrt-revert')?.click(); setTimeout(refreshMarks, 300); });
    // 3.35.1: Peek: the window steps aside so the real chat shows, changes and all
    $id('lrt-cz-peek').addEventListener('click', () => peek(true));
    $id('lrt-cz-back').addEventListener('click', () => peek(false));
    $id('lrt-cz-tabreset').addEventListener('click', () => {
        const sec = currentSec();
        if (sec && !resetRows(sec.querySelectorAll('.lrt-item.is-changed'))) toastr.info('Nothing changed on this tab.');
    });
    body.addEventListener('click', e => {
        const rs = e.target.closest('.lrt-rs');
        if (rs) { e.preventDefault(); e.stopPropagation(); resetRows([rs.closest('.lrt-item')]); return; }
        const nav = e.target.closest('.lrt-nav');
        if (nav?.dataset.tab) { showPage(nav.dataset.tab); return; }
        if (nav) return;   // 3.51: Export and Import have their own handlers
        const pill = e.target.closest('.lrt-cz-pill');
        if (pill) { showTab(pill.dataset.sec); return; }
        const g = e.target.closest('[data-goto]');
        if (g) { e.preventDefault(); goTo(g.dataset.goto); return; }
        // a found setting: open its tab
        const hit = body.classList.contains('lrt-searching') && e.target.closest('.lrt-sec-head');
        if (hit) { const sec = hit.closest('.lrt-sec'); goTo(sec.closest('.lrt-tab-panel').dataset.tabPanel + '|' + sec.dataset.sec); }
    }, true);
    // marks follow every change (after the settings handlers have run)
    let mt = 0;
    body.addEventListener('input', () => { clearTimeout(mt); mt = setTimeout(refreshMarks, 150); });
    body.addEventListener('change', () => { clearTimeout(mt); mt = setTimeout(refreshMarks, 50); });
    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape' || cz.hidden || document.querySelector('dialog[open], .popup[open]')) return;
        if (cz.classList.contains('is-peeking')) { peek(false); return; }
        if ($id('lrt-search') === document.activeElement && $id('lrt-search').value) return;
        closeCustomize();
    });
}
export function openCustomize(pg) {
    const first = !isBuilt();
    if (first) build();
    const cz = $id('lrt-cz'), wasOpen = !cz.hidden;
    cz.hidden = false;
    cz.classList.remove('is-peeking');
    document.documentElement.classList.add('lrt-cz-open');
    if (!wasOpen) { syncPanel(); rebuildPreview(); }
    if (pg || first || !wasOpen) showPage(pg || 'home');   // 3.82: opens on Home
}
function peek(on) {
    const cz = $id('lrt-cz');
    if (!cz) return;
    cz.classList.toggle('is-peeking', on);
    document.documentElement.classList.toggle('lrt-cz-open', !on);
    (on ? $id('lrt-cz-back') : $id('lrt-cz-peek'))?.focus();
    if (!on) schedulePreview();
}
export function closeCustomize() {
    const cz = $id('lrt-cz');
    if (!cz) return;
    endTry();   // 3.83
    cz.hidden = true;
    cz.classList.remove('is-peeking');
    document.documentElement.classList.remove('lrt-cz-open');
}
export const customizeOpen = () => !!$id('lrt-cz') && !$id('lrt-cz').hidden;
export function toggleCustomize() { customizeOpen() ? closeCustomize() : openCustomize(); }
/** The drawer's button (bound at start-up). */
export function bindCustomizeButton() {
    $(document).on('click', '#lrt-open-cz', e => { e.preventDefault(); openCustomize(); });
}
