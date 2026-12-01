// 3.44: the page, rail and menus as plain choices, the same way as the other parts. Which style draws
// the page, the rail (or top bar) and the menus is the first row (finish.chrome, as before); the rail's
// fill, edge, shadow and icon colours are rows over it. Every row can be "The style's own": then
// nothing is written for it, so a style is the rows it leaves to its own sheet.
//
// Where the values live:
//   p.bar            the values below (BAR_DEFAULTS); p.bar.from is the style the rows start from
//   p.finish.chrome  'look' (the theme's own style), 'none' (Plain), or another style's id

import { OWN_LOOKS } from './defaults.js';
import { PORT_LOOKS } from './ports.js';
import { store } from './store.js';
import { menuMode } from './device.js';

export const BAR_DEFAULTS = {
    from: '',
    fill: 'own', fillHex: '', fillAlpha: 100,
    edge: 'own', edgeThick: 1, edgeColor: 'line', edgeHex: '', edgeAlpha: 100,
    shadow: 'own', shadowColor: 'accent', shadowHex: '', shadowAlpha: 40, shadowSize: 16, shadowCss: '0 0 24px rgb(0 0 0 / .4)',
    icons: 'own', iconHex: '', active: 'own', activeHex: '',
    // 3.59: a menu button under the pointer
    hover: 'own', hoverColor: 'accent', hoverHex: '', hoverIcon: 'own', hoverIconHex: '', hoverShape: 'own', hoverGrow: false,
};
const OWN1 = ['own', "Style's own"];
export const BAR_FILLS = [OWN1, ['surface', 'Surface'], ['surface2', 'Raised'], ['bg', 'Page'], ['deep', 'Deep'], ['clear', 'See-through'], ['custom', 'Your own']];
export const BAR_EDGES = [OWN1, ['none', 'None'], ['line', 'A line']];
export const BAR_COLORS = [['line', 'Line'], ['accentline', 'Soft accent'], ['accent', 'Accent'], ['warm', 'Warm accent'], ['text', 'Text'], ['custom', 'Your own']];
export const BAR_SHADOWS = [OWN1, ['none', 'None'], ['soft', 'Soft shadow'], ['strong', 'Strong shadow'], ['glow', 'Glow'], ['custom', 'Custom…']];
export const BAR_HOVERS = [OWN1, ['none', 'Nothing'], ['tint', 'Tint'], ['fill', 'Filled'], ['outline', 'Outline'], ['glow', 'Glow'], ['bar', 'Side bar']];   // 3.59
export const BAR_HOVER_ICONS = [OWN1, ['text', 'Text'], ['accent', 'Accent'], ['warm', 'Warm accent'], ['dark', 'Dark'], ['custom', 'Your own']];
export const BAR_HOVER_SHAPES = [OWN1, ['square', 'Square'], ['rounded', 'Rounded'], ['round', 'Round']];
export const BAR_ICONS = [OWN1, ['text', 'Text'], ['muted', 'Muted'], ['accent', 'Accent'], ['warm', 'Warm accent'], ['custom', 'Your own']];
const KEYS = Object.keys(BAR_DEFAULTS).filter(k => k !== 'from');

