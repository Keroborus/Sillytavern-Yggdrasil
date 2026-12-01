// 3.40: the message box as plain choices, the same way as the avatar (src/settings/avatar.js).
// Its border, an inner line and its shadow or glow are values; a style is a set of them. The boxes'
// shapes (card, bubble…), surfaces and paper edges stay lists: they are whole drawings.
//
// Where the values live:
//   p.box                 the values below (BOX_DEFAULTS)
//   p.chat.mesBorder      'values' (the rows), 'look' (a brought-in design's own border), or a style's border drawing
//   p.chat.mesShadow      'values', 'look', or a style's depth drawing

import { OWN_LOOKS, ROW_LOOKS } from './defaults.js';
import { PORT_LOOKS } from './ports.js';
import { isFamily } from './registry.js';
import { store } from './store.js';
import { parseLine } from './avatar.js';

export const BOX_DEFAULTS = {
    from: '',
    // the border round the box
    border: true, line: 'solid', thick: 1, color: 'edge', hex: '', alpha: 100, sides: 'all', css: '1px solid #000000',
    // a line inset into the box
    inner: false, innerLine: 'solid', innerThick: 1, innerColor: 'accent', innerHex: '', innerAlpha: 35, innerIn: 5, innerCss: '1px solid #ffffff',
    // shadow or glow round it
    shadow: 'none', shadowColor: 'accent', shadowHex: '', shadowAlpha: 40, shadowSize: 18, shadowCss: '0 10px 26px rgb(0 0 0 / .3)',
    // 3.48: space inside the box (0: the style's own)
    pad: 0,
};
export const BOX_LINES = [['solid', 'Solid'], ['double', 'Double'], ['dashed', 'Dashed'], ['dotted', 'Dotted'], ['groove', 'Groove'], ['ridge', 'Ridge'], ['custom', 'Custom…']];
export const BOX_COLORS = [['edge', "The style's edge"], ['accent', 'Accent'], ['warm', 'Warm accent'], ['accent2', 'Second accent'], ['text', 'Text'], ['line', 'Line'], ['speaker', 'Speaker'], ['custom', 'Your own']];
export const BOX_SIDES = [['all', 'All round'], ['avatar', "The avatar's side"], ['tb', 'Top and bottom'], ['bottom', 'Bottom only']];
export const BOX_SHADOWS = [['none', 'None'], ['soft', 'Soft shadow'], ['strong', 'Strong shadow'], ['glow', 'Glow'], ['hard', 'Hard offset'], ['custom', 'Custom…']];
// whole drawings from the styles, kept as they are
export const BOX_BORDER_ART = [['double', 'Double gold rule'], ['lead', 'Lead came'], ['neon', 'Neon line'], ['brackets', 'Corner brackets'], ['tape', 'Taped corners'], ['vine', 'Gold vine margins'], ['briar', 'Briar stems']];
export const BOX_SHADOW_ART = [['neon', 'Neon glow'], ['candle', 'Warm candle glow'], ['sheen', 'Satin sheen'], ['lifted', 'Lifted paper'], ['cabochon', 'Poured glass']];
const BORDER_ART = BOX_BORDER_ART.map(([id]) => id), SHADOW_ART = BOX_SHADOW_ART.map(([id]) => id);

