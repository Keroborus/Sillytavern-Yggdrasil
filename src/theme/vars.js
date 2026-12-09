// Turn a profile and the layout settings into CSS custom properties.
// Every look gets the shared --lrt-* tokens (used by core, menus, integrations);
// the parchment look also gets its own --vr-* set and generated ornaments.
// Written on :root:root so they outrank the look files' own defaults.

import { corners, crestUrl, dividerSvg, fleuronSvg, sealUrl } from '../ornaments.js';
import { DEFAULT_PROFILES, OWN_LOOKS, ROW_LOOKS, SEAL_DEFAULTS, isModern } from '../settings/defaults.js';
import { NAMES_VALUES, lookNames } from '../settings/names.js';
import { layout } from '../settings/store.js';
import { FINISH_ALPHA, completePalette } from '../settings/pieces.js';
import { PORT_LOOKS } from '../settings/ports.js';
import { paperSplit } from '../settings/paper.js';
import { partsOf, pieceOf } from '../settings/registry.js';
import { contrast, luminance, mix, readable, rgba, saturation } from '../util/color.js';
import { cssUrl, num, okColor, okFont } from '../util/sanitize.js';

export const RADII = {
    asgard: [0, 0, 0, 0],
    moonlit: [6, 10, 14, 18],
    tavern: [4, 8, 12, 16],
    halcyon: [2, 3, 4, 4],
    glass: [8, 12, 16, 22],
    ink: [2, 3, 4, 6],
    tva: [3, 4, 6, 8],
    amber: [6, 10, 14, 16],
    mystic: [6, 10, 14, 16],
    quest: [8, 12, 18, 20],
    cathedral: [2, 3, 4, 6], stream: [2, 3, 4, 4], arcade: [0, 0, 0, 0], artdeco: [0, 0, 0, 0], tome: [8, 12, 16, 20],
};

// 3.31: panel and card glass, for any style ('look' or unset: the style's own)
const GLASS_SEE = { solid: .97, light: .9, glassy: .78, clear: .66 };
const GLASS_BLUR = { none: '0px', light: '6px', medium: '12px', strong: '18px', heavy: '26px' };

