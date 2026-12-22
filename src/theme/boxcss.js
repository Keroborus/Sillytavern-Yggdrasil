// 3.40: the message box's border, inner line and shadow, written out from its values
// (src/settings/box.js). A group is only written when it differs from what the style's own sheet
// already draws, so an untouched box looks exactly as before (including the styles' touches such
// as the last message's highlight).

import { BOX_DEFAULTS, LINE_DESIGNS, LOOK_DRAWS, presetOf, valuesOf } from '../settings/box.js';
import { pieceOf } from '../settings/registry.js';
import { PORT_LOOKS } from '../settings/ports.js';
import { parseLine, parseShadow } from '../settings/avatar.js';
import { num, okColor } from '../util/sanitize.js';

const EDGE = { quest: '--q-edge', mystic: '--my-line', amber: '--amb-bezel', ink: '--lrt-ink-rule', tva: '--tva-line', cathedral: '--gg-line', stream: '--ns-line', arcade: '--px-line', artdeco: '--ad-line', tome: '--lib-line' };
const LINES = ['solid', 'double', 'dashed', 'dotted', 'groove', 'ridge', 'inset', 'outset'];
const px = n => `${+Number(n).toFixed(2)}px`;
function colour(role, hex, alpha, look) {
    const ROLE = {
        edge: `var(${EDGE[look] || '--lrt-line'}, var(--lrt-line, rgb(255 255 255 / .1)))`,
        accent: 'var(--lrt-accent, #c9a14a)', warm: 'var(--lrt-warm, var(--lrt-accent))', accent2: 'var(--lrt-accent2, var(--lrt-accent))',
        text: 'var(--lrt-text, #ddd)', line: 'var(--lrt-line-strong, var(--SmartThemeBorderColor))',
        speaker: 'var(--lrt-speaker, var(--lrt-accent-line, var(--lrt-accent, #c9a14a)))',
        quote: 'var(--lrt-quote, var(--SmartThemeQuoteColor, var(--lrt-accent, #c9a14a)))',   // 3.81
    };
    const base = role === 'custom' ? (okColor(hex) || ROLE.accent) : ROLE[role] || ROLE.accent;
    const a = num(alpha, 0, 100, 100);
    return a >= 100 ? base : `color-mix(in srgb, ${base} ${a}%, transparent)`;
}
function lineOf(b, pre, look) {
    const K = k => b[pre ? pre + k[0].toUpperCase() + k.slice(1) : k];
    const style = K('line');
    let w = num(K('thick'), 0, 40, 1), st = LINES.includes(style) ? style : 'solid', c = colour(K('color'), K('hex'), K('alpha'), look);
    if (style === 'custom') {
        const r = parseLine(pre ? b[pre + 'Css'] : b.css);
        if (!r.err) { if (r.w !== null) w = r.w; if (r.st) st = r.st; if (r.c && okColor(r.c)) c = r.c; }
    }
    if (st === 'double') w = Math.max(3, w);
    return `${px(w)} ${st} ${c}`;
}
const BORDER_KEYS = ['border', 'line', 'thick', 'color', 'hex', 'alpha', 'sides', 'css'];
const SHADOW_KEYS = ['shadow', 'shadowColor', 'shadowHex', 'shadowAlpha', 'shadowSize', 'shadowCss'];
const sameGroup = (a, b, keys) => keys.every(k => String(a[k] ?? '') === String(b[k] ?? ''));

function shadowOf(b, look) {
    const S = num(b.shadowSize, 0, 80, 18), a = num(b.shadowAlpha, 0, 100, 40);
    const c = colour(b.shadowColor, b.shadowHex, a, look);
    if (b.shadow === 'none') return 'none';
    if (b.shadow === 'soft') return `0 ${px(S * .3)} ${px(S)} rgb(0 0 0 / ${a / 100})`;
    if (b.shadow === 'strong') return `0 ${px(S * .67)} ${px(S * 2)} rgb(0 0 0 / ${a / 100}), 0 2px 6px rgb(0 0 0 / ${(a * .73 / 100).toFixed(2)})`;
    if (b.shadow === 'glow') return `0 0 ${px(S)} ${c}`;
    if (b.shadow === 'hard') return `${px(S * .3)} ${px(S * .3)} 0 ${c}`;
    if (b.shadow === 'custom') { const r = parseShadow(b.shadowCss); return r.ok ? r.value : ''; }
    return '';
}

