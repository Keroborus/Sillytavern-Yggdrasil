// 3.39: the Avatar page of the Customize window: rows of plain values, the style they start from,
// greyed rows with the reason, typed-in custom lines, Save as a style and Start from another style.

import { AV_COLORS, AV_GLOWS, AV_KINDS, AV_LINES, AV_DEFAULTS, changedPaths, lineChoices, myStyles, parseNote, presetChoices, presetOf, reasons, setFrame, settle, startFrom, valuesOf } from '../settings/avatar.js';
import { active, store } from '../settings/store.js';
import { isFamily, lookName, optionLabel, pieceOf } from '../settings/registry.js';
import { AVATAR_SHAPES, OWN_LOOKS } from '../settings/defaults.js';
import { PORT_LOOKS } from '../settings/ports.js';
import { ctx } from '../st.js';
import { esc } from '../util/dom.js';
import { commit, syncPanel } from './panel.js';

const $id = id => document.getElementById(id);
const getPath = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
const aroundOf = p => pieceOf(p, 'around');
const styleName = id => id === 'none' ? 'Plain' : id?.startsWith('my:') ? (myStyles()[id.slice(3)]?.name || 'Your style') : lookName(id);
const fromOf = p => p.av?.from || p.look;

// ------------------------------------------------------------- sync ---
/** Everything on the page that isn't a plain bound control. Called from syncPanel and after each change */
export function syncAvatar() {
    const body = $id('lrt-body');
    if (!body?.querySelector('#lrt-avfrom')) return;
    const p = active();
    // the buttons rows
    for (const box of body.querySelectorAll('[data-seg]')) {
        let v = String(getPath(p, box.dataset.seg) ?? '');
        if (box.dataset.seg === 'chat.avatar' && (v === 'own' || v === 'tall')) v = v === 'own' ? 'picture' : 'portrait';
        const blocked = box.dataset.seg === 'av.line' ? new Set(lineChoices(p, pieceOf).filter(c => c[2]).map(c => c[0])) : null;
        for (const b of box.querySelectorAll('button[data-v]')) {
            const on = b.dataset.v === v;
            b.classList.toggle('is-on', on); b.setAttribute('aria-checked', String(on));
            b.disabled = !!blocked?.has(b.dataset.v);
            b.title = b.disabled ? 'Not with this shape or kind' : '';
        }
    }
    // the frame from a style
    const fr = $id('lrt-avframe');
    if (fr) {
        if (!fr.options.length) {
            const opts = [['', 'No frame'], ['ornate', 'Parchment: ornate double line with filigree corners'], ...PORT_LOOKS.filter(id => isFamily('avatar', id)).map(id => [id, optionLabel('avatar', id)])];
            fr.innerHTML = opts.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('');
        }
        fr.value = valuesOf(p, pieceOf).frame;
    }
    // what each custom field reads as
    for (const el of body.querySelectorAll('[data-parse]')) {
        const r = parseNote(el.dataset.parseKind, getPath(p, el.dataset.parse));
        el.textContent = r.text; el.classList.toggle('is-bad', !r.ok);
        el.closest('.lrt-custom')?.querySelector('input')?.classList.toggle('is-bad', !r.ok);
    }
    // rows that can't apply, greyed with the reason
    const why = reasons(p, pieceOf, aroundOf);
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
    // the style it starts from
    const n = changedPaths(p, pieceOf).length;
    $id('lrt-avfrom-name').textContent = styleName(fromOf(p));
    $id('lrt-avfrom-n').textContent = n ? `${n} changed` : 'Nothing changed';
    $id('lrt-avfrom-n').classList.toggle('is-changed', !!n);
    $id('lrt-avfrom-reset-l').textContent = `Reset to ${styleName(fromOf(p))}`;
    $id('lrt-avfrom-reset').disabled = !n;
}

// ------------------------------------------------------------ change ---
/** After an avatar value changed: make the others fit it, then save and redraw */
export function avatarChanged(path) {
    const msg = settle(active(), path, pieceOf);
    if (msg) toastr.info(msg);
    commit(); syncPanel();
}