export function sharedTokens(p, col) {
    const look = p.look || 'asgard';
    const modern = isModern(look);
    const t = {};
    const text = col('text');
    const bg = col('bg');
    const accent = col('gold');
    if (modern) {
        const surface = col('surface');
        t['--lrt-bg'] = bg;
        t['--lrt-surface'] = surface;
        // light palettes (Ink: Paper and the like) step darker for hover and raised areas
        const light = luminance(bg) > .4;
        t['--lrt-surface-2'] = mix(surface, light ? '#000000' : '#ffffff', light ? .04 : .05);
        t['--lrt-surface-3'] = mix(surface, light ? '#000000' : '#ffffff', light ? .08 : .11);
        t['--lrt-scheme'] = light ? 'light' : 'dark';
        // 3.31: Glass see-through and Glass blur (Interface → Panels) override the style's own
        const ownGlass = look === 'moonlit' ? .72 : look === 'glass' ? .66 : look === 'quest' ? .9 : look === 'halcyon' ? .94 : look === 'stream' ? .86 : look === 'cathedral' ? .92 : .97;
        t['--lrt-glass'] = rgba(surface, GLASS_SEE[p.glass?.see] ?? ownGlass);
        t['--lrt-line'] = rgba(text, .08);
        t['--lrt-line-strong'] = rgba(text, .16);
        t['--lrt-muted'] = col('muted');
        t['--lrt-faint'] = mix(col('muted'), bg, .4);
        t['--lrt-bubble-char'] = col('bubbleChar');
        t['--lrt-bubble-user'] = col('bubbleUser');
        t['--lrt-quote'] = col('quote');
        t['--lrt-em'] = col('em');
        t['--lrt-accent2'] = col('accent2');   // 3.10: the second accent (your name in Amber Terminal and Mystic)
        t['--lrt-blur'] = GLASS_BLUR[p.glass?.blur] ?? (look === 'moonlit' ? '14px' : look === 'glass' ? '18px' : look === 'quest' ? '8px' : look === 'stream' ? '10px' : look === 'cathedral' ? '6px' : '0px');
        t['--lrt-rail-w'] = '64px';
        t['--lrt-shadow-sm'] = light ? '0 1px 4px rgb(0 0 0 / .08)' : '0 2px 10px rgb(0 0 0 / .28)';
        t['--lrt-shadow'] = light ? '0 12px 32px rgb(0 0 0 / .16)' : '0 16px 40px rgb(0 0 0 / .5)';
        t['--lrt-warm'] = okColor(col('warm')) || accent;   // 3.11: every style has it, for the scenes
        if (['halcyon', 'tva', 'amber', 'mystic', 'quest', 'cathedral', 'stream', 'arcade', 'artdeco', 'tome', ...PORT_LOOKS].includes(look)) {
            // the warm accent marks anything live; muted text always readable on the glass
            t['--lrt-muted'] = readable(col('muted'), [bg, surface, col('bubbleChar')]);
            t['--lrt-faint'] = readable(mix(col('muted'), bg, .25), [bg, surface], 3.2);
        }
    } else {
        const stripe = col('stripe');
        t['--lrt-bg'] = bg;
        t['--lrt-surface'] = mix(bg, stripe, .55);
        t['--lrt-surface-2'] = stripe;
        t['--lrt-surface-3'] = mix(stripe, accent, .12);
        t['--lrt-glass'] = rgba(bg, GLASS_SEE[p.glass?.see] ?? .96);
        t['--lrt-line'] = rgba(accent, .24);
        t['--lrt-line-strong'] = rgba(accent, .42);
        // notes and descriptions in the tidied menus: your Helper text colour, else a softer text
        const own = okColor(p.colors?.hint);
        t['--lrt-muted'] = own && own.startsWith('#') ? helperColor(p, col) : readable(mix(text, bg, .35), [bg, col('stripe')]);
        t['--lrt-faint'] = mix(text, bg, .55);
        t['--lrt-quote'] = accent;
        t['--lrt-em'] = col('accent2');
        t['--lrt-blur'] = GLASS_BLUR[p.glass?.blur] ?? '0px';
        t['--lrt-rail-w'] = p.ornate !== false ? '60px' : '56px';
        t['--lrt-shadow-sm'] = '0 2px 8px rgb(0 0 0 / .4)';
        t['--lrt-shadow'] = '0 10px 30px rgb(0 0 0 / .55)';
    }
    t['--lrt-text'] = text;
    t['--lrt-accent'] = accent;
    // 3.11: the scenes (any style can show any of them) draw on these; parchment has no own values
    t['--lrt-warm'] ??= accent;
    t['--lrt-accent2'] ??= okColor(col('accent2')) || accent;
    t['--lrt-quote'] ??= accent;
    t['--lrt-bubble-char'] ??= t['--lrt-surface'];
    t['--lrt-bubble-user'] ??= t['--lrt-surface-2'] || t['--lrt-surface'];
    t['--lrt-accent-ink'] = luminance(accent) > .45 ? '#141414' : '#ffffff';
    // whichever reads better on the accent (the full-screen editors' filled buttons)
    t['--lrt-accent-on'] = contrast(accent, '#141414') >= contrast(accent, '#ffffff') ? '#141414' : '#ffffff';
    const [sm, md, lg, xl] = RADII[look] || (isModern(look) ? [4, 6, 8, 10] : RADII.asgard);
    t['--lrt-radius-sm'] = sm + 'px';
    t['--lrt-radius'] = md + 'px';
    t['--lrt-radius-lg'] = lg + 'px';
    t['--lrt-radius-xl'] = xl + 'px';
    return Object.entries(t).map(([k, v]) => `${k}: ${v};`);
}

// Helper text on dark areas (parchment looks): the profile's own colour, or
// the Second accent, or a softer text colour, always lightened until it reads.
export function helperColor(p, col) {
    const bgs = [col('bg'), col('stripe')];
    const own = okColor(p.colors?.hint);
    if (own && own.startsWith('#')) return readable(own, bgs);
    const accent2 = col('accent2');
    if (bgs.every(b => contrast(accent2, b) >= 4.5)) return accent2;
    return readable(mix(col('text'), col('bg'), .3), bgs);
}

