import { PORT_FINISHES, PORT_FONT_SETS, PORT_LITE, PORT_LOOKS, PORT_PALETTES, PORT_SCENES } from './ports.js';
// The pieces a theme is put together from (3.0). A theme picks one of each and
// keeps its own copy, so changing a theme never changes a piece and the other
// way round:
//   Chat layout  how each message is laid out          theme.chat.style (+ options)
//   Colours      a palette                             theme.palette -> theme.colors
//   Fonts        a font set                            theme.fontSet -> theme.urls fonts
//   Style        the material: paper, glass, readout…  theme.look (called the finish in the code)
//   Details      seals, filigree, scene breaks…        theme.seals, ornate, breaks…
// Palettes and font sets come built in, and you can save your own.

import { mix, readable } from '../util/color.js';
import { okColor } from '../util/sanitize.js';

// ---------------------------------------------------------------- finishes ---
// Each finish is one of the original looks; its id stays the look's id so the
// stylesheets (html.lrt-look-<id>) keep working.
export const FINISHES = [
    ['asgard', 'Parchment', 'Aged paper with torn edges and gilded rules, on a dark field.'],
    ['moonlit', 'Moonlit', 'Soft night glass: gentle blur, quiet surfaces, rounded corners.'],
    ['tavern', 'Tavern', 'Solid charcoal surfaces and rounded bubbles, yours on the right.'],
    ['halcyon', 'Holographic', 'Dark glass with a glowing accent edge, readouts and a live scan while the AI writes.'],
    ['glass', 'Glass', 'Frosted and roomy: soft glass over a blurred backdrop, plenty of space.'],
    ['ink', 'Ink', 'Ink on paper: flat sheets, crisp hairline rules, no blur or glow. Light or dark.'],
    // 3.10
    ['tva', 'Control Panel', 'A 70s time-office console: the chat is a black grid screen in a bronze frame on a beige desk, with glowing letter-spaced labels and the newest message lit.'],
    ['amber', 'Amber Terminal', 'Old amber monitors: each message on its own rounded CRT screen with scanlines, a screen font for names and a blinking cursor while the AI writes.'],
    ['mystic', 'Mystic', 'Sorcerer\'s night: a faint rune circle turning slowly behind the chat, gold rings round the avatars, rune scene breaks.'],
    ['quest', 'Fantasy Quest', 'A storybook game screen: night forest with fireflies, rounded jewel-tone panels, gold avatar rings and a quest-log feel.'],
    // 3.59: four more, from the inspiration boards
    ['cathedral', 'Gilded Gothic', 'A midnight cathedral: fine gold linework on deep navy, pointed-arch avatars in gilded rings, name plaques and Gothic corner tips.'],
    ['stream', 'Neon Stream', 'A streamer overlay: black glass, cut-corner boxes with a glowing neon line, HUD brackets and a turning ring round the avatars.'],
    ['arcade', 'Pixel', 'An 8-bit game: chunky stepped boxes, pixel buttons, a night sky with pixel stars and a blocky font for names.'],
    ['artdeco', 'Art Deco', 'Onyx and gold: stepped Deco corners, a gold sunburst behind the chat, octagon avatars in a Deco diamond and tall capitals.'],
    // 3.64: the Library's own look, for the chat
    ['tome', 'Library', 'The Library and Lorekeeper\'s look in the chat: deep indigo, gold and lilac, Cormorant Garamond names, and portrait cards with numbered swipes and Lore used.'],
    // 3.11: CharredButter's themes brought in whole (css/ports)
    ...PORT_FINISHES,
];
// the chat layout each finish was designed with, used when Chat Layout is "Theme default"
// (and under Echo, Whisper and the other variations, which build on it)
export const FINISH_RIGHT = { tavern: true, halcyon: true };   // finishes that put your messages on the right
// 3.3: the message and the avatar each finish was designed with
export const FINISH_MESSAGE = { asgard: 'card', moonlit: 'card', tavern: 'bubble', halcyon: 'bubble', glass: 'card', ink: 'card', tva: 'card', amber: 'card', mystic: 'card', quest: 'card', cathedral: 'card', stream: 'card', arcade: 'card', artdeco: 'card', tome: 'card' };
export const FINISH_AVATAR = { asgard: 'portrait', moonlit: 'picture', tavern: 'picture', halcyon: 'picture', glass: 'picture', ink: 'picture', tva: 'picture', amber: 'picture', mystic: 'picture', quest: 'picture', cathedral: 'picture', stream: 'picture', arcade: 'picture', artdeco: 'picture', tome: 'picture' };
// the finish's own border, background pattern and avatar frame (3.5: these now work with any finish)
export const FINISH_BORDER = { moonlit: 'edge' };
export const FINISH_PATTERN = { halcyon: 'dots' };
const MESSAGES = ['card', 'bubble', 'flat', 'vn', 'chatapp', 'log'];
const AVATARS = ['portrait', 'panel', 'picture', 'letter', 'own', 'none'];   // 3.86: panel
/** The message look a theme uses: its own choice, or its finish's. */
export const messageLook = p => MESSAGES.includes(p?.chat?.style) ? p.chat.style : FINISH_MESSAGE[p?.look] || 'card';
/** The avatar a theme uses (3.7: its own setting only; the style never changes it). */
export const avatarLook = p => p?.chat?.avatar === 'tall' ? 'portrait'   // 3.22.1: Tall card is part of Portrait
    : AVATARS.includes(p?.chat?.avatar) ? p.chat.avatar : 'picture';
