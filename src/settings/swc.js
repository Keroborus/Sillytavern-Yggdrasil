// 3.53: the swipe controls as rows. 3.54: the arrows get their own rows, a layout puts the arrows and the
// number on one row (‹ 2/5 ›), and padding is set side by side (Style's own, or four sizes).
// Every row starts on the style's own, which writes nothing. p.swc holds the values; src/theme/swccss.js
// writes them; src/features/swcount.js rewrites the number's text; src/features/swipes.js moves the
// left arrow into the row when a row layout is chosen.

const OWN1 = ['own', "Style's own"];
export const PAD_DEFAULT = { mode: 'own', t: 0, r: 0, b: 0, l: 0, link: true };
export const SWC_DEFAULTS = {
    // the layout
    layout: 'own', side: 'right', gap: 4,
    // the arrows
    aShape: 'own', aFill: 'own', aSet: 'fa', aLeft: 'chevron-left', aRight: 'chevron-right', aMirror: true, aFillHex: '', aBorder: 'own', aBorderHex: '', aInk: 'own', aInkHex: '', aSize: 0, aGlyph: 'own', aPad: { ...PAD_DEFAULT },
    // the number
    shape: 'own', fill: 'own', fillHex: '', border: 'own', borderHex: '', ink: 'own', inkHex: '',
    font: 'own', size: 0, bold: 'own', pad: { ...PAD_DEFAULT }, format: 'own',
    // 3.85.3: room round the whole row (arrows and number together), from the box's edges
    rowPad: { ...PAD_DEFAULT },
};
export const SWC_LAYOUTS = [OWN1, ['around', '‹ 2/5 ›'], ['after', '‹ › 2/5'], ['before', '2/5 ‹ ›'], ['numtop', '2/5 over ‹ ›'], ['numbottom', '‹ › over 2/5']];   // 3.84.9: stacked
export const SWC_SIDES = [['left', 'Left'], ['center', 'Centre'], ['right', 'Right']];
export const SWC_ASHAPES = [OWN1, ['plain', 'Plain'], ['square', 'Square'], ['rounded', 'Rounded'], ['round', 'Round'], ['plaque', 'Plaque'], ['slant', 'Slanted'], ['pixel', 'Pixel']];
export const SWC_GLYPHS = [OWN1, ['chevron', '❯'], ['angle', '›'], ['caret', '▸'], ['arrow', '→'], ['custom', 'Your own']];
export const SWC_SHAPES = [OWN1, ['plain', 'Plain'], ['pill', 'Pill'], ['box', 'Box'], ['soft', 'Rounded'], ['round', 'Badge'], ['under', 'Underline'], ['plaque', 'Plaque'], ['slant', 'Slanted'], ['pixel', 'Pixel']];
export const SWC_FILLS = [OWN1, ['none', 'None'], ['tint', 'Tint'], ['surface', 'Surface'], ['accent', 'Accent'], ['custom', 'Your own']];
export const SWC_BORDERS = [OWN1, ['none', 'None'], ['line', 'Line'], ['accent', 'Accent'], ['custom', 'Your own']];
export const SWC_INKS = [OWN1, ['muted', 'Muted'], ['text', 'Text'], ['accent', 'Accent'], ['custom', 'Your own']];
export const SWC_FONTS = [OWN1, ['ui', 'Interface'], ['chat', 'Chat'], ['head', 'Heading'], ['mono', 'Mono']];
export const SWC_BOLDS = [OWN1, ['normal', 'Regular'], ['bold', 'Bold']];
export const SWC_FORMATS = [OWN1, ['slash', '2/5'], ['spaced', '2 / 5'], ['of', '2 of 5'], ['current', '2'], ['word', 'Reply 2 of 5']];

export function migrateSwc(p) {
    const old = p.swc || {};
    p.swc = { ...SWC_DEFAULTS, ...old };
    // 3.54: the number's two paddings became four sides
    if (!old.pad && (Number(old.padX) || Number(old.padY))) {
        const x = Number(old.padX) || 0, y = Number(old.padY) || 0;
        p.swc.pad = { mode: 'set', t: y, r: x, b: y, l: x, link: x === y };
    }
    delete p.swc.padX; delete p.swc.padY;
    p.swc.pad = { ...PAD_DEFAULT, ...(p.swc.pad || {}) };
    p.swc.aPad = { ...PAD_DEFAULT, ...(p.swc.aPad || {}) };
    p.swc.rowPad = { ...PAD_DEFAULT, ...(p.swc.rowPad || {}) };
    return p;
}