// ------------------------------------------------------------ presets ---
const sm = 'var(--lrt-shadow-sm)';
const OWN = {
    none: { border: { border: true, thick: 1, color: 'line' }, shadow: { shadow: 'none' } },
    asgard: { border: { border: false }, shadow: { shadow: 'custom', shadowCss: 'inset 0 0 46px color-mix(in srgb, var(--vr-age-deep, #5f370e) 46%, transparent), inset 0 0 0 1px color-mix(in srgb, var(--vr-age-deep, #6e4816) 40%, transparent)' } },
    moonlit: { border: { border: true, thick: 3, color: 'speaker', sides: 'avatar' }, shadow: { shadow: 'custom', shadowCss: sm } },
    tavern: { border: { border: false }, shadow: { shadow: 'custom', shadowCss: sm } },
    halcyon: { border: { border: false }, shadow: { shadow: 'none' } },
    glass: { border: { border: true, thick: 1, color: 'custom', hex: '#ffffff0f' }, shadow: { shadow: 'custom', shadowCss: '0 10px 30px rgb(0 0 0 / .22), inset 0 1px 0 rgb(255 255 255 / .05)' } },
    ink: { border: { border: true, thick: 1, color: 'edge' }, shadow: { shadow: 'none' } },
    tva: { border: { border: false }, shadow: { shadow: 'none' } },
    amber: { border: { border: true, thick: 2, color: 'edge' }, shadow: { shadow: 'custom', shadowCss: 'inset 0 0 30px rgb(0 0 0 / .45), 0 0 0 1px rgb(0 0 0 / .6)' } },
    mystic: { border: { border: true, thick: 1, color: 'edge' }, shadow: { shadow: 'custom', shadowCss: 'var(--lrt-shadow-sm), var(--my-glow)' } },
    quest: { border: { border: true, thick: 1, color: 'edge' }, shadow: { shadow: 'custom', shadowCss: '0 10px 26px rgb(0 0 0 / .3)' } },
    // 3.59: the new styles are rows only (their sheets don't draw the box)
    cathedral: { border: { border: true, thick: 1, color: 'accent', alpha: 55, inner: true, innerLine: 'solid', innerThick: 1, innerColor: 'accent', innerAlpha: 22, innerIn: 4 }, shadow: { shadow: 'custom', shadowCss: '0 14px 34px rgb(0 0 0 / .5), 0 0 28px -6px color-mix(in srgb, var(--lrt-accent2) 30%, transparent)' } },
    stream: { border: { border: false }, shadow: { shadow: 'none' } },
    arcade: { border: { border: true, thick: 3, color: 'custom', hex: '#0a0a1e' }, shadow: { shadow: 'custom', shadowCss: 'inset 3px 3px 0 rgb(255 255 255 / .12), inset -3px -3px 0 rgb(0 0 0 / .28), 5px 5px 0 rgb(0 0 0 / .45)' } },
    tome: { border: { border: true, thick: 1, color: 'text', alpha: 14 }, shadow: { shadow: 'none' } },   // 3.64: the Library's thin lilac-white line
    artdeco: { border: { border: true, thick: 1, color: 'accent', alpha: 70, inner: true, innerLine: 'solid', innerThick: 1, innerColor: 'accent', innerAlpha: 40, innerIn: 5 }, shadow: { shadow: 'custom', shadowCss: '0 12px 30px rgb(0 0 0 / .55)' } },
};
// the styles whose own sheet draws their box's border and shadow (Moonlit's edge was a class, so it is always written out)
export const LOOK_DRAWS = new Set(OWN_LOOKS.filter(l => l !== 'moonlit' && !ROW_LOOKS.includes(l)));
export const myBoxStyles = () => store().boxStyles || {};

/** A style's box as values: { border: 'values'|'look'|art, depth: 'values'|'look'|art, box } */
export function presetOf(id) {
    if (id && id.startsWith('my:')) { const m = myBoxStyles()[id.slice(3)]; if (m?.preset) return full(m.preset); }
    if (PORT_LOOKS.includes(id)) return full({ border: 'look', depth: 'look', box: {} });
    const o = OWN[id] || OWN.none;
    return full({ border: 'values', depth: 'values', box: { ...o.border, ...o.shadow } });
}
const full = o => ({ border: o.border || 'values', depth: o.depth || 'values', box: { ...BOX_DEFAULTS, ...(o.box || {}), from: '' } });

// --------------------------------------------------- reading a theme ---
const srcOf = (v, art) => v === 'look' ? 'look' : art.includes(v) ? v : 'values';
export function valuesOf(p) {
    const c = p.chat || {};
    return { border: srcOf(c.mesBorder, BORDER_ART), depth: srcOf(c.mesShadow, SHADOW_ART), box: { ...BOX_DEFAULTS, ...(p.box || {}) } };
}
export const PRESET_PATHS = ['chat.mesBorder', 'chat.mesShadow', ...Object.keys(BOX_DEFAULTS).filter(k => k !== 'from').map(k => 'box.' + k)];
export const readPath = (v, path) => path === 'chat.mesBorder' ? v.border : path === 'chat.mesShadow' ? v.depth : v.box[path.slice(4)];
export const fromOf = p => p.box?.from || p.look;
export function presetValue(p, path) { return readPath(presetOf(fromOf(p)), path); }
const same = (a, b) => (typeof a === 'number' || typeof b === 'number') ? Number(a) === Number(b) : String(a ?? '') === String(b ?? '');
// a brought-in design's own border: the rows under it rest, so they don't count as changes
function counts(v, path) {
    if (path.startsWith('box.') && !path.startsWith('box.inner')) {
        const isShadow = path.startsWith('box.shadow');
        if ((isShadow ? v.depth : v.border) !== 'values') return false;
    }
    return true;
}
export function changedPaths(p) {
    const now = valuesOf(p), pre = presetOf(fromOf(p));
    return PRESET_PATHS.filter(path => !same(readPath(now, path), readPath(pre, path)) && (counts(now, path) || counts(pre, path)));
}

