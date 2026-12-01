// 3.49: the fields and buttons, the scrollbars and the "is typing" line written out from their rows
// (src/settings/ctl.js). A row left on "The style's own" writes nothing.

import { CTL_DEFAULTS, SCR_DEFAULTS, TYP_DEFAULTS } from '../settings/ctl.js';
import { num, okColor } from '../util/sanitize.js';
import { buttonShape } from './shapes.js';

const R = 'html.lrt-on:not(#lrtx):not(#lrty)';
const SCOPE = `${R} :is(.drawer-content, .popup, #lrt-body, dialog, #extensions_settings, #extensions_settings2)`;
const FIELD = `${SCOPE} :is(.text_pole, input[type=text], input[type=search], input[type=number], input[type=url], input[type=password], textarea, select)`;
const BTN = `${SCOPE} .menu_button`;
const MONO = 'var(--lrt-font-mono, ui-monospace, "Cascadia Mono", Consolas, monospace)';
const LINE = {
    faint: 'var(--lrt-line)', strong: 'var(--lrt-line-strong)', accentline: 'var(--lrt-accent-line)', accent: 'var(--lrt-accent)', text: 'var(--lrt-text)',
};
const FILL = {
    none: 'transparent', surface: 'var(--lrt-surface)', surface2: 'var(--lrt-surface-2)', surface3: 'var(--lrt-surface-3)', deep: 'color-mix(in srgb, var(--lrt-bg) 80%, #000)',
};
const RADIUS = { square: '0', small: 'var(--lrt-radius-sm)', theme: 'var(--lrt-radius)', pill: '999px' };
const rule = (sel, d) => d.length ? `${sel} { ${d.map(x => x + ' !important').join('; ')}; }` : '';

function ctlCss(c) {
    const out = [], f = [], b = [];
    const lc = c.color === 'custom' ? (okColor(c.hex) || LINE.accent) : LINE[c.color] || LINE.strong;
    const w = num(c.thick, 0, 12, 1);
    if (FILL[c.fill]) f.push('background: ' + FILL[c.fill], 'background-image: none');
    if (FILL[c.bFill]) b.push('background: ' + FILL[c.bFill], 'background-image: none');
    for (const d of [f, b]) {
        if (c.border === 'none') d.push('border: 0', 'border-image: none');
        else if (c.border === 'line') d.push(`border: ${w}px solid ${lc}`, 'border-image: none');
        if (RADIUS[c.corners]) d.push('border-radius: ' + RADIUS[c.corners]);
        if (c.border !== 'own' || c.corners !== 'own' || c.fill !== 'own' || c.bFill !== 'own') d.push('clip-path: none');
        if (c.ink === 'text' || c.ink === 'accent') d.push(`color: var(--lrt-${c.ink})`);
        if (c.font === 'ui') d.push('font-family: var(--lrt-font-ui)');
        else if (c.font === 'mono') d.push('font-family: ' + MONO);
    }
    if (c.shadow === 'none') { f.push('box-shadow: none'); b.push('box-shadow: none'); }
    else if (c.shadow === 'inset') f.push('box-shadow: inset 0 1px 2px rgb(0 0 0 / .2)');
    else if (c.shadow === 'hard') { f.push(`box-shadow: 2px 2px 0 ${lc}`); b.push(`box-shadow: 3px 3px 0 ${lc}`); }
    const bs = buttonShape(c.bShape, c.border === 'line' ? lc : undefined);   // 3.56
    out.push(rule(FIELD, f), rule(BTN, [...b, ...bs]));
    // the button's letters: not !important, as before
    if (c.bCase === 'caps') out.push(`${BTN} { text-transform: uppercase; letter-spacing: .06em; }`);
    else if (c.bCase === 'bold') out.push(`${BTN} { font-weight: 700; }`);
    else if (c.bCase === 'none') out.push(`${BTN} { text-transform: none; letter-spacing: normal; font-weight: normal; }`);
    if (c.hover === 'soft') out.push(`${BTN}:hover { background: var(--lrt-accent-soft) !important; }`);
    else if (c.hover === 'accent') out.push(`${BTN}:hover { border-color: var(--lrt-accent-line) !important; color: var(--lrt-accent) !important; }`);
    else if (c.hover === 'fill') out.push(`${BTN}:hover { background: var(--lrt-accent) !important; color: var(--lrt-accent-ink, #000) !important; }`);
    else if (c.hover === 'press') {
        out.push(`${BTN} { transition: transform .1s, box-shadow .1s; }`);
        out.push(`${BTN}:active { transform: translate(2px, 2px); ${c.shadow === 'hard' ? `box-shadow: 1px 1px 0 ${lc} !important;` : ''} }`);
    }
    if (c.focus === 'ring') out.push(`${FIELD}:focus-visible { border-color: var(--lrt-accent) !important; outline: 0 !important; box-shadow: 0 0 0 3px var(--lrt-accent-soft) !important; }`);
    else if (c.focus === 'glow') out.push(`${FIELD}:focus-visible { border-color: var(--lrt-accent) !important; outline: 0 !important; box-shadow: 0 0 8px color-mix(in srgb, var(--lrt-accent) 35%, transparent) !important; }`);
    if (c.ticks === 'accent' || c.ticks === 'text') {
        out.push(`${SCOPE} input[type=checkbox] { accent-color: var(--lrt-${c.ticks}); }`);
        out.push(`${SCOPE} input[type=range] { accent-color: var(--lrt-accent); }`);
    }
    return out.filter(Boolean);
}

