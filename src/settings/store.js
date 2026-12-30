// Settings access. Everything lives in SillyTavern's extensionSettings under
// MODULE; store() fills keys added in later versions so older saves keep working.

import { isPhone } from './device.js';
import { ICON_DEFAULTS, migrateMeta, VERSION, THINK_DEFAULTS, THINK_PRESETS, CORNER_DEFAULT, IFACE_DEFAULTS, UI_DEFAULTS, BREAK_DEFAULTS, BUILTIN_IDS, CHAT_DEFAULTS, GLASS_DEFAULTS, META_DEFAULTS, TRACKER_DEFAULTS, DEFAULTS, DEFAULT_PROFILES, LAYOUT_DEFAULTS, MODULE, NAME_DEFAULTS, OLD_GOLDS, OWN_LOOKS, SEAL_DEFAULTS, SPEAKER_DEFAULTS, SPEECH_DEFAULTS, isModern, FONT_DEFAULTS } from './defaults.js';
import { ctx } from '../st.js';
import { AV_DEFAULTS, migrateAv } from './avatar.js';
import { BOX_DEFAULTS, migrateBox } from './box.js';
import { migrateNames, migrateNames3 } from './names.js';
import { migrateComp } from './comp.js';
import { migratePan } from './pan.js';
import { BREAK_SHAPES } from '../theme/text.js';
import { migrateBar } from './bar.js';
import { migrateCtl } from './ctl.js';
import { migrateSwc } from './swc.js';
import { migrateOnbox } from './onbox.js';
import { migratePcard, migrateLore } from './pcard.js';
import { isFamily } from './registry.js';
import { syncAllPicks } from './picks.js';   // 3.80
const isFamilyAvatar = d => isFamily('avatar', d);
/** 3.53, once per theme: Avatar → Size (shared by every theme) and Size in pixels (per theme) became one row,
 *  so a size other than the old default moves into a picture or letter with no size of its own; and a
 *  theme that picked a style's frame keeps the frame's own shape (a shape of your own can now go inside) */
export function migrate353(p, layout) {
    if (!p || p.v353frame) return p;
    p.v353frame = true;
    p.chat ??= {};
    const old = Number(layout?.avatarSize);
    if (old && old !== 48 && ['picture', 'letter'].includes(p.chat.avatar) && !(Number(p.chat.avPx) >= 16)) p.chat.avPx = old;
    const d = p.pieces?.avatar;
    if (d && !['look', 'ygg', 'none'].includes(d) && p.chat.avatar !== 'own' && isFamilyAvatar(d)) p.chat.shape = 'own';
    return p;
}
import { okColor } from '../util/sanitize.js';
import { BUILTIN_FONT_SETS, BUILTIN_PALETTES, FONT_SET_KEYS, LOOK_FONT_SET, PALETTE_KEYS, completePalette, finishAvatar } from './pieces.js';

const avatarFor = c => c.avatar || 'picture';
// the large radius each style gave the tall card before 3.7.1 (RADII in theme/vars.js)
const OLD_TALL_RADIUS = { asgard: 0, moonlit: 14, tavern: 12, halcyon: 4, glass: 16, ink: 4 };

