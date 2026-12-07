// 3.82–3.84 (choices first): the Customize window's Home, part pages and Themes.
//
// Home: a card per part with the style it uses. A part page: the preview across the top (customize.css),
// the style in use with Edit rows, then Yours and Built in; clicking a card uses that style. The six row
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
import { BUILTIN_FONT_SETS, BUILTIN_PALETTES, FINISHES, SCENES } from '../settings/pieces.js';
import { DEFAULT_PROFILES, OWN_LOOKS } from '../settings/defaults.js';
import { isUnsaved } from '../features/saved.js';
import { esc } from '../util/dom.js';
import { isFamily, pieceOf } from '../settings/registry.js';
import { ctx } from '../st.js';
import { PARTS } from './partpanel.js';
import { commit, newTheme, syncPanel } from './panel.js';
import { PART_PAGES } from './template.js';
import { showRows } from './customize.js';
import { apply } from '../theme/apply.js';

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
function avatarThumb(id) {
    let pre; try { pre = A.presetOf(id); } catch { return ''; }
    const a = pre.av || {}, shape = { circle: '50%', rounded: '28%', square: '6px', tall: '10px' }[pre.shape] ?? '50%';
    const ring = a.border ? `box-shadow: 0 0 0 ${Math.min(+a.thick || 2, 4)}px ${roleColour(a.color, a.hex, a.alpha)}${a.glow && a.glow !== 'none' ? ', 0 0 12px var(--lrt-accent)' : ''};` : (a.glow && a.glow !== 'none' ? 'box-shadow: 0 0 12px var(--lrt-accent);' : '');
    const tall = pre.kind === 'portrait' || pre.shape === 'tall';
    return `<span class="lrt-th-av" style="border-radius:${tall ? '10px' : shape};${tall ? 'width:34px;height:48px;' : ''}${ring}"></span>${pre.frame ? '<small class="lrt-th-tag">framed</small>' : ''}`;
}
function namesThumb(id) {
    let pre; try { pre = N.presetOf(id); } catch { return ''; }
    const n = pre.names || pre || {};
    const font = n.font ? `font-family:${safe(n.font)};` : 'font-family:var(--lrt-head-font, inherit);';
    const tcase = n.case === 'small-caps' ? 'font-variant:small-caps;' : n.case && n.case !== 'none' ? `text-transform:${safe(n.case)};` : '';
    const glow = n.glow && n.glow !== 'none' ? 'text-shadow:0 0 8px var(--lrt-accent);' : '';
    return `<span class="lrt-th-name" style="${font}${tcase}${glow}font-weight:${safe(n.weight) || 600};${n.italic ? 'font-style:italic;' : ''}letter-spacing:${Number(n.spacing) || 0}em">Evie</span>`;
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
function lookThumb(part, id) {
    const s = store(), st = id?.startsWith?.('my:') ? s[ROW_PARTS[part].key]?.[id.slice(3)] : null;
    const look = st ? (st.base && !st.base.startsWith('my:') ? st.base : '') : id === 'none' ? '' : id;
    const c = (look && DEFAULT_PROFILES[look]?.colors) || {};
    const bg = safe(c.surface || c.bubbleChar) || 'var(--lrt-surface, #2a2a2e)', ac = safe(c.gold) || 'var(--lrt-accent)', tx = safe(c.text) || 'var(--lrt-text)', pg = safe(c.bg) || 'var(--lrt-bg, #111)';
    if (part === 'bar') return `<span class="lrt-th-page" style="background:${pg}"><span class="lrt-th-rail" style="background:${bg};border-right:1px solid ${ac}"><i style="background:${ac}"></i><i style="background:${tx}"></i><i style="background:${tx}"></i></span></span>`;
    if (part === 'pan') return `<span class="lrt-th-page" style="background:${pg}"><span class="lrt-th-panel" style="background:${bg};border:1px solid ${ac}"><b style="background:${ac}"></b><i style="background:${tx}"></i><i style="background:${tx}"></i></span></span>`;
    return `<span class="lrt-th-comp" style="border-radius:10px;background:${bg};border:1px solid ${ac}"><i style="background:${tx}"></i></span>`;
}
function plainThumb(part, id) {
    const ic = { pan: 'fa-window-maximize', bar: 'fa-bars' }[part] || 'fa-swatchbook';
    return `<i class="fa-solid ${ic} lrt-hc-ic" aria-hidden="true"></i>`;
}
const THUMB = { box: boxThumb, avatar: avatarThumb, names: namesThumb, comp: id => (OWN_LOOKS.includes(id) || id === 'none' ? lookThumb('comp', id) : compThumb(id)), pan: id => lookThumb('pan', id), bar: id => lookThumb('bar', id) };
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
    if (!id?.startsWith?.('my:')) { const e = builtIns()[part]?.find(x => x.id === id || x.sameAs.includes(id)); return e?.from ? 'from ' + lookName(e.from) : 'built in'; }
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
    const sel = SELECT[part]?.();
    if (!sel) return { sel: null, cur: '', mine: [], built: [] };
    const s = store(), mineKeys = part === 'text' ? s.fontSets || {} : part === 'colours' ? s.palettes || {} : {};
    const mine = [], built = [];
    for (const o of sel.options) {
        if (o.disabled || !o.value && part !== 'colours' && part !== 'text') continue;
        if (!o.value) continue;
        const e = { id: o.value, name: o.textContent.replace(/ \(changed\)$/, ''), note: o.parentElement?.tagName === 'OPTGROUP' ? o.parentElement.label : '' };
        (mineKeys[o.value] ? mine : built).push(e);
    }
    return { sel, cur: sel.value, mine, built };
}
function choiceThumb(part, id) {
    const q = v => safe(v).replace(/"/g, "'");
    if (part === 'colours') {
        const c = store().palettes?.[id]?.colors || BUILTIN_PALETTES[id]?.colors || {};
        return `<span class="lrt-th-sw">${['bg', 'surface', 'gold', 'quote', 'text'].map(k => `<i style="background:${safe(c[k]) || 'transparent'}"></i>`).join('')}</span>`;
    }
    if (part === 'text') {
        const f = store().fontSets?.[id] || BUILTIN_FONT_SETS[id] || {};
        if (f.fontCss && $id('lrt-body')?.dataset.page === 'p-text' && !document.querySelector(`link[data-lrt-fs="${CSS.escape(id)}"]`) && /^https:\/\//.test(f.fontCss)) {
            const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = f.fontCss; l.dataset.lrtFs = id; document.head.append(l);
        }
        return `<span class="lrt-th-font"><b style="font-family:${q(f.headingFont)}">Evie</b><i style="font-family:${q(f.chatFont)}">"It would be rude."</i></span>`;
    }
    if (part === 'breaks') return `<span class="lrt-th-hr"><i></i><b>${id === 'values' ? '' : '✦'}</b><i></i></span>`;
    if (part === 'bg') return `<i class="fa-solid ${id === 'none' ? 'fa-ban' : 'fa-mountain-sun'} lrt-hc-ic"></i>`;
    if (part === 'icons') return '<span class="lrt-th-icons"><i class="fa-solid fa-gear"></i><i class="fa-solid fa-user"></i><i class="fa-solid fa-book"></i><i class="fa-solid fa-image"></i></span>';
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
    const c = selectChoices(part), e = [...c.mine, ...c.built].find(x => x.id === c.cur);
    const own = { text: "This theme's own fonts", colours: "This theme's own colours" }[part];
    return { id: c.cur, name: e?.name || own || '—', origin: c.mine.some(x => x.id === c.cur) ? 'yours' : e?.note || (e ? 'built in' : 'changed from its set'), thumb: choiceThumb(part, c.cur), n: 0, rest: '' };
}
function renderHome(s, p) {
    const box = $id('lrt-home');
    if (!box || box.closest('[hidden]')) return;
    const cards = PART_PAGES.map(([part, pg, name, icon]) => {
        const u = inUse(s, p, part);
        return `<button type="button" class="lrt-hc${u.rest ? ' is-resting' : ''}" data-goto="${pg}"${u.rest ? ` title="${esc(REST_NOTE[u.rest])}"` : ''}>
          <span class="lrt-hc-thumb">${u.thumb}</span>
          <span class="lrt-hc-meta"><small>${esc(name)}</small><b>${esc(u.name)}</b><em>${u.rest ? `<i class="fa-solid fa-moon"></i> resting: ${u.rest === 'pcard' ? 'the portrait card is on' : 'a brought-in design is on'}` : esc(u.origin) + (u.n ? ` · ${u.n} changed` : '')}</em></span></button>`;
    }).join('');
    const html = `<div class="lrt-home-head"><h2>${esc(p.name)} is using</h2><span>Click a part to pick another style for it, or make your own.</span></div>
      <div class="lrt-hcs">${cards}
        <button type="button" class="lrt-hc lrt-hc-save" data-goto="themes"><span class="lrt-hc-meta"><b>Save these picks as a theme</b><em>Saves one pick per part, with the colours and fonts, as a theme you can switch to, share or export.</em></span></button>
      </div>
      <p class="lrt-note">"from Glass" means a built-in style taken from that look. "yours" means a style you saved. Each part's detailed rows are on its page, under Edit rows.</p>`;
    if (box.dataset.html !== html) { box.innerHTML = html; box.dataset.html = html; }
}
function card(part, e, cur, s) {
    const on = e.id === cur;
    const mine = e.id.startsWith('my:'), owned = mine && !!s[ROW_PARTS[part]?.key]?.[e.id.slice(3)]?.owner;
    const th = ROWS.has(part) ? thumb(part, e.id) : choiceThumb(part, e.id);
    return `<div class="lrt-sc${on ? ' is-on' : ''}" data-part="${part}" data-id="${esc(e.id)}">
        <button type="button" class="lrt-sc-use" data-use="${esc(e.id)}" title="${on ? 'In use' : 'Use this for the ' + esc(PART_NAME[part].toLowerCase())}" aria-pressed="${on}">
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
        mine = yours(s, part, true).filter(y => !y.owner || y.owner === id).map(y => ({ id: y.id, name: y.name, note: y.owner ? "this theme's own" : 'yours' }));
        built = builtIns()[part].map(e => ({ id: e.id, name: e.name, note: e.desc || (e.from ? (e.sameAs.length ? `${lookName(e.from)} and ${e.sameAs.length} more` : lookName(e.from)) : 'built in') }));
        if (!cur.startsWith('my:') && !built.some(e => e.id === cur)) cur = builtIns()[part].find(b => b.sameAs.includes(cur))?.id || cur;
    } else ({ mine, built } = selectChoices(part));
    if (el.closest('.lrt-tab-panel') && !el.closest('.lrt-tab-panel').hidden) renderTop(el, s, p, u);
    const html = `
      ${u.rest ? `<div class="lrt-gal-rest"><i class="fa-solid fa-moon"></i><span>${esc(REST_NOTE[u.rest])}</span>${u.rest === 'pcard' ? '<button type="button" class="menu_button lrt-cz-tool" data-pcardoff="1">Turn the portrait card off</button>' : '<button type="button" class="menu_button lrt-cz-tool" data-goto="p-box|box">Go to Design</button>'}</div>` : ''}
      ${mine.length ? `<div class="lrt-gal-row"><h4 class="lrt-gal-h">Yours</h4><span>${mine.length} style${mine.length === 1 ? '' : 's'}</span></div><div class="lrt-scs">${mine.map(e => card(part, e, cur, s)).join('')}</div>` : ''}
      <div class="lrt-gal-row"><h4 class="lrt-gal-h">Built in</h4><span>${{ box: 'one from each look that draws a box', text: 'font sets', colours: 'palettes', breaks: 'every look\'s scene break', bg: 'scenes', icons: 'icon sets' }[part] || 'one from each look'}</span></div>
      <div class="lrt-scs">${built.map(e => card(part, e, cur, s)).join('')}</div>
      <p class="lrt-note">${ROWS.has(part) ? 'Point at a style to try it in the preview and your chat; click to use it. ' : 'Click to use it. '}Edit rows opens this part's detailed settings beside the preview.</p>`;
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
        <em>${esc(u.origin)}. ${changed}${ROWS.has(part) && !u.n && !String(u.id).startsWith('my:') ? 'Change any row and it becomes your own style.' : ''}</em>
        <span class="lrt-gal-acts">
          <button type="button" class="menu_button lrt-cz-tool${editing ? ' is-on' : ''}" data-rows="1" aria-expanded="${!!editing}"><i class="fa-solid fa-sliders"></i>${editing ? 'Done' : 'Edit rows'}</button>
          ${ROWS.has(part) ? `<button type="button" class="menu_button lrt-cz-tool" data-keep="${part}" title="Keep the ${esc(PART_NAME[part].toLowerCase())} as it is now as a style of your own, to use on any theme"><i class="fa-solid fa-copy"></i>Duplicate</button>` : ''}
        </span>`);
    put($id('lrt-ed-bar'), `<span><small>Editing</small><b title="${esc(u.name)}">${esc(u.name)}</b></span><span class="lrt-pp-sp"></span>
        ${ROWS.has(part) ? `<button type="button" class="menu_button lrt-cz-tool" data-keep="${part}"><i class="fa-solid fa-copy"></i>Save as a style</button>` : ''}
        <button type="button" class="menu_button lrt-cz-tool lrt-ed-done" data-rows="1"><i class="fa-solid fa-check"></i>Done</button>`);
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
/** Use a style for a part. Your changes to the part (a style of the theme's own) are kept under Yours. */
function useStyle(part, id) {
    const s = store(), p = active(), R = ROW_PARTS[part], PT = PARTS[part === 'avatar' ? 'avatar' : part];
    const cur = p.picks?.[part];
    if (cur?.startsWith('my:')) {
        const st = s[R.key]?.[cur.slice(3)];
        if (st?.owner) { delete st.owner; toastr.info(`Your ${PART_NAME[part].toLowerCase()} is kept under Yours as "${st.name}".`); }
    }
    PT.startFrom(p, id, false);
    PT.settle?.(p, '');
    commit(); syncPanel();
}
/** A single-choice part: set its select, whose own handler applies and commits */
function useChoice(part, id) {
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
    const nm = await ctx().Popup.show.input('Save as a style', `A name for this ${PART_NAME[part].toLowerCase()} style. It shows under Yours on every theme.`, `${p.name} ${PART_NAME[part].toLowerCase()}`);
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
}
function tryStyle(part, id) {
    const p = active();
    if (trying && trying.key === part + '|' + id) return;
    if (trying) restoreTry(); else trying = { pid: effectiveId(), snap: structuredClone(p) };
    trying.key = part + '|' + id;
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
    const body = $id('lrt-body');
    body.addEventListener('click', e => {
        const t = e.target.closest('[data-use], [data-keep], [data-ren], [data-del], [data-theme], [data-newfrom], [data-press], [data-pcardoff], [data-rows], [data-newstyle]');
        if (!t || !body.contains(t)) return;
        const part = t.closest('[data-part]')?.dataset.part;
        if (t.dataset.use) { endTry(); if (ROWS.has(part)) useStyle(part, t.dataset.use); else useChoice(part, t.dataset.use); }
        else if (t.dataset.rows) showRows(!$id('lrt-body').classList.contains('lrt-cz-editing'));
        else if (t.dataset.newstyle) newStyle(t.dataset.newstyle);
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
        if (!ROWS.has(part)) return;
        tryTimer = setTimeout(() => tryStyle(part, id), 140);
    });
    body.addEventListener('mouseout', e => {
        if (!e.target.closest?.('.lrt-sc-use') || e.relatedTarget?.closest?.('.lrt-sc-use')) return;
        clearTimeout(tryTimer);
        endTimer = setTimeout(endTry, 120);
    });
}