const SW = { thin: 6, medium: 8, thick: 12 };
const SCOL = { line: 'var(--lrt-line-strong)', accentline: 'var(--lrt-accent-line)', accent: 'var(--lrt-accent)' };
function scrCss(s) {
    const out = [];
    if (s.show === 'hidden') return [`${R}, ${R} * { scrollbar-width: none; }`, `${R} ::-webkit-scrollbar { width: 0; height: 0; }`];
    const col = s.color === 'custom' ? okColor(s.hex) : SCOL[s.color];
    const track = s.track === 'filled' ? 'var(--lrt-surface)' : 'transparent';
    const std = [];
    if (SW[s.width]) std.push(`scrollbar-width: ${s.width === 'thick' ? 'auto' : 'thin'}`);
    if (col || s.track !== 'own') std.push(`scrollbar-color: ${col || 'var(--lrt-line-strong)'} ${track}`);
    // a colour alone keeps the old colour setting's strength, so it wins over the style's sheet
    if (std.length) out.push(`${R}, ${R} * { ${std.join('; ')}${s.color === 'custom' && s.width === 'own' && s.track === 'own' ? ' !important' : ''}; }`);
    if (SW[s.width]) out.push(`${R} ::-webkit-scrollbar { width: ${SW[s.width]}px; height: ${SW[s.width]}px; }`);
    const th = [];
    if (col) th.push('background: ' + col);
    if (s.corners === 'round' || (s.corners === 'own' && SW[s.width])) th.push(`border-radius: ${SW[s.width] || 8}px`);
    else if (s.corners === 'square') th.push('border-radius: 0');
    if (s.track === 'filled') th.push('border: 2px solid var(--lrt-surface)');
    else if (s.track === 'clear') th.push('border: 0');
    if (th.length) out.push(`${R} ::-webkit-scrollbar-thumb { ${th.join('; ')}; }`);
    if (s.color === 'accentline') out.push(`${R} ::-webkit-scrollbar-thumb:hover { background: var(--lrt-accent); }`);
    if (s.track !== 'own') out.push(`${R} ::-webkit-scrollbar-track { background: ${track}; }`);
    return out;
}

const TCOL = { faint: 'var(--lrt-muted)', muted: 'var(--lrt-muted)', text: 'var(--lrt-text)', accent: 'var(--lrt-accent)' };
const TSIZE = { normal: '1em', small: '.85em', smaller: '.78em' };
function typCss(t) {
    const out = [], d = [], soft = [];
    const T = `${R} .typing_indicator`;
    if (t.shape === 'bare') d.push('background: none !important', 'border: 0 !important', 'box-shadow: none !important');
    else if (t.shape === 'pill') d.push('background: var(--lrt-surface-2) !important', 'border: 1px solid var(--lrt-line) !important', 'border-radius: 999px !important', 'padding: 2px 12px !important', 'box-shadow: var(--lrt-shadow-sm) !important');
    if (TCOL[t.color]) d.push(`color: ${TCOL[t.color]} !important`);
    if (t.color === 'faint') soft.push('opacity: .8');
    if (t.font === 'ui') d.push('font-family: var(--lrt-font-ui) !important');
    else if (t.font === 'mono') d.push(`font-family: ${MONO} !important`);
    if (t.type === 'italic') soft.push('font-style: italic');
    else if (t.type === 'caps') soft.push('text-transform: uppercase', 'letter-spacing: .1em');
    else if (t.type === 'none') soft.push('font-style: normal', 'text-transform: none', 'letter-spacing: normal');
    if (TSIZE[t.size]) d.push(`font-size: ${TSIZE[t.size]} !important`);
    if (d.length || soft.length) out.push(`${T} { ${[...d, ...soft].join('; ')}; }`);
    if (t.cursor === 'blink') {
        out.push(`${T}::after { content: "_"; animation: lrt-blink 1s steps(1) infinite; }`);
        out.push(`html.lrt-on.lrt-still-interface:not(#lrtx):not(#lrty) .typing_indicator::after { animation: none; }`);
    }
    return out;
}

export function ctlRowsCss(p) {
    const c = { ...CTL_DEFAULTS, ...(p.ctl || {}) }, s = { ...SCR_DEFAULTS, ...(p.scr || {}) }, t = { ...TYP_DEFAULTS, ...(p.typ || {}) };
    return [...ctlCss(c), ...scrCss(s), ...typCss(t)].join('\n');
}
