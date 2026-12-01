// 3.58: icons by name, for "Your own" swipe arrows (and anything else that wants one).
// - Font Awesome: any icon SillyTavern's Font Awesome has. Its character is read from a hidden probe.
// - An icon set (Lucide, Tabler, Phosphor…): the icons SillyTavern uses, by their Font Awesome name. The
//   set's sheet (css/icons/<set>.css) is read once and kept; when it arrives, 'lrt-icons-ready' is fired
//   so the theme is drawn again with it.

import { assetUrl } from '../util/fresh.js';

export const ICON_SET_CHOICES = [['fa', 'Font Awesome'], ['lucide', 'Lucide'], ['tabler', 'Tabler'], ['phosphor', 'Phosphor'], ['phosphor-bold', 'Phosphor Bold'], ['phosphor-duotone', 'Phosphor Duotone'], ['phosphor-fill', 'Phosphor Fill']];
const SETS = ICON_SET_CHOICES.map(([id]) => id).filter(id => id !== 'fa');
// 3.66: names pasted from the icon sites work too: "ph-fill ph-notebook", <i class="ti ti-home">, <Notebook weight="fill" />,
// NotebookIcon, "fa-solid fa-gear". The wrapper classes are dropped and the last name is kept.
const WRAP = /^(ph|ph-(fill|bold|duotone|light|thin|regular)|ti|ti-filled|lucide|fa|fa-(solid|regular|brands|light|thin|duotone|sharp)|fas|far|fab|fa-fw)$/;
const clean = name => {
    let s = String(name || '').trim();
    const cls = s.match(/class(?:Name)?\s*=\s*["'{]+([^"'}]*)["'}]/i);
    if (cls) s = cls[1];
    else { const tag = s.match(/<\s*([A-Z][A-Za-z0-9]*)/); if (tag) s = tag[1]; }
    if (/^[A-Z][A-Za-z0-9]*$/.test(s)) s = s.replace(/Icon$/, '').replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2');
    const toks = s.toLowerCase().split(/\s+/).filter(t => t && !WRAP.test(t));
    return (toks.at(-1) || '').replace(/^(ph|ti|fa|lucide)-/, '').replace(/[^a-z0-9-]/g, '');
};

// ---- Font Awesome ----
let probe = null;
const faCache = new Map();
/** The Font Awesome character for a name, as CSS content ('"\f053"'), or '' when there is none */
export function faContent(name) {
    const n = clean(name);
    if (!n) return '';
    if (faCache.has(n)) return faCache.get(n);
    if (!probe) { probe = document.createElement('i'); probe.setAttribute('aria-hidden', 'true'); probe.style.cssText = 'position:absolute;left:-9999px;top:-9999px;visibility:hidden'; document.body.append(probe); }
    probe.className = `fa-solid fa-${n}`;
    let c = getComputedStyle(probe, '::before').content;
    if (!c || c === 'none' || c === 'normal' || c === '""') { probe.className = `fa-regular fa-${n}`; c = getComputedStyle(probe, '::before').content; }
    const ch = c && c !== 'none' && c !== 'normal' && c !== '""' ? c.replace(/^"(.*)"$/, '$1') : '';
    const out = ch ? `"${[...ch].map(x => '\\' + x.codePointAt(0).toString(16)).join('')}"` : '';
    faCache.set(n, out);
    return out;
}
// 3.61.2: SillyTavern ships Font Awesome Free Solid and Brands. A brand (discord, github…) is drawn in the Brands font.
let brands = null;
export function faBrand(name) {
    if (!brands) {
        brands = new Set();
        for (const sh of document.styleSheets) {
            if (!/brands/i.test(sh.href || '')) continue;
            let rules; try { rules = sh.cssRules; } catch { continue; }
            for (const r of rules) { const s = r.selectorText; if (s) for (const m of s.matchAll(/\.fa-([a-z0-9-]+):{1,2}before/g)) brands.add(m[1]); }
        }
    }
    return brands.has(clean(name));
}
/** The font for a Font Awesome name, as CSS declarations */
export const faFont = name => faBrand(name) ? 'font-family: "Font Awesome 6 Brands" !important; font-weight: 400 !important;' : 'font-family: "Font Awesome 6 Free" !important; font-weight: 900 !important;';
/** Its class: fa-brands or fa-solid */
export const faStyle = name => faBrand(name) ? 'fa-brands' : 'fa-solid';
/** Every Font Awesome name the page knows (for suggestions) */
export function faNames() {
    const out = new Set();
    for (const sh of document.styleSheets) {
        let rules; try { rules = sh.cssRules; } catch { continue; }
        for (const r of rules) { const s = r.selectorText; if (!s || !s.includes(':before')) continue; for (const m of s.matchAll(/\.fa-([a-z0-9-]+):{1,2}before/g)) out.add(m[1]); }
    }
    return [...out].sort();
}

