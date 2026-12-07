// 3.81 (choices first, stage 2): the built-in styles of each part, for the new Customize window.
//
// Every look brings its own style of each part (its message box, avatar, names…); the message box also
// has styles of its own (BOX_STYLES: Frosted glass, Chat bubbles, Moonlit line, Open page). Looks whose
// style of a part is the same as one already listed are folded into it (sameAs), so each part's gallery
// shows each distinct style once, named after the first look that has it.

import * as A from './avatar.js';
import * as B from './box.js';
import * as N from './names.js';
import * as C from './comp.js';
import * as PN from './pan.js';
import * as BR from './bar.js';
import { OWN_LOOKS } from './defaults.js';
import { FINISHES } from './pieces.js';
import { PORT_LOOKS } from './ports.js';
import { listable } from './picks.js';

const lookName = id => FINISHES.find(([k]) => k === id)?.[1] || id;
const PRESET = {
    box: id => B.presetOf(id),
    avatar: id => A.presetOf(id),
    names: id => N.presetOf(id),
    comp: id => C.presetOf(id, { look: '' }),
    pan: id => PN.presetOf(id),
    bar: id => BR.presetOf(id, { look: '' }),   // 3.83: not the look itself, so the preset names its page and rail
};
const KEY = { box: 'boxStyles', avatar: 'avStyles', names: 'nameStyles', comp: 'compStyles', pan: 'panStyles', bar: 'barStyles' };
const strip = o => JSON.stringify(o, (k, v) => (k === 'from' ? undefined : v));

const NO_FOLD = new Set(['comp', 'pan', 'bar']);
let cache = null;
/** { part: [{ id, name, from, desc, sameAs: [look ids folded in] }] } for the built-in styles */
export function builtIns() {
    if (cache) return cache;
    cache = {};
    for (const part of Object.keys(PRESET)) {
        const out = [], seen = new Map();
        const add = (id, name, desc, from) => {
            let key;
            try { key = strip(PRESET[part](id)); } catch { return; }
            // 3.83: the typing box, panels and rail of each of Yggdrasil's looks are drawn by that look's own sheet
            // (registry.js partsOf follows comp.from, pan.from and finish.chrome), so their rows match but they
            // look different: each keeps its card. The brought-in looks' page and rail are theirs too.
            if (from && (OWN_LOOKS.includes(from) ? NO_FOLD.has(part) : part === 'bar')) key += '|' + from;
            if (seen.has(key)) { seen.get(key).sameAs.push(id); return; }
            const e = { id, name, from, desc, sameAs: [] };
            seen.set(key, e); out.push(e);
        };
        add('none', 'Plain', "SillyTavern's own", '');
        if (part === 'box') for (const [id, name, desc] of B.BOX_STYLES) add(id, name, desc, '');
        for (const id of OWN_LOOKS) add(id, lookName(id), '', id);
        // the brought-in styles' boxes, panels and rails are their layout's own drawing: one entry stands for them
        for (const id of PORT_LOOKS) add(id, ['box', 'pan', 'comp'].includes(part) ? "The brought-in design's own" : lookName(id), '', id);
        cache[part] = out;
    }
    return cache;
}

/** Your own styles of a part (theme-owned ones too when owned is true), newest first */
export function yours(s, part, owned = false) {
    const lib = s[KEY[part]] || {};
    return Object.entries(owned ? lib : listable(lib)).map(([id, st]) => ({ id: 'my:' + id, name: st.name || 'Your style', owner: st.owner || '', base: st.base || '' })).reverse();
}

/** The name a style id shows under, for any part */
export function styleLabel(s, part, id) {
    if (!id) return '';
    if (id.startsWith('my:')) return s[KEY[part]]?.[id.slice(3)]?.name || 'Your style';
    return builtIns()[part]?.find(e => e.id === id || e.sameAs.includes(id))?.name || lookName(id);
}
