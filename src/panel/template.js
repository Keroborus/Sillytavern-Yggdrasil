// The settings panel's markup, laid out like a settings app: a profile card,
// underlined tabs, collapsible sections with a title bar, and settings with a
// bold title, a short description and the control (switches sit on the right).

import { BOX_SHAPES, SHAPE_LINES, TAB_PLACES, TAB_SHAPES, TAB_FILLS, TAB_BORDERS, TAB_INKS, TAB_SIDES, ORN_KINDS, ORN_COLORS } from '../settings/onbox.js';
import { ICON_SET_CHOICES } from '../theme/icons.js';
import { BREAK_ALIGNS } from '../theme/text.js';
import { PCARD_ACTIONS, PCARD_SHAPES, PCARD_SWIPES, PCARD_PHONES, LORE_ALWAYS, LORE_WHY, LORE_GROUP, LORE_CLICK } from '../settings/pcard.js';
import { SWC_LAYOUTS, SWC_SIDES, SWC_ASHAPES, SWC_GLYPHS, SWC_SHAPES, SWC_FILLS, SWC_BORDERS, SWC_INKS, SWC_FONTS, SWC_BOLDS, SWC_FORMATS } from '../settings/swc.js';
import { CTL_FILLS, CTL_BORDERS, CTL_COLORS, CTL_CORNERS, CTL_SHADOWS, CTL_INKS, CTL_FONTS, CTL_CASES, CTL_BSHAPES, CTL_HOVERS, CTL_FOCUS, CTL_TICKS, SCR_SHOWS, SCR_WIDTHS, SCR_COLORS, SCR_TRACKS, SCR_CORNERS, TYP_SHAPES, TYP_COLORS, TYP_FONTS, TYP_TYPES, TYP_SIZES, TYP_CURSORS } from '../settings/ctl.js';
import { SEAL_ICONS } from '../ornaments.js';
import { USER_SIDES, ALIGNS, AVATAR_STYLES, AVATAR_SHAPES, ART_STYLES, AV_FRAMES, AV_RINGS, STRIPE_EDGES, BG_PATTERNS, BG_SCENES, THINKING_STYLES, WALL_FX, AMBIENTS, ICON_SETS, ICON_AREAS, DRAW_LEVELS, IF_COMPOSERS, IF_PANELS, IF_CORNERS, IF_HEADERS, IF_POPUPS, IF_LISTS, IF_SELECT, IF_FOCUS, SWIPE_STYLES, MES_BUTTONS, SPEAKER_MARKS, MES_SURFACES, MES_EDGES, AV_CORNERS, DROP_CAPS, INDENTS, INKS, MES_IMAGES, MOTION_LEVELS, MOTION_SECTIONS, CORNER_SHAPES, CORNER_WHICH, MES_BORDERS, MES_CORNERS, MES_SHADOWS, STRIPES, BREAK_GLYPHS, BREAK_STYLES, BREAK_LINES, BREAK_ORNS, BREAK_LENGTHS, THINK_SHOWS, THINK_HEADERS, THINK_MARKERS, THINK_FONTS, THINK_COLORS, THINK_LINES, THINK_DFONTS, THINK_DITALICS, CHAT_STYLES, CTX_STYLES, LOOKS, QR_ROWS, FONT_CASES, FONT_STYLES, FONT_WEIGHTS, NAME_CASES, NAME_WEIGHTS, SEAL_COLOR_KEYS, SEAL_POSITIONS, SPEECH_MARKS, THOUGHT_MARKS, THOUGHT_SOURCES, URL_FIELDS, VERSION, colorFieldsFor, PAPER_LOOKS, COLOR_GROUPS, isModern, FINISH_AREAS, OWN_LOOKS, GLASS_SEES, GLASS_BLURS, ROOMY, AV_FOCUS_Y, AV_FOCUS_X, AV_TILT_ALTS, PT_TOPS, META_PLACES, META_ARRANGES, META_SHAPES, META_SEPS, META_FILLS, META_BORDERS, META_FONTS, META_ALIGNS, META_NUM_FMTS, META_TIME_FMTS, META_TOK_FMTS } from '../settings/defaults.js';
import { PORT_LOOKS } from '../settings/ports.js';
import { esc } from '../util/dom.js';
import { fontPicker } from './fontpicker.js';
import { iconBrowse } from './iconpicker.js';
import { SPLASH_RUNES, SPLASH_HOLDS } from '../features/splash.js';
import { FINISHES } from '../settings/pieces.js';
import { EARLIER, SAME_AS_OWN, familyOptions, isFamily, lookName, partChoices, sortChoices, unlisted } from '../settings/registry.js';
import { AV_COLORS, AV_GLOWS, AV_KINDS, AV_LINES, AV_LINES_PLAIN } from '../settings/avatar.js';
import { NAME_GLOWS, NAME_ULS } from '../settings/names.js';
import { BAR_COLORS, BAR_EDGES, BAR_FILLS, BAR_ICONS, BAR_HOVERS, BAR_HOVER_ICONS, BAR_HOVER_SHAPES, BAR_SHADOWS } from '../settings/bar.js';
import { PAN_BLURS, PAN_BORDERS, PAN_COLORS, PAN_FILLS, PAN_HSIZES, PAN_HCASES, PAN_HCOLORS, PAN_HFONTS, PAN_HRULES, PAN_HSPACES, PAN_LINES, PAN_SHADOWS, PAN_TEXTURES } from '../settings/pan.js';
import { COMP_ART, COMP_ROUNDING, COMP_BLURS, COMP_COLORS, COMP_FILLS, COMP_FOCUS, COMP_FONTS, COMP_DFONTS, COMP_LINES, COMP_PROMPTS, COMP_ROUND, COMP_SHADOWS, COMP_SIDES } from '../settings/comp.js';
import { BOX_BORDER_ART, BOX_COLORS, BOX_LINES, BOX_SHADOWS, BOX_SHADOW_ART, BOX_SIDES } from '../settings/box.js';

// 3.47: a third item 'hidden' keeps an earlier choice showing when it is set, without offering it
const opts = list => list.map(([v, l, h]) => `<option value="${v}"${h === 'hidden' ? ' hidden' : ''}>${esc(l)}</option>`).join('');

// ----------------------------------------------------------- primitives ---
const text = (title, desc) => `<div class="lrt-item-text"><b>${title}</b>${desc ? `<small>${desc}</small>` : ''}</div>`;
// a setting with its control underneath
const item = (title, desc, control, { id = '', cls = '' } = {}) => `
        <div class="lrt-item ${cls}"${id ? ` id="${id}"` : ''}>${text(title, desc)}<div class="lrt-item-control">${control}</div></div>`;
// an on/off setting with its switch on the right
const toggle = (id, title, desc = '', { wrap = '' } = {}) => `
        <label class="lrt-item lrt-toggle"${wrap ? ` id="${wrap}"` : ''} for="${id}">${text(title, desc)}<input type="checkbox" id="${id}"></label>`;
// 3.39: every slider has a number box beside it. Bound by path (data-p), the box writes the value itself and can
// go past the slider's range; otherwise it moves the slider (src/panel/panel.js syncNums)
const range = (attr, min, max, step, out = '') => `<div class="lrt-range"><input type="range" min="${min}" max="${max}" step="${step}" ${attr}><label class="lrt-numbox"><input type="number" class="lrt-num" min="${min < 0 ? min : 0}" step="${step}" ${/^data-p="/.test(attr) ? attr : ''} aria-label="Type a value"><span class="lrt-unit"></span></label><output${out ? ` ${out}` : ''}></output></div>`;
// a size typed as px or em (Fonts tab)
const sizeBox = (path, title, desc, ph) => item(title, desc, `<input type="text" class="text_pole lrt-size" data-p="${path}" placeholder="${ph}" spellcheck="false" pattern="\\s*\\d*\\.?\\d+\\s*(px|em|rem)?\\s*" title="A number with px or em, e.g. 1.2em or 18px">`);
const range0 = (key, title, desc, min, max, step) => item(title, desc, range(`data-lay="${key}"`, min, max, step, `data-lay-v="${key}"`));
const slider = (key, title, desc, min, max, step) => item(title, desc, range(`data-lay="${key}"`, min, max, step, `data-lay-v="${key}"`), { id: `lrt-lay-${key}` });
const colour = (key, title, desc) => item(title, desc, `<div class="lrt-colour"><input type="color" data-color="${key}"><input type="text" class="text_pole lrt-hex" data-colortext="${key}" spellcheck="false"></div>`);
const section = (id, title, body, { icon = '', cls = '' } = {}) => `
      <section class="lrt-sec ${cls}" data-sec="${id}">
        <header class="lrt-sec-head" role="button" tabindex="0">${icon ? `<i class="fa-solid ${icon}"></i>` : ''}<span>${title}</span><i class="fa-solid fa-chevron-up lrt-sec-chevron"></i></header>
        <div class="lrt-sec-body">${body}
        </div>
      </section>`;

// Profile settings bound by path (panel.js reads and writes data-p="group.key").
const pToggle = (path, title, desc = '') => `
        <label class="lrt-item lrt-toggle">${text(title, desc)}<input type="checkbox" data-p="${path}"></label>`;
const pSelect = (path, title, desc, list) => item(title, desc, `<select class="text_pole" data-p="${path}">${opts(list)}</select>`);
const pRange = (path, title, desc, min, max, step) => item(title, desc, range(`data-p="${path}"`, min, max, step, `data-p-v="${path}"`));
// Interface settings shared by every theme, bound by path (data-g="phone.hideScroll" is ui().phone.hideScroll)
const gToggle = (path, title, desc = '') => `
        <label class="lrt-item lrt-toggle">${text(title, desc)}<input type="checkbox" data-g="${path}"></label>`;
const gSelect = (path, title, desc, list) => item(title, desc, `<select class="text_pole" data-g="${path}">${opts(list)}</select>`);
const pColour = (path, title, desc) => item(title, desc, `<div class="lrt-colour"><input type="color" data-p-color="${path}"><input type="text" class="text_pole lrt-hex" data-p="${path}" placeholder="theme default" spellcheck="false"><div class="menu_button menu_button_icon fa-solid fa-xmark" data-p-clear="${path}" title="Use the theme default colour"></div></div>`);
// (3.25: the full-screen editors were removed; only the character designs they saved are still drawn, see features/chardesigns.js)
// 3.12: a piece (src/settings/registry.js); panel.js fills the options, which depend on the theme
const pcSelect = (pc, title, desc) => item(title, desc, `<select class="text_pole" data-pc="${pc}"></select>`);
// 3.54: padding: Style's own, or four sides in pixels (panel.js binds data-sides), laid out like the corners
const SIDE_KEYS = [['t', 'Top'], ['r', 'Right'], ['b', 'Bottom'], ['l', 'Left']];
const sideBox = (path, title, desc, { own = "Style's own", setL = 'Set', max = 40 } = {}) => `
        <div class="lrt-item lrt-corners lrt-sides" data-sides="${path}" data-sd-max="${max}">${text(title, desc)}
          <div class="lrt-item-control">
            <div class="lrt-seg" role="radiogroup">
              <button type="button" data-sd-mode="own">${own}</button><button type="button" data-sd-mode="set">${setL}</button>
            </div>
            <div class="lrt-cn-box" data-when="${path}.mode=set">
              <div class="lrt-cn-grid">${SIDE_KEYS.map(([k, label]) => `
                <label class="lrt-cn" title="${label}"><span class="lrt-sd-l">${label}</span><input type="number" class="text_pole" min="0" max="${max}" step="1" data-sd="${k}" aria-label="${label}"><span>px</span></label>`).join('')}
              </div>
              <label class="lrt-cn-link"><input type="checkbox" data-sd-link> <span>All four the same</span></label>
            </div>
          </div>
        </div>`;
// 3.33: corners: Theme default, or four sizes in pixels (panel.js binds data-corners)
const CORNER_KEYS = [['tl', 'Top left'], ['tr', 'Top right'], ['bl', 'Bottom left'], ['br', 'Bottom right']];
const cornerBox = (path, title, desc, { messages = false, extra = '' } = {}) => `
        <div class="lrt-item lrt-corners" data-corners="${path}">${text(title, desc)}
          <div class="lrt-item-control">
            <div class="lrt-seg" role="radiogroup">
              <button type="button" data-cn-mode="look">Theme default</button>${messages ? '<button type="button" data-cn-mode="messages">As the messages</button>' : ''}<button type="button" data-cn-mode="custom">Custom</button>
            </div>
            <div class="lrt-cn-box" data-when="${path}.mode=custom">
              <div class="lrt-cn-grid">${CORNER_KEYS.map(([k, label]) => `
                <label class="lrt-cn" title="${label}"><i class="lrt-cn-ico lrt-cn-${k}" aria-hidden="true"></i><input type="number" class="text_pole" min="0" max="200" step="1" data-cn="${k}" aria-label="${label}"><span>px</span></label>`).join('')}
              </div>
              <label class="lrt-cn-link"><input type="checkbox" data-cn-link> <span>All four the same</span></label>${extra}
            </div>
          </div>
        </div>`;
const sub = label => `<h5 class="lrt-subhead">${label}</h5>`;
// 3.39: a row that greys out, with the reason, when it can't apply (src/settings/avatar.js reasons)
const why = (path, row) => `<div class="lrt-why-row" data-why="${path}">${row}</div>`;
// a short row of choices as buttons; grid: they wrap into columns
const pSeg = (path, title, desc, list, { grid = false, swatch = null } = {}) => item(title, desc, `<div class="lrt-seg${grid ? ' lrt-seg-grid' : ''}${swatch ? ' lrt-seg-sw' : ''}" role="radiogroup" aria-label="${esc(title)}" data-seg="${path}">${list.map(([v, l]) => `<button type="button" role="radio" aria-checked="false" data-v="${v}">${swatch ? `<i class="lrt-sw" style="background:${swatch(v)}"></i>` : ''}<span>${esc(l)}</span></button>`).join('')}</div>`);
// 3.74: the same, for a setting shared by every theme (data-gseg="lore.loreWhy" is ui().lore.loreWhy)
// 3.77: panel looks
const WSP_LOOKS = [['st', "SillyTavern's"], ['wide', 'Wide'], ['ws', 'Workspace']];
const WSP_PER = [['', 'Same as all'], ...WSP_LOOKS];
const gSeg = (path, title, desc, list) => item(title, desc, `<div class="lrt-seg" role="radiogroup" aria-label="${esc(title)}" data-gseg="${path}">${list.map(([v, l]) => `<button type="button" role="radio" aria-checked="false" data-v="${v}"><span>${esc(l)}</span></button>`).join('')}</div>`);
// a field typed by hand, with what it reads as under it
const pCustom = (path, title, desc, kind, ph) => item(title, desc, `<div class="lrt-custom"><input type="text" class="text_pole lrt-custom-in" data-p="${path}" placeholder="${esc(ph)}" spellcheck="false" autocomplete="off"><small class="lrt-parse" data-parse="${path}" data-parse-kind="${kind}"></small></div>`, { cls: 'lrt-item-wide' });
const SWATCH = { edge: 'var(--lrt-line-strong, #777)', accent: 'var(--lrt-accent)', warm: 'var(--lrt-warm, var(--lrt-accent))', accent2: 'var(--lrt-accent2, var(--lrt-accent))', text: 'var(--lrt-text, #ddd)', line: 'var(--lrt-line-strong, #777)', accentline: 'var(--lrt-accent-line, var(--lrt-accent))', muted: 'var(--lrt-muted, #999)', speaker: 'conic-gradient(#e0705a, #e0c35a, #5ac38a, #5a8ae0, #b05ae0, #e0705a)', custom: 'repeating-linear-gradient(45deg, #888 0 3px, #444 3px 6px)' };
// colour, how strong, and your own colour when that is picked
// a part's colour row, its own colour when that is picked, and its strength. root: 'av', 'box'…
const key = (root, pre, name) => `${root}.${pre ? pre + name[0].toUpperCase() + name.slice(1) : name}`;
const partColour = (root, pre, title, desc, colors = AV_COLORS) => `
  ${why(key(root, pre, 'color'), pSeg(key(root, pre, 'color'), title, desc, colors, { swatch: v => SWATCH[v] }))}
  ${when(`${key(root, pre, 'color')}=custom`, why(key(root, pre, 'color'), pColour(key(root, pre, 'hex'), 'Your own colour', '')))}
  ${why(key(root, pre, 'alpha'), pRange(key(root, pre, 'alpha'), 'Strength', 'How solid the colour is', 0, 100, 1))}`;
// a line: on, its style (with Custom…), thickness and colour
const partLine = (root, pre, onTitle, onDesc, lines, colors = AV_COLORS, onKey = null) => `
  ${why(`${root}.${onKey || pre || 'border'}`, pToggle(`${root}.${onKey || pre || 'border'}`, onTitle, onDesc))}
  ${why(key(root, pre, 'line'), pSeg(key(root, pre, 'line'), 'Line', '', lines, { grid: true }))}
  ${when(`${key(root, pre, 'line')}=custom`, why(key(root, pre, 'css'), pCustom(key(root, pre, 'css'), 'Custom line', 'Thickness, line and colour in any order, the way CSS writes a border. What you leave out comes from the rows below', 'line', '3px solid #000000')))}
  ${why(key(root, pre, 'thick'), pRange(key(root, pre, 'thick'), 'Thickness', 'Double needs at least 3 px to show both lines', .5, 12, .5))}
  ${partColour(root, pre, 'Colour', "A colour from the palette follows it; Speaker uses each character's colour", colors)}`;
const avColour = (pre, title, desc) => partColour('av', pre, title, desc);
const avLine = (pre, onTitle, onDesc, lines) => partLine('av', pre, onTitle, onDesc, lines);
// the strip at the top of a part's tab: the style it starts from, and what to do about it
const partFrom = (part, noun, lead = `This ${noun} starts from`) => `
        <div class="lrt-avfrom" data-part="${part}">
          <div class="lrt-avfrom-text"><small>${lead}</small><b class="lrt-pf-name">Plain</b></div>
          <span class="lrt-avfrom-n lrt-pf-n"></span>
          <div class="lrt-avfrom-tools">
            <button type="button" class="menu_button lrt-pf-save" title="Keep these choices as a style of your own, to start any theme's ${noun} from"><i class="fa-solid fa-bookmark"></i>Save as a style…</button>
            <button type="button" class="menu_button lrt-pf-switch"><i class="fa-solid fa-shuffle"></i>Start from another style…</button>
            <button type="button" class="menu_button lrt-pf-reset" title="Every row back to the style's"><i class="fa-solid fa-rotate-left"></i><span class="lrt-pf-reset-l">Reset to the style</span></button>
          </div>
        </div>`;
