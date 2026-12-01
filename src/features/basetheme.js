// The Yggdrasil UI theme (theme/Yggdrasil.json): a SillyTavern theme with the
// same name, for User Settings → UI Theme. It has no custom CSS and only plain
// settings (timestamps on, blur allowed, flat chat), so it never fights the
// extension: while Yggdrasil is on, the active look's colours replace the
// theme's; when it's off, the theme keeps SillyTavern in the same deep green
// and gold. It's added through SillyTavern's own theme import, once.

import { store } from '../settings/store.js';
import { save } from '../st.js';

const NAME = 'Yggdrasil';
const URL_ = new URL('../../theme/Yggdrasil.json', import.meta.url).href;

export const baseThemeInstalled = () => !!document.querySelector(`#themes option[value="${NAME}"]`);
export const baseThemeActive = () => $('#themes').val() === NAME;

/** Add the theme through SillyTavern's own import (so its list knows about it).
 *  The import also makes it the saved choice; that is put back, so adding it never switches. */
export async function installBaseTheme() {
    if (baseThemeInstalled()) return true;
    const { powerUserSettings, saveSettingsDebounced } = SillyTavern.getContext();
    const before = powerUserSettings.theme;
    const input = document.getElementById('ui_preset_import_file');
    if (!input) return false;
    const text = await (await fetch(URL_, { cache: 'no-cache' })).text();
    const file = new File([text], `${NAME}.json`, { type: 'application/json' });
    const dt = new DataTransfer();
    dt.items.add(file);
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    for (let i = 0; i < 30 && !baseThemeInstalled(); i++) await new Promise(r => setTimeout(r, 100));
    await new Promise(r => setTimeout(r, 150));
    if (before && powerUserSettings.theme !== before) {
        powerUserSettings.theme = before;
        $('#themes').val(before);
        saveSettingsDebounced();
    }
    return baseThemeInstalled();
}

/** Switch SillyTavern's UI theme to Yggdrasil (adding it first if needed). */
export async function useBaseTheme() {
    if (!await installBaseTheme()) { toastr.error('Could not add the Yggdrasil UI theme.', 'Yggdrasil'); return; }
    $('#themes').val(NAME).trigger('change');
}

/** First start: add the theme (without switching to it) and say where it is. */
export async function offerBaseTheme() {
    const s = store();
    if (s.baseThemeOffered) return;
    s.baseThemeOffered = true;
    save();
    if (baseThemeInstalled()) return;
    try {
        if (await installBaseTheme()) toastr.info('Pick it in User Settings → UI Theme, or in Yggdrasil → Advanced → Base theme.', 'Yggdrasil UI theme added', { timeOut: 9000 });
    } catch (e) { console.warn('[Yggdrasil] base theme', e); }
}
