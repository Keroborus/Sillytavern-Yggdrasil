// 3.43: the panels written out from their values (src/settings/pan.js). A row left on "The style's own"
// writes nothing, so the style's sheet draws it exactly as before. Dialogs, notices and menus get the
// same rows when they follow the panels (Interface → Controls).

import { PAN_DEFAULTS, valuesOf } from '../settings/pan.js';
import { parseLine, parseShadow } from '../settings/avatar.js';
import { num, okColor } from '../util/sanitize.js';

const PANELS = ':is(#top-settings-holder :is(.drawer-content, #WorldInfo), #movingDivs > div, .lrt-sheet)';
const POPS = ':is(dialog.popup, .popup:not(dialog), #toast-container > .toast, .ui-tooltip, .list-group:not(.select2-results__options))';
const HEADS = ':is(h3, h4, .standoutHeader, .inline-drawer-header > b, .inline-drawer-header > span:first-child, .lrt-sec-title)';
const RULED = ':is(h3, h4, .standoutHeader)';
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .08 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url%28%23n%29'/%3E%3C/svg%3E"), radial-gradient(ellipse at 50% 30%, transparent 60%, rgb(0 0 0 / .18))`;
const TEXTURE = { none: 'none', grain: GRAIN, sheen: 'linear-gradient(160deg, rgb(255 255 255 / .05), transparent 40%)', lines: 'repeating-linear-gradient(180deg, transparent 0 2px, rgb(0 0 0 / .12) 2px 3px)' };
const LINES = ['solid', 'double', 'dashed', 'dotted'];
const FONTS = { ui: 'var(--lrt-font-ui)', heading: 'var(--lrt-font-head)', mono: 'var(--lrt-font-mono, ui-monospace, "Cascadia Mono", Consolas, monospace)' };
const SPACES = { normal: 'normal', wide: '.04em', wider: '.12em' };
const SIZES = { small: '.82em', normal: '1em', large: '1.15em' };
const px = n => `${+Number(n).toFixed(2)}px`;
const mix = (c, a) => a >= 100 ? c : `color-mix(in srgb, ${c} ${a}%, transparent)`;
const ROLE = {
    line: 'var(--lrt-line-strong, var(--SmartThemeBorderColor))', accentline: 'var(--lrt-accent-line, var(--lrt-accent))', accent: 'var(--lrt-accent, #c9a14a)',
    warm: 'var(--lrt-warm, var(--lrt-accent))', text: 'var(--lrt-text, #ddd)', muted: 'var(--lrt-muted, var(--lrt-text))',
};
const colour = (role, hex, alpha) => mix(role === 'custom' ? (okColor(hex) || ROLE.accent) : ROLE[role] || ROLE.accent, num(alpha, 0, 100, 100));