// ---- icon sets ----
const sets = new Map();      // set → Map(name → url(...))
const loading = new Map();
function loadSet(set) {
    if (!SETS.includes(set)) return Promise.resolve(null);
    if (sets.has(set)) return Promise.resolve(sets.get(set));
    if (loading.has(set)) return loading.get(set);
    const p = fetch(assetUrl(`css/icons/${set}.css`)).then(r => r.text()).then(text => {
        const map = new Map();
        for (const m of text.matchAll(/^html\.lrt-ic-[a-z-]+ ([^{]+)\{\s*--lrt-ic:\s*(url\("[^"]+"\))/gm)) {
            for (const n of m[1].matchAll(/\.fa-([a-z0-9-]+)/g)) map.set(n[1], m[2]);
        }
        sets.set(set, map);
        window.dispatchEvent(new Event('lrt-icons-ready'));
        return map;
    }).catch(() => { sets.set(set, new Map()); return null; });
    loading.set(set, p);
    return p;
}
// 3.61.1: each set's whole library (icons/full/<set>.json, kept with the extension: no internet needed),
// read the first time a name isn't one of SillyTavern's icons. Names are the library's own (Lucide's
// "house", Phosphor's "house", Tabler's "home" or "home-filled"); the Font Awesome names above still work.
const fulls = new Map();     // set → { name: svg } (null when it can't be read)
const fullLoading = new Map();
const fullUrls = new Map();  // 'set|name' → url(…)
function loadFull(set) {
    if (!SETS.includes(set)) return Promise.resolve(null);
    if (fulls.has(set)) return Promise.resolve(fulls.get(set));
    if (fullLoading.has(set)) return fullLoading.get(set);
    const p = fetch(assetUrl(`icons/full/${set}.json`)).then(r => r.ok ? r.json() : null).catch(() => null).then(j => {
        fulls.set(set, j && typeof j === 'object' ? j : null);
        window.dispatchEvent(new Event('lrt-icons-ready'));
        return fulls.get(set);
    });
    fullLoading.set(set, p);
    return p;
}
const svgUrl = svg => `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27').replace(/"/g, '%22')}")`;
/** The picture for a name in a set, as url(…); '' while the set is still loading or when it has none.
 *  3.66: the set's own library wins: a name it has is drawn as that icon, even when SillyTavern's Font Awesome
 *  name of the same spelling is mapped to another one in the sheet (the sheet's picture shows only until the
 *  library arrives). "notebook-fill" and the like find "notebook" in the Phosphor sets. */
export function setIcon(set, name) {
    const n = clean(name);
    const map = sets.get(set);
    if (!map) { loadSet(set); return ''; }
    if (!n) return '';
    const key = set + '|' + n;
    if (fullUrls.has(key)) return fullUrls.get(key);
    const hit = map.get(n) || '';
    if (!fulls.has(set)) { loadFull(set); return hit; }
    const lib = fulls.get(set) || {};
    let svg = lib[n];
    if (!svg && set.startsWith('phosphor')) svg = lib[n.replace(/-(fill|bold|duotone|light|thin|regular)$/, '')];
    const u = svg ? svgUrl(svg) : hit;
    fullUrls.set(key, u);
    return u;
}
// 3.69: rail buttons follow the icon set. The page's set (null with Font Awesome, or with the set off for the
// top bar), set by apply() before the rail and the extension buttons are drawn.
let page = { set: null, follow: true };
export function setPageIcons(set, follow) { page = { set: SETS.includes(set) ? set : null, follow: follow !== false }; }
/** The set rail buttons without an icon of yours follow: null when there is none, or following is off */
export const followSet = () => page.follow ? page.set : null;
/** True when the set's sheet already draws this Font Awesome name (draw.css does it; nothing to add) */
export function sheetHas(set, fa) { const m = sets.get(set); return !!(m && m.get(clean(fa))); }
const followUrls = new Map();
/** The set's picture for a Font Awesome name: the sheet's stand-in, else the library's icon of the same name
 *  (also without its hyphens: eye-dropper → eyedropper). '' while loading or when the set has none. */
export function followIcon(set, fa) {
    const n = clean(fa);
    if (!n || !SETS.includes(set)) return '';
    const map = sets.get(set);
    if (!map) { loadSet(set); return ''; }
    if (map.get(n)) return map.get(n);
    if (!fulls.has(set)) { loadFull(set); return ''; }
    const key = set + '|' + n;
    if (followUrls.has(key)) return followUrls.get(key);
    const lib = fulls.get(set) || {};
    const svg = lib[n] || lib[n.replace(/-/g, '')] || (set === 'tabler' ? lib[n + '-filled'] : '') || '';
    const u = svg ? svgUrl(svg) : '';
    followUrls.set(key, u);
    return u;
}
/** How far a set has loaded, for redrawing when more arrives: 0 nothing, 1 its sheet, 2 its sheet and library */
export const followStage = set => !SETS.includes(set) ? 2 : sets.has(set) ? (fulls.has(set) ? 2 : 1) : 0;
/** Read the set's sheet (and, when asked, its library); 'lrt-icons-ready' fires as each arrives */
export function followLoad(set, full = false) { loadSet(set); if (full) loadFull(set); }
/** The names a set has (for suggestions): SillyTavern's icons by their Font Awesome names, then the whole library */
export async function setNames(set) {
    const [map, full] = await Promise.all([loadSet(set), loadFull(set)]);
    const out = new Set(map ? map.keys() : []);
    for (const k of Object.keys(full || {})) out.add(k);
    return [...out].sort();
}
export const iconName = clean;
/** True once a missing name is really missing (both lists read), so '?' isn't shown while they load */
export const setLoaded = set => sets.has(set) && fulls.has(set);

// 3.66: for the icon picker. Each set's own names, and the words each icon is found by (icons/full/<x>.tags.json,
// from the sets' own packages: Phosphor's tags and categories, Tabler's, Lucide's, Font Awesome's search terms).
const tagFiles = new Map();
const tagId = set => set === 'fa' ? 'fa' : set.startsWith('phosphor') ? 'phosphor' : set;
/** { name: 'words it is found by' } for a set ({} when there is no list) */
export function setTags(set) {
    const id = tagId(set);
    if (!tagFiles.has(id)) tagFiles.set(id, fetch(assetUrl(`icons/full/${id}.tags.json`)).then(r => r.ok ? r.json() : {}).catch(() => ({})));
    return tagFiles.get(id);
}
/** Every icon a set has, by its own names (Font Awesome: the free Solid and Brands icons this SillyTavern has) */
export async function libraryNames(set) {
    if (set === 'fa') {
        const tags = await setTags('fa');
        const all = faNames();
        const known = all.filter(n => n in tags);
        return known.length > 300 ? known : all;
    }
    const lib = await loadFull(set);
    if (lib) return Object.keys(lib).sort();
    return [...((await loadSet(set)) || new Map()).keys()].sort();
}
