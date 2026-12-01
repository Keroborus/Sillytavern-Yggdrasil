/**
 * Yggdrasil 3.18: per-character overrides (Decision 2). Any of the message-level pieces (avatar design,
 * avatar hover, picture colour, around the avatar, name and details, message hover) can be set for one
 * character or persona, by name: store().charPieces = { "Loki": { avatar: 'thornfield', names: 'grimoire' } }.
 *
 * How: every piece's CSS is written against `.mes`. For a piece with overrides, its stylesheet is fetched
 * and rewritten twice in the browser: the theme's choice with `.mes:not([ch_name="Loki"])`, each override
 * with `.mes[ch_name="Loki"]`. Rules that don't name a message stay for everyone (keyframes, variables).
 * The rewritten CSS goes in one <style> just before the generated variables, so your own CSS still wins.
 */
import { isFamily, pieceSheet } from '../settings/registry.js';

export const CHAR_PIECES = ['avatar', 'avhover', 'avtreat', 'around', 'names', 'mshover'];
const STYLE_ID = 'lrt-charpieces';
import { assetUrl } from '../util/fresh.js';
const cache = new Map();
let lastKey = '', seq = 0;

const fetchText = path => {
    if (!cache.has(path)) cache.set(path, fetch(assetUrl(path)).then(r => (r.ok ? r.text() : '')).catch(() => ''));
    return cache.get(path);
};
const attr = n => `[ch_name="${String(n).replace(/["\\]/g, '\\$&')}"]`;

/** the overrides that are set, as { pc: { value: [names] } } */
export function overridesByPiece(charPieces) {
    const out = {};
    for (const [name, o] of Object.entries(charPieces || {})) {
        if (!name.trim()) continue;
        for (const pc of CHAR_PIECES) {
            const v = o?.[pc];
            if (v && v !== 'look') ((out[pc] ||= {})[v] ||= []).push(name);
        }
    }
    return out;
}
/** whether the theme's own class for a piece should stay on <html> (false: the rewritten copy takes over) */
export const keepsClass = (pc, value, charPieces) => !overridesByPiece(charPieces)[pc] || isFamily(pc, value) || ['ygg', 'none', ''].includes(value);

// split a selector list at top-level commas
function splitSel(text) {
    const out = []; let depth = 0, cur = '';
    for (const ch of text) {
        if (ch === '(') depth++; else if (ch === ')') depth--;
        if (ch === ',' && !depth) { out.push(cur); cur = ''; } else cur += ch;
    }
    out.push(cur);
    return out.map(s => s.trim()).filter(Boolean);
}
// one stylesheet's text, rewritten for some speakers; `only` = just these names, else everyone but them
function rewrite(text, pc, id, names, only, pickOwn) {
    let sheet;
    try { sheet = new CSSStyleSheet(); sheet.replaceSync(text); } catch { return ''; }
    const cls = new RegExp(`\\.lrt-pc-${pc}-${id}(?![\\w-])`, 'g'), has = new RegExp(cls.source);
    const who = only ? `:is(${names.map(attr).join(', ')})` : `:not(${names.map(attr).join(', ')})`;
    const walk = list => {
        const out = [];
        for (const r of list) {
            if (r instanceof CSSStyleRule) {
                let sels = splitSel(r.selectorText);
                // from Yggdrasil's own sheet, only this option's rules
                if (pickOwn) sels = sels.filter(s => has.test(s));
                sels = sels.map(s => s.replace(cls, '')).map(s => {
                    // the design's variables sit on <html>: they stay, for these speakers' rules to use
                    if (!/\.mes(?![\w-])/.test(s)) return only && !/^html(:not\(#lrt[xy]\))*$/.test(s.trim()) ? null : s;
                    return s.replace(/\.mes(?![\w-])/g, `.mes${who}`);
                }).filter(Boolean);
                if (sels.length) out.push(`${sels.join(', ')} { ${r.style.cssText} }`);
            } else if (r instanceof CSSMediaRule || r instanceof CSSSupportsRule) {
                const inner = walk(r.cssRules);
                if (inner.length) out.push(`@${r instanceof CSSMediaRule ? 'media ' + r.conditionText : 'supports ' + r.conditionText} {\n${inner.join('\n')}\n}`);
            } else if (!pickOwn || only) out.push(r.cssText);   // keyframes, font faces
        }
        return out;
    };
    return walk(sheet.cssRules).join('\n');
}

async function cssFor(pc, value, names, only, still) {
    if (isFamily(pc, value)) return rewrite(await fetchText(pieceSheet(pc, value, still)), pc, value, names, only, false);
    if (['ygg', 'none', '', 'look'].includes(value)) return '';
    return rewrite(await fetchText('css/pieces.css'), pc, value, names, only, true);
}

/**
 * Build the per-character CSS. `global(pc)` is the theme's value for a piece. Returns the pieces whose
 * family sheet must not load as usual (the rewritten copy replaces it).
 */
export function applyCharPieces(charPieces, global, still) {
    const by = overridesByPiece(charPieces);
    const replaced = new Set(Object.keys(by).filter(pc => isFamily(pc, global(pc))));
    const key = JSON.stringify([by, Object.keys(by).map(global), still]);
    if (key === lastKey) return replaced;
    lastKey = key;
    const mine = ++seq;
    if (!Object.keys(by).length) { document.getElementById(STYLE_ID)?.remove(); return replaced; }
    (async () => {
        const parts = [];
        for (const [pc, values] of Object.entries(by)) {
            const all = Object.values(values).flat();
            parts.push(`/* ${pc}: the theme's choice, for everyone else */\n` + await cssFor(pc, global(pc), all, false, still));
            for (const [v, names] of Object.entries(values)) parts.push(`/* ${pc} = ${v}: ${names.join(', ')} */\n` + await cssFor(pc, v, names, true, still));
        }
        if (mine !== seq) return;
        let el = document.getElementById(STYLE_ID);
        if (!el) { el = document.createElement('style'); el.id = STYLE_ID; }
        el.textContent = parts.join('\n\n');
        const vars = document.getElementById('lrt-style-vars');
        if (vars) vars.before(el); else document.head.append(el);
    })();
    return replaced;
}
export function removeCharPieces() { lastKey = ''; seq++; document.getElementById(STYLE_ID)?.remove(); }
