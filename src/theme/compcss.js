// 3.42: the typing box (#send_form) written out from its values (src/settings/comp.js). A group is
// only written when it differs from what the style's own sheet draws (SillyTavern's own for Plain), so
// an untouched typing box looks exactly as before. The window's preview gets every group.

import { COMP_DEFAULTS, RADIUS_VAR, barsOn, compArea, lookComp, valuesOf } from '../settings/comp.js';
import { ROW_LOOKS, isModern } from '../settings/defaults.js';
import { parseLine, parseShadow } from '../settings/avatar.js';
import { num, okColor } from '../util/sanitize.js';
import { isFamily, pieceOf } from '../settings/registry.js';

const ST_EDGE = 'var(--SmartThemeBorderColor)', MODERN_EDGE = 'var(--lrt-line)';
const EDGE = { halcyon: 'var(--hc-edge)', ink: 'var(--lrt-ink-rule)', tva: 'var(--tva-line)', amber: 'var(--amb-bezel)', mystic: 'var(--my-line-strong)', quest: 'var(--q-edge-gold)', cathedral: 'var(--gg-line)', stream: 'var(--ns-line)', arcade: 'var(--px-line)', artdeco: 'var(--ad-line)', tome: 'var(--lib-line)', glass: 'rgb(255 255 255 / .08)' };
const MODERN_FILL = 'var(--lrt-glass)';
const FILL = {
    tavern: 'var(--lrt-surface)', halcyon: 'var(--lrt-glass)', glass: 'color-mix(in srgb, var(--lrt-surface) 62%, transparent)', ink: 'var(--lrt-surface)',
    tva: 'var(--lrt-bg)', amber: 'color-mix(in srgb, var(--lrt-bg) 70%, #000)', mystic: 'color-mix(in srgb, var(--lrt-bg) 85%, transparent)', quest: 'color-mix(in srgb, var(--lrt-surface) 82%, transparent)',
};
const LINES = ['solid', 'double', 'dashed', 'dotted'];
const FONTS = { ui: 'var(--lrt-font-ui, var(--mainFontFamily))', chat: 'var(--lrt-font-chat, var(--mainFontFamily))', heading: 'var(--lrt-font-head, var(--mainFontFamily))', mono: 'var(--lrt-font-mono, ui-monospace, "Cascadia Mono", Consolas, monospace)' };
const px = n => `${+Number(n).toFixed(2)}px`;
const mix = (c, a) => a >= 100 ? c : `color-mix(in srgb, ${c} ${a}%, transparent)`;

function colour(role, hex, alpha, area, modern) {
    const ROLE = {
        edge: EDGE[area] || (modern ? MODERN_EDGE : ST_EDGE), accent: 'var(--lrt-accent, #c9a14a)', warm: 'var(--lrt-warm, var(--lrt-accent))',
        text: 'var(--lrt-text, #ddd)', line: 'var(--lrt-line-strong, var(--SmartThemeBorderColor))',
    };
    const base = role === 'custom' ? (okColor(hex) || ROLE.accent) : ROLE[role] || ROLE.accent;
    return mix(base, num(alpha, 0, 100, 100));
}
function fillOf(c, area, modern) {
    const a = num(c.fillAlpha, 0, 100, 100);
    const F = {
        own: FILL[area] || (modern ? MODERN_FILL : 'var(--SmartThemeBlurTintColor)'), tint: 'var(--SmartThemeBlurTintColor)', surface: 'var(--lrt-surface)', surface2: 'var(--lrt-surface-2, var(--lrt-surface))',
        bg: 'var(--lrt-bg)', deep: 'color-mix(in srgb, var(--lrt-bg) 85%, #000)', custom: okColor(c.fillHex) || 'var(--lrt-surface)',
    };
    return c.fill === 'clear' ? 'transparent' : mix(F[c.fill] || F.own, a);
}
function lineOf(c, area, modern) {
    let w = num(c.thick, 0, 40, 1), st = LINES.includes(c.line) ? c.line : 'solid', col = colour(c.color, c.hex, c.alpha, area, modern);
    if (c.line === 'custom') {
        const r = parseLine(c.css);
        if (!r.err) { if (r.w !== null) w = r.w; if (r.st) st = r.st; if (r.c && okColor(r.c)) col = r.c; }
    }
    if (st === 'double') w = Math.max(3, w);
    return `${px(w)} ${st} ${col}`;
}
function shadowOf(c, area, modern) {
    const S = num(c.shadowSize, 0, 80, 18), a = num(c.shadowAlpha, 0, 100, 40);
    const col = colour(c.shadowColor, c.shadowHex, a, area, modern);
    if (c.shadow === 'soft') return `0 ${px(S * .3)} ${px(S)} rgb(0 0 0 / ${a / 100})`;
    if (c.shadow === 'strong') return `0 ${px(S * .67)} ${px(S * 2)} rgb(0 0 0 / ${a / 100}), 0 2px 6px rgb(0 0 0 / ${(a * .73 / 100).toFixed(2)})`;
    if (c.shadow === 'glow') return `0 0 ${px(S)} ${col}`;
    if (c.shadow === 'hard') return `${px(S * .3)} ${px(S * .3)} 0 ${col}`;
    if (c.shadow === 'custom') { const r = parseShadow(c.shadowCss); return r.ok ? r.value : 'none'; }
    return 'none';
}
const GROUPS = {
    fill: ['fill', 'fillHex', 'fillAlpha'],
    blur: ['blur', 'blurSize'],
    border: ['border', 'line', 'thick', 'color', 'hex', 'alpha', 'sides', 'css'],
    shape: ['rounding', 'radius', 'round'],
    shadow: ['shadow', 'shadowColor', 'shadowHex', 'shadowAlpha', 'shadowSize', 'shadowCss'],
    focus: ['focus'],
    font: ['font'],
    prompt: ['prompt', 'promptText'],
};
const sameGroup = (a, b, keys) => keys.every(k => String(a[k] ?? '') === String(b[k] ?? ''));

