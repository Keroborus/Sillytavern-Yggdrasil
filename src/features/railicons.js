// 3.60: your own icon for any button on the rail (top bar): SillyTavern's own and the ones extensions add.
// ui.icons.rail = { <key>: { set, name } }. A button's key is its drawer's id (or its toggle's id, or its title).
// The icon is drawn on the button's icon element (or on the toggle, when the icon is a picture), marked with
// data-lrt-railic; extensions that add their buttons late are caught by watching the rail.

import { faFont, faContent, iconName, setIcon, followSet, followIcon, followStage, followLoad, sheetHas } from '../theme/icons.js';

const S = 'html:not(#lrtr1):not(#lrtr2):not(#lrtr3):not(#lrtr4):not(#lrtr5):not(#lrtr6)';
const NOT_ICON = /^fa-(solid|regular|brands|fw|xs|sm|lg|xl|2xl|\dx)$/;
const slug = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

/** The rail's buttons, in order: { key, label, toggle, icon (element), fa (its icon name, if any), picture } */
export function railButtons() {
    const holder = document.getElementById('top-settings-holder');
    if (!holder) return [];
    const out = [], seen = new Set();
    for (const d of holder.children) {
        if (d.classList.contains('lrt-shortcut')) continue;   // 3.61: your own buttons have their icon already
        const toggle = d.matches('.drawer-toggle') ? d : d.querySelector(':scope > .drawer-toggle') || (d.matches('.drawer, [id]') ? d : null);
        if (!toggle) continue;
        const icon = toggle.querySelector('.drawer-icon') || toggle.querySelector('i[class*="fa-"], div[class*="fa-"], span[class*="fa-"]') || toggle.querySelector('img, svg');
        if (!icon || d.offsetParent === null && getComputedStyle(d).display === 'none') continue;
        const title = toggle.getAttribute('title') || icon.getAttribute?.('title') || d.getAttribute('title') || '';
        let key = d.id || toggle.id || slug(title);
        if (!key || seen.has(key)) continue;
        seen.add(key);
        const fa = icon.classList ? [...icon.classList].find(c => c.startsWith('fa-') && !NOT_ICON.test(c))?.slice(3) || '' : '';
        out.push({ key, label: title || d.id.replace(/[-_]+/g, ' ').replace(/^\w/, c => c.toUpperCase()), toggle, icon, fa, picture: /^(IMG|svg)$/i.test(icon.tagName) });
    }
    return out;
}