// 3.8: one built-in theme per style. The colour variations that were themes of
// their own become palettes only. In each family the theme in use (or else the
// first one) stays, under the family's new id and name; the others are removed.
// Anything they had that a palette or font set doesn't already hold is saved
// as one of your own palettes or font sets first, so no colours or fonts are lost.
const FAMILIES = {
    gilded: { ids: ['emerald', 'gilded', 'frost'], name: 'Gilded', old: ['Emerald Scroll', 'Gilded Throne', 'Frost and Silver', 'Frost and Gold'] },
    halcyon: { ids: ['halcyon', 'halcyonIce', 'halcyonGraphite'], name: 'Holographic', old: ['Halcyon: Arc Blue', 'Halcyon: Ice Cyan', 'Halcyon: Graphite', 'Halcyon'] },
    glass: { ids: ['glass', 'glassRose', 'glassSmoke'], name: 'Glass', old: ['Glass: Clear', 'Glass: Rose Quartz', 'Glass: Smoke'] },
    ink: { ids: ['ink', 'inkSepia', 'inkNight'], name: 'Ink', old: ['Ink: Paper', 'Ink: Sepia', 'Ink: Night'] },
};
const lc = v => String(v ?? '').toLowerCase();
function keepPieces(s, id, p) {
    const pal = BUILTIN_PALETTES[p.palette] || s.palettes[p.palette];
    const want = pal ? completePalette(pal.colors) : null;
    if (p.colors && (!want || PALETTE_KEYS.some(k => lc(p.colors[k]) !== lc(want[k])))) {
        s.palettes['v38-' + id] = { name: `${p.name} colours`.slice(0, 40), colors: structuredClone(p.colors) };
    }
    const set = BUILTIN_FONT_SETS[p.fontSet] || s.fontSets[p.fontSet];
    if (p.urls && (!set || FONT_SET_KEYS.some(k => (p.urls[k] || '') !== (set[k] || '')))) {
        s.fontSets['v38-' + id] = { name: `${p.name} fonts`.slice(0, 40), ...Object.fromEntries(FONT_SET_KEYS.map(k => [k, p.urls[k] || ''])) };
    }
}
export function migrate38(s) {
    s.palettes ??= {}; s.fontSets ??= {};
    for (const [keep, fam] of Object.entries(FAMILIES)) {
        const present = fam.ids.filter(id => s.profiles[id]?.builtin);
        if (!present.length) continue;
        const from = present.includes(s.active) ? s.active : present[0];
        const t = s.profiles[from];
        for (const id of present) {
            if (id === from) continue;
            keepPieces(s, id, s.profiles[id]);
            delete s.profiles[id];
        }
        if (from !== keep) { delete s.profiles[from]; s.profiles[keep] = t; }
        if (fam.ids.includes(s.active)) s.active = keep;
        if (fam.old.includes(t.name)) t.name = fam.name;
    }
    // the six built-ins first, in their usual order, then your own themes
    const order = [...BUILTIN_IDS.filter(id => s.profiles[id]), ...Object.keys(s.profiles).filter(id => !BUILTIN_IDS.includes(id))];
    s.profiles = Object.fromEntries(order.map(id => [id, s.profiles[id]]));
    s.v38 = true;
}

// 3.21: every colour moved to the Colours tab. The dialogue and actions colours
// under "Dialogue, actions and thoughts" become the palette's Dialogue and
// Italics; name colours now work without "Custom name style", so ones that
// were set while it was off (and never showed) are cleared.
// 3.22.1: Tall card merged into Portrait. A tall card becomes a portrait that
// shows the full-size art, with its rounding as the nearest Portrait corners.
export function migrate3221(s) {
    const shared = Number(s.layout?.avatarW) || 175;   // the portrait width was one for every theme
    for (const p of Object.values(s.profiles || {})) {
        const c = p.chat;
        if (!c) continue;
        if (!Number(c.portraitW)) c.portraitW = c.avatar === 'tall' ? Number(c.rippleW) || 160 : shared;
        if (c.avatar !== 'tall') continue;
        c.avatar = 'portrait';
        c.portraitArt = true;
        if (!c.avCorners || c.avCorners === 'look') {
            const r = Number(c.avRadius ?? 12);
            c.avCorners = r <= 2 ? 'look' : r <= 9 ? 'soft' : r <= 20 ? 'round' : 'pill';
        }
    }
    s.v3221 = true;
}

export function migrate321(s) {
    for (const p of Object.values(s.profiles || {})) {
        const sp = p.speech, n = p.names;
        if (sp && p.colors) {
            if (sp.on && okColor(sp.qColor)) p.colors.quote = sp.qColor;
            if (sp.on && okColor(sp.aColor)) p.colors.em = sp.aColor;
            sp.qColor = ''; sp.aColor = '';
        }
        if (n && !n.on) { n.charColor = ''; n.userColor = ''; }
    }
    s.v321 = true;
}