// quick picks for an ornament field
const glyphPicks = path => `<div class="lrt-glyphs">${BREAK_GLYPHS.map(g => `<button type="button" class="lrt-glyph" data-glyph-for="${path}" data-glyph="${esc(g)}">${esc(g)}</button>`).join('')}</div>`;
// shown only when a setting has one of the listed values, e.g. data-when="breaks.style=line,double"
const when = (cond, body) => `<div data-when="${cond}">${body}</div>`;

// --------------------------------------------------------- descriptions ---
const COLOUR_HINTS = {
    bg: 'Behind everything, where nothing else is drawn',
    stripe: 'The column behind each avatar, the rail and the bars',
    gold: 'Highlights, names, open menu items and buttons',
    accent2: 'Your name in chat, and small tags and badges on dark areas',
    hint: 'Notes under settings, placeholders, token counts and the / command list. Clear it for automatic; lightened if too dark to read',
    text: 'Text on dark areas: menus, bars and panels (lightened if too dark to read)',
    head: 'Character names and the headings in menus and popups. Empty: the theme\'s own',
    chatText: 'The plain message text, not dialogue or italics. Empty: the theme\'s own',
    userText: 'The plain text of your own messages, so it can differ from the character\'s. Empty: the same as theirs',
    userQuote: 'Dialogue in your own messages. Empty: the same as the character\'s',
    userEdge: 'The border around your messages, where the box has one. Empty: the style\'s own',
    userEm: 'Italics in your own messages. Empty: the same as the character\'s',
    parch: 'The paper behind each message',
    ink: 'Text on the parchment',
    inkQuote: 'Dialogue and names on the parchment',
    inkEm: 'Italics on the parchment',
    rule: 'Rules, dividers and corner filigree on the parchment',
    surface: 'Panels, the rail, the top bar and the message box',
    muted: 'Secondary text: times, counts, descriptions',
    bubbleChar: 'Behind the character\'s messages',
    bubbleUser: 'Behind your messages',
    quote: 'Text inside "quotes"',
    em: 'Text inside *asterisks*',
    warm: 'Anything live: the message being written, the stop button',
};

// 3.20: on a look with its own page, Background is the desk around it
const PAPER_HINTS = {
    bg: 'Behind the chat column: the desk around the page',
    paper: 'The page the chat is written on. Empty: the same as Background',
};
// 3.21: on the modern looks Interface text is also the message text
const MODERN_HINTS = {
    text: 'Menus, panels and bars. Also the message text, unless Chat text is set',
    em: 'Text inside *asterisks*',
};
// 3.32: one list per part: Theme default, Plain, then every style's version and Yggdrasil's own options by name
// 3.47: a style's part is listed by what it is; ones that draw nothing of their own stay only as an
// earlier choice (hidden), and brought-in versions Yggdrasil also has for every style are listed once
const hiddenOwn = pc => OWN_LOOKS.filter(id => unlisted(pc, id)).map(id => [id, EARLIER, 'hidden']);
const notSame = pc => ([id]) => !SAME_AS_OWN[pc]?.[id];
const partList = (dflt, rest, pc = '') => [dflt, ...sortChoices([...partChoices('Plain', pc), ...rest], pc), ...hiddenOwn(pc)];
// 3.48: Quiet, Box, Hidden, Carbon copy, Orbit and Terminal are sets of rows now
const THINKING_LIST = [THINKING_STYLES[0], ['values', 'The rows below'], ...partList(['_', ''], familyOptions('thinking').filter(notSame('thinking')), 'thinking').slice(1)];
// 3.48: the shapes are rows now; the list is the style's own, the rows, Plain and the drawings
const BREAK_LIST = [BREAK_STYLES[0], ['values', 'The rows below'], ...partList(['_', ''], familyOptions('hr'), 'hr').slice(1)];
const COMPOSER_LIST = [['values', 'The rows below'], ['look', "A brought-in style's own design"], ...COMP_ART, ...familyOptions('composer').filter(notSame('composer'))];
const PANELS_LIST = [['values', 'The rows below'], ['look', "A brought-in style's own panels"], ...familyOptions('panels')];
const CHROME_LIST = partList(['look', "The theme's own style"], PORT_LOOKS.map(id => [id, lookName(id)]));

// 3.64.5: Colours → All colours lists every colour of the theme, grouped, each editable right there
// (the same data-color fields as its home row, so either one changes both) with a link to its home
const ALL_COLOUR_GROUPS = [
    ['Page and surfaces', 'page', ''],
    ['Accents', 'accents', ''],
    ['Message backgrounds', 'messages', 'messages|box|Messages → Box'],
    ['Message text', 'msgtext', 'fonts|msgtext|Fonts → Message text'],
    ['Dialogue', 'dialogue', 'fonts|speech|Fonts → Dialogue'],
    ['Italics', 'actions', 'fonts|actions|Fonts → Actions and thoughts'],
    ['Interface text', 'uitext', 'fonts|uitext|Fonts → SillyTavern UI'],
    ['Decoration', 'deco', 'messages|decor|Messages → Decorations'],
    ['Wax seals', 'seals', 'messages|decor|Messages → Decorations'],   // 3.75
];
export function colorRowsHtml(look, group) {
    const hints = { ...COLOUR_HINTS, ...(isModern(look) ? MODERN_HINTS : {}), ...(PAPER_LOOKS.includes(look) ? PAPER_HINTS : {}) };
    const fields = new Map(colorFieldsFor(look));
    if (group === 'all') {
        // every style uses these too (your name and tags, the scenes' warm light, the avatar stripe and the
        // rail, helper text), even where its own rows leave them out
        for (const [k, l] of [['accent2', 'Second accent'], ['warm', 'Warm accent'], ['stripe', 'Stripe and rail'], ['hint', 'Helper text'], ['waxChar', 'The character\'s wax'], ['waxUser', 'Your wax']]) if (!fields.has(k)) fields.set(k, l);
        return ALL_COLOUR_GROUPS.map(([label, g, home]) => {
            // 3.75: the stripe's strength goes with the page colours (a slider, not a colour)
            if (g === 'page') {
                const keys = COLOR_GROUPS.page.filter(k => fields.has(k));
                return `<div class="lrt-allcol-head">${sub(label)}</div>` + keys.map(k => colour(k, esc(fields.get(k)), hints[k] || '')).join('')
                    + pRange('colors.stripeA', 'Stripe strength', 'How solid the column behind the avatar is', 0, 1, .01);
            }
            const keys = COLOR_GROUPS[g].filter(k => fields.has(k));
            if (!keys.length) return '';
            const [pg, sec, where] = home.split('|');
            const go = home ? `<button type="button" class="lrt-col-go" data-goto="${pg}|${sec}" title="Open ${esc(where)}"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i><span>${esc(where)}</span></button>` : '';
            return `<div class="lrt-allcol-head">${sub(label)}${go}</div>` + keys.map(k => colour(k, esc(fields.get(k)), hints[k] || '')).join('');
        }).join('');
    }
    return COLOR_GROUPS[group].filter(k => fields.has(k)).map(k => colour(k, esc(fields.get(k)), hints[k] || '')).join('');
}

function sealSide(who, label, colorKey) {
    return `
        <div class="lrt-sub"><h5>${label}</h5>
          ${colour(colorKey, 'Colour', who === 'char' ? 'The character\'s wax' : 'Your wax')}
          ${item('Mark', 'Pressed into the middle of the seal', `<select class="text_pole" data-seal="${who}Icon">${opts(SEAL_ICONS)}</select>`)}
          ${item('Letter', 'One or two characters', `<input type="text" class="text_pole" maxlength="2" data-seal="${who}Letter" placeholder="e.g. L">`, { id: `lrt-letter-${who}` })}
          ${item(`Icon name <i class="fa-solid lrt-fa-preview" data-fa-preview="${who}"></i>`, 'A Font Awesome icon, e.g. dragon, skull, fa-brands fa-github', `<input type="text" class="text_pole" data-seal="${who}Fa" placeholder="dragon">`, { id: `lrt-fa-${who}` })}
          ${item('Seal image URL', 'Replaces the whole seal with your own image', `<input type="text" class="text_pole" data-url="${who === 'char' ? 'sealChar' : 'sealUser'}" placeholder="https://…">`)}
        </div>`;
}

// ------------------------------------------------------------------ pages ---
// 3.34: the Customize window. A page is a .lrt-tab-panel; each of its sections is one of the page's
// tabs (panel.js draws the tab row from them). Settings are grouped by what you are looking at.
const pieceBar = (kind, title, desc) => item(title, desc, `
          <select id="lrt-${kind}" class="text_pole lrt-q-${kind}"></select>
          <div class="menu_button menu_button_icon fa-solid fa-floppy-disk" id="lrt-${kind}-save" title="Save these as a new ${kind === 'palette' ? 'palette' : 'font set'}"></div>
          <div class="menu_button menu_button_icon fa-solid fa-trash" id="lrt-${kind}-del" title="Delete this saved ${kind === 'palette' ? 'palette' : 'font set'}"></div>`);
// a character-name colour (stored with the name style, works with it on or off)
const nameColour = (key, title, desc) => item(title, desc, `<div class="lrt-colour"><input type="color" data-name-color="${key}"><input type="text" class="text_pole lrt-hex" data-name="${key}" placeholder="theme default" spellcheck="false"><div class="menu_button menu_button_icon fa-solid fa-xmark" data-name-clear="${key}" title="Use the theme default colour"></div></div>`);
const colours = group => `<div class="lrt-colors" data-colors="${group}"></div>`;
const page = (id, label, intro, body) => `
    <div class="lrt-tab-panel" data-tab-panel="${id}" data-tab-label="${label}" hidden>
      ${intro ? `<p class="lrt-note lrt-page-intro">${intro}</p>` : ''}${body}
    </div>`;
// the four big choices, shown in the drawer and on Overview (panel.js keeps every copy in step)
// 3.46: the theme is yours; a style is a built-in set of choices that never changes, applied from here
// 3.59: two boxes: the theme (yours: pick, save, save as new, lock, restore) and the style (built in)
// 3.72: every theme is yours (the starter themes are gone); New theme makes one from a style
const startSelects = () => `
        <div class="lrt-start-box">
          <h4 class="lrt-start-h"><i class="fa-solid fa-swatchbook"></i>Theme</h4>
          <p class="lrt-start-d">A theme is your own collection of choices: everything on these pages. Pick one to show it; Save keeps it as it is now, and Restore puts it back to its last save. New theme starts one from a style.</p>
          <div class="lrt-start-row">
            <select class="text_pole lrt-q-theme" title="The theme showing everywhere"></select>
            <button type="button" class="menu_button menu_button_icon lrt-q-save" title="Save: keep this theme as it is now"><i class="fa-solid fa-floppy-disk"></i></button>
            <button type="button" class="menu_button menu_button_icon lrt-saveas" title="Save as new theme: make these choices a new theme; this one goes back to how it was saved"><i class="fa-solid fa-copy"></i></button>
            <button type="button" class="menu_button menu_button_icon lrt-lock" title="Lock this theme"><i class="fa-solid fa-lock-open"></i></button>
            <button type="button" class="menu_button menu_button_icon lrt-q-revert" title="Restore: go back to the last save of this theme"><i class="fa-solid fa-clock-rotate-left"></i></button>
            <button type="button" class="menu_button menu_button_icon lrt-keepcopy" title="Keep a copy: a copy of this theme as it is now, saved; you stay on this one and keep editing"><i class="fa-solid fa-clone"></i></button>
            <button type="button" class="menu_button menu_button_icon lrt-newtheme" title="New theme: a theme of your own, made from a style"><i class="fa-solid fa-plus"></i></button>
          </div>
          <p class="lrt-start-state lrt-q-state"></p>
          <div class="lrt-start-row lrt-start-phone"><span class="lrt-start-lbl"><i class="fa-solid fa-mobile-screen"></i> On phones</span><select class="text_pole lrt-q-phonetheme" title="The theme phones and tablets show; the computer keeps its own"></select></div>
          <p class="lrt-start-state lrt-q-device"></p>
        </div>
        <div class="lrt-start-box lrt-which">
          <h4 class="lrt-start-h"><i class="fa-solid fa-thumbtack"></i>Which theme shows</h4>
          <p class="lrt-start-d">Pin a theme to this chat, or to its character or group, and it shows whenever that chat is open. Light and dark can switch by themselves. A pin comes first, then the phone's own theme, then light and dark.</p>
          <div class="lrt-start-row"><label class="lrt-start-lbl" for="lrt-pin-chat"><i class="fa-solid fa-comment"></i> This chat</label><select id="lrt-pin-chat" class="text_pole lrt-pin" data-pin="chat"></select></div>
          <div class="lrt-start-row"><label class="lrt-start-lbl lrt-pin-who-lbl" for="lrt-pin-who"><i class="fa-solid fa-user"></i> This character</label><select id="lrt-pin-who" class="text_pole lrt-pin" data-pin="who"></select></div>
          <div class="lrt-start-row"><label class="lrt-start-lbl" for="lrt-auto-mode"><i class="fa-solid fa-circle-half-stroke"></i> Light and dark</label><select id="lrt-auto-mode" class="text_pole lrt-auto" data-auto="mode">
            <option value="off">Off</option><option value="system">Follow the device's setting</option><option value="time">By the clock</option></select></div>
          <div class="lrt-auto-more">
            <div class="lrt-start-row"><label class="lrt-start-lbl" for="lrt-auto-light"><i class="fa-solid fa-sun"></i> Light</label><select id="lrt-auto-light" class="text_pole lrt-auto lrt-auto-theme" data-auto="light"></select><input type="time" class="text_pole lrt-auto lrt-auto-at" data-auto="lightAt" aria-label="Light from"></div>
            <div class="lrt-start-row"><label class="lrt-start-lbl" for="lrt-auto-dark"><i class="fa-solid fa-moon"></i> Dark</label><select id="lrt-auto-dark" class="text_pole lrt-auto lrt-auto-theme" data-auto="dark"></select><input type="time" class="text_pole lrt-auto lrt-auto-at" data-auto="darkAt" aria-label="Dark from"></div>
          </div>
          <p class="lrt-start-state lrt-q-why"></p>
        </div>
        <div class="lrt-start-box">
          <h4 class="lrt-start-h"><i class="fa-solid fa-wand-magic-sparkles"></i>Style</h4>
          <p class="lrt-start-d">A style is a ready-made set of choices, built in and never changed. Applying one sets this theme's choices from it (you're asked whether to keep your changes); edit from there and save it as a theme. To try a style without touching this theme, use New theme (+) and start it from that style.</p>
          <div class="lrt-start-row"><select class="text_pole lrt-q-look" title="Apply a style to this theme">${opts(FINISHES.map(([id, name]) => [id, name]))}</select></div>
          <p class="lrt-start-state">Shows the style this theme was made from.</p>
        </div>`;

// 3.84 (choices first, as the mockup): Home, then a page per part, then Themes. Each part page is the
// part's gallery (the preview across the top, Yours, Built in) and, under Edit rows, its detailed rows:
// the sections are moved onto it from the old pages when the window is built (customize.js PART_ROWS).
// [part, page id, title, icon, group, desc]
export const PART_PAGES = [
    ['box', 'p-box', 'Message box', 'fa-message', 'chat', 'The shell each message sits in: its look, fill, border, corners, shadow and space inside.'],
    ['avatar', 'p-avatar', 'Avatar', 'fa-circle-user', 'chat', 'The picture by each message: its kind, shape, frame, border and glow.'],
    ['names', 'p-names', 'Names', 'fa-signature', 'chat', "Only the speaker's name on each message: its lettering (font, size, capitals, glow, underline), any name plate, and where it sits. Text and fonts never changes it."],
    ['text', 'p-text', 'Text and fonts', 'fa-font', 'chat', "Everything but the names: the fonts for headings, messages and menus, and how message text, dialogue and actions look. The speaker's name is set under Names."],
    ['breaks', 'p-breaks', 'Scene breaks', 'fa-minus', 'chat', 'The rule between scenes.'],
    ['comp', 'p-comp', 'Typing box', 'fa-keyboard', 'chat', 'Where you type, and its buttons.'],
    ['pan', 'p-pan', 'Panels', 'fa-window-maximize', 'around', "SillyTavern's settings panels, lists and pop-ups."],
    ['bar', 'p-bar', 'Rail and menu', 'fa-bars', 'around', 'The top bar or rail, its buttons and the menus.'],
    ['bg', 'p-bg', 'Background', 'fa-image', 'around', 'The picture or scene behind the chat, its wallpaper and tint.'],
    ['icons', 'p-icons', 'Icons', 'fa-icons', 'around', 'The icon set, and single icons swapped.'],
    ['colours', 'p-colours', 'Colours', 'fa-palette', 'around', 'The palette, and every colour in it.'],
];
const STYLE_TABS = PART_PAGES.filter(([k]) => ['box', 'avatar', 'names', 'comp', 'pan', 'bar'].includes(k)).map(([k, , t, i]) => [k, t, i]);
function homePage() {
    return page('home', 'Home', '', section('home', 'Your theme', '<div class="lrt-home" id="lrt-home"></div>', { icon: 'fa-house' }));
}
function partPages() {
    return PART_PAGES.map(([part, id, title, icon, , desc]) => page(id, title, '', section('gal-' + part, title, `
        <div class="lrt-gal" data-part="${part}" data-title="${title}" data-icon="${icon}" data-desc="${desc.replace(/"/g, '&quot;')}"></div>${part === 'names' ? '<div class="lrt-gal-place" data-seg="onbox.tab"></div>' : ''}`, { icon, cls: 'lrt-gal-sec' })).replace('class="lrt-tab-panel"', 'class="lrt-tab-panel lrt-part-page"')).join('');
}
function themesPage() {
    return page('themes', 'Themes', '', section('themes', 'Themes', `
        <div class="lrt-th-cols">
          <div class="lrt-th-list">
            <div class="lrt-th-listhead"><h4 class="lrt-gal-h">Your themes</h4>
              <button type="button" class="menu_button lrt-cz-tool" id="lrt-cz-import" title="Add a theme from a file, as a new theme"><i class="fa-solid fa-file-import"></i>Import theme</button></div>
            <div id="lrt-th-mine"></div>
            <h4 class="lrt-gal-h">Starter themes</h4>
            <p class="lrt-note">The old looks, as a set of picks. Click one to make a theme of your own from it.</p>
            <div class="lrt-sts" id="lrt-th-starters"></div>
          </div>
          <div class="lrt-thd">
            <div class="lrt-thd-head">
              <h2 id="lrt-thd-name"></h2><span class="lrt-thd-badge" id="lrt-thd-badge"></span>
              <span class="lrt-thd-sp"></span>
              <button type="button" class="menu_button lrt-cz-tool lrt-lock" title="Lock this theme"><i class="fa-solid fa-lock-open"></i><span class="lrt-lock-l">Lock</span></button>
              <button type="button" class="menu_button lrt-cz-tool" data-press="lrt-dup" title="A copy of this theme, and switch to it"><i class="fa-solid fa-copy"></i>Duplicate</button>
              <button type="button" class="menu_button lrt-cz-tool" id="lrt-cz-export" title="This theme on its own, with its styles, as a file to keep or share"><i class="fa-solid fa-file-export"></i>Export</button>
              <details class="lrt-thd-more"><summary class="menu_button lrt-cz-tool" title="More"><i class="fa-solid fa-ellipsis"></i></summary>
                <div class="lrt-thd-menu">
                  <button type="button" class="lrt-saveas" title="Make these choices a new theme; this one goes back to how it was saved"><i class="fa-solid fa-code-branch"></i>Save as new</button>
                  <button type="button" data-press="lrt-rename"><i class="fa-solid fa-pen"></i>Rename</button>
                  <button type="button" id="lrt-cz-reset" title="Every setting on every page back to this theme's starting point"><i class="fa-solid fa-rotate-left"></i>Reset all</button>
                  <button type="button" class="caution" data-press="lrt-del"><i class="fa-solid fa-trash"></i>Delete</button>
                </div></details>
            </div>
            <p class="lrt-note">A theme is one pick per part. Change a pick here or on the part's page; Save keeps it.</p>
            <div id="lrt-thd-rows"></div>
            <p class="lrt-note lrt-thd-foot">Export saves the theme with every style it uses, so it opens the same on another computer.</p>
          </div>
        </div>`, { icon: 'fa-layer-group' }));
}
export { STYLE_TABS };

