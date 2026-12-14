// 3.12: pieces. Parts of a theme that are each their own choice, with every
// theme's version on offer: pick Thornfield's cameo frame on a Grimoire theme.
//
//   p.pieces[piece]   'look' (the theme's own, from its recipe) or an option id
//   option ids        a style id (Thornfield's version, css/pieces/<piece>/<id>.css,
//                     loaded only while in use) or one of Yggdrasil's own
//                     (css/pieces.css, always there)
//   class on <html>   lrt-pc-<piece>-<option>
//
// Scene breaks are a piece too, but keep their place in breaks.style.

import { PORT_LOOKS, PORT_PIECES, PORT_PIECES_LITE } from './ports.js';
import { avatarLook } from './pieces.js';
import { LOOKS, OWN_LOOKS } from './defaults.js';

const FAM = { comic: 'Comic', cyberdeck: 'Cyberdeck', aphelion: 'Aphelion', grimoire: 'Grimoire', thornfield: 'Thornfield', mosaic: 'Mosaic', journal: 'Journal', typewriter: 'Typewriter' };

// what each style's version is, in words
const NAMES = {
    // 3.18: a style's panels and settings screens, and its icon set
    panels: {
        comic: 'Inked comic panels', cyberdeck: 'Terminal panels', aphelion: 'Satin panels', grimoire: 'Vellum panels with gold',
        thornfield: 'Gilt and damask panels', mosaic: 'Leaded-glass panels', journal: 'Notebook panels', typewriter: 'Typed paper panels',
    },
    icons: {
        // 3.85: what each set is drawn from (each is a fixed list of about 130 of SillyTavern's icons)
        comic: 'Heavy outlines (Lucide, thick stroke)', cyberdeck: 'Square glyphs (Carbon)', aphelion: 'Medium outlines (Tabler)', grimoire: 'Fine outlines, with moon, candle and quill (Lucide)',
        thornfield: 'Fine outlines, with rose, mask and candle (Lucide)', mosaic: 'Two-tone glyphs (Phosphor Duotone)', journal: 'Wobbly hand-drawn outlines', typewriter: 'Fine outlines, inked and worn (Lucide)',
    },
    // 3.17 (step 6): the message itself, its text, the message box and the thinking block
    layout: {
        comic: 'Comic panels', cyberdeck: 'Deck cards with a signal rail', aphelion: 'Satin plates', grimoire: 'Vellum page with gold vines',
        thornfield: 'Old novel page, your lines on wine', mosaic: 'Leaded glass panes', journal: 'Ruled notebook page', typewriter: 'Manuscript sheet',
    },
    text: {
        comic: 'Bold lettering', cyberdeck: 'Readout text', aphelion: 'Satin text', grimoire: 'Illuminated text',
        thornfield: 'Old novel text', mosaic: 'Stained-glass text', journal: 'Handwritten notes', typewriter: 'Typed, with ribbon ink',
    },
    composer: {
        comic: 'Inked box', cyberdeck: 'Terminal with a scanning sweep', aphelion: 'Satin bar', grimoire: 'Vellum bar',
        thornfield: 'Gilt bar', mosaic: 'Leaded bar', journal: 'Index card', typewriter: 'Typing sheet',
    },
    thinking: {
        comic: 'Thought bubble', cyberdeck: '[+] terminal', aphelion: 'Orbit', grimoire: 'Margin note',
        thornfield: 'Aside', mosaic: 'Glass panel', journal: 'Pencilled note', typewriter: 'Carbon copy',
    },
    avatar: {
        comic: 'Inked panel with a hard shadow', cyberdeck: 'Chamfered, with targeting brackets', aphelion: 'Satin disc with a foil ring',
        grimoire: 'Gold seal with turning rings', thornfield: 'Cameo oval in a gilt frame', mosaic: 'Rose window in leaded glass',
        journal: 'Taped photo, slightly tilted', typewriter: 'Clipped greyscale print',
    },
    avhover: {
        comic: 'Pops out with a starburst', cyberdeck: 'Glitch tear', aphelion: 'Foil ring sweeps round', grimoire: 'Seal rings turn, gold glow',
        thornfield: 'Briar and rose climb the frame', mosaic: 'Rose window turns a step', journal: 'Photo lifts and straightens', typewriter: 'Print comes into colour',
    },
    names: {
        comic: 'Tilted caption box', cyberdeck: 'Readout plate', aphelion: 'Holographic foil', grimoire: 'Gold-leaf shimmer',
        thornfield: 'Swash capitals', mosaic: 'Lettered ribbon', journal: 'Handwritten', typewriter: 'Typed label',
    },
    mshover: { aphelion: 'Soft glow round the plate', cyberdeck: 'Neon edge strikes', mosaic: 'Light comes through the lead' },
    avtreat: { typewriter: 'Greyscale print, clipped' },
    hr: {
        comic: 'Dotted rule', cyberdeck: 'Circuit trace', aphelion: 'Orbit', grimoire: 'Moon phases', thornfield: 'Rose on a stem',
        mosaic: 'Quatrefoil', journal: 'Pen squiggle', typewriter: 'Typed #',
    },
};

