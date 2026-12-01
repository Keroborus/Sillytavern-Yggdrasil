// 3.43: the panels (the character list, settings, extensions, World Info…, and dialogs when they follow
// the panels) as plain choices, the same way as the avatar, the message box, the names and the typing box.
// Every row can be "The style's own": then nothing is written for it and the style's sheet draws it, so a
// style is simply the rows it leaves to its own sheet. Corners, see-through and blur behind keep their
// own rows (Interface → Panels), as before.
//
// Where the values live:
//   p.pan            the values below (PAN_DEFAULTS); p.pan.from is the style the rows start from
//   p.iface.panels   'values' (the rows), 'look' (a brought-in style's own panels), or a brought-in
//                    style's panels (its id)

import { OWN_LOOKS } from './defaults.js';
import { PORT_LOOKS } from './ports.js';
import { isFamily } from './registry.js';
import { store } from './store.js';
import { parseLine } from './avatar.js';

export const PAN_DEFAULTS = {
    from: '',
    fill: 'own', fillHex: '', fillAlpha: 100,
    texture: 'own',
    blur: 'own', blurSize: 16,
    border: 'own', line: 'solid', thick: 1, color: 'line', hex: '', alpha: 100, css: '1px solid #000000',
    shadow: 'own', shadowColor: 'accent', shadowHex: '', shadowAlpha: 40, shadowSize: 20, shadowCss: '0 16px 40px rgb(0 0 0 / .5)',
    hFont: 'own', hSize: 'own', hCase: 'own', hSpace: 'own', hColor: 'own', hHex: '', hRule: 'own', hPrefix: '',
};
const OWN1 = ['own', "Style's own"];
export const PAN_FILLS = [OWN1, ['surface', 'Surface'], ['surface2', 'Raised'], ['bg', 'Page'], ['deep', 'Deep'], ['custom', 'Your own']];
export const PAN_TEXTURES = [OWN1, ['none', 'None'], ['grain', 'Paper grain'], ['sheen', 'Glass sheen'], ['lines', 'Scan lines']];
export const PAN_BLURS = [OWN1, ['none', 'None'], ['theme', "The theme's"], ['set', 'Set here']];
export const PAN_BORDERS = [OWN1, ['none', 'None'], ['line', 'A line']];
export const PAN_LINES = [['solid', 'Solid'], ['double', 'Double'], ['dashed', 'Dashed'], ['dotted', 'Dotted'], ['custom', 'Custom…']];
export const PAN_COLORS = [['line', 'Line'], ['accentline', 'Soft accent'], ['accent', 'Accent'], ['warm', 'Warm accent'], ['text', 'Text'], ['custom', 'Your own']];
export const PAN_SHADOWS = [OWN1, ['none', 'None'], ['soft', 'Soft shadow'], ['strong', 'Strong shadow'], ['glow', 'Glow'], ['hard', 'Hard offset'], ['custom', 'Custom…']];
export const PAN_HFONTS = [OWN1, ['ui', 'Interface'], ['heading', 'Heading'], ['mono', 'Mono']];
export const PAN_HSIZES = [OWN1, ['small', 'Smaller'], ['normal', 'Normal'], ['large', 'Larger']];
export const PAN_HCASES = [OWN1, ['none', 'As written'], ['uppercase', 'Capitals'], ['small-caps', 'Small caps']];
export const PAN_HSPACES = [OWN1, ['normal', 'Normal'], ['wide', 'Wide'], ['wider', 'Wider']];
export const PAN_HCOLORS = [OWN1, ['text', 'Text'], ['muted', 'Muted'], ['accent', 'Accent'], ['warm', 'Warm accent'], ['custom', 'Your own']];
export const PAN_HRULES = [OWN1, ['none', 'None'], ['line', 'A line under them']];
const KEYS = Object.keys(PAN_DEFAULTS).filter(k => k !== 'from');

// Yggdrasil's old panel designs and heading styles, as values (migration)
const OLD = {
    solid: { fill: 'surface', texture: 'none', blur: 'none', border: 'line', thick: 1, color: 'line', shadow: 'custom', shadowCss: 'var(--lrt-shadow)' },
    glass: { fill: 'surface', fillAlpha: 62, texture: 'sheen', blur: 'set', blurSize: 18, border: 'line', thick: 1, color: 'custom', hex: '#ffffff1f', shadow: 'custom', shadowCss: 'var(--lrt-shadow)' },
    paper: { fill: 'surface', texture: 'grain', border: 'line', thick: 1, color: 'warm', alpha: 35, shadow: 'custom', shadowCss: 'var(--lrt-shadow)' },
    terminal: { fill: 'deep', texture: 'lines', blur: 'none', border: 'line', thick: 1, color: 'accentline', shadow: 'custom', shadowCss: '0 0 0 1px rgb(0 0 0 / .5), 0 0 24px color-mix(in srgb, var(--lrt-accent) 12%, transparent)' },
    inked: { fill: 'surface', texture: 'none', blur: 'none', border: 'line', thick: 2, color: 'text', shadow: 'hard', shadowSize: 20, shadowAlpha: 100, shadowColor: 'text' },
};
const OLD_HEADS = {
    plain: { hFont: 'ui', hCase: 'none', hSpace: 'normal', hColor: 'text' },
    rule: { hRule: 'line' },
    caps: { hFont: 'ui', hSize: 'small', hCase: 'uppercase', hSpace: 'wider', hColor: 'muted' },
    display: { hFont: 'heading', hColor: 'warm', hSpace: 'wide' },
    terminal: { hFont: 'mono', hCase: 'uppercase', hSpace: 'wider', hColor: 'accent', hPrefix: '// ' },
};

