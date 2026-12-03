// Resizable panels. One grip sits on the outer edge of whichever of
// SillyTavern's panels is open (the edge away from the rail; for a top or
// bottom rail, the right edge, and the panel grows from its centre).
// Drag to resize; the width is remembered per panel; double-click resets it.
// The grip is its own fixed element because the panels scroll their content.

import { railOn } from '../settings/device.js';
import { layout, store, ui } from '../settings/store.js';
import { save } from '../st.js';
import { updatePins } from './pins.js';

const MIN_W = 300;
let grip = null;
let dragging = null;

// the panel in front: an unpinned one opened over a pinned one, else the pinned one
function openSheet() {
    if (!railOn()) return null;   // panels beside the rail only
    return document.querySelector('#top-settings-holder .drawer-content.openDrawer[id]:not(.pinnedOpen)')
        || document.querySelector('#top-settings-holder .drawer-content.openDrawer[id]');
}
// a pinned panel beside a top or bottom rail is docked on the left, not centred
function sideOf(sheet) {
    // 3.77: a panel in the Wide or Workspace frame grows from its centre too
    if (sheet.classList.contains('lrt-wsp') && !sheet.classList.contains('pinnedOpen')) return 'top';
    // centred panels grow from their centre, like those beside a top or bottom rail
    if (layout().panelStyle === 'centre' && !sheet.classList.contains('pinnedOpen')) return 'top';
    const side = layout().railSide;
    return (side === 'top' || side === 'bottom') && sheet.classList.contains('pinnedOpen') ? 'left' : side;
}

function ensureGrip() {
    if (grip) return grip;
    grip = document.createElement('div');
    grip.id = 'lrt-grip';
    grip.title = 'Drag to resize. Double-click to reset.';
    grip.addEventListener('pointerdown', startDrag);
    grip.addEventListener('dblclick', resetWidth);
    document.body.appendChild(grip);
    return grip;
}

export function updateGrip() {
    const s = store();
    const sheet = s.enabled ? openSheet() : null;
    const g = ensureGrip();
    if (!sheet) { g.classList.remove('is-on'); updatePins(); return; }
    const r = sheet.getBoundingClientRect();
    if (!r.width || !r.height) { g.classList.remove('is-on'); updatePins(); return; }
    // 3.77: a framed panel at the Wide or Full width has no width of its own to drag
    const framed = sheet.classList.contains('lrt-wsp') && !sheet.classList.contains('pinnedOpen');
    if (framed && (ui()?.wsp?.width || 'wide') !== 'drawer') { g.classList.remove('is-on'); updatePins(sheet, r, sideOf(sheet)); return; }
    const side = sideOf(sheet);
    updatePins(sheet, r, side);
    g.classList.add('is-on');
    g.style.top = r.top + 'px';
    g.style.height = r.height + 'px';
    g.style.left = (side === 'right' ? r.left - 5 : r.right - 5) + 'px';
}

function startDrag(e) {
    const sheet = openSheet();
    if (!sheet) return;
    e.preventDefault();
    const r = sheet.getBoundingClientRect();
    dragging = { sheet, left: r.left, right: r.right, center: r.left + r.width / 2, side: sideOf(sheet) };
    grip.setPointerCapture(e.pointerId);
    grip.classList.add('is-dragging');
    document.documentElement.classList.add('lrt-sheet-dragging');
    grip.addEventListener('pointermove', onDrag);
    grip.addEventListener('pointerup', endDrag, { once: true });
    grip.addEventListener('pointercancel', endDrag, { once: true });
}

function widthAt(x) {
    const d = dragging;
    if (d.side === 'right') return d.right - x;
    if (d.side === 'top' || d.side === 'bottom') return 2 * Math.abs(x - d.center);
    return x - d.left;
}

function onDrag(e) {
    if (!dragging) return;
    const w = Math.round(Math.max(MIN_W, Math.min(widthAt(e.clientX), innerWidth - 24)));
    dragging.sheet.style.setProperty('--lrt-sheet-w', w + 'px');
    dragging.w = w;
    updateGrip();
}

function endDrag() {
    if (!dragging) return;
    grip.removeEventListener('pointermove', onDrag);
    grip.classList.remove('is-dragging');
    document.documentElement.classList.remove('lrt-sheet-dragging');
    if (dragging.w) {
        const l = layout();
        l.sheetW = { ...(l.sheetW || {}), [dragging.sheet.id]: dragging.w };
        save();
    }
    dragging = null;
}

function resetWidth() {
    const sheet = openSheet();
    if (!sheet) return;
    const l = layout();
    if (l.sheetW) { delete l.sheetW[sheet.id]; save(); }
    sheet.style.removeProperty('--lrt-sheet-w');
    requestAnimationFrame(updateGrip);
}

// Follow panels opening, closing, scrolling into place and the window resizing.
export function watchSheets() {
    const holder = document.getElementById('top-settings-holder');
    if (holder) {
        new MutationObserver(() => requestAnimationFrame(updateGrip))
            .observe(holder, { subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    }
    window.addEventListener('resize', () => requestAnimationFrame(updateGrip));
    // panels animate their height when they open; check again once it settles
    document.addEventListener('transitionend', e => { if (e.target?.classList?.contains('drawer-content')) updateGrip(); }, true);
}

// CSS for the widths you dragged (written with the other generated variables)
export function sheetWidthCss() {
    const w = layout().sheetW || {};
    return Object.entries(w)
        .filter(([id, px]) => /^[\w-]+$/.test(id) && Number(px) >= MIN_W)
        .map(([id, px]) => `:root:root #${id} { --lrt-sheet-w: ${Math.round(Number(px))}px; }`)
        .join('\n');
}
