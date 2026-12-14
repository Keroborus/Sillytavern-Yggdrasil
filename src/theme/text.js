// Message text: scene breaks (--- / *** in a message) and the dialogue,
// action and thought styles. Generated from the profile; both are optional
// and leave each look's own styling alone when switched off.

import { faClasses } from '../ornaments.js';
import { num, okColor } from '../util/sanitize.js';

const MES = 'html.lrt-on #chat .mes .mes_text';

// ------------------------------------------------------------- glyphs ---
// An ornament is either some characters (✦, ❦, ~) or a Font Awesome icon
// name ("feather", "fa-moon", "regular star"). Icons are read from Font
// Awesome's own stylesheet so the right character and font are used.
const cssString = t => '"' + [...t].map(ch => {
    const c = ch.codePointAt(0);
    return c < 0x20 || c > 0x7e || ch === '"' || ch === '\\' ? `\\${c.toString(16)} ` : ch;
}).join('') + '"';

const glyphCache = new Map();
export function glyphFor(input) {
    const raw = String(input ?? '').trim().slice(0, 40);
    if (!raw) return { content: '"✦"', font: '' };
    if (glyphCache.has(raw)) return glyphCache.get(raw);
    let out = { content: cssString(raw.slice(0, 6)), font: '' };
    if (/^[a-z0-9 -]+$/i.test(raw) && raw.length > 1) {
        const i = document.createElement('i');
        i.className = faClasses(raw);
        i.style.cssText = 'position:absolute;left:-9999px;top:0';
        document.body.appendChild(i);
        const b = getComputedStyle(i, '::before');
        const ch = (b.content || '').replace(/^["']|["']$/g, '');
        if (ch && ch !== 'none' && ch !== 'normal') {
            const fam = String(b.fontFamily || '').replace(/[^\w\s,"'-]/g, '');
            out = { content: cssString(ch), font: `font-family: ${fam} !important; font-weight: ${b.fontWeight || 900} !important;` };
        }
        i.remove();
    }
    glyphCache.set(raw, out);
    return out;
}

// ------------------------------------------------------- scene breaks ---
// 3.48: a scene break is rows: the line (none, solid, double, dashed, dotted), whether it fades at the
// ends, an ornament (none, one, three in a row) and its character, colour, thickness, width and space.
// "Theme default" is the style's own; a drawing (circuit trace, moon phases…) is a whole piece.
export const BREAK_SHAPES = { line: { line: 'solid' }, double: { line: 'double' }, fade: { line: 'solid', fade: true }, ornament: { line: 'solid', orn: 'one' }, glyphs: { line: 'none', orn: 'three' }, space: { line: 'none', orn: 'none' } };
export function breakCss(p, drawing = '') {
    const b = p.breaks || {};
    if (b.style === 'values') return dividerCss(b, `${MES} hr`, 'var(--lrt-break-look)');
    return placeCss(b, drawing) + '\n' + (drawing ? overDrawingCss(b, drawing) : '');   // 3.76: a brought-in drawing, with the rows that fit over it
}

// 3.85: where a break sits (left, centre, right) and how long it is. The drawings set "margin: 1em 0" and
// left their width to whatever the look gave an <hr> (Modern: 60%), so they sat at the left of the message.
// Every break that isn't drawn from the rows is now placed here; the length is the drawing's own unless one
// is picked. Journal's break on its own ruled page is fixed to the page's rows and margin, so it's left alone.
export const BREAK_ALIGNS = [['left', 'Left'], ['center', 'Centre'], ['right', 'Right']];
const sides = a => (a === 'left' ? ['0', 'auto'] : a === 'right' ? ['auto', '0'] : ['auto', 'auto']);
function placeCss(b, id) {
    const page = id === 'journal' ? ':not(.lrt-pc-text-journal)' : '';
    const HR = `html.lrt-on${page}:not(#lrtx):not(#lrty):not(#lrtz) :is(.mes_text, .mes_reasoning) hr`;
    const [l, r] = sides(b.align);
    const w = Number(b.dWidth) || 0;
    return `${HR} { margin-left: ${l} !important; margin-right: ${r} !important; text-align: ${b.align === 'left' || b.align === 'right' ? b.align : 'center'} !important;${w ? ` width: ${num(w, 10, 100, 100)}% !important; max-width: 100% !important;` : ''} }`;
}

// 3.76: a brought-in style's drawing keeps its shape; its width, the space around it and (where the drawing
// takes one colour) its colour can be changed. 0 or empty is the drawing's own.
// How each drawing takes a colour: a variable or property on the hr. Drawings in fixed colours take none.
const DRAWING_COLOUR = {
    comic: c => `--ht-ink: ${c} !important;`,
    typewriter: c => `color: ${c} !important;`,
    aphelion: c => `--aph-holo-beam: linear-gradient(90deg, transparent, ${c} 50%, transparent) !important; --aph-holo-glow: color-mix(in srgb, ${c} 30%, transparent) !important;`,
    cyberdeck: c => `--deck-primary: ${c} !important; --deck-edge-voice: ${c} !important;`,
    journal: c => `--journal-primary-ink: ${c} !important;`,
};
// Journal's break sits on the page's ruled rows: its width and space are the rows'
const DRAWING_FIXED_SIZE = ['journal'];
export const drawingTakesColour = id => !!DRAWING_COLOUR[id];
export const drawingTakesSize = id => !DRAWING_FIXED_SIZE.includes(id);
function overDrawingCss(b, id) {
    const HR = 'html.lrt-on:not(#lrtx):not(#lrty):not(#lrtz) :is(.mes_text, .mes_reasoning) hr';
    const d = [];
    const sp = Number(b.dSpace) || 0, c = okColor(b.dColor);
    if (drawingTakesSize(id) && sp) d.push(`margin-top: ${num(sp, .2, 4, 1)}em !important; margin-bottom: ${num(sp, .2, 4, 1)}em !important;`);
    if (c && DRAWING_COLOUR[id]) d.push(DRAWING_COLOUR[id](c));
    return d.length ? `${HR} { ${d.join(' ')} }` : '';
}

/** A divider drawn from the rows, for any <hr> (fallback: the colour when none is chosen) */
export function dividerCss(b, hr, fallback) {
    const c = okColor(b.color) || fallback;
    const w = num(b.width, 10, 100, 60), sp = num(b.space, 0, 4, 1.4), t = num(b.thick, 1, 6, 1), sz = num(b.size, .6, 3, 1);
    const line = ['solid', 'double', 'dashed', 'dotted', 'steps', 'ticks', 'taper'].includes(b.line) ? b.line : 'none';
    const orn = ['one', 'three', 'dots'].includes(b.orn) ? b.orn : 'none';
    const g = glyphFor(b.glyph);
    const lineH = line === 'double' ? t * 2 + 3 : line === 'steps' ? t * 3 + 6 : line === 'ticks' ? t + 6 : line === 'taper' ? t + 2 : t;
    const tall = orn !== 'none' ? `max(${lineH}px, ${sz * 1.2}em)` : `${lineH}px`;
    const out = [`${hr} { display: block !important; position: relative !important; overflow: visible !important; box-sizing: border-box !important; width: ${w}% !important; height: ${line === 'none' && orn === 'none' ? '0' : tall} !important; margin: ${line === 'none' && orn === 'none' ? sp * 1.5 : sp}em ${sides(b.align)[1]} ${line === 'none' && orn === 'none' ? sp * 1.5 : sp}em ${sides(b.align)[0]} !important; padding: 0 !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; opacity: 1 !important; color: ${c} !important; background: none !important; }`,
        `${hr}::before, ${hr}::after { content: none !important; }`];
    if (line !== 'none') {
        const seg = { solid: c, dashed: `repeating-linear-gradient(90deg, ${c} 0 ${t * 4}px, transparent ${t * 4}px ${t * 7}px)`, dotted: `repeating-linear-gradient(90deg, ${c} 0 ${t}px, transparent ${t}px ${t * 3}px)` };
        const L = (pos, wd, h = t) => `linear-gradient(${c}, ${c}) ${pos} / ${wd} ${h}px no-repeat`;
        const fill = line === 'double' ? `${L('top', '100%')}, ${L('bottom', '100%')}`
            // 3.56: three lines, each shorter, like Art Deco trim
            : line === 'steps' ? `${L('center top', '100%')}, ${L('center', '66%')}, ${L('center bottom', '33%')}`
            // a line with small ticks along it and heavier ends, like a HUD gauge
            : line === 'ticks' ? `${L('center', '100%')}, ${L('left center', '16px', t + 4)}, ${L('right center', '16px', t + 4)}, repeating-linear-gradient(90deg, ${c} 0 1px, transparent 1px 12px) center / 100% ${t + 6}px no-repeat`
            // thick in the middle, thin to points at the ends
            : line === 'taper' ? `linear-gradient(90deg, transparent, ${c} 50%, transparent) center / 100% ${t}px no-repeat, linear-gradient(90deg, transparent 20%, ${c} 50%, transparent 80%) center / 100% ${t + 2}px no-repeat`
            : line === 'solid' ? c : seg[line];
        // the fade and the gap for the ornament are masks, so they work with every line
        const masks = [];
        if (b.fade) masks.push('linear-gradient(90deg, transparent, #000 25%, #000 75%, transparent)');
        if (orn !== 'none') { const gap = orn === 'three' ? sz * 3.2 + .6 : orn === 'dots' ? sz * 2.1 + .5 : sz * .9 + .5; masks.push(`linear-gradient(90deg, #000 calc(50% - ${gap}em), transparent calc(50% - ${gap}em), transparent calc(50% + ${gap}em), #000 calc(50% + ${gap}em))`); }
        const mask = masks.length ? `-webkit-mask: ${masks.join(', ')}; mask: ${masks.join(', ')}; ${masks.length > 1 ? '-webkit-mask-composite: source-in; mask-composite: intersect;' : ''}` : '';
        out.push(`${hr}::before { content: "" !important; display: block !important; opacity: 1 !important; position: absolute !important; left: 0 !important; right: 0 !important; top: 50% !important; height: ${lineH}px !important; transform: translateY(-50%) !important; background: ${fill} !important; ${mask} }`);
    }
    if (orn !== 'none') {
        const content = orn === 'three' ? g.content.replace(/^"(.*)"$/, '"$1   $1   $1"') : orn === 'dots' ? g.content.replace(/^"(.*)"$/, '"·  ·  $1  ·  ·"') : g.content;
        out.push(`${hr}::after { content: ${content} !important; display: block !important; position: absolute !important; left: 50% !important; top: 50% !important; transform: translate(-50%, -52%) !important; ${g.font} font-size: ${sz}em !important; line-height: 1 !important; white-space: pre !important; color: ${c} !important; ${orn === 'three' ? 'letter-spacing: .15em !important;' : ''} }`);
    }
    return out.join('\n');
}

// ------------------------------------------- dialogue, actions, thoughts ---
const THOUGHT_SEL = {
    code: `${MES} :not(pre) > code`,
    strong: `${MES} strong`,
    del: `${MES} :is(del, s)`,
};
const mark = (kind, colour) => {
    if (kind === 'tint') return `background: color-mix(in srgb, ${colour} 14%, transparent) !important; border-radius: 3px !important; padding: 0 .15em !important; -webkit-box-decoration-break: clone; box-decoration-break: clone;`;
    if (kind === 'underline') return `text-decoration: underline 1px color-mix(in srgb, ${colour} 55%, transparent) !important; text-underline-offset: .22em !important;`;
    if (kind === 'pill') return `background: color-mix(in srgb, ${colour} 16%, transparent) !important; border-radius: 999px !important; padding: .05em .5em !important; -webkit-box-decoration-break: clone; box-decoration-break: clone;`;
    return '';
};

export function speechCss(p) {
    const s = p.speech || {};
    if (!s.on) return '';
    const out = [];
    // dialogue: SillyTavern wraps "…" in <q>
    const qColour = 'var(--SmartThemeQuoteColor)';   // 3.21: its colour is the palette's Dialogue
    out.push(`${MES} q { font-weight: ${s.qBold ? 700 : 'inherit'} !important; font-style: ${s.qItalic ? 'italic' : 'inherit'} !important; ${mark(s.qMark, qColour)} }`);
    // actions: *…* becomes <em>
    out.push(`${MES} :is(em, i):not(q *) { font-style: ${s.aItalic ? 'italic' : 'normal'} !important; ${s.aDim ? 'opacity: .8;' : ''} }`);
    // thoughts: whichever markup you use for them
    const sel = THOUGHT_SEL[s.tSource];
    if (sel) {
        const tc = okColor(s.tColor);
        const tColour = tc || 'var(--lrt-em, currentColor)';
        out.push(`${sel} { font-family: inherit !important; font-size: inherit !important; font-weight: inherit !important; font-style: ${s.tItalic ? 'italic' : 'normal'} !important; text-decoration: none !important; color: ${tc || 'inherit'} !important; background: none !important; border: 0 !important; padding: 0 !important; ${mark(s.tMark, tColour)} }`);
    }
    return out.join('\n');
}
