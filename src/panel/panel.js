// The settings panel: keeping it in step with the settings, and its handlers.

import { railButtons, MARK, emblemNow, followOf } from '../features/railicons.js';
import { shortcutTargets, iconHtml } from '../features/shortcuts.js';
import { faNames, setNames, setIcon, iconName, faContent, setLoaded, ICON_SET_CHOICES, faStyle, followSet } from '../theme/icons.js';
import { speedCheckOn, setSpeedCheck, showReport, runBisect } from '../features/speedcheck.js';
import { helperColor } from '../theme/vars.js';
import { isPhone, menuMode, setMenuMode } from '../settings/device.js';
import { checkConflicts } from '../features/conflicts.js';
import { RECIPE_KIND, makeRecipe, readRecipe } from '../features/recipe.js';
import { comboFromEvent, ensureRailTab, resetRailFlip } from '../features/rail.js';
import { updateGrip } from '../features/sheets.js';
import { chatSpeakers, onSpeakersMeasured, schedulePaint, speakerKey } from '../features/speakers.js';
import { letterFor, scheduleArt } from '../features/art.js';
import { faClasses } from '../ornaments.js';
import { bindFontPickers, syncFontPickers } from './fontpicker.js';
import { bindIconPickers, iconBrowse } from './iconpicker.js';
import { updateSections } from '../features/sections.js';
import { findFont } from '../fonts/catalog.js';
import { colorRowsHtml } from './template.js';
import { DRAW_PRESETS, ART_STYLES, AVATAR_STYLES, CHAT_STYLES, COLOR_FIELDS, DEFAULTS, DEFAULT_PROFILES, LAYOUT_DEFAULTS, MODULE, SEAL_COLOR_KEYS, UI_DEFAULTS, URL_FIELDS, colorFieldsFor, isModern, AUTO_COLOR_KEYS } from '../settings/defaults.js';
import { active, effectiveId, forgetShowing, layout, pinKeys, remigrate, showing, store, ui } from '../settings/store.js';
import { BUILTIN_FONT_SETS, BUILTIN_PALETTES, FINISHES, FONT_SET_KEYS, avatarLook, completePalette, messageLook } from '../settings/pieces.js';
import { ctx, save } from '../st.js';
import { VERSION } from '../settings/defaults.js';
import { PORT_LOOKS } from '../settings/ports.js';
import { drawingTakesColour, drawingTakesSize } from '../theme/text.js';
import { isFamily, meetNeeds, optionLabel, partsOf, pieceOf, pieceOptions, recipe } from '../settings/registry.js';
import { adoptStyles, stylesFor, syncAllPicks } from '../settings/picks.js';   // 3.80
import { LINE_DESIGNS, STARTER_BOX, startFrom as startBox } from '../settings/box.js';   // 3.79, 3.81
import { baseThemeActive, baseThemeInstalled, useBaseTheme } from '../features/basetheme.js';
import { apply } from '../theme/apply.js';
import { parseHex, readable } from '../util/color.js';
import { esc } from '../util/dom.js';
import { keepPaper, keepProse } from '../settings/paper.js';
import { forgetAll, forgetTheme, forgetUnsaved, isUnsaved, writeFile, revertTheme, saveTheme, savedOf } from '../features/saved.js';
import { okColor, okFont, okUrl } from '../util/sanitize.js';
import { bindParts, partSettle, styleChosen, syncParts } from './partpanel.js';
import { playSplash } from '../features/splash.js';

// Other full themes restyle the same rail and win on specificity; say so.

let panelReady = false;
// 3.34: the Customize window is built the first time it opens (customize.js)
let built = false, afterSync = null;
export function setBuilt(fn) { built = true; afterSync = fn; }
export const isBuilt = () => built;
export function setPanelReady() { panelReady = true; snapPhoneShared(); }
// 3.21: what the theme paints Headings and Chat text in, read off the page (for the swatch)
function themeColour(k) {
    const el = document.querySelector(k === 'head' ? '#chat .mes .ch_name .name_text' : '#chat .mes .mes_text');
    if (!el) return null;
    const c = getComputedStyle(el).color, m = c.match(/-?\d*\.?\d+/g);
    if (!m || m.length < 3) return null;
    const k255 = c.startsWith('color(') ? 255 : 1;   // color(srgb 0–1 …) or rgb(0–255 …)
    return '#' + m.slice(0, 3).map(n => Math.max(0, Math.min(255, Math.round(+n * k255))).toString(16).padStart(2, '0')).join('');
}

