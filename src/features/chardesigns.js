// 3.25: the full-screen editors are gone, but the character editor's Design tab saved colours,
// gradients and banners on character cards (data.extensions.nameColor, dialogueColor, boxColor
// and wl_design), and those showed in the chat while the editor was switched on. So they keep
// showing: if the editor was on and any character has a design, the small part that draws them
// (expanded/charDrawer) is loaded; otherwise nothing is.

import { ensureSettings } from '../../expanded/settings.js';

const KEYS = ['nameColor', 'dialogueColor', 'boxColor', 'bannerMode', 'nameGradient', 'dialogueGradient', 'boxGradient', 'nameOutlineWidth', 'dialogueOutlineWidth'];

export function hasCharDesigns() {
    const chars = SillyTavern.getContext().characters || [];
    return chars.some(c => typeof c?.json_data === 'string' && KEYS.some(k => c.json_data.includes(`"${k}"`)));
}

export async function keepCharDesigns() {
    try {
        const s = ensureSettings();
        if (!s.charDrawerExpanded && !s.charDrawerTakeover) return;
        // characters load a little after extensions start
        for (let i = 0; i < 20 && !(SillyTavern.getContext().characters || []).length; i++) await new Promise(r => setTimeout(r, 500));
        if (!hasCharDesigns()) return;
        s.charDrawerTakeover = false;   // the tabbed character popup was the editors' too: only the designs stay
        (await import('../../expanded/charDrawer/index.js')).initCharDrawer();
        console.info('[Yggdrasil] character designs from the old character editor are still drawn');
    } catch (e) {
        console.warn('[Yggdrasil] character designs', e);
    }
}
