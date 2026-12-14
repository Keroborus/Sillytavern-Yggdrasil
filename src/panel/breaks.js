// 3.84.7: the Scene breaks gallery. The list was every look and brought-in style, read from the Design
// select, and most of the looks have no break of their own (they fell back to a faint plain line, so
// "most turn empty when you select them"), while the cards all showed the same ✦. Now it's the breaks
// that exist: simple ones made from the rows, the looks' own row sets, the four looks that draw one,
// and the brought-in drawings. Each card shows the break as it will be drawn: the rows' cards use the
// same CSS as the chat (dividerCss), and the drawn ones use their own sheet's rules, scoped to the card.

import { DEFAULT_PROFILES } from '../settings/defaults.js';
import { dividerCss } from '../theme/text.js';
import { assetUrl } from '../util/fresh.js';

const V = o => ({ style: 'values', line: 'solid', fade: false, orn: 'none', glyph: '✦', color: '', width: 60, space: 1.4, thick: 1, size: 1, ...o });
const fromLook = id => V(DEFAULT_PROFILES[id]?.breaks || {});
// [id, name, what it looks like, the breaks it sets]
export const BREAKS = [
    ['look', "Theme's own", "Whatever this theme's look draws", { style: 'look' }],
    ['v-line', 'Single line', 'A plain thin line', V({})],
    ['v-double', 'Double line', 'Two thin lines', V({ line: 'double' })],
    ['v-fade', 'Fading line', 'A line that fades out at both ends', V({ fade: true, width: 80 })],
    ['v-orn', 'Line with a star', 'A line broken by a ✦ in the middle', V({ orn: 'one' })],
    ['v-three', 'Three stars', 'Three ✦ and no line', V({ line: 'none', orn: 'three' })],
    ['v-space', 'Blank space', 'Just a gap between the scenes', V({ line: 'none', orn: 'none' })],
    ['cathedral', 'Tapered crosses', 'A line thick in the middle, with ✠ and dots', fromLook('cathedral')],
    ['stream', 'Tick gauge', 'A long line with small ticks and heavy ends', fromLook('stream')],
    ['arcade', 'Pixel hearts', 'A thick dotted line with three ♥', fromLook('arcade')],
    ['artdeco', 'Deco steps', 'Three stacked lines, each shorter, with a ◆', fromLook('artdeco')],
    ['tome', 'Tapered diamond', 'A line thick in the middle with a ◆', fromLook('tome')],
    ['amber', 'Signal blocks', 'Three bars of colour between fading lines', { style: 'amber' }],
    ['quest', 'Firefly', 'A glowing dot between two fading lines', { style: 'quest' }],
    ['mystic', 'Rune sigil', 'A rune circle between two fading lines', { style: 'mystic' }],
    ['tva', 'Hatched gauge', 'A hatched block between two lines', { style: 'tva' }],
    ['comic', 'Dotted rule', 'A row of halftone dots', { style: 'comic' }],
    ['cyberdeck', 'Circuit trace', 'A circuit line with little components in the middle', { style: 'cyberdeck' }],
    ['aphelion', 'Orbit', 'A thin beam of light', { style: 'aphelion' }],
    ['grimoire', 'Moon phases', 'The moon waxing and waning along a line', { style: 'grimoire' }],
    ['thornfield', 'Rose on a stem', 'A rose on a thorny stem', { style: 'thornfield' }],
    ['mosaic', 'Quatrefoil', 'A stained-glass flower between two lines', { style: 'mosaic' }],
    ['journal', 'Pen squiggle', 'A hand-drawn wave of ink', { style: 'journal' }],
    ['typewriter', 'Typed #', 'A typed # in the middle', { style: 'typewriter' }],
];
const DRAWN_LOOKS = ['amber', 'quest', 'mystic', 'tva'];
const PORTS = ['comic', 'cyberdeck', 'aphelion', 'grimoire', 'thornfield', 'mosaic', 'journal', 'typewriter'];
const SAME = ['line', 'fade', 'orn'];

/** The card in use for a theme's breaks ('' when its rows match none) */
export function breakOf(p) {
    const b = p.breaks || {};
    if (!b.style || b.style === 'look') return 'look';
    if (b.style !== 'values') return BREAKS.some(([id]) => id === b.style) ? b.style : '';
    const hit = BREAKS.find(([, , , v]) => v.style === 'values' && SAME.every(k => String(v[k]) === String(b[k] ?? V({})[k])) && (v.orn === 'none' || v.glyph === b.glyph));
    return hit?.[0] || '';
}
export function setBreak(p, id) {
    const e = BREAKS.find(([k]) => k === id);
    if (!e) return;
    p.breaks = { ...(p.breaks || {}), ...structuredClone(e[3]) };
}
export const breakName = id => BREAKS.find(([k]) => k === id)?.[1] || 'Your own rows';

// the cards' CSS: the rows' breaks from dividerCss, the drawn ones from their sheets, scoped to the card
const SCOPE = id => `.lrt-brk-th[data-b="${id}"]`;
let built = false;
export function ensureBreakThumbCss() {
    if (built) return;
    built = true;
    const css = BREAKS.filter(([, , , v]) => v.style === 'values').map(([id, , , v]) => dividerCss(v, `${SCOPE(id)} hr`, 'var(--lrt-accent)'));
    const style = document.createElement('style');
    style.id = 'lrt-brk-th-css';
    style.textContent = css.join('\n');
    document.head.append(style);
    const rules = (text, test, rewrite) => {
        const out = [];
        for (const m of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) { const sel = m[1].trim(); if (test(sel)) out.push(`${rewrite(sel)} { ${m[2]} }`); }
        return out.join('\n');
    };
    const vars = (text, sel) => { const m = text.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\{([^{}]*)\\}')); return m ? (m[1].match(/--[\w-]+\s*:(?:url\("[^"]*"\)|[^;])+;/g) || []).join(' ') : ''; };
    const add = text => { style.textContent += '\n' + text; };
    for (const id of PORTS) fetch(assetUrl(`css/pieces/hr/${id}.css`)).then(r => r.ok ? r.text() : '').then(t => add(rules(t.replace(/\/\*[\s\S]*?\*\//g, ''),
        s => s.includes(`lrt-pc-hr-${id}`) && !s.includes('mes_reasoning hr') && !s.includes('lrt-pc-text-'),
        s => s === `html.lrt-pc-hr-${id}` ? SCOPE(id) : s.replace(new RegExp(`html\\.lrt-pc-hr-${id}(?::not\\(#lrtx\\))*\\s*(?::is\\(\\.mes_text, \\.mes_reasoning\\)\\s*)?hr`, 'g'), `${SCOPE(id)} hr`)))).catch(() => {});
    for (const id of DRAWN_LOOKS) fetch(assetUrl(`css/looks/${id}.css`)).then(r => r.ok ? r.text() : '').then(t => {
        t = t.replace(/\/\*[\s\S]*?\*\//g, '');
        add(`${SCOPE(id)} { ${vars(t, `html.lrt-fin-chrome-${id}`)} }`);
        add(rules(t, s => s.includes(`lrt-fin-hr-${id}`), s => s.replace(new RegExp(`html\\.lrt-fin-hr-${id}[^\\s]*\\s+#chat\\s+\\.mes_text\\s+hr`, 'g'), `${SCOPE(id)} hr`)));
    }).catch(() => {});
}
export const breakThumb = id => `<span class="lrt-brk-th" data-b="${id}">${id === 'look' ? '<i class="lrt-brk-own">this theme\'s</i>' : '<hr>'}</span>`;
