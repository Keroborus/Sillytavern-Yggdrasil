// 3.66: an icon picker, like the font picker. A "Browse" button beside an icon-name box opens one shared
// dropdown: a search box (names and the words each icon is found by), a tab for each set (it opens on the
// set already chosen beside the box) and every icon of that set drawn in a grid, loaded as it scrolls into
// view. Clicking one fills the set and the name boxes, so their own handlers save it; typing still works.
//
// The button finds its boxes itself: the name box is the text box in the same row (.lrt-icon-pick, or a rail
// row [data-ric]); the set is the <select> there too, or the one named by data-ip-set (a selector in the window).

import { ICON_SET_CHOICES, faStyle, iconName, libraryNames, setIcon, setTags } from '../theme/icons.js';
import { esc } from '../util/dom.js';

const PAGE = 400;   // icons drawn at once; "Show more" adds the next lot
const label = id => (ICON_SET_CHOICES.find(([v]) => v === id) || ['', id])[1];

/** The Browse button. `setSel`: a selector for the set's <select> when it isn't in the same row */
export function iconBrowse(setSel = '') {
    return `<button type="button" class="menu_button lrt-ip-btn"${setSel ? ` data-ip-set="${esc(setSel)}"` : ''} title="Browse icons" aria-haspopup="listbox"><i class="fa-solid fa-icons"></i><span>Browse</span></button>`;
}

let pop = null, cur = null, set = 'fa', shown = PAGE, observer = null, timer = 0, token = 0;

function boxesOf(btn) {
    const row = btn.closest('[data-ric]') || btn.closest('.lrt-icon-pick');
    const name = row?.querySelector('input[type="text"]');
    const sel = btn.dataset.ipSet ? (btn.closest('#lrt-body') || document).querySelector(btn.dataset.ipSet) : row?.querySelector('select');
    return { btn, name, sel };
}

function ensurePop() {
    if (pop) return pop;
    pop = document.createElement('div');
    pop.id = 'lrt-ip-pop';
    pop.className = 'lrt-ui';
    pop.hidden = true;
    pop.innerHTML = `
      <input type="search" class="text_pole lrt-ip-search" placeholder="Search icons: a name or a word (book, memory, arrow…)" spellcheck="false" aria-label="Search icons">
      <div class="lrt-ip-sets" role="tablist">${ICON_SET_CHOICES.map(([id, l]) => `<button type="button" class="lrt-ip-set" data-set="${id}" role="tab">${esc(l)}</button>`).join('')}</div>
      <div class="lrt-ip-count"></div>
      <div class="lrt-ip-grid" role="listbox"></div>`;
    document.body.appendChild(pop);
    // SillyTavern closes its panels on a press outside them; the dropdown is outside, so keep presses to itself
    for (const ev of ['mousedown', 'touchstart', 'pointerdown']) pop.addEventListener(ev, e => e.stopPropagation());
    pop.querySelector('.lrt-ip-search').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { shown = PAGE; render(); }, 120); });
    pop.querySelector('.lrt-ip-sets').addEventListener('click', e => {
        const b = e.target.closest('.lrt-ip-set'); if (!b) return;
        set = b.dataset.set; shown = PAGE; render();
    });
    pop.querySelector('.lrt-ip-grid').addEventListener('click', e => {
        if (e.target.closest('.lrt-ip-more')) { shown += PAGE; render(true); return; }
        const t = e.target.closest('.lrt-ip-tile'); if (!t) return;
        choose(t.dataset.name);
    });
    pop.addEventListener('keydown', e => {
        if (e.key === 'Escape') { e.stopPropagation(); close(true); return; }
        if (e.key === 'Enter' && e.target.classList.contains('lrt-ip-search')) {
            const first = pop.querySelector('.lrt-ip-tile:not(.lrt-ip-none)');
            if (first) { e.preventDefault(); choose(first.dataset.name); }
            return;
        }
        const tiles = [...pop.querySelectorAll('.lrt-ip-tile')];
        const i = tiles.indexOf(document.activeElement);
        const cols = Math.max(1, Math.round(pop.querySelector('.lrt-ip-grid').clientWidth / (tiles[0]?.offsetWidth || 70)));
        const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
        if (step === undefined) return;
        if (e.target.classList.contains('lrt-ip-search') && e.key !== 'ArrowDown') return;
        tiles[i < 0 ? 0 : Math.max(0, Math.min(tiles.length - 1, i + step))]?.focus();
        e.preventDefault();
    });
    document.addEventListener('pointerdown', e => {
        if (!pop.hidden && !pop.contains(e.target) && !e.target.closest('.lrt-ip-btn')) close();
    }, true);
    window.addEventListener('resize', () => close());
    return pop;
}

/** Order: the name itself, names that start with it, names with it in them, then icons found by their words */
function matches(names, tags, q) {
    if (!q) return names;
    const words = q.toLowerCase().split(/[\s,]+/).filter(Boolean);
    const scored = [];
    for (const n of names) {
        const t = tags[n] || '';
        let score = 0;
        for (const w of words) {
            const s = n === w ? 0 : n.startsWith(w) ? 1 : n.includes(w) ? 2 : t.split(' ').includes(w) ? 3 : t.includes(w) ? 4 : -1;
            if (s < 0) { score = -1; break; }
            score += s;
        }
        if (score >= 0) scored.push([score, n]);
    }
    return scored.sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1])).map(x => x[1]);
}

