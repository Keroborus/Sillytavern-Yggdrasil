// 3.77: SillyTavern's own panels in a wider frame (Interface → Panel looks).
//
//   SillyTavern's  the panels as SillyTavern draws them (nothing here touches them)
//   Wide           the same drawers and columns, in a wide frame with a title bar, a close
//                  button and your spacing; long menus split as "Split long menus" says
//   Workspace      the wide frame, a side list to move between sections (with a search box),
//                  and each section's settings on cards (sections.js does the lists and cards)
//
// SillyTavern's own elements stay where they are: the title bar is one element put in at the
// top of the panel, and its buttons press SillyTavern's own buttons, which are hidden while the
// frame shows. Pinned panels keep SillyTavern's look.

import { store, ui } from '../settings/store.js';
import { updateSections } from './sections.js';
import { isPhone } from '../settings/device.js';

// key -> the panel, its title, and the buttons its title bar copies
export const WSP_PANELS = {
    ext: { id: 'rm_extensions_block', title: 'Extensions', tools: [['extensions_details', 'Manage extensions', 'fa-cubes'], ['third_party_extension_button', 'Install extension', 'fa-plus', true]] },
    user: { id: 'user-settings-block', title: 'User Settings' },
    presets: { id: 'left-nav-panel', title: 'Presets', label: 'preset' },
    conn: { id: 'rm_api_block', title: 'Connections', label: 'status' },
    fmt: { id: 'AdvancedFormatting', title: 'AI Response Formatting', tools: [['af_master_import', 'Import', 'fa-file-import'], ['af_master_export', 'Export', 'fa-file-export']] },
    persona: { id: 'PersonaManagement', title: 'Persona' },
    wi: { id: 'WorldInfo', title: 'World Info' },
    bg: { id: 'Backgrounds', title: 'Backgrounds' },
    chars: { id: 'right-nav-panel', title: 'Characters' },
};
export const WSP_LOOKS = [['st', "SillyTavern's"], ['wide', 'Wide'], ['ws', 'Workspace']];
const KEY_OF = Object.fromEntries(Object.entries(WSP_PANELS).map(([k, v]) => [v.id, k]));

const cfg = () => ui()?.wsp || {};
const okLook = v => (['st', 'wide', 'ws'].includes(v) ? v : '');

/** The look of one panel (by its element id): 'st', 'wide' or 'ws'. */
export function lookOf(id) {
    const key = KEY_OF[id];
    if (!key || !store()?.enabled || !document.documentElement.classList.contains('lrt-on')) return 'st';
    const c = cfg();
    return okLook(c.per?.[key]) || okLook(c.look) || 'st';
}
/** Any panel not in SillyTavern's look? */
export const anyWsp = () => Object.values(WSP_PANELS).some(p => lookOf(p.id) !== 'st');

const num = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
const BAR_H = { slim: 44, normal: 56, tall: 70 };

/** The variables the frame draws with (written with the other generated variables). */
export function wspCss() {
    const c = cfg();
    // Drawer: each panel's own width (css/wsp.css works it out on the panel, where its width is set)
    const w = c.width === 'full' ? '100vw' : '1280px';
    return `:root:root { --lrt-ws-pad: ${num(c.pad, 4, 48, 22)}px; --lrt-ws-gap: ${num(c.gap, 4, 40, 18)}px; --lrt-ws-around: ${num(c.around, 0, 80, 18)}px; --lrt-ws-bar: ${BAR_H[c.bar] || 56}px; --lrt-ws-w: ${w}; }`;
}

// ------------------------------------------------------------- title bar ---
const iconOf = panel => {
    const ic = panel.closest('.drawer')?.querySelector('.drawer-icon');
    const keep = [...(ic?.classList || [])].filter(c => /^fa-/.test(c));
    return keep.length ? keep.join(' ') : 'fa-solid fa-window-maximize';
};
const visible = el => !!el && getComputedStyle(el).display !== 'none' && !el.closest('.displayNone');

