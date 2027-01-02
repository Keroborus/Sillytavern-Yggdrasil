// 3.63: the portrait card (Messages → Portrait card; values in p.pcard, src/settings/pcard.js).
// css/pcard.css lays each message out as one card: the picture (.mesAvatarWrapper) on the left,
// the message (.mes_block) in the middle, and the message's buttons and swipes (.lrt-pcd-acts, added
// here) in a column on the right, a bar under the box, or a bar in the gap under the message.
//
// What this file adds to each message, and nothing else (SillyTavern's own parts are only hidden):
// - .lrt-pcd-foot in the picture column: the name, and the place the details strip moves into
//   (Characters → Details → "On the portrait card's picture"; src/features/meta.js puts it there)
// - .lrt-pcd-acts: numbered swipes (paged past five) and the buttons. The buttons stand in for
//   SillyTavern's own (Edit, Branch, Copy) and click them, so every other extension's handlers
//   still run; "…" lists every other button the message has, extensions' ones too.
// - --lrt-pcd-art: the full-size picture, so a big portrait isn't the blurry thumbnail
// - .lrt-lore: Lore used chips (from Lorekeeper 2.4.0), with any layout, not only the card
//
// It repaints a message when SillyTavern draws, swipes or changes it, and watches only each
// message's own class (SillyTavern marks the swipeable ones there), so streaming costs nothing.
//
// 3.86: the same parts draw Avatar → Kind → Panel (cfg.open, html.lrt-pnl): the picture with its band
// (name, details and the buttons, which go into the band), but no card. The message keeps its own box
// (Box, Avatar place, swipes and the rest), so every other setting still reaches it.

import { ctx } from '../st.js';
import { assetUrl } from '../util/fresh.js';
import { PHONE_MAX } from '../settings/device.js';
import { paintMeta, paintAll as paintAllMeta } from './meta.js';
import { PCARD_SHAPE_K } from '../settings/pcard.js';
import { openLoreCard, closeLoreCard } from './lorecard.js';
import { loreList } from '../util/lore.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const cssUrl = u => `url("${String(u).replace(/["\\\n\r]/g, encodeURIComponent)}")`;
const fullSize = src => {
    const m = String(src).match(/\/thumbnail\?type=(avatar|persona)&file=([^&]+)/);
    return m ? (m[1] === 'avatar' ? '/characters/' : '/User Avatars/') + m[2] : src;
};

let cfg = null;          // { card, actions, swipes, art, lore, loreAlways } while anything is on
let sig = '';
let watcher = null;
let phoneMq = null;
const PAGE = 5;          // up to this many swipes are all shown; more are paged

// SillyTavern's buttons the card shows directly, in order; the rest go in "…"
const DIRECT = [
    ['.mes_edit', 'Edit', 'fa-pencil'],
    ['.mes_create_branch', 'Branch', 'fa-code-branch'],
    ['.mes_copy', 'Copy', 'fa-copy'],
];

// ------------------------------------------------------------------ painting --

function nameOf(mes) {
    return (mes.querySelector('.mes_block .ch_name .name_text')?.textContent || mes.getAttribute('ch_name') || '').trim();
}

function footOf(mes) {
    const wrap = mes.querySelector(':scope > .mesAvatarWrapper');
    if (!wrap) return null;
    // 3.64.2: inside the picture (.avatar), so the name and details travel with it
    const host = wrap.querySelector(':scope > .avatar') || wrap;
    let foot = wrap.querySelector('.lrt-pcd-foot');
    if (foot && foot.parentElement !== host) host.append(foot);
    if (!foot) {
        foot = document.createElement('div');
        foot.className = 'lrt-pcd-foot';
        // 3.64.1: the name is built like SillyTavern's (.ch_name .name_text), so Fonts → Name, the name
        // colours, the heading font and the style's own name rules all reach it
        foot.innerHTML = '<div class="ch_name lrt-pcd-name"><span class="name_text"></span></div><span class="lrt-pcd-rule" aria-hidden="true"></span>';
        host.append(foot);
    }
    const n = foot.querySelector('.lrt-pcd-name > .name_text'), name = nameOf(mes);
    if (n.textContent !== name) n.textContent = name;
    return foot;
}

