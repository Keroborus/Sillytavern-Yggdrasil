// Chat layout, background and phone settings: the values css/layouts.css
// uses (as variables) and the classes that switch its rules on.

import { num, okColor, okUrl } from '../util/sanitize.js';
import { PORT_LOOKS } from '../settings/ports.js';
import { isPhone } from '../settings/device.js';
import { THINK_DEFAULTS, WALL_FX, AMBIENTS, ICON_SETS, ICON_AREAS, IF_COMPOSERS, IF_PANELS, IF_CORNERS, IF_HEADERS, IF_LISTS, IF_SELECT, IF_FOCUS, AV_CORNERS, SWIPE_STYLES, MES_BUTTONS, SPEAKER_MARKS, DROP_CAPS, INDENTS, INKS, MES_IMAGES, MES_BORDERS, MES_EDGES, MES_SHADOWS, MES_SURFACES } from '../settings/defaults.js';
const MES_SHADOW_IDS = MES_SHADOWS.map(([k]) => k).filter(k => k !== 'look');
const MES_BORDER_IDS = MES_BORDERS.map(([k]) => k).filter(k => k !== 'look');
const MES_SURFACE_IDS = MES_SURFACES.map(([k]) => k).filter(k => k !== 'look');
import { PIECES, PIECE_CLASSES, isFamily, partsOf, pieceOf } from '../settings/registry.js';
import { keepsClass } from '../features/charpieces.js';
import { avatarClasses, avatarCss } from './avcss.js';
import { boxCss } from './boxcss.js';
import { compCss } from './compcss.js';
import { panCss } from './pancss.js';
import { barCss } from './barcss.js';
import { ctlRowsCss } from './ctlcss.js';
import { swcCss } from './swccss.js';
import { avImageCss } from './avimg.js';
import { onboxCss } from './onboxcss.js';
import { FINISH_BORDER, FINISH_PATTERN, FINISH_RIGHT, FINISH_SCENE, SCENE_IDS, avatarLook, messageLook } from '../settings/pieces.js';

/** 3.11: the scene behind the chat: the theme's choice, else its style's own */
// 3.53: Yggdrasil's own avatar settings apply with its own design, and with a style's frame picked for a
// picture, portrait or letter (the brought-in styles' own themes keep 'own': the style draws everything)
const avOwnRows = p => { const d = pieceOf(p, 'avatar'); return d === 'ygg' || (isFamily('avatar', d) && p.chat?.avatar !== 'own'); };

export function sceneOf(p) {
    const g = p.glass || {};
    // "Theme default" gives way to a background picture; a scene picked by name is drawn anyway
    const auto = !g.scene || g.scene === 'look';
    if (auto && okUrl(p.urls?.bg)) return null;
    const sc = auto ? FINISH_SCENE[p.look] : g.scene;
    return SCENE_IDS.includes(sc) ? sc : null;
}
const ids = l => l.map(([id]) => id).filter(id => id !== 'look');
const DC_IDS = ids(DROP_CAPS), IND_IDS = ids(INDENTS), INK_IDS = ids(INKS).filter(id => id !== 'none'), MI_IDS = ids(MES_IMAGES);
const SW_IDS = ids(SWIPE_STYLES), MBT_IDS = ids(MES_BUTTONS), SPK_IDS = ids(SPEAKER_MARKS);
// 3.15: interface pieces: [setting, class prefix, ids]
const IF_PIECES = [['composer', 'comp', IF_COMPOSERS], ['panels', 'pan', IF_PANELS], ['corners', 'pcor', IF_CORNERS], ['headers', 'phd', IF_HEADERS],
    ['lists', 'lst', IF_LISTS], ['select', 'sel', IF_SELECT], ['focus', 'foc', IF_FOCUS]].map(([k, c, l]) => [k, c, ids(l)]);
