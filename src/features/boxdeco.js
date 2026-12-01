// 3.55: what sits on each message box.
// - Corner ornaments: an empty layer (.lrt-orn) in each box, drawn by src/theme/onboxcss.js.
// - The name as a tab: the name is placed against the box it sits in (Yggdrasil's own box is .mes_block,
//   a brought-in style's box is the whole .mes); where the box is not the name's positioned parent, each
//   message gets --lrt-tab-dy/dx/dxr/w, measured once as it is drawn.
// Only the messages as they are drawn are touched, so streaming text costs nothing.

import { ctx } from '../st.js';

let orn = false, tab = false, later = 0, later2 = 0;
// 3.56: the box's shape and its outline (an SVG the size of the box, redrawn when the box resizes)
let shape = null;   // { kind, depth, line, width } or null
const NS = 'http://www.w3.org/2000/svg';
const sizes = new ResizeObserver(list => { for (const e of list) drawShape(e.target); });

/** The outline of a shape inside (x0, y0)-(x1, y1), as SVG path data */
function outline(kind, x0, y0, x1, y1, D, H) {
    const cy = (y0 + y1) / 2, k = (y1 - y0) / H;
    if (kind === 'banner') { const d = D * k; return `M${x0 + d} ${y0}H${x1 - d}L${x1} ${cy}L${x1 - d} ${y1}H${x0 + d}L${x0} ${cy}Z`; }
    if (kind === 'chamfer') return `M${x0 + D} ${y0}H${x1 - D}L${x1} ${y0 + D}V${y1 - D}L${x1 - D} ${y1}H${x0 + D}L${x0} ${y1 - D}V${y0 + D}Z`;
    if (kind === 'notch') { const n1 = (x0 + x1) * .4, i = y0; return `M${x0 + D} ${i}H${n1}L${n1 + 6} ${i + 6}H${n1 + 84}L${n1 + 90} ${i}H${x1}V${y1 - D}L${x1 - D} ${y1}H${x0}V${y0 + D}Z`; }
    if (kind === 'pixel') { const u = D / 2; return `M${x0 + D} ${y0}H${x1 - D}V${y0 + u}H${x1 - u}V${y0 + D}H${x1}V${y1 - D}H${x1 - u}V${y1 - u}H${x1 - D}V${y1}H${x0 + D}V${y1 - u}H${x0 + u}V${y1 - D}H${x0}V${y0 + D}H${x0 + u}V${y0 + u}H${x0 + D}Z`; }   // 3.59
    if (kind === 'deco') return `M${x0 + D} ${y0}H${x1 - D}V${y0 + D}H${x1}V${y1 - D}H${x1 - D}V${y1}H${x0 + D}V${y1 - D}H${x0}V${y0 + D}H${x0 + D}Z`;   // 3.59
    if (kind === 'ticket') { const r = 10 + x0; return `M${x0} ${y0}H${x1}V${cy - r}A${r} ${r} 0 0 0 ${x1} ${cy + r}V${y1}H${x0}V${cy + r}A${r} ${r} 0 0 0 ${x0} ${cy - r}Z`; }
    return '';
}
function drawShape(box) {
    const svg = box.querySelector(':scope > .lrt-shape');
    if (!svg || !shape) return;
    const W = box.offsetWidth, H = box.offsetHeight;
    if (!W || !H) return;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const w = shape.width, h = w / 2, paths = [];
    if (shape.line !== 'none') paths.push(outline(shape.kind, h, h, W - h, H - h, shape.depth, H));
    if (shape.line === 'double') { const g = w + 3.5; paths.push(outline(shape.kind, g + h, g + h, W - g - h, H - g - h, Math.max(2, shape.depth - g * .6), H)); }
    svg.innerHTML = paths.map(d => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linejoin="miter"/>`).join('');
}
const fam = () => document.documentElement.classList.contains('lrt-famlay');
const boxOf = mes => (fam() ? mes : mes.querySelector(':scope > .mes_block'));

function paint(mes) {
    if (!(mes instanceof HTMLElement) || !mes.classList.contains('mes')) return;
    const box = boxOf(mes);
    // the ornament layer
    const have = mes.querySelector(':scope .lrt-orn');
    if (orn && box) {
        if (!have || have.parentElement !== box) { have?.remove(); const el = document.createElement('div'); el.className = 'lrt-orn'; el.setAttribute('aria-hidden', 'true'); box.append(el); }
        if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    } else have?.remove();
    // 3.56: the outline layer
    const sv = mes.querySelector(':scope .lrt-shape');
    if (shape && box) {
        let el = sv;
        if (!el || el.parentElement !== box) { sv?.remove(); el = document.createElementNS(NS, 'svg'); el.setAttribute('class', 'lrt-shape'); el.setAttribute('aria-hidden', 'true'); el.setAttribute('preserveAspectRatio', 'none'); box.append(el); }
        if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
        sizes.observe(box);
        drawShape(box);
    } else if (sv) { sizes.unobserve(sv.parentElement); sv.remove(); }
    // where the box's edges are, for the tab
    if (tab && box) {
        const name = mes.querySelector('.mes_block .ch_name .name_text') || mes.querySelector('.ch_name .name_text');
        const cb = name?.offsetParent;
        if (cb && cb !== box) {
            const a = box.getBoundingClientRect(), b = cb.getBoundingClientRect();
            mes.style.setProperty('--lrt-tab-dy', `${Math.round(a.top - b.top)}px`);
            mes.style.setProperty('--lrt-tab-dx', `${Math.round(a.left - b.left)}px`);
            mes.style.setProperty('--lrt-tab-dxr', `${Math.round(b.right - a.right)}px`);
            mes.style.setProperty('--lrt-tab-w', `${Math.round(a.width)}px`);
        } else if (box) {
            for (const v of ['--lrt-tab-dy', '--lrt-tab-dx', '--lrt-tab-dxr']) mes.style.removeProperty(v);
            mes.style.setProperty('--lrt-tab-w', `${Math.round(box.getBoundingClientRect().width)}px`);
        }
    } else for (const v of ['--lrt-tab-dy', '--lrt-tab-dx', '--lrt-tab-dxr', '--lrt-tab-w']) mes.style.removeProperty(v);
}
function paintAll() { document.querySelectorAll('#chat > .mes').forEach(paint); }

/** Called by apply() with the theme as shown (null when Yggdrasil is off) */
export function updateBoxDeco(p) {
    const o = p?.onbox || {};
    orn = !!p && !!o.orn && o.orn !== 'none';
    tab = !!p && (o.tab === 'edge' || o.tab === 'above');
    const kind = ['banner', 'chamfer', 'notch', 'ticket', 'pixel', 'deco'].includes(o.shape) ? o.shape : null;
    shape = p && kind ? { kind, depth: Math.max(4, Math.min(60, Number(o.shapeDepth) || 18)), line: ['none', 'single', 'double'].includes(o.shapeLine) ? o.shapeLine : 'single', width: Math.max(.5, Math.min(6, Number(o.shapeWidth) || 1.5)) } : null;
    // again once a brought-in design's own sheet has loaded (it can move the box's edges)
    requestAnimationFrame(paintAll);
    clearTimeout(later); later = setTimeout(paintAll, 450); clearTimeout(later2); later2 = setTimeout(paintAll, 1500);
}

export function initBoxDeco() {
    const c = ctx(), ev = c.eventTypes;
    for (const name of ['CHARACTER_MESSAGE_RENDERED', 'USER_MESSAGE_RENDERED', 'MESSAGE_UPDATED', 'MESSAGE_SWIPED', 'CHAT_CHANGED', 'MORE_MESSAGES_LOADED']) {
        if (ev[name]) c.eventSource.on(ev[name], () => { if (orn || tab || shape) requestAnimationFrame(paintAll); });
    }
    const chat = document.getElementById('chat');
    if (chat) new MutationObserver(recs => {
        if (!orn && !tab && !shape) return;
        for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1 && n.classList.contains('mes')) paint(n);
    }).observe(chat, { childList: true });
    let t = 0;
    window.addEventListener('resize', () => { if (!tab) return; clearTimeout(t); t = setTimeout(paintAll, 150); });
}