/** Yggdrasil's own options for each piece (drawn by css/pieces.css or the existing settings) */
const OWN = {
    layout: [['ygg', 'Yggdrasil\'s own (the Look setting below)']],
    text: [['ygg', 'Yggdrasil\'s own (Dialogue, actions and thoughts on the Fonts tab)']],
    avatar: [['ygg', 'Yggdrasil\'s own (the shape, outline and frame below)']],
    avhover: [['none', 'None'], ['grow', 'Grows a little'], ['lift', 'Lifts with a shadow'], ['tilt', 'Tilts and grows'], ['glow', 'Glows in the accent colour']],
    mshover: [['none', 'None'], ['lift', 'Lifts a little'], ['glow', 'Glows in the accent colour'], ['edge', 'Edge brightens']],
    names: [['ygg', 'Yggdrasil\'s own (set on the Fonts tab)']],
    // 3.13: the picture's colour, and what sits round the avatar
    avtreat: [['none', 'None: the picture as it is'], ['greyscale', 'Greyscale'], ['sepia', 'Sepia'], ['duotone', 'Duotone in the accent colour'],
        ['faded', 'Faded'], ['contrast', 'High contrast'], ['candle', 'Candlelit warmth'], ['night', 'Cool night']],
    around: [['none', 'None'], ['mat', 'Mat: a plate round the picture'], ['halo', 'Halo: a soft glow behind it'], ['ring', 'Ring: a gap, then an accent ring'],
        ['tape', 'Tape strip across the top'], ['pin', 'Pin at the top'], ['clip', 'Paper clip at the corner'],
        ['goldring', 'Gilded ring with four diamonds'], ['hudring', 'Turning HUD ring'], ['decoframe', 'Art Deco diamond'], ['runering', 'Rune circle']],   // 3.57
};
const SHADOW_AROUND = ['mat', 'halo', 'ring'];
const TOP_AROUND = ['tape', 'pin', 'clip'];
// what a theme does when nothing is chosen (Yggdrasil's own styles)
const OWN_DEFAULT = { layout: 'ygg', text: 'ygg', avatar: 'ygg', avhover: 'none', mshover: 'none', names: 'ygg', hr: '', avtreat: 'none', around: 'none' };

export const PIECES = {
    panels: 'Panels design',
    icons: 'Icon set design',
    layout: 'Message layout',
    text: 'Message text',
    thinking: 'Thinking design',
    composer: 'Message box design',
    avatar: 'Avatar design',
    avhover: 'Avatar hover',
    mshover: 'Message hover',
    names: 'Names and details',
    hr: 'Scene breaks',
    avtreat: 'Picture treatment',
    around: 'Around the avatar',
};
export const PIECE_KEYS = ['layout', 'text', 'avatar', 'avhover', 'mshover', 'names', 'avtreat', 'around'];   // the ones kept in p.pieces

/** The style versions that exist for a piece: [[id, draws its own ::before/::after]] */
const famList = pc => PORT_PIECES[pc] || [];
export const isFamily = (pc, id) => famList(pc).some(([f]) => f === id);

/** The recipe: what a theme (its style) uses for each piece when left on "Theme default" */
export function recipe(look, pc) {
    if (PORT_LOOKS.includes(look)) {
        if (isFamily(pc, look)) return look;
        return pc === 'avatar' || pc === 'names' ? 'ygg' : OWN_DEFAULT[pc] || 'none';
    }
    return OWN_DEFAULT[pc];
}