/** Each group's declarations for the box: { fill: [...], ... } */
function decls(c, area, modern) {
    const L = lineOf(c, area, modern);
    const R = c.rounding === 'theme' ? `var(${RADIUS_VAR[area] || (modern ? '--lrt-radius-xl' : '--lrt-radius-lg')})` : px(num(c.radius, 0, 999, 10));
    const rad = c.round === 'bottom' ? `0 0 ${R} ${R}` : c.round === 'top' ? `${R} ${R} 0 0` : R;
    const border = !c.border ? ['border-color: transparent', 'border-image: none']
        : c.sides === 'top' ? ['border: 0', 'border-top: ' + L, 'border-image: none']
            : c.sides === 'tb' ? ['border: 0', 'border-top: ' + L, 'border-bottom: ' + L, 'border-image: none']
                : ['border: ' + L, 'border-image: none'];
    const blur = c.blur === 'none' ? 'none' : c.blur === 'st' ? 'blur(var(--SmartThemeBlurStrength))' : c.blur === 'theme' ? `blur(var(--lrt-blur))${area === 'glass' ? ' saturate(1.2)' : ''}` : `blur(${px(num(c.blurSize, 0, 60, 10))})`;
    return {
        border, blur: ['backdrop-filter: ' + blur, '-webkit-backdrop-filter: ' + blur],
        shape: ['border-radius: ' + rad, 'clip-path: none'], shadow: ['box-shadow: ' + shadowOf(c, area, modern)],
    };
}
const bang = list => list.map(d => d + ' !important').join('; ');

