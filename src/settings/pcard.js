// 3.63: the portrait card. Each message becomes one card: a large portrait on the left that fades
// into a dark band at its foot (the name and the details sit in the band), the message in the
// middle, and the message's buttons and swipes in a column on the right, in a bar under the box,
// or in a bar between messages. On phones the card goes flat: a small round picture, the name, a
// line, then the details, with the buttons and swipes in a bar under the text.
// Lore used (chips under a reply naming the lorebook entries it used) is recorded by Lorekeeper
// 2.4.0 and drawn here; it works with any message layout, not only the card.
// p.pcard holds the values; src/features/pcard.js draws the parts and css/pcard.css lays them out.

export const PCARD_DEFAULTS = {
    on: false,
    width: 230,          // the portrait's width on computers (px)
    fade: 42,            // where the dark band starts, from the top of the picture (%)
    art: true,           // the full-size picture instead of the avatar thumbnail
    actions: 'side',     // side, bar (attached under the box), between (in the gap under the message), st (SillyTavern's own)
    swipes: 'numbers',   // numbers (1 2 3 …, paged past 5), st (SillyTavern's own arrows)
    latest: true,        // the newest message gets an accent ring
    travel: true,        // 3.64.2: the picture (with its name and details) travels down long replies
    shape: '2:3',        // 3.64.3: the picture's shape: 3:4, 2:3 or 9:16 (width : height)
    phone: 'flat',       // flat (small picture, the name line), card (the card, narrower)
    lore: false,         // Lore used chips (any layout)
    loreAlways: 'fold',  // always-on entries: fold (one "+N always on" chip), show, hide
    loreMax: 6,          // 3.63.1: chips shown before "+N more" (0: all)
    loreWhy: 'chip',     // 3.65.0: the keyword that brought an entry in (Lorekeeper 2.5.0): chip, tip (on hover), off
    loreGroup: 'none',   // 3.65.0: none (prompt order), book (grouped under each lorebook's name)
    loreHide: [],        // 3.65.0: lorebooks whose entries aren't shown as chips
    loreClick: 'card',   // 3.68.0: a chip opens a card about its entry (card), or the entry in Lorekeeper (open)
};
export const PCARD_ACTIONS = [['side', 'A column on the right'], ['bar', 'A bar under the box'], ['between', 'A bar between messages'], ['st', "SillyTavern's own"]];
export const PCARD_SHAPES = [['3:4', '3:4, shorter'], ['2:3', '2:3'], ['9:16', '9:16, taller']];
export const PCARD_SHAPE_K = { '3:4': 4 / 3, '2:3': 1.5, '9:16': 16 / 9 };
export const PCARD_SWIPES = [['numbers', 'Numbers (1 2 3 …)'], ['st', "SillyTavern's arrows"]];
export const PCARD_PHONES = [['flat', 'Flat: small picture, name line'], ['card', 'The card, narrower']];
export const LORE_WHY = [['chip', 'On the chip'], ['tip', 'On hover only'], ['off', 'Not shown']];
export const LORE_CLICK = [['card', 'A card about the entry'], ['open', 'Lorekeeper']];
export const LORE_GROUP = [['none', 'In prompt order'], ['book', 'Grouped by lorebook']];
export const LORE_ALWAYS = [['fold', 'One chip: "+N always on"'], ['show', 'A chip each'], ['hide', 'Left out']];

// 3.74: Lore used is one setting for every theme (ui().lore, same keys), as the chips are about the story,
// not the look. Seeded once from the theme shown (or any theme that had them on).
export const LORE_KEYS = ['lore', 'loreAlways', 'loreMax', 'loreWhy', 'loreGroup', 'loreHide', 'loreClick'];
export function migrateLore(s) {
    if (s.ui.lore) return;
    const themes = Object.values(s.profiles || {});
    const from = [s.profiles?.[s.active], ...themes].find(t => t?.pcard?.lore) || s.profiles?.[s.active] || {};
    const lore = {};
    for (const k of LORE_KEYS) lore[k] = structuredClone(from.pcard?.[k] ?? PCARD_DEFAULTS[k]);
    if (!Array.isArray(lore.loreHide)) lore.loreHide = [];
    s.ui.lore = lore;
}
export function migratePcard(p, loreOn = false) {
    p.pcard = { ...PCARD_DEFAULTS, ...(p.pcard || {}) };
    // 3.85.1: whether the Lore used chips show is the theme's again (how they look stays shared, ui().lore).
    // Each theme starts from the shared switch as it was.
    if (typeof p.pcard.loreShow !== 'boolean') p.pcard.loreShow = !!loreOn;
    if (!Array.isArray(p.pcard.loreHide)) p.pcard.loreHide = [];
    return p;
}
