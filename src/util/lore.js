// 3.86.5: the lorebook entries Lorekeeper saved with a reply, as [{ world, uid, title, constant, why? }], or null.
// Lorekeeper 2.9.1 packs them in extra.lore_log (its lore-used.js describes the shape); before, extra.lore_used.
export function loreList(extra) {
    const p = extra?.lore_log;
    if (p?.v !== 1 || !Array.isArray(p.e)) return Array.isArray(extra?.lore_used) ? extra.lore_used : null;
    return p.e.map(([i, uid, title, w]) => {
        const x = { world: p.b[i], uid, title, constant: w === 1 };
        if (Array.isArray(w)) x.why = w[2] !== undefined ? { key: w[0], also: w[2] } : w[1] !== undefined ? { key: w[0], by: w[1] } : { key: w[0] };
        return x;
    });
}