/** 3.72, once: the starter themes (copies of the styles, kept under the styles' own ids) leave the theme
 *  list; the styles are where those choices live now. A starter that is showing (on the computer or on
 *  phones) or locked stays, as a theme of your own. Their saved copies are dropped from the saved-themes
 *  file at start-up (s.dropSaved, see saved.js), so the file can't bring them back. */
export function retireStarters(s) {
    const keep = new Set([s.active, s.phoneTheme].filter(Boolean));
    const gone = [];
    for (const id of BUILTIN_IDS) {
        const p = s.profiles[id];
        if (!p) continue;
        if (keep.has(id) || p.locked) {
            p.builtin = false;
            if (p.name === DEFAULT_PROFILES[id]?.name) p.name = `${p.name} (mine)`.slice(0, 40);
            continue;
        }
        delete s.profiles[id];
        if (s.locks) delete s.locks[id];
        gone.push(id);
    }
    if (gone.length) s.dropSaved = [...new Set([...(s.dropSaved || []), ...gone])];
    delete s.seenBuiltins;
    s.v372 = true;
}

export function migrate(s) {
    s.profiles ??= structuredClone(DEFAULTS.profiles);
    s.palettes ??= {};
    s.fontSets ??= {};
    if (!s.v38) migrate38(s);
    if (!s.v321) migrate321(s);
    if (!s.v3221) migrate3221(s);
    s.tidyMenus ??= true;
    s.letters ??= {};         // your own letter per speaker for letter avatars, e.g. { 'avatar:Loki.png': 'L' }
    s.charPieces ??= {};      // 3.18: pieces for one character or persona, by name: { Loki: { avatar: 'thornfield' } }
    s.speakerColors ??= {};   // your own colour per avatar, e.g. { 'avatar:Loki.png': '#7a3' }
    // your own saved styles for each part: { id: { name, preset } }
    s.avStyles ??= {};        // 3.39: avatar
    s.boxStyles ??= {};       // 3.40: message box
    s.nameStyles ??= {};      // 3.41: names
    s.compStyles ??= {};      // 3.42: typing box
    s.panStyles ??= {};       // 3.43: panels
    s.barStyles ??= {};       // 3.44: page, rail and menus
    if (!s.v372) retireStarters(s);
    if (!Object.keys(s.profiles).length) s.profiles = structuredClone(DEFAULTS.profiles);
    if (!s.profiles[s.active]) s.active = Object.keys(s.profiles)[0];
    s.palettes ??= {};
    s.fontSets ??= {};
    // 3.0: phone and interface settings stay put whichever theme shows (taken from the theme in use)
    if (!s.ui) {
        const cur = s.profiles[s.active] || {};
        s.ui = {
            ...structuredClone(UI_DEFAULTS),
            phone: { ...UI_DEFAULTS.phone, ...(cur.phone || {}) },
            noAnim: !!cur.glass?.noAnim, noSpinners: cur.glass?.noSpinners !== false, compactWI: !!cur.glass?.compactWI,
            favSymbol: cur.chat?.favSymbol || '', favPulse: cur.chat?.favPulse !== false,
        };
    }
    // 3.12: motion and glow moved from each theme to here; a theme that had it off makes it Still
    const hadMotion = !!s.ui.motion;
    s.ui = { ...structuredClone(UI_DEFAULTS), ...s.ui, phone: { ...UI_DEFAULTS.phone, ...(s.ui.phone || {}) }, library: { ...UI_DEFAULTS.library, ...(s.ui.library || {}) }, icons: { ...ICON_DEFAULTS, ...UI_DEFAULTS.icons, ...(s.ui.icons || {}) }, splash: { ...UI_DEFAULTS.splash, ...(s.ui.splash || {}) } };
    migrateLore(s);   // 3.74: Lore used, the same for every theme
    s.ui.auto = { ...UI_DEFAULTS.auto, ...(s.ui.auto || {}) };   // 3.75
    s.ui.band = { ...UI_DEFAULTS.band, ...(s.ui.band || {}) };   // 3.78
    s.ui.wsp = { ...UI_DEFAULTS.wsp, ...(s.ui.wsp || {}), per: { ...UI_DEFAULTS.wsp.per, ...(s.ui.wsp?.per || {}) } };   // 3.77
    s.ui.pins = { chats: {}, who: {}, ...(s.ui.pins || {}) };   // 3.75: themes pinned to a chat, a character or a group
    for (const k of ['motion', 'phoneMotion']) s.ui[k] = { ...structuredClone(UI_DEFAULTS[k]), ...s.ui[k], move: { ...(s.ui[k].move || {}) }, glow: { ...(s.ui[k].glow || {}) } };
    if (!hadMotion && s.profiles?.[s.active]?.fx === false) s.ui.motion.level = 'still';
    // 3.23: phones draw no blur by default (the other lighter-drawing switches are new, so they start on by themselves)
    if (!s.v323) { s.ui.phoneMotion.noBlur = true; s.v323 = true; }
    delete s.ui.panelAll;   // 3.32: Show everything is gone
    // 3.0: themes are switched by hand, no longer per character or chat
    delete s.assign;
    for (const id of Object.keys(s.profiles)) {
        const p = s.profiles[id];
        p.look ??= 'asgard';
        // 3.0: a theme names the palette and font set it started from
        p.palette ??= p.builtin && BUILTIN_PALETTES[id] ? id : '';
        p.fontSet ??= LOOK_FONT_SET[p.look] || 'book';
        delete p.looks;   // colours kept per look: a palette now works with every finish
        const base = DEFAULT_PROFILES[isModern(p.look) ? p.look : 'gilded'];
        // fill gaps from the original palette of the theme's finish (its own keys only), then work out the rest
        const raw = (BUILTIN_PALETTES[isModern(p.look) ? p.look : 'emerald'] || BUILTIN_PALETTES[p.palette] || BUILTIN_PALETTES.emerald).colors;
        p.colors = completePalette({ ...raw, ...(p.colors || {}) });
        p.urls = { ...base.urls, ...(p.urls || {}) };
        p.vars ??= ''; p.css ??= '';
        p.ornate ??= !isModern(p.look); p.bars ??= !isModern(p.look);
        p.fx ??= true;   // Halcyon: glow and motion
        p.torn ??= true; // parchment: torn top and bottom edges (3.46: now Box → Paper edge)
        if (p.torn === false && (!p.chat?.mesEdge || p.chat.mesEdge === 'look')) { p.chat ??= {}; p.chat.mesEdge = 'none'; }
        p.torn = true;
        p.seals = { ...SEAL_DEFAULTS, ...(p.seals || {}) };
        p.names = { ...NAME_DEFAULTS, ...(p.names || {}) };
        p.fonts = { ...FONT_DEFAULTS, ...(p.fonts || {}) };
        // 2.11-2.13 stored sizes as percentages
        for (const k of ['headSize', 'uiSize']) if (typeof p.fonts[k] === 'number') p.fonts[k] = p.fonts[k] === 100 ? '' : +(p.fonts[k] / 100).toFixed(2) + 'em';
        p.breaks = { ...BREAK_DEFAULTS, ...(p.breaks || {}) };
        // 3.48: the scene-break shapes (single line, double, faded, with an ornament…) became rows
        // 3.48: the thinking designs (Quiet, Box, Hidden, Carbon copy, Orbit, Terminal) became rows
        p.chat ??= {};
        if (THINK_PRESETS[p.chat.thinking]) { p.think = { ...THINK_DEFAULTS, ...THINK_PRESETS[p.chat.thinking] }; p.chat.thinking = 'values'; }
        p.think = { ...THINK_DEFAULTS, ...(p.think || {}) };
        if (BREAK_SHAPES[p.breaks.style]) { Object.assign(p.breaks, { line: 'solid', fade: false, orn: 'none' }, BREAK_SHAPES[p.breaks.style]); p.breaks.style = 'values'; }
        // 3.12: pieces; 'look' takes the style's own (src/settings/registry.js)
        p.pieces = { layout: 'look', text: 'look', avatar: 'look', avhover: 'look', mshover: 'look', names: 'look', avtreat: 'look', around: 'look', ...(p.pieces || {}) };
        p.speech = { ...SPEECH_DEFAULTS, ...(p.speech || {}) };
        p.speakers = { ...SPEAKER_DEFAULTS, ...(p.speakers || {}) };
        // 3.7: the avatar is no longer part of the style: write in what the style gave, once
        if (!p.chat?.v37) {
            const c0 = { ...(p.chat || {}) };
            // layouts from before 3.3 name their avatar in the old style key
            const lay = { portrait: 'portrait', cards: 'picture', bubbles: 'picture', hush: 'none', ripple: 'tall' }[c0.style];
            if (lay && (!c0.avatar || c0.avatar === 'look')) c0.avatar = lay;
            if (c0.avatar === 'ripple') c0.avatar = 'tall';
            p.chat = { ...c0, ...finishAvatar(c0, p.look, p.ornate ?? !isModern(p.look)), v37: true };
        }
        p.chat = { ...CHAT_DEFAULTS, ...(p.chat || {}) };
        // 3.86.3: 3.86.1's "Space above and below the text" becomes the four sides
        if (p.box && Number(p.box.padY) >= 0) {
            const x = Number(p.box.pad) || 0, y = Math.round(Number(p.box.padY));
            if (p.box.padSides?.mode !== 'set') p.box.padSides = { mode: 'set', t: y, r: x, b: y, l: x, link: x === y };
            p.box.padY = -1;
        }
        p.iface = { ...IFACE_DEFAULTS, ...(p.iface || {}) };   // 3.15
        // 3.7.1: the tall card's rounding was the style's; keep what it showed, as its own setting
        if (!p.chat.v371) {
            if (p.chat.avatar === 'tall') p.chat.avRadius = OLD_TALL_RADIUS[p.look] ?? 12;
            p.chat.v371 = true;
        }
        // 3.2: Echo, Whisper and Ripple became avatar settings that work with any layout
        if (['echo', 'whisper'].includes(p.chat.style)) { p.chat.art = p.chat.style; p.chat.style = 'look'; }
        if (p.chat.style === 'ripple') { p.chat.avatar = 'ripple'; p.chat.style = 'look'; }
        // 3.3: the message, the avatar and the banner are separate; old layouts map onto them
        {
            const c = p.chat;
            const lay = { portrait: ['card', 'portrait'], cards: ['card', 'picture'], bubbles: ['bubble', 'picture'], hush: ['flat', 'none'], tide: ['chatapp'], terminal: ['log'] }[c.style];
            if (lay) { c.style = lay[0]; if (lay[1] && c.avatar === 'look') c.avatar = lay[1]; }
            if (c.avatar === 'ripple') c.avatar = 'tall';
            // 3.5: corners on any of the four, the stripe for every avatar
            if (c.mesCorners && c.mesCorners !== 'look' && c.cornerStyle === 'look') c.cornerStyle = c.mesCorners;
            delete c.mesCorners;
            if (c.stripe === true || c.stripe === 'look') c.stripe = avatarFor(c) === 'portrait' ? 'on' : 'off'; else if (c.stripe === false) c.stripe = 'off';
            if (['look', ''].includes(c.avatar)) c.avatar = 'picture';
            if (['look', ''].includes(c.shape)) c.shape = 'circle';
            if (['look', ''].includes(c.avFrame)) c.avFrame = 'none';
            if (!c.v33) { c.artHideUser = !!c.echoHideUser; c.artHideMobile = !!c.echoHideMobile; c.v33 = true; }
            delete c.echoHideUser; delete c.echoHideMobile;
        }
        p.glass = { ...GLASS_DEFAULTS, ...(p.glass || {}) };
        // 3.30: leftovers from when these were per theme (3.0 moved phones, animations and the favourite
        // mark to s.ui; 3.15 the icon set). Only the interface copies are read, so the theme's go.
        delete p.phone;
        for (const k of ['noAnim', 'noSpinners', 'compactWI']) delete p.glass[k];
        for (const k of ['favSymbol', 'favPulse', 'icons']) delete p.chat[k];
        migrateMeta(p);   // 3.30: the message details (3.53: its look as rows)
        // 3.32: one picker per part. 3.31 kept a second choice per part in p.finish; one of Yggdrasil's
        // styles or None there moves into the part's own setting, and only the page, rail and menus stay
        if (!p.v332) {
            const f = p.finish || {}, own = p.look && OWN_LOOKS.includes(p.look);
            p.pieces ??= {}; p.breaks ??= {}; p.iface ??= {};
            const into = { messages: [p.pieces, 'layout'], names: [p.pieces, 'names'], avatar: [p.pieces, 'avatar'], text: [p.pieces, 'text'],
                hr: [p.breaks, 'style'], thinking: [p.chat, 'thinking'], composer: [p.iface, 'composer'], panels: [p.iface, 'panels'] };
            for (const [a, [o, k]] of Object.entries(into)) if (f[a] && f[a] !== 'look' && (f[a] === 'none' || OWN_LOOKS.includes(f[a]))) o[k] = f[a];
            // "Yggdrasil's own" is now the theme's own style (its own theme) or Plain (a brought-in style's)
            for (const k of ['layout', 'names', 'avatar', 'text']) if (p.pieces[k] === 'ygg') p.pieces[k] = own ? 'look' : 'none';
            p.v332 = true;
        }
        p.finish = { chrome: p.finish?.chrome || 'look' };
        // 3.33: corners as four sizes. The old choices (a shape on some corners, another on the rest;
        // Slightly rounded, Rounded, Very rounded) become those sizes in pixels.
        if (!p.v333) {
            const c = p.chat, R = { square: 0, soft: 6, round: 14, pill: 24, angled: 12 }, ids = Object.keys(R);
            if (ids.includes(c.cornerStyle)) {
                const sets = { all: 'tl tr bl br', top: 'tl tr', bottom: 'bl br', left: 'tl bl', right: 'tr br', tl: 'tl', tr: 'tr', bl: 'bl', br: 'br', tlbr: 'tl br', trbl: 'tr bl', notl: 'tr bl br', notr: 'tl bl br', nobl: 'tl tr br', nobr: 'tl tr bl' };
                const pick = (sets[c.cornerWhich] || sets.all).split(' '), other = ids.includes(c.cornerOther) ? c.cornerOther : 'square';
                const shape = k => (pick.includes(k) ? c.cornerStyle : other);
                const cut = ['tl', 'tr', 'br', 'bl'].some(k => shape(k) === 'angled');
                const px = k => (cut ? (shape(k) === 'angled' ? 12 : 0) : R[shape(k)]);
                c.mesCorner = { mode: 'custom', tl: px('tl'), tr: px('tr'), br: px('br'), bl: px('bl'), cut };
                c.mesCorner.link = new Set([px('tl'), px('tr'), px('br'), px('bl')]).size === 1;
            }
            const AV = { soft: 6, round: 14, pill: 26 };
            if (AV[c.avCorners]) { const r = AV[c.avCorners]; c.avCorner = { mode: 'custom', tl: r, tr: r, br: r, bl: r }; }
            else if (c.avCorners === 'messages') c.avCorner = { mode: 'messages' };
            const PN = { square: 0, soft: 6, round: 14 };
            if (p.iface.corners in PN) { const r = PN[p.iface.corners]; p.iface.corner = { mode: 'custom', tl: r, tr: r, br: r, bl: r }; }
            p.v333 = true;
        }
        // 3.39: the avatar as plain values; the old outline, frame and glow (and a style's own ring) become them
        if (!p.av) p.av = migrateAv(p);
        p.av = { ...AV_DEFAULTS, ...p.av };
        if (!p.av.from) p.av.from = p.look || 'asgard';
        // 3.40.1: decorations work with every style now; on the others they were never shown, so start them off
        if (p.decorV !== 1) migrateDecor(p);
        if (p.decor?.v !== 2) migrateDecor2(p);   // 3.84.9
        // 3.41: the names as plain values ("Custom name style" off: the rows take the style's own)
        if (p.names?.v !== 2 && p.names?.v !== 3) p.names = migrateNames(p);
        if (p.names.v === 2) migrateNames3(p);   // 3.76: a brought-in name design's rows take its values
        // 3.42: the typing box as plain values
        if (!p.comp) p.comp = migrateComp(p);
        // 3.43: the panels and their headings as plain values
        if (!p.pan) p.pan = migratePan(p);
        // 3.44: the rail's fill and the icon colours as plain values
        if (!p.bar) p.bar = migrateBar(p);
        migrateCtl(p);   // 3.49: fields and buttons, scrollbars, the typing line
        migrateSwc(p);   // 3.53: the swipe counter
        migrateOnbox(p);   // 3.55: the name tab and corner ornaments
        migratePcard(p, s.ui?.lore?.lore);   // 3.63: the portrait card and Lore used (3.85.1: on or off per theme)
        // 3.40: the message box's border and depth as plain values
        if (!p.box) p.box = migrateBox(p);
        p.box = { ...BOX_DEFAULTS, ...p.box };
        if (!p.box.from) p.box.from = p.look || 'asgard';
        // each theme its own copy (a shared default object would change every theme at once)
        p.chat.mesCorner = { ...CORNER_DEFAULT, ...(p.chat.mesCorner || {}) };
        p.chat.avCorner = { ...CORNER_DEFAULT, ...(p.chat.avCorner || {}) };
        p.iface.corner = { ...CORNER_DEFAULT, ...(p.iface.corner || {}) };
        // a style chosen before the parts existed applies to all three parts
        const tk = p.tracker || {};
        if (!tk.top && ['ledger', 'chips', 'banner'].includes(tk.style)) tk.top = tk.fold = tk.cards = tk.style;
        // before v2 the chips hid their labels and showed icons by themselves; now both are switches
        if (tk.top && !tk.v) {
            tk.icons = tk.top === 'chips';
            tk.labels = tk.top === 'chips' ? !!tk.labels : true;
            tk.v = 2;
        }
        p.tracker = { ...TRACKER_DEFAULTS, ...tk };
        const g = String(p.colors.gold).toLowerCase();
        if (p.builtin && OLD_GOLDS[g]) p.colors.gold = OLD_GOLDS[g];
    }
    // 3.53: one avatar Size row, and "The frame's own" shape (migrate353, also run on saved copies)
    for (const p of Object.values(s.profiles)) migrate353(p, s.layout);
    // 3.50: a locked theme keeps a copy of how it was locked (s.locks[id] = { v, p }). After an update
    // the theme was just brought up to date, so the copy is taken again; otherwise it stays as it is
    s.locks ??= {};
    for (const id of Object.keys(s.locks)) if (!s.profiles[id]?.locked) delete s.locks[id];
    for (const [id, p] of Object.entries(s.profiles)) {
        if (p.locked && s.locks[id]?.v !== VERSION) s.locks[id] = { v: VERSION, p: structuredClone(p) };
    }
}

