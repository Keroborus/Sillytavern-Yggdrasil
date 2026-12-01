// Settings saved on this device only (browser storage), not in SillyTavern's
// settings, which every device shares: a phone and a PC can each choose.

const MENU_KEY = 'lrt-menu';
// top:    SillyTavern's own top bar (the default)
// rail:   the icon rail you can move to any edge, on screens wider than 1000px
//         (phones and tablets keep SillyTavern's top bar)
// button: one round button that opens a list of the menus
export const MENU_MODES = ['top', 'rail', 'button'];
// before 3.7 "auto" was the rail
const OLD_MODES = { auto: 'rail' };

// SillyTavern's own phone breakpoint; the extension uses the same one
export const PHONE_MAX = 1000;
export const isPhone = () => innerWidth <= PHONE_MAX;

export function menuMode() {
    try {
        let v = localStorage.getItem(MENU_KEY);
        if (OLD_MODES[v]) { v = OLD_MODES[v]; localStorage.setItem(MENU_KEY, v); }
        return MENU_MODES.includes(v) ? v : 'top';
    } catch { return 'top'; }
}
export function setMenuMode(v) {
    try { localStorage.setItem(MENU_KEY, MENU_MODES.includes(v) ? v : 'top'); } catch { /* private window: lasts until reload */ }
}

// the icon rail is on screen: chosen on this device (html.lrt-menu-rail) and wide enough
export const railOn = () => document.documentElement.classList.contains('lrt-menu-rail') && !isPhone();

// where the one-button menu sits (Interface → Menu → Button position; saved with the layout)
export const BTN_POSITIONS = ['tr', 'tl', 'tc', 'br', 'bl', 'bc', 'mr', 'ml'];
