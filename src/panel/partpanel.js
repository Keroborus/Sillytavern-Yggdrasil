// 3.39–3.40: the parts of the Customize window that are rows of plain values (the avatar, the message
// box…): the style each starts from, greyed rows with the reason, typed-in custom lines, Save as a
// style and Start from another style. Each part is described once in PARTS below.

import * as A from '../settings/avatar.js';
import * as B from '../settings/box.js';
import * as N from '../settings/names.js';
import * as C from '../settings/comp.js';
import * as PN from '../settings/pan.js';
import * as BR from '../settings/bar.js';
import { active, store } from '../settings/store.js';
import { isFamily, lookName, optionLabel, pieceOf } from '../settings/registry.js';
import { builtInName } from '../settings/catalog.js';
import { AVATAR_SHAPES, OWN_LOOKS } from '../settings/defaults.js';
import { PORT_LOOKS } from '../settings/ports.js';
import { ctx } from '../st.js';
import { listable } from '../settings/picks.js';   // 3.80
import { esc } from '../util/dom.js';
import { commit, syncPanel } from './panel.js';

const $id = id => document.getElementById(id);
const getPath = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
const aroundOf = p => pieceOf(p, 'around');
const name = (list, v) => list.find(([id]) => id === v)?.[1]?.replace('…', '');

