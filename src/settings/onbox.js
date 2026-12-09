// 3.55: things that sit on the message box: the name as a tab on its top edge, and ornaments in its
// corners. (The avatar over the box's edge is chat.avPlace: 'edge' or 'corner'.)
// p.onbox holds the values; src/theme/onboxcss.js writes them; src/features/boxdeco.js puts the
// ornament layer into each box and measures where the box's edge is for the tab.

export const ONBOX_DEFAULTS = {
    tab: 'own', tabShape: 'pill', tabFill: 'box', tabFillHex: '', tabBorder: 'line', tabBorderHex: '', tabInk: 'own', tabInkHex: '', tabSide: 'start', tabPad: 10,
    orn: 'none', ornSize: 26, ornColor: 'accent', ornHex: '', ornInset: 6, ornAlpha: 90,
    // 3.56: the box's outline shape
    shape: 'none', shapeDepth: 18, shapeLine: 'single', shapeColor: 'accent', shapeHex: '', shapeWidth: 1.5, shapeGlow: false,
};
export const TAB_PLACES = [['own', "Style's own"], ['edge', 'On the top edge'], ['above', 'A tab above the box']];
export const TAB_SHAPES = [['pill', 'Pill'], ['box', 'Box'], ['rounded', 'Rounded'], ['plaque', 'Plaque'], ['slant', 'Slanted']];
export const TAB_FILLS = [['box', 'As the box'], ['surface', 'Surface'], ['tint', 'Tint'], ['accent', 'Accent'], ['custom', 'Your own']];
export const TAB_BORDERS = [['none', 'None'], ['line', 'Line'], ['accent', 'Accent'], ['custom', 'Your own']];
export const TAB_INKS = [['own', "Name's own"], ['text', 'Text'], ['accent', 'Accent'], ['dark', 'Dark'], ['custom', 'Your own']];
export const TAB_SIDES = [['start', 'Left'], ['center', 'Centre'], ['end', 'Right'], ['speaker', "Speaker's side"]];
export const ORN_KINDS = [['none', 'None'], ['filigree', 'Filigree (Parchment)'], ['deco', 'Art Deco steps'], ['gothic', 'Gothic tips'], ['hud', 'HUD brackets'], ['vine', 'Curl'], ['dot', 'Diamond and dots']];
export const BOX_SHAPES = [['none', "Style's own"], ['banner', 'Banner'], ['chamfer', 'Cut corners'], ['notch', 'HUD notch'], ['ticket', 'Ticket'], ['pixel', 'Pixel steps'], ['deco', 'Deco notches']];   // 3.59: pixel, deco
export const SHAPE_LINES = [['none', 'None'], ['single', 'Single'], ['double', 'Double']];
export const ORN_COLORS = [['accent', 'Accent'], ['text', 'Text'], ['line', 'Line'], ['speaker', 'Speaker'], ['custom', 'Your own']];

export function migrateOnbox(p) {
    p.onbox = { ...ONBOX_DEFAULTS, ...(p.onbox || {}) };
    return p;
}
