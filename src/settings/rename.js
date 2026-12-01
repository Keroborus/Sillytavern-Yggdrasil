// Asgard Rail became Yggdrasil in 2.19. On the first start under the new name,
// its settings (profiles, layout, full-screen editors) are copied across. The
// old ones are left where they are, so nothing is lost if the old folder is
// still installed.

import { extension_settings, extensionNames } from '../../../../../extensions.js';
import { saveSettingsDebounced } from '../../../../../../script.js';
import { MODULE } from './defaults.js';

const OLD = 'asgardRail';
const OLD_XW = 'asgardRailExpanded';
const NEW_XW = 'yggdrasilExpanded';
export const OLD_FOLDER = 'third-party/SillyTavern-AsgardRail';

export function adoptOldSettings() {
    let moved = false;
    if (!extension_settings[MODULE] && extension_settings[OLD]) {
        extension_settings[MODULE] = structuredClone(extension_settings[OLD]);
        moved = true;
    }
    if (!extension_settings[NEW_XW] && extension_settings[OLD_XW]) {
        extension_settings[NEW_XW] = structuredClone(extension_settings[OLD_XW]);
        moved = true;
    }
    if (moved) {
        saveSettingsDebounced();
        console.info('[Yggdrasil] settings copied from Asgard Rail');
    }
    // 3.23.1: once Yggdrasil has its own settings and the old copy is off, the old ones (some 47 KB,
    // loaded and saved with every settings write) are removed
    if (!moved && extension_settings[MODULE] && !oldStillOn() && (extension_settings[OLD] || extension_settings[OLD_XW])) {
        delete extension_settings[OLD];
        delete extension_settings[OLD_XW];
        saveSettingsDebounced();
        console.info('[Yggdrasil] removed the old Asgard Rail settings');
    }
    return moved;
}

/** True when the old Asgard Rail folder is installed and switched on as well. */
export function oldStillOn() {
    try {
        return extensionNames.includes(OLD_FOLDER) && !(extension_settings.disabledExtensions || []).includes(OLD_FOLDER);
    } catch { return false; }
}