export function asgardVars(p, col) {
    const c = p.colors;
    const lines = [];
    lines.push(`--vr-bg: ${col('bg')};`);
    lines.push(`--vr-stripe: ${rgba(col('stripe'), Number(c.stripeA ?? .7))};`);
    lines.push(`--vr-accent: ${col('gold')};`);
    lines.push(`--vr-accent-2: ${col('accent2')};`);
    lines.push(`--vr-parch: ${col('parch')};`);
    lines.push(`--vr-ink: ${col('ink')};`);
    lines.push(`--vr-ink-quote: ${col('inkQuote')};`);
    lines.push(`--vr-ink-em: ${col('inkEm')};`);
    lines.push(`--vr-rule: ${col('rule')};`);
    lines.push(`--vr-on-accent: ${col('bg')};`);
    // gilding: highlight and shadow tones that suit the metal: honey and burnt
    // umber for gold, white and slate for silver (a greyish "gold")
    const gold = col('gold'), rule = col('rule'), stripe = col('stripe');
    const silver = saturation(gold) < .4;   // golds sit near .75, silvers below .3
    const hi = silver ? '#ffffff' : '#ffdf9a', lo = silver ? '#1a2230' : '#4a2504';
    lines.push(`--vr-gold-hi: ${mix(gold, hi, silver ? .5 : .55)};`);
    lines.push(`--vr-gold-lo: ${mix(gold, lo, .55)};`);
    lines.push(`--vr-rule-hi: ${mix(rule, hi, .35)};`);
    // the aged-paper shading takes its tone from the rules
    lines.push(`--vr-age: ${mix(rule, '#000000', .12)};`, `--vr-age-deep: ${mix(rule, '#000000', .42)};`);
    lines.push(`--vr-stripe-solid: ${stripe};`);
    lines.push(`--vr-stripe-deep: ${mix(stripe, '#000000', .35)};`);
    lines.push(`--vr-wax-char: ${col('waxChar')};`);
    lines.push(`--vr-wax-user: ${col('waxUser')};`);
    const [rtl, rtr, rbr, rbl] = corners(rule), [gtl, gtr, gbr, gbl] = corners(gold);
    lines.push(`--vr-c-tl: ${rtl};`, `--vr-c-tr: ${rtr};`, `--vr-c-br: ${rbr};`, `--vr-c-bl: ${rbl};`);
    lines.push(`--vr-gc-tl: ${gtl};`, `--vr-gc-tr: ${gtr};`, `--vr-gc-br: ${gbr};`, `--vr-gc-bl: ${gbl};`);
    lines.push(`--vr-divider: ${dividerSvg(rule)};`, `--vr-divider-gold: ${dividerSvg(gold)};`);
    lines.push(`--vr-fleuron: ${fleuronSvg(rule)};`, `--vr-fleuron-gold: ${fleuronSvg(gold)};`);
    lines.push(`--vr-rail-w: ${p.ornate !== false ? 60 : 56}px;`);
    // the gilded corners are shared with the menus, the library and the portrait
    lines.push(`--lrt-gc-tl: ${gtl};`, `--lrt-gc-tr: ${gtr};`, `--lrt-gc-br: ${gbr};`, `--lrt-gc-bl: ${gbl};`);

    const u = p.urls;
    lines.push(`--vr-crest: ${cssUrl(u.crest) || crestUrl(gold)};`);
    const sl = p.seals || SEAL_DEFAULTS;
    lines.push(`--vr-seal-char: ${cssUrl(u.sealChar) || sealUrl(sl.charIcon, col('waxChar'), sl.charLetter, sl.charFa)};`);
    lines.push(`--vr-seal-user: ${cssUrl(u.sealUser) || sealUrl(sl.userIcon, col('waxUser'), sl.userLetter, sl.userFa)};`);
    lines.push(`--vr-seal-size: ${Math.max(24, Math.min(96, Number(sl.size) || 48))}px;`, `--vr-seal-gap: ${Math.max(0, Math.min(80, Number(sl.gap) || 0))}px;`);   // 3.84.9: room above the seal
    const paper = cssUrl(u.paper);
    if (paper) lines.push(`--vr-grain: ${paper};`, `--vr-fibers: none;`);

    // SillyTavern's own colour variables
    lines.push(`--SmartThemeBodyColor: ${col('text')} !important;`);
    // SillyTavern's "em" colour is its helper text outside the chat: notes,
    // placeholders, token counts, the / command list (inside the parchment it
    // is re-pointed to the ink)
    lines.push(`--SmartThemeEmColor: ${helperColor(p, col)} !important;`);
    lines.push(`--SmartThemeQuoteColor: ${gold} !important;`);
    lines.push(`--SmartThemeUnderlineColor: ${col('text')} !important;`);
    lines.push(`--SmartThemeBlurTintColor: ${rgba(col('bg'), .96)} !important;`);
    lines.push(`--SmartThemeUserMesBlurTintColor: ${rgba(stripe, .25)} !important;`);
    lines.push(`--SmartThemeBotMesBlurTintColor: ${rgba(stripe, .25)} !important;`);
    lines.push(`--SmartThemeBorderColor: ${rgba(gold, .24)} !important;`);
    return lines;
}

