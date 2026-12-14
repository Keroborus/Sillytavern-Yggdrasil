// Put the active profile on the page: stylesheets, variables, classes.
// It only ever adds <link>/<style> elements and classes on <html>, and takes
// them all away again when the extension is switched off.

import { swapsCss } from './iconswaps.js';
import { renderShortcuts } from '../features/shortcuts.js';
import { setPageIcons } from './icons.js';
import { railIconsCss } from '../features/railicons.js';
import { menuMode, BTN_POSITIONS } from '../settings/device.js';
import { paperSplit } from '../settings/paper.js';
import { updatePortrait } from '../features/portrait.js';
import { LAYOUT_CLASSES, ensureRailTab, railFlip } from '../features/rail.js';
import { sheetWidthCss, updateGrip } from '../features/sheets.js';
import { wspCss, updateWsp, WSP_STATE_CLASSES } from '../features/wsp.js';
import { updateBand, BAND_STATE_CLASSES } from '../features/worldband.js';
import { schedulePaint } from '../features/speakers.js';
import { scheduleArt } from '../features/art.js';
import { FINISH_AREAS, ICON_DEFAULTS, ICON_SETS, LOOKS, OWN_LOOKS, SEAL_POSITIONS, isModern } from '../settings/defaults.js';
import { BUILTIN_FONT_SETS, BUILTIN_PALETTES, FINISHES, FX_LOOKS, completePalette, messageLook } from '../settings/pieces.js';
import { active, forgetShowing, layout, store } from '../settings/store.js';
import { buildLayoutCss, buildVars, fontCss, nameCss, textColourCss } from './vars.js';
import { breakCss, speechCss } from './text.js';
import { AMB_IDS, EXTRA_CLASSES, WALL_IDS, extraClasses, extrasCss, sceneOf } from './extras.js';
import { PORT_LITE, PORT_LOOKS } from '../settings/ports.js';
import { PIECES, partsOf, pieceOf, pieceSheet, isFamily } from '../settings/registry.js';
import { MOTION_SECTIONS } from '../settings/defaults.js';
import { isPhone, PHONE_MAX } from '../settings/device.js';
import { el, removeEl } from '../util/dom.js';
import { applyCharPieces, removeCharPieces } from '../features/charpieces.js';
import { updateMenuButton } from '../features/menubutton.js';
import { updatePhoneBars } from '../features/phonebars.js';
// 3.38.0: the Library and card versions are the Character Workspace extension's now; a theme change still refreshes them
const updateLibrary = () => window.CharacterWorkspace?.updateLibrary?.();
const updateVersionBar = () => window.CharacterWorkspace?.updateVersionBar?.();
import { updateMeta } from '../features/meta.js';
import { updateSwipeCount } from '../features/swcount.js';
import { placeSwipes } from '../features/swipes.js';
import { updateBoxDeco } from '../features/boxdeco.js';
import { updatePcard } from '../features/pcard.js';
import { okUrl } from '../util/sanitize.js';
import { EXT_ROOT, assetUrl } from '../util/fresh.js';
import { findFont, loadFont } from '../fonts/catalog.js';

