// Saved themes (3.9). "Save" keeps a copy of a theme as it is now; "Revert"
// brings it back. Saved copies live in two places:
//   - settings.json (extension_settings.yggdrasil.saved), and
//   - a file of their own, data/<user>/user/files/yggdrasil-saved-themes.json.
// The file is the safety net. If an old browser tab, an update or a reset
// writes an older copy of the settings over yours, the file still has the
// newer saved themes, and they are put back the next time SillyTavern loads.
// 3.64.7: the saved copies (about 185 KB) are kept in the file only. In memory they are a hidden property of the
// settings (JSON, so SillyTavern's settings save, skips it); the settings keep savedAt { id: time } so a settings
// file written by an old tab is still noticed. store().savedInFile marks this.

import { migrateDecor, migrateDecor2, migrate353, store } from '../settings/store.js';
import { AV_DEFAULTS, migrateAv } from '../settings/avatar.js';
import { BOX_DEFAULTS, migrateBox } from '../settings/box.js';
import { migrateNames, migrateNames3 } from '../settings/names.js';
import { migrateComp } from '../settings/comp.js';
import { migratePan } from '../settings/pan.js';
import { migrateBar } from '../settings/bar.js';
import { migrateCtl } from '../settings/ctl.js';
import { migrateSwc } from '../settings/swc.js';
import { migrateOnbox } from '../settings/onbox.js';
import { migratePcard } from '../settings/pcard.js';
import { migrateMeta } from '../settings/defaults.js';
import { ctx, save } from '../st.js';

const FILE = 'yggdrasil-saved-themes.json';
const URL_PATH = '/user/files/' + FILE;
const SKIP = new Set(['builtin']);

let fileReady = false;   // 3.64.7: the copies are in memory (read from the file): only then is the file written
function hideSaved(s, v) { Object.defineProperty(s, 'saved', { value: v, writable: true, enumerable: false, configurable: true }); }
const saved = () => {
    const s = store();
    if (!s.savedInFile) return (s.saved ??= {});
    if (!Object.prototype.hasOwnProperty.call(s, 'saved')) hideSaved(s, {});
    else if (Object.prototype.propertyIsEnumerable.call(s, 'saved')) hideSaved(s, s.saved || {});
    return s.saved;
};
const savedAt = () => (store().savedAt ??= {});
export const savedOf = id => saved()[id];

// Deep "does the live theme still match the saved one?" Only keys in the saved
// copy count, so settings that later updates add don't show up as changes.
function differs(savedVal, liveVal) {
    if (savedVal && typeof savedVal === 'object' && !Array.isArray(savedVal)) {
        if (!liveVal || typeof liveVal !== 'object') return true;
        return Object.keys(savedVal).some(k => !SKIP.has(k) && differs(savedVal[k], liveVal[k]));
    }
    // 3.32: a key the live theme no longer keeps (3.31's per-part looks) left on its default isn't a change
    // 3.42: and any key the live theme no longer keeps at all (moved or retired settings)
    if (liveVal === undefined) return false;
    if (Array.isArray(savedVal)) return JSON.stringify(savedVal) !== JSON.stringify(liveVal);
    return String(savedVal ?? '').toLowerCase() !== String(liveVal ?? '').toLowerCase();
}
// 3.42: "unsaved" means reverting would change something: the saved copy is brought up to date the
// same way the live theme was (a copy saved before the parts had their own values reads as they do now)
// 3.64.6: one answer per theme per task. The panel, Customize and both theme lists ask the same question
// several times in one go, and each answer copies the whole theme.
const memo = new Map();
export const forgetUnsaved = () => memo.clear();
export function isUnsaved(id) {
    if (memo.has(id)) return memo.get(id);
    if (!memo.size) queueMicrotask(() => memo.clear());
    const v = isUnsavedNow(id);
    memo.set(id, v);
    return v;
}
function isUnsavedNow(id) {
    const sv = savedOf(id), live = store().profiles[id];
    if (!sv || !live) return false;
    return differs(restoreInto(structuredClone(live), sv.theme), live);
}

// write saved copies onto a theme, keeping any setting the copy doesn't have
function deepAssign(target, src) {
    for (const [k, v] of Object.entries(src)) {
        if (SKIP.has(k)) continue;
        if (v && typeof v === 'object' && !Array.isArray(v)) deepAssign(target[k] && typeof target[k] === 'object' ? target[k] : (target[k] = {}), v);
        else target[k] = structuredClone(v);
    }
    return target;
}

