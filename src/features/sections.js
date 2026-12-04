// Long menus in sections (Layout → Panels → Split long menus into sections).
// AI Response (Chat Completion), User Settings and Formatting get a row of
// section buttons at the top and show one section at a time. SillyTavern's
// own elements stay where they are: the ones outside the chosen section just
// get a class that hides them. The split is worked out once, when a menu
// first opens, and section names come from SillyTavern's own headings (so a
// translated interface gets translated names). Nothing watches the page.

// 3.77: in the Workspace panel look (wsp.js) every one of these menus is in sections, Extensions
// too (one extension at a time), the row of buttons can be a list down the side with a search box,
// and the section showing is laid out on cards. Elements still stay where SillyTavern put them:
// the cards are classes on them, and only the list and the search box are new.

import { layout, ui } from '../settings/store.js';
import { isPhone } from '../settings/device.js';
import { lookOf } from './wsp.js';

const $id = id => document.getElementById(id);
const text = el => (el?.textContent || '').replace(/\s+/g, ' ').trim();
const headingOf = el => text(el?.querySelector(':scope > h4, :scope > .standoutHeader, :scope > div > h4, h4, .inline-drawer-header b, .inline-drawer-header'));
const closestBlock = id => $id(id)?.closest('.range-block, .inline-drawer, .flex-container, div');

// Each menu: where the section row goes, and its sections as
// { key, label, els: () => elements }. Elements not found are skipped.
const MENUS = {
    'user-settings-block': {
        mountBefore: () => $id('user-settings-block-content'),
        columns: () => [...($id('user-settings-block-content')?.children || [])],
        sections: () => {
            const custom = $id('UI-Customization');
            const charBlock = custom?.children[0];
            const misc = custom?.children[1];
            const css = $id('CustomCSS-block');
            const opts = $id('power-user-option-checkboxes');
            const chat = opts?.children[0];
            return [
                { key: 'theme', label: headingOf($id('UI-presets-block')) || 'Theme', els: [$id('UI-Theme-Block')] },
                { key: 'chat', label: headingOf(chat) || 'Chat', els: [chat] },
                { key: 'characters', label: headingOf(charBlock) || 'Characters', els: [charBlock] },
                { key: 'misc', label: headingOf(misc) || 'Miscellaneous', els: misc ? [...misc.children].filter(c => c !== css) : [] },
                { key: 'css', label: headingOf(css) || 'Custom CSS', els: [css] },
                { key: 'scripts', label: 'AutoComplete & STscript', els: opts ? [...opts.children].slice(1) : [] },
            ];
        },
        search: () => $id('settingsSearch'),
    },
    'AdvancedFormatting': {
        mountBefore: () => $id('ContextSettings')?.parentElement,
        columns: () => [...($id('ContextSettings')?.parentElement?.children || [])],
        sections: () => {
            const sys = $id('SystemPromptColumn');
            const kids = sys ? [...sys.children] : [];
            const rest = kids.slice(2).map((el, i) => ({ key: 'sys' + i, label: headingOf(el) || (el.querySelector('#tokenizer') ? 'Tokenizer' : 'More'), els: [el] }));
            return [
                { key: 'context', label: headingOf($id('ContextSettings')) || 'Context', els: [$id('ContextSettings')] },
                { key: 'instruct', label: headingOf($id('InstructSettingsColumn')) || 'Instruct', els: [$id('InstructSettingsColumn')] },
                { key: 'system', label: text(kids[0]) || 'System Prompt', els: kids.slice(0, 2) },
                ...rest,
            ];
        },
    },
    'left-nav-panel': {
        // Chat Completion only: other APIs fill this panel differently
        when: () => $id('main_api')?.value === 'openai',
        mountBefore: () => $id('respective-ranges-and-temps'),
        columns: () => ['common-gen-settings-block', 'respective-ranges-and-temps', 'advanced-ai-config-block'].map($id).filter(Boolean),
        sections: () => {
            const rbo = $id('range_block_openai');
            const quick = $id('main_prompt_quick_edit_textarea')?.closest('.inline-drawer');
            const util = $id('impersonation_prompt_restore')?.closest('.inline-drawer');
            const sampling = rbo ? [...rbo.children].filter(c => c !== quick && c !== util) : [];
            const pm = $id('completion_prompt_manager')?.closest('.range-block');
            const bias = $id('logit_bias_openai')?.closest('.range-block');
            const behaviour = $id('openai_settings')?.firstElementChild;
            return [
                { key: 'sampling', label: 'Sampling', els: sampling },
                { key: 'prompts', label: 'Prompts', els: [pm, quick, util] },
                { key: 'behaviour', label: 'Behaviour', els: [behaviour] },
                { key: 'bias', label: text(bias?.querySelector('.range-block-title')) || 'Logit Bias', els: [bias] },
            ];
        },
    },
    // 3.77: Workspace look only. Each extension's settings (anything with a drawer header) is a section.
    'rm_extensions_block': {
        onlyWs: true,
        fresh: true,   // extensions add their settings late, so the list is made again each time it opens
        mountBefore: () => $id('extensions_settings')?.parentElement,
        columns: () => ['extensions_settings', 'extensions_settings2'].map($id).filter(Boolean),
        sections: () => extSections(),
    },
};