/** The swipe numbers for one message: all of them up to five, else 1 … 6 [7] 8 … 12. */
function swipeHtml(mes, m) {
    if (cfg.swipes !== 'numbers' || !m || m.is_user || m.is_system) return '';
    const shown = mes.classList.contains('swipes_visible') || mes.classList.contains('last_swipe');
    if (!shown || document.body.classList.contains('hideAllSwipeButtons')) return '';
    const n = Math.max(1, Array.isArray(m.swipes) ? m.swipes.length : 1);
    const cur = Math.min(n, Math.max(1, Number(m.swipe_id ?? 0) + 1));
    const canNew = mes.classList.contains('last_swipe') || mes.classList.contains('last_mes');
    const pill = i => `<button type="button" class="lrt-pcd-sw${i === cur ? ' is-on' : ''}" data-pcd="swipe" data-n="${i}" aria-label="Swipe ${i}${i === cur ? ', shown' : ''}"${i === cur ? ' aria-current="true"' : ''}>${i}</button>`;
    const gap = '<span class="lrt-pcd-gap" aria-hidden="true"></span>';
    let seq = [];
    if (n <= PAGE) for (let i = 1; i <= n; i++) seq.push(i);
    else {
        const lo = Math.max(2, Math.min(cur - 1, n - 3)), hi = Math.min(n - 1, Math.max(cur + 1, 4));
        seq.push(1);
        if (lo > 2) seq.push('gap');
        for (let i = lo; i <= hi; i++) seq.push(i);
        if (hi < n - 1) seq.push('gap');
        seq.push(n);
    }
    const parts = [
        `<button type="button" class="lrt-pcd-arrow" data-pcd="prev" aria-label="Previous swipe"${cur <= 1 ? ' disabled' : ''}><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>`,
        ...seq.map(i => i === 'gap' ? gap : pill(i)),
        `<button type="button" class="lrt-pcd-arrow" data-pcd="next" aria-label="Next swipe"${cur >= n && !canNew ? ' disabled' : ''}><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>`,
    ];
    if (canNew) parts.push('<button type="button" class="lrt-pcd-sw lrt-pcd-new" data-pcd="new" aria-label="New swipe" title="Write another reply">+</button>');
    // 3.65.0: on a phone (flat) the count stands in for the numbers, so it's there from two swipes up
    if (n > PAGE || (n > 1 && flatNow())) parts.push(`<button type="button" class="lrt-pcd-count" data-pcd="all" aria-label="All ${n} swipes" aria-haspopup="true" title="All ${n} swipes"><b>${cur}</b>/${n}</button>`);
    return `<div class="lrt-pcd-swipes" role="group" aria-label="Swipes">${parts.join('')}</div>`;
}

// 3.74.1: the Message Actions extension (settings key messageActions) decides, per button, whether
// it sits on the message, goes in its ☰ menu or is hidden. The card has no room for SillyTavern's
// row, so it follows those choices itself: "Shown" buttons stand on the card, "In menu" ones go in
// "…", "Hidden" ones are left out. Message Actions hides tucked buttons with a stylesheet; while
// html.mact-probe is set that stylesheet is lifted, so SillyTavern's own visibility can be read.
function mactPlaces() {
    const a = ctx().extensionSettings?.messageActions;
    return a?.enabled && document.documentElement.classList.contains('mact-on') ? (a.place || {}) : null;
}
const placeOf = (b, places) => {
    if (!places || !b) return null;
    for (const c of b.classList) if (places[c]) return places[c];
    return null;
};
function probing(fn) {
    const root = document.documentElement, had = root.classList.contains('mact-probe');
    if (!had) root.classList.add('mact-probe');
    try { return fn(); } finally { if (!had) root.classList.remove('mact-probe'); }
}

function buttonsHtml(mes) {
    const out = [], places = mactPlaces();
    const proxy = (sel, label, icons) => `<button type="button" class="lrt-pcd-btn" data-pcd="proxy" data-sel="${esc(sel)}" aria-label="${esc(label)}" title="${esc(label)}"><i class="${esc(icons)}" aria-hidden="true"></i></button>`;
    // 3.74.2: every button Message Actions has as "Shown" stands on the card, with its own icon;
    // 3.74.4: in Message Actions' order (Edit, Branch and Copy included)
    if (places) for (const x of shownByMact(mes, places)) out.push(proxy(x.sel, x.label, x.icons));
    else for (const [sel, label, icon] of DIRECT) {
        const b = mes.querySelector(`.mes_buttons ${sel}`);
        if (!b || b.style.display === 'none') continue;
        out.push(proxy(sel, label, `fa-solid ${icon}`));
    }
    out.push('<button type="button" class="lrt-pcd-btn" data-pcd="more" aria-label="More actions" aria-haspopup="true" title="More"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i></button>');
    return `<div class="lrt-pcd-btns">${out.join('')}</div>`;
}

// 3.74.3: every button in the message's row and its extra-buttons drawer. Some extensions' buttons
// (Memory Books' scene start/end) don't carry SillyTavern's .mes_button class, so it can't be the test.
const ROW_BUTTONS = '.mes_buttons .mes_button, .mes_buttons .extraMesButtons > div';

