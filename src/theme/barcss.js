// 3.44: the rail (and the top bar's icons) written out from their values (src/settings/bar.js). A row
// left on "The style's own" writes nothing. The fill goes through --lrt-rail-fill, which every style's
// rail is drawn with, so its edges and ornaments stay.

import { BAR_DEFAULTS } from '../settings/bar.js';
import { parseShadow } from '../settings/avatar.js';
import { num, okColor } from '../util/sanitize.js';

const px = n => `${+Number(n).toFixed(2)}px`;
const mix = (c, a) => a >= 100 ? c : `color-mix(in srgb, ${c} ${a}%, transparent)`;
const ROLE = {
    line: 'var(--lrt-line-strong, var(--SmartThemeBorderColor))', accentline: 'var(--lrt-accent-line, var(--lrt-accent))', accent: 'var(--lrt-accent, #c9a14a)',
    warm: 'var(--lrt-warm, var(--lrt-accent))', text: 'var(--lrt-text, #ddd)', muted: 'var(--lrt-muted, var(--lrt-text))',
};
const colour = (role, hex, alpha = 100) => mix(role === 'custom' ? (okColor(hex) || ROLE.accent) : ROLE[role] || ROLE.accent, num(alpha, 0, 100, 100));

export function barCss(p) {
    const b = { ...BAR_DEFAULTS, ...(p.bar || {}) }, out = [];
    const R = 'html.lrt-on:where(.lrt-menu-rail) #top-settings-holder:not(#lrtx):not(#lrty)';
    const side = s => `html.lrt-on.lrt-rail-${s}:where(.lrt-menu-rail) #top-settings-holder:not(#lrtx):not(#lrty)`;
    // fill
    if (b.fill === 'clear') out.push(`${R} { background: transparent !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; box-shadow: none !important; }`);
    else if (b.fill !== 'own') {
        const F = { surface: 'var(--lrt-surface)', surface2: 'var(--lrt-surface-2, var(--lrt-surface))', bg: 'var(--lrt-bg)', deep: 'color-mix(in srgb, var(--lrt-bg) 85%, #000)', custom: okColor(b.fillHex) || 'var(--lrt-surface)' };
        out.push(`:root:root { --lrt-rail-fill: ${mix(F[b.fill] || F.surface, num(b.fillAlpha, 0, 100, 100))}; }`);
    }
    // the edge line on the chat's side of the rail
    if (b.edge === 'none') out.push(`${R} { border-color: transparent !important; border-image: none !important; }`);
    else if (b.edge === 'line') {
        const L = `${px(num(b.edgeThick, 0, 12, 1))} solid ${colour(b.edgeColor, b.edgeHex, b.edgeAlpha)}`;
        out.push(`${R} { border: 0 !important; border-image: none !important; border-right: ${L} !important; }`);
        out.push(`${side('right')} { border-right: 0 !important; border-left: ${L} !important; }`);
        out.push(`${side('top')} { border-right: 0 !important; border-bottom: ${L} !important; }`);
        out.push(`${side('bottom')} { border-right: 0 !important; border-top: ${L} !important; }`);
    }
    // shadow (a see-through rail has none)
    if (b.fill !== 'clear' && b.shadow !== 'own') {
        const S = num(b.shadowSize, 0, 80, 16), a = num(b.shadowAlpha, 0, 100, 40);
        let sh = 'none';
        if (b.shadow === 'soft') sh = `0 0 ${px(S)} rgb(0 0 0 / ${a / 100})`;
        else if (b.shadow === 'strong') sh = `0 0 ${px(S * 2)} rgb(0 0 0 / ${a / 100}), 0 0 6px rgb(0 0 0 / ${(a * .73 / 100).toFixed(2)})`;
        else if (b.shadow === 'glow') sh = `0 0 ${px(S)} ${colour(b.shadowColor, b.shadowHex, a)}`;
        else if (b.shadow === 'custom') { const r = parseShadow(b.shadowCss); sh = r.ok ? r.value : 'none'; }
        out.push(`${R} { box-shadow: ${sh} !important; }`);
    }
    // icons, on the rail and the top bar
    if (b.icons !== 'own') out.push(`html.lrt-on #top-settings-holder .drawer-icon:not(.openIcon), html.lrt-on #lrt-quick .drawer-icon { color: ${colour(b.icons, b.iconHex)} !important; }`);
    if (b.active !== 'own') out.push(`html.lrt-on #top-settings-holder .drawer-icon.openIcon { color: ${colour(b.active, b.activeHex)} !important; }`);
    // 3.59: a menu button under the pointer (rail and top bar)
    const H = 'html.lrt-on #top-settings-holder:not(#lrtx):not(#lrty) .drawer-toggle:hover';
    const hc = colour(b.hoverColor, b.hoverHex);
    const HOVER = {
        none: 'background: transparent !important; box-shadow: none !important; outline: 0 !important; border-color: transparent !important;',
        tint: `background: ${mix(hc, 18)} !important; box-shadow: none !important; border-color: transparent !important;`,
        fill: `background: ${hc} !important; box-shadow: none !important; border-color: transparent !important;`,
        outline: `background: transparent !important; box-shadow: inset 0 0 0 1.5px ${hc} !important; border-color: transparent !important;`,
        glow: `background: ${mix(hc, 10)} !important; box-shadow: 0 0 14px ${mix(hc, 60)}, inset 0 0 0 1px ${mix(hc, 50)} !important; border-color: transparent !important;`,
        bar: `background: ${mix(hc, 10)} !important; box-shadow: inset 3px 0 0 ${hc} !important; border-color: transparent !important;`,
    };
    if (HOVER[b.hover]) out.push(`${H} { ${HOVER[b.hover]} }`);
    if (b.hover === 'bar') {
        out.push(`html.lrt-on.lrt-rail-right #top-settings-holder:not(#lrtx):not(#lrty) .drawer-toggle:hover { box-shadow: inset -3px 0 0 ${hc} !important; }`);
        out.push(`html.lrt-on:not(.lrt-menu-rail) #top-settings-holder:not(#lrtx):not(#lrty) .drawer-toggle:hover { box-shadow: inset 0 -3px 0 ${hc} !important; }`);
    }
    const R2 = { square: '0', rounded: '8px', round: '50%' }[b.hoverShape];
    if (R2) out.push(`html.lrt-on #top-settings-holder:not(#lrtx):not(#lrty) .drawer-toggle { border-radius: ${R2} !important; }`);
    if (b.hoverIcon !== 'own') {
        const ic = b.hoverIcon === 'dark' ? 'var(--lrt-bg, #111)' : colour(b.hoverIcon, b.hoverIconHex);
        out.push(`${H} .drawer-icon, ${H} .drawer-icon.openIcon { color: ${ic} !important; }`);
    }
    if (b.hoverGrow) {
        out.push(`html.lrt-on #top-settings-holder .drawer-toggle .drawer-icon { transition: transform .15s ease, color .15s ease; }`);
        out.push(`${H} .drawer-icon { transform: scale(1.18); }`);
    }
    return out.join('\n');
}