// 3.7: the avatar each style (finish) used to give, written into a theme once so
// nothing changes when you update; after that the avatar is set on its own tab.
const FINISH_SHAPE = { asgard: 'square', halcyon: 'angled', glass: 'rounded', tva: 'rounded', amber: 'rounded', cathedral: 'gothic', stream: 'hex', arcade: 'square', artdeco: 'octagon' };
const FINISH_RING = { asgard: 'line', halcyon: 'edge', ink: 'hair', tva: 'line', amber: 'line', mystic: 'ring', quest: 'strong', cathedral: 'line', stream: 'edge', arcade: 'none', artdeco: 'line', tome: 'hair' };
export function finishAvatar(c, look, ornate) {
    const out = {};
    const av = AVATARS.includes(c.avatar) ? c.avatar : FINISH_AVATAR[look] || 'picture';
    out.avatar = av;
    if (!c.shape || c.shape === 'look') out.shape = FINISH_SHAPE[look] || 'circle';
    if (look === 'glass' && (!c.shape || c.shape === 'look')) out.avRadius = 16;
    if (['tva', 'amber'].includes(look) && (!c.shape || c.shape === 'look')) out.avRadius = look === 'tva' ? 6 : 12;
    if (!c.avRing) out.avRing = c.noAvatarBorder ? 'none' : FINISH_RING[look] || 'strong';
    if (!c.avFrame || c.avFrame === 'look') out.avFrame = look === 'asgard' && av === 'portrait' ? (ornate !== false ? 'ornate' : 'line') : 'none';
    if (!c.stripe || c.stripe === 'look' || c.stripe === true) out.stripe = av === 'portrait' ? 'on' : 'off';
    if (!c.stripeEdge) out.stripeEdge = look === 'asgard' && ornate !== false ? 'bar' : 'line';
    return out;
}
// how solid each finish's message cards are (Chat layout → Message opacity scales this)
export const FINISH_ALPHA = { asgard: 100, moonlit: 78, tavern: 92, halcyon: 96, glass: 70, ink: 100, tva: 100, amber: 100, mystic: 84, quest: 88, cathedral: 92, stream: 86, arcade: 100, artdeco: 96, tome: 100 };
// 3.11: the brought-in styles draw their own messages and avatars, so Yggdrasil's
// message look stays flat under them and the avatar outline is off
for (const id of PORT_LOOKS) { FINISH_MESSAGE[id] = 'flat'; FINISH_AVATAR[id] = 'own'; FINISH_ALPHA[id] = 100; FINISH_RING[id] = 'none'; }
// 3.11: each style's own scene (Interface → Background → Scene)
export const FINISH_SCENE = {
    tva: 'desk', amber: 'amberroom', mystic: 'runes', quest: 'forest',
    cathedral: 'nave', stream: 'neongrid', arcade: 'pixelsky', artdeco: 'sunburst',
    ...Object.fromEntries(PORT_SCENES.filter(([, , look]) => PORT_LOOKS.includes(look)).map(([id, , look]) => [look, id])),
};
export const SCENES = [
    ['look', 'Theme default'], ['none', 'None'],
    ['runes', 'Rune circle'], ['forest', 'Night forest and fireflies'],
    ['desk', 'Beige desk'], ['amberroom', 'Dim amber room'],
    ['nave', 'Midnight vault and blue glow'], ['neongrid', 'Neon grid horizon'], ['pixelsky', 'Pixel night sky'], ['sunburst', 'Gold sunburst'],
    ...PORT_SCENES.map(([id, label]) => [id, label]),
];
export const SCENE_IDS = SCENES.slice(2).map(([id]) => id);
// 3.10: styles with glow and motion (the "Glow and motion" switch)
export const FX_LOOKS = ['halcyon', 'tva', 'amber', 'mystic', 'quest', 'cathedral', 'stream', 'arcade', 'artdeco', ...PORT_LITE];

// ---------------------------------------------------------------- palettes ---
// Every palette carries every colour key, so any palette works with any finish.
// Palettes written for the parchment (stripe, parch, ink…) or for the modern
// finishes (surface, bubbles, quote…) have the missing half worked out here.
export const PALETTE_KEYS = [
    'bg', 'surface', 'stripe', 'gold', 'accent2', 'text', 'muted', 'hint',
    'bubbleChar', 'bubbleUser', 'quote', 'em', 'warm',
    'parch', 'ink', 'inkQuote', 'inkEm', 'rule', 'waxChar', 'waxUser',
];
const hex = (c, k) => { const v = okColor(c[k]); return v && v.startsWith('#') ? v : null; };