// SillyTavern's own extensions sit in these boxes of its page; the rest were installed (some installed
// extensions use the .extension_container class too, so it's the box, not the class, that counts)
const ST_BOXES = new Set(["assets_container", "typing_indicator_container", "expressions_container", "sd_container", "tts_container", "rvc_container", "stt_container", "audio_container", "silence_container", "objective_container", "blip_container", "live2d_container", "vrm_container", "timelines_container", "webllm_container", "rss_container", "websearch_container", "emulatorjs_container", "qr_container", "translation_container", "caption_container", "idle_container", "summarize_container", "hypebot_container", "regex_container", "vectors_container", "randomizer_container", "chromadb_container", "message_limit_container", "injects_container", "accuweather_container", "dice_container"]);
// SillyTavern's (deprecated) Extras API rows, under the columns
const extrasEls = () => {
    const col = $id('extensions_settings2'), out = [];
    for (let el = col?.nextElementSibling; el; el = el.nextElementSibling) if (!el.matches('.lrt-secnav, .lrt-wsside')) out.push(el);
    return out;
};
function extSections() {
    const out = [], seen = new Set();
    for (const col of ['extensions_settings', 'extensions_settings2'].map($id).filter(Boolean)) {
        for (const el of col.children) {
            const head = el.querySelector('.inline-drawer-header');
            if (!head || getComputedStyle(el).display === 'none') continue;
            const label = text(head.querySelector('b')) || text(head);
            if (!label) continue;
            let key = 'x-' + (el.id || label).replace(/[^\w]+/g, '-').toLowerCase();
            while (seen.has(key)) key += '-';
            seen.add(key);
            out.push({ key, label, group: ST_BOXES.has(el.id) ? 'Built in' : 'Installed', els: [el], open: el.matches('.inline-drawer') ? el : el.querySelector('.inline-drawer') });
        }
    }
    const extras = extrasEls();
    if (extras.some(el => el.querySelector('#extensions_url'))) out.push({ key: 'x-extras-api', label: 'Extras API', group: 'Built in', els: extras, span: true });
    return out.sort((a, b) => (a.group === b.group ? a.label.localeCompare(b.label) : a.group === 'Installed' ? -1 : 1));
}

// Extensions that load late, or Extension Order moving them between the columns: the list is made again
let extMo = null, extT = 0;
function watchExtColumns(on) {
    if (!on) { extMo?.disconnect(); extMo = null; return; }
    if (extMo) return;
    extMo = new MutationObserver(() => {
        clearTimeout(extT);
        extT = setTimeout(() => { if (built.has('rm_extensions_block')) { teardown('rm_extensions_block'); build('rm_extensions_block'); } }, 200);
    });
    for (const c of ['extensions_settings', 'extensions_settings2'].map($id).filter(Boolean)) extMo.observe(c, { childList: true });
}

const built = new Map();   // panel id -> { nav, sections, current }
const storeKey = id => 'lrt-sec-' + id;

// 3.77: the Workspace look, unless the panel is pinned (pinned panels keep SillyTavern's look)
const wsOn = id => lookOf(id) === 'ws' && !$id(id)?.classList.contains('pinnedOpen');
function enabled(id) {
    if (!document.documentElement.classList.contains('lrt-on')) return false;
    if (wsOn(id)) return true;   // 3.77: the Workspace look is always in sections
    return !MENUS[id]?.onlyWs && layout().sections !== false;
}
// 3.77: the section buttons as a row along the top, or a list down the side (Workspace look)
function modeOf(id, n) {
    if (!wsOn(id) || isPhone()) return 'top';
    const side = ui()?.wsp?.side || 'long';
    return side === 'never' ? 'top' : side === 'always' ? 'side' : n >= 4 ? 'side' : 'top';
}

