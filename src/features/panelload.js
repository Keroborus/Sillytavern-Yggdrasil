// 3.87: the settings (everything in src/panel/) are a file of their own, dist/bundle/panel.js, loaded the first
// time they're needed: when the Extensions panel or the Customize window opens. Until then there is only the
// section's heading in Extensions. Anything outside src/panel/ goes through here instead of importing it.
import { VERSION } from '../settings/defaults.js';

const PANEL = './panel.js?v=' + VERSION;   // beside the built file; by name, so the bundler leaves it alone
let panel = null, loading = null;

/** The section in Extensions, with an empty drawer until the settings load. */
export const panelShell = () => `
<div class="inline-drawer" id="lrt-panel">
  <div class="inline-drawer-toggle inline-drawer-header">
    <b>Yggdrasil</b>
    <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
  </div>
  <div class="inline-drawer-content">
  <div id="lrt-drawer" class="lrt-ui"><p class="lrt-note">Loading the settings…</p></div>
  </div>
</div>`;

/** Loads the settings once; every caller gets the same promise. A failed load can be tried again. */
export function loadPanel() {
    return loading ??= import(PANEL).then(m => { m.start(); loadPanel.done?.(); return (panel = m); }).catch(e => {
        loading = null;
        console.error('[Yggdrasil] the settings could not load', e);
        toastr.error('The settings didn\'t load. Reload the page (Ctrl+F5) and try again.', 'Yggdrasil');
        throw e;
    });
}
const quiet = () => { /* loadPanel already said so */ };

/** Opens Extensions or scrolls to the section: get the settings ready. */
export function watchPanel() {
    const el = document.getElementById('lrt-panel');
    if (!el) return;
    $(document).on('click.lrtload', '#extensions-settings-button', () => loadPanel().catch(quiet));
    // however else the section gets opened
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) loadPanel().catch(quiet); });
    io.observe(el);
    loadPanel.done = () => { io.disconnect(); $(document).off('click.lrtload'); };
}

export const customizeOpen = () => { const cz = document.getElementById('lrt-cz'); return !!cz && !cz.hidden; };
export const toggleCustomize = () => loadPanel().then(m => m.toggleCustomize(), quiet);
/** Brings the settings up to date; nothing to do while they aren't loaded (they sync when they start). */
export const syncPanel = () => panel?.syncPanel();
export const snapPhoneShared = () => panel?.snapPhoneShared();
