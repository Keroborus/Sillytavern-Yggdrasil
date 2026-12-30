// 3.39: the avatar as plain choices. Every part of it is its own value (shape, border, inner border,
// a second ring, glow…), and a style is only a set of those values that fills the rows in. A theme
// keeps the values and the style they started from (p.av.from), so the window can mark what you
// changed, put one row back, or start again from another style while keeping your changes.
//
// Where the values live:
//   p.chat.avatar, p.chat.shape, p.chat.avRadius   kind, shape, rounding (as before)
//   p.pieces.avatar                                 a frame from a brought-in style (its design)
//   p.chat.avFrame = 'ornate'                       Parchment's filigree frame
//   p.av                                            everything else below (AV_DEFAULTS)

import { listable } from './picks.js';   // 3.80
import { ROW_LOOKS, OWN_LOOKS } from './defaults.js';
import { PORT_LOOKS } from './ports.js';
import { isFamily, optionLabel } from './registry.js';
import { store } from './store.js';

export const AV_DEFAULTS = {
    from: '',
    // the border round the picture
    border: false, line: 'solid', thick: 2, color: 'accent', hex: '', alpha: 100, gap: 0, css: '3px solid #000000',
    // a line inside the picture
    inner: false, innerLine: 'solid', innerThick: 1, innerColor: 'accent', innerHex: '', innerAlpha: 60, innerIn: 4, innerCss: '1px solid #ffffff',
    // a second, outer ring
    ring2: false, ring2Line: 'solid', ring2Thick: 1, ring2Color: 'line', ring2Hex: '', ring2Alpha: 100, ring2Gap: 2, ring2Css: '1px dashed #ffffff',
    // light or shadow round it
    glow: 'none', glowColor: 'accent', glowHex: '', glowAlpha: 85, glowSize: 14, glowCss: '0 0 12px 2px #f3c46b',
};

export const AV_LINES = [['solid', 'Solid'], ['double', 'Double'], ['dashed', 'Dashed'], ['dotted', 'Dotted'], ['groove', 'Groove'], ['ridge', 'Ridge'], ['gradient', 'Gradient'], ['custom', 'Custom…']];
export const AV_LINES_PLAIN = AV_LINES.filter(([id]) => id !== 'gradient');
export const AV_COLORS = [['accent', 'Accent'], ['warm', 'Warm accent'], ['accent2', 'Second accent'], ['text', 'Text'], ['line', 'Line'], ['speaker', 'Speaker'], ['custom', 'Your own']];
export const AV_GLOWS = [['none', 'None'], ['soft', 'Soft glow'], ['strong', 'Strong glow'], ['drop', 'Drop shadow'], ['hard', 'Hard shadow'], ['custom', 'Custom…']];
export const AV_KINDS = [['picture', 'Picture'], ['portrait', 'Portrait'], ['panel', 'Panel'], ['letter', 'Letter'], ['none', 'None']];   // 3.86: Panel
export const CUT_SHAPES = ['angled', 'hex', 'diamond', 'shield', 'octagon', 'pentagon', 'star', 'tilted', 'gothic'];   // 3.53: octagon, pentagon, star, tilted
const LINE_IDS = AV_LINES.map(([id]) => id);
const CSS_LINES = ['solid', 'double', 'dashed', 'dotted', 'groove', 'ridge', 'inset', 'outset'];