// ------------------------------------------------------------ 3.77: cards ---
const CARD_CLS = ['lrt-ws-card', 'lrt-ws-span', 'lrt-ws-cardgrid', 'lrt-ws-head', 'lrt-ws-open'];
const isHeading = el => /^(H[1-6]|HR)$/.test(el.tagName) || el.classList.contains('standoutHeader');
const wideContent = el => !!el.querySelector('textarea, #completion_prompt_manager, table');
function clearCards(b) {
    for (const el of b.carded || []) el.classList.remove(...CARD_CLS, 'lrt-ws-grid');
    b.carded = [];
}
function cardsFor(b, sec) {
    clearCards(b);
    if (!b.ws || !sec) return;
    const mark = (el, ...c) => { el.classList.add(...c); b.carded.push(el); };
    if (sec.open) mark(sec.open, 'lrt-ws-open');
    const els = sec.els;
    const parents = new Set(els.map(el => el.parentElement));
    // many small rows under one parent (all the samplers, say): the parent is one card, laid out in a grid
    if (els.length > 6 && parents.size === 1) {
        const parent = [...parents][0];
        if (parent && !parent.classList.contains('drawer-content')) { mark(parent, 'lrt-ws-card', 'lrt-ws-cardgrid', 'lrt-ws-span'); if (parent.parentElement) mark(parent.parentElement, 'lrt-ws-grid'); return; }
    }
    for (const p of parents) if (p && !p.classList.contains('drawer-content')) mark(p, 'lrt-ws-grid');
    const cards = els.filter(el => !isHeading(el));
    for (const el of els) {
        if (isHeading(el)) { mark(el, 'lrt-ws-head'); continue; }
        mark(el, 'lrt-ws-card');
        if (cards.length === 1 || sec.span || wideContent(el)) el.classList.add('lrt-ws-span');
    }
}

// a section's words, for the side list's search box
const wordsOf = s => (s._words ??= (s.label + ' ' + s.els.map(el => el.textContent).join(' ')).replace(/\s+/g, ' ').toLowerCase().slice(0, 20000));

function show(id, key) {
    const b = built.get(id);
    if (!b) return;
    if (!b.sections.some(s => s.key === key)) key = b.sections[0].key;
    b.current = key;
    try { localStorage.setItem(storeKey(id), key); } catch { /* not available */ }
    for (const s of b.sections) for (const el of s.els) el.classList.toggle('lrt-sec-off', s.key !== key);
    // a column holding nothing of this section folds away
    const cur = b.sections.find(s => s.key === key);
    for (const col of b.columns) col.classList.toggle('lrt-sec-empty', !cur.els.some(el => col === el || col.contains(el)));
    b.nav.querySelectorAll('button[data-sec]').forEach(btn => {
        const on = btn.dataset.sec === key;
        btn.classList.toggle('is-on', on);
        btn.setAttribute('aria-selected', String(on));
    });
    cardsFor(b, cur);
    document.dispatchEvent(new CustomEvent('lrt-sec-shown', { detail: { id } }));
}

function teardown(id) {
    const b = built.get(id);
    if (!b) return;
    for (const s of b.sections) for (const el of s.els) el.classList.remove('lrt-sec-off');
    for (const col of b.columns) col.classList.remove('lrt-sec-empty');
    clearCards(b);
    b.nav.remove();
    $id(id)?.classList.remove('lrt-sectioned', 'lrt-sec-search', 'lrt-ws-side');
    built.delete(id);
    if (id === 'rm_extensions_block') watchExtColumns(false);
    document.dispatchEvent(new CustomEvent('lrt-sec-shown', { detail: { id } }));
}

