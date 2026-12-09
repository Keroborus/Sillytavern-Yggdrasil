// 3.55: the name as a tab on the box's edge, ornaments in the box's corners, and the avatar over the
// box's edge (chat.avPlace edge / corner). Values in p.onbox (src/settings/onbox.js).
// Every ornament is drawn here as an original line drawing (top-left corner; the others are the same
// drawing turned), used as a mask over the chosen colour.

import { ONBOX_DEFAULTS } from '../settings/onbox.js';
import { num, okColor } from '../util/sanitize.js';

const R = 'html.lrt-on:not(#lrtx):not(#lrty)';
const TAB = `${R} #chat .mes .ch_name .name_text`;

// the corner drawings, 40×40, the corner at the top left
const ORN = {
    deco: `<path d='M1.5 38.5V1.5H38.5M7 31V7H31M12.5 22V12.5H22' stroke-width='1.6'/><path d='M17.5 14l3.5 3.5-3.5 3.5-3.5-3.5z' fill='black' stroke='none'/>`,
    gothic: `<path d='M5 38V5H38' stroke-width='1.4'/><path d='M10 24Q10 10 24 10' stroke-width='1'/><path d='M5 .8L9.2 5 5 9.2.8 5z' fill='black' stroke='none'/><path d='M5 34.5l2 2.5-2 2.5-2-2.5zM34.5 5l2.5-2 2.5 2-2.5 2z' fill='black' stroke='none'/>`,
    hud: `<path d='M2 18V2H18' stroke-width='3'/><path d='M2 24V31M24 2H31' stroke-width='1.4'/><rect x='7' y='7' width='3.5' height='3.5' fill='black' stroke='none'/>`,
    vine: `<path d='M4 38V13Q4 4 13 4H38' stroke-width='1.3'/><path d='M4 14Q4 22 12 22Q17 22 17 17Q17 13 13 13Q10.5 13 10.5 15.5' stroke-width='1.2'/><path d='M14 4Q22 4 22 12Q22 17 17 17' stroke-width='1.2'/>`,
    dot: `<path d='M4 35V4H35' stroke-width='1.2'/><path d='M4 .5L7.5 4 4 7.5.5 4z' fill='black' stroke='none'/><circle cx='4' cy='13' r='1.5' fill='black' stroke='none'/><circle cx='13' cy='4' r='1.5' fill='black' stroke='none'/><circle cx='4' cy='21' r='1' fill='black' stroke='none'/><circle cx='21' cy='4' r='1' fill='black' stroke='none'/>`,
};
const svg = (body, turn) => `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40' fill='none' stroke='black' stroke-linecap='square'><g transform='rotate(${turn} 20 20)'>${body}</g></svg>`)}")`;
const LINE = { line: 'var(--lrt-line-strong, var(--lrt-line))', accent: 'var(--lrt-accent)' };
const ORN_C = { accent: 'var(--lrt-accent)', text: 'var(--lrt-text)', line: 'var(--lrt-line-strong, var(--lrt-line))', speaker: 'var(--lrt-speaker, var(--lrt-accent))' };

