// 3.87: the settings' own file (dist/bundle/panel.js), started by src/features/panelload.js on first use.
import { drawerHtml } from './template.js';
import { bindDrawer, setPanelReady, syncPanel, snapPhoneShared } from './panel.js';
import { bindCustomizeButton, toggleCustomize } from './customize.js';

export function start() {
    const el = document.getElementById('lrt-drawer');
    if (el) el.outerHTML = drawerHtml();
    setPanelReady();
    bindDrawer();   // 3.34: the Customize window is built the first time it opens
    bindCustomizeButton();
    syncPanel();
}
export { syncPanel, snapPhoneShared, toggleCustomize };