// 3.79.1: a box whose border is a plain line: a line design, or one of your own looks (its edge) under a brought-in layout
export const overLine = p => LINE_DESIGNS.includes(pieceOf(p, 'layout')) || !PORT_LOOKS.includes(p.look);
/** The CSS for the box's values. box: the look draws a box; fam: a brought-in style's layout */
export function boxCss(p, { box, fam }) {
    const v = valuesOf(p), b = v.box, look = p.look;
    const S = fam ? 'html.lrt-on.lrt-famlay:not(#lrtx):not(#lrty) #chat .mes' : 'html.lrt-on:not(.lrt-famlay):not(#lrtx) #chat .mes > .mes_block';
    const SR = fam ? 'html.lrt-on.lrt-famlay.lrt-cl-right:not(#lrtx):not(#lrty) #chat .mes[is_user="true"]' : 'html.lrt-on.lrt-cl-right:not(.lrt-famlay):not(#lrtx) #chat .mes[is_user="true"] > .mes_block';
    // phones with lighter drawing keep no shadow (layouts.css); this has to out-rank the shadow rule
    const LITE = fam ? 'html.lrt-on.lrt-famlay.lrt-ph-lite-shadow:not(#lrtx):not(#lrty):not(#lrtz) #chat .mes' : 'html.lrt-on.lrt-ph-lite-shadow:not(.lrt-famlay):not(#lrtx):not(#lrty) #chat .mes > .mes_block';
    const PV = '#lrt-body .lrt-pv-mes', PVR = '#lrt-body .lrt-pv-user';
    const own = presetOf(look).box;
    const drawn = LOOK_DRAWS.has(look) && !fam;   // the style's sheet draws these when nothing changed
    const rules = [], pv = [];
    const borderRules = (sel, selR) => {
        const out = [];
        if (!b.border) return [`${sel} { border-color: transparent !important; border-image: none !important; }`];
        const L = lineOf(b, '', look);
        if (b.sides === 'all') out.push(`${sel} { border: ${L} !important; border-image: none !important; }`);
        else if (b.sides === 'tb') out.push(`${sel} { border: 0 !important; border-image: none !important; border-top: ${L} !important; border-bottom: ${L} !important; }`);
        else if (b.sides === 'bottom') out.push(`${sel} { border: 0 !important; border-image: none !important; border-bottom: ${L} !important; }`);
        else {
            out.push(`${sel} { border: 0 !important; border-image: none !important; border-left: ${L} !important; }`);
            out.push(`${selR} { border-left: 0 !important; border-right: ${L} !important; }`);
        }
        return out;
    };
    if (box && v.border === 'values') {
        if (!(drawn && sameGroup(b, own, BORDER_KEYS))) rules.push(...borderRules(S, SR));
    }
    if (v.border === 'values') pv.push(...borderRules(PV, PVR));
    if (box && b.inner) {
        const L = lineOf(b, 'inner', look), I = num(b.innerIn, 0, 40, 5);
        const w = parseFloat(L);
        rules.push(`${S} { outline: ${L} !important; outline-offset: ${px(-(I + w))} !important; }`);
        pv.push(`${PV} { outline: ${L}; outline-offset: ${px(-(Math.min(I, 4) + w))}; }`);
    }
    if (v.depth === 'values') {
        const sh = shadowOf(b, look);
        if (box && sh && !(drawn && sameGroup(b, own, SHADOW_KEYS))) rules.push(`${S} { box-shadow: ${sh} !important; }`, `@media (max-width: 1000px) { ${LITE} { box-shadow: none !important; } }`);
        if (sh) pv.push(`${PV} { box-shadow: ${sh}; }`);
    }
    // 3.79: over a brought-in design's own border line: its colour and thickness, where changed
    // 3.79.1: only the sides the design draws change (Moonlit's edge keeps to its one side), and it
    // out-ranks the edge drawings (pieces.css lrt-mb-*), which were winning over it
    if (fam && v.border === 'look' && overLine(p)) {
        const d = [], edge = okColor(b.dEdge), t = Number(b.dThick);
        if (edge) d.push(`border-color: ${edge} !important;`);
        if (Number.isFinite(t) && t >= 0) d.push(`border-width: ${px(Math.min(t, 12))} !important;`);
        if (d.length) rules.push(`html.lrt-on.lrt-famlay:not(#lrtx):not(#lrty):not(#lrtz) #chat .mes { ${d.join(' ')} }`);
    }
    // 3.81: no fill: the text sits on the background (Moonlit line); its surface and blur go too
    if (b.fill === 'none') rules.push(`${S} { background: transparent !important; background-image: none !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }`);
    // 3.48: space inside the box (0 leaves the style's own). Parchment's wax seals keep their room at the foot.
    const pad = Number(b.pad) || 0;
    // 3.85.3: a picture inside the box sits in from the box's edges by the box's own space (it was a fixed
    // 12px), and the space between it and the text is a row of its own
    const ig = Number(p.chat?.avInGap);
    if (pad > 0) rules.push(`html.lrt-on { --lrt-box-pb: ${Math.round(pad * .75)}px; }`);   // 3.85.4: the swipe row sits at the box's bottom space
    rules.push(`html.lrt-on.lrt-avin { ${pad > 0 ? `--lrt-in-i: ${Math.round(pad * .75)}px; --lrt-in-x: ${pad}px;` : ''} --lrt-in-g: ${Number.isFinite(ig) ? Math.max(0, Math.min(80, ig)) : 14}px; }`);
    if (pad > 0) {
        const pp = `${Math.round(pad * .75)}px ${pad}px`;
        rules.push(`${S} { padding-left: calc(var(--lrt-band-l, 0px) + ${pad}px) !important; padding-right: calc(var(--lrt-band-r, 0px) + ${pad}px) !important; padding-top: ${Math.round(pad * .75)}px !important; }`);   // 3.62.4: the bands keep Thornfield's and Grimoire's reading width
        const rest = S.replace(/^html\.lrt-on/, '');
        rules.push(`html.lrt-on:not(.lrt-fin-messages-asgard)${rest}, html.lrt-on.lrt-no-seals${rest} { padding-bottom: ${Math.round(pad * .75)}px !important; }`);
        pv.push(`${PV}, ${PVR} { padding: ${pp} !important; }`);
    }
    return [...rules, ...pv].join('\n');
}
export { BOX_DEFAULTS };