export const myPanStyles = () => store().panStyles || {};
/** The look whose sheet draws under the rows */
export const panArea = p => {
    const f = p.pan?.from;
    if (f === 'none' || OWN_LOOKS.includes(f)) return f;
    return OWN_LOOKS.includes(p.look) ? p.look : 'none';
};
export function presetOf(id) {
    if (id && id.startsWith('my:')) { const m = myPanStyles()[id.slice(3)]; if (m?.preset) return { design: m.preset.design || 'values', pan: { ...PAN_DEFAULTS, ...m.preset.pan, from: '' } }; }
    return { design: PORT_LOOKS.includes(id) ? 'look' : 'values', pan: { ...PAN_DEFAULTS, from: '' } };
}
export const fromOf = p => p.pan?.from || p.look;
const designOf = v => v === 'look' || isFamily('panels', v) ? v : 'values';
export const valuesOf = p => ({ design: designOf(p.iface?.panels), pan: { ...PAN_DEFAULTS, ...(p.pan || {}) } });
export const PRESET_PATHS = ['iface.panels', ...KEYS.map(k => 'pan.' + k)];
export const readPath = (v, path) => path === 'iface.panels' ? v.design : v.pan[path.slice(4)];
const same = (a, b) => (typeof a === 'number' || typeof b === 'number') ? Number(a) === Number(b) : String(a ?? '') === String(b ?? '');
export const presetValue = (p, path) => readPath(presetOf(fromOf(p)), path);
export function changedPaths(p) {
    const now = valuesOf(p), pre = presetOf(fromOf(p));
    const rest = now.design !== 'values' && pre.design !== 'values';
    return PRESET_PATHS.filter(path => !same(readPath(now, path), readPath(pre, path)) && (path === 'iface.panels' || !rest) && !hidden(now.pan, path));
}
// a row's details don't count while the row itself is the style's own or off
function hidden(v, path) {
    const k = path.slice(4);
    if (['fillHex', 'fillAlpha'].includes(k)) return v.fill === 'own' || (k === 'fillHex' && v.fill !== 'custom');
    if (k === 'blurSize') return v.blur !== 'set';
    if (['line', 'thick', 'color', 'hex', 'alpha', 'css'].includes(k)) return v.border !== 'line';
    if (['shadowColor', 'shadowHex', 'shadowAlpha', 'shadowSize', 'shadowCss'].includes(k)) return ['own', 'none'].includes(v.shadow);
    if (k === 'hHex') return v.hColor !== 'custom';
    return false;
}
export function writePath(p, path, v) {
    p.iface ??= {}; p.pan ??= { ...PAN_DEFAULTS };
    if (path === 'iface.panels') p.iface.panels = v; else p.pan[path.slice(4)] = v;
}
export function startFrom(p, id, keep) {
    const mine = keep ? new Set(changedPaths(p)) : new Set();
    const pre = presetOf(id), out = [];
    for (const path of PRESET_PATHS) {
        if (mine.has(path)) continue;
        const v = readPath(pre, path);
        if (!same(v, readPath(valuesOf(p), path))) out.push(path);
        writePath(p, path, v);
    }
    p.pan.from = id;
    return out;
}

// ------------------------------------------------------- migration ---
/** 3.43: the old Panels and Panel headings lists as values. Run once per theme. */
export function migratePan(p) {
    const look = p.look || 'asgard', own = !PORT_LOOKS.includes(look);
    p.iface ??= {};
    const w = p.iface.panels || 'look';
    let pan = { ...PAN_DEFAULTS }, from = look;
    if (w === 'look' || !w) p.iface.panels = own ? 'values' : 'look';
    else if (w === 'none' || OWN_LOOKS.includes(w)) { from = w; p.iface.panels = 'values'; }
    else if (OLD[w]) { Object.assign(pan, OLD[w]); p.iface.panels = 'values'; }
    // a brought-in style's panels stay as they are
    const h = p.iface.headers;
    if (OLD_HEADS[h]) Object.assign(pan, OLD_HEADS[h]);
    p.iface.headers = 'look';
    return { ...pan, from, v: 1 };
}

// ---------------------------------------------------- what applies ---
export function reasons(p) {
    const v = valuesOf(p), c = v.pan;
    const art = v.design !== 'values' ? (v.design === 'look' ? "The style's own design draws the panels" : "A brought-in style's panels are on") : '';
    const r = {};
    for (const k of KEYS) r['pan.' + k] = art;
    if (art) return r;
    const own = "The style's own";
    r['pan.fillAlpha'] = c.fill === 'own' ? own : '';
    r['pan.blurSize'] = c.blur !== 'set' ? (c.blur === 'own' ? own : c.blur === 'none' ? 'No blur' : "Follows Blur behind below") : '';
    const custom = c.line === 'custom' ? parseLine(c.css) : null;
    const bWhy = c.border !== 'line' ? (c.border === 'own' ? "The style's own border" : 'No border') : '';
    for (const k of ['line', 'css']) r['pan.' + k] = bWhy;
    r['pan.thick'] = bWhy || (custom && custom.w !== null ? 'Set by your custom border' : '');
    for (const k of ['color', 'alpha']) r['pan.' + k] = bWhy || (custom && custom.c ? 'Set by your custom border' : '');
    const sWhy = ['own', 'none'].includes(c.shadow) ? (c.shadow === 'own' ? "The style's own shadow" : 'No shadow or glow') : c.shadow === 'custom' ? 'Set by your custom shadow' : '';
    for (const k of ['shadowSize', 'shadowAlpha']) r['pan.' + k] = sWhy;
    r['pan.shadowColor'] = sWhy || (['soft', 'strong'].includes(c.shadow) ? 'Soft and strong shadows are always dark' : '');
    return r;
}
