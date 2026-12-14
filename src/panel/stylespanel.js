// 3.82–3.84 (choices first): the Customize window's Home, part pages and Themes.
//
// Home: a card per part with the style it uses. A part page: the preview across the top (customize.css),
// the style in use with Edit rows, then Current and Built in; clicking a card uses that style. The six row
// parts (box, avatar, names, typing box, panels, rail) use part styles (picks.js); the other five (text
// and fonts, scene breaks, background, icons, colours) are the existing single choices, picked through
// their own select so their handlers do the work. Themes: your themes, starters, and the theme's picks.

import * as A from '../settings/avatar.js';
import * as B from '../settings/box.js';
import * as N from '../settings/names.js';
import * as C from '../settings/comp.js';
import * as PN from '../settings/pan.js';
import * as BR from '../settings/bar.js';
import { active, effectiveId, store } from '../settings/store.js';
import { builtIns, styleLabel, yours } from '../settings/catalog.js';
import { ROW_PARTS, picksOf } from '../settings/picks.js';
import { BUILTIN_FONT_SETS, BUILTIN_PALETTES, FINISHES, FONT_SET_KEYS, LOOK_FONT_SET, SCENES, completePalette } from '../settings/pieces.js';
import { DEFAULT_PROFILES, OWN_LOOKS } from '../settings/defaults.js';
import { isUnsaved } from '../features/saved.js';
import { esc } from '../util/dom.js';
import { isFamily, pieceOf } from '../settings/registry.js';
import { ctx } from '../st.js';
import { PARTS } from './partpanel.js';
import { commit, newTheme, syncPanel } from './panel.js';
import { PART_PAGES } from './template.js';
import { showRows } from './customize.js';
import { BREAKS, breakName, breakOf, breakThumb, ensureBreakThumbCss, setBreak } from './breaks.js';
import { apply } from '../theme/apply.js';
import { assetUrl } from '../util/fresh.js';

const $id = id => document.getElementById(id);
const lookName = id => FINISHES.find(([k]) => k === id)?.[1] || id;
const PART_NAME = Object.fromEntries(PART_PAGES.map(([k, , n]) => [k, n]));
const PAGE_OF = Object.fromEntries(PART_PAGES.map(([k, id]) => [k, id]));
const ROWS = new Set(Object.keys(ROW_PARTS));