function shadowOf(c) {
    const S = num(c.shadowSize, 0, 80, 20), a = num(c.shadowAlpha, 0, 100, 40);
    const col = colour(c.shadowColor, c.shadowHex, a);
    if (c.shadow === 'none') return 'none';
    if (c.shadow === 'soft') return `0 ${px(S * .3)} ${px(S)} rgb(0 0 0 / ${a / 100})`;
    if (c.shadow === 'strong') return `0 ${px(S * .67)} ${px(S * 2)} rgb(0 0 0 / ${a / 100}), 0 2px 6px rgb(0 0 0 / ${(a * .73 / 100).toFixed(2)})`;
    if (c.shadow === 'glow') return `0 0 ${px(S)} ${col}`;
    if (c.shadow === 'hard') return `${px(S * .3)} ${px(S * .3)} 0 ${col}`;
    if (c.shadow === 'custom') { const r = parseShadow(c.shadowCss); return r.ok ? r.value : ''; }
    return '';
}
function lineOf(c) {
    let w = num(c.thick, 0, 40, 1), st = LINES.includes(c.line) ? c.line : 'solid', col = colour(c.color, c.hex, c.alpha);
    if (c.line === 'custom') {
        const r = parseLine(c.css);
        if (!r.err) { if (r.w !== null) w = r.w; if (r.st) st = r.st; if (r.c && okColor(r.c)) col = r.c; }
    }
    if (st === 'double') w = Math.max(3, w);
    return `${px(w)} ${st} ${col}`;
}
/** The panel box's declarations for the rows not left to the style */
function boxDecls(c) {
    const d = [];
    if (c.fill !== 'own') {
        const F = { surface: 'var(--lrt-surface)', surface2: 'var(--lrt-surface-2, var(--lrt-surface))', bg: 'var(--lrt-bg)', deep: 'color-mix(in srgb, var(--lrt-bg) 88%, #000)', custom: okColor(c.fillHex) || 'var(--lrt-surface)' };
        d.push('background-color: ' + mix(F[c.fill] || F.surface, num(c.fillAlpha, 0, 100, 100)));
    }
    if (c.texture !== 'own') d.push('background-image: ' + (TEXTURE[c.texture] || 'none'));
    if (c.blur !== 'own') {
        const b = c.blur === 'none' ? 'none' : c.blur === 'theme' ? 'blur(var(--lrt-blur))' : `blur(${px(num(c.blurSize, 0, 60, 16))})`;
        d.push('backdrop-filter: ' + b, '-webkit-backdrop-filter: ' + b);
    }
    if (c.border === 'none') d.push('border-color: transparent', 'border-image: none');
    else if (c.border === 'line') d.push('border: ' + lineOf(c), 'border-image: none');
    if (c.shadow !== 'own') { const s = shadowOf(c); if (s) d.push('box-shadow: ' + s); }
    return d;
}
function headDecls(c) {
    const d = [];
    if (c.hFont !== 'own') d.push('font-family: ' + (FONTS[c.hFont] || FONTS.ui));
    if (c.hSize !== 'own') d.push('font-size: ' + (SIZES[c.hSize] || '1em'));
    if (c.hCase === 'small-caps') d.push('text-transform: none', 'font-variant: small-caps');
    else if (c.hCase !== 'own') d.push('text-transform: ' + (c.hCase === 'uppercase' ? 'uppercase' : 'none'), 'font-variant: normal');
    if (c.hSpace !== 'own') d.push('letter-spacing: ' + (SPACES[c.hSpace] || 'normal'));
    if (c.hColor !== 'own') d.push('color: ' + colour(c.hColor, c.hHex, 100));
    return d;
}
const bang = list => list.map(x => x + ' !important').join('; ');

export function panCss(p) {
    const v = valuesOf(p);
    // 3.79: the rows draw over a brought-in style's own panels too (each left on "Style's own" writes nothing)
    const c = { ...PAN_DEFAULTS, ...v.pan };
    const pops = (p.iface?.popups || 'follow') === 'follow';
    const H = 'html.lrt-on:not(#lrtx):not(#lrty)';
    const out = [];
    const box = boxDecls(c);
    if (box.length) {
        out.push(`${H} ${PANELS} { ${bang(box)}; }`);
        if (pops) out.push(`${H} ${POPS} { ${bang(box.filter(x => !x.startsWith('background-image')))}; }`);
        // a device without blur keeps none
        if (c.blur !== 'own' && c.blur !== 'none') out.push(`html.lrt-on.lrt-noblur:not(#lrtx):not(#lrty) :is(${PANELS}${pops ? ', ' + POPS : ''}) { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }`);
    }
    const head = headDecls(c);
    if (head.length) out.push(`${H} ${PANELS} ${HEADS} { ${bang(head)}; }`);
    if (c.hRule === 'none') out.push(`${H} ${PANELS} ${RULED} { border-bottom: 0 !important; }`);
    else if (c.hRule === 'line') out.push(`${H} ${PANELS} ${RULED} { border-bottom: 1px solid var(--lrt-accent-line) !important; padding-bottom: 4px !important; }`);
    const pre = String(c.hPrefix || '').slice(0, 6).replace(/["\\]/g, '\\$&');
    if (pre) out.push(`${H} ${PANELS} ${RULED}::before { content: "${pre}"; opacity: .6; }`);
    return out.join('\n');
}