export function modernVars(p, col) {
    return [
        `--SmartThemeBodyColor: ${col('text')} !important;`,
        // helper text in menus and the / command list: lightened if it would not read
        `--SmartThemeEmColor: ${['halcyon', 'tva', 'amber', 'mystic', 'quest', 'cathedral', 'stream', 'arcade', 'artdeco', 'tome'].includes(p.look) ? readable(col('em'), [col('bg'), col('surface')]) : col('em')} !important;`,
        `--SmartThemeQuoteColor: ${col('quote')} !important;`,
        `--SmartThemeUnderlineColor: ${col('gold')} !important;`,
        `--SmartThemeBlurTintColor: ${rgba(col('surface'), .94)} !important;`,
        `--SmartThemeUserMesBlurTintColor: ${col('bubbleUser')} !important;`,
        `--SmartThemeBotMesBlurTintColor: ${col('bubbleChar')} !important;`,
        `--SmartThemeBorderColor: ${rgba(col('text'), .1)} !important;`,
        `--SmartThemeBlurStrength: 0px !important;`,
    ];
}

export function buildVars(p) {
    const c = p.colors, u = p.urls;
    // any palette works with any finish: keys it lacks are worked out
    const base = completePalette(c);
    // only plain hex colours reach the generators; anything else falls back
    const raw = k => { const v = okColor(c[k]); return v && v.startsWith('#') ? v : base[k] ?? '#808080'; };
    // parchment looks: text on the dark areas is lightened if it would not read there
    // 3.20: on a look with its own page, the page is Paper and Background is only behind it
    const split = paperSplit(p);
    const col = isModern(p.look) ? (split ? k => (k === 'bg' ? split.paper : raw(k)) : raw)
        : k => (k === 'text' ? readable(raw('text'), [raw('bg'), raw('stripe')]) : raw(k));
    const lines = [...sharedTokens(p, col)];
    if (split) lines.push(`--lrt-backdrop: ${split.backdrop};`);
    lines.push(...(isModern(p.look) ? modernVars(p, col) : asgardVars(p, col)));
    // 3.31: Parchment parts borrowed onto another style (Mix and match) bring Parchment's own colours,
    // worked out from this theme's palette
    // 3.40.1: every style gets them now: the decorations (seals, corners, fleurons, chat bars) work anywhere
    if (isModern(p.look)) {
        const pc = k => (k === 'text' ? readable(raw('text'), [raw('bg'), raw('stripe')]) : raw(k));
        lines.push(...asgardVars(p, pc).filter(l => l.startsWith('--vr-')));
    }
    lines.push(`--SmartThemeChatTintColor: transparent !important;`, `--SmartThemeShadowColor: transparent !important;`);
    // 3.5: the avatar stripe and the filigree corners work with every finish
    lines.push(`--lrt-stripe: ${rgba(raw('stripe'), Number(c.stripeA ?? .7))};`);
    if (isModern(p.look)) { const [a, b, d, e] = corners(raw('gold')); lines.push(`--lrt-gc-tl: ${a};`, `--lrt-gc-tr: ${b};`, `--lrt-gc-br: ${d};`, `--lrt-gc-bl: ${e};`); }

    const head = okFont(u.headingFont), chat = okFont(u.chatFont), ui = okFont(u.uiFont);
    if (head) lines.push(`--vr-name-font: ${head};`, `--lrt-font-head: ${head};`);
    if (chat) lines.push(`--vr-chat-font: ${chat};`, `--lrt-font-chat: ${chat};`);
    if (ui) lines.push(`--mainFontFamily: ${ui} !important;`, `--lrt-font-ui: ${ui};`);
    const bg = cssUrl(u.bg);
    if (bg) lines.push(`--lrt-bg-image: ${bg};`);
    lines.push(`--lrt-mes-alpha: ${Math.round((FINISH_ALPHA[p.look] ?? 92) * num(layout().paperA, 40, 100, 100) / 100)}%;`);

    // Named URL variables: "banner = https://…" becomes var(--url-banner) for the CSS editor.
    for (const row of String(p.vars || '').split('\n')) {
        const m = row.match(/^\s*([\w-]+)\s*=\s*(\S+)\s*$/);
        const v = m && cssUrl(m[2]);
        if (v) lines.push(`--url-${m[1]}: ${v};`);
    }
    return `:root:root {\n  ${lines.join('\n  ')}\n}\n`;
}

