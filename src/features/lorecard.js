// 3.68.0: a lore chip opens a small card about its entry: the lorebook, the entry's title, what brought it in,
// its keywords (the one that matched marked; secondary keys with their logic), its text, and a link that
// opens it in Lorekeeper. Next to the chip on computers; a sheet at the bottom on phones.
// The entry is read from the lorebook when the card opens (cached briefly), so it shows the text as it is now.

import { ctx } from '../st.js';
import { esc } from '../util/dom.js';
import { isPhone } from '../settings/device.js';

const books = new Map();   // name → { at, data }
async function bookData(name) {
    const c = books.get(name);
    if (c && Date.now() - c.at < 20000) return c.data;
    const data = await ctx().loadWorldInfo(name);
    books.set(name, { at: Date.now(), data });
    return data;
}

const LOGIC = { 0: 'and any of', 1: 'and not all of', 2: 'and none of', 3: 'and all of' };
let pop = null, anchor = null, offs = [];

export function closeLoreCard({ refocus = false } = {}) {
    offs.forEach(f => f()); offs = [];
    pop?.remove(); pop = null;
    const a = anchor; anchor = null;
    a?.setAttribute('aria-expanded', 'false');
    if (refocus) a?.focus();
}

function place() {
    if (!pop || !anchor) return;
    if (!anchor.isConnected) { closeLoreCard(); return; }   // the chips were drawn again
    if (isPhone()) {   // a sheet along the bottom (placed by numbers: the page's containing block can make bottom: 0 miss)
        pop.classList.add('is-sheet');
        const vv = window.visualViewport, vh = vv?.height || innerHeight, vt = vv?.offsetTop || 0;
        pop.style.left = '8px'; pop.style.width = `${Math.max(200, innerWidth - 16)}px`;
        pop.style.top = `${Math.max(8, vt + vh - pop.offsetHeight - 8)}px`;
        return;
    }
    pop.style.width = '';
    pop.classList.remove('is-sheet');
    const r = anchor.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, m = 8;
    let left = Math.min(Math.max(m, r.left), innerWidth - w - m);
    let top = r.bottom + 6;
    if (top + h > innerHeight - m) top = Math.max(m, r.top - h - 6);   // no room below: above the chip
    pop.style.left = `${left}px`; pop.style.top = `${top}px`;
}

const keyChip = (k, hit) => `<span class="lrt-lp-key${hit ? ' is-hit' : ''}"${hit ? ' title="This one matched"' : ''}>${esc(k)}</span>`;
const same = (a, b) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();

function whyLine(x) {
    if (x.constant) return 'Always on: goes into every reply';
    if (x.why?.by) return `Brought in by “${esc(x.why.key)}” in the text of <b>${esc(x.why.by)}</b>`;
    if (x.why?.key) return `Brought in by “${esc(x.why.key)}”${x.why.also ? ` with “${esc(x.why.also)}”` : ''}`;
    return '';
}

function bodyHtml(x, e) {
    const why = whyLine(x);
    if (!e) return `${why ? `<p class="lrt-lp-why">${why}</p>` : ''}<p class="lrt-lp-note">This entry is no longer in the lorebook${x.uid < 0 ? ' (a sample in the preview)' : ''}.</p>`;
    const keys = (e.key || []).filter(k => String(k).trim());
    const second = (e.keysecondary || []).filter(k => String(k).trim());
    const hitKey = x.why?.key;
    const primaryHit = k => same(k, hitKey) || (/^\/.+\/[a-z]*$/s.test(String(k).trim()) && !keys.some(y => same(y, hitKey)) && !!hitKey);
    const rows = [];
    if (keys.length) rows.push(`<div class="lrt-lp-keys"><span class="lrt-lp-lab">Keywords</span>${keys.map(k => keyChip(k, primaryHit(k))).join('')}</div>`);
    if (e.selective && second.length) rows.push(`<div class="lrt-lp-keys"><span class="lrt-lp-lab">${LOGIC[e.selectiveLogic ?? 0] || 'and any of'}</span>${second.map(k => keyChip(k, same(k, x.why?.also))).join('')}</div>`);
    const flags = [e.constant && 'Always on', e.disable && 'Turned off', e.vectorized && 'Vector'].filter(Boolean);
    const text = String(e.content ?? '').trim();
    return `${why ? `<p class="lrt-lp-why">${why}</p>` : ''}${rows.join('')}
        <div class="lrt-lp-body" tabindex="0">${text ? esc(text) : '<span class="lrt-lp-note">No text.</span>'}</div>
        ${flags.length ? `<div class="lrt-lp-flags">${flags.map(f => `<span>${esc(f)}</span>`).join('')}</div>` : ''}`;
}

