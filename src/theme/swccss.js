// 3.53/3.54: the swipe controls written out from their rows (src/settings/swc.js). Rows left on the
// style's own write nothing. In the style's own layout the number's height is kept in --lrt-sw-count, which
// also places the left arrow; a row layout (‹ 2/5 ›) lays the three out in one flex row instead
// (src/features/swipes.js moves the left arrow in beside the others).

import { SWC_DEFAULTS, PAD_DEFAULT } from '../settings/swc.js';
import { num, okColor } from '../util/sanitize.js';
import { buttonShape, BUTTON_SHAPES } from './shapes.js';
import { faFont, faContent, setIcon } from './icons.js';

const R = 'html.lrt-on:not(#lrtx):not(#lrty)';
const FAMS = ['comic', 'cyberdeck', 'aphelion', 'grimoire', 'thornfield', 'mosaic', 'journal', 'typewriter'].map(f => `.lrt-pc-layout-${f}`).join(', ');
const M = `${R} #chat .mes`;
const C = `${M} .swipes-counter`;
const A = `${M} :is(.swipe_left, .swipe_right)`;
const FILL = { none: 'transparent', tint: 'color-mix(in srgb, var(--lrt-accent) 16%, transparent)', surface: 'var(--lrt-surface-2)', accent: 'var(--lrt-accent)' };
const LINE = { line: 'var(--lrt-line-strong, var(--lrt-line))', accent: 'var(--lrt-accent)' };
const INK = { muted: 'var(--lrt-muted)', text: 'var(--lrt-text)', accent: 'var(--lrt-accent)' };
const FONT = { ui: 'var(--lrt-font-ui, inherit)', chat: 'var(--lrt-font-chat, inherit)', head: 'var(--lrt-font-head, inherit)', mono: 'var(--lrt-font-mono, ui-monospace, Consolas, monospace)' };
const RADIUS = { plain: '0', pill: '999px', box: '0', soft: 'var(--lrt-radius-sm, 6px)', round: '999px', under: '0' };
const A_RADIUS = { plain: '0', square: '0', rounded: 'var(--lrt-radius-sm, 6px)', round: '50%' };
const GLYPH = { chevron: ['\\f053', '\\f054'], angle: ['\\f104', '\\f105'], caret: ['\\f0d9', '\\f0da'], arrow: ['\\f060', '\\f061'] };
const imp = d => d.map(x => x + ' !important').join('; ');

/** A padding box ({ mode, t, r, b, l }) as [top, right, bottom, left] in px, or null for the style's own */
function pads(o) {
    const p = { ...PAD_DEFAULT, ...(o || {}) };
    if (p.mode !== 'set') return null;
    return ['t', 'r', 'b', 'l'].map(k => num(p[k], 0, 40, 0));
}
/** fill, border and colour rows shared by the arrows and the number */
function paint(d, c, k, shape, under) {
    const fill = c[k.fill] === 'custom' ? okColor(c[k.fill + 'Hex']) : FILL[c[k.fill]];
    if (fill && shape !== 'plain' && shape !== 'under') d.push('background: ' + fill, 'background-image: none');
    if (c[k.border] === 'none') d.push('border: 0');
    else if (c[k.border] !== 'own') {
        const lc = c[k.border] === 'custom' ? (okColor(c[k.border + 'Hex']) || LINE.accent) : LINE[c[k.border]];
        d.push(under ? 'border: 0' : 'border: 1px solid ' + lc);
        if (under) d.push('border-bottom: 1px solid ' + lc);
    }
    const ink = c[k.ink] === 'custom' ? okColor(c[k.ink + 'Hex']) : INK[c[k.ink]];
    if (ink) d.push('color: ' + ink, 'opacity: 1');
    else if (c[k.fill] === 'accent') d.push('color: var(--lrt-accent-ink, #000)', 'opacity: 1');
}

