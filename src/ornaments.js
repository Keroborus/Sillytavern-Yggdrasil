// Generated artwork: the rail crown, wax seals (with Font Awesome marks),
// filigree corners, dividers and fleurons. All return CSS url() values.

import { shade } from './util/color.js';
import { esc, svgUrl } from './util/dom.js';

// ---------------------------------------------------------------- icons ---
// Loki-style horned crown: two swept horns, a crest fin, a domed helm, a band.
export const CROWN = [
    'M10.500 24C10.500 18 12.500 15 16 15s5.500 3 5.500 9z',                       // helm dome
    'M10.500 21.500C3 21 .8 11 6 1 6.800 8 10.500 12.500 14.200 15.500z',            // left horn
    'M21.500 21.500c7.500-.5 9.700-10.500 4.500-20.500C25.200 8 21.500 12.500 17.800 15.500z', // right horn
    'M16 4.500l2.200 9.500-2.200 2.500-2.200-2.500z',                                   // crest fin
    'M9 24.500h14v3H9z',                                                           // band
];
export const crownPaths = () => CROWN.map(d => `<path d="${d}"/>`).join('');
export const STAR_PATH = 'M32 14l4.500 11.500L48 22l-6.500 10L48 42l-11.500-3.500L32 50l-4.500-11.500L16 42l6.500-10L16 22l11.500 3.500z';

