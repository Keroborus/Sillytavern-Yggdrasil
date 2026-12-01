// 3.67: the loading screen. While SillyTavern starts, its splash (#loader.splash-screen, made in
// script.js and shown in a popup) gets the Yggdrasil seal: a ring of runes that light up one by
// one as loading goes on, the knot border filling clockwise in step, and the World Tree brightening.
// At 100% the full circle glows for a moment before SillyTavern fades the splash out.
//
// Two layers:
// - data/_css/user.css (the user's own file, loaded in index.html's <head>) draws the seal dimly
//   from the very first frame, before any extension has loaded; it uses assets/seal.svg as a mask.
// - this file swaps in the live seal as soon as Yggdrasil starts (during SillyTavern's
//   loadExtensionSettings, after the settings have been read) and drives it.
// Progress: SillyTavern reports none, so it follows the requests its start-up makes after the
// extensions (personas, characters, backgrounds), seen through a PerformanceObserver, creeping
// slowly between them, and completes on APP_INITIALIZED (SillyTavern waits for that listener,
// which is what holds the full circle on screen). Settings: ui.splash (General UI → Loading screen).

import { ui } from '../settings/store.js';
import { EXT_ROOT } from '../util/fresh.js';

const ELDER = Array.from('ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ');
const FUTHORC = Array.from('ᚠᚢᚦᚩᚱᚳᚷᚹᚻᚾᛁᛄᛇᛈᛉᛋᛏᛒᛖᛗᛚᛝᛟᛞᚪᚫᚣᛡᛠᛢᛣᚸᛤ');
export const SPLASH_RUNES = [['24', '24: Elder Futhark'], ['33', '33: Anglo-Saxon futhorc'], ['48', '48: Elder Futhark, twice round']];
export const SPLASH_HOLDS = [['0', 'No pause'], ['400', 'A moment (0.4 s)'], ['800', 'Longer (0.8 s)'], ['1500', 'Savour it (1.5 s)']];

// Before Yggdrasil arrives SillyTavern has woken the extensions and read the settings (0 → 34%).
const START = 34;
// Then: each step ends when its request has finished. [request, progress once done, label, line]
const STEPS = [
    ['/api/avatars/get', 46, 'Gathering personas', 'Gathering the threads'],
    ['/api/characters/all', 70, 'Loading characters', 'Gathering the threads'],
    ['/api/backgrounds/all', 84, 'Hanging backgrounds', 'The branches spread'],
    [null, 100, 'Opening world info', 'The branches spread'],   // the rest of start-up, until APP_INITIALIZED
];
const EARLY = [[17, 'Waking extensions'], [START, 'Reading settings']];

const SEAL_URL = EXT_ROOT + 'assets/seal.svg';
const FONT_URL = EXT_ROOT + 'assets/NotoSansRunic.woff2';
let paths = null;   // { knot, tree } path data, read once from assets/seal.svg

function loadPaths() {
    paths ??= fetch(SEAL_URL).then(r => (r.ok ? r.text() : Promise.reject(r.status))).then(txt => {
        const doc = new DOMParser().parseFromString(txt, 'image/svg+xml');
        const d = id => doc.getElementById(id)?.getAttribute('d') || '';
        const out = { knot: d('ygg-seal-knot'), tree: d('ygg-seal-tree') };
        if (!out.knot || !out.tree) throw new Error('seal.svg has no knot/tree paths');
        return out;
    }).catch(e => { paths = null; throw e; });
    return paths;
}