export function compCss(p) {
    const v = valuesOf(p);
    if (v.design !== 'values') return overDesignCss(p, v);
    const c = { ...COMP_DEFAULTS, ...v.comp }, area = compArea(p), own = lookComp(ROW_LOOKS.includes(area) ? 'none' : area, p);   // 3.59: the row-only styles are written out
    const S = 'html.lrt-on:not(#lrtx):not(#lrty) #form_sheld #send_form';
    const PV = '#lrt-body .lrt-pv-comp';
    // Parchment's ornate chat bars draw the box itself: only the text rows apply under them
    const BAR_GROUPS = ['font', 'prompt'];
    const touched = Object.keys(GROUPS).filter(g => (!barsOn(p) || BAR_GROUPS.includes(g)) && !sameGroup(c, own, GROUPS[g]));
    const modern = isModern(p.look);
    const D = decls(c, area, modern), fill = fillOf(c, area, modern), sh = shadowOf(c, area, modern);
    const out = [];
    const write = (sel, groups, pv) => {
        const list = [];
        for (const g of ['blur', 'border', 'shape', 'shadow']) if (groups.includes(g)) list.push(...D[g]);
        if (list.length) out.push(`${sel} { ${bang(list)}; }`);
        if (groups.includes('fill')) {
            if (pv) out.push(`${sel} { background: ${fill} !important; }`);
            else {
                // Parchment's ornate bar is drawn as a background image: keep it, change only the colour under it
                out.push(`html.lrt-on:not(.lrt-bars):not(#lrtx):not(#lrty) #form_sheld #send_form { background: ${fill} !important; background-image: none !important; }`);
                out.push(`html.lrt-on.lrt-bars:not(#lrtx):not(#lrty) #form_sheld #send_form { background-color: ${fill} !important; }`);
            }
        }
        // the focus highlight: written with the border and shadow too, or theirs would cover the style's own
        if (['focus', 'border', 'shadow'].some(g => groups.includes(g))) {
            const f = [];
            if (pv) { /* the preview has no focus */ }
            else {
                f.push('outline: 0');
                if (c.focus === 'faint') f.push('outline: 1px solid var(--interactable-outline-color-faint)', 'border-color: var(--interactable-outline-color-faint)');
                if (c.focus === 'line') f.push('border-color: var(--lrt-accent, var(--interactable-outline-color-faint))');
                if (c.focus === 'glow') f.push('outline: 1px solid var(--interactable-outline-color-faint)', 'border-color: var(--interactable-outline-color-faint)');
                f.push('box-shadow: ' + (c.focus === 'glow' ? (sh === 'none' ? '' : sh + ', ') + '0 0 10px color-mix(in srgb, var(--lrt-accent) 35%, transparent)' : sh));
                out.push(`${sel}:focus-within { ${bang(f)}; }`);
            }
        }
        if (groups.includes('font')) out.push(`${sel} #send_textarea { font-family: ${FONTS[c.font] || FONTS.ui} !important; }`);
        if (groups.includes('prompt') && c.prompt === 'mark') {
            const t = String(c.promptText || '>').slice(0, 4).replace(/["\\]/g, '\\$&');
            if (pv) out.push(`${sel}::before { content: "${t}"; margin-right: 6px; color: var(--lrt-accent); font-family: ${FONTS.mono}; }`);
            else {
                out.push(`${sel} { position: relative; padding-left: 18px !important; }`);
                out.push(`${sel}::before { content: "${t}" !important; position: absolute !important; left: 8px !important; top: 50% !important; translate: 0 -50%; inset: auto; width: auto !important; height: auto !important; background: none !important; opacity: 1 !important; animation: none !important; color: var(--lrt-accent); font-family: ${FONTS.mono}; pointer-events: none; z-index: 1; }`);
            }
        }
    };
    write(S, touched, false);
    // 3.85: SillyTavern's chat column clips sideways, so a glow or shadow round the box was cut off at both ends.
    // The box is set in from the sides by as much as the glow reaches (not on phones, where it runs edge to edge)
    const glowy = c.shadow === 'glow' || c.shadow === 'strong' || (c.shadow === 'custom' && /glow|(^|,)\s*0 0 \d/.test(String(c.shadowCss || '')));
    if (!barsOn(p) && glowy) {
        const reach = c.shadow === 'custom' ? 12 : Math.round(num(c.shadowSize, 0, 80, 18) * (c.shadow === 'strong' ? 1.3 : 1));
        if (reach > 0) out.push(`@media (min-width: 1001px) { html.lrt-on:not(#lrtx) #form_sheld { padding-left: ${Math.min(reach, 28)}px !important; padding-right: ${Math.min(reach, 28)}px !important; box-sizing: border-box !important; } }`);
    }
    // the modern styles' phone layout: a full-width bar with square corners and only a top line
    if (modern && touched.some(g => g === 'border' || g === 'shape')) out.push(`@media (max-width: 1000px) { ${S} { border-radius: 0 !important; border-left: 0 !important; border-right: 0 !important; border-bottom: 0 !important; } }`);
    write(PV, Object.keys(GROUPS), true);
    return out.join('\n');
}

// 3.76: over a brought-in style's typing box: its font, corners, fill colour and border colour, where changed.
// Its own drawing stays (a texture keeps its picture; only the colour under it changes).
function overDesignCss(p, v) {
    if (!isFamily('composer', pieceOf(p, 'composer'))) return '';
    const c = { ...COMP_DEFAULTS, ...v.comp }, S = 'html.lrt-on:not(#lrtx):not(#lrty):not(#lrtz) #form_sheld #send_form', d = [], out = [];
    const r = Number(c.dRadius);
    if (Number.isFinite(r) && r >= 0) d.push(`border-radius: ${Math.min(r, 999)}px !important;`);
    const fill = okColor(c.dFill), edge = okColor(c.dEdge);
    if (fill) d.push(`background-color: ${fill} !important;`);
    if (edge) d.push(`border-color: ${edge} !important;`);
    if (d.length) out.push(`${S} { ${d.join(' ')} }`);
    if (FONTS[c.dFont]) out.push(`${S} #send_textarea { font-family: ${FONTS[c.dFont]} !important; }`);
    return out.join('\n');
}