// ----------------------------------------------------------- the parts ---
export const PARTS = {
    avatar: {
        noun: 'avatar', test: /^(av\.|chat\.(avatar|shape|avRadius)$|\$frame$)/, stylesKey: 'avStyles',
        fromOf: p => p.av?.from || p.look, setFrom: (p, id) => { p.av.from = id; },
        changed: p => A.changedPaths(p, pieceOf), startFrom: (p, id, keep) => A.startFrom(p, id, keep, pieceOf),
        presetValue: (p, path) => A.presetValue(p, path), write: (p, path, v) => A.writePath(p, path, v),
        values: p => A.valuesOf(p, pieceOf), read: A.readPath,
        reasons: p => A.reasons(p, pieceOf, aroundOf), settle: (p, path) => A.settle(p, path, pieceOf),
        snapshot: p => { const v = A.valuesOf(p, pieceOf); return { kind: v.kind, shape: v.shape, radius: v.radius, frame: v.frame, av: { ...v.av, from: '' } }; },
        LABEL: { 'chat.avatar': 'Kind', 'chat.shape': 'Shape', 'chat.avRadius': 'Corner rounding', '$frame': 'Frame', 'av.border': 'Border', 'av.line': 'Border line', 'av.thick': 'Border thickness', 'av.color': 'Border colour', 'av.alpha': 'Border strength', 'av.gap': 'Border gap', 'av.css': 'Custom border', 'av.inner': 'Inner border', 'av.ring2': 'Second ring', 'av.glow': 'Glow or shadow', 'av.glowSize': 'Glow size', 'av.glowColor': 'Glow colour' },
        show(path, v) {
            if (path === '$frame') return v ? (v === 'ornate' ? 'Parchment ornate' : optionLabel('avatar', v).split(':')[0]) : 'None';
            return name({ 'chat.avatar': A.AV_KINDS, 'av.line': A.AV_LINES, 'av.color': A.AV_COLORS, 'av.glow': A.AV_GLOWS, 'av.glowColor': A.AV_COLORS, 'chat.shape': AVATAR_SHAPES }[path] || [], v);
        },
    },
    box: {
        noun: 'message box', test: /^(box\.|chat\.(mesBorder|mesShadow|style|mesSurface|mesEdge|userSide|cornerMirror)$|chat\.mesCorner(\.|$)|onbox\.shape)/, stylesKey: 'boxStyles',
        fromOf: B.fromOf, setFrom: (p, id) => { p.box.from = id; },
        changed: p => B.changedPaths(p), startFrom: (p, id, keep) => B.startFrom(p, id, keep),
        presetValue: (p, path) => B.presetValue(p, path), write: (p, path, v) => B.writePath(p, path, v),
        values: p => B.valuesOf(p), read: B.readPath,
        reasons: p => B.reasons(p), settle: () => '',
        snapshot: p => { const v = B.valuesOf(p); return { border: v.border, depth: v.depth, box: { ...v.box, from: '' }, msg: { ...v.msg }, shape: { ...v.shape } }; },
        LABEL: { 'chat.style': 'Look', 'chat.mesSurface': 'Surface', 'chat.mesEdge': 'Paper edge', 'chat.userSide': 'Alternate sides', 'chat.mesCorner': 'Corners', 'chat.cornerMirror': 'Mirror corners', 'onbox.shape': 'Box shape', 'onbox.shapeDepth': 'Shape depth', 'onbox.shapeLine': 'Shape outline', 'onbox.shapeColor': 'Shape colour', 'onbox.shapeWidth': 'Shape thickness', 'onbox.shapeGlow': 'Shape glow', 'box.fill': 'Fill', 'box.pad': 'Space inside', 'chat.mesBorder': 'Border drawn from', 'chat.mesShadow': 'Depth drawn from', 'box.border': 'Border', 'box.line': 'Border line', 'box.thick': 'Border thickness', 'box.color': 'Border colour', 'box.alpha': 'Border strength', 'box.sides': 'Which sides', 'box.css': 'Custom border', 'box.inner': 'Inner line', 'box.shadow': 'Shadow or glow', 'box.shadowSize': 'Shadow size', 'box.shadowColor': 'Shadow colour', 'box.shadowCss': 'Custom shadow' },
        show(path, v) {
            const src = [['values', 'The rows'], ['look', "The design's own"]];
            if (path === 'chat.mesCorner') { try { const c = JSON.parse(v); return c.mode === 'custom' ? `${c.tl} ${c.tr} ${c.br} ${c.bl}px${c.cut ? ', cut' : ''}` : 'Theme default'; } catch { return v; } }
            if (path === 'box.fill') return v === 'none' ? 'None' : "The look's own";
            return name({ 'chat.mesBorder': [...src, ...B.BOX_BORDER_ART], 'chat.mesShadow': [...src, ...B.BOX_SHADOW_ART], 'box.line': B.BOX_LINES, 'box.color': B.BOX_COLORS, 'box.sides': B.BOX_SIDES, 'box.shadow': B.BOX_SHADOWS, 'box.shadowColor': B.BOX_COLORS }[path] || [], v);
        },
    },
    comp: {
        noun: 'typing box', test: /^(comp\.(?!from$)|iface\.composer$)/, stylesKey: 'compStyles',
        fromOf: C.fromOf, setFrom: (p, id) => { p.comp.from = id; },
        changed: p => C.changedPaths(p), startFrom: (p, id, keep) => C.startFrom(p, id, keep),
        presetValue: (p, path) => C.presetValue(p, path), write: (p, path, v) => C.writePath(p, path, v),
        values: p => C.valuesOf(p), read: C.readPath,
        reasons: p => C.reasons(p), settle: () => '',
        snapshot: p => { const v = C.valuesOf(p); return { design: v.design, comp: { ...v.comp, from: '' } }; },
        LABEL: { 'iface.composer': 'Drawn from', 'comp.fill': 'Fill', 'comp.fillHex': 'Fill colour', 'comp.fillAlpha': 'Fill strength', 'comp.blur': 'Blur behind', 'comp.blurSize': 'Blur', 'comp.border': 'Border', 'comp.line': 'Border line', 'comp.thick': 'Border thickness', 'comp.color': 'Border colour', 'comp.hex': 'Border colour (your own)', 'comp.alpha': 'Border strength', 'comp.sides': 'Which sides', 'comp.css': 'Custom border', 'comp.rounding': 'Rounding', 'comp.radius': 'How round', 'comp.round': 'Which corners', 'comp.shadow': 'Shadow or glow', 'comp.shadowSize': 'Shadow size', 'comp.shadowColor': 'Shadow colour', 'comp.shadowHex': 'Shadow colour (your own)', 'comp.shadowAlpha': 'Shadow strength', 'comp.shadowCss': 'Custom shadow', 'comp.focus': 'While typing', 'comp.font': 'Font', 'comp.prompt': 'Prompt mark', 'comp.promptText': 'Mark' },
        show(path, v) {
            if (path === 'iface.composer') return v === 'values' ? 'The rows' : v === 'look' ? "The style's own design" : name(C.COMP_ART, v) || optionLabel('composer', v);
            if (path === 'comp.radius') return Number(v) >= 999 ? 'Round ends' : v + ' px';
            return name({ 'comp.fill': C.COMP_FILLS, 'comp.blur': C.COMP_BLURS, 'comp.rounding': C.COMP_ROUNDING, 'comp.line': C.COMP_LINES, 'comp.color': C.COMP_COLORS, 'comp.sides': C.COMP_SIDES, 'comp.round': C.COMP_ROUND, 'comp.shadow': C.COMP_SHADOWS, 'comp.shadowColor': C.COMP_COLORS, 'comp.focus': C.COMP_FOCUS, 'comp.font': C.COMP_FONTS, 'comp.prompt': C.COMP_PROMPTS }[path] || [], v);
        },
    },
    bar: {
        noun: 'page, rail and menus', test: /^(bar\.(?!from$)|finish\.chrome$)/, stylesKey: 'barStyles',
        fromOf: BR.fromOf, setFrom: (p, id) => { p.bar.from = id; },
        changed: p => BR.changedPaths(p), startFrom: (p, id, keep) => BR.startFrom(p, id, keep),
        presetValue: (p, path) => BR.presetValue(p, path), write: (p, path, v) => BR.writePath(p, path, v),
        values: p => BR.valuesOf(p), read: BR.readPath,
        reasons: p => BR.reasons(p), settle: () => '',
        snapshot: p => { const v = BR.valuesOf(p); return { chrome: v.chrome === 'look' ? p.look : v.chrome, bar: { ...v.bar, from: '' } }; },
        LABEL: { 'bar.hover': 'Hover', 'bar.hoverColor': 'Hover colour', 'bar.hoverHex': 'Hover colour (your own)', 'bar.hoverIcon': 'Icon on hover', 'bar.hoverIconHex': 'Icon on hover (your own)', 'bar.hoverShape': 'Hover shape', 'bar.hoverGrow': 'Grow on hover', 'finish.chrome': 'Page, rail and menus', 'bar.fill': 'Rail fill', 'bar.fillHex': 'Rail colour', 'bar.fillAlpha': 'Rail strength', 'bar.edge': 'Edge line', 'bar.edgeThick': 'Edge thickness', 'bar.edgeColor': 'Edge colour', 'bar.edgeAlpha': 'Edge strength', 'bar.shadow': 'Shadow or glow', 'bar.shadowSize': 'Shadow size', 'bar.shadowColor': 'Shadow colour', 'bar.shadowAlpha': 'Shadow strength', 'bar.shadowCss': 'Custom shadow', 'bar.icons': 'Icons', 'bar.iconHex': 'Icon colour', 'bar.active': 'Open menu icon', 'bar.activeHex': 'Open menu icon colour' },
        show(path, v) {
            if (path === 'finish.chrome') return v === 'look' ? "The theme's style" : v === 'none' ? 'Plain' : lookName(v);
            return name({ 'bar.fill': BR.BAR_FILLS, 'bar.edge': BR.BAR_EDGES, 'bar.edgeColor': BR.BAR_COLORS, 'bar.shadow': BR.BAR_SHADOWS, 'bar.shadowColor': BR.BAR_COLORS, 'bar.icons': BR.BAR_ICONS, 'bar.active': BR.BAR_ICONS, 'bar.hover': BR.BAR_HOVERS, 'bar.hoverColor': BR.BAR_COLORS, 'bar.hoverIcon': BR.BAR_HOVER_ICONS, 'bar.hoverShape': BR.BAR_HOVER_SHAPES }[path] || [], v) || v;
        },
    },
    pan: {
        noun: 'panels', test: /^(pan\.(?!from$)|iface\.panels$)/, stylesKey: 'panStyles',
        fromOf: PN.fromOf, setFrom: (p, id) => { p.pan.from = id; },
        changed: p => PN.changedPaths(p), startFrom: (p, id, keep) => PN.startFrom(p, id, keep),
        presetValue: (p, path) => PN.presetValue(p, path), write: (p, path, v) => PN.writePath(p, path, v),
        values: p => PN.valuesOf(p), read: PN.readPath,
        reasons: p => PN.reasons(p), settle: () => '',
        snapshot: p => { const v = PN.valuesOf(p); return { design: v.design, pan: { ...v.pan, from: '' } }; },
        LABEL: { 'iface.panels': 'Drawn from', 'pan.fill': 'Fill', 'pan.fillHex': 'Fill colour', 'pan.fillAlpha': 'Fill strength', 'pan.texture': 'Texture', 'pan.blur': 'Blur behind', 'pan.blurSize': 'Blur', 'pan.border': 'Border', 'pan.line': 'Border line', 'pan.thick': 'Border thickness', 'pan.color': 'Border colour', 'pan.alpha': 'Border strength', 'pan.css': 'Custom border', 'pan.shadow': 'Shadow or glow', 'pan.shadowSize': 'Shadow size', 'pan.shadowColor': 'Shadow colour', 'pan.shadowAlpha': 'Shadow strength', 'pan.shadowCss': 'Custom shadow', 'pan.hFont': 'Heading font', 'pan.hSize': 'Heading size', 'pan.hCase': 'Heading case', 'pan.hSpace': 'Heading spacing', 'pan.hColor': 'Heading colour', 'pan.hRule': 'Line under headings', 'pan.hPrefix': 'Heading mark' },
        show(path, v) {
            if (path === 'iface.panels') return v === 'values' ? 'The rows' : v === 'look' ? "The style's own design" : optionLabel('panels', v);
            if (path === 'pan.hPrefix') return v || 'None';
            return name({ 'pan.fill': PN.PAN_FILLS, 'pan.texture': PN.PAN_TEXTURES, 'pan.blur': PN.PAN_BLURS, 'pan.border': PN.PAN_BORDERS, 'pan.line': PN.PAN_LINES, 'pan.color': PN.PAN_COLORS, 'pan.shadow': PN.PAN_SHADOWS, 'pan.shadowColor': PN.PAN_COLORS, 'pan.hFont': PN.PAN_HFONTS, 'pan.hSize': PN.PAN_HSIZES, 'pan.hCase': PN.PAN_HCASES, 'pan.hSpace': PN.PAN_HSPACES, 'pan.hColor': PN.PAN_HCOLORS, 'pan.hRule': PN.PAN_HRULES }[path] || [], v);
        },
    },
    names: {
        noun: 'name', test: /^names\.(?!charColor$|userColor$|from$)/, stylesKey: 'nameStyles',
        fromOf: N.fromOf, setFrom: (p, id) => { p.names.from = id; },
        changed: p => N.changedPaths(p), startFrom: (p, id, keep) => N.startFrom(p, id, keep),
        presetValue: (p, path) => N.presetValue(p, path), write: (p, path, v) => N.writePath(p, path, v),
        values: p => N.valuesOf(p), read: N.readPath,
        reasons: p => N.reasons(p, pieceOf), settle: () => '',
        snapshot: p => ({ names: { ...N.valuesOf(p).names } }),
        LABEL: { 'names.font': 'Font', 'names.size': 'Size', 'names.weight': 'Weight', 'names.case': 'Letter case', 'names.spacing': 'Letter spacing', 'names.italic': 'Italic', 'names.glow': 'Glow or shadow', 'names.glowSize': 'Glow size', 'names.glowColor': 'Glow colour', 'names.glowCss': 'Custom glow', 'names.ul': 'Underline', 'names.ulThick': 'Underline thickness', 'names.ulColor': 'Underline colour' },
        show(path, v) {
            if (path === 'names.font') return v || "The style's heading font";
            if (path === 'names.size' || path === 'names.spacing') return Number(v).toFixed(2) + 'em';
            return name({ 'names.glow': N.NAME_GLOWS, 'names.ul': N.NAME_ULS, 'names.glowColor': A.AV_COLORS, 'names.ulColor': A.AV_COLORS, 'names.case': [['none', 'As written'], ['uppercase', 'Capitals'], ['small-caps', 'Small caps'], ['capitalize', 'Capitalised']] }[path] || [], v);
        },
    },
};
export const partOf = path => Object.values(PARTS).find(pt => pt.test.test(path));
const myStyles = part => store()[part.stylesKey] || {};
const boxStyleName = id => B.BOX_STYLES.find(([k]) => k === id)?.[1];   // 3.81
// 3.84.4: built-in styles are called what they are (catalog.js), the same as in the galleries
const keyOf = part => Object.keys(PARTS).find(k => PARTS[k] === part);
const builtName = (part, id) => builtInName(keyOf(part), id)[0];
const styleName = (part, id) => id?.startsWith('my:') ? (myStyles(part)[id.slice(3)]?.name || 'Your style') : boxStyleName(id) || builtName(part, id);
const choicesFor = part => [['none', builtName(part, 'none')], ...(part === PARTS.box ? B.BOX_STYLES.map(([id, nm]) => [id, nm]) : []), ...OWN_LOOKS.map(id => [id, builtName(part, id)]), ...PORT_LOOKS.map(id => [id, builtName(part, id)]), ...Object.entries(listable(myStyles(part))).map(([id, m]) => ['my:' + id, m.name || 'My style'])];