/** Fill in the colour keys a palette doesn't set (never changes the ones it does). */
export function completePalette(colors) {
    const c = { ...(colors || {}) };
    const has = k => !!hex(c, k);
    const bg = hex(c, 'bg') || '#0d0f12';
    const gold = hex(c, 'gold') || '#e09a2b';
    const text = hex(c, 'text') || '#e6e6e6';
    c.bg = bg; c.gold = gold; c.text = text;
    // written for the parchment: derive the modern half
    if (!has('surface')) c.surface = has('stripe') ? mix(bg, c.stripe, .55) : mix(bg, '#ffffff', .06);
    if (!has('stripe')) c.stripe = c.surface;
    if (!has('muted')) c.muted = readable(mix(text, bg, .38), [bg, c.surface], 3.2);
    if (!has('bubbleChar')) c.bubbleChar = mix(bg, c.stripe, .5);
    if (!has('bubbleUser')) c.bubbleUser = mix(c.bubbleChar, gold, .08);
    if (!has('accent2')) c.accent2 = has('quote') ? c.quote : gold;
    if (!has('quote')) c.quote = readable(c.accent2, [c.bubbleChar, c.surface]);
    if (!has('em')) c.em = readable(mix(text, bg, .28), [c.bubbleChar]);
    if (!has('warm')) c.warm = gold;
    // written for the modern finishes: derive the parchment half, a light paper
    // tinted by the accent with dark ink, so it still reads like parchment
    if (!has('parch')) c.parch = mix('#eee5d1', gold, .1);
    if (!has('ink')) c.ink = readable(mix(bg, '#000000', .2), [c.parch], 9);
    if (!has('inkQuote')) c.inkQuote = readable(mix(gold, '#000000', .45), [c.parch], 5);
    if (!has('inkEm')) c.inkEm = readable(mix(c.em, '#000000', .55), [c.parch], 5);
    if (!has('rule')) c.rule = readable(mix(gold, '#000000', .3), [c.parch], 2.5);
    if (!has('waxChar')) c.waxChar = mix(gold, '#000000', .45);
    if (!has('waxUser')) c.waxUser = mix(c.quote, '#000000', .5);
    c.stripeA ??= .7;
    delete c.alpha;   // message opacity belongs to the finish now
    return c;
}