function css() {
    if (document.getElementById('ygg-splash-css')) return;
    const st = document.createElement('style');
    st.id = 'ygg-splash-css';
    st.textContent = `
@font-face { font-family: 'Ygg Runic'; src: url("${FONT_URL}") format('woff2'); font-display: block; unicode-range: U+16A0-16FF; }
#loader.splash-screen.ygg-live { gap: 0; }
dialog.popup.ygg-splash-pop, dialog.popup.ygg-splash-pop .popup-body, dialog.popup.ygg-splash-pop .popup-content {
  background: transparent !important; border-color: transparent !important; box-shadow: none !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
dialog.popup.ygg-splash-pop::before, dialog.popup.ygg-splash-pop::after { display: none !important; }
#loader.splash-screen.ygg-live::before, #loader.splash-screen.ygg-live::after,
#loader.splash-screen.ygg-live > :not(#ygg-splash) { display: none !important; }
#ygg-splash { --ys: min(68vmin, 460px); --ygg-p: 0; display: flex; flex-direction: column; align-items: center; gap: calc(var(--ys) * .035);
  color: var(--lrt-accent, var(--ygg-splash-colour, #d9b46a)); text-align: center; pointer-events: none; user-select: none; }
#ygg-splash .ygg-ss-seal { position: relative; width: var(--ys); height: var(--ys); flex: none; }
#ygg-splash svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
#ygg-splash .ygg-ss-ring { fill: none; stroke: currentColor; opacity: calc(.3 + .7 * var(--ygg-p)); }
#ygg-splash .ygg-ss-dim { fill: currentColor; opacity: .2; }
#ygg-splash .ygg-ss-lit { fill: currentColor; }
#ygg-splash .ygg-ss-tree { fill: currentColor; opacity: calc(.25 + .75 * var(--ygg-p)); }
#ygg-splash .ygg-ss-rune { position: absolute; left: 50%; top: 50%; font: 400 calc(var(--ys) * var(--ygg-rf, .038)) / 1 'Ygg Runic', 'Segoe UI Historic', 'Noto Sans Runic', serif;
  opacity: 0; transition: opacity .35s ease; }
#ygg-splash.ghost .ygg-ss-rune { opacity: .12; }
#ygg-splash .ygg-ss-rune.on { opacity: 1; text-shadow: 0 0 calc(var(--ys) * .011) currentColor, 0 0 calc(var(--ys) * .035) currentColor; }
#ygg-splash .ygg-ss-rune > span { display: inline-block; }
#ygg-splash .ygg-ss-rune.new > span { animation: ygg-ss-flare .7s ease-out both; }
#ygg-splash .ygg-ss-title { font: 600 calc(var(--ys) * .068) / 1.1 var(--lrt-font-head, 'Cinzel', Georgia, serif); letter-spacing: .32em; margin: calc(var(--ys) * .03) 0 0 .32em; }
#ygg-splash .ygg-ss-line { font: italic 400 calc(var(--ys) * .046) / 1.3 var(--lrt-font-chat, Georgia, serif); color: var(--lrt-text, #ece4d3); opacity: .8; }
#ygg-splash .ygg-ss-status { display: flex; align-items: center; gap: .9em; font: 500 calc(var(--ys) * .028) / 1 var(--lrt-font-ui, Georgia, serif);
  letter-spacing: .22em; text-transform: uppercase; color: var(--lrt-muted, #a99f8c); }
#ygg-splash .ygg-ss-status i { width: 1px; height: 1.1em; background: currentColor; opacity: .5; }
#ygg-splash .ygg-ss-pct { color: var(--lrt-accent, #d9b46a); min-width: 3.2em; text-align: left; font-variant-numeric: tabular-nums; }
#ygg-splash.done .ygg-ss-seal { animation: ygg-ss-ready 1.4s ease-in-out infinite; }
#ygg-splash.done .ygg-ss-art { filter: drop-shadow(0 0 calc(var(--ys) * .012) currentColor); }
@keyframes ygg-ss-flare { 0% { transform: scale(1.9); filter: brightness(2.4); } 100% { transform: none; filter: none; } }
@keyframes ygg-ss-ready { 0%, 100% { filter: brightness(1); } 40% { filter: brightness(1.45); } }
@media (prefers-reduced-motion: reduce) { #ygg-splash .ygg-ss-rune.new > span, #ygg-splash.done .ygg-ss-seal { animation: none; } }
html.lrt-still #ygg-splash .ygg-ss-rune.new > span, html.lrt-still #ygg-splash.done .ygg-ss-seal { animation: none; }
#ygg-splash-try { position: fixed; inset: 0; z-index: 100000; display: grid; place-items: center; cursor: pointer;
  background: radial-gradient(ellipse at 50% 42%, color-mix(in srgb, var(--lrt-bg, #0d0b14) 90%, var(--lrt-accent, #d9b46a) 10%), var(--lrt-bg, #0d0b14) 65%);
  transition: opacity .45s ease, filter .45s ease; }
#ygg-splash-try.out { opacity: 0; filter: blur(15px); }`;
    document.head.append(st);
}

