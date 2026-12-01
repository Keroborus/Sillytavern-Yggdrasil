// Pictures for the avatar and banner settings. The banners (top, fade, wide,
// watermark) show the speaker's picture inside the message, the tall card
// shows one beside it. Each message gets --lrt-art (its avatar, or the
// full-size picture when chosen), and the banners also get a .lrt-art layer
// inside the bubble that css/layouts.css shapes and fades. Letter avatars get
// a .lrt-letter inside the avatar: the speaker's initial, or one you set.

import { active, store } from '../settings/store.js';
import { avatarLook } from '../settings/pieces.js';
import { speakerKey } from './speakers.js';

const LAYER_STYLES = new Set(['top', 'echo', 'whisper', 'watermark']);

/** The letter a speaker shows: your own for them, or the first letter of their name. */
export function letterFor(mes) {
    const own = store().letters?.[speakerKey(mes)];
    if (own) return String(own).slice(0, 2);
    const name = (mes.getAttribute('ch_name') || mes.querySelector('.name_text')?.textContent || '?').trim();
    return [...name.replace(/^[^\p{L}\p{N}]+/u, '')][0]?.toUpperCase() || '?';
}
let queued = 0;

// "/thumbnail?type=avatar&file=Loki.png" -> "/characters/Loki.png"
function fullSize(src) {
    const m = String(src).match(/\/thumbnail\?type=(avatar|persona)&file=([^&]+)/);
    if (!m) return src;
    return (m[1] === 'avatar' ? '/characters/' : '/User Avatars/') + m[2];
}
const cssUrl = u => `url("${String(u).replace(/["\\\n\r]/g, encodeURIComponent)}")`;

export function paintArt() {
    queued = 0;
    const s = store(), c = active()?.chat || {};
    const layer = s.enabled && LAYER_STYLES.has(c.art);
    const av = s.enabled ? avatarLook(active()) : '';
    const art = layer || (av === 'portrait' && !!c.portraitArt);   // 3.22.1: was Tall card
    const letters = av === 'letter';
    for (const mes of document.querySelectorAll('#chat > .mes')) {
        const box = mes.querySelector('.avatar');
        const lt = box?.querySelector(':scope > .lrt-letter');
        if (letters && box) {
            const ch = letterFor(mes);
            if (!lt) { const d = document.createElement('span'); d.className = 'lrt-letter'; d.setAttribute('aria-hidden', 'true'); d.textContent = ch; box.append(d); }
            else if (lt.textContent !== ch) lt.textContent = ch;
        } else lt?.remove();
        const block = mes.querySelector(':scope > .mes_block');
        const old = block?.querySelector(':scope > .lrt-art');
        if (!art) {
            mes.style.removeProperty('--lrt-art');
            old?.remove();
            continue;
        }
        // the full address (img.src), not the attribute: a relative path such as SillyTavern's
        // "img/five.png" would otherwise be read against Yggdrasil's css/ folder where it is used
        const src = mes.querySelector('.avatar img')?.src;
        if (!src) continue;
        const url = cssUrl(c.fullArt ? fullSize(src) : src);
        if (mes.style.getPropertyValue('--lrt-art') !== url) mes.style.setProperty('--lrt-art', url);
        if (layer && block && !old) {
            const d = document.createElement('div');
            d.className = 'lrt-art';
            d.setAttribute('aria-hidden', 'true');
            block.prepend(d);
        } else if (!layer) old?.remove();
    }
}

export function scheduleArt() {
    if (queued) return;
    queued = requestAnimationFrame(paintArt);
}

export function watchArt() {
    const chat = document.getElementById('chat');
    if (!chat) return;
    new MutationObserver(scheduleArt).observe(chat, { childList: true });
    scheduleArt();
}