/** 3.40.1: decorations work with every style; on the others they were never shown, so they start off */
export function migrateDecor(p) {
    if (isModern(p.look || 'asgard') && !Object.values(p.finish || {}).includes('asgard') && !Object.values(p.pieces || {}).includes('asgard')) {
        p.ornate = false; p.bars = false; p.seals = { ...(p.seals || {}), show: false };
    }
    p.decorV = 1;
}

/** 3.84.9: "Ornate details" and "Ornate chat bars" are split up: the filigree corners are a Corner ornament,
 *  the fleurons a Names option, the chat bars a Typing box option; "Ornate details" (p.ornate) stays only as
 *  Parchment's own gilding (its parts, rail and menus) */
export function migrateDecor2(p) {
    const orn = p.ornate !== false;
    p.decor = { ...(p.decor || {}), v: 2, fleurons: p.decor?.fleurons ?? orn };
    p.onbox ??= {};
    if (orn && (!p.onbox.orn || p.onbox.orn === 'none')) p.onbox.orn = 'filigree';
    p.bars = orn && p.bars !== false;
}
export function store() {
    const { extensionSettings } = ctx();
    if (!extensionSettings[MODULE]) extensionSettings[MODULE] = structuredClone(DEFAULTS);
    const s = extensionSettings[MODULE];
    if (!s.__migrated) { migrate(s); Object.defineProperty(s, '__migrated', { value: true, enumerable: false }); syncAllPicks(s); }   // 3.80: picks need store() working, so after migrate
    if (!s.profiles[s.active]) s.active = Object.keys(s.profiles)[0];
    if (s.phoneTheme && !s.profiles[s.phoneTheme]) s.phoneTheme = '';
    return s;
}
// Re-run the fill-in after a profile is added from outside (import, restore).
export function remigrate() { const s = store(); migrate(s); syncAllPicks(s); return s; }

