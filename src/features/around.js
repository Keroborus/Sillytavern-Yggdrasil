// 3.31: tape, a pin or a paper clip on the avatar (Avatar → Around the avatar) is drawn on its own small
// element in each message's picture column, so it works with every avatar design. (It used the column's
// ::after, which the Grimoire and Thornfield designs need for their seal and frame.)
import { ctx } from '../st.js';
import { measureOutside } from '../theme/apply.js';   // 3.33: Outside needs the picture's width once a chat opens

const ON = ['lrt-pc-around-tape', 'lrt-pc-around-pin', 'lrt-pc-around-clip', 'lrt-pc-around-goldring', 'lrt-pc-around-hudring', 'lrt-pc-around-decoframe', 'lrt-pc-around-runering'];   // 3.57: the frames too
const wanted = () => ON.some(c => document.documentElement.classList.contains(c));

function add(mes) {
    const col = mes?.querySelector?.(':scope > .mesAvatarWrapper');
    if (!col || col.querySelector(':scope > .lrt-around')) return;
    const i = document.createElement('i');
    i.className = 'lrt-around';
    i.setAttribute('aria-hidden', 'true');
    col.append(i);
}
const addAll = () => { if (wanted()) { document.querySelectorAll('#chat > .mes').forEach(add); measureAround(); } };
// 3.57: the frames are sized and centred on the picture as drawn (a brought-in design sets its own size)
let m1 = 0, m2 = 0;
function measureNow() {
    const root = document.documentElement, av = document.querySelector('#chat .mes .mesAvatarWrapper .avatar');
    const col = av?.closest('.mesAvatarWrapper');
    if (!av || !col || !av.offsetWidth) return;
    const a = av.getBoundingClientRect(), c = col.getBoundingClientRect();
    root.style.setProperty('--lrt-av-box', `${Math.round(a.width)}px`);
    root.style.setProperty('--lrt-av-cy', `${Math.round(a.top - c.top + a.height / 2)}px`);
    root.style.setProperty('--lrt-av-cx', `${Math.round(a.left - c.left + a.width / 2)}px`);
}
export function measureAround() {
    if (!wanted()) return;
    requestAnimationFrame(measureNow);
    clearTimeout(m1); m1 = setTimeout(measureNow, 450);
    clearTimeout(m2); m2 = setTimeout(measureNow, 1500);
}

export function initAround() {
    const c = ctx();
    for (const name of ['CHAT_CHANGED', 'MORE_MESSAGES_LOADED']) if (c.eventTypes[name]) c.eventSource.on(c.eventTypes[name], () => setTimeout(() => { addAll(); measureOutside(); }, 0));
    const chat = document.getElementById('chat');
    if (chat) new MutationObserver(recs => {
        if (!wanted()) return;
        for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1 && n.classList.contains('mes')) add(n);
    }).observe(chat, { childList: true });
    // switching the option on fills in the messages already there
    new MutationObserver(addAll).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    addAll();
}
