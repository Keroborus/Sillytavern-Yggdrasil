// 3.45: the Customize window's preview is a small SillyTavern: a frame holding a copy of the real page's
// parts (background, top bar or rail, one panel, the chat and the typing box), drawn with every style
// sheet and class the real page has. So whatever applies to the chat applies to the preview, in the
// same places: the thinking sits inside the message, the scene break inside the text, the swipes on the
// last message. The messages are copies of your own chat's messages (with everything Yggdrasil adds to
// them), refilled with a short sample that has every piece in it.
//
// The frame is laid out at a computer's size and scaled down to fit, so the computer layout shows.

import { sampleBandHtml } from '../features/worldband.js';
import { previewParts } from '../features/pcard.js';

const V_W = 1180, V_H = 760;                     // the frame's width before scaling (a computer's layout starts at 1001px)
const ROOT_SKIP = ['lrt-cz-open'];
let frame = null, doc = null, stage = null, ready = false;
let map = new Map();                  // a style sheet on the page → its copy in the frame
let focusSec = '', focusPage = '', goTo = () => {}, timer = 0, obs = null, built = false;
// 3.84.2: a part page shows a staged scene, not the whole screen: 'msgs' (two messages), 'breaks' (the
// message with the scene break), 'comp' (the typing box under the end of a message); 'all' is the whole
// screen. The frame is framed onto the scene's pieces, as large as the stage allows.
let zoom = 'all';
const SCENES = {
    msgs: { show: '#chat > .mes[mesid="0"], #chat > .mes[mesid="1"]' },
    box: { show: '#chat > .mes[mesid="1"], #chat > .mes[mesid="2"]' },   // 3.84.5: the last message has the swipes
    breaks: { show: '#chat > .mes[mesid="2"]' },
    comp: { show: '#form_sheld', above: 110, max: 1.2 },
    // 3.84.7: Interface → World band and Scrollbars: the band (with made-up news) over the first message,
    // and the chat in a short box so its scrollbar shows
    band: { show: '#lrt-band, #chat > .mes[mesid="0"]', max: 1.3 },
    scroll: { show: '#chat', max: 1.1, self: true },   // the box itself, not the messages scrolled out of it
};
// 3.84.1: the chat is scrolled for a part once (when its page opens), not on every change, so it doesn't jump
let cardFor = null, ringFor = null, refit = 0;
export function setZoom(m) {
    if (m === 'chat') m = 'msgs';
    if (zoom === m) return;
    zoom = m; cardFor = ringFor = null;
    if (doc) syncRoot();
    fit();
}