/** What a piece resolves to for a theme */
export function pieceOf(p, pc) {
    if (pc === 'hr') {
        const st = p.breaks?.style;
        if (st && st !== 'look') return isFamily('hr', st) ? st : '';
        return recipe(p.look, 'hr');
    }
    // 3.17: the message box and thinking designs live in their own settings, whose lists hold
    // Yggdrasil's options and every style's design: a style's id picks its design, 'look'/'auto' the
    // theme's own, anything else one of Yggdrasil's (and no style design)
    // 3.18: a style's panels or icons: picked in the Panels and Icons lists; otherwise the theme's own,
    // under any of Yggdrasil's panel options (they dress it) or icon sets (they draw over it)
    if (pc === 'panels' || pc === 'icons') {
        const w = pc === 'panels' ? p.iface?.panels : p.icons?.set;
        if (pc === 'panels' && (isPart(w) || w === 'values')) return 'none';   // 3.32; 3.43: the rows
        return isFamily(pc, w) ? w : recipe(p.look, pc);
    }
    if (pc === 'composer' || pc === 'thinking') {
        const w = pc === 'composer' ? p.iface?.composer : p.chat?.thinking;
        if (isFamily(pc, w)) return w;
        return !w || w === 'look' || w === 'auto' ? recipe(p.look, pc) : 'none';
    }
    const v = p.pieces?.[pc];
    if (!v || v === 'look') return recipe(p.look, pc);
    // 3.32: one of Yggdrasil's styles, or Plain: no brought-in design (apply.js finishesOf draws the style's part)
    if (isPart(v)) return OWN_DEFAULT[pc];
    if (OWN[pc]?.some(([id]) => id === v) || isFamily(pc, v)) return v;
    return recipe(p.look, pc);
}

/** The label of an option */
export function optionLabel(pc, id) {
    // 3.47: named by what it is, never by the style it came from
    if (isFamily(pc, id)) return NAMES[pc]?.[id] || FAM[id];
    if (OWN_LOOKS.includes(id)) return OWN_PART_LABELS[pc]?.[id] || lookName(id);
    if (id === 'none') return PLAIN[pc] || 'Plain';
    return OWN[pc]?.find(([k]) => k === id)?.[1] || (pc === 'hr' && !id ? 'The style\'s own' : id);
}

/** What an option needs, if anything: { avatar: id } or { look: id } or { avKind: true } */
export function needsOf(pc, id) {
    if (isPart(id) && OWN_DEFAULT[pc]) id = OWN_DEFAULT[pc];   // 3.32: a style's part or Plain needs what Yggdrasil's own does
    // 3.31: a style's avatar or message hover has a stand-alone version for other designs and layouts,
    // so it no longer needs its own avatar design or style
    if (pc === 'avatar' && (isFamily(pc, id) || id === 'ygg')) return { avKind: true };
    // 3.46: a box design no longer changes the avatar (portraits fit the brought-in layouts too)
    if (pc === 'around' && SHADOW_AROUND.includes(id)) return { roundish: true };
    // 3.31: tape, pin and clip are drawn on their own element (around.js), so they work with every design
    return null;
}

/** Every option of a piece, for a select: [[id, label, needs-text, blocked]] (the first is Theme default).
 *  blocked: it can't be used with what is chosen now, and choosing it can't fix that (greyed out) */
export function pieceOptions(pc, p, { parts = true } = {}) {
    const out = [['look', PART_PCS.includes(pc) ? 'Theme default' : 'Theme default: ' + optionLabel(pc, recipe(p.look, pc))]];
    // 3.32: one flat list. For the parts a style draws, Plain and Yggdrasil's own styles join the
    // brought-in ones (not for one character's pieces: a style's part is for the whole theme)
    const more = PART_PCS.includes(pc) && parts ? partChoices('Plain', pc) : [];
    const own = (OWN[pc] || []).filter(([id]) => id !== 'ygg');
    out.push(...sortChoices([...more, ...own, ...famList(pc).filter(([id]) => !SAME_AS_OWN[pc]?.[id]).map(([id]) => [id, optionLabel(pc, id)])], pc));
    const cur = p.pieces?.[pc];
    if (unlisted(pc, cur)) out.push([cur, EARLIER]);
    return out.map(([id, label]) => { const need = id === 'look' ? '' : unmet(pc, id, p); return [id, label, need, /^not with/.test(need)]; });
}

