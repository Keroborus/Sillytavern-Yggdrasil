// 3.40: the message box as plain choices, the same way as the avatar (src/settings/avatar.js).
// Its border, an inner line and its shadow or glow are values; a style is a set of them. The boxes'
// shapes (card, bubble…), surfaces and paper edges stay lists: they are whole drawings.
//
// Where the values live:
//   p.box                 the values below (BOX_DEFAULTS)
//   p.chat.mesBorder      'values' (the rows), 'look' (a brought-in design's own border), or a style's border drawing
//   p.chat.mesShadow      'values', 'look', or a style's depth drawing

import { CORNER_DEFAULT, OWN_LOOKS, ROW_LOOKS } from './defaults.js';
import { ONBOX_DEFAULTS } from './onbox.js';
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
    // 3.86.1: space where: above and below the text (-1: three quarters of the space inside), and a picture
    // inside the box from the box's side and from its top and bottom (-1: the same as the text; 0: flush)
    padY: -1, avPadX: -1, avPadY: -1,
    // 3.86.3: p.box.padSides { mode: 'own' | 'set', t, r, b, l, link }: the text's space side by side. Kept out of
    // these defaults (an object here would be shared by every theme that copies them)
    // 3.81: the box's fill: 'own' (the look's colour and surface) or 'none' (no fill: text on the background)
    fill: 'own',
    // 3.79: over a brought-in design's own border (its line kept): colour ('' its own) and thickness (-1 its own)
    dEdge: '', dThick: -1,
};
export const BOX_LINES = [['solid', 'Solid'], ['double', 'Double'], ['dashed', 'Dashed'], ['dotted', 'Dotted'], ['groove', 'Groove'], ['ridge', 'Ridge'], ['custom', 'Custom…']];
export const BOX_COLORS = [['edge', "The style's edge"], ['accent', 'Accent'], ['warm', 'Warm accent'], ['accent2', 'Second accent'], ['text', 'Text'], ['line', 'Line'], ['speaker', 'Speaker'], ['quote', 'Dialogue colour'], ['custom', 'Your own']];
export const BOX_SIDES = [['all', 'All round'], ['avatar', "The avatar's side"], ['tb', 'Top and bottom'], ['bottom', 'Bottom only']];
export const BOX_SHADOWS = [['none', 'None'], ['soft', 'Soft shadow'], ['strong', 'Strong shadow'], ['glow', 'Glow'], ['hard', 'Hard offset'], ['custom', 'Custom…']];
// whole drawings from the styles, kept as they are
export const BOX_BORDER_ART = [['double', 'Double gold rule'], ['lead', 'Lead came'], ['neon', 'Neon line'], ['brackets', 'Corner brackets'], ['tape', 'Taped corners'], ['vine', 'Gold vine margins'], ['briar', 'Briar stems']];
export const BOX_SHADOW_ART = [['neon', 'Neon glow'], ['candle', 'Warm candle glow'], ['sheen', 'Satin sheen'], ['lifted', 'Lifted paper'], ['cabochon', 'Poured glass']];
const BORDER_ART = BOX_BORDER_ART.map(([id]) => id), SHADOW_ART = BOX_SHADOW_ART.map(([id]) => id);

// ------------------------------------------------------------ presets ---
// 3.81 (choices first, stage 2): a message box style is the whole box: its look (card, bubble…),
// surface, paper edge, which side yours sit on, corners and outline shape, as well as the rows.
// 'look' (and the defaults) mean the theme's own, so the looks' own styles change nothing.
const MSG_DEFAULTS = { style: 'look', surface: 'look', edge: 'look', side: 'look', corner: '', mirror: true };
const SHAPE_KEYS = ['shape', 'shapeDepth', 'shapeLine', 'shapeColor', 'shapeHex', 'shapeWidth', 'shapeGlow'];
const SHAPE_DEFAULTS = Object.fromEntries(SHAPE_KEYS.map(k => [k, ONBOX_DEFAULTS[k]]));
/** Corners as one comparable string (key order fixed) */
export const cornerKey = o => { const c = { ...CORNER_DEFAULT, ...(o || {}) }; return JSON.stringify({ mode: c.mode, tl: Number(c.tl), tr: Number(c.tr), br: Number(c.br), bl: Number(c.bl), link: !!c.link, cut: !!c.cut }); };
MSG_DEFAULTS.corner = cornerKey(CORNER_DEFAULT);
const corner = (tl, tr, br, bl, cut = false) => cornerKey({ mode: 'custom', tl, tr, br, bl, link: new Set([tl, tr, br, bl]).size === 1, cut });
/** 3.81: message box styles of their own (not a look's), built in. [id, name, description] */
export const BOX_STYLES = [
    ['frosted', 'Frosted glass', 'See-through glass over the background: no border, big corners, room to breathe'],
    ['bubbles', 'Chat bubbles', 'Bubbles as wide as their text, yours on the right, a tail corner by the avatar'],
    ['moonline', 'Moonlit line', 'No box: the text on the background, with a line of light down the avatar\'s side'],
    ['page', 'Open page', 'A page with a thin gilt edge and a second line inset, square-ish corners'],
];
const STYLE_PRESETS = {
    frosted: { msg: { style: 'card', surface: 'glass', corner: corner(22, 22, 22, 22) },
        box: { border: false, shadow: 'custom', shadowCss: '0 20px 50px rgb(0 0 0 / .35)' } },
    bubbles: { msg: { style: 'bubble', side: 'right', corner: corner(20, 20, 20, 6), mirror: true },
        box: { border: false, shadow: 'none' } },
    moonline: { msg: { style: 'card', surface: 'solid', corner: corner(0, 0, 0, 0) },
        box: { fill: 'none', border: true, line: 'solid', thick: 2, color: 'quote', alpha: 75, sides: 'avatar', shadow: 'none' } },
    page: { msg: { style: 'card', surface: 'solid', corner: corner(4, 4, 4, 4) },
        box: { border: true, line: 'solid', thick: 1, color: 'accent', alpha: 35, inner: true, innerLine: 'solid', innerThick: 1, innerColor: 'accent2', innerAlpha: 25, innerIn: 5, shadow: 'none' } },
};
export const isBoxStyle = id => !!STYLE_PRESETS[id];
/** 3.81: the box a look's starter theme picks, where it's one of the box styles above */
export const STARTER_BOX = { glass: 'frosted', tavern: 'bubbles', moonlit: 'moonline', tome: 'page' };
export const starterBox = look => STARTER_BOX[look] || look;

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
// 3.79: the brought-in designs whose box border is a plain line, so its colour and thickness can change
export const LINE_DESIGNS = ['comic', 'cyberdeck', 'aphelion'];
export const LOOK_DRAWS = new Set(OWN_LOOKS.filter(l => l !== 'moonlit' && !ROW_LOOKS.includes(l)));
export const myBoxStyles = () => store().boxStyles || {};