export const myBarStyles = () => store().barStyles || {};
const chromeFor = (id, p) => (!id || id === p?.look) ? 'look' : id;
export function presetOf(id, p) {
    if (id && id.startsWith('my:')) { const m = myBarStyles()[id.slice(3)]; if (m?.preset) return { chrome: chromeFor(m.preset.chrome, p), bar: { ...BAR_DEFAULTS, ...m.preset.bar, from: '' } }; }
    const ok = id === 'none' || OWN_LOOKS.includes(id) || PORT_LOOKS.includes(id);
    return { chrome: ok ? chromeFor(id, p) : 'look', bar: { ...BAR_DEFAULTS, from: '' } };
}
export const fromOf = p => p.bar?.from || p.look;
export const valuesOf = p => ({ chrome: chromeFor(p.finish?.chrome, p), bar: { ...BAR_DEFAULTS, ...(p.bar || {}) } });
export const PRESET_PATHS = ['finish.chrome', ...KEYS.map(k => 'bar.' + k)];
export const readPath = (v, path) => path === 'finish.chrome' ? v.chrome : v.bar[path.slice(4)];
const same = (a, b) => (typeof a === 'number' || typeof b === 'number') ? Number(a) === Number(b) : String(a ?? '') === String(b ?? '');
export const presetValue = (p, path) => readPath(presetOf(fromOf(p), p), path);
function hidden(v, path) {
    const k = path.slice(4);
    if (['fillHex', 'fillAlpha'].includes(k)) return ['own', 'clear'].includes(v.fill) || (k === 'fillHex' && v.fill !== 'custom');
    if (k.startsWith('edge') && k !== 'edge') return v.edge !== 'line' || (k === 'edgeHex' && v.edgeColor !== 'custom');
    if (k.startsWith('shadow') && k !== 'shadow') return ['own', 'none'].includes(v.shadow);
    if (k === 'iconHex') return v.icons !== 'custom';
    if (k === 'activeHex') return v.active !== 'custom';
    if (k === 'hoverColor') return ['own', 'none'].includes(v.hover);
    if (k === 'hoverHex') return ['own', 'none'].includes(v.hover) || v.hoverColor !== 'custom';
    if (k === 'hoverIconHex') return v.hoverIcon !== 'custom';
    return false;
}
export function changedPaths(p) {
    const now = valuesOf(p), pre = presetOf(fromOf(p), p);
    return PRESET_PATHS.filter(path => !same(readPath(now, path), readPath(pre, path)) && !(path !== 'finish.chrome' && hidden(now.bar, path)));
}
export function writePath(p, path, v) {
    p.finish ??= {}; p.bar ??= { ...BAR_DEFAULTS };
    if (path === 'finish.chrome') p.finish.chrome = v; else p.bar[path.slice(4)] = v;
}
export function startFrom(p, id, keep) {
    const mine = keep ? new Set(changedPaths(p)) : new Set();
    const pre = presetOf(id, p), out = [];
    for (const path of PRESET_PATHS) {
        if (mine.has(path)) continue;
        const v = readPath(pre, path);
        if (!same(v, readPath(valuesOf(p), path))) out.push(path);
        writePath(p, path, v);
    }
    p.bar.from = id;
    return out;
}

/** 3.44: the old rail and icon colours as values. Run once per theme. */
export function migrateBar(p) {
    const g = p.glass || {}, bar = { ...BAR_DEFAULTS };
    if (g.railClear) bar.fill = 'clear';
    else if (g.railColor) { bar.fill = 'custom'; bar.fillHex = g.railColor; }
    if (g.iconColor) { bar.icons = 'custom'; bar.iconHex = g.iconColor; }
    if (p.glass) { p.glass.railClear = false; p.glass.railColor = ''; p.glass.iconColor = ''; }
    const ch = p.finish?.chrome;
    return { ...bar, from: ch && ch !== 'look' ? ch : (p.look || 'asgard'), v: 1 };
}

export function reasons(p) {
    const b = valuesOf(p).bar, r = {};
    const own = "The style's own";
    // the rail's rows only show with the rail (Menu above, on screens wider than 1000px)
    if (menuMode() !== 'rail') {
        const why = 'For the rail: pick Rail under Menu above';
        for (const k of ['fill', 'fillHex', 'fillAlpha', 'edge', 'edgeThick', 'edgeColor', 'edgeHex', 'edgeAlpha', 'shadow', 'shadowColor', 'shadowHex', 'shadowAlpha', 'shadowSize', 'shadowCss']) r['bar.' + k] = why;
        return r;
    }
    r['bar.fillAlpha'] = b.fill === 'own' ? own : b.fill === 'clear' ? 'See-through has no colour' : '';
    const eWhy = b.edge !== 'line' ? (b.edge === 'own' ? "The style's own edge" : 'No edge line') : '';
    for (const k of ['edgeThick', 'edgeColor', 'edgeAlpha']) r['bar.' + k] = eWhy;
    const sWhy = b.fill === 'clear' ? 'A see-through rail has no shadow' : ['own', 'none'].includes(b.shadow) ? (b.shadow === 'own' ? "The style's own shadow" : 'No shadow or glow') : b.shadow === 'custom' ? 'Set by your custom shadow' : '';
    r['bar.shadow'] = b.fill === 'clear' ? sWhy : '';
    r['bar.shadowCss'] = b.fill === 'clear' ? sWhy : '';
    for (const k of ['shadowSize', 'shadowAlpha']) r['bar.' + k] = sWhy;
    r['bar.shadowColor'] = sWhy || (['soft', 'strong'].includes(b.shadow) ? 'Soft and strong shadows are always dark' : '');
    return r;
}