function makeBar(panel, def) {
    const bar = document.createElement('header');
    bar.className = 'lrt-wsbar';
    const tools = (def.tools || []).map(([id, label, icon, main]) =>
        `<button type="button" class="lrt-wsbar-btn${main ? ' is-main' : ''}" data-press="${id}"><i class="fa-solid ${icon}" aria-hidden="true"></i><span>${label}</span></button>`).join('');
    bar.innerHTML = `<i class="lrt-wsbar-icon ${iconOf(panel)}" aria-hidden="true"></i>`
        + `<h2 class="lrt-wsbar-title"></h2><span class="lrt-wsbar-sub"></span><span class="lrt-wsbar-fill"></span>`
        + (def.label ? '<button type="button" class="lrt-wsbar-label"></button>' : '')
        + tools
        + '<button type="button" class="lrt-wsbar-close"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>';
    bar.querySelector('.lrt-wsbar-title').textContent = def.title;
    bar.querySelector('.lrt-wsbar-close').setAttribute('aria-label', 'Close ' + def.title);
    bar.querySelector('.lrt-wsbar-close').title = 'Close';
    bar.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.classList.contains('lrt-wsbar-close')) { panel.closest('.drawer')?.querySelector('.drawer-toggle')?.click(); return; }
        if (b.dataset.press) { document.getElementById(b.dataset.press)?.click(); return; }
        if (b.classList.contains('lrt-wsbar-label')) {
            // the preset list, or the connection: take you to SillyTavern's own
            const target = def.label === 'preset' ? presetSelect() : document.getElementById('main_api');
            if (!target) return;
            target.scrollIntoView({ block: 'center', behavior: 'smooth' });
            target.focus({ preventScroll: true });
            try { target.showPicker?.(); } catch { /* not allowed here */ }
        }
    });
    panel.prepend(bar);
    return bar;
}

// the preset list of the API in use (each API has its own; the others are hidden)
const PRESET_LISTS = { openai: 'settings_preset_openai', novel: 'settings_preset_novel', textgenerationwebui: 'settings_preset_textgenerationwebui', kobold: 'settings_preset', koboldhorde: 'settings_preset' };
const presetSelect = () => document.getElementById(PRESET_LISTS[document.getElementById('main_api')?.value] || '')
    || [...document.querySelectorAll('#respective-presets-block select')].find(visible);
function labelText(def) {
    if (def.label === 'preset') {
        const sel = presetSelect();
        return sel?.selectedOptions?.[0]?.textContent?.trim() || '';
    }
    if (def.label === 'status') {
        const st = [...document.querySelectorAll('#rm_api_block .online_status')].find(visible);
        const txt = st?.querySelector('.online_status_text')?.textContent?.trim() || '';
        const ok = !!st?.querySelector('.online_status_indicator.success');
        return txt ? { txt, ok } : '';
    }
    return '';
}

/** Bring a panel's title bar up to date: what it shows below the title, its label. Cheap. */
export function refreshBar(id) {
    const panel = document.getElementById(id);
    const bar = panel?.querySelector(':scope > .lrt-wsbar');
    if (!bar) return;
    const def = WSP_PANELS[KEY_OF[id]];
    const cur = panel.querySelector('.lrt-secnav-btn.is-on');
    bar.querySelector('.lrt-wsbar-sub').textContent = cur ? cur.dataset.label || cur.textContent.trim() : '';
    const lab = bar.querySelector('.lrt-wsbar-label');
    if (lab) {
        const v = labelText(def);
        const txt = typeof v === 'string' ? v : v.txt;
        lab.hidden = !txt;
        lab.classList.toggle('is-ok', typeof v === 'object' && v.ok);
        lab.classList.toggle('is-status', def.label === 'status');
        lab.textContent = txt;
    }
}

// ----------------------------------------------------------------- update ---
const LOOK_CLS = ['lrt-wsp', 'lrt-wsp-wide', 'lrt-wsp-ws'];