const P = (name, colors, group = 'Yggdrasil') => ({ name, builtin: true, group, colors });
export const BUILTIN_PALETTES = {
    emerald: P('Emerald', {
        bg: '#050a07', stripe: '#032415', stripeA: .72, gold: '#e09a2b', accent2: '#35c98f', text: '#d6e4da',
        parch: '#ecdfc3', ink: '#2a2016', inkQuote: '#074a2f', inkEm: '#5e3d08', rule: '#a86f1c', waxChar: '#0f6b45', waxUser: '#8c1c28',
    }),
    gilded: P('Gilded', {
        bg: '#0a0706', stripe: '#2a0f12', stripeA: .7, gold: '#e39a2a', accent2: '#de586a', text: '#ece0d4',
        parch: '#efdcae', ink: '#2a1c14', inkQuote: '#741929', inkEm: '#5e3d08', rule: '#a86f1c', waxChar: '#8c1c28', waxUser: '#7a5a12',
    }),
    frost: P('Frost and Silver', {
        bg: '#050812', stripe: '#0a1736', stripeA: .7, gold: '#c9d3e1', accent2: '#6fb8ff', text: '#dde6f2',
        parch: '#e5e8ed', ink: '#1b2232', inkQuote: '#173f75', inkEm: '#3d5070', rule: '#7f8a9c', waxChar: '#1f4f8f', waxUser: '#5d6a80',
    }),
    moonlit: P('Moonlit', {
        bg: '#0f1013', surface: '#1b1c20', gold: '#f4c27a', text: '#d6d6d6', muted: '#9a9a9e',
        bubbleChar: '#1f2024', bubbleUser: '#26272c', quote: '#79b4e6', em: '#a2a2a6',
    }),
    tavern: P('Tavern Rose', {
        bg: '#1a1c1e', surface: '#232527', gold: '#f597e8', text: '#f0f0f0', muted: '#a8a8a8',
        bubbleChar: '#2c2e30', bubbleUser: '#40343f', quote: '#f597e8', em: '#a8a8a8',
    }),
    halcyon: P('Arc Blue', {
        bg: '#070b11', surface: '#0b1119', gold: '#3fa9ff', text: '#d6e2f0', muted: '#8399b4',
        bubbleChar: '#0d131c', bubbleUser: '#111925', quote: '#f2f8ff', em: '#93abc6', warm: '#ffb547',
    }),
    halcyonIce: P('Ice Cyan', {
        bg: '#050a0d', surface: '#0a1216', gold: '#4dd0ff', text: '#d8eef5', muted: '#84a7b4',
        bubbleChar: '#0b1418', bubbleUser: '#101a1f', quote: '#f2fcff', em: '#8fb8c6', warm: '#ff9f6b',
    }),
    halcyonGraphite: P('Graphite', {
        bg: '#0a0b0d', surface: '#111316', gold: '#8aa4c2', text: '#dde2e8', muted: '#9199a4',
        bubbleChar: '#141619', bubbleUser: '#1a1d21', quote: '#f6f7f9', em: '#a0a8b2', warm: '#e8c06a',
    }),
    glass: P('Clear', {
        bg: '#0c0e13', surface: '#161a22', gold: '#a9c7ff', text: '#e6e9ef', muted: '#9aa3b2',
        bubbleChar: '#1a1e27', bubbleUser: '#20242e', quote: '#cfe0ff', em: '#a7b0bf',
    }),
    glassRose: P('Rose Quartz', {
        bg: '#110d10', surface: '#1d171b', gold: '#f2a9c4', text: '#efe6ea', muted: '#ab9ca4',
        bubbleChar: '#221b20', bubbleUser: '#2a2127', quote: '#ffd3e2', em: '#b8a7b0',
    }),
    glassSmoke: P('Smoke', {
        bg: '#0d0d0e', surface: '#18181a', gold: '#e8e8e8', text: '#e4e4e4', muted: '#9c9c9f',
        bubbleChar: '#1b1b1d', bubbleUser: '#222225', quote: '#ffffff', em: '#a5a5a8',
    }),
    // 3.6: Ink — ink on paper (light), on sepia, and a dark "night ink"
    ink: P('Ink: Paper', {
        bg: '#efebe3', surface: '#f8f6f1', gold: '#9b2c1f', accent2: '#24456e', text: '#1f1d1a', muted: '#6b665d',
        bubbleChar: '#fdfcf9', bubbleUser: '#f1ece2', quote: '#24456e', em: '#5c574e', warm: '#9b2c1f', stripe: '#e4ded2',
    }),
    inkSepia: P('Ink: Sepia', {
        bg: '#e7dcc6', surface: '#f2e9d6', gold: '#6e3b12', accent2: '#3f5a2a', text: '#2a1f14', muted: '#6f5e48',
        bubbleChar: '#f7f0e1', bubbleUser: '#ebe0c9', quote: '#3f5a2a', em: '#5e4c36', warm: '#8a4a15', stripe: '#dccfb4',
    }),
    inkNight: P('Ink: Night', {
        bg: '#141414', surface: '#1b1b1a', gold: '#e2cf9f', accent2: '#9fb7d6', text: '#e9e5dc', muted: '#9c978d',
        bubbleChar: '#1e1e1d', bubbleUser: '#252523', quote: '#9fb7d6', em: '#b3ada2', warm: '#e2cf9f', stripe: '#232322',
    }),
    // 3.10: the new styles' own palettes
    tva: P('Control Panel: Orange', {
        bg: '#0d0907', surface: '#17100b', gold: '#ff8a5c', text: '#ead2c4', muted: '#c08670',
        bubbleChar: '#110b08', bubbleUser: '#150e0a', quote: '#ff9a66', em: '#d9b3a0', warm: '#ffb547', accent2: '#ffb547',
    }),
    amber: P('Amber Terminal', {
        bg: '#140d07', surface: '#22170d', gold: '#ffb547', text: '#ecd9b4', muted: '#b89a72',
        bubbleChar: '#22170d', bubbleUser: '#1a1c10', quote: '#ffc35e', em: '#c9b28a', warm: '#c4561c', accent2: '#c9e39a',
    }),
    mystic: P('Mystic: Sorcerer Gold', {
        bg: '#0c0a14', surface: '#16121f', gold: '#f2a33a', text: '#ddd6ec', muted: '#a59cbb',
        bubbleChar: '#141020', bubbleUser: '#12162a', quote: '#ffc67a', em: '#bcb3d6', warm: '#ffcf8a', accent2: '#a9c1ff',
    }),
    quest: P('Fantasy Quest: Night Forest', {
        bg: '#0b0d24', surface: '#1e1a50', gold: '#f3c46b', text: '#ece9f8', muted: '#b9b1e0',
        bubbleChar: '#342478', bubbleUser: '#165268', quote: '#ffd27a', em: '#cbc4ec', warm: '#9b74f0', accent2: '#9b74f0',
    }),
    // 3.64: the Library's colours (Character Workspace's Library, Lorekeeper and the portrait card mockups)
    tome: P('Library: Indigo and Gold', {
        bg: '#141127', surface: '#1a1638', gold: '#f3c46b', text: '#ece8ff', muted: '#b9b2d9',
        bubbleChar: '#1a1638', bubbleUser: '#1f1b4d', quote: '#c9b8ff', em: '#b9b2d9', warm: '#f3c46b', accent2: '#a594ff', stripe: '#2a2560',
    }),
    // 3.59: the four new styles' palettes
    cathedral: P('Gilded Gothic: Midnight', {
        bg: '#060918', surface: '#0d1230', gold: '#d9b45a', accent2: '#6f8fff', text: '#e8e5f3', muted: '#a49fc4',
        bubbleChar: '#0b1029', bubbleUser: '#121433', quote: '#f2d184', em: '#bab5d8', warm: '#7da0ff', stripe: '#131a3e',
    }),
    cathedralCrimson: P('Gilded Gothic: Crimson', {
        bg: '#0b0507', surface: '#190b0f', gold: '#d9ae5c', accent2: '#cf3d48', text: '#efe3e1', muted: '#b59a9c',
        bubbleChar: '#150a0d', bubbleUser: '#1c0d11', quote: '#f2cc7e', em: '#c9b2b0', warm: '#e05a4e', stripe: '#2a0f15',
    }),
    stream: P('Neon Stream: Cyan', {
        bg: '#04060c', surface: '#0a101b', gold: '#22e3ff', accent2: '#ff3db8', text: '#e0f6ff', muted: '#8ba6ba',
        bubbleChar: '#07101d', bubbleUser: '#12091b', quote: '#7ff6ff', em: '#c9a8ff', warm: '#ff3db8', stripe: '#0b1a2a',
    }),
    streamToxic: P('Neon Stream: Toxic', {
        bg: '#040805', surface: '#09130c', gold: '#3dff8a', accent2: '#ffe14d', text: '#e2ffe9', muted: '#8fb39a',
        bubbleChar: '#07140b', bubbleUser: '#13140a', quote: '#a6ffc6', em: '#e8f59a', warm: '#ffe14d', stripe: '#0c2414',
    }),
    streamCrimson: P('Neon Stream: Crimson', {
        bg: '#0a0406', surface: '#16090d', gold: '#ff3b5c', accent2: '#ff9a3d', text: '#ffe6ea', muted: '#c0949c',
        bubbleChar: '#16070b', bubbleUser: '#170c07', quote: '#ff8fa3', em: '#ffc08a', warm: '#ff9a3d', stripe: '#2a0b12',
    }),
    arcade: P('Pixel: Night Sky', {
        bg: '#13133a', surface: '#22225c', gold: '#ffd23f', accent2: '#ff5c7a', text: '#f4f1ff', muted: '#b6b2e8',
        bubbleChar: '#262668', bubbleUser: '#1c4668', quote: '#8ee6ff', em: '#ffd8a8', warm: '#ff8a3d', stripe: '#2e2e7a',
    }),
    arcadeDungeon: P('Pixel: Dungeon', {
        bg: '#141210', surface: '#24201c', gold: '#f2a541', accent2: '#6fcf5a', text: '#f2ebdf', muted: '#b3a998',
        bubbleChar: '#2a2520', bubbleUser: '#1f2a1e', quote: '#ffd27d', em: '#cfe0a8', warm: '#e8553a', stripe: '#332d27',
    }),
    artdeco: P('Art Deco: Onyx and Gold', {
        bg: '#090908', surface: '#131210', gold: '#d6b04c', accent2: '#3a9c8e', text: '#efe8d4', muted: '#aaa28b',
        bubbleChar: '#11100e', bubbleUser: '#0e1615', quote: '#f2d47e', em: '#cbc1a6', warm: '#e8c56a', stripe: '#1c1a15',
    }),
    artdecoNavy: P('Art Deco: Midnight Navy', {
        bg: '#08101f', surface: '#0f1a30', gold: '#d8b562', accent2: '#c9d3e6', text: '#eee9dc', muted: '#a3a9b8',
        bubbleChar: '#0d172b', bubbleUser: '#111a2a', quote: '#f0d389', em: '#c4cad8', warm: '#e6c06a', stripe: '#16223a',
    }),
    // 3.10: palettes for any style
    photon: P('Photon (navy, red and gold)', {
        bg: '#0a0f24', surface: '#121a3a', gold: '#f5c542', accent2: '#e2465c', text: '#e8ecf7', muted: '#9ca8ca',
        bubbleChar: '#111936', bubbleUser: '#24152e', quote: '#ffd76a', em: '#b5bfdb', warm: '#ff6b4a', stripe: '#3a1424',
    }),
    nebula: P('Nebula (deep space)', {
        bg: '#070818', surface: '#12122c', gold: '#ff7ab6', accent2: '#ff9a4a', text: '#ece8f6', muted: '#a6a1c4',
        bubbleChar: '#111230', bubbleUser: '#1d1236', quote: '#ffb36b', em: '#bcb6da', warm: '#ff9a4a', stripe: '#2a1240',
    }),
    spaceTime: P('Space Time (cute space)', {
        bg: '#24225a', surface: '#2e2b6e', gold: '#ffcf3f', accent2: '#5bc6f2', text: '#f2f1ff', muted: '#b6b3e2',
        bubbleChar: '#2b2867', bubbleUser: '#353283', quote: '#86d9ff', em: '#c8c5ee', warm: '#f07a52', stripe: '#3b3790',
    }),
    woods: P('Fantasy Woods', {
        bg: '#0b120d', surface: '#142019', gold: '#c9a85a', accent2: '#7fc28a', text: '#dfe8dc', muted: '#94a894',
        bubbleChar: '#122019', bubbleUser: '#1b2618', quote: '#b8e08f', em: '#aabaa7', warm: '#e0a050', stripe: '#1d3322',
        parch: '#e4dcc4', ink: '#1f2a1c', inkQuote: '#2f5a24', inkEm: '#5a4a24', rule: '#8a7a3a', waxChar: '#2f5a24', waxUser: '#6b3a1c',
    }),
    grimoire: P('Grimoire (dark leather)', {
        bg: '#0b0807', stripe: '#2b1710', stripeA: .72, gold: '#c8923a', accent2: '#c56a48', text: '#e8dcc8',
        parch: '#e6d3ad', ink: '#2a1b12', inkQuote: '#6e1f14', inkEm: '#4a3a1a', rule: '#8a5a24', waxChar: '#5a1a12', waxUser: '#2e3a5a',
    }),
    library: P('Asgard Library', {
        bg: '#0d0a07', stripe: '#2a1d0e', stripeA: .7, gold: '#e0b252', accent2: '#8db2de', text: '#ece2cf',
        parch: '#efe2c2', ink: '#2a2014', inkQuote: '#24456e', inkEm: '#5e4520', rule: '#a88334', waxChar: '#6b4a12', waxUser: '#24456e',
    }),
};
// 3.11: Yggdrasil's own palettes, named and grouped like the brought-in ones: "Family: Colourway"
// (only the names shown change; the ids themes keep stay the same)
for (const [id, group, name] of [
    ['emerald', 'Gilded', 'Gilded: Emerald'], ['gilded', 'Gilded', 'Gilded: Crimson'], ['frost', 'Gilded', 'Gilded: Azure'],
    ['moonlit', 'Moonlit', 'Moonlit'],
    ['tavern', 'Tavern', 'Tavern: Rose'],
    ['halcyon', 'Holographic', 'Holographic: Arc Blue'], ['halcyonIce', 'Holographic', 'Holographic: Ice Cyan'], ['halcyonGraphite', 'Holographic', 'Holographic: Graphite'],
    ['glass', 'Glass', 'Glass: Clear'], ['glassRose', 'Glass', 'Glass: Rose Quartz'], ['glassSmoke', 'Glass', 'Glass: Smoke'],
    ['ink', 'Ink', 'Ink: Paper'], ['inkSepia', 'Ink', 'Ink: Sepia'], ['inkNight', 'Ink', 'Ink: Night'],
    ['tva', 'Control Panel', 'Control Panel: Orange'],
    ['amber', 'Amber Terminal', 'Amber Terminal'],
    ['mystic', 'Mystic', 'Mystic: Sorcerer Gold'],
    ['quest', 'Fantasy Quest', 'Fantasy Quest: Night Forest'], ['woods', 'Fantasy Quest', 'Fantasy Quest: Woods'],
    ['cathedral', 'Gilded Gothic', 'Gilded Gothic: Midnight'], ['cathedralCrimson', 'Gilded Gothic', 'Gilded Gothic: Crimson'],
    ['stream', 'Neon Stream', 'Neon Stream: Cyan'], ['streamToxic', 'Neon Stream', 'Neon Stream: Toxic'], ['streamCrimson', 'Neon Stream', 'Neon Stream: Crimson'],
    ['arcade', 'Pixel', 'Pixel: Night Sky'], ['arcadeDungeon', 'Pixel', 'Pixel: Dungeon'],
    ['artdeco', 'Art Deco', 'Art Deco: Onyx and Gold'], ['artdecoNavy', 'Art Deco', 'Art Deco: Midnight Navy'],
    ['tome', 'Library', 'Library: Indigo and Gold'],
    ['photon', 'Extras', 'Extras: Photon'], ['nebula', 'Extras', 'Extras: Nebula'], ['spaceTime', 'Extras', 'Extras: Space Time'],
    ['grimoire', 'Extras', 'Extras: Dark Leather'], ['library', 'Extras', 'Extras: Asgard Library'],
]) Object.assign(BUILTIN_PALETTES[id], { group, name });
// 3.11: CharredButter's colourways, grouped by family in the picker
for (const [id, v] of Object.entries(PORT_PALETTES)) BUILTIN_PALETTES[id] ??= P(v.label, v.colors, v.family);

