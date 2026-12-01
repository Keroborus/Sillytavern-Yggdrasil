// Long menus in sections (Layout → Panels → Split long menus into sections).
// AI Response (Chat Completion), User Settings and Formatting get a row of
// section buttons at the top and show one section at a time. SillyTavern's
// own elements stay where they are: the ones outside the chosen section just
// get a class that hides them. The split is worked out once, when a menu
// first opens, and section names come from SillyTavern's own headings (so a
// translated interface gets translated names). Nothing watches the page.

import { layout } from '../settings/store.js';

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
};

const built = new Map();   // panel id -> { nav, sections, current }
const storeKey = id => 'lrt-sec-' + id;

function enabled() {
    const html = document.documentElement;
    return html.classList.contains('lrt-on') && layout().sections !== false;
}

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
    b.nav.querySelectorAll('button').forEach(btn => {
        const on = btn.dataset.sec === key;
        btn.classList.toggle('is-on', on);
        btn.setAttribute('aria-selected', String(on));
    });
}

function teardown(id) {
    const b = built.get(id);
    if (!b) return;
    for (const s of b.sections) for (const el of s.els) el.classList.remove('lrt-sec-off');
    for (const col of b.columns) col.classList.remove('lrt-sec-empty');
    b.nav.remove();
    $id(id)?.classList.remove('lrt-sectioned', 'lrt-sec-search');
    built.delete(id);
}

function build(id) {
    const def = MENUS[id];
    const panel = $id(id);
    if (!def || !panel) return;
    const want = enabled() && (!def.when || def.when());
    if (!want) { teardown(id); return; }
    if (built.has(id)) return;
    const mount = def.mountBefore();
    if (!mount) return;
    const sections = def.sections()
        .map(s => ({ ...s, els: (s.els || []).filter(Boolean) }))
        .filter(s => s.els.length);
    if (sections.length < 2) return;
    const nav = document.createElement('div');
    nav.className = 'lrt-secnav';
    nav.setAttribute('role', 'tablist');
    for (const s of sections) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lrt-secnav-btn';
        btn.dataset.sec = s.key;
        btn.setAttribute('role', 'tab');
        btn.textContent = s.label;
        nav.appendChild(btn);
    }
    nav.addEventListener('click', e => {
        const btn = e.target.closest('.lrt-secnav-btn');
        if (!btn) return;
        show(id, btn.dataset.sec);
        nav.closest('.drawer-content, .scrollableInner')?.scrollTo({ top: 0 });
    });
    mount.before(nav);
    panel.classList.add('lrt-sectioned');
    built.set(id, { nav, sections, columns: (def.columns?.() || []).filter(Boolean), current: null });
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
        if (!enabled()) { teardown(id); continue; }
        if (panel.classList.contains('openDrawer') || built.has(id)) build(id);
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