const STYLE_NAME = id => FAM[id] || id;

// ---- 3.32: one picker per part ----
// The parts a whole style draws (messages, names, avatar, text, scene breaks, thinking, typing box,
// panels, and the page, rail and menus) are each one list: Theme default, Plain, then every style's
// version and Yggdrasil's own options together. A part's value is the setting it always had
// (p.pieces.layout, breaks.style, iface.composer…); one of Yggdrasil's styles (an id in OWN_LOOKS)
// or 'none' there means that style's part, or none, with no brought-in design.
export const isPart = v => v === 'none' || OWN_LOOKS.includes(v);
const PART_PCS = ['layout', 'names', 'avatar', 'text'];
const PLAIN = {
    layout: 'Plain (shape, surface and border set below)', names: 'Plain (set below)', avatar: 'Plain (shape, outline and frame set below)',
    text: 'Plain (the Fonts tab\'s colours)',
};
export const lookName = id => LOOKS.find(([k]) => k === id)?.[1] || FAM[id] || id;
// 3.47: a style's version of a part, named by what it is. A style left out draws nothing of its own
// for that part (or what it draws is now a row, as the names are), so it isn't listed: choosing it
// would look the same as Plain. A theme that already has one keeps it (listed as an earlier choice).
export const OWN_PART_LABELS = {
    layout: { asgard: 'Parchment page, gold trim and seals', halcyon: 'Angled holographic card' },
    names: {},
    text: { asgard: 'Ruled quotes and inked code' },
    thinking: { asgard: 'Ink on parchment' },
    hr: { asgard: 'Gilded ornament between two lines', tva: 'Three slashes between two lines', amber: 'Three fading stripes', mystic: 'A sigil between fading lines', quest: 'A round gem between fading lines' },
};
/** Plain and each of Yggdrasil's styles' versions, for a part's list (pc: which part) */
export const partChoices = (plain = 'Plain', pc = '') => [['none', plain], ...OWN_LOOKS
    .filter(id => !pc || !OWN_PART_LABELS[pc] || OWN_PART_LABELS[pc][id])
    .map(id => [id, OWN_PART_LABELS[pc]?.[id] || lookName(id)])];
/** An earlier choice that is no longer listed: still shown (so the list says what is set), but not offered */
export const EARLIER = 'An earlier choice, from a style';
export const unlisted = (pc, id) => OWN_LOOKS.includes(id) && !!OWN_PART_LABELS[pc] && !OWN_PART_LABELS[pc][id];
// brought-in versions that Yggdrasil also has as an option of its own that works with every style
export const SAME_AS_OWN = { thinking: { aphelion: 'orbit', cyberdeck: 'terminal', typewriter: 'carbon' }, composer: { journal: 'index', typewriter: 'sheet' } };
// where each part's choice is kept
const PART_FIELD = {
    messages: p => p.pieces?.layout, names: p => p.pieces?.names, avatar: p => p.pieces?.avatar, text: p => p.pieces?.text,
    // 3.84.7: a brought-in drawing replaces the break; the look's own break under it leaked its sizes into it
    hr: p => p.breaks?.style === 'values' || PORT_LOOKS.includes(p.breaks?.style) ? 'none' : p.breaks?.style, thinking: p => p.chat?.thinking === 'values' ? 'none' : p.chat?.thinking, composer: p => p.iface?.composer === 'values' ? (p.comp?.from === 'none' || OWN_LOOKS.includes(p.comp?.from) ? p.comp.from : p.look) : p.iface?.composer, panels: p => p.iface?.panels === 'values' ? (p.pan?.from === 'none' || OWN_LOOKS.includes(p.pan?.from) ? p.pan.from : p.look) : p.iface?.panels,
    chrome: p => p.finish?.chrome,
};
/** Which of Yggdrasil's styles draws each part: { area: look id | 'none' }. The theme's own style unless
 *  the part names another or Plain; a brought-in design or one of Yggdrasil's own options keeps the
 *  theme's style under it, as before 3.31. The page, rail and menus can also be a brought-in style's. */