function build(id) {
    const def = MENUS[id];
    const panel = $id(id);
    if (!def || !panel) return;
    const want = enabled(id) && (!def.when || def.when());
    if (!want) { teardown(id); return; }
    if (built.has(id)) return;
    const mount = def.mountBefore();
    if (!mount) return;
    const sections = def.sections()
        .map(s => ({ ...s, els: (s.els || []).filter(Boolean) }))
        .filter(s => s.els.length);
    if (sections.length < (wsOn(id) ? 1 : 2)) return;
    const mode = modeOf(id, sections.length), ws = wsOn(id);
    const nav = document.createElement(mode === 'side' ? 'nav' : 'div');
    nav.className = mode === 'side' ? 'lrt-wsside' : 'lrt-secnav';
    let list = nav;
    if (mode === 'side') {
        nav.setAttribute('aria-label', 'Sections');
        nav.innerHTML = '<label class="lrt-wsside-find"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input type="search" placeholder="Find a setting" aria-label="Find a section or setting"></label><div class="lrt-wsside-list" role="tablist" aria-orientation="vertical"></div>';
        list = nav.querySelector('.lrt-wsside-list');
    } else nav.setAttribute('role', 'tablist');
    let group = '';
    for (const s of sections) {
        if (mode === 'side' && s.group && s.group !== group) {
            group = s.group;
            const g = document.createElement('div');
            g.className = 'lrt-wsside-grp';
            g.textContent = group;
            list.appendChild(g);
        }
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lrt-secnav-btn';
        btn.dataset.sec = s.key;
        btn.dataset.label = s.label;
        btn.setAttribute('role', 'tab');
        btn.textContent = s.label;
        list.appendChild(btn);
    }
    nav.addEventListener('click', e => {
        const btn = e.target.closest('.lrt-secnav-btn');
        if (!btn) return;
        show(id, btn.dataset.sec);
        const scroller = nav.closest('.scrollableInner') || nav.closest('.drawer-content');
        scroller?.scrollTo({ top: 0 });
    });
    if (mode === 'side') {
        // the search box: sections whose name or settings have the words
        nav.querySelector('input').addEventListener('input', function () {
            const q = this.value.trim().toLowerCase();
            for (const btn of list.querySelectorAll('.lrt-secnav-btn')) {
                const s = sections.find(x => x.key === btn.dataset.sec);
                btn.hidden = !!q && !q.split(/\s+/).every(w => wordsOf(s).includes(w));
            }
            for (const g of list.querySelectorAll('.lrt-wsside-grp')) {
                let n = g.nextElementSibling, any = false;
                while (n && !n.classList.contains('lrt-wsside-grp')) { if (!n.hidden) any = true; n = n.nextElementSibling; }
                g.hidden = !any;
            }
        });
        // in the panel's scrolling box, under the title bar
        const scroller = panel.querySelector(':scope > .scrollableInner') || panel;
        const bar = scroller.querySelector(':scope > .lrt-wsbar');
        if (bar) bar.after(nav); else scroller.prepend(nav);
        panel.classList.add('lrt-ws-side');
    } else mount.before(nav);
    panel.classList.add('lrt-sectioned');
    built.set(id, { nav, sections, columns: (def.columns?.() || []).filter(Boolean), current: null, mode, ws, carded: [] });
    if (id === 'rm_extensions_block') watchExtColumns(true);
    let saved = null;
    try { saved = localStorage.getItem(storeKey(id)); } catch { /* not available */ }
    show(id, saved || sections[0].key);
    // User Settings' own search: while it has text, every section shows so matches can be found
    const search = def.search?.();
    if (search && !search.dataset.lrtSec) {
        search.dataset.lrtSec = '1';
        search.addEventListener('input', () => panel.classList.toggle('lrt-sec-search', !!search.value.trim()));
    }
}

/** Build (or undo) the sections for whichever of the three menus is open. Cheap to call. */
export function updateSections() {
    for (const id of Object.keys(MENUS)) {
        const panel = $id(id);
        if (!panel) continue;
        if (!enabled(id)) { teardown(id); continue; }
        const b = built.get(id), open = panel.classList.contains('openDrawer');
        // 3.77: the look or the list's place changed, or a menu made fresh each time was closed
        if (b && (b.ws !== wsOn(id) || b.mode !== modeOf(id, b.sections.length) || (MENUS[id].fresh && !open))) teardown(id);
        if (open || built.has(id)) build(id);
    }
}

export function watchSections() {
    // the menus open and close through their classes; switching API changes the AI Response panel
    const holder = $id('top-settings-holder');
    let raf = 0;
    const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; updateSections(); }); };
    if (holder) new MutationObserver(schedule).observe(holder, { subtree: true, attributes: true, attributeFilter: ['class'] });
    $('#main_api').on('change', () => { teardown('left-nav-panel'); setTimeout(updateSections, 300); });
    schedule();
}