/** The seal's markup; returns the element and a painter for progress 0–100 */
function build(p0, opts) {
    const n = opts.runes === '24' ? 24 : opts.runes === '33' ? 33 : 48;
    const glyphs = n === 24 ? ELDER : n === 33 ? FUTHORC : ELDER.concat(ELDER);
    const rf = n === 24 ? .052 : n === 33 ? .0457 : .038;
    const el = document.createElement('div');
    el.id = 'ygg-splash';
    el.setAttribute('role', 'progressbar');
    el.setAttribute('aria-label', 'SillyTavern is loading');
    el.setAttribute('aria-valuemin', '0');
    el.setAttribute('aria-valuemax', '100');
    el.classList.toggle('ghost', !!opts.ghost);
    el.style.setProperty('--ygg-rf', String(rf));
    const runes = glyphs.map((g, i) => `<span class="ygg-ss-rune" style="transform: translate(-50%, -50%) rotate(${(i * 360 / n).toFixed(2)}deg) translateY(calc(var(--ys) * -.4413))"><span>${g}</span></span>`).join('');
    el.innerHTML = `<div class="ygg-ss-seal">
<svg viewBox="0 0 460 460" aria-hidden="true">
<circle class="ygg-ss-ring" cx="230" cy="230" r="225" stroke-width="1.6"></circle>
<circle class="ygg-ss-ring" cx="230" cy="230" r="186" stroke-width="1"></circle>
<svg class="ygg-ss-art" x="50.2" y="50.2" width="359.6" height="359.6" viewBox="0 0 1000 1000" overflow="visible">
<defs><path id="ygg-ss-knot" fill-rule="evenodd" d="${p0.knot}"></path><clipPath id="ygg-ss-clip"><path d="M500 500Z"></path></clipPath></defs>
<use class="ygg-ss-dim" href="#ygg-ss-knot"></use>
<use class="ygg-ss-lit" href="#ygg-ss-knot" clip-path="url(#ygg-ss-clip)"></use>
<path class="ygg-ss-tree" fill-rule="evenodd" d="${p0.tree}"></path>
</svg></svg>${runes}</div>
<div class="ygg-ss-title">YGGDRASIL</div>
<div class="ygg-ss-line"></div>
<div class="ygg-ss-status"><span class="ygg-ss-stage"></span><i></i><span class="ygg-ss-pct"></span></div>`;
    const spans = [...el.querySelectorAll('.ygg-ss-rune')];
    const wedge = el.querySelector('#ygg-ss-clip path');
    const line = el.querySelector('.ygg-ss-line'), stage = el.querySelector('.ygg-ss-stage'), pct = el.querySelector('.ygg-ss-pct');
    let lit = 0, shown = -1;
    function paint(p, label, text) {
        const f = Math.max(0, Math.min(1, p / 100)), whole = Math.floor(f * 100);
        el.style.setProperty('--ygg-p', f.toFixed(3));
        const want = Math.floor(f * n + 1e-9);
        if (want !== lit) {
            for (let i = 0; i < n; i++) spans[i].classList.toggle('on', i < want);
            spans[lit - 1]?.classList.remove('new');
            if (want > lit && want < n) spans[want - 1].classList.add('new');
            lit = want;
        }
        if (f >= 1) wedge.setAttribute('d', 'M-60 -60H1060V1060H-60Z');
        else if (f <= 0) wedge.setAttribute('d', 'M500 500Z');
        else {
            const a = f * 2 * Math.PI, x = 500 + 600 * Math.sin(a), y = 500 - 600 * Math.cos(a);
            wedge.setAttribute('d', `M500 500L500 -100A600 600 0 ${f > .5 ? 1 : 0} 1 ${x.toFixed(1)} ${y.toFixed(1)}Z`);
        }
        if (whole !== shown) { shown = whole; pct.textContent = whole + '%'; el.setAttribute('aria-valuenow', String(whole)); }
        if (stage.textContent !== label) stage.textContent = label;
        if (line.textContent !== text) line.textContent = text;
        el.classList.toggle('done', f >= 1);
    }
    return { el, paint };
}

/** The label and line for a progress with the given step pending */
function words(p, step) {
    if (p >= 100) return ['Ready', 'The World Tree wakes'];
    if (p < START) { const e = EARLY.find(([to]) => p < to) || EARLY[EARLY.length - 1]; return [e[1], 'The roots stir']; }
    const s = STEPS[Math.min(step, STEPS.length - 1)];
    return [s[2], s[3]];
}

// ---- the real start-up ----------------------------------------------------------------------

let running = false;