function draw(tile) {
    const n = tile.dataset.name, i = tile.querySelector('i');
    if (!n || !i || i.dataset.drawn) return;
    if (set === 'fa') { i.className = `${faStyle(n)} fa-${n}`; i.dataset.drawn = '1'; return; }
    const u = setIcon(set, n);
    if (!u) return;   // its library is still arriving: drawn on 'lrt-icons-ready'
    i.style.setProperty('-webkit-mask', `${u} center / contain no-repeat`);
    i.style.setProperty('mask', `${u} center / contain no-repeat`);
    i.dataset.drawn = '1';
}

async function render(keepScroll = false) {
    const my = ++token;
    const grid = pop.querySelector('.lrt-ip-grid');
    const count = pop.querySelector('.lrt-ip-count');
    pop.querySelectorAll('.lrt-ip-set').forEach(b => { b.classList.toggle('is-on', b.dataset.set === set); b.setAttribute('aria-selected', b.dataset.set === set); });
    if (!grid.childElementCount || !keepScroll) { grid.innerHTML = '<p class="lrt-ip-empty">Loading the icons…</p>'; count.textContent = ''; }
    const [names, tags] = await Promise.all([libraryNames(set), setTags(set)]);
    if (my !== token || pop.hidden) return;
    const q = pop.querySelector('.lrt-ip-search').value.trim();
    const list = matches(names, tags, q);
    const value = cur?.name ? iconName(cur.name.value) : '';
    const curSet = cur?.sel?.value || 'fa';
    const top = keepScroll ? grid.scrollTop : 0;
    const none = q ? '' : `<button type="button" class="lrt-ip-tile lrt-ip-none${value ? '' : ' is-current'}" data-name="" role="option" title="Back to the usual icon"><i class="fa-solid fa-ban"></i><span>None</span></button>`;
    grid.classList.toggle('is-fa', set === 'fa');
    grid.innerHTML = none + list.slice(0, shown).map(n => `<button type="button" class="lrt-ip-tile${n === value && set === curSet ? ' is-current' : ''}" data-name="${esc(n)}" role="option" title="${esc(n + (tags[n] ? ' · ' + tags[n].split(' ').slice(0, 8).join(', ') : ''))}"><i class="lrt-ip-ic"></i><span>${esc(n)}</span></button>`).join('')
        + (list.length > shown ? `<button type="button" class="menu_button lrt-ip-more">Show more (${(list.length - shown).toLocaleString()} left)</button>` : '')
        + (list.length ? '' : `<p class="lrt-ip-empty">No icons in ${esc(label(set))} match "${esc(q)}". Try another word, or another set above.</p>`);
    count.textContent = `${list.length.toLocaleString()} ${q ? 'found in' : 'icons in'} ${label(set)}`;
    grid.scrollTop = top;
    observer?.disconnect();
    observer = new IntersectionObserver(entries => {
        for (const en of entries) if (en.isIntersecting) { draw(en.target); if (en.target.querySelector('i')?.dataset.drawn) observer.unobserve(en.target); }
    }, { root: grid, rootMargin: '160px 0px' });
    grid.querySelectorAll('.lrt-ip-tile:not(.lrt-ip-none)').forEach(t => observer.observe(t));
    if (!keepScroll) grid.querySelector('.lrt-ip-tile.is-current:not(.lrt-ip-none)')?.scrollIntoView({ block: 'center' });
}
// a set's library arriving: draw the tiles that were waiting for it
window.addEventListener('lrt-icons-ready', () => { if (pop && !pop.hidden) pop.querySelectorAll('.lrt-ip-tile').forEach(draw); });

function place(btn) {
    const r = btn.getBoundingClientRect();
    const w = Math.min(560, innerWidth - 16), h = Math.min(520, innerHeight - 24);
    let top = r.bottom + 4;
    if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 4);
    pop.style.width = w + 'px';
    pop.style.height = h + 'px';
    pop.style.left = Math.min(Math.max(8, r.right - w), innerWidth - w - 8) + 'px';
    pop.style.top = top + 'px';
}

function open(btn) {
    ensurePop();
    cur = boxesOf(btn);
    set = cur.sel?.value || 'fa';
    if (!ICON_SET_CHOICES.some(([v]) => v === set)) set = 'fa';
    shown = PAGE;
    pop.querySelector('.lrt-ip-search').value = '';
    pop.hidden = false;
    place(btn);
    btn.setAttribute('aria-expanded', 'true');
    render();
    pop.querySelector('.lrt-ip-search').focus({ preventScroll: true });
}

function close(refocus = false) {
    if (!pop || pop.hidden) return;
    pop.hidden = true;
    observer?.disconnect();
    clearTimeout(timer);
    cur?.btn?.setAttribute('aria-expanded', 'false');
    if (refocus) cur?.btn?.focus();
    cur = null;
}

function choose(name) {
    const c = cur;
    if (!c?.name) return close();
    // the set first, then the name: each box's own handlers save it (some listen for input, some for change)
    if (c.sel && name && c.sel.value !== set) { c.sel.value = set; c.sel.dispatchEvent(new Event('change', { bubbles: true })); }
    c.name.value = name;
    c.name.dispatchEvent(new Event('input', { bubbles: true }));
    c.name.dispatchEvent(new Event('change', { bubbles: true }));
    close(true);
}

/** Wire every Browse button inside `root` (delegated, once) */
export function bindIconPickers(root) {
    root.addEventListener('click', e => {
        const btn = e.target.closest('.lrt-ip-btn');
        if (!btn) return;
        e.preventDefault();
        if (pop && !pop.hidden && cur?.btn === btn) close(); else open(btn);
    });
}
