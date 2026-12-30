// Defaults and fixed lists: themes, finishes, colour fields, seals, layout.
// Nothing here touches the page. (Themes are still stored as "profiles" so
// older settings and backups keep loading.)

import { BUILTIN_FONT_SETS, BUILTIN_PALETTES, FONT_CSS, LOOK_FONT_SET, SCENES, completePalette } from './pieces.js';
import { PORT_FINISHES, PORT_LOOKS, PORT_THEMES } from './ports.js';

export const MODULE = 'yggdrasil';
export const VERSION = '3.86.4';

export const FONTS = {
    asgard: 'https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Lora:ital,wght@0,400;0,500;1,400;1,500&display=swap',
    moonlit: 'https://fonts.googleapis.com/css2?family=Noto+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Noto+Serif:ital,wght@0,400;1,400&display=swap',
    tavern: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
    halcyon: 'https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=Inter:ital,wght@0,400;0,500;0,600;1,400;1,500&family=JetBrains+Mono:wght@400;500&display=swap',
    glass: 'https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&family=Figtree:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap',
    ink: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Source+Serif+4:ital,wght@0,400;0,600;1,400&family=Source+Sans+3:wght@400;500;600&display=swap',
    tva: FONT_CSS.bureau, amber: FONT_CSS.terminal, mystic: FONT_CSS.arcane, quest: FONT_CSS.quest,
    cathedral: FONT_CSS.cathedral, stream: FONT_CSS.stream, arcade: FONT_CSS.arcade, artdeco: FONT_CSS.artdeco, tome: FONT_CSS.tome,
};

// ---------------------------------------------------------------- looks ---
// A look is the whole style family a profile uses; colours are per profile.
export const LOOKS = [
    ['asgard', 'Parchment', 'Torn parchment, wax seals, gilded rules and a regal rail.'],
    ['moonlit', 'Moonlit', 'Soft night glass, quiet greys, amber names and moonlight-blue dialogue.'],
    ['tavern', 'Tavern', 'Charcoal surfaces, a rose accent and rounded bubbles with yours on the right.'],
    ['halcyon', 'Holographic', 'A holographic display: dark glass, a glowing accent edge, readouts, and a live scan while the AI writes.'],
    ['glass', 'Glass', 'Frosted, quiet and roomy: soft glass over a blurred backdrop, clean type and plenty of space. Pairs well with Layout → Panels → Centred.'],
    ['ink', 'Ink', 'Ink on paper: flat sheets, crisp hairline rules and quiet type, no blur or glow. Light or dark.'],
    ['tva', 'Control Panel', 'A 70s time-office console: a black grid screen in a bronze frame on a beige desk, glowing letter-spaced labels.'],
    ['amber', 'Amber Terminal', 'Old amber monitors: each message on its own CRT screen with scanlines, and a blinking cursor while the AI writes.'],
    ['mystic', 'Mystic', 'A faint rune circle turning behind the chat, gold rings round the avatars and rune scene breaks.'],
    ['quest', 'Fantasy Quest', 'Night forest and fireflies, rounded jewel-tone panels and gold avatar rings.'],
    // 3.59
    ['cathedral', 'Gilded Gothic', 'A midnight cathedral: fine gold linework on deep navy, pointed-arch avatars in gilded rings and name plaques.'],
    ['stream', 'Neon Stream', 'A streamer overlay: black glass, cut-corner boxes with a glowing neon line and HUD brackets.'],
    ['arcade', 'Pixel', 'An 8-bit game: chunky stepped boxes, pixel buttons and a night sky with pixel stars.'],
    ['artdeco', 'Art Deco', 'Onyx and gold: stepped Deco corners, a gold sunburst and octagon avatars in a Deco diamond.'],
    ['tome', 'Library', 'The Library and Lorekeeper in the chat: deep indigo, gold and lilac, Cormorant names and portrait cards.'],   // 3.64
    // 3.11: CharredButter's themes, brought in whole
    ...PORT_FINISHES,
];
// 3.31: every part of Yggdrasil's own looks is its own choice. A theme takes each part from its own
// look ('look'), from no look ('none'), or from any of these looks (p.finish[area] = look id).
// Classes: html.lrt-fin-<area>-<look>, and html.lrt-own-<look> for a look's private variables.
export const OWN_LOOKS = ['asgard', 'moonlit', 'tavern', 'halcyon', 'glass', 'ink', 'tva', 'amber', 'mystic', 'quest', 'cathedral', 'stream', 'arcade', 'artdeco', 'tome'];
// 3.59: the styles added after the boxes, names and avatars became rows: their sheets draw only what no row does
export const ROW_LOOKS = ['cathedral', 'stream', 'arcade', 'artdeco', 'tome'];
export const FINISH_AREAS = [
    ['messages', 'Messages', 'The message cards: their surface, border and glow'],
    ['names', 'Names', 'The name above a message and its timestamp'],
    ['avatar', 'Avatar', 'Rings and frames round the pictures, and the side portrait'],
    ['text', 'Text colours', 'Dialogue, actions and headings inside messages'],
    ['hr', 'Scene breaks', 'The rule between scenes'],
    ['thinking', 'Thinking', 'The thinking block'],
    ['composer', 'Typing box', 'Where you type, and its buttons'],
    ['panels', 'Panels', 'Settings panels, lists and pop-ups'],
    ['chrome', 'Page, rail and menus', 'The top bar or rail, menus, selection colour and the page itself'],
];
export const GLASS_SEES = [['look', 'Theme default'], ['solid', 'Solid'], ['light', 'A little see-through'], ['glassy', 'Glassy'], ['clear', 'Very glassy']];
export const GLASS_BLURS = [['look', 'Theme default'], ['none', 'None (fastest)'], ['light', 'Light'], ['medium', 'Medium'], ['strong', 'Strong'], ['heavy', 'Heavy']];
export const ROOMY = [['look', 'Theme default (on for Glass)'], ['on', 'On'], ['off', 'Off']];
export const MODERN_LOOKS = ['moonlit', 'tavern', 'halcyon', 'glass', 'ink', 'tva', 'amber', 'mystic', 'quest', 'cathedral', 'stream', 'arcade', 'artdeco', 'tome', ...PORT_LOOKS];
export const isModern = look => MODERN_LOOKS.includes(look);

// ------------------------------------------------------------- profiles ---
// Colour fields for the parchment look
export const COLOR_FIELDS = [
    ['bg', 'Fallback behind everything'],
    ['stripe', 'Avatar stripe'],
    ['gold', 'Gold / main accent'],
    ['accent2', 'Second accent'],
    ['text', 'Text on dark areas'],
    ['hint', 'Helper text'],
    ['parch', 'Parchment'],
    ['ink', 'Ink'],
    ['inkQuote', 'Ink: quotes and names'],
    ['inkEm', 'Ink: italics'],
    ['rule', 'Gilded rules'],
    ['waxChar', 'Character seal colour'],
    ['waxUser', 'Your seal colour'],
];
// Colour fields for the modern looks
export const MODERN_COLOR_FIELDS = [
    ['bg', 'Background'],
    ['surface', 'Panels and bars'],
    ['gold', 'Accent'],
    ['text', 'Interface text'],
    ['muted', 'Muted text'],
    ['bubbleChar', 'Character messages'],
    ['bubbleUser', 'Your messages'],
    ['quote', 'Dialogue ("quotes")'],
    ['em', 'Italics (*asterisks*)'],
];
// Halcyon adds a warm accent for anything live (writing, stop button)
export const HALCYON_COLOR_FIELDS = [...MODERN_COLOR_FIELDS, ['warm', 'Warm accent']];
// 3.10: the newer styles use the warm accent too (Control Panel's desk highlights, the terminal stripes, Quest's buttons)
const WARM_LOOKS = ['halcyon', 'tva', 'amber', 'mystic', 'quest', 'cathedral', 'stream', 'arcade', 'artdeco', 'tome', ...PORT_LOOKS];
// 3.20: looks whose chat column is a page get a Paper colour (src/settings/paper.js)
export const PAPER_LOOKS = ['typewriter', 'grimoire', 'thornfield'];
const withPaper = list => [list[0], ['paper', 'Paper'], ...list.slice(1)];
// 3.21: Headings and Chat text, on every look; empty is the theme's own
// 3.64.4: your own messages' text, dialogue and italics (empty: the same as the character's)
// 3.75: and the border of your messages' box
export const OPTIONAL_COLOR_FIELDS = [['head', 'Headings'], ['chatText', 'Chat text'], ['userText', 'Your text'], ['userQuote', 'Your dialogue'], ['userEm', 'Your italics'], ['userEdge', 'Your messages\' border']];
const baseFieldsFor = look => PAPER_LOOKS.includes(look) ? withPaper(HALCYON_COLOR_FIELDS)
    : (WARM_LOOKS.includes(look) ? HALCYON_COLOR_FIELDS : isModern(look) ? MODERN_COLOR_FIELDS : COLOR_FIELDS);