/** 3.74.2: the message's buttons (besides Edit, Branch, Copy) that Message Actions shows on the message.
 *  Message Actions only hides tucked buttons, so a "Shown" one's computed display is SillyTavern's own. */
function shownByMact(mes, places) {
    const direct = new Map(DIRECT.map(([s, l, i]) => [s.slice(1), [l, i]]));
    const rank = mactRank(), seen = new Set(), out = [];
    for (const b of mes.querySelectorAll(ROW_BUTTONS)) {
        if (b.classList.contains('extraMesButtonsHint')) continue;
        const key = [...b.classList].find(c => places[c]) || [...b.classList].find(c => direct.has(c));
        if (!key || seen.has(key)) continue;
        // Edit, Branch and Copy stay on the card unless Message Actions says otherwise
        if ((places[key] || (direct.has(key) ? 'inline' : null)) !== 'inline') continue;
        if (b.style.display === 'none' || getComputedStyle(b).display === 'none') continue;
        seen.add(key);
        const d = direct.get(key);
        const label = d ? d[0] : (b.getAttribute('title') || b.dataset.tooltip || b.getAttribute('aria-label') || key).split('\n')[0].trim();
        out.push({ key, sel: '.' + CSS.escape(key), label, icons: d ? `fa-solid ${d[1]}` : (iconsOf(b) || 'fa-solid fa-circle') });
    }
    return out.sort((x, y) => rank(x.key) - rank(y.key));
}
/** 3.74.4: a button's place in Message Actions' order (messageActions.order); unknown ones go last. */
function mactRank() {
    const order = ctx().extensionSettings?.messageActions?.order;
    const at = new Map((Array.isArray(order) ? order : []).map((k, i) => [k, i]));
    return key => at.has(key) ? at.get(key) : 1e6;
}

/** 3.63.2: while a message is being edited, SillyTavern shows its edit buttons (inline display) */
function editing(mes) {
    const eb = mes.querySelector('.mes_edit_buttons');
    return !!eb && !!eb.style.display && eb.style.display !== 'none';
}
const iconsOf = b => [...b.classList].filter(c => /^fa-/.test(c) || ['fa', 'fa-solid', 'fa-regular'].includes(c)).join(' ');
/** The edit buttons (Confirm, Copy, Add reasoning, Delete, Up, Down, Cancel) as stand-ins in the card's column or bar. */
function editHtml(mes) {
    const out = [];
    for (const b of mes.querySelectorAll('.mes_edit_buttons > .menu_button')) {
        if (b.style.display === 'none' || getComputedStyle(b).display === 'none') continue;
        const sel = [...b.classList].find(c => c.startsWith('mes_edit_'));
        if (!sel) continue;
        const label = (b.getAttribute('title') || '').trim() || sel.replace('mes_edit_', '');
        const off = b.classList.contains('disabled');
        out.push(`<button type="button" class="lrt-pcd-btn${sel === 'mes_edit_done' ? ' is-primary' : ''}" data-pcd="edit" data-sel=".${sel}" aria-label="${esc(label)}" title="${esc(label)}"${off ? ' disabled' : ''}><i class="${esc(iconsOf(b))}" aria-hidden="true"></i></button>`);
    }
    return `<div class="lrt-pcd-btns lrt-pcd-editbtns" role="group" aria-label="Editing">${out.join('')}</div>`;
}

function actsOf(mes, m) {
    // 3.86: on the panel the buttons sit in the picture's band, under the details
    const host = cfg.open ? footOf(mes) : mes;
    let acts = mes.querySelector('.lrt-pcd-acts');
    if (cfg.actions === 'st' || !host) { acts?.remove(); return; }
    if (acts && acts.parentElement !== host) { acts.remove(); acts = null; }
    if (!acts) {
        acts = document.createElement('div');
        acts.className = 'lrt-pcd-acts';
        acts.setAttribute('role', 'toolbar');
        acts.setAttribute('aria-label', 'Message actions');
        host.append(acts);
    }
    const ed = editing(mes);
    const html = ed ? editHtml(mes) : swipeHtml(mes, m) + buttonsHtml(mes);
    acts.classList.toggle('is-editing', ed);
    if (acts.dataset.html !== html) {
        acts.dataset.html = html;
        acts.innerHTML = html;
    }
    acts.classList.toggle('has-swipes', html.includes('lrt-pcd-swipes'));
}

function artOf(mes) {
    const src = mes.querySelector('.mesAvatarWrapper .avatar img')?.src;
    if (!cfg.art || !src) { mes.style.removeProperty('--lrt-pcd-art'); return; }
    const url = cssUrl(fullSize(src));
    if (mes.style.getPropertyValue('--lrt-pcd-art') !== url) mes.style.setProperty('--lrt-pcd-art', url);
}