// ---------------------------------------------------------- dialogs ---
function rowsTable(p, id, keep) {
    const scratch = structuredClone(p);
    const moved = startFrom(scratch, id, keep, pieceOf);
    const mine = keep ? changedPaths(p, pieceOf) : [];
    const LABEL = { 'chat.avatar': 'Kind', 'chat.shape': 'Shape', 'chat.avRadius': 'Corner rounding', '$frame': 'Frame', 'av.border': 'Border', 'av.line': 'Border line', 'av.thick': 'Border thickness', 'av.color': 'Border colour', 'av.alpha': 'Border strength', 'av.gap': 'Border gap', 'av.css': 'Custom border', 'av.inner': 'Inner border', 'av.ring2': 'Second ring', 'av.glow': 'Glow or shadow', 'av.glowSize': 'Glow size', 'av.glowColor': 'Glow colour' };
    const show = (vals, path) => {
        const v = path === 'chat.avatar' ? vals.kind : path === 'chat.shape' ? vals.shape : path === 'chat.avRadius' ? vals.radius : path === '$frame' ? vals.frame : vals.av[path.slice(3)];
        if (path === '$frame') return v ? (v === 'ornate' ? 'Parchment ornate' : optionLabel('avatar', v).split(':')[0]) : 'None';
        if (typeof v === 'boolean') return v ? 'On' : 'Off';
        const named = { 'chat.avatar': AV_KINDS, 'av.line': AV_LINES, 'av.color': AV_COLORS, 'av.glow': AV_GLOWS, 'av.glowColor': AV_COLORS }[path]?.find(([id]) => id === v)?.[1];
        if (named) return named.replace('…', '');
        if (path === 'chat.shape') return AVATAR_SHAPES.find(([id]) => id === v)?.[1] || v;
        return v === '' || v == null ? '—' : String(v);
    };
    const now = valuesOf(p, pieceOf), after = valuesOf(scratch, pieceOf);
    const paths = [...new Set([...moved, ...mine])].filter(x => LABEL[x]);
    if (!paths.length) return '<p class="lrt-note">Nothing changes: the avatar already matches.</p>';
    return `<table class="lrt-avsw-tb"><thead><tr><th scope="col">Row</th><th scope="col">Now</th><th scope="col">After</th></tr></thead><tbody>${paths.map(x => {
        const kept = mine.includes(x);
        return `<tr><td>${LABEL[x]}</td><td>${esc(show(now, x))}</td><td class="${kept ? 'is-kept' : ''}">${esc(show(after, x))}${kept ? ' <small>yours, kept</small>' : ''}</td></tr>`;
    }).join('')}</tbody></table>`;
}
function openSwitch() {
    const box = $id('lrt-avsw'), p = active();
    if (!box) return;
    const n = changedPaths(p, pieceOf).length;
    const choices = presetChoices(lookName).filter(([id]) => id !== fromOf(p));
    let pick = choices.find(([id]) => id === p.look)?.[0] || choices[0][0], keep = true, whole = false;
    const draw = () => {
        const canWhole = OWN_LOOKS.includes(pick) || PORT_LOOKS.includes(pick);
        if (!canWhole) whole = false;
        box.innerHTML = `
          <div class="lrt-avsw-card">
            <header><h3 id="lrt-avsw-title">Start the avatar from another style</h3><button type="button" class="lrt-avsw-x" data-sw="cancel" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></header>
            <div class="lrt-avsw-body">
              <label class="lrt-avsw-field"><span>Style</span><select class="text_pole" data-sw="pick">${choices.map(([id, l]) => `<option value="${esc(id)}"${id === pick ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
              <div class="lrt-avsw-field"><span>Use it for</span><div class="lrt-seg" role="radiogroup" aria-label="Use it for">
                <button type="button" role="radio" data-sw="part" aria-checked="${!whole}" class="${!whole ? 'is-on' : ''}"><span>Just the avatar</span></button>
                <button type="button" role="radio" data-sw="whole" aria-checked="${whole}" class="${whole ? 'is-on' : ''}" ${canWhole ? '' : 'disabled title="Your own styles are avatar-only"'}><span>The whole theme's style</span></button></div></div>
              ${n ? `<p class="lrt-note">You've changed ${n} thing${n === 1 ? '' : 's'} on this avatar.</p>
              <label class="lrt-avsw-choice${keep ? ' is-on' : ''}"><input type="radio" name="lrt-avsw-keep" data-sw="keep" ${keep ? 'checked' : ''}><span><b>Keep my changes</b>The new style fills in everything else; your changes stay, with their gold dots.</span></label>
              <label class="lrt-avsw-choice${!keep ? ' is-on' : ''}"><input type="radio" name="lrt-avsw-keep" data-sw="replace" ${!keep ? 'checked' : ''}><span><b>Replace everything</b>Every avatar row becomes the new style's. Your changes are dropped.</span></label>` : ''}
              ${whole ? '<p class="lrt-note">The whole theme takes this style: messages, names, panels and the rest follow it. Your palette and font set stay.</p>' : ''}
              ${rowsTable(p, pick, keep)}
            </div>
            <footer><button type="button" class="menu_button" data-sw="cancel">Cancel</button><button type="button" class="menu_button lrt-avsw-go" data-sw="go">Start from ${esc(styleName(pick))}</button></footer>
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
            if (whole) q.look = pick;
            startFrom(q, pick, keep, pieceOf);
            settle(q, '', pieceOf);
            box.hidden = true;
            commit(); syncPanel();
            toastr.success(`The avatar now starts from ${styleName(pick)}${keep && n ? ', with your changes kept' : ''}.`);
        }
    };
}
async function saveStyle() {
    const p = active();
    const name = await ctx().Popup.show.input('Save as a style', 'A name for these avatar choices. The style shows in Start from another style, on any theme.', `${p.name} avatar`);
    if (!name) return;
    const s = store(), id = Date.now().toString(36);
    const v = valuesOf(p, pieceOf);
    s.avStyles = { ...(s.avStyles || {}), [id]: { name: String(name).trim().slice(0, 40), preset: { kind: v.kind, shape: v.shape, radius: v.radius, frame: v.frame, av: { ...v.av, from: '' } } } };
    p.av.from = 'my:' + id;
    commit(); syncPanel();
    toastr.success(`Saved as "${s.avStyles[id].name}". Start any theme's avatar from it with Start from another style.`);
}