export function swcCss(p) {
    const c = { ...SWC_DEFAULTS, ...(p.swc || {}) }, out = [];
    const stack = ['numtop', 'numbottom'].includes(c.layout);
    const row = ['around', 'after', 'before'].includes(c.layout) || stack;

    // ---- the arrows ----
    {
        const d = [], size = num(c.aSize, 0, 48, 0), ap = pads(c.aPad);
        if (BUTTON_SHAPES.includes(c.aShape)) d.push(...buttonShape(c.aShape, c.aBorder === 'accent' ? 'var(--lrt-accent)' : undefined), 'width: auto', 'min-width: var(--lrt-sw)');
        else if (c.aShape !== 'own') {
            d.push('border-radius: ' + A_RADIUS[c.aShape]);
            if (c.aShape === 'plain') d.push('background: transparent', 'border: 0', 'box-shadow: none');
        }
        paint(d, c, { fill: 'aFill', border: 'aBorder', ink: 'aInk' }, c.aShape, false);
        if (ap) d.push(`padding: ${ap.map(n => n + 'px').join(' ')}`, 'box-sizing: content-box');
        if (d.length) out.push(`${A} { ${imp(d)}; }`);
        if (size) {
            out.push(`${M} { --lrt-sw: ${size}px; }`);
            out.push(`${A} { width: ${size}px !important; height: ${size}px !important; font-size: ${Math.round(size * .46)}px !important; }`);
        }
        const g = GLYPH[c.aGlyph];
        if (g) out.push(`${M} .swipe_left::before { content: "${g[0]}" !important; }`, `${M} .swipe_right::before { content: "${g[1]}" !important; }`);
        // 3.58: your own icon by name, from Font Awesome or one of the icon sets; the right one can be the left mirrored
        if (c.aGlyph === 'custom') {
            const mirror = c.aMirror !== false;
            const draw = (side, name, flip) => {
                const sel = `${M} .swipe_${side}::before`;
                const turn = flip ? ' transform: scaleX(-1);' : '';
                if (c.aSet === 'fa' || !c.aSet) {
                    const ch = faContent(name);
                    if (ch) out.push(`${sel} { content: ${ch} !important; ${faFont(name)} display: inline-block;${turn} -webkit-mask: none !important; mask: none !important; background: none !important; }`);
                } else {
                    const u = setIcon(c.aSet, name);
                    if (u) out.push(`${sel} { content: "" !important; display: inline-block !important; width: 1.15em !important; height: 1.15em !important; background: currentColor !important; -webkit-mask: ${u} center / contain no-repeat !important; mask: ${u} center / contain no-repeat !important;${turn} }`);
                }
            };
            draw('left', c.aLeft, false);
            draw('right', mirror ? c.aLeft : c.aRight, mirror);
        }
    }

    // ---- the number ----
    {
        const d = [], size = num(c.size, 0, 24, 0), np = pads(c.pad);
        const shaped = c.shape !== 'own';
        if (BUTTON_SHAPES.includes(c.shape)) { d.push(...buttonShape(c.shape, c.border === 'accent' ? 'var(--lrt-accent)' : undefined)); if (!row) d.push('align-self: flex-end'); }
        else if (shaped) {
            d.push('border-radius: ' + RADIUS[c.shape]);
            if (!row) d.push('align-self: ' + (c.shape === 'plain' || c.shape === 'under' ? 'stretch' : 'flex-end'));
            if (c.shape === 'plain') d.push('background: transparent', 'border: 0', 'box-shadow: none');
            if (c.shape === 'under') d.push('background: transparent', 'border: 0', 'border-bottom: 1px solid currentColor', 'box-shadow: none');
            if (c.shape === 'round') d.push('min-width: 1.6em');
        }
        paint(d, c, { fill: 'fill', border: 'border', ink: 'ink' }, c.shape, c.shape === 'under');
        if (FONT[c.font]) d.push('font-family: ' + FONT[c.font]);
        if (size) d.push(`font-size: ${size}px`);
        if (c.bold === 'bold') d.push('font-weight: 700'); else if (c.bold === 'normal') d.push('font-weight: 400');
        if (np) d.push(`padding: ${np.map(n => n + 'px').join(' ')}`);
        const long = ['spaced', 'of', 'word'].includes(c.format);
        if (np || shaped) d.push('width: auto', 'line-height: 1.2', 'display: flex', 'align-items: center', 'justify-content: center');
        if (long || shaped || np) d.push('white-space: nowrap');
        if (d.length) out.push(`${C} { ${imp(d)}; }`);
        if (!row) {
            // the height follows the size and padding; the left arrow sits above it by the same amount
            if (np || size || shaped) out.push(`${M} { --lrt-sw-count: calc(${size || 11}px * 1.2 + ${np ? np[0] + np[2] : 0}px + 2px); }`);
            // a brought-in design fits the number between its arrows: a longer, padded or shaped one sits above them
            if (long || np || (shaped && c.shape !== 'plain' && c.shape !== 'under')) {
                out.push(`${R}:is(${FAMS}) #chat .mes .swipes-counter { position: absolute !important; right: 0 !important; bottom: calc(100% + 4px) !important; width: auto !important; margin: 0 !important; }`);
            }
        }
    }

    // ---- one row: ‹ 2/5 ›, ‹ › 2/5 or 2/5 ‹ › ----
    if (row) {
        const gap = num(c.gap, 0, 24, 4);
        const B = `${M} .swipeRightBlock`;
        const at = c.side === 'left' ? 'left: var(--lrt-sw-r, 10px) !important; right: auto !important; translate: none'
            : c.side === 'center' ? 'left: 50% !important; right: auto !important; translate: -50% 0'
                : 'right: var(--lrt-sw-r, 10px) !important; left: auto !important; translate: none';
        out.push(`${B} { position: absolute !important; display: flex !important; flex-direction: row !important; flex-wrap: nowrap !important; align-items: center !important; justify-content: center !important; gap: ${gap}px !important; width: auto !important; height: auto !important; top: auto !important; bottom: var(--lrt-sw-b, 6px) !important; ${at}; margin: 0 !important; transform: none !important; }`);
        out.push(`${B} > :is(.swipe_left, .swipe_right, .swipes-counter) { position: static !important; inset: auto !important; margin: 0 !important; transform: none !important; translate: none !important; flex: none !important; align-self: center !important; }`);   // 3.85.3: all on one centre line (the right arrow sat at the foot)
        // 3.85.3: room round the whole row, arrows and number together
        const rp = pads(c.rowPad);
        if (rp) out.push(`${B} { padding: ${rp.map(n => n + 'px').join(' ')} !important; box-sizing: content-box !important; }`);
        out.push(`${B} > .swipe_left { order: 0 !important; }`);
        out.push(`${B} > .swipe_right { order: 2 !important; }`);
        out.push(`${B} > .swipes-counter { order: ${c.layout === 'around' ? 1 : c.layout === 'after' ? 3 : -1} !important; align-self: center !important; height: auto !important; min-height: 0 !important; width: auto !important; white-space: nowrap !important; }`);
        // 3.85.4: the row no longer floats over the box's bottom corner, where a long reply or the Lore used
        // chips ran under it. It is the last thing in the message, under the text and lore, pushed to the foot
        // of the box (a tall picture beside it leaves it at the bottom, not after the chips). Space round the
        // row: top from what is above, bottom from the box's bottom edge, sides from the text's edge; with none
        // set it keeps 10px above and sits at the box's own bottom space, level with the text.
        const F = `html.lrt-on:not(.lrt-pcd):not(#lrtx):not(#lrty):not(#lrtz) #chat .mes:not([is_user="true"]):is(.last_mes, body.swipeAllMessages .mes)`;
        const self = c.side === 'left' ? 'flex-start' : c.side === 'center' ? 'center' : 'flex-end';
        out.push(`${F} > .mes_block { display: flex !important; flex-direction: column !important; padding-bottom: var(--lrt-box-pb, 6px) !important; }`);
        out.push(`${F} > .mes_block > .swipeRightBlock { position: relative !important; inset: auto !important; translate: none !important; transform: none !important; align-self: ${self} !important; flex: none !important; margin: auto 0 calc(-1 * var(--lrt-box-pb, 6px)) !important; padding: ${rp ? rp.map(n => n + 'px').join(' ') : '10px 0 var(--lrt-box-pb, 6px)'} !important; box-sizing: content-box !important; }`);
        // where SillyTavern shows no swipes it only hides them; out of the corner they would still take room
        out.push(`html.lrt-on:not(.lrt-pcd):not(#lrtx):not(#lrty) body:not(.swipeAllMessages) #chat .mes:not(.last_mes) > .mes_block > .swipeRightBlock, html.lrt-on:not(.lrt-pcd):not(#lrtx):not(#lrty) #chat .mes[is_user="true"] > .mes_block > .swipeRightBlock { display: none !important; }`);
        // a hidden counter (a message with one reply) leaves no gap
        out.push(`${B} > .swipes-counter[hidden] { display: none !important; }`);
        // 3.84.9: stacked: the number on its own line, over or under the two arrows
        if (stack) {
            out.push(`${B} { flex-wrap: wrap !important; width: max-content !important; max-width: calc(var(--lrt-sw) * 2 + ${gap}px + 40px) !important; row-gap: ${Math.max(2, Math.round(gap / 2))}px !important; }`);
            out.push(`${B} > .swipes-counter { order: ${c.layout === 'numtop' ? -1 : 3} !important; flex: 0 0 100% !important; width: 100% !important; text-align: center !important; justify-content: center !important; }`);
        }
    }
    return out.join('\n');
}
