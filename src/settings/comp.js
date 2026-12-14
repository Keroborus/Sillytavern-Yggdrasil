// 3.42: the typing box (the box you type in, #send_form) as plain choices, the same way as the avatar,
// the message box and the names. Its fill, blur, border, corners, shadow, focus highlight and text are
// values; a style is a set of them. Only what differs from the style's own sheet is written out, so an
// untouched typing box looks exactly as before.
//
// Where the values live:
//   p.comp            the values below (COMP_DEFAULTS); p.comp.from is the style the rows start from
//   p.iface.composer  'values' (the rows), 'look' (a brought-in style's own design), or a whole drawing:
//                     'index' (Journal's index card), 'sheet' (Typewriter's typing sheet) or a brought-in
//                     style's design (its id)

import { OWN_LOOKS, isModern } from './defaults.js';
import { PORT_LOOKS } from './ports.js';
import { isFamily } from './registry.js';
import { store } from './store.js';
import { parseLine } from './avatar.js';

export const COMP_DEFAULTS = {
    from: '',
    fill: 'own', fillHex: '', fillAlpha: 100,
    blur: 'st', blurSize: 10,
    border: true, line: 'solid', thick: 1, color: 'edge', hex: '', alpha: 100, sides: 'all', css: '1px solid #000000',
    rounding: 'set', radius: 10, round: 'bottom',
    shadow: 'none', shadowColor: 'accent', shadowHex: '', shadowAlpha: 40, shadowSize: 18, shadowCss: '0 8px 24px rgb(0 0 0 / .35)',
    focus: 'faint',
    font: 'chat', prompt: 'none', promptText: '>',
    // 3.76: over a brought-in style's design (it keeps its own look; these start as its own: own / -1 / empty)
    dFont: 'own', dRadius: -1, dFill: '', dEdge: '',
};
export const COMP_DFONTS = [['own', "The design's own"], ...[['chat', 'Message font'], ['ui', 'Interface font'], ['heading', 'Heading font'], ['mono', 'Typewriter (mono)']]];
export const COMP_FILLS = [['own', "Style's own"], ['tint', 'Blur tint'], ['surface', 'Surface'], ['surface2', 'Raised'], ['bg', 'Page'], ['deep', 'Deep'], ['clear', 'See-through'], ['custom', 'Your own']];
export const COMP_BLURS = [['none', 'None'], ['theme', "The theme's"], ['st', "SillyTavern's"], ['blur', 'Set here']];
export const COMP_ROUNDING = [['theme', "The style's"], ['set', 'Set here']];
export const COMP_LINES = [['solid', 'Solid'], ['double', 'Double'], ['dashed', 'Dashed'], ['dotted', 'Dotted'], ['custom', 'Custom…']];
export const COMP_COLORS = [['edge', "The style's edge"], ['accent', 'Accent'], ['warm', 'Warm accent'], ['text', 'Text'], ['line', 'Line'], ['custom', 'Your own']];
export const COMP_SIDES = [['all', 'All round'], ['top', 'Top only'], ['tb', 'Top and bottom']];
export const COMP_ROUND = [['all', 'All corners'], ['bottom', 'Bottom corners'], ['top', 'Top corners']];
export const COMP_SHADOWS = [['none', 'None'], ['soft', 'Soft shadow'], ['strong', 'Strong shadow'], ['glow', 'Glow'], ['hard', 'Hard offset'], ['custom', 'Custom…']];
export const COMP_FOCUS = [['none', 'Nothing'], ['faint', "A faint outline (SillyTavern's)"], ['line', 'Accent border'], ['glow', 'An accent glow']];
export const COMP_FONTS = [['chat', 'Message font'], ['ui', 'Interface font'], ['heading', 'Heading font'], ['mono', 'Typewriter (mono)']];
export const COMP_PROMPTS = [['none', 'None'], ['mark', 'A mark before the text']];
// whole drawings kept as they are (plus each brought-in style's design)
export const COMP_ART = [['index', 'Index card'], ['sheet', 'Typing sheet']];
const ART = COMP_ART.map(([id]) => id);

