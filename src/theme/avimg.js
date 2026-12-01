// 3.53: the avatar picture itself: which part shows (focus), how close (zoom) and an angle (tilt).
// Zoom uses object-view-box (Chrome, Edge, Safari 17+); elsewhere the picture shows uncropped.

import { num } from '../util/sanitize.js';

const R = 'html.lrt-on:not(#lrtx):not(#lrty)';
const IMG = `${R} #chat .mes .avatar img`;
const FY = { top: 0, upper: .25, center: .5, lower: .75, bottom: 1 };
const FX = { left: 0, center: .5, right: 1 };

export function avImageCss(p) {
    const c = p.chat || {}, out = [];
    const fy = FY[c.avFocusY], fx = FX[c.avFocusX] ?? .5;
    const zoom = num(c.avZoom, 100, 300, 100) / 100;
    if (fy !== undefined || zoom > 1) {
        const y = fy ?? .5, d = [`object-fit: cover`, `object-position: ${fx * 100}% ${y * 100}%`];
        if (zoom > 1) {
            const cut = (1 - 1 / zoom) * 100, r = v => +v.toFixed(2);
            d.push(`object-view-box: inset(${r(cut * y)}% ${r(cut * (1 - fx))}% ${r(cut * (1 - y))}% ${r(cut * fx)}%)`);
        }
        out.push(`${IMG} { ${d.map(x => x + ' !important').join('; ')}; }`);
    }
    const tilt = num(c.avTilt, -20, 20, 0);
    if (tilt) {
        const A = `${R} #chat .mes .avatar`;
        out.push(`${A} { rotate: ${tilt}deg; }`);
        if (c.avTiltAlt === 'speaker') out.push(`${R} #chat .mes[is_user="true"] .avatar { rotate: ${-tilt}deg; }`);
        else if (c.avTiltAlt === 'alternate') out.push(`${R} #chat .mes:nth-child(even of .mes) .avatar { rotate: ${-tilt}deg; }`);
    }
    // 3.57: a portrait's top: a round arch, or a pointed Gothic arch
    const PT = `${R}.lrt-cl-portrait #chat .mes .avatar`;
    if (c.ptTop === 'arch') out.push(`${PT}, ${PT} img { clip-path: inset(0 round 50% 50% 0 0 / 22% 22% 0 0) !important; border-radius: 0 !important; }`);
    else if (c.ptTop === 'gothic') out.push(`${PT}, ${PT} img { clip-path: polygon(0 100%, 0 26%, 1.5% 20.8%, 6% 15.7%, 13.4% 11%, 23.4% 6.7%, 35.7% 3%, 50% 0, 64.3% 3%, 76.6% 6.7%, 86.6% 11%, 94% 15.7%, 98.5% 20.8%, 100% 26%, 100% 100%) !important; border-radius: 0 !important; }`);
    return out.join('\n');
}