/** Lore used chips under a reply (Lorekeeper 2.4.0 saves the list with it). */
// 3.65.0: each chip can name the keyword that brought the entry in (Lorekeeper 2.5.0 records it), chips can be
// grouped under their lorebook, and chosen lorebooks are left out.
const whyText = x => x.constant ? 'always on' : x.why?.by ? `“${x.why.key}” in ${x.why.by}` : x.why?.key ? `“${x.why.key}”${x.why.also ? ` + “${x.why.also}”` : ''}` : '';
function loreOf(mes, m) {
    const block = mes.querySelector(':scope > .mes_block');
    let row = block?.querySelector(':scope > .lrt-lore');
    const raw = cfg.lore && m && !m.is_user ? loreList(m.extra) : null;
    const list = raw ? raw.filter(x => !cfg.loreHide.has(x.world)) : null;
    const always = list ? list.filter(x => x.constant) : [];
    const picked = list ? list.filter(x => !x.constant) : [];
    const chip = x => {
        const why = whyText(x), tip = `${x.world} · ${x.title}${why ? `\nBrought in by ${why}` : ''}`;
        const small = cfg.loreWhy === 'chip' && x.why?.key ? `<small class="lrt-lore-why">${esc(x.why.by ? `via ${x.why.by}` : x.why.key)}</small>` : '';
        return `<button type="button" class="lrt-lore-chip" data-pcd="lore"${cfg.loreClick === 'card' ? ' aria-haspopup="dialog" aria-expanded="false"' : ''} data-book="${esc(x.world)}" data-uid="${esc(x.uid)}" title="${esc(cfg.loreWhy === 'off' ? `${x.world} · ${x.title}` : tip)}">${esc(x.title)}${small}</button>`;
    };
    // 3.63.1: only the first few, the rest behind "+N more" (opened per message, until the chat changes)
    let all = cfg.loreAlways === 'show' ? picked.concat(always) : picked;
    if (cfg.loreGroup === 'book') {   // each lorebook's entries together, books in the order they first appear
        const order = [...new Set(all.map(x => x.world))];
        all = order.flatMap(w => all.filter(x => x.world === w));
    }
    const open = mes.dataset.lrtLoreOpen === '1';
    const cut = cfg.loreMax > 0 && all.length > cfg.loreMax && !open ? cfg.loreMax : all.length;
    let chips = [], book = null;
    for (const x of all.slice(0, cut)) {
        if (cfg.loreGroup === 'book' && x.world !== book) { if (book !== null) chips.push('<span class="lrt-lore-br" aria-hidden="true"></span>'); book = x.world; chips.push(`<span class="lrt-lore-book">${esc(book)}</span>`); }
        chips.push(chip(x));
    }
    if (cut < all.length) chips.push(`<button type="button" class="lrt-lore-chip lrt-lore-more" data-pcd="lore-more" aria-expanded="false" title="${esc(all.slice(cut).map(x => x.title).join(', '))}">+${all.length - cut} more</button>`);
    else if (open && cfg.loreMax > 0 && all.length > cfg.loreMax) chips.push('<button type="button" class="lrt-lore-chip lrt-lore-more" data-pcd="lore-more" aria-expanded="true">Show fewer</button>');
    if (cfg.loreAlways === 'fold' && always.length) chips.push(`<span class="lrt-lore-chip lrt-lore-fold" tabindex="0" title="${esc(always.map(x => `${x.world} · ${x.title}`).join('\n'))}">+${always.length} always on</span>`);
    if (!chips.length) { row?.remove(); return; }
    if (!row) {
        row = document.createElement('div');
        row.className = 'lrt-lore';
        row.setAttribute('aria-label', 'Lore used');
        const after = block.querySelector(':scope > .mes_text');
        after ? after.after(row) : block.append(row);
    }
    row.classList.toggle('is-grouped', cfg.loreGroup === 'book');
    const html = `<span class="lrt-lore-h"><i class="fa-solid fa-book-open" aria-hidden="true"></i>Lore used</span>${chips.join('')}`;
    if (row.dataset.html !== html) { row.dataset.html = html; row.innerHTML = html; }
}

function paint(mes) {
    if (!cfg || !mes?.classList?.contains('mes')) return;
    const id = Number(mes.getAttribute('mesid'));
    const m = Number.isFinite(id) ? ctx().chat?.[id] : null;
    if (cfg.card) {
        const had = !!mes.querySelector(':scope > .mesAvatarWrapper .lrt-pcd-foot');
        footOf(mes);
        if (!had) paintMeta(mes);   // the details move into the band that was just added
        actsOf(mes, m);
        artOf(mes);
    }
    loreOf(mes, m);
    watch(mes);
}
/**
 * 3.65.0: the Customize preview's sample messages. They are copies of your own messages, so their card parts
 * came along as they were; here they're drawn again from the sample's own data (its swipes and lore), with
 * whatever the settings are now.
 */