export function syncPanel() {
    if (!panelReady) return;
    syncDrawer();
    if (!built) return;
    const s = store(), p = active();
    const lay = layout();
    $('#lrt-w-mode').val(lay.widthMode);
    $('#lrt-w-pct').val(lay.pct); $('#lrt-w-pct-v').text(lay.pct + '%');
    $('#lrt-w-px').val(lay.px);
    $('#lrt-menu-mode, .lrt-menu-mode-copy').val(menuMode());
    $('#lrt-rail-opts').toggle(menuMode() === 'rail');
    $('#lrt-btn-opts').toggle(menuMode() === 'button');
    $('#lrt-btn-pos').val(lay.btnPos || 'tr');
    $('#lrt-w-pct-row').toggle(lay.widthMode === 'pct');
    $('#lrt-w-px-row').toggle(lay.widthMode === 'px');
    $('#lrt-rail-side').val(lay.railSide);
    $('#lrt-rail-show').val(lay.railShow);
    $('#lrt-rail-key').val(lay.railKey);
    $('#lrt-chat-pos').val(lay.chatPos);
    $('#lrt-portrait-on').prop('checked', !!lay.portrait);
    $('#lrt-panel-style').val(lay.panelStyle || 'side');
    $('#lrt-centre-opts').toggle(lay.panelStyle === 'centre');
    for (const k of ['avatarW', 'avatarSize', 'textSize', 'lineH', 'paperA', 'gap', 'scrimDim', 'scrimBlur', 'panelAlpha']) { $(`[data-lay="${k}"]`).val(lay[k]); $(`[data-lay-v="${k}"]`).text(layLabel(k, lay[k])); }
    // 3.26: Colours on phones, for the theme phones show (the phone's own theme, else the computer's)
    const phoneId = s.phoneTheme && s.profiles[s.phoneTheme] ? s.phoneTheme : s.active;
    const phoneP = s.profiles[phoneId];
    const lib = palettes();
    const ppSel = $('#lrt-phone-palette');
    fillPieceSelect(ppSel, lib, phoneP?.phonePalette || '', false, '');
    ppSel.find('option[value=""]').remove();
    ppSel.prepend(new Option(`The theme's own colours`, '')).val(lib[phoneP?.phonePalette] ? phoneP.phonePalette : '');
    $('#lrt-phone-palette-for').text(phoneP?.name || '');
    const onPhonePal = isPhone() && !!lib[active().phonePalette];
    $('#lrt-phone-col-note').prop('hidden', !onPhonePal);
    if (onPhonePal) $('#lrt-phone-col-name').text(lib[active().phonePalette].name);
    // look-dependent parts
    const look = p.look || 'asgard';
    $('#lrt-body').attr('data-look', isModern(look) ? 'modern' : 'asgard');
    // 3.31: Parchment's own options show whenever any of its parts is in use (Mix and match)
    $('#lrt-body').attr('data-parch', !isModern(look) || Object.values(partsOf(active())).includes('asgard') ? 'yes' : 'no');
    $('#lrt-tidy').prop('checked', s.tidyMenus !== false);
    // 3.21: the colours in groups (Page, Accents, Fonts)
    for (const box of document.querySelectorAll('#lrt-body .lrt-colors[data-colors]')) {
        if (box.dataset.look !== look) { box.innerHTML = colorRowsHtml(look, box.dataset.colors); box.dataset.look = look; }
    }
    const rawHex = c => (/^#[0-9a-f]{6}$/i.test(p.colors[c] || '') ? p.colors[c] : DEFAULT_PROFILES.gilded.colors[c] || '#808080');
    const profileHex = c => (c === 'text' ? readable(rawHex('text'), [rawHex('bg'), rawHex('stripe')]) : rawHex(c));   // as the theme uses it
    // 3.64.5: plus the colours every style uses that All colours lists even where the style has no row for them
    const extra = ['accent2', 'warm', 'stripe', 'hint'].filter(k => !colorFieldsFor(look).some(([f]) => f === k)).map(k => [k]);
    for (const [k] of [...colorFieldsFor(look), ...extra, ...COLOR_FIELDS.filter(([key]) => SEAL_COLOR_KEYS.includes(key))]) {
        // Helper text is automatic until you set it: the field is empty and the swatch shows what is used
        // left empty until set: Helper text (automatic), Paper (= Background), Headings and Chat text (the theme's own)
        const auto = AUTO_COLOR_KEYS.includes(k) && !p.colors[k];
        const v = auto ? '' : p.colors[k];
        $(`[data-colortext="${k}"]`).val(v).attr('placeholder', { hint: 'Automatic', paper: 'Same as Background', head: 'theme default', chatText: 'theme default', userText: "same as the character's", userQuote: "same as the character's", userEm: "same as the character's", userEdge: "the style's own" }[k] ?? null);
        // 3.64.4: your own colours, while empty, show what the character's messages use
        const twin = { userText: 'chatText', userQuote: 'quote', userEm: 'em' }[k];
        const shown = !auto ? v : k === 'hint' ? helperColor(p, profileHex) : k === 'paper' ? rawHex('bg')
            : twin ? (p.colors[twin] && /^#|^rgb/.test(p.colors[twin]) ? p.colors[twin] : themeColour(twin) || rawHex(twin === 'chatText' ? 'text' : twin))
            : k === 'userEdge' ? rawHex('stripe')
            : themeColour(k) || rawHex('text');
        const hex = /^#[0-9a-f]{6}$/i.test(shown) ? shown : '#' + parseHex(shown).map(n => n.toString(16).padStart(2, '0')).join('');
        $(`[data-color="${k}"]`).val(hex);
    }
    $('#lrt-stripeA').val(p.colors.stripeA ?? .7); $('#lrt-stripeA-v').text(Number(p.colors.stripeA ?? .7).toFixed(2));
    for (const [k] of URL_FIELDS) $(`[data-url="${k}"]`).val(p.urls[k] || '');
    $('#lrt-hidebg').prop('checked', !!p.urls.hideStBg);
    $('#lrt-ornate').prop('checked', p.ornate !== false);
    $('#lrt-bars').prop('checked', p.bars === true);   // 3.84.9: on its own
    const sl = p.seals;
    $('#lrt-seals-show').prop('checked', sl.show !== false);
    $('#lrt-seal-opts').toggle(sl.show !== false);
    for (const key of ['position', 'size', 'gap', 'charIcon', 'userIcon', 'charLetter', 'userLetter', 'charFa', 'userFa']) $(`[data-seal="${key}"]`).val(sl[key]);
    $('#lrt-seal-size-v').text(sl.size + 'px');
    $('#lrt-letter-char').toggle(sl.charIcon === 'letter');
    $('#lrt-letter-user').toggle(sl.userIcon === 'letter');
    for (const who of ['char', 'user']) {
        $(`#lrt-fa-${who}`).toggle(sl[who + 'Icon'] === 'fa');
        $(`[data-fa-preview="${who}"]`).attr('class', 'lrt-fa-preview ' + faClasses(sl[who + 'Fa'] || 'dragon'));
    }
    // character names
    const n = p.names;
    $('#lrt-name-italic').prop('checked', !!n.italic);
    for (const k of ['font', 'size', 'weight', 'case', 'spacing', 'charColor', 'userColor']) $(`[data-name="${k}"]`).val(n[k] ?? '');
    $('[data-name-v="size"]').text(Number(n.size).toFixed(2) + 'em');
    $('[data-name-v="spacing"]').text(Number(n.spacing).toFixed(2) + 'em');
    for (const k of ['charColor', 'userColor']) {
        const v = n[k];
        $(`[data-name-color="${k}"]`).val(/^#[0-9a-f]{6}$/i.test(v || '') ? v : '#888888');
    }
    // settings bound by path (scene breaks, text styles, speaker colours)
    $('#lrt-body [data-p]').each(function () {
        const v = getPath(p, this.dataset.p);
        if (this.type === 'checkbox') this.checked = !!v; else this.value = v ?? '';
    });
    $('#lrt-body [data-p-v]').each(function () { this.textContent = pLabel(this.dataset.pV, getPath(p, this.dataset.pV)); });
    $('#lrt-body [data-p-color]').each(function () { const v = getPath(p, this.dataset.pColor); this.value = /^#[0-9a-f]{6}$/i.test(v || '') ? v : '#888888'; });
    // interface settings shared by every theme
    $('#lrt-body [data-g]').each(function () {
        const v = getPath(ui(), this.dataset.g);
        if (this.type === 'checkbox') this.checked = !!v; else this.value = v ?? '';
    });
    // 3.74: rows of choices shared by every theme
    $('#lrt-body [data-gseg]').each(function () {
        const v = String(getPath(ui(), this.dataset.gseg) ?? '');
        for (const b of this.querySelectorAll('button[data-v]')) { const on = b.dataset.v === v; b.classList.toggle('is-active', on); b.setAttribute('aria-checked', String(on)); }
    });
    syncCorners(p); syncSides(p); syncIconPicker(p); syncSwaps(); queueRailIcons(); syncShortcuts(); syncLoreHide();
    syncPieceSelects(p);
    syncMotion();
    // Drawing speed: the level whose switches all match, else "Your own mix"
    $('#lrt-body [data-draw]').each(function () {
        const sets = DRAW_PRESETS[this.dataset.draw] || {};
        this.value = Object.keys(sets).find(k => Object.entries(sets[k]).every(([path, v]) => getPath(ui(), path) === v)) || '';
    });
    syncFonts(p);
    refreshConditions();
    syncParts();   // 3.39: the avatar, message box… rows
    syncNums();
    renderSpeakerRows();
    renderLetterRows();
    $('#lrt-pin-push').prop('checked', lay.pinPush !== false);
    $('#lrt-sections').prop('checked', lay.sections !== false);
    $('#lrt-varlines').val(p.vars);
    $('#lrt-css').val(p.css);
    afterSync?.();
}

// the drawer, and the copies of its choices in the window (Overview, Colours, Fonts, Phone)
function syncDrawer() {
    const s = store();
    syncPieces();
    checkConflicts();
    $('#lrt-enabled').prop('checked', s.enabled);
    const sel = $('#lrt-profile').empty();
    const shown = effectiveId();   // on a phone with a theme of its own, that one
    for (const [id, pr] of Object.entries(s.profiles)) sel.append(new Option(pr.name, id, false, id === shown));
    $('.lrt-q-theme').each(function () { const q = $(this).empty(); for (const [id, pr] of Object.entries(s.profiles)) q.append(new Option(pr.name, id, false, id === shown)); q.val(shown); });   // 3.59: the Overview's copy
    // 3.62.1: say which device the theme list is picking for
    {
        const pc = s.profiles[s.active]?.name || '', ph = s.phoneTheme && s.profiles[s.phoneTheme] ? s.profiles[s.phoneTheme].name : '';
        $('.lrt-q-device').text(isPhone()
            ? (ph ? `This phone shows "${ph}"; the computer keeps "${pc}". Picking a theme here changes the phone's only.` : `This phone shows the computer's theme. Picking another here gives the phone its own; the computer keeps "${pc}".`)
            : (ph ? `Phones show "${ph}"; picking a theme here changes the computer's only.` : 'Phones show this theme too, unless you pick one for them.'));
    }
    $('.lrt-q-phonetheme').each(function () {
        const psel = $(this).empty().append(new Option('Same as the computer', '', false, !s.phoneTheme));
        for (const [id, pr] of Object.entries(s.profiles)) psel.append(new Option(pr.name, id, false, id === s.phoneTheme));
        psel.val(s.phoneTheme && s.profiles[s.phoneTheme] ? s.phoneTheme : '');
    });
    syncWhich();   // 3.75
    $('#lrt-phone-note').prop('hidden', shown === s.active).text(shown === s.active ? '' : 'This phone shows its own theme; the list and every setting work on it.');
    $('.lrt-q-look').val(active().look || 'asgard');
    $('.lrt-start-name').text(active().name || '');
    syncSaved(); syncLock();
}

// 3.75: which theme shows: pins to this chat and its character or group, and automatic light and dark
const WHY_TEXT = {
    chat: () => 'pinned to this chat',
    who: k => `pinned to ${k.group ? 'this group' : `"${k.name || 'this character'}"`}`,
    phone: () => "this phone's own theme",
    auto: sh => `automatic: ${sh.slot === 'dark' ? 'dark' : 'light'} for now`,
    chosen: () => 'the theme you chose',
};
function syncWhich() {
    const s = store(), k = pinKeys(), sh = showing(), pins = s.ui.pins, a = s.ui.auto;
    const fill = (sel, cur, none) => {
        sel.innerHTML = '';
        sel.append(new Option(none, '', false, !cur));
        for (const [id, pr] of Object.entries(s.profiles)) sel.append(new Option(pr.name, id, false, id === cur));
        sel.value = cur && s.profiles[cur] ? cur : '';
    };
    const chat = document.getElementById('lrt-pin-chat'), who = document.getElementById('lrt-pin-who');
    if (chat) { fill(chat, pins.chats[k.chat], k.chat ? 'Not pinned' : 'No chat open'); chat.disabled = !k.chat; }
    if (who) { fill(who, pins.who[k.who], k.who ? 'Not pinned' : 'No character open'); who.disabled = !k.who; }
    $('.lrt-pin-who-lbl').html(k.group ? '<i class="fa-solid fa-users"></i> This group' : `<i class="fa-solid fa-user"></i> ${k.name ? esc(k.name) : 'This character'}`);
    $('.lrt-auto[data-auto="mode"]').val(a.mode);
    $('.lrt-auto-theme').each(function () { fill(this, a[this.dataset.auto], 'Choose a theme'); });
    $('.lrt-auto-at').each(function () { this.value = a[this.dataset.auto] || ''; this.hidden = a.mode !== 'time'; });
    $('.lrt-auto-more').prop('hidden', a.mode === 'off');
    const name = s.profiles[sh.id]?.name || '';
    $('.lrt-q-why').text(`Showing "${name}": ${WHY_TEXT[sh.why](sh.why === 'auto' ? sh : k)}.`
        + (sh.why === 'chat' || sh.why === 'who' ? ' Picking a theme in the list changes the pin.' : sh.why === 'auto' ? ` Picking a theme in the list changes the ${sh.slot} one.` : ''));
}
function bindWhich() {
    $(document).on('change', '.lrt-pin', function () {
        const s = store(), k = pinKeys(), map = this.dataset.pin === 'chat' ? s.ui.pins.chats : s.ui.pins.who, key = this.dataset.pin === 'chat' ? k.chat : k.who;
        if (!key) return;
        if (this.value) map[key] = this.value; else delete map[key];
        commit(); syncPanel();
    });
    $(document).on('change', '.lrt-auto', function () {
        const a = store().ui.auto;
        a[this.dataset.auto] = this.value;
        // switched on with nothing chosen: start from the theme showing now for both, so nothing jumps
        if (this.dataset.auto === 'mode' && this.value !== 'off') { const cur = effectiveId(); a.light ||= cur; a.dark ||= cur; }
        commit(); syncPanel();
    });
}

// 3.12: the piece pickers. Their lists depend on the theme (what "Theme default" is, and what
// an option needs: one that doesn't fit yet says what choosing it will change)
function syncPieceSelects(p) {
    $('#lrt-body select[data-pc]').each(function () {
        const pc = this.dataset.pc;
        this.innerHTML = pieceOptions(pc, p).map(([id, label, need, blocked]) =>
            `<option value="${esc(id)}"${need ? ' class="lrt-opt-needs"' : ''}${blocked ? ' disabled' : ''}>${esc(label + (need ? ` · ${need}` : ''))}</option>`).join('');
        this.value = p.pieces?.[pc] || 'look';
    });
    // the scene break list: name what Theme default is for the brought-in styles
    const own = recipe(p.look, 'hr');
    $('#lrt-body select[data-p="breaks.style"] option[value="look"]').text(own ? `Theme default: ${optionLabel('hr', own)}` : 'Theme default');
}
// 3.58: the icon-name boxes: suggestions for the chosen set, and a small preview beside each box
let iconListFor = '';
function syncIconPicker(p) {
    const list = document.getElementById('lrt-icon-names');
    if (!list) return;
    const set = p.swc?.aSet || 'fa';
    if (iconListFor !== set) {
        iconListFor = set;
        const fill = names => { if (iconListFor === set) list.innerHTML = names.map(n => `<option value="${n}">`).join(''); };
        if (set === 'fa') fill(faNames()); else setNames(set).then(fill);
    }
    $('#lrt-body [data-icon-prev]').each(function () {
        const name = iconName(getPath(p, this.dataset.iconPrev));
        const miss = name && (set === 'fa' ? !faContent(name) : setLoaded(set) && !setIcon(set, name));
        this.title = miss ? 'Not in this set: the style\'s own arrow is kept' : '';
        if (miss) { this.className = 'lrt-icon-prev lrt-icon-miss'; this.textContent = '?'; this.style.removeProperty('-webkit-mask'); this.style.removeProperty('mask'); this.style.removeProperty('background'); return; }
        this.textContent = '';
        if (set === 'fa') { this.className = `lrt-icon-prev ${faStyle(name)} fa-${name}`; this.style.removeProperty('-webkit-mask'); this.style.removeProperty('mask'); this.style.removeProperty('background'); }
        else {
            this.className = 'lrt-icon-prev lrt-icon-prev-set';
            const u = setIcon(set, name);
            this.style.setProperty('-webkit-mask', u ? `${u} center / contain no-repeat` : 'none');
            this.style.setProperty('mask', u ? `${u} center / contain no-repeat` : 'none');
            this.style.setProperty('background', u ? 'currentColor' : 'transparent');
        }
    });
}
window.addEventListener('lrt-icons-ready', () => { try { syncIconPicker(active()); syncSwaps(); syncRailIcons(); syncShortcuts(); } catch { /* the window isn't built yet */ } });

// 3.59: Icons → Swap single icons (ui.icons.swaps)
const NOT_ICON = new Set(['fa-solid', 'fa-regular', 'fa-brands', 'fa-fw', 'fa-xs', 'fa-sm', 'fa-lg', 'fa-xl', 'fa-2xl', 'fa-1x', 'fa-2x', 'fa-3x', 'fa-spin', 'fa-beat', 'fa-fade', 'fa-flip', 'fa-shake', 'fa-bounce', 'fa-rotate-90', 'fa-rotate-180', 'fa-rotate-270', 'fa-flip-horizontal', 'fa-flip-vertical', 'fa-stack', 'fa-inverse']);
const iconOf = el => [...el.classList].find(c => c.startsWith('fa-') && !NOT_ICON.has(c))?.slice(3) || '';
/** Draw an icon by name into a preview box; returns false when the name isn't there */
function drawPreview(el, set, raw) {
    if (!el) return true;
    const name = iconName(raw);
    el.textContent = ''; el.title = '';
    for (const k of ['-webkit-mask', 'mask', 'background']) el.style.removeProperty(k);
    if (!name) { el.className = 'lrt-icon-prev'; return true; }
    if (set === 'fa' || !set) {
        if (!faContent(name)) { el.className = 'lrt-icon-prev lrt-icon-miss'; el.textContent = '?'; el.title = 'No Font Awesome icon by this name'; return false; }
        el.className = `lrt-icon-prev ${faStyle(name)} fa-${name}`; return true;
    }
    const u = setIcon(set, name);
    if (!u) {
        el.className = 'lrt-icon-prev' + (setLoaded(set) ? ' lrt-icon-miss' : '');
        if (setLoaded(set)) { el.textContent = '?'; el.title = 'Not in this set'; }
        return false;
    }
    el.className = 'lrt-icon-prev lrt-icon-prev-set';
    el.style.setProperty('-webkit-mask', `${u} center / contain no-repeat`); el.style.setProperty('mask', `${u} center / contain no-repeat`); el.style.setProperty('background', 'currentColor');
    return true;
}
let swapNamesFor = '';
function syncSwaps() {
    const list = document.getElementById('lrt-isw-list');
    if (!list) return;
    const swaps = ui().icons?.swaps || [];
    const label = id => (ICON_SET_CHOICES.find(([v]) => v === id) || ['', 'Font Awesome'])[1];
    list.innerHTML = swaps.length ? swaps.map((w, i) => `<div class="lrt-isw-row"><code>${esc(w.from)}</code><i class="fa-solid fa-arrow-right lrt-isw-to"></i><i class="lrt-icon-prev" data-isw-prev="${i}"></i><span class="lrt-isw-what">${esc(w.name)} <small>${esc(label(w.set))}</small></span><button type="button" class="menu_button lrt-isw-del" data-isw-del="${i}" title="Remove this swap"><i class="fa-solid fa-xmark"></i></button></div>`).join('')
        : '<p class="lrt-note lrt-isw-none">No icons swapped yet.</p>';
    swaps.forEach((w, i) => drawPreview(list.querySelector(`[data-isw-prev="${i}"]`), w.set, w.name));
    // the icons on the page to pick from
    const picks = document.getElementById('lrt-isw-picks');
    if (picks) {   // gathered again each time: the chat may have loaded since
        const groups = [['Top bar', '#top-settings-holder .drawer-icon, #top-settings-holder .drawer-toggle > i'], ['Typing box', '#leftSendForm i, #rightSendForm i, #options_button, #extensionsMenuButton'], ['Message buttons', '#chat .mes:last-child .mes_button, #chat .mes:last-child .mes_edit, #chat .mes:last-child .swipe_left, #chat .mes:last-child .swipe_right']];
        const seen = new Set();
        const html = groups.map(([g, sel]) => {
            const names = [...document.querySelectorAll(sel)].map(iconOf).filter(n => n && !seen.has(n) && seen.add(n));
            return names.length ? `<div class="lrt-isw-group"><span>${g}</span>${names.map(n => `<button type="button" class="lrt-isw-pick" data-isw-pick="${n}" title="${n}"><i class="fa-solid fa-${n}"></i></button>`).join('')}</div>` : '';
        }).join('');
        if (picks.dataset.html !== html) { picks.dataset.html = html; picks.innerHTML = html; }
        const dl = document.getElementById('lrt-isw-from-names');
        if (dl && !dl.childElementCount) dl.innerHTML = faNames().map(n => `<option value="${n}">`).join('');
    }
    const set = $('#lrt-isw-set').val() || 'fa';
    if (swapNamesFor !== set) {
        swapNamesFor = set;
        const fill = names => { const dl = document.getElementById('lrt-isw-to-names'); if (dl && swapNamesFor === set) dl.innerHTML = names.map(n => `<option value="${n}">`).join(''); };
        if (set === 'fa') fill(faNames()); else setNames(set).then(fill);
    }
    drawPreview(document.getElementById('lrt-isw-from-prev'), 'fa', $('#lrt-isw-from').val());
    drawPreview(document.getElementById('lrt-isw-to-prev'), set, $('#lrt-isw-to').val());
}
// 3.60: Button icons (ui.icons.rail); 3.69: on the Icons page, as Rail button icons
let ricKeys = '';
const ricDatalist = set => {
    const id = `lrt-ric-names-${set}`;
    if (!document.getElementById(id)) {
        const dl = document.createElement('datalist'); dl.id = id; document.getElementById('lrt-ric-list')?.after(dl);
        const fill = names => { dl.innerHTML = names.map(n => `<option value="${n}">`).join(''); };
        if (set === 'fa') fill(faNames()); else setNames(set).then(fill);
    }
    return id;
};
// 3.65.0: Messages → Portrait card → Lorebooks left out (pcard.loreHide)
function syncLoreHide() {   // 3.74: ui().lore.loreHide, for every theme
    const box = document.getElementById('lrt-lorehide');
    if (!box) return;
    const hidden = new Set(ui().lore?.loreHide || []);
    const used = [];
    for (const m of ctx().chat || []) for (const x of m?.extra?.lore_used || []) if (x?.world && !used.includes(x.world)) used.push(x.world);
    let all = [];
    try { all = ctx().getWorldInfoNames?.() || []; } catch { /* older SillyTavern */ }
    const names = [...new Set([...used, ...hidden, ...[...all].sort((a, b) => a.localeCompare(b))])];
    const html = names.length ? names.map(n => `<button type="button" class="lrt-lorehide-b${hidden.has(n) ? ' is-hidden' : ''}${used.includes(n) ? ' is-used' : ''}" data-lorehide="${esc(n)}" aria-pressed="${hidden.has(n)}" title="${hidden.has(n) ? 'Hidden: click to show its chips' : 'Click to hide its chips'}">${esc(n)}</button>`).join('')
        : '<span class="lrt-note">No lorebooks yet.</span>';
    if (box.dataset.html !== html) { box.dataset.html = html; box.innerHTML = html; }
}
// 3.64.6: reading the rail's buttons measures the page, which forced a full layout on every step of a drag
let ricTimer = 0;
function queueRailIcons() { clearTimeout(ricTimer); ricTimer = setTimeout(syncRailIcons, 250); }
function syncRailIcons() {
    const box = document.getElementById('lrt-ric-list');
    if (!box) return;
    const map = ui().icons?.rail || {};
    const btns = [{ key: MARK, label: 'Emblem at the top of the rail', fa: '' }, ...railButtons()];   // 3.60.1: the emblem first
    const keys = btns.map(b => b.key).join('|');
    if (ricKeys !== keys || !box.childElementCount) {
        ricKeys = keys;
        box.innerHTML = btns.length ? btns.map(b => {
            const w = map[b.key] || {}, set = w.set || 'fa';
            return `<div class="lrt-ric-row" data-ric="${esc(b.key)}">
              <span class="lrt-ric-now" data-ric-now></span>
              <span class="lrt-ric-label" title="${esc(b.key)}">${esc(b.label || b.key)}</span>
              <select class="text_pole lrt-ric-set">${ICON_SET_CHOICES.map(([v, l]) => `<option value="${v}"${v === set ? ' selected' : ''}>${l}</option>`).join('')}</select>
              <input type="text" class="text_pole lrt-ric-name" value="${esc(w.name || '')}" placeholder="${esc(b.fa || 'icon name')}" list="${ricDatalist(set)}" spellcheck="false" autocomplete="off">
              <i class="lrt-icon-prev" data-ric-prev></i>
              ${iconBrowse()}
              <button type="button" class="menu_button lrt-ric-clear" title="Back to its own icon"${w.name ? '' : ' disabled'}><i class="fa-solid fa-xmark"></i></button>
            </div>`;
        }).join('') : '<p class="lrt-note">The rail has no buttons to show yet.</p>';
    }
    for (const b of btns) {
        const row = box.querySelector(`[data-ric="${CSS.escape(b.key)}"]`);
        if (!row) continue;
        const w = map[b.key] || {};
        // the button as it looks now
        const now = row.querySelector('[data-ric-now]');
        if (b.key === MARK) { const i = document.createElement('i'); i.className = 'lrt-ric-emblem'; i.textContent = map[MARK]?.name ? '' : emblemNow(); now.replaceChildren(i); }
        else {
            const f = !w.name && followOf(b.key);   // 3.69: drawn from the icon set (its style sits on the rail only)
            if (f?.url) {
                const i = document.createElement('i');
                i.className = 'lrt-icon-prev lrt-icon-prev-set';
                for (const k of ['-webkit-mask', 'mask']) i.style.setProperty(k, `${f.url} center / contain no-repeat`);
                i.style.setProperty('background', 'currentColor');
                now.replaceChildren(i);
            } else {
                const clone = (b.picture ? b.toggle : b.icon).cloneNode(true);
                clone.removeAttribute('id'); clone.classList.remove('openIcon');
                delete clone.dataset.lrtRailfollow;
                now.replaceChildren(clone);
            }
        }
        const name = row.querySelector('.lrt-ric-name');
        if (document.activeElement !== name) name.value = w.name || '';
        drawPreview(row.querySelector('[data-ric-prev]'), row.querySelector('.lrt-ric-set').value, name.value);
        row.querySelector('.lrt-ric-clear').disabled = !w.name;
    }
}
// 3.61: Extension buttons (ui.shortcuts); 3.69.1: on the Icons and rail buttons page
let scTargets = '';
let scEdit = -1;   // 3.69: the button being edited, or -1 while adding
function syncShortcuts() {
    const list = document.getElementById('lrt-sc-list');
    if (!list) return;
    const items = ui().shortcuts || [];
    if (scEdit >= items.length) scEdit = -1;
    list.innerHTML = items.length ? items.map((sc, i) => `<div class="lrt-isw-row${i === scEdit ? ' is-editing' : ''}"><span class="lrt-sc-ic">${iconHtml(sc.set, sc.name, sc.fa || 'puzzle-piece')}</span><span class="lrt-isw-what">${esc(sc.label)} <small>${sc.kind === 'settings' ? 'opens its settings in a window' : sc.kind === 'ygg' ? 'opens the Customize window' : sc.kind === 'go' ? 'opens it directly' : 'wand menu entry'}${sc.name ? ` · ${esc(sc.name)}` : ''}</small></span><button type="button" class="menu_button lrt-isw-del" data-sc-edit="${i}" title="${i === scEdit ? 'Editing this button (below)' : 'Change what it opens or its icon'}" aria-pressed="${i === scEdit}"><i class="fa-solid fa-pen"></i></button>${i ? `<button type="button" class="menu_button lrt-isw-del" data-sc-up="${i}" title="Move up"><i class="fa-solid fa-arrow-up"></i></button>` : ''}<button type="button" class="menu_button lrt-isw-del" data-sc-del="${i}" title="Remove this button"><i class="fa-solid fa-xmark"></i></button></div>`).join('')
        : '<p class="lrt-note lrt-isw-none">No extension buttons yet.</p>';
    const sel = document.getElementById('lrt-sc-target');
    const t = shortcutTargets();
    // 3.69: the button being edited keeps its target in the list, even with its extension off now
    const ed = items[scEdit];
    if (ed && !t.some(x => x.kind === ed.kind && x.label === ed.label)) t.push({ kind: ed.kind, label: ed.label, fa: ed.fa || '', gone: true });
    const sig = JSON.stringify(t);
    if (sel && sig !== scTargets) {
        scTargets = sig;
        const keep = sel.value;
        const og = (label, kind) => { const rows = t.filter(x => x.kind === kind); return rows.length ? `<optgroup label="${label}">${rows.map(x => `<option value="${kind}|${esc(x.label)}" data-fa="${esc(x.fa)}">${esc(x.label)}${x.gone ? ' (not found now)' : ''}</option>`).join('')}</optgroup>` : ''; };
        sel.innerHTML = og('Yggdrasil', 'ygg') + og('Open directly', 'go') + og('Wand menu', 'wand') + og('Extension settings', 'settings') || '<option value="">No extensions found</option>';
        if (keep) sel.value = keep;
    }
    const add = document.getElementById('lrt-sc-add'), cancel = document.getElementById('lrt-sc-cancel');
    if (add) add.innerHTML = ed ? '<i class="fa-solid fa-check"></i> Save changes' : '<i class="fa-solid fa-plus"></i> Add button';
    if (cancel) cancel.hidden = !ed;
    // 3.69: a new button starts in the icon set the rail follows, until you pick another
    const setSel = document.getElementById('lrt-sc-set'), fs = followSet();
    if (setSel && !ed && !setSel.dataset.touched && fs && setSel.value !== fs && !$('#lrt-sc-name').val()) setSel.value = fs;
    const set = $('#lrt-sc-set').val() || 'fa';
    const fa = sel?.selectedOptions[0]?.dataset.fa || 'puzzle-piece';
    const nameEl = document.getElementById('lrt-sc-name');
    if (nameEl) { nameEl.placeholder = fa; nameEl.setAttribute('list', ricDatalist(set)); }
    drawPreview(document.getElementById('lrt-sc-prev'), set, $('#lrt-sc-name').val() || (set === 'fa' ? fa : ''));
}
function saveShortcuts(items) { ui().shortcuts = items; commit(); syncShortcuts(); }
function endScEdit() { scEdit = -1; $('#lrt-sc-name').val(''); }
function setRailIcon(key, set, name) {
    const rail = { ...(ui().icons?.rail || {}) };
    const n = iconName(name);
    if (n) rail[key] = { set, name: n }; else delete rail[key];
    ui().icons = { ...(ui().icons || {}), rail };
    commit();
}
function saveSwaps(list) {
    ui().icons = { ...(ui().icons || {}), swaps: list };
    commit(); syncSwaps();
}
// 3.54: padding boxes: Style's own | Set, with four sides in pixels
function syncSides(p) {
    $('#lrt-body [data-sides]').each(function () {
        const o = getPath(p, this.dataset.sides) || {};
        $(this).find('[data-sd-mode]').each(function () { this.classList.toggle('is-active', this.dataset.sdMode === (o.mode || 'own')); this.setAttribute('aria-checked', String(this.classList.contains('is-active'))); });
        $(this).find('[data-sd]').each(function () { if (document.activeElement !== this) this.value = o[this.dataset.sd] ?? 0; });
        $(this).find('[data-sd-link]').prop('checked', o.link !== false);
    });
}
// 3.33: corner boxes: Theme default (or As the messages) | Custom, with four sizes in pixels
function syncCorners(p) {
    $('#lrt-body [data-corners]').each(function () {
        const o = getPath(p, this.dataset.corners) || {};
        $(this).find('[data-cn-mode]').each(function () { this.classList.toggle('is-active', this.dataset.cnMode === (o.mode || 'look')); this.setAttribute('aria-checked', String(this.classList.contains('is-active'))); });
        $(this).find('[data-cn]').each(function () { if (document.activeElement !== this) this.value = o[this.dataset.cn] ?? 0; });
        $(this).find('[data-cn-link]').prop('checked', o.link !== false);
    });
}
// 3.12: motion and glow switches; a section is on unless switched off
function syncMotion() {
    const u = ui();
    $('#lrt-body [data-mo]').each(function () {
        const [key, kind, sec] = this.dataset.mo.split('.');
        const m = u[key] || {};
        const forced = kind === 'move' && (m.level === 'still' || (m.level === 'reduced' && ['scene', 'text', 'names', 'interface'].includes(sec)));
        this.checked = !forced && m[kind]?.[sec] !== false;
        this.disabled = forced;
        this.closest('.lrt-mo-cell')?.classList.toggle('is-off', forced);
    });
}

// 3.64.6: commit runs on every step of a slider or colour drag, so only the live look (save + apply) happens
// at once. The saved/unsaved marks and the other-theme check wait until the drag pauses (they compared
// every theme in the list, about 40 copies of a theme per step).
let conflictTimer = 0;
const queueConflicts = () => { clearTimeout(conflictTimer); conflictTimer = setTimeout(() => checkConflicts(), 400); };
export function commit() { forgetShowing(); forgetUnsaved(); guardLocks(); guardPhoneShared(); syncAllPicks(store()); save(); apply(); queueConflicts(); queueSyncSaved(); }

// 3.62.2: a phone showing the computer's theme ("Same as the computer") never changes it. The first change made
// on the phone (any dropdown, the Customize window…) is moved to a new theme for the phone, "<name> (phone)",
// and the computer's theme is put back as it was.
let phoneSnap = null;   // { id, p } the computer's theme as it was, while a phone shows it
export function snapPhoneShared() {
    const s = store();
    phoneSnap = isPhone() && !(s.phoneTheme && s.profiles[s.phoneTheme]) && s.profiles[s.active] ? { id: s.active, p: structuredClone(s.profiles[s.active]) } : null;
}
function guardPhoneShared() {
    const s = store();
    if (!isPhone() || (s.phoneTheme && s.profiles[s.phoneTheme])) { phoneSnap = null; return; }
    const id = s.active, p = s.profiles[id];
    if (!p || !phoneSnap || phoneSnap.id !== id) { snapPhoneShared(); return; }
    if (sameTheme(p, phoneSnap.p)) return;
    const changed = structuredClone(p);
    for (const k of Object.keys(p)) delete p[k];
    Object.assign(p, structuredClone(phoneSnap.p));
    const nid = uid();
    changed.name = `${String(p.name || 'Theme').slice(0, 32)} (phone)`; changed.builtin = false; changed.locked = false;
    s.profiles[nid] = changed;
    s.phoneTheme = nid;
    phoneSnap = null;
    setTimeout(syncPanel);
    toastr.success(`Made "${changed.name}" for this phone, with your change. Your computer keeps "${p.name}".`);
}

// 3.50: locked themes. A change to a locked theme is undone at once; if it was the theme you are
// editing, you are offered to keep the change as a new theme instead.
let lockAsking = false;
// 3.80: picks follow the theme's values (src/settings/picks.js), so they aren't compared
const noPicks = p => { const { picks, ...rest } = p || {}; return rest; };
const sameTheme = (a, b) => JSON.stringify(noPicks(a)) === JSON.stringify(noPicks(b));
function guardLocks() {
    const s = store(), locks = s.locks ??= {};
    for (const [id, p] of Object.entries(s.profiles)) {
        if (!p.locked) continue;
        const l = locks[id] ??= { v: VERSION, p: structuredClone(p) };
        if (sameTheme(p, l.p)) continue;
        const changed = structuredClone(p), picks = p.picks;
        for (const k of Object.keys(p)) delete p[k];
        Object.assign(p, structuredClone(l.p));
        if (picks) p.picks = picks;   // 3.80: recomputed from the restored values at the end of commit
        if (id === effectiveId()) offerLockedCopy(id, changed);
        else toastr.info(`"${p.name}" is locked, so it was left as it is.`);
    }
}
function offerLockedCopy(id, changed) {
    setTimeout(syncPanel);
    if (lockAsking) return;
    lockAsking = true;
    setTimeout(async () => {
        try {
            const s = store(), name = s.profiles[id]?.name || '';
            const nm = await ctx().Popup.show.input('This theme is locked',
                `"${esc(name)}" is locked, so the change was not made. To keep the change, give it a name for a new theme.`, `${name} 2`);
            if (!nm) return;
            const nid = uid(), copy = changed;
            copy.name = String(nm).trim().slice(0, 40); copy.builtin = false; copy.locked = false;
            s.profiles[nid] = copy;
            if (isPhone()) s.phoneTheme = nid; else s.active = nid;   // 3.62.1: a phone's copy stays the phone's
            commit(); syncPanel();
            toastr.success(`Made "${copy.name}" with your change. "${name}" stays locked.`);
        } finally { lockAsking = false; }
    });
}
/** Lock or unlock the theme showing */
function toggleLock() {
    const s = store(), id = effectiveId(), p = active();
    if (p.locked) {
        p.locked = false; delete s.locks?.[id];
        toastr.info(`"${p.name}" is unlocked: changes are made to it again.`);
    } else {
        p.locked = true; (s.locks ??= {})[id] = { v: VERSION, p: structuredClone(p) };
        toastr.success(`"${p.name}" is locked. Changes to it will be offered as a new theme.`);
    }
    commit(); syncPanel();
}
function syncLock() {
    const on = !!active()?.locked;
    $('.lrt-lock').toggleClass('is-on', on).attr('title', on ? 'Locked: changes are offered as a new theme. Click to unlock.' : 'Lock this theme: changes are then offered as a new theme')
        .find('i').attr('class', 'fa-solid ' + (on ? 'fa-lock' : 'fa-lock-open'));
    $('.lrt-lock .lrt-lock-l').text(on ? 'Unlock' : 'Lock');
}

// ---- saved themes: the Theme card's Save / Revert row ----
const when = t => {
    const d = new Date(t), today = new Date().toDateString() === d.toDateString();
    return today ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString([], { day: 'numeric', month: 'short' }) + ', ' + d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
};
export function syncSaved() {
    const id = effectiveId(), sv = savedOf(id), dirty = isUnsaved(id);
    const box = $('#lrt-saved');
    if (!box.length) return;
    box.toggleClass('is-dirty', dirty || !sv);
    $('#lrt-saved-state').html(!sv ? '<i class="fa-solid fa-circle-exclamation"></i> Not saved yet'
        : dirty ? '<i class="fa-solid fa-circle-exclamation"></i> Unsaved changes'
            : `<i class="fa-solid fa-circle-check"></i> Saved · ${esc(when(sv.at))}`);
    $('#lrt-save').toggleClass('disabled', !!sv && !dirty);
    $('#lrt-revert').toggle(!!sv && dirty);
    $('.lrt-q-save').toggleClass('disabled', !!sv && !dirty);
    $('.lrt-q-revert').toggleClass('disabled', !sv || !dirty);
    $('.lrt-q-state').html(!sv ? '<i class="fa-solid fa-circle-exclamation"></i> Not saved yet' : dirty ? '<i class="fa-solid fa-circle-exclamation"></i> Unsaved changes since ' + esc(when(sv.at)) : `<i class="fa-solid fa-circle-check"></i> Saved · ${esc(when(sv.at))}`).toggleClass('is-dirty', !sv || dirty);
    // the theme picker marks themes with unsaved changes
    $('#lrt-profile option, .lrt-q-theme option').each(function () {
        const name = store().profiles[this.value]?.name ?? this.textContent;
        this.textContent = (store().profiles[this.value]?.locked ? '🔒 ' : '') + name + (isUnsaved(this.value) ? ' •' : '');
    });
}
let savedTimer = 0;
const queueSyncSaved = () => { clearTimeout(savedTimer); savedTimer = setTimeout(syncSaved, 200); };

// ---- settings bound by path: data-p="breaks.style" is active().breaks.style ----
const getPath = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
function setPath(obj, path, v) {
    const keys = path.split('.'), last = keys.pop();
    const o = keys.reduce((acc, k) => (acc[k] ??= {}), obj);
    o[last] = v;
}
const P_UNITS = {
    'breaks.width': '%', 'breaks.thick': 'px', 'breaks.space': '', 'breaks.size': 'em',
    'chat.echoW': '%', 'chat.echoH': 'px', 'chat.echoMW': '%', 'chat.echoMH': 'px', 'chat.whisperW': '%',
    'chat.rippleW': 'px', 'chat.portraitW': 'px', 'chat.rippleMW': 'px', 'chat.vnHeight': '%', 'chat.letter': 'em',
    'chat.paraTop': 'em', 'chat.paraBottom': 'em', 'chat.userNameSize': 'em', 'chat.detailsDur': 's', 'chat.ctxThick': 'px',
    'meta.size': 'em', 'glass.bgBlur': 'px', 'glass.bgOpacity': '%', 'glass.chatBlur': 'px', 'glass.chatBlurMobile': 'px',
    // 3.39: the avatar
    'chat.avRadius': 'px', 'chat.avPx': 'px', 'av.thick': 'px', 'av.gap': 'px', 'av.innerThick': 'px', 'av.innerIn': 'px', 'av.ring2Thick': 'px', 'av.ring2Gap': 'px',
    'av.glowSize': 'px', 'av.alpha': '%', 'av.innerAlpha': '%', 'av.ring2Alpha': '%', 'av.glowAlpha': '%',
    'chat.divAlpha': '%', 'chat.divThick': 'px', 'chat.divLen': '%',
    'box.pad': 'px', 'box.padY': 'px', 'box.avPadX': 'px', 'box.avPadY': 'px', 'box.thick': 'px', 'box.innerThick': 'px', 'box.innerIn': 'px', 'box.shadowSize': 'px', 'box.alpha': '%', 'box.innerAlpha': '%', 'box.shadowAlpha': '%',
    'names.glowSize': 'px', 'names.ulThick': 'px', 'names.glowAlpha': '%', 'names.ulAlpha': '%',
    // 3.42: the typing box
    'bar.fillAlpha': '%', 'bar.edgeThick': 'px', 'bar.edgeAlpha': '%', 'bar.shadowSize': 'px', 'bar.shadowAlpha': '%',
    'ctl.thick': 'px',
    'onbox.ornSize': 'px', 'onbox.ornInset': 'px', 'onbox.ornAlpha': '%', 'onbox.tabPad': 'px', 'onbox.shapeDepth': 'px', 'onbox.shapeWidth': 'px',
    'chat.avZoom': '%', 'chat.avTilt': '°',
    'meta.pad': 'px', 'pcard.width': 'px', 'pcard.fade': '%', 'pcard.loreMax': '', 'colors.stripeA': '', 'breaks.dWidth': '%', 'breaks.dSpace': 'em', 'think.dSize': 'em', 'comp.dRadius': 'px', 'box.dThick': 'px', 'swc.size': 'px', 'swc.aSize': 'px', 'swc.gap': 'px',
    'pan.fillAlpha': '%', 'pan.blurSize': 'px', 'pan.thick': 'px', 'pan.alpha': '%', 'pan.shadowSize': 'px', 'pan.shadowAlpha': '%',
    'comp.fillAlpha': '%', 'comp.blurSize': 'px', 'comp.thick': 'px', 'comp.alpha': '%', 'comp.radius': 'px', 'comp.shadowSize': 'px', 'comp.shadowAlpha': '%',
};
function pLabel(path, v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return '';
    if (path === 'chat.userNameSize' && !n) return 'same';
    if (['box.padY', 'box.avPadX', 'box.avPadY'].includes(path) && n < 0) return 'same';   // 3.86.1
    if (/^fonts\.\w+Spacing$/.test(path)) return n ? +n.toFixed(2) + 'em' : 'own';
    return String(+n.toFixed(2)) + (P_UNITS[path] ?? '');
}
// show sub-settings that apply: data-when="breaks.style=line,double", data-off="speech.on"
// worked-out values the conditions can test too
// 3.77: is any panel in the Wide or Workspace look? (from the settings, whether or not the theme is on)
const anyWspSet = () => { const w = ui().wsp || {}; return ['ext', 'user', 'presets', 'conn', 'fmt', 'persona', 'wi', 'chars', 'bg'].some(k => ((['st', 'wide', 'ws'].includes(w.per?.[k]) ? w.per[k] : w.look) || 'st') !== 'st'); };
const VIRTUAL = {
    $av: p => avatarLook(p),
    $avd: p => (isFamily('avatar', pieceOf(p, 'avatar')) ? 'fam' : 'ygg'),
    $nmd: p => (isFamily('names', pieceOf(p, 'names')) ? 'fam' : 'ygg'),
    // 3.76: a brought-in scene-break drawing, and which rows fit over it
    $hrdraw: p => (PORT_LOOKS.includes(pieceOf(p, 'hr')) ? 'yes' : 'no'),
    $hrsize: p => (PORT_LOOKS.includes(pieceOf(p, 'hr')) && drawingTakesSize(pieceOf(p, 'hr')) ? 'yes' : 'no'),
    $hrown: p => (p.breaks?.style !== 'values' && drawingTakesSize(pieceOf(p, 'hr')) ? 'yes' : 'no'),   // 3.85: a length for any break not drawn from the rows
    $hrcol: p => (drawingTakesColour(pieceOf(p, 'hr')) ? 'yes' : 'no'),
    $compdraw: p => (isFamily('composer', pieceOf(p, 'composer')) && p.iface?.composer !== 'values' ? 'yes' : 'no'),
    $thkdraw: p => (isFamily('thinking', pieceOf(p, 'thinking')) && p.chat?.thinking !== 'values' ? 'yes' : 'no'),
    $boxd: p => (p.chat?.mesBorder !== 'look' || !isFamily('layout', pieceOf(p, 'layout')) ? 'no' : (LINE_DESIGNS.includes(pieceOf(p, 'layout')) || !PORT_LOOKS.includes(p.look)) ? 'line' : pieceOf(p, 'layout') === 'mosaic' ? 'tile' : 'plain'),   // 3.79
    $boxed: p => ['card', 'bubble', 'vn'].includes(messageLook(p)) ? 'yes' : 'no',
    $box: p => ['card', 'bubble', 'vn'].includes(messageLook(p)) || isFamily('layout', pieceOf(p, 'layout')) ? 'yes' : 'no',
    $avn: p => (avatarLook(p) === 'none' ? 'no' : 'yes'),   // 3.33
    $avpx: p => (Number(p.chat?.avPx) >= 16 ? 'on' : 'off'),   // 3.19
    $lay: p => (isFamily('layout', pieceOf(p, 'layout')) ? 'fam' : 'ygg'),   // 3.17
    $stripe: p => p.chat?.stripe === 'on' || p.chat?.stripe === true ? 'on' : 'off',
    $lore: p => (p.pcard?.loreShow ? 'on' : 'off'),   // 3.85.1: per theme
    $wsp: () => (anyWspSet() ? 'on' : 'off'),
    $band: () => (ui().band?.on ? 'on' : 'off'),   // 3.78: the world band   // 3.77: any panel in the Wide or Workspace look   // 3.74: Lore used, the same for every theme
    $icons: () => (['lucide', 'tabler', 'phosphor', 'phosphor-bold', 'phosphor-duotone', 'phosphor-fill'].includes(ui().icons?.set) ? 'on' : 'off'),   // 3.15: global, not the theme's
    $pics: p => (avatarLook(p) === 'portrait' && !!p.chat?.portraitArt) || ['top', 'echo', 'whisper', 'watermark'].includes(p.chat?.art) ? 'yes' : 'no',
};
function refreshConditions() {
    const p = active();
    $('#lrt-body [data-when]').each(function () {
        const [path, list] = this.dataset.when.split('=');
        const v = VIRTUAL[path] ? VIRTUAL[path](p) : getPath(p, path);
        this.hidden = !list.split(',').includes(String(v));
    });
    $('#lrt-body [data-off]').each(function () { this.classList.toggle('is-off', !getPath(p, this.dataset.off)); });
}

// the speakers in this chat, each with its colour and a way back to the avatar's
export function renderSpeakerRows() {
    const box = document.getElementById('lrt-spk-rows');
    if (!box) return;
    const mine = store().speakerColors || {};
    const rows = chatSpeakers();
    box.innerHTML = rows.length ? rows.map(r => {
        const own = mine[r.key];
        return `<div class="lrt-spk-row" data-spk="${esc(r.key)}">
            <span class="lrt-spk-dot" style="background:${esc(own || r.auto)}"></span>
            <span class="lrt-spk-name">${esc(r.name)}</span>
            <input type="color" value="${esc(own || r.auto)}" title="Choose a colour">
            <div class="menu_button menu_button_icon fa-solid fa-rotate-left${own ? '' : ' is-hidden'}" title="Back to the avatar's colour"></div>
          </div>`;
    }).join('') : '<p class="lrt-note">Open a chat to see its speakers here.</p>';
}
// letter avatars: each speaker in this chat with their letter, which you can change
export function renderLetterRows() {
    const box = document.getElementById('lrt-letter-rows');
    if (!box) return;
    const mine = store().letters || {};
    const seen = new Map();
    for (const mes of document.querySelectorAll('#chat > .mes')) {
        if (mes.getAttribute('is_system') === 'true') continue;
        const key = speakerKey(mes);
        if (!seen.has(key)) seen.set(key, { key, name: (mes.querySelector('.name_text')?.textContent || mes.getAttribute('ch_name') || key).trim(), auto: letterFor(mes) });
    }
    box.innerHTML = seen.size ? [...seen.values()].map(r => `<div class="lrt-spk-row lrt-letter-row" data-letter="${esc(r.key)}">
            <span class="lrt-spk-name">${esc(r.name)}</span>
            <input type="text" class="text_pole" maxlength="2" value="${esc(mine[r.key] || '')}" placeholder="${esc(r.auto)}" title="Leave empty for the first letter of the name">
          </div>`).join('') : '<p class="lrt-note">Open a chat to see its speakers here.</p>';
}
export function refreshAll() { remigrate(); save(); apply(); syncPanel(); }
/** 3.39: each slider's number box shows its value, with the unit after it */
function syncNums() {
    for (const n of document.querySelectorAll('#lrt-body .lrt-range .lrt-num')) {
        const box = n.closest('.lrt-range'), r = box.querySelector('input[type="range"]'), out = box.querySelector('output');
        if (!n.hasAttribute('data-p') && n !== document.activeElement && r) n.value = r.value;
        const u = box.querySelector('.lrt-unit');
        if (u) u.textContent = (out?.textContent || '').replace(/^-?[\d.]+\s*/, '').replace(/^(same|own)$/, '');
    }
}
export function layLabel(k, v) {
    v = Number(v);
    return k === 'avatarW' || k === 'avatarSize' || k === 'gap' || k === 'scrimBlur' ? v + 'px' : k === 'lineH' ? v.toFixed(2) : v + '%';
}


/** Font pickers show their font; weights the chosen font doesn't come in are greyed out. */
function syncFonts(p) {
    const body = document.getElementById('lrt-body');
    if (!body) return;
    syncFontPickers(body);
    const pairs = [['[data-p="fonts.headWeight"]', p.urls.headingFont], ['[data-p="fonts.chatWeight"]', p.urls.chatFont],
        ['[data-p="fonts.uiWeight"]', p.urls.uiFont], ['[data-name="weight"]', p.names?.font]];
    for (const [sel, fam] of pairs) {
        const font = findFont(fam);
        body.querySelectorAll(`select${sel} option`).forEach(o => {
            const missing = !!(font && o.value && !font.weights.includes(Number(o.value)));
            o.disabled = missing;
            o.textContent = o.textContent.replace(/ \(not in this font\)$/, '') + (missing ? ' (not in this font)' : '');
        });
    }
}

/** The full-screen editor switches: their own settings, sub-switches only under a switched-on editor. */

export const uid = () => 'p' + Math.random().toString(36).slice(2, 8);

// ------------------------------------------------------------- pieces ---
const palettes = () => ({ ...BUILTIN_PALETTES, ...store().palettes });
const fontSets = () => ({ ...BUILTIN_FONT_SETS, ...store().fontSets });
const sameColours = (a, b) => Object.keys(b).every(k => k === 'stripeA' || String(a[k] || '').toLowerCase() === String(b[k] || '').toLowerCase());
/** The palette a theme uses, and whether its colours were changed since. */
function paletteState(p) {
    const pal = palettes()[p.palette];
    return { pal, edited: !!pal && !sameColours(p.colors, completePalette(pal.colors)) };
}
function fontSetState(p) {
    const set = fontSets()[p.fontSet];
    return { set, edited: !!set && FONT_SET_KEYS.some(k => String(p.urls[k] || '') !== String(set[k] || '')) };
}
function fillPieceSelect(sel, lib, current, edited, ownLabel) {
    sel.empty();
    // 3.11: built-ins grouped by where they came from (Yggdrasil's own, then each brought-in family)
    const built = new Map();
    for (const [id, v] of Object.entries(lib)) if (v.builtin) { const k = v.group || 'Ready-made'; if (!built.has(k)) built.set(k, []); built.get(k).push([id, v]); }
    const groups = [...built, ['Yours', Object.entries(lib).filter(([, v]) => !v.builtin)]];
    for (const [label, rows] of groups) {
        if (!rows.length) continue;
        const g = $('<optgroup>').attr('label', label);
        for (const [id, v] of rows) g.append(new Option(v.name + (id === current && edited ? ' (changed)' : ''), id, false, id === current));
        sel.append(g);
    }
    if (!lib[current]) sel.prepend(new Option(ownLabel, '', false, true));
}
/** The palette and font set pickers, wherever they show. */
function syncPieces() {
    const p = active();
    const ps = paletteState(p), fs = fontSetState(p);
    $('.lrt-q-palette').each(function () { fillPieceSelect($(this), palettes(), p.palette, ps.edited, 'This theme\'s own colours'); });
    $('.lrt-q-fontset').each(function () { fillPieceSelect($(this), fontSets(), p.fontSet, fs.edited, 'This theme\'s own fonts'); });
    $('#lrt-palette-del').toggle(!!store().palettes[p.palette]);
    $('#lrt-fontset-del').toggle(!!store().fontSets[p.fontSet]);
}

// ------------------------------------------------- styles and themes ---
const styleLabel = look => FINISHES.find(([id]) => id === look)?.[1] || look;
/** The built-in theme a style was made as (its full set of choices) */
const styleTheme = look => DEFAULT_PROFILES[isModern(look) ? look : 'gilded'] || Object.values(DEFAULT_PROFILES).find(t => t.look === look);
/** 3.46: apply a style to the theme you're on. The style itself never changes. */
export async function applyStyle(look) {
    const p = active(), c = ctx(), name = esc(p.name), sty = esc(styleLabel(look));
    const html = `<h3>Apply ${sty} to ${name}?</h3>
      <p>Styles are built in and never change; this changes the theme <b>${name}</b>.</p>
      <p><b>Keep my changes:</b> every part starts from ${sty}; the rows you changed stay, and so do your palette and fonts.</p>
      <p><b>Replace everything:</b> ${name} takes all of ${sty}'s choices, its palette and fonts too, as the style was made.</p>
      <p class="lrt-note">To keep ${name} as it is, choose <b>Save as new theme</b> afterwards: the new choices become a theme of their own and ${name} goes back to how it was saved.</p>`;
    const r = await c.callGenericPopup(html, c.POPUP_TYPE.TEXT, '', { okButton: 'Keep my changes', cancelButton: 'Cancel', customButtons: [{ text: 'Replace everything', result: 2, classes: ['lrt-pop-replace'] }], wide: false });
    if (r !== 1 && r !== 2) return false;
    if (r === 2) {
        const base = styleTheme(look);
        if (!base) return false;
        const keepName = p.name;
        for (const k of Object.keys(p)) delete p[k];
        Object.assign(p, structuredClone(base), { name: keepName, builtin: false });
        remigrate();
        if (STARTER_BOX[look]) startBox(p, STARTER_BOX[look], false);   // 3.81
    } else styleChosen(p, look, true);
    commit(); syncPanel();
    toastr.success(r === 2 ? `${p.name} now has all of ${styleLabel(look)}'s choices.` : `${p.name} now starts from ${styleLabel(look)}, with your changes kept.`);
    return true;
}
/** 3.46: the theme as it is now becomes a new theme; the one you were on goes back to how it was saved */
export async function saveAsNewTheme() {
    const s = store(), from = effectiveId(), p = active();
    const nm = await ctx().Popup.show.input('Save as new theme', `A name for the new theme. ${savedOf(from) ? `"${esc(p.name)}" goes back to how it was saved.` : `"${esc(p.name)}" was never saved, so it keeps these changes too.`}`, `${p.name} 2`);
    if (!nm) return;
    const id = uid(), copy = structuredClone(p);
    copy.name = String(nm).trim().slice(0, 40); copy.builtin = false; copy.locked = false;
    s.profiles[id] = copy;
    if (savedOf(from)) revertTheme(from);
    if (isPhone()) s.phoneTheme = id; else s.active = id;   // 3.62.1: saved as new on a phone, it becomes the phone's theme
    remigrate();
    await saveTheme(id);
    commit(); syncPanel(); syncSaved();
    toastr.success(`Saved as "${copy.name}".`);
}

/** 3.72: a new theme of your own, made from a style (the styles are no longer copied into the theme list) */
export async function newTheme(look) {   // 3.82: look: the starter picked on the Themes page
    const s = store(), c = ctx(), p = active();
    const pick = { look: typeof look === 'string' && look ? look : p.look, name: '' };
    const opts = FINISHES.map(([id, name]) => `<option value="${esc(id)}"${id === pick.look ? ' selected' : ''}>${esc(name)}</option>`).join('');
    const html = `<h3>New theme</h3>
      <p>A theme of your own, starting with every choice of a style. The style itself never changes.</p>
      <div class="lrt-newt" style="display:grid;grid-template-columns:auto 1fr;gap:.5em .8em;align-items:center;text-align:left">
        <label for="lrt-newt-look">Style</label><select id="lrt-newt-look" class="text_pole lrt-newt-look">${opts}</select>
        <label for="lrt-newt-name">Name</label><input id="lrt-newt-name" class="text_pole lrt-newt-name" maxlength="40" placeholder="The style's name">
      </div>`;
    $(document).on('change.lrtnewt', '.lrt-newt-look', function () { pick.look = this.value; })
        .on('input.lrtnewt', '.lrt-newt-name', function () { pick.name = this.value; });
    let r;
    try { r = await c.callGenericPopup(html, c.POPUP_TYPE.TEXT, '', { okButton: 'Make theme', cancelButton: 'Cancel', wide: false }); }
    finally { $(document).off('.lrtnewt'); }
    if (r !== 1) return;
    const base = styleTheme(pick.look);
    if (!base) return;
    const names = new Set(Object.values(s.profiles).map(t => t.name));
    let name = String(pick.name).trim().slice(0, 40) || styleLabel(pick.look);
    for (let n = 2; names.has(name); n++) name = `${(String(pick.name).trim() || styleLabel(pick.look)).slice(0, 36)} ${n}`;
    const id = uid(), t = structuredClone(base);
    Object.assign(t, { name, builtin: false, locked: false });
    // your avatar size goes with you (it was one setting for every theme until 3.53)
    for (const k of ['avPx', 'avPxPhone']) if (Number(p.chat?.[k])) { t.chat ??= {}; t.chat[k] = p.chat[k]; }
    s.profiles[id] = t;
    if (isPhone()) s.phoneTheme = id; else s.active = id;
    remigrate();
    if (STARTER_BOX[pick.look]) startBox(t, STARTER_BOX[pick.look], false);   // 3.81: the look's own box style
    await saveTheme(id);
    commit(); syncPanel(); syncSaved();
    toastr.success(`"${name}" made from ${styleLabel(pick.look)}.`);
}

// 3.34: the Extensions drawer, bound at start-up. Its choices also show in the window, so they
// are bound by class.
export function bindDrawer() {
    // 3.39: the avatar follows the new style, keeping the rows you changed
    // 3.46: a style is a built-in set of choices and never changes. Picking one applies it to this
    // theme, after asking whether to keep what you changed or take all of the style's choices
    $(document).on('change', '.lrt-q-look', async function () {
        const look = this.value, p = active();
        $(this).val(p.look);
        if (look === p.look) return;
        await applyStyle(look);
    });
    $(document).on('click', '.lrt-saveas', () => saveAsNewTheme());
    $(document).on('click', '.lrt-newtheme', () => newTheme());   // 3.72
    // palettes: picking one gives this theme a copy of its colours
    $(document).on('change', '.lrt-q-palette', async function () {
        const pal = palettes()[this.value]; if (!pal) return;
        const p = active(), was = p.palette, ps = paletteState(p);
        const own = !ps.pal || ps.edited;
        if (own && !Object.values(store().palettes).some(mp => sameColours(p.colors, completePalette(mp.colors)))) {
            const pick = this.value;
            $(this).val(was);
            const ok = await ctx().Popup.show.confirm('Replace your colours?', `"${esc(pal.name)}" replaces this theme's colours, including the ones you changed (like dialogue); Paper, Headings and Chat text are kept. To keep yours, use <b>Save palette</b> first.${savedOf(effectiveId()) ? ' Your saved version of the theme is kept: Revert brings it back.' : ''}`);
            if (!ok) return;
            $(this).val(pick);
        }
        // 3.23.1: Paper, Headings and Chat text are the theme's own extras, not part of a palette: they
        // stay unless the palette picked sets them itself
        const kept = Object.fromEntries(['paper', 'head', 'chatText', 'userText', 'userQuote', 'userEm'].filter(k => p.colors?.[k] && !pal.colors?.[k]).map(k => [k, p.colors[k]]));
        p.colors = { ...completePalette(structuredClone(pal.colors)), ...kept }; p.palette = this.value;
        commit(); syncPanel();
    });
    // font sets: picking one sets the three families and their stylesheet
    $(document).on('change', '.lrt-q-fontset', function () {
        const set = fontSets()[this.value]; if (!set) return;
        const p = active();
        // 3.85: Text and fonts is everything but the speaker's name: a name drawn in the heading font keeps the font it had
        if (p.names && !p.names.font && p.urls?.headingFont) p.names.font = p.urls.headingFont;
        for (const k of FONT_SET_KEYS) p.urls[k] = set[k] || '';
        p.fontSet = this.value; commit(); syncPanel();
    });
    $('#lrt-enabled').on('change', function () { store().enabled = this.checked; commit(); });
    $('#lrt-profile').on('change', function () {
        const s = store();
        // 3.62.1: on a phone the list picks the phone's theme only (the computer keeps its own);
        // picking the computer's theme there means "the same as the computer" again
        // 3.75: a pin or automatic light and dark decides what shows: the list changes that instead
        const sh = showing(), k = pinKeys();
        if (sh.why === 'chat') s.ui.pins.chats[k.chat] = this.value;
        else if (sh.why === 'who') s.ui.pins.who[k.who] = this.value;
        else if (sh.why === 'auto') s.ui.auto[sh.slot] = this.value;
        else if (isPhone()) s.phoneTheme = this.value === s.active ? '' : this.value; else s.active = this.value;
        commit(); syncPanel();
    });
    // 3.59: the Overview's theme box works the drawer's controls
    $(document).on('change', '.lrt-q-theme', function () { $('#lrt-profile').val(this.value).trigger('change'); });
    $(document).on('click', '.lrt-q-save', () => $('#lrt-save').trigger('click'));
    $(document).on('click', '.lrt-q-revert', function () { if (!this.classList.contains('disabled')) $('#lrt-revert').trigger('click'); });
    bindWhich();   // 3.75
    $(document).on('change', '.lrt-q-phonetheme', function () { store().phoneTheme = this.value; commit(); syncPanel(); });
    $('#lrt-more').on('click', function () { const t = $('#lrt-tools'); t.prop('hidden', !t.prop('hidden')); this.setAttribute('aria-expanded', String(!t.prop('hidden'))); });
    $('#lrt-drawer').on('input change', queueSyncSaved);
    $('#lrt-save').on('click', async () => {
        const id = effectiveId();
        if (savedOf(id) && !isUnsaved(id)) return;
        await saveTheme(id); syncSaved();
        toastr.success(`"${active().name}" saved.`);
    });
    $('#lrt-revert').on('click', async () => {
        const id = effectiveId(), sv = savedOf(id);
        if (!sv) return;
        if (!await ctx().Popup.show.confirm('Revert theme', `Undo the changes to "${esc(active().name)}" since it was saved (${esc(when(sv.at))})?`)) return;
        revertTheme(id); remigrate(); snapPhoneShared(); commit(); syncPanel();   // 3.62.2: Restore isn't a phone change
    });
    $('#lrt-dup').on('click', () => {   // (3.46: Save as new theme does the same and keeps this one as saved)
        const s = store(), id = uid(), copy = structuredClone(active());
        copy.name = copy.name + ' copy'; copy.builtin = false; copy.locked = false;
        s.profiles[id] = copy; s.active = id; commit(); syncPanel();
    });
    // 3.75: a copy of the theme as it is now, kept aside; you stay on (and keep editing) this one
    $(document).on('click', '.lrt-keepcopy', async () => {
        const s = store(), cur = active();
        const names = new Set(Object.values(s.profiles).map(t => t.name));
        let name = `${String(cur.name).slice(0, 34)} copy`;
        for (let n = 2; names.has(name); n++) name = `${String(cur.name).slice(0, 32)} copy ${n}`;
        const id = uid(), copy = structuredClone(cur);
        Object.assign(copy, { name, builtin: false, locked: false });
        s.profiles[id] = copy;
        await saveTheme(id);
        commit(); syncPanel();
        toastr.success(`Kept a copy as "${name}". You're still editing "${cur.name}".`);
    });
    $('#lrt-rename').on('click', async () => {
        const name = await ctx().Popup.show.input('Rename theme', 'New name', active().name);
        if (name) { const s = store(), p = active(); p.name = String(name).trim().slice(0, 40); if (p.locked && s.locks?.[effectiveId()]) s.locks[effectiveId()].p.name = p.name; commit(); syncPanel(); }
    });
    $('#lrt-del').on('click', async () => {
        const s = store();
        if (Object.keys(s.profiles).length < 2) return toastr.info('Keep at least one theme (or switch the extension off).');
        const id = effectiveId();
        if (active().locked) return toastr.info(`"${active().name}" is locked. Unlock it first to delete it.`);
        const ok = await ctx().Popup.show.confirm('Delete theme', `Delete "${active().name}"?`);
        if (!ok) return;
        delete s.profiles[id];
        forgetTheme(id);
        if (!s.profiles[s.active]) s.active = Object.keys(s.profiles)[0];
        commit(); syncPanel();
    });
    $('#lrt-export').on('click', () => {
        const blob = new Blob([JSON.stringify({ yggdrasilProfile: true, profile: active(), styles: stylesFor(store(), active()) }, null, 2)], { type: 'application/json' });   // 3.80: with its styles
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = `Yggdrasil - ${active().name}.json`; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    // 3.18: a recipe, to share: the choices without custom CSS, links or pictures
    $('#lrt-recipe').on('click', () => {
        const blob = new Blob([JSON.stringify(makeRecipe(active(), store()), null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = `Yggdrasil recipe - ${active().name}.json`; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    $(document).on('click', '.lrt-lock', toggleLock);   // 3.50
    $('#lrt-import').on('click', () => $('#lrt-file').trigger('click'));
    $('#lrt-file').on('change', async function () {
        const f = this.files?.[0]; this.value = '';
        if (!f) return;
        try {
            const data = JSON.parse(await f.text());
            if (data?.[RECIPE_KIND]) {
                const s = store(), id = uid();
                s.profiles[id] = readRecipe(data, s, DEFAULT_PROFILES.gilded);
                s.active = id; commit(); syncPanel();
                toastr.success(`Recipe imported as a new theme: ${s.profiles[id].name}`);
                return;
            }
            if (!(data.yggdrasilProfile || data.asgardRailProfile) || !data.profile) throw new Error('not a Yggdrasil theme or recipe');
            const s = store(), id = uid();
            s.profiles[id] = { ...structuredClone(DEFAULT_PROFILES.gilded), ...data.profile, builtin: false, locked: false };
            adoptStyles(s, s.profiles[id], data.styles, id);   // 3.80
            s.active = id; remigrate(); commit(); syncPanel();
            toastr.success('Theme imported');
        } catch (err) { toastr.error('Could not import: ' + err.message); }
    });
}

/** The Customize window's own handlers: run once, when it is first built. */
export function bindWindow() {
    bindParts();   // 3.39: the parts made of plain values (avatar, message box…)
    // 3.39: the number box beside each slider. Bound by path it is its own control (data-p, below);
    // otherwise it moves its slider, which does the rest
    $('#lrt-body').on('input change', '.lrt-num:not([data-p])', function (e) {
        const r = this.closest('.lrt-range')?.querySelector('input[type="range"]');
        if (!r || this.value === '' || !Number.isFinite(Number(this.value))) return;
        r.value = this.value;
        r.dispatchEvent(new Event(e.type, { bubbles: true }));
    });
    $('#lrt-body').on('input', '.lrt-range input[type="range"]', function () {
        const n = this.closest('.lrt-range')?.querySelector('.lrt-num');
        if (n && n !== document.activeElement) n.value = this.value;
    });
    $('#lrt-palette-save').on('click', async () => {
        const p = active();
        const name = await ctx().Popup.show.input('Save palette', 'Name for this palette', `${p.name} colours`);
        if (!name) return;
        const id = uid();
        store().palettes[id] = { name: String(name).trim().slice(0, 40), colors: structuredClone(p.colors) };
        p.palette = id; commit(); syncPanel();
        toastr.success('Palette saved. Pick it for any theme in the drawer or under Colours → Palette.');
    });
    $('#lrt-palette-del').on('click', async () => {
        const p = active(), mine = store().palettes;
        if (!mine[p.palette]) return;
        if (!await ctx().Popup.show.confirm('Delete palette', `Delete the palette "${mine[p.palette].name}"? Themes using it keep their colours.`)) return;
        const gone = p.palette;
        delete mine[gone];
        for (const t of Object.values(store().profiles)) if (t.palette === gone) t.palette = '';
        commit(); syncPanel();
    });
    $('#lrt-fontset-save').on('click', async () => {
        const p = active();
        const name = await ctx().Popup.show.input('Save font set', 'Name for this font set', `${p.name} fonts`);
        if (!name) return;
        const id = uid();
        store().fontSets[id] = { name: String(name).trim().slice(0, 40), ...Object.fromEntries(FONT_SET_KEYS.map(k => [k, p.urls[k] || ''])) };
        p.fontSet = id; commit(); syncPanel();
        toastr.success('Font set saved. Pick it for any theme in the drawer or under Fonts → Families.');
    });
    $('#lrt-fontset-del').on('click', async () => {
        const p = active(), mine = store().fontSets;
        if (!mine[p.fontSet]) return;
        if (!await ctx().Popup.show.confirm('Delete font set', `Delete the font set "${mine[p.fontSet].name}"? Themes using it keep their fonts.`)) return;
        const gone = p.fontSet;
        delete mine[gone];
        for (const t of Object.values(store().profiles)) if (t.fontSet === gone) t.fontSet = '';
        commit(); syncPanel();
    });
    // interface settings shared by every theme
    $('#lrt-body').on('input change', '[data-g]', function (e) {
        if (e.type === 'input' && (this.type === 'checkbox' || this.tagName === 'SELECT')) return;
        let v = this.type === 'checkbox' ? this.checked : this.value;
        if (this.dataset.g === 'phone.qrRows' || this.type === 'range') v = Number(v);
        setPath(ui(), this.dataset.g, v);
        if (this.type === 'text' && e.type === 'input') { clearTimeout(this._t); this._t = setTimeout(commit, 350); return; }
        commit();
        if (/Motion\.level$|^motion\.level$/.test(this.dataset.g)) syncMotion();
        if (this.dataset.g === 'icons.set' || this.dataset.g === 'lore.lore' || this.dataset.g.startsWith('wsp.') || this.dataset.g.startsWith('band.')) refreshConditions();
    });
    // 3.74: rows of choices shared by every theme
    $('#lrt-body').on('click', '[data-gseg] button[data-v]', function () {
        const box = this.closest('[data-gseg]');
        setPath(ui(), box.dataset.gseg, this.dataset.v);
        commit();
        for (const b of box.querySelectorAll('button[data-v]')) { const on = b === this; b.classList.toggle('is-active', on); b.setAttribute('aria-checked', String(on)); }
        if (box.dataset.gseg.startsWith('wsp.') || box.dataset.gseg.startsWith('band.')) refreshConditions();
    });
    // 3.67: the loading screen
    $('#lrt-body').on('click', '#lrt-splash-try', () => playSplash());
    $('#lrt-tidy').on('change', function () { store().tidyMenus = this.checked; commit(); });
    // 3.61: extension buttons
    $('#lrt-body').on('input change', '#lrt-sc-target, #lrt-sc-set, #lrt-sc-name', () => syncShortcuts());
    $('#lrt-body').on('change', '#lrt-sc-set', function () { this.dataset.touched = '1'; });   // 3.69: your choice stays
    $('#lrt-body').on('click', '[data-sc-del]', function () { const l = [...(ui().shortcuts || [])], i = Number(this.dataset.scDel); l.splice(i, 1); if (scEdit === i) endScEdit(); else if (scEdit > i) scEdit--; saveShortcuts(l); });
    $('#lrt-body').on('click', '[data-sc-up]', function () { const l = [...(ui().shortcuts || [])], i = Number(this.dataset.scUp); [l[i - 1], l[i]] = [l[i], l[i - 1]]; if (scEdit === i) scEdit--; else if (scEdit === i - 1) scEdit++; saveShortcuts(l); });
    // 3.69: change a button you made: its values go into the form below, and Add becomes Save changes
    $('#lrt-body').on('click', '[data-sc-edit]', function () {
        const i = Number(this.dataset.scEdit), sc = (ui().shortcuts || [])[i];
        if (!sc || scEdit === i) { endScEdit(); syncShortcuts(); return; }   // its pencil again: stop editing
        scEdit = i;
        syncShortcuts();   // puts its target in the list, even with its extension off
        const sel = document.getElementById('lrt-sc-target');
        if (sel) sel.value = `${sc.kind}|${sc.label}`;
        $('#lrt-sc-set').val(sc.name && sc.set ? sc.set : 'fa');
        $('#lrt-sc-name').val(sc.name || '');
        syncShortcuts();
        document.getElementById('lrt-sc-target')?.closest('.lrt-item')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    $('#lrt-body').on('click', '#lrt-sc-cancel', () => { endScEdit(); syncShortcuts(); });
    $('#lrt-body').on('click', '#lrt-sc-add', () => {
        const opt = document.getElementById('lrt-sc-target')?.selectedOptions[0];
        if (!opt?.value) return toastr.info('Pick what the button opens.');
        const [kind, ...rest] = opt.value.split('|'), label = rest.join('|');
        const set = $('#lrt-sc-set').val() || 'fa', name = iconName($('#lrt-sc-name').val());
        if (name && (set === 'fa' ? !faContent(name) : setLoaded(set) && !setIcon(set, name))) return toastr.warning(`"${name}" isn't in ${set === 'fa' ? 'Font Awesome' : 'that set'}.`);
        const l = [...(ui().shortcuts || [])];
        if (l[scEdit]) {
            const old = l[scEdit], same = old.kind === kind && old.label === label;
            l[scEdit] = { ...old, kind, label, fa: same ? old.fa || opt.dataset.fa || '' : opt.dataset.fa || '', set: name ? set : 'fa', name };
            endScEdit();
            saveShortcuts(l);
        } else saveShortcuts([...l, { kind, label, fa: opt.dataset.fa || '', set: name ? set : 'fa', name }]);
        $('#lrt-sc-name').val(''); syncShortcuts();
    });
    // 3.60: rail button icons
    $('#lrt-body').on('change', '.lrt-ric-set', function () {
        const row = this.closest('[data-ric]'), name = row.querySelector('.lrt-ric-name');
        name.setAttribute('list', ricDatalist(this.value));
        drawPreview(row.querySelector('[data-ric-prev]'), this.value, name.value);
        if (iconName(name.value)) setRailIcon(row.dataset.ric, this.value, name.value);
    });
    $('#lrt-body').on('input', '.lrt-ric-name', function () {
        const row = this.closest('[data-ric]'), set = row.querySelector('.lrt-ric-set').value;
        drawPreview(row.querySelector('[data-ric-prev]'), set, this.value);
        // saved once the name is found (a set still loading counts; it's drawn when it arrives)
        const n = iconName(this.value), ok = set === 'fa' ? !!faContent(n) : !setLoaded(set) || !!setIcon(set, n);
        if (ok || !n) setRailIcon(row.dataset.ric, set, this.value);
    });
    $('#lrt-body').on('click', '[data-lorehide]', function () {   // 3.65.0
        const lo = ui().lore ??= {}, n = this.dataset.lorehide;   // 3.74: every theme
        const set = new Set(Array.isArray(lo.loreHide) ? lo.loreHide : []);
        set.has(n) ? set.delete(n) : set.add(n);
        lo.loreHide = [...set];
        commit(); syncLoreHide();
    });
    $('#lrt-body').on('click', '.lrt-ric-clear', function () { const row = this.closest('[data-ric]'); setRailIcon(row.dataset.ric, 'fa', ''); row.querySelector('.lrt-ric-name').value = ''; syncRailIcons(); });
    // 3.59: swap single icons
    $('#lrt-body').on('input change', '#lrt-isw-from, #lrt-isw-to, #lrt-isw-set', () => syncSwaps());
    $('#lrt-body').on('click', '[data-isw-pick]', function () { $('#lrt-isw-from').val(this.dataset.iswPick); syncSwaps(); $('#lrt-isw-to').trigger('focus'); });
    $('#lrt-body').on('click', '[data-isw-del]', function () { const l = [...(ui().icons?.swaps || [])]; l.splice(Number(this.dataset.iswDel), 1); saveSwaps(l); });
    $('#lrt-body').on('click', '#lrt-isw-add', () => {
        const from = iconName($('#lrt-isw-from').val()), name = iconName($('#lrt-isw-to').val()), set = $('#lrt-isw-set').val() || 'fa';
        if (!from || !name) { toastr.info('Type the icon to replace and the icon to use.'); return; }
        if (set === 'fa' ? !faContent(name) : setLoaded(set) && !setIcon(set, name)) { toastr.warning(`"${name}" isn't in ${set === 'fa' ? 'Font Awesome' : 'that set'}.`); return; }
        const l = (ui().icons?.swaps || []).filter(w => iconName(w.from) !== from);
        saveSwaps([...l, { from, set, name }]);
        $('#lrt-isw-from, #lrt-isw-to').val(''); syncSwaps();
    });
    // 3.12: pieces
    $('#lrt-body').on('change', 'select[data-pc]', function () {
        const p = active(), pc = this.dataset.pc;
        p.pieces ??= {};
        p.pieces[pc] = this.value;
        const changed = meetNeeds(pc, this.value === 'look' ? recipe(p.look, pc) : this.value, p);
        if (changed) toastr.info(changed);
        commit(); syncPanel();
    });
    // 3.12: motion and glow switches
    $('#lrt-body').on('change', '[data-mo]', function () {
        const [key, kind, sec] = this.dataset.mo.split('.');
        const m = ui()[key];
        m[kind] ??= {};
        if (this.checked) delete m[kind][sec]; else m[kind][sec] = false;
        commit();
    });
    // font pickers (Fonts tab)
    bindFontPickers(document.getElementById('lrt-body'));
    bindIconPickers(document.getElementById('lrt-body'));   // 3.66
    $('#lrt-body').on('change', '[data-name="font"]', () => setTimeout(() => syncFonts(active())));

    // full-screen editors

    // panel widths
    $('#lrt-sheet-reset').on('click', () => {
        layout().sheetW = {};
        document.querySelectorAll('#top-settings-holder .drawer-content').forEach(d => d.style.removeProperty('--lrt-sheet-w'));
        commit(); updateGrip();
        toastr.info('Every panel is back to its default width.');
    });
    // 3.54: padding boxes
    const sideObj = el => { const path = el.closest('[data-sides]').dataset.sides; let o = getPath(active(), path); if (!o) { o = {}; setPath(active(), path, o); } return o; };
    $('#lrt-body').on('click', '[data-sd-mode]', function () {
        const o = sideObj(this);
        // 3.86.3: the box's sides start from what Space inside the box gave them
        if (this.dataset.sdMode === 'set' && this.closest('[data-sides]').dataset.sides === 'box.padSides' && !['t', 'r', 'b', 'l'].some(k => Number(o[k]) > 0)) {
            const x = Number(active().box?.pad) || 0, y = Math.round(x * .75);
            Object.assign(o, { t: y, r: x, b: y, l: x, link: x === y });
        }
        o.mode = this.dataset.sdMode;
        syncSides(active()); refreshConditions(); commit();
    });
    let sdT;
    $('#lrt-body').on('input', '[data-sd]', function () {
        const o = sideObj(this), max = Number(this.closest('[data-sides]').dataset.sdMax) || 40, n = Math.max(0, Math.min(max, Math.round(Number(this.value) || 0)));
        const keys = o.link !== false ? ['t', 'r', 'b', 'l'] : [this.dataset.sd];
        for (const k of keys) o[k] = n;
        $(this.closest('[data-sides]')).find('[data-sd]').each(function () { if (this !== document.activeElement) this.value = o[this.dataset.sd] ?? 0; });
        clearTimeout(sdT); sdT = setTimeout(commit, 120);
    });
    $('#lrt-body').on('change', '[data-sd-link]', function () {
        const o = sideObj(this);
        o.link = this.checked;
        if (o.link) { const n = Number(o.t) || 0; o.r = o.b = o.l = n; }
        syncSides(active()); commit();
    });
    // 3.33: corner boxes
    const cornerObj = el => { const path = el.closest('[data-corners]').dataset.corners; let o = getPath(active(), path); if (!o) { o = {}; setPath(active(), path, o); } return o; };
    $('#lrt-body').on('click', '[data-cn-mode]', function () {
        cornerObj(this).mode = this.dataset.cnMode;
        syncCorners(active()); refreshConditions(); commit();
    });
    let cnT;
    $('#lrt-body').on('input', '[data-cn]', function () {
        const o = cornerObj(this), n = Math.max(0, Math.min(200, Math.round(Number(this.value) || 0)));
        const keys = o.link !== false ? ['tl', 'tr', 'br', 'bl'] : [this.dataset.cn];
        for (const k of keys) o[k] = n;
        // the same box can show twice (the Avatar tab's portrait and picture rows)
        const path = this.closest('[data-corners]').dataset.corners;
        $(`#lrt-body [data-corners="${path}"] [data-cn]`).each(function () { if (this !== document.activeElement) this.value = o[this.dataset.cn] ?? 0; });
        clearTimeout(cnT); cnT = setTimeout(commit, 120);
    });
    $('#lrt-body').on('change', '[data-cn-link]', function () {
        const o = cornerObj(this);
        o.link = this.checked;
        if (o.link) { const n = Number(o.tl) || 0; o.tr = o.br = o.bl = n; }
        syncCorners(active()); commit();
    });
    // settings bound by path
    let pT;
    $('#lrt-body').on('input change', '[data-p]', function (e) {
        if (e.type === 'input' && (this.type === 'checkbox' || this.tagName === 'SELECT')) return;
        const path = this.dataset.p;
        let v = this.type === 'checkbox' ? this.checked : this.value;
        if (this.type === 'number' && (v === '' || !Number.isFinite(Number(v)))) return;   // still typing
        if (this.type === 'range' || this.type === 'number') v = Number(v);
        if (this.classList.contains('lrt-hex')) {
            v = String(v).trim();
            if (v && !okColor(v)) return;
            if (/^#[0-9a-f]{6}$/i.test(v)) $(`[data-p-color="${path}"]`).val(v);
        }
        setPath(active(), path, v);
        $(`[data-p-v="${path}"]`).text(pLabel(path, v));
        if (/^swc\.a(Set|Left|Right)$/.test(path)) syncIconPicker(active());   // 3.58
        if (this.type === 'range' || this.type === 'number') $(`#lrt-body [data-p="${path}"]`).not(this).val(v);   // the slider and its number box
        // 3.39: an avatar value: the others are made to fit it, and the page's greyed rows follow
        partSettle(path);
        // 3.22: a style's avatar design only draws its own picture, so Portrait, Tall card
        // and Letter did nothing under it. Picking one switches the design to Yggdrasil's own.
        if (path === 'chat.avatar' && ['portrait', 'panel', 'letter'].includes(v) && isFamily('avatar', pieceOf(active(), 'avatar'))) {
            active().pieces = { ...(active().pieces || {}), avatar: 'ygg' };
            toastr.info('Avatar design switched to Yggdrasil\'s own: a style\'s design only draws its own picture.');
            syncPanel();
        }
        if (['chat.style', 'chat.avatar', 'chat.art'].includes(path)) syncPieces();
        $('#lrt-body').attr('data-parch', !isModern(active().look || 'asgard') || Object.values(partsOf(active())).includes('asgard') ? 'yes' : 'no');   // 3.31: any part can be Parchment's
        if (path === 'chat.avatar') renderLetterRows();
        refreshConditions();
        if (path === 'speakers.user') renderSpeakerRows();
        if (this.type === 'text' && e.type === 'input') { clearTimeout(pT); pT = setTimeout(commit, 350); return; }
        if (e.type === 'change' && this.type === 'range') return;   // already applied while dragging
        commit();
    });
    $('#lrt-body').on('input', '[data-p-color]', function () {
        const path = this.dataset.pColor;
        setPath(active(), path, this.value); $(`[data-p="${path}"]`).val(this.value); commit();
    });
    $('#lrt-body').on('click', '[data-p-clear]', function () {
        setPath(active(), this.dataset.pClear, ''); commit(); syncPanel();
    });
    $('#lrt-body').on('click', '.lrt-glyph', function () {
        setPath(active(), this.dataset.glyphFor || 'breaks.glyph', this.dataset.glyph); commit(); syncPanel();
    });
    // speaker colours: your own choice per avatar, shared by every profile
    $('#lrt-body').on('input', '.lrt-letter-row input', function () {
        const key = this.closest('.lrt-letter-row').dataset.letter, v = this.value.trim().slice(0, 2);
        if (v) store().letters[key] = v; else delete store().letters[key];
        save(); scheduleArt();
    });
    $('#lrt-body').on('input', '.lrt-spk-row input[type="color"]', function () {
        const key = this.closest('.lrt-spk-row').dataset.spk;
        store().speakerColors[key] = this.value;
        $(this).siblings('.lrt-spk-dot').css('background', this.value);
        $(this).siblings('.menu_button').removeClass('is-hidden');
        save(); schedulePaint();
    });
    $('#lrt-body').on('click', '.lrt-spk-row .menu_button', function () {
        delete store().speakerColors[this.closest('.lrt-spk-row').dataset.spk];
        save(); schedulePaint(); setTimeout(renderSpeakerRows, 60);
    });
    onSpeakersMeasured(renderSpeakerRows);
    // the letter rows follow the open chat (only while that section is showing)
    { let lt = 0; const chat = document.getElementById('chat');
      if (chat) new MutationObserver(() => { if (avatarLook(active()) !== 'letter') return; clearTimeout(lt); lt = setTimeout(renderLetterRows, 400); }).observe(chat, { childList: true }); }
    $('#lrt-pin-push').on('change', function () { layout().pinPush = this.checked; save(); updateGrip(); });
    $('#lrt-sections').on('change', function () { layout().sections = this.checked; save(); updateSections(); });

    // character names
    $('#lrt-name-italic').on('change', function () { active().names.italic = this.checked; commit(); syncParts(); });
    let nameT;
    $('#lrt-body').on('input change', '[data-name]', function (e) {
        const k = this.dataset.name, n = active().names;
        let v = this.value;
        if (k === 'size' || k === 'spacing') { v = Number(v); $(`[data-name-v="${k}"]`).text(v.toFixed(2) + 'em'); }
        if (k === 'charColor' || k === 'userColor') {
            v = v.trim();
            if (e.type === 'change' && v && !okColor(v)) { toastr.warning('Use a hex colour like #e3a93c, or leave it empty.'); this.value = n[k] || ''; return; }
            if (v && !okColor(v)) return; // still typing
        }
        n[k] = v;
        if (this.type === 'text' && e.type === 'input') { clearTimeout(nameT); nameT = setTimeout(() => { commit(); syncParts(); }, 350); return; }
        commit(); syncParts();
    });
    $('#lrt-body').on('input', '[data-name-color]', function () {
        const k = this.dataset.nameColor; active().names[k] = this.value; $(`[data-name="${k}"]`).val(this.value); commit();
    });
    $('#lrt-body').on('click', '[data-name-clear]', function () {
        const k = this.dataset.nameClear; active().names[k] = ''; commit(); syncPanel();
    });
    $('#lrt-phone-palette').on('change', function () {
        const s = store(), id = s.phoneTheme && s.profiles[s.phoneTheme] ? s.phoneTheme : s.active;
        if (this.value) s.profiles[id].phonePalette = this.value; else delete s.profiles[id].phonePalette;
        commit(); syncPanel();
    });
    // 3.24: Drawing speed. A level sets the switches under it
    $('#lrt-body').on('change', '[data-draw]', function () {
        const set = DRAW_PRESETS[this.dataset.draw]?.[this.value]; if (!set) return;
        for (const [path, v] of Object.entries(set)) setPath(ui(), path, v);
        commit(); syncPanel();
    });

    // 3.24: find a setting. Every tab's matching rows show together while there is text in the box
    $('#lrt-search').on('input', function () {
        const q = this.value.trim().toLowerCase(), body = $('#lrt-body');
        body.toggleClass('lrt-searching', !!q);
        body.find('.lrt-hit, .lrt-has-hit, .lrt-hit-in').removeClass('lrt-hit lrt-has-hit lrt-hit-in');
        if (!q) { $('#lrt-search-none').prop('hidden', true); return; }
        const words = q.split(/\s+/);
        let n = 0;
        body.find('.lrt-tab-panel .lrt-item, .lrt-tab-panel .lrt-sc').each(function () {   // 3.82: style cards too
            const t = (this.textContent + ' ' + $(this).closest('.lrt-sec').find('> .lrt-sec-head').text()).toLowerCase();
            if (!words.every(w => t.includes(w))) return;
            n++;
            $(this).addClass('lrt-hit').parents('.lrt-sec, .lrt-tab-panel').addClass('lrt-has-hit');
            // 3.33.1: everything a hit sits inside, marked here so the stylesheet needs no :has() (a :has() rule
            // there made Chrome restyle the whole page whenever anything on it changed, e.g. hovering in Worlds)
            $(this).parentsUntil('.lrt-tab-panel').addClass('lrt-hit-in');
        });
        $('#lrt-search-none').prop('hidden', n > 0);
    });
    $('#lrt-body').on('input', '[data-color]', function () {
        const k = this.dataset.color; if (k === 'bg') keepPaper(active()); if (k === 'em') keepProse(active()); active().colors[k] = this.value; $(`[data-colortext="${k}"]`).val(this.value); commit(); syncPieces();
    });
    $('#lrt-body').on('change', '[data-colortext]', function () {
        const k = this.dataset.colortext;
        if (AUTO_COLOR_KEYS.includes(k) && !this.value.trim()) { delete active().colors[k]; commit(); syncPanel(); return; }
        if (!okColor(this.value)) { toastr.warning('Use a hex colour like #e3a93c or an rgb()/hsl() value.'); syncPanel(); return; }
        if (k === 'bg') keepPaper(active());
        if (k === 'em') keepProse(active());
        active().colors[k] = this.value.trim(); commit(); syncPanel();
    });
    $('#lrt-stripeA').on('input', function () { active().colors.stripeA = Number(this.value); $('#lrt-stripeA-v').text(Number(this.value).toFixed(2)); commit(); });
    $('#lrt-body').on('change', '[data-url]', function () {
        const k = this.dataset.url, v = this.value.trim();
        if (/Font$/.test(k)) active().urls[k] = okFont(v);
        else {
            if (v && !okUrl(v)) toastr.warning('That does not look like a usable http(s) or data:image URL.');
            active().urls[k] = okUrl(v) ? v : '';
        }
        commit(); syncPanel();
    });
    $('#lrt-hidebg').on('change', function () { active().urls.hideStBg = this.checked; commit(); });
    $('#lrt-ornate').on('change', function () { active().ornate = this.checked; commit(); syncPanel(); });
    $('#lrt-bars').on('change', function () { active().bars = this.checked; commit(); });
    $('#lrt-w-mode').on('change', function () { layout().widthMode = this.value; commit(); syncPanel(); });
    $('#lrt-w-pct').on('input', function () { layout().pct = Number(this.value); $('#lrt-w-pct-v').text(this.value + '%'); commit(); });
    $('#lrt-w-px').on('change', function () { layout().px = Math.max(320, Math.min(4000, Number(this.value) || 1000)); commit(); syncPanel(); });
    $('#lrt-menu-mode').on('change', function () { setMenuMode(this.value); apply(); syncPanel(); });
    $('#lrt-body').on('change', '.lrt-menu-mode-copy', function () { $('#lrt-menu-mode').val(this.value).trigger('change'); });   // 3.62: the Phone page's copy
    $('#lrt-rail-side').on('change', function () { layout().railSide = this.value; commit(); });
    $('#lrt-btn-pos').on('change', function () { layout().btnPos = this.value; commit(); });
    $('#lrt-panel-style').on('change', function () { layout().panelStyle = this.value; commit(); syncPanel(); });
    $('#lrt-rail-show').on('change', function () { layout().railShow = this.value; resetRailFlip(); commit(); });
    $('#lrt-rail-key').on('keydown', function (e) {
        if (e.key === 'Tab') return;
        e.preventDefault(); e.stopPropagation();
        if (e.key === 'Backspace' || e.key === 'Delete') { layout().railKey = ''; this.value = ''; save(); ensureRailTab(); return; }
        const combo = comboFromEvent(e);
        if (combo === null) return; // only a modifier so far
        if (!combo) { toastr.info('Use a combination with Alt, Ctrl, Shift or Meta (or an F-key), e.g. Alt+M.'); return; }
        layout().railKey = combo; this.value = combo; save(); ensureRailTab();
    });
    $('#lrt-chat-pos').on('change', function () { layout().chatPos = this.value; commit(); syncPanel(); });
    $('#lrt-portrait-on').on('change', function () { layout().portrait = this.checked; commit(); });
    $('#lrt-body').on('input', '[data-lay]', function () {
        const k = this.dataset.lay; layout()[k] = Number(this.value);
        $(`[data-lay="${k}"]`).not(this).val(this.value);   // Text size also sits under Fonts
        $(`[data-lay-v="${k}"]`).text(layLabel(k, this.value)); commit();
    });
    $('#lrt-lay-reset').on('click', async () => {
        if (!await ctx().Popup.show.confirm('Reset interface', 'The menu, panels, chat width and position, phone and other interface settings go back to their defaults. Themes are not changed.')) return;
        const s = store(); s.layout = { ...LAYOUT_DEFAULTS }; s.ui = structuredClone(UI_DEFAULTS); resetRailFlip(); commit(); syncPanel();
    });
    const baseState = () => $('#lrt-basetheme-state').text(baseThemeActive() ? 'In use' : baseThemeInstalled() ? 'Added, not in use' : 'Not added yet');
    $('#lrt-basetheme-use').on('click', async () => { await useBaseTheme(); setTimeout(baseState, 300); });
    $(document).on('change', '#themes', () => setTimeout(baseState, 50));
    setTimeout(baseState, 3500);
    const speedState = () => {
        const on = speedCheckOn();
        $('#lrt-speed-toggle span').text(on ? 'Stop speed check (reloads)' : 'Start speed check (reloads)');
        $('#lrt-speed-state').text(on ? 'On in this browser' : '');
        $('#lrt-speed-show, #lrt-speed-find').prop('hidden', !on);
    };
    speedState();
    $('#lrt-speed-toggle').on('click', () => setSpeedCheck(!speedCheckOn()));
    $('#lrt-speed-show').on('click', () => showReport());
    // closes the Customize window first, so it isn't part of what is measured
    $('#lrt-speed-find').on('click', () => { document.getElementById('lrt-cz-close')?.click(); runBisect(); });
    $('#lrt-backup').on('click', () => {
        const blob = new Blob([JSON.stringify({ yggdrasilBackup: 1, saved: new Date().toISOString(), settings: { ...store(), saved: store().saved } }, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = `Yggdrasil backup ${new Date().toISOString().slice(0, 10)}.json`; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    $('#lrt-backup-in').on('click', () => $('#lrt-file-all').trigger('click'));
    $('#lrt-file-all').on('change', async function () {
        const f = this.files?.[0]; this.value = '';
        if (!f) return;
        try {
            const data = JSON.parse(await f.text());
            if (!(data.yggdrasilBackup || data.asgardRailBackup) || typeof data.settings !== 'object' || !data.settings.profiles) throw new Error('not a Yggdrasil backup');
            const ok = await ctx().Popup.show.confirm('Import all settings', 'This replaces every Yggdrasil setting with the ones in the file.');
            if (!ok) return;
            ctx().extensionSettings[MODULE] = structuredClone(data.settings);
            if (store().savedInFile) writeFile();   // 3.64.7: the imported saved copies go to their file
            refreshAll();
            toastr.success('Settings imported');
        } catch (err) { toastr.error('Could not import: ' + err.message); }
    });
    $('#lrt-reset-all').on('click', async () => {
        const ok = await ctx().Popup.show.confirm('Reset everything', 'This puts every Yggdrasil setting back to its default: themes, your palettes and font sets and interface. Export a backup first if you might want them back.');
        if (!ok) return;
        ctx().extensionSettings[MODULE] = structuredClone(DEFAULTS);
        forgetAll();
        refreshAll();
        toastr.success('Yggdrasil reset');
    });
    $('#lrt-seals-show').on('change', function () { active().seals.show = this.checked; commit(); syncPanel(); });
    $('#lrt-body').on('input change', '[data-seal]', function (e) {
        const key = this.dataset.seal;
        let v = this.value;
        if (key === 'size') { v = Number(v); $('#lrt-seal-size-v').text(v + 'px'); }
        if (key === 'gap') { v = Number(v); $('#lrt-seal-gap-v').text(v + 'px'); }
        if (/Letter$/.test(key)) v = v.trim().slice(0, 2);
        if (/Fa$/.test(key)) {
            v = v.trim().slice(0, 60);
            $(`[data-fa-preview="${key.slice(0, -2)}"]`).attr('class', 'lrt-fa-preview ' + faClasses(v || 'dragon'));
            if (this.type === 'text' && e.type === 'input') { active().seals[key] = v; clearTimeout(this._t); this._t = setTimeout(commit, 400); return; }
        }
        active().seals[key] = v;
        commit();
        if (/Icon$/.test(key)) syncPanel();
    });

    let t;
    const debounced = fn => { clearTimeout(t); t = setTimeout(fn, 250); };
    $('#lrt-varlines').on('input', function () { active().vars = this.value; debounced(commit); });
    $('#lrt-css').on('input', function () { active().css = this.value; debounced(commit); });
    $('#lrt-css, #lrt-varlines').on('keydown', function (e) {
        if (e.key !== 'Tab') return;
        e.preventDefault();
        const a = this.selectionStart, b = this.selectionEnd;
        this.value = this.value.slice(0, a) + '  ' + this.value.slice(b);
        this.selectionStart = this.selectionEnd = a + 2;
        $(this).trigger('input');
    });

    $('#lrt-body').on('input change', queueSyncSaved);
    // 3.18: one character's own pieces
    const cpWho = () => String($('#lrt-cp-who').val() || '').trim();
    const syncCharPieces = () => {
        const names = new Set([...document.querySelectorAll('#chat .mes[ch_name]')].map(m => m.getAttribute('ch_name')).filter(Boolean));
        Object.keys(store().charPieces || {}).forEach(n => names.add(n));
        $('#lrt-cp-names').html([...names].sort().map(n => `<option value="${esc(n)}"></option>`).join(''));
        const who = cpWho(), mine = store().charPieces?.[who] || {};
        $('#lrt-cp-rows').toggle(!!who);
        $('#lrt-cp-rows select[data-cp]').each(function () {
            const pc = this.dataset.cp;
            const opts = pieceOptions(pc, active(), { parts: false }).map(([id, label]) => (id === 'look' ? ['look', 'Same as the theme'] : [id, label]));
            $(this).html(opts.map(([id, label]) => `<option value="${id}">${esc(label)}</option>`).join('')).val(mine[pc] || 'look');
        });
        const set = Object.entries(store().charPieces || {}).filter(([, o]) => Object.values(o).some(v => v && v !== 'look'));
        $('#lrt-cp-list').text(set.length ? 'Set for: ' + set.map(([n]) => n).join(', ') : '');
    };
    $('#lrt-cp-who').on('input change focus', syncCharPieces);
    $('#lrt-cp-rows').on('change', 'select[data-cp]', function () {
        const who = cpWho(); if (!who) return;
        const all = (store().charPieces ||= {}), o = (all[who] ||= {});
        if (this.value === 'look') delete o[this.dataset.cp]; else o[this.dataset.cp] = this.value;
        if (!Object.keys(o).length) delete all[who];
        commit(); syncCharPieces();
    });
    $('#lrt-cp-clear').on('click', () => { const who = cpWho(); if (store().charPieces?.[who]) { delete store().charPieces[who]; commit(); } syncCharPieces(); });
    syncCharPieces();
}
