// Speaker colours: each character gets an accent taken from its avatar
// (the strongest hue in the picture), or one you pick yourself. The colour
// goes on the message as --lrt-speaker; css/core.css uses it for the name
// and a stripe down the bubble's edge. The look decides how light it is
// (dark ink on parchment, a lighter tone on the dark looks).

import { active, store } from '../settings/store.js';
import { ctx } from '../st.js';
import { hslHex } from '../util/color.js';

const hues = new Map();    // speaker key -> hue (number), null while measuring
let queued = 0;
const measured = [];
// the settings panel lists the speakers with their colours; tell it when one is known
export function onSpeakersMeasured(fn) { measured.push(fn); }
let tellT = 0;

// "avatar:Loki.png", "persona:me.png", or "name:Loki" when there is no picture
export function speakerKey(mes) {
    const src = mes.querySelector('.avatar img')?.getAttribute('src') || '';
    const m = src.match(/[?&]type=(\w+)&file=([^&]+)/);
    if (m) return `${m[1]}:${decodeURIComponent(m[2])}`;
    const file = src.match(/\/(?:characters|User Avatars)\/([^/?#]+)$/);
    if (file) return `file:${decodeURIComponent(file[1])}`;
    return 'name:' + (mes.getAttribute('ch_name') || mes.querySelector('.name_text')?.textContent || '').trim();
}

// a steady hue from the name, for grey or missing avatars
function nameHue(text) {
    let h = 7;
    for (const ch of String(text)) h = (h * 31 + ch.codePointAt(0)) >>> 0;
    return h % 360;
}

function measure(key, src, name) {
    hues.set(key, null);
    const done = h => {
        hues.set(key, h); schedulePaint();
        clearTimeout(tellT); tellT = setTimeout(() => measured.forEach(fn => fn()), 100);
    };
    if (!src) { done(nameHue(name)); return; }
    const img = new Image();
    img.onload = () => {
        try {
            const c = document.createElement('canvas');
            c.width = c.height = 24;
            const g = c.getContext('2d', { willReadFrequently: true });
            g.drawImage(img, 0, 0, 24, 24);
            const d = g.getImageData(0, 0, 24, 24).data;
            const bins = new Float64Array(36);
            const sums = new Float64Array(36);
            for (let i = 0; i < d.length; i += 4) {
                const r = d[i] / 255, gr = d[i + 1] / 255, b = d[i + 2] / 255;
                const max = Math.max(r, gr, b), min = Math.min(r, gr, b), v = max, s = max ? (max - min) / max : 0;
                if (d[i + 3] < 128 || v < .18 || s < .22) continue;
                let h = max === min ? 0 : max === r ? (gr - b) / (max - min) : max === gr ? 2 + (b - r) / (max - min) : 4 + (r - gr) / (max - min);
                h = (h * 60 + 360) % 360;
                const w = s * v;
                const bin = Math.floor(h / 10) % 36;
                bins[bin] += w; sums[bin] += h * w;
            }
            let best = -1, total = 0;
            bins.forEach((w, i) => { total += w; if (best < 0 || w > bins[best]) best = i; });
            done(total > 4 ? Math.round(sums[best] / bins[best]) : nameHue(name));
        } catch { done(nameHue(name)); }
    };
    img.onerror = () => done(nameHue(name));
    img.src = src;
}

function clear(mes) {
    if (!mes.hasAttribute('data-lrt-spk')) return;
    mes.removeAttribute('data-lrt-spk');
    mes.style.removeProperty('--lrt-speaker');
    mes.style.removeProperty('--lrt-speaker-h');
}

function speakersOn() {
    const s = store(), sp = active()?.speakers;
    return !!(s.enabled && sp?.on && (!sp.groupOnly || ctx().groupId));
}

export function paintSpeakers() {
    queued = 0;
    const on = speakersOn();
    const sp = active()?.speakers || {};
    const root = document.documentElement;
    root.classList.toggle('lrt-spk-name', on && sp.name !== false);
    root.classList.toggle('lrt-spk-edge', on && sp.edge !== false);
    const mine = store().speakerColors || {};
    for (const mes of document.querySelectorAll('#chat > .mes')) {
        const user = mes.getAttribute('is_user') === 'true';
        if (!on || mes.getAttribute('is_system') === 'true' || (user && !sp.user)) { clear(mes); continue; }
        const key = speakerKey(mes);
        const own = mine[key];
        if (own && /^#[0-9a-f]{6}$/i.test(own)) {
            mes.style.setProperty('--lrt-speaker', own);
            mes.style.removeProperty('--lrt-speaker-h');
        } else {
            if (!hues.has(key)) measure(key, mes.querySelector('.avatar img')?.getAttribute('src'), mes.getAttribute('ch_name') || key);
            const h = hues.get(key);
            if (h === null || h === undefined) continue;
            mes.style.removeProperty('--lrt-speaker');
            mes.style.setProperty('--lrt-speaker-h', String(h));
        }
        mes.setAttribute('data-lrt-spk', '');
    }
}

export function schedulePaint() {
    if (queued) return;
    queued = requestAnimationFrame(paintSpeakers);
}

// Everyone speaking in this chat, for the settings panel's colour list.
export function chatSpeakers() {
    const sp = active()?.speakers || {};
    const seen = new Map();
    for (const mes of document.querySelectorAll('#chat > .mes')) {
        if (mes.getAttribute('is_system') === 'true') continue;
        const user = mes.getAttribute('is_user') === 'true';
        if (user && !sp.user) continue;
        const key = speakerKey(mes);
        if (seen.has(key)) continue;
        const name = (mes.querySelector('.name_text')?.textContent || mes.getAttribute('ch_name') || key).trim();
        const h = hues.get(key);
        // the colour as it looks now: on parchment the accent is dark, elsewhere light
        const paper = document.documentElement.classList.contains('lrt-look-asgard');
        seen.set(key, { key, name, auto: typeof h === 'number' ? hslHex(h, paper ? .55 : .62, paper ? .3 : .68) : '#888888' });
    }
    return [...seen.values()];
}

export function watchSpeakers() {
    const chat = document.getElementById('chat');
    if (!chat) return;
    new MutationObserver(schedulePaint).observe(chat, { childList: true });
    schedulePaint();
}
