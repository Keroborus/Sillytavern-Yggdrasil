// 3.80 (choices first, stage 1): a theme is one pick per part.
//
// Each part that is rows of values (avatar, message box, names, typing box, panels, page and rail)
// keeps its styles: the built-in ones (a look's id, 'none' for plain) and your own ('my:<id>', in
// s.avStyles, s.boxStyles…). A theme now names the style it uses for each part in p.picks:
//
//   p.picks = { avatar: 'moonlit', box: 'my:k3f9a2', names: 'tome', comp: 'none', pan: 'my:…', bar: 'modern' }
//
// The pick is a style that holds every value of that part, so the theme can be rebuilt from its picks.
// When a theme's part differs from the style it started from (p.<part>.from), its values are kept as a
// style of its own, owned by the theme (owner: theme id, base: the style it started from). Owned styles
// are hidden from the "starts from" lists for now; the new Customize window (stage 3) shows them.
//
// The theme still carries the values too, as a copy the drawing reads, so nothing on screen depends on
// this yet. syncPicks() keeps the two in step; it runs after the store loads and after every change.

import * as A from './avatar.js';
import * as B from './box.js';
import * as N from './names.js';
import * as C from './comp.js';
import * as PN from './pan.js';
import * as BR from './bar.js';
import { pieceOf } from './registry.js';

const uidOf = () => 's' + Math.random().toString(36).slice(2, 8);

/** The parts kept as styles, in the order the Customize window lists them */
export const ROW_PARTS = {
    box: {
        noun: 'Message box', key: 'boxStyles', fromOf: B.fromOf, setFrom: (p, id) => { p.box ??= {}; p.box.from = id; },
        changed: p => B.changedPaths(p),
        snapshot: p => { const v = B.valuesOf(p); return { border: v.border, depth: v.depth, box: { ...v.box, from: '' }, msg: { ...v.msg }, shape: { ...v.shape } }; },
    },
    avatar: {
        noun: 'Avatar', key: 'avStyles', fromOf: p => p.av?.from || p.look, setFrom: (p, id) => { p.av ??= {}; p.av.from = id; },
        changed: p => A.changedPaths(p, pieceOf),
        snapshot: p => { const v = A.valuesOf(p, pieceOf); return { kind: v.kind, shape: v.shape, radius: v.radius, frame: v.frame, av: { ...v.av, from: '' } }; },
    },
    names: {
        noun: 'Names', key: 'nameStyles', fromOf: N.fromOf, setFrom: (p, id) => { p.names ??= {}; p.names.from = id; },
        changed: p => N.changedPaths(p),
        snapshot: p => { const v = N.valuesOf(p); return { design: v.design, names: { ...v.names, from: '' } }; },
    },
    comp: {
        noun: 'Typing box', key: 'compStyles', fromOf: C.fromOf, setFrom: (p, id) => { p.comp ??= {}; p.comp.from = id; },
        changed: p => C.changedPaths(p),
        snapshot: p => { const v = C.valuesOf(p); return { design: v.design, comp: { ...v.comp, from: '' } }; },
    },
    pan: {
        noun: 'Panels', key: 'panStyles', fromOf: PN.fromOf, setFrom: (p, id) => { p.pan ??= {}; p.pan.from = id; },
        changed: p => PN.changedPaths(p),
        snapshot: p => { const v = PN.valuesOf(p); return { design: v.design, pan: { ...v.pan, from: '' } }; },
    },
    bar: {
        noun: 'Rail and menu', key: 'barStyles', fromOf: BR.fromOf, setFrom: (p, id) => { p.bar ??= {}; p.bar.from = id; },
        changed: p => BR.changedPaths(p),
        snapshot: p => { const v = BR.valuesOf(p); return { chrome: v.chrome === 'look' ? p.look : v.chrome, bar: { ...v.bar, from: '' } }; },
    },
};

const stable = o => JSON.stringify(o, Object.keys(flat(o)).sort());
function flat(o, out = {}) { if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { out[k] = 1; flat(v, out); } return out; }

/**
 * Bring one theme's picks in step with its values. Returns true if anything in the store changed.
 * - Nothing changed from the style it started from: the pick is that style.
 * - Changed: the pick is the theme's own style for that part (made, or updated, here).
 */