// 3.85: palettes grouped by what they look like, not by the theme they came with
const PAL_GROUPS = {
    Gilded: 'Gold leaf', Moonlit: 'Soft night', Tavern: 'Charcoal', Holographic: 'Cool tech', Glass: 'Frosted', Ink: 'Ink and paper',
    'Control Panel': 'Console', 'Amber Terminal': 'Screen glow', Mystic: 'Deep jewel', 'Fantasy Quest': 'Storybook', Library: 'Bookish',
    'Gilded Gothic': 'Gothic', 'Neon Stream': 'Neon', 'Art Deco': 'Deco', Comic: 'Bright print', Cyberdeck: 'Neon terminal',
    Aphelion: 'Deep space', Grimoire: 'Pigments', Thornfield: 'Wine and gilt', Mosaic: 'Gemstones', Journal: 'Notebook ink', Typewriter: 'Typed page',
};
const PAL_NAMES = { moonlit: 'Grey and gold', thornfield: 'Wine and gilt', typewriter: 'Typed page', amber: 'Amber', library: 'Old Library' };
for (const [id, v] of Object.entries(BUILTIN_PALETTES)) {
    const g = PAL_GROUPS[v.group];
    if (!g && !PAL_NAMES[id]) continue;
    const tail = PAL_NAMES[id] || String(v.name).replace(/^[^:]*:\s*/, '');
    v.group = g || v.group;
    v.name = tail === v.group ? tail : `${v.group}: ${tail}`;
}