export function partsOf(p, look = p.look) {
    const out = {};
    for (const [a, get] of Object.entries(PART_FIELD)) {
        const v = get(p);
        const ok = id => OWN_LOOKS.includes(id) || (a === 'chrome' && PORT_LOOKS.includes(id));
        out[a] = v === 'none' ? 'none' : ok(v) ? v : ok(look) ? look : 'none';
    }
    return out;
}
/** A part's list after Theme default: Plain first, then the rest by name */
export function sortChoices(list, pc = '') {
    const plain = list.filter(([id]) => id === 'none').map(([id, l]) => [id, pc && PLAIN[pc] ? PLAIN[pc] : l]);
    const rest = list.filter(([id]) => id !== 'none').sort((a, b) => a[1].localeCompare(b[1]));
    return [...plain, ...rest];
}
/** Why an option doesn't fit what is chosen now ('' when it fits) */
export function unmet(pc, id, p) {
    if (isPart(id) && OWN_DEFAULT[pc]) id = OWN_DEFAULT[pc];
    const n = needsOf(pc, id);
    if (!n) return '';
    if (n.avatar && pieceOf(p, 'avatar') !== n.avatar) return `needs the ${STYLE_NAME(n.avatar)} avatar design`;
    if (n.look && p.look !== n.look) return `needs the ${STYLE_NAME(n.look)} style`;
    // a shadow round the picture is cut off by a cut shape (hexagon, diamond…)
    if (n.roundish && pieceOf(p, 'avatar') === 'ygg' && ['angled', 'hex', 'diamond', 'shield', 'octagon', 'pentagon', 'star', 'tilted', 'gothic'].includes(p.chat?.shape)) return 'switches the shape to Circle';
    // these designs already draw round the avatar with the same parts
    if (n.notDesign?.includes(pieceOf(p, 'avatar'))) return `not with the ${STYLE_NAME(pieceOf(p, 'avatar'))} avatar design`;
    if (n.avKind) {
        const k = avatarLook(p);
        if (id === 'ygg' && k === 'own') return 'switches the avatar to Picture';
        // the brought-in styles' pages have no room for a portrait column
        if (id === 'ygg' && PORT_LOOKS.includes(p.look) && k === 'portrait') return 'switches the avatar to Picture (no portrait column in this style)';
        if (id !== 'ygg' && !['picture', 'own'].includes(k)) return 'switches the avatar to Picture';
    }
    return '';
}
/** Make an option fit: change what it needs. Returns a sentence saying what changed, or '' */
export function meetNeeds(pc, id, p) {
    const n = needsOf(pc, id);
    if (!n || !unmet(pc, id, p)) return '';
    p.pieces ??= {};
    if (n.avatar) { p.pieces.avatar = n.avatar; return `Avatar design set to ${optionLabel('avatar', n.avatar)}, which this hover needs.`; }
    // a shadow round the picture is cut off by a cut shape (hexagon, diamond…)
    if (n.roundish && pieceOf(p, 'avatar') === 'ygg' && ['angled', 'hex', 'diamond', 'shield', 'octagon', 'pentagon', 'star', 'tilted', 'gothic'].includes(p.chat?.shape)) return 'switches the shape to Circle';
    // these designs already draw round the avatar with the same parts
    if (n.notDesign?.includes(pieceOf(p, 'avatar'))) return `not with the ${STYLE_NAME(pieceOf(p, 'avatar'))} avatar design`;
    if (n.avKind) { p.chat.avatar = 'picture'; return 'Avatar style set to Picture, which this design needs.'; }
    if (n.roundish) { p.chat.shape = 'circle'; return 'Avatar shape set to Circle: a cut shape would cut this off.'; }
    return '';
}

/** The stylesheet a piece needs loaded, or null (Yggdrasil's own options are always loaded) */
export function pieceSheet(pc, id, still = false) {
    if (!isFamily(pc, id)) return null;
    // 3.17: while motion is Still, a style's Lite version of the piece, where it has one
    return `css/pieces/${pc}/${id}${still && PORT_PIECES_LITE[pc]?.includes(id) ? '-lite' : ''}.css`;
}
/** 3.17: a style's designs for a piece, as [id, label] for a settings list */
export const familyOptions = pc => famList(pc).map(([id]) => [id, optionLabel(pc, id)]);

/** Every class a piece can put on <html>, for clearing */
export const PIECE_CLASSES = Object.keys(PIECES).flatMap(pc => [
    ...(OWN[pc] || []).map(([id]) => `lrt-pc-${pc}-${id}`),
    ...famList(pc).map(([id]) => `lrt-pc-${pc}-${id}`),
]);
