// Font pickers for the Fonts tab. Each picker is a button showing the current
// font in its own face, over the field it fills (so typing any font-family by
// hand still works). The list is one shared dropdown: search, style filters,
// and every font previewed in itself, loaded as it scrolls into view.

import { FONT_CATALOG, FONT_CATEGORIES, familyValue, findFont, loadFont } from '../fonts/catalog.js';
import { esc } from '../util/dom.js';

const OWN = 'The look\'s own';

/** A picker over a text field; `attr` is that field's binding, e.g. data-url="chatFont". */
export function fontPicker(attr, placeholder = 'or type a font-family, e.g. "Cinzel", serif') {
    return `<div class="lrt-fp">
          <button type="button" class="lrt-fp-btn" aria-haspopup="listbox"><span class="lrt-fp-name">${OWN}</span><small class="lrt-fp-src"></small><i class="fa-solid fa-chevron-down"></i></button>
          <input type="text" class="text_pole lrt-fp-text" ${attr} placeholder="${esc(placeholder)}" spellcheck="false">
        </div>`;
}

/** Refresh every picker's label from its field. */
export function syncFontPickers(root = document) {
    (root.matches?.('.lrt-fp') ? [root] : root.querySelectorAll('.lrt-fp')).forEach(fp => {
        const v = fp.querySelector('.lrt-fp-text').value.trim();
        const font = findFont(v);
        const name = fp.querySelector('.lrt-fp-name');
        if (font) loadFont(font);
        name.textContent = font ? font.name : v ? v.split(',')[0].replace(/['"]/g, '').trim() : OWN;
        name.style.fontFamily = v || '';
        fp.querySelector('.lrt-fp-src').textContent = font ? sourceLabel(font) : v ? 'typed' : '';
    });
}

const sourceLabel = f => (f.source === 'google' ? 'Google' : f.source === 'fontshare' ? 'Fontshare' : 'System');

// ------------------------------------------------------------ dropdown ---
let pop = null, current = null, observer = null, category = 'all';

function ensurePop() {
    if (pop) return pop;
    pop = document.createElement('div');
    pop.id = 'lrt-fp-pop';
    pop.className = 'lrt-ui';
    pop.hidden = true;
    pop.innerHTML = `
      <input type="search" class="text_pole lrt-fp-search" placeholder="Search fonts" spellcheck="false" aria-label="Search fonts">
      <div class="lrt-fp-cats" role="tablist">${[['all', 'All'], ...FONT_CATEGORIES.map(c => [c.id, c.label])]
        .map(([id, label]) => `<button type="button" class="lrt-fp-cat" data-cat="${id}">${esc(label)}</button>`).join('')}</div>
      <div class="lrt-fp-list" role="listbox"></div>`;
    document.body.appendChild(pop);
    // SillyTavern closes its panels on a press outside them; the list is outside, so keep presses to itself
    for (const ev of ['mousedown', 'touchstart', 'pointerdown']) pop.addEventListener(ev, e => e.stopPropagation());
    pop.querySelector('.lrt-fp-search').addEventListener('input', renderList);
    pop.querySelector('.lrt-fp-cats').addEventListener('click', e => {
        const b = e.target.closest('.lrt-fp-cat'); if (!b) return;
        category = b.dataset.cat; renderList();
    });
    pop.querySelector('.lrt-fp-list').addEventListener('click', e => {
        const row = e.target.closest('.lrt-fp-row'); if (!row) return;
        choose(row.dataset.font === '' ? '' : familyValue(FONT_CATALOG[Number(row.dataset.font)]));
    });
    pop.addEventListener('keydown', e => {
        if (e.key === 'Escape') { e.stopPropagation(); close(true); }
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            const rows = [...pop.querySelectorAll('.lrt-fp-row')];
            const i = rows.indexOf(document.activeElement);
            const next = rows[Math.max(0, Math.min(rows.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))];
            next?.focus(); e.preventDefault();
        }
    });
    document.addEventListener('pointerdown', e => {
        if (!pop.hidden && !pop.contains(e.target) && !e.target.closest('.lrt-fp-btn')) close();
    }, true);
    window.addEventListener('resize', () => close());
    return pop;
}

function renderList() {
    const list = pop.querySelector('.lrt-fp-list');
    const q = pop.querySelector('.lrt-fp-search').value.trim().toLowerCase();
    pop.querySelectorAll('.lrt-fp-cat').forEach(b => b.classList.toggle('is-on', b.dataset.cat === category));
    const value = current?.querySelector('.lrt-fp-text').value.trim() || '';
    const chosen = findFont(value);
    const rows = FONT_CATALOG.map((f, i) => [f, i])
        .filter(([f]) => (category === 'all' || f.category === category) && (!q || f.name.toLowerCase().includes(q)));
    const head = q || category !== 'all' ? '' : `<button type="button" class="lrt-fp-row${value ? '' : ' is-current'}" role="option" data-font=""><span class="lrt-fp-row-name">${OWN}</span><small>Reset</small></button>`;
    list.innerHTML = head + (rows.length ? rows.map(([f, i]) => `
        <button type="button" class="lrt-fp-row${chosen === f ? ' is-current' : ''}" role="option" data-font="${i}">
          <span class="lrt-fp-row-name" data-family="${esc(familyValue(f))}">${esc(f.name)}</span>
          <small>${sourceLabel(f)} · ${f.weights.length > 1 ? f.weights[0] + '–' + f.weights.at(-1) : f.weights[0]}</small>
        </button>`).join('') : '<p class="lrt-fp-empty">No fonts match. You can still type any font-family in the box.</p>');
    // load and show each font as its row scrolls into view
    observer?.disconnect();
    observer = new IntersectionObserver(entries => {
        for (const en of entries) {
            if (!en.isIntersecting) continue;
            const row = en.target, f = FONT_CATALOG[Number(row.dataset.font)];
            if (f) { loadFont(f); const n = row.querySelector('.lrt-fp-row-name'); n.style.fontFamily = n.dataset.family; }
            observer.unobserve(row);
        }
    }, { root: list, rootMargin: '120px 0px' });
    list.querySelectorAll('.lrt-fp-row[data-font]:not([data-font=""])').forEach(r => observer.observe(r));
}

function place(btn) {
    const r = btn.getBoundingClientRect();
    const w = Math.max(300, r.width), h = Math.min(440, innerHeight - 24);
    let top = r.bottom + 4;
    if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 4);
    pop.style.width = w + 'px';
    pop.style.maxHeight = h + 'px';
    pop.style.left = Math.min(Math.max(8, r.left), innerWidth - w - 8) + 'px';
    pop.style.top = top + 'px';
}

