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

// 3.84.4: each built-in style is called what it is, not after the look it came from (the user: "Holographic
// was for the holographic theme… they should be called what they are"). [name, what it looks like]
const AVATAR_NAMES = {
    none: ['Plain circle', 'A round picture, no border'],
    asgard: ['Ornate portrait', 'A tall picture in a gold double frame'],
    moonlit: ['Lined circle', 'A round picture with a thin line around it'],
    halcyon: ['Clipped corner', 'A square picture with the top corner cut away and a faint accent edge'],
    glass: ['Soft square', 'A square with big rounded corners and a thin line'],
    ink: ['Hairline circle', 'A round picture with a barely-there line in the text colour'],
    tva: ['Tight square', 'A square with small rounded corners and a soft accent edge'],
    amber: ['Rounded tile', 'A square with rounded corners and a soft accent edge'],
    mystic: ['Double halo', 'A round picture, an accent ring, a dashed ring outside it and a soft glow'],
    quest: ['Gold ring', 'A round picture in a thick accent ring, set slightly apart'],
    cathedral: ['Pointed arch', 'An arched-window top, an accent edge and a faint glow'],
    stream: ['Neon hexagon', 'Six-sided, with a bright accent edge and glow'],
    arcade: ['Pixel block', 'A hard square with a thick border in the text colour'],
    artdeco: ['Deco octagon', 'Eight-sided, an accent edge and a second ring set out from it'],
    tome: ['Faint ring', 'A round picture with a thin, soft accent line'],
    comic: ['Ink burst', 'A thick ink outline with a drop shadow; a starburst pops behind it on hover'],
    cyberdeck: ['Scanline screen', 'A small rounded square with screen lines across it'],
    aphelion: ['Holo ring', "A round picture inside a thin shimmering ring in your theme's warm, second-accent and dialogue colours"],
    grimoire: ['Gilded seal', 'A round picture in a gold seal with tick marks'],
    thornfield: ['Briar cameo', 'A round cameo where a briar and a rose climb the frame on hover'],
    mosaic: ['Rose window', 'A round picture in a small stained-glass rose'],
    journal: ['Taped photo', 'A tilted print with a white border, taped into the margin'],
    typewriter: ['Clipped print', 'A tilted greyscale print held by a paper clip'],
};
const NAME_NAMES = {
    none: ['Plain', "SillyTavern's name, as it is"],
    asgard: ['Engraved capitals', 'Large, bold capitals, spaced out'],
    moonlit: ['Small label', 'Small bold capitals with a little spacing'],
    tavern: ['Quiet', 'A little smaller, semi-bold, as typed'],
    halcyon: ['Readout', 'Bold capitals in a technical face, widely spaced'],
    glass: ['Clean', 'Semi-bold and as typed, at the text size'],
    ink: ['Bold serif', 'Bold, as typed, a touch larger'],
    tva: ['Lit label', 'Bold capitals, very widely spaced, glowing'],
    amber: ['Screen font', 'Big capitals in a monitor font, glowing'],
    mystic: ['Spaced bold', 'Bold, as typed, letters spread apart'],
    quest: ['Storybook', 'Bold, as typed, in a storybook face'],
    cathedral: ['Gilded', 'Bold and slightly spaced, with a soft gold glow'],
    stream: ['Neon tag', 'Bold capitals, widely spaced, with a glow'],
    arcade: ['Pixel font', 'Small, in a blocky 8-bit face'],
    artdeco: ['Tall capitals', 'Thin, tall capitals, very widely spaced'],
    tome: ['Book title', 'Large, in an elegant book face'],
    comic: ['Caption box', 'Lettered in a tilted caption box'],
    cyberdeck: ['Signal tag', 'Capitals with a neon glow'],
    aphelion: ['Foil', 'Small capitals in holographic foil that shifts as you scroll'],
    grimoire: ['Spellbook gilt', 'Large gilt letters in the spellbook face, with a shine that sweeps across'],
    thornfield: ['Romantic script', 'Very large gilt letters in a romantic script'],
    mosaic: ['Stained-glass face', 'Bold and large, in the stained-glass face'],
    journal: ['Handwritten', 'Big, in handwriting'],
    typewriter: ['Typed', 'Typewriter capitals'],
};
// the message box, typing box, panels and rail: each look's own drawing of them, by what it's made of
const MADE_OF = {
    none: ['Plain', "SillyTavern's own"],
    asgard: ['Torn parchment', 'Aged paper with torn edges and gilded rules'],
    moonlit: ['Night glass', 'Soft, blurred glass with rounded corners'],
    tavern: ['Charcoal', 'Solid charcoal with rounded corners'],
    halcyon: ['Glow-edge glass', 'Dark glass with a glowing accent edge'],
    glass: ['Clear pane', 'Frosted glass with a faint white edge and a soft shadow'],
    ink: ['Paper sheet', 'A flat sheet with a crisp hairline edge, no blur or glow'],
    tva: ['Console', 'A black grid screen in a bronze frame, with glowing labels'],
    amber: ['CRT screen', 'A rounded amber screen with scanlines and a thick edge'],
    mystic: ['Rune glass', 'Dark glass with a thin edge and a soft accent shadow'],
    quest: ['Jewel panel', 'A rounded jewel-tone panel with gold trim'],
    cathedral: ['Gilt line', 'Deep navy with a gold line and a fainter one inset'],
    stream: ['Neon cut', 'Black glass with cut corners and a neon line'],
    arcade: ['Pixel box', 'Chunky stepped edges with a thick dark border'],
    artdeco: ['Deco frame', 'Onyx with stepped gold corners and a second line inset'],
    tome: ['Indigo page', 'Deep indigo with a barely-there edge'],
    comic: ['Inked panel', 'Comic panels lifted off newsprint'],
    cyberdeck: ['Cut-corner neon', 'Cut corners and neon edges that strike on hover'],
    aphelion: ['Satin plate', 'Deep-space satin plates'],
    grimoire: ['Dark vellum', 'A page of dark vellum with a gold vine'],
    thornfield: ['Papered column', 'A dark papered column hung with gilt'],
    mosaic: ['Leaded glass', 'Ribboned panes of coloured glass'],
    journal: ['Ruled sheet', 'A ruled notebook sheet'],
    typewriter: ['Typed page', 'A typed manuscript page'],
};
const BOX_NAMES = {
    moonlit: ['Speaker stripe', "Soft night glass with a thick line in the speaker's colour down the avatar side"],
    tavern: ['Charcoal bubble', 'Solid charcoal bubbles with rounded corners'],
};
// 3.85: the typing box's Torn parchment is the parchment writing field in its gilded frame
const COMP_NAMES = { asgard: ['Torn parchment', 'A parchment field to type on, in a gilded frame with filigree corners'] };
// 3.85: the panels as each look's sheet really draws them (Parchment's panels aren't parchment: they are the
// plain panel with engraved headings; Library's are big rounded corners)
const PAN_NAMES = {
    asgard: ['Engraved headings', 'The plain panel, with spaced capital headings in the heading font'],
    tome: ['Rounded sheet', 'A thin line, big rounded corners and book-face headings'],
};
const NAMED = { avatar: AVATAR_NAMES, names: NAME_NAMES, box: BOX_NAMES, comp: COMP_NAMES, pan: PAN_NAMES };
// looks whose sheet draws no panels of their own: their panels are Plain's, so they share its card
const PAN_PLAIN = ['moonlit', 'tavern'];
/** [name, description] for a built-in style of a part */
export function builtInName(part, id) {
    return NAMED[part]?.[id] || MADE_OF[id] || [lookName(id), ''];
}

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
            if (from && (OWN_LOOKS.includes(from) ? NO_FOLD.has(part) && !(part === 'pan' && PAN_PLAIN.includes(from)) : part === 'bar')) key += '|' + from;
            if (seen.has(key)) { seen.get(key).sameAs.push(id); return; }
            const e = { id, name, from, desc, sameAs: [], look: from ? lookName(from) : '' };
            seen.set(key, e); out.push(e);
        };
        add('none', ...builtInName(part, 'none'), '');
        if (part === 'box') for (const [id, name, desc] of B.BOX_STYLES) add(id, name, desc, '');
        for (const id of OWN_LOOKS) add(id, ...builtInName(part, id), id);
        // the brought-in styles' boxes, panels and rails are their layout's own drawing: one entry stands for them
        for (const id of PORT_LOOKS) {
            if (['box', 'pan', 'comp'].includes(part)) add(id, 'Brought-in design', 'Comic, Cyberdeck and the other brought-in styles draw their own', id);
            else add(id, ...builtInName(part, id), id);
        }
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
