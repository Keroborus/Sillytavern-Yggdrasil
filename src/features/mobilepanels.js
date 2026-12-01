// Phones: SillyTavern's menus (user settings, extensions, World Info…) open as
// a whole page under a bar with a Back button and the menu's name, instead of
// over the chat with a thin strip left to tap. The page itself is CSS
// (core.css, html.lrt-ph-full); this keeps the bar in step with whichever menu
// is open, and Back closes it the way SillyTavern's own icon does.

import { isPhone } from '../settings/device.js';

let bar = null, current = null, raf = 0;

function ensureBar() {
    if (bar) return bar;
    bar = document.createElement('div');
    bar.id = 'lrt-mback';
    bar.hidden = true;
    bar.innerHTML = '<button type="button" class="lrt-mback-btn"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i><span>Back</span></button><span class="lrt-mback-title"></span>';
    bar.querySelector('button').addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        current?.closest('.drawer')?.querySelector('.drawer-toggle')?.click();
        schedule();
    });
    // SillyTavern closes menus on a press outside them; this bar counts as inside
    for (const ev of ['mousedown', 'touchstart']) bar.addEventListener(ev, e => e.stopPropagation());
    document.body.appendChild(bar);
    return bar;
}

function titleOf(panel) {
    const drawer = panel.closest('.drawer');
    const icon = drawer?.querySelector('.drawer-toggle [title], .drawer-toggle[title]');
    return icon?.getAttribute('title') || panel.querySelector('h3, h4')?.textContent?.trim() || 'Menu';
}

function update() {
    raf = 0;
    const html = document.documentElement;
    const on = isPhone() && html.classList.contains('lrt-on') && html.classList.contains('lrt-ph-full');
    const open = on ? document.querySelector('#top-settings-holder .drawer-content.openDrawer') : null;
    ensureBar();
    current = open;
    bar.hidden = !open;
    html.classList.toggle('lrt-mpanel-open', !!open);
    if (open) bar.querySelector('.lrt-mback-title').textContent = titleOf(open);
}

const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };

export function watchMobilePanels() {
    const holder = document.getElementById('top-settings-holder');
    if (holder) new MutationObserver(schedule).observe(holder, { subtree: true, attributes: true, attributeFilter: ['class'] });
    new MutationObserver(schedule).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', schedule);
    schedule();
}