// Size and weight for the heading, chat and interface fonts.
const WEIGHT = w => (/^[1-9]00$/.test(String(w)) ? String(w) : '');
// A size typed in the Fonts tab: "1.2em", "18px", or a bare number (em). Anything else is ignored.
export function cssSize(v, { minPx = 8, maxPx = 72, minEm = .4, maxEm = 4 } = {}) {
    const m = String(v ?? '').trim().toLowerCase().match(/^(\d*\.?\d+)\s*(px|em|rem)?$/);
    if (!m) return null;
    const n = Number(m[1]), unit = m[2] === 'px' ? 'px' : 'em';
    if (unit === 'px') return n >= minPx && n <= maxPx ? { n, unit, css: `${n}px` } : null;
    return n >= minEm && n <= maxEm ? { n, unit, css: `${n}em` } : null;
}

// Letter case, letter spacing (em, 0 = the look's own) and italic, as CSS declarations.
function textRules(caseV, spacing, style, important) {
    const imp = important ? ' !important' : '';
    const r = [];
    if (['none', 'uppercase', 'capitalize'].includes(caseV)) r.push(`text-transform: ${caseV}${imp};`, `font-variant: normal${imp};`);
    if (caseV === 'small-caps') r.push(`text-transform: none${imp};`, `font-variant: small-caps${imp};`);
    const sp = Number(spacing);
    if (Number.isFinite(sp) && sp !== 0) r.push(`letter-spacing: ${num(sp, -.05, .4, 0)}em${imp};`);
    if (['normal', 'italic'].includes(style)) r.push(`font-style: ${style}${imp};`);
    return r.join(' ');
}

