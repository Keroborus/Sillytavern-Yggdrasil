// 3.39: the avatar's border, inner border, second ring and glow, drawn from the theme's values
// (src/settings/avatar.js). One small block of rules written out for the values in use, instead of
// a class per choice, so changing a thickness or a colour doesn't restyle the whole page.
//   border        outline round the picture (cut shapes: drop-shadows that follow the cut)
//   gradient      the avatar's ::before, a masked ring
//   second ring   the avatar's ::before, a bordered ring further out
//   inner border  the avatar's ::after, a line inset into the picture
//   glow          box-shadow (cut shapes: a drop-shadow)

import { AV_DEFAULTS, CUT_SHAPES, frameOf, parseLine, parseShadow } from '../settings/avatar.js';
import { isFamily } from '../settings/registry.js';
import { num, okColor } from '../util/sanitize.js';

const ROLE = {
    accent: 'var(--lrt-accent, #c9a14a)', warm: 'var(--lrt-warm, var(--lrt-accent))', accent2: 'var(--lrt-accent2, var(--lrt-accent))',
    text: 'var(--lrt-text, #ddd)', line: 'var(--lrt-line-strong, rgb(255 255 255 / .16))', speaker: 'var(--lrt-speaker, var(--lrt-accent, #c9a14a))',
};
const LINES = ['solid', 'double', 'dashed', 'dotted', 'groove', 'ridge', 'inset', 'outset'];
function colour(role, hex, alpha) {
    const base = role === 'custom' ? (okColor(hex) || ROLE.accent) : ROLE[role] || ROLE.accent;
    const a = num(alpha, 0, 100, 100);
    return a >= 100 ? base : `color-mix(in srgb, ${base} ${a}%, transparent)`;
}
const px = n => `${+Number(n).toFixed(2)}px`;

/** The line a row draws: { w, st, c } (custom text read into it; what it leaves out comes from the rows) */
function lineOf(a, pre) {
    const style = a[pre === '' ? 'line' : pre + 'Line'];
    const K = k => a[pre === '' ? k : pre + k[0].toUpperCase() + k.slice(1)];
    let w = num(K('thick'), 0, 40, 1), st = LINES.includes(style) ? style : 'solid';
    let c = colour(K('color'), K('hex'), K('alpha'));
    if (style === 'custom') {
        const r = parseLine(pre === '' ? a.css : a[pre + 'Css']);
        if (!r.err) { if (r.w !== null) w = r.w; if (r.st) st = r.st; if (r.c && okColor(r.c)) c = r.c; }
    }
    if (st === 'double') w = Math.max(3, w);
    return { w, st, c, gradient: style === 'gradient' };
}

export function avatarClasses(p, pieceOf, kind) {
    const out = [];
    if (kind === 'none' || kind === 'own') return out;
    if (isFamily('avatar', frameOf(p, pieceOf))) return out;
    out.push('lrt-avs');
    return out;
}

// the Customize window's preview avatar takes the same rules
const PV = '#lrt-body .lrt-pv-av';
const CUT_CLIP = { angled: 'polygon(0 0, 78% 0, 100% 22%, 100% 100%, 0 100%)', hex: 'polygon(25% 3%, 75% 3%, 100% 50%, 75% 97%, 25% 97%, 0 50%)', diamond: 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)', shield: 'polygon(0 0, 100% 0, 100% 55%, 50% 100%, 0 55%)' };
function previewCss(p, pieceOf, kind, rules, S) {
    const c = p.chat || {}, out = [`${PV} { position: relative; } ${PV} > .lrt-pv-avimg { border: 0 !important; }`];
    if (kind === 'none') return out.concat(`${PV} { visibility: hidden; }`).join('\n');
    if (kind === 'own' || isFamily('avatar', frameOf(p, pieceOf))) return out.concat(`${PV} > .lrt-pv-avimg { box-shadow: 0 0 0 2px var(--lrt-accent, #888); }`).join('\n');
    const portrait = kind === 'portrait';
    const r = portrait ? '6px' : c.shape === 'circle' ? '50%' : ['rounded', 'tall'].includes(c.shape) ? 'var(--lrt-av-r, 12px)' : '0px';
    out.push(`${PV} { border-radius: ${r}; ${portrait ? 'width: 40px; height: 56px;' : c.shape === 'tall' ? 'height: 58px;' : ''} }`);
    if (!portrait && CUT_CLIP[c.shape]) out.push(`${PV} > .lrt-pv-avimg { clip-path: ${CUT_CLIP[c.shape]}; border-radius: 0; }`);
    for (const rule of rules) out.push(rule.split(S).join(PV));
    return out.join('\n');
}