export function previewParts(el, m) {
    if (!el) return;
    if (!cfg) { el.querySelectorAll(':scope .lrt-pcd-foot, :scope > .lrt-pcd-acts, :scope .lrt-lore').forEach(x => x.remove()); return; }
    if (cfg.card) { footOf(el); actsOf(el, m); artOf(el); }
    else el.querySelectorAll(':scope .lrt-pcd-foot, :scope > .lrt-pcd-acts').forEach(x => x.remove());
    if (cfg.lore) loreOf(el, m); else el.querySelector(':scope > .mes_block > .lrt-lore')?.remove();
}

export function paintAll() {
    if (!cfg) return;
    document.querySelectorAll('#chat > .mes').forEach(paint);
}
function clearAll() {
    closePop();
    document.querySelectorAll('#chat .lrt-pcd-foot, #chat .lrt-pcd-acts, #chat .lrt-lore').forEach(el => el.remove());
    document.querySelectorAll('#chat > .mes').forEach(m => { m.style.removeProperty('--lrt-pcd-art'); delete m.dataset.lrtPcdWatched; });
    watcher?.disconnect();
    paintAllMeta();   // a strip that sat in a band goes back under the picture
}
/** SillyTavern marks which message can be swiped on the message's own class. */
function watch(mes) {
    if (!watcher) watcher = new MutationObserver(recs => {
        const seen = new Set();
        for (const r of recs) {
            const m = r.target.closest?.('#chat > .mes');
            if (m && !seen.has(m)) { seen.add(m); paint(m); }
        }
    });
    if (mes.dataset.lrtPcdWatched) return;
    mes.dataset.lrtPcdWatched = '1';
    watcher.observe(mes, { attributes: true, attributeFilter: ['class'] });
    // 3.63.2: editing starts and ends here (SillyTavern sets the row's display, and marks Up/Down disabled)
    const eb = mes.querySelector('.mes_edit_buttons');
    if (eb) watcher.observe(eb, { attributes: true, subtree: true, attributeFilter: ['style', 'class'] });
}

// ------------------------------------------------------------------ actions --

let pop = null;
function closePop() {
    if (!pop) return;
    pop.el.remove();
    pop.btn?.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', onOutside, true);
    document.removeEventListener('keydown', onPopKey, true);
    pop = null;
}
function onOutside(e) { if (pop && !pop.el.contains(e.target) && e.target !== pop.btn && !pop.btn?.contains(e.target)) closePop(); }
function onPopKey(e) { if (e.key === 'Escape' && pop) { const b = pop.btn; closePop(); b?.focus(); e.stopPropagation(); } }
function openPop(btn, html, cls) {
    const same = pop?.btn === btn;
    closePop();
    if (same) return;
    const el = document.createElement('div');
    el.className = `lrt-pcd-pop ${cls}`;
    el.setAttribute('role', 'menu');
    el.innerHTML = html;
    const acts = btn.closest('.lrt-pcd-acts');
    acts.append(el);
    // in the column: level with the button (kept inside the card)
    el.style.setProperty('--lrt-pop-y', `${Math.max(6, Math.min(btn.offsetTop - 6, acts.clientHeight - el.offsetHeight - 6))}px`);
    btn.setAttribute('aria-expanded', 'true');
    pop = { el, btn };
    document.addEventListener('pointerdown', onOutside, true);
    document.addEventListener('keydown', onPopKey, true);
    el.querySelector('button')?.focus();
}