export const colorFieldsFor = look => [...baseFieldsFor(look), ...OPTIONAL_COLOR_FIELDS];
// colours left empty until you set one (the swatch shows what the theme uses)
export const AUTO_COLOR_KEYS = ['hint', 'paper', 'head', 'chatText', 'userText', 'userQuote', 'userEm', 'userEdge'];
// 3.21: the Colours tab, in groups (seal colours stay with the seals)
export const COLOR_GROUPS = {
    page: ['bg', 'paper', 'surface', 'stripe'],
    accents: ['gold', 'accent2', 'warm'],
    messages: ['bubbleChar', 'bubbleUser', 'userEdge', 'parch'],
    seals: ['waxChar', 'waxUser'],   // 3.75: All colours lists them too
    text: ['head', 'chatText', 'userText', 'text', 'muted', 'hint', 'ink'],
    inmsg: ['quote', 'em', 'inkQuote', 'inkEm', 'rule', 'userQuote', 'userEm'],
    // 3.34: the Customize window puts each text colour beside its other settings
    msgtext: ['chatText', 'userText', 'ink'],
    uitext: ['head', 'text', 'muted', 'hint'],
    dialogue: ['quote', 'userQuote', 'inkQuote'],
    actions: ['em', 'userEm', 'inkEm'],
    deco: ['rule'],
};
// looks whose plain message text is drawn in the Italics colour
export const PROSE_EM_LOOKS = ['typewriter'];
export const SEAL_COLOR_KEYS = ['waxChar', 'waxUser'];

export const SEAL_POSITIONS = [
    ['left', 'Bottom left'],
    ['right', 'Bottom right'],
    ['center', 'Bottom centre'],
    ['split', 'Split: character left, you right'],
    ['splitR', 'Split: character right, you left'],
];
// Character names in chat (Advanced tab). Off = each look's own name style.
export const NAME_DEFAULTS = { on: false, font: '', size: 1.2, weight: '700', italic: false, case: 'none', spacing: .05, charColor: '', userColor: '' };
export const NAME_WEIGHTS = [['400', 'Regular'], ['500', 'Medium'], ['600', 'Semibold'], ['700', 'Bold'], ['800', 'Extra bold']];
// Size and weight for the three font families (Advanced → Fonts and images).
export const FONT_DEFAULTS = {
    headSize: '', headWeight: '', headCase: '', headSpacing: 0, headStyle: '',
    chatSize: '', chatWeight: '', chatCase: '', chatSpacing: 0, chatStyle: '',
    uiSize: '', uiWeight: '', uiCase: '', uiSpacing: 0, uiStyle: '',
};   // sizes: '' (the look's own), '1.2em' or '18px'
export const FONT_WEIGHTS = [['', 'Theme default'], ['300', 'Light'], ['400', 'Regular'], ['500', 'Medium'], ['600', 'Semibold'], ['700', 'Bold'], ['800', 'Extra bold'], ['900', 'Black']];
export const FONT_CASES = [['', 'Theme default'], ['none', 'As written'], ['uppercase', 'UPPERCASE'], ['small-caps', 'Small caps'], ['capitalize', 'Capitalised']];
export const FONT_STYLES = [['', 'Theme default'], ['normal', 'Upright'], ['italic', 'Italic']];
export const NAME_CASES = [['none', 'As written'], ['uppercase', 'UPPERCASE'], ['small-caps', 'Small caps'], ['capitalize', 'Capitalised']];

