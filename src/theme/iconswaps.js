// 3.59: single icons swapped from the Icons page (ui.icons.swaps: [{ from, set, name }]), with no CSS to write.
// Each replaces one Font Awesome icon SillyTavern uses (by its name, e.g. book-atlas) wherever it shows,
// with any Font Awesome icon or an icon from one of the sets. Written over the icon set, if one is on.

import { faFont, faContent, iconName, setIcon } from './icons.js';

// six ids: above the icon sets' own rules (css/icons/draw.css), which carry four or five
const S = 'html:not(#lrtw1):not(#lrtw2):not(#lrtw3):not(#lrtw4):not(#lrtw5):not(#lrtw6)';

export function swapsCss(list) {
    const out = [];
    for (const w of Array.isArray(list) ? list : []) {
        const from = iconName(w?.from), name = iconName(w?.name);
        if (!from || !name) continue;
        const sel = `${S} .fa-${from}::before`;
        if (!w.set || w.set === 'fa') {
            const ch = faContent(name);
            if (ch) out.push(`${sel} { content: ${ch} !important; display: inline-block !important; width: auto !important; height: auto !important; background: none !important; -webkit-mask: none !important; mask: none !important; ${faFont(name)} font-style: normal !important; }`);
        } else {
            const u = setIcon(w.set, name);
            if (u) out.push(`${sel} { content: "" !important; display: inline-block !important; width: 1em !important; height: 1em !important; vertical-align: -.125em; background: currentColor !important; -webkit-mask: ${u} center / contain no-repeat !important; mask: ${u} center / contain no-repeat !important; clip-path: none !important; }`);
        }
    }
    return out.join('\n');
}
