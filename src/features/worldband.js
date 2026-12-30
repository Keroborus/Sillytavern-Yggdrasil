// 3.78: the world band (General UI → World band). One line at the top of the chat with Tracker's
// time, place and weather, Living World's world mood and what's happening off-screen. The chevron
// opens the world sheet: the scene, every mood meter, and the off-screen events.
//
// With the Top Info Bar extension there are three layouts:
//   One bar   the band sits inside the Top Info Bar, after the chat name; the bar's file, profile,
//             new, rename, delete and close buttons fold into a ⋯ menu (they press the real ones)
//   Two rows  the Top Info Bar as it is, the band a row under it
//   Band only (3.78.1) the band on top and the Top Info Bar hidden; a button on the band shows it
// Without it the band is its own row above the chat. On its own row the band can run the full width
// of the screen (3.78.1: a strip behind it, #lrt-band-wide), its words centred over the chat. On
// phones the band is always its own row you can swipe, and the sheet comes up from the bottom.
//
// Reads only: chat[i].tracker (the newest of the last 12 messages, as Living World does) and
// window.LivingWorld.state() / .settings(). Nothing is written to either.

import { store, ui } from '../settings/store.js';
import { isPhone } from '../settings/device.js';

const $id = id => document.getElementById(id);
const cfg = () => ui()?.band || {};
const enabled = () => document.documentElement.classList.contains('lrt-on') && !!store()?.enabled && !!cfg().on;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ctx = () => { try { return SillyTavern.getContext(); } catch { return null; } };

// the Top Info Bar's buttons that fold into ⋯ in the One bar layout
const FOLD = ['extensionTopBarToggleConnectionProfiles', 'extensionTopBarChatManager', 'extensionTopBarNewChat', 'extensionTopBarRenameChat', 'extensionTopBarDeleteChat', 'extensionTopBarCloseChat'];

// ------------------------------------------------------------------- data ---
function latestTracker() {
    const chat = ctx()?.chat ?? [];
    for (let i = chat.length - 1; i >= 0; i--) {   // 3.78.2: the newest anywhere, not only the last 12
        const t = globalThis.Scribe?.trackerOf ? globalThis.Scribe.trackerOf(chat[i]) : chat[i]?.tracker;   // 2026-12-24: Scribe
        if (t && typeof t === 'object' && Object.keys(t).length) return t;
    }
    return null;
}
const str = v => (Array.isArray(v) ? v.join(', ') : typeof v === 'string' || typeof v === 'number' ? String(v) : '').trim();
const pick = (t, ...keys) => { for (const k of keys) { const v = str(t?.[k]); if (v) return v; } return ''; };

function lw() {
    const L = window.LivingWorld;
    if (!L?.state) return null;
    try {
        const set = L.settings?.() || {};
        if (set.enabled === false) return null;
        const st = L.state();
        return st ? { st, set } : null;
    } catch { return null; }
}
const pretty = id => { const s = String(id).replace(/[-_]+/g, ' ').trim(); return s ? s[0].toUpperCase() + s.slice(1) : s; };
function meters(L) {
    if (!L || L.set?.meters?.on === false) return [];
    try { const m = window.LivingWorld?.meters?.(); if (Array.isArray(m)) return m.filter(x => Number.isFinite(x?.value)); } catch { /* older Living World */ }
    return Object.entries(L.st.meters || {}).filter(([, v]) => Number.isFinite(v)).map(([id, value]) => ({ id, label: pretty(id), value }));
}
// Living World writing an event (3.78.1: its progress()): the label, or why it failed
function writing(L) {
    if (!L) return null;
    try {
        const p = window.LivingWorld?.progress?.();
        const on = window.LivingWorld?.generating?.();
        if (p && p.done && p.done !== 'ok') return { fail: p.done === 'stopped' ? 'Stopped' : "Couldn't write it", msg: String(p.msg || '') };
        if (on || (p && !p.done)) return { label: String(p?.label || 'an event') };
    } catch { /* older Living World */ }
    return null;
}
const STAGE = { breaking: 'Breaking', developing: 'Developing', resolved: 'Over' };
const TIER = { news: 'News', rumor: 'Rumor', cast: 'Cast', world: 'World', cosmic: 'Cosmic' };
const stageText = ev => (ev.stage === 'developing' ? ev.text?.developing : ev.stage === 'resolved' ? ev.text?.resolved : ev.text?.breaking) || '';