export function syncPicks(s, id) {
    const p = s.profiles?.[id];
    if (!p) return false;
    let touched = false;
    const picks = p.picks && typeof p.picks === 'object' ? p.picks : (p.picks = {}, touched = true, p.picks);
    for (const [part, R] of Object.entries(ROW_PARTS)) {
        const from = R.fromOf(p);
        let pick;
        try {
            if (!R.changed(p).length) pick = from;
            else {
                const lib = (s[R.key] ??= {});
                const cur = picks[part]?.startsWith?.('my:') ? picks[part].slice(3) : '';
                const own = cur && lib[cur]?.owner === id ? cur : Object.keys(lib).find(k => lib[k]?.owner === id && lib[k]?.part === part);
                const preset = R.snapshot(p);
                if (own) {
                    const st = lib[own];
                    if (stable(st.preset) !== stable(preset) || st.base !== from) { st.preset = preset; st.base = from; touched = true; }
                    if (st.name !== `${p.name || 'Theme'}: ${R.noun}`) { st.name = `${p.name || 'Theme'}: ${R.noun}`; touched = true; }
                    pick = 'my:' + own;
                } else {
                    const nid = uidOf();
                    lib[nid] = { name: `${p.name || 'Theme'}: ${R.noun}`, part, owner: id, base: from, preset };
                    pick = 'my:' + nid; touched = true;
                }
            }
        } catch (err) { console.warn('[Yggdrasil] picks:', part, err); continue; }
        if (picks[part] !== pick) { picks[part] = pick; touched = true; }
    }
    return touched;
}

/** Every theme, then drop the owned styles nothing points to any more. */
export function syncAllPicks(s) {
    let touched = false;
    for (const id of Object.keys(s.profiles || {})) touched = syncPicks(s, id) || touched;
    return dropOrphans(s) || touched;
}

/** Owned styles whose theme is gone, or whose theme no longer picks them */
export function dropOrphans(s) {
    let touched = false;
    for (const R of Object.values(ROW_PARTS)) {
        const lib = s[R.key];
        if (!lib) continue;
        for (const [k, st] of Object.entries(lib)) {
            if (!st?.owner) continue;
            const p = s.profiles?.[st.owner];
            const used = Object.values(s.profiles || {}).some(t => Object.values(t.picks || {}).includes('my:' + k) || Object.values(ROW_PARTS).some(r => r.fromOf(t) === 'my:' + k));
            if (!p || !used) { delete lib[k]; touched = true; }
        }
    }
    return touched;
}

/** Your own saved styles for the "starts from" lists: the theme-owned ones stay out of sight for now */
export const listable = lib => Object.fromEntries(Object.entries(lib || {}).filter(([, st]) => !st?.owner));

/**
 * What a theme is using, part by part, for the new Customize window: the row parts' picks, and the parts
 * that were already a single choice (colours, fonts, scene breaks, background scene). Icons are shared
 * by every theme (ui.icons), so they aren't a pick.
 */
export function picksOf(p) {
    return {
        ...Object.fromEntries(Object.entries(ROW_PARTS).map(([part, R]) => [part, p.picks?.[part] || R.fromOf(p)])),
        colours: p.palette || '',
        fonts: p.fontSet || '',
        breaks: p.breaks?.style || 'look',
        background: p.glass?.scene || 'look',
    };
}

/** For export: the styles a theme picks, by store key, so it opens the same elsewhere */
export function stylesFor(s, p) {
    const out = {};
    for (const [part, R] of Object.entries(ROW_PARTS)) {
        for (const ref of new Set([p.picks?.[part], R.fromOf(p)])) {
            if (!ref?.startsWith?.('my:')) continue;
            const st = s[R.key]?.[ref.slice(3)];
            if (st) (out[R.key] ??= {})[ref.slice(3)] = structuredClone(st);
        }
    }
    return out;
}

/** For import: add a theme's styles under fresh ids and point the theme at them */
export function adoptStyles(s, p, styles, newId) {
    if (!styles || typeof styles !== 'object') return;
    const remap = {};
    for (const R of Object.values(ROW_PARTS)) {
        const incoming = styles[R.key];
        if (!incoming || typeof incoming !== 'object') continue;
        const lib = (s[R.key] ??= {});
        for (const [oldId, st] of Object.entries(incoming)) {
            if (!st?.preset) continue;
            const nid = uidOf();
            lib[nid] = { ...structuredClone(st), ...(st.owner ? { owner: newId } : {}) };
            remap['my:' + oldId] = 'my:' + nid;
        }
    }
    for (const [part, R] of Object.entries(ROW_PARTS)) {
        if (remap[R.fromOf(p)]) R.setFrom(p, remap[R.fromOf(p)]);
        if (p.picks?.[part] && remap[p.picks[part]]) p.picks[part] = remap[p.picks[part]];
    }
}