function overviewPage() {
    return page('overview', 'Overview', '', `
      ${section('start', 'Start', `
        <div class="lrt-start">${startSelects()}</div>
        <h4 class="lrt-cards-title">Pages</h4>
        <div class="lrt-cards" id="lrt-cards"></div>`, { icon: 'fa-house' })}`);
}

function messagesPage() {
    return page('messages', 'Messages', '', `
      ${section('box', 'Box', `
        ${partFrom('box', 'message box')}
        ${pcSelect('layout', 'Design', 'Plain and Yggdrasil\'s styles use the settings below; a brought-in style\'s design brings its own box, spacing, buttons and swipes. The avatar keeps your Avatar settings')}
        ${when('$lay=ygg', pSelect('chat.style', 'Look', 'Theme default is Card for Parchment, Moonlit and Glass, and Bubble for Tavern and Holographic', CHAT_STYLES))}
        ${when('$box=yes', `
          ${pSeg('box.fill', 'Fill', 'The box\'s colour and surface, or none: the text sits straight on the chat\'s background', [['own', 'The look\'s own'], ['none', 'None']])}
          ${when('box.fill=own,undefined,', pSelect('chat.mesSurface', 'Surface', 'What the box is made of, laid over its colour: any style\'s paper, glass or texture', MES_SURFACES))}
          ${pSelect('chat.mesEdge', 'Paper edge', 'Tear or punch the box like a page, on any style. Takes the shadow off, since it would be cut too. Theme default: Parchment tears its top and bottom', MES_EDGES)}
          ${sub('Border')}
          ${why('chat.mesBorder', pSelect('chat.mesBorder', 'Drawn from', 'The rows below, or a whole border drawing from one of the styles', [['values', 'The rows below'], ['look', "A brought-in design's own border"], ...BOX_BORDER_ART]))}
          ${when('$boxd=line', `
            <p class="lrt-note">The brought-in design keeps its own border. These change it; each starts as the design's own.</p>
            ${pColour('box.dEdge', 'Border colour', 'Empty: the design\'s own')}
            ${pRange('box.dThick', 'Thickness', 'In pixels. -1: the design\'s own', -1, 8, 1)}`)}
          ${when('$boxd=plain', '<p class="lrt-note">This design draws no line round the box. Pick The rows below to give it one.</p>')}
          ${when('$boxd=tile', '<p class="lrt-note">This design\'s border is a drawing of its own. Pick The rows below to swap it for a line.</p>')}
          ${partLine('box', '', 'Border', 'The line round the box. Off keeps your line, thickness and colour for when you turn it back on', BOX_LINES, BOX_COLORS)}
          ${why('box.sides', pSeg('box.sides', 'Which sides', '', BOX_SIDES))}
          ${sub('Inner line')}
          ${partLine('box', 'inner', 'Inner line', 'A line inset into the box, like a frame inside a page', BOX_LINES, BOX_COLORS)}
          ${why('box.innerIn', pRange('box.innerIn', 'Inset', 'How far in from the edge', 0, 30, 1))}
          ${sub('Space')}
          ${sideBox('box.padSides', 'Space round the text', 'Between the box\'s edges and its text: one size all round (the slider below), or each side in pixels. With the picture inside the box, the side by the picture is Avatar → Space between picture and text', { own: 'All round', setL: 'Each side', max: 120 })}
          ${when('box.padSides.mode=own,undefined,', why('box.pad', pRange('box.pad', 'Space inside the box', 'Padding between the edge of the message box and its text (three quarters of it above and below). 0: the style\'s own', 0, 40, 1)))}
          ${when('chat.avPlace=inside', `
            ${pRange('box.avPadX', 'Picture: space from the box\'s side', 'How far the picture sits in from the box\'s edge. 0: flush against it. -1: the same as the text\'s left side', -1, 80, 1)}
            ${pRange('box.avPadY', 'Picture: space from the top and bottom', '0: flush against the box\'s top and bottom. -1: the same as the text. A panel flush on all three sides takes the box\'s corner rounding', -1, 80, 1)}`)}
          ${sub('Shape')}
          ${pSeg('onbox.shape', 'Box shape', 'Cut from the box, with its own outline. The box\'s border and shadow rest while a shape is on', BOX_SHAPES, { grid: true })}
          ${when('onbox.shape=banner,chamfer,notch,ticket', `
            ${when('onbox.shape=banner,chamfer,notch', pRange('onbox.shapeDepth', 'Depth', 'How deep the points or cut corners go', 4, 60, 1))}
            ${pSeg('onbox.shapeLine', 'Outline', '', SHAPE_LINES)}
            ${when('onbox.shapeLine=single,double', `
              ${pSeg('onbox.shapeColor', 'Colour', '', ORN_COLORS, { grid: true })}
              ${when('onbox.shapeColor=custom', pColour('onbox.shapeHex', 'Your own colour', ''))}
              ${pRange('onbox.shapeWidth', 'Thickness', '', .5, 6, .5)}
              ${pToggle('onbox.shapeGlow', 'Glow', 'Neon light along the outline')}`)}`)}
          ${sub('Shadow or glow')}
          ${why('chat.mesShadow', pSelect('chat.mesShadow', 'Drawn from', 'The rows below, or a whole depth drawing from one of the styles', [['values', 'The rows below'], ['look', "A brought-in design's own depth"], ...BOX_SHADOW_ART]))}
          ${why('box.shadow', pSeg('box.shadow', 'Shadow or glow', 'A shadow under the box, or light round it', BOX_SHADOWS, { grid: true }))}
          ${when('box.shadow=custom', why('box.shadowCss', pCustom('box.shadowCss', 'Custom shadow', 'A CSS box-shadow, e.g. 0 10px 26px rgb(0 0 0 / .3). Several can be joined with commas', 'shadow', '0 10px 26px rgb(0 0 0 / .3)')))}
          ${when('box.shadow=soft,strong,glow,hard', `
            ${why('box.shadowSize', pRange('box.shadowSize', 'Size', 'How far it spreads', 0, 60, 1))}
            ${partColour('box', 'shadow', 'Colour', 'For a glow or a hard offset', BOX_COLORS)}`)}
          ${sub('Corners')}
          ${cornerBox('chat.mesCorner', 'Corners', 'A torn paper edge (Paper edge) keeps its torn shape. Theme default: Holographic\'s angled corner, Tavern\'s small corner by the avatar', { extra: `
              <label class="lrt-cn-link"><input type="checkbox" data-p="chat.mesCorner.cut"> <span>Cut at an angle instead of rounded</span></label>
              <label class="lrt-cn-link"><input type="checkbox" data-p="chat.cornerMirror"> <span>Mirror on your messages when they sit on the other side</span></label>` })}`)}
        <div class="lrt-only-asgard">
          ${item('Paper texture image URL', 'Replaces the generated grain on the parchment', '<input type="text" class="text_pole" data-url="paper" placeholder="https://…">')}
        </div>
        ${slider('paperA', 'Opacity', 'How much of the background shows through each message', 40, 100, 5)}
        ${slider('gap', 'Space between messages', 'Gap between one message and the next', 0, 48, 2)}
        ${pSelect('chat.divLine', 'Line between messages', 'A line across the gap, halfway between one message and the next (the space above it is the same as below)', [['none', 'None'], ['solid', 'Solid'], ['dashed', 'Dashed'], ['dotted', 'Dotted'], ['double', 'Double']])}
        ${when('chat.divLine=solid,dashed,dotted,double', `
          ${pSeg('chat.divColor', 'Colour', '', [['line', 'Line'], ['muted', 'Muted text'], ['text', 'Text'], ['accent', 'Accent'], ['warm', 'Warm accent'], ['accent2', 'Second accent'], ['custom', 'Your own']], { grid: true })}
          ${when('chat.divColor=custom', pColour('chat.divHex', 'Your own colour', ''))}
          ${pRange('chat.divAlpha', 'Strength', '', 5, 100, 1)}
          ${pRange('chat.divThick', 'Thickness', 'Double needs at least 3', 1, 12, 1)}
          ${pRange('chat.divLen', 'Length', 'How much of the chat\'s width it spans', 5, 100, 1)}
          ${pSeg('chat.divAlign', 'Sits', 'Where a line shorter than the chat sits', [['left', 'Left'], ['center', 'Centre'], ['right', 'Right']])}
          ${pToggle('chat.divFade', 'Fade at the ends', 'The line fades out towards both ends')}`)}
        ${pSelect('chat.userSide', 'Alternate sides', 'Put your own messages on the other side, in any look', USER_SIDES)}
        ${pSelect('chat.speakers', 'Telling speakers apart', 'A mark that sets your messages apart from the character\'s, in any style', SPEAKER_MARKS)}
        ${sub('Colours')}
        ${when('box.fill=none', '<p class="lrt-note">Box → Fill is None, so the box colours below don\'t show.</p>')}
        ${colours('messages')}`, { icon: 'fa-message' })}
      ${section('pcard', 'Portrait card', `
        ${when('$av=panel', '<p class="lrt-note">Avatar → Kind is Panel, which draws instead of the card while it is picked. The Lore used rows below still apply.</p>')}
        <p class="lrt-note">Each message as one card: a large picture on the left that fades into a dark band with the name and the details, the message in the middle, and its buttons and swipes beside it, under it or between messages. On phones it can go flat: a small picture, the name, a line, then the details.</p>
        ${when('$lay=fam', '<p class="lrt-note">A brought-in message design (Box → Design) draws its own box, so the card rests while one is chosen.</p>')}
        ${pToggle('pcard.on', 'Draw messages as portrait cards', 'Your Box, Avatar and Name settings rest on the card; the colours, fonts and Details still apply')}
        ${when('pcard.on=true', `
          ${pRange('pcard.width', 'Picture width', 'On computers. Phones narrow it to fit', 160, 360, 5)}
          ${pSeg('pcard.shape', 'Picture shape', 'Width to height. The width is Picture width; a long reply never stretches it', PCARD_SHAPES)}
          ${pRange('pcard.fade', 'Fade starts', 'How far down the picture the dark band begins', 10, 80, 1)}
          ${pToggle('pcard.art', 'Use the full-size picture', 'Sharper than the avatar thumbnail at this size')}
          ${pToggle('pcard.travel', 'Travels down long messages', 'The picture keeps its shape at the top of the card; with this on it follows you, with its name and details, as you scroll a long reply')}
          ${sub('Buttons and swipes')}
          ${pSelect('pcard.actions', 'Where they sit', "A column on the right, a bar joined to the bottom of the card, a bar in the gap under it, or SillyTavern's own row", PCARD_ACTIONS)}
          ${when('pcard.actions=side,bar,between', pSeg('pcard.swipes', 'Swipes', 'Numbers: every swipe up to five, then 1 … 6 7 8 … 12 with a count that opens them all', PCARD_SWIPES))}
          ${pToggle('pcard.latest', 'Ring the newest message', 'An accent ring round the last message')}
          ${sub('On phones')}
          ${pSeg('pcard.phone', 'Phones', 'Flat puts the details on the name line and the buttons in a bar under the text', PCARD_PHONES)}
          <p class="lrt-note">To put the details in the band: Characters → Details → Where they sit → On the portrait card's picture. Every arrangement and shape works there, and Labelled list shows each with its name.</p>`)}
        ${sub('Lore used')}
        <p class="lrt-note">On or off for each theme (on for your computer theme, off for your phone theme, say). How the chips look is shared by every theme.</p>
        ${pToggle('pcard.loreShow', 'Lore used under each reply', 'Chips naming the lorebook entries that went into the reply; a chip opens the entry in Lorekeeper. Lorekeeper 2.4.0 records them, for replies written from now on. Works with any layout, not only the card')}
        ${when('$lore=on', `
          ${item('Chips shown', 'The rest wait behind "+N more", which opens them all. 0 shows every one', range('data-g="lore.loreMax"', 0, 30, 1))}
          ${gSeg('lore.loreAlways', 'Always-on entries', 'Entries that go into every reply', LORE_ALWAYS)}
          ${gSeg('lore.loreWhy', 'What brought it in', 'The keyword that matched (or the entry whose text pulled it in). Lorekeeper 2.5.0 records it, for replies written from now on', LORE_WHY)}
          ${gSeg('lore.loreClick', 'Clicking a chip opens', 'The card shows the lorebook, the entry, its keywords and its text, with a button to open it in Lorekeeper', LORE_CLICK)}
          ${gSeg('lore.loreGroup', 'Order', 'Grouped: each lorebook\'s name, then its entries', LORE_GROUP)}
          ${item('Lorebooks left out', 'Click a lorebook to hide its chips (struck through: hidden). Lists the lorebooks this chat\'s replies used, then the rest', '<div class="lrt-lorehide" id="lrt-lorehide" role="group" aria-label="Lorebooks left out"></div>')}`)}`, { icon: 'fa-id-badge' })}
      ${section('decor', 'Decorations', `
        <p class="lrt-note">Ornaments for any style, in the theme's colours. Filigree is a Corner ornament below; the fleurons are under Names, and the parchment writing field under Typing box.</p>
        <div>
          ${toggle('lrt-ornate', 'Gilded trim on torn parchment', 'Only where the Torn parchment styles are used (message box, names, typing box, rail and menus): gilded lines, filigree and fleurons drawn into the paper')}
          ${sub('Corner ornaments')}
          ${pSeg('onbox.orn', 'Corners', 'A small drawing in each corner of the message box, in any style', ORN_KINDS, { grid: true })}
          ${when('onbox.orn=filigree', '<p class="lrt-note">Parchment\'s gold filigree, in the theme\'s accent. Not on a box drawn by a brought-in style, a box on the speaker\'s edge, or chats without a box.</p>')}
          ${when('onbox.orn=deco,gothic,hud,vine,dot', `
            ${pSeg('onbox.ornColor', 'Colour', '', ORN_COLORS, { grid: true })}
            ${when('onbox.ornColor=custom', pColour('onbox.ornHex', 'Your own colour', ''))}
            ${pRange('onbox.ornSize', 'Size', '', 12, 80, 1)}
            ${pRange('onbox.ornInset', 'Inset', 'How far in from the box\'s edge. Below 0 sits over the edge', -10, 30, 1)}
            ${pRange('onbox.ornAlpha', 'Strength', '', 10, 100, 5)}`)}
          ${colours('deco')}
          ${sub('Wax seals')}
          ${toggle('lrt-seals-show', 'Show wax seals', 'A seal at the foot of every message')}
          <div id="lrt-seal-opts">
            ${item('Position', 'Where the seal sits at the foot of the box', `<select class="text_pole" data-seal="position">${opts(SEAL_POSITIONS)}</select>`)}
            ${item('Size', 'The seal\'s width on desktop (phones use 80%)', range('data-seal="size"', 28, 80, 1, 'id="lrt-seal-size-v"'))}
            ${item('Room above the seal', 'Extra space between the message (and its buttons) and the seal, so it doesn\'t sit over anything', range('data-seal="gap"', 0, 80, 2, 'id="lrt-seal-gap-v"'))}
            ${sealSide('char', 'Character', 'waxChar')}
            ${sealSide('user', 'You', 'waxUser')}
          </div>
        </div>
`, { icon: 'fa-stamp' })}
      ${section('chatparts', 'Buttons and swipes', `
        ${pSelect('chat.swipes', 'Swipes', 'The arrows and count for other replies', SWIPE_STYLES)}
        ${sub('Layout')}
        ${pSeg('swc.layout', 'Arrangement', 'Style\'s own; the arrows and the number in one row; or the number stacked over or under the arrows', SWC_LAYOUTS, { grid: true })}
        ${when('swc.layout=around,after,before,numtop,numbottom', `
          ${pSeg('swc.side', 'Side', '', SWC_SIDES)}
          ${pRange('swc.gap', 'Space between', '', 0, 24, 1)}
          ${sideBox('swc.rowPad', 'Space round the row', 'Room round the arrows and the number together. Top: from the text or Lore used above. Bottom: from the box\'s bottom edge. Sides: from the text\'s edge')}`)}
        ${sub('Arrows')}
        ${pSeg('swc.aGlyph', 'Arrow', '', SWC_GLYPHS, { grid: true })}
        ${when('swc.aGlyph=custom', `
          ${pSelect('swc.aSet', 'Icon set', 'Font Awesome: any free icon from fontawesome.com. A set: its whole library, by its own names (lucide.dev, tabler.io/icons, phosphoricons.com)', ICON_SET_CHOICES)}
          ${item('Left arrow', 'Browse to pick one, or type an icon\'s name (e.g. angles-left, hand-point-left, arrow-left)', '<div class="lrt-icon-pick"><input type="text" class="text_pole" data-p="swc.aLeft" list="lrt-icon-names" spellcheck="false" autocomplete="off"><i class="lrt-icon-prev" data-icon-prev="swc.aLeft"></i>' + iconBrowse('select[data-p="swc.aSet"]') + '</div>')}
          ${pToggle('swc.aMirror', 'Right arrow: the left one, mirrored')}
          ${when('swc.aMirror=false', item('Right arrow', '', '<div class="lrt-icon-pick"><input type="text" class="text_pole" data-p="swc.aRight" list="lrt-icon-names" spellcheck="false" autocomplete="off"><i class="lrt-icon-prev" data-icon-prev="swc.aRight"></i>' + iconBrowse('select[data-p="swc.aSet"]') + '</div>'))}
          <datalist id="lrt-icon-names"></datalist>`)}
        ${pSeg('swc.aShape', 'Shape', '', SWC_ASHAPES, { grid: true })}
        ${pSeg('swc.aFill', 'Fill', '', SWC_FILLS, { grid: true })}
        ${when('swc.aFill=custom', pColour('swc.aFillHex', 'Your own fill', ''))}
        ${pSeg('swc.aBorder', 'Border', '', SWC_BORDERS, { grid: true })}
        ${when('swc.aBorder=custom', pColour('swc.aBorderHex', 'Your own border', ''))}
        ${pSeg('swc.aInk', 'Colour', '', SWC_INKS, { grid: true })}
        ${when('swc.aInk=custom', pColour('swc.aInkHex', 'Your own colour', ''))}
        ${pRange('swc.aSize', 'Size', '0 keeps the style\'s own', 0, 48, 1)}
        ${sideBox('swc.aPad', 'Swipe arrow padding', 'Room inside each swipe arrow\'s box')}
        ${sub('The number')}
        ${pSeg('swc.format', 'Format', 'How the count reads. 2 shows only the reply you are on', SWC_FORMATS, { grid: true })}
        ${pSeg('swc.shape', 'Shape', '', SWC_SHAPES, { grid: true })}
        ${pSeg('swc.fill', 'Fill', '', SWC_FILLS, { grid: true })}
        ${when('swc.fill=custom', pColour('swc.fillHex', 'Your own fill', ''))}
        ${pSeg('swc.border', 'Border', '', SWC_BORDERS, { grid: true })}
        ${when('swc.border=custom', pColour('swc.borderHex', 'Your own border', ''))}
        ${pSeg('swc.ink', 'Text colour', '', SWC_INKS, { grid: true })}
        ${when('swc.ink=custom', pColour('swc.inkHex', 'Your own text colour', ''))}
        ${pSeg('swc.font', 'Font', '', SWC_FONTS, { grid: true })}
        ${pSeg('swc.bold', 'Weight', '', SWC_BOLDS)}
        ${pRange('swc.size', 'Size', '0 keeps the style\'s own', 0, 24, 1)}
        ${sideBox('swc.pad', 'Swipe counter padding', 'Room round the swipe number')}
        ${sub('Message buttons')}
        ${pSelect('chat.mesButtons', 'Message buttons', 'Edit, copy and the rest. The message\'s hover never moves or hides them', MES_BUTTONS)}
        ${pRange('chat.mesButtonSize', 'Button size', '', .6, 1.6, .05)}
        ${pcSelect('mshover', 'Hover', 'What the message does when you point at it. Its buttons are never moved or hidden by it')}`, { icon: 'fa-ellipsis' })}
      ${section('thinking', 'Thinking', `
        ${pSelect('chat.thinking', 'Drawn from', 'How the AI\'s thinking (reasoning) shows above a reply: the style\'s own, the rows below, or a drawing', THINKING_LIST)}
        ${when('chat.thinking=values', `
          ${pSeg('think.show', 'Where', 'Above the reply, or out of sight until the lightbulb in the message\'s buttons is pressed', THINK_SHOWS)}
          ${sub('The line you click')}
          ${pSeg('think.header', 'Shape', '', THINK_HEADERS)}
          ${pSeg('think.marker', 'Mark', 'Before "Thought for…". The ring turns and [+] blinks while the AI thinks (not with motion off)', THINK_MARKERS, { grid: true })}
          ${pSeg('think.font', 'Font', 'For the line and the thoughts', THINK_FONTS)}
          ${pToggle('think.caps', 'Capitals', 'Small spaced capitals on the line')}
          ${pSeg('think.color', 'Colour', 'Of the line and the thoughts', THINK_COLORS, { grid: true })}
          ${when('think.color=custom', pColour('think.hex', 'Your own colour', ''))}
          ${sub('The thoughts')}
          ${pRange('think.size', 'Size', 'Relative to the message text', .6, 1.2, .02)}
          ${pToggle('think.italic', 'Italic', '')}
          ${pToggle('think.soft', 'Pressed in', 'Slightly soft, as typed through a carbon')}
          ${pToggle('think.tint', 'Shaded behind', 'A faint panel behind the thoughts')}
          ${pSeg('think.line', 'Line beside them', '', THINK_LINES, { grid: true })}
          ${when('think.line=solid,dashed,fade', pSeg('think.lw', 'Thickness', '', [[1, '1px'], [2, '2px']]))}`)}
        ${when('$thkdraw=yes', `
          <p class="lrt-note">A brought-in design keeps its line, marks and frame. These change the thoughts inside it; each starts as the design's own.</p>
          ${pRange('think.dSize', 'Size', 'Relative to the message text. 0: the design\'s own', 0, 1.4, .02)}
          ${pSeg('think.dFont', 'Font', '', THINK_DFONTS)}
          ${pSeg('think.dItalic', 'Slant', '', THINK_DITALICS)}
          ${pColour('think.dHex', 'Colour', 'Empty: the design\'s own')}`)}`, { icon: 'fa-brain' })}
      ${section('breaks', 'Lines', `
        <p class="lrt-note">A line with only <code>---</code> or <code>***</code> in a message becomes a scene break.</p>
        ${pSelect('breaks.style', 'Scene breaks', 'The style\'s own, the rows below, or a drawing', BREAK_LIST)}
        ${when('breaks.style=values', `
          ${pSeg('breaks.line', 'Line', '', BREAK_LINES, { grid: true })}
          ${pToggle('breaks.fade', 'Fade at the ends', 'The line fades out towards both sides')}
          ${pSeg('breaks.orn', 'Ornament', 'A character in the middle of the line, or three in a row', BREAK_ORNS)}
          ${when('breaks.orn=one,three', `
            ${item('Character', 'A character or two, or a Font Awesome icon name such as feather, moon or dragon', `
              <input type="text" class="text_pole" data-p="breaks.glyph" maxlength="40" spellcheck="false">
              ${glyphPicks('breaks.glyph')}`)}
            ${pRange('breaks.size', 'Ornament size', 'Relative to the message text', .6, 3, .1)}`)}
          ${pColour('breaks.color', 'Colour', 'Leave empty for the theme default')}
          ${pRange('breaks.thick', 'Line thickness', 'In pixels', 1, 6, 1)}
          ${pSeg('breaks.width', 'Length', 'How much of the message it spans', BREAK_LENGTHS.slice(1))}
          ${pRange('breaks.width', 'Exact length', 'Of the message, in %', 10, 100, 5)}
          ${pRange('breaks.space', 'Space around it', 'Above and below, in lines', .2, 4, .1)}`)}
        ${when('$hrown=yes', `
          ${pSeg('breaks.dWidth', 'Length', 'How much of the message it spans. Own: as the drawing comes', BREAK_LENGTHS)}
          ${pRange('breaks.dWidth', 'Exact length', 'Of the message, in %. 0: the drawing\'s own', 0, 100, 5)}`)}
        ${pSeg('breaks.align', 'Sits', 'Left, centre or right of the message. Shows when the break is shorter than the message', BREAK_ALIGNS)}
        ${when('$hrdraw=yes', `
          <p class="lrt-note">A drawing keeps its shape. At 0 (or empty) each of these is the drawing's own.</p>
          ${when('$hrsize=yes', pRange('breaks.dSpace', 'Space around it', 'Above and below, in lines. 0: the drawing\'s own', 0, 4, .1))}
          ${when('$hrsize=no', '<p class="lrt-note">This drawing sits on its notebook page\'s ruled rows, so its length and space are the page\'s.</p>')}
          ${when('$hrcol=yes', pColour('breaks.dColor', 'Colour', 'Empty: the drawing\'s own colours'))}
          ${when('$hrcol=no', '<p class="lrt-note">This drawing is in colours of its own.</p>')}`)}
        ${sub('Context limit line')}
        ${pSelect('chat.ctxStyle', 'Style', 'The line above the oldest message still sent to the AI', CTX_STYLES)}
        ${when('chat.ctxStyle=solid,dashed,dotted,double', `
          ${pColour('chat.ctxColor', 'Line colour', 'Leave empty for the accent colour')}
          ${pRange('chat.ctxThick', 'Line thickness', '', 1, 8, 1)}`)}`, { icon: 'fa-grip-lines' })}
      ${section('composer', 'Typing box', `
        ${partFrom('comp', 'typing box')}
        ${toggle('lrt-bars', 'Parchment writing field', 'A parchment field to type on, in a gilded frame with filigree corners and gold buttons, and a gilded Chat Top Bar. The Torn parchment style turns it on')}
        ${why('iface.composer', pSelect('iface.composer', 'Drawn from', 'The rows below, or a whole drawing from one of the styles (its buttons too)', COMPOSER_LIST))}
        ${when('$compdraw=yes', `
          <p class="lrt-note">A brought-in design keeps its own look and buttons. These change it; each starts as the design's own.</p>
          ${pSeg('comp.dFont', 'Font', 'The letters you type', COMP_DFONTS, { grid: true })}
          ${pRange('comp.dRadius', 'Corners', 'How round, in pixels. -1: the design\'s own', -1, 40, 1)}
          ${pColour('comp.dFill', 'Fill colour', 'Empty: the design\'s own. A textured box keeps its texture')}
          ${pColour('comp.dEdge', 'Border colour', 'Empty: the design\'s own')}`)}
        ${sub('Fill')}
        ${why('comp.fill', pSeg('comp.fill', 'Fill', "Blur tint is SillyTavern's own (User Settings); Page is the page colour, Deep a shade darker", COMP_FILLS, { grid: true }))}
        ${when('comp.fill=custom', why('comp.fill', pColour('comp.fillHex', 'Your own colour', '')))}
        ${why('comp.fillAlpha', pRange('comp.fillAlpha', 'Strength', 'Lower lets the chat show through', 0, 100, 1))}
        ${why('comp.blur', pSeg('comp.blur', 'Blur behind', 'Frosted glass behind the box. Stronger is slower on phones', COMP_BLURS))}
        ${when('comp.blur=blur', why('comp.blurSize', pRange('comp.blurSize', 'Blur', '', 0, 40, 1)))}
        ${sub('Border')}
        ${partLine('comp', '', 'Border', 'The line round the box. Off keeps your line, thickness and colour for when you turn it back on', COMP_LINES, COMP_COLORS)}
        ${why('comp.sides', pSeg('comp.sides', 'Which sides', '', COMP_SIDES))}
        ${sub('Corners')}
        ${why('comp.rounding', pSeg('comp.rounding', 'Rounding', "The style's own is the rounding it uses everywhere", COMP_ROUNDING))}
        ${why('comp.radius', pRange('comp.radius', 'How round', '0 is square; type 999 for round ends', 0, 40, 1))}
        ${why('comp.round', pSeg('comp.round', 'Which corners', '', COMP_ROUND))}
        ${sub('Shadow or glow')}
        ${why('comp.shadow', pSeg('comp.shadow', 'Shadow or glow', 'A shadow under the box, or light round it', COMP_SHADOWS, { grid: true }))}
        ${when('comp.shadow=custom', why('comp.shadowCss', pCustom('comp.shadowCss', 'Custom shadow', 'A CSS box-shadow, e.g. 0 8px 24px rgb(0 0 0 / .35). Several can be joined with commas', 'shadow', '0 8px 24px rgb(0 0 0 / .35)')))}
        ${when('comp.shadow=soft,strong,glow,hard', `
          ${why('comp.shadowSize', pRange('comp.shadowSize', 'Size', 'How far it spreads', 0, 60, 1))}
          ${partColour('comp', 'shadow', 'Colour', 'For a glow or a hard offset', COMP_COLORS)}`)}
        ${why('comp.focus', pSeg('comp.focus', 'While typing', 'How the box shows it has the cursor', COMP_FOCUS))}
        ${sub('Text')}
        ${why('comp.font', pSeg('comp.font', 'Font', 'The letters you type', COMP_FONTS, { grid: true }))}
        ${why('comp.prompt', pSeg('comp.prompt', 'Prompt mark', 'A mark before the text, like a terminal', COMP_PROMPTS))}
        ${when('comp.prompt=mark', why('comp.promptText', item('Mark', 'Up to 4 characters', '<input type="text" class="text_pole" data-p="comp.promptText" maxlength="4" placeholder=">">')))}
        ${sub('"Is typing" line')}
        ${pSeg('typ.shape', 'Shape', 'The line that shows while the AI writes', TYP_SHAPES)}
        ${pSeg('typ.color', 'Colour', '', TYP_COLORS, { grid: true })}
        ${pSeg('typ.font', 'Font', '', TYP_FONTS)}
        ${pSeg('typ.type', 'Letters', '', TYP_TYPES, { grid: true })}
        ${pSeg('typ.size', 'Size', '', TYP_SIZES, { grid: true })}
        ${pSeg('typ.cursor', 'Cursor', 'After the words', TYP_CURSORS)}`, { icon: 'fa-keyboard' })}`);
}