function open(fp) {
    ensurePop();
    current = fp;
    const chosen = findFont(fp.querySelector('.lrt-fp-text').value);
    category = 'all';
    pop.querySelector('.lrt-fp-search').value = '';
    renderList();
    pop.hidden = false;
    place(fp.querySelector('.lrt-fp-btn'));
    fp.querySelector('.lrt-fp-btn').setAttribute('aria-expanded', 'true');
    const sel = pop.querySelector('.lrt-fp-row.is-current');
    if (chosen && sel) sel.scrollIntoView({ block: 'center' });
    pop.querySelector('.lrt-fp-search').focus({ preventScroll: true });
}

function close(refocus = false) {
    if (!pop || pop.hidden) return;
    pop.hidden = true;
    observer?.disconnect();
    const btn = current?.querySelector('.lrt-fp-btn');
    btn?.setAttribute('aria-expanded', 'false');
    if (refocus) btn?.focus();
    current = null;
}

function choose(value) {
    const fp = current;
    if (!fp) return;
    const input = fp.querySelector('.lrt-fp-text');
    input.value = value;
    // the field's own handlers save it (some listen for input, some for change)
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    close(true);
    syncFontPickers(fp);
}

/** Wire every picker inside `root` (delegated, once). */
export function bindFontPickers(root) {
    root.addEventListener('click', e => {
        const btn = e.target.closest('.lrt-fp-btn');
        if (!btn) return;
        const fp = btn.closest('.lrt-fp');
        if (pop && !pop.hidden && current === fp) close(); else open(fp);
    });
    root.addEventListener('change', e => { if (e.target.classList?.contains('lrt-fp-text')) syncFontPickers(e.target.closest('.lrt-fp')); });
}
