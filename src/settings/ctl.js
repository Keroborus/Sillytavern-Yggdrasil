// 3.49: the fields and buttons inside panels and dialogs, the scrollbars and the "is typing" line as plain
// choices, the same way as the panels and the typing box. Every row starts on "The style's own": then
// nothing is written for it and the style's sheet draws it exactly as before.
//
// Where the values live:
//   p.ctl   fields and buttons (CTL_DEFAULTS)
//   p.scr   scrollbars (SCR_DEFAULTS)
//   p.typ   the "is typing" line (TYP_DEFAULTS)
// The old lists (iface.controls, iface.scroll, iface.typing) and glass.scrollColor are written into them once.

const OWN1 = ['own', "Style's own"];

export const CTL_DEFAULTS = {
    fill: 'own', bFill: 'own',
    border: 'own', thick: 1, color: 'strong', hex: '',
    corners: 'own', shadow: 'own', ink: 'own', font: 'own',
    bCase: 'own', hover: 'own', focus: 'own', ticks: 'own', bShape: 'own',
};
export const CTL_FILLS = [OWN1, ['none', 'None'], ['surface', 'Surface'], ['surface2', 'Raised'], ['surface3', 'Raised more'], ['deep', 'Deep']];
export const CTL_BORDERS = [OWN1, ['none', 'None'], ['line', 'A line']];
export const CTL_COLORS = [['faint', 'Faint line'], ['strong', 'Line'], ['accentline', 'Soft accent'], ['accent', 'Accent'], ['text', 'Text'], ['custom', 'Your own']];
export const CTL_CORNERS = [OWN1, ['square', 'Square'], ['small', 'Slightly round'], ['theme', "The theme's rounding"], ['pill', 'Fully round']];
export const CTL_SHADOWS = [OWN1, ['none', 'None'], ['inset', 'Pressed in'], ['hard', 'Hard offset']];
export const CTL_INKS = [OWN1, ['text', 'Text'], ['accent', 'Accent']];
export const CTL_FONTS = [OWN1, ['ui', 'Interface'], ['mono', 'Mono']];
export const CTL_CASES = [OWN1, ['none', 'As written'], ['caps', 'Capitals'], ['bold', 'Bold']];
export const CTL_BSHAPES = [OWN1, ['plaque', 'Plaque'], ['slant', 'Slanted'], ['pixel', 'Pixel']];   // 3.56
export const CTL_HOVERS = [OWN1, ['soft', 'A soft tint'], ['accent', 'Accent outline and text'], ['fill', 'Filled with the accent'], ['press', 'Pressed down when clicked']];
export const CTL_FOCUS = [OWN1, ['ring', 'Accent line and ring'], ['glow', 'Accent line and glow']];
export const CTL_TICKS = [OWN1, ['accent', 'Accent'], ['text', 'Text']];

export const SCR_DEFAULTS = { show: 'own', width: 'own', color: 'own', hex: '', track: 'own', corners: 'own' };
export const SCR_SHOWS = [OWN1, ['shown', 'Shown'], ['hidden', 'Hidden']];
export const SCR_WIDTHS = [OWN1, ['thin', 'Thin'], ['medium', 'Medium'], ['thick', 'Thick']];
export const SCR_COLORS = [OWN1, ['line', 'Line'], ['accentline', 'Soft accent'], ['accent', 'Accent'], ['custom', 'Your own']];
export const SCR_TRACKS = [OWN1, ['clear', 'Clear'], ['filled', 'Filled']];
export const SCR_CORNERS = [OWN1, ['round', 'Round'], ['square', 'Square']];

export const TYP_DEFAULTS = { shape: 'own', color: 'own', font: 'own', type: 'own', size: 'own', cursor: 'own' };
export const TYP_SHAPES = [OWN1, ['bare', 'Just the words'], ['pill', 'A small pill']];
export const TYP_COLORS = [OWN1, ['faint', 'Faint'], ['muted', 'Muted'], ['text', 'Text'], ['accent', 'Accent']];
export const TYP_FONTS = [OWN1, ['ui', 'Interface'], ['mono', 'Mono']];
export const TYP_TYPES = [OWN1, ['none', 'As written'], ['italic', 'Italic'], ['caps', 'Spaced capitals']];
export const TYP_SIZES = [OWN1, ['normal', 'Normal'], ['small', 'Small'], ['smaller', 'Smaller']];
export const TYP_CURSORS = [OWN1, ['none', 'None'], ['blink', 'A blinking _']];

// Yggdrasil's old designs, as values
const OLD_CTL = {
    plain: { fill: 'none', bFill: 'none', border: 'line', thick: 1, color: 'strong', corners: 'small', shadow: 'none', font: 'ui', hover: 'soft' },
    matched: { fill: 'surface2', bFill: 'surface3', border: 'line', thick: 1, color: 'faint', corners: 'theme', shadow: 'inset', ink: 'text', hover: 'accent', focus: 'ring', ticks: 'accent' },
    terminal: { fill: 'deep', bFill: 'none', border: 'line', thick: 1, color: 'accentline', corners: 'square', shadow: 'none', ink: 'accent', font: 'mono', bCase: 'caps', hover: 'fill', focus: 'glow', ticks: 'accent' },
    inked: { fill: 'surface', bFill: 'surface2', border: 'line', thick: 2, color: 'text', corners: 'square', shadow: 'hard', bCase: 'bold', hover: 'press', ticks: 'text' },
};
const OLD_SCR = {
    thin: { show: 'shown', width: 'thin', color: 'line', track: 'clear', corners: 'round' },
    accent: { show: 'shown', width: 'medium', color: 'accentline', track: 'clear', corners: 'round' },
    block: { show: 'shown', width: 'thick', color: 'accent', track: 'filled', corners: 'square' },
    hidden: { show: 'hidden' },
};
const OLD_TYP = {
    quiet: { shape: 'bare', color: 'faint', type: 'italic', size: 'small' },
    pill: { shape: 'pill', color: 'muted' },
    terminal: { shape: 'bare', color: 'accent', font: 'mono', type: 'caps', size: 'smaller', cursor: 'blink' },
};

/** Brings a theme's three pieces up to date (safe to run again) */
export function migrateCtl(p) {
    const f = p.iface ??= {}, g = p.glass ??= {};
    p.ctl = { ...CTL_DEFAULTS, ...(p.ctl || {}), ...(OLD_CTL[f.controls] || {}) };
    p.scr = { ...SCR_DEFAULTS, ...(p.scr || {}), ...(OLD_SCR[f.scroll] || {}) };
    p.typ = { ...TYP_DEFAULTS, ...(p.typ || {}), ...(OLD_TYP[f.typing] || {}) };
    if (String(g.scrollColor || '').trim()) { p.scr.color = 'custom'; p.scr.hex = String(g.scrollColor).trim(); }
    delete f.controls; delete f.scroll; delete f.typing; delete g.scrollColor;
    return p;
}
