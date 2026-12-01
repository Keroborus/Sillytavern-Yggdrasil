// 3.62: more room for the chat on phones (Phone → Layout). Each is a switch in ui.phone:
// - kbHide: while you type (the message box, or editing a message), the top menu, the chat bar
//   (Top Info Bar) and the tracker banner slide away; editing a message also tucks the message box away.
// - scrollHide: scrolling back through the chat tucks the bars away; scrolling forward, reaching the
//   newest message or tapping the little tab at the top brings them back.
// Both set html.lrt-bars-hide (css/core.css draws it). Only at 1000px and below.
//
// 3.71: the bars float over the chat (html.lrt-bars-float, on whenever either switch is on). The chat
// runs the full height of the screen behind them, with room at its top for them, and hiding them only
// slides them up. Before, hiding took them out of the page: the chat grew by 60–100px at once, the
// messages jumped, and that jump read as a scroll, which brought the bars back and hid them again.
// Two more safety catches: scrolling is ignored for a moment after the bars move, and it takes 40px
// of scrolling (not 14) to move them.

const phone = window.matchMedia('(max-width: 1000px)');
const root = document.documentElement;
const BARS = ['#extensionConnectionProfiles', '#extensionTopBar', '#tks-banner'];   // children of #sheld that float
const STEP = 40;        // px of your own scrolling before the bars move
const QUIET = 350;      // ms after the bars move during which scrolling is ignored
let kb = false, kbEdit = false, away = false;
let last = 0, handle = null, started = false, touched = 0, quietUntil = 0;
let ro = null, mo = null, measureQueued = false;
const watched = new Set();

const has = c => root.classList.contains(c);
const floating = () => phone.matches && (has('lrt-ph-kbhide') || has('lrt-ph-scrollhide'));
const panelOpen = () => !!document.querySelector('#top-settings-holder .drawer-content.openDrawer:not(.pinnedOpen), #lrt-mlist:not([hidden])');
const typingIn = el => el && el.matches?.('textarea, input:not([type]), input[type="text"], input[type="search"], [contenteditable="true"]')
    && !!el.closest('#sheld') && !el.closest('#extensionTopBar');

/** Stack the floating bars under the top menu and leave that much room at the top of the chat */
function measure() {
    measureQueued = false;
    const sheld = document.getElementById('sheld');
    if (!sheld || !has('lrt-bars-float')) return;
    let y = 0;
    for (const el of sheld.children) {
        if (!BARS.some(s => el.matches(s))) continue;
        if (ro && !watched.has(el)) { ro.observe(el); watched.add(el); }
        // a style may shrink a bar with zoom (Parchment's chat bar is at .8), which scales its top too
        const cs = getComputedStyle(el), z = parseFloat(cs.zoom) || 1;
        el.style.setProperty('--lrt-fb-o', y + 'px');
        el.style.setProperty('--lrt-fb-z', String(z));
        if (cs.display !== 'none') y += el.getBoundingClientRect().height;
    }
    // the chat now runs under the top menu: a nearly solid menu (most styles draw it at 90–96%) is made
    // solid, so the messages behind don't show through; a see-through one (glass) is left as it is
    const tb = document.getElementById('top-bar');
    if (tb) {
        unsolid();
        const m = getComputedStyle(tb).backgroundColor.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
        const a = m ? (m[4] === undefined ? 1 : +m[4]) : 1;
        if (m && a >= 0.85 && a < 1) { tb.style.setProperty('background-color', `rgb(${m[1]}, ${m[2]}, ${m[3]})`, 'important'); tb.dataset.lrtFbSolid = '1'; }
    }
    const h = Math.round(y) + 'px';
    if (root.style.getPropertyValue('--lrt-fb-h') !== h) {
        // the chat's top padding changes: keep what you're reading where it is
        const chat = document.getElementById('chat');
        const nearEnd = chat && chat.scrollHeight - chat.scrollTop - chat.clientHeight < 40;
        const before = chat?.scrollTop;
        const old = parseFloat(root.style.getPropertyValue('--lrt-fb-h')) || 0;
        root.style.setProperty('--lrt-fb-h', h);
        if (chat && !nearEnd && before > 0) chat.scrollTop = before + (Math.round(y) - old);
    }
}
function unsolid() {
    const tb = document.getElementById('top-bar');
    if (tb?.dataset.lrtFbSolid) { tb.style.removeProperty('background-color'); delete tb.dataset.lrtFbSolid; }
}
const queueMeasure = () => { if (!measureQueued) { measureQueued = true; requestAnimationFrame(measure); } };