// Scene breaks (--- or *** in a message). 'look' keeps each look's own divider.
export const BREAK_DEFAULTS = { style: 'look', line: 'solid', fade: false, orn: 'none', glyph: '✦', color: '', width: 60, space: 1.4, thick: 1, size: 1, dWidth: 0, dSpace: 0, dColor: '', align: 'center' };   // 3.76: d*: over a brought-in drawing (0 / empty: its own)
// 3.48: the rows of a scene break
export const BREAK_LINES = [['none', 'None'], ['solid', 'Solid'], ['double', 'Double'], ['dashed', 'Dashed'], ['dotted', 'Dotted'], ['steps', 'Deco steps'], ['ticks', 'HUD ticks'], ['taper', 'Tapered']];   // 3.56: steps, ticks, taper
export const BREAK_LENGTHS = [['0', 'Own'], ['100', 'Full'], ['75', '¾'], ['50', 'Half'], ['25', '¼']];   // 3.85
export const BREAK_ORNS = [['none', 'None'], ['one', 'One in the middle'], ['three', 'Three in a row'], ['dots', 'With dots either side']];
export const BREAK_STYLES = [
    ['look', "Theme default"],
    ['line', 'Single line'],
    ['double', 'Double line'],
    ['fade', 'Line that fades at the ends'],
    ['ornament', 'Line with an ornament'],
    ['glyphs', 'Three ornaments, no line'],
    ['space', 'Blank space only'],
    // 3.12: the brought-in styles' own breaks, for any theme (css/pieces/hr/<id>.css)
    ['comic', 'Dotted rule'],
    ['cyberdeck', 'Circuit trace'],
    ['aphelion', 'Orbit'],
    ['grimoire', 'Moon phases'],
    ['thornfield', 'Rose on a stem'],
    ['mosaic', 'Quatrefoil'],
    ['journal', 'Pen squiggle'],
    ['typewriter', 'Typed #'],
];
export const BREAK_GLYPHS = ['✦', '◆', '❖', '❦', '❧', '⚜', '✠', '☽', '★', '⁂', '•', '~'];
// Dialogue ("…"), actions (*…*) and thoughts. Off = each look's own.
export const SPEECH_DEFAULTS = {
    on: false,
    qColor: '', qBold: false, qItalic: false, qMark: 'none',
    aColor: '', aItalic: true, aDim: false,
    tSource: 'none', tColor: '', tItalic: true, tMark: 'none',
};
export const SPEECH_MARKS = [['none', 'Plain'], ['tint', 'Soft highlight'], ['underline', 'Underline']];
export const THOUGHT_SOURCES = [
    ['none', 'Not used'],
    ['code', '`Backticks`'],
    ['strong', '**Bold**'],
    ['del', '~~Strikethrough~~'],
];
export const THOUGHT_MARKS = [['none', 'Plain'], ['tint', 'Soft highlight'], ['pill', 'Rounded pill']];
// Chat layout, in three parts (3.3): the message (the box the text sits in),
// the avatar beside it, and a banner (a picture inside it). 'look' keeps the
// style's own. Ideas from Moonlit Echoes' message styles, written afresh.
// 3.15: interface pieces (step 4). Saved with the theme in p.iface; 'look' = the style's own.
export const IF_COMPOSERS = [['look', 'Theme default'], ['plain', 'Plain bar'], ['card', 'Card'], ['pill', 'Rounded pill'], ['float', 'Floating glass over the chat'], ['index', 'Index card'], ['sheet', 'Typing sheet'], ['terminal', 'Terminal line'], ['inked', 'Inked box']];
export const IF_CONTROLS = [['look', 'Theme default'], ['plain', 'Plain: outlines only'], ['matched', 'Matched to the palette'], ['terminal', 'Terminal'], ['inked', 'Inked, with a hard shadow']];
export const IF_PANELS = [['look', 'Theme default'], ['solid', 'Solid'], ['glass', 'Frosted glass'], ['paper', 'Paper'], ['terminal', 'Terminal screen'], ['inked', 'Inked, with a hard shadow']];
export const IF_CORNERS = [['look', 'Theme default'], ['square', 'Square'], ['soft', 'Slightly rounded'], ['round', 'Rounded']];
export const IF_HEADERS = [['look', 'Theme default'], ['plain', 'Plain'], ['rule', 'With a rule under them'], ['caps', 'Small capitals'], ['display', 'In the heading font and warm colour'], ['terminal', 'Terminal: // CAPS']];
export const IF_POPUPS = [['follow', 'Like the panels'], ['look', 'Theme default']];
export const IF_LISTS = [['look', 'Theme default'], ['cards', 'Cards'], ['lines', 'Rows with a line between'], ['compact', 'Compact: small pictures, no descriptions']];
export const IF_SCROLL = [['look', 'Theme default'], ['thin', 'Thin and quiet'], ['accent', 'Thin, in the accent'], ['block', 'Chunky block'], ['hidden', 'Hidden']];
export const IF_SELECT = [['look', 'Theme default'], ['accent', 'Accent'], ['ink', 'Inverted ink'], ['highlighter', 'Highlighter yellow']];
export const IF_FOCUS = [['look', 'Theme default'], ['ring', 'Accent ring'], ['glow', 'Soft glow'], ['dashed', 'Dashed outline']];
export const IF_TYPING = [['look', 'Theme default'], ['quiet', 'Quiet italic'], ['pill', 'A small pill'], ['terminal', 'Terminal, with a cursor']];
// 3.15: one icon set everywhere (Decision 3), the same for every theme: ui().icons
export const ICON_SETS = [['fa', 'Font Awesome (or a brought-in style\'s own icons)'], ['lucide', 'Lucide: clean outlines'], ['tabler', 'Tabler: rounder outlines'], ['phosphor', 'Phosphor: light and even'], ['phosphor-bold', 'Phosphor Bold: heavier outlines'], ['phosphor-duotone', 'Phosphor Duotone: two tones'], ['phosphor-fill', 'Phosphor Fill: solid shapes']];
export const ICON_AREAS = [['top', 'Top bar and menu'], ['mes', 'Message buttons'], ['comp', 'Message box'], ['pan', 'Panels, dialogs and notices']];
export const ICON_DEFAULTS = { set: 'fa', size: 1, top: true, mes: true, comp: true, pan: true, swaps: [], rail: {}, railFollow: true };   // 3.69: railFollow   // 3.59: swaps, single icons swapped
// 3.33: corners are Theme default or your own four sizes in pixels (top left, top right, bottom right,
// bottom left). link: typing one sets all four. cut: angled cuts instead of rounding (messages only).
// mode 'messages' (avatar only): the same as the message corners.
export const CORNER_DEFAULT = { mode: 'look', tl: 12, tr: 12, br: 12, bl: 12, link: true, cut: false };
export const IFACE_DEFAULTS = { composer: 'look', panels: 'look', corners: 'look', headers: 'look', popups: 'follow', lists: 'look', select: 'look', focus: 'look', icons: 'look' };
export const CHAT_DEFAULTS = {
    // the message
    style: 'look',               // card, bubble, flat, vn, chatapp, log
    avPlace: 'look',             // 3.33: the avatar inside the message box, outside it, or as the style has it
    avInGap: 14,                 // 3.85.3: inside the box: the space between the picture and the text (px)
    avFocusY: 'own', avFocusX: 'center', avZoom: 100,   // 3.53: which part of the picture shows, and how close
    avTilt: 0, avTiltAlt: 'none',                       // 3.53: the picture at an angle, and which way each message leans
    ptTop: 'own',                                       // 3.57: a portrait's top: its own, a round arch or a pointed Gothic arch
    userSide: 'look',            // alternate sides: the style's own, 'left' (off) or 'right' (on)
    cornerStyle: 'look', cornerWhich: 'all', cornerOther: 'square', cornerMirror: true,   // corners: a style, the corners it goes on, the rest
    mesShadow: 'look', mesBorder: 'look', mesSurface: 'look', mesEdge: 'look', avCorners: 'look', dropCap: 'look', indent: 'look', measure: 0, ink: 'none', ligatures: true, mesImg: 'look', avPx: 0, avPxPhone: 0, swipes: 'look', mesButtons: 'look', mesButtonSize: 1, speakers: 'look',
    thinking: 'auto',            // 3.11: the thinking block: auto, quiet, box, hidden
    // the avatar
    // 3.7: the avatar no longer follows the style (finish); every part is its own setting
    avatar: 'picture',           // portrait, panel, picture, letter, own, none (3.22.1: Tall card merged into Portrait)
    shape: 'circle',             // picture and letter: circle, rounded, square, tall, angled, hex, diamond, shield
    avRing: 'strong',            // the outline: none, line, strong, ring, hair, edge, shadow
    avRadius: 12,                // rounded square and tall rectangle
    avGlow: false, avGlowColor: '',
    letterColor: '', letterBg: '',
    stripe: 'off', stripeRound: false, sticky: true,   // the stripe behind the avatar; portrait and tall: whether it travels
    stripeEdge: 'line',          // the stripe's edge on the message side: none, line, bar (a thick gold bar)
    avFrame: 'none',             // a frame inset into the picture: none, line, double, ornate
    // 3.86: Panel (Avatar → Kind): the picture on top, fading at its foot into a band with the name, details and buttons
    // 3.86.4: a line between messages, halfway across the gap: none, solid, dashed, dotted, double
    divLine: 'none', divColor: 'line', divHex: '', divAlpha: 100, divThick: 1, divLen: 100, divAlign: 'center', divFade: false,
    pnW: 210, pnH: 320, pnFade: 30, pnRadius: 14, pnBand: '', pnArt: true, pnBtns: 'panel', pnUser: 'panel',
    rippleW: 160, rippleMW: 90, rippleHideUser: false, portraitArt: false, portraitW: 175,   // 3.22.1: the full-size art in the portrait, and its width (per theme)
    noAvatarBorder: false,
    // the banner (a picture inside the message)
    art: 'none',                 // top, echo (fade), whisper (wide), watermark
    artHideUser: false, artHideMobile: false,
    bannerH: 120, bannerAlign: 'top', markOpacity: 14,
    echoW: 30, echoH: 300, echoMW: 35, echoMH: 220,
    whisperW: 50, whisperAlign: 'center',
    fullArt: false,              // full-size pictures instead of thumbnails
    vnHeight: 40, vnFade: true,  // SillyTavern's own Visual Novel Mode (no longer in the panel)
    // text and details
    letter: 0, paraTop: 0, paraBottom: .7, justify: false, userNameSize: 0,
    details: false, detailsDur: .4,
    ctxStyle: 'look', ctxColor: '', ctxThick: 2,
    stickyPic: false,            // 3.30: picture and letter avatars travel down long messages too
    // (3.30: the favourite mark and the icon set are interface settings, ui.favSymbol / ui.icons; the
    // per-theme copies that were left over from 3.0 and 3.15 are deleted when settings load)
};
// 3.30: the details under the avatar (message number, time, reply time, tokens), restyled
// 3.53: the details are the three SillyTavern shows under the picture (number, reply time, tokens); the time
// sent stays by the name unless asked for. How they look is rows: arrangement, shape, separator, icons,
// fill, border, padding (the old 'look' list is migrated by migrateMeta)
export const META_DEFAULTS = {
    place: 'look', num: true, time: false, gen: true, tok: true,
    arrange: 'inline', shape: 'plain', sep: 'dot', icons: false, fill: 'none', fillHex: '', border: 'none', borderHex: '', pad: 0,
    size: .8, color: '', font: 'ui', align: 'right',
    numFmt: 'hash', timeFmt: 'st', tokFmt: 't',
};
export const META_PLACES = [['look', 'Theme default'], ['avatar', 'Under the picture'], ['name', 'On the name line'], ['under', 'Under the name'], ['footer', 'Along the bottom of the message'], ['fade', "On the portrait card's picture"]];
export const AV_FOCUS_Y = [['own', "Style's own"], ['top', 'Top'], ['upper', 'Upper'], ['center', 'Centre'], ['lower', 'Lower'], ['bottom', 'Bottom']];
export const AV_FOCUS_X = [['left', 'Left'], ['center', 'Centre'], ['right', 'Right']];
export const PT_TOPS = [['own', "Style's own"], ['arch', 'Round arch'], ['gothic', 'Gothic arch']];
export const AV_TILT_ALTS = [['none', 'Same'], ['speaker', 'Yours'], ['alternate', 'Alternating']];
export const META_ARRANGES = [['inline', 'In a row'], ['stack', 'Stacked'], ['list', 'Labelled list']];
export const META_SHAPES = [['plain', 'Plain'], ['pill', 'Pills'], ['box', 'Boxes'], ['bar', 'Bar'], ['group', 'One pill']];
export const META_SEPS = [['dot', '·'], ['bar', '|'], ['slash', '/'], ['none', 'None']];
export const META_FILLS = [['none', 'None'], ['tint', 'Tint'], ['surface', 'Surface'], ['custom', 'Your own']];
export const META_BORDERS = [['none', 'None'], ['line', 'Line'], ['accent', 'Accent'], ['custom', 'Your own']];
const OLD_META_LOOKS = { plain: {}, chips: { shape: 'pill', fill: 'tint', border: 'line' }, strip: { shape: 'bar', border: 'line' }, icons: { icons: true, sep: 'none' } };
/** 3.53: the old Look list into rows; the time sent off where the details were never placed */
export function migrateMeta(p) {
    const m = p.meta ??= {};
    if (m.v !== 2) {
        Object.assign(m, OLD_META_LOOKS[m.look] || {});
        delete m.look;
        if (!m.place || m.place === 'look') m.time = false;
        m.v = 2;
    }
    // 3.53.1: "Stacked under a picture, in a row elsewhere" was retired: it becomes what it showed
    if (!m.arrange || m.arrange === 'auto') m.arrange = m.place === 'avatar' ? 'stack' : 'inline';
    p.meta = { ...META_DEFAULTS, ...m };
    return p;
}
export const META_FONTS = [['ui', 'Interface font'], ['chat', 'Chat font'], ['head', 'Heading font'], ['mono', 'Monospace']];
export const META_ALIGNS = [['right', 'Right'], ['left', 'Left'], ['speaker', 'The speaker\'s side']];
export const META_NUM_FMTS = [['hash', '#12'], ['plain', '12'], ['no', 'No. 12'], ['word', 'Message 12']];
export const META_TIME_FMTS = [['st', 'As SillyTavern shows it'], ['time', 'Time only (9:41 PM)'], ['short', 'Date and time (Nov 14, 9:41 PM)'], ['relative', 'How long ago (2 hours ago)']];
export const META_TOK_FMTS = [['t', '312t'], ['tk', '312 tk'], ['word', '312 tokens']];
export const USER_SIDES = [['look', "Theme default"], ['left', 'Off: everyone on the left'], ['right', 'On: yours on the right']];
export const CHAT_STYLES = [
    ['look', "Theme default"],
    ['card', 'Card: a full-width box'],
    ['bubble', 'Bubble: only as wide as the text'],
    ['flat', 'Flat: no box, a line between messages'],
    ['vn', 'Visual novel: a dialogue box with a name plate'],
    ['chatapp', 'Chat app: one bubble per paragraph'],
    ['log', 'Log: full-width rows, names in a side column'],
];
export const CORNER_SHAPES = [['square', 'Square'], ['soft', 'Slightly rounded'], ['round', 'Rounded'], ['pill', 'Very rounded'], ['angled', 'Angled, cut']];
// 3.14: text extras and pictures in messages
export const DROP_CAPS = [['look', 'Theme default'], ['none', 'None'], ['opening', 'The story\'s first letter'], ['every', 'Every reply from the character']];
export const INDENTS = [['look', 'Theme default'], ['none', 'None: space between paragraphs'], ['first', 'Indent every paragraph after the first'], ['all', 'Indent every paragraph']];
export const INKS = [['none', 'Plain'], ['ribbon', 'Uneven ribbon ink'], ['gilt', 'Gold-leaf bold and headings'], ['soft', 'Soft bleed into the paper']];
export const MES_IMAGES = [['look', 'Theme default'], ['plain', 'Plain'], ['candle', 'Candlelit'], ['print', 'Greyscale print'], ['taped', 'Taped photo'], ['inked', 'Inked panel'], ['leaded', 'Leaded frame'], ['polaroid', 'Polaroid']];
// 3.14: swipes, the message's buttons, and telling speakers apart
export const SWIPE_STYLES = [['look', 'Theme default'], ['compact', 'Compact: small arrows and count'], ['faint', 'Faint until you point at the message'], ['hover', 'Only when you point at the message (always shown on touch screens)'], ['nocount', 'Arrows only, no count']];
export const MES_BUTTONS = [['look', 'Theme default'], ['always', 'Always shown'], ['faint', 'Faint until you point at the message'], ['hover', 'Only when you point at the message (always shown on touch screens)']];
export const SPEAKER_MARKS = [['look', 'Theme default'], ['none', 'Nothing extra'], ['rail', 'A rail on the speaker\'s side: accent for characters, warm for you'], ['tint', 'Your messages tinted with the accent'], ['quiet', 'Your messages a little quieter']];
// 3.14: the box's edges, drawn as a mask
export const MES_EDGES = [['look', 'Theme default'], ['none', 'Clean'], ['parch', 'Torn top and bottom'], ['torn', 'Torn along the foot'], ['ragged', 'Torn off a pad, top and foot'], ['punched', 'Punched holes down the side']];
// 3.14: the avatar's corners, for the shapes that have them
export const AV_CORNERS = [['look', 'As the shape'], ['soft', 'Slightly rounded'], ['round', 'Rounded'], ['pill', 'Very rounded'], ['messages', 'Same as the message corners']];
export const MES_CORNERS = [['look', "Theme default"], ...CORNER_SHAPES];
export const CORNER_WHICH = [
    ['all', 'All'], ['top', 'Top'], ['bottom', 'Bottom'], ['left', 'Left'], ['right', 'Right'],
    ['tl', 'Top left'], ['tr', 'Top right'], ['bl', 'Bottom left'], ['br', 'Bottom right'],
    ['tlbr', 'Top left and bottom right'], ['trbl', 'Top right and bottom left'],
    ['notl', 'All but top left'], ['notr', 'All but top right'], ['nobl', 'All but bottom left'], ['nobr', 'All but bottom right'],
];
export const AV_FRAMES = [['none', 'None'], ['line', 'A thin inner line'], ['double', 'A double inner line'], ['ornate', 'Ornate: double line with filigree corners']];
export const STRIPES = [['on', 'On'], ['off', 'Off']];
// 3.48: the thinking as rows (p.think); the old designs are sets of them
export const THINK_DEFAULTS = { show: 'shown', header: 'line', marker: 'arrow', font: 'message', caps: false, italic: false, soft: false, color: 'faint', hex: '', line: 'solid', lw: 1, tint: false, size: .9, dSize: 0, dFont: 'own', dItalic: 'own', dHex: '' };   // 3.76: d*: over a brought-in design (0 / own / empty: its own)
export const THINK_PRESETS = {
    quiet: {}, box: { header: 'box', size: .92 }, hidden: { show: 'hidden' },
    carbon: { font: 'mono', caps: true, color: 'carbon', line: 'dashed', soft: true },
    orbit: { marker: 'ring', italic: true, line: 'fade' },
    terminal: { marker: 'brackets', font: 'mono', caps: true, color: 'accent', lw: 2, tint: true, size: .82 },
};
export const THINK_SHOWS = [['shown', 'Above the reply'], ['hidden', 'Behind the lightbulb']];
export const THINK_HEADERS = [['line', 'One faint line'], ['box', 'A box']];
export const THINK_MARKERS = [['arrow', 'Arrow'], ['ring', 'Turning ring'], ['brackets', '[+] and [-]'], ['none', 'Nothing']];
export const THINK_FONTS = [['message', 'As the message'], ['mono', 'Typewriter (mono)']];
export const THINK_COLORS = [['faint', 'Faint'], ['accent', 'Accent'], ['carbon', 'Carbon blue'], ['custom', 'Your own']];
export const THINK_LINES = [['solid', 'Solid'], ['dashed', 'Dashed'], ['fade', 'Fading'], ['none', 'None']];
export const THINKING_STYLES = [
    ['auto', 'Theme default: Quiet (the brought-in styles keep their own)'],
    ['quiet', 'Quiet: one faint line that opens to quiet text'],
    ['box', 'Box: a box matched to the style'],
    ['hidden', 'Hidden: shown with the lightbulb in the message\'s buttons'],
    ['carbon', 'Carbon copy: typed in faint blue, as on a carbon'],
    ['orbit', 'Orbit: a small turning ring, the thoughts set in italic'],
    ['terminal', 'Terminal: [+] THINKING, opening to a monospace log'],
];
export const STRIPE_EDGES = [['none', 'None'], ['line', 'A thin line'], ['bar', 'A thick gold bar']];
export const AV_RINGS = [
    ['none', 'None'],
    ['line', 'Thin accent line'],
    ['strong', 'Line'],
    ['ring', 'Ring with a gap'],
    ['hair', 'Hairline'],
    ['edge', 'Soft accent edge'],
    ['shadow', 'Soft shadow, no line'],
];
export const BG_SCENES = SCENES;
// 3.16 (step 5): what happens to the wallpaper (or scene) behind the chat, and a moving effect over it
export const WALL_FX = [['none', 'None'], ['tint', 'Tint in the accent'], ['dim', 'Dim'], ['fade', 'Fade into the page colour'], ['vignette', 'Darker at the edges'], ['blur', 'Blur'], ['grey', 'Greyscale'], ['sepia', 'Sepia'], ['duotone', 'Duotone in the accent'], ['halftone', 'Halftone screen'], ['glass', 'Stained glass']];
export const AMBIENTS = [['look', "The scene's own"], ['none', 'None'], ['fireflies', 'Fireflies'], ['dust', 'Gold dust'], ['stars', 'Twinkling stars'], ['runes', 'Turning rune circle'], ['sparkles', 'Sparkles'], ['glitch', 'Glitch bursts'], ['snow', 'Snow'], ['embers', 'Rising embers'], ['rain', 'Rain']];
export const BG_PATTERNS = [['look', "Theme default"], ['none', 'None'], ['dots', 'Dot grid'], ['grid', 'Square grid'], ['lines', 'Diagonal lines']];
export const MES_SHADOWS = [['look', "Theme default"], ['none', 'None'], ['soft', 'Soft'], ['strong', 'Strong'], ['glow', 'Accent glow'],
    // 3.13: the brought-in styles' kinds of depth, for any style
    ['hard', 'Hard offset, inked'], ['neon', 'Neon glow'], ['candle', 'Warm candle glow'], ['sheen', 'Satin sheen'], ['lifted', 'Lifted paper'], ['cabochon', 'Poured glass']];