export function onboxCss(p) {
    const o = { ...ONBOX_DEFAULTS, ...(p.onbox || {}) }, out = [];

    // ---- the name as a tab ----
    if (o.tab === 'edge' || o.tab === 'above') {
        const above = o.tab === 'above';
        const fill = o.tabFill === 'custom' ? (okColor(o.tabFillHex) || 'var(--lrt-surface-2)')
            : { box: 'var(--lrt-tab-bg, var(--lrt-bubble-char, var(--lrt-surface)))', surface: 'var(--lrt-surface-2)', tint: 'color-mix(in srgb, var(--lrt-accent) 18%, var(--lrt-surface))', accent: 'var(--lrt-accent)' }[o.tabFill];
        const line = o.tabBorder === 'none' ? '' : o.tabBorder === 'custom' ? (okColor(o.tabBorderHex) || LINE.accent) : LINE[o.tabBorder] || LINE.line;
        const ink = o.tabInk === 'custom' ? okColor(o.tabInkHex) : { text: 'var(--lrt-text)', accent: 'var(--lrt-accent)', dark: 'var(--lrt-accent-ink, #111)' }[o.tabInk];
        const pad = num(o.tabPad, 0, 30, 10);
        const shape = {
            pill: 'border-radius: 999px', box: 'border-radius: 0', rounded: 'border-radius: var(--lrt-radius-sm, 6px)',
            plaque: `border-radius: 0; clip-path: polygon(0 50%, .7em 0, calc(100% - .7em) 0, 100% 50%, calc(100% - .7em) 100%, .7em 100%); padding-inline: calc(${pad}px + .5em) !important`,
            slant: `border-radius: 0; clip-path: polygon(.5em 0, 100% 0, calc(100% - .5em) 100%, 0 100%); padding-inline: calc(${pad}px + .35em) !important`,
        }[o.tabShape] || 'border-radius: 999px';
        const at = { start: 'left: calc(var(--lrt-tab-dx, 0px) + 14px); right: auto', center: 'left: calc(var(--lrt-tab-dx, 0px) + var(--lrt-tab-w, 100%) / 2); right: auto', end: 'right: calc(var(--lrt-tab-dxr, 0px) + 14px); left: auto' };
        const side = o.tabSide === 'speaker' ? 'start' : o.tabSide in at ? o.tabSide : 'start';
        const tx = side === 'center' ? '-50%' : '0';
        // the border goes round the whole tab on the edge; above the box it is open at the foot
        const bd = line ? (above ? `border: 1px solid ${line}; border-bottom: 0` : `border: 1px solid ${line}`) : 'border: 0';
        const rad = above && o.tabShape !== 'plaque' && o.tabShape !== 'slant' ? '; border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important' : '';
        out.push(`${TAB} { position: absolute !important; top: var(--lrt-tab-dy, 0px) !important; ${at[side]} !important; translate: ${tx} ${above ? '-100%' : '-50%'} !important; z-index: 4 !important; margin: 0 !important; padding: .18em ${pad}px !important; background: ${fill} !important; ${bd} !important; ${shape} !important${rad}; white-space: nowrap !important; max-width: 70% !important; overflow: hidden !important; text-overflow: ellipsis !important; line-height: 1.35 !important; box-shadow: var(--lrt-shadow-sm, none);${ink ? ` color: ${ink} !important; -webkit-text-fill-color: ${ink} !important;` : ''} }`);
        // a gilded name drawn through its letters (Grimoire, Aphelion) takes its gilt as a plain colour on a tab
        out.push(`${TAB} { -webkit-background-clip: border-box !important; background-clip: border-box !important; animation: none !important; }`);
        if (!ink) out.push(`${R}:is(.lrt-pc-names-grimoire, .lrt-pc-names-aphelion) #chat .mes .ch_name .name_text { color: var(--grim-gilt, var(--aph-foreground, var(--lrt-accent))) !important; -webkit-text-fill-color: currentColor !important; }`);
        // Cyberdeck cuts its box's corners: open the top so the tab can stand above it
        out.push(`${R}.lrt-pc-layout-cyberdeck #chat .mes:not([is_user="true"]) { clip-path: polygon(-600px -4em, 100% -4em, 100% calc(100% - var(--deck-cut)), calc(100% - var(--deck-cut)) 100%, -600px 100%) !important; }`);
        out.push(`${R}.lrt-pc-layout-cyberdeck #chat .mes[is_user="true"] { clip-path: polygon(0 -4em, calc(100% + 600px) -4em, calc(100% + 600px) 100%, var(--deck-cut) 100%, 0 calc(100% - var(--deck-cut))) !important; }`);
        // the fleurons and underline drawn round a name don't suit a tab
        out.push(`${TAB}::before, ${TAB}::after { display: none !important; }`);
        if (o.tabSide === 'speaker') out.push(`${R}.lrt-cl-right #chat .mes[is_user="true"] .ch_name .name_text { right: calc(var(--lrt-tab-dxr, 0px) + 14px) !important; left: auto !important; }`);
        // your messages take your bubble's colour
        if (o.tabFill === 'box') out.push(`${R} #chat .mes[is_user="true"] { --lrt-tab-bg: var(--lrt-bubble-user, var(--lrt-surface)); }`);
        // the box must let the tab stand out over its edge
        out.push(`${R} #chat .mes > .mes_block, ${R}.lrt-famlay #chat .mes { overflow: visible !important; }`);
        // clear of a picture laid half over the box
        out.push(`${R}.lrt-avover:not(.lrt-famlay) #chat .mes .ch_name .name_text { margin-left: calc(var(--lrt-out-w, var(--lrt-avatar, 48px)) * .5) !important; }`);
        // room above each box for the tab
        out.push(`${R} #chat .mes { margin-top: ${above ? '1.7em' : '1em'} !important; }`);
        if (above) out.push(`${R} #chat .mes .mes_block { border-top-left-radius: 0; }`);
    }

    // ---- ornaments in the corners ----
    if (ORN[o.orn]) {
        const b = ORN[o.orn], s = num(o.ornSize, 12, 80, 26), i = num(o.ornInset, -10, 30, 6), a = num(o.ornAlpha, 10, 100, 90);
        const c = o.ornColor === 'custom' ? (okColor(o.ornHex) || ORN_C.accent) : ORN_C[o.ornColor] || ORN_C.accent;
        const m = [svg(b, 0), svg(b, 90), svg(b, 180), svg(b, 270)];
        out.push(`${R} { --lrt-orn-tl: ${m[0]}; --lrt-orn-tr: ${m[1]}; --lrt-orn-br: ${m[2]}; --lrt-orn-bl: ${m[3]}; }`);
        out.push(`${R}:not(.lrt-famlay) #chat .mes > .mes_block, ${R}.lrt-famlay #chat .mes { isolation: isolate; }`);
        out.push(`${R} #chat .mes .lrt-orn { display: block; position: absolute; inset: ${i}px; z-index: -1; pointer-events: none; opacity: ${a / 100}; background: ${c};
  -webkit-mask: var(--lrt-orn-tl) left top / ${s}px ${s}px no-repeat, var(--lrt-orn-tr) right top / ${s}px ${s}px no-repeat, var(--lrt-orn-br) right bottom / ${s}px ${s}px no-repeat, var(--lrt-orn-bl) left bottom / ${s}px ${s}px no-repeat;
  mask: var(--lrt-orn-tl) left top / ${s}px ${s}px no-repeat, var(--lrt-orn-tr) right top / ${s}px ${s}px no-repeat, var(--lrt-orn-br) right bottom / ${s}px ${s}px no-repeat, var(--lrt-orn-bl) left bottom / ${s}px ${s}px no-repeat; }`);
        // 3.84.9: on the portrait card too (it rested them), round the card's text side
        out.push(`${R}.lrt-pcd:not(.lrt-pcd-flat) #chat > .mes > .mes_block { position: relative !important; isolation: isolate; }`);
        out.push(`${R}.lrt-pcd:not(.lrt-pcd-flat) #chat > .mes > .mes_block > .lrt-orn, ${R}.lrt-pcd:not(.lrt-pcd-flat) #chat > .mes > .lrt-orn { display: block !important; }`);
    }

    // ---- 3.56: the box's shape ----
    // The box is cut with clip-path (ticket: a mask); the region above its top is left open so a name tab can
    // stand over the edge. Its outline is drawn by src/features/boxdeco.js as an SVG the size of the box.
    if (['banner', 'chamfer', 'notch', 'ticket', 'pixel', 'deco'].includes(o.shape)) {
        const D = num(o.shapeDepth, 4, 60, 18);
        const BOX = `${R}:not(.lrt-famlay) #chat .mes > .mes_block, ${R}.lrt-famlay #chat .mes`;
        const clip = {
            banner: `polygon(0 -4em, 100% -4em, calc(100% - ${D}px) 0, 100% 50%, calc(100% - ${D}px) 100%, ${D}px 100%, 0 50%, ${D}px 0)`,
            chamfer: `polygon(0 -4em, 100% -4em, calc(100% - ${D}px) 0, 100% ${D}px, 100% calc(100% - ${D}px), calc(100% - ${D}px) 100%, ${D}px 100%, 0 calc(100% - ${D}px), 0 ${D}px, ${D}px 0)`,
            // 3.59: two pixel steps at each corner (each half the depth), and Deco's square notches
            pixel: `polygon(0 -4em, 100% -4em, calc(100% - ${D}px) 0, calc(100% - ${D}px) ${D / 2}px, calc(100% - ${D / 2}px) ${D / 2}px, calc(100% - ${D / 2}px) ${D}px, 100% ${D}px, 100% calc(100% - ${D}px), calc(100% - ${D / 2}px) calc(100% - ${D}px), calc(100% - ${D / 2}px) calc(100% - ${D / 2}px), calc(100% - ${D}px) calc(100% - ${D / 2}px), calc(100% - ${D}px) 100%, ${D}px 100%, ${D}px calc(100% - ${D / 2}px), ${D / 2}px calc(100% - ${D / 2}px), ${D / 2}px calc(100% - ${D}px), 0 calc(100% - ${D}px), 0 ${D}px, ${D / 2}px ${D}px, ${D / 2}px ${D / 2}px, ${D}px ${D / 2}px, ${D}px 0)`,
            deco: `polygon(0 -4em, 100% -4em, calc(100% - ${D}px) 0, calc(100% - ${D}px) ${D}px, 100% ${D}px, 100% calc(100% - ${D}px), calc(100% - ${D}px) calc(100% - ${D}px), calc(100% - ${D}px) 100%, ${D}px 100%, ${D}px calc(100% - ${D}px), 0 calc(100% - ${D}px), 0 ${D}px, ${D}px ${D}px, ${D}px 0)`,
            notch: `polygon(0 -4em, 40% -4em, 40% 0, calc(40% + 6px) 6px, calc(40% + 84px) 6px, calc(40% + 90px) 0, calc(40% + 90px) -4em, 100% -4em, 100% calc(100% - ${D}px), calc(100% - ${D}px) 100%, 0 100%, 0 ${D}px, ${D}px 0)`,
        }[o.shape];
        const d = [`border-color: transparent`, `border-image: none`, `box-shadow: none`, `outline: 0`, `overflow: visible`];
        if (clip) d.push(`clip-path: ${clip}`);
        else d.push(`-webkit-mask: radial-gradient(circle at 0 50%, transparent 10px, #000 10.5px) left / 51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent 10px, #000 10.5px) right / 51% 100% no-repeat`, `mask: radial-gradient(circle at 0 50%, transparent 10px, #000 10.5px) left / 51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent 10px, #000 10.5px) right / 51% 100% no-repeat`);
        // room so the text clears the points and notches
        if (o.shape === 'banner') d.push(`padding-left: ${D + 12}px`, `padding-right: ${D + 12}px`);
        if (o.shape === 'ticket') d.push('padding-left: 24px', 'padding-right: 24px');
        out.push(`${BOX} { ${d.map(x => x + ' !important').join('; ')}; isolation: isolate; }`);
        out.push(`${BOX} > .lrt-shape { display: block; }`);
        const sc = o.shapeColor === 'custom' ? (okColor(o.shapeHex) || ORN_C.accent) : ORN_C[o.shapeColor] || ORN_C.accent;
        out.push(`${R} #chat .mes .lrt-shape { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none; overflow: visible; color: ${sc};${o.shapeGlow ? ` filter: drop-shadow(0 0 3px ${sc}) drop-shadow(0 0 6px color-mix(in srgb, ${sc} 50%, transparent));` : ''} }`);
    }

    // ---- the avatar over the box's edge ----
    const place = p.chat?.avPlace;
    if (place === 'edge' || place === 'corner') {
        const W = 'var(--lrt-out-w, var(--lrt-avatar, 48px))';
        const up = place === 'corner' ? `calc(${W} * -.4)` : '0px';
        // Yggdrasil's own boxes sit beside the picture: pull the box under the picture's far half
        out.push(`${R}:not(.lrt-famlay) #chat .mes:not([is_user="true"]) > .mesAvatarWrapper, ${R}:not(.lrt-famlay):not(.lrt-cl-right) #chat .mes[is_user="true"] > .mesAvatarWrapper { margin-right: calc(${W} * -.5) !important; margin-top: ${up} !important; position: relative; z-index: 4; }`);
        out.push(`${R}:not(.lrt-famlay) #chat .mes:not([is_user="true"]) > .mes_block, ${R}:not(.lrt-famlay):not(.lrt-cl-right) #chat .mes[is_user="true"] > .mes_block { padding-left: calc(${W} * .5 + 12px) !important; }`);
        out.push(`${R}.lrt-cl-right:not(.lrt-famlay) #chat .mes[is_user="true"] > .mesAvatarWrapper { margin-left: calc(${W} * -.5) !important; margin-top: ${up} !important; position: relative; z-index: 4; }`);
        out.push(`${R}.lrt-cl-right:not(.lrt-famlay) #chat .mes[is_user="true"] > .mes_block { padding-right: calc(${W} * .5 + 12px) !important; }`);
        // a brought-in style's box is the whole message: the picture moves out (as Outside) and back half over it
        out.push(`${R}.lrt-famlay.lrt-avout { --lrt-out-g: calc(${W} * -.5); }`);
        out.push(`${R}.lrt-famlay.lrt-avout #chat .mes .mesAvatarWrapper { z-index: 4; margin-top: ${up} !important; }`);
        out.push(`${R}.lrt-famlay.lrt-avout:not(.lrt-cl-right):not(.lrt-avout-ur) #chat .mes, ${R}.lrt-famlay.lrt-avout:is(.lrt-cl-right, .lrt-avout-ur) #chat .mes:not([is_user="true"]) { padding-left: calc(${W} * .5 + 10px) !important; }`);
        out.push(`${R}.lrt-famlay.lrt-avout:is(.lrt-cl-right, .lrt-avout-ur) #chat .mes[is_user="true"] { padding-right: calc(${W} * .5 + 10px) !important; }`);
        if (place === 'corner') out.push(`${R} #chat .mes { margin-top: max(1em, calc(${W} * .45)) !important; }`);
    }
    return out.join('\n');
}