// ------------------------------------------------------------- sync ---
/** Everything on these pages that isn't a plain bound control. Called from syncPanel and after each change */
export function syncParts() {
    const body = $id('lrt-body');
    if (!body?.querySelector('.lrt-avfrom')) return;
    const p = active();
    // the buttons rows
    for (const seg of body.querySelectorAll('[data-seg]')) {
        let v = String(getPath(p, seg.dataset.seg) ?? '');
        if (seg.dataset.seg === 'chat.avatar' && (v === 'own' || v === 'tall')) v = v === 'own' ? 'picture' : 'portrait';
        const blocked = seg.dataset.seg === 'av.line' ? new Set(A.lineChoices(p, pieceOf).filter(c => c[2]).map(c => c[0])) : null;
        for (const b of seg.querySelectorAll('button[data-v]')) {
            const on = b.dataset.v === v;
            b.classList.toggle('is-on', on); b.setAttribute('aria-checked', String(on));
            b.disabled = !!blocked?.has(b.dataset.v);
            b.title = b.disabled ? 'Not with this shape or kind' : '';
        }
    }
    // the avatar's frame from a style
    const fr = $id('lrt-avframe');
    if (fr) {
        if (!fr.options.length) {
            const opts = [['', 'No frame'], ['ornate', 'Ornate double line with filigree corners'], ...PORT_LOOKS.filter(id => isFamily('avatar', id)).map(id => [id, optionLabel('avatar', id)])];
            fr.innerHTML = opts.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('');
        }
        fr.value = A.valuesOf(p, pieceOf).frame;
    }
    // what each custom field reads as
    for (const el of body.querySelectorAll('[data-parse]')) {
        const r = A.parseNote(el.dataset.parseKind, getPath(p, el.dataset.parse));
        el.textContent = r.text; el.classList.toggle('is-bad', !r.ok);
        el.closest('.lrt-custom')?.querySelector('input')?.classList.toggle('is-bad', !r.ok);
    }
    // rows that can't apply, greyed with the reason
    const why = Object.assign({}, ...Object.values(PARTS).map(pt => pt.reasons(p)));
    for (const wrap of body.querySelectorAll('[data-why]')) {
        const r = why[wrap.dataset.why] || '';
        const row = wrap.querySelector('.lrt-item');
        if (!row) continue;
        row.classList.toggle('is-blocked', !!r);
        let note = row.querySelector(':scope > .lrt-item-text > .lrt-why');
        if (r && !note) { note = document.createElement('em'); note.className = 'lrt-why'; row.querySelector(':scope > .lrt-item-text')?.append(note); }
        if (note) { note.textContent = r; note.hidden = !r; }
        for (const el of row.querySelectorAll('input, select, button')) if (!el.classList.contains('lrt-rs')) el.tabIndex = r ? -1 : 0;
    }
    // the style each part starts from
    for (const strip of body.querySelectorAll('.lrt-avfrom[data-part]')) {
        const part = PARTS[strip.dataset.part];
        if (!part) continue;
        const n = part.changed(p).length, from = styleName(part, part.fromOf(p));
        strip.querySelector('.lrt-pf-name').textContent = from;
        strip.querySelector('.lrt-pf-n').textContent = n ? `${n} changed` : 'Nothing changed';
        strip.querySelector('.lrt-pf-n').classList.toggle('is-changed', !!n);
        strip.querySelector('.lrt-pf-reset-l').textContent = `Reset to ${from}`;
        strip.querySelector('.lrt-pf-reset').disabled = !n;
    }
}