/** Every other button the message has (SillyTavern's and extensions'), for the "…" list. */
function moreButtons(mes) {
    const places = mactPlaces();
    return places ? probing(() => collectMore(mes, places)) : collectMore(mes, null);
}
function collectMore(mes, places) {
    const direct = new Set(DIRECT.map(([s]) => s.slice(1)));
    const out = [];
    for (const b of mes.querySelectorAll(ROW_BUTTONS)) {
        if (b.classList.contains('extraMesButtonsHint')) continue;
        const place = placeOf(b, places);
        if (place === 'hidden') continue;
        // Edit, Branch and Copy stand on the card, unless Message Actions put them in its menu;
        // 3.74.2: so do the other buttons Message Actions has as "Shown"
        const isDirect = [...b.classList].some(c => direct.has(c));
        if (isDirect && place !== 'menu') continue;
        if (!isDirect && place === 'inline') continue;
        // hidden by SillyTavern for this message (an element's own display, whatever its box does)
        if (b.style.display === 'none' || getComputedStyle(b).display === 'none') continue;
        const label = (b.getAttribute('title') || b.dataset.tooltip || b.getAttribute('aria-label') || b.textContent || '').split('\n')[0].trim();
        if (!label) continue;
        const icons = [...b.classList].filter(c => /^fa-/.test(c) || ['fa', 'fa-solid', 'fa-regular'].includes(c)).join(' ');
        out.push({ b, label, icons, key: places ? [...b.classList].find(c => places[c]) : null });
    }
    // 3.74.4: in Message Actions' order
    if (places) { const rank = mactRank(); out.sort((x, y) => rank(x.key) - rank(y.key)); }
    // 3.75: the reasoning block's own buttons sit in its header, and only while it is open; on the card
    // they are here instead (Edit opens the block first, so the box to type in shows)
    const rd = mes.classList.contains('reasoning') && mes.querySelector('.mes_reasoning_details[data-has-content="true"]');
    if (rd) for (const [sel, label, icons] of REASONING_BUTTONS) {
        const b = rd.querySelector(sel);
        if (b) out.push({ b, label, icons, open: sel === '.mes_reasoning_edit' ? rd : null });
    }
    return out;
}
const REASONING_BUTTONS = [
    ['.mes_reasoning_edit', 'Edit reasoning', 'fa-solid fa-pencil'],
    ['.mes_reasoning_copy', 'Copy reasoning', 'fa-solid fa-copy'],
    ['.mes_reasoning_close_all', 'Fold every reasoning block', 'fa-solid fa-minimize'],
];

/** Presses one of SillyTavern's buttons: some answer a click, Copy and Prompt answer pointerup. */
function press(el) {
    if (!el) return;
    try { el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerType: 'mouse', isPrimary: true })); } catch { /* old browsers */ }
    el.click();
}

async function toSwipe(mes, target) {
    const c = ctx(), id = Number(mes.getAttribute('mesid')), m = c.chat?.[id];
    if (!m || !c.swipe?.to) return;
    const cur = Number(m.swipe_id ?? 0);
    if (target === cur) return;
    await c.swipe.to(null, target > cur ? 'right' : 'left', { forceMesId: id, forceSwipeId: target, message: m });
}

async function onClick(e) {
    const btn = e.target.closest?.('[data-pcd]');
    if (!btn || !cfg) return;
    const mes = btn.closest('.mes');
    if (!mes) return;
    e.preventDefault();
    e.stopPropagation();
    const kind = btn.dataset.pcd;
    const m = ctx().chat?.[Number(mes.getAttribute('mesid'))];
    try {
        if (kind === 'proxy') { closePop(); press(mes.querySelector(`.mes_buttons ${btn.dataset.sel}`)); }
        else if (kind === 'edit') { closePop(); press(mes.querySelector(`.mes_edit_buttons ${btn.dataset.sel}`)); }
        else if (kind === 'more') {
            const list = moreButtons(mes);
            mes._lrtMore = list;
            openPop(btn, list.length ? list.map((x, i) => `<button type="button" role="menuitem" data-pcd="item" data-i="${i}"><i class="${esc(x.icons)}" aria-hidden="true"></i><span>${esc(x.label)}</span></button>`).join('')
                : '<p class="lrt-pcd-none">No other actions</p>', 'lrt-pcd-menu');
        }
        else if (kind === 'item') { const x = mes._lrtMore?.[Number(btn.dataset.i)]; closePop(); if (x?.open) x.open.open = true; press(x?.b); }
        else if (kind === 'swipe') { closePop(); await toSwipe(mes, Number(btn.dataset.n) - 1); }
        else if (kind === 'prev') {
            closePop();
            const left = mes.querySelector('.swipe_left');
            if (left) left.click(); else await toSwipe(mes, Number(m?.swipe_id ?? 0) - 1);
        }
        else if (kind === 'next') {
            closePop();
            // SillyTavern's own right arrow: past the last swipe it writes a new reply
            const right = mes.querySelector('.swipeRightBlock > .swipe_right') || mes.querySelector('.swipe_right');
            if (right) right.click(); else await toSwipe(mes, Number(m?.swipe_id ?? 0) + 1);
        }
        else if (kind === 'new' && m) {
            closePop();
            // one past the last swipe: SillyTavern writes another reply there
            const c = ctx(), n = Array.isArray(m.swipes) ? m.swipes.length : 1;
            await c.swipe?.to?.(null, 'right', { forceMesId: Number(mes.getAttribute('mesid')), forceSwipeId: n, message: m });
        }
        else if (kind === 'all') {
            const n = Array.isArray(m?.swipes) ? m.swipes.length : 1, cur = Number(m?.swipe_id ?? 0) + 1;
            let html = '';
            for (let i = 1; i <= n; i++) html += `<button type="button" role="menuitem" class="lrt-pcd-sw${i === cur ? ' is-on' : ''}" data-pcd="swipe" data-n="${i}" aria-label="Swipe ${i}">${i}</button>`;
            openPop(btn, html, 'lrt-pcd-grid');
        }
        else if (kind === 'lore-more') {
            mes.dataset.lrtLoreOpen = mes.dataset.lrtLoreOpen === '1' ? '' : '1';
            loreOf(mes, m);
            mes.querySelector('.lrt-lore .lrt-lore-more')?.focus();
        }
        else if (kind === 'lore') {
            const book = btn.dataset.book, uid = Number(btn.dataset.uid);
            const lk = window.Lorekeeper;
            // 3.68.0: a card about the entry first (Lorekeeper is one click from it)
            if (cfg.loreClick === 'card') {
                const m = ctx().chat?.[Number(mes.getAttribute('mesid'))];
                const x = (loreList(m?.extra) || []).find(i => i.world === book && Number(i.uid) === uid) || { world: book, uid, title: btn.firstChild?.textContent || '' };
                await openLoreCard(btn, x);
                return;
            }
            if (lk?.openEntry) await lk.openEntry(book, uid);
            else if (lk?.openWorkspace) await lk.openWorkspace(book);
            else toastr.info(`${book}: ${btn.textContent}`, 'Lore used');
        }
    } catch (err) { console.warn('[Yggdrasil] portrait card:', err); }
}