// ------------------------------------------------------------ presets ---
// what draws the box: SillyTavern's own (COMP_DEFAULTS), the modern styles' shared box over it, then the
// style's own sheet over that
const MODERN = { blur: 'theme', rounding: 'theme', round: 'all', shadow: 'custom', shadowCss: 'var(--lrt-shadow-sm)' };
const OWN = {
    none: {},
    moonlit: {},
    asgard: { sides: 'top' },
    // Parchment with its ornate details on: a gilded bar across the top instead of the line, and a shadow
    asgardOrnate: { border: false, shadow: 'custom', shadowCss: '0 -6px 18px rgba(0, 0, 0, .4)' },
    tavern: { blur: 'none' },
    halcyon: { blur: 'blur', blurSize: 10, shadow: 'custom', shadowCss: 'inset 0 -2px 0 color-mix(in srgb, var(--lrt-accent) 70%, transparent), 0 10px 24px -14px var(--lrt-accent)' },
    glass: { color: 'custom', hex: '#ffffff14', shadow: 'custom', shadowCss: '0 12px 34px rgb(0 0 0 / .3), inset 0 1px 0 rgb(255 255 255 / .06)' },
    ink: { blur: 'none', shadow: 'none' },
    tva: { blur: 'none', thick: 1.5, shadow: 'custom', shadowCss: 'var(--tva-glow-box)' },
    amber: { blur: 'none', thick: 2, shadow: 'custom', shadowCss: 'inset 0 0 18px rgb(0 0 0 / .5)', focus: 'glow' },
    mystic: { rounding: 'set', radius: 999, round: 'all', shadow: 'custom', shadowCss: 'var(--my-glow)' },
    quest: { shadow: 'custom', shadowCss: '0 8px 24px rgb(0 0 0 / .35)' },
    // 3.59 (rows only)
    cathedral: { color: 'accent', alpha: 45, shadow: 'custom', shadowCss: '0 10px 28px rgb(0 0 0 / .45)', focus: 'line' },
    stream: { color: 'accent', alpha: 70, radius: 2, round: 'all', blur: 'blur', blurSize: 10, shadow: 'custom', shadowCss: '0 0 18px color-mix(in srgb, var(--lrt-accent) 28%, transparent)', focus: 'glow' },
    arcade: { blur: 'none', fill: 'surface', thick: 3, color: 'text', alpha: 85, radius: 0, round: 'all', shadow: 'custom', shadowCss: 'inset 3px 3px 0 rgb(255 255 255 / .1), 4px 4px 0 rgb(0 0 0 / .5)', focus: 'line' },
    artdeco: { color: 'accent', alpha: 60, radius: 0, round: 'all', shadow: 'none', focus: 'line' },
    tome: { color: 'text', alpha: 26, radius: 16, round: 'all', shadow: 'none', focus: 'line' },   // 3.64
};
// the rounding each style's box follows ("The theme's"), and what it is filled and edged with ("The style's own")
export const RADIUS_VAR = { tva: '--lrt-radius', amber: '--lrt-radius-lg', quest: '--lrt-radius-lg' };
// the old Yggdrasil designs, as values (migration)
const OLD = {
    plain: { fill: 'surface', blur: 'none', border: true, thick: 1, color: 'line', sides: 'top', radius: 0, round: 'all', shadow: 'none', focus: 'none' },
    card: { fill: 'surface2', blur: 'none', border: true, thick: 1, color: 'line', sides: 'all', radius: 12, round: 'all', shadow: 'custom', shadowCss: 'var(--lrt-shadow-sm)', focus: 'line' },
    pill: { fill: 'surface2', blur: 'none', border: true, thick: 1, color: 'line', sides: 'all', radius: 999, round: 'all', shadow: 'custom', shadowCss: 'var(--lrt-shadow-sm)', focus: 'none' },
    float: { fill: 'surface2', fillAlpha: 75, blur: 'blur', blurSize: 12, border: true, thick: 1, color: 'line', sides: 'all', radius: 12, round: 'all', shadow: 'custom', shadowCss: 'var(--lrt-shadow)', focus: 'none' },
    terminal: { fill: 'deep', blur: 'none', border: true, thick: 1, color: 'accent', alpha: 55, sides: 'all', radius: 0, round: 'all', shadow: 'custom', shadowCss: '0 0 0 1px rgb(0 0 0 / .4)', focus: 'glow', font: 'mono', prompt: 'mark', promptText: '>' },
    inked: { fill: 'surface', blur: 'none', border: true, thick: 2, color: 'text', sides: 'all', radius: 0, round: 'all', shadow: 'hard', shadowSize: 13, shadowAlpha: 100, shadowColor: 'text', focus: 'none' },
};
export const myCompStyles = () => store().compStyles || {};
/** The look whose sheet draws under the rows */
export const compArea = p => {
    const f = p.comp?.from;
    if (f === 'none' || OWN_LOOKS.includes(f)) return f;
    return OWN_LOOKS.includes(p.look) ? p.look : 'none';
};
/** What a style's own sheet draws, as values (p: the theme, for Parchment's ornate details) */
export const lookComp = (look, p) => ({ ...COMP_DEFAULTS, ...(isModern(p?.look ?? look) ? MODERN : {}), ...(OWN[look] || OWN.none), ...(look === 'asgard' && p?.ornate ? OWN.asgardOrnate : {}), from: '' });
/** The parchment writing field (Typing box) draws the box's fill, border, corners and shadow. 3.85: on its own, not with the ornate details */
export const barsOn = p => p?.bars === true;
export function presetOf(id, p) {
    if (id && id.startsWith('my:')) { const m = myCompStyles()[id.slice(3)]; if (m?.preset) return { design: m.preset.design || 'values', comp: { ...COMP_DEFAULTS, ...m.preset.comp, from: '' } }; }
    if (PORT_LOOKS.includes(id)) return { design: 'look', comp: lookComp('none', p) };
    return { design: 'values', comp: lookComp(id, p) };
}
const KEYS = Object.keys(COMP_DEFAULTS).filter(k => k !== 'from');
export const fromOf = p => p.comp?.from || p.look;
const designOf = v => v === 'look' || ART.includes(v) || isFamily('composer', v) ? v : 'values';
export const valuesOf = p => ({ design: designOf(p.iface?.composer), comp: { ...COMP_DEFAULTS, ...(p.comp || {}) } });
export const PRESET_PATHS = ['iface.composer', ...KEYS.map(k => 'comp.' + k)];
export const readPath = (v, path) => path === 'iface.composer' ? v.design : v.comp[path.slice(5)];
const same = (a, b) => (typeof a === 'number' || typeof b === 'number') ? Number(a) === Number(b) : String(a ?? '') === String(b ?? '');
export const presetValue = (p, path) => readPath(presetOf(fromOf(p), p), path);
export function changedPaths(p) {
    const now = valuesOf(p), pre = presetOf(fromOf(p), p);
    // under a whole drawing the rows rest, so they don't count as changes
    const rest = now.design !== 'values' && pre.design !== 'values';
    return PRESET_PATHS.filter(path => !same(readPath(now, path), readPath(pre, path)) && (path === 'iface.composer' || !rest));
}
export function writePath(p, path, v) {
    p.iface ??= {}; p.comp ??= { ...COMP_DEFAULTS };
    if (path === 'iface.composer') p.iface.composer = v; else p.comp[path.slice(5)] = v;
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
    p.comp.from = id;
    // 3.85: the Torn parchment card is the parchment writing field in its gilded frame; any other card takes it off
    if (!keep && !String(id).startsWith('my:')) p.bars = id === 'asgard';
    return out;
}