export const MES_BORDERS = [['look', "Theme default"], ['none', 'None'], ['thin', 'Thin line'], ['accent', 'Accent line'], ['edge', "Accent edge on the avatar's side"],
    // 3.13
    ['inked', 'Inked line'], ['neon', 'Neon line'], ['double', 'Double gold rule'], ['lead', 'Lead came'],
    ['brackets', 'Corner brackets'], ['dashed', 'Dashed line'], ['tape', 'Taped corners'], ['vine', 'Gold vine margins'], ['briar', 'Briar stems']];
// 3.13: what the message box is made of, drawn over its colour
export const MES_SURFACES = [['look', 'Theme default'], ['solid', 'Plain: just the colour'], ['glass', 'Frosted glass'],
    ['parchment', 'Parchment grain'], ['vellum', 'Vellum with a soft edge'], ['ruled', 'Ruled paper'],
    ['typed', 'Typing paper'], ['satin', 'Satin'], ['damask', 'Flocked damask'],
    ['halftone', 'Halftone dots'], ['scanlines', 'Scanlines']];
export const AVATAR_STYLES = [
    ['portrait', 'Portrait: a tall picture beside the message'],
    ['picture', 'Picture: a small picture in a shape'],
    ['letter', 'Letter: an initial in a shape'],
    ['own', 'The style\'s own: as a brought-in style (Cyberdeck, Mosaic…) draws it'],
    ['none', 'None'],
];
export const AVATAR_SHAPES = [
    ['own', "The frame's own (with a style's frame)"],
    ['circle', 'Circle'], ['rounded', 'Rounded square'], ['square', 'Square'],
    ['tall', 'Tall rectangle'], ['arch', 'Arch'], ['blob', 'Blob'], ['angled', 'Angled corner'], ['hex', 'Hexagon'], ['octagon', 'Octagon'], ['pentagon', 'Pentagon'],
    ['diamond', 'Diamond'], ['tilted', 'Tilted square'], ['shield', 'Shield'], ['star', 'Star'], ['gothic', 'Gothic arch'],
];
export const ART_STYLES = [
    ['none', 'None'],
    ['top', 'Top banner: a strip across the top of the message'],
    ['echo', 'Fade: the portrait fades in from the side'],
    ['whisper', 'Wide: a wide picture across the message'],
    ['watermark', 'Watermark: a faint picture behind the text'],
];
export const ALIGNS = [['top', 'Top'], ['center', 'Centre'], ['bottom', 'Bottom']];
export const CTX_STYLES = [['look', "SillyTavern's own"], ['solid', 'Solid line'], ['dashed', 'Dashed line'], ['dotted', 'Dotted line'], ['double', 'Double line'], ['none', 'Hidden']];
// Background, glass and finish
export const GLASS_DEFAULTS = {
    bgBlur: 0, bgOpacity: 100,
    chatBg: '', chatBlur: 0, chatBlurMobile: 0, pattern: 'look', scene: 'look',
    wall: 'none', wallStrength: 60, ambient: 'look', ambientStrength: 100,   // 3.16: step 5
    railColor: '', railClear: false, iconColor: '',
    square: false, chatFade: false,
    see: 'look', blur: 'look', roomy: 'look',   // 3.31: glass and roomy lists for any style
};
// Phones and tablets (1000px and below, SillyTavern's own split)
export const PHONE_DEFAULTS = {
    hideScroll: true, inputRow: false, inlineMeta: false, fullPanels: true,
    slimBars: false, kbHide: false, scrollHide: false, dockMenu: true,   // 3.62: room for the chat
    padMobile: false, padDesktop: false,
    qrRows: 2, qrBelow: false, hotswapScroll: false,
    // 3.23: lighter drawing on phones: flat messages (no shadows or glows), plain message-button glyphs
    // (no icon-set masks), and a plain backdrop (no scene decorations or moving effects). Blur: phoneMotion.noBlur.
    liteShadow: true, liteIcons: true, liteScene: true,
};
export const QR_ROWS = [['1', 'One row'], ['2', 'Two rows'], ['3', 'Three rows']];
// Tracker styles moved to the Tracker Styles extension in 2.9. These stay so saved
// profiles keep their tracker settings, which Tracker Styles can import.
// (Was: Tracker tab, for trackers whose templates use the trk-* classes.)
// Three parts, each styled on its own: the top line, the fold button, the cards inside,
// each with its own colours (empty = the style's own, from the look).
export const TRACKER_COLOURS = {
    top: [['Accent', 'Labels, icons and edges'], ['Ink', 'Text'], ['Fill', 'Background'], ['Line', 'Borders and rules'], ['Label', 'The Time, Location… labels']],
    fold: [['Accent', 'Arrows and edges'], ['Ink', 'Text'], ['Fill', 'Background'], ['Line', 'Borders and rules'], ['Label', 'The button\'s words']],
    cards: [['Accent', 'Edges and rules'], ['Ink', 'Text'], ['Fill', 'Card background'], ['Line', 'Borders and rules'], ['Label', 'Grooming, Outfit… labels'], ['Name', 'Character names']],
};
const colourKeys = Object.fromEntries(Object.entries(TRACKER_COLOURS).flatMap(([part, list]) => list.map(([k]) => [part + k, ''])));
export const TRACKER_DEFAULTS = {
    v: 2,
    style: 'chips', top: 'chips', fold: 'chips', cards: 'chips',
    size: 86, accent: '', labels: false, icons: true,
    present: true, npcs: true, foldWords: '', foldOpen: false, cardMin: 230,
    ...colourKeys,
    // the <hr> after the tracker
    hr: 'hide', hrGlyph: '✦', hrColor: '', hrWidth: 100, hrSpace: .6, hrThick: 1, hrSize: 1,
};
export const TRACKER_HR = [
    ['hide', 'Hidden'],
    ['scene', 'Same as the scene breaks'],
    ['line', 'Single line'],
    ['double', 'Double line'],
    ['fade', 'Line that fades at the ends'],
    ['ornament', 'Line with an ornament'],
    ['glyphs', 'Three ornaments, no line'],
    ['space', 'Blank space only'],
    // 3.12: the brought-in styles' own breaks, for any theme (css/pieces/hr/<id>.css)
    ['comic', 'Dotted rule'],
    ['cyberdeck', 'Circuit trace'],
    ['aphelion', 'Orbit'],
    ['grimoire', 'Moon phases'],
    ['thornfield', 'Rose on a stem'],
    ['mosaic', 'Quatrefoil'],
    ['journal', 'Pen squiggle'],
    ['typewriter', 'Typed #'],
];
// A preset sets all three parts and the label and icon switches.
export const TRACKER_PRESETS = {
    ledger: { top: 'ledger', fold: 'ledger', cards: 'ledger', labels: true, icons: false },
    chips: { top: 'chips', fold: 'chips', cards: 'chips', labels: false, icons: true },
    banner: { top: 'banner', fold: 'banner', cards: 'banner', labels: true, icons: false },
    minimal: { top: 'plain', fold: 'link', cards: 'compact', labels: true, icons: false },
    framed: { top: 'tiles', fold: 'centered', cards: 'framed', labels: true, icons: false },
    bold: { top: 'tags', fold: 'bar', cards: 'stacked', labels: false, icons: true },
};
export const TRACKER_STYLES = [
    ['off', 'Off: leave the tracker as it is'],
    ['ledger', 'Ledger: a quiet labelled line and ruled cards'],
    ['chips', 'Chips: icon chips and soft cards'],
    ['banner', 'Banner: a status strip in the rail\'s colours'],
    ['minimal', 'Minimal: plain text, a link and a compact list'],
    ['framed', 'Framed: tiles, a centred label and framed cards'],
    ['bold', 'Bold: solid tags, a bar and stacked cards'],
    ['mix', 'Mixed: each part set below'],
];
export const TRACKER_TOP = [
    ['ledger', 'Ledger: a labelled line with a rule'],
    ['chips', 'Chips: filled rounded chips'],
    ['outline', 'Outline: rounded chips, no fill'],
    ['banner', 'Banner: a joined strip in the rail\'s colours'],
    ['tiles', 'Tiles: separate boxes, label over value'],
    ['plain', 'Plain: one line of text with dots between'],
    ['tags', 'Tags: solid accent tags'],
];
export const TRACKER_FOLD = [
    ['ledger', 'Ledger: a small-caps label'],
    ['chips', 'Chips: a rounded button'],
    ['banner', 'Banner: a label with a rule to the edge'],
    ['bar', 'Bar: a full-width bar, arrow on the right'],
    ['centered', 'Centred: the label between two rules'],
    ['link', 'Link: underlined accent text'],
];
export const TRACKER_CARDS = [
    ['ledger', 'Ledger: ruled, no boxes'],
    ['chips', 'Chips: soft cards with an accent edge'],
    ['banner', 'Banner: cards with a header band'],
    ['outline', 'Outline: drawn cards, no fill'],
    ['stacked', 'Stacked: each label over its value'],
    ['compact', 'Compact: one dense list'],
    ['framed', 'Framed: double rules, name centred'],
];
// Speaker colours: an accent per character, taken from the avatar.
export const SPEAKER_DEFAULTS = { on: false, name: true, edge: true, user: false, groupOnly: false };
export const SEAL_DEFAULTS = { show: true, position: 'left', size: 48, charIcon: 'crown', userIcon: 'star', charLetter: '', userLetter: '', charFa: 'dragon', userFa: 'feather-pointed' };