export const CSS_FILES = [
    ['lrt-css-panelui', 'css/panel.css'],   // 3.24: SillyTavern loads this from the manifest with no version on it; this copy can't be stale
    ['lrt-css-core', 'css/core.css'],
    ['lrt-css-chatlayouts', 'css/chatlayouts.css'],   // chat layouts: structure only, under the finishes
    ['lrt-css-modern', 'css/looks/modern.css'],         // shared by every look but Parchment
    // 3.23: the look's own sheet (css/looks/<look>.css) is loaded by lookSheets(), just before layouts.css
    ['lrt-css-layouts', 'css/layouts.css'],     // chat layouts, text, glass, phones: over the looks
    ['lrt-css-panels', 'css/panels.css'],
    ['lrt-css-thinking', 'css/thinking.css'],   // 3.11: the thinking block
    ['lrt-css-pieces', 'css/pieces.css'],
    ['lrt-css-decor', 'css/decor.css'],     // 3.40.1: decorations on any style
    ['lrt-css-iface', 'css/iface.css'],
    ['lrt-css-backdrop', 'css/backdrop.css'],
    ['lrt-css-avsize', 'css/avsize.css'],       // 3.19: one avatar size for every kind and design   // 3.16: wallpaper treatment and moving-effect layers         // 3.15: interface pieces (composer, controls, panels, lists, small details)       // 3.12: Yggdrasil's own piece options, and motion and glow by section
    ['lrt-css-integrations', 'css/integrations.css'],
    ['lrt-css-rail', 'css/rail.css'], // settles the rail's side and the panels
    ['lrt-css-wsp', 'css/wsp.css'],   // 3.77: panel looks (Wide, Workspace), after the rail's placing
    ['lrt-css-band', 'css/band.css'], // 3.78: the world band
];
export { EXT_ROOT };   // 3.23.1: lives in util/fresh.js with assetUrl(), which adds the version to a sheet's address
export const LOOK_CLASSES = [...LOOKS.map(([id]) => 'lrt-look-' + id), ...OWN_LOOKS.flatMap(id => ['lrt-own-' + id, ...FINISH_AREAS.map(([a]) => `lrt-fin-${a}-${id}`)]), ...PORT_LOOKS.flatMap(id => ['lrt-own-' + id, 'lrt-fin-chrome-' + id])];
export const STATE_CLASSES = ['lrt-noblur', 'lrt-frost-mes', 'lrt-drawer-cards', 'lrt-panel-cards', ...MOTION_SECTIONS.flatMap(([k]) => ['lrt-still-' + k, 'lrt-noglow-' + k]), 'lrt-port', 'lrt-port-chrome', 'lrt-still', 'lrt-on', 'lrt-modern', 'lrt-panels', 'lrt-has-bg', 'lrt-hide-stbg', 'lrt-ornate', 'lrt-bars', 'lrt-no-torn', 'lrt-no-seals', 'lrt-dec-corners', 'lrt-dec-names', 'lrt-dec-seals', 'lrt-fx', 'lrt-pcenter', 'lrt-panel-open', 'lrt-roomy', 'lrt-split-bg', ...WSP_STATE_CLASSES, ...BAND_STATE_CLASSES];

export function ensureStylesheets() {
    // each look file is scoped to its own class, so all of them can stay loaded
    for (const [id, path] of CSS_FILES) {
        if (document.getElementById(id)) continue;
        const link = document.createElement('link');
        link.id = id;
        link.rel = 'stylesheet';
        link.href = assetUrl(path);
        document.head.appendChild(link);
    }
}

/** 3.23: only the look in use has its sheet on the page (Parchment also has asgard-extras.css).
 *  The 13 look sheets were all loaded before, 165 KB and 1,500 selectors the browser tested on
 *  every style change for looks that weren't showing. The sheet goes where it always sat: after
 *  modern.css, before layouts.css, so the cascade is unchanged. The old sheet stays until the new
 *  one has loaded, as with lazySheet(). */
// 3.31: a theme can take parts from other looks, so every look in use has its sheet on the page:
// the theme's own first, then the others in list order (each rule is gated by its area's class)
const LOOK_SHEETS = Array.from({ length: 2 * OWN_LOOKS.length + 1 }, (_, i) => i ? `lrt-css-look-${i}` : 'lrt-css-look');
/** Which look each area uses: { area: look id | 'none' } (3.32: read from each part's own picker) */
export const finishesOf = (p, look) => partsOf(p, look);
function lookSheets(look, used) {
    const ids = [...new Set([OWN_LOOKS.includes(look) && look, ...OWN_LOOKS.filter(id => used.has(id))].filter(Boolean))];
    const files = ids.flatMap(id => (id === 'asgard' ? ['css/looks/asgard.css', 'css/looks/asgard-extras.css'] : [`css/looks/${id}.css`]));
    LOOK_SHEETS.forEach((id, i) => {
        const path = files[i];
        const old = document.getElementById(id);
        if (!path) { old?.remove(); return; }
        const href = assetUrl(path);
        if (old && old.getAttribute('href') === href) return;
        const link = document.createElement('link');
        link.id = id;
        link.rel = 'stylesheet';
        link.href = href;
        if (old) { old.id = id + '-old'; link.addEventListener('load', () => old.remove(), { once: true }); link.addEventListener('error', () => old.remove(), { once: true }); }
        const before = document.getElementById('lrt-css-layouts');
        if (before?.parentNode === document.head) document.head.insertBefore(link, before); else document.head.appendChild(link);
    });
}

