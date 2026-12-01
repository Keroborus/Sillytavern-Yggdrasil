// Swipe controls. SillyTavern puts the swipe arrows and the counter beside
// the message bubble (children of .mes), so in looks where the bubble is
// narrower than the row (Tavern) they float off in the margin. Move them into
// the bubble (.mes_block) so css/core.css can sit them in its bottom-right
// corner. SillyTavern finds them with descendant selectors ('.last_mes
// .swipe_right', messageElement.find('.swipes-counter')), so this is safe.

const PARTS = ['.swipe_left', '.swipeRightBlock'];

// 3.54: Swipes → Layout ‹ 2/5 ›: the left arrow joins the right arrow and the number in .swipeRightBlock
// (html.lrt-swl-row), so the three lay out in one row; otherwise it goes back beside the block
const rowLayout = () => document.documentElement.classList.contains('lrt-swl-row');
function tuck(mes) {
    if (!(mes instanceof HTMLElement) || !mes.classList.contains('mes')) return;
    const block = mes.querySelector(':scope > .mes_block');
    if (!block) return;
    for (const sel of PARTS) {
        const el = mes.querySelector(`:scope > ${sel}`);
        if (el) block.appendChild(el);
    }
    const left = mes.querySelector('.swipe_left'), right = block.querySelector(':scope > .swipeRightBlock');
    if (!left || !right) return;
    if (rowLayout()) { if (left.parentElement !== right) right.prepend(left); }
    else if (left.parentElement !== block) block.insertBefore(left, right);
}
/** Called by apply() after the classes are set: moves the left arrows to suit the layout */
export function placeSwipes() {
    document.querySelectorAll('#chat > .mes').forEach(tuck);
}

export function tuckAllSwipes() {
    document.querySelectorAll('#chat > .mes').forEach(tuck);
}

export function watchSwipes() {
    const chat = document.getElementById('chat');
    if (!chat) return;
    tuckAllSwipes();
    new MutationObserver(list => {
        for (const m of list) m.addedNodes.forEach(tuck);
    }).observe(chat, { childList: true });
}