// ---------------------------------------------------------------- the file ---
function toBase64(text) {
    const bytes = new TextEncoder().encode(text);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(bin);
}
let writing = Promise.resolve();
export function writeFile() {
    if (store().savedInFile && !fileReady) return writing;   // never write the file without the copies it holds
    const body = JSON.stringify({ yggdrasilSaved: 1, at: Date.now(), saved: saved() });
    writing = writing.then(async () => {
        try {
            const r = await fetch('/api/files/upload', {
                method: 'POST',
                headers: ctx().getRequestHeaders(),
                body: JSON.stringify({ name: FILE, data: toBase64(body) }),
            });
            if (!r.ok) throw new Error(r.status + ' ' + await r.text());
        } catch (e) {
            console.warn('[Yggdrasil] could not write saved themes file', e);
            toastr.warning('The theme was saved in your settings, but the backup file couldn\'t be written.', 'Yggdrasil');
        }
    });
    return writing;
}
async function readFile() {
    try {
        const r = await fetch(URL_PATH, { cache: 'no-store' });
        if (!r.ok) return null;
        const data = await r.json();
        return data?.yggdrasilSaved && data.saved && typeof data.saved === 'object' ? data : null;
    } catch { return null; }
}

// ------------------------------------------------------------- the actions ---
export function saveTheme(id) {
    const p = store().profiles[id];
    if (!p) return;
    if (store().savedInFile && !fileReady) { toastr.warning('Saved themes aren\'t loaded (their file could not be read). Reload and try again.', 'Yggdrasil'); return; }
    const copy = structuredClone(p);
    for (const k of SKIP) delete copy[k];
    const at = Date.now();
    saved()[id] = { at, theme: copy };
    savedAt()[id] = at;
    save();
    return writeFile();
}
/** A saved copy written onto a theme, and brought up to date the way store.js brings themes up to date */
function restoreInto(p, t) {
    deepAssign(p, t);
    // a copy saved before a part had its own values: work them out again from what it had (same order as store.js)
    if (!t.av) p.av = migrateAv(p);
    p.av = { ...AV_DEFAULTS, ...p.av };
    if (!p.av.from) p.av.from = p.look || 'asgard';
    if (t.decorV !== 1) migrateDecor(p);
    if (t.decor?.v !== 2) migrateDecor2(p);   // 3.84.9
    if (t.names?.v !== 2 && t.names?.v !== 3) { p.names = { ...(t.names || {}) }; p.names = migrateNames(p); }
    if (p.names?.v === 2) migrateNames3(p);   // 3.76
    if (!t.comp) p.comp = migrateComp(p);
    if (!t.pan) p.pan = migratePan(p);
    if (!t.bar) p.bar = migrateBar(p);
    if (!t.box) p.box = migrateBox(p);
    for (const k of ['ctl', 'scr', 'typ', 'swc', 'onbox', 'pcard']) if (!t[k]) delete p[k];
    if (!t.v353frame) { delete p.v353frame; migrate353(p, store().layout); }
    migrateCtl(p); migrateSwc(p); migrateOnbox(p); migratePcard(p, store().ui?.lore?.lore); if (p.meta) { if (!t.meta?.v) delete p.meta.v; migrateMeta(p); }
    p.box = { ...BOX_DEFAULTS, ...p.box };
    if (!p.box.from) p.box.from = p.look || 'asgard';
    return p;
}
export function revertTheme(id) {
    const sv = savedOf(id), p = store().profiles[id];
    if (!sv || !p) return false;
    restoreInto(p, sv.theme);
    save();
    return true;
}
export function forgetTheme(id) {
    if (!saved()[id]) return;
    delete saved()[id];
    delete savedAt()[id];
    save();
    writeFile();
}
/** 3.72: saved copies of the retired starter themes (s.dropSaved, set by store.js) leave the saved copies
 *  and the file, once the file has been read, so the file can't bring those themes back. */
const dropping = id => (store().dropSaved || []).includes(id);
function dropRetired() {
    const s = store(), ids = s.dropSaved;
    if (!ids?.length) return false;
    for (const id of ids) { delete saved()[id]; delete savedAt()[id]; }
    delete s.dropSaved;
    save();
    return true;   // the file may still hold them: write it again
}
export function forgetAll() { const s = store(); if (s.savedInFile) hideSaved(s, {}); else s.saved = {}; s.savedAt = {}; save(); writeFile(); }