/** Put each panel in its look (and take the frame away from those in SillyTavern's). Cheap to call. */
export function updateWsp() {
    const root = document.documentElement;
    const on = root.classList.contains('lrt-on') && store()?.enabled;
    const c = cfg();
    for (const [key, def] of Object.entries(WSP_PANELS)) {
        const panel = document.getElementById(def.id);
        if (!panel) continue;
        const look = on ? lookOf(def.id) : 'st';
        panel.classList.toggle('lrt-wsp', look !== 'st');
        panel.classList.toggle('lrt-wsp-wide', look === 'wide');
        panel.classList.toggle('lrt-wsp-ws', look === 'ws');
        let bar = panel.querySelector(':scope > .lrt-wsbar');
        if (look === 'st') { bar?.remove(); continue; }
        if (!bar) bar = makeBar(panel, def);
        panel.dataset.lrtWsp = key;
        refreshBar(def.id);
    }
    const any = on && anyWsp();
    root.classList.toggle('lrt-wsp-any', any);
    for (const k of ['slim', 'tall']) root.classList.toggle('lrt-ws-bar-' + k, any && c.bar === k);
    root.classList.toggle('lrt-ws-title-ui', any && c.title === 'ui');
    for (const k of ['drawer', 'wide', 'full']) root.classList.toggle('lrt-ws-w-' + k, any && (c.width || 'wide') === k);
    updateSections();
    syncConn();
    updateOpen();
}
export const WSP_STATE_CLASSES = ['lrt-ws-full-open', 'lrt-wsp-any', 'lrt-ws-bar-slim', 'lrt-ws-bar-tall', 'lrt-ws-title-ui', 'lrt-ws-w-drawer', 'lrt-ws-w-wide', 'lrt-ws-w-full'];

// --------------------------------------------- open panel, Full, Escape ---
const openFramed = () => document.querySelector('#top-settings-holder .drawer-content.lrt-wsp.openDrawer:not(.pinnedOpen)');
/** Full width covers the whole screen, rail included (like Lorekeeper's library): the panels' layer goes on top while one is open. */
function updateOpen() {
    const full = !isPhone() && (cfg().width === 'full') && !!openFramed() && document.documentElement.classList.contains('lrt-wsp-any');
    document.documentElement.classList.toggle('lrt-ws-full-open', full);
}
function onKey(e) {
    if (e.key !== 'Escape' || document.documentElement.classList.contains('lrt-panel-open')) return;   // centred panels: panelmode.js
    if (document.querySelector('dialog[open], .popup[open], #shadow_popup[style*="display: block"], .select2-container--open, #lrt-fp-pop:not([hidden])')) return;
    if (e.target?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
    const panel = openFramed();
    if (!panel) return;
    e.preventDefault();
    panel.closest('.drawer')?.querySelector('.drawer-toggle')?.click();
}

// ----------------------------------------------- Connections: side list ---
// In the Workspace look the connection profiles become the side list: New and Save, then Rename,
// Reload, Details and Delete above it (they press the connection manager's own buttons), and each
// profile below. Picking one sets SillyTavern's own profile list, so it switches the same way.
const CONN_MAIN = [['create_connection_profile', 'New'], ['update_connection_profile', 'Save']];
const CONN_MORE = [['edit_connection_profile', 'Rename'], ['reload_connection_profile', 'Reload'], ['view_connection_profile', 'Details'], ['delete_connection_profile', 'Delete']];
const connSel = () => document.getElementById('connection_profiles');
const connWanted = () => {
    const panel = document.getElementById('rm_api_block');
    return !!panel && !!connSel() && lookOf('rm_api_block') === 'ws' && !panel.classList.contains('pinnedOpen') && !isPhone();
};
const faOf = id => [...(document.getElementById(id)?.classList || [])].filter(c => /^fa-/.test(c) && c !== 'fa-solid').join(' ');
let connSig = '', connMo = null;
function syncConn() {
    const panel = document.getElementById('rm_api_block');
    if (!panel) return;
    let nav = panel.querySelector(':scope > .lrt-wsconn');
    const src = connSel()?.closest('.wide100p');
    if (!connWanted()) {
        if (nav) { nav.remove(); panel.classList.remove('lrt-ws-side'); src?.classList.remove('lrt-wsconn-src'); connSig = ''; refreshBar('rm_api_block'); }
        return;
    }
    const sel = connSel();
    if (!nav) {
        nav = document.createElement('nav');
        nav.className = 'lrt-wsside lrt-wsconn';
        nav.setAttribute('aria-label', 'Connection profiles');
        const tool = ([id, label], words) => `<button type="button" class="lrt-wsconn-tool" data-press="${id}" title="${label}" aria-label="${label}"><i class="fa-solid ${faOf(id)}" aria-hidden="true"></i>${words ? `<span>${label}</span>` : ''}</button>`;
        nav.innerHTML = `<div class="lrt-wsconn-tools is-main">${CONN_MAIN.map(t => tool(t, true)).join('')}</div>`
            + `<div class="lrt-wsconn-tools">${CONN_MORE.map(t => tool(t, false)).join('')}</div>`
            + '<div class="lrt-wsside-grp">Connection profiles</div><div class="lrt-wsside-list" role="listbox" aria-label="Connection profiles"></div>';
        nav.addEventListener('click', e => {
            const b = e.target.closest('button');
            if (!b || b.disabled) return;
            if (b.dataset.press) { document.getElementById(b.dataset.press)?.click(); setTimeout(syncConn, 300); return; }
            const s2 = connSel();
            if (!s2 || b.dataset.v === undefined || s2.value === b.dataset.v) return;
            s2.value = b.dataset.v;
            s2.dispatchEvent(new Event('change', { bubbles: true }));
            syncConn();
        });
        const bar = panel.querySelector(':scope > .lrt-wsbar');
        if (bar) bar.after(nav); else panel.prepend(nav);
        panel.classList.add('lrt-ws-side');
        src?.classList.add('lrt-wsconn-src');
        // the connection manager redraws its list when a profile is made, renamed or deleted
        connMo?.disconnect();
        connMo = new MutationObserver(() => syncConn());
        connMo.observe(sel, { childList: true, subtree: true, characterData: true });
    }
    for (const b of nav.querySelectorAll('[data-press]')) b.disabled = !!document.getElementById(b.dataset.press)?.classList.contains('disabled');
    const opts = [...sel.options].map(o => [o.value, o.textContent.trim(), o.selected]);
    const sig = JSON.stringify(opts);
    if (sig !== connSig) {
        connSig = sig;
        const list = nav.querySelector('.lrt-wsside-list');
        list.replaceChildren(...opts.map(([v, label, on]) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'lrt-secnav-btn' + (on ? ' is-on' : '') + (v ? '' : ' is-none');
            b.dataset.v = v;
            b.dataset.label = label;
            b.setAttribute('role', 'option');
            b.setAttribute('aria-selected', String(on));
            b.textContent = label;
            b.title = label;
            return b;
        }));
    }
    refreshBar('rm_api_block');
}