// ------------------------------------------------------------ thumbnails ---
// Small drawings of a style, in the theme's own colours (the window's CSS variables). Values from your
// own styles are cleaned before they go into a style attribute.
const safe = v => String(v ?? '').replace(/[^-\w\s.,()#%/'"]/g, '').slice(0, 160);
const ROLE = { edge: 'var(--lrt-line-strong, #888)', accent: 'var(--lrt-accent, #c9a14a)', warm: 'var(--lrt-warm, var(--lrt-accent))', accent2: 'var(--lrt-accent2, var(--lrt-accent))', text: 'var(--lrt-text, #ddd)', line: 'var(--lrt-line-strong, #888)', speaker: 'var(--lrt-accent, #c9a14a)', quote: 'var(--lrt-quote, var(--lrt-accent))' };
const roleColour = (role, hex, alpha = 100) => {
    const c = role === 'custom' ? (/^#[0-9a-f]{3,8}$/i.test(hex || '') ? hex : ROLE.accent) : ROLE[role] || ROLE.accent;
    return Number(alpha) >= 100 ? c : `color-mix(in srgb, ${c} ${Number(alpha) || 0}%, transparent)`;
};
const SHADOW = { soft: '0 4px 12px rgb(0 0 0 / .35)', strong: '0 8px 22px rgb(0 0 0 / .55)', glow: '0 0 12px var(--lrt-accent)', hard: '4px 4px 0 rgb(0 0 0 / .6)' };
function boxThumb(id) {
    let pre; try { pre = B.presetOf(id); } catch { return ''; }
    if (pre.border === 'look') return '<span class="lrt-th-word">Drawn by the layout</span>';
    const b = pre.box, m = pre.msg || {};
    let radius = '10px';
    try { const c = JSON.parse(m.corner || '{}'); if (c.mode === 'custom') radius = `${+c.tl}px ${+c.tr}px ${+c.br}px ${+c.bl}px`; } catch { /* the look's own */ }
    const side = { avatar: 'border-left', tb: 'border-block', bottom: 'border-bottom' }[b.sides] || 'border';
    const line = b.border ? `${side}: ${Math.min(+b.thick || 1, 4)}px ${['double', 'dashed', 'dotted'].includes(b.line) ? b.line : 'solid'} ${roleColour(b.color, b.hex, b.alpha)};` : '';
    const inner = b.inner ? `outline: 1px solid ${roleColour(b.innerColor, b.innerHex, b.innerAlpha)}; outline-offset: -${Math.min(+b.innerIn || 4, 8)}px;` : '';
    const shadow = b.shadow === 'custom' ? safe(b.shadowCss) : SHADOW[b.shadow] || 'none';
    const fill = b.fill === 'none' ? 'transparent' : m.surface === 'glass' ? 'rgb(255 255 255 / .1)' : 'var(--lrt-bubble-char, var(--lrt-surface, #2a2a2e))';
    const bubble = m.style === 'bubble', right = m.side === 'right';
    const one = (w, mine) => `<i class="lrt-th-msg" style="width:${w}%;${mine && right ? 'align-self:flex-end;' : ''}background:${mine ? 'var(--lrt-bubble-user, ' + fill + ')' : fill};${line}${inner}border-radius:${radius};box-shadow:${shadow};"></i>`;
    return `<span class="lrt-th-box">${one(bubble ? 72 : 92, false)}${one(bubble ? 52 : 92, true)}</span>`;
}
// 3.84.4: the avatar as it is drawn: its shape (cut shapes too), border, gap, outer ring, glow, and the
// brought-in frames, round a small stand-in picture
const AV_CLIP = {
    angled: 'polygon(0 0, 78% 0, 100% 22%, 100% 100%, 0 100%)', hex: 'polygon(25% 3%, 75% 3%, 100% 50%, 75% 97%, 25% 97%, 0 50%)',
    diamond: 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)', shield: 'polygon(0 0, 100% 0, 100% 55%, 50% 100%, 0 55%)',
    gothic: 'polygon(0 100%, 0 45%, 1.5% 36%, 6% 27.2%, 13.4% 19%, 23.4% 11.6%, 35.7% 5.2%, 50% 0, 64.3% 5.2%, 76.6% 11.6%, 86.6% 19%, 94% 27.2%, 98.5% 36%, 100% 45%, 100% 100%)',
    octagon: 'polygon(29% 0, 71% 0, 100% 29%, 100% 71%, 71% 100%, 29% 100%, 0 71%, 0 29%)', pentagon: 'polygon(50% 0, 100% 38%, 81% 100%, 19% 100%, 0 38%)',
    star: 'polygon(50% 0, 62% 34%, 98% 35%, 69% 57%, 79% 92%, 50% 72%, 21% 92%, 31% 57%, 2% 35%, 38% 34%)', tilted: 'polygon(14% 0, 100% 14%, 86% 100%, 0 86%)',
};
const PIC = 'background: radial-gradient(circle at 50% 36%, #e6c3a2 0 17%, transparent 18%), radial-gradient(ellipse 46% 40% at 50% 100%, #7b6aa6 0 98%, transparent 100%), linear-gradient(160deg, #46577e, #232a40);';
const AV_FRAME = {
    ornate: (w, h) => `<span class="lrt-avt" style="width:${w}px;height:${h}px;${PIC}border-radius:2px;box-shadow:0 0 0 2px var(--lrt-accent),0 0 0 4px var(--lrt-bg, #111),0 0 0 5px var(--lrt-accent)"></span>`,
    comic: () => `<span class="lrt-avt-burst"></span><span class="lrt-avt" style="width:42px;height:42px;${PIC}border-radius:50%;border:2.5px solid #111;box-shadow:3px 3px 0 #111"></span>`,
    cyberdeck: () => `<span class="lrt-avt" style="width:44px;height:44px;${PIC}border-radius:6px"><i class="lrt-avt-scan"></i></span>`,
    aphelion: () => `<span class="lrt-avt" style="width:44px;height:44px;${PIC}border-radius:50%;box-shadow:0 0 0 2px #0000,0 0 0 4px #0000"><i class="lrt-avt-holo"></i></span>`,
    grimoire: () => `<span class="lrt-avt" style="width:40px;height:40px;${PIC}border-radius:50%;box-shadow:0 0 0 1.5px #c9a457,0 0 0 5px #15121c,0 0 0 6.5px #c9a457"><i class="lrt-avt-ticks"></i></span>`,
    thornfield: () => `<span class="lrt-avt" style="width:40px;height:46px;${PIC}border-radius:50%;box-shadow:0 0 0 2px #b08a4a,0 0 0 5px #3a1426;outline:2px dotted #6a8a3a;outline-offset:5px"></span><span class="lrt-avt-rose"></span>`,
    mosaic: () => `<span class="lrt-avt" style="width:40px;height:40px;${PIC}border-radius:50%;box-shadow:0 0 0 2px #1a1a1a"><i class="lrt-avt-rosewin"></i></span>`,
    journal: () => `<span class="lrt-avt" style="width:36px;height:44px;${PIC}border:3px solid #fff;border-bottom-width:9px;transform:rotate(-5deg);box-shadow:0 2px 5px rgb(0 0 0/.5)"><i class="lrt-avt-tape"></i></span>`,
    typewriter: () => `<span class="lrt-avt" style="width:38px;height:44px;${PIC}filter:grayscale(1);border:3px solid #fff;transform:rotate(4deg);box-shadow:0 1px 3px rgb(0 0 0/.5)"><i class="lrt-avt-clip"></i></span>`,
};
/** A font set's fonts, for the thumbnails (once, and only from https) */
function loadFontCss(id, url) {
    if (!url || !/^https:\/\//.test(url) || document.querySelector(`link[data-lrt-fs="${CSS.escape(id)}"]`)) return;
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = url; l.dataset.lrtFs = id; document.head.append(l);
}
function avatarThumb(id) {
    let pre; try { pre = A.presetOf(id); } catch { return ''; }
    if (AV_FRAME[pre.frame]) return `<span class="lrt-th-avbox">${AV_FRAME[pre.frame](34, 46)}</span>`;
    const a = pre.av || {}, tall = pre.kind === 'portrait' || pre.shape === 'tall';
    const w = tall ? 34 : 44, h = tall ? 48 : 44;
    const cut = !tall && AV_CLIP[pre.shape];
    const radius = tall ? '8px' : { circle: '50%', rounded: `${Math.round((+pre.radius || 12) * 44 / 64)}px`, square: '2px' }[pre.shape] ?? '50%';
    const line = a.border ? roleColour(a.color, a.hex, a.alpha) : '';
    const t = a.border ? Math.max(1, Math.min(+a.thick || 1, 4)) : 0, gap = Math.min(+a.gap || 0, 3);
    const glow = a.glow && a.glow !== 'none' ? `filter:drop-shadow(0 0 ${Math.round((+a.glowSize || 14) / 2.5)}px ${roleColour(a.glowColor, a.glowHex, Math.max(+a.glowAlpha || 60, 50))});` : '';
    const ring2 = a.ring2 ? `outline:${Math.max(1, +a.ring2Thick || 1)}px ${a.ring2Line === 'dashed' ? 'dashed' : a.ring2Line === 'dotted' ? 'dotted' : 'solid'} ${roleColour(a.ring2Color, a.ring2Hex, a.ring2Alpha)};outline-offset:${Math.min(+a.ring2Gap || 2, 5) + t + gap}px;` : '';
    if (cut) {
        // a cut shape: the border is the shape behind, a little larger
        const inner = `<span class="lrt-avt" style="position:absolute;inset:${t + gap}px;${PIC}clip-path:${cut}"></span>`;
        return `<span class="lrt-th-avbox"><span style="position:relative;display:block;width:${w}px;height:${h}px;${glow}"><span style="position:absolute;inset:0;clip-path:${cut};background:${line || 'transparent'}"></span>${gap ? `<span style="position:absolute;inset:${t}px;clip-path:${cut};background:var(--lrt-bg, #111)"></span>` : ''}${inner}</span></span>`;
    }
    const ring = t ? `box-shadow:${gap ? `0 0 0 ${gap}px var(--lrt-bg, #111),` : ''}0 0 0 ${t + gap}px ${line};` : '';
    return `<span class="lrt-th-avbox"><span class="lrt-avt" style="width:${w}px;height:${h}px;${PIC}border-radius:${radius};${ring}${ring2}${glow}"></span></span>`;
}
function namesThumb(id) {
    let pre; try { pre = N.presetOf(id); } catch { return ''; }
    const n = pre.names || pre || {};
    const look = id === 'none' || id?.startsWith?.('my:') ? '' : id, fs = look ? BUILTIN_FONT_SETS[LOOK_FONT_SET[look]] : null;
    if (fs?.fontCss && $id('lrt-body')?.dataset.page === 'p-names') loadFontCss(LOOK_FONT_SET[look], fs.fontCss);
    const font = n.font ? `font-family:${safe(n.font).replace(/"/g, "'")};` : fs?.headingFont ? `font-family:${safe(fs.headingFont).replace(/"/g, "'")};` : 'font-family:var(--lrt-head-font, inherit);';
    const size = `font-size:${Math.round(17 * Math.min(Math.max(+n.size || 1, .7), 1.8))}px;`;
    const tcase = n.case === 'small-caps' ? 'font-variant:small-caps;' : n.case && n.case !== 'none' ? `text-transform:${safe(n.case)};` : '';
    const glow = n.glow && n.glow !== 'none' ? 'text-shadow:0 0 8px var(--lrt-accent);' : '';
    const mark = { comic: ' lrt-thn-caption', aphelion: ' lrt-thn-foil', grimoire: ' lrt-thn-gilt', thornfield: ' lrt-thn-gilt' }[id] || '';
    return `<span class="lrt-th-name${mark}" style="${font}${size}${tcase}${glow}font-weight:${safe(n.weight) || 600};${n.italic ? 'font-style:italic;' : ''}letter-spacing:${Number(n.spacing) || 0}em">Evie</span>`;
}
function compThumb(id) {
    let pre; try { pre = C.presetOf(id, active()); } catch { return ''; }
    if (pre.design && pre.design !== 'values') return '<span class="lrt-th-word">Drawn by the style</span>';
    const c = pre.comp || {};
    const radius = c.rounding === 'set' ? (Number(c.radius) >= 999 ? '999px' : `${Math.min(+c.radius || 0, 40)}px`) : '10px';
    const line = c.border ? `border: ${Math.min(+c.thick || 1, 3)}px solid ${roleColour(c.color, c.hex, c.alpha)};` : 'border: 1px solid transparent;';
    return `<span class="lrt-th-comp" style="border-radius:${radius};${line}"><i></i></span>`;
}
// 3.83: a look's own typing box, panels or rail, in that look's colours (its design draws them, not the rows)
// 3.84.7: the typing box, panel and rail cards in this theme's colours (a style keeps your colours; the
// Colours part changes them), each in the look's material: its corners, edge and finish
const cA = 'var(--lrt-accent)', cT = 'var(--lrt-text)', cS = 'var(--lrt-surface, #2a2a2e)', cL = 'var(--lrt-line-strong, #666)';
const MAT = {
    none: { r: 8, edge: `1px solid ${cL}` },
    asgard: { r: 2, edge: `1px solid ${cA}`, extra: `box-shadow:inset 0 0 0 3px ${cS}, inset 0 0 0 4px color-mix(in srgb, ${cA} 50%, transparent);`, clip: 'polygon(0 4%, 8% 0, 20% 3%, 35% 0, 52% 4%, 70% 0, 86% 3%, 100% 0, 100% 96%, 90% 100%, 72% 97%, 55% 100%, 38% 96%, 20% 100%, 6% 97%, 0 100%)' },
    moonlit: { r: 14, edge: `1px solid color-mix(in srgb, ${cT} 16%, transparent)`, extra: `background:color-mix(in srgb, ${cS} 70%, transparent);backdrop-filter:blur(4px);` },
    tavern: { r: 999, edge: '0' },
    halcyon: { r: 4, edge: `1px solid ${cA}`, extra: `box-shadow:0 0 8px color-mix(in srgb, ${cA} 60%, transparent);` },
    glass: { r: 16, edge: '1px solid rgb(255 255 255 / .22)', extra: `background:color-mix(in srgb, ${cS} 55%, transparent);box-shadow:0 6px 16px rgb(0 0 0 / .3);` },
    ink: { r: 0, edge: `1px solid color-mix(in srgb, ${cT} 60%, transparent)` },
    tva: { r: 2, edge: `3px solid color-mix(in srgb, ${cA} 70%, #5a4020)`, extra: `background:repeating-linear-gradient(0deg, transparent 0 5px, color-mix(in srgb, ${cA} 10%, transparent) 5px 6px), #0d0d0d;` },
    amber: { r: 10, edge: `3px solid color-mix(in srgb, ${cA} 40%, #222)`, extra: `background:repeating-linear-gradient(0deg, transparent 0 2px, rgb(0 0 0 / .25) 2px 3px), ${cS};` },
    mystic: { r: 12, edge: `1px solid color-mix(in srgb, ${cA} 45%, transparent)`, extra: `box-shadow:0 0 10px color-mix(in srgb, ${cA} 25%, transparent);` },
    quest: { r: 14, edge: `1px solid ${cA}`, extra: `background:linear-gradient(160deg, color-mix(in srgb, ${cS} 85%, ${cA}), ${cS});` },
    cathedral: { r: 2, edge: `1px solid ${cA}`, extra: `box-shadow:inset 0 0 0 3px ${cS}, inset 0 0 0 4px color-mix(in srgb, ${cA} 45%, transparent);` },
    stream: { r: 0, edge: `1px solid ${cA}`, extra: `box-shadow:0 0 6px ${cA};`, clip: 'polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)' },
    arcade: { r: 0, edge: '3px solid #111', extra: `box-shadow:3px 3px 0 #111;` },
    artdeco: { r: 0, edge: `1px solid ${cA}`, extra: `box-shadow:inset 0 0 0 3px ${cS}, inset 0 0 0 4px ${cA};`, clip: 'polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px)' },
    tome: { r: 8, edge: `1px solid color-mix(in srgb, ${cA} 25%, transparent)` },
    comic: { r: 2, edge: '2px solid #111', extra: 'box-shadow:3px 3px 0 #111;' },
    cyberdeck: { r: 0, edge: `1px solid ${cA}`, extra: `box-shadow:0 0 6px ${cA};`, clip: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)' },
    aphelion: { r: 10, edge: `1px solid color-mix(in srgb, ${cT} 25%, transparent)`, extra: `background:linear-gradient(160deg, color-mix(in srgb, ${cS} 80%, #fff), ${cS});` },
    grimoire: { r: 2, edge: `1px solid ${cA}`, extra: `box-shadow:inset 0 0 0 3px ${cS}, inset 0 0 0 4px color-mix(in srgb, ${cA} 40%, transparent);` },
    thornfield: { r: 3, edge: `1px solid ${cA}` },
    mosaic: { r: 4, edge: '3px solid #1a1a1a' },
    journal: { r: 2, edge: `1px solid ${cL}`, extra: `background:repeating-linear-gradient(0deg, ${cS} 0 7px, color-mix(in srgb, ${cT} 18%, ${cS}) 7px 8px);` },
    typewriter: { r: 1, edge: '0', extra: 'box-shadow:0 2px 6px rgb(0 0 0 / .4);' },
};
const matCss = id => { const m = MAT[id] || MAT.none; return `background:${cS};border:${m.edge};border-radius:${m.r >= 999 ? '999px' : m.r + 'px'};${m.clip ? `clip-path:${m.clip};` : ''}${m.extra || ''}`; };
function lookThumb(part, id) {
    const s = store(), st = id?.startsWith?.('my:') ? s[ROW_PARTS[part].key]?.[id.slice(3)] : null;
    const look = st ? (st.base && !st.base.startsWith('my:') ? st.base : 'none') : id;
    const m = matCss(look), pg = 'var(--lrt-bg, #111)';
    if (part === 'bar') return `<span class="lrt-th-page" style="background:${pg}"><span class="lrt-th-rail" style="${m}"><i style="background:${cA}"></i><i style="background:${cT}"></i><i style="background:${cT}"></i></span></span>`;
    if (part === 'pan') return `<span class="lrt-th-page" style="background:${pg}"><span class="lrt-th-panel" style="${m}"><b style="background:${cA}"></b><i style="background:${cT}"></i><i style="background:${cT}"></i></span></span>`;
    return `<span class="lrt-th-comp" style="${m}"><i style="background:${cT}"></i></span>`;
}
function plainThumb(part, id) {
    const ic = { pan: 'fa-window-maximize', bar: 'fa-bars' }[part] || 'fa-swatchbook';
    return `<i class="fa-solid ${ic} lrt-hc-ic" aria-hidden="true"></i>`;
}
const THUMB = { box: boxThumb, avatar: avatarThumb, names: namesThumb, comp: id => (OWN_LOOKS.includes(id) || id === 'none' || MAT[id] ? lookThumb('comp', id) : compThumb(id)), pan: id => lookThumb('pan', id), bar: id => lookThumb('bar', id) };
const thumb = (part, id) => { try { return (THUMB[part] || (x => plainThumb(part, x)))(id); } catch { return ''; } };

// ---------------------------------------------------------------- state ---
// 3.82.1: when a part can't show its style: the portrait card draws the box, avatar and name itself, and a
// brought-in message design draws its own box. The pick is kept for when they're off.
function restOf(p, part) {
    if (p.pcard?.on && ['box', 'avatar', 'names'].includes(part)) return 'pcard';
    if (part === 'box' && isFamily('layout', pieceOf(p, 'layout'))) return 'design';
    return '';
}
const REST_NOTE = {
    pcard: 'The portrait card is on, so it draws the messages itself and this part rests: picking a style here is kept, and shows once the card is off.',
    design: 'A brought-in message design is on (Message box → Edit rows → Design). It draws its own box, so this style shows once the design is set back to Plain or Yggdrasil\'s.',
};
const picked = (p, part) => p.picks?.[part] || ROW_PARTS[part].fromOf(p);
const originOf = (s, part, id) => {
    if (!id?.startsWith?.('my:')) return builtIns()[part]?.find(x => x.id === id || x.sameAs.includes(id))?.desc || '';   // 3.85: what it is, not where it came from
    const st = s[ROW_PARTS[part].key]?.[id.slice(3)];
    if (!st) return 'yours';
    return st.owner ? `this theme's own${st.base ? ', from ' + styleLabel(s, part, st.base) : ''}` : 'yours';
};

// ------------------------------------------------- the single-choice parts ---
// Each is the select that already sets it (its change handler commits), read for the gallery.
const SELECT = {
    text: () => document.querySelector('.lrt-q-fontset'), colours: () => document.querySelector('.lrt-q-palette'),
    breaks: () => document.querySelector('#lrt-body select[data-p="breaks.style"]'), bg: () => document.querySelector('#lrt-body select[data-p="glass.scene"]'),
    icons: () => document.querySelector('#lrt-body select[data-g="icons.set"]'),
};
function selectChoices(part) {
    if (part === 'breaks') return { sel: null, cur: breakOf(active()), mine: [], built: BREAKS.map(([id, name, note]) => ({ id, name, note })) };
    const sel = SELECT[part]?.();
    if (!sel) return { sel: null, cur: '', mine: [], built: [] };
    const s = store(), mineKeys = part === 'text' ? s.fontSets || {} : part === 'colours' ? s.palettes || {} : {};
    const mine = [], built = [];
    for (const o of sel.options) {
        if (o.disabled || !o.value && part !== 'colours' && part !== 'text') continue;
        if (!o.value) continue;
        const e = { id: o.value, name: o.textContent.replace(/ \(changed\)$/, ''), note: o.parentElement?.tagName === 'OPTGROUP' && !['Ready-made', 'Yours'].includes(o.parentElement.label) ? o.parentElement.label : '' };
        (mineKeys[o.value] ? mine : built).push(e);
    }
    return { sel, cur: sel.value, mine, built };
}
// icon sets: each set's sheet gives every icon as a variable; four are read from it for the card
const ICON_PICK = ['gear', 'user', 'book', 'image'];
const iconCache = {};
function iconThumb(id) {
    if (id === 'fa') return `<span class="lrt-th-icons">${ICON_PICK.map(n => `<i class="fa-solid fa-${n}"></i>`).join('')}</span>`;
    const got = iconCache[id];
    if (!got) {
        iconCache[id] = 'loading';
        const path = isFamily('icons', id) ? `css/pieces/icons/${id}.css` : `css/icons/${id}.css`;
        fetch(assetUrl(path)).then(r => r.ok ? r.text() : '').then(t => {
            const urls = [];
            if (path.includes('pieces')) {
                // a brought-in family: --i-<name>: url(…) on its html rule
                const names = { gear: /--i-(?:settings|gear|cog)\b/, user: /--i-(?:user|circle-user)\b/, book: /--i-(?:book|book-open)\b/, image: /--i-(?:image|images)\b/ };
                for (const n of ICON_PICK) { const m = t.match(new RegExp(names[n].source + '\\s*:\\s*(url\\("[^"]*"\\))')); if (m) urls.push(m[1]); }
                if (urls.length < 4) for (const m of t.matchAll(/--i-[\w-]+\s*:\s*(url\("[^"]*"\))/g)) { if (urls.length >= 4) break; if (!urls.includes(m[1])) urls.push(m[1]); }
            } else {
                for (const n of ICON_PICK) { const m = t.match(new RegExp('\\.fa-' + n + '[ ,{][^{]*\\{\\s*--lrt-ic:\\s*(url\\("[^"]*"\\))')); if (m) urls.push(m[1]); }
            }
            iconCache[id] = urls;
            renderChoices();
        }).catch(() => { iconCache[id] = []; });
        return '<span class="lrt-th-icons"></span>';
    }
    if (!Array.isArray(got)) return '<span class="lrt-th-icons"></span>';
    return `<span class="lrt-th-icons">${got.map(u => `<i class="lrt-ic-mask" style="-webkit-mask-image:${esc(u)};mask-image:${esc(u)}"></i>`).join('')}</span>`;
}
function choiceThumb(part, id) {
    const q = v => safe(v).replace(/"/g, "'");
    if (part === 'colours') {
        // 3.84.7: a tiny message in the palette: page, box, name, dialogue and text
        const raw = store().palettes?.[id]?.colors || BUILTIN_PALETTES[id]?.colors;
        if (!raw) return '';
        const c = completePalette(structuredClone(raw)), k = x => safe(c[x]) || 'transparent';
        return `<span class="lrt-th-pal" style="background:${k('bg')}"><span style="background:${k('bubbleChar')};border-color:${k('rule')}"><b style="color:${k('gold')}">Evie</b><i style="color:${k('text')}"><q style="color:${k('quote')}">"Stay."</q> she says</i></span><span class="lrt-th-pal-u" style="background:${k('bubbleUser')}"></span></span>`;
    }
    if (part === 'text') {
        const f = store().fontSets?.[id] || BUILTIN_FONT_SETS[id] || {};
        if (f.fontCss && $id('lrt-body')?.dataset.page === 'p-text') loadFontCss(id, f.fontCss);
        return `<span class="lrt-th-font"><b style="font-family:${q(f.headingFont)}">Evie</b><i style="font-family:${q(f.chatFont)}">"It would be rude."</i></span>`;
    }
    if (part === 'breaks') { ensureBreakThumbCss(); return breakThumb(id); }
    // 3.84.7: a picture of the scene (taken in Modern's colours; scenes follow your theme's colours)
    if (part === 'bg') return id === 'none' ? '<i class="fa-solid fa-ban lrt-hc-ic"></i>' : id === 'look' ? '<i class="lrt-brk-own">this theme\'s</i>' : `<img class="lrt-th-scene" src="${assetUrl(`assets/scenes/${id}.webp`)}" alt="" loading="lazy">`;
    // 3.84.7: four of the set's own icons
    if (part === 'icons') return iconThumb(id);
    return '';
}

// -------------------------------------------------------------- render ---
export function renderChoices() {
    const body = $id('lrt-body');
    if (!body) return;
    const s = store(), p = active();
    renderThemePick(s);
    renderHome(s, p);
    for (const el of body.querySelectorAll('.lrt-gal[data-part]')) renderGallery(el, s, p);   // always, so Find a setting finds styles
    for (const el of body.querySelectorAll('.lrt-gal-place')) renderPlace(el);
    renderThemes(s, p);
}
function renderThemePick(s) {
    const sel = $id('lrt-cz-theme');
    if (!sel) return;
    const cur = effectiveId();
    const html = Object.entries(s.profiles).map(([id, t]) => `<option value="${esc(id)}"${id === cur ? ' selected' : ''}>${t.locked ? '🔒 ' : ''}${esc(t.name || 'Theme')}${isUnsaved(id) ? ' •' : ''}</option>`).join('');
    if (sel.dataset.html !== html) { sel.innerHTML = html; sel.dataset.html = html; }
    sel.value = cur;
}
/** What a part is using: { name, origin, thumb, n (rows changed), rest } */
function inUse(s, p, part) {
    if (ROWS.has(part)) {
        const id = picked(p, part);
        return { id, name: styleLabel(s, part, id), origin: originOf(s, part, id), thumb: thumb(part, id), n: ROW_PARTS[part].changed(p).length, rest: restOf(p, part) };
    }
    if (part === 'breaks') { const id = breakOf(p); return { id, name: breakName(id), origin: id ? BREAKS.find(([k]) => k === id)?.[2] || '' : 'set on the rows', thumb: choiceThumb(part, id), n: 0, rest: '' }; }
    const c = selectChoices(part), e = [...c.mine, ...c.built].find(x => x.id === c.cur);
    const own = { text: "This theme's own fonts", colours: "This theme's own colours" }[part];
    if (part === 'icons') { const e2 = [...c.mine, ...c.built].find(x => x.id === c.cur); return { id: c.cur, name: e2?.name || '—', origin: 'for every theme, saved as you pick (not part of a theme)', thumb: choiceThumb(part, c.cur), n: 0, rest: '' }; }
    return { id: c.cur, name: e?.name || own || '—', origin: c.mine.some(x => x.id === c.cur) ? 'yours' : e?.note || (e ? '' : 'changed from its set'), thumb: choiceThumb(part, c.cur), n: 0, rest: '' };
}
function renderHome(s, p) {
    const box = $id('lrt-home');
    if (!box || box.closest('[hidden]')) return;
    const cards = PART_PAGES.map(([part, pg, name, icon]) => {
        const u = inUse(s, p, part);
        return `<button type="button" class="lrt-hc${u.rest ? ' is-resting' : ''}" data-goto="${pg}"${u.rest ? ` title="${esc(REST_NOTE[u.rest])}"` : ''}>
          <span class="lrt-hc-thumb">${u.thumb}</span>
          <span class="lrt-hc-meta"><small>${esc(name)}</small><b>${esc(u.name)}</b><em>${u.rest ? `<i class="fa-solid fa-moon"></i> resting: ${u.rest === 'pcard' ? 'the portrait card is on' : 'a brought-in design is on'}` : esc(u.origin) + (u.n ? `${u.origin ? ' · ' : ''}${u.n} changed` : '')}</em></span></button>`;
    }).join('');
    const html = `<div class="lrt-home-head"><h2>${esc(p.name)} is using</h2><span>Click a part to pick another style for it, or make your own.</span></div>
      <div class="lrt-hcs">${cards}
        <button type="button" class="lrt-hc lrt-hc-save" data-goto="themes"><span class="lrt-hc-meta"><b>Save these picks as a theme</b><em>Saves one pick per part, with the colours and fonts, as a theme you can switch to, share or export.</em></span></button>
      </div>
      <p class="lrt-note">"yours" means a style you saved. Each part's detailed rows are on its page, under Edit rows.</p>`;
    if (box.dataset.html !== html) { box.innerHTML = html; box.dataset.html = html; }
}
function card(part, e, cur, s) {
    const on = e.id === cur;
    const mine = e.id.startsWith('my:'), owned = mine && !!s[ROW_PARTS[part]?.key]?.[e.id.slice(3)]?.owner;
    const th = ROWS.has(part) ? thumb(part, e.id) : choiceThumb(part, e.id);
    return `<div class="lrt-sc${on ? ' is-on' : ''}" data-part="${part}" data-id="${esc(e.id)}">
        <button type="button" class="lrt-sc-use" data-use="${esc(e.id)}" title="${on ? 'In use' : 'Use this for the ' + esc(PART_NAME[part].toLowerCase())}${e.tip ? ' · ' + esc(e.tip) : ''}" aria-pressed="${on}">
          <span class="lrt-sc-thumb">${th}</span>
          <span class="lrt-sc-meta"><b>${esc(e.name)}${on ? ' <i class="fa-solid fa-check"></i>' : ''}</b><small>${esc(e.note)}</small></span>
        </button>
        ${mine && !owned ? `<span class="lrt-sc-tools"><button type="button" data-ren="${esc(e.id)}" title="Rename" aria-label="Rename"><i class="fa-solid fa-pen"></i></button><button type="button" data-del="${esc(e.id)}" title="Delete" aria-label="Delete"><i class="fa-solid fa-trash"></i></button></span>` : ''}
      </div>`;
}
function renderGallery(el, s, p) {
    const part = el.dataset.part, id = effectiveId(), u = inUse(s, p, part);
    let mine, built, cur = u.id;
    if (ROWS.has(part)) {
        // 3.85: a style saved twice with the same name and the same rows shows once
        const lib = s[ROW_PARTS[part].key] || {}, seen = new Set();
        mine = yours(s, part, true).filter(y => !y.owner || y.owner === id).filter(y => {
            if (y.id === cur) return true;
            const sig = y.name + '|' + JSON.stringify(lib[y.id.slice(3)]?.preset || {});
            if (seen.has(sig)) return false;
            seen.add(sig); return true;
        }).map(y => ({ id: y.id, name: y.name, note: y.owner ? "this theme's own" : 'yours' }));
        built = builtIns()[part].map(e => ({ id: e.id, name: e.name, note: e.desc || '' }));
        if (!cur.startsWith('my:') && !built.some(e => e.id === cur)) cur = builtIns()[part].find(b => b.sameAs.includes(cur))?.id || cur;
    } else ({ mine, built } = selectChoices(part));
    if (el.closest('.lrt-tab-panel') && !el.closest('.lrt-tab-panel').hidden) renderTop(el, s, p, u);
    const html = `
      ${u.rest ? `<div class="lrt-gal-rest"><i class="fa-solid fa-moon"></i><span>${esc(REST_NOTE[u.rest])}</span>${u.rest === 'pcard' ? '<button type="button" class="menu_button lrt-cz-tool" data-pcardoff="1">Turn the portrait card off</button>' : '<button type="button" class="menu_button lrt-cz-tool" data-goto="p-box|box">Go to Design</button>'}</div>` : ''}
      ${mine.length ? `<div class="lrt-gal-row"><h4 class="lrt-gal-h">Current</h4><span>${mine.length} style${mine.length === 1 ? '' : 's'}</span></div><div class="lrt-scs">${mine.map(e => card(part, e, cur, s)).join('')}</div>` : ''}
      <div class="lrt-gal-row"><h4 class="lrt-gal-h">Styles</h4><span>${built.length} ${{ text: 'font sets', colours: 'palettes', breaks: 'scene breaks', bg: 'scenes', icons: 'icon sets' }[part] || 'to pick from'}</span></div>
      <div class="lrt-scs">${built.map(e => card(part, e, cur, s)).join('')}</div>`;
    if (el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
}
// the part page's title row (above the preview) and its In use block (beside it), as the mockup
const NEW_STYLE = { colours: 'lrt-palette-save', text: 'lrt-fontset-save' };
function renderTop(el, s, p, u) {
    const part = el.dataset.part, editing = $id('lrt-body')?.classList.contains('lrt-cz-editing');
    const canNew = ROWS.has(part) || NEW_STYLE[part];
    const put = (box, html) => { if (box && box.dataset.html !== html) { box.innerHTML = html; box.dataset.html = html; } };
    put($id('lrt-pp-top'), `<h2><i class="fa-solid ${esc(el.dataset.icon)}"></i>${esc(el.dataset.title)}</h2><span class="lrt-pp-desc">${esc(el.dataset.desc)}</span><span class="lrt-pp-sp"></span>
        ${canNew ? `<button type="button" class="menu_button lrt-cz-tool lrt-pp-new" data-newstyle="${part}" title="${ROWS.has(part) ? 'A new style of your own, starting from the one in use, and open its rows' : 'Save the one in use as your own, to use on any theme'}"><i class="fa-solid fa-plus"></i>New style</button>` : ''}`);
    const changed = u.n ? `${u.n} row${u.n === 1 ? '' : 's'} changed from ${esc(styleLabel(s, part, ROW_PARTS[part].fromOf(p)))}. ` : '';
    put($id('lrt-pp-now'), `<small>In use</small><b>${esc(u.name)}</b>
        <em>${u.origin ? esc(u.origin) + '. ' : ''}${changed}${ROWS.has(part) && !u.n && !String(u.id).startsWith('my:') ? 'Change any row and it becomes your own style.' : ''}</em>
        <span class="lrt-gal-acts">
          <button type="button" class="menu_button lrt-cz-tool${editing ? ' is-on' : ''}" data-rows="1" aria-expanded="${!!editing}"><i class="fa-solid fa-sliders"></i>${editing ? 'Done' : 'Edit rows'}</button>
          ${ROWS.has(part) ? `<button type="button" class="menu_button lrt-cz-tool" data-keep="${part}" title="Keep the ${esc(PART_NAME[part].toLowerCase())} as it is now as a style of your own, to use on any theme"><i class="fa-solid fa-copy"></i>Duplicate</button>` : ''}
        </span>
        <p class="lrt-pp-help">${ROWS.has(part) || TRY_SET[part] ? 'Point at a style below to try it; click it to use it.' : 'Click a style below to use it.'} <b>Edit rows</b> lets you change this part setting by setting (its font, colours, size and so on).</p>`);
    renderEdTools(el.closest('.lrt-tab-panel'));
    put($id('lrt-ed-bar'), `<button type="button" class="menu_button lrt-cz-tool lrt-ed-done" data-rows="1" title="Back to the styles for the ${esc(PART_NAME[part].toLowerCase())}"><i class="fa-solid fa-arrow-left"></i>Back to styles</button>
        <span><small>Editing</small><b title="${esc(u.name)}">${esc(u.name)}</b></span><span class="lrt-pp-sp"></span>
        ${ROWS.has(part) ? `<button type="button" class="menu_button lrt-cz-tool" data-keep="${part}"><i class="fa-solid fa-copy"></i>Save as a style</button>` : ''}`);
}
// 3.84.5: the editor's finder: a box that filters this part's rows, and a menu of its headings to jump to
function renderEdTools(panel) {
    const box = $id('lrt-ed-tools');
    if (!box || !panel || box.dataset.page === panel.dataset.tabPanel) return;
    box.dataset.page = panel.dataset.tabPanel;
    document.querySelectorAll('#lrt-body .lrt-ed-miss').forEach(n => n.classList.remove('lrt-ed-miss'));
    const heads = [];
    for (const sec of panel.querySelectorAll(':scope > .lrt-row-sec')) {
        const t = sec.querySelector(':scope > .lrt-sec-head span')?.textContent.trim();
        if (!sec.id) sec.id = 'lrt-rs-' + sec.dataset.sec;
        heads.push({ id: sec.id, t, top: true, sec: sec.id });
        sec.querySelectorAll('h5.lrt-subhead, .lrt-sub > h5').forEach((h, i) => {
            if (!h.id) h.id = `lrt-rs-${sec.dataset.sec}-${i}`;
            heads.push({ id: h.id, t: h.textContent.trim(), sec: sec.id });
        });
    }
    box.innerHTML = `<label class="lrt-ed-find"><i class="fa-solid fa-magnifying-glass"></i><input type="search" placeholder="Find in ${esc(panel.querySelector('.lrt-gal')?.dataset.title || 'this part')}…" aria-label="Find in this part"><button type="button" class="lrt-ed-clear" title="Clear" hidden><i class="fa-solid fa-xmark"></i></button></label>
        <nav class="lrt-ed-jump" aria-label="Jump to">
          <div class="lrt-ed-tops">${heads.filter(h => h.t && h.top).map(h => `<button type="button" class="is-top" data-jump="${esc(h.id)}" data-sec="${esc(h.sec)}">${esc(h.t)}</button>`).join('')}</div>
          <div class="lrt-ed-subs">${heads.filter(h => h.t && !h.top).map(h => `<button type="button" data-jump="${esc(h.id)}" data-sec="${esc(h.sec)}" hidden>${esc(h.t)}</button>`).join('')}</div>
        </nav>
        <p class="lrt-ed-none" hidden>Nothing here matches. Try the search at the top for every part.</p>`;
}
function findInPart(q) {
    const panel = $id('lrt-body')?.querySelector('.lrt-tab-panel.show-rows:not([hidden])');
    if (!panel) return;
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    let any = false;
    for (const sec of panel.querySelectorAll(':scope > .lrt-row-sec')) {
        let secHit = false;
        sec.querySelectorAll('.lrt-item, .lrt-sc').forEach(it => {
            const hit = !words.length || words.every(w => it.textContent.toLowerCase().includes(w));
            it.classList.toggle('lrt-ed-miss', !hit);
            secHit ||= hit;
        });
        // a heading with nothing matching under it goes too
        sec.querySelectorAll('h5.lrt-subhead').forEach(h => {
            let n = h.nextElementSibling, hit = false;
            while (n && !n.matches('h5.lrt-subhead')) { if (n.matches('.lrt-item:not(.lrt-ed-miss)') || n.querySelector?.('.lrt-item:not(.lrt-ed-miss)')) hit = true; n = n.nextElementSibling; }
            h.classList.toggle('lrt-ed-miss', !!words.length && !hit);
        });
        sec.classList.toggle('lrt-ed-miss', !!words.length && !secHit);
        any ||= secHit;
    }
    const tools = $id('lrt-ed-tools');
    tools?.querySelector('.lrt-ed-none')?.toggleAttribute('hidden', any || !words.length);
    tools?.querySelector('.lrt-ed-clear')?.toggleAttribute('hidden', !words.length);
    tools?.querySelector('.lrt-ed-jump')?.toggleAttribute('hidden', !!words.length);
    $id('lrt-body').querySelector('.lrt-cz-scroll').scrollTop = 0;
}
/** The heading in view, lit in the jump menu */
function markJump() {
    const sc = $id('lrt-body')?.querySelector('.lrt-cz-scroll'), nav = $id('lrt-ed-tools')?.querySelector('.lrt-ed-jump');
    if (!sc || !nav || !$id('lrt-body').classList.contains('lrt-cz-editing')) return;
    // 3.84.6: two levels: the part's sections, then the headings in the section you're in
    const top = sc.getBoundingClientRect().top + 12;
    const past = b => { const el = document.getElementById(b.dataset.jump); return el && el.offsetParent && el.getBoundingClientRect().top <= top; };
    const tops = [...nav.querySelectorAll('.lrt-ed-tops [data-jump]')];
    const curTop = tops.filter(past).pop() || tops[0];
    const secId = curTop?.dataset.sec;
    const subs = [...nav.querySelectorAll('.lrt-ed-subs [data-jump]')];
    subs.forEach(b => { b.hidden = b.dataset.sec !== secId; });
    const curSub = subs.filter(b => !b.hidden && past(b)).pop();
    for (const b of [...tops, ...subs]) b.classList.toggle('is-on', b === curTop || b === curSub);
    nav.querySelector('.lrt-ed-subs').toggleAttribute('hidden', !subs.some(b => !b.hidden));
}
// 3.84.7: where the name sits (Message box → name tab rows), as cards on the Names page
const PLACE_THUMB = {
    own: '<span class="lrt-th-place"><b>Evie</b><i></i></span>',
    edge: '<span class="lrt-th-place is-edge"><i><b>Evie</b></i></span>',
    above: '<span class="lrt-th-place is-above"><b>Evie</b><i></i></span>',
};
const PLACE_NOTE = { own: 'Where the message box style puts it, usually above the text', edge: 'In a tab that sits across the box\'s top edge', above: 'In a folder tab standing on top of the box' };
function renderPlace(el) {
    const seg = document.querySelector(`#lrt-body [data-seg="${el.dataset.seg}"]`);
    if (!seg) return;
    const cur = seg.querySelector('[aria-checked="true"]')?.dataset.v || 'own';
    const html = `<div class="lrt-gal-row"><h4 class="lrt-gal-h">Where the name sits</h4><span>the tab's shape, fill and colours are under Edit rows</span></div>
      <div class="lrt-scs">${[...seg.querySelectorAll('[data-v]')].map(b => `<div class="lrt-sc${b.dataset.v === cur ? ' is-on' : ''}"><button type="button" class="lrt-sc-use" data-place="${esc(b.dataset.v)}" aria-pressed="${b.dataset.v === cur}">
          <span class="lrt-sc-thumb">${PLACE_THUMB[b.dataset.v] || ''}</span><span class="lrt-sc-meta"><b>${esc(b.textContent.trim())}${b.dataset.v === cur ? ' <i class="fa-solid fa-check"></i>' : ''}</b><small>${esc(PLACE_NOTE[b.dataset.v] || '')}</small></span></button></div>`).join('')}</div>`;
    if (el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; }
}
function swatches(p) {
    const c = p.colors || {};
    return `<span class="lrt-sw">${['bg', 'surface', 'gold', 'quote', 'text'].map(k => `<i style="background:${safe(c[k]) || 'transparent'}"></i>`).join('')}</span>`;
}
function renderThemes(s, p) {
    const list = $id('lrt-th-mine');
    if (!list || list.closest('[hidden]')) return;
    const cur = effectiveId();
    const mine = Object.entries(s.profiles).map(([id, t]) => `
        <button type="button" class="lrt-tr${id === cur ? ' is-on' : ''}" data-theme="${esc(id)}">
          ${swatches(t)}
          <span><b>${esc(t.name || 'Theme')}</b><small>${t.locked ? '<i class="fa-solid fa-lock"></i> ' : ''}${id === cur ? 'In use' : id === s.phoneTheme ? 'Used on phones' : 'Click to switch'}${isUnsaved(id) ? ' · unsaved' : ''}</small></span>
          ${id === cur ? '<i class="fa-solid fa-circle lrt-tr-dot"></i>' : ''}
        </button>`).join('');
    const starters = FINISHES.map(([id, name]) => `<button type="button" class="lrt-st" data-newfrom="${esc(id)}" title="A new theme of your own, starting from ${esc(name)}">${swatches(DEFAULT_PROFILES[id] || Object.values(DEFAULT_PROFILES).find(t => t.look === id) || {})}<b>${esc(name)}</b></button>`).join('');
    const rows = PART_PAGES.map(([part, pg, name]) => {
        const u = inUse(s, p, part);
        return `<div class="lrt-tp"><span>${esc(name)}</span><b>${esc(u.name)}${part === 'colours' ? ' ' + swatches(p) : ''}</b><small>${esc(u.origin)}</small><button type="button" class="lrt-tp-ch" data-goto="${pg}">Change</button></div>`;
    }).join('');
    const put = (el, html) => { if (el && el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; } };
    put(list, mine);
    put($id('lrt-th-starters'), starters);
    put($id('lrt-thd-rows'), rows);
    const nm = $id('lrt-thd-name'); if (nm) nm.textContent = p.name || 'Theme';
    const bd = $id('lrt-thd-badge'); if (bd) bd.textContent = p.locked ? 'Locked' : isUnsaved(cur) ? 'In use · unsaved' : 'In use';
}

// ---------------------------------------------------------------- acts ---
/** Use a style for a part. Your changes to the part (a style of the theme's own) are kept under Current. */
function useStyle(part, id) {
    const s = store(), p = active(), R = ROW_PARTS[part], PT = PARTS[part === 'avatar' ? 'avatar' : part];
    const cur = p.picks?.[part];
    if (cur?.startsWith('my:')) {
        const st = s[R.key]?.[cur.slice(3)];
        if (st?.owner) { delete st.owner; toastr.info(`Your ${PART_NAME[part].toLowerCase()} is kept under Current as "${st.name}".`); }
    }
    PT.startFrom(p, id, false);
    PT.settle?.(p, '');
    commit(); syncPanel();
}
/** A single-choice part: set its select, whose own handler applies and commits */
function useChoice(part, id) {
    if (part === 'breaks') { setBreak(active(), id); commit(); syncPanel(); return; }
    const sel = SELECT[part]?.();
    if (!sel) return;
    sel.value = id;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
}
/** + New style: a style of your own from the one in use, then its rows open */
async function newStyle(part) {
    if (NEW_STYLE[part]) { $id(NEW_STYLE[part])?.click(); return; }
    if (await keepStyle(part)) showRows(true);
}
async function keepStyle(part) {
    const p = active(), R = ROW_PARTS[part];
    const nm = await ctx().Popup.show.input('Save as a style', `A name for this ${PART_NAME[part].toLowerCase()} style. It shows under Current on every theme.`, `${p.name} ${PART_NAME[part].toLowerCase()}`);
    if (!nm) return false;
    const s = store(), nid = 's' + Math.random().toString(36).slice(2, 8);
    (s[R.key] ??= {})[nid] = { name: String(nm).trim().slice(0, 40), part, preset: R.snapshot(p) };
    R.setFrom(p, 'my:' + nid);
    commit(); syncPanel();
    toastr.success(`Saved as "${String(nm).trim().slice(0, 40)}".`);
    return true;
}
async function renameStyle(part, id) {
    const st = store()[ROW_PARTS[part].key]?.[id.slice(3)];
    if (!st) return;
    const nm = await ctx().Popup.show.input('Rename style', '', st.name);
    if (!nm) return;
    st.name = String(nm).trim().slice(0, 40);
    commit(); syncPanel();
}
async function deleteStyle(part, id) {
    const s = store(), lib = s[ROW_PARTS[part].key], st = lib?.[id.slice(3)];
    if (!st) return;
    const users = Object.values(s.profiles).filter(t => ROW_PARTS[part].fromOf(t) === id).map(t => t.name);
    const msg = users.length ? `Themes that start from it keep their look: ${esc(users.join(', '))}.` : '';
    if (!await ctx().Popup.show.confirm(`Delete "${esc(st.name)}"?`, msg)) return;
    for (const t of Object.values(s.profiles)) if (ROW_PARTS[part].fromOf(t) === id) ROW_PARTS[part].setFrom(t, t.look || 'none');
    delete lib[id.slice(3)];
    commit(); syncPanel();
}
// 3.83: pointing at a card tries the style (the chat and the preview show it); moving off puts the theme
// back; clicking keeps it. Nothing is saved while trying. Only with a mouse: touch screens just click.
let trying = null, tryTimer = 0, endTimer = 0;
const canHover = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
function restoreTry() {
    const p = store().profiles[trying.pid];
    if (p) { for (const k of Object.keys(p)) delete p[k]; Object.assign(p, structuredClone(trying.snap)); }
    if (trying.ui) store().ui.icons = structuredClone(trying.ui);
}
// 3.84.7: pointing at a font set, palette, scene break, scene or icon set tries it too (as the row parts do)
const setIn = (o, path, v) => { const ks = path.split('.'); let t = o; for (const k of ks.slice(0, -1)) t = t[k] ??= {}; t[ks.at(-1)] = v; };
const TRY_SET = {
    text: (p, id) => { const f = store().fontSets?.[id] || BUILTIN_FONT_SETS[id]; if (!f) return; p.urls ??= {}; if (p.names && !p.names.font && p.urls.headingFont) p.names.font = p.urls.headingFont; for (const k of FONT_SET_KEYS) p.urls[k] = f[k] || ''; p.fontSet = id; },
    colours: (p, id) => {
        const pal = store().palettes?.[id] || BUILTIN_PALETTES[id]; if (!pal) return;
        const kept = Object.fromEntries(['paper', 'head', 'chatText', 'userText', 'userQuote', 'userEm'].filter(k => p.colors?.[k] && !pal.colors?.[k]).map(k => [k, p.colors[k]]));
        p.colors = { ...completePalette(structuredClone(pal.colors)), ...kept }; p.palette = id;
    },
    breaks: (p, id) => setBreak(p, id),
    bg: (p, id) => setIn(p, 'glass.scene', id),
    icons: (p, id) => { store().ui.icons ??= {}; store().ui.icons.set = id; },
};
function tryStyle(part, id) {
    const p = active();
    if (trying && trying.key === part + '|' + id) return;
    if (trying) restoreTry(); else trying = { pid: effectiveId(), snap: structuredClone(p) };
    trying.key = part + '|' + id;
    if (part === 'icons' && !trying.ui) trying.ui = structuredClone(store().ui.icons || {});
    if (TRY_SET[part]) { try { TRY_SET[part](p, id); } catch (err) { console.warn('[Yggdrasil] try style', err); } apply(); document.getElementById('lrt-body')?.classList.add('lrt-trying'); return; }
    if (picked(p, part) === id) { apply(); return; }
    try { PARTS[part].startFrom(p, id, false); PARTS[part].settle?.(p, ''); } catch (err) { console.warn('[Yggdrasil] try style', err); }
    apply();
    document.getElementById('lrt-body')?.classList.add('lrt-trying');
}
/** Put the theme back as it was before pointing at a card (also when the window closes) */
export function endTry() {
    clearTimeout(tryTimer); clearTimeout(endTimer);
    if (!trying) return;
    restoreTry();
    trying = null;
    document.getElementById('lrt-body')?.classList.remove('lrt-trying');
    apply();
}

function switchTheme(id) {
    const sel = $id('lrt-profile');
    if (!sel || !store().profiles[id]) return;
    sel.value = id;
    $(sel).trigger('change');
}

export function bindChoices() {
    const bodyEl = $id('lrt-body');
    bodyEl.addEventListener('input', e => { if (e.target.closest('.lrt-ed-find')) findInPart(e.target.value); });
    bodyEl.addEventListener('click', e => {
        const j = e.target.closest('[data-jump]');
        if (j) {
            const t = document.getElementById(j.dataset.jump);
            t?.scrollIntoView({ block: 'start', behavior: 'smooth' });
            setTimeout(markJump, 450);
            return;
        }
        if (e.target.closest('.lrt-ed-clear')) { const inp = $id('lrt-ed-tools').querySelector('input'); inp.value = ''; findInPart(''); inp.focus(); }
    });
    bodyEl.querySelector('.lrt-cz-scroll')?.addEventListener('scroll', () => requestAnimationFrame(markJump), { passive: true });
    const body = $id('lrt-body');
    body.addEventListener('click', e => {
        const t = e.target.closest('[data-use], [data-keep], [data-ren], [data-del], [data-theme], [data-newfrom], [data-press], [data-pcardoff], [data-rows], [data-newstyle], [data-place]');
        if (!t || !body.contains(t)) return;
        const part = t.closest('[data-part]')?.dataset.part;
        if (t.dataset.use) { endTry(); if (ROWS.has(part)) useStyle(part, t.dataset.use); else useChoice(part, t.dataset.use); }
        else if (t.dataset.rows) {
            const inp = $id('lrt-ed-tools')?.querySelector('input');
            if (inp?.value) { inp.value = ''; findInPart(''); }
            showRows(!$id('lrt-body').classList.contains('lrt-cz-editing'));
            requestAnimationFrame(markJump);
        }
        else if (t.dataset.newstyle) newStyle(t.dataset.newstyle);
        else if (t.dataset.place) { document.querySelector(`#lrt-body [data-seg="onbox.tab"] [data-v="${CSS.escape(t.dataset.place)}"]`)?.click(); setTimeout(renderChoices, 60); }
        else if (t.dataset.keep) keepStyle(t.dataset.keep);
        else if (t.dataset.ren) renameStyle(part, t.dataset.ren);
        else if (t.dataset.del) deleteStyle(part, t.dataset.del);
        else if (t.dataset.theme) switchTheme(t.dataset.theme);
        else if (t.dataset.newfrom) newTheme(t.dataset.newfrom);
        else if (t.dataset.press) $id(t.dataset.press)?.click();
        else if (t.dataset.pcardoff) { const p = active(); p.pcard ??= {}; p.pcard.on = false; commit(); syncPanel(); toastr.info('Portrait card off. Message box → Edit rows → Portrait card turns it back on.'); }
    });
    $id('lrt-cz-theme')?.addEventListener('change', function () { endTry(); switchTheme(this.value); });
    // 3.83: try a style by pointing at its card
    body.addEventListener('mouseover', e => {
        if (!canHover()) return;
        const c = e.target.closest('.lrt-sc-use');
        if (!c) return;
        clearTimeout(endTimer); clearTimeout(tryTimer);
        const part = c.closest('[data-part]')?.dataset.part, id = c.dataset.use;
        if (!ROWS.has(part) && !TRY_SET[part]) return;
        tryTimer = setTimeout(() => tryStyle(part, id), 140);
    });
    body.addEventListener('mouseout', e => {
        if (!e.target.closest?.('.lrt-sc-use') || e.relatedTarget?.closest?.('.lrt-sc-use')) return;
        clearTimeout(tryTimer);
        endTimer = setTimeout(endTry, 120);
    });
}