// ------------------------------------------------------------ presets ---
// the old outline choices, as values (3.7–3.38: Avatar → Outline)
const RING = {
    line: { border: true, thick: 1, color: 'accent', alpha: 60 },
    strong: { border: true, thick: 2, color: 'line', alpha: 100 },
    ring: { border: true, thick: 1, color: 'accent', alpha: 55, gap: 2, glow: 'drop', glowSize: 16, glowAlpha: 40 },
    hair: { border: true, thick: 1, color: 'text', alpha: 22 },
    edge: { border: true, thick: 1, color: 'accent', alpha: 30 },
    shadow: { glow: 'drop', glowSize: 18, glowAlpha: 35 },
};
const ring = id => ({ line: 'solid', gap: 0, ...(RING[id] || {}) });
// what each of Yggdrasil's styles gave the avatar
const OWN = {
    none: { kind: 'picture', shape: 'circle', av: {} },
    asgard: { kind: 'portrait', shape: 'square', frame: 'ornate', av: {} },
    moonlit: { kind: 'picture', shape: 'circle', av: ring('strong') },
    tavern: { kind: 'picture', shape: 'circle', av: ring('strong') },
    halcyon: { kind: 'picture', shape: 'angled', av: ring('edge') },
    glass: { kind: 'picture', shape: 'rounded', radius: 16, av: ring('strong') },
    ink: { kind: 'picture', shape: 'circle', av: ring('hair') },
    tva: { kind: 'picture', shape: 'rounded', radius: 6, av: ring('line') },
    amber: { kind: 'picture', shape: 'rounded', radius: 12, av: ring('line') },
    // 3.10: Mystic's dashed rune ring and Fantasy Quest's gold ring were drawn by the style itself
    mystic: { kind: 'picture', shape: 'circle', av: { ...ring('ring'), ring2: true, ring2Line: 'dashed', ring2Thick: 1, ring2Color: 'accent', ring2Alpha: 48, ring2Gap: 2 } },
    quest: { kind: 'picture', shape: 'circle', av: { border: true, line: 'solid', thick: 2.5, color: 'accent', alpha: 100, gap: 1 } },
    // 3.59
    cathedral: { kind: 'picture', shape: 'gothic', av: { border: true, line: 'solid', thick: 1.5, color: 'accent', alpha: 90, gap: 0, glow: 'drop', glowSize: 14, glowAlpha: 30 } },
    stream: { kind: 'picture', shape: 'hex', av: { border: true, line: 'solid', thick: 2, color: 'accent', alpha: 100, gap: 0, glow: 'drop', glowSize: 14, glowAlpha: 70 } },
    arcade: { kind: 'picture', shape: 'square', av: { border: true, line: 'solid', thick: 3, color: 'text', alpha: 100, gap: 0 } },
    tome: { kind: 'picture', shape: 'circle', av: { border: true, line: 'solid', thick: 1, color: 'accent', alpha: 55, gap: 0 } },   // 3.64
    artdeco: { kind: 'picture', shape: 'octagon', av: { border: true, line: 'solid', thick: 1.5, color: 'accent', alpha: 100, gap: 0, ring2: true, ring2Line: 'solid', ring2Thick: 1, ring2Color: 'accent', ring2Alpha: 55, ring2Gap: 4 } },
};

/** Your own saved avatar styles: { id: { name, preset } } */
export const myStyles = () => store().avStyles || {};

/** A style's avatar as the full set of values: { kind, shape, radius, frame, av } */
export function presetOf(id) {
    if (id && id.startsWith('my:')) {
        const m = myStyles()[id.slice(3)];
        if (m?.preset) return fullPreset(m.preset);
    }
    // 3.84.6: a brought-in frame keeps its own shape (the taped and clipped prints are square, not circles)
    if (PORT_LOOKS.includes(id)) return fullPreset({ kind: 'picture', shape: isFamily('avatar', id) ? 'own' : 'circle', frame: isFamily('avatar', id) ? id : '', av: {} });
    return fullPreset(OWN[id] || OWN.none);
}
const fullPreset = o => ({ kind: o.kind || 'picture', shape: o.shape || 'circle', radius: o.radius ?? 12, frame: o.frame || '', av: { ...AV_DEFAULTS, ...(o.av || {}), from: '' } });

/** The styles you can start from: [[id, label]] (Plain, Yggdrasil's, the brought-in ones, yours) */
export function presetChoices(lookName) {
    const mine = Object.entries(listable(myStyles())).map(([id, m]) => ['my:' + id, m.name || 'My style']);
    return [['none', 'Plain'], ...OWN_LOOKS.map(id => [id, lookName(id)]), ...PORT_LOOKS.map(id => [id, lookName(id)]), ...mine];
}