// ------------------------------------------------------------------ sample ---
const ctx = () => { try { return SillyTavern.getContext(); } catch { return {}; } };
function people() {
    const c = ctx();
    const liveChar = [...document.querySelectorAll('#chat > .mes[is_user="false"]:not([is_system="true"])')].pop();
    const liveUser = [...document.querySelectorAll('#chat > .mes[is_user="true"]')].pop();
    const ch = c.characters?.[c.characterId];
    const charAv = liveChar?.querySelector('.avatar img')?.src || (ch?.avatar ? `/thumbnail?type=avatar&file=${encodeURIComponent(ch.avatar)}` : 'img/ai4.png');
    const userAv = liveUser?.querySelector('.avatar img')?.src || 'img/user-default.png';
    return {
        char: liveChar?.querySelector('.name_text')?.textContent?.trim() || c.name2 || 'Elowen',
        user: liveUser?.querySelector('.name_text')?.textContent?.trim() || c.name1 || 'You',
        charAv, userAv, liveChar, liveUser,
    };
}
const SAMPLE = who => [
    { id: 0, user: false, html: `<p><em>${who.char} sets the lantern on the mossy stone and looks back at you.</em> <q>"The path splits here. One way glows."</q></p>` },
    { id: 1, user: true, html: '<p><q>"Then we follow the glow."</q> <em>You lift the lantern and step onto the trail.</em></p>' },
    {
        id: 2, user: false, last: true, swipes: '2/3',
        reasoning: '<p>They chose the glowing path. Keep the forest quiet and let the lantern lead; a hint of danger, nothing more yet.</p>',
        html: '<p><em>The light leads you down a narrow trail between the roots.</em> <q>"Stay close. The woods listen."</q></p><hr><p><em>Night settles over the clearing.</em></p>',
    },
];
// 3.65.0: what the card draws from on the sample messages (its swipes and the lore it used)
const SAMPLE_LORE = [
    { world: 'World', uid: -1, title: 'The old bridge', constant: false, why: { key: 'bridge' } },
    { world: 'World', uid: -2, title: 'Heimdall', constant: false, why: { key: 'heimdall', by: 'The old bridge' } },
    { world: 'Characters', uid: -3, title: 'Raven · past', constant: false, why: { key: 'Raven' } },
    { world: 'Style', uid: -4, title: 'Writing style', constant: true },
];
const sampleData = m => m.user ? { is_user: true, swipes: [''], swipe_id: 0, extra: {} }
    : { is_user: false, swipes: m.last ? ['', '', ''] : [''], swipe_id: m.last ? 1 : 0, extra: { lore_used: SAMPLE_LORE } };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** One message: a copy of a message from your chat (or SillyTavern's own template), refilled */
function messageEl(m, who) {
    const shell = (m.user ? who.liveUser : who.liveChar) || document.querySelector('#message_template .mes');
    const el = doc.importNode(shell, true);
    el.classList.remove('last_mes', 'reasoning', 'smallSysMes', 'fade', 'lrt-think-shown');
    el.removeAttribute('id');
    el.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    el.querySelectorAll('textarea, .mes_edit_textarea, .reasoning_edit_textarea').forEach(n => n.remove());
    el.querySelectorAll('.mes_media_wrapper, .mes_file_wrapper, .mes_bias').forEach(n => { n.innerHTML = ''; });
    el.setAttribute('mesid', String(m.id));
    el.setAttribute('swipeid', '0');
    el.setAttribute('is_user', String(!!m.user));
    el.setAttribute('is_system', 'false');
    el.setAttribute('ch_name', m.user ? who.user : who.char);
    el.toggleAttribute('data-reasoning-state', false);
    const set = (sel, fn) => el.querySelectorAll(sel).forEach(fn);
    set('.name_text', n => { n.textContent = m.user ? who.user : who.char; });
    set('.avatar img', n => { n.src = m.user ? who.userAv : who.charAv; n.removeAttribute('srcset'); });
    set('.mesIDDisplay', n => { n.textContent = '#' + m.id; });
    set('.timestamp', n => { if (!n.textContent.trim()) n.textContent = new Date().toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' }); });
    set('.mes_text', n => { n.innerHTML = m.html; });
    // the thinking, inside the message as SillyTavern draws it
    const det = el.querySelector('.mes_reasoning_details');
    if (det) {
        const on = !!m.reasoning;
        el.classList.toggle('reasoning', on);
        if (on) el.dataset.reasoningState = 'done';
        det.dataset.state = on ? 'done' : 'none';
        if (on) det.dataset.hasContent = 'true'; else delete det.dataset.hasContent;
        det.open = on && (ctx().powerUserSettings?.reasoning?.auto_expand ?? true);
        const body = det.querySelector('.mes_reasoning');
        if (body) body.innerHTML = m.reasoning || '';
        const title = det.querySelector('.mes_reasoning_header_title');
        if (title && on) title.textContent = 'Thought for 9 seconds';
    }
    // swipes on the last message only, as SillyTavern shows them
    el.classList.toggle('last_mes', !!m.last);
    el.classList.toggle('last_swipe', !!m.last); el.classList.toggle('swipes_visible', !!m.last);
    el._lrtSample = sampleData(m);   // 3.65.0: the card's parts are drawn from this (syncCard)
    set('.swipe_right, .swipe_left', n => { n.style.display = m.last ? 'flex' : 'none'; });
    set('.swipes-counter', n => { n.textContent = m.swipes || ''; n.style.display = m.last ? '' : 'none'; });
    return el;
}

// a panel to show for the panel and control tabs, made of SillyTavern's own pieces
const PANEL = `
  <div class="flex-container alignItemsBaseline"><h3 class="margin0">User Settings</h3></div>
  <div class="inline-drawer wide100p">
    <div class="inline-drawer-toggle inline-drawer-header"><b>UI Theme</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div>
    <div class="inline-drawer-content" style="display:block">
      <div class="flex-container"><select class="text_pole flex1"><option>Yggdrasil</option></select><div class="menu_button menu_button_icon"><i class="fa-solid fa-floppy-disk"></i><span>Save</span></div></div>
      <label class="checkbox_label"><input type="checkbox" checked><span>Fast UI mode</span></label>
      <label class="checkbox_label"><input type="checkbox"><span>Waifu mode</span></label>
      <label class="checkbox_label"><input type="checkbox" checked><span>Show timestamps</span></label>
      <div class="range-block"><div class="range-block-title">Font scale</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" min="0" max="100" value="60"></div><div class="range-block-counter"><input type="number" class="text_pole" value="1.00"></div></div></div>
      <input type="text" class="text_pole" value="A text field" readonly>
    </div>
  </div>
  <h4 class="standoutHeader">Chat style</h4>
  <div class="flex-container"><div class="menu_button">Flat</div><div class="menu_button">Bubbles</div><div class="menu_button">Document</div></div>`;
const PANEL_SECS = ['iface', 'panels', 'controls', 'scrollbars', 'uitext', 'icons'];

// --------------------------------------------------------------- building ---
function cloneShallow(el) { return el ? doc.importNode(el, false) : null; }
function buildBody() {
    const b = doc.body;
    b.textContent = '';
    for (const id of ['bg1', 'bg_custom', 'lrt-ambient']) { const el = document.getElementById(id); if (el) b.append(doc.importNode(el, true)); }
    const bar = document.getElementById('top-bar');
    if (bar) b.append(doc.importNode(bar, true));
    // the rail or top bar: every button, no menu contents (one panel is filled in below)
    const holder = document.getElementById('top-settings-holder');
    if (holder) {
        const h = cloneShallow(holder);
        for (const d of holder.children) {
            const d2 = cloneShallow(d);
            for (const c of d.children) {
                if (c.classList.contains('drawer-content')) {
                    const c2 = cloneShallow(c);
                    c2.classList.remove('openDrawer'); c2.classList.add('closedDrawer'); c2.removeAttribute('style');
                    if (c.id === 'user-settings-block') { c2.innerHTML = PANEL; c2.classList.add('lrt-pvst-panel'); }
                    d2.append(c2);
                } else d2.append(doc.importNode(c, true));
            }
            d2.querySelectorAll('.drawer-icon.openIcon').forEach(i => { i.classList.remove('openIcon'); i.classList.add('closedIcon'); });
            h.append(d2);
        }
        b.append(h);
    }
    // the chat and the typing box
    const sheld = document.getElementById('sheld');
    const s = cloneShallow(sheld) || doc.createElement('div');
    s.id = 'sheld';
    const head = document.getElementById('sheldheader');
    if (head) s.append(doc.importNode(head, true));
    const chat = cloneShallow(document.getElementById('chat')) || Object.assign(doc.createElement('div'), { id: 'chat' });
    const who = people();
    for (const m of SAMPLE(who)) chat.append(messageEl(m, who));
    s.append(chat);
    const form = document.getElementById('form_sheld');
    if (form) {
        const f = doc.importNode(form, true);
        f.querySelectorAll('textarea').forEach(t => { t.value = ''; t.readOnly = true; });
        s.append(f);
    }
    b.append(s);
    // our own bits: no clicks reach SillyTavern's controls, no message fade-in, the focus rings
    b.insertAdjacentHTML('beforeend', '<div class="lrt-pvst-rings"></div>');
    built = true;
    requestAnimationFrame(() => { const c = doc.getElementById('chat'); if (c) c.scrollTop = c.scrollHeight; rings(); });
}
const OWN_CSS = `
  html, body { overflow: hidden !important; }
  #chat > .mes { animation: none !important; }
  body * { cursor: pointer !important; }
  .lrt-pvst-rings { position: fixed; inset: 0; pointer-events: none; z-index: 2147483000; }
  .lrt-pvst-ring { position: fixed; border: 3px solid var(--lrt-accent, #f3c46b); border-radius: 10px; box-shadow: 0 0 0 1px rgb(0 0 0 / .5), 0 0 24px color-mix(in srgb, var(--lrt-accent, #f3c46b) 45%, transparent); }
  .lrt-pvst-hover { position: fixed; border: 2px dashed var(--lrt-accent, #f3c46b); border-radius: 8px; opacity: .8; }
  /* 3.84.2: the staged scenes. The chat lays out at full height (nothing scrolled or cut off), and only
     the scene's pieces show: no bar, rail or menus, no typing box unless it's the scene */
  html.lrt-pvst-scene #top-bar:not(#a), html.lrt-pvst-scene #top-settings-holder:not(#a), html.lrt-pvst-scene #sheldheader:not(#a),
  html.lrt-pvst-scene .drawer-content:not(#a) { display: none !important; }
  html.lrt-pvst-scene #sheld { position: absolute !important; top: 24px !important; bottom: auto !important; height: auto !important; max-height: none !important; }
  html.lrt-pvst-scene #chat { height: auto !important; max-height: none !important; overflow: visible !important; flex: none !important; }
  html.lrt-pvst-scene-msgs #chat > .mes[mesid="2"]:not(#a):not(#b), html.lrt-pvst-scene-box #chat > .mes[mesid="0"]:not(#a):not(#b), html.lrt-pvst-scene-breaks #chat > .mes:not([mesid="2"]):not(#a):not(#b),
  html.lrt-pvst-scene-comp #chat > .mes:not([mesid="1"]):not(#a):not(#b), html.lrt-pvst-scene:not(.lrt-pvst-scene-comp) #form_sheld:not(#a):not(#b) { display: none !important; }
  html.lrt-pvst-scene-comp #form_sheld { position: relative !important; bottom: auto !important; }
  html.lrt-pvst-scene-band #chat > .mes:not([mesid="0"]):not(#a):not(#b) { display: none !important; }
  html.lrt-pvst-scene-scroll:not(#a) #chat:not(#b) { height: 360px !important; max-height: 360px !important; overflow-y: scroll !important; }`;

// ------------------------------------------------------ keeping in step ---
function styleText(s) {
    const t = s.textContent;
    if (t.trim() || !s.sheet) return t;
    try { return [...s.sheet.cssRules].map(r => r.cssText).join('\n'); } catch { return t; }
}
function syncHead() {
    const src = [...document.querySelectorAll('link[rel~="stylesheet"], style')].filter(n => n.id !== 'lrt-css-customize');
    const keep = new Set();
    let prev = doc.getElementById('lrt-pvst-base');
    for (const s of src) {
        let t = map.get(s);
        if (!t) {
            t = doc.createElement(s.tagName === 'LINK' ? 'link' : 'style');
            if (s.tagName === 'LINK') t.rel = 'stylesheet';
            map.set(s, t);
        }
        if (s.tagName === 'LINK') { if (t.href !== s.href) t.href = s.href; if (s.media) t.media = s.media; }
        else { const txt = styleText(s); if (t.textContent !== txt) t.textContent = txt; }
        t.disabled = !!s.disabled;
        if (prev.nextSibling !== t) prev.after(t);
        prev = t; keep.add(t);
    }
    for (const [s, t] of map) if (!keep.has(t)) { t.remove(); map.delete(s); }
    const own = doc.getElementById('lrt-pvst-own');
    if (prev.nextSibling !== own) prev.after(own);
}
function syncRoot() {
    const h = document.documentElement, fh = doc.documentElement;
    const cls = [...h.classList].filter(c => !ROOT_SKIP.includes(c)).concat('lrt-pvst-frame', ...(SCENES[zoom] ? ['lrt-pvst-scene', 'lrt-pvst-scene-' + zoom] : []), ...(zoom === 'band' ? ['lrt-band-on'] : [])).join(' ');
    if (fh.className !== cls) fh.className = cls;
    const st = h.getAttribute('style') || '';
    if ((fh.getAttribute('style') || '') !== st) fh.setAttribute('style', st);
    if (doc.body.className !== document.body.className) doc.body.className = document.body.className;
    const bst = document.body.getAttribute('style') || '';
    if ((doc.body.getAttribute('style') || '') !== bst) doc.body.setAttribute('style', bst);
    // the background picture can change without a class
    for (const id of ['bg1', 'bg_custom']) {
        const a = document.getElementById(id), b = doc.getElementById(id);
        if (a && b && b.getAttribute('style') !== a.getAttribute('style')) b.setAttribute('style', a.getAttribute('style') || '');
    }
}
function syncPanel() {
    const panel = doc.querySelector('.lrt-pvst-panel');
    if (!panel) return;
    const on = focusPage === 'general' && PANEL_SECS.includes(focusSec);
    panel.classList.toggle('openDrawer', on); panel.classList.toggle('closedDrawer', !on);
    panel.style.display = on ? 'block' : '';
    const icon = panel.parentElement?.querySelector('.drawer-icon');
    icon?.classList.toggle('openIcon', on); icon?.classList.toggle('closedIcon', !on);
}
/** 3.65.0: the card's parts on the sample messages, as the settings are now; on its page, the character's card in view */
function syncCard() {
    const msgs = [...doc.querySelectorAll('#chat > .mes')];
    for (const el of msgs) { try { previewParts(el, el._lrtSample); } catch (e) { console.warn('[Yggdrasil] preview card', e); } }
    const chat = doc.getElementById('chat'), last = doc.querySelector('#chat > .mes[mesid="2"]');
    if (!chat || SCENES[zoom]) return;
    const want = focusPage === 'messages' && focusSec === 'pcard' && last ? Math.max(0, last.offsetTop - 8) : chat.scrollHeight;
    const key = focusPage + '|' + focusSec;
    if (cardFor === key) return;
    cardFor = key;
    if (Math.abs(chat.scrollTop - want) > 2) chat.scrollTop = want;
}
export function syncNow() {
    if (!ready) return;
    syncHead(); syncRoot();
    if (!built) { buildBody(); cardFor = ringFor = null; }
    // the sample band, only while its scene shows
    const bandEl = doc.getElementById('lrt-band');
    if (zoom === 'band' && !bandEl) {
        const b = doc.createElement('div'); b.id = 'lrt-band'; b.innerHTML = sampleBandHtml();
        doc.getElementById('chat')?.before(b);
        doc.documentElement.classList.add('lrt-band-on');
    } else if (zoom !== 'band' && bandEl) bandEl.remove();
    syncCard();
    syncPanel();
    if (SCENES[zoom]) fit();
    ringsSoon();
}
// panels slide in and pictures arrive: the rings are placed again a few times
const ringsSoon = () => { for (const t of [40, 250, 700]) setTimeout(rings, t); };
const hidden = () => !stage?.offsetParent;   // the window is closed, peeking, or on a page without the preview
export function schedule() { clearTimeout(timer); timer = setTimeout(() => { if (!hidden()) syncNow(); }, 90); }
/** New people or a new chat: the messages are made again */
export function rebuild() { built = false; schedule(); }

// ------------------------------------------------- focus and clicking ---
const RING = {
    'messages|pcard': '.mes[mesid="2"]',
    'messages|box': '.mes[mesid="2"] .mes_block, .mes[mesid="1"] .mes_block',
    'messages|decor': '.mes[mesid="2"] .mes_block',
    'messages|chatparts': '.mes[mesid="2"] .mes_buttons, .mes[mesid="2"] .swipe_right, .mes[mesid="2"] .swipe_left, .mes[mesid="2"] .swipes-counter',
    'messages|thinking': '.mes[mesid="2"] .mes_reasoning_details',
    'messages|breaks': '.mes[mesid="2"] .mes_text hr',
    'messages|composer': '#send_form',
    'characters|avatars': '.mes .mesAvatarWrapper',
    'characters|avextras': '.mes .mesAvatarWrapper',
    'characters|details': '.mes[mesid="2"] .ch_name',
    'fonts|name': '.mes .name_text',
    'fonts|msgtext': '.mes[mesid="2"] .mes_text',
    'fonts|speech': '.mes .mes_text q',
    'fonts|actions': '.mes .mes_text em',
    'fonts|uitext': '.lrt-pvst-panel',
    'general|rail': '#top-settings-holder',
    'general|iface': '.lrt-pvst-panel', 'general|panels': '.lrt-pvst-panel', 'general|controls': '.lrt-pvst-panel', 'general|scrollbars': '.lrt-pvst-panel',
    'general|chat': '#chat',
};
function rings() {
    if (!ready || !built) return;
    const box = doc.querySelector('.lrt-pvst-rings');
    if (!box) return;
    box.querySelectorAll('.lrt-pvst-ring').forEach(n => n.remove());
    let sel = RING[focusPage + '|' + focusSec];
    if (!sel) return;
    if (zoom === 'msgs') sel = sel.replace(/mesid="2"/g, 'mesid="0"');   // the two-message scene has no third
    const els = [...doc.querySelectorAll(sel)].filter(e => e.getClientRects().length).slice(0, 6);
    // the part in view (the chat scrolls inside the frame)
    // (by hand: scrollIntoView would scroll the window around the frame too)
    const chat = doc.getElementById('chat');
    const key = focusPage + '|' + focusSec;
    if (els[0] && chat?.contains(els[0]) && ringFor !== key) {
        ringFor = key;
        const cr = chat.getBoundingClientRect(), er = els[0].getBoundingClientRect();
        if (er.top < cr.top || er.bottom > cr.bottom) chat.scrollTop += (er.top - cr.top) - Math.max(0, (cr.height - er.height) / 2);
    }
    for (const e of []) {   // 3.84.5: no rings drawn (they hid what was changing); the chat still scrolls to the part
        const r = e.getBoundingClientRect(), pad = 4;
        if (r.width < 2 || r.height < 1) continue;
        const d = doc.createElement('div');
        d.className = 'lrt-pvst-ring';
        Object.assign(d.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` });
        box.append(d);
    }
}
const CLICK = [
    ['.mes_reasoning_details', 'messages|thinking'], ['.mes_text hr', 'messages|breaks'],
    ['.mes_buttons, .swipe_left, .swipe_right, .swipes-counter, .swipeRightBlock', 'messages|chatparts'],
    ['.mesAvatarWrapper', 'characters|avatars'], ['.name_text', 'fonts|name'], ['.mes_text q', 'fonts|speech'],
    ['.mes_text em', 'fonts|actions'], ['.mes_text', 'fonts|msgtext'], ['.ch_name', 'characters|details'], ['.mes', 'messages|box'],
    ['#form_sheld', 'messages|composer'], ['.drawer-content', 'general|iface'], ['#top-settings-holder, #top-bar', 'general|rail'],
    ['#chat', 'general|chat'],
];
const where = t => t instanceof doc.defaultView.Element ? (CLICK.find(([s]) => t.closest(s)) || [null, 'background|bgpic'])[1] : null;
function hover(t) {
    const box = doc.querySelector('.lrt-pvst-rings');
    box?.querySelector('.lrt-pvst-hover')?.remove();
    if (!t || !(t instanceof doc.defaultView.Element)) return;
    const hit = CLICK.find(([s]) => t.closest(s));
    if (!hit) return;
    const r = t.closest(hit[0]).getBoundingClientRect();
    const d = doc.createElement('div');
    d.className = 'lrt-pvst-hover';
    Object.assign(d.style, { left: `${r.left - 2}px`, top: `${r.top - 2}px`, width: `${r.width + 4}px`, height: `${r.height + 4}px` });
    box.append(d);
}

// ------------------------------------------------------------- the frame ---
// the box around the scene's pieces and everything they draw outside themselves (a big avatar, a card)
// 3.84.3: only what's painted counts: a message row is the chat's full width even when its box is narrow
const NONE = /^(none|rgba\(0, 0, 0, 0\)|transparent)$/;
function paints(n) {
    const cs = doc.defaultView.getComputedStyle(n);
    if (cs.visibility === 'hidden' || +cs.opacity === 0) return false;
    if (/^(IMG|SVG|CANVAS|VIDEO|HR|INPUT|TEXTAREA|BUTTON)$/i.test(n.tagName)) return true;
    if (!NONE.test(cs.backgroundColor) || cs.backgroundImage !== 'none' || cs.boxShadow !== 'none') return true;
    if (parseFloat(cs.borderTopWidth) || parseFloat(cs.borderLeftWidth) || parseFloat(cs.borderRightWidth) || parseFloat(cs.borderBottomWidth)) return true;
    return [...n.childNodes].some(c => c.nodeType === 3 && c.textContent.trim());
}
function selfBounds(els) {
    let l = Infinity, t = Infinity, r = -Infinity, btm = -Infinity;
    for (const e of els) { const b = e.getBoundingClientRect(); l = Math.min(l, b.left); t = Math.min(t, b.top); r = Math.max(r, b.right); btm = Math.max(btm, b.bottom); }
    return { l, t, r, btm };
}
function bounds(els) {
    let l = Infinity, t = Infinity, r = -Infinity, btm = -Infinity;
    for (const e of els) for (const n of [e, ...e.querySelectorAll('*')]) {
        const b = n.getBoundingClientRect();
        if (b.width < 1 || b.height < 1 || !paints(n)) continue;
        l = Math.min(l, b.left); t = Math.min(t, b.top); r = Math.max(r, b.right); btm = Math.max(btm, b.bottom);
    }
    return { l, t, r, btm };
}
function fit() {
    if (!frame || !stage) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    // at least a computer's size (V_W × V_H), filling the space it has
    const sc = SCENES[zoom];
    const sheld = doc?.getElementById('sheld');
    if (sc && built && doc && sheld) {
        // 3.84.3: try the chat column at a few widths (narrow wraps the messages tall, wide makes them
        // short) and keep the one that fills the stage best; the frame is then as wide as the stage
        const els = [...doc.querySelectorAll(sc.show)].filter(e => e.getClientRects().length);
        if (els.length) {
            const pad = 32, max = sc.max || 1.6;
            frame.style.width = '1400px';
            frame.style.height = '1600px';
            const at = cw => {
                sheld.style.setProperty('width', cw + 'px', 'important');
                sheld.style.setProperty('left', `calc(50% - ${cw / 2}px)`, 'important');
                sheld.style.removeProperty('top');
                for (const k of ['margin-left', 'margin-right']) sheld.style.setProperty(k, '0', 'important');
                sheld.style.setProperty('right', 'auto', 'important');
                const bx = sc.self ? selfBounds(els) : bounds(els); bx.t -= sc.above || 0;
                return bx;
            };
            let best = null;
            for (const cw of [560, 700, 860, 1040, 1240]) {
                const bx = at(cw), bw = bx.r - bx.l, bh = bx.btm - bx.t;
                if (!(bw > 0 && bh > 0)) continue;
                const scale = Math.max(.35, Math.min((w - pad * 2) / bw, (h - pad * 2) / bh, max));
                if (!best || scale > best.scale + .01) best = { cw, scale };
            }
            if (best) {
                const { cw } = best;
                let { scale } = best;
                // the frame's own size can change the scene (a card sized to the screen's height): set it, measure
                // again, and settle the scale from what it is now
                let fw = 0, fh = 0, l, t, r, btm;
                for (let i = 0; i < 3; i++) {
                    const w2 = Math.max(1001, Math.ceil(w / scale) + 2, cw + 40), h2 = Math.max(1600, Math.ceil(h / scale) + 2);
                    if (w2 === fw && h2 === fh) break;
                    fw = w2; fh = h2;
                    frame.style.width = fw + 'px'; frame.style.height = fh + 'px';
                    ({ l, t, r, btm } = at(cw));
                    scale = Math.max(.35, Math.min((w - pad * 2) / (r - l), (h - pad * 2) / (btm - t), max));
                }
                // move the column so what's painted sits in the frame's middle: the frame then covers the stage
                const cs = doc.defaultView.getComputedStyle(sheld);
                sheld.style.setProperty('left', Math.round(parseFloat(cs.left) + (fw / 2 - (l + r) / 2)) + 'px', 'important');
                sheld.style.setProperty('top', Math.round(parseFloat(cs.top) + (fh / 2 - (t + btm) / 2)) + 'px', 'important');
                const tx = Math.round((w - fw * scale) / 2), ty = Math.round((h - fh * scale) / 2);
                frame.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
                setTimeout(rings, 30);
                return;
            }
        }
    }
    if (sheld) for (const k of ['width', 'left', 'top', 'right', 'margin-left', 'margin-right']) sheld.style.removeProperty(k);
    const scale = Math.min(w / V_W, h / V_H);
    frame.style.width = Math.round(w / scale) + 'px';
    frame.style.height = Math.round(h / scale) + 'px';
    frame.style.transform = `scale(${scale})`;
    setTimeout(rings, 30);
}
/** Put the preview in `host`. `go(where)` opens a page|tab of the window. */
export function mountPreview(host, go) {
    stage = host; goTo = go;
    frame = document.createElement('iframe');
    frame.className = 'lrt-pvst';
    frame.title = 'Preview: click a part to go to its settings';
    frame.setAttribute('tabindex', '-1');
    frame.srcdoc = '<!DOCTYPE html><html><head><meta charset="utf-8"><base id="lrt-pvst-base"><style id="lrt-pvst-own"></style></head><body></body></html>';
    frame.addEventListener('load', () => {
        doc = frame.contentDocument;
        doc.getElementById('lrt-pvst-base').href = location.href;
        doc.getElementById('lrt-pvst-own').textContent = OWN_CSS;
        map = new Map(); built = false; ready = true;
        doc.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const w = where(e.target); if (w) goTo(w); }, true);
        doc.addEventListener('mousedown', e => e.preventDefault(), true);
        doc.addEventListener('mouseover', e => hover(e.target));
        doc.addEventListener('mouseleave', () => hover(null));
        doc.addEventListener('wheel', e => e.preventDefault(), { passive: false });
        syncNow();
        // pictures and style sheets arriving later move things: the rings follow
        doc.addEventListener('load', () => { clearTimeout(refit); refit = setTimeout(() => (SCENES[zoom] ? fit() : rings()), 60); }, true);
    });
    host.append(frame);
    new ResizeObserver(fit).observe(host);
    fit();
    // whatever changes the real page's look changes the preview
    obs = new MutationObserver(recs => {
        if (recs.some(r => r.target.closest?.('#lrt-cz'))) return;
        schedule();
    });
    obs.observe(document.head, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['href', 'media', 'disabled'] });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
    obs.observe(document.body, { attributes: true, attributeFilter: ['class', 'style'] });
    for (const id of ['bg1', 'bg_custom']) { const el = document.getElementById(id); if (el) obs.observe(el, { attributes: true, attributeFilter: ['style', 'class'] }); }
}
/** The page and tab being edited: its part is ringed, and the panel opens for the panel tabs */
export function setFocus(pg, sec) {
    if ((pg || '') !== focusPage || (sec || '') !== focusSec) cardFor = ringFor = null;
    focusPage = pg || ''; focusSec = sec || '';
    const fz = { 'general|worldband': 'band', 'general|scrollbars': 'scroll' }[focusPage + '|' + focusSec];
    if (fz) setZoom(fz); else if (zoom === 'band' || zoom === 'scroll') setZoom('all');
    if (!ready) return;
    syncCard();
    syncPanel();
    ringsSoon();
}