// ------------------------------------------------------------------ switching --

const ROOT = () => [...document.documentElement.classList].filter(c => c === 'lrt-pcd' || c.startsWith('lrt-pcd-') || c === 'lrt-lore-on' || c === 'lrt-pnl' || c.startsWith('lrt-pnl-'));
function flatNow() { return !!cfg?.card && cfg.phone === 'flat' && !!phoneMq?.matches; }

/** Called by apply() with the theme as shown (null when Yggdrasil is off), and whether a brought-in message design is in use. */
export function updatePcard(p, famLayout = false, shared = null) {
    // 3.74: the Lore used values come from ui().lore (every theme), the card's from the theme
    const v = p ? { ...(p.pcard || {}), ...(shared || {}) } : null;
    if (!v?.lore) closeLoreCard();   // 3.68.0 (3.74: only when the chips are off, not whenever the card is)
    // 3.86: Avatar → Kind → Panel (extras.js sets lrt-cl-panel) draws instead of the portrait card when picked
    const open = !famLayout && !!p && document.documentElement.classList.contains('lrt-cl-panel');
    const card = open || (!!v?.on && !famLayout);
    const lore = !!v?.lore;
    const pc = p?.chat || {};
    const root = document.documentElement;
    const pick = (x, list, d) => list.includes(x) ? x : d;
    const next = card || lore ? {
        card, lore, open,
        actions: open ? (pc.pnBtns === 'st' ? 'st' : 'panel') : pick(v.actions, ['side', 'bar', 'between', 'st'], 'side'),
        swipes: open ? 'st' : pick(v.swipes, ['numbers', 'st'], 'numbers'),
        art: open ? pc.pnArt !== false : v.art !== false, latest: !open && v.latest !== false, travel: !open && v.travel !== false,
        phone: open ? 'card' : pick(v.phone, ['flat', 'card'], 'flat'),
        user: open && pc.pnUser === 'small' ? 'small' : 'panel',
        pn: open ? {
            w: Math.max(120, Math.min(400, Number(pc.pnW) || 210)),
            h: Math.max(120, Math.min(640, Number(pc.pnH) || 320)),
            fade: Math.max(0, Math.min(80, Number.isFinite(Number(pc.pnFade)) ? Number(pc.pnFade) : 30)),
            r: Math.max(0, Math.min(40, Number.isFinite(Number(pc.pnRadius)) ? Number(pc.pnRadius) : 14)),
            band: typeof pc.pnBand === 'string' && /^#[0-9a-f]{3,8}$|^rgba?\(/i.test(pc.pnBand.trim()) ? pc.pnBand.trim() : '',
        } : null,
        loreAlways: pick(v.loreAlways, ['fold', 'show', 'hide'], 'fold'),
        loreMax: Math.max(0, Math.min(30, Number.isFinite(Number(v.loreMax)) ? Number(v.loreMax) : 6)),
        loreWhy: pick(v.loreWhy, ['chip', 'tip', 'off'], 'chip'),
        loreGroup: pick(v.loreGroup, ['none', 'book'], 'none'),
        loreHide: new Set(Array.isArray(v.loreHide) ? v.loreHide : []),
        loreClick: pick(v.loreClick, ['card', 'open'], 'card'),
        width: Math.max(120, Math.min(400, Number(v.width) || 230)),
        fade: Math.max(10, Math.min(90, Number(v.fade) || 42)),
        shapeK: PCARD_SHAPE_K[v.shape] || 1.5,
    } : null;
    cfg = next;
    if (!phoneMq) {
        phoneMq = matchMedia(`(max-width: ${PHONE_MAX}px)`);
        phoneMq.addEventListener?.('change', () => { if (!cfg) return; setRoot(); paintAllMeta(); });
    }
    setRoot();
    // 3.86: the panel's measurements
    const pv = { '--lrt-pnl-w': next?.pn && `${next.pn.w}px`, '--lrt-pnl-h': next?.pn && `${next.pn.h}px`, '--lrt-pnl-fade': next?.pn && `${Math.round(next.pn.h * next.pn.fade / 100)}px`,
        '--lrt-pnl-r': next?.pn && `${next.pn.r}px`, '--lrt-pnl-band-set': next?.pn?.band || null };
    for (const [k, val] of Object.entries(pv)) { if (val) root.style.setProperty(k, val); else root.style.removeProperty(k); }
    if (next) {
        root.style.setProperty('--lrt-pcd-w-set', `${next.width}px`);
        root.style.setProperty('--lrt-pcd-fade', `${next.fade}%`);
        root.style.setProperty('--lrt-pcd-k', String(+next.shapeK.toFixed(4)));
    } else { root.style.removeProperty('--lrt-pcd-w-set'); root.style.removeProperty('--lrt-pcd-fade'); root.style.removeProperty('--lrt-pcd-k'); }
    const s = next ? JSON.stringify(next, (k, v) => v instanceof Set ? [...v].sort() : v) : '';   // 3.65.0: a Set would read as {}
    if (s === sig) return;
    sig = s;
    clearAll();
    if (next) { ensureCss(); paintAll(); }
}
function setRoot() {
    const root = document.documentElement, c = cfg;
    const box = c?.card && !c.open;   // 3.86: the panel draws no card: lrt-pnl instead
    const want = c ? [
        c.open ? 'lrt-pnl' : '',
        c.open && c.actions === 'st' ? 'lrt-pnl-btn-st' : '',
        c.open && c.art ? 'lrt-pnl-art' : '',
        c.open && c.user === 'small' ? 'lrt-pnl-us' : '',
        box ? 'lrt-pcd' : '',
        box ? `lrt-pcd-act-${c.actions}` : '',
        box ? `lrt-pcd-sw-${c.swipes}` : '',
        box && c.latest ? 'lrt-pcd-latest' : '',
        box && c.art ? 'lrt-pcd-art' : '',
        box && c.travel ? 'lrt-pcd-travel' : '',
        flatNow() ? 'lrt-pcd-flat' : '',
        c.lore ? 'lrt-lore-on' : '',
    ].filter(Boolean) : [];
    for (const x of ROOT()) if (!want.includes(x)) root.classList.remove(x);
    for (const x of want) root.classList.add(x);
}