/** 3.11: a brought-in style's stylesheet (and the scene's) is large, so only the one in use is loaded.
 *  The link is replaced only when the file changes; it goes last, after Yggdrasil's own sheets. */
function lazySheet(id, path) {
    const old = document.getElementById(id);
    if (!path) { old?.remove(); return; }
    const href = assetUrl(path);
    if (old && old.getAttribute('href') === href) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = href;
    // swap without a flash: the old sheet stays until the new one has loaded
    if (old) { old.id = id + '-old'; link.addEventListener('load', () => old.remove(), { once: true }); link.addEventListener('error', () => old.remove(), { once: true }); }
    // 3.12: in a fixed order, and before the generated variables and your own CSS (yours wins):
    // the style, then the scene, then the pieces
    const order = LAZY_ORDER.indexOf(id);
    const next = LAZY_ORDER.slice(order + 1).map(k => document.getElementById(k)).find(Boolean)
        || document.getElementById('lrt-style-vars');
    if (next?.parentNode === document.head) document.head.insertBefore(link, next); else document.head.appendChild(link);
}
// 3.18: a style's panels and icons load before its own sheet, as they sat ahead of what it kept
const EARLY_PIECES = ['panels', 'icons'];
const LAZY_ORDER = [...EARLY_PIECES.map(pc => 'lrt-css-pc-' + pc), 'lrt-css-port', 'lrt-css-scene', 'lrt-css-amb',
    ...Object.keys(PIECES).filter(pc => !EARLY_PIECES.includes(pc)).map(pc => 'lrt-css-pc-' + pc), 'lrt-css-icondraw', 'lrt-css-icons'];
const ICON_SET_IDS = ICON_SETS.map(([id]) => id).filter(id => id !== 'fa');

/** 3.12: motion and glow, from the computer's or the phone's settings */
export function motionOf() {
    const u = store().ui || {};
    const m = (isPhone() ? u.phoneMotion : u.motion) || {};
    const level = ['full', 'reduced', 'still'].includes(m.level) ? m.level : 'full';
    const still = new Set(), noGlow = new Set();
    for (const [k] of MOTION_SECTIONS) {
        if (level === 'still' || (level === 'reduced' && ['scene', 'text', 'names', 'interface'].includes(k)) || m.move?.[k] === false) still.add(k);
        if (m.glow?.[k] === false) noGlow.add(k);
    }
    return { level, still, noGlow, noBlur: !!m.noBlur };
}

