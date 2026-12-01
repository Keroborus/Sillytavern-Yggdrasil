// 3.53: Swipes → Format. SillyTavern writes "2/5" into .swipes-counter; this rewrites it in the chosen
// format and watches only the counter nodes, so streaming text costs nothing.

import { ctx } from '../st.js';

let fmt = 'own';
let watcher = null;
const RE = /(\d+|\?)\s*[​]?\s*(?:\/|of)\s*[​]?\s*(\d+|\?)/;
const FORMAT = {
    slash: (a, b) => `${a}​/​${b}`,
    spaced: (a, b) => `${a} / ${b}`,
    of: (a, b) => `${a} of ${b}`,
    current: a => `${a}`,
    word: (a, b) => `Reply ${a} of ${b}`,
};

function fix(el) {
    if (!el) return;
    const raw = el.dataset.lrtSwRaw && el.textContent === el.dataset.lrtSwOut ? el.dataset.lrtSwRaw : el.textContent;
    if (fmt === 'own' || !FORMAT[fmt]) {
        if (el.dataset.lrtSwRaw && el.textContent === el.dataset.lrtSwOut) el.textContent = el.dataset.lrtSwRaw;
        delete el.dataset.lrtSwRaw; delete el.dataset.lrtSwOut;
        return;
    }
    const m = RE.exec(raw);
    if (!m) return;
    const out = FORMAT[fmt](m[1], m[2]);
    el.dataset.lrtSwRaw = `${m[1]}​/​${m[2]}`;
    el.dataset.lrtSwOut = out;
    if (el.textContent !== out) el.textContent = out;
    if (fmt === 'current') el.title ||= `${m[1]} of ${m[2]}`;
}
function watch(el) {
    if (!watcher) watcher = new MutationObserver(recs => {
        const seen = new Set();
        for (const r of recs) {
            const el2 = r.target.nodeType === 1 ? r.target : r.target.parentElement;
            const c = el2?.closest?.('.swipes-counter');
            if (c && !seen.has(c)) { seen.add(c); fix(c); }
        }
    });
    if (el.dataset.lrtSwWatched) return;
    el.dataset.lrtSwWatched = '1';
    watcher.observe(el, { childList: true, characterData: true, subtree: true });
}
function all() {
    document.querySelectorAll('#chat .mes .swipes-counter').forEach(el => { if (fmt !== 'own') watch(el); fix(el); });
}

/** Called by apply() with the theme as shown (null when Yggdrasil is off). */
export function updateSwipeCount(p) {
    const next = p?.swc?.format || 'own';
    if (next === fmt) return;
    fmt = next;
    all();
}

export function initSwipeCount() {
    const c = ctx(), ev = c.eventTypes;
    for (const name of ['CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED', 'MESSAGE_SWIPED', 'MESSAGE_UPDATED', 'CHAT_CHANGED', 'MORE_MESSAGES_LOADED', 'MESSAGE_DELETED', 'GENERATION_ENDED']) {
        if (ev[name]) c.eventSource.on(ev[name], () => { if (fmt !== 'own') setTimeout(all, 0); });
    }
    const chat = document.getElementById('chat');
    if (chat) new MutationObserver(recs => {
        if (fmt === 'own') return;
        for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1 && n.classList.contains('mes')) { const el = n.querySelector('.swipes-counter'); if (el) { watch(el); fix(el); } }
    }).observe(chat, { childList: true });
}