export function crestUrl(color) {
    return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g fill="${color}">${crownPaths()}</g></svg>`);
}

// Wax seal with a pressed mark in the middle. Icons are listed in SEAL_ICONS.
export const SEAL_ICONS = [
    ['crown', 'Horned crown'],
    ['star', 'Star'],
    ['hammer', 'Hammer'],
    ['valknut', 'Valknut'],
    ['rune', 'Rune (Algiz)'],
    ['letter', 'Letter (type it below)'],
    ['fa', 'Font Awesome icon (type its name below)'],
    ['none', 'Plain (no mark)'],
];

// Font Awesome marks: SillyTavern already loads Font Awesome as a web font, but an
// SVG used as a CSS image can't load fonts. So the glyph is drawn once onto a canvas
// in the wax colour and embedded in the seal as a small PNG.
export const faCache = new Map();
export const glyphListeners = [];
// called whenever an icon finishes drawing, so the seal can be rebuilt with it
export function onGlyphDrawn(fn) { glyphListeners.push(fn); }
export function faClasses(name) {
    const parts = String(name || '').trim().toLowerCase().split(/\s+/).filter(Boolean)
        .map(w => (/^fa-/.test(w) || /^fa[srb]$/.test(w) ? w : 'fa-' + w));
    if (!parts.some(w => /^fa-(solid|regular|brands)$|^fa[srb]$/.test(w))) parts.unshift('fa-solid');
    return parts.filter(w => /^[a-z0-9-]+$/.test(w)).join(' ');
}
export function faGlyph(name, color) {
    const cls = faClasses(name);
    const key = cls + '|' + color;
    if (faCache.has(key)) return faCache.get(key); // a data URL, '' (unknown icon) or null (drawing)
    faCache.set(key, null);
    (async () => {
        let url = '';
        try {
            const i = document.createElement('i');
            i.className = cls;
            i.style.cssText = 'position:absolute;left:-9999px;top:0';
            document.body.appendChild(i);
            const before = getComputedStyle(i, '::before');
            const glyph = (before.content || '').replace(/^["']|["']$/g, '');
            const family = before.fontFamily, weight = before.fontWeight || '900';
            i.remove();
            if (glyph && glyph !== 'none' && glyph !== 'normal') {
                await document.fonts.load(`${weight} 96px ${family}`, glyph);
                const c = document.createElement('canvas');
                c.width = c.height = 128;
                const g = c.getContext('2d');
                g.font = `${weight} 96px ${family}`;
                g.textAlign = 'center';
                g.textBaseline = 'middle';
                const m = g.measureText(glyph);
                const y = 64 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
                g.fillStyle = color;
                g.fillText(glyph, 64, y);
                url = c.toDataURL('image/png');
            }
        } catch (err) { console.warn('[Yggdrasil] could not draw icon', name, err); }
        faCache.set(key, url);
        for (const fn of glyphListeners) fn();
    })();
    return null;
}
export function sealMark(kind, hi, lo, letter, fa) {
    const ink = `fill="${lo}" fill-opacity=".8"`;
    const line = `fill="none" stroke="${lo}" stroke-opacity=".82" stroke-linecap="round" stroke-linejoin="round"`;
    switch (kind) {
        case 'crown': return `<g transform="translate(19.2 20.2) scale(.8)" ${ink}>${crownPaths()}</g>`;
        case 'star': return `<path d="${STAR_PATH}" ${ink}/><circle cx="32" cy="32" r="4" fill="${hi}" fill-opacity=".5"/>`;
        case 'hammer': return `<g ${ink}><path d="M19 19h26l-2.500 5.500L45 30H19l2.500-5.500z"/><path d="M29.600 30h4.800v13h-4.800z"/><circle cx="32" cy="45.500" r="2.800"/></g>`;
        case 'valknut': return `<g ${line} stroke-width="2.200"><path d="M32 18l8 13.500H24z"/><path d="M27.500 25.500l8 13.500h-16z"/><path d="M36.500 25.500l8 13.500h-16z"/></g>`;
        case 'rune': return `<g ${line} stroke-width="3.600"><path d="M32 18v28M32 32L22.500 20M32 32l9.500-12"/></g>`;
        case 'letter': {
            const ch = esc(String(letter || '').trim().slice(0, 2) || 'A');
            return `<text x="32" y="40.500" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${ch.length > 1 ? 18 : 23}" font-weight="700" ${ink}>${ch}</text>`;
        }
        case 'fa': {
            const png = faGlyph(fa || 'dragon', lo);
            return png ? `<image href="${png}" x="20" y="20" width="24" height="24" opacity=".85"/>` : '';
        }
        default: return '';
    }
}
export function sealUrl(kind, wax, letter, fa) {
    const hi = shade(wax, .32), lo = shade(wax, -.5), mid = shade(wax, -.2);
    const blob = 'M32 3c6 0 9 4 15 5s10 6 9 13 5 9 3 16-6 9-8 14-8 7-14 7-9 4-15 0-9-5-12-11-8-8-6-15 3-9 4-15 8-9 13-11 7-3 11-3z';
    const mark = sealMark(kind, hi, lo, letter, fa);
    return svgUrl(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs>` +
        `<radialGradient id="g" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="${hi}"/><stop offset=".5" stop-color="${wax}"/><stop offset="1" stop-color="${lo}"/></radialGradient></defs>` +
        `<path d="${blob}" fill="url(#g)"/>` +
        `<path d="${blob}" fill="none" stroke="${mid}" stroke-width="1.6" stroke-opacity=".7" transform="translate(32 32) scale(.8) translate(-32 -32)"/>` +
        `<circle cx="32" cy="32" r="19.500" fill="none" stroke="${lo}" stroke-opacity=".55" stroke-width="2"/>` +
        mark + `</svg>`);
}


// ------------------------------------------------------------ ornaments ---
// Filigree corner (drawn top-left, rotated for the other three), a knotwork
// band (horizontal and vertical tiles), a centred divider and a small fleuron.
// All are generated in the profile's colours, so every profile stays matched.
export function cornerSvg(c, rot) {
    return svgUrl(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><g transform="rotate(${rot} 24 24)">` +
        `<g fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round">` +
        `<path d="M3 33V3h30" stroke-width="1.8"/>` +
        `<path d="M8 24V8h16" stroke-width="1"/>` +
        `<path d="M33 3c5 0 7.500 3.500 5.500 6.500-1.700 2.500-5.500 1.500-4.800-1.200" stroke-width="1.4"/>` +
        `<path d="M3 33c0 5 3.500 7.500 6.500 5.500 2.500-1.700 1.500-5.500-1.200-4.800" stroke-width="1.4"/>` +
        `<path d="M8 8l6.500 6.500" stroke-width="1.2"/>` +
        `<path d="M24 8c3 0 4 3 2 4.500M8 24c0 3 3 4 4.500 2" stroke-width="1"/></g>` +
        `<g fill="${c}"><circle cx="3" cy="3" r="2.600"/><path d="M17 13.500l3.500 3.500-3.500 3.500-3.500-3.500z"/>` +
        `<circle cx="33" cy="3" r="1.300"/><circle cx="3" cy="33" r="1.300"/></g></g></svg>`);
}
export const corners = c => [0, 90, 180, 270].map(r => cornerSvg(c, r)); // tl, tr, br, bl

export function dividerSvg(c) {
    return svgUrl(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 16"><g fill="none" stroke="${c}" stroke-linecap="round">` +
        `<path d="M46 8c6 0 8-5 13-5M94 8c-6 0-8-5-13-5" stroke-width="1.2"/>` +
        `<path d="M46 8c6 0 8 5 13 5M94 8c-6 0-8 5-13 5" stroke-width="1.2"/></g>` +
        `<g fill="${c}"><path d="M70 1l7 7-7 7-7-7z"/><circle cx="56" cy="8" r="1.800"/><circle cx="84" cy="8" r="1.800"/>` +
        `<circle cx="40" cy="8" r="1.200"/><circle cx="100" cy="8" r="1.200"/></g></svg>`);
}

export function fleuronSvg(c) {
    return svgUrl(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><g fill="${c}">` +
        `<path d="M10 2l3.200 8L10 18l-3.200-8z"/><path d="M2 10l8-2.400 8 2.400-8 2.400z" fill-opacity=".75"/>` +
        `<circle cx="10" cy="10" r="1.600" fill-opacity=".5"/></g></svg>`);
}