const WALL_IDS = ids(WALL_FX).filter(id => id !== 'none'), AMB_IDS = ids(AMBIENTS).filter(id => id !== 'none');
export { WALL_IDS, AMB_IDS };
const IC_SETS = ICON_SETS.map(([id]) => id).filter(id => id !== 'fa');
const IF_CLASSES = ['lrt-amb-set', ...WALL_IDS.map(id => 'lrt-wall-' + id), ...AMB_IDS.map(id => 'lrt-amb-' + id), 'lrt-ic-on', 'lrt-ic-sized', ...IC_SETS.map(id => 'lrt-ic-' + id), ...ICON_AREAS.map(([a]) => 'lrt-ic-no-' + a), 'lrt-if-pop', ...IF_PIECES.flatMap(([, c, l]) => l.map(id => `lrt-if-${c}-${id}`))];
const IF_PANEL_IDS = ids(IF_PANELS), IF_CORNER_IDS = ids(IF_CORNERS);
export const EXTRA_CLASSES = [
    ...MES_SHADOW_IDS.map(k => 'lrt-msh-' + k), ...MES_BORDER_IDS.map(k => 'lrt-mb-' + k), ...MES_SURFACE_IDS.map(k => 'lrt-msf-' + k),
    ...PIECE_CLASSES,
    ...IF_CLASSES, 'lrt-famlay',
    'lrt-think-quiet', 'lrt-think-box', 'lrt-think-hidden', 'lrt-think-carbon', 'lrt-think-orbit', 'lrt-think-terminal', 'lrt-thk-on', 'lrt-thk-mk-ring', 'lrt-thk-mk-brackets', 'lrt-thk-mk-none', 'lrt-thk-mono', 'lrt-thk-caps', 'lrt-thk-italic', 'lrt-thk-soft', 'lrt-thk-tint', 'lrt-thk-ln-dashed', 'lrt-thk-ln-fade', 'lrt-thk-ln-none', 'lrt-thk-lw2', 'lrt-scene', ...SCENE_IDS.map(id => 'lrt-sc-' + id),
    'lrt-cl-portrait', 'lrt-cl-panel', 'lrt-cl-right',
    'lrt-ms-card', 'lrt-ms-bubble', 'lrt-ms-flat', 'lrt-ms-vn', 'lrt-cs-tide', 'lrt-cs-terminal',
    'lrt-mc-on', 'lrt-mc-cut', 'lrt-avpx', 'lrt-sw-compact', 'lrt-sw-faint', 'lrt-sw-hover', 'lrt-sw-nocount', 'lrt-mbt-always', 'lrt-mbt-faint', 'lrt-mbt-hover', 'lrt-mbt-size', 'lrt-spk-none', 'lrt-spk-rail', 'lrt-spk-tint', 'lrt-spk-quiet', 'lrt-dc-none', 'lrt-dc-opening', 'lrt-dc-every', 'lrt-ind-none', 'lrt-ind-first', 'lrt-ind-all', 'lrt-ink-ribbon', 'lrt-ink-gilt', 'lrt-ink-soft', 'lrt-nolig', 'lrt-measure', 'lrt-mi-plain', 'lrt-mi-candle', 'lrt-mi-print', 'lrt-mi-taped', 'lrt-mi-inked', 'lrt-mi-leaded', 'lrt-mi-polaroid', 'lrt-me-none', 'lrt-me-parch', 'lrt-me-torn', 'lrt-me-ragged', 'lrt-me-punched', 'lrt-avc-custom', 'lrt-avc-messages', 'lrt-if-pcor-custom', 'lrt-msh-none', 'lrt-msh-soft', 'lrt-msh-strong', 'lrt-msh-glow', 'lrt-mb-none', 'lrt-mb-thin', 'lrt-mb-accent', 'lrt-mb-edge',
    'lrt-av-stripe', 'lrt-av-stripe-round', 'lrt-avf-line', 'lrt-avf-double', 'lrt-avf-ornate', 'lrt-bgp-dots', 'lrt-bgp-grid', 'lrt-bgp-lines',
    'lrt-av-small', 'lrt-av-letter', 'lrt-av-none', 'lrt-av-static', 'lrt-av-travel', 'lrt-av-glow', 'lrt-pt-nostripe', 'lrt-pt-round', 'lrt-cs-ripple', 'lrt-pt-art', 'lrt-avin', 'lrt-avout',
    'lrt-sh-circle', 'lrt-sh-rounded', 'lrt-sh-square', 'lrt-sh-tall', 'lrt-sh-angled', 'lrt-sh-hex', 'lrt-sh-diamond', 'lrt-sh-shield', 'lrt-sh-cut', 'lrt-swl-row', 'lrt-avover', 'lrt-sh-arch', 'lrt-sh-blob', 'lrt-sh-octagon', 'lrt-sh-pentagon', 'lrt-sh-star', 'lrt-sh-tilted', 'lrt-sh-gothic',
    'lrt-avr-line', 'lrt-avr-strong', 'lrt-avr-ring', 'lrt-avr-hair', 'lrt-avr-edge', 'lrt-avr-shadow', 'lrt-avs', 'lrt-stripe-bar', 'lrt-stripe-noedge',
    'lrt-cs-echo', 'lrt-cs-whisper', 'lrt-cs-top', 'lrt-cs-mark', 'lrt-art-hide-user', 'lrt-art-hide-mobile', 'lrt-ripple-hide-user', 'lrt-no-av-border',
    'lrt-justify', 'lrt-div', 'lrt-hide-details', 'lrt-vn-fade', 'lrt-ctx-custom',
    'lrt-square', 'lrt-chat-fade', 'lrt-no-anim', 'lrt-no-spin', 'lrt-compact-wi', 'lrt-chat-glass',
    'lrt-ph-hidescroll', 'lrt-ph-full', 'lrt-ph-inputrow', 'lrt-ph-inline', 'lrt-ph-padm', 'lrt-ph-padd', 'lrt-qr-below', 'lrt-hotswap-scroll',
    'lrt-ph-lite-shadow', 'lrt-ph-lite-scene', 'lrt-skip-off', 'lrt-ph-slim', 'lrt-ph-kbhide', 'lrt-ph-scrollhide', 'lrt-ph-dockmenu',   // 3.23: lighter drawing on phones
];