// Golds used by earlier versions of the built-in profiles, moved to warmer ones.
// Frost used to be blue and gold: colours still at those old defaults move to silver
export const FROST_GOLD = {
    gold: '#e0a031', parch: '#e8e3d0', ink: '#1d2230', inkEm: '#5e3d08', rule: '#9a6d20', waxUser: '#8c1c28',
};
export const OLD_GOLDS = { '#e3a93c': '#e09a2b', '#e8ae3e': '#e39a2a', '#e6b247': '#e0a031' };

export const URL_FIELDS = [
    ['bg', 'Background image URL', 'https://… (shown behind the whole chat)'],
    ['fontCss', 'Font stylesheet URL', 'e.g. a Google Fonts css2?family=… link'],
    ['headingFont', 'Heading font family', 'e.g. "Cinzel", serif'],
    ['chatFont', 'Chat font family', 'e.g. "Lora", serif'],
    ['uiFont', 'Interface font family', 'e.g. "Inter", sans-serif'],
    ['crest', 'Rail crest image URL', 'replaces the horned crown'],
    ['sealChar', 'Character wax-seal image URL', 'replaces the generated seal'],
    ['sealUser', 'Your wax-seal image URL', 'replaces the generated seal'],
    ['paper', 'Paper texture image URL', 'replaces the generated grain'],
];

