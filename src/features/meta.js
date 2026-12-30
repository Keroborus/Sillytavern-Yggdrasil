// 3.30: the message details (number, time sent, reply time, tokens), restyled and placed where you like:
// under the picture, on the name line or along the bottom of the message (Chat Layout → Names and details).
// 3.63: "On the portrait card's picture" (fade): in the dark band at the foot of the portrait card's
// picture, under the name; on a flat phone card it sits on the name line, after the line. Anywhere
// else (the card off) it falls back to under the picture. Arrangement "Labelled list" (list) shows
// each detail with its label in two columns (Message #38, Sent 9:41, Reply took 14.2s, Tokens 212t).
//
// Yggdrasil draws its own strip (.lrt-md) from the chat's own data and hides SillyTavern's originals
// (.mesIDDisplay, .mes_timer, .tokenCounterDisplay, and .timestamp when the strip shows the time).
// SillyTavern's own switches still decide which details exist: body.no-mesIDDisplay, .no-timestamps,
// .no-timer and .no-tokenCount hide the matching part of the strip too.
// It only touches messages as they are drawn, and watches SillyTavern's four detail nodes of each
// message (not the whole chat), so streaming text costs nothing.

import { ctx } from '../st.js';
import { timestampToMoment } from '../../../../../utils.js';
import { assetUrl } from '../util/fresh.js';

const PLACES = ['avatar', 'name', 'under', 'footer', 'fade'];
const LABEL = { num: 'Message', time: 'Sent', gen: 'Reply took', tok: 'Tokens' };
const ICON = { num: 'fa-hashtag', time: 'fa-clock', gen: 'fa-stopwatch', tok: 'fa-coins' };
const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

let cfg = null;          // the theme's meta settings while the strip is on, else null
let sig = '';
let watcher = null;
let relTimer = 0;

/** Where the strip goes now: "fade" turns into "flat" (the name line) while the portrait card is flat on a phone. */
function placeNow() {
    if (cfg?.place !== 'fade') return cfg?.place;
    const h = document.documentElement.classList;
    return h.contains('lrt-pcd') && h.contains('lrt-pcd-flat') ? 'flat' : 'fade';
}

const NUM = { hash: n => `#${n}`, plain: n => `${n}`, no: n => `No. ${n}`, word: n => `Message ${n}` };
const TOK = { t: n => `${n}t`, tk: n => `${n} tk`, word: n => `${n} token${n === 1 ? '' : 's'}` };

function timeText(m, mes, fmt) {
    if (fmt === 'st' || !m?.send_date) return { text: mes.querySelector('.timestamp')?.textContent?.trim() || '', rel: false };
    const mo = timestampToMoment(m.send_date);
    if (!mo?.isValid?.()) return { text: mes.querySelector('.timestamp')?.textContent?.trim() || '', rel: false };
    if (fmt === 'time') return { text: mo.format('LT'), rel: false };
    if (fmt === 'short') return { text: mo.format('MMM D, LT'), rel: false };
    return { text: mo.fromNow(), rel: true };
}
function genText(m, mes) {
    const a = m?.gen_started && Date.parse(m.gen_started), b = m?.gen_finished && Date.parse(m.gen_finished);
    if (a && b && b >= a) return `${((b - a) / 1000).toFixed(1)}s`;
    return mes.querySelector('.mes_timer')?.textContent?.trim() || '';
}
function tokCount(m, mes) {
    const n = Number(m?.extra?.token_count);
    if (Number.isFinite(n) && n > 0) return n;
    const t = parseInt(mes.querySelector('.tokenCounterDisplay')?.textContent || '', 10);
    return Number.isFinite(t) && t > 0 ? t : 0;
}

/** The strip's markup for one message ('' when there is nothing to show). */
function stripHtml(mes) {
    const id = Number(mes.getAttribute('mesid'));
    const m = ctx().chat?.[id];
    const c = cfg, parts = [];
    const add = (k, text, title, extra = '') => { if (text) parts.push(`<span class="lrt-md-i lrt-md-${k}" title="${esc(title)}"${extra}><i class="fa-solid ${ICON[k]}" aria-hidden="true"></i><span class="lrt-md-l">${LABEL[k]}</span><span class="lrt-md-v">${esc(text)}</span></span>`); };
    if (c.num && Number.isFinite(id)) add('num', (NUM[c.numFmt] || NUM.hash)(id), 'Message number');
    if (c.time) { const t = timeText(m, mes, c.timeFmt); add('time', t.text, m?.send_date ? String(timestampToMoment(m.send_date)?.format?.('LLLL') || '') : 'Sent', t.rel ? ' data-rel="1"' : ''); }
    if (c.gen && !m?.is_user) add('gen', genText(m, mes), mes.querySelector('.mes_timer')?.title || 'How long the reply took');
    if (c.tok) { const n = tokCount(m, mes); if (n) add('tok', (TOK[c.tokFmt] || TOK.t)(n), 'Tokens'); }
    return parts.join('');
}