// --------------------------------------------------- reading a theme ---
/** The frame a theme uses: '' (none), 'ornate' (Parchment's) or a brought-in style's id */
export function frameOf(p, pieceOf) {
    const d = pieceOf(p, 'avatar');
    if (isFamily('avatar', d)) return d;
    return p.chat?.avFrame === 'ornate' ? 'ornate' : '';
}
const kindOf = p => { const k = p.chat?.avatar; return k === 'own' || k === 'tall' ? (k === 'tall' ? 'portrait' : 'picture') : (['picture', 'portrait', 'panel', 'letter', 'none'].includes(k) ? k : 'picture'); };
/** The theme's values in the shape a preset has */
export function valuesOf(p, pieceOf) {
    return { kind: kindOf(p), shape: p.chat?.shape || 'circle', radius: Number(p.chat?.avRadius ?? 12), frame: frameOf(p, pieceOf), av: { ...AV_DEFAULTS, ...(p.av || {}) } };
}
// every value a preset sets, by the path the window binds it to
export const PRESET_PATHS = ['chat.avatar', 'chat.shape', 'chat.avRadius', '$frame', ...Object.keys(AV_DEFAULTS).filter(k => k !== 'from').map(k => 'av.' + k)];
export const readPath = (v, path) => path === 'chat.avatar' ? v.kind : path === 'chat.shape' ? v.shape : path === 'chat.avRadius' ? v.radius : path === '$frame' ? v.frame : v.av[path.slice(3)];
/** A row's value in the style the theme started from */
export function presetValue(p, path) {
    const pre = presetOf(p.av?.from || p.look);
    if (path === 'chat.avatar' && kindOf(p) === pre.kind) return p.chat?.avatar;   // 'own' and 'picture' are the same row
    return readPath(pre, path);
}
const same = (a, b) => (typeof a === 'number' || typeof b === 'number') ? Number(a) === Number(b) : String(a ?? '') === String(b ?? '');
/** The rows changed from the style the theme started from: [path] */
export function changedPaths(p, pieceOf) {
    const now = valuesOf(p, pieceOf), pre = presetOf(p.av?.from || p.look);
    return PRESET_PATHS.filter(path => !same(readPath(now, path), readPath(pre, path)));
}

// -------------------------------------------------- writing a theme ---
/** Put one value into the theme */
export function writePath(p, path, v) {
    p.chat ??= {}; p.av ??= { ...AV_DEFAULTS };
    if (path === 'chat.avatar') {
        // a brought-in style's frame is drawn on the picture; keep 'own' for it so nothing else moves
        p.chat.avatar = v === 'picture' && p.chat.avatar === 'own' ? 'own' : v;
    } else if (path === 'chat.shape') p.chat.shape = v;
    else if (path === 'chat.avRadius') p.chat.avRadius = Number(v);
    else if (path === '$frame') setFrame(p, v);
    else p.av[path.slice(3)] = v;
}
/** A frame from a style: '' none, 'ornate' Parchment's, or a brought-in style's design */
export function setFrame(p, v) {
    p.pieces ??= {}; p.chat ??= {};
    if (isFamily('avatar', v)) {
        p.pieces.avatar = v;
        p.chat.shape = 'own';   // 3.53: start from the frame's own shape
        if (p.chat.avFrame === 'ornate') p.chat.avFrame = 'none';
        // 3.53: a frame now goes with any kind (picture, portrait, letter); only the style's own picture is swapped
        if (p.chat.avatar === 'own') p.chat.avatar = 'picture';
    } else {
        p.pieces.avatar = OWN_LOOKS.includes(p.look) ? 'look' : 'ygg';
        p.chat.avFrame = v === 'ornate' ? 'ornate' : 'none';
        if (p.chat.shape === 'own') p.chat.shape = 'circle';
        if (p.chat.avatar === 'own') p.chat.avatar = 'picture';
    }
    // 3.84.6: a brought-in frame's hover (the comic burst, the briar and rose…) and print treatment (the
    // typewriter's greyscale) are pieces of their own: they come and go with the frame
    for (const k of ['avhover', 'avtreat']) {
        if (isFamily(k, v)) p.pieces[k] = v;
        else if (isFamily(k, p.pieces[k])) p.pieces[k] = 'none';
    }
}
/** Start the avatar from a style. keep: rows you changed stay as they are. Returns the paths it changed */
export function startFrom(p, id, keep, pieceOf) {
    const mine = keep ? new Set(changedPaths(p, pieceOf)) : new Set();
    const pre = presetOf(id), out = [];
    // the frame first: it can switch the kind
    for (const path of ['$frame', ...PRESET_PATHS.filter(x => x !== '$frame')]) {
        if (mine.has(path)) continue;
        const v = readPath(pre, path), was = readPath(valuesOf(p, pieceOf), path);
        if (!same(v, was)) out.push(path);
        writePath(p, path, v);
    }
    p.av.from = id;
    return out;
}