export const LOOK_FONTS = {
    asgard: { fontCss: FONTS.asgard, headingFont: '"Cinzel", "Trajan Pro", Georgia, serif', chatFont: '"Lora", Georgia, serif', uiFont: '' },
    moonlit: { fontCss: FONTS.moonlit, headingFont: '"Noto Sans", system-ui, sans-serif', chatFont: '"Noto Sans", system-ui, sans-serif', uiFont: '"Noto Sans", system-ui, sans-serif' },
    tavern: { fontCss: FONTS.tavern, headingFont: '"Inter", system-ui, sans-serif', chatFont: '"Inter", system-ui, sans-serif', uiFont: '"Inter", system-ui, sans-serif' },
    halcyon: { fontCss: FONTS.halcyon, headingFont: '"Rajdhani", "Segoe UI", system-ui, sans-serif', chatFont: '"Inter", system-ui, sans-serif', uiFont: '"Inter", system-ui, sans-serif' },
    glass: { fontCss: FONTS.glass, headingFont: '"Outfit", system-ui, sans-serif', chatFont: '"Figtree", system-ui, sans-serif', uiFont: '"Figtree", system-ui, sans-serif' },
    ink: { fontCss: FONTS.ink, headingFont: '"Playfair Display", Georgia, serif', chatFont: '"Source Serif 4", Georgia, serif', uiFont: '"Source Sans 3", system-ui, sans-serif' },
    tva: { fontCss: FONTS.tva, headingFont: '"Space Mono", "Courier New", monospace', chatFont: '"IBM Plex Sans", system-ui, sans-serif', uiFont: '"IBM Plex Sans", system-ui, sans-serif' },
    amber: { fontCss: FONTS.amber, headingFont: '"VT323", "Courier New", monospace', chatFont: '"IBM Plex Sans", system-ui, sans-serif', uiFont: '"IBM Plex Sans", system-ui, sans-serif' },
    mystic: { fontCss: FONTS.mystic, headingFont: '"Cinzel", "Trajan Pro", Georgia, serif', chatFont: '"EB Garamond", Garamond, Georgia, serif', uiFont: '' },
    quest: { fontCss: FONTS.quest, headingFont: '"Spectral", Georgia, serif', chatFont: '"Nunito", system-ui, sans-serif', uiFont: '"Nunito", system-ui, sans-serif' },
};
for (const id of ['cathedral', 'stream', 'arcade', 'artdeco', 'tome']) { const f = BUILTIN_FONT_SETS[id]; LOOK_FONTS[id] = { fontCss: f.fontCss, headingFont: f.headingFont, chatFont: f.chatFont, uiFont: f.uiFont }; }for (const id of PORT_LOOKS) {
    const f = BUILTIN_FONT_SETS[id];
    if (f) LOOK_FONTS[id] = { fontCss: f.fontCss, headingFont: f.headingFont, chatFont: f.chatFont, uiFont: f.uiFont };
}