function charactersPage() {
    return page('characters', 'Characters', '', `
      ${section('avatars', 'Avatar', `
        ${partFrom('avatar', 'avatar')}
        ${sub('Picture')}
        ${pSeg('chat.avatar', 'Kind', 'A picture in a shape, a tall portrait beside the message, a panel (the picture with the name, details and buttons under it), the first letter, or nothing', AV_KINDS)}
        ${when('$av=panel', `
          ${sub('Panel')}
          <p class="lrt-note">The picture on top, fading at its foot into a band with the name (Names), the details (Details → Under the picture) and the message's buttons. It has no box of its own: Messages → Box and Avatar place below decide whether it sits inside the message's box or beside it.</p>
          ${pRange('chat.pnW', 'Width', 'The panel\'s width (narrower on phones)', 120, 400, 5)}
          ${pRange('chat.pnH', 'Picture height', 'How tall the picture is, above the band', 120, 640, 5)}
          ${pRange('chat.pnFade', 'Fade', 'How far up the picture the band fades in, as a share of its height. 0: a clean edge', 0, 80, 1)}
          ${pRange('chat.pnRadius', 'Corner rounding', '', 0, 40, 1)}
          ${pColour('chat.pnBand', 'Band colour', 'Leave empty for a dark shade of the page')}
          ${pToggle('chat.pnArt', 'Use the full-size art', 'The character\'s full picture, sharper than the avatar thumbnail')}
          ${pSeg('chat.pnBtns', 'Message buttons', 'In the band under the details, or SillyTavern\'s own row at the top of the message', [['panel', 'In the panel'], ['st', 'At the top of the message']])}
          ${pSeg('chat.pnUser', 'Your messages', 'The same panel, or a small round picture so short replies stay short', [['panel', 'The same panel'], ['small', 'A small round picture']])}`)}
        ${when('$av=picture,letter', why('chat.shape', pSelect('chat.shape', 'Shape', 'Round shapes take any border; cut shapes take a solid one', AVATAR_SHAPES)))}
        ${when('$av=picture,letter', why('chat.avRadius', pRange('chat.avRadius', 'Corner rounding', 'For a rounded square or tall rectangle', 0, 40, 1)))}
        ${when('$av=picture,letter', when('chat.shape=rounded,square,tall', cornerBox('chat.avCorner', 'Corners one by one', 'Or the same as the messages', { messages: true })))}
        ${when('$av=portrait', cornerBox('chat.avCorner', 'Portrait corners', '', { messages: true }))}
        ${when('$av=portrait', pSeg('chat.ptTop', 'Portrait top', 'A round or pointed arch over the portrait, like a church window', PT_TOPS))}
        ${when('$av=picture,portrait,letter,none', pRange('chat.avPx', 'Size', 'One size for every avatar, whatever the style: a frame, mat and margins grow with it. 0 keeps the style\'s own size', 0, 400, 2))}
        ${when('$av=portrait', when('$avpx=off', pRange('chat.portraitW', 'Portrait width', 'The width of the portrait beside each message, for this theme (wide screens)', 60, 400, 5)))}
        ${when('$av=picture,portrait,panel', `
          ${sub('Crop and zoom')}
          ${pSeg('chat.avFocusY', 'Which part shows', 'Up and down. Upper suits most character art, where the face sits high', AV_FOCUS_Y, { grid: true })}
          ${pSeg('chat.avFocusX', 'Side to side', '', AV_FOCUS_X)}
          ${pRange('chat.avZoom', 'Zoom', 'Closer in on the part chosen above. 100% shows the whole picture', 100, 300, 5)}`)}
        ${when('$av=picture,portrait,letter', `
          ${pRange('chat.avTilt', 'Tilt', 'An angle, like a photo pinned to the page. 0 keeps it straight', -20, 20, 1)}
          ${pSeg('chat.avTiltAlt', 'Which way', 'Same: every picture leans the same way. Yours: yours lean the other way. Alternating: every other message', AV_TILT_ALTS)}`)}
        ${why('$frame', item('Frame from a style', 'A whole frame from one of the styles. A brought-in style\'s frame draws its own border and glow, so those rows rest while it is on', '<select class="text_pole" id="lrt-avframe"></select>'))}
        ${sub('Border')}
        ${avLine('', 'Border', 'The line round the picture. Off keeps your line, thickness and colour for when you turn it back on', AV_LINES)}
        ${why('av.gap', pRange('av.gap', 'Gap', 'Space between the picture and its border', 0, 12, .5))}
        ${sub('Inner border')}
        ${avLine('inner', 'Inner border', 'A line inset into the picture', AV_LINES_PLAIN)}
        ${why('av.innerIn', pRange('av.innerIn', 'Inset', 'How far in from the edge', 0, 30, 1))}
        ${sub('Second ring')}
        ${avLine('ring2', 'Second ring', 'A ring further out, round the border', AV_LINES_PLAIN)}
        ${why('av.ring2Gap', pRange('av.ring2Gap', 'Gap', 'Space between the border and this ring', 0, 16, .5))}
        ${sub('Glow or shadow')}
        ${why('av.glow', pSeg('av.glow', 'Glow or shadow', 'Light round the picture, or a shadow under it', AV_GLOWS, { grid: true }))}
        ${when('av.glow=custom', why('av.glowCss', pCustom('av.glowCss', 'Custom shadow', 'A CSS box-shadow, e.g. 0 0 12px 2px #f3c46b. Several can be joined with commas', 'shadow', '0 0 12px 2px #f3c46b')))}
        ${when('av.glow=soft,strong,drop,hard', `
          ${why('av.glowSize', pRange('av.glowSize', 'Size', 'How far it spreads', 0, 60, 1))}
          ${avColour('glow', 'Colour', 'Drop shadows are always dark')}`)}
        ${sub('Picture colour and hover')}
        ${pcSelect('avtreat', 'Picture colour', 'A colour treatment on the picture itself')}
        ${pcSelect('avhover', 'Hover', 'What the avatar does when you point at it. Only the avatar moves: the message and its buttons stay put')}
        ${sub('Place')}
        ${when('$box=yes', when('$avn=yes', pSelect('chat.avPlace', 'Inside or outside the box', 'Whether the picture sits inside the message box or beside it. Theme default: beside it for Yggdrasil\'s styles, inside for the brought-in ones', [['look', 'Theme default'], ['inside', 'Inside the box'], ['outside', 'Outside, beside the box'], ['edge', 'Half over the box\'s edge'], ['corner', 'Over the box\'s top corner']])))}
        ${when('chat.avPlace=inside', pRange('chat.avInGap', 'Space between picture and text', 'Inside the box. The picture sits in from the box\'s edges by the box\'s own Space inside the box', 0, 80, 1))}
        ${when('$av=portrait', `
          ${pToggle('chat.portraitArt', 'Use the full-size art', 'The character\'s full picture, sharper than the avatar thumbnail and cropped from the top')}
          ${pToggle('chat.rippleHideUser', 'None beside your messages')}`)}`, { icon: 'fa-user' })}
      ${section('avextras', 'Avatar extras', `
        ${pcSelect('around', 'Around it', 'What sits round the picture: a mat, a halo, a ring, tape, a pin or a paper clip. Works with any design')}
        ${when('$avd=fam', '<p class="lrt-note">The stripe belongs to Yggdrasil\'s own avatar: pick No frame under Avatar → Frame from a style to use it.</p>')}
        <div data-when="$avd=ygg">
        ${when('$av=portrait,picture,letter', `
          ${pSelect('chat.stripe', 'Stripe behind the avatar', 'A column that runs the full height of each message', STRIPES)}
          ${when('$stripe=on', `
            ${item('Stripe opacity', 'How solid the column is', range('id="lrt-stripeA"', 0, 1, .01, 'id="lrt-stripeA-v"'))}
            ${pToggle('chat.stripeRound', 'Round the stripe', 'Rounded corners on the stripe (and the portrait)')}
            ${when('chat.stripeRound=false', pSelect('chat.stripeEdge', 'Edge', 'The edge between the stripe and the message', STRIPE_EDGES))}`)}`)}
        ${when('$av=portrait,panel', pToggle('chat.sticky', 'Travels down long messages', 'The picture follows you as you scroll a long message, instead of staying at its top'))}
        ${when('$av=picture,letter', pToggle('chat.stickyPic', 'Travels down long messages', 'The picture (and any details under it) follows you as you scroll a long message'))}
        ${when('$av=letter', `
          ${sub('Letters')}
          <p class="lrt-note">Each speaker's first letter, in the heading font. Set your own letter for anyone below.</p>
          ${pColour('chat.letterColor', 'Letter colour', 'Leave empty for the accent, or each speaker\'s colour when speaker colours are on')}
          ${pColour('chat.letterBg', 'Shape colour', 'Leave empty for a dark tint of the letter colour')}
          <div id="lrt-letter-rows"></div>`)}
        </div>`, { icon: 'fa-wand-sparkles' })}
      ${section('details', 'Details', `
        <p class="lrt-note">The small details SillyTavern shows under the picture: the message number, how long the reply took and its tokens (and, if you want it, the time sent from beside the name). SillyTavern's own switches (User Settings → Chat/Message Handling) still decide which exist at all.</p>
        ${pcSelect('names', 'Name and details design', 'Plain and Yggdrasil\'s styles use Fonts → Name and the settings below; a brought-in style\'s design brings its own')}
        ${pSelect('meta.place', 'Where they sit', 'Theme default leaves them as the style draws them', META_PLACES)}
        ${when('meta.place=fade', '<p class="lrt-note">In the dark band at the foot of the picture, under the name, when Messages → Portrait card is on (on a flat phone card: on the name line, after the line). Without the card they sit under the picture.</p>')}
        ${when('$av=panel', '<p class="lrt-note">With Avatar → Panel, Under the picture, On the portrait card\'s picture and Theme default all put them in the panel\'s band, under the name.</p>')}
        ${when('meta.place=avatar,name,under,footer,fade', `
          ${sub('Which')}
          ${pToggle('meta.num', 'Message number')}
          ${pToggle('meta.gen', 'Reply time', 'How long the reply took to write')}
          ${pToggle('meta.tok', 'Tokens')}
          ${pToggle('meta.time', 'Time sent', 'The date and time from beside the name, moved in with the rest')}
          ${sub('How they look')}
          ${pSeg('meta.arrange', 'Arrangement', '', META_ARRANGES)}
          ${pSeg('meta.shape', 'Shape', 'Pills and Boxes put each in its own; Bar and One pill hold them all', META_SHAPES, { grid: true })}
          ${when('meta.shape=plain,group', pSeg('meta.sep', 'Between them', 'For a row', META_SEPS))}
          ${pToggle('meta.icons', 'Icons', 'A small icon before each one')}
          ${pSeg('meta.fill', 'Fill', '', META_FILLS, { grid: true })}
          ${when('meta.fill=custom', pColour('meta.fillHex', 'Your own fill', ''))}
          ${pSeg('meta.border', 'Border', '', META_BORDERS, { grid: true })}
          ${when('meta.border=custom', pColour('meta.borderHex', 'Your own border', ''))}
          ${pRange('meta.pad', 'Details padding', 'Extra room inside each details pill or box', 0, 12, 1)}
          ${pRange('meta.size', 'Size', 'Relative to the message text', .6, 1.4, .05)}
          ${pColour('meta.color', 'Colour', 'Leave empty for the muted text colour')}
          ${pSelect('meta.font', 'Font', '', META_FONTS)}
          ${when('meta.place=footer,under', pSelect('meta.align', 'Side', '', META_ALIGNS))}
          ${sub('Wording')}
          ${pSelect('meta.numFmt', 'Number as', '', META_NUM_FMTS)}
          ${pSelect('meta.timeFmt', 'Time as', '', META_TIME_FMTS)}
          ${pSelect('meta.tokFmt', 'Tokens as', '', META_TOK_FMTS)}`)}
        ${pToggle('chat.details', 'Only on hover', 'The details (and the message buttons) appear when you point at or tap a message')}
        ${when('chat.details=true', pRange('chat.detailsDur', 'Fade time', 'How quickly they appear and disappear', 0, 2, .1))}`, { icon: 'fa-signature' })}
      ${section('banner', 'Art', `
        ${sub('Banner')}
        <p class="lrt-note">The speaker's picture inside the message itself. Works with any message and avatar.</p>
        ${pSelect('chat.art', 'Banner', '', ART_STYLES)}
        ${when('chat.art=top', `
          ${pRange('chat.bannerH', 'Height', 'Smaller on phones', 40, 320, 5)}
          ${pSelect('chat.bannerAlign', 'Show which part', 'Which part of the picture shows in the strip', ALIGNS)}`)}
        ${when('chat.art=echo', `
          ${pRange('chat.echoW', 'Width', 'How far across the message the picture reaches', 10, 80, 1)}
          ${pRange('chat.echoH', 'Height', 'Tallest the picture gets', 80, 900, 10)}
          ${pRange('chat.echoMW', 'Width on phones', '', 10, 90, 1)}
          ${pRange('chat.echoMH', 'Height on phones', '', 60, 700, 10)}`)}
        ${when('chat.art=whisper', `
          ${pRange('chat.whisperW', 'Width', 'How far across the message the picture reaches', 15, 100, 1)}
          ${pSelect('chat.whisperAlign', 'Show which part', 'Which part of a tall picture stays in view', ALIGNS)}`)}
        ${when('chat.art=watermark', pRange('chat.markOpacity', 'Strength', 'How strongly the picture shows through', 4, 60, 1))}
        ${when('chat.art=top,echo,whisper,watermark', pToggle('chat.artHideUser', 'None on your messages'))}
        ${when('$pics=yes', pToggle('chat.fullArt', 'Full-size pictures', 'Sharper, but slower to load than the small avatar copies'))}
        ${sub('Portrait beside the chat')}
        ${toggle('lrt-portrait-on', 'Character portrait', 'The character\'s picture in the free space beside the chat. Needs the chat on the left or right (General UI → Chat area)')}`, { icon: 'fa-image' })}
      ${section('speakers', 'Speakers', `
        ${pToggle('speakers.on', 'Colour each speaker', 'Each character gets an accent taken from their avatar. Handy in group chats')}
        <div class="lrt-opts" data-off="speakers.on">
          ${pToggle('speakers.name', 'Colour the name')}
          ${pToggle('speakers.edge', 'Stripe on the message edge')}
          ${pToggle('speakers.user', 'Include you', 'Give your own messages a colour too')}
          ${pToggle('speakers.groupOnly', 'Group chats only')}
          ${sub('Colours in this chat')}
          <p class="lrt-note">Picked from each avatar. Choose your own to change one; it is kept for that character everywhere.</p>
          <div id="lrt-spk-rows"></div>
        </div>`, { icon: 'fa-palette' })}
      ${section('onechar', 'One character', `
        <p class="lrt-note">Give one character or persona their own avatar design, name tag or hover, in every theme. Pick a name from the chat or type one exactly as it shows on their messages.</p>
        ${item('Who', '', `<input class="text_pole" id="lrt-cp-who" list="lrt-cp-names" placeholder="A character or persona name" autocomplete="off"><datalist id="lrt-cp-names"></datalist>`)}
        <div id="lrt-cp-rows">
          ${[['avatar', 'Avatar design'], ['around', 'Around it'], ['avtreat', 'Picture colour'], ['avhover', 'Avatar hover'], ['names', 'Name and details'], ['mshover', 'Message hover']].map(([pc, label]) => item(label, '', `<select class="text_pole" data-cp="${pc}"></select>`)).join('')}
          <div class="lrt-buttons"><div class="menu_button" id="lrt-cp-clear"><i class="fa-solid fa-eraser"></i>Back to the theme for this name</div></div>
        </div>
        <p class="lrt-note" id="lrt-cp-list"></p>`, { icon: 'fa-user-pen' })}`);
}

