// The character's portrait in the free space beside a docked chat.

import { isRailFlipped } from './rail.js';
import { layout, store } from '../settings/store.js';
import { ctx } from '../st.js';
import { isPhone, railOn } from '../settings/device.js';

// ------------------------------------------------ portrait beside the chat ---
export function updatePortrait() {
    const s = store(), l = layout(), c = ctx();
    const ch = !c.groupId ? c.characters?.[c.characterId] : null;
    let box = document.getElementById('lrt-portrait');
    if (!s.enabled || !l.portrait || l.chatPos === 'middle' || isPhone() || !ch?.avatar) { box?.remove(); return; }
    if (!box) {
        box = document.createElement('div');
        box.id = 'lrt-portrait';
        box.innerHTML = '<div class="lrt-portrait-frame"><img alt="" decoding="async"></div><div class="lrt-portrait-name"></div>';
        document.body.appendChild(box);
    }
    const src = '/characters/' + encodeURIComponent(ch.avatar);
    const img = box.querySelector('img');
    if (img.getAttribute('src') !== src) img.src = src;
    img.alt = ch.name || '';
    box.querySelector('.lrt-portrait-name').textContent = ch.name || '';
    positionPortrait();
}
export function positionPortrait() {
    const box = document.getElementById('lrt-portrait');
    const sheld = document.getElementById('sheld');
    if (!box || !sheld) return;
    const l = layout(), sh = sheld.getBoundingClientRect();
    // the rail only takes room while it is always shown (and not flipped away)
    const holder = document.getElementById('top-settings-holder');
    const rail = railOn();
    const shown = rail && l.railShow === 'always' && !isRailFlipped() && holder;
    const horizontal = l.railSide === 'top' || l.railSide === 'bottom';
    const space = shown && !horizontal ? holder.getBoundingClientRect().width : 0;
    // with the Menu set to "Top bar", SillyTavern's bar takes the room at the top
    const topBar = rail ? 0 : (document.getElementById('top-bar')?.getBoundingClientRect().height || 0);
    const railH = shown && horizontal ? holder.getBoundingClientRect().height : topBar;
    const railRight = rail && l.railSide === 'right';
    let left, right;
    if (l.chatPos === 'left') { left = sh.right; right = innerWidth - (railRight ? space : 0); }
    else { left = railRight ? 0 : space; right = sh.left; }
    const free = right - left, h = innerHeight - railH, top0 = !rail || l.railSide === 'top' ? railH : 0;
    if (free < 200 || h < 300) { box.hidden = true; return; }
    box.hidden = false;
    const w = Math.max(140, Math.min(free - 56, (h - 130) * 2 / 3, 560));
    const ph = w * 1.5;
    box.style.width = w + 'px';
    box.style.left = Math.round(left + (free - w) / 2) + 'px';
    box.style.top = top0 + Math.max(20, Math.round((h - ph - 50) / 2)) + 'px';
    box.querySelector('.lrt-portrait-frame').style.height = Math.round(ph) + 'px';
}