/** A style's box as values: { border: 'values'|'look'|art, depth: 'values'|'look'|art, box } */
export function presetOf(id) {
    if (id && id.startsWith('my:')) { const m = myBoxStyles()[id.slice(3)]; if (m?.preset) return full(m.preset); }
    if (PORT_LOOKS.includes(id)) return full({ border: 'look', depth: 'look', box: {} });
    if (STYLE_PRESETS[id]) return full({ border: 'values', depth: 'values', ...STYLE_PRESETS[id] });
    const o = OWN[id] || OWN.none;
    return full({ border: 'values', depth: 'values', box: { ...o.border, ...o.shadow } });
}
const full = o => ({ border: o.border || 'values', depth: o.depth || 'values', box: { ...BOX_DEFAULTS, ...(o.box || {}), from: '' }, msg: { ...MSG_DEFAULTS, ...(o.msg || {}) }, shape: { ...SHAPE_DEFAULTS, ...(o.shape || {}) } });

// --------------------------------------------------- reading a theme ---
const srcOf = (v, art) => v === 'look' ? 'look' : art.includes(v) ? v : 'values';
export function valuesOf(p) {
    const c = p.chat || {};
    const ob = p.onbox || {};
    return {
        border: srcOf(c.mesBorder, BORDER_ART), depth: srcOf(c.mesShadow, SHADOW_ART), box: { ...BOX_DEFAULTS, ...(p.box || {}) },
        msg: { style: c.style || 'look', surface: c.mesSurface || 'look', edge: c.mesEdge || 'look', side: c.userSide || 'look', corner: cornerKey(c.mesCorner), mirror: c.cornerMirror !== false },
        shape: Object.fromEntries(SHAPE_KEYS.map(k => [k, ob[k] ?? SHAPE_DEFAULTS[k]])),
    };
}
// 3.81: the box's look, surface, edge, side and corners, and its outline shape
const MSG_PATHS = { 'chat.style': 'style', 'chat.mesSurface': 'surface', 'chat.mesEdge': 'edge', 'chat.userSide': 'side', 'chat.mesCorner': 'corner', 'chat.cornerMirror': 'mirror' };
export const PRESET_PATHS = ['chat.mesBorder', 'chat.mesShadow', ...Object.keys(MSG_PATHS), ...SHAPE_KEYS.map(k => 'onbox.' + k), ...Object.keys(BOX_DEFAULTS).filter(k => k !== 'from').map(k => 'box.' + k)];
export const readPath = (v, path) => path === 'chat.mesBorder' ? v.border : path === 'chat.mesShadow' ? v.depth
    : MSG_PATHS[path] ? v.msg?.[MSG_PATHS[path]] : path.startsWith('onbox.') ? v.shape?.[path.slice(6)] : v.box[path.slice(4)];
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
    else if (path === 'chat.mesCorner') { try { p.chat.mesCorner = { ...CORNER_DEFAULT, ...JSON.parse(v) }; } catch { p.chat.mesCorner = { ...CORNER_DEFAULT }; } }
    else if (path === 'chat.cornerMirror') p.chat.cornerMirror = v !== false;
    else if (MSG_PATHS[path]) p.chat[path.slice(5)] = v;
    else if (path.startsWith('onbox.')) { p.onbox ??= {}; p.onbox[path.slice(6)] = v; }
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
        'box.dEdge': '', 'box.dThick': '',
    };
}
export function settle() { return ''; }