// Corners (3.33): Theme default, or four sizes in pixels. null = the style's own.
const MES_EDGE_IDS = MES_EDGES.map(([id]) => id).filter(id => id !== 'look');
const px4 = (o, k) => num(o?.[k], 0, 200, 0);
export function cornerMap(c) {
    const o = c.mesCorner;
    if (o?.mode !== 'custom') return null;
    return { tl: px4(o, 'tl'), tr: px4(o, 'tr'), br: px4(o, 'br'), bl: px4(o, 'bl'), cut: !!o.cut };
}
const radii = o => `${px4(o, 'tl')}px ${px4(o, 'tr')}px ${px4(o, 'br')}px ${px4(o, 'bl')}px`;
function cornerVars(m) {
    const r = k => (m.cut ? 0 : m[k]) + 'px', cut = k => (m.cut ? m[k] : 0) + 'px';
    const radius = `${r('tl')} ${r('tr')} ${r('br')} ${r('bl')}`;
    const clip = `polygon(${cut('tl')} 0, calc(100% - ${cut('tr')}) 0, 100% ${cut('tr')}, 100% calc(100% - ${cut('br')}), calc(100% - ${cut('br')}) 100%, ${cut('bl')} 100%, 0 calc(100% - ${cut('bl')}), 0 ${cut('tl')})`;
    return `--lrt-mes-radius: ${radius}; --lrt-mes-clip: ${clip};`;
}
const mirror = m => ({ ...m, tl: m.tr, tr: m.tl, bl: m.br, br: m.bl });