export function profile(name, colors, extra = {}) {
    const look = extra.look || 'asgard';
    return {
        name,
        builtin: true,
        look,
        palette: extra.palette || '',
        fontSet: LOOK_FONT_SET[look] || 'book',
        colors: completePalette(colors),
        urls: { bg: '', hideStBg: true, ...LOOK_FONTS[look], crest: '', sealChar: '', sealUser: '', paper: '' },
        ornate: true,
        bars: true,
        decor: { v: 2, fleurons: true },
        torn: true,
        seals: { ...SEAL_DEFAULTS },
        fonts: { ...FONT_DEFAULTS },
        vars: '',
        css: '',
        ...extra,
    };
}

// 3.8: one built-in theme per style. Their colours come from a palette
// (Colours → Palette), so the colour variations that used to be separate
// themes (Emerald Scroll, Frost and Silver, Ice Cyan, Rose Quartz, Sepia…)
// are now palettes any theme can use.
const pal = id => BUILTIN_PALETTES[id].colors;
const BUILTIN_THEMES = {
    gilded: profile('Gilded', pal('gilded')),
    moonlit: profile('Moonlit', pal('moonlit'), { look: 'moonlit', ornate: false, bars: false }),
    tavern: profile('Tavern', pal('tavern'), { look: 'tavern', ornate: false, bars: false }),
    halcyon: profile('Holographic', pal('halcyon'), { look: 'halcyon', ornate: false, bars: false, fx: true }),
    glass: profile('Glass', pal('glass'), { look: 'glass', ornate: false, bars: false }),
    ink: profile('Ink', pal('ink'), { look: 'ink', ornate: false, bars: false }),
    // 3.10
    tva: profile('TVA Control Panel', pal('tva'), { look: 'tva', ornate: false, bars: false, fx: true }),
    amber: profile('TVA Amber Terminal', pal('amber'), { look: 'amber', ornate: false, bars: false, fx: true }),
    mystic: profile('Mystic', pal('mystic'), { look: 'mystic', ornate: false, bars: false, fx: true }),
    quest: profile('Fantasy Quest', pal('quest'), { look: 'quest', ornate: false, bars: false, fx: true }),
    // 3.59: built from rows (name tabs, corner ornaments, box shapes, frames, button shapes, scene breaks)
    cathedral: profile('Gilded Gothic', pal('cathedral'), { look: 'cathedral', ornate: false, bars: false, fx: true,
        pieces: { around: 'goldring' },
        onbox: { tab: 'edge', tabShape: 'plaque', tabFill: 'surface', tabBorder: 'accent', tabInk: 'accent', tabSide: 'speaker', tabPad: 14, orn: 'gothic', ornSize: 24, ornColor: 'accent', ornInset: 5, ornAlpha: 85 },
        breaks: { style: 'values', line: 'taper', fade: false, orn: 'dots', glyph: '✠', color: '', width: 70, space: 1.5, thick: 1, size: 1 },
        swc: { aShape: 'plaque', aBorder: 'accent', aInk: 'accent', shape: 'plain', ink: 'accent', font: 'head' },
        ctl: { bShape: 'plaque' },
    }),
    stream: profile('Neon Stream', pal('stream'), { look: 'stream', ornate: false, bars: false, fx: true,
        pieces: { around: 'hudring' },
        onbox: { tab: 'above', tabShape: 'slant', tabFill: 'accent', tabBorder: 'none', tabInk: 'dark', tabSide: 'start', tabPad: 14, orn: 'hud', ornSize: 20, ornColor: 'accent', ornInset: 6, ornAlpha: 90,
            shape: 'chamfer', shapeDepth: 16, shapeLine: 'single', shapeColor: 'accent', shapeWidth: 1.5, shapeGlow: true },
        breaks: { style: 'values', line: 'ticks', fade: false, orn: 'none', glyph: '◆', color: '', width: 80, space: 1.4, thick: 1, size: 1 },
        swc: { layout: 'around', side: 'right', aShape: 'slant', aFill: 'tint', aBorder: 'accent', aInk: 'accent', shape: 'slant', fill: 'accent', ink: 'custom', inkHex: '#04060c', font: 'mono', bold: 'bold' },
        ctl: { bShape: 'slant' },
    }),
    arcade: profile('Pixel', pal('arcade'), { look: 'arcade', ornate: false, bars: false, fx: true,
        onbox: { tab: 'above', tabShape: 'box', tabFill: 'accent', tabBorder: 'custom', tabBorderHex: '#0a0a1e', tabInk: 'dark', tabSide: 'speaker', tabPad: 10,
            shape: 'pixel', shapeDepth: 12, shapeLine: 'single', shapeColor: 'text', shapeWidth: 3, shapeGlow: false },
        breaks: { style: 'values', line: 'dotted', fade: false, orn: 'three', glyph: '♥', color: '', width: 60, space: 1.4, thick: 3, size: 1 },
        swc: { aShape: 'pixel', aFill: 'surface', aInk: 'accent', shape: 'pixel', fill: 'accent', ink: 'custom', inkHex: '#13133a', font: 'head', size: 9 },
        ctl: { bShape: 'pixel' },
    }),
    artdeco: profile('Art Deco', pal('artdeco'), { look: 'artdeco', ornate: false, bars: false, fx: true,
        onbox: { tab: 'edge', tabShape: 'box', tabFill: 'accent', tabBorder: 'none', tabInk: 'dark', tabSide: 'center', tabPad: 16, orn: 'deco', ornSize: 30, ornColor: 'accent', ornInset: 8, ornAlpha: 95 },
        breaks: { style: 'values', line: 'steps', fade: false, orn: 'one', glyph: '◆', color: '', width: 50, space: 1.6, thick: 1, size: 1 },
        swc: { aShape: 'square', aBorder: 'accent', aInk: 'accent', shape: 'plain', ink: 'accent', font: 'head' },
    }),
    // 3.64: the Library's look, built on the portrait card (Messages → Portrait card) and Details on its picture
    tome: profile('Library', pal('tome'), { look: 'tome', ornate: false, bars: false, fx: false,
        pcard: { on: true, width: 230, fade: 42, art: true, actions: 'side', swipes: 'numbers', latest: true, phone: 'flat', lore: true, loreAlways: 'fold', loreMax: 6 },
        meta: { place: 'fade', num: true, time: false, gen: true, tok: true, arrange: 'list', shape: 'plain', sep: 'dot', icons: false, fill: 'none', border: 'none', pad: 0, size: .8, color: '', font: 'ui', align: 'right', numFmt: 'hash', timeFmt: 'st', tokFmt: 't', v: 2 },
        breaks: { style: 'values', line: 'taper', fade: false, orn: 'one', glyph: '◆', color: '', width: 60, space: 1.5, thick: 1, size: 1 },
    }),
};
// 3.11: one built-in theme for each brought-in style
for (const [id, t] of Object.entries(PORT_THEMES)) {
    BUILTIN_THEMES[id] = profile(t.name, pal(t.palette), { look: id, palette: t.palette, ornate: false, bars: false, fx: true });
}
// each built-in theme starts from the palette of the same id
for (const [id, t] of Object.entries(BUILTIN_THEMES)) if (BUILTIN_PALETTES[id]) t.palette = id;
export const DEFAULT_PROFILES = BUILTIN_THEMES;
// 3.72: these are the styles. They are no longer copied into the theme list: a new install starts with
// one theme of your own, made from the first style, and every other theme is one you make.
export const BUILTIN_IDS = Object.keys(DEFAULT_PROFILES);
export const FIRST_THEME = 'mine';