// ------------------------------------------------------- migration ---
/** 3.42: the old typing box list as values. Run once per theme. */
export function migrateComp(p) {
    const look = p.look || 'asgard', own = !PORT_LOOKS.includes(look);
    const w = p.iface?.composer || 'look';
    p.iface ??= {};
    let comp = lookComp(own ? look : 'none', p), from = look;
    if (w === 'look' || w === 'auto' || !w) p.iface.composer = own ? 'values' : 'look';
    else if (w === 'none' || OWN_LOOKS.includes(w)) { comp = lookComp(w, p); from = w; p.iface.composer = 'values'; }
    else if (OLD[w]) { comp = { ...lookComp(own ? look : 'none', p), ...OLD[w] }; p.iface.composer = 'values'; }
    // index, sheet and the brought-in designs stay as they are
    return { ...comp, from, v: 1 };
}

// ---------------------------------------------------- what applies ---
export function reasons(p) {
    const v = valuesOf(p), c = v.comp;
    const art = v.design !== 'values' ? (v.design === 'look' ? "The style's own design draws the typing box" : 'A whole drawing from a style is on') : '';
    const r = {};
    for (const k of KEYS) r['comp.' + k] = art;
    // 3.76: these work over a brought-in design only
    for (const k of ['dFont', 'dRadius', 'dFill', 'dEdge']) r['comp.' + k] = '';
    if (art) return r;
    const bars = barsOn(p) ? 'The parchment writing field is on (top of this page): it draws this' : '';
    if (bars) {
        for (const k of ['fill', 'fillHex', 'fillAlpha', 'blur', 'blurSize', 'border', 'line', 'thick', 'color', 'hex', 'alpha', 'sides', 'css', 'rounding', 'radius', 'round', 'shadow', 'shadowColor', 'shadowHex', 'shadowAlpha', 'shadowSize', 'shadowCss', 'focus']) r['comp.' + k] = bars;
        return r;
    }
    const custom = c.line === 'custom' ? parseLine(c.css) : null;
    const bWhy = !c.border ? 'Border is off' : '';
    for (const k of ['line', 'css', 'sides']) r['comp.' + k] = bWhy;
    r['comp.thick'] = bWhy || (custom && custom.w !== null ? 'Set by your custom border' : '');
    for (const k of ['color', 'alpha']) r['comp.' + k] = bWhy || (custom && custom.c ? 'Set by your custom border' : '');
    r['comp.fillAlpha'] = c.fill === 'clear' ? 'See-through has no colour' : '';
    r['comp.blurSize'] = c.blur !== 'blur' ? (c.blur === 'none' ? 'No blur' : c.blur === 'theme' ? "Follows the theme's Blur behind (Interface → Panels)" : "Set by SillyTavern's Blur Strength") : '';
    r['comp.radius'] = c.rounding === 'theme' ? "Follows the style's rounding" : '';
    r['comp.round'] = c.rounding !== 'theme' && Number(c.radius) <= 0 ? 'Square corners' : '';
    const sWhy = c.shadow === 'none' ? 'No shadow or glow' : c.shadow === 'custom' ? 'Set by your custom shadow' : '';
    for (const k of ['shadowSize', 'shadowAlpha']) r['comp.' + k] = sWhy;
    r['comp.shadowColor'] = sWhy || (['soft', 'strong'].includes(c.shadow) ? 'Soft and strong shadows are always dark' : '');
    r['comp.promptText'] = c.prompt === 'none' ? 'No mark' : '';
    return r;
}