export function fontCss(p) {
    const f = p.fonts || {}, out = [];
    // headings: character names and the headings in menus and popups (not the chat's name in the top bar).
    // With "Custom name style" on, the names keep that style's size.
    const names = '#chat .mes .ch_name .name_text, ';
    const rest = '.drawer-content :is(h3, h4, h5), .popup :is(h2, h3), .swipe_picker_popup h3, #another-character-library-root .acl-card h2';
    const hs = cssSize(f.headSize), hw = WEIGHT(f.headWeight);
    if (hs) out.push(`html.lrt-on :is(${namesTouched(p).some(g => ['size', 'weight'].includes(g)) ? '' : names}${rest}) { font-size: ${hs.css} !important; }`);
    if (hw) out.push(`html.lrt-on :is(${namesTouched(p).some(g => ['size', 'weight'].includes(g)) ? '' : names}${rest}) { font-weight: ${hw} !important; }`);
    // chat: replaces Messages → Text size when set
    const cs = cssSize(f.chatSize), cw = WEIGHT(f.chatWeight);
    // 3.19: --lrt-text-k scales a brought-in style's own text size (SillyTavern's base is 15px)
    if (cs) out.push(`:root:root:root { --lrt-text-size: ${cs.css}; --vr-text-size: ${cs.css}; --lrt-text-k: ${cs.unit === 'px' ? +(cs.n / 15).toFixed(4) : cs.n}; }`);
    if (cw) out.push(`html.lrt-on #chat .mes_text { font-weight: ${cw}; }`);
    // interface: SillyTavern's base size (em = times SillyTavern's size and Font scale), kept out of the chat
    const us = cssSize(f.uiSize, { minPx: 8, maxPx: 32, minEm: .5, maxEm: 2.5 }), uw = WEIGHT(f.uiWeight);
    if (us) {
        out.push(`html.lrt-on:root { --mainFontSize: ${us.unit === 'px' ? us.css : `calc(var(--fontScale, 1) * 15px * ${us.n})`} !important; }`);
        out.push(`html.lrt-on #chat { --mainFontSize: calc(var(--fontScale, 1) * 15px); font-size: var(--mainFontSize); }`);
    }
    if (uw) out.push(`html.lrt-on body { font-weight: ${uw}; }`, `html.lrt-on #chat { font-weight: ${cw || 400}; }`);
    // letter case, spacing and italic
    const heads = `html.lrt-on :is(${namesTouched(p).length ? '' : names}${rest})`;
    const head = textRules(f.headCase, f.headSpacing, f.headStyle, true);
    if (head) out.push(`${heads} { ${head} }`);
    const chat = textRules(f.chatCase, f.chatSpacing, f.chatStyle, true);
    if (chat) out.push(`html.lrt-on #chat .mes_text { ${chat} }`);
    const ui = textRules(f.uiCase, f.uiSpacing, f.uiStyle, false);
    if (ui) out.push(`html.lrt-on body { ${ui} }`, 'html.lrt-on #chat { text-transform: none; font-variant: normal; letter-spacing: normal; font-style: normal; }');
    return out.join('\n');
}

// 3.21: Headings, Chat text and the name colours (Colours → Fonts). Empty is the theme's own.
const HEAD_SEL = '#chat .mes .ch_name .name_text, .drawer-content :is(h3, h4, h5), .popup :is(h2, h3), .swipe_picker_popup h3, #another-character-library-root .acl-card h2';
export function textColourCss(p) {
    const c = p.colors || {}, n = p.names || {}, out = [];
    const head = okColor(c.head), chat = okColor(c.chatText);
    if (head) out.push(`html.lrt-on:not(#lrtx) :is(${HEAD_SEL}) { color: ${head} !important; -webkit-text-fill-color: currentColor; }`);
    // the plain text only: dialogue and italics keep their own colours
    if (chat) out.push(`html.lrt-on:not(#lrtx) #chat .mes_text, html.lrt-on:not(#lrtx) #chat .mes_text :is(p, li, ol, ul, blockquote, span:not([class]), div:not([class])) { color: ${chat} !important; }`);
    // 3.64.4: your own messages' text, dialogue and italics (two ids: above Chat text and the styles' own)
    const ut = okColor(c.userText), uq = okColor(c.userQuote), ue = okColor(c.userEm);
    const U = 'html.lrt-on:not(#lrtx):not(#lrty) #chat .mes[is_user="true"]';
    if (ut) out.push(`${U} .mes_text, ${U} .mes_text :is(p, li, ol, ul, blockquote, span:not([class]), div:not([class])) { color: ${ut} !important; }`);
    if (uq || ue) out.push(`${U}, ${U} .mes_text { ${uq ? `--lrt-quote: ${uq} !important; --SmartThemeQuoteColor: ${uq} !important;` : ''}${ue ? ` --lrt-em: ${ue} !important; --SmartThemeEmColor: ${ue} !important;` : ''} }`);
    if (ue) out.push(`${U} .mes_text :is(em, i) { color: ${ue} !important; }`);
    if (uq) out.push(`${U} .mes_text :is(q, .lrt-quote), ${U} .mes_text :is(q, .lrt-quote) :is(em, i) { color: ${uq} !important; }`);
    // 3.75: the border of your messages' box (only where the box has one: the colour, not the line)
    const ug = okColor(c.userEdge);
    if (ug) out.push(`html.lrt-on:not(.lrt-famlay):not(#lrtx):not(#lrty):not(#lrtz) #chat .mes[is_user="true"] > .mes_block, html.lrt-on.lrt-famlay:not(#lrtx):not(#lrty):not(#lrtz) #chat .mes[is_user="true"], html.lrt-on.lrt-pcd:not(.lrt-pcd-flat):not(#lrtx):not(#lrty):not(#lrtz) #chat > .mes[is_user="true"] { border-color: ${ug} !important; }`);   // the portrait card's box is the whole message
    const cc = okColor(n.charColor), uc = okColor(n.userColor);
    if (cc) out.push(`html.lrt-on:not(#lrtx) #chat .mes[is_user="false"] .ch_name .name_text { color: ${cc} !important; -webkit-text-fill-color: currentColor; }`);
    if (uc) out.push(`html.lrt-on:not(#lrtx) #chat .mes[is_user="true"] .ch_name .name_text { color: ${uc} !important; -webkit-text-fill-color: currentColor; }`);
    return out.join('\n');
}