function fontsPage() {
    const textOpts = k => pSelect(`fonts.${k}Case`, 'Letter case', 'As written, capitals, small caps or capitalised', FONT_CASES)
        + pRange(`fonts.${k}Spacing`, 'Letter spacing', 'Space between letters. 0: theme default', -.05, .4, .01)
        + pSelect(`fonts.${k}Style`, 'Italic', 'Slanted or upright letters', FONT_STYLES);
    const fam = (key, title, desc, extras) => `
        <div class="lrt-fp-item">${item(title, desc, fontPicker(`data-url="${key}"`))}<div class="lrt-sub-font">${extras}</div></div>`;
    return page('fonts', 'Fonts', '', `
      ${section('families', 'Families', `
        ${pieceBar('fontset', 'Font set', 'The heading, chat and interface fonts together. Changing a font below changes this theme only; save them to use in other themes')}
        <p class="lrt-note">Pick a font from the list, or type any font-family in the box under it. Fonts from the list load by themselves.</p>
        ${fam('headingFont', 'Headings', 'Character names and the headings in menus',
            sizeBox('fonts.headSize', 'Size', 'e.g. 1.2em (times the text around it) or 20px. Empty: theme default', 'theme default') + pSelect('fonts.headWeight', 'Weight', 'Weights the font doesn\'t have are greyed out', FONT_WEIGHTS) + textOpts('head'))}
        ${fam('chatFont', 'Chat', 'The message text',
            sizeBox('fonts.chatSize', 'Size', 'e.g. 1.1em or 17px. Empty: Message text → Text size', 'Message text → Text size') + pSelect('fonts.chatWeight', 'Weight', 'Weights the font doesn\'t have are greyed out', FONT_WEIGHTS) + textOpts('chat'))}
        ${fam('uiFont', 'Interface', 'Menus, panels and buttons',
            sizeBox('fonts.uiSize', 'Size', 'Not the messages. e.g. 1.1em (times SillyTavern\'s size and Font scale) or 15px. Empty: SillyTavern\'s own', 'SillyTavern\'s own') + pSelect('fonts.uiWeight', 'Weight', 'Weights the font doesn\'t have are greyed out', FONT_WEIGHTS) + textOpts('ui'))}
        ${item('Extra font stylesheet', 'Only for fonts that aren\'t in the list, e.g. a Google Fonts css2?family=… link', '<input type="text" class="text_pole" data-url="fontCss" placeholder="https://fonts.googleapis.com/css2?family=…">')}`, { icon: 'fa-book-open' })}
      ${section('name', 'Name', `
        ${partFrom('names', 'name')}
        <p class="lrt-note">The speaker's name above each message. A brought-in style's name design (Characters → Details) draws its own and rests these.</p>
        ${pToggle('decor.fleurons', 'Fleurons', 'A small gold flower either side of the name (Parchment\'s)')}
        ${why('names.font', item('Font family', 'Pick from the list, or type any font-family. Empty: the style\'s heading font', fontPicker('data-name="font"')))}
        ${why('names.size', item('Size', 'Relative to the message text', range('data-name="size"', .6, 3, .05, 'data-name-v="size"')))}
        ${why('names.weight', item('Weight', 'How heavy the letters are', `<select class="text_pole" data-name="weight">${opts(NAME_WEIGHTS)}</select>`))}
        ${why('names.case', item('Letter case', 'As written, capitals, small caps or capitalised', `<select class="text_pole" data-name="case">${opts(NAME_CASES)}</select>`))}
        ${why('names.spacing', item('Letter spacing', 'Space between letters', range('data-name="spacing"', -.05, .4, .01, 'data-name-v="spacing"')))}
        ${why('names.italic', toggle('lrt-name-italic', 'Italic', 'Slanted letters'))}
        ${sub('Colour')}
        ${nameColour('charColor', 'Character name', 'Over Headings, for the names above the character\'s messages. Empty: the theme\'s own')}
        ${nameColour('userColor', 'Your name', 'Over Headings, for the name above your messages. Empty: the theme\'s own')}
        ${pRange('chat.userNameSize', 'Your name size', 'Relative to the message text. 0 keeps it the same as the character\'s', 0, 3, .05)}
        ${sub('Glow')}
        ${why('names.glow', pSeg('names.glow', 'Glow or shadow', 'Light round the letters, or a shadow under them', NAME_GLOWS, { grid: true }))}
        ${when('names.glow=custom', why('names.glowCss', pCustom('names.glowCss', 'Custom glow', 'A CSS text-shadow, e.g. 0 0 8px #f3c46b. Several can be joined with commas', 'shadow', '0 0 8px #f3c46b')))}
        ${when('names.glow=soft,strong,shadow', `
          ${why('names.glowSize', pRange('names.glowSize', 'Size', 'How far it spreads', 0, 40, 1))}
          ${partColour('names', 'glow', 'Colour', '')}`)}
        ${sub('Underline')}
        ${why('names.ul', pSeg('names.ul', 'Underline', 'A line under the name', NAME_ULS, { grid: true }))}
        ${when('names.ul=solid,double,dotted,dashed,wavy', `
          ${why('names.ulThick', pRange('names.ulThick', 'Thickness', '', .5, 6, .5))}
          ${partColour('names', 'ul', 'Colour', '')}`)}
        ${sub('Where the name sits')}
        ${pSeg('onbox.tab', 'Place', 'On the top edge: a tab half over the box\'s border. A tab above the box: like a folder tab', TAB_PLACES)}
        ${when('onbox.tab=edge,above', `
          ${pSeg('onbox.tabShape', 'Tab shape', '', TAB_SHAPES, { grid: true })}
          ${pSeg('onbox.tabFill', 'Fill', '', TAB_FILLS, { grid: true })}
          ${when('onbox.tabFill=custom', pColour('onbox.tabFillHex', 'Your own fill', ''))}
          ${pSeg('onbox.tabBorder', 'Border', '', TAB_BORDERS)}
          ${when('onbox.tabBorder=custom', pColour('onbox.tabBorderHex', 'Your own border', ''))}
          ${pSeg('onbox.tabInk', 'Name colour', '', TAB_INKS, { grid: true })}
          ${when('onbox.tabInk=custom', pColour('onbox.tabInkHex', 'Your own colour', ''))}
          ${pSeg('onbox.tabSide', 'Side', '', TAB_SIDES, { grid: true })}
          ${pRange('onbox.tabPad', 'Name tab padding', 'Room at the sides of the name tab', 0, 30, 1)}`)}`, { icon: 'fa-signature' })}
      ${section('msgtext', 'Message text', `
        ${pcSelect('text', 'Design', 'Dialogue, emphasis, quotes and code inside messages. Plain uses the colours and styles on these tabs')}
        ${colours('msgtext')}
        ${slider('textSize', 'Text size', 'Message text, relative to SillyTavern\'s font size. A size under Families → Chat replaces this', 70, 160, 5)}
        ${slider('lineH', 'Line height', 'Space between lines of message text', 1.1, 2.4, .05)}
        ${pRange('chat.letter', 'Letter spacing', 'Space between the letters of message text', -.05, .3, .01)}
        ${pRange('chat.paraTop', 'Space above paragraphs', '', 0, 3, .05)}
        ${pRange('chat.paraBottom', 'Space below paragraphs', '', 0, 3, .05)}
        ${pToggle('chat.justify', 'Justify text', 'Straight edges on both sides. Best for Chinese, Japanese and Korean')}
        ${pSelect('chat.dropCap', 'Large first letter', 'A drop cap in the heading font, for the story\'s opening or every reply', DROP_CAPS)}
        ${pSelect('chat.indent', 'Paragraph indent', 'Indented paragraphs sit close together, like a printed book', INDENTS)}
        ${pRange('chat.measure', 'Line width', 'The longest a line of text can run, in letters. Under 30: no limit. 60 to 75 reads most easily', 0, 120, 1)}
        ${pSelect('chat.ink', 'Ink', 'How the letters sit on the page', INKS)}
        ${pToggle('chat.ligatures', 'Joined letters', 'Ligatures such as fi and ct, where the font has them. Off keeps every letter apart')}
        ${pSelect('chat.mesImg', 'Pictures in messages', 'How attached pictures and pictures in the text are framed', MES_IMAGES)}`, { icon: 'fa-paragraph' })}
      ${section('speech', 'Dialogue', `
        ${colours('dialogue')}
        ${pToggle('speech.on', 'Custom text styles', 'Style dialogue, actions and thoughts yourself instead of using the theme default. Covers this tab and the next')}
        <div class="lrt-opts" data-off="speech.on">
          ${pSelect('speech.qMark', 'Highlight', 'A soft background or an underline', SPEECH_MARKS)}
          ${pToggle('speech.qBold', 'Bold')}
          ${pToggle('speech.qItalic', 'Italic')}
        </div>`, { icon: 'fa-quote-left' })}
      ${section('actions', 'Actions and thoughts', `
        ${sub('Actions <code>*…*</code>')}
        ${colours('actions')}
        <div class="lrt-opts" data-off="speech.on">
          ${pToggle('speech.aItalic', 'Italic', 'Off makes actions upright like the rest of the text')}
          ${pToggle('speech.aDim', 'Softer', 'Fade actions a little so dialogue stands out')}
        </div>
        ${sub('Thoughts')}
        ${pColour('speech.tColor', 'Colour', 'Used when the thoughts are written in their own markup (below). Empty: matches the text')}
        <div class="lrt-opts" data-off="speech.on">
          ${pSelect('speech.tSource', 'Written as', 'The markup your character uses for inner thoughts', THOUGHT_SOURCES)}
          ${when('speech.tSource=code,strong,del', `
            ${pSelect('speech.tMark', 'Highlight', 'Plain, a soft background, or a rounded pill', THOUGHT_MARKS)}
            ${pToggle('speech.tItalic', 'Italic')}`)}
        </div>
        <p class="lrt-note">The styles here follow Dialogue → Custom text styles.</p>`, { icon: 'fa-asterisk' })}
      ${section('uitext', 'SillyTavern UI', `
        <p class="lrt-note">Text outside the messages: headings, menus, panels and notes. The fonts are under Families.</p>
        ${colours('uitext')}`, { icon: 'fa-table-list' })}`);
}