// First run of 3.9: save every theme as it is, so they're protected from now on.
export function saveAllOnce() {
    const s = store();
    if (s.savedSeeded) return false;
    for (const id of Object.keys(s.profiles)) {
        const copy = structuredClone(s.profiles[id]);
        for (const k of SKIP) delete copy[k];
        const at = Date.now();
        saved()[id] = { at, theme: copy };
        savedAt()[id] = at;
    }
    s.savedSeeded = true;
    save();
    writeFile();
    return true;
}

// At start-up: if the file has newer saved themes than the settings, the
// settings were overwritten by an older copy. Put the saved themes back.
export async function restoreFromFile() {
    const file = await readFile();
    const s = store();
    if (s.savedInFile) return restoreFileOnly(file);
    fileReady = true;
    if (!file) { dropRetired(); if (s.savedSeeded && Object.keys(saved()).length) { await writeFile(); await moveToFile(); } return []; }
    const back = [];
    for (const [id, entry] of Object.entries(file.saved)) {
        if (!entry?.theme || !entry.at || dropping(id)) continue;
        const mine = saved()[id];
        if (mine && mine.at >= entry.at) continue;
        saved()[id] = entry;
        if (s.profiles[id]) deepAssign(s.profiles[id], entry.theme);
        else s.profiles[id] = { ...structuredClone(entry.theme), builtin: false };
        back.push(entry.theme.name || id);
    }
    // the settings know about saves the file doesn't (the file was missing or older)
    const dropped = dropRetired();
    const newer = dropped || Object.entries(saved()).some(([id, e]) => !file.saved[id] || e.at > file.saved[id].at);
    if (back.length) save();
    if (newer) await writeFile();
    await moveToFile();
    return back;
}
/** 3.64.7, once: the file is checked to hold every saved copy, then they leave the settings. */
async function moveToFile() {
    const s = store(), mine = saved();
    if (s.savedInFile || !Object.keys(mine).length) return;
    const back = await readFile();
    const ok = back && Object.entries(mine).every(([id, e]) => back.saved[id]?.at === e.at && JSON.stringify(back.saved[id].theme) === JSON.stringify(e.theme));
    if (!ok) { console.warn('[Yggdrasil] saved themes stay in the settings for now: the file did not read back the same'); return; }
    s.savedAt = Object.fromEntries(Object.entries(mine).map(([id, e]) => [id, e.at]));
    s.savedInFile = true;
    hideSaved(s, mine);
    save();
    console.log('[Yggdrasil] saved themes now live in user/files/' + FILE + ' only');
}
/** 3.64.7: start-up when the copies live in the file only */
function restoreFileOnly(file) {
    const s = store();
    if (!file) {
        console.warn('[Yggdrasil] ' + FILE + ' could not be read: saved themes are not loaded, and the file is left alone');
        toastr.warning('Your saved themes file (' + FILE + ') could not be read, so Save and Revert are unavailable until a reload reads it. Nothing was changed.', 'Yggdrasil', { timeOut: 12000 });
        return [];
    }
    hideSaved(s, {});
    const back = [], at = savedAt();
    for (const [id, entry] of Object.entries(file.saved)) {
        if (!entry?.theme || !entry.at || dropping(id)) continue;
        s.saved[id] = entry;
        // the file has a newer save than these settings know about: an older copy of the settings was written over them
        if ((at[id] || 0) < entry.at) {
            if (s.profiles[id]) deepAssign(s.profiles[id], entry.theme);
            else s.profiles[id] = { ...structuredClone(entry.theme), builtin: false };
            at[id] = entry.at;
            back.push(entry.theme.name || id);
        }
    }
    for (const id of Object.keys(at)) if (!file.saved[id]) delete at[id];
    fileReady = true;
    if (back.length) save();
    if (store().dropSaved?.length) { dropRetired(); writeFile(); }   // 3.72: the file without the retired starters
    return back;
}

// ---------------------------------------------------- old browser tabs ---
// Every tab says hello when it starts. A tab that hears a newer one warns that
// it is out of date: if it saves, it writes its old settings over the new ones.
export function watchTabs() {
    if (typeof BroadcastChannel === 'undefined') return;
    const me = Date.now() + Math.random();
    const ch = new BroadcastChannel('yggdrasil-tabs');
    let warned = false;
    ch.onmessage = e => {
        if (e.data?.type !== 'hello' || !(e.data.at > me) || warned) return;
        warned = true;
        toastr.warning('SillyTavern was opened in another tab. Reload or close this one: if it saves, it can put old settings back over your changes.', 'Yggdrasil: old tab', { timeOut: 0, extendedTimeOut: 0, closeButton: true, tapToDismiss: false });
    };
    ch.postMessage({ type: 'hello', at: me });
}