export function watchWsp() {
    // the preset or the connection changing changes what the title bar says
    let t = 0;
    const later = () => { clearTimeout(t); t = setTimeout(() => { for (const p of Object.values(WSP_PANELS)) refreshBar(p.id); }, 150); };
    document.addEventListener('change', e => { if (e.target?.closest?.('#left-nav-panel, #rm_api_block')) later(); }, true);
    document.addEventListener('lrt-sec-shown', e => refreshBar(e.detail?.id));
    const status = document.querySelectorAll('#rm_api_block .online_status_text');
    for (const el of status) new MutationObserver(later).observe(el, { childList: true, characterData: true, subtree: true });
    window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(updateWsp, 200); });
    document.addEventListener('keydown', onKey);
    // a panel opening, closing or being pinned
    let raf = 0;
    const onPanels = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; syncConn(); updateOpen(); }); };
    const holder = document.getElementById('top-settings-holder');
    if (holder) new MutationObserver(onPanels).observe(holder, { subtree: true, attributes: true, attributeFilter: ['class'] });
    document.addEventListener('change', e => { if (e.target?.id === 'connection_profiles') setTimeout(syncConn, 50); }, true);
    try {
        const { eventSource, event_types } = SillyTavern.getContext();
        if (event_types?.CONNECTION_PROFILE_LOADED) eventSource.on(event_types.CONNECTION_PROFILE_LOADED, () => setTimeout(syncConn, 50));
    } catch { /* no context yet */ }
    updateWsp();
}