export function extraClasses(p) {
    const c = p.chat || {}, g = p.glass || {}, ph = p.phone || {};
    const on = new Set();
    const look = p.look || 'asgard';
    // the message: the box the text sits in
    const ms = messageLook(p);
    // 3.17: a style's message layout on one of Yggdrasil's own styles replaces the Look (card, bubble…)
    const famOnOwn = isFamily('layout', pieceOf(p, 'layout')) && !PORT_LOOKS.includes(look);
    if (!famOnOwn) on.add({ chatapp: 'lrt-cs-tide', log: 'lrt-cs-terminal' }[ms] || 'lrt-ms-' + ms);
    // chat app always puts yours on the right
    if (ms === 'chatapp' || c.userSide === 'right' || (c.userSide !== 'left' && FINISH_RIGHT[look])) on.add('lrt-cl-right');
    // corners, shadow and border shape a box: card, bubble and visual novel
    const boxed = !famOnOwn && ['card', 'bubble', 'vn'].includes(ms);
    // 3.17: a style's message layout (its own, or picked for another style) has the whole .mes as its box
    const famLayout = isFamily('layout', pieceOf(p, 'layout'));
    if (famLayout) on.add('lrt-famlay');
    // 3.14: corners and edges also work on the brought-in styles' boxes
    const corners = (boxed || famLayout) && cornerMap(c);
    if (corners) {
        on.add('lrt-mc-on');
        if (corners.cut && ['tl', 'tr', 'br', 'bl'].some(k => corners[k] > 0)) on.add('lrt-mc-cut');
    }
    // 3.13: the brought-in styles have a box too (the whole .mes), so these work there as well
    const box = boxed || famLayout;
    if (box && MES_SHADOW_IDS.includes(c.mesShadow)) on.add('lrt-msh-' + c.mesShadow);
    const border = !c.mesBorder || c.mesBorder === 'look' ? FINISH_BORDER[look] : c.mesBorder;
    if (box && MES_BORDER_IDS.includes(border)) on.add('lrt-mb-' + border);
    if (box && MES_SURFACE_IDS.includes(c.mesSurface)) on.add('lrt-msf-' + c.mesSurface);
    if (box && MES_EDGE_IDS.includes(c.mesEdge)) on.add('lrt-me-' + c.mesEdge);
    // 3.46: Parchment's own torn edge is drawn by the same rule, so custom corners no longer smooth it away
    else if (box && (!c.mesEdge || c.mesEdge === 'look') && partsOf(p).messages === 'asgard') on.add('lrt-me-parch');
    // 3.14: text extras, and pictures inside messages
    if (DC_IDS.includes(c.dropCap)) on.add('lrt-dc-' + c.dropCap);
    if (IND_IDS.includes(c.indent)) on.add('lrt-ind-' + c.indent);
    if (INK_IDS.includes(c.ink)) on.add('lrt-ink-' + c.ink);
    if (c.ligatures === false) on.add('lrt-nolig');
    if (num(c.measure, 0, 120, 0) >= 30) on.add('lrt-measure');
    if (MI_IDS.includes(c.mesImg)) on.add('lrt-mi-' + c.mesImg);
    // 3.15: interface pieces
    const fc = p.iface || {};
    for (const [k, cls, l] of IF_PIECES) if (k !== 'corners' && l.includes(fc[k])) on.add(`lrt-if-${cls}-${fc[k]}`);
    const pcor = fc.corner?.mode === 'custom';   // 3.33: panel corners in pixels
    if (pcor) on.add('lrt-if-pcor-custom');
    if (fc.popups !== 'look' && (IF_PANEL_IDS.includes(fc.panels) || pcor)) on.add('lrt-if-pop');
    // 3.16: the wallpaper treatment and the moving effect
    if (WALL_IDS.includes(g.wall)) on.add('lrt-wall-' + g.wall);
    if (g.ambient && g.ambient !== 'look') { on.add('lrt-amb-set'); if (AMB_IDS.includes(g.ambient)) on.add('lrt-amb-' + g.ambient); }
    const ic = p.icons || {};
    if (IC_SETS.includes(ic.set)) {
        on.add('lrt-ic-on'); on.add('lrt-ic-' + ic.set);
        for (const [a] of ICON_AREAS) if (ic[a] === false) on.add('lrt-ic-no-' + a);
        if (num(ic.size, .7, 1.6, 1) !== 1) on.add('lrt-ic-sized');
    }
    if (SW_IDS.includes(c.swipes)) on.add('lrt-sw-' + c.swipes);
    if (MBT_IDS.includes(c.mesButtons)) on.add('lrt-mbt-' + c.mesButtons);
    if (num(c.mesButtonSize, .6, 1.6, 1) !== 1) on.add('lrt-mbt-size');
    // 3.19: one size in pixels for every avatar kind and design
    if (num(c.avPx, 0, 400, 0) >= 16) on.add('lrt-avpx');
    if (SPK_IDS.includes(c.speakers)) on.add('lrt-spk-' + c.speakers);
    const pattern = !g.pattern || g.pattern === 'look' ? FINISH_PATTERN[look] : g.pattern;
    if (['dots', 'grid', 'lines'].includes(pattern)) on.add('lrt-bgp-' + pattern);
    // 3.11: the scene behind the chat
    const scene = sceneOf(p);
    if (scene) on.add('lrt-sc-' + scene).add('lrt-scene');
    // 3.12: pieces: each part of the theme its own choice (src/settings/registry.js)
    // 3.18: with per-character overrides, Yggdrasil's own option is drawn by the rewritten copy, not the class
    for (const pc of Object.keys(PIECES)) { const v = pieceOf(p, pc); if (v && keepsClass(pc, v, p.charPieces)) on.add(`lrt-pc-${pc}-${v}`); }
    // 3.53: a style's frame is drawn for a small picture: a portrait leaves it off
    if (avatarLook(p) === 'portrait' && avOwnRows(p)) for (const x of [...on]) if (x.startsWith('lrt-pc-avatar-')) on.delete(x);
    // the avatar beside it: Yggdrasil's own settings only when its own design is chosen
    const yggAv = avOwnRows(p);   // 3.53: also with a style's frame, unless the style draws its own picture
    const av = yggAv ? avatarLook(p) : (avatarLook(p) === 'none' ? 'none' : 'own');
    // 3.7: every part of the avatar is its own setting; the style (finish) no longer changes it
    const stripe = c.stripe === 'on' || c.stripe === true;
    if (av === 'portrait') {
        on.add('lrt-cl-portrait');
        if (!stripe) on.add('lrt-pt-nostripe');
        else if (c.stripeRound) on.add('lrt-pt-round');
    } else if (av === 'panel') {   // 3.86: the picture panel (src/features/pcard.js draws its band; css/chatlayouts.css)
        on.add('lrt-cl-panel');
    } else if (av !== 'own') {   // 3.11: "own" leaves the avatar to the brought-in style
        on.add('lrt-av-small');
        if (stripe && av !== 'none') on.add('lrt-av-stripe');
        if (stripe && av !== 'none' && c.stripeRound) on.add('lrt-av-stripe-round');
    }
    if (stripe && av !== 'none' && av !== 'own') {
        if (c.stripeEdge === 'bar') on.add('lrt-stripe-bar');
        else if (c.stripeEdge === 'none') on.add('lrt-stripe-noedge');
    }
    // a frame inset into the picture
    // 3.39: the thin and double inner lines are the Inner border now (src/theme/avcss.js); Parchment's ornate frame stays
    if (c.avFrame === 'ornate' && !['none', 'letter', 'own'].includes(av)) on.add('lrt-avf-ornate');
    for (const k of avatarClasses(p, pieceOf, av)) on.add(k);
    // 3.33: the avatar inside or outside the message box. Yggdrasil's own boxes (card, bubble, visual
    // novel) sit round the text, so Inside stretches the box round the picture; a brought-in style's box is
    // the whole message, so Outside moves the picture out beside it
    if (c.avPlace === 'inside' && boxed && ['portrait', 'panel', 'picture', 'letter'].includes(av) && !on.has('lrt-cs-ripple')) on.add('lrt-avin');
    if (['outside', 'edge', 'corner'].includes(c.avPlace) && famLayout && av !== 'none') on.add('lrt-avout');
    if (['edge', 'corner'].includes(c.avPlace) && av !== 'none') on.add('lrt-avover');   // 3.55: half over the box's edge
    if (av === 'portrait' && c.portraitArt) on.add('lrt-pt-art');   // 3.22.1: the full-size art (was Tall card)
    if (av === 'none') on.add('lrt-av-none');
    if (av === 'letter') on.add('lrt-av-letter');
    // 3.53: "The frame's own" leaves the shape to a style's frame (a circle without one)
    const famFrame = isFamily('avatar', pieceOf(p, 'avatar'));
    const shape0 = c.shape === 'own' && !famFrame ? 'circle' : c.shape;
    if (['around', 'after', 'before'].includes(p.swc?.layout)) on.add('lrt-swl-row');   // 3.54
    const shape = shape0 === 'own' ? 'own' : ['circle', 'rounded', 'square', 'tall', 'arch', 'blob', 'angled', 'hex', 'diamond', 'shield', 'octagon', 'pentagon', 'star', 'tilted', 'gothic'].includes(shape0) ? shape0 : 'circle';
    if (['picture', 'letter'].includes(av) && shape !== 'own') {
        on.add('lrt-sh-' + shape);
        if (['angled', 'hex', 'diamond', 'shield', 'octagon', 'pentagon', 'star', 'tilted', 'gothic'].includes(shape)) on.add('lrt-sh-cut');
    }
    // the outline round the small and tall pictures
    // 3.39: the outline and the glow are drawn from the avatar's values (src/theme/avcss.js), not classes
    if (c.sticky === false && av !== 'own') on.add('lrt-av-static');
    if (c.stickyPic && ['picture', 'letter'].includes(av)) on.add('lrt-av-travel');   // 3.30: small pictures travel too
    // 3.14: the picture's own corners, when its shape has corners
    // 3.22: and the portrait column's
    // 3.33: the avatar's corners: the same as the messages', or four sizes of your own
    const avm = c.avCorner?.mode;
    if ((av === 'portrait' || (['picture', 'letter'].includes(av) && ['rounded', 'square', 'tall'].includes(shape))) && ['custom', 'messages'].includes(avm)) on.add(avm === 'custom' ? 'lrt-avc-custom' : 'lrt-avc-messages');
    // the banner: a picture inside the message
    const art = { top: 'top', echo: 'echo', whisper: 'whisper', watermark: 'mark' }[c.art];
    if (art) on.add('lrt-cs-' + art);
    if (art && c.artHideUser) on.add('lrt-art-hide-user');
    if (art && c.artHideMobile) on.add('lrt-art-hide-mobile');
    if (av === 'portrait' && c.rippleHideUser) on.add('lrt-ripple-hide-user');   // None beside your messages
    // 3.39: Border off: nothing else draws one either (Parchment's ornate frame keeps its own lines)
    // 3.84.6: …and not while a brought-in style's frame is on: it draws with the same layers (ink outline,
    // holo ring, rose window, briar, tape, clip), which the user saw as the frames doing nothing
    if (av !== 'own' && !p.av?.border && c.avFrame !== 'ornate' && !isFamily('avatar', pieceOf(p, 'avatar'))) on.add('lrt-no-av-border');
    if (['solid', 'dashed', 'dotted', 'double'].includes(c.divLine)) on.add('lrt-div');   // 3.86.4: a line between messages
    if (c.justify) on.add('lrt-justify');
    if (c.details) on.add('lrt-hide-details');
    // 3.11: the thinking block (Theme default: Quiet, or a brought-in style's own)
    // the thinking block: one of Yggdrasil's, or (3.17) a style's design, which is a piece
    // 3.48: the rows (p.think), built on Quiet; Plain is SillyTavern's own
    if (c.thinking === 'values') {
        const t = { ...THINK_DEFAULTS, ...(p.think || {}) };
        // the box is drawn on SillyTavern's own block; the faint line is Quiet's
        on.add(t.header === 'box' ? 'lrt-think-box' : 'lrt-think-quiet'); on.add('lrt-thk-on');
        if (t.show === 'hidden') on.add('lrt-think-hidden');
        if (t.marker !== 'arrow') on.add('lrt-thk-mk-' + t.marker);
        if (t.font === 'mono') on.add('lrt-thk-mono');
        if (t.caps) on.add('lrt-thk-caps');
        if (t.italic) on.add('lrt-thk-italic');
        if (t.soft) on.add('lrt-thk-soft');
        if (t.tint) on.add('lrt-thk-tint');
        if (t.line !== 'solid') on.add('lrt-thk-ln-' + t.line);
        if (Number(t.lw) >= 2) on.add('lrt-thk-lw2');
    } else {
        const think = ['quiet', 'box', 'hidden', 'carbon', 'orbit', 'terminal'].includes(c.thinking) ? c.thinking : c.thinking === 'none' || isFamily('thinking', pieceOf(p, 'thinking')) ? '' : 'quiet';
        if (think) on.add('lrt-think-' + think);
        // hidden opens in the quiet style; the 3.14 variants are built on it
        if (['hidden', 'carbon', 'orbit', 'terminal'].includes(think)) on.add('lrt-think-quiet');
    }
    if (c.vnFade !== false) on.add('lrt-vn-fade');
    if (c.ctxStyle && c.ctxStyle !== 'look') on.add('lrt-ctx-custom');
    if (g.square) on.add('lrt-square');
    if (g.chatFade) on.add('lrt-chat-fade');
    if (g.noAnim) on.add('lrt-no-anim');
    if (g.noSpinners !== false) on.add('lrt-no-spin');
    if (g.compactWI) on.add('lrt-compact-wi');
    if (okColor(g.chatBg) || num(g.chatBlur, 0, 40, 0) || num(g.chatBlurMobile, 0, 40, 0)) on.add('lrt-chat-glass');
    if (ph.hideScroll !== false) on.add('lrt-ph-hidescroll');
    if (ph.fullPanels !== false) on.add('lrt-ph-full');
    if (ph.inputRow) on.add('lrt-ph-inputrow');
    if (ph.inlineMeta) on.add('lrt-ph-inline');
    if (ph.padMobile) on.add('lrt-ph-padm');
    if (ph.padDesktop) on.add('lrt-ph-padd');
    if (ph.qrBelow) on.add('lrt-qr-below');
    if (ph.hotswapScroll) on.add('lrt-hotswap-scroll');
    if (ph.slimBars) on.add('lrt-ph-slim');   // 3.62
    if (ph.kbHide) on.add('lrt-ph-kbhide');
    if (ph.scrollHide) on.add('lrt-ph-scrollhide');
    if (ph.dockMenu !== false) on.add('lrt-ph-dockmenu');
    // 3.23: lighter drawing on phones, each on by default (Interface → Phones)
    if (ph.liteShadow !== false) on.add('lrt-ph-lite-shadow');
    if (ph.liteScene !== false) on.add('lrt-ph-lite-scene');
    if (isPhone() && ph.liteIcons !== false) on.add('lrt-ic-no-mes');
    // 3.24: messages out of view aren't laid out or drawn
    // 3.65.0: "Skip messages out of view" was removed (the chat jumped while reading; the phone slowness was WorldInfo Drawer)
    return on;
}