function watchBars() {
    if (ro) return;
    ro = new ResizeObserver(queueMeasure);
    mo = new MutationObserver(queueMeasure);
    const sheld = document.getElementById('sheld');
    if (sheld) mo.observe(sheld, { childList: true });
}

function paint() {
    const float = floating();
    root.classList.toggle('lrt-bars-float', float);
    if (float) { watchBars(); queueMeasure(); }
    else unsolid();
    const hideKb = has('lrt-ph-kbhide') && kb;
    const hideAway = has('lrt-ph-scrollhide') && away && !hideKb;
    const on = phone.matches && (hideKb || hideAway) && !panelOpen();
    if (on !== has('lrt-bars-hide')) quietUntil = Date.now() + QUIET;
    root.classList.toggle('lrt-bars-hide', on);
    root.classList.toggle('lrt-bars-away', on && hideAway);
    root.classList.toggle('lrt-kb-edit', phone.matches && hideKb && kbEdit);
}

function onFocus() {
    const el = document.activeElement;
    kb = typingIn(el);
    kbEdit = kb && !!el.closest('#chat');
    // the message being edited gets the width of the screen (css/core.css)
    const mes = kbEdit ? el.closest('.mes') : null;
    for (const m of document.querySelectorAll('#chat .mes.lrt-editing')) if (m !== mes) m.classList.remove('lrt-editing');
    // editing puts the message box away (the chat gets taller): keep the message being edited where it was
    const chat = document.getElementById('chat');
    const anchor = mes || document.querySelector('#chat .mes.lrt-editing');
    const before = anchor?.getBoundingClientRect().top;
    mes?.classList.add('lrt-editing');
    const wasEdit = has('lrt-kb-edit');
    paint();
    if (chat && anchor && wasEdit !== has('lrt-kb-edit') && anchor.isConnected) {
        chat.scrollTop += anchor.getBoundingClientRect().top - before;
        last = chat.scrollTop;
    }
}

function onScroll(e) {
    const chat = e.target;
    if (chat?.id !== 'chat' || !has('lrt-ph-scrollhide') || !phone.matches) return;
    const top = chat.scrollTop, d = top - last;
    // only your own scrolling counts (a chat loading or jumping to the newest message doesn't),
    // and not just after the bars moved
    if (Date.now() - touched > 900 || Date.now() < quietUntil || Math.abs(d) > chat.clientHeight * 1.5) { last = top; return; }
    const nearEnd = chat.scrollHeight - top - chat.clientHeight < 40;
    if (nearEnd || d > STEP) { if (away) { away = false; paint(); } }
    else if (d < -STEP) { if (!away) { away = true; paint(); } }
    if (Math.abs(d) > STEP || nearEnd) last = top;
}

function ensureHandle() {
    if (handle) return;
    handle = document.createElement('button');
    handle.type = 'button';
    handle.id = 'lrt-bars-tab';
    handle.title = 'Show the bars';
    handle.setAttribute('aria-label', 'Show the bars');
    handle.innerHTML = '<i class="fa-solid fa-chevron-down" aria-hidden="true"></i>';
    handle.addEventListener('click', e => { e.stopPropagation(); away = false; paint(); });
    document.body.append(handle);
}

/** Called from apply: start once, then repaint for the current switches */
export function updatePhoneBars() {
    if (!started) {
        started = true;
        document.addEventListener('focusin', onFocus);
        document.addEventListener('focusout', () => setTimeout(onFocus, 60));
        document.addEventListener('scroll', onScroll, { capture: true, passive: true });
        for (const ev of ['touchstart', 'touchmove', 'wheel']) document.addEventListener(ev, e => { if (e.target.closest?.('#chat')) touched = Date.now(); }, { capture: true, passive: true });
        phone.addEventListener?.('change', paint);
        // a panel opening shows the bars again (so its tab is there to close it)
        document.addEventListener('click', () => setTimeout(paint, 0), true);
    }
    ensureHandle();
    if (!has('lrt-ph-scrollhide')) away = false;
    paint();
}
