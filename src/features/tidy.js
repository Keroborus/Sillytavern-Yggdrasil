// 3.64.7: settings left behind by extensions that are no longer installed (checked 27 Nov 2026 against the
// installed ones and SillyTavern itself) are moved, once, to user/files/settings-archive-removed-extensions.json.
// SillyTavern writes the whole settings file on every save, so these were written again each time.
// The archive keeps them, so an extension installed again can have its settings copied back by hand.
// Installed-but-switched-off extensions (Memory Books, WorldInfo Drawer) keep theirs.

import { ctx } from '../st.js';
import { store } from '../settings/store.js';

const FILE = 'settings-archive-removed-extensions.json';
const GONE = ['modern_tavern_ui', 'UIBedazzler', 'EchoText', 'echotext', 'st_copilot', 'charMemory', 'Megumin-Suite',
    'third-party/rpg-companion-sillytavern', 'third-party/Dooms-Enhancement-Suite', 'WorldTracker', 'SillyTavernCharacterGallery',
    'scenepulse', 'yodayoTavernTheme', 'simpleStatTracker', 'BotBrowser', 'deeplore', 'npc_tracker', 'openvault',
    'SillyTavern-TypefaceR', 'Guinevere-UI-Extension', 'seeker', 'CharacterVaultExport', 'npcNames', 'stNicknames'];

function toBase64(text) {
    const bytes = new TextEncoder().encode(text);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(bin);
}

/** Once: archive and remove. Returns the KB moved (0 when there was nothing, or it stays for another try). */
export async function tidyRemovedExtensions() {
    const s = store();
    if (s.tidiedRemoved) return 0;
    const E = ctx().extensionSettings || {};
    const here = GONE.filter(k => k in E);
    if (!here.length) { s.tidiedRemoved = Date.now(); return 0; }
    const data = Object.fromEntries(here.map(k => [k, E[k]]));
    try {
        let old = null;
        try { const r = await fetch('/user/files/' + FILE, { cache: 'no-store' }); if (r.ok) old = await r.json(); } catch { /* none yet */ }
        const body = JSON.stringify({ yggdrasilArchive: 1, at: Date.now(), note: 'Settings of extensions that were no longer installed, moved out of settings.json by Yggdrasil 3.64.7', data: { ...(old?.data || {}), ...data } });
        const up = await fetch('/api/files/upload', { method: 'POST', headers: ctx().getRequestHeaders(), body: JSON.stringify({ name: FILE, data: toBase64(body) }) });
        if (!up.ok) throw new Error('upload ' + up.status);
        const back = await (await fetch('/user/files/' + FILE, { cache: 'no-store' })).json();
        if (here.some(k => JSON.stringify(back?.data?.[k]) !== JSON.stringify(data[k]))) throw new Error('the archive did not read back the same');
    } catch (e) {
        console.warn('[Yggdrasil] settings of removed extensions stay for now', e);
        return 0;
    }
    for (const k of here) delete E[k];
    s.tidiedRemoved = Date.now();
    ctx().saveSettingsDebounced();
    const kb = Math.round(JSON.stringify(data).length / 1024);
    console.log(`[Yggdrasil] moved the settings of ${here.length} removed extensions (${kb} KB) to user/files/${FILE}`);
    return kb;
}