// 3.41: character names from their values (src/settings/names.js). Only what differs from the
// style's own sheet is written for the chat, so untouched names look exactly as before; the
// window's preview name gets all of them.
const NAME_ROLE = { accent: 'var(--lrt-accent)', warm: 'var(--lrt-warm, var(--lrt-accent))', accent2: 'var(--lrt-accent2, var(--lrt-accent))', text: 'var(--lrt-text)', line: 'var(--lrt-line-strong)', speaker: 'var(--lrt-speaker, var(--lrt-accent))' };
const nameColour = (role, hex, a) => { const base = role === 'custom' ? (okColor(hex) || NAME_ROLE.accent) : NAME_ROLE[role] || NAME_ROLE.accent; const x = num(a, 0, 100, 100); return x >= 100 ? base : `color-mix(in srgb, ${base} ${x}%, transparent)`; };
// 3.84.7: a look's own glow is a variable only its sheet sets; on any other theme it gets a stand-in
const GLOW_VARS = { '--tva-glow': '0 0 6px color-mix(in srgb, var(--lrt-accent) 70%, transparent)', '--amb-glow': '0 0 4px var(--lrt-accent), 0 0 12px color-mix(in srgb, var(--lrt-accent) 50%, transparent)', '--deck-voice-glow': 'var(--lrt-accent)' };
export const glowWithFallback = css => String(css || '').replace(/var\((--[\w-]+)\)/g, (m, v) => GLOW_VARS[v] ? `var(${v}, ${GLOW_VARS[v]})` : m);
function nameDecls(n) {
    const font = okFont(n.font), S = num(n.glowSize, 0, 60, 8), gc = nameColour(n.glowColor, n.glowHex, n.glowAlpha);
    const glow = n.glow === 'soft' ? `0 0 ${S}px ${gc}` : n.glow === 'strong' ? `0 0 ${(S * .6).toFixed(1)}px ${gc}, 0 0 ${(S * 1.6).toFixed(1)}px ${gc}` : n.glow === 'shadow' ? `0 2px ${(S * .5).toFixed(1)}px rgb(0 0 0 / ${num(n.glowAlpha, 0, 100, 70) / 100})` : n.glow === 'custom' && /^[^;{}<>]*$/.test(n.glowCss || '') && !/url\(/i.test(n.glowCss || '') ? glowWithFallback(n.glowCss) : 'none';
    const ul = ['solid', 'double', 'dotted', 'dashed', 'wavy'].includes(n.ul) ? n.ul : 'none';
    return {
        font: font ? `font-family: ${font} !important;` : '',
        size: `font-size: ${num(n.size, .4, 3, 1)}em !important;`,
        weight: /^[1-9]00$/.test(String(n.weight)) ? `font-weight: ${n.weight} !important;` : '',
        italic: `font-style: ${n.italic ? 'italic' : 'normal'} !important;`,
        case: `text-transform: ${['uppercase', 'capitalize', 'lowercase'].includes(n.case) ? n.case : 'none'} !important; font-variant: ${n.case === 'small-caps' ? 'small-caps' : 'normal'} !important;`,
        spacing: `letter-spacing: ${num(n.spacing, -.1, .5, 0)}em !important;`,
        glow: `text-shadow: ${glow} !important;`,
        ul: ul === 'none' ? 'text-decoration: none !important;' : `text-decoration: underline ${ul} ${nameColour(n.ulColor, n.ulHex, n.ulAlpha)} !important; text-decoration-thickness: ${num(n.ulThick, .5, 8, 1)}px !important; text-underline-offset: .25em;`,
    };
}
const GROUPS = { font: ['font'], size: ['size'], weight: ['weight'], italic: ['italic'], case: ['case'], spacing: ['spacing'], glow: ['glow', 'glowColor', 'glowHex', 'glowAlpha', 'glowSize', 'glowCss'], ul: ['ul', 'ulThick', 'ulColor', 'ulHex', 'ulAlpha'] };
/** The name properties that differ from the style's own sheet */
export function namesTouched(p) {
    const pc = pieceOf(p, 'names');
    // 3.76: over a brought-in style's name design, the rows that differ from its values are written too
    if (pc !== 'ygg' && !PORT_LOOKS.includes(pc)) return [];
    const n = { ...NAMES_VALUES, ...p.names }, area = partsOf(p).names;
    const base = PORT_LOOKS.includes(pc) ? lookNames(pc) : lookNames(OWN_LOOKS.includes(area) && !ROW_LOOKS.includes(area) ? area : 'none');   // 3.59: the row-only styles' names are written out
    return Object.keys(GROUPS).filter(g => GROUPS[g].some(k => String(n[k] ?? '') !== String(base[k] ?? '')));
}
export function nameCss(p) {
    const n = { ...NAMES_VALUES, ...p.names }, d = nameDecls(n);
    const touched = namesTouched(p);
    const out = [`#lrt-body .lrt-pv-name { ${Object.values(d).join(' ')} }`];
    if (touched.length) out.unshift(`html.lrt-on #chat .mes .ch_name .name_text { ${touched.map(g => d[g]).join(' ')} }`);   // colours: textColourCss
    return out.join('\n') + '\n';
}

export function buildLayoutCss() {
    const l = layout(), out = [];
    const pct = num(l.pct, 30, 100, 85), px = num(l.px, 320, 4000, 1000);
    if (l.widthMode === 'pct') out.push(`@media (min-width: 1001px) { :root:root { --sheldWidth: calc((100vw - var(--lrt-rail-space)) * ${pct / 100}) !important; } }`);
    if (l.widthMode === 'px') out.push(`@media (min-width: 1001px) { :root:root { --sheldWidth: min(${px}px, calc(100vw - var(--lrt-rail-space))) !important; } }`);
    // message style
    out.push(`@media (min-width: 1001px) { :root:root { --vr-avatar-w: ${num(l.avatarW, 60, 400, 175)}px; } }`);
    const text = num(l.textSize, 70, 160, 100), lh = num(l.lineH, 1.1, 2.4, 1.6), gap = num(l.gap, 0, 48, 10);
    out.push(`:root:root { --lrt-scrim-dim: ${num(l.scrimDim, 0, 90, 55) / 100}; --lrt-scrim-blur: ${num(l.scrimBlur, 0, 24, 6)}px; --lrt-panel-alpha: ${num(l.panelAlpha, 50, 100, 92)}%; }`);
    out.push(`:root:root { --lrt-avatar: ${num(l.avatarSize, 24, 400, 48)}px; --lrt-text-size: ${text}%; --vr-text-size: ${text}%; --lrt-text-k: ${text / 100}; --lrt-line-h: ${lh}; --lrt-line-k: ${+(lh / 1.6).toFixed(4)}; --vr-line-h: ${lh}; --vr-parch-a: ${num(l.paperA, 40, 100, 100)}%; --lrt-mes-gap: ${gap}px; --vr-mes-gap: ${gap}px; }`);
    return out.join('\n');
}