export const MARK = '@mark';   // 3.60.1: the emblem at the top of the rail (#top-settings-holder::before)
let map = {};
// The emblem is a pseudo-element with its own badge behind the glyph, so a set's icon can't be a mask there:
// it is drawn as a background picture, in the emblem's own colour (read from the page, again once styles settle).
const SM = 'html:not(#lrtm1):not(#lrtm2):not(#lrtm3):not(#lrtm4):not(#lrtm5):not(#lrtm6):where(.lrt-menu-rail) #top-settings-holder::before';
let markTimer2 = 0;
function markEmblem(again = true) {
    const w = map[MARK], name = iconName(w?.name);
    let el = document.getElementById('lrt-style-railmark');
    let css = '';
    if (name) {
        if (!w.set || w.set === 'fa') {
            const ch = faContent(name);
            if (ch) css = `${SM} { content: ${ch} !important; ${faFont(name)} }`;
        } else {
            const u = setIcon(w.set, name);
            const holder = document.getElementById('top-settings-holder');
            if (u && holder) {
                el?.remove(); el = null;   // read the emblem's colour without our rule on it
                const ink = getComputedStyle(holder, '::before').color || 'currentColor';
                const tinted = u.replace(/currentColor/g, encodeURIComponent(ink)).replace(/(fill|stroke)='(black|%23000000?|#000000?)'/g, `$1='${encodeURIComponent(ink)}'`);
                css = `${SM} { content: "" !important; background-image: ${tinted} !important; background-repeat: no-repeat !important; background-position: center !important; background-size: 18px 18px !important; }`;
            }
        }
    }
    if (!css) { el?.remove(); return; }
    if (!el) { el = document.createElement('style'); el.id = 'lrt-style-railmark'; }
    if (el.textContent !== css) el.textContent = css;
    if (el !== document.head.lastElementChild) document.head.append(el);
    if (again) { clearTimeout(markTimer2); markTimer2 = setTimeout(() => markEmblem(false), 450); }
}
/** What the emblem shows now: a Font Awesome character, for the window's row */
export function emblemNow() {
    const h = document.getElementById('top-settings-holder');
    if (!h) return '';
    const c = getComputedStyle(h, '::before').content;
    return c && c !== 'none' && c !== 'normal' ? c.replace(/^"(.*)"$/, '$1') : '';
}
let observer = null;
// 3.69: buttons without an icon of yours follow the page's icon set. The set's sheet already draws the Font Awesome
// icons it knows (draw.css); for the rest (most often an extension's own button) the set's library is searched by
// the same name, and where it has none the Font Awesome glyph is drawn at the set's size. Written by mark() into
// #lrt-style-railfollow, as it needs the rail's buttons (measured only when they or your choices change).
const follows = new Map();   // key → url(…) | 'fa'
/** How a button without an icon of yours is drawn now: { url } for the set's picture, { fa: true } for the glyph at the set's size, or null */
export function followOf(key) { const f = follows.get(key); return f ? (f === 'fa' ? { fa: true } : { url: f }) : null; }
function followCss() {
    let el = document.getElementById('lrt-style-railfollow');
    const out = [];
    for (const [key, f] of follows) {
        const k = String(key).replace(/["\\]/g, '');
        const sel = `${S} #top-settings-holder [data-lrt-railfollow="${k}"]::before`;
        out.push(f === 'fa' ? `${sel} { font-size: .8em !important; }`
            : `${sel} { content: "" !important; display: inline-block !important; width: 1em !important; height: 1em !important; background: currentColor !important; -webkit-mask: ${f} center / contain no-repeat !important; mask: ${f} center / contain no-repeat !important; clip-path: none !important; }`);
    }
    const css = out.join('\n');
    if (!css) { el?.remove(); return; }
    if (!el) { el = document.createElement('style'); el.id = 'lrt-style-railfollow'; }
    if (el.textContent !== css) el.textContent = css;
    if (!el.isConnected) document.head.append(el);
}
/** Mark the buttons that have an icon of yours, or follow the icon set (run again when the rail changes) */
function mark() {
    const want = new Set(), wantF = new Set();
    const fset = followSet();
    follows.clear();
    for (const b of railButtons()) {
        const on = map[b.key] && iconName(map[b.key].name);
        const el = b.picture ? b.toggle : b.icon;
        if (on) { want.add(el); if (el.dataset.lrtRailic !== b.key) el.dataset.lrtRailic = b.key; el.classList.toggle('lrt-railic-pic', b.picture); continue; }
        if (!fset || b.picture || !b.fa) continue;
        const stage = followStage(fset);
        if (!stage) { followLoad(fset); continue; }   // the sheet first: it may draw this one already
        if (sheetHas(fset, b.fa)) continue;
        const u = followIcon(fset, b.fa);
        if (!u && stage < 2) { followLoad(fset, true); continue; }   // the library next; marked again when it arrives
        follows.set(b.key, u || 'fa');
        wantF.add(el);
        if (el.dataset.lrtRailfollow !== b.key) el.dataset.lrtRailfollow = b.key;
    }
    for (const el of document.querySelectorAll('#top-settings-holder [data-lrt-railic]')) {
        if (!want.has(el)) { delete el.dataset.lrtRailic; el.classList.remove('lrt-railic-pic'); }
    }
    for (const el of document.querySelectorAll('#top-settings-holder [data-lrt-railfollow]')) if (!wantF.has(el)) delete el.dataset.lrtRailfollow;
    followCss();
}
let markTimer = 0, markedSig = null;
const queueMark = () => { clearTimeout(markTimer); markTimer = setTimeout(mark, 120); };

/** The CSS for the icons you set; also marks the buttons */
export function railIconsCss(m) {
    map = m && typeof m === 'object' ? m : {};
    const holder = document.getElementById('top-settings-holder');
    if (holder && !observer) { observer = new MutationObserver(queueMark); observer.observe(holder, { childList: true }); }
    // 3.64.6: marking measures the rail (a full layout), and this runs on every step of a Customize drag.
    // The marks only change with your icon choices; the rail's own changes are caught by the observer.
    const fs = followSet();
    const sig = JSON.stringify(map) + '|' + fs + (fs ? followStage(fs) : '');   // 3.69: and the set they follow, as it loads
    if (sig !== markedSig) { markedSig = sig; mark(); }
    const out = [];
    markEmblem();
    for (const [key, w] of Object.entries(map)) {
        const name = iconName(w?.name);
        if (!name || key === MARK) continue;
        const k = String(key).replace(/["\\]/g, '');
        const sel = `${S} #top-settings-holder [data-lrt-railic="${k}"]::before`;
        if (!w.set || w.set === 'fa') {
            const ch = faContent(name);
            if (ch) out.push(`${sel} { content: ${ch} !important; display: inline-block !important; width: auto !important; height: auto !important; background: none !important; -webkit-mask: none !important; mask: none !important; ${faFont(name)} font-style: normal !important; }`);
        } else {
            const u = setIcon(w.set, name);
            if (u) out.push(`${sel} { content: "" !important; display: inline-block !important; width: 1em !important; height: 1em !important; background: currentColor !important; -webkit-mask: ${u} center / contain no-repeat !important; mask: ${u} center / contain no-repeat !important; clip-path: none !important; }`);
        }
    }
    if (out.length) out.push(`${S} #top-settings-holder .lrt-railic-pic > :is(img, svg) { display: none !important; }`,
        `${S} #top-settings-holder .lrt-railic-pic::before { font-size: var(--lrt-icon-size, 1.15em); }`);
    return out.join('\n');
}