// ------------------------------------------------------ the theme showing ---
// (3.0: one theme everywhere, switched by hand)
// 3.24: phones can show a theme of their own (s.phoneTheme, '' = the same one). Everything that
// reads or edits "the theme" goes through these two, so on a phone the panel edits the phone's theme.
// 3.75: and which shows can depend on the chat. In order: a theme pinned to this chat, one pinned to its
// character (or group), the phone's own theme, automatic light and dark, then the chosen one.
/** The keys the pins are kept under: the chat's file name, and "c:<avatar file>" or "g:<group id>". */
export function pinKeys() {
    const c = ctx();
    let chat = '';
    try { chat = c.getCurrentChatId?.() || ''; } catch { /* no chat */ }
    const ch = c.characterId != null && c.characterId !== '' ? c.characters?.[c.characterId] : null;
    const who = c.groupId ? 'g:' + c.groupId : ch?.avatar ? 'c:' + ch.avatar : '';
    return { chat, who, group: !!c.groupId, name: c.groupId ? (c.groups?.find(g => g.id === c.groupId)?.name || 'this group') : (ch?.name || '') };
}
/** Why a theme is showing: 'chat' | 'who' | 'phone' | 'auto' | 'chosen', with its id.
 *  Worked out once per task: active() is read very often, and getContext() builds a large object. */