// 3.12: motion and glow for one device: the level, then each section's motion and glow
function motionBlock(key) {
    const rows = MOTION_SECTIONS.map(([k, label, desc]) => `
          <div class="lrt-mo-row"><span class="lrt-mo-name" title="${esc(desc)}">${esc(label)}</span>
            <label class="lrt-mo-cell"><input type="checkbox" data-mo="${key}.move.${k}"><span>Motion</span></label>
            <label class="lrt-mo-cell"><input type="checkbox" data-mo="${key}.glow.${k}"><span>Glow</span></label></div>`).join('');
    return `
        ${gSelect(key + '.level', 'Motion and glow', 'Full and Reduced let you switch each part below; Still keeps everything still', MOTION_LEVELS)}
        <div class="lrt-mo-grid" data-mo-grid="${key}">${rows}
        </div>
        ${gToggle(key + '.noBlur', 'No blur', 'Turns off the frosted-glass blur behind panels, the rail, the message box and frosted messages, the heaviest effect to draw')}`;
}

function generalPage() {
    return page('general', 'General UI', 'Everything around the chat.', `
      ${section('rail', 'Top bar and rail', `
        ${partFrom('bar', 'rail', 'The page, rail and menus start from')}
        ${why('finish.chrome', pSelect('finish.chrome', 'Page, rail and menus', 'Which style draws the top bar or rail, the menus, the selection colour and the page itself. A brought-in style\'s also brings its pictures in the character list and edit screen, its chat-list pop-ups and side panels', CHROME_LIST))}
        ${sub('Menu')}
        ${item('Menu', 'Saved on this device only. The rail shows on screens wider than 1000px; phones and tablets keep SillyTavern\'s top bar', `<select id="lrt-menu-mode" class="text_pole">
            <option value="top">SillyTavern default (top bar)</option>
            <option value="rail">Rail (a bar you can move)</option>
            <option value="button">One button</option></select>`)}
        <div id="lrt-btn-opts">
        ${item('Button position', 'Where the button sits on the screen. The list of menus opens beside it', `<select id="lrt-btn-pos" class="text_pole">
            <option value="tr">Top right</option><option value="tl">Top left</option><option value="tc">Top centre</option>
            <option value="mr">Middle right</option><option value="ml">Middle left</option>
            <option value="br">Bottom right</option><option value="bl">Bottom left</option><option value="bc">Bottom centre</option></select>`)}
        </div>
        <div id="lrt-rail-opts">
        ${item('Position', 'Which edge the rail sits on. Panels open beside it: along its edge, or centred for top and bottom', `<select id="lrt-rail-side" class="text_pole">
            <option value="left">Left</option><option value="right">Right</option><option value="top">Top</option><option value="bottom">Bottom</option></select>`)}
        ${item('Show', 'Always, when the pointer reaches its edge, or only when opened', `<select id="lrt-rail-show" class="text_pole">
            <option value="always">Always</option>
            <option value="hover">When the pointer reaches its edge</option>
            <option value="toggle">Only when opened (tab or shortcut)</option></select>`)}
        ${item('Shortcut', 'Shows or hides the rail. Click the field, then press the keys; Backspace clears it', '<input type="text" id="lrt-rail-key" class="text_pole" placeholder="click, then press keys" readonly>')}
        </div>
        ${sub('Rail')}
        ${why('bar.fill', pSeg('bar.fill', 'Fill', "Only the fill: the style's edges and ornaments stay. See-through lets the page show through (no blur or shadow)", BAR_FILLS, { grid: true }))}
        ${when('bar.fill=custom', why('bar.fill', pColour('bar.fillHex', 'Your own colour', '')))}
        ${why('bar.fillAlpha', pRange('bar.fillAlpha', 'Strength', 'Lower lets the page show through', 0, 100, 1))}
        ${why('bar.edge', pSeg('bar.edge', 'Edge line', 'The line between the rail and the chat', BAR_EDGES))}
        ${when('bar.edge=line', `
          ${why('bar.edgeThick', pRange('bar.edgeThick', 'Thickness', '', .5, 6, .5))}
          ${partColour('bar', 'edge', 'Colour', 'A colour from the palette follows it', BAR_COLORS)}`)}
        ${why('bar.shadow', pSeg('bar.shadow', 'Shadow or glow', '', BAR_SHADOWS, { grid: true }))}
        ${when('bar.shadow=custom', why('bar.shadowCss', pCustom('bar.shadowCss', 'Custom shadow', 'A CSS box-shadow, e.g. 0 0 24px rgb(0 0 0 / .4)', 'shadow', '0 0 24px rgb(0 0 0 / .4)')))}
        ${when('bar.shadow=soft,strong,glow', `
          ${why('bar.shadowSize', pRange('bar.shadowSize', 'Size', 'How far it spreads', 0, 60, 1))}
          ${partColour('bar', 'shadow', 'Colour', 'For a glow', BAR_COLORS)}`)}
        ${sub('Icons')}
        ${why('bar.icons', pSeg('bar.icons', 'Icons', 'The menu icons on the rail or top bar', BAR_ICONS, { grid: true }))}
        ${when('bar.icons=custom', pColour('bar.iconHex', 'Your own colour', ''))}
        ${why('bar.active', pSeg('bar.active', 'Open menu', 'The icon of the menu that is open', BAR_ICONS, { grid: true }))}
        ${when('bar.active=custom', pColour('bar.activeHex', 'Your own colour', ''))}
        ${sub('Under the pointer')}
        ${why('bar.hover', pSeg('bar.hover', 'Hover', 'How a menu button looks with the pointer over it', BAR_HOVERS, { grid: true }))}
        ${when('bar.hover=tint,fill,outline,glow,bar', pSeg('bar.hoverColor', 'Hover colour', '', BAR_COLORS, { grid: true }))}
        ${when('bar.hover=tint,fill,outline,glow,bar', when('bar.hoverColor=custom', pColour('bar.hoverHex', 'Your own colour', '')))}
        ${pSeg('bar.hoverIcon', 'Icon on hover', 'Dark suits a filled hover', BAR_HOVER_ICONS, { grid: true })}
        ${when('bar.hoverIcon=custom', pColour('bar.hoverIconHex', 'Your own colour', ''))}
        ${pSeg('bar.hoverShape', 'Button shape', 'The shape the hover fills', BAR_HOVER_SHAPES)}
        ${pToggle('bar.hoverGrow', 'Grow on hover', 'The icon gets a little larger')}
        <div class="lrt-only-asgard">
          ${item('Rail crest image URL', 'Replaces the horned crown at the top of the rail', '<input type="text" class="text_pole" data-url="crest" placeholder="https://…">')}
        </div>`, { icon: 'fa-bars-staggered' })}
      ${section('iface', 'Panels', `
        ${partFrom('pan', 'panels', 'These panels start from')}
        <p class="lrt-note">The character list, settings, extensions, World Info and the rest; dialogs, notices and menus too when they follow the panels (Controls). Rows on <b>Style's own</b> leave that part to the style.</p>
        ${why('iface.panels', pSelect('iface.panels', 'Drawn from', "The rows below, or a brought-in style's whole panels", PANELS_LIST))}
        ${sub('Fill')}
        ${why('pan.fill', pSeg('pan.fill', 'Fill', 'What the panels are filled with', PAN_FILLS, { grid: true }))}
        ${when('pan.fill=custom', why('pan.fill', pColour('pan.fillHex', 'Your own colour', '')))}
        ${why('pan.fillAlpha', pRange('pan.fillAlpha', 'Strength', 'Lower lets what is behind show through', 0, 100, 1))}
        ${why('pan.texture', pSeg('pan.texture', 'Texture', 'Laid over the fill', PAN_TEXTURES, { grid: true }))}
        ${why('pan.blur', pSeg('pan.blur', 'Blur behind', "The theme's follows Blur behind under Everywhere", PAN_BLURS))}
        ${when('pan.blur=set', why('pan.blurSize', pRange('pan.blurSize', 'Blur', 'Stronger is slower on phones', 0, 40, 1)))}
        ${sub('Border')}
        ${why('pan.border', pSeg('pan.border', 'Border', '', PAN_BORDERS))}
        ${when('pan.border=line', `
          ${why('pan.line', pSeg('pan.line', 'Line', '', PAN_LINES, { grid: true }))}
          ${when('pan.line=custom', why('pan.css', pCustom('pan.css', 'Custom line', 'Thickness, line and colour in any order, the way CSS writes a border. What you leave out comes from the rows below', 'line', '1px solid #c9a14a')))}
          ${why('pan.thick', pRange('pan.thick', 'Thickness', 'Double needs at least 3 px to show both lines', .5, 8, .5))}
          ${partColour('pan', '', 'Colour', 'A colour from the palette follows it', PAN_COLORS)}`)}
        ${sub('Corners')}
        ${cornerBox('iface.corner', 'Panel corners', 'Panels, and dialogs when they follow the panels')}
        ${sub('Shadow or glow')}
        ${why('pan.shadow', pSeg('pan.shadow', 'Shadow or glow', 'A shadow under the panels, or light round them', PAN_SHADOWS, { grid: true }))}
        ${when('pan.shadow=custom', why('pan.shadowCss', pCustom('pan.shadowCss', 'Custom shadow', 'A CSS box-shadow, e.g. 0 16px 40px rgb(0 0 0 / .5). Several can be joined with commas', 'shadow', '0 16px 40px rgb(0 0 0 / .5)')))}
        ${when('pan.shadow=soft,strong,glow,hard', `
          ${why('pan.shadowSize', pRange('pan.shadowSize', 'Size', 'How far it spreads', 0, 60, 1))}
          ${partColour('pan', 'shadow', 'Colour', 'For a glow or a hard offset', PAN_COLORS)}`)}
        ${sub('Headings')}
        ${why('pan.hFont', pSeg('pan.hFont', 'Font', 'The headings inside panels', PAN_HFONTS))}
        ${why('pan.hSize', pSeg('pan.hSize', 'Size', '', PAN_HSIZES))}
        ${why('pan.hCase', pSeg('pan.hCase', 'Letter case', '', PAN_HCASES))}
        ${why('pan.hSpace', pSeg('pan.hSpace', 'Letter spacing', '', PAN_HSPACES))}
        ${why('pan.hColor', pSeg('pan.hColor', 'Colour', '', PAN_HCOLORS, { grid: true }))}
        ${when('pan.hColor=custom', why('pan.hColor', pColour('pan.hHex', 'Your own colour', '')))}
        ${why('pan.hRule', pSeg('pan.hRule', 'Line under them', '', PAN_HRULES))}
        ${why('pan.hPrefix', item('Mark before them', 'Up to 6 characters, e.g. // or ✦. Empty for none', '<input type="text" class="text_pole" data-p="pan.hPrefix" maxlength="6" placeholder="// ">'))}
        ${sub('Everywhere')}
        ${pSelect('glass.see', 'See-through', 'How much shows through panels, bars and cards', GLASS_SEES)}
        ${pSelect('glass.blur', 'Blur behind', 'Frosted blur behind panels, bars and cards. Stronger is slower on phones', GLASS_BLURS)}
        ${pSelect('glass.roomy', 'Roomy lists', 'More space between list rows and settings, as in Glass', ROOMY)}
        ${toggle('lrt-tidy', 'Tidy SillyTavern\'s menus', 'Cards, switches and one style of field in SillyTavern\'s own menus')}
        ${gToggle('noAnim', 'No panel animations', 'Panels open instantly; smoother on slow phones')}
        ${gToggle('compactWI', 'Compact World Info', 'Tighter header and entries')}`, { icon: 'fa-swatchbook' })}
      ${section('panels', 'Where panels open', `
        <p class="lrt-note">Drag the outer edge of any open panel to resize it; double-click the edge to reset one. The <i class="fa-solid fa-thumbtack"></i> tab beside an open panel pins it.</p>
        ${item('Where panels open', 'Beside the menu, or centred over the chat with everything behind dimmed (wide screens; phones always use full pages)', `<select id="lrt-panel-style" class="text_pole">
            <option value="side">Beside the menu</option>
            <option value="centre">Centred, over a dimmed background</option></select>`)}
        <div id="lrt-centre-opts">
          ${slider('scrimDim', 'Dim behind', 'How dark everything behind an open panel goes', 0, 90, 5)}
          ${slider('scrimBlur', 'Blur behind', 'Frosted glass: how much the chat behind is blurred. 0 for none (fastest)', 0, 24, 1)}
          ${slider('panelAlpha', 'Panel opacity', 'Lower lets the blurred chat show through the panel', 50, 100, 1)}
        </div>
        ${toggle('lrt-sections', 'Split long menus into sections', 'AI Response (Chat Completion), User Settings and Formatting show one section at a time, with a row of section buttons at the top')}
        ${toggle('lrt-pin-push', 'Move the chat aside', 'Make room for a pinned panel instead of letting it cover the chat (wide screens)')}
        <div class="lrt-buttons"><div class="menu_button" id="lrt-sheet-reset"><i class="fa-solid fa-arrows-left-right-to-line"></i>Reset all panel widths</div></div>`, { icon: 'fa-window-maximize' })}
      ${section('panellooks', 'Panel looks', `
        <p class="lrt-note">SillyTavern's own panels in a wider frame. <b>Wide</b> keeps SillyTavern's drawers and columns and adds a title bar, the width and your spacing. <b>Workspace</b> adds a list down the side to move between sections, and puts the settings on cards. Pinned panels keep SillyTavern's look.</p>
        ${gSeg('wsp.look', 'Panel look', 'For every panel below that is set to Same as all', WSP_LOOKS)}
        ${when('$wsp=on', `
          ${gSeg('wsp.bar', 'Title bar', '', [['slim', 'Slim'], ['normal', 'Normal'], ['tall', 'Tall']])}
          ${gSeg('wsp.title', 'Title in', '', [['heading', 'Heading font'], ['ui', 'Interface font']])}
          ${gSeg('wsp.width', 'Width', 'Drawer keeps the width you dragged the panel to. Full covers the whole screen, rail and all, like the lorebook library. Wide screens only; on phones panels fill the screen', [['drawer', 'Drawer'], ['wide', 'Wide'], ['full', 'Full']])}
          ${gSeg('wsp.side', 'Side list', 'Workspace look: a list down the side, or a row of buttons along the top. Long panels: those with four sections or more', [['long', 'Long panels'], ['always', 'Always'], ['never', 'Never']])}
          ${item('Space inside the edges', 'In pixels', range('data-g="wsp.pad"', 4, 48, 1))}
          ${item('Space between cards', 'In pixels', range('data-g="wsp.gap"', 4, 40, 1))}
          ${item('Space around the panel', 'In pixels, wide screens. Full covers the whole screen', range('data-g="wsp.around"', 0, 80, 1))}`)}
        ${sub('Each panel')}
        ${gSelect('wsp.per.ext', 'Extensions', '', WSP_PER)}
        ${gSelect('wsp.per.user', 'User Settings', '', WSP_PER)}
        ${gSelect('wsp.per.presets', 'Presets', '', WSP_PER)}
        ${gSelect('wsp.per.conn', 'Connections', '', WSP_PER)}
        ${gSelect('wsp.per.fmt', 'AI Response Formatting', '', WSP_PER)}
        ${gSelect('wsp.per.persona', 'Persona', '', WSP_PER)}
        ${gSelect('wsp.per.wi', 'World Info', '', WSP_PER)}
        ${gSelect('wsp.per.chars', 'Characters', '', WSP_PER)}
        ${gSelect('wsp.per.bg', 'Backgrounds', '', WSP_PER)}
        <p class="lrt-note">Same as all follows Panel look above.</p>`, { icon: 'fa-table-columns' })}
      ${section('worldband', 'World band', `
        <p class="lrt-note lrt-note-warn"><i class="fa-solid fa-circle-info"></i> Needs the <b>Living World</b> extension and a <b>Tracker</b> running in the chat: the band shows what they've written, so without them it stays hidden. The preview shows it with made-up news.</p>
        <p class="lrt-note">One line at the top of the chat: Tracker's time, place and weather, Living World's world mood and what's happening off-screen. Click it for the world sheet. Parts with nothing to show stay hidden.</p>
        ${gToggle('band.on', 'World band', '')}
        ${when('$band=on', `
          ${gSeg('band.layout', 'With the Top Info Bar', 'One bar puts the band inside it and folds its file, profile, new, rename, delete and close buttons into ⋯. Two rows keeps it as it is, with the band underneath. Band only hides it: the button at the band\'s start brings it back. Without the Top Info Bar the band is its own row; on phones it is always a row you can swipe', [['one', 'One bar'], ['two', 'Two rows'], ['band', 'Band only']])}
          ${gSeg('band.width', 'Width', 'On its own row: across the whole screen with the words centred over the chat, or as wide as the chat', [['full', 'Full'], ['chat', 'Chat']])}
          ${sub('Show')}
          ${gToggle('band.time', 'Time', 'From Tracker')}
          ${gToggle('band.place', 'Place', 'From Tracker')}
          ${gToggle('band.weather', 'Weather', 'From Tracker')}
          ${gToggle('band.mood', 'World mood', "Living World's meter furthest from the middle; the sheet shows them all")}
          ${gToggle('band.events', 'Off-screen events', "Living World's newest event, and how many more")}
          ${gSeg('band.ticker', "Living World's own ticker", 'While the band shows the events', [['hide', 'Hide it'], ['keep', 'Keep it']])}`)}`, { icon: 'fa-earth-europe' })}
      ${section('controls', 'Controls', `
        ${pSelect('iface.popups', 'Dialogs, notices and menus', 'Popups, toasts and drop-down lists. They follow the panel choices', IF_POPUPS)}
        ${pSelect('iface.lists', 'Lists', 'Characters, group members and lorebook entries', IF_LISTS)}
        ${pSelect('iface.select', 'Selected text', '', IF_SELECT)}
        ${pSelect('iface.focus', 'Keyboard focus', 'The outline on whatever you reach with Tab', IF_FOCUS)}
        ${gToggle('noSpinners', 'No arrows in number fields', 'More room to type')}
        ${sub('Fields and buttons')}
        ${pSeg('ctl.fill', 'Field fill', 'Text fields and drop-downs inside panels and dialogs', CTL_FILLS, { grid: true })}
        ${pSeg('ctl.bFill', 'Button fill', '', CTL_FILLS, { grid: true })}
        ${pSeg('ctl.border', 'Border', '', CTL_BORDERS)}
        ${when('ctl.border=line', `
          ${pRange('ctl.thick', 'Thickness', '', .5, 6, .5)}
          ${pSeg('ctl.color', 'Colour', 'Also the colour of a hard offset shadow', CTL_COLORS, { grid: true })}
          ${when('ctl.color=custom', pColour('ctl.hex', 'Your own colour', ''))}`)}
        ${pSeg('ctl.corners', 'Corners', '', CTL_CORNERS, { grid: true })}
        ${pSeg('ctl.shadow', 'Shadow', 'Pressed in is for fields only', CTL_SHADOWS, { grid: true })}
        ${pSeg('ctl.ink', 'Text colour', '', CTL_INKS)}
        ${pSeg('ctl.font', 'Font', '', CTL_FONTS)}
        ${pSeg('ctl.bShape', 'Button shape', 'Plaque has pointed ends; Pixel has stepped 8-bit corners', CTL_BSHAPES, { grid: true })}
        ${pSeg('ctl.bCase', 'Button text', '', CTL_CASES, { grid: true })}
        ${pSeg('ctl.hover', 'Buttons under the pointer', '', CTL_HOVERS, { grid: true })}
        ${pSeg('ctl.focus', 'A field you are typing in', '', CTL_FOCUS)}
        ${pSeg('ctl.ticks', 'Ticks and sliders', '', CTL_TICKS)}`, { icon: 'fa-sliders' })}
      ${section('scrollbars', 'Scrollbars', `
        ${pSeg('scr.show', 'Show them', '', SCR_SHOWS)}
        ${when('scr.show=own,shown', `
          ${pSeg('scr.width', 'Width', '', SCR_WIDTHS, { grid: true })}
          ${pSeg('scr.color', 'Colour', '', SCR_COLORS, { grid: true })}
          ${when('scr.color=custom', pColour('scr.hex', 'Your own colour', ''))}
          ${pSeg('scr.track', 'Behind them', '', SCR_TRACKS)}
          ${pSeg('scr.corners', 'Ends', '', SCR_CORNERS)}`)}`, { icon: 'fa-arrows-up-down' })}
      ${section('chat', 'Chat area', `
        ${item('Position', 'Where the chat sits on wide screens', '<select id="lrt-chat-pos" class="text_pole"><option value="middle">Middle</option><option value="left">Left</option><option value="right">Right</option></select>')}
        ${item('Width', 'On screens wider than a phone', `<select id="lrt-w-mode" class="text_pole">
            <option value="st">SillyTavern's Chat Width setting</option>
            <option value="pct">Percent of the space beside the rail</option>
            <option value="px">Fixed width in pixels</option></select>`)}
        ${item('Percent', 'Of the space the rail leaves', range('id="lrt-w-pct"', 30, 100, 1, 'id="lrt-w-pct-v"'), { id: 'lrt-w-pct-row' })}
        ${item('Pixels', 'Shrinks to fit smaller windows', '<input type="number" min="320" max="4000" step="10" id="lrt-w-px" class="text_pole">', { id: 'lrt-w-px-row' })}
        ${pToggle('glass.chatFade', 'Fade the top and bottom of the chat', 'Messages melt away at the edges as they scroll')}
        ${gToggle('phone.padDesktop', 'Extra space under the message box', 'Clear of the window\'s bottom edge. Phones have their own, under Phone → Layout')}`, { icon: 'fa-table-columns' })}
      ${section('splash', 'Loading screen', `
        ${gToggle('splash.on', 'Rune circle while SillyTavern starts', 'The seal on the loading screen comes alive: runes light up round the circle as SillyTavern loads, the knot border fills with them and the World Tree brightens. Off: the seal stays still and dim')}
        ${gSelect('splash.runes', 'Runes round the circle', '', SPLASH_RUNES)}
        ${gToggle('splash.ghost', 'Show the unlit runes faintly', 'Like carvings waiting to be lit, instead of an empty band')}
        ${gSelect('splash.hold', 'Show the full circle for', 'SillyTavern waits this long before it fades the loading screen out', SPLASH_HOLDS)}
        ${item('See it now', 'Plays the loading screen over this page with made-up timings. Click it to close', '<button type="button" id="lrt-splash-try" class="menu_button menu_button_icon"><i class="fa-solid fa-play" aria-hidden="true"></i><span>Play it</span></button>')}
        <p class="lrt-note">The very first moment, before Yggdrasil has loaded, is drawn by your <b>data/_css/user.css</b> (the dim seal in its own colour). Yggdrasil then takes over in the theme's accent colour.</p>`, { icon: 'fa-hourglass-half' })}`);
}

function backgroundPage() {
    return page('background', 'Background', 'Saved with the theme.', `
      ${section('bgpic', 'Picture', `
        ${item('Background image URL', 'https://… (shown behind the whole chat)', '<input type="text" class="text_pole" data-url="bg" placeholder="https://…">')}
        ${toggle('lrt-hidebg', 'Hide SillyTavern\'s background', 'While a background URL is set above')}
        ${pRange('glass.bgBlur', 'Blur', 'Softens SillyTavern\'s chat background', 0, 40, 1)}
        ${pRange('glass.bgOpacity', 'Strength', 'Lower lets the page colour show through', 0, 100, 5)}`, { icon: 'fa-image' })}
      ${section('scene', 'Scene', `
        ${pSelect('glass.scene', 'Scene', 'The backdrop drawn behind the chat. Any style can use any scene. Theme default: the style\'s own (a background picture replaces it)', BG_SCENES)}
        ${pSelect('glass.ambient', 'Moving effect', 'Drawn over any scene or wallpaper. Follows Speed and motion: still when the Scene part is still', AMBIENTS)}
        ${when('glass.ambient=fireflies,dust,stars,runes,sparkles,glitch,snow,embers,rain', pRange('glass.ambientStrength', 'Amount', 'How strongly it shows', 0, 100, 5))}
        ${pSelect('glass.pattern', 'Pattern', 'A faint pattern over the background in the accent colour. Theme default: Holographic\'s dot grid', BG_PATTERNS)}`, { icon: 'fa-mountain-sun' })}
      ${section('wallpaper', 'Wallpaper', `
        ${pSelect('glass.wall', 'Treatment', 'What happens to SillyTavern\'s wallpaper, or the scene, behind the chat', WALL_FX)}
        ${when('glass.wall=tint,dim,fade,vignette,blur,grey,sepia,duotone,halftone,glass', pRange('glass.wallStrength', 'Strength', '', 0, 100, 5))}`, { icon: 'fa-panorama' })}
      ${section('chattint', 'Chat tint', `
        ${pColour('glass.chatBg', 'Colour', 'A tint behind the whole chat column. Leave empty for none')}
        ${pRange('glass.chatBlur', 'Blur', 'Frosted glass behind the chat column. Phones have their own, under Phone → Theme', 0, 40, 1)}`, { icon: 'fa-droplet' })}`);
}

function coloursPage() {
    return page('colours', 'Colours', '', `
      ${section('palette', 'Palette', `
        <p class="lrt-note" id="lrt-phone-col-note" hidden><i class="fa-solid fa-mobile-screen"></i> This phone shows the <b id="lrt-phone-col-name"></b> palette, picked under Phone → Theme. The colours here are the theme's own, which computers show.</p>
        ${pieceBar('palette', 'Palette', 'Every palette works with every style. Changing a colour changes this theme only; save it to use it in other themes')}
        <p class="lrt-note">Every colour of this theme is under <b>All colours</b> below; each also sits beside what it colours (text colours on the Fonts page, message colours under Messages → Box). A change in either place changes both.</p>`, { icon: 'fa-swatchbook' })}
      ${section('maincol', 'Main colours', `
        ${sub('Page')}
        ${colours('page')}
        ${sub('Accents')}
        ${colours('accents')}`, { icon: 'fa-palette' })}
      ${section('allcol', 'All colours', `
        <p class="lrt-note">The whole palette in one list: surfaces, accents, message backgrounds and every text colour. Change one here, or follow its link to where it is used.</p>
        ${colours('all')}`, { icon: 'fa-list' })}`);
}

function iconsPage() {
    return page('icons', 'Icons and rail buttons', '', `
      ${section('icons', 'Icon set', `
        <p class="lrt-note">One icon set for every theme, drawn in place of SillyTavern's Font Awesome icons. Areas switched off keep Font Awesome.</p>
        ${gSelect('icons.set', 'Icon set', 'Lucide (ISC licence), Tabler and Phosphor (MIT licence), or any style\'s own set', [...ICON_SETS, ...familyOptions('icons')])}
        <div data-when="$icons=on">
        ${ICON_AREAS.map(([a, label]) => gToggle('icons.' + a, label)).join('')}
        ${item('Size', 'The whole set, larger or smaller', range('data-g="icons.size"', .7, 1.6, .05))}
        </div>`, { icon: 'fa-icons' })}
      ${section('railicons', 'Rail button icons', `
        <p class="lrt-note">Give any button on the rail its own icon, the ones extensions add too: type an icon's name, from Font Awesome or any icon in a set's library (lucide.dev, tabler.io/icons, phosphoricons.com). For every theme; empty keeps its own.</p>
        <div data-when="$icons=on">${gToggle('icons.railFollow', 'Follow the icon set', 'Buttons without an icon of yours are drawn from the icon set above, extensions\' buttons and your extension buttons too. Where the set has nothing to match, the Font Awesome icon is drawn at the set\'s size')}</div>
        <div id="lrt-ric-list" class="lrt-ric-list"></div>`, { icon: 'fa-bars-staggered' })}
      ${section('railbtns', 'Extension buttons', `
        <p class="lrt-note">Add buttons at the foot of the rail. One can open Yggdrasil's Customize window, open Living World for the chat you're in, run an extension's entry in the wand menu, or open an extension's settings in a window of their own (click again, or ×, to close). The pencil on a button changes what it opens or its icon. For every theme; on computers.</p>
        <div id="lrt-sc-list" class="lrt-isw-list"></div>
        ${item('Opens', 'Wand menu entries run what the extension does there', '<select id="lrt-sc-target" class="text_pole"></select>')}
        ${item('Icon', 'Empty uses the extension\'s own icon (or a puzzle piece)', `<div class="lrt-icon-pick"><select id="lrt-sc-set" class="text_pole" style="max-width:170px">${ICON_SET_CHOICES.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select><input type="text" id="lrt-sc-name" class="text_pole" spellcheck="false" autocomplete="off" placeholder="icon name"><i class="lrt-icon-prev" id="lrt-sc-prev"></i>${iconBrowse()}</div>`)}
        <div class="lrt-isw-add-row"><button type="button" id="lrt-sc-cancel" class="menu_button" hidden><i class="fa-solid fa-xmark"></i> Cancel</button><button type="button" id="lrt-sc-add" class="menu_button"><i class="fa-solid fa-plus"></i> Add button</button></div>`, { icon: 'fa-puzzle-piece' })}
      ${section('iconswaps', 'Swap single icons', `
        <p class="lrt-note">Change one icon wherever it shows, for any Font Awesome icon or one from a set. Works with or without an icon set above, for every theme.</p>
        <div id="lrt-isw-list" class="lrt-isw-list"></div>
        ${sub('Add a swap')}
        ${item('Replace', 'Click an icon below, or type its name (e.g. book-atlas, gear, user)', '<div class="lrt-icon-pick"><input type="text" id="lrt-isw-from" class="text_pole" list="lrt-isw-from-names" spellcheck="false" autocomplete="off" placeholder="icon name"><i class="lrt-icon-prev" id="lrt-isw-from-prev"></i></div><datalist id="lrt-isw-from-names"></datalist>')}
        <div id="lrt-isw-picks" class="lrt-isw-picks"></div>
        ${item('From', '', `<select id="lrt-isw-set" class="text_pole">${ICON_SET_CHOICES.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select>`)}
        ${item('With', 'Browse the set chosen above, or type the new icon\'s name', '<div class="lrt-icon-pick"><input type="text" id="lrt-isw-to" class="text_pole" list="lrt-isw-to-names" spellcheck="false" autocomplete="off" placeholder="icon name"><i class="lrt-icon-prev" id="lrt-isw-to-prev"></i>' + iconBrowse('#lrt-isw-set') + '</div><datalist id="lrt-isw-to-names"></datalist>')}
        <div class="lrt-isw-add-row"><button type="button" id="lrt-isw-add" class="menu_button"><i class="fa-solid fa-plus"></i> Add swap</button></div>`, { icon: 'fa-shuffle' })}`);
}

function speedPage() {
    return page('speed', 'Speed and motion', 'The same for every theme. Pick a speed, or set the switches yourself; it then reads "Your own mix".', `
      ${section('draw', 'Computer', `
        ${item('Speed', 'Balanced is how Yggdrasil starts. Also sets Motion and No blur below', `<select class="text_pole" data-draw="pc">${opts(DRAW_LEVELS)}<option value="">Your own mix</option></select>`)}
        ${gToggle('frostMes', 'Frosted messages', 'Blurs what lies behind each message (Moonlit, Glass and Fantasy Quest show it). Every message then has its own layer to composite, so long chats draw slower')}
        ${motionBlock('motion')}`, { icon: 'fa-desktop' })}
      ${section('drawphone', 'Phone', `
        ${item('Speed', 'Light is how Yggdrasil starts on phones. Also sets Motion and No blur below', `<select class="text_pole" data-draw="phone">${opts(DRAW_LEVELS)}<option value="">Your own mix</option></select>`)}
        ${gToggle('phone.liteShadow', 'Flat messages', 'No shadows, glows or drop-shadow filters on messages and avatars; the look\'s borders and colours stay')}
        ${gToggle('phone.liteIcons', 'Plain message-button glyphs', 'The message buttons keep Font Awesome\'s glyphs instead of the chosen icon set; the top bar, message box and panels still use the set')}
        ${gToggle('phone.liteScene', 'Plain backdrop', 'The scene\'s decorations, the moving effect and the wallpaper treatment stay off; the scene\'s colours stay, and the backdrop scrolls with the page')}
        ${motionBlock('phoneMotion')}`, { icon: 'fa-mobile-screen' })}`);
}

function phonePage() {
    return page('phone', 'Phone', 'Phones and tablets: any screen 1000px wide or less.', `
      ${section('phonetheme', 'Theme', `
        ${item('Theme', 'A different theme for phones, or the same as the computer. On a phone, the theme list and every setting then work on this theme', '<select id="lrt-phone-theme" class="text_pole lrt-q-phonetheme"></select>')}
        ${item('Colours', 'A palette for phones, or the theme\'s own colours. Saved with the theme phones show (<b id="lrt-phone-palette-for"></b>)', '<select id="lrt-phone-palette" class="text_pole"></select>', { id: 'lrt-phone-palette-row' })}
        ${pRange('glass.chatBlurMobile', 'Chat tint blur', 'Saved with the theme. Frosted glass behind the chat column; keep low on slower phones', 0, 40, 1)}`, { icon: 'fa-mobile-screen' })}
      ${section('phone', 'Layout', `
        ${gToggle('phone.fullPanels', 'Full-screen panels', 'Menus open as a whole page with a Back button at the top, instead of over the chat')}
        ${gToggle('phone.hideScroll', 'Hide scrollbars')}
        ${gToggle('phone.inputRow', 'Message box on its own row', 'A full-width box with the buttons underneath')}
        ${gToggle('phone.padMobile', 'Extra space under the message box', 'Clear of the home bar')}
        ${gSelect('phone.qrRows', 'Quick replies shown', 'Rows of quick-reply buttons before they scroll', QR_ROWS)}
        ${gToggle('phone.qrBelow', 'Quick replies under the message box')}
        ${gToggle('phone.hotswapScroll', 'Scroll the quick character bar sideways', 'Instead of wrapping onto more rows')}`, { icon: 'fa-table-cells' })}
        ${sub('More room for the chat')}
        ${item('Menu on this device', 'The same as General UI → Menu, saved on this device only. One button on a phone gives the menu as a full-screen list', `<select class="text_pole lrt-menu-mode-copy">
            <option value="top">SillyTavern default (top bar)</option>
            <option value="rail">Rail (a bar you can move)</option>
            <option value="button">One button</option></select>`)}
        ${gToggle('phone.slimBars', 'Slimmer bars', 'A thinner top menu, the chat bar and tracker banner on one line each, and the message box one line tall until you tap it')}
        ${gToggle('phone.kbHide', 'Hide the bars while typing', 'With the keyboard up, the top menu, chat bar and tracker banner slide away. Editing a message puts the message box away too')}
        ${gToggle('phone.scrollHide', 'Hide the bars when scrolling back', 'Scrolling up through the chat tucks the bars away; scrolling down, reaching the newest message or tapping the little tab at the top brings them back')}
        ${gToggle('phone.dockMenu', 'Menu button in the chat bar', 'With the one-button menu (General UI → Menu, set on this phone), the button sits at the end of the chat bar instead of keeping a strip of its own. Its menu fills the screen')}
      ${section('phonesizes', 'Sizes', `
        ${when('$avpx=on', pRange('chat.avPxPhone', 'Avatar size', '0 uses the computer\'s size, up to 96 px, so a big portrait doesn\'t crowd a narrow screen', 0, 240, 2))}
        ${when('$avpx=off', '<p class="lrt-note">The avatar follows its style on phones. Set Characters → Avatar → Size in pixels to choose a phone size here.</p>')}
        ${gToggle('phone.inlineMeta', 'Name, time and icons on one line')}
        ${when('chat.art=top,echo,whisper,watermark', pToggle('chat.artHideMobile', 'No banner on phones'))}`, { icon: 'fa-up-right-and-down-left-from-center' })}`);
}

function libraryPage() {
    return page('library', 'Library', '', `
      ${section('library', 'Character screens', `
        <p class="lrt-note">The Library, the character editor and card versions are the Character Workspace extension now: their settings are in Extensions → Character Workspace &amp; Library. These two only restyle SillyTavern's own character screens.</p>
        ${gToggle('library.drawerCards', 'Character drawer as cards', 'Character Management\'s list shows the same picture cards as the library')}
        ${gToggle('library.panelCards', 'Character panels restyled', 'Character Management\'s top bar and the character edit screen get the library\'s look')}`, { icon: 'fa-book-open' })}
      ${section('favmark', 'Favourite mark', `
        ${item('Favourite mark', 'Shown before favourite characters in SillyTavern\'s character list, e.g. ♥ or ★. Empty for none', '<input type="text" class="text_pole" data-g="favSymbol" maxlength="4" placeholder="♥">')}
        ${gToggle('favPulse', 'Pulse the favourite mark')}`, { icon: 'fa-heart' })}`);
}

function advancedPage() {
    return page('advanced', 'Advanced', '', `
      ${section('vars', 'URL variables', `
        <p class="lrt-note">One per line, <code>name = https://…</code>. Use them in Custom CSS as <code>var(--url-name)</code>.</p>
        <textarea id="lrt-varlines" class="text_pole lrt-code" rows="4" spellcheck="false" placeholder="banner = https://example.com/banner.png"></textarea>`, { icon: 'fa-link' })}
      ${section('css', 'Custom CSS', `
        <p class="lrt-note">Applies live and is saved with this theme. It loads last, so it wins.</p>
        <details class="lrt-note lrt-classlist"><summary>Classes you can target</summary>
          <p>Every choice puts a class on <code>&lt;html&gt;</code>, so your CSS can follow it. A few useful ones:</p>
          <ul>
            <li>Style: <code>.lrt-look-&lt;style&gt;</code> (e.g. <code>.lrt-look-grimoire</code>); brought-in styles also get <code>.lrt-port</code></li>
            <li>Pieces: <code>.lrt-pc-&lt;piece&gt;-&lt;option&gt;</code> (avatar, avhover, mshover, names, avtreat, around)</li>
            <li>Parts taken from a style: <code>.lrt-fin-&lt;area&gt;-&lt;style&gt;</code> (messages, names, avatar, text, hr, thinking, composer, panels, chrome), and <code>.lrt-own-&lt;style&gt;</code> while any part of a style is in use</li>
            <li>Message box: <code>.lrt-msf-*</code> surface, <code>.lrt-mb-*</code> border, <code>.lrt-msh-*</code> depth, <code>.lrt-me-*</code> edge, <code>.lrt-spk-*</code> speakers, <code>.lrt-sw-*</code> swipes, <code>.lrt-mbt-*</code> buttons</li>
            <li>Text: <code>.lrt-dc-*</code>, <code>.lrt-ind-*</code>, <code>.lrt-ink-*</code>, <code>.lrt-mi-*</code> pictures, <code>.lrt-think-*</code></li>
            <li>Interface: <code>.lrt-if-comp-*</code> message box, <code>.lrt-if-pan-*</code> panels, <code>.lrt-if-lst-*</code> lists, <code>.lrt-if-sel-*</code>, <code>.lrt-if-foc-*</code></li>
            <li>Motion: <code>.lrt-still-&lt;section&gt;</code>, <code>.lrt-noglow-&lt;section&gt;</code>, <code>.lrt-noblur</code></li>
            <li>Icons: <code>.lrt-ic-on</code> and <code>.lrt-ic-&lt;set&gt;</code>. To change one icon: <code>html.lrt-ic-on .fa-trash-can { --lrt-ic: url("…svg"); }</code></li>
          </ul>
        </details>
        <textarea id="lrt-css" class="text_pole lrt-code" rows="14" spellcheck="false" placeholder="/* your CSS */"></textarea>`, { icon: 'fa-code' })}
      ${section('basetheme', 'Base theme', `
        <p class="lrt-note">A SillyTavern UI theme also called Yggdrasil, in User Settings → UI Theme. It has no custom CSS and only plain settings (timestamps on, blur allowed, flat chat), so it never gets in the extension's way: while Yggdrasil is on, the look's colours take over; when it's off, SillyTavern stays deep green and gold.</p>
        <div class="lrt-buttons">
          <div class="menu_button" id="lrt-basetheme-use"><i class="fa-solid fa-tree"></i><span>Use the Yggdrasil UI theme</span></div>
          <span class="lrt-note" id="lrt-basetheme-state"></span>
        </div>`, { icon: 'fa-tree' })}
      ${section('speed', 'Speed check', `
        <p class="lrt-note">For a page that freezes or slows down, on a phone with no developer tools. It times what every extension (and SillyTavern) runs, and catches each moment the page stops drawing. A badge in the corner opens the report, which survives a reload. Turn it on on the device that is slow; it costs a little speed itself, so turn it off afterwards.</p>
        <div class="lrt-buttons">
          <div class="menu_button" id="lrt-speed-toggle"><i class="fa-solid fa-stopwatch"></i><span>Start speed check (reloads)</span></div>
          <div class="menu_button" id="lrt-speed-show" hidden><i class="fa-solid fa-list"></i><span>Show report</span></div>
          <div class="menu_button" id="lrt-speed-find" hidden><i class="fa-solid fa-magnifying-glass"></i><span>Find the slow stylesheet</span></div>
          <span class="lrt-note" id="lrt-speed-state"></span>
        </div>`, { icon: 'fa-stopwatch' })}
      ${section('backup', 'Backup', `
        <p class="lrt-note">One file with everything: themes, your palettes and font sets, interface and panel widths.</p>
        <div class="lrt-buttons">
          <div class="menu_button" id="lrt-backup"><i class="fa-solid fa-download"></i>Export all</div>
          <div class="menu_button" id="lrt-backup-in"><i class="fa-solid fa-upload"></i>Import all</div>
          <div class="menu_button" id="lrt-lay-reset"><i class="fa-solid fa-rotate-left"></i>Reset the interface settings</div>
          <div class="menu_button caution" id="lrt-reset-all"><i class="fa-solid fa-triangle-exclamation"></i>Reset everything</div>
          <input type="file" id="lrt-file-all" accept=".json,application/json" hidden>
        </div>`, { icon: 'fa-box-archive' })}`);
}

// the pages, in the sidebar's order (Advanced sits at the bottom)
// 3.82 (choices first, stage 3): Home, Styles and Themes come first; the pages of detailed settings follow,
// under "Fine-tune". Overview stays as a page (goTo('overview') still works) but has no sidebar button.
export const PAGES = [
    ['home', 'Home', 'fa-house'],
    ['themes', 'Themes', 'fa-layer-group'],   // 3.84.9: under Home
    ...PART_PAGES.map(([, id, title, icon]) => [id, title, icon]),
    ['general', 'Interface', 'fa-table-columns'], ['speed', 'Speed and motion', 'fa-bolt'], ['phone', 'Phone', 'fa-mobile-screen'], ['library', 'Library', 'fa-book-open'], ['advanced', 'Advanced', 'fa-code'],
    // 3.84: their sections moved to the part pages; kept (with no button) so old links still find them
    ['overview', 'Overview', 'fa-gauge'], ['messages', 'Messages', 'fa-message'], ['characters', 'Characters', 'fa-user'], ['fonts', 'Fonts', 'fa-font'],
    ['background', 'Background', 'fa-image'], ['colours', 'Colours', 'fa-palette'], ['icons', 'Icons', 'fa-icons'],
];
const NAV_HIDDEN = ['overview', 'messages', 'characters', 'fonts', 'background', 'colours', 'icons'];
// the pages that show the live preview, and what each part of it opens
// 3.45: the pages with the preview (a small SillyTavern); not Overview, Phone, Library or Advanced
const PREVIEW_PAGES = [...PART_PAGES.map(([, id]) => id), 'messages', 'characters', 'fonts', 'general', 'background', 'colours', 'icons', 'speed'];
// ---------------------------------------------------------------- drawer ---
// 3.34: the Extensions drawer keeps only the theme and the big choices; the rest is in the window
export function panelHtml() {
    return `
<div class="inline-drawer" id="lrt-panel">
  <div class="inline-drawer-toggle inline-drawer-header">
    <b>Yggdrasil</b>
    <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
  </div>
  <div class="inline-drawer-content">
  <div id="lrt-drawer" class="lrt-ui">
    <label class="lrt-item lrt-toggle" for="lrt-enabled"><div class="lrt-item-text"><b>Theme on</b></div><input type="checkbox" id="lrt-enabled"></label>
    <div id="lrt-conflict" class="lrt-warn" hidden></div>
    <div class="lrt-preset">
      <h4>Theme</h4>
      <div class="lrt-preset-row">
        <select id="lrt-profile" class="text_pole" title="The theme showing everywhere"></select>
        <div class="menu_button menu_button_icon fa-solid fa-floppy-disk" id="lrt-save" title="Save: keep this theme as it is now. Saved themes are also written to a file, so an update or an old browser tab can't lose them."></div>
        <div class="menu_button menu_button_icon fa-solid fa-copy lrt-saveas" title="Save as new theme: make these choices a new theme; this one goes back to how it was saved"></div>
        <div class="menu_button menu_button_icon lrt-lock" role="button" title="Lock this theme"><i class="fa-solid fa-lock-open"></i></div>
        <div class="menu_button menu_button_icon fa-solid fa-ellipsis" id="lrt-more" title="More: new theme, import, export, share, duplicate, rename, delete" aria-expanded="false"></div>
      </div>
      <div class="lrt-preset-tools" id="lrt-tools" hidden>
        <div class="menu_button lrt-newtheme" id="lrt-new" title="A new theme of your own, made from a style"><i class="fa-solid fa-plus"></i>New theme</div>
        <div class="menu_button" id="lrt-import"><i class="fa-solid fa-file-import"></i>Import</div>
        <div class="menu_button" id="lrt-export"><i class="fa-solid fa-file-export"></i>Export</div>
        <div class="menu_button" id="lrt-recipe" title="Every choice, without your custom CSS, links or pictures"><i class="fa-solid fa-share-nodes"></i>Share recipe</div>
        <div class="menu_button" id="lrt-dup" title="A copy of this theme, and switch to it"><i class="fa-solid fa-copy"></i>Duplicate</div>
        <div class="menu_button lrt-keepcopy" title="A copy of this theme as it is now; you stay on this one"><i class="fa-solid fa-clone"></i>Keep a copy</div>
        <div class="menu_button" id="lrt-rename"><i class="fa-solid fa-pen"></i>Rename</div>
        <div class="menu_button caution" id="lrt-del"><i class="fa-solid fa-trash"></i>Delete</div>
        <input type="file" id="lrt-file" accept=".json,application/json" hidden>
      </div>
      <div class="lrt-saved" id="lrt-saved">
        <span class="lrt-saved-state" id="lrt-saved-state"></span>
        <div class="menu_button" id="lrt-revert" title="Go back to the last saved version of this theme"><i class="fa-solid fa-clock-rotate-left"></i> Revert</div>
      </div>
      <p class="lrt-note" id="lrt-phone-note"></p>
    </div>
    <div class="lrt-drawer-picks">
      ${item('Apply a style', '', `<select class="text_pole lrt-q-look">${opts(FINISHES.map(([id, name]) => [id, name]))}</select>`)}
      ${item('Palette', '', '<select class="text_pole lrt-q-palette"></select>')}
      ${item('Font set', '', '<select class="text_pole lrt-q-fontset"></select>')}
      ${item('On phones', '', '<select class="text_pole lrt-q-phonetheme" title="The theme phones and tablets show"></select>')}
    </div>
    <button type="button" class="lrt-open-cz" id="lrt-open-cz"><i class="fa-solid fa-sliders"></i>Customize everything…</button>
    <p class="lrt-note">Every other setting is in the Customize window: messages, characters, fonts, the page, background, phone and more.</p>
    <p class="lrt-version">Yggdrasil <b>${VERSION}</b> · <span class="lrt-credit">a UI and theme overhaul for SillyTavern</span></p>
  </div>
  </div>
</div>`;
}

// ---------------------------------------------------------------- window ---
// built the first time it opens (panel.js openCustomize)
export function windowHtml() {
    const GROUP = { 'p-box': 'Chat', 'p-pan': 'Around it', general: 'More' };
    const nav = PAGES.filter(([id]) => !NAV_HIDDEN.includes(id)).map(([id, label, icon]) => (GROUP[id] ? `<p class="lrt-nav-group">${GROUP[id]}</p>` : '')
        + `<button type="button" class="lrt-tab lrt-nav${id === 'advanced' ? ' lrt-nav-end' : ''}" role="tab" data-tab="${id}"><i class="fa-solid ${icon}" aria-hidden="true"></i><span>${label}</span></button>`).join('');
    // 3.51: Export and Import sit under Advanced, as buttons (not pages)
    const navActs = `<p class="lrt-version lrt-cz-ver">Yggdrasil <b>${VERSION}</b> · <span class="lrt-credit">a UI and theme overhaul for SillyTavern</span></p>`;   // 3.74
    return `
<div id="lrt-cz" class="lrt-cz" hidden>
  <button type="button" class="lrt-cz-back" id="lrt-cz-back"><i class="fa-solid fa-sliders"></i>Back to Customize</button>
  <div id="lrt-body" class="lrt-ui lrt-cz-win" role="dialog" aria-modal="true" aria-labelledby="lrt-cz-title">
    <header class="lrt-cz-head">
      <button type="button" class="lrt-cz-close" id="lrt-cz-close" aria-label="Back" title="Back to SillyTavern (Esc)"><i class="fa-solid fa-arrow-left"></i></button>
      <h2 id="lrt-cz-title">Customize Yggdrasil</h2>
      <button type="button" class="menu_button lrt-cz-tool lrt-cz-peek" id="lrt-cz-peek" title="Hide this window to see your chat with the changes. Click Back to Customize (or press Esc) to return"><i class="fa-solid fa-eye"></i>Peek</button>
      <div class="lrt-cz-spacer"></div>
      <label class="lrt-search"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input type="search" id="lrt-search" class="text_pole" placeholder="Find a setting or style…" autocomplete="off" aria-label="Find a setting or style"></label>
      <label class="lrt-cz-themepick"><span>Theme</span><select class="text_pole" id="lrt-cz-theme" title="The theme you're editing (and showing)"></select></label>
      <span class="lrt-cz-saved" id="lrt-cz-saved" role="status"></span>
      <button type="button" class="menu_button lrt-cz-tool" id="lrt-cz-revert" title="Go back to the last saved version of this theme"><i class="fa-solid fa-clock-rotate-left"></i>Revert</button>
      <button type="button" class="menu_button lrt-cz-tool lrt-cz-save" id="lrt-cz-save" title="Keep this theme as it is now"><i class="fa-solid fa-floppy-disk"></i>Save</button>
    </header>
    <div class="lrt-avsw" id="lrt-avsw" hidden role="dialog" aria-modal="true" aria-labelledby="lrt-avsw-title"></div>
    <div class="lrt-cz-main">
      <nav class="lrt-cz-nav lrt-tabs" role="tablist" aria-label="Pages">${nav}${navActs}</nav>
      <div class="lrt-cz-content">
       <div class="lrt-pp-side"><div class="lrt-pp-top" id="lrt-pp-top"></div><div class="lrt-pp-now" id="lrt-pp-now"></div></div>
       <div class="lrt-cz-col">
        <div class="lrt-ed-bar" id="lrt-ed-bar"></div>
        <div class="lrt-ed-tools" id="lrt-ed-tools"></div>
        <div class="lrt-cz-top">
          <nav class="lrt-cz-tabs" role="tablist" aria-label="Tabs"></nav>
          <div class="lrt-cz-tabhead"><span class="lrt-cz-tabnote"></span><button type="button" class="menu_button lrt-cz-tabreset" id="lrt-cz-tabreset"><i class="fa-solid fa-rotate-left"></i>Reset tab</button></div>
        </div>
        <div class="lrt-cz-scroll">
          <p class="lrt-note" id="lrt-search-none" hidden>Nothing matches.</p>
          ${homePage()}
          ${partPages()}
          ${themesPage()}
          ${overviewPage()}
          ${messagesPage()}
          ${charactersPage()}
          ${fontsPage()}
          ${generalPage()}
          ${backgroundPage()}
          ${coloursPage()}
          ${iconsPage()}
          ${speedPage()}
          ${phonePage()}
          ${libraryPage()}
          ${advancedPage()}
        </div>
       </div>
       <div class="lrt-cz-stage" id="lrt-cz-stage"><span class="lrt-cz-stage-note">Preview · click a part to go to its settings</span></div>
      </div>
    </div>
  </div>
</div>`;
}
export { PREVIEW_PAGES };