// ------------------------------------------------------------- bind ---
export function bindAvatar() {
    const body = $('#lrt-body');
    body.on('click', '[data-seg] button[data-v]', function () {
        const path = this.closest('[data-seg]').dataset.seg, v = this.dataset.v;
        const p = active();
        if (path === 'chat.avatar') {
            // a brought-in style's frame only draws its own picture: a portrait or a letter takes it off
            if (['portrait', 'panel', 'letter'].includes(v) && isFamily('avatar', pieceOf(p, 'avatar'))) { setFrame(p, ''); toastr.info('Frame from a style taken off: it only draws its own picture.'); }
            p.chat.avatar = v === 'picture' && p.chat.avatar === 'own' && isFamily('avatar', pieceOf(p, 'avatar')) ? 'own' : v;
        } else {
            const keys = path.split('.'), last = keys.pop();
            keys.reduce((o, k) => (o[k] ??= {}), p)[last] = v;
        }
        avatarChanged(path);
    });
    body.on('change', '#lrt-avframe', function () { setFrame(active(), this.value); avatarChanged('$frame'); });
    body.on('click', '#lrt-avfrom-switch', openSwitch);
    body.on('click', '#lrt-avfrom-save', saveStyle);
    body.on('click', '#lrt-avfrom-reset', async function () {
        const p = active(), n = changedPaths(p, pieceOf).length;
        if (!n) return;
        if (!await ctx().Popup.show.confirm('Reset the avatar', `Put the ${n} avatar row${n === 1 ? '' : 's'} you changed back to ${esc(styleName(fromOf(p)))}'s?`)) return;
        startFrom(p, fromOf(p), false, pieceOf);
        commit(); syncPanel();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && $id('lrt-avsw') && !$id('lrt-avsw').hidden) { e.stopPropagation(); $id('lrt-avsw').hidden = true; } }, true);
}

/** The drawer's Style picker: the avatar follows the new style, keeping what you changed */
export function styleChosen(p, look) {
    const from = fromOf(p);
    p.look = look;
    if (from !== look) startFrom(p, look, true, pieceOf);
    settle(p, '', pieceOf);
}
export { AV_DEFAULTS, presetOf };
