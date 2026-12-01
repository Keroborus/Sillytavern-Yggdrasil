// Colour helpers (hex in, hex/rgba out).

export function clamp01(n) { return Math.max(0, Math.min(255, Math.round(n))); }
export function parseHex(h) {
    h = String(h || '').trim().replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    if (!/^[0-9a-f]{6}$/i.test(h)) return [128, 128, 128];
    return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
}
export function shade(hex, t) { // t > 0 lightens, t < 0 darkens
    const [r, g, b] = parseHex(hex);
    const f = t >= 0 ? (c => c + (255 - c) * t) : (c => c * (1 + t));
    return '#' + [r, g, b].map(c => clamp01(f(c)).toString(16).padStart(2, '0')).join('');
}
export function mix(a, b, t) { // blend hex a toward hex b by t (0..1)
    const A = parseHex(a), B = parseHex(b);
    return '#' + A.map((c, i) => clamp01(c + (B[i] - c) * t).toString(16).padStart(2, '0')).join('');
}

// relative luminance 0..1, to pick dark or light text on a colour
export function luminance(hex) {
    const [r, g, b] = parseHex(hex).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
    return .2126 * r + .7152 * g + .0722 * b;
}
// WCAG contrast ratio between two hex colours (1..21)
export function contrast(a, b) {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + .05) / (lo + .05);
}
// The colour itself when it reads on every background given, else the same
// hue blended toward white (on dark) or black (on light) until it does.
export function readable(c, backgrounds, min = 4.5) {
    const bgs = [].concat(backgrounds);
    const ok = x => bgs.every(b => contrast(x, b) >= min);
    if (ok(c)) return c;
    const dark = bgs.reduce((s, b) => s + luminance(b), 0) / bgs.length < .4;
    const to = dark ? '#ffffff' : '#000000';
    for (let t = .05; t < 1; t += .05) { const x = mix(c, to, t); if (ok(x)) return x; }
    return to;
}
export function rgba(hex, a) { const [r, g, b] = parseHex(hex); return `rgba(${r}, ${g}, ${b}, ${a})`; }

export function hslHex(h, s, l) { // h 0..360, s and l 0..1
    const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
    return '#' + [f(0), f(8), f(4)].map(v => clamp01(v * 255).toString(16).padStart(2, '0')).join('');
}

// HSL saturation 0..1, to tell a gold from a silver
export function saturation(hex) {
    const [r, g, b] = parseHex(hex).map(v => v / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
    if (max === min) return 0;
    return (max - min) / (1 - Math.abs(2 * l - 1));
}
