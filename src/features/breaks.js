// Scene breaks (3.7). A line holding only --- , *** , ___ (or spaced, like
// "* * *", or ⁂) becomes a real <hr>, whatever is on the lines around it.
// Without this, Markdown reads "text" directly above "---" as a heading and
// swallows the break, and "***" can be eaten by the asterisk fixer. The line
// is rewritten with blank lines round it just before Markdown runs, through
// SillyTavern's message-formatting hooks; code blocks are left alone.

import { store } from '../settings/store.js';
import { ctx } from '../st.js';

const BREAK_LINE = /^[ \t]*(?:([-*_])(?:[ \t]*\1){2,}|⁂|[*•◆◇❖✦][ \t]+[*•◆◇❖✦][ \t]+[*•◆◇❖✦])[ \t]*$/;
const FENCE = /^[ \t]*(```|~~~)/;

export function markBreaks(mes) {
    if (typeof mes !== 'string' || !mes) return mes;
    if (!/[-*_⁂•◆◇❖✦]/.test(mes)) return mes;
    const lines = mes.split('\n');
    let fence = null, changed = false;
    for (let i = 0; i < lines.length; i++) {
        const f = lines[i].match(FENCE);
        if (f) { fence = fence ? (fence === f[1] ? null : fence) : f[1]; continue; }
        if (fence) continue;
        if (BREAK_LINE.test(lines[i])) { lines[i] = '\n---\n'; changed = true; }
    }
    return changed ? lines.join('\n') : mes;
}

let hooked = false;
export function watchBreaks() {
    if (hooked) return;
    const mf = ctx().messageFormatter;
    if (!mf?.addHook) { console.warn('[Yggdrasil] this SillyTavern has no message-formatting hooks; scene breaks are left to Markdown'); return; }
    mf.addHook((mes, info) => {
        if (info?.isReasoning) return mes;
        try { return store().enabled ? markBreaks(mes) : mes; } catch { return mes; }
    }, { stage: mf.stage?.AFTER_REGEX ?? 'afterRegex' });
    hooked = true;
}