export const DEFAULTS = {
    enabled: true,
    tidyMenus: true,
    active: FIRST_THEME,
    profiles: { [FIRST_THEME]: { ...structuredClone(DEFAULT_PROFILES.gilded), name: 'My theme', builtin: false } },
    v372: true,      // nothing to retire on a new install
    palettes: {},    // your own saved palettes
    fontSets: {},    // your own saved font sets
};
// Interface settings that stay the same whichever theme is showing (3.0: they
// used to be saved with each profile)
// 3.12: motion and glow, set for the computer and for phones on their own.
// A section is moving (or glowing) unless it is switched off here.
export const MOTION_SECTIONS = [
    ['scene', 'Background and scene', 'The scene\'s turning, drifting and twinkling'],
    ['avatar', 'Avatars', 'Avatar frames and their hover'],
    ['messages', 'Messages', 'The message box and its hover'],
    ['names', 'Names', 'Foil, shimmer and other name effects'],
    ['text', 'Message text', 'Effects inside the text and the scene breaks'],
    ['thinking', 'Thinking', 'The thinking line while the AI thinks'],
    ['interface', 'Menus and panels', 'The top bar, rail, drawers, panels and popups'],
];
export const MOTION_LEVELS = [
    ['full', 'Full: everything as the theme draws it'],
    ['reduced', 'Reduced: the background, text, names and menus keep still; hovers still move'],
    ['still', 'Still: nothing moves, and the brought-in styles use their lighter versions'],
];
export const MOTION_DEFAULTS = { level: 'full', move: {}, glow: {}, noBlur: false };
export const PHONE_MOTION_DEFAULTS = { level: 'still', move: {}, glow: {}, noBlur: true };   // 3.23: no blur on phones by default
export const UI_DEFAULTS = {
    motion: structuredClone(MOTION_DEFAULTS),
    phoneMotion: structuredClone(PHONE_MOTION_DEFAULTS),
    phone: { ...PHONE_DEFAULTS },
    noAnim: false, noSpinners: true, compactWI: false,
    favSymbol: '', favPulse: true,
    // 3.27: the Library (landing page) and the character drawer's cards
    library: { on: true, drawerCards: true, panelCards: true, versions: true, followChat: true, sort: 'chatted', view: 'all', tag: '', perPage: 'auto', details: 'side', sidebar: false },   // 3.35: details side|wide, filter sidebar
    frostMes: false,   // 3.23: frosted glass behind each message (computers; Moonlit, Glass and Quest show it)
    splash: { on: true, runes: '48', hold: '400', ghost: false },   // 3.67: the loading screen (features/splash.js)
    auto: { mode: 'off', light: '', dark: '', lightAt: '07:00', darkAt: '19:00' },   // 3.75: automatic light and dark
    // 3.77: SillyTavern's own panels in the Wide or Workspace look (features/wsp.js). look: st|wide|ws;
    // per: one panel's own look ('' follows look). Characters, World Info and Backgrounds start as SillyTavern's.
    // 3.78: the world band (features/worldband.js). layout: one (inside the Top Info Bar) | two (a row under it)
    // | band (3.78.1: the band on top, the Top Info Bar behind a button). width: full | chat (on its own row).
    // ticker: hide | keep Living World's own ticker while the band shows its events.
    band: { on: false, layout: 'one', width: 'full', time: true, place: true, weather: true, mood: true, events: true, ticker: 'hide' },
    wsp: { look: 'st', bar: 'normal', title: 'heading', width: 'wide', side: 'long', pad: 22, gap: 18, around: 18, per: { chars: 'st', wi: 'st', bg: 'st' } },
};

export const LAYOUT_DEFAULTS = {
    widthMode: 'st', pct: 85, px: 1000, fullUpTo: 750,
    railSide: 'left', railShow: 'always', railKey: 'Alt+M', sheetW: {}, pin: '', pinPush: true,
    btnPos: 'tr',   // the one-button menu: tr, tl, tc (top), br, bl, bc (bottom), mr, ml (middle of the side)
    panelStyle: 'side', scrimDim: 55, scrimBlur: 6, panelAlpha: 92, sections: true,   // centred panels over a dimmed background
    chatPos: 'middle', portrait: true,
    avatarW: 175, avatarSize: 48, textSize: 100, lineH: 1.6, paperA: 100, gap: 10,
};

// Message actions moved to the Message Actions extension in 3.8. The saved
// settings (extension_settings.yggdrasil.actions) are kept so it can import them.



// 3.24: Drawing speed. One choice per device that sets the switches underneath (Interface → Drawing
// speed); the switches stay, and the choice reads "Your own mix" when they match none of these.
export const DRAW_PRESETS = {
    pc: {
        full: { frostMes: true, 'motion.noBlur': false, 'motion.level': 'full' },
        balanced: { frostMes: false, 'motion.noBlur': false, 'motion.level': 'full' },
        light: { frostMes: false, 'motion.noBlur': true, 'motion.level': 'still' },
    },
    phone: {
        full: { 'phone.liteShadow': false, 'phone.liteIcons': false, 'phone.liteScene': false, 'phoneMotion.noBlur': false, 'phoneMotion.level': 'full' },
        balanced: { 'phone.liteShadow': true, 'phone.liteIcons': false, 'phone.liteScene': false, 'phoneMotion.noBlur': true, 'phoneMotion.level': 'reduced' },
        light: { 'phone.liteShadow': true, 'phone.liteIcons': true, 'phone.liteScene': true, 'phoneMotion.noBlur': true, 'phoneMotion.level': 'still' },
    },
};
export const DRAW_LEVELS = [['full', 'Full: everything the theme draws'], ['balanced', 'Balanced'], ['light', 'Light: fastest']];

// 3.76: over a brought-in thinking design
export const THINK_DFONTS = [['own', "The design's own"], ['message', 'Message font'], ['mono', 'Typewriter']];
export const THINK_DITALICS = [['own', "The design's own"], ['on', 'Italic'], ['off', 'Upright']];