// -------------------------------------------------- writing a theme ---
export function writePath(p, path, v) {
    p.chat ??= {}; p.box ??= { ...BOX_DEFAULTS };
    if (path === 'chat.mesBorder') p.chat.mesBorder = v;
    else if (path === 'chat.mesShadow') p.chat.mesShadow = v;
    else p.box[path.slice(4)] = v;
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
    p.box.from = id;
    return out;
}

// ------------------------------------------------------- migration ---
/** 3.40: the old border and depth lists as values. Run once per theme. */
export function migrateBox(p) {
    const c = p.chat || {}, look = p.look || 'asgard';
    const own = !PORT_LOOKS.includes(look);
    const pre = presetOf(own ? look : 'none');
    const box = { ...pre.box };
    const b = c.mesBorder || 'look', s = c.mesShadow || 'look';
    // the border: the plain kinds become values; a style's drawing stays
    const BORDER = {
        none: { border: false }, thin: { border: true, line: 'solid', thick: 1, color: 'line', alpha: 100, sides: 'all' },
        accent: { border: true, line: 'solid', thick: 1.5, color: 'speaker', alpha: 100, sides: 'all' },
        edge: { border: true, line: 'solid', thick: 3, color: 'speaker', alpha: 100, sides: 'avatar' },
        inked: { border: true, line: 'solid', thick: 2, color: 'text', alpha: 100, sides: 'all' },
        dashed: { border: true, line: 'dashed', thick: 1.5, color: 'text', alpha: 45, sides: 'all' },
    };
    const SHADOW = {
        none: { shadow: 'none' }, soft: { shadow: 'soft', shadowSize: 14, shadowAlpha: 30 }, strong: { shadow: 'strong', shadowSize: 15, shadowAlpha: 55 },
        glow: { shadow: 'glow', shadowSize: 18, shadowAlpha: 40, shadowColor: 'speaker' }, hard: { shadow: 'hard', shadowSize: 13, shadowAlpha: 100, shadowColor: 'text' },
    };
    let mesBorder = c.mesBorder, mesShadow = c.mesShadow;
    if (BORDER[b]) { Object.assign(box, BORDER[b]); mesBorder = 'values'; }
    else if (b === 'look') mesBorder = own ? 'values' : 'look';
    if (SHADOW[s]) { Object.assign(box, SHADOW[s]); mesShadow = 'values'; }
    else if (s === 'look') mesShadow = own ? 'values' : 'look';
    p.chat.mesBorder = mesBorder; p.chat.mesShadow = mesShadow;
    box.from = look;
    return box;
}

// ---------------------------------------------------- what applies ---
export function reasons(p, ctx) {
    const v = valuesOf(p), b = v.box;
    const noBox = ctx?.boxed === false ? 'This look has no box (Flat, Chat app and Log draw none)' : '';
    const art = v.border !== 'values' ? (v.border === 'look' ? "The style's own design draws its border" : 'The border drawing from a style is on') : '';
    const bWhy = noBox || art || (!b.border ? 'Border is off' : '');
    const custom = b.line === 'custom' ? parseLine(b.css) : null;
    const iWhy = noBox || (!b.inner ? 'Inner line is off' : '');
    const icustom = b.innerLine === 'custom' ? parseLine(b.innerCss) : null;
    const dArt = v.depth !== 'values' ? (v.depth === 'look' ? "The style's own design draws its depth" : 'The depth drawing from a style is on') : '';
    const sWhy = noBox || dArt || (b.shadow === 'none' ? 'No shadow or glow' : b.shadow === 'custom' ? 'Set by your custom shadow' : '');
    return {
        'chat.mesBorder': noBox, 'chat.mesShadow': noBox,
        'box.border': noBox || art,
        'box.line': bWhy, 'box.css': bWhy, 'box.sides': bWhy,
        'box.thick': bWhy || (custom && custom.w !== null ? 'Set by your custom border' : ''),
        'box.color': bWhy || (custom && custom.c ? 'Set by your custom border' : ''),
        'box.alpha': bWhy || (custom && custom.c ? 'Set by your custom border' : ''),
        'box.inner': noBox,
        'box.innerLine': iWhy, 'box.innerCss': iWhy, 'box.innerIn': iWhy,
        'box.innerThick': iWhy || (icustom && icustom.w !== null ? 'Set by your custom line' : ''),
        'box.innerColor': iWhy || (icustom && icustom.c ? 'Set by your custom line' : ''),
        'box.innerAlpha': iWhy || (icustom && icustom.c ? 'Set by your custom line' : ''),
        'box.shadow': noBox || dArt,
        'box.shadowCss': noBox || dArt,
        'box.shadowSize': sWhy,
        'box.shadowColor': sWhy || (['soft', 'strong'].includes(b.shadow) ? 'Soft and strong shadows are always dark' : ''),
        'box.shadowAlpha': sWhy,
    };
}
export function settle() { return ''; }