/** Open (or, on the same chip, close) the card for one Lore used item. */
export async function openLoreCard(btn, x) {
    if (anchor === btn) { closeLoreCard({ refocus: true }); return; }
    closeLoreCard();
    anchor = btn;
    btn.setAttribute('aria-expanded', 'true');
    const lk = window.Lorekeeper;
    pop = document.createElement('div');
    pop.className = 'lrt-lorepop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', `Lore entry: ${x.title}`);
    pop.innerHTML = `
        <div class="lrt-lp-head">
          <div class="lrt-lp-titles"><span class="lrt-lp-book"><i class="fa-solid fa-book" aria-hidden="true"></i>${esc(x.world)}</span><span class="lrt-lp-title">${esc(x.title)}</span></div>
          <button type="button" class="lrt-lp-x" aria-label="Close"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
        </div>
        <div class="lrt-lp-main"><p class="lrt-lp-note">Reading the entry…</p></div>
        ${lk?.openEntry || lk?.openWorkspace ? '<div class="lrt-lp-foot"><button type="button" class="lrt-lp-open"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>Open in Lorekeeper</button></div>' : ''}`;
    document.body.append(pop);
    place();
    pop.querySelector('.lrt-lp-x').addEventListener('click', () => closeLoreCard({ refocus: true }));
    pop.querySelector('.lrt-lp-open')?.addEventListener('click', async () => {
        closeLoreCard();
        try { if (lk.openEntry) await lk.openEntry(x.world, Number(x.uid)); else await lk.openWorkspace(x.world); }
        catch (err) { console.warn('[Yggdrasil] lore card:', err); }
    });
    // closing: Esc, a click elsewhere, the chat scrolling or changing
    const onKey = ev => { if (ev.key === 'Escape') { ev.stopPropagation(); closeLoreCard({ refocus: true }); } };
    const onDown = ev => { if (pop && !pop.contains(ev.target) && !anchor?.contains(ev.target)) closeLoreCard(); };
    const onScroll = ev => { if (!pop?.contains(ev.target)) (isPhone() ? null : closeLoreCard()); };
    const onResize = () => place();
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('scroll', onScroll, true);
    addEventListener('resize', onResize);
    const { eventSource, eventTypes } = ctx();
    const onChat = () => closeLoreCard();
    eventSource?.on?.(eventTypes.CHAT_CHANGED, onChat);
    offs = [() => document.removeEventListener('keydown', onKey, true), () => document.removeEventListener('pointerdown', onDown, true),
        () => document.removeEventListener('scroll', onScroll, true), () => removeEventListener('resize', onResize),
        () => eventSource?.removeListener?.(eventTypes.CHAT_CHANGED, onChat)];
    pop.querySelector('.lrt-lp-x').focus({ preventScroll: true });
    // the entry itself
    const mine = pop;
    let e = null;
    try {
        if (x.uid >= 0 || x.uid === 0) {
            const data = await bookData(x.world);
            e = Object.values(data?.entries ?? {}).find(v => Number(v.uid) === Number(x.uid)) || null;
        }
    } catch (err) { console.warn('[Yggdrasil] lore card:', err); }
    if (pop !== mine) return;   // closed or another chip opened meanwhile
    pop.querySelector('.lrt-lp-main').innerHTML = bodyHtml(x, e);
    place();
}