// ------------------------------------------------------- migration ---
/** 3.39: the old outline, frame and glow settings (and a style's own ring) as values. Run once per theme. */
export function migrateAv(p) {
    const c = p.chat || {};
    const area = p.pieces?.avatar === 'none' ? 'none' : OWN_LOOKS.includes(p.pieces?.avatar) ? p.pieces.avatar : OWN_LOOKS.includes(p.look) ? p.look : 'none';
    const av = { ...AV_DEFAULTS };
    const ringId = c.noAvatarBorder ? 'none' : c.avRing;
    Object.assign(av, ring(ringId));
    // the outline was only drawn round a picture or a letter, never a portrait
    if (!RING[ringId] || c.avatar === 'portrait' || c.avatar === 'tall') { av.border = false; if (RING[ringId]?.glow) av.glow = 'none'; }
    // the style's own ring went over the outline
    if (area === 'quest') Object.assign(av, OWN.quest.av);
    if (area === 'mystic') Object.assign(av, OWN.mystic.av);
    if (ROW_LOOKS.includes(area)) Object.assign(av, OWN[area].av);   // 3.59
    // a frame inset into the picture
    const inset = c.avatar === 'portrait' || c.avatar === 'tall' ? 6 : 3;
    if (c.avFrame === 'line') Object.assign(av, { inner: true, innerLine: 'solid', innerThick: 1, innerColor: 'accent', innerAlpha: 60, innerIn: inset });
    if (c.avFrame === 'double') Object.assign(av, { inner: true, innerLine: 'double', innerThick: 3, innerColor: 'accent', innerAlpha: 60, innerIn: inset - 1 });
    // the glow behind it
    if (c.avGlow) Object.assign(av, { glow: 'soft', glowSize: 14, glowAlpha: 85, glowColor: c.avGlowColor ? 'custom' : 'speaker', glowHex: c.avGlowColor || '' });
    av.from = p.look || 'asgard';
    return av;
}

