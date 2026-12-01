// 3.33.1: SillyTavern's style.css lifts the menu bar over moving and maximised panels with a rule
// anchored on <body>:
//   body:has(.drawer-content.maximized) #top-settings-holder:has(.drawer-content.openDrawer:not(.fillLeft):not(.fillRight)),
//   body:has(.drawer-content.open) …, body:has(#character_popup.open) … { z-index: 4005 }
// A :has() on <body> makes Chrome re-check the whole page whenever almost anything on it changes, so
// pointing at things in an open panel (Worlds/Lorebooks, with its many small hover changes) restyled
// every element each time: the flicker. The rule is swapped for the same one keyed on a class that is
// set here, only when one of the three things appears or goes. Same layers as before, Yggdrasil on or off.

const BODY_RULE = /^body:has\(\.drawer-content\.maximized\)\s*#top-settings-holder/;
const CSS = 'html.lrt-stz.lrt-stz #top-settings-holder:has(.drawer-content.openDrawer:not(.fillLeft):not(.fillRight)) { z-index: 4005; }';

function swapRule() {
    for (const ss of document.styleSheets) {
        if (!/\/style\.css(\?|$)/.test(ss.href || '')) continue;
        let rules;
        try { rules = ss.cssRules; } catch { continue; }
        for (let i = rules.length - 1; i >= 0; i--) {
            if (BODY_RULE.test(rules[i].selectorText || '')) { ss.deleteRule(i); return true; }
        }
    }
    return false;
}

// 3.64.6: a live list of the few panels instead of a search of the whole page. The old querySelector walked
// every element (about 3 ms on a long chat) once per frame while a reply streamed.
const drawers = document.getElementsByClassName('drawer-content');
const lifted = () => {
    for (const d of drawers) if (d.classList.contains('maximized') || d.classList.contains('open')) return true;
    return !!document.getElementById('character_popup')?.classList.contains('open');
};

export function initStzFix() {
    if (!swapRule()) return;   // a SillyTavern without that rule: nothing to do
    const style = document.createElement('style');
    style.id = 'lrt-stz-css';
    style.textContent = CSS;
    document.head.append(style);
    const root = document.documentElement;
    let queued = false;
    const check = () => { queued = false; const on = lifted(); if (root.classList.contains('lrt-stz') !== on) root.classList.toggle('lrt-stz', on); };
    // class changes anywhere: one cheap check per frame, and the page class only changes when the answer does
    // 3.64.6: only changes that can open or close one of the three things count. Streaming, message edits
    // and the Customize window change classes all the time and used to trigger a check each frame.
    const counts = n => n.nodeType === 1 && (n.classList.contains('drawer-content') || n.id === 'character_popup' || !!n.getElementsByClassName('drawer-content').length);
    new MutationObserver(recs => {
        if (queued) return;
        for (const r of recs) {
            if (r.type === 'attributes' ? (r.target.classList.contains('drawer-content') || r.target.id === 'character_popup')
                : [...r.addedNodes, ...r.removedNodes].some(counts)) { queued = true; requestAnimationFrame(check); return; }
        }
    })
        .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });
    check();
}