// ------------------------------------------------------------ change ---
/** After a part's value changed: make the others fit it, then save and redraw */
export function partChanged(path) {
    const msg = partOf(path)?.settle(active(), path);
    if (msg) toastr.info(msg);
    commit(); syncPanel();
}
/** For panel.js's bound controls: a part's value changed by hand */
export function partSettle(path) {
    const part = partOf(path);
    if (!part) return false;
    const msg = part.settle(active(), path);
    if (msg) { toastr.info(msg); syncPanel(); }
    syncParts();
    return true;
}

// ---------------------------------------------------------- dialogs ---
function rowsTable(part, p, id, keep) {
    const scratch = structuredClone(p);
    const moved = part.startFrom(scratch, id, keep);
    const mine = keep ? part.changed(p) : [];
    const now = part.values(p), after = part.values(scratch);
    const show = (vals, path) => {
        const v = part.read(vals, path);
        const named = part.show(path, v);
        if (named) return named;
        if (typeof v === 'boolean') return v ? 'On' : 'Off';
        return v === '' || v == null ? '—' : String(v);
    };
    // a typed-in custom line or shadow only matters while Custom… is picked
    const KIND = { 'bar.shadowCss': ['bar.shadow', 'custom'], 'pan.css': ['pan.line', 'custom'], 'pan.shadowCss': ['pan.shadow', 'custom'], 'comp.css': ['comp.line', 'custom'], 'comp.shadowCss': ['comp.shadow', 'custom'], 'names.glowCss': ['names.glow', 'custom'], 'box.shadowCss': ['box.shadow', 'custom'], 'box.css': ['box.line', 'custom'], 'av.css': ['av.line', 'custom'], 'av.glowCss': ['av.glow', 'custom'] };
    const used = x => !KIND[x] || [now, after].some(v => part.read(v, KIND[x][0]) === KIND[x][1]);
    const paths = [...new Set([...moved, ...mine])].filter(x => part.LABEL[x] && used(x));
    if (!paths.length) return `<p class="lrt-note">Nothing changes: the ${part.noun} already matches.</p>`;
    return `<table class="lrt-avsw-tb"><thead><tr><th scope="col">Row</th><th scope="col">Now</th><th scope="col">After</th></tr></thead><tbody>${paths.map(x => {
        const kept = mine.includes(x);
        return `<tr><td>${part.LABEL[x]}</td><td>${esc(show(now, x))}</td><td class="${kept ? 'is-kept' : ''}">${esc(show(after, x))}${kept ? ' <small>yours, kept</small>' : ''}</td></tr>`;
    }).join('')}</tbody></table>`;
}
function openSwitch(part) {
    const box = $id('lrt-avsw'), p = active();
    if (!box) return;
    const n = part.changed(p).length;
    const choices = choicesFor(part).filter(([id]) => id !== part.fromOf(p));
    let pick = choices.find(([id]) => id === p.look)?.[0] || choices[0][0], keep = true, whole = false;
    const draw = () => {
        const canWhole = OWN_LOOKS.includes(pick) || PORT_LOOKS.includes(pick);
        if (!canWhole) whole = false;
        box.innerHTML = `
          <div class="lrt-avsw-card">
            <header><h3 id="lrt-avsw-title">Start the ${part.noun} from another style</h3><button type="button" class="lrt-avsw-x" data-sw="cancel" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></header>
            <div class="lrt-avsw-body">
              <label class="lrt-avsw-field"><span>Style</span><select class="text_pole" data-sw="pick">${choices.map(([id, l]) => `<option value="${esc(id)}"${id === pick ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
              <div class="lrt-avsw-field"><span>Use it for</span><div class="lrt-seg" role="radiogroup" aria-label="Use it for">
                <button type="button" role="radio" data-sw="part" aria-checked="${!whole}" class="${!whole ? 'is-on' : ''}"><span>Just the ${part.noun}</span></button>
                <button type="button" role="radio" data-sw="whole" aria-checked="${whole}" class="${whole ? 'is-on' : ''}" ${canWhole ? '' : `disabled title="Your own styles are for the ${part.noun} only"`}><span>The whole theme's style</span></button></div></div>
              ${n ? `<p class="lrt-note">You've changed ${n} thing${n === 1 ? '' : 's'} on this ${part.noun}.</p>
              <label class="lrt-avsw-choice${keep ? ' is-on' : ''}"><input type="radio" name="lrt-avsw-keep" data-sw="keep" ${keep ? 'checked' : ''}><span><b>Keep my changes</b>The new style fills in everything else; your changes stay, with their gold dots.</span></label>
              <label class="lrt-avsw-choice${!keep ? ' is-on' : ''}"><input type="radio" name="lrt-avsw-keep" data-sw="replace" ${!keep ? 'checked' : ''}><span><b>Replace everything</b>Every ${part.noun} row becomes the new style's. Your changes are dropped.</span></label>` : ''}
              ${whole ? '<p class="lrt-note">The whole theme takes this style: every part starts from it (keeping your changes if you chose to), and messages, names, panels and the rest follow it. Your palette and font set stay.</p>' : ''}
              ${rowsTable(part, p, pick, keep)}
            </div>
            <footer><button type="button" class="menu_button" data-sw="cancel">Cancel</button><button type="button" class="menu_button lrt-avsw-go" data-sw="go">Start from ${esc(styleName(part, pick))}</button></footer>
          </div>`;
    };
    draw();
    box.hidden = false;
    box.onchange = e => {
        const t = e.target.dataset.sw;
        if (t === 'pick') pick = e.target.value;
        if (t === 'keep') keep = true;
        if (t === 'replace') keep = false;
        draw();
    };
    box.onclick = e => {
        const t = e.target.closest('[data-sw]')?.dataset.sw;
        if (e.target === box || t === 'cancel') { box.hidden = true; return; }
        if (t === 'part') { whole = false; draw(); }
        if (t === 'whole') { whole = true; draw(); }
        if (t === 'go') {
            const q = active();
            if (whole) styleChosen(q, pick, keep);
            else { part.startFrom(q, pick, keep); part.settle(q, ''); }
            box.hidden = true;
            commit(); syncPanel();
            toastr.success(`The ${whole ? 'theme' : part.noun} now starts from ${styleName(part, pick)}${keep && n ? ', with your changes kept' : ''}.`);
        }
    };
}
async function saveStyle(part) {
    const p = active();
    const nm = await ctx().Popup.show.input('Save as a style', `A name for these ${part.noun} choices. The style shows in Start from another style, on any theme.`, `${p.name} ${part.noun}`);
    if (!nm) return;
    const s = store(), id = Date.now().toString(36);
    s[part.stylesKey] = { ...(s[part.stylesKey] || {}), [id]: { name: String(nm).trim().slice(0, 40), preset: part.snapshot(p) } };
    part.setFrom(p, 'my:' + id);
    commit(); syncPanel();
    toastr.success(`Saved as "${s[part.stylesKey][id].name}". Start any theme's ${part.noun} from it with Start from another style.`);
}

// ------------------------------------------------------------- bind ---
export function bindParts() {
    const body = $('#lrt-body');
    body.on('click', '[data-seg] button[data-v]', function () {
        const path = this.closest('[data-seg]').dataset.seg, v = this.dataset.v;
        const p = active();
        if (path === 'chat.avatar') {
            // a brought-in style's frame only draws its own picture: a portrait or a letter takes it off
            if (['portrait', 'panel', 'letter'].includes(v) && isFamily('avatar', pieceOf(p, 'avatar'))) { A.setFrame(p, ''); toastr.info('Frame from a style taken off: it only draws its own picture.'); }
            p.chat.avatar = v === 'picture' && p.chat.avatar === 'own' && isFamily('avatar', pieceOf(p, 'avatar')) ? 'own' : v;
        } else {
            const keys = path.split('.'), last = keys.pop(), o = keys.reduce((o, k) => (o[k] ??= {}), p);
            o[last] = typeof o[last] === 'number' && v !== '' && Number.isFinite(Number(v)) ? Number(v) : v;   // 3.85: a row of lengths keeps a number
        }
        partChanged(path);
    });
    body.on('change', '#lrt-avframe', function () { A.setFrame(active(), this.value); partChanged('$frame'); });
    const partAt = el => PARTS[el.closest('[data-part]')?.dataset.part];
    body.on('click', '.lrt-pf-switch', function () { const pt = partAt(this); if (pt) openSwitch(pt); });
    body.on('click', '.lrt-pf-save', function () { const pt = partAt(this); if (pt) saveStyle(pt); });
    body.on('click', '.lrt-pf-reset', async function () {
        const part = partAt(this), p = active();
        const n = part?.changed(p).length;
        if (!n) return;
        if (!await ctx().Popup.show.confirm(`Reset the ${part.noun}`, `Put the ${n} ${part.noun} row${n === 1 ? '' : 's'} you changed back to ${esc(styleName(part, part.fromOf(p)))}'s?`)) return;
        part.startFrom(p, part.fromOf(p), false);
        commit(); syncPanel();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && $id('lrt-avsw') && !$id('lrt-avsw').hidden) { e.stopPropagation(); $id('lrt-avsw').hidden = true; } }, true);
}

/** The drawer's Style picker (and "the whole theme's style"): every part follows the new style, keeping what you changed */
export function styleChosen(p, look, keep = true) {
    p.look = look;
    for (const part of Object.values(PARTS)) {
        const to = part === PARTS.box ? B.starterBox(look) : look;   // 3.81: the look's starter box
        if (part.fromOf(p) !== to || !keep) part.startFrom(p, to, keep);
        part.settle(p, '');
    }
}