// --------------------------------------------------------------- font sets ---
export const FONT_CSS = {
    book: 'https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Lora:ital,wght@0,400;0,500;1,400;1,500&display=swap',
    noto: 'https://fonts.googleapis.com/css2?family=Noto+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Noto+Serif:ital,wght@0,400;1,400&display=swap',
    inter: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
    readout: 'https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=Inter:ital,wght@0,400;0,500;0,600;1,400;1,500&family=JetBrains+Mono:wght@400;500&display=swap',
    manuscript: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap',
    editorial: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Source+Serif+4:ital,wght@0,400;0,600;1,400&family=Source+Sans+3:wght@400;500;600&display=swap',
    typewriter: 'https://fonts.googleapis.com/css2?family=Special+Elite&family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Sans:wght@400;500;600&display=swap',
    storybook: 'https://fonts.googleapis.com/css2?family=Alegreya+SC:wght@500;700&family=Alegreya:ital,wght@0,400;0,500;1,400&family=Alegreya+Sans:wght@400;500&display=swap',
    gothic: 'https://fonts.googleapis.com/css2?family=UnifrakturMaguntia&family=Crimson+Pro:ital,wght@0,400;0,500;1,400&display=swap',
    starship: 'https://fonts.googleapis.com/css2?family=Orbitron:wght@500;600;700&family=Exo+2:ital,wght@0,400;0,500;0,600;1,400&display=swap',
    grotesk: 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap',
    journal: 'https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Kalam:wght@400;700&family=Nunito:wght@400;600&display=swap',
    rounded: 'https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,400;0,600;0,700;1,400&display=swap',
    soft: 'https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&family=Figtree:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap',
    // 3.10
    bureau: 'https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap',
    terminal: 'https://fonts.googleapis.com/css2?family=VT323&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap',
    arcane: 'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap',
    // 3.59
    cathedral: 'https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&family=Cinzel:wght@500;600&family=Crimson+Pro:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap',
    stream: 'https://fonts.googleapis.com/css2?family=Chakra+Petch:ital,wght@0,500;0,600;0,700;1,500&family=Exo+2:ital,wght@0,400;0,500;0,600;1,400&display=swap',
    arcade: 'https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Pixelify+Sans:wght@400;500;600;700&display=swap',
    artdeco: 'https://fonts.googleapis.com/css2?family=Limelight&family=Josefin+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap',
    tome: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Inter:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap',
    quest: 'https://fonts.googleapis.com/css2?family=Spectral:ital,wght@0,500;0,600;0,700;1,500&family=Nunito:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap',
};
const F = (name, fontCss, headingFont, chatFont, uiFont) => ({ name, builtin: true, fontCss, headingFont, chatFont, uiFont });
export const BUILTIN_FONT_SETS = {
    book: F('Book: Cinzel and Lora', FONT_CSS.book, '"Cinzel", "Trajan Pro", Georgia, serif', '"Lora", Georgia, serif', ''),
    noto: F('Noto', FONT_CSS.noto, '"Noto Sans", system-ui, sans-serif', '"Noto Sans", system-ui, sans-serif', '"Noto Sans", system-ui, sans-serif'),
    inter: F('Inter', FONT_CSS.inter, '"Inter", system-ui, sans-serif', '"Inter", system-ui, sans-serif', '"Inter", system-ui, sans-serif'),
    readout: F('Readout: Rajdhani and Inter', FONT_CSS.readout, '"Rajdhani", "Segoe UI", system-ui, sans-serif', '"Inter", system-ui, sans-serif', '"Inter", system-ui, sans-serif'),
    soft: F('Soft: Outfit and Figtree', FONT_CSS.soft, '"Outfit", system-ui, sans-serif', '"Figtree", system-ui, sans-serif', '"Figtree", system-ui, sans-serif'),
    // 3.6: more sets, for any finish
    manuscript: F('Manuscript: Cormorant Garamond and EB Garamond', FONT_CSS.manuscript, '"Cormorant Garamond", Garamond, Georgia, serif', '"EB Garamond", Garamond, Georgia, serif', ''),
    editorial: F('Editorial: Playfair Display and Source Serif', FONT_CSS.editorial, '"Playfair Display", Georgia, serif', '"Source Serif 4", Georgia, serif', '"Source Sans 3", system-ui, sans-serif'),
    typewriter: F('Typewriter: Special Elite and Courier Prime', FONT_CSS.typewriter, '"Special Elite", "Courier New", monospace', '"Courier Prime", "Courier New", monospace', '"IBM Plex Sans", system-ui, sans-serif'),
    storybook: F('Storybook: Alegreya SC and Alegreya', FONT_CSS.storybook, '"Alegreya SC", Georgia, serif', '"Alegreya", Georgia, serif', '"Alegreya Sans", system-ui, sans-serif'),
    gothic: F('Gothic: UnifrakturMaguntia and Crimson Pro', FONT_CSS.gothic, '"UnifrakturMaguntia", "Old English Text MT", serif', '"Crimson Pro", Georgia, serif', ''),
    starship: F('Starship: Orbitron and Exo 2', FONT_CSS.starship, '"Orbitron", "Segoe UI", sans-serif', '"Exo 2", system-ui, sans-serif', '"Exo 2", system-ui, sans-serif'),
    grotesk: F('Grotesk: Space Grotesk and IBM Plex Sans', FONT_CSS.grotesk, '"Space Grotesk", system-ui, sans-serif', '"IBM Plex Sans", system-ui, sans-serif', '"IBM Plex Sans", system-ui, sans-serif'),
    journal: F('Journal: Caveat and Kalam', FONT_CSS.journal, '"Caveat", "Segoe Print", cursive', '"Kalam", "Segoe Print", cursive', '"Nunito", system-ui, sans-serif'),
    rounded: F('Rounded: Nunito', FONT_CSS.rounded, '"Nunito", system-ui, sans-serif', '"Nunito", system-ui, sans-serif', '"Nunito", system-ui, sans-serif'),
    // 3.10: the new styles' own sets
    bureau: F('Bureau: Space Mono and IBM Plex Sans', FONT_CSS.bureau, '"Space Mono", "Courier New", monospace', '"IBM Plex Sans", system-ui, sans-serif', '"IBM Plex Sans", system-ui, sans-serif'),
    terminal: F('Terminal: VT323 and IBM Plex Sans', FONT_CSS.terminal, '"VT323", "Courier New", monospace', '"IBM Plex Sans", system-ui, sans-serif', '"IBM Plex Sans", system-ui, sans-serif'),
    arcane: F('Arcane: Cinzel and EB Garamond', FONT_CSS.arcane, '"Cinzel", "Trajan Pro", Georgia, serif', '"EB Garamond", Garamond, Georgia, serif', ''),
    quest: F('Quest: Spectral and Nunito', FONT_CSS.quest, '"Spectral", Georgia, serif', '"Nunito", system-ui, sans-serif', '"Nunito", system-ui, sans-serif'),
    // 3.59
    cathedral: F('Cathedral: Cinzel Decorative and Crimson Pro', FONT_CSS.cathedral, '"Cinzel Decorative", "Cinzel", Georgia, serif', '"Crimson Pro", Georgia, serif', '"Cinzel", Georgia, serif'),
    stream: F('Stream: Chakra Petch and Exo 2', FONT_CSS.stream, '"Chakra Petch", "Segoe UI", sans-serif', '"Exo 2", system-ui, sans-serif', '"Chakra Petch", system-ui, sans-serif'),
    arcade: F('Arcade: Press Start 2P and Pixelify Sans', FONT_CSS.arcade, '"Press Start 2P", "Courier New", monospace', '"Pixelify Sans", system-ui, sans-serif', '"Pixelify Sans", system-ui, sans-serif'),
    artdeco: F('Deco: Limelight and Josefin Sans', FONT_CSS.artdeco, '"Limelight", Georgia, serif', '"Josefin Sans", system-ui, sans-serif', '"Josefin Sans", system-ui, sans-serif'),
    tome: F('Library: Cormorant Garamond and Inter', FONT_CSS.tome, '"Cormorant Garamond", Garamond, Georgia, serif', '"Inter", system-ui, sans-serif', '"Inter", system-ui, sans-serif'),
};// 3.11: the brought-in themes' fonts
for (const [id, [name, css, head, chat, ui]] of Object.entries(PORT_FONT_SETS)) BUILTIN_FONT_SETS[id] ??= F(name, css, head, chat, ui);
// 3.85: font sets called by their feel and their fonts, not by the theme they came with
const FONT_NAMES = {
    arcane: 'Engraved', quest: 'Fantasy', cathedral: 'Gothic capitals', stream: 'Techno', arcade: 'Pixel', tome: 'Elegant serif',
    comic: 'Comic lettering', cyberdeck: 'Techno mono', aphelion: 'Wide sci-fi', grimoire: 'Spellbook', thornfield: 'Swash capitals', mosaic: 'Medieval',
    reverie: 'Gentle serif', catppuccin: 'Friendly rounded',
};
for (const [id, word] of Object.entries(FONT_NAMES)) if (BUILTIN_FONT_SETS[id]) BUILTIN_FONT_SETS[id].name = String(BUILTIN_FONT_SETS[id].name).replace(/^[^:]*:/, word + ':');

export const FONT_SET_KEYS = ['fontCss', 'headingFont', 'chatFont', 'uiFont'];
// the font set each original look used
export const LOOK_FONT_SET = { asgard: 'book', moonlit: 'noto', tavern: 'inter', halcyon: 'readout', glass: 'soft', ink: 'editorial', tva: 'bureau', amber: 'terminal', mystic: 'arcane', quest: 'quest', cathedral: 'cathedral', stream: 'stream', arcade: 'arcade', artdeco: 'artdeco', tome: 'tome', ...Object.fromEntries(PORT_LOOKS.map(id => [id, id])) };
