// Centred panels (Layout → Panels → Where panels open: Centred). While one of
// SillyTavern's menus is open in the middle of the screen, a single layer
// behind it dims and blurs the page (#lrt-scrim). Pressing on that layer
// closes the menu (SillyTavern's own click-outside does it), and so does
// Escape. Only the menu bar is watched, and only for its open/closed classes.

import { isPhone } from '../settings/device.js';

let scrim = null, raf = 0;

const openPanel = () => document.querySelector('#top-settings-holder .drawer-content.openDrawer:not(.pinnedOpen)');
const centred = () => document.documentElement.classList.contains('lrt-on')
    && document.documentElement.classList.contains('lrt-pcenter') && !isPhone();

function update() {
    raf = 0;
    if (!scrim) {
        scrim = document.createElement('div');
        scrim.id = 'lrt-scrim';
        scrim.setAttribute('aria-hidden', 'true');
        document.body.appendChild(scrim);
    }
    document.documentElement.classList.toggle('lrt-panel-open', centred() && !!openPanel());
}
const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };

function onKey(e) {
    if (e.key !== 'Escape' || !document.documentElement.classList.contains('lrt-panel-open')) return;
    // popups, dialogs and dropdowns handle their own Escape
    if (document.querySelector('dialog[open], .popup[open], #shadow_popup[style*="display: block"], .select2-container--open, #lrt-fp-pop:not([hidden])')) return;
    const panel = openPanel();
    if (!panel) return;
    e.preventDefault();
    panel.closest('.drawer')?.querySelector('.drawer-toggle')?.click();
}

export function watchPanelMode() {
    const holder = document.getElementById('top-settings-holder');
    if (holder) new MutationObserver(schedule).observe(holder, { subtree: true, attributes: true, attributeFilter: ['class'] });
    new MutationObserver(schedule).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', schedule);
    document.addEventListener('keydown', onKey);
    schedule();
}