/** Puts (or moves) the strip in the chosen place inside one message and fills it. */
function paint(mes) {
    if (!cfg || !mes || mes.getAttribute('is_system') === 'true') return;
    let el = mes.querySelector(':scope .lrt-md');
    let place = placeNow();
    // 3.86: on Avatar → Panel "under the picture" is the panel's band; your messages with a small picture
    // have no room under it, so theirs go on the name line
    const hc = document.documentElement.classList;
    if (hc.contains('lrt-pnl') && ['avatar', 'fade'].includes(place)) place = mes.getAttribute('is_user') === 'true' && hc.contains('lrt-pnl-us') ? 'name' : 'fade';
    const host = place === 'avatar' ? mes.querySelector('.mesAvatarWrapper')
        : place === 'fade' ? mes.querySelector('.mesAvatarWrapper .lrt-pcd-foot') || mes.querySelector('.mesAvatarWrapper')
        : place === 'name' ? mes.querySelector('.ch_name .alignItemsBaseline') || mes.querySelector('.ch_name')
        : place === 'flat' ? mes.querySelector('.ch_name > .flex1') || mes.querySelector('.ch_name')
        : mes.querySelector('.mes_block');
    if (!host) return;
    if (!el) { el = document.createElement('div'); el.className = 'lrt-md'; el.setAttribute('aria-label', 'Message details'); }
    if (el.parentElement !== host || (place === 'under' && el.previousElementSibling !== mes.querySelector('.mes_block > .ch_name'))) {
        if (place === 'under') {
            const name = mes.querySelector('.mes_block > .ch_name');
            name ? name.after(el) : host.prepend(el);
        } else if (place === 'footer') {
            const after = mes.querySelector('.mes_block > .mes_text');
            after ? after.after(el) : host.append(el);
        } else host.append(el);
    }
    const html = stripHtml(mes);
    if (el.innerHTML !== html) el.innerHTML = html;
    el.hidden = !html;
    watch(mes);
}
/** Follows SillyTavern's own detail nodes (token counts arrive late, swipes change the time). */
function watch(mes) {
    if (!watcher) watcher = new MutationObserver(recs => {
        const seen = new Set();
        for (const r of recs) { const m = r.target.parentElement?.closest?.('.mes') || r.target.closest?.('.mes'); if (m && !seen.has(m)) { seen.add(m); paint(m); } }
    });
    if (mes.dataset.lrtMdWatched) return;
    mes.dataset.lrtMdWatched = '1';
    for (const sel of ['.mesIDDisplay', '.mes_timer', '.tokenCounterDisplay', '.timestamp']) {
        const n = mes.querySelector(sel);
        if (n) watcher.observe(n, { childList: true, characterData: true, subtree: true });
    }
}
/** 3.63: for the portrait card, which adds the band the strip sits in, and flips flat on phones. */
export function paintMeta(mes) { if (cfg) paint(mes); }
export function paintAll() {
    if (!cfg) return;
    document.querySelectorAll('#chat > .mes').forEach(paint);
}
function clearAll() {
    document.querySelectorAll('#chat .lrt-md').forEach(el => el.remove());
    document.querySelectorAll('#chat .mes[data-lrt-md-watched]').forEach(m => delete m.dataset.lrtMdWatched);
    watcher?.disconnect();
}

