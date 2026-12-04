// Yggdrasil (formerly Asgard Rail) — a SillyTavern UI and theme extension.
// Entry point: start-up and SillyTavern event wiring. Everything else is in src/:
//   settings/  defaults and stored settings (profiles, looks, layout)
//   theme/     turning a profile into CSS variables and classes (text.js: scene
//              breaks and dialogue styles)
//   features/  the rail, resizable and pinned panels, swipes, speaker colours,
//              the portrait, theme conflicts, saved themes (message actions are now their own
//              extension, SillyTavern-MessageActions)
//   panel/     the settings panel and its pop-out window
//   ornaments  generated artwork (crown, seals, filigree)
// and css/: core.css (layout for every look), looks/*.css, panels.css
// (SillyTavern's menus), integrations.css (other extensions), rail.css (rail
// side and panel placement, loaded last), panel.css (this extension's own UI).

// 3.37: first, so its wrappers are in place before anything else starts (does nothing unless switched on)
import './src/features/speedcheck.js';
import { effectiveId, forgetShowing, store } from './src/settings/store.js';
import { adoptOldSettings, oldStillOn } from './src/settings/rename.js';
import { offerBaseTheme } from './src/features/basetheme.js';
import { apply } from './src/theme/apply.js';
import { onGlyphDrawn } from './src/ornaments.js';
import { addWandEntry, onRailKey } from './src/features/rail.js';
import { positionPortrait } from './src/features/portrait.js';
import { watchSheets } from './src/features/sheets.js';
import { watchSwipes } from './src/features/swipes.js';
import { watchSpeakers } from './src/features/speakers.js';
import { restorePin } from './src/features/pins.js';
import { watchArt } from './src/features/art.js';
import { checkConflicts } from './src/features/conflicts.js';
import { keepCharDesigns } from './src/features/chardesigns.js';
import { initMeta } from './src/features/meta.js';
import { initPcard } from './src/features/pcard.js';
import { initSwipeCount } from './src/features/swcount.js';
import { initBoxDeco } from './src/features/boxdeco.js';
import { initAround } from './src/features/around.js';
import { initStzFix } from './src/features/stzfix.js';
import { watchMobilePanels } from './src/features/mobilepanels.js';
import { watchPanelMode } from './src/features/panelmode.js';
import { watchSections, updateSections } from './src/features/sections.js';
import { watchWsp } from './src/features/wsp.js';
import { watchBand } from './src/features/worldband.js';
import { watchBreaks } from './src/features/breaks.js';
import { watchThinking } from './src/features/thinking.js';
import { panelHtml } from './src/panel/template.js';
import { bindDrawer, syncPanel, setPanelReady, snapPhoneShared } from './src/panel/panel.js';
import { bindCustomizeButton, customizeOpen } from './src/panel/customize.js';
import { restoreFromFile, saveAllOnce, watchTabs } from './src/features/saved.js';
import { tidyRemovedExtensions } from './src/features/tidy.js';
import { checkFresh } from './src/util/fresh.js';
import { isPhone } from './src/settings/device.js';
import { startSplash } from './src/features/splash.js';

let started = false;

function init() {
    if (started) return;
    started = true;
    adoptOldSettings();
    // both copies would restyle the same page
    if (oldStillOn()) {
        toastr.warning('Asgard Rail is now Yggdrasil, and the old copy is still switched on. Turn off "Asgard Rail" in Manage Extensions (or delete its folder) and reload.', 'Yggdrasil', { timeOut: 0, extendedTimeOut: 0, closeButton: true });
    }
    store();
    startSplash();   // 3.67: first, while SillyTavern's loading screen is still up
    $('#extensions_settings2').append(panelHtml());
    setPanelReady();
    bindDrawer();   // 3.34: the Customize window is built the first time it opens
    bindCustomizeButton();
    syncPanel();
    addWandEntry();
    onGlyphDrawn(apply);
    apply();
    document.addEventListener('keydown', onRailKey, true);
    let raf = 0;
    // 3.24: crossing the phone width (a rotated tablet, a resized window) brings in the phone's theme and drawing settings
    let wasPhone = isPhone();
    window.addEventListener('resize', () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
            if (isPhone() !== wasPhone) { wasPhone = isPhone(); snapPhoneShared(); apply(); if (customizeOpen() || document.getElementById('lrt-drawer')?.getClientRects().length) syncPanel(); }
            positionPortrait();
        });
    });
    restorePin();
    watchSheets();
    watchSwipes();
    watchSpeakers();
    watchArt();
    keepCharDesigns();
    initMeta();
    initPcard();   // 3.63
    initSwipeCount();   // 3.53
    initBoxDeco();   // 3.55
    initAround();
    initStzFix();   // 3.33.1: SillyTavern's whole-page :has() rule, swapped for a cheap one
    watchMobilePanels();
    watchPanelMode();
    watchSections();
    watchWsp();   // 3.77: panel looks
    watchBand();  // 3.78: the world band
    watchBreaks();
    watchThinking();
    // 3.23.1: is the browser running an older release's cached scripts?
    setTimeout(checkFresh, 1500);
    // other themes add their body class after loading, so look again shortly
    setTimeout(() => checkConflicts(true), 2500);
    // add the matching SillyTavern UI theme once, if it isn't there
    setTimeout(offerBaseTheme, 3000);
    // saved themes: put back any the settings lost, then (first run) save them all
    watchTabs();
    restoreFromFile().then(back => {
        saveAllOnce();
        tidyRemovedExtensions().catch(() => { /* next start */ });   // 3.64.7
        snapPhoneShared();   // 3.62.2: what's there now is the computer's theme as it is
        if (back.length) {
            apply(); syncPanel();
            toastr.info(`Put back your saved version of ${back.join(', ')}. Your settings had been overwritten by an older copy.`, 'Yggdrasil', { timeOut: 12000 });
        } else syncPanel();
    });
}

jQuery(() => {
    const { eventSource, event_types } = SillyTavern.getContext();
    if (document.getElementById('extensions_settings2')) init();
    eventSource.on(event_types.APP_READY, init);
    // a character or chat may have its own profile, and the portrait follows the chat
    // 3.23: the panel is only refreshed while it is showing (it was rebuilt twice on every chat switch, panel closed or not)
    const panelShowing = () => customizeOpen() || !!document.getElementById('lrt-drawer')?.getClientRects().length;
    const syncIfShowing = () => { if (panelShowing()) syncPanel(); };
    if (event_types.CHAT_CHANGED) eventSource.on(event_types.CHAT_CHANGED, () => { if (started) { apply(); syncIfShowing(); setTimeout(syncIfShowing, 900); } });
    // 3.75: automatic light and dark follows the device's setting and the clock; a change re-draws only when
    // a different theme should show
    let lastShown = '';
    const recheck = () => {
        if (!started) return;
        forgetShowing();
        const id = effectiveId();
        if (lastShown && id !== lastShown) { apply(); syncIfShowing(); }
        lastShown = id;
    };
    try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', recheck); } catch { /* old browser */ }
    setInterval(recheck, 60000);
    if (event_types.CHAT_CHANGED) eventSource.on(event_types.CHAT_CHANGED, () => { lastShown = ''; setTimeout(recheck, 0); });
    // …and brought up to date when it opens
    $(document).on('click', '#lrt-panel > .inline-drawer-toggle, #extensions-settings-button', () => setTimeout(syncIfShowing, 60));
});