// ----------------------------------------------------- custom fields ---
/** "3px solid #000" (any order): { w, st, c, err } */
export function parseLine(text) {
    const out = { w: null, st: null, c: null, err: '' };
    for (const t of String(text || '').trim().split(/\s+/)) {
        if (!t) continue;
        const tl = t.toLowerCase();
        if (/^\d*\.?\d+(px)?$/.test(tl)) out.w = parseFloat(tl);
        else if (CSS_LINES.includes(tl)) out.st = tl;
        else if (tl.startsWith('#')) {
            if (/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(tl)) out.c = tl;
            else { out.err = `${t} isn't a colour: it needs 3, 4, 6 or 8 digits after #`; break; }
        } else if (globalThis.CSS?.supports?.('color', tl)) out.c = tl;
        else { out.err = `Didn't understand "${t}"`; break; }
    }
    if (!out.err && out.w !== null && (out.w < 0 || out.w > 40)) out.err = 'Keep the thickness between 0 and 40 px';
    return out;
}
/** A custom glow: a box-shadow the browser accepts (no url(), no ;) */
export function parseShadow(text) {
    const t = String(text || '').trim();
    if (!t) return { ok: false, err: 'Type a shadow, like 0 0 12px 2px #f3c46b' };
    if (/[;{}<>]|url\(/i.test(t)) return { ok: false, err: 'Only a shadow: no ; { } or url()' };
    if (globalThis.CSS?.supports && !CSS.supports('box-shadow', t)) return { ok: false, err: "That isn't a shadow the browser can draw" };
    return { ok: true, value: t };
}
/** What a custom field reads as, in words */
export function parseNote(kind, text) {
    if (kind === 'shadow') { const r = parseShadow(text); return r.ok ? { ok: true, text: 'Drawn as typed' } : { ok: false, text: r.err }; }
    const r = parseLine(text);
    if (r.err) return { ok: false, text: r.err };
    return { ok: true, text: 'Read as: ' + [r.w !== null ? r.w + ' px' : 'thickness from the row below', r.st || 'solid', r.c || 'colour from the row below'].join(' · ') };
}

// ---------------------------------------------------- what applies ---
/** Why each row can't be used now ('' when it can), by path */
export function reasons(p, pieceOf, aroundOf) {
    const v = valuesOf(p, pieceOf), a = v.av, k = v.kind;
    const none = k === 'none', portrait = k === 'portrait', fam = isFamily('avatar', v.frame);
    const cut = !portrait && CUT_SHAPES.includes(v.shape);
    const NA = 'No avatar is shown';
    // 3.53: your own rows draw on top of a style's frame, so nothing rests for it
    const famWhy = '';
    const ornWhy = v.frame === 'ornate' ? 'Parchment\'s frame draws its own lines' : '';
    const bWhy = ornWhy || (!a.border ? 'Border is off' : '');
    const innerOff = fam && k === 'own' ? 'The style\'s frame draws inside the picture itself' : cut ? 'Not with cut shapes' : v.frame === 'ornate' ? 'Parchment\'s frame already has inner lines' : '';
    const iWhy = innerOff || (!a.inner ? 'Inner border is off' : '');
    const own = (onWhy, more = '') => none ? NA : famWhy || onWhy || more;
    const custom = a.line === 'custom' ? parseLine(a.css) : null;
    const icustom = a.innerLine === 'custom' ? parseLine(a.innerCss) : null;
    const around = aroundOf?.(p);
    const r = {
        'chat.shape': none ? NA : portrait ? 'A portrait is always a tall card' : (v.shape === 'own' && !fam ? 'Pick a shape: there is no frame to take one from' : ''),
        'chat.avRadius': none ? NA : famWhy || (portrait ? 'Set the portrait\'s corners below' : !['rounded', 'tall'].includes(v.shape) ? (v.shape === 'circle' ? 'A circle has no corners' : v.shape === 'square' ? 'Square keeps sharp corners (pick Rounded square)' : 'Cut shapes have no corners to round') : ''),
        '$frame': none ? NA : portrait && fam ? 'A style\'s frame is drawn for a small picture, so it rests on a portrait' : '',
        'av.border': own(ornWhy),
        'av.line': own(bWhy),
        'av.css': own(bWhy),
        'av.thick': own(bWhy || (custom && custom.w !== null ? 'Set by your custom border' : '')),
        'av.color': own(bWhy || (custom && custom.c ? 'Set by your custom border' : '')),
        'av.alpha': own(bWhy || (custom && custom.c ? 'Set by your custom border' : '')),
        'av.gap': own(bWhy || (portrait ? 'A portrait\'s border sits on its edge' : cut ? 'Cut shapes sit flush against their border' : '')),
        'av.inner': own(innerOff),
        'av.innerLine': own(iWhy),
        'av.innerCss': own(iWhy),
        'av.innerThick': own(iWhy || (icustom && icustom.w !== null ? 'Set by your custom line' : '')),
        'av.innerColor': own(iWhy || (icustom && icustom.c ? 'Set by your custom line' : '')),
        'av.innerAlpha': own(iWhy || (icustom && icustom.c ? 'Set by your custom line' : '')),
        'av.innerIn': own(iWhy),
        'av.ring2': own(portrait ? 'A portrait fills its column: no room outside it' : cut ? 'Not with cut shapes' : a.border && a.line === 'gradient' ? 'Not with a gradient border' : ''),
        'av.glow': own(['mat', 'halo', 'ring'].includes(around) ? 'Avatar extras → Around it already draws round the picture' : ''),
    };
    for (const k2 of ['ring2Line', 'ring2Thick', 'ring2Color', 'ring2Alpha', 'ring2Gap', 'ring2Css']) r['av.' + k2] = r['av.ring2'] || (!a.ring2 ? 'Second ring is off' : '');
    for (const k2 of ['glowColor', 'glowAlpha', 'glowSize']) r['av.' + k2] = r['av.glow'] || (a.glow === 'none' ? 'No glow or shadow' : a.glow === 'custom' ? 'Set by your custom shadow' : '');
    if (a.glow === 'drop' && !r['av.glowColor']) r['av.glowColor'] = 'A drop shadow is always dark';
    r['av.glowCss'] = r['av.glow'];
    return r;
}
/** Make the values fit each other after one changed; returns a sentence saying what moved, or '' */
export function settle(p, path, pieceOf) {
    const v = valuesOf(p, pieceOf), a = p.av;
    const cut = v.kind !== 'portrait' && CUT_SHAPES.includes(v.shape);
    if (cut && a.border && !['solid', 'custom'].includes(a.line)) { a.line = 'solid'; return 'Border line set to Solid: cut shapes take a solid border.'; }
    if (v.kind === 'portrait' && a.border && a.line === 'gradient') { a.line = 'solid'; return 'Border line set to Solid: a portrait can\'t take a gradient border.'; }
    if (path === 'av.line' && a.line === 'gradient' && a.ring2) { a.ring2 = false; return 'Second ring turned off: it can\'t go with a gradient border.'; }
    if (!LINE_IDS.includes(a.line)) a.line = 'solid';
    return '';
}
/** The lines a border can take now: [[id, label, blocked]] */
export function lineChoices(p, pieceOf) {
    const v = valuesOf(p, pieceOf);
    const cut = v.kind !== 'portrait' && CUT_SHAPES.includes(v.shape);
    return AV_LINES.map(([id, l]) => [id, l, (cut && !['solid', 'custom'].includes(id)) || (v.kind === 'portrait' && id === 'gradient')]);
}