export function portSheets(p, mo = motionOf()) {
    const look = p.look;
    const still = mo.level === 'still';
    // 3.31: the brought-in style whose page, rail and menus are in use (Mix and match), usually the style's own
    const port = finishesOf(p, look).chrome;
    lazySheet('lrt-css-port', PORT_LOOKS.includes(port) ? `css/ports/${port}${still && PORT_LITE.includes(port) ? '-lite' : ''}.css` : null);
    const scene = sceneOf(p);
    lazySheet('lrt-css-scene', scene ? `css/scenes/${scene}.css` : null);
    // 3.12: the brought-in pieces in use (Yggdrasil's own are in css/pieces.css)
    // 3.18: a piece with per-character overrides is drawn by the rewritten copy instead
    const replaced = applyCharPieces(p.charPieces, pc => pieceOf(p, pc), still);
    for (const pc of Object.keys(PIECES)) lazySheet('lrt-css-pc-' + pc, replaced.has(pc) ? null : pieceSheet(pc, pieceOf(p, pc), still));
    // 3.16: the wallpaper treatment and the moving effect, each on its own layer
    const g = p.glass || {};
    backdropLayer('lrt-wallfx', WALL_IDS.includes(g.wall));
    const amb = AMB_IDS.includes(g.ambient) ? g.ambient : null;
    backdropLayer('lrt-ambient', !!amb);
    lazySheet('lrt-css-amb', amb ? `css/ambient/${amb}.css` : null);
    // 3.15: the icon set, if not Font Awesome
    const ic = p.icons?.set;
    lazySheet('lrt-css-icons', ICON_SET_IDS.includes(ic) ? `css/icons/${ic}.css` : null);
    lazySheet('lrt-css-icondraw', ICON_SET_IDS.includes(ic) ? 'css/icons/draw.css' : null);   // 3.34: was in iface.css, loaded for everyone
    // 3.59: single icons swapped on the Icons page, last in the head so they sit over everything
    setPageIcons(p.icons?.top !== false ? ic : null, p.icons?.railFollow);   // 3.69: rail buttons follow the set
    const sw = [swapsCss(p.icons?.swaps), railIconsCss(p.icons?.rail)].filter(Boolean).join('\n');   // 3.60: and the rail's buttons
    let el = document.getElementById('lrt-style-iconswaps');
    if (!sw) el?.remove();
    else {
        if (!el) { el = document.createElement('style'); el.id = 'lrt-style-iconswaps'; }
        if (el.textContent !== sw) el.textContent = sw;
        if (el !== document.head.lastElementChild) document.head.append(el);
    }
}

// 3.16: an empty layer just after SillyTavern's wallpaper, so it sits above it and under the chat
function backdropLayer(id, on) {
    const cur = document.getElementById(id);
    if (!on) { cur?.remove(); return; }
    if (cur) return;
    const d = document.createElement('div');
    d.id = id;
    d.setAttribute('aria-hidden', 'true');
    const bg = document.getElementById('bg_custom') || document.getElementById('bg1');
    if (bg?.parentNode) bg.after(d); else document.body.prepend(d);
}

export function removeAll() {
    for (const [id] of CSS_FILES) removeEl(id);
    for (const id of [...LAZY_ORDER, ...LOOK_SHEETS]) { removeEl(id); removeEl(id + '-old'); }
    removeEl('lrt-style-vars'); removeEl('lrt-font'); removeEl('lrt-style-user');
    document.documentElement.classList.remove(...STATE_CLASSES, ...LOOK_CLASSES, ...SEAL_POSITIONS.map(([k]) => 'lrt-seal-' + k), ...LAYOUT_CLASSES);
    document.getElementById('lrt-quick')?.remove();
    renderShortcuts([]);   // 3.61
    removeEl('lrt-style-railfollow');   // 3.69
    removeEl('lrt-portrait'); removeEl('lrt-rail-tab'); removeEl('lrt-wallfx'); removeEl('lrt-ambient'); removeCharPieces();
    document.getElementById('lrt-mbtn')?.setAttribute('hidden', ''); document.getElementById('lrt-mlist')?.setAttribute('hidden', '');
    document.documentElement.classList.remove('lrt-menu-rail', 'lrt-menu-button', ...BTN_POSITIONS.map(k => 'lrt-mbtn-' + k), 'lrt-pinned', 'lrt-spk-name', 'lrt-spk-edge', ...EXTRA_CLASSES);
}

// moving between phone and computer widths switches to the other motion settings
let phoneMq = null;
function watchPhone() {
    if (phoneMq) return;
    phoneMq = matchMedia(`(max-width: ${PHONE_MAX}px)`);
    phoneMq.addEventListener('change', () => apply());
}

/** 3.26: the colours a theme shows on phones, when it has a palette for them (theme.phonePalette):
 *  that palette's colours, keeping the theme's Paper, Headings and Chat text unless the palette sets
 *  them (as picking a palette does). Null when phones show the theme's own colours. */
