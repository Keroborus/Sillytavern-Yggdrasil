/**
 * Yggdrasil 3.18: a theme's recipe, a small file to share. It holds every choice in the theme (style,
 * palette colours, fonts, every piece, motion is global so it isn't included) and leaves out what is
 * personal or could carry an address: custom CSS, named URL variables, background and crest pictures, seals.
 * Your own palette and font set travel inside it, so it works on another install.
 */
import { BUILTIN_FONT_SETS } from '../settings/pieces.js';
import { VERSION } from '../settings/defaults.js';

export const RECIPE_KIND = 'yggdrasilRecipe';
// picture and address fields in p.urls that stay home; font names and the font stylesheet travel
const PERSONAL_URLS = ['bg', 'crest', 'sealChar', 'sealUser', 'paper'];

export function makeRecipe(p, store) {
    const r = structuredClone(p);
    delete r.builtin; delete r.css; delete r.vars;
    for (const k of PERSONAL_URLS) if (r.urls && k in r.urls) r.urls[k] = '';
    if (r.seals) { for (const k of ['charIcon', 'userIcon']) if (k in r.seals) r.seals[k] = ''; }
    if (r.glass?.chatBg) r.glass.chatBg = '';
    if (r.art) r.art = {};
    // 3.39: an avatar started from one of your own saved styles reads as starting from the theme's style elsewhere
    if (r.av?.from?.startsWith('my:')) r.av.from = r.look;
    if (r.box?.from?.startsWith('my:')) r.box.from = r.look;
    if (r.names?.from?.startsWith('my:')) r.names.from = r.look;
    if (r.comp?.from?.startsWith('my:')) r.comp.from = r.look;
    if (r.pan?.from?.startsWith('my:')) r.pan.from = r.look;
    if (r.bar?.from?.startsWith('my:')) r.bar.from = r.look;
    const out = { [RECIPE_KIND]: 1, version: VERSION, name: p.name, recipe: r };
    const fs = store.fontSets?.[p.fontSet];
    if (fs && !BUILTIN_FONT_SETS[p.fontSet]) out.fontSet = { id: p.fontSet, ...fs };
    const pal = store.palettes?.[p.palette];
    if (pal) out.palette = { id: p.palette, ...pal };
    return out;
}

/** Turn a recipe file into a theme profile; adds its palette and font set to `store` if missing. */
export function readRecipe(data, store, base) {
    if (!data || data[RECIPE_KIND] !== 1 || typeof data.recipe !== 'object') throw new Error('not a Yggdrasil recipe');
    const r = data.recipe;
    if (data.palette?.id && !store.palettes[data.palette.id]) store.palettes[data.palette.id] = { name: String(data.palette.name || 'Shared palette').slice(0, 40), colors: data.palette.colors || {} };
    if (data.fontSet?.id && !store.fontSets[data.fontSet.id] && !BUILTIN_FONT_SETS[data.fontSet.id]) {
        const { id, ...fs } = data.fontSet; store.fontSets[id] = fs;
    }
    // anything personal stays out even if a hand-edited file put it back
    const p = { ...structuredClone(base), ...r, builtin: false, css: '', vars: '' };
    p.name = String(data.name || r.name || 'Shared theme').slice(0, 60);
    return p;
}