// 3.79: over a brought-in style's own frame (Kind: the design's own picture). The frame keeps its
// ::before and ::after, so the rows go on the picture itself: the border as an outline, the second
// ring and the glow as shadows. Each row left off writes nothing, so an untouched frame stays as it was.
function overFrameCss(p) {
    const a = { ...AV_DEFAULTS, ...(p.av || {}) };
    const S = 'html.lrt-on:not(#lrtx):not(#lrty) #chat .mes .avatar img';
    const d = [], shadows = [];
    let outer = 0;
    if (a.border) {
        const L = lineOf(a, '');
        const G = num(a.gap, 0, 40, 0);
        if (L.gradient) { shadows.push(`0 0 0 ${px(G)} transparent`, `0 0 0 ${px(G + L.w)} ${L.c}`); }
        else d.push(`outline: ${px(L.w)} ${L.st} ${L.c} !important; outline-offset: ${px(G)} !important;`);
        outer = G + L.w;
    }
    if (a.ring2) {
        const L = lineOf(a, 'ring2');
        const R = outer + num(a.ring2Gap, 0, 40, 2);
        shadows.push(`0 0 0 ${px(R + L.w)} ${L.c}`);
        if (R > 0) shadows.unshift(`0 0 0 ${px(R)} var(--lrt-bg, transparent)`);
    }
    const G2 = num(a.glowSize, 0, 80, 14), ga = num(a.glowAlpha, 0, 100, 85);
    const gc = al => colour(a.glowColor, a.glowHex, al);
    if (a.glow === 'soft') shadows.push(`0 0 ${px(G2 * .43)} ${gc(ga)}`, `0 0 ${px(G2)} ${gc(ga * .53)}`);
    if (a.glow === 'strong') shadows.push(`0 0 ${px(G2 * 1.4)} ${px(G2 * .35)} ${gc(ga)}`);
    if (a.glow === 'drop') shadows.push(`0 ${px(G2 * .4)} ${px(G2)} rgb(0 0 0 / ${ga / 100})`);
    if (a.glow === 'hard') shadows.push(`${px(G2 * .35)} ${px(G2 * .35)} 0 ${a.glowColor === 'accent' && !a.glowHex ? `rgb(0 0 0 / ${ga / 100})` : gc(ga)}`);
    if (a.glow === 'custom') { const r = parseShadow(a.glowCss); if (r.ok) shadows.push(r.value); }
    if (shadows.length) d.push(`box-shadow: ${shadows.join(', ')} !important;`);
    return d.length ? `${S} { ${d.join(' ')} }` : '';
}