let shownMemo = null;
/** Call after changing which theme shows (a pin, the chosen theme, automatic light and dark). */
export function forgetShowing() { shownMemo = null; }
export function showing() {
    if (shownMemo) return shownMemo;
    shownMemo = work();
    if (typeof queueMicrotask === 'function') queueMicrotask(() => { shownMemo = null; }); else shownMemo = null;
    return shownMemo ?? work();
}
function work() {
    const s = store(), pins = s.ui?.pins, k = pinKeys();
    const has = id => !!(id && s.profiles[id]);
    if (k.chat && has(pins?.chats?.[k.chat])) return { why: 'chat', id: pins.chats[k.chat] };
    if (k.who && has(pins?.who?.[k.who])) return { why: 'who', id: pins.who[k.who] };
    if (isPhone() && has(s.phoneTheme)) return { why: 'phone', id: s.phoneTheme };
    const a = s.ui?.auto;
    if (a && a.mode !== 'off') {
        const slot = isDark(a) ? 'dark' : 'light';
        if (has(a[slot])) return { why: 'auto', slot, id: a[slot] };
    }
    return { why: 'chosen', id: s.active };
}
let darkMq = null;
/** Automatic light and dark: is it the dark part now? (the device's own setting, or the clock) */
export function isDark(a = store().ui?.auto) {
    if (a?.mode === 'system') { darkMq ??= typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null; return !!darkMq?.matches; }
    const mins = t => { const [h, m] = String(t || '').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
    const d = new Date(), now = d.getHours() * 60 + d.getMinutes(), l = mins(a?.lightAt ?? '07:00'), k = mins(a?.darkAt ?? '19:00');
    return l < k ? (now < l || now >= k) : (now >= k && now < l);
}
export const effectiveId = () => showing().id;
export const active = () => store().profiles[effectiveId()];
/** Interface settings shared by every theme. */
export const ui = () => store().ui;

// ------------------------------------------------------- shared sections ---
export function layout() {
    const s = store();
    s.layout = { ...LAYOUT_DEFAULTS, ...(s.layout || {}) };
    return s.layout;
}