/** Called from index.js init(), straight after the settings are read */
export function startSplash() {
    const o = ui().splash || {};
    const host = document.querySelector('#loader.splash-screen');
    if (running || o.on === false || !host) return;
    running = true;
    css();
    // follow the requests as they finish (buffered: one may have ended before this ran)
    const ended = new Set();
    let obs = null;
    try {
        obs = new PerformanceObserver(list => { for (const e of list.getEntries()) ended.add(new URL(e.name, location.href).pathname); });
        obs.observe({ type: 'resource', buffered: true });
    } catch { /* no observer: the creep alone */ }
    let p = 0, step = 0, ready = false, seal = null, raf = 0, last = performance.now();
    let finish = null;   // resolves the APP_INITIALIZED listener
    const hold = Math.max(0, Math.min(3000, Number(o.hold ?? 400) || 0));

    function frame(now) {
        // the splash went early (first run: SillyTavern's welcome takes over), or was never drawn
        if (seal ? !seal.el.isConnected : !document.querySelector('#loader.splash-screen')) { obs?.disconnect(); return; }
        const dt = Math.min(100, now - last) / 16.7; last = now;
        while (step < STEPS.length - 1 && ended.has(STEPS[step][0])) step++;
        const done = step > 0 ? STEPS[step - 1][1] : START;
        let goal;
        if (ready) goal = 100;
        else if (p < done - .5) goal = done;
        else goal = null;
        if (goal !== null) p += Math.max((goal - p) * (ready ? .3 : .14), ready ? 2.5 : .35) * dt;   // catch up, a rune at a time (briskly once SillyTavern is ready)
        else p += Math.max(0, (STEPS[step][1] - 4 - p) * .006) * dt;                  // creep towards the next step
        p = Math.min(ready ? 100 : 99, p);
        if (seal) seal.paint(p, ...words(p, step));
        if (ready && p >= 100) {
            if (finish) { const f = finish; finish = null; setTimeout(f, hold); }
            obs?.disconnect();
            return;   // the last frame: SillyTavern now fades the splash out
        }
        raf = requestAnimationFrame(frame);
    }

    // the live seal goes in once the artwork has arrived (user.css's dim copy shows until then)
    loadPaths().then(d => {
        const box = document.querySelector('#loader.splash-screen');
        if (!box || !box.isConnected) return;
        const t = performance.now();
        seal = build(d, o);
        seal.paint(p, ...words(p, step));
        box.prepend(seal.el);
        box.classList.add('ygg-live');
        box.closest('dialog')?.classList.add('ygg-splash-pop');   // Yggdrasil's own popup look stays off it
        console.debug(`[Yggdrasil] loading screen: live seal drawn in ${Math.round(performance.now() - t)} ms`);
    }).catch(e => console.warn('[Yggdrasil] loading screen: seal artwork not loaded', e));
    raf = requestAnimationFrame(frame);

    const { eventSource, event_types } = SillyTavern.getContext();
    // SillyTavern awaits each listener before it hides the splash: fill the circle, hold it, then let go.
    // Last in line, so the other extensions' own start-up isn't kept waiting. (eventSource.once
    // doesn't pass the listener's promise back, so this removes itself.)
    const onInit = () => {
        eventSource.removeListener(event_types.APP_INITIALIZED, onInit);
        if (!seal || !document.querySelector('#loader.splash-screen')) { cancelAnimationFrame(raf); obs?.disconnect(); return; }
        ready = true;
        return new Promise(res => {
            finish = res;
            setTimeout(() => { if (finish) { finish = null; res(); } }, 1600 + hold);   // never hold the app up for long
        });
    };
    (eventSource.makeLast ? eventSource.makeLast.bind(eventSource) : eventSource.on.bind(eventSource))(event_types.APP_INITIALIZED, onInit);
}

// ---- "Play it" in the settings ----------------------------------------------------------------

/** Plays the loading screen over the page, with made-up timings */
export async function playSplash() {
    if (document.getElementById('ygg-splash-try')) return;
    css();
    let d;
    try { d = await loadPaths(); } catch { toastr.warning('The seal artwork (assets/seal.svg) could not be loaded.', 'Yggdrasil'); return; }
    const o = ui().splash || {};
    const hold = Math.max(0, Math.min(3000, Number(o.hold ?? 400) || 0));
    const wrap = document.createElement('div');
    wrap.id = 'ygg-splash-try';
    wrap.title = 'Click to close';
    const seal = build(d, o);
    wrap.append(seal.el);
    document.body.append(wrap);
    // the steps land at made-up times; the progress follows the same rules as the real one
    const marks = [700, 1500, 2300, 3000];   // ms: personas, characters, backgrounds, ready
    const t0 = performance.now();
    let p = 0, last = t0, closed = false;
    const close = () => { if (closed) return; closed = true; wrap.classList.add('out'); setTimeout(() => wrap.remove(), 480); };
    wrap.addEventListener('click', close);
    function frame(now) {
        if (closed) return;
        const t = now - t0, dt = Math.min(100, now - last) / 16.7; last = now;
        const step = marks.slice(0, 3).filter(m => t >= m).length;
        const ready = t >= marks[3];
        const done = step > 0 ? STEPS[step - 1][1] : START;
        const early = t < 500;   // what happens before Yggdrasil arrives, in fast-forward
        const goal = ready ? 100 : early ? START * (t / 500) : (p < done - .5 ? done : null);
        if (goal !== null) p += Math.max((goal - p) * .14, ready ? 1.1 : .35) * dt;
        else p += Math.max(0, (STEPS[step][1] - 4 - p) * .006) * dt;
        p = Math.min(ready ? 100 : early ? START : 99, p);
        seal.paint(p, ...words(p, step));
        if (ready && p >= 100) { setTimeout(close, hold + 300); return; }
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
}
