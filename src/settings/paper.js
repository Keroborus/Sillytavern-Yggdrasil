// 3.20: Paper. Typewriter, Grimoire and Thornfield draw their chat column as a
// page in the theme's Background colour, and Background was also the desk
// around it. Paper splits the two: the page (and everything the look styles
// on it) uses Paper, and Background is only what's behind the chat column.
// Empty Paper means "same as Background", so nothing changes until you split
// them; the panel fills Paper in with the old colour the first time you
// change Background on one of these looks.
import { okColor } from '../util/sanitize.js';
import { PAPER_LOOKS, PROSE_EM_LOOKS } from './defaults.js';

export { PAPER_LOOKS };

const hex = v => { const c = okColor(v); return c && /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : null; };

// the page colour the look uses, or null when it has no separate page
export function paperOf(p) {
    if (!PAPER_LOOKS.includes(p?.look)) return null;
    return hex(p.colors?.paper) || hex(p.colors?.bg);
}

// { paper, backdrop } when the page and the area behind it differ, else null
export function paperSplit(p) {
    const paper = PAPER_LOOKS.includes(p?.look) ? hex(p.colors?.paper) : null, bg = hex(p?.colors?.bg);
    return paper && bg && paper !== bg ? { paper, backdrop: bg } : null;
}

// before Background changes on a page look: keep the page as it was
export function keepPaper(p) {
    if (PAPER_LOOKS.includes(p?.look) && !hex(p.colors?.paper) && hex(p.colors?.bg)) p.colors.paper = hex(p.colors.bg);
}

// 3.21: before Italics changes on a look whose plain text is drawn in it
// (Typewriter): keep the plain text as it was, in Chat text
export function keepProse(p) {
    if (PROSE_EM_LOOKS.includes(p?.look) && !hex(p.colors?.chatText) && hex(p.colors?.em)) p.colors.chatText = hex(p.colors.em);
}
