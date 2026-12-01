// 3.41: the names above messages as plain choices, the same way as the avatar and the message box.
// The values live in p.names (font, size, weight, case, spacing, italic as before, plus a glow and an
// underline); a style is a set of them. The "Custom name style" switch is gone: the rows always apply,
// and only what differs from the style's own sheet is written out, so untouched names look as before.
// A brought-in style's name design (p.pieces.names) still draws its own and rests these.

import { PORT_LOOKS } from './ports.js';
import { store } from './store.js';

export const NAMES_VALUES = {
    font: '', size: 1, weight: '600', case: 'none', spacing: 0, italic: false,
    glow: 'none', glowColor: 'accent', glowHex: '', glowAlpha: 70, glowSize: 8, glowCss: '0 0 8px #f3c46b',
    ul: 'none', ulThick: 1, ulColor: 'accent', ulHex: '', ulAlpha: 60,
};
export const NAME_GLOWS = [['none', 'None'], ['soft', 'Soft glow'], ['strong', 'Strong glow'], ['shadow', 'Drop shadow'], ['custom', 'Custom…']];
export const NAME_ULS = [['none', 'None'], ['solid', 'Line'], ['double', 'Double'], ['dotted', 'Dotted'], ['dashed', 'Dashed'], ['wavy', 'Wavy']];
const KEYS = Object.keys(NAMES_VALUES);

// each style's own names (what its sheet draws)
const OWN = {
    none: { size: 1, weight: '600' },
    asgard: { size: 1.35, weight: '700', case: 'uppercase', spacing: .14 },
    moonlit: { size: .82, weight: '700', case: 'uppercase', spacing: .1 },
    tavern: { size: .95, weight: '600' },
    halcyon: { size: 1.04, weight: '700', case: 'uppercase', spacing: .14 },
    glass: { size: 1.02, weight: '600', spacing: .01 },
    ink: { size: 1.08, weight: '700', spacing: .01 },
    tva: { size: 1.02, weight: '700', case: 'uppercase', spacing: .18, glow: 'custom', glowCss: 'var(--tva-glow)' },
    amber: { size: 1.55, weight: '400', case: 'uppercase', spacing: .04, glow: 'custom', glowCss: 'var(--amb-glow)' },
    mystic: { size: 1.05, weight: '700', spacing: .12 },
    quest: { size: 1.18, weight: '700', spacing: .01 },
    // 3.59 (rows only: written out, not drawn by a sheet)
    cathedral: { size: 1.12, weight: '700', spacing: .05, glow: 'soft', glowColor: 'accent', glowAlpha: 35, glowSize: 10 },
    stream: { size: .98, weight: '700', case: 'uppercase', spacing: .14, glow: 'soft', glowColor: 'accent', glowAlpha: 75, glowSize: 8 },
    arcade: { size: .78, weight: '400', spacing: .04 },
    artdeco: { size: 1.12, weight: '400', case: 'uppercase', spacing: .18 },
    tome: { size: 1.3, weight: '600', spacing: .01 },   // 3.64: Cormorant Garamond runs small
};
export const myNameStyles = () => store().nameStyles || {};
export function presetOf(id) {
    if (id && id.startsWith('my:')) { const m = myNameStyles()[id.slice(3)]; if (m?.preset) return { design: m.preset.design || 'ygg', names: { ...NAMES_VALUES, ...m.preset.names } }; }
    if (PORT_LOOKS.includes(id)) return { design: 'look', names: { ...NAMES_VALUES } };
    return { design: 'ygg', names: { ...NAMES_VALUES, ...(OWN[id] || OWN.none) } };
}
/** What the style's own sheet draws, for the look in use */
export const lookNames = look => ({ ...NAMES_VALUES, ...(OWN[look] || OWN.none) });

export const fromOf = p => p.names?.from || p.look;
export const valuesOf = p => ({ design: p.pieces?.names === 'look' || !p.pieces?.names ? (PORT_LOOKS.includes(p.look) ? 'look' : 'ygg') : p.pieces.names, names: { ...NAMES_VALUES, ...pick(p.names) } });
const pick = n => Object.fromEntries(KEYS.filter(k => n && k in n).map(k => [k, n[k]]));
export const PRESET_PATHS = KEYS.map(k => 'names.' + k);
export const readPath = (v, path) => v.names[path.slice(6)];
const same = (a, b) => (typeof a === 'number' || typeof b === 'number') ? Number(a) === Number(b) : String(a ?? '') === String(b ?? '');
export const presetValue = (p, path) => readPath(presetOf(fromOf(p)), path);
export function changedPaths(p) {
    const now = valuesOf(p), pre = presetOf(fromOf(p));
    return PRESET_PATHS.filter(path => !same(readPath(now, path), readPath(pre, path)));
}
export function writePath(p, path, v) { p.names ??= {}; p.names[path.slice(6)] = v; }
export function startFrom(p, id, keep) {
    const mine = keep ? new Set(changedPaths(p)) : new Set();
    const pre = presetOf(id), out = [];
    for (const path of PRESET_PATHS) {
        if (mine.has(path)) continue;
        const v = readPath(pre, path);
        if (!same(v, readPath(valuesOf(p), path))) out.push(path);
        writePath(p, path, v);
    }
    p.names.from = id;
    return out;
}
/** 3.41: once per theme. With "Custom name style" off the style drew the names, so the rows take the style's values. */
export function migrateNames(p) {
    const n = p.names || {};
    const look = PORT_LOOKS.includes(p.look) ? 'none' : (p.look || 'asgard');
    const base = lookNames(look);
    const out = { ...n };
    if (!n.on) for (const k of ['font', 'size', 'weight', 'case', 'spacing', 'italic']) out[k] = base[k];
    for (const k of KEYS) if (!(k in out)) out[k] = base[k];
    out.from = p.look || 'asgard';
    out.v = 2;
    delete out.on;
    return out;
}
export function reasons(p, pieceOf) {
    const n = valuesOf(p).names;
    const fam = pieceOf && pieceOf(p, 'names') !== 'ygg' ? "A brought-in style's name design draws the names (Characters → Details)" : '';
    const r = {};
    for (const k of KEYS) r['names.' + k] = fam;
    const gWhy = fam || (n.glow === 'none' ? 'No glow' : n.glow === 'custom' ? 'Set by your custom glow' : '');
    for (const k of ['glowColor', 'glowAlpha', 'glowSize']) r['names.' + k] = gWhy;
    if (!fam && n.glow === 'shadow') r['names.glowColor'] = 'A drop shadow is always dark';
    const uWhy = fam || (n.ul === 'none' ? 'No underline' : '');
    for (const k of ['ulThick', 'ulColor', 'ulAlpha']) r['names.' + k] = uWhy;
    return r;
}