const cssString = t => '"' + [...String(t)].slice(0, 4).map(ch => {
    const n = ch.codePointAt(0);
    return n < 0x20 || n > 0x7e || ch === '"' || ch === '\\' ? `\\${n.toString(16)} ` : ch;
}).join('') + '"';

export function extrasCss(p) {
    const c = p.chat || {}, g = p.glass || {}, ph = p.phone || {};
    const out_c = [];
    // 3.22.1: the portrait's width, per theme (Size in pixels still wins: avsize.css)
    const pw = Number(c.portraitW) > 0 ? num(c.portraitW, 60, 400, 175) : 0;
    // 3.86.4: the line between messages
    if (['solid', 'dashed', 'dotted', 'double'].includes(c.divLine)) {
        const ROLE = { line: 'var(--lrt-line-strong, var(--SmartThemeBorderColor, rgb(255 255 255 / .2)))', accent: 'var(--lrt-accent, #c9a14a)', warm: 'var(--lrt-warm, var(--lrt-accent))', accent2: 'var(--lrt-accent2, var(--lrt-accent))', text: 'var(--lrt-text, #ddd)', muted: 'var(--lrt-muted, #999)' };
        const base = c.divColor === 'custom' ? (okColor(c.divHex) || ROLE.line) : ROLE[c.divColor] || ROLE.line;
        const a = num(c.divAlpha, 5, 100, 100);
        const t = c.divLine === 'double' ? Math.max(3, num(c.divThick, 1, 12, 3)) : num(c.divThick, 1, 12, 1);
        const len = num(c.divLen, 5, 100, 100), al = c.divAlign === 'left' ? 0 : c.divAlign === 'right' ? 100 - len : (100 - len) / 2;
        out_c.push(`html.lrt-on.lrt-div { --lrt-div-c: ${a >= 100 ? base : `color-mix(in srgb, ${base} ${a}%, transparent)`}; --lrt-div-t: ${t}px; --lrt-div-s: ${c.divLine}; --lrt-div-w: ${len}%; --lrt-div-x: ${+al.toFixed(2)}%; }`);
        if (c.divFade) out_c.push(`html.lrt-on.lrt-div:not(#lrtx) #chat > .mes:not(.last_mes)::after { -webkit-mask-image: linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent); mask-image: linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent); }`);
    }
    if (pw) out_c.push(`@media (min-width: 1001px) { html.lrt-on.lrt-cl-portrait:not(#lrtx) { --vr-avatar-w: ${pw}px; } }`);
    const v = [
        `--lrt-echo-w: ${num(c.echoW, 10, 80, 30)}%;`,
        `--lrt-echo-h: ${num(c.echoH, 80, 900, 300)}px;`,
        `--lrt-echo-mw: ${num(c.echoMW, 10, 90, 35)}%;`,
        `--lrt-echo-mh: ${num(c.echoMH, 60, 700, 220)}px;`,
        `--lrt-whisper-w: ${num(c.whisperW, 15, 100, 50)}%;`,
        `--lrt-whisper-y: ${{ top: '0%', center: '35%', bottom: '100%' }[c.whisperAlign] || '35%'};`,
        `--lrt-ripple-w: ${num(c.rippleW, 60, 400, 160)}px;`,
        `--lrt-ripple-mw: ${num(c.rippleMW, 40, 200, 90)}px;`,
        `--lrt-av-r: ${num(c.avRadius, 0, 40, 12)}px;`,
        `--lrt-banner-h: ${num(c.bannerH, 40, 320, 120)}px;`,
        `--lrt-banner-y: ${{ top: '15%', center: '40%', bottom: '100%' }[c.bannerAlign] || '15%'};`,
        `--lrt-mark-a: ${num(c.markOpacity, 4, 60, 14) / 100};`,
        `--lrt-vn-h: ${num(c.vnHeight, 20, 90, 40)}dvh;`,
        `--lrt-letter: ${num(c.letter, -.05, .3, 0)}em;`,
        `--lrt-para-top: ${num(c.paraTop, 0, 3, .4)}em;`,
        `--lrt-para-bottom: ${num(c.paraBottom, 0, 3, .7)}em;`,
        `--lrt-meta-dur: ${num(c.detailsDur, 0, 3, .4)}s;`,
        `--lrt-bg-blur: ${num(g.bgBlur, 0, 40, 0)}px;`,
        `--lrt-bg-opacity: ${num(g.bgOpacity, 0, 100, 100) / 100};`,
        `--lrt-chat-blur: ${num(g.chatBlur, 0, 40, 0)}px;`,
        `--lrt-chat-blur-m: ${num(g.chatBlurMobile, 0, 40, 0)}px;`,
        `--lrt-qr-rows: ${num(ph.qrRows, 1, 3, 2)};`,
        `--lrt-measure: ${num(c.measure, 0, 120, 0)}ch;`,
        `--lrt-mbt-scale: ${num(c.mesButtonSize, .6, 1.6, 1)};`,
        `--lrt-avpx-d: ${num(c.avPx, 0, 400, 0)};`,
        `--lrt-avpx-p: ${num(c.avPxPhone, 0, 400, 0) >= 16 ? num(c.avPxPhone, 0, 400, 0) : Math.min(num(c.avPx, 0, 400, 0), 96)};`,
        `--lrt-ic-scale: ${num(p.icons?.size, .7, 1.6, 1)};`,
        `--lrt-wall-s: ${num(g.wallStrength, 0, 100, 60) / 100};`,
        `--lrt-amb-s: ${num(g.ambientStrength, 0, 100, 100) / 100};`,
    ];
    // corners: yours mirrored when they sit on the other side
    if (c.avCorner?.mode === 'custom') v.push(`--lrt-avc-r: ${radii(c.avCorner)};`);
    if (p.iface?.corner?.mode === 'custom') v.push(`--lrt-pcor-r: ${radii(p.iface.corner)};`);
    const cm = cornerMap(c);
    if (cm) {
        out_c.push(`:root:root { ${cornerVars(cm)} }`);
        const right = c.userSide === 'right' || (c.userSide !== 'left' && FINISH_RIGHT[p.look || 'asgard']);
        if (right && c.cornerMirror !== false) out_c.push(`html.lrt-on #chat .mes[is_user="true"] { ${cornerVars(mirror(cm))} }`);
    }
    const glow = okColor(c.avGlowColor), lc = okColor(c.letterColor), lb = okColor(c.letterBg);
    if (glow) v.push(`--lrt-av-glow: ${glow};`);
    if (lc) v.push(`--lrt-letter-fg: ${lc};`);
    if (lb) v.push(`--lrt-letter-bg: ${lb};`);
    const chatBg = okColor(g.chatBg);
    v.push(`--lrt-chat-bg: ${chatBg || 'transparent'};`);
    const out = [`:root:root { ${v.join(' ')} }`, ...out_c];
    // 3.39: the avatar's border, inner border, second ring and glow
    {
        const yggAv = avOwnRows(p);   // 3.53: also with a style's frame, unless the style draws its own picture
        const av = yggAv ? avatarLook(p) : (avatarLook(p) === 'none' ? 'none' : 'own');
        const css = avatarCss(p, pieceOf, av);
        if (css) out.push(css);
    }
    // 3.40: the message box's border, inner line and shadow
    {
        const ms = messageLook(p);
        const fam = isFamily('layout', pieceOf(p, 'layout'));
        const famOnOwn = fam && !PORT_LOOKS.includes(p.look);
        const boxed = !famOnOwn && ['card', 'bubble', 'vn'].includes(ms);
        const css = boxCss(p, { box: boxed || fam, fam });
        if (css) out.push(css);
    }
    // 3.48: the thinking's colours and size, when it is drawn from the rows
    if (p.chat?.thinking === 'values') {
        const t = { ...THINK_DEFAULTS, ...(p.think || {}) }, v = [`--lrt-think-size: ${num(t.size, .6, 1.4, .9)}em`];
        const hex = okColor(t.hex);
        if (t.color === 'accent') v.push('--lrt-think-ink: color-mix(in srgb, var(--lrt-accent) 35%, var(--lrt-text, #888))', '--lrt-think-hi: color-mix(in srgb, var(--lrt-accent) 60%, var(--lrt-text, #888))');
        if (t.color === 'carbon') v.push('--lrt-think-ink: color-mix(in srgb, #4a5aa8 70%, var(--lrt-text, #888))', '--lrt-think-line: color-mix(in srgb, #4a5aa8 45%, transparent)', '--lrt-think-hi: color-mix(in srgb, #5d6fd0 80%, var(--lrt-text, #888))');
        if (t.color === 'custom' && hex) v.push(`--lrt-think-ink: ${hex}`, `--lrt-think-line: color-mix(in srgb, ${hex} 45%, transparent)`, `--lrt-think-hi: ${hex}`);
        out.push(`html.lrt-on:not(#lrtx):not(#lrty):not(#lrtz) { ${v.join('; ')}; }`);
    }
    // 3.76: over a brought-in style's thinking design: the thoughts' size, font, slant and colour, where changed
    if (isFamily('thinking', pieceOf(p, 'thinking')) && p.chat?.thinking !== 'values') {
        const t = { ...THINK_DEFAULTS, ...(p.think || {}) }, d = [];
        if (Number(t.dSize)) d.push(`font-size: calc(${num(t.dSize, .6, 1.4, .9)}em * var(--lrt-text-k, 1)) !important;`);
        if (t.dFont === 'message') d.push('font-family: var(--lrt-font-chat, inherit) !important;');
        if (t.dFont === 'mono') d.push("font-family: var(--lrt-font-mono, 'Courier Prime', 'Courier New', monospace) !important;");
        if (t.dItalic === 'on' || t.dItalic === 'off') d.push(`font-style: ${t.dItalic === 'on' ? 'italic' : 'normal'} !important;`);
        const hex = okColor(t.dHex);
        if (hex) d.push(`color: ${hex} !important;`);
        if (d.length) out.push(`html.lrt-on:not(#lrtx):not(#lrty):not(#lrtz) #chat .mes .mes_reasoning { ${d.join(' ')} }`);
    }
    // 3.42: the typing box
    { const css = compCss(p); if (css) out.push(css); }
    // 3.43: the panels
    { const css = panCss(p); if (css) out.push(css); }
    // 3.44: the rail's fill, edge and shadow, and the icon colours
    { const css = barCss(p); if (css) out.push(css); }
    { const css = ctlRowsCss(p); if (css) out.push(css); }   // 3.49
    { const css = swcCss(p); if (css) out.push(css); }   // 3.53
    { const css = avImageCss(p); if (css) out.push(css); }   // 3.53: focus, zoom, tilt
    { const css = onboxCss(p); if (css) out.push(css); }   // 3.55: name tab, corner ornaments, avatar over the edge
    out.push(`@media (max-width: 1000px) { :root:root { --lrt-banner-h: ${Math.min(num(c.bannerH, 40, 320, 120), 90)}px; } }`);

    // your name its own size (0 = same as the character's)
    const un = num(c.userNameSize, 0, 3, 0);
    if (un) out.push(`html.lrt-on #chat .mes[is_user="true"] .ch_name .name_text { font-size: ${un}em !important; }`);
    // the "maximum context" marker SillyTavern draws above the oldest message it still sends
    if (c.ctxStyle && c.ctxStyle !== 'look') {
        const col = okColor(c.ctxColor) || 'var(--lrt-accent, var(--SmartThemeQuoteColor))';
        const t = num(c.ctxThick, 1, 8, 2);
        out.push(c.ctxStyle === 'none'
            ? 'html.lrt-on #chat .mes.lastInContext { border-top: 0 !important; }'
            : `html.lrt-on #chat .mes.lastInContext { border-top: ${c.ctxStyle === 'double' ? Math.max(3, t) : t}px ${c.ctxStyle} ${col} !important; }`);
    }
    // a symbol before favourite characters in SillyTavern's character list
    if (String(c.favSymbol || '').trim()) {
        out.push(`html.lrt-on :is(.character_select, .group_select).is_fav :is(.ch_name, .group_name)::before { content: ${cssString(String(c.favSymbol).trim())} " "; color: var(--lrt-accent, var(--golden)); ${c.favPulse !== false ? 'display: inline-block; animation: lrt-fav-pulse 2.4s ease-in-out infinite;' : ''} }`);
        // 3.28: drawn as cards, the corner badge carries the mark instead (and the name goes without)
        out.push(`html.lrt-on.lrt-drawer-cards #rm_print_characters_block { --lrt-fav-mark: ${cssString(String(c.favSymbol).trim())}; }`);
        if (c.favPulse !== false) out.push('html.lrt-on.lrt-drawer-cards #rm_print_characters_block > .entity_block.is_fav::after { animation: lrt-fav-pulse 2.4s ease-in-out infinite; }');
        out.push(`html.lrt-on.lrt-drawer-cards #rm_print_characters_block .ch_name::before { content: none; }`);
    }
    // rail and icon colours, scrollbars
    // scrollbars (3.44: the rail and icon colours moved to src/theme/barcss.js)
    // 3.49: the colour is now Scrollbars → Colour (src/theme/ctlcss.js)
    return out.join('\n');
}
