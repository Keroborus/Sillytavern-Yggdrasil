// 3.11: the lightbulb for hidden thinking. With Chat Layout → Thinking set to
// Hidden, the thinking block stays out of sight; this button, in each
// message's own button row (beside the pencil), shows it and hides it again.
// css/thinking.css only shows the button in Hidden mode and only on messages
// that have thinking, so the button is simply added to every message.

const BTN = 'lrt-think-btn';

function addButton(mes) {
    if (!(mes instanceof HTMLElement) || !mes.classList.contains('mes')) return;
    const row = mes.querySelector('.mes_buttons');
    if (!row || row.querySelector('.' + BTN)) return;
    const b = document.createElement('div');
    b.className = `mes_button ${BTN} fa-solid fa-lightbulb`;
    b.title = 'Show thinking';
    b.setAttribute('role', 'button');
    b.tabIndex = 0;
    // before the pencil, so it sits with the buttons that are always shown
    const edit = row.querySelector(':scope > .mes_edit');
    row.insertBefore(b, edit || null);
}

function toggle(btn) {
    const mes = btn.closest('.mes');
    if (!mes) return;
    const on = !mes.classList.contains('lrt-think-shown');
    mes.classList.toggle('lrt-think-shown', on);
    btn.title = on ? 'Hide thinking' : 'Show thinking';
    const details = mes.querySelector('.mes_reasoning_details');
    if (details && on) details.open = true;
}

export function watchThinking() {
    const chat = document.getElementById('chat');
    if (!chat) return;
    chat.querySelectorAll(':scope > .mes').forEach(addButton);
    new MutationObserver(list => {
        for (const m of list) m.addedNodes.forEach(addButton);
    }).observe(chat, { childList: true });
    chat.addEventListener('click', e => {
        const b = e.target instanceof Element && e.target.closest('.' + BTN);
        if (!b) return;
        e.stopPropagation();
        toggle(b);
    });
    chat.addEventListener('keydown', e => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof Element && e.target.classList.contains(BTN)) { e.preventDefault(); toggle(e.target); }
    });
}