/** The CSS for the avatar's values (and the window's preview of it) */
export function avatarCss(p, pieceOf, kind) {
    const S0 = 'html.lrt-on.lrt-avs:not(#lrtx) #chat .mes .avatar';
    if (kind === 'own' && isFamily('avatar', frameOf(p, pieceOf))) return overFrameCss(p) + '\n' + previewCss(p, pieceOf, kind, [], S0);   // 3.79
    if (kind === 'none' || kind === 'own') return previewCss(p, pieceOf, kind, [], S0);   // 3.53: a style's frame takes your rows on top
    const a = { ...AV_DEFAULTS, ...(p.av || {}) };
    const c = p.chat || {};
    const portrait = kind === 'portrait';
    const cut = !portrait && CUT_SHAPES.includes(c.shape);
    const S = 'html.lrt-on.lrt-avs:not(#lrtx) #chat .mes .avatar';
    const rules = [];
    const shadows = [];
    let filter = '';
    // the picture's own rounding, for the rings drawn round it
    const radius = portrait ? null : c.shape === 'circle' ? '50%' : null;
    const grow = n => radius || `calc(var(--lrt-avs-r, 0px) + ${px(n)})`;

    // ---- the border ----
    let outerEdge = 0;   // how far out the border reaches
    if (a.border && frameOf(p, pieceOf) !== 'ornate') {   // Parchment's frame draws its own lines
        const L = lineOf(a, '');
        const G = portrait ? 0 : num(a.gap, 0, 40, 0);
        if (cut) {
            const w = px(Math.max(.5, L.w));
            filter = [`drop-shadow(${w} 0 0 ${L.c})`, `drop-shadow(-${w} 0 0 ${L.c})`, `drop-shadow(0 ${w} 0 ${L.c})`, `drop-shadow(0 -${w} 0 ${L.c})`].join(' ');
        } else if (L.gradient) {
            const g = `conic-gradient(from 210deg, ${L.c}, var(--lrt-warm, var(--lrt-accent)), var(--lrt-accent2, var(--lrt-accent)), ${L.c})`;
            rules.push(`${S} { overflow: visible !important; }`);
            rules.push(`${S}::before { content: "" !important; display: block !important; position: absolute; z-index: 0; pointer-events: none; inset: -${px(G + L.w)}; padding: ${px(L.w)}; border-radius: ${grow(G + L.w)}; background: ${g}; -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); }`);
            outerEdge = G + L.w;
        } else {
            // a portrait fills its column, so its border sits just inside the edge
            const off = portrait ? -L.w : G;
            rules.push(`${S} { outline: ${px(L.w)} ${L.st} ${L.c} !important; outline-offset: ${px(off)} !important; }`);
            outerEdge = portrait ? 0 : G + L.w;
        }
    }
    // ---- a second ring further out ----
    if (a.ring2 && !portrait && !cut && !(a.border && a.line === 'gradient')) {
        const L = lineOf(a, 'ring2');
        const R = outerEdge + num(a.ring2Gap, 0, 40, 2);
        rules.push(`${S} { overflow: visible !important; }`);
        rules.push(`${S}::before { content: "" !important; display: block !important; position: absolute; z-index: 0; pointer-events: none; inset: -${px(R + L.w)}; border: ${px(L.w)} ${L.st} ${L.c}; border-radius: ${grow(R + L.w)}; background: none; }`);
    }
    // ---- an inner border inset into the picture ----
    if (a.inner && !cut && frameOf(p, pieceOf) !== 'ornate') {
        const L = lineOf(a, 'inner');
        const I = num(a.innerIn, 0, 60, 4);
        rules.push(`${S}::after { content: "" !important; display: block !important; position: absolute; z-index: 2; pointer-events: none; inset: ${px(I)}; border: ${px(L.w)} ${L.st} ${L.c}; border-radius: ${radius || 'inherit'}; background: none; }`);
    }
    // ---- glow or shadow ----
    const G2 = num(a.glowSize, 0, 80, 14);
    const gc = alpha => colour(a.glowColor, a.glowHex, alpha);
    const ga = num(a.glowAlpha, 0, 100, 85);
    let glowF = '';
    if (a.glow === 'soft') { shadows.push(`0 0 ${px(G2 * .43)} ${gc(ga)}`, `0 0 ${px(G2)} ${gc(ga * .53)}`); glowF = `drop-shadow(0 0 ${px(G2 * .43)} ${gc(ga)}) drop-shadow(0 0 ${px(G2)} ${gc(ga * .53)})`; }
    if (a.glow === 'strong') { shadows.push(`0 0 ${px(G2 * 1.4)} ${px(G2 * .35)} ${gc(ga)}`); glowF = `drop-shadow(0 0 ${px(G2 * .8)} ${gc(ga)})`; }
    if (a.glow === 'drop') { shadows.push(`0 ${px(G2 * .4)} ${px(G2)} rgb(0 0 0 / ${ga / 100})`); glowF = `drop-shadow(0 ${px(G2 * .3)} ${px(G2 * .6)} rgb(0 0 0 / ${ga / 100}))`; }
    if (a.glow === 'hard') { shadows.push(`${px(G2 * .35)} ${px(G2 * .35)} 0 ${a.glowColor === 'accent' && !a.glowHex ? `rgb(0 0 0 / ${ga / 100})` : gc(ga)}`); glowF = `drop-shadow(${px(G2 * .3)} ${px(G2 * .3)} 0 rgb(0 0 0 / ${ga / 100}))`; }
    if (a.glow === 'custom') { const r = parseShadow(a.glowCss); if (r.ok) { shadows.push(r.value); glowF = ''; } }
    if (cut) {
        if (filter || glowF) rules.push(`${S} { --lrt-avr-f: ${filter || ' '}; --lrt-glow-f: ${glowF || ' '}; filter: ${[filter, glowF].filter(Boolean).join(' ')} !important; }`);
    } else if (shadows.length) {
        rules.push(`${S} { box-shadow: ${shadows.join(', ')} !important; }`);
    }
    // the rounding the rings follow (rounded square and tall rectangle; the portrait's own corners)
    if (!radius) rules.push(`${S} { --lrt-avs-r: ${portrait ? '0px' : c.shape === 'square' ? '0px' : 'var(--lrt-av-r, 12px)'}; }`);
    if (rules.length) rules.unshift(`${S} { position: relative; }`);
    return rules.join('\n') + '\n' + previewCss(p, pieceOf, kind, rules, S);
}