function gather() {
    const t = latestTracker();
    const L = lw();
    const active = (L?.st?.active || []).filter(e => e && e.title);
    const live = active.filter(e => e.stage !== 'resolved');
    return {
        time: pick(t, 'Time', 'time'),
        place: pick(t, 'Location', 'location'),
        weather: pick(t, 'Weather', 'weather'),
        elapsed: pick(t, 'TimeElapsed', 'timeElapsed'),
        you: String(ctx()?.name1 || ''),
        npcs: t?.NPCs && typeof t.NPCs === 'object' ? Object.keys(t.NPCs) : [],
        present: Array.isArray(t?.CharactersPresent) ? t.CharactersPresent.map(str).filter(Boolean) : str(t?.CharactersPresent).split(/\s*[,;]\s*/).filter(Boolean),
        lw: !!L,
        events: active,
        lead: live[live.length - 1] || active[active.length - 1] || null,
        pending: (L?.st?.pending || []).length,
        meters: meters(L),
        writing: writing(L),
    };
}

// ------------------------------------------------------------------ icons ---
function hourOf(time) {
    const m = String(time).toLowerCase().match(/(\d{1,2}):(\d{2})\s*(am|pm)?/);
    if (!m) return null;
    let h = Number(m[1]) % 12;
    if (m[3] === 'pm') h += 12; else if (!m[3]) h = Number(m[1]);
    return h;
}
const timeIcon = time => { const h = hourOf(time); return h === null ? 'fa-clock' : h >= 6 && h < 19 ? 'fa-sun' : 'fa-moon'; };
function weatherIcon(w) {
    const s = String(w).toLowerCase();
    if (/thunder|storm|lightning/.test(s)) return 'fa-cloud-bolt';
    if (/snow|sleet|blizzard|flurr/.test(s)) return 'fa-snowflake';
    if (/rain|drizzle|shower|downpour/.test(s)) return 'fa-cloud-rain';
    if (/fog|mist|haze|smog/.test(s)) return 'fa-smog';
    if (/wind|gust|breez/.test(s)) return 'fa-wind';
    if (/overcast|cloud|grey|gray/.test(s)) return 'fa-cloud';
    if (/clear|sun|bright|fair/.test(s)) return 'fa-sun';
    return 'fa-cloud-sun';
}
// the clock's first part bold, the rest (date, weekday) quiet: "08:21 PM; 12/03/2026 (Thursday)"
function splitTime(time) {
    // the clock wherever it is ("Sunday, March 17, 2024, 12:50 AM" or "08:21 PM; 03/12/2026")
    const m = time.match(/\b\d{1,2}:\d{2}(?::\d{2})?\s*(?:[ap]\.?m\.?)?/i);
    if (m) {
        const rest = (time.slice(0, m.index) + ' ' + time.slice(m.index + m[0].length))
            .replace(/\s*[;,]\s*(?=[;,]|$)/g, '').replace(/^[\s;,\-–·]+|[\s;,\-–·]+$/g, '').replace(/\s{2,}/g, ' ');
        return [m[0].trim(), rest];
    }
    const i = time.search(/[;,]|\s\(|\s-\s/);
    return i > 0 ? [time.slice(0, i).trim(), time.slice(i).replace(/^[;,\s-]+/, '').trim()] : [time, ''];
}
// the meter most worth showing: the one furthest from the middle
const loudest = ms => ms.slice().sort((a, b) => Math.abs(b.value - 50) - Math.abs(a.value - 50))[0];
const segs = (v, n = 5) => { const on = Math.round((v / 100) * n); return Array.from({ length: n }, (_, i) => `<i class="${i < on ? 'on' : ''}"></i>`).join(''); };

// ------------------------------------------------------------------- band ---
function bandHtml(d) {
    const c = cfg(), parts = [];
    if (c.time !== false && d.time) {
        const [a, b] = splitTime(d.time);
        parts.push(`<span class="lrt-band-it lrt-band-time" title="${esc(d.time)}"><i class="fa-solid ${timeIcon(d.time)}" aria-hidden="true"></i><b>${esc(a)}</b>${b ? `<span class="lrt-band-mu">${esc(b)}</span>` : ''}</span>`);
    }
    if (c.place !== false && d.place) parts.push(`<span class="lrt-band-it lrt-band-place" title="${esc(d.place)}"><i class="fa-solid fa-location-dot" aria-hidden="true"></i><span>${esc(d.place)}</span></span>`);
    if (c.weather !== false && d.weather) parts.push(`<span class="lrt-band-it lrt-band-weather" title="${esc(d.weather)}"><i class="fa-solid ${weatherIcon(d.weather)}" aria-hidden="true"></i><span>${esc(d.weather)}</span></span>`);
    if (c.mood !== false && d.meters.length) {
        const m = loudest(d.meters);
        parts.push(`<span class="lrt-band-it lrt-band-mood" title="${esc(m.label)}: ${Math.round(m.value)} of 100"><span class="lrt-band-mu">${esc(m.label)}</span><span class="lrt-band-segs" role="img" aria-label="${esc(m.label)} ${Math.round(m.value)} of 100">${segs(m.value)}</span></span>`);
    }
    let news = '';
    const chip = c.events !== false && d.writing
        ? (d.writing.fail ? `<span class="lrt-band-wait is-fail" title="${esc(d.writing.msg)}"><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> ${esc(d.writing.fail)}</span>`
            : `<span class="lrt-band-wait is-writing"><i class="fa-solid fa-feather-pointed" aria-hidden="true"></i> Writing ${esc(d.writing.label)}…</span>`) : '';
    if (c.events !== false && d.lead) {
        const ev = d.lead, more = d.events.length - 1;
        news = `<span class="lrt-band-news" title="${esc(TIER[ev.tier] || '')} · ${esc(STAGE[ev.stage] || '')}: ${esc(stageText(ev))}"><span class="lrt-band-tag is-${esc(ev.stage || 'breaking')}">${esc(STAGE[ev.stage] || 'Breaking')}</span><span class="lrt-band-title">${esc(ev.title)}</span>${more > 0 ? `<span class="lrt-band-mu">+${more}</span>` : ''}${d.pending ? `<span class="lrt-band-wait" title="Waiting for your OK">${d.pending} waiting</span>` : ''}${chip}</span>`;
    } else if (c.events !== false && (d.pending || chip)) {
        news = `<span class="lrt-band-news">${d.pending ? `<span class="lrt-band-wait">${d.pending} waiting for your OK</span>` : ''}${chip}</span>`;
    }
    const empty = !parts.length && !news;
    return { html: `<span class="lrt-band-items">${parts.join('')}</span>${news}`, empty };
}

// ------------------------------------------------------------------ sheet ---
// 3.78.2: drawn as the mockup was: tinted event cards coloured by kind, bars under each meter (the
// loudest ones, the rest counted), "(you)" on your chip and a dashed chip for the others in the scene.
const TIER_TONE = { world: 'gold', news: 'gold', cosmic: 'gold', rumor: 'violet', cast: 'violet' };
const MOOD_SHOW = 5;
function sheetHtml(d) {
    const you = d.you.toLowerCase();
    const named = new Set(d.present.map(n => n.toLowerCase()));
    const others = d.npcs.filter(n => !named.has(n.toLowerCase())).length;
    const chips = d.present.map(n => `<span class="lrt-band-chip">${esc(n)}${n.toLowerCase() === you ? ' <span class="lrt-band-mu">(you)</span>' : ''}</span>`).join('')
        + (others ? `<span class="lrt-band-chip is-more" title="${esc(d.npcs.join(', '))}">+${others} other${others > 1 ? 's' : ''}</span>` : '');
    const scene = `<section class="lrt-band-col"><h3>The scene</h3>
        ${d.place ? `<div class="lrt-band-big">${esc(d.place)}</div>` : '<div class="lrt-band-none">No scene from Tracker yet.</div>'}
        <div class="lrt-band-lines">${[d.time, d.weather, d.elapsed && `${/^\d/.test(d.elapsed) ? '+' : ''}${d.elapsed} since the last reply`].filter(Boolean).map(esc).join('<br>')}</div>
        ${chips ? `<div class="lrt-band-chips">${chips}</div>` : ''}</section>`;
    // the meters furthest from where they started come first; the rest are counted
    const ms = d.meters.slice().sort((a, b) => Math.abs(b.value - (b.start ?? 50)) - Math.abs(a.value - (a.start ?? 50)));
    const loud = ms[0];
    const rest = ms.length - MOOD_SHOW;
    const mood = ms.length ? `<section class="lrt-band-col"><h3>World mood</h3>${ms.slice(0, MOOD_SHOW).map(m => `
        <div class="lrt-band-meter"><div><span>${esc(m.label)}</span><span>${m.low && m.high ? `${esc(m.low)} ↔ ${esc(m.high)}` : ''}</span></div>
        <div class="lrt-band-bar" role="img" aria-label="${esc(m.label)} ${Math.round(m.value)} of 100"><span class="${m === loud ? 'is-loud' : ''}" style="width:${Math.max(2, Math.min(100, m.value))}%"></span></div></div>`).join('')}
        ${rest > 0 ? `<div class="lrt-band-none">+${rest} more, holding steady</div>` : ''}</section>` : '';
    const evs = d.lw ? `<section class="lrt-band-col"><h3>Happening off-screen</h3>
        ${d.events.length ? d.events.slice().reverse().map(ev => `<div class="lrt-band-ev is-${TIER_TONE[ev.tier] || 'gold'}${ev.stage === 'resolved' ? ' is-over' : ''}">
            <span class="lrt-band-evk">${esc([TIER[ev.tier], ev.tier === 'world' && ev.severity, STAGE[ev.stage]].filter(Boolean).join(' · '))}${ev.pulled ? ' · in the story' : ''}</span>
            <span class="lrt-band-evh">${esc(ev.title)}</span>${stageText(ev) ? `<span class="lrt-band-evt">${esc(stageText(ev))}</span>` : ''}</div>`).join('') : '<div class="lrt-band-none">Nothing happening right now.</div>'}
        ${d.writing && !d.writing.fail ? `<div class="lrt-band-none">Writing ${esc(d.writing.label)}…</div>` : ''}
        ${d.pending ? `<div class="lrt-band-none">${d.pending} waiting for your OK.</div>` : ''}
        ${window.LivingWorld?.open ? '<button type="button" class="lrt-band-lw">Open Living World</button>' : ''}</section>` : '';
    return `<div class="lrt-band-grip" aria-hidden="true"></div>${scene}${mood}${evs}`;
}

// -------------------------------------------------------------- the parts ---
let band = null, sheet = null, more = null, menu = null, wide = null, sig = '', sheetSig = '';
function ensure() {
    if (band) return;
    band = document.createElement('div');
    band.id = 'lrt-band';
    band.setAttribute('role', 'region');
    band.setAttribute('aria-label', 'The world');
    band.innerHTML = '<span class="lrt-band-in"><button type="button" class="lrt-band-bar" aria-pressed="false" title="Show the chat bar: chat name, search and its buttons" aria-label="Show the chat bar"><i class="fa-solid fa-comments" aria-hidden="true"></i></button>'
        + '<button type="button" class="lrt-band-main" aria-expanded="false" aria-controls="lrt-band-sheet"><span class="lrt-band-body"></span><i class="fa-solid fa-chevron-down lrt-band-chev" aria-hidden="true"></i></button></span>';
    band.querySelector('.lrt-band-main').addEventListener('click', () => toggleSheet());
    band.querySelector('.lrt-band-bar').addEventListener('click', () => {
        const h = document.documentElement.classList, show = !h.contains('lrt-band-barshow');
        h.toggle('lrt-band-barshow', show);
        band.querySelector('.lrt-band-bar').setAttribute('aria-pressed', String(show));
        placeWide();
    });
    wide = document.createElement('div');
    wide.id = 'lrt-band-wide';
    wide.setAttribute('aria-hidden', 'true');
    document.body.appendChild(wide);
    sheet = document.createElement('div');
    sheet.id = 'lrt-band-sheet';
    sheet.hidden = true;
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-label', 'The world');
    sheet.addEventListener('click', e => {
        if (e.target.closest('.lrt-band-lw')) { toggleSheet(false); try { window.LivingWorld.open(); } catch { /* ignore */ } }
    });
    document.body.appendChild(sheet);
}
function ensureMore(top) {
    if (!more) {
        more = document.createElement('button');
        more.type = 'button';
        more.id = 'lrt-band-more';
        more.className = 'fa-solid fa-ellipsis right_menu_button';
        more.title = 'More: chat files, profiles, new, rename, delete, close';
        more.setAttribute('aria-label', 'More chat actions');
        more.setAttribute('aria-haspopup', 'menu');
        more.addEventListener('click', e => { e.stopPropagation(); toggleMenu(); });
        menu = document.createElement('div');
        menu.id = 'lrt-band-menu';
        menu.setAttribute('role', 'menu');
        menu.hidden = true;
        menu.addEventListener('click', e => {
            const b = e.target.closest('button[data-press]');
            if (!b) return;
            toggleMenu(false);
            $id(b.dataset.press)?.click();
        });
        document.body.appendChild(menu);
    }
    if (more.parentElement !== top) top.appendChild(more);
}
function toggleMenu(open = menu.hidden) {
    if (!menu) return;
    if (open) {
        menu.innerHTML = FOLD.map($id).filter(el => el && !el.classList.contains('displayNone')).map(el => {
            const icon = [...el.classList].filter(c => /^fa-/.test(c)).join(' ');
            return `<button type="button" role="menuitem" data-press="${el.id}"${el.classList.contains('not-in-chat') ? ' disabled' : ''}><i class="${icon}" aria-hidden="true"></i>${esc(el.title)}</button>`;
        }).join('');
        const r = more.getBoundingClientRect();
        menu.style.top = Math.round(r.bottom + 6) + 'px';
        menu.style.right = Math.max(8, Math.round(innerWidth - r.right)) + 'px';
    }
    menu.hidden = !open;
    more.setAttribute('aria-expanded', String(open));
}

/** Where the band goes: in the Top Info Bar, under it, or above the chat. Moves it only when it's elsewhere. */
function place() {
    const top = $id('extensionTopBar'), chat = $id('chat');
    const layout = cfg().layout || 'one';
    const one = layout === 'one' && !!top;
    const only = layout === 'band' && !!top;
    const inBar = one && !isPhone();
    const h = document.documentElement.classList;
    h.toggle('lrt-band-onebar', one);
    h.toggle('lrt-band-only', only);
    if (!only) h.remove('lrt-band-barshow');
    if (inBar) {
        const anchor = top.querySelector('#extensionTopBarSearchInput');
        if (band.parentElement !== top || band.nextElementSibling !== anchor) top.insertBefore(band, anchor || null);
    } else if (only) {
        if (band.nextElementSibling !== top) top.before(band);
    } else if (top) {
        if (top.nextElementSibling !== band) top.after(band);
    } else if (chat?.parentElement) {
        const before = $id('lw_ticker')?.parentElement === chat.parentElement ? $id('lw_ticker') : chat;
        if (band.nextElementSibling !== before) chat.parentElement.insertBefore(band, before);
    }
    band.classList.toggle('is-inbar', inBar);
    band.classList.toggle('has-bar', only);
    const full = !inBar && !isPhone() && cfg().width !== 'chat';
    band.classList.toggle('is-full', full);
    if (one) ensureMore(top); else more?.remove();
    placeWide();
}

// The full-width strip behind the band: the chat column hides anything wider than itself, so the strip
// is its own element, laid under the band from the rail's edge to the screen's.
function railEdges() {
    const h = document.documentElement;
    if (!h.classList.contains('lrt-menu-rail') || h.classList.contains('lrt-rail-h')) return [0, 0];
    const sp = parseFloat(getComputedStyle(h).getPropertyValue('--lrt-rail-space')) || 0;
    return h.classList.contains('lrt-rail-right') ? [0, sp] : [sp, 0];
}
function placeWide() {
    if (!wide) return;
    const on = band?.classList.contains('is-full') && !band.classList.contains('is-empty') && band.isConnected;
    wide.hidden = !on;
    if (!on) return;
    const r = band.getBoundingClientRect();
    const [l, rr] = railEdges();
    Object.assign(wide.style, { top: Math.round(r.top) + 'px', height: Math.round(r.height) + 'px', left: l + 'px', right: rr + 'px' });
}

function placeSheet() {
    if (!sheet || sheet.hidden) return;
    if (isPhone()) {
        // a sheet from the bottom (the page root has a transform, so it's placed from the top)
        sheet.style.left = sheet.style.width = '';
        sheet.style.top = Math.max(0, Math.round((window.visualViewport?.height || innerHeight) - sheet.offsetHeight)) + 'px';
        return;
    }
    const r = band.getBoundingClientRect();
    const col = ($id('sheld') || band).getBoundingClientRect();
    sheet.style.top = Math.round(r.bottom) + 'px';
    sheet.style.left = Math.round(col.left + 12) + 'px';
    sheet.style.width = Math.round(Math.max(320, col.width - 24)) + 'px';
}
function toggleSheet(open = sheet.hidden) {
    if (!sheet) return;
    if (open) { sheetSig = ''; renderSheet(gather()); }
    sheet.hidden = !open;
    band.querySelector('.lrt-band-main')?.setAttribute('aria-expanded', String(open));
    band.classList.toggle('is-open', open);
    placeSheet();
}
function renderSheet(d) {
    const s = JSON.stringify(d);
    if (s === sheetSig) return;
    sheetSig = s;
    sheet.innerHTML = sheetHtml(d);
}

function teardown() {
    band?.remove(); sheet?.remove(); more?.remove(); menu?.remove(); wide?.remove();
    band = sheet = more = menu = wide = null;
    sig = sheetSig = '';
    const h = document.documentElement.classList;
    h.remove(...BAND_STATE_CLASSES);
}

// When the line is too long for its room, the least needed parts go first (the sheet still has them all).
// Phones scroll the line instead.
const DROP = ['.lrt-band-time .lrt-band-mu', '.lrt-band-mood', '.lrt-band-weather', '.lrt-band-place'];
function fit() {
    const body = band?.querySelector('.lrt-band-body');
    if (!body) return;
    for (const el of body.querySelectorAll('.is-fit-off, .is-first')) el.classList.remove('is-fit-off', 'is-first');
    if (!isPhone()) {
        for (const sel of DROP) {
            if (body.scrollWidth <= body.clientWidth + 1) break;
            body.querySelector(sel)?.classList.add('is-fit-off');
        }
    }
    body.querySelector('.lrt-band-it:not(.is-fit-off)')?.classList.add('is-first');
}

/** Bring the band up to date (and put it in place). Cheap when nothing changed. */
export function updateBand() {
    if (!enabled() || !ctx()?.getCurrentChatId?.()) { if (band) teardown(); return; }
    ensure();
    const d = gather();
    const s = JSON.stringify([d, cfg()]);
    if (s !== sig) {
        sig = s;
        const { html, empty } = bandHtml(d);
        band.querySelector('.lrt-band-body').innerHTML = html;
        band.classList.toggle('is-empty', empty);
        if (!sheet.hidden) renderSheet(d);
    }
    const h = document.documentElement.classList;
    h.add('lrt-band-on');
    h.toggle('lrt-band-noticker', cfg().events !== false && cfg().ticker !== 'keep' && d.lw);
    place();
    fit();
    placeWide();
    placeSheet();
}
/** 3.84.7: the band with made-up world news, for the Customize preview (it shows only with Living World and a tracker) */
export function sampleBandHtml() {
    const ev = { title: 'The bridge guard changes at dusk', stage: 'developing', tier: 'news' };
    const d = { time: 'Evening, 7:40 pm', place: 'The old bridge', weather: 'Light rain', elapsed: '', you: '', npcs: [], present: [], lw: true, events: [ev], lead: ev, pending: 1, meters: [{ label: 'Tension', value: 62 }], writing: null };
    let body = '';
    try { body = bandHtml(d).html; } catch { body = ''; }
    return '<span class="lrt-band-in"><button type="button" class="lrt-band-bar" aria-hidden="true" tabindex="-1"><i class="fa-solid fa-comments"></i></button>'
        + `<button type="button" class="lrt-band-main" tabindex="-1"><span class="lrt-band-body">${body}</span><i class="fa-solid fa-chevron-down lrt-band-chev"></i></button></span>`;
}
export const BAND_STATE_CLASSES = ['lrt-band-on', 'lrt-band-onebar', 'lrt-band-only', 'lrt-band-barshow', 'lrt-band-noticker'];

export function watchBand() {
    let t = 0;
    const soon = () => { clearTimeout(t); t = setTimeout(updateBand, 120); };
    try {
        const { eventSource, event_types: E } = ctx();
        for (const k of ['CHAT_CHANGED', 'MESSAGE_RECEIVED', 'MESSAGE_EDITED', 'MESSAGE_SWIPED', 'MESSAGE_DELETED', 'MESSAGE_UPDATED', 'CHARACTER_MESSAGE_RENDERED', 'GENERATION_ENDED']) {
            if (E?.[k]) eventSource.on(E[k], soon);
        }
        if (E?.CHAT_CHANGED) eventSource.on(E.CHAT_CHANGED, () => { if (sheet && !sheet.hidden) toggleSheet(false); });
    } catch { /* no context yet */ }
    // Tracker and Living World save quietly: a light check every few seconds while the band is on
    setInterval(() => { if (band && !document.hidden) updateBand(); }, 4000);
    window.addEventListener('resize', () => { if (band) { place(); fit(); placeWide(); placeSheet(); } });
    // 3.78.1: Living World says when something changed (events, its progress, its settings)
    document.addEventListener('livingworld:changed', soon);
    document.addEventListener('click', e => {
        if (menu && !menu.hidden && !e.target.closest('#lrt-band-menu, #lrt-band-more')) toggleMenu(false);
        if (sheet && !sheet.hidden && !e.target.closest('#lrt-band-sheet, #lrt-band')) toggleSheet(false);
    });
    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape') return;
        if (menu && !menu.hidden) { toggleMenu(false); more?.focus(); }
        else if (sheet && !sheet.hidden) { toggleSheet(false); band.querySelector('.lrt-band-main')?.focus(); }
    });
    updateBand();
}