const ROOT_CLASSES = () => [...document.documentElement.classList].filter(c => c.startsWith('lrt-md-'));
/** Called by apply() with the theme as shown (null when Yggdrasil is off). */
export function updateMeta(p) {
    let m = p?.meta;
    // 3.85.2: with no avatar the picture's column is hidden, and SillyTavern's own number, reply time and
    // tokens sit in it ("the theme's own" place), as does a strip placed under the picture: they vanished.
    // Without a picture (and no portrait card) they go on the name line instead.
    const h = document.documentElement.classList;
    if (m && h.contains('lrt-av-none') && !h.contains('lrt-pcd') && ['look', 'avatar', 'fade'].includes(m.place || 'look')) m = { ...m, place: 'name' };
    // 3.86: Avatar → Panel: SillyTavern's own details sit in the picture's column, which the panel fills; they go in its band
    else if (m && h.contains('lrt-pnl') && (m.place || 'look') === 'look') m = { ...m, place: 'fade' };
    const on = !!m && PLACES.includes(m.place);
    const root = document.documentElement;
    const pick = (v, list, d) => list.includes(v) ? v : d;
    const arr = pick(m?.arrange, ['auto', 'inline', 'stack', 'list'], 'auto');
    const stacked = arr === 'stack' || (arr === 'auto' && ['avatar', 'fade'].includes(m?.place));
    const want = on ? [
        'lrt-md-on', `lrt-md-at-${m.place}`, arr === 'list' ? 'lrt-md-list' : stacked ? 'lrt-md-stack' : 'lrt-md-row',
        `lrt-md-sh-${pick(m.shape, ['plain', 'pill', 'box', 'bar', 'group'], 'plain')}`,
        `lrt-md-sep-${pick(m.sep, ['dot', 'bar', 'slash', 'none'], 'dot')}`,
        m.icons ? 'lrt-md-icons' : '',
        m.time ? 'lrt-md-has-time' : '', ['footer', 'under'].includes(m.place) ? `lrt-md-align-${pick(m.align, ['left', 'right', 'speaker'], 'right')}` : '',
    ].filter(Boolean) : [];
    for (const c of ROOT_CLASSES()) if (!want.includes(c)) root.classList.remove(c);
    for (const c of want) root.classList.add(c);
    if (on) {
        root.style.setProperty('--lrt-md-size', `${Number(m.size) || .8}em`);
        root.style.setProperty('--lrt-md-font', { chat: 'var(--lrt-font-chat, inherit)', head: 'var(--lrt-font-head, inherit)', mono: 'var(--lrt-font-mono, ui-monospace, Menlo, Consolas, monospace)' }[m.font] || 'var(--lrt-font-ui, inherit)');
        if (m.color) root.style.setProperty('--lrt-md-color', m.color); else root.style.removeProperty('--lrt-md-color');
        root.style.setProperty('--lrt-md-c', m.color ? 'var(--lrt-md-color)' : 'var(--lrt-muted, var(--SmartThemeEmColor, #999))');   // the colour the fill and line are mixed from
        const ok = c => /^#[0-9a-f]{3,8}$|^(rgb|hsl)a?\([^;{}]*\)$/i.test(String(c || '').trim()) ? String(c).trim() : '';
        const fill = { tint: 'color-mix(in srgb, var(--lrt-md-c) 14%, transparent)', surface: 'var(--lrt-surface-2)', custom: ok(m.fillHex) }[m.fill] || 'transparent';
        const line = { line: 'color-mix(in srgb, var(--lrt-md-c) 40%, transparent)', accent: 'var(--lrt-accent)', custom: ok(m.borderHex) }[m.border] || '';
        root.style.setProperty('--lrt-md-fill', fill);
        if (line) root.style.setProperty('--lrt-md-line', `1px solid ${line}`); else root.style.removeProperty('--lrt-md-line');
        root.style.setProperty('--lrt-md-pad', `${Math.max(0, Math.min(16, Number(m.pad) || 0))}px`);
    } else for (const v of ['--lrt-md-size', '--lrt-md-font', '--lrt-md-color', '--lrt-md-c', '--lrt-md-fill', '--lrt-md-line', '--lrt-md-pad']) root.style.removeProperty(v);
    const next = on ? JSON.stringify(m) : '';
    if (next === sig) return;
    sig = next;
    cfg = on ? { ...m } : null;
    clearAll();
    if (on) { ensureCss(); paintAll(); }
    clearInterval(relTimer);
    if (on && m.time && m.timeFmt === 'relative') relTimer = setInterval(() => document.querySelectorAll('#chat .lrt-md [data-rel]').forEach(el => paint(el.closest('.mes'))), 60000);
}

let cssDone = false;
function ensureCss() {
    if (cssDone || document.getElementById('lrt-css-meta')) { cssDone = true; return; }
    const l = document.createElement('link');
    l.id = 'lrt-css-meta'; l.rel = 'stylesheet'; l.href = assetUrl('css/meta.css');
    document.head.append(l); cssDone = true;
}

export function initMeta() {
    const c = ctx(), ev = c.eventTypes;
    const one = id => { const mes = document.querySelector(`#chat > .mes[mesid="${id}"]`); if (mes) paint(mes); };
    for (const name of ['CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED', 'MESSAGE_UPDATED', 'MESSAGE_SWIPED', 'MESSAGE_EDITED']) {
        if (ev[name]) c.eventSource.on(ev[name], id => queueMicrotask(() => (Number.isFinite(Number(id)) ? one(id) : paintAll())));
    }
    for (const name of ['CHAT_CHANGED', 'MORE_MESSAGES_LOADED', 'MESSAGE_DELETED', 'GENERATION_ENDED']) {
        if (ev[name]) c.eventSource.on(ev[name], () => setTimeout(paintAll, 0));
    }
    // anything else that adds a message (an extension, a re-render)
    const chat = document.getElementById('chat');
    if (chat) new MutationObserver(recs => {
        if (!cfg) return;
        for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1 && n.classList.contains('mes')) paint(n);
    }).observe(chat, { childList: true });
}