let cssDone = false;
function ensureCss() {
    if (cssDone || document.getElementById('lrt-css-pcard')) { cssDone = true; return; }
    const l = document.createElement('link');
    l.id = 'lrt-css-pcard'; l.rel = 'stylesheet'; l.href = assetUrl('css/pcard.css');
    document.head.append(l); cssDone = true;
}

export function initPcard() {
    const c = ctx(), ev = c.eventTypes;
    const one = id => { const mes = document.querySelector(`#chat > .mes[mesid="${id}"]`); if (mes) paint(mes); };
    // 3.74.2: Message Actions announces a change of places, so the card's buttons follow at once
    document.addEventListener('mact:changed', () => paintAll());
    for (const name of ['CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED', 'MESSAGE_UPDATED', 'MESSAGE_SWIPED', 'MESSAGE_EDITED']) {
        if (ev[name]) c.eventSource.on(ev[name], id => queueMicrotask(() => (Number.isFinite(Number(id)) ? one(id) : paintAll())));
    }
    for (const name of ['CHAT_CHANGED', 'MORE_MESSAGES_LOADED', 'MESSAGE_DELETED', 'GENERATION_ENDED', 'GENERATION_STOPPED']) {
        if (ev[name]) c.eventSource.on(ev[name], () => setTimeout(paintAll, 0));
    }
    document.addEventListener('lorekeeper:lore-used', e => one(e.detail?.id));
    const chat = document.getElementById('chat');
    if (!chat) return;
    chat.addEventListener('click', onClick, true);
    new MutationObserver(recs => {
        if (!cfg) return;
        for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1 && n.classList.contains('mes')) paint(n);
    }).observe(chat, { childList: true });
}
