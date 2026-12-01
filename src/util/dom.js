// Small DOM helpers.

export function svgUrl(svg) { return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`; }

export function el(id, tag, parent) {
    let node = document.getElementById(id);
    if (!node) { node = document.createElement(tag); node.id = id; (parent || document.head).appendChild(node); }
    return node;
}
export function removeEl(id) { document.getElementById(id)?.remove(); }

export const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