export function phoneColours(theme) {
    const id = theme?.phonePalette;
    const pal = id && ({ ...BUILTIN_PALETTES, ...(store().palettes || {}) })[id];
    if (!pal?.colors) return null;
    const own = theme.colors || {};
    const kept = Object.fromEntries(['paper', 'head', 'chatText', 'userText', 'userQuote', 'userEm'].filter(k => own[k] && !pal.colors[k]).map(k => [k, own[k]]));
    return { ...completePalette(structuredClone(pal.colors)), ...kept };
}

// 3.33: Outside: the picture's width, so the box can leave room for it beside it
function measureOutsideNow() {
    const root = document.documentElement;
    if (!root.classList.contains('lrt-avout') && !root.classList.contains('lrt-avover')) return;
    requestAnimationFrame(() => {
        const a = document.querySelector('#chat .mes .mesAvatarWrapper');
        if (a?.offsetWidth) root.style.setProperty('--lrt-out-w', a.offsetWidth + 'px');
        // a style that puts your messages on the right by itself (Cyberdeck, Mosaic): your picture goes right
        const u = document.querySelector('#chat .mes[is_user="true"]');
        if (u) root.classList.toggle('lrt-avout-ur', getComputedStyle(u).flexDirection === 'row-reverse');
    });
}
/** 3.55: measured again once a brought-in design's sheet has loaded (its picture can change size) */
let mo1 = 0, mo2 = 0;
export function measureOutside() {
    measureOutsideNow();
    clearTimeout(mo1); mo1 = setTimeout(measureOutsideNow, 450);
    clearTimeout(mo2); mo2 = setTimeout(measureOutsideNow, 1500);
}
// 3.58: an icon set's sheet arrived (icons by name): draw the theme again with it
let iconsHooked = false;
export function apply() {
    forgetShowing();   // 3.75: the chat, the clock or a pin may have changed which theme shows
    if (!iconsHooked) { iconsHooked = true; window.addEventListener('lrt-icons-ready', () => apply()); }
    const s = store();
    if (!s.enabled) { removeAll(); schedulePaint(); scheduleArt(); updateGrip(); updateLibrary(); updateVersionBar(); updateMeta(null); updateSwipeCount(null); placeSwipes(); updateBoxDeco(null); updatePcard(null); updateWsp(); updateBand(); return; }
    const theme = active();
    // the theme, plus the interface settings every theme shares (phones, animations…)
    const u = s.ui || {};
    const p = {
        ...theme,
        phone: u.phone || theme.phone,
        glass: { ...theme.glass, noAnim: !!u.noAnim, noSpinners: u.noSpinners !== false, compactWI: !!u.compactWI },
        chat: { ...theme.chat, favSymbol: u.favSymbol || '', favPulse: u.favPulse !== false },
        icons: { ...ICON_DEFAULTS, ...(u.icons || {}) },   // 3.15: one icon set for every theme
        charPieces: store().charPieces || {},              // 3.18: per-character overrides
    };
    // 3.26: on a phone, the theme's "Colours on phones" palette stands in for its own colours
    const phoneCols = isPhone() ? phoneColours(theme) : null;
    if (phoneCols) p.colors = phoneCols;
    const look = FINISHES.some(([id]) => id === p.look) ? p.look : 'asgard';
    const root = document.documentElement;

    ensureStylesheets();
    const fin = finishesOf(p, look), used = new Set(Object.values(fin));
    lookSheets(look, used);
    const fontHref = okUrl(p.urls.fontCss);
    if (fontHref) {
        const f = el('lrt-font', 'link');
        f.rel = 'stylesheet';
        if (f.getAttribute('href') !== fontHref) f.setAttribute('href', fontHref);
    } else removeEl('lrt-font');
    // fonts picked from the Fonts tab's list load themselves
    for (const fam of [p.urls.headingFont, p.urls.chatFont, p.urls.uiFont, p.names?.font]) loadFont(findFont(fam));
    // 3.84.7: a name font from another look's font set (Screen font, Pixel font…) that isn't in the list
    // loads that set's stylesheet
    const nf = p.names?.font;
    if (nf && !findFont(nf)) {
        const set = Object.entries(BUILTIN_FONT_SETS).find(([, f]) => f.headingFont === nf);
        const href = okUrl(set?.[1].fontCss);
        if (href) { const l = el('lrt-font-names', 'link'); l.rel = 'stylesheet'; if (l.getAttribute('href') !== href) l.setAttribute('href', href); }
    } else removeEl('lrt-font-names');

    // Re-append so the order is always: stylesheets, variables, your CSS (yours wins).
    const vars = el('lrt-style-vars', 'style'); vars.textContent = [buildVars(p), buildLayoutCss(), sheetWidthCss(), wspCss(), nameCss(p), fontCss(p), breakCss(p, PORT_LOOKS.includes(pieceOf(p, 'hr')) ? pieceOf(p, 'hr') : ''), speechCss(p), extrasCss(p), textColourCss(p)].join('\n'); document.head.appendChild(vars);
    const user = el('lrt-style-user', 'style'); user.textContent = p.css || ''; document.head.appendChild(user);

    const cls = (name, on) => root.classList.toggle(name, !!on);
    cls('lrt-on', true);
    for (const id of LOOKS.map(([k]) => k)) cls('lrt-look-' + id, look === id);
    // 3.31: each area's look, and the private variables of every look in use
    for (const id of OWN_LOOKS) {
        cls('lrt-own-' + id, used.has(id) || look === id);
        for (const [a] of FINISH_AREAS) cls(`lrt-fin-${a}-${id}`, fin[a] === id);
    }
    for (const id of PORT_LOOKS) { cls('lrt-own-' + id, fin.chrome === id || look === id); cls('lrt-fin-chrome-' + id, fin.chrome === id); }
    cls('lrt-modern', isModern(look));
    // glow and motion: Holographic and the 3.10 styles (also switched off by the system's reduced-motion setting)
    // 3.12: motion and glow (Interface → Motion and glow), the phone's own on a phone
    const mo = motionOf();
    cls('lrt-fx', (FX_LOOKS.includes(look) || [...used].some(id => FX_LOOKS.includes(id))) && mo.level !== 'still');
    cls('lrt-port', PORT_LOOKS.includes(look));
    cls('lrt-port-chrome', PORT_LOOKS.includes(fin.chrome));   // 3.36.1: a brought-in style's page, rail and menus (and their scrollbars)
    cls('lrt-still', mo.level === 'still' || mo.still.has('scene'));
    for (const [k] of MOTION_SECTIONS) { cls('lrt-still-' + k, mo.still.has(k)); cls('lrt-noglow-' + k, mo.noGlow.has(k)); }
    cls('lrt-noblur', mo.noBlur);
    cls('lrt-drawer-cards', u.library?.drawerCards !== false);   // 3.27: character drawer as cards
    cls('lrt-panel-cards', u.library?.panelCards !== false);     // 3.28: Character Management and the edit screen as cards
    cls('lrt-frost-mes', !!u.frostMes && !mo.noBlur && !isPhone());   // 3.23: blur behind each message, computers only
    watchPhone();
    portSheets(p, mo);
    cls('lrt-panels', s.tidyMenus !== false);
    const hasBg = !!okUrl(p.urls.bg);
    cls('lrt-has-bg', hasBg);
    cls('lrt-split-bg', !!paperSplit(p));   // 3.20: Background is only behind the page
    cls('lrt-hide-stbg', hasBg && p.urls.hideStBg);
    // Parchment's own details: with the Parchment style, or any of its parts borrowed (3.31, Mix and match)
    const asgard = !isModern(look) || used.has('asgard');
    // 3.40.1: Decorations work with every style (css/decor.css); Parchment keeps drawing its own
    const ornate = p.ornate !== false, sealsOn = p.seals?.show !== false;
    const quiet = ['flat', 'chatapp', 'log'].includes(messageLook(p));   // layouts without a box for seals
    const parchMes = fin.messages === 'asgard', edgeBox = fin.messages === 'halcyon' || p.chat?.speakers === 'edge';
    cls('lrt-ornate', ornate);
    cls('lrt-bars', p.bars === true);   // 3.84.9: on its own (Typing box)
    // 3.46: Parchment's torn edge is Box → Paper edge's "Theme default"; any other edge (Clean too) replaces it
    cls('lrt-no-torn', parchMes && !!p.chat?.mesEdge && p.chat.mesEdge !== 'look');
    cls('lrt-no-seals', !parchMes || quiet || !sealsOn);
    cls('lrt-dec-corners', p.onbox?.orn === 'filigree' && !parchMes && !quiet && !edgeBox);   // 3.84.9: a Corner ornament
    cls('lrt-dec-names', p.decor?.fleurons === true && fin.names !== 'asgard');   // 3.84.9: Names → Fleurons
    cls('lrt-dec-seals', sealsOn && !parchMes && !quiet && fin.messages !== 'halcyon');
    for (const [k] of SEAL_POSITIONS) cls('lrt-seal-' + k, sealsOn && (p.seals?.position || 'left') === k);
    // menu: icon rail or top bar (saved on this device; the CSS also checks the width)
    cls('lrt-menu-rail', menuMode() === 'rail');
    cls('lrt-menu-button', menuMode() === 'button');
    // where the one button sits
    const bp = BTN_POSITIONS.includes(layout().btnPos) ? layout().btnPos : 'tr';
    for (const k of BTN_POSITIONS) cls('lrt-mbtn-' + k, menuMode() === 'button' && bp === k);
    // layout
    const l = layout();
    const side = ['left', 'right', 'top', 'bottom'].includes(l.railSide) ? l.railSide : 'left';
    for (const k of ['left', 'right', 'top', 'bottom']) cls('lrt-rail-' + k, side === k);
    cls('lrt-rail-h', side === 'top' || side === 'bottom');
    for (const m of ['always', 'hover', 'toggle']) cls('lrt-rail-' + m, l.railShow === m);
    cls('lrt-rail-flip', railFlip);
    // with the one-button menu there is no bar to open beside, so panels are centred
    cls('lrt-pcenter', l.panelStyle === 'centre' || menuMode() === 'button');
    // roomy lists: with centred panels, and always on the Glass look
    cls('lrt-roomy', l.panelStyle === 'centre' || menuMode() === 'button' || (p.glass?.roomy === 'on' || (p.glass?.roomy !== 'off' && look === 'glass')));   // 3.31: Roomy lists for any style
    cls('lrt-chat-left', l.chatPos === 'left');
    cls('lrt-chat-right', l.chatPos === 'right');
    // chat layout, text, glass and phone options
    const extra = extraClasses(p);
    for (const k of EXTRA_CLASSES) cls(k, extra.has(k));

    document.getElementById('lrt-quick')?.remove();   // 3.70: no Yggdrasil button of its own: add it as one of your extension buttons (Opens → Customize Yggdrasil)
    renderShortcuts(store().ui?.shortcuts);   // 3.61: your extension buttons, at the foot of the rail
    ensureRailTab();
    updateMenuButton(); updatePhoneBars();
    updateLibrary();    // the favourite mark may have changed (the Library is Character Workspace's since 3.38.0)
    updateVersionBar();
    updateMeta(p);      // 3.30: the message details strip
    updatePcard(p, isFamily('layout', pieceOf(p, 'layout')), { ...(s.ui?.lore || {}), lore: p.pcard?.loreShow ?? s.ui?.lore?.lore });   // 3.85.1: on or off per theme   // 3.74: Lore used is shared by every theme   // 3.63: the portrait card and Lore used (a brought-in message design keeps its own box)
    updateSwipeCount(p);   // 3.53
    placeSwipes();   // 3.54: the left arrow joins the row for ‹ 2/5 ›
    updateBoxDeco(p);   // 3.55: corner ornaments and the name tab's measurements
    measureOutside();   // 3.33: room for a picture moved outside a brought-in style's box
    schedulePaint();
    scheduleArt();
    updateWsp();   // 3.77: panel looks
    updateBand();  // 3.78: the world band
    requestAnimationFrame(() => { updatePortrait(); updateGrip(); });
}
