// Yggdrasil: built from index.js and src/ by one bundler pass (one file to load instead of ~60). Edit the sources, not this file.

// ../ygg/src/features/speedcheck.js
var FLAG = "lrt-speedcheck";
var LOG = "lrt-speedcheck-log";
var STALL = 120;
var LONG = 40;
var KEEP = 40;
var ls = {
  get: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {
    }
  },
  del: (k) => {
    try {
      localStorage.removeItem(k);
    } catch {
    }
  }
};
var speedCheckOn = () => ls.get(FLAG) === "1";
function setSpeedCheck(on2) {
  if (on2) {
    ls.set(FLAG, "1");
    ls.del(LOG);
  } else ls.del(FLAG);
  location.reload();
}
var nativeNow = performance.now.bind(performance);
var NativeMO = window.MutationObserver;
var LIB = /\/lib\/|\/lib\.js|jquery|select2|toastr|lodash|popper|moment|showdown|dompurify|localforage|morphdom/i;
var srcCache = /* @__PURE__ */ new Map();
function labelOf(url) {
  let m = url.match(/\/third-party\/([^/]+)\//);
  if (m) return decodeURIComponent(m[1]).replace(/^SillyTavern-/, "");
  m = url.match(/\/scripts\/extensions\/([^/]+)\//);
  if (m) return "ST " + m[1];
  return "SillyTavern";
}
function lrtProbeSource() {
  const stack = new Error().stack || "";
  let hit = srcCache.get(stack);
  if (hit) return hit;
  hit = "unknown";
  for (const line of stack.split("\n")) {
    if (line.includes("lrtProbe")) continue;
    const m = line.match(/(https?:\/\/[^\s)]+?):\d+:\d+/);
    if (!m) continue;
    const url = m[1];
    if (LIB.test(url)) continue;
    hit = labelOf(url);
    break;
  }
  if (srcCache.size > 4e3) srcCache.clear();
  srcCache.set(stack, hit);
  return hit;
}
var S = {
  start: Date.now(),
  frame: {},
  total: {},
  long: [],
  stalls: [],
  recent: [],
  bisect: null,
  dom: null,
  audit: null,
  action: "",
  actionAt: 0,
  worst: 0,
  count: 0
};
var depth = 0;
function charge(src, kind, ms) {
  const key2 = src + " · " + kind;
  S.frame[key2] = (S.frame[key2] || 0) + ms;
  S.total[src] = (S.total[src] || 0) + ms;
  if (ms >= LONG) {
    S.long.push({ at: Math.round((Date.now() - S.start) / 1e3), src, kind, ms: Math.round(ms) });
    S.long.sort((a, b) => b.ms - a.ms);
    S.long.length = Math.min(S.long.length, 15);
  }
}
function timed(fn, src, kind) {
  const nm = fn.name && !/^(bound )?(lrtProbe|anonymous$)/.test(fn.name) ? " " + fn.name.replace(/^bound /, "") : "";
  kind += nm;
  return function lrtProbeCall(...args) {
    if (depth) return fn.apply(this, args);
    depth++;
    const t = nativeNow();
    try {
      return fn.apply(this, args);
    } finally {
      depth--;
      charge(src, kind, nativeNow() - t);
    }
  };
}
function wrapObserver(name2, kind) {
  const Native = window[name2];
  if (typeof Native !== "function") return;
  const Wrapped = function lrtProbeObserver(cb, ...rest) {
    return Reflect.construct(Native, [typeof cb === "function" ? timed(cb, lrtProbeSource(), kind) : cb, ...rest], new.target || Wrapped);
  };
  Wrapped.prototype = Native.prototype;
  Object.setPrototypeOf(Wrapped, Native);
  window[name2] = Wrapped;
}
function wrapTimer(name2, kind) {
  const native = window[name2].bind(window);
  window[name2] = function lrtProbeTimer(fn, ...rest) {
    return native(typeof fn === "function" ? timed(fn, lrtProbeSource(), kind) : fn, ...rest);
  };
  return native;
}
function wrapEvents() {
  const proto = EventTarget.prototype;
  const add2 = proto.addEventListener, remove = proto.removeEventListener;
  const map3 = /* @__PURE__ */ new WeakMap();
  const keyOf2 = (type, opt) => type + "|" + (typeof opt === "boolean" ? opt : !!opt?.capture);
  proto.addEventListener = function lrtProbeAdd(type, listener, opt) {
    if (!listener || typeof listener !== "function" && typeof listener.handleEvent !== "function") return add2.call(this, type, listener, opt);
    let m = map3.get(listener);
    if (!m) {
      m = /* @__PURE__ */ new Map();
      map3.set(listener, m);
    }
    const k = keyOf2(type, opt);
    let w = m.get(k);
    if (!w) {
      const fn = typeof listener === "function" ? listener : function(e) {
        return listener.handleEvent(e);
      };
      w = timed(fn, lrtProbeSource(), "event " + type);
      m.set(k, w);
    }
    return add2.call(this, type, w, opt);
  };
  proto.removeEventListener = function lrtProbeRemove(type, listener, opt) {
    const w = listener && map3.get(listener)?.get(keyOf2(type, opt));
    return remove.call(this, type, w || listener, opt);
  };
}
function whatWasTapped(e) {
  const el2 = e.target instanceof Element ? e.target : null;
  if (!el2) return;
  const drawer = el2.closest(".drawer");
  const icon = drawer?.querySelector(".drawer-toggle [title], .drawer-toggle[title]");
  const named = el2.closest("[title], [id], button, .menu_button");
  const label2 = (drawer && el2.closest(".drawer-toggle") ? "opened " + (icon?.getAttribute("title") || drawer.id) : null) || named?.getAttribute("title") || (named?.id ? "#" + named.id : "") || (named?.textContent || "").trim().slice(0, 30) || el2.tagName.toLowerCase();
  S.action = label2;
  S.actionAt = nativeNow();
}
var OURS = "#lrt-speed-badge, #lrt-speed-report, #lrt-speed-probe";
var shortName = (el2) => el2 ? el2.id ? "#" + el2.id : el2.tagName.toLowerCase() + (el2.classList?.[0] ? "." + el2.classList[0] : "") : "?";
function pathOf(el2) {
  const parts = [];
  for (let e = el2, i = 0; e && e !== document.body && e !== document.documentElement && i < 4; e = e.parentElement, i++) {
    parts.unshift(shortName(e));
    if (e.id) break;
  }
  if (el2?.parentElement === document.body) parts.unshift("body");
  return parts.join(" > ") || shortName(el2);
}
var changed = /* @__PURE__ */ new Map();
var rootFlips = /* @__PURE__ */ new Map();
function recordChanges(records) {
  for (const r of records) {
    if (r.type === "attributes" && r.attributeName === "class" && (r.target === document.documentElement || r.target === document.body)) {
      const was = new Set((r.oldValue || "").split(/\s+/).filter(Boolean)), now = new Set(r.target.classList);
      const who = r.target === document.body ? "body" : "html";
      for (const c2 of now) if (!was.has(c2)) rootFlips.set(who + " " + c2, (rootFlips.get(who + " " + c2) || 0) + 1);
      for (const c2 of was) if (!now.has(c2)) rootFlips.set(who + " " + c2, (rootFlips.get(who + " " + c2) || 0) + 1);
    }
    const el2 = r.target.nodeType === 1 ? r.target : r.target.parentElement;
    if (!el2 || el2.closest?.(OURS)) continue;
    const key2 = pathOf(el2) + " · " + (r.type === "attributes" ? "attr " + r.attributeName : r.type === "childList" ? "children" : "text");
    const c = changed.get(key2);
    if (c) c.n++;
    else changed.set(key2, { n: 1, el: el2, type: r.type, attr: r.attributeName });
  }
}
var lastChanges = [];
function noteStallChanges(stall) {
  const top = [...changed.entries()].sort((x, y) => y[1].n - x[1].n).slice(0, 3);
  stall.changed = top.map(([k, v]) => `${k} ×${v.n}`);
  for (const [k, v] of top) {
    const hit = lastChanges.find((x) => x.key === k);
    if (hit) {
      hit.count++;
      hit.el = v.el;
    } else lastChanges.push({ key: k, count: 1, el: v.el, type: v.type, attr: v.attr });
  }
  lastChanges.sort((x, y) => y.count - x.count);
  lastChanges.length = Math.min(lastChanges.length, 12);
}
function snapshot() {
  let pics = 0, big = 0;
  for (const img of document.images) if (img.complete && img.naturalWidth) {
    pics++;
    if (img.naturalWidth * img.naturalHeight > 600 * 600) big++;
  }
  const open4 = [...document.querySelectorAll(".drawer-content.openDrawer, dialog[open], #lrt-cz:not([hidden])")].map((e) => e.id || e.className.split(" ")[0]).join(", ");
  return { nodes: document.getElementsByTagName("*").length, pics, big, open: open4 };
}
var saveQueued = false;
var lastUpload = 0;
var logData = () => ({
  when: (/* @__PURE__ */ new Date()).toISOString(),
  ua: navigator.userAgent,
  w: innerWidth,
  h: innerHeight,
  stalls: S.stalls,
  recent: S.recent,
  long: S.long,
  total: S.total,
  bisect: S.bisect,
  dom: S.dom,
  audit: S.audit,
  worst: S.worst,
  count: S.count,
  secs: Math.round((Date.now() - S.start) / 1e3)
});
function persist() {
  if (saveQueued) return;
  saveQueued = true;
  nativeTimeout(() => {
    saveQueued = false;
    ls.set(LOG, JSON.stringify(logData()));
    upload();
  }, 1500);
}
var fileName = (() => {
  const d = new Date(S.start), p = (n) => String(n).padStart(2, "0");
  return `yggdrasil-speedcheck-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.txt`;
})();
var uploadQueued = false;
function upload(force) {
  const wait = force ? 0 : 8e3 - (Date.now() - lastUpload);
  if (wait > 0) {
    if (!uploadQueued) {
      uploadQueued = true;
      nativeTimeout(() => {
        uploadQueued = false;
        upload();
      }, wait);
    }
    return;
  }
  lastUpload = Date.now();
  try {
    const headers = window.SillyTavern?.getContext?.().getRequestHeaders?.();
    if (!headers) return;
    const text4 = reportText(logData());
    const data = btoa(unescape(encodeURIComponent(text4)));
    fetch("/api/files/upload", { method: "POST", headers, body: JSON.stringify({ name: fileName, data }) }).catch(() => {
    });
  } catch {
  }
}
var nativeTimeout = setTimeout;
var nativeRaf = requestAnimationFrame;
function watchFrames() {
  let last2 = nativeNow();
  const tick = (now) => {
    const gap = now - last2;
    last2 = now;
    if (gap > STALL && document.visibilityState === "visible") {
      const ran = Object.entries(S.frame).sort((a, b) => b[1] - a[1]);
      const script = ran.reduce((n, [, ms]) => n + ms, 0);
      const stall = {
        at: Math.round((Date.now() - S.start) / 1e3),
        ms: Math.round(gap),
        script: Math.round(script),
        browser: Math.max(0, Math.round(gap - script)),
        after: S.action && now - S.actionAt < 15e3 ? S.action : "",
        top: ran.slice(0, 5).map(([k, ms]) => [k, Math.round(ms)]),
        ...snapshot()
      };
      noteStallChanges(stall);
      S.recent.push(stall);
      if (S.recent.length > 80) S.recent.shift();
      S.stalls.push(stall);
      S.stalls.sort((a, b) => b.ms - a.ms);
      S.stalls.length = Math.min(S.stalls.length, KEEP);
      S.count++;
      S.worst = Math.max(S.worst, stall.ms);
      badge();
      persist();
    }
    S.frame = {};
    changed = /* @__PURE__ */ new Map();
    nativeRaf(tick);
  };
  nativeRaf(tick);
}
function domBreakdown() {
  const rows = [];
  const name2 = (el2) => el2.id ? "#" + el2.id : el2.tagName.toLowerCase() + (el2.classList[0] ? "." + el2.classList[0] : "");
  const walk = (el2, depth2, path) => {
    for (const c of el2.children) {
      const n = c.getElementsByTagName("*").length + 1;
      if (n < 400) continue;
      const p = path ? path + " > " + name2(c) : name2(c);
      rows.push([p, n, depth2]);
      if (depth2 < 3) walk(c, depth2 + 1, p);
    }
  };
  walk(document.body, 0, "");
  return rows.sort((a, b) => b[1] - a[1]).slice(0, 18).map(([p, n]) => `    ${n}  ${p}`);
}
var sleep = (ms) => new Promise((r) => nativeTimeout(r, ms));
var frame = () => new Promise((r) => nativeRaf(() => r()));
var probeAt = null;
function probePlaces() {
  const open4 = document.querySelector("#top-settings-holder .drawer-content.openDrawer");
  const expanded = open4 && [...open4.querySelectorAll(".inline-drawer-content")].find((c) => c.offsetHeight > 0);
  const list2 = [
    ["top level of the page", document.body],
    ["chat", document.getElementById("chat")],
    ["open panel", expanded || open4],
    ["Memory Books", document.getElementById("stmb-jobs-summary")]
  ];
  for (const c of lastChanges.slice(0, 4)) if (c.el?.isConnected && c.el.nodeType === 1 && !/^(img|input|textarea|select|br|hr)$/i.test(c.el.tagName)) list2.push(["before stalls: " + c.key, c.el]);
  return list2.filter(([, el2]) => el2);
}
async function costAt(host) {
  let probe2 = document.getElementById("lrt-speed-probe");
  if (!probe2 || probe2.parentElement !== host) {
    probe2?.remove();
    probe2 = document.createElement("span");
    probe2.id = "lrt-speed-probe";
    probe2.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    host.append(probe2);
  }
  let best = Infinity;
  for (let i = 0; i < 3; i++) {
    await frame();
    const t = nativeNow();
    probe2.textContent = String(Math.random()).slice(2, 6);
    void document.body.offsetHeight;
    best = Math.min(best, nativeNow() - t);
    await sleep(60);
  }
  return Math.round(best);
}
async function smallChangeCost() {
  return costAt(probeAt || document.body);
}
async function idleCost(ms = 4e3) {
  let lost = 0, last2 = nativeNow();
  const end = last2 + ms;
  while (nativeNow() < end) {
    await frame();
    const now = nativeNow(), g = now - last2;
    last2 = now;
    if (g > 60) lost += g - 17;
  }
  return Math.round(lost / (ms / 1e3));
}
function scrollBox() {
  const open4 = document.querySelector("#top-settings-holder .drawer-content.openDrawer");
  const cands = open4 ? [open4, ...open4.querySelectorAll("*")] : [document.getElementById("chat")];
  return cands.find((el2) => el2 && el2.scrollHeight > el2.clientHeight + 40 && /(auto|scroll)/.test(getComputedStyle(el2).overflowY)) || document.getElementById("chat");
}
var scrollEl = null;
async function scrollCost(ms = 2500) {
  const el2 = scrollEl || (scrollEl = scrollBox());
  if (!el2) return 0;
  const start = el2.scrollTop;
  let dir = 1, lost = 0, last2 = nativeNow();
  const end = last2 + ms;
  while (nativeNow() < end) {
    el2.scrollTop += dir * 30;
    if (el2.scrollTop + el2.clientHeight >= el2.scrollHeight - 2) dir = -1;
    if (el2.scrollTop <= 0) dir = 1;
    await frame();
    const now = nativeNow(), g = now - last2;
    last2 = now;
    if (g > 60) lost += g - 17;
  }
  el2.scrollTop = start;
  return Math.round(lost / (ms / 1e3));
}
function drawingAudit() {
  const vw = innerWidth, vh = innerHeight, rows = [];
  const props = (cs, parentCs) => {
    const out = [];
    if (cs.filter && cs.filter !== "none") out.push("filter: " + cs.filter);
    const bdf = cs.backdropFilter || cs.webkitBackdropFilter;
    if (bdf && bdf !== "none") out.push("backdrop-filter: " + bdf);
    if (cs.boxShadow && cs.boxShadow !== "none") out.push("box-shadow");
    if (cs.textShadow && cs.textShadow !== "none" && (!parentCs || parentCs.textShadow !== cs.textShadow)) out.push("text-shadow");
    const mask = cs.maskImage || cs.webkitMaskImage;
    if (mask && mask !== "none") out.push("mask");
    if (cs.mixBlendMode && cs.mixBlendMode !== "normal") out.push("blend: " + cs.mixBlendMode);
    if (/fixed/.test(cs.backgroundAttachment || "")) out.push("fixed background");
    if (cs.willChange && cs.willChange !== "auto") out.push("will-change: " + cs.willChange);
    if (cs.clipPath && cs.clipPath !== "none") out.push("clip-path");
    if (cs.transform && cs.transform !== "none") out.push("transform");
    if (parseFloat(cs.opacity) < 1) out.push("opacity " + cs.opacity);
    return out;
  };
  for (const el2 of document.querySelectorAll("body, body *")) {
    if (el2.closest(OURS)) continue;
    const r = el2.getBoundingClientRect();
    if (r.width < 40 || r.height < 40 || r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh) continue;
    const area = Math.round(Math.min(r.right, vw) - Math.max(r.left, 0)) * Math.round(Math.min(r.bottom, vh) - Math.max(r.top, 0));
    const cs = getComputedStyle(el2);
    if (cs.visibility === "hidden" || cs.display === "none") continue;
    const p = props(cs, el2.parentElement ? getComputedStyle(el2.parentElement) : null);
    if (p.length) rows.push([area, pathOf(el2), Math.round(r.width) + "×" + Math.round(r.height), p.join(", ")]);
    if (r.width * r.height > 2e4) for (const pe of ["::before", "::after"]) {
      const ps = getComputedStyle(el2, pe);
      if (!ps.content || ps.content === "none" || ps.display === "none") continue;
      const pp = props(ps, cs);
      if (pp.length) rows.push([area, pathOf(el2) + pe, "≤" + Math.round(r.width) + "×" + Math.round(r.height), pp.join(", ")]);
    }
  }
  return rows.sort((a, b) => b[0] - a[0]).slice(0, 25).map(([, path, size, p]) => `    ${size}  ${path}: ${p}`);
}
var sheetName = (el2) => {
  const href = el2.href || "";
  if (href) return decodeURIComponent(href.replace(location.origin, "").replace(/\?.*$/, ""));
  return "<style" + (el2.id ? " id=" + el2.id : "") + "> " + (el2.textContent || "").trim().slice(0, 50).replace(/\s+/g, " ");
};
var settle = async () => {
  void document.body.offsetHeight;
  await frame();
  await frame();
  await sleep(600);
  await frame();
};
var sel = (re) => (r) => re.test(r.selectorText);
var KINDS = [
  ["rules with :has()", sel(/:has\(/)],
  ["structural and sibling rules (:nth-, :first/last-child, ~, +)", sel(/:(nth-|first-child|last-child|only-child|first-of-type|last-of-type|empty)|[~+](?![^(]*\))/)],
  ["drawing-heavy rules (filters, blur, shadows, masks, blend modes, fixed backgrounds, layers)", (r) => /(^|[;{\s])(filter|backdrop-filter|-webkit-backdrop-filter|box-shadow|text-shadow|mask|mask-image|-webkit-mask|-webkit-mask-image|mix-blend-mode|will-change|perspective|transform-style|isolation|clip-path|background-blend-mode)\s*:/.test(r.cssText) || /background-attachment\s*:\s*fixed|background\s*:[^;]*\bfixed\b/.test(r.cssText)],
  ["animated and transitioning rules", (r) => {
    const st = r.style;
    return !!st && (st.animationName && st.animationName !== "none" || /animation\s*:/.test(r.cssText) || (st.transitionProperty && st.transitionProperty !== "none" && st.transitionProperty !== "all" ? true : /transition\s*:/.test(r.cssText)));
  }]
];
function collectRules(test) {
  const out = [];
  const walk = (container, sheetLabel) => {
    let rules;
    try {
      rules = container.cssRules;
    } catch {
      return;
    }
    for (let i = 0; i < rules.length; i++) {
      const r = rules[i];
      if (r.selectorText !== void 0) {
        if (test(r)) out.push({ container, rule: r, sheetLabel });
      } else if (r.cssRules) walk(r, sheetLabel);
    }
  };
  for (const el2 of document.querySelectorAll('link[rel~="stylesheet"], style')) {
    if (el2.disabled || !el2.sheet || el2.id === "lrt-speed-css") continue;
    walk(el2.sheet, sheetName(el2));
  }
  return out;
}
function takeOut(items) {
  const byContainer = /* @__PURE__ */ new Map();
  for (const it of items) {
    if (!byContainer.has(it.container)) byContainer.set(it.container, []);
    byContainer.get(it.container).push(it);
  }
  const restore = [];
  for (const [container, list2] of byContainer) {
    const idx = list2.map((it) => [...container.cssRules].indexOf(it.rule)).filter((i) => i >= 0).sort((x, y) => y - x);
    const saved2 = idx.map((i) => [i, container.cssRules[i].cssText]);
    for (const [i] of saved2) container.deleteRule(i);
    restore.push(() => {
      for (const [i, text4] of saved2.slice().reverse()) {
        const at = Math.min(i, container.cssRules.length);
        try {
          container.insertRule(text4, at);
        } catch {
          try {
            container.insertRule("lrt-speed-placeholder{}", at);
          } catch {
          }
        }
      }
      for (const it of list2) {
        const j = saved2.find(([, t]) => t === it.rule.cssText);
        if (j) it.rule = container.cssRules[j[0]];
      }
    });
  }
  return () => {
    for (const f of restore) f();
  };
}
var bisecting = false;
async function findSlowSheet(onStep = () => {
}) {
  if (bisecting) return null;
  bisecting = true;
  const lines = [];
  const log = (l) => {
    lines.push(l);
    onStep(l);
  };
  let opened = null;
  if (!document.querySelector("#top-settings-holder .drawer-content.openDrawer")) {
    opened = document.querySelector("#extensions-settings-button > .drawer-toggle");
    opened?.click();
    await sleep(2500);
  }
  try {
    const panel = document.querySelector("#top-settings-holder .drawer-content.openDrawer");
    log(`Elements: ${document.getElementsByTagName("*").length}. Open panel: ${panel?.id || "none"}.`);
    try {
      S.audit = drawingAudit();
      persist();
    } catch (e) {
      S.audit = ["(could not list: " + (e?.message || e) + ")"];
    }
    const flipCost = async (el2, c) => {
      let best = Infinity;
      for (let i = 0; i < 2; i++) {
        await frame();
        const t = nativeNow();
        el2.classList.toggle(c);
        void document.body.offsetHeight;
        const a = nativeNow() - t;
        await frame();
        const t2 = nativeNow();
        el2.classList.toggle(c);
        void document.body.offsetHeight;
        const b = nativeNow() - t2;
        best = Math.min(best, a, b);
      }
      return Math.round(best);
    };
    const flips = [...rootFlips.entries()].sort((x, y) => y[1] - x[1]).slice(0, 8);
    for (const [key2, n] of flips) {
      const [who, c] = key2.split(" ");
      log(`  Switching ${who} class "${c}" (switched ${n}× so far): ${await flipCost(who === "body" ? document.body : document.documentElement, c)} ms`);
    }
    if (document.documentElement.classList.contains("lrt-on")) log(`  Whole-page restyle (Yggdrasil's "lrt-on" off and on): ${await flipCost(document.documentElement, "lrt-on")} ms`);
    let worst = -1;
    for (const [label2, el2] of probePlaces()) {
      const c = await costAt(el2);
      log(`  A small change in ${label2}: ${c} ms`);
      if (c > worst) {
        worst = c;
        probeAt = el2;
      }
    }
    const change = await smallChangeCost();
    log(`One small change: ${change} ms`);
    const idle = await idleCost();
    log(`Freezing on its own: ${idle} ms per second`);
    scrollEl = null;
    const scroll = await scrollCost();
    log(`Freezing while ${(() => {
      const b = scrollEl;
      return b ? b.id ? "#" + b.id : b.className.split(" ")[0] || b.tagName.toLowerCase() : "nothing";
    })()} scrolls: ${scroll} ms per second`);
    let measure3, full2;
    if (idle >= 150) {
      measure3 = () => idleCost(2500);
      full2 = idle;
      log("Measuring: freezing on its own (2.5 s each try).");
    } else if (scroll >= 150) {
      measure3 = () => scrollCost(2500);
      full2 = scroll;
      log("Measuring: freezing while scrolling (2.5 s each try).");
    } else if (change >= 40) {
      measure3 = smallChangeCost;
      full2 = change;
      log("Measuring: one small change.");
    } else {
      log("The page isn't slow right now, even while scrolling: nothing to find.");
      return lines;
    }
    const target2 = full2 * 0.35;
    for (const [label2, test] of KINDS) {
      const items = collectRules(test);
      let put = takeOut(items);
      await settle();
      const without = await measure3();
      put();
      await settle();
      log(`Without all ${items.length} ${label2}: ${without} ms`);
      if (without > target2) continue;
      let pool = items.slice();
      for (let found = 0; found < 3 && pool.length; found++) {
        let cand = pool.slice();
        while (cand.length > 1) {
          const a = cand.slice(0, Math.ceil(cand.length / 2)), b = cand.slice(a.length);
          put = takeOut(a);
          await settle();
          const ca = await measure3();
          put();
          await settle();
          put = takeOut(b);
          await settle();
          const cb = await measure3();
          put();
          await settle();
          log(`  of ${cand.length}: first ${a.length} out → ${ca} ms, last ${b.length} out → ${cb} ms`);
          if (ca > target2 && cb > target2) {
            log("  Neither half alone fixes it: the cause is spread over several rules.");
            cand = [];
            break;
          }
          cand = ca <= cb ? a : b;
        }
        if (!cand.length) break;
        const hit = cand[0];
        put = takeOut([hit]);
        await settle();
        const alone = await measure3();
        put();
        await settle();
        log(`FOUND in ${hit.sheetLabel}: ${hit.rule.cssText.replace(/\s+/g, " ").slice(0, 300)}`);
        log(`  Without just that rule: ${alone} ms (with it: ${full2} ms)`);
        if (alone <= target2) break;
        pool = pool.filter((x) => x !== hit);
        log("  Still slow without it: looking for another…");
      }
      return lines;
    }
    const all2 = [...document.querySelectorAll('link[rel~="stylesheet"], style')].filter((el2) => !el2.disabled);
    for (const el2 of all2) el2.disabled = true;
    await settle();
    const bare = await measure3();
    for (const el2 of all2) el2.disabled = false;
    await settle();
    log(`Not one kind of rule. With every stylesheet off: ${bare} ms.`);
    return lines;
  } catch (e) {
    log("Stopped: " + (e?.message || e));
    return lines;
  } finally {
    if (opened) opened.click();
    document.getElementById("lrt-speed-probe")?.remove();
    bisecting = false;
    S.bisect = lines;
    persist();
  }
}
var badgeEl = null;
var badgeText = null;
var badgeTimer = 0;
var badgeLast = 0;
var css = "position:fixed;z-index:2147483646;font:12px/1.35 system-ui,-apple-system,sans-serif;color:#f4f1e8;";
function setBadgeText(t) {
  if (!badgeText) return;
  const now = Date.now(), wait = 3e3 - (now - badgeLast);
  clearTimeout(badgeTimer);
  if (wait > 0) {
    badgeTimer = nativeTimeout(() => setBadgeText(t), wait);
    return;
  }
  badgeLast = now;
  if (badgeText.textContent !== t) badgeText.textContent = t;
}
function badge() {
  if (!document.body) return;
  if (!badgeEl) {
    badgeEl = document.createElement("div");
    badgeEl.id = "lrt-speed-badge";
    badgeEl.style.cssText = (css + "left:6px;top:calc(100dvh - 40px - env(safe-area-inset-bottom,0px));bottom:auto;right:auto;width:auto;height:auto;margin:0;padding:0;contain:strict;width:200px;height:30px;").split(";").filter(Boolean).map((d) => d + " !important").join(";");
    const root2 = badgeEl.attachShadow ? badgeEl.attachShadow({ mode: "open" }) : badgeEl;
    root2.innerHTML = '<button type="button" style="font:12px/1.35 system-ui,-apple-system,sans-serif;color:#f4f1e8;padding:5px 9px;border-radius:14px;border:1px solid #c9a227;background:#1b1a17ee;white-space:nowrap;max-width:200px;overflow:hidden;text-overflow:ellipsis"></button>';
    badgeText = root2.querySelector("button");
    badgeEl.addEventListener("click", (e) => {
      e.stopPropagation();
      showReport();
    });
    for (const ev of ["mousedown", "touchstart"]) badgeEl.addEventListener(ev, (e) => e.stopPropagation());
    document.body.append(badgeEl);
    badgeLast = 0;
  }
  setBadgeText(`⏱ ${S.count} stall${S.count === 1 ? "" : "s"}${S.count ? " · worst " + (S.worst / 1e3).toFixed(1) + " s" : ""}`);
}
var esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
var secs = (ms) => (ms / 1e3).toFixed(ms < 1e4 ? 2 : 1) + " s";
function reportText(data) {
  const lines = [`Yggdrasil speed check · ${data.when || (/* @__PURE__ */ new Date()).toISOString()} · ${data.secs ?? Math.round((Date.now() - S.start) / 1e3)} s watched · ${data.w || innerWidth}×${data.h || innerHeight}`];
  lines.push(data.ua || navigator.userAgent);
  lines.push("", "WORST STALLS");
  for (const s of data.stalls) {
    lines.push(`${secs(s.ms)} at ${s.at}s${s.after ? ' after "' + s.after + '"' : ""}: scripts ${secs(s.script)}, other ${secs(s.browser)} · ${s.nodes} elements, ${s.pics} pictures (${s.big} large)${s.open ? " · open: " + s.open : ""}`);
    for (const [k, ms] of s.top) lines.push(`    ${ms} ms  ${k}`);
    if (s.changed?.length) lines.push(`    changed just before: ${s.changed.join("; ")}`);
  }
  if (data.recent?.length) {
    lines.push("", "TIMELINE (latest stalls, in order)");
    for (const s of data.recent) lines.push(`  ${s.at}s ${secs(s.ms)} (scripts ${Math.round(s.script)} ms${s.top[0] ? ", most " + s.top[0][0] : ""})${s.after ? ' after "' + s.after + '"' : ""}${s.open ? " · open: " + s.open : ""}${s.changed?.[0] ? " · changed: " + s.changed[0] : ""}`);
  }
  if (data.bisect?.length) lines.push("", "SLOW STYLESHEET SEARCH", ...data.bisect.map((l) => "  " + l));
  if (data.audit?.length) lines.push("", "ON SCREEN AND EXPENSIVE TO DRAW (biggest first)", ...data.audit);
  if (data.dom?.length) lines.push("", "WHERE THE ELEMENTS ARE (biggest parts)", ...data.dom);
  lines.push("", "SCRIPT TIME BY EXTENSION (whole time)");
  for (const [k, ms] of Object.entries(data.total).sort((a, b) => b[1] - a[1]).slice(0, 15)) lines.push(`    ${Math.round(ms)} ms  ${k}`);
  lines.push("", "LONGEST SINGLE CALLBACKS");
  for (const l of data.long) lines.push(`    ${l.ms} ms  ${l.src} · ${l.kind} (at ${l.at}s)`);
  return lines.join("\n");
}
function showReport() {
  document.getElementById("lrt-speed-report")?.remove();
  const live = { stalls: S.stalls, recent: S.recent, long: S.long, total: S.total, bisect: S.bisect, dom: S.dom, audit: S.audit };
  let saved2 = null;
  try {
    saved2 = JSON.parse(ls.get(LOG + "-prev") || "null");
  } catch {
  }
  const box = document.createElement("div");
  box.id = "lrt-speed-report";
  box.style.cssText = (css + "top:0;left:0;right:0;bottom:0;width:100vw;height:100dvh;max-width:none;max-height:none;min-height:0;margin:0;box-sizing:border-box;overflow:auto;-webkit-overflow-scrolling:touch;background:#121110;padding:calc(12px + env(safe-area-inset-top,0px)) 12px calc(20px + env(safe-area-inset-bottom,0px));").split(";").filter(Boolean).map((d) => d + " !important").join(";");
  const btn3 = (id, label2, gold) => `<button type="button" data-a="${id}" style="font:inherit;font-size:13px;padding:7px 11px;margin:0 6px 6px 0;border-radius:8px;border:1px solid #c9a227;background:${gold ? "#c9a227" : "#24221d"};color:${gold ? "#121110" : "#f4f1e8"}">${label2}</button>`;
  const stylesOff = document.documentElement.classList.contains("lrt-speed-nostyles");
  box.innerHTML = `
      <div style="font-size:15px;font-weight:600;margin-bottom:6px">Speed check</div>
      <div style="opacity:.8;margin-bottom:10px">Take a screenshot of this (scroll for more), or Copy and paste it to Claude. "Other" is time no measured script used: mostly the browser drawing the page (styles, layout, pictures), plus anything that started before the check or after a download.</div>
      <div>${btn3("close", "Close", true)}${btn3("copy", "Copy")}${btn3("clear", "Clear")}${btn3("bisect", "Find the slow stylesheet", true)}${btn3("styles", stylesOff ? "Yggdrasil styles back on" : "Test: Yggdrasil styles off")}${btn3("stop", "Stop speed check")}</div>
      <pre style="white-space:pre-wrap;word-break:break-word;font:11.5px/1.4 ui-monospace,Menlo,monospace;margin:8px 0 0">${esc(reportText(live))}${saved2 ? "\n\n— BEFORE THE LAST RELOAD —\n" + esc(reportText(saved2)) : ""}</pre>`;
  for (const ev of ["mousedown", "touchstart"]) box.addEventListener(ev, (e) => e.stopPropagation());
  box.addEventListener("click", async (e) => {
    const a = e.target.closest("[data-a]")?.dataset.a;
    if (!a) return;
    e.stopPropagation();
    if (a === "close") box.remove();
    if (a === "copy") {
      const text4 = reportText(live) + (saved2 ? "\n\n— BEFORE THE LAST RELOAD —\n" + reportText(saved2) : "");
      try {
        await navigator.clipboard.writeText(text4);
        e.target.textContent = "Copied";
      } catch {
        e.target.textContent = "Copy failed: screenshot instead";
      }
    }
    if (a === "clear") {
      S.stalls = [];
      S.recent = [];
      S.long = [];
      S.total = {};
      S.count = 0;
      S.worst = 0;
      ls.del(LOG);
      ls.del(LOG + "-prev");
      badge();
      box.remove();
    }
    if (a === "styles") {
      toggleYggStyles();
      box.remove();
    }
    if (a === "bisect") {
      box.remove();
      runBisect();
    }
    if (a === "stop") setSpeedCheck(false);
  });
  document.body.append(box);
}
function runBisect() {
  badge();
  const say = (t) => setBadgeText("⏱ " + t.slice(0, 60));
  say("searching… keep the page open (about two minutes)");
  nativeTimeout(async () => {
    S.dom = domBreakdown();
    await findSlowSheet(say);
    upload(true);
    say("search done: open the report");
  }, 300);
}
function toggleYggStyles() {
  const html = document.documentElement;
  const off = !html.classList.contains("lrt-speed-nostyles");
  html.classList.toggle("lrt-speed-nostyles", off);
  for (const el2 of document.querySelectorAll('link[rel="stylesheet"], style')) {
    const ours = (el2.href || "").includes("/SillyTavern-Yggdrasil/") || /^lrt/.test(el2.id || "");
    if (ours) el2.disabled = off;
  }
}
function install() {
  const prev = ls.get(LOG);
  if (prev) ls.set(LOG + "-prev", prev);
  ls.del(LOG);
  wrapObserver("MutationObserver", "observer");
  wrapObserver("ResizeObserver", "resize observer");
  wrapObserver("IntersectionObserver", "intersection observer");
  nativeTimeout = wrapTimer("setTimeout", "timer");
  wrapTimer("setInterval", "interval");
  nativeRaf = wrapTimer("requestAnimationFrame", "animation frame");
  wrapEvents();
  document.addEventListener("pointerdown", whatWasTapped, true);
  const ready2 = () => {
    badge();
    watchFrames();
    try {
      new NativeMO(recordChanges).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeOldValue: true, characterData: true });
    } catch {
    }
    nativeTimeout(() => {
      S.dom = domBreakdown();
      persist();
    }, 2e4);
  };
  if (document.body) ready2();
  else document.addEventListener("DOMContentLoaded", ready2, { once: true });
}
try {
  if (speedCheckOn()) install();
} catch (e) {
  console.warn("[Yggdrasil] speed check could not start", e);
}

// ../ygg/src/settings/device.js
var MENU_KEY = "lrt-menu";
var MENU_MODES = ["top", "rail", "button"];
var OLD_MODES = { auto: "rail" };
var PHONE_MAX = 1e3;
var isPhone = () => innerWidth <= PHONE_MAX;
function menuMode() {
  try {
    let v = localStorage.getItem(MENU_KEY);
    if (OLD_MODES[v]) {
      v = OLD_MODES[v];
      localStorage.setItem(MENU_KEY, v);
    }
    return MENU_MODES.includes(v) ? v : "top";
  } catch {
    return "top";
  }
}
function setMenuMode(v) {
  try {
    localStorage.setItem(MENU_KEY, MENU_MODES.includes(v) ? v : "top");
  } catch {
  }
}
var railOn = () => document.documentElement.classList.contains("lrt-menu-rail") && !isPhone();
var BTN_POSITIONS = ["tr", "tl", "tc", "br", "bl", "bc", "mr", "ml"];

// ../ygg/src/settings/ports.js
var PORT_FINISHES = [["comic", "Comic", "A comic book: every message an inked panel lifted off newsprint, names in tilted caption boxes, speech lettered bold, a starburst behind a hovered portrait."], ["cyberdeck", "Cyberdeck", "Cyberpunk: cut-corner bubbles, a signal rail marking who speaks, neon edges that strike on hover and short glitch bursts."], ["aphelion", "Aphelion", "Deep space: satin message plates, holographic foil names that shift as they scroll, a thin lit ring round each portrait."], ["grimoire", "Grimoire", "A spellbook: a page of dark vellum with a gold vine in the margins, seal portraits whose scale turns on hover, a gold versal to open the story."], ["thornfield", "Thornfield", "Gothic romance: a dark papered column hung with gilt, cameo portraits where a briar and a rose climb the frame on hover, a rose for the scene break."], ["mosaic", "Mosaic", "Stained glass: messages in ribboned panes of coloured glass, the background seen through a leaded window, portraits in small rose windows."], ["journal", "Journal", "A handwritten notebook: every line on a ruled sheet, photos taped in the margin, your entries pasted on as notes."], ["typewriter", "Typewriter", "A typed manuscript: uneven ribbon ink, 66 characters to a line, clipped greyscale prints in the margin, a carbon copy for the thinking."]];
var PORT_LOOKS = PORT_FINISHES.map(([id]) => id);
var PORT_LITE = ["cyberdeck", "aphelion", "grimoire", "thornfield", "mosaic"];
var PORT_PALETTES = {
  comicPow: { label: "Comic: Pow", family: "Comic", colors: { "bg": "#f5f0e3", "surface": "#f7f2e5", "gold": "#ffd400", "accent2": "#cb0115", "text": "#0f0f11", "bubbleChar": "#ffffff", "bubbleUser": "#fff6cc", "quote": "#cb0115", "em": "#47494e", "warm": "#ffd400", "muted": "#686a71" } },
  comicBam: { label: "Comic: Bam", family: "Comic", colors: { "bg": "#f5f0e3", "surface": "#f7f2e5", "gold": "#96de28", "accent2": "#823ad3", "text": "#0f0f11", "bubbleChar": "#ffffff", "bubbleUser": "#eaf8d4", "quote": "#823ad3", "em": "#47494e", "warm": "#96de28", "muted": "#686a71" } },
  comicZap: { label: "Comic: Zap", family: "Comic", colors: { "bg": "#f5f0e3", "surface": "#f7f2e5", "gold": "#20c8f0", "accent2": "#bb026e", "text": "#0f0f11", "bubbleChar": "#ffffff", "bubbleUser": "#d2f4fc", "quote": "#bb026e", "em": "#47494e", "warm": "#20c8f0", "muted": "#686a71" } },
  cyberdeckIce: { label: "Cyberdeck: Ice", family: "Cyberdeck", colors: { "bg": "#06101b", "surface": "#0c1926", "gold": "#5fc2ff", "accent2": "#ffba7d", "text": "#eff6fd", "bubbleChar": "#040e1a", "bubbleUser": "#012031", "quote": "#ffba7d", "em": "#829ab2", "warm": "#5fc2ff", "muted": "#73889d" } },
  cyberdeckUltraviolet: { label: "Cyberdeck: Ultraviolet", family: "Cyberdeck", colors: { "bg": "#110d1a", "surface": "#1a1525", "gold": "#ad74ff", "accent2": "#61edcc", "text": "#f6f4fc", "bubbleChar": "#0f0a18", "bubbleUser": "#211631", "quote": "#61edcc", "em": "#9a91af", "warm": "#ad74ff", "muted": "#87809a" } },
  cyberdeckHotwire: { label: "Cyberdeck: Hotwire", family: "Cyberdeck", colors: { "bg": "#0e0e1b", "surface": "#171626", "gold": "#ff3da2", "accent2": "#2cecf5", "text": "#f4f4fd", "bubbleChar": "#0c0b1a", "bubbleUser": "#2b1326", "quote": "#2cecf5", "em": "#9293b1", "warm": "#ff3da2", "muted": "#81819b" } },
  cyberdeckToxin: { label: "Cyberdeck: Toxin", family: "Cyberdeck", colors: { "bg": "#03130c", "surface": "#081d15", "gold": "#4df83f", "accent2": "#d1a9ff", "text": "#eef8f3", "bubbleChar": "#01110a", "bubbleUser": "#0d230b", "quote": "#d1a9ff", "em": "#7da08f", "warm": "#4df83f", "muted": "#6e8d7f" } },
  aphelionVeil: { label: "Aphelion: Veil", family: "Aphelion", colors: { "bg": "#1b101e", "surface": "#261a2a", "gold": "#eea0dc", "accent2": "#c2c2ff", "text": "#f2f5f9", "bubbleChar": "#201523", "bubbleUser": "#331c2e", "quote": "#8ac9de", "em": "#bac5d2", "warm": "#f9b1e8", "muted": "#a8b0ba" } },
  aphelionCarina: { label: "Aphelion: Carina", family: "Aphelion", colors: { "bg": "#0b1522", "surface": "#14202f", "gold": "#f2b95a", "accent2": "#ffb5ae", "text": "#f2f5f9", "bubbleChar": "#0f1a28", "bubbleUser": "#25213b", "quote": "#c1b8f9", "em": "#bac5d2", "warm": "#f0c073", "muted": "#a8b0ba" } },
  aphelionLagoon: { label: "Aphelion: Lagoon", family: "Aphelion", colors: { "bg": "#04181f", "surface": "#0a232b", "gold": "#70dbc4", "accent2": "#ddc770", "text": "#f2f5f9", "bubbleChar": "#061d24", "bubbleUser": "#0e2a2c", "quote": "#f9ae94", "em": "#bac5d2", "warm": "#6fdac3", "muted": "#a8b0ba" } },
  aphelionOrion: { label: "Aphelion: Orion", family: "Aphelion", colors: { "bg": "#101422", "surface": "#1a1e30", "gold": "#68cbfb", "accent2": "#d3bdff", "text": "#f2f5f9", "bubbleChar": "#141828", "bubbleUser": "#062938", "quote": "#f9aabb", "em": "#bac5d2", "warm": "#78d2ff", "muted": "#a8b0ba" } },
  grimoireMurex: { label: "Grimoire: Murex", family: "Grimoire", colors: { "bg": "#180b23", "surface": "#251730", "gold": "#dcb765", "accent2": "#e3a4e5", "text": "#f8f5ec", "bubbleChar": "#180b23", "bubbleUser": "#261534", "quote": "#e3a4e5", "em": "#c3b9ce", "warm": "#4f3565", "muted": "#a39aad" } },
  grimoireCinnabar: { label: "Grimoire: Cinnabar", family: "Grimoire", colors: { "bg": "#25060a", "surface": "#331216", "gold": "#dcb765", "accent2": "#f7a791", "text": "#f8f5ec", "bubbleChar": "#25060a", "bubbleUser": "#370e13", "quote": "#f7a791", "em": "#d2b6b7", "warm": "#692c32", "muted": "#b09798" } },
  grimoireLapis: { label: "Grimoire: Lapis", family: "Grimoire", colors: { "bg": "#071029", "surface": "#121d37", "gold": "#dcb765", "accent2": "#8ec3f9", "text": "#f8f5ec", "bubbleChar": "#071029", "bubbleUser": "#0f1c3c", "quote": "#8ec3f9", "em": "#b4bed3", "warm": "#2c4071", "muted": "#969eb2" } },
  grimoireMalachite: { label: "Grimoire: Malachite", family: "Grimoire", colors: { "bg": "#01170f", "surface": "#0a231b", "gold": "#dcb765", "accent2": "#80d1af", "text": "#f8f5ec", "bubbleChar": "#01170f", "bubbleUser": "#02251a", "quote": "#80d1af", "em": "#abc5ba", "warm": "#0f4e3b", "muted": "#8da59b" } },
  thornfield: { label: "Thornfield", family: "Thornfield", colors: { "bg": "#180d19", "surface": "#251626", "gold": "#d9b26a", "accent2": "#f0a7b1", "text": "#faf1e4", "bubbleChar": "#180d19", "bubbleUser": "#2a1527", "quote": "#f0a7b1", "em": "#c6b3c9", "warm": "#a01c38", "muted": "#b39fb0" } },
  mosaicSapphire: { label: "Mosaic: Sapphire", family: "Mosaic", colors: { "bg": "#091121", "surface": "#101a2d", "gold": "#b7162d", "accent2": "#ec8e8b", "text": "#f1f5fe", "bubbleChar": "#060f21", "bubbleUser": "#2e0d0d", "quote": "#ec8e8b", "em": "#93a3bf", "warm": "#43629c", "muted": "#8390a5" } },
  mosaicEmerald: { label: "Mosaic: Emerald", family: "Mosaic", colors: { "bg": "#04160b", "surface": "#092012", "gold": "#d04f99", "accent2": "#e090b9", "text": "#eff8f2", "bubbleChar": "#011408", "bubbleUser": "#2b0d1e", "quote": "#e090b9", "em": "#8caa95", "warm": "#2a7449", "muted": "#7f9585" } },
  mosaicTanzanite: { label: "Mosaic: Tanzanite", family: "Mosaic", colors: { "bg": "#150d1e", "surface": "#1f1629", "gold": "#51cec7", "accent2": "#53b9b2", "text": "#f7f3fc", "bubbleChar": "#130a1d", "bubbleUser": "#13133b", "quote": "#53b9b2", "em": "#ac9fbc", "warm": "#715391", "muted": "#968da3" } },
  mosaicTurquoise: { label: "Mosaic: Turquoise", family: "Mosaic", colors: { "bg": "#001518", "surface": "#001f23", "gold": "#e8a628", "accent2": "#d8a347", "text": "#ecf8f9", "bubbleChar": "#001315", "bubbleUser": "#001c2c", "quote": "#d8a347", "em": "#84aeb2", "warm": "#02717a", "muted": "#79999c" } },
  journalIndigo: { label: "Journal: Indigo", family: "Journal", colors: { "bg": "#d5d1c7", "surface": "#fffefb", "gold": "#2c3f9e", "accent2": "#f1bc54", "text": "#1f1f25", "bubbleChar": "#faf8f3", "bubbleUser": "#fcf0d7", "quote": "#2c3f9e", "em": "#54524e", "warm": "#b98508", "muted": "#625f56" } },
  journalJuniper: { label: "Journal: Juniper", family: "Journal", colors: { "bg": "#d5d1c7", "surface": "#fffefb", "gold": "#1a5a37", "accent2": "#c1ade8", "text": "#1f1f25", "bubbleChar": "#faf8f3", "bubbleUser": "#f1ecfa", "quote": "#1a5a37", "em": "#54524e", "warm": "#b98508", "muted": "#625f56" } },
  journalPlum: { label: "Journal: Plum", family: "Journal", colors: { "bg": "#d5d1c7", "surface": "#fffefb", "gold": "#7b2a82", "accent2": "#f3a48e", "text": "#1f1f25", "bubbleChar": "#faf8f3", "bubbleUser": "#fceae5", "quote": "#7b2a82", "em": "#54524e", "warm": "#b98508", "muted": "#625f56" } },
  journalOxblood: { label: "Journal: Oxblood", family: "Journal", colors: { "bg": "#d5d1c7", "surface": "#fffefb", "gold": "#8f1f30", "accent2": "#8ccebd", "text": "#1f1f25", "bubbleChar": "#faf8f3", "bubbleUser": "#e4f4f0", "quote": "#8f1f30", "em": "#54524e", "warm": "#b98508", "muted": "#625f56" } },
  typewriter: { label: "Typewriter", family: "Typewriter", colors: { "bg": "#f8f7f3", "surface": "#fbfaf7", "gold": "#191816", "accent2": "#191816", "text": "#191816", "bubbleChar": "#f8f7f3", "bubbleUser": "#fbfaf7", "quote": "#191816", "em": "#2a2926", "warm": "#191816", "muted": "#5e5d58" } },
  reverieFern: { label: "Reverie: Fern", family: "Reverie", colors: { "bg": "#0d1912", "surface": "#17251d", "gold": "#79c68a", "accent2": "#bfb159", "text": "#f0f7f2", "bubbleChar": "#0d1912", "bubbleUser": "#18351f", "quote": "#bfb159", "em": "#98b5a3", "warm": "#79c68a", "muted": "#8ba093" } },
  reverieIris: { label: "Reverie: Iris", family: "Reverie", colors: { "bg": "#171321", "surface": "#231e2f", "gold": "#c09fed", "accent2": "#cba950", "text": "#f6f4fb", "bubbleChar": "#181321", "bubbleUser": "#352549", "quote": "#cba950", "em": "#afa7c2", "warm": "#c09fed", "muted": "#9b96aa" } },
  reverieDusk: { label: "Reverie: Dusk", family: "Reverie", colors: { "bg": "#1b121d", "surface": "#281d2a", "gold": "#e892bb", "accent2": "#e89a4f", "text": "#f8f3f9", "bubbleChar": "#1b121d", "bubbleUser": "#442032", "quote": "#e89a4f", "em": "#b6a3ba", "warm": "#e892bb", "muted": "#a092a3" } },
  reverieMidnight: { label: "Reverie: Midnight", family: "Reverie", colors: { "bg": "#121522", "surface": "#1c2131", "gold": "#a0aaf9", "accent2": "#66b9cc", "text": "#f3f5fc", "bubbleChar": "#111523", "bubbleUser": "#262a4e", "quote": "#66b9cc", "em": "#a2abc5", "warm": "#a0aaf9", "muted": "#9299ac" } },
  catppuccinMocha: { label: "Catppuccin: Mocha", family: "Catppuccin", colors: { "bg": "#181825", "surface": "#313244", "gold": "#cba6f7", "accent2": "#fab387", "text": "#cdd6f4", "bubbleChar": "#1e1e2e", "bubbleUser": "#302a35", "quote": "#cba6f7", "em": "#bac2de", "warm": "#fab387", "muted": "#a6adc8" } },
  catppuccinMacchiato: { label: "Catppuccin: Macchiato", family: "Catppuccin", colors: { "bg": "#1e2030", "surface": "#363a4f", "gold": "#8bd5ca", "accent2": "#b7bdf8", "text": "#cad3f5", "bubbleChar": "#24273a", "bubbleUser": "#303349", "quote": "#8bd5ca", "em": "#b8c0e0", "warm": "#f5a97f", "muted": "#a5adcb" } },
  catppuccinLatte: { label: "Catppuccin: Latte", family: "Catppuccin", colors: { "bg": "#e6e9ef", "surface": "#dce0e8", "gold": "#a9398e", "accent2": "#037385", "text": "#4c4f69", "bubbleChar": "#eff1f5", "bubbleUser": "#deeaf0", "quote": "#a9398e", "em": "#5c5f77", "warm": "#b44300", "muted": "#5c5f77" } },
  literaryDark: { label: "Literary: Dark", family: "Literary", colors: { "bg": "#18191b", "surface": "#232427", "gold": "#e0988a", "accent2": "#eeede8", "text": "#eeede8", "bubbleChar": "#18191b", "bubbleUser": "#232427", "quote": "#eeede8", "em": "#d6d5d0", "warm": "#e0988a", "muted": "#98999d" } },
  literaryLight: { label: "Literary: Light", family: "Literary", colors: { "bg": "#f4f3ef", "surface": "#e8e7e2", "gold": "#a43e2c", "accent2": "#212224", "text": "#212224", "bubbleChar": "#f4f3ef", "bubbleUser": "#e8e7e2", "quote": "#212224", "em": "#2e2f32", "warm": "#a43e2c", "muted": "#5f6064" } },
  arcaneQuartz: { label: "Arcane: Quartz", family: "Arcane", colors: { "bg": "#161617", "surface": "#222223", "gold": "#dee0e8", "accent2": "#dee0e8", "text": "#e6e6e7", "bubbleChar": "#161617", "bubbleUser": "#1c1c1d", "quote": "#dee0e8", "em": "#b4b4b6", "warm": "#dee0e8", "muted": "#8e8e91" } },
  arcaneAmethyst: { label: "Arcane: Amethyst", family: "Arcane", colors: { "bg": "#161617", "surface": "#222223", "gold": "#bc9fdf", "accent2": "#bc9fdf", "text": "#e6e6e7", "bubbleChar": "#161617", "bubbleUser": "#1c1c1d", "quote": "#bc9fdf", "em": "#b4b4b6", "warm": "#bc9fdf", "muted": "#8e8e91" } },
  arcaneBlush: { label: "Arcane: Blush", family: "Arcane", colors: { "bg": "#161617", "surface": "#222223", "gold": "#d1a4ac", "accent2": "#d1a4ac", "text": "#e6e6e7", "bubbleChar": "#161617", "bubbleUser": "#1c1c1d", "quote": "#d1a4ac", "em": "#b4b4b6", "warm": "#d1a4ac", "muted": "#8e8e91" } },
  arcaneSage: { label: "Arcane: Sage", family: "Arcane", colors: { "bg": "#161617", "surface": "#222223", "gold": "#9bc09b", "accent2": "#9bc09b", "text": "#e6e6e7", "bubbleChar": "#161617", "bubbleUser": "#1c1c1d", "quote": "#9bc09b", "em": "#b4b4b6", "warm": "#9bc09b", "muted": "#8e8e91" } },
  arcaneTide: { label: "Arcane: Tide", family: "Arcane", colors: { "bg": "#161617", "surface": "#222223", "gold": "#78c1d0", "accent2": "#78c1d0", "text": "#e6e6e7", "bubbleChar": "#161617", "bubbleUser": "#1c1c1d", "quote": "#78c1d0", "em": "#b4b4b6", "warm": "#78c1d0", "muted": "#8e8e91" } },
  arcaneDaffodil: { label: "Arcane: Daffodil", family: "Arcane", colors: { "bg": "#161617", "surface": "#222223", "gold": "#e5cd72", "accent2": "#e5cd72", "text": "#e6e6e7", "bubbleChar": "#161617", "bubbleUser": "#1c1c1d", "quote": "#e5cd72", "em": "#b4b4b6", "warm": "#e5cd72", "muted": "#8e8e91" } },
  arcaneEmber: { label: "Arcane: Ember", family: "Arcane", colors: { "bg": "#161617", "surface": "#222223", "gold": "#e69a64", "accent2": "#e69a64", "text": "#e6e6e7", "bubbleChar": "#161617", "bubbleUser": "#1c1c1d", "quote": "#e69a64", "em": "#b4b4b6", "warm": "#e69a64", "muted": "#8e8e91" } },
  arcaneCrimson: { label: "Arcane: Crimson", family: "Arcane", colors: { "bg": "#161617", "surface": "#222223", "gold": "#e66d71", "accent2": "#e66d71", "text": "#e6e6e7", "bubbleChar": "#161617", "bubbleUser": "#1c1c1d", "quote": "#e66d71", "em": "#b4b4b6", "warm": "#e66d71", "muted": "#8e8e91" } },
  lumenGraphite: { label: "Lumen: Graphite", family: "Lumen", colors: { "bg": "#fcfcfd", "surface": "#eeeeef", "gold": "#262629", "accent2": "#262629", "text": "#292a2a", "bubbleChar": "#fcfcfd", "bubbleUser": "#f4f4f5", "quote": "#262629", "em": "#5c5c5d", "warm": "#262629", "muted": "#6a6b6b" } },
  lumenCobalt: { label: "Lumen: Cobalt", family: "Lumen", colors: { "bg": "#fcfcfd", "surface": "#eeeeef", "gold": "#2561d5", "accent2": "#2561d5", "text": "#292a2a", "bubbleChar": "#fcfcfd", "bubbleUser": "#f4f4f5", "quote": "#2561d5", "em": "#5c5c5d", "warm": "#2561d5", "muted": "#6a6b6b" } },
  lumenViridian: { label: "Lumen: Viridian", family: "Lumen", colors: { "bg": "#fcfcfd", "surface": "#eeeeef", "gold": "#037655", "accent2": "#037655", "text": "#292a2a", "bubbleChar": "#fcfcfd", "bubbleUser": "#f4f4f5", "quote": "#037655", "em": "#5c5c5d", "warm": "#037655", "muted": "#6a6b6b" } },
  lumenViolet: { label: "Lumen: Violet", family: "Lumen", colors: { "bg": "#fcfcfd", "surface": "#eeeeef", "gold": "#7e4ebf", "accent2": "#7e4ebf", "text": "#292a2a", "bubbleChar": "#fcfcfd", "bubbleUser": "#f4f4f5", "quote": "#7e4ebf", "em": "#5c5c5d", "warm": "#7e4ebf", "muted": "#6a6b6b" } },
  lumenFuchsia: { label: "Lumen: Fuchsia", family: "Lumen", colors: { "bg": "#fcfcfd", "surface": "#eeeeef", "gold": "#b92d7e", "accent2": "#b92d7e", "text": "#292a2a", "bubbleChar": "#fcfcfd", "bubbleUser": "#f4f4f5", "quote": "#b92d7e", "em": "#5c5c5d", "warm": "#b92d7e", "muted": "#6a6b6b" } },
  lumenVermilion: { label: "Lumen: Vermilion", family: "Lumen", colors: { "bg": "#fcfcfd", "surface": "#eeeeef", "gold": "#c42c26", "accent2": "#c42c26", "text": "#292a2a", "bubbleChar": "#fcfcfd", "bubbleUser": "#f4f4f5", "quote": "#c42c26", "em": "#5c5c5d", "warm": "#c42c26", "muted": "#6a6b6b" } }
};
var PORT_FONT_SETS = {
  comic: ["Comic: Bangers and Comic Neue", "https://fonts.googleapis.com/css2?family=Bangers&family=Comic+Neue:ital,wght@0,400;0,700;1,400;1,700&display=swap", '"Bangers", Impact, sans-serif', '"Comic Neue", "Comic Sans MS", sans-serif', '"Comic Neue", "Comic Sans MS", sans-serif'],
  cyberdeck: ["Cyberdeck: Chakra Petch and IBM Plex", "https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=IBM+Plex+Sans:ital,wght@0,400;0,600;1,400&family=IBM+Plex+Mono&display=swap", '"Chakra Petch", "Arial Narrow", sans-serif', '"IBM Plex Sans", sans-serif', '"IBM Plex Sans", sans-serif'],
  aphelion: ["Aphelion: Michroma and Barlow", "https://fonts.googleapis.com/css2?family=Michroma&family=Barlow:ital,wght@0,400;0,500;0,600;1,400&family=JetBrains+Mono&display=swap", '"Michroma", "Eurostile", sans-serif', '"Barlow", sans-serif', '"Barlow", sans-serif'],
  grimoire: ["Grimoire: Eagle Lake and Alegreya", "https://fonts.googleapis.com/css2?family=Eagle+Lake&family=Alegreya:ital,wght@0,400;0,500;0,700;1,400&family=Source+Sans+3:wght@400;600&family=Source+Code+Pro&display=swap", '"Eagle Lake", Georgia, serif', '"Alegreya", Georgia, serif', '"Source Sans 3", sans-serif'],
  thornfield: ["Thornfield: Elsie Swash Caps and EB Garamond", "https://fonts.googleapis.com/css2?family=Elsie+Swash+Caps&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Courier+Prime&display=swap", '"Elsie Swash Caps", Georgia, serif', '"EB Garamond", Georgia, serif', '"EB Garamond", Georgia, serif'],
  mosaic: ["Mosaic: Almendra and Spectral", "https://fonts.googleapis.com/css2?family=Almendra:ital,wght@0,400;0,700;1,400&family=Spectral:ital,wght@0,400;0,500;1,400&family=Alegreya+Sans:wght@400;500;700&display=swap", '"Almendra", Georgia, serif', '"Spectral", Georgia, serif', '"Alegreya Sans", sans-serif'],
  journal: ["Journal: Caveat and Kalam", "https://fonts.googleapis.com/css2?family=Caveat:wght@400;600;700&family=Kalam:wght@300;400;700&family=Figtree:ital,wght@0,400;0,500;0,600;1,400&display=swap", '"Caveat", cursive', '"Kalam", cursive', '"Figtree", sans-serif'],
  typewriter: ["Typewriter: Special Elite and Courier Prime", "https://fonts.googleapis.com/css2?family=Special+Elite&family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Cutive+Mono&display=swap", '"Special Elite", "Courier Prime", monospace', '"Courier Prime", "Courier New", monospace', '"Courier Prime", "Courier New", monospace'],
  reverie: ["Reverie: Source Serif 4 and Nunito", "https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,wght@0,400;0,600;1,400&family=Nunito:ital,wght@0,400;0,600;0,700;1,400&display=swap", '"Source Serif 4", Georgia, serif', '"Nunito", sans-serif', '"Nunito", sans-serif'],
  catppuccin: ["Catppuccin: Fredoka and Nunito", "https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Nunito:ital,wght@0,400;0,600;0,700;1,400&display=swap", '"Fredoka", sans-serif', '"Nunito", sans-serif', '"Nunito", sans-serif'],
  literary: ["Literary: Bespoke Serif and Geist", "https://api.fontshare.com/v2/css?f[]=bespoke-serif@400,500,700,401&display=swap", '"Bespoke Serif", Georgia, serif', '"Bespoke Serif", Georgia, serif', '"Geist", sans-serif'],
  minimal: ["Minimal: Hanken Grotesk", "https://fonts.googleapis.com/css2?family=Hanken+Grotesk:ital,wght@0,400;0,500;0,600;1,400&display=swap", '"Hanken Grotesk", sans-serif', '"Hanken Grotesk", sans-serif', '"Hanken Grotesk", sans-serif']
};
var PORT_THEMES = { "comic": { "name": "Comic", "palette": "comicPow", "fontSet": "comic" }, "cyberdeck": { "name": "Cyberdeck", "palette": "cyberdeckIce", "fontSet": "cyberdeck" }, "aphelion": { "name": "Aphelion", "palette": "aphelionVeil", "fontSet": "aphelion" }, "grimoire": { "name": "Grimoire", "palette": "grimoireMurex", "fontSet": "grimoire" }, "thornfield": { "name": "Thornfield", "palette": "thornfield", "fontSet": "thornfield" }, "mosaic": { "name": "Mosaic", "palette": "mosaicSapphire", "fontSet": "mosaic" }, "journal": { "name": "Journal", "palette": "journalIndigo", "fontSet": "journal" }, "typewriter": { "name": "Typewriter", "palette": "typewriter", "fontSet": "typewriter" } };
var PORT_SCENES = [["halftone", "Halftone dots", "comic"], ["feed", "Neon lattice and scanlines", "cyberdeck"], ["nebula", "Nebula sky", "aphelion"], ["starchart", "Turning star chart and gold dust", "grimoire"], ["candlelit", "Candlelit room", "thornfield"], ["stainedglass", "Stained-glass window", "mosaic"], ["journaldesk", "Notebook desk", "journal"], ["typewriterdesk", "Typing desk", "typewriter"], ["aurora", "Soft glow", "reverie"], ["paws", "Paw prints", "catppuccin"], ["veil", "Faded wallpaper", "arcane"]];
var PORT_PIECES = { "panels": [["comic", true], ["cyberdeck", true], ["aphelion", true], ["grimoire", true], ["thornfield", true], ["mosaic", true], ["journal", true], ["typewriter", true]], "icons": [["comic", true], ["cyberdeck", true], ["aphelion", true], ["grimoire", true], ["thornfield", true], ["mosaic", true], ["journal", true], ["typewriter", true]], "layout": [["comic", false], ["cyberdeck", true], ["aphelion", false], ["grimoire", true], ["thornfield", true], ["mosaic", false], ["journal", true], ["typewriter", false]], "text": [["comic", false], ["cyberdeck", false], ["aphelion", false], ["grimoire", false], ["thornfield", false], ["mosaic", false], ["journal", false], ["typewriter", false]], "thinking": [["comic", true], ["cyberdeck", true], ["aphelion", true], ["grimoire", true], ["thornfield", true], ["mosaic", true], ["journal", false], ["typewriter", false]], "composer": [["comic", true], ["cyberdeck", true], ["aphelion", true], ["grimoire", true], ["thornfield", true], ["mosaic", true], ["journal", true], ["typewriter", true]], "avatar": [["comic", true], ["cyberdeck", true], ["aphelion", true], ["grimoire", true], ["thornfield", true], ["mosaic", true], ["journal", true], ["typewriter", true]], "avhover": [["comic", true], ["cyberdeck", true], ["aphelion", true], ["grimoire", true], ["thornfield", true], ["mosaic", true], ["journal", true], ["typewriter", false]], "names": [["comic", false], ["cyberdeck", false], ["aphelion", false], ["grimoire", false], ["thornfield", false], ["mosaic", false], ["journal", false], ["typewriter", false]], "hr": [["comic", false], ["cyberdeck", false], ["aphelion", false], ["grimoire", false], ["thornfield", false], ["mosaic", false], ["journal", true], ["typewriter", true]], "mshover": [["cyberdeck", true], ["aphelion", false], ["mosaic", false]], "avtreat": [["typewriter", false]] };
var PORT_PIECES_LITE = { "panels": ["cyberdeck", "aphelion"], "layout": ["cyberdeck"], "thinking": ["cyberdeck", "aphelion", "grimoire"], "composer": ["cyberdeck", "aphelion", "grimoire", "thornfield", "mosaic"], "avhover": ["cyberdeck", "aphelion", "grimoire", "thornfield", "mosaic"], "names": ["cyberdeck", "aphelion", "grimoire"], "mshover": ["cyberdeck"], "avatar": ["grimoire", "thornfield"] };

// ../ygg/src/util/color.js
function clamp01(n) {
  return Math.max(0, Math.min(255, Math.round(n)));
}
function parseHex(h) {
  h = String(h || "").trim().replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(h)) return [128, 128, 128];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
function shade(hex3, t) {
  const [r, g, b] = parseHex(hex3);
  const f = t >= 0 ? (c) => c + (255 - c) * t : (c) => c * (1 + t);
  return "#" + [r, g, b].map((c) => clamp01(f(c)).toString(16).padStart(2, "0")).join("");
}
function mix(a, b, t) {
  const A2 = parseHex(a), B = parseHex(b);
  return "#" + A2.map((c, i) => clamp01(c + (B[i] - c) * t).toString(16).padStart(2, "0")).join("");
}
function luminance(hex3) {
  const [r, g, b] = parseHex(hex3).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
function readable(c, backgrounds, min = 4.5) {
  const bgs = [].concat(backgrounds);
  const ok = (x) => bgs.every((b) => contrast(x, b) >= min);
  if (ok(c)) return c;
  const dark = bgs.reduce((s, b) => s + luminance(b), 0) / bgs.length < 0.4;
  const to = dark ? "#ffffff" : "#000000";
  for (let t = 0.05; t < 1; t += 0.05) {
    const x = mix(c, to, t);
    if (ok(x)) return x;
  }
  return to;
}
function rgba(hex3, a) {
  const [r, g, b] = parseHex(hex3);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}
function hslHex(h, s, l) {
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return "#" + [f(0), f(8), f(4)].map((v) => clamp01(v * 255).toString(16).padStart(2, "0")).join("");
}
function saturation(hex3) {
  const [r, g, b] = parseHex(hex3).map((v) => v / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return 0;
  return (max - min) / (1 - Math.abs(2 * l - 1));
}

// ../ygg/src/util/sanitize.js
var okColor = (v) => /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([\d\s.,%/-]+\))$/i.test(String(v).trim()) ? String(v).trim() : null;
var okFont = (v) => /^[\w\s,"'.-]+$/.test(String(v).trim()) ? String(v).trim() : "";
function okUrl(v) {
  v = String(v || "").trim();
  if (!v) return "";
  if (/^(https?:\/\/|\/|data:image\/|\.\.?\/)/i.test(v) && !/[\n\r"<>\\]/.test(v)) return v.replace(/[()'\s]/g, encodeURIComponent);
  return "";
}
var absolute = (u) => {
  try {
    return /^\.\.?\//.test(u) && typeof document !== "undefined" ? new URL(u, document.baseURI).href.replace(/[()'\s"]/g, encodeURIComponent) : u;
  } catch {
    return u;
  }
};
var cssUrl = (v) => {
  const u = okUrl(v);
  return u ? `url("${absolute(u)}")` : "";
};
var num = (v, lo, hi, d) => {
  const n = Number(v);
  return Math.max(lo, Math.min(hi, Number.isFinite(n) ? n : d));
};

// ../ygg/src/settings/pieces.js
var FINISHES = [
  ["asgard", "Parchment", "Aged paper with torn edges and gilded rules, on a dark field."],
  ["moonlit", "Moonlit", "Soft night glass: gentle blur, quiet surfaces, rounded corners."],
  ["tavern", "Tavern", "Solid charcoal surfaces and rounded bubbles, yours on the right."],
  ["halcyon", "Holographic", "Dark glass with a glowing accent edge, readouts and a live scan while the AI writes."],
  ["glass", "Glass", "Frosted and roomy: soft glass over a blurred backdrop, plenty of space."],
  ["ink", "Ink", "Ink on paper: flat sheets, crisp hairline rules, no blur or glow. Light or dark."],
  // 3.10
  ["tva", "Control Panel", "A 70s time-office console: the chat is a black grid screen in a bronze frame on a beige desk, with glowing letter-spaced labels and the newest message lit."],
  ["amber", "Amber Terminal", "Old amber monitors: each message on its own rounded CRT screen with scanlines, a screen font for names and a blinking cursor while the AI writes."],
  ["mystic", "Mystic", "Sorcerer's night: a faint rune circle turning slowly behind the chat, gold rings round the avatars, rune scene breaks."],
  ["quest", "Fantasy Quest", "A storybook game screen: night forest with fireflies, rounded jewel-tone panels, gold avatar rings and a quest-log feel."],
  // 3.59: four more, from the inspiration boards
  ["cathedral", "Gilded Gothic", "A midnight cathedral: fine gold linework on deep navy, pointed-arch avatars in gilded rings, name plaques and Gothic corner tips."],
  ["stream", "Neon Stream", "A streamer overlay: black glass, cut-corner boxes with a glowing neon line, HUD brackets and a turning ring round the avatars."],
  ["arcade", "Pixel", "An 8-bit game: chunky stepped boxes, pixel buttons, a night sky with pixel stars and a blocky font for names."],
  ["artdeco", "Art Deco", "Onyx and gold: stepped Deco corners, a gold sunburst behind the chat, octagon avatars in a Deco diamond and tall capitals."],
  // 3.64: the Library's own look, for the chat
  ["tome", "Library", "The Library and Lorekeeper's look in the chat: deep indigo, gold and lilac, Cormorant Garamond names, and portrait cards with numbered swipes and Lore used."],
  // 3.11: CharredButter's themes brought in whole (css/ports)
  ...PORT_FINISHES
];
var FINISH_RIGHT = { tavern: true, halcyon: true };
var FINISH_MESSAGE = { asgard: "card", moonlit: "card", tavern: "bubble", halcyon: "bubble", glass: "card", ink: "card", tva: "card", amber: "card", mystic: "card", quest: "card", cathedral: "card", stream: "card", arcade: "card", artdeco: "card", tome: "card" };
var FINISH_AVATAR = { asgard: "portrait", moonlit: "picture", tavern: "picture", halcyon: "picture", glass: "picture", ink: "picture", tva: "picture", amber: "picture", mystic: "picture", quest: "picture", cathedral: "picture", stream: "picture", arcade: "picture", artdeco: "picture", tome: "picture" };
var FINISH_BORDER = { moonlit: "edge" };
var FINISH_PATTERN = { halcyon: "dots" };
var MESSAGES = ["card", "bubble", "flat", "vn", "chatapp", "log"];
var AVATARS = ["portrait", "panel", "picture", "letter", "own", "none"];
var messageLook = (p) => MESSAGES.includes(p?.chat?.style) ? p.chat.style : FINISH_MESSAGE[p?.look] || "card";
var avatarLook = (p) => p?.chat?.avatar === "tall" ? "portrait" : AVATARS.includes(p?.chat?.avatar) ? p.chat.avatar : "picture";
var FINISH_SHAPE = { asgard: "square", halcyon: "angled", glass: "rounded", tva: "rounded", amber: "rounded", cathedral: "gothic", stream: "hex", arcade: "square", artdeco: "octagon" };
var FINISH_RING = { asgard: "line", halcyon: "edge", ink: "hair", tva: "line", amber: "line", mystic: "ring", quest: "strong", cathedral: "line", stream: "edge", arcade: "none", artdeco: "line", tome: "hair" };
function finishAvatar(c, look, ornate) {
  const out = {};
  const av = AVATARS.includes(c.avatar) ? c.avatar : FINISH_AVATAR[look] || "picture";
  out.avatar = av;
  if (!c.shape || c.shape === "look") out.shape = FINISH_SHAPE[look] || "circle";
  if (look === "glass" && (!c.shape || c.shape === "look")) out.avRadius = 16;
  if (["tva", "amber"].includes(look) && (!c.shape || c.shape === "look")) out.avRadius = look === "tva" ? 6 : 12;
  if (!c.avRing) out.avRing = c.noAvatarBorder ? "none" : FINISH_RING[look] || "strong";
  if (!c.avFrame || c.avFrame === "look") out.avFrame = look === "asgard" && av === "portrait" ? ornate !== false ? "ornate" : "line" : "none";
  if (!c.stripe || c.stripe === "look" || c.stripe === true) out.stripe = av === "portrait" ? "on" : "off";
  if (!c.stripeEdge) out.stripeEdge = look === "asgard" && ornate !== false ? "bar" : "line";
  return out;
}
var FINISH_ALPHA = { asgard: 100, moonlit: 78, tavern: 92, halcyon: 96, glass: 70, ink: 100, tva: 100, amber: 100, mystic: 84, quest: 88, cathedral: 92, stream: 86, arcade: 100, artdeco: 96, tome: 100 };
for (const id of PORT_LOOKS) {
  FINISH_MESSAGE[id] = "flat";
  FINISH_AVATAR[id] = "own";
  FINISH_ALPHA[id] = 100;
  FINISH_RING[id] = "none";
}
var FINISH_SCENE = {
  tva: "desk",
  amber: "amberroom",
  mystic: "runes",
  quest: "forest",
  cathedral: "nave",
  stream: "neongrid",
  arcade: "pixelsky",
  artdeco: "sunburst",
  ...Object.fromEntries(PORT_SCENES.filter(([, , look]) => PORT_LOOKS.includes(look)).map(([id, , look]) => [look, id]))
};
var SCENES = [
  ["look", "Theme default"],
  ["none", "None"],
  ["runes", "Rune circle"],
  ["forest", "Night forest and fireflies"],
  ["desk", "Beige desk"],
  ["amberroom", "Dim amber room"],
  ["nave", "Midnight vault and blue glow"],
  ["neongrid", "Neon grid horizon"],
  ["pixelsky", "Pixel night sky"],
  ["sunburst", "Gold sunburst"],
  ...PORT_SCENES.map(([id, label2]) => [id, label2])
];
var SCENE_IDS = SCENES.slice(2).map(([id]) => id);
var FX_LOOKS = ["halcyon", "tva", "amber", "mystic", "quest", "cathedral", "stream", "arcade", "artdeco", ...PORT_LITE];
var PALETTE_KEYS = [
  "bg",
  "surface",
  "stripe",
  "gold",
  "accent2",
  "text",
  "muted",
  "hint",
  "bubbleChar",
  "bubbleUser",
  "quote",
  "em",
  "warm",
  "parch",
  "ink",
  "inkQuote",
  "inkEm",
  "rule",
  "waxChar",
  "waxUser"
];
var hex = (c, k) => {
  const v = okColor(c[k]);
  return v && v.startsWith("#") ? v : null;
};
function completePalette(colors) {
  const c = { ...colors || {} };
  const has2 = (k) => !!hex(c, k);
  const bg = hex(c, "bg") || "#0d0f12";
  const gold = hex(c, "gold") || "#e09a2b";
  const text4 = hex(c, "text") || "#e6e6e6";
  c.bg = bg;
  c.gold = gold;
  c.text = text4;
  if (!has2("surface")) c.surface = has2("stripe") ? mix(bg, c.stripe, 0.55) : mix(bg, "#ffffff", 0.06);
  if (!has2("stripe")) c.stripe = c.surface;
  if (!has2("muted")) c.muted = readable(mix(text4, bg, 0.38), [bg, c.surface], 3.2);
  if (!has2("bubbleChar")) c.bubbleChar = mix(bg, c.stripe, 0.5);
  if (!has2("bubbleUser")) c.bubbleUser = mix(c.bubbleChar, gold, 0.08);
  if (!has2("accent2")) c.accent2 = has2("quote") ? c.quote : gold;
  if (!has2("quote")) c.quote = readable(c.accent2, [c.bubbleChar, c.surface]);
  if (!has2("em")) c.em = readable(mix(text4, bg, 0.28), [c.bubbleChar]);
  if (!has2("warm")) c.warm = gold;
  if (!has2("parch")) c.parch = mix("#eee5d1", gold, 0.1);
  if (!has2("ink")) c.ink = readable(mix(bg, "#000000", 0.2), [c.parch], 9);
  if (!has2("inkQuote")) c.inkQuote = readable(mix(gold, "#000000", 0.45), [c.parch], 5);
  if (!has2("inkEm")) c.inkEm = readable(mix(c.em, "#000000", 0.55), [c.parch], 5);
  if (!has2("rule")) c.rule = readable(mix(gold, "#000000", 0.3), [c.parch], 2.5);
  if (!has2("waxChar")) c.waxChar = mix(gold, "#000000", 0.45);
  if (!has2("waxUser")) c.waxUser = mix(c.quote, "#000000", 0.5);
  c.stripeA ??= 0.7;
  delete c.alpha;
  return c;
}
var P = (name2, colors, group = "Yggdrasil") => ({ name: name2, builtin: true, group, colors });
var BUILTIN_PALETTES = {
  emerald: P("Emerald", {
    bg: "#050a07",
    stripe: "#032415",
    stripeA: 0.72,
    gold: "#e09a2b",
    accent2: "#35c98f",
    text: "#d6e4da",
    parch: "#ecdfc3",
    ink: "#2a2016",
    inkQuote: "#074a2f",
    inkEm: "#5e3d08",
    rule: "#a86f1c",
    waxChar: "#0f6b45",
    waxUser: "#8c1c28"
  }),
  gilded: P("Gilded", {
    bg: "#0a0706",
    stripe: "#2a0f12",
    stripeA: 0.7,
    gold: "#e39a2a",
    accent2: "#de586a",
    text: "#ece0d4",
    parch: "#efdcae",
    ink: "#2a1c14",
    inkQuote: "#741929",
    inkEm: "#5e3d08",
    rule: "#a86f1c",
    waxChar: "#8c1c28",
    waxUser: "#7a5a12"
  }),
  frost: P("Frost and Silver", {
    bg: "#050812",
    stripe: "#0a1736",
    stripeA: 0.7,
    gold: "#c9d3e1",
    accent2: "#6fb8ff",
    text: "#dde6f2",
    parch: "#e5e8ed",
    ink: "#1b2232",
    inkQuote: "#173f75",
    inkEm: "#3d5070",
    rule: "#7f8a9c",
    waxChar: "#1f4f8f",
    waxUser: "#5d6a80"
  }),
  moonlit: P("Moonlit", {
    bg: "#0f1013",
    surface: "#1b1c20",
    gold: "#f4c27a",
    text: "#d6d6d6",
    muted: "#9a9a9e",
    bubbleChar: "#1f2024",
    bubbleUser: "#26272c",
    quote: "#79b4e6",
    em: "#a2a2a6"
  }),
  tavern: P("Tavern Rose", {
    bg: "#1a1c1e",
    surface: "#232527",
    gold: "#f597e8",
    text: "#f0f0f0",
    muted: "#a8a8a8",
    bubbleChar: "#2c2e30",
    bubbleUser: "#40343f",
    quote: "#f597e8",
    em: "#a8a8a8"
  }),
  halcyon: P("Arc Blue", {
    bg: "#070b11",
    surface: "#0b1119",
    gold: "#3fa9ff",
    text: "#d6e2f0",
    muted: "#8399b4",
    bubbleChar: "#0d131c",
    bubbleUser: "#111925",
    quote: "#f2f8ff",
    em: "#93abc6",
    warm: "#ffb547"
  }),
  halcyonIce: P("Ice Cyan", {
    bg: "#050a0d",
    surface: "#0a1216",
    gold: "#4dd0ff",
    text: "#d8eef5",
    muted: "#84a7b4",
    bubbleChar: "#0b1418",
    bubbleUser: "#101a1f",
    quote: "#f2fcff",
    em: "#8fb8c6",
    warm: "#ff9f6b"
  }),
  halcyonGraphite: P("Graphite", {
    bg: "#0a0b0d",
    surface: "#111316",
    gold: "#8aa4c2",
    text: "#dde2e8",
    muted: "#9199a4",
    bubbleChar: "#141619",
    bubbleUser: "#1a1d21",
    quote: "#f6f7f9",
    em: "#a0a8b2",
    warm: "#e8c06a"
  }),
  glass: P("Clear", {
    bg: "#0c0e13",
    surface: "#161a22",
    gold: "#a9c7ff",
    text: "#e6e9ef",
    muted: "#9aa3b2",
    bubbleChar: "#1a1e27",
    bubbleUser: "#20242e",
    quote: "#cfe0ff",
    em: "#a7b0bf"
  }),
  glassRose: P("Rose Quartz", {
    bg: "#110d10",
    surface: "#1d171b",
    gold: "#f2a9c4",
    text: "#efe6ea",
    muted: "#ab9ca4",
    bubbleChar: "#221b20",
    bubbleUser: "#2a2127",
    quote: "#ffd3e2",
    em: "#b8a7b0"
  }),
  glassSmoke: P("Smoke", {
    bg: "#0d0d0e",
    surface: "#18181a",
    gold: "#e8e8e8",
    text: "#e4e4e4",
    muted: "#9c9c9f",
    bubbleChar: "#1b1b1d",
    bubbleUser: "#222225",
    quote: "#ffffff",
    em: "#a5a5a8"
  }),
  // 3.6: Ink — ink on paper (light), on sepia, and a dark "night ink"
  ink: P("Ink: Paper", {
    bg: "#efebe3",
    surface: "#f8f6f1",
    gold: "#9b2c1f",
    accent2: "#24456e",
    text: "#1f1d1a",
    muted: "#6b665d",
    bubbleChar: "#fdfcf9",
    bubbleUser: "#f1ece2",
    quote: "#24456e",
    em: "#5c574e",
    warm: "#9b2c1f",
    stripe: "#e4ded2"
  }),
  inkSepia: P("Ink: Sepia", {
    bg: "#e7dcc6",
    surface: "#f2e9d6",
    gold: "#6e3b12",
    accent2: "#3f5a2a",
    text: "#2a1f14",
    muted: "#6f5e48",
    bubbleChar: "#f7f0e1",
    bubbleUser: "#ebe0c9",
    quote: "#3f5a2a",
    em: "#5e4c36",
    warm: "#8a4a15",
    stripe: "#dccfb4"
  }),
  inkNight: P("Ink: Night", {
    bg: "#141414",
    surface: "#1b1b1a",
    gold: "#e2cf9f",
    accent2: "#9fb7d6",
    text: "#e9e5dc",
    muted: "#9c978d",
    bubbleChar: "#1e1e1d",
    bubbleUser: "#252523",
    quote: "#9fb7d6",
    em: "#b3ada2",
    warm: "#e2cf9f",
    stripe: "#232322"
  }),
  // 3.10: the new styles' own palettes
  tva: P("Control Panel: Orange", {
    bg: "#0d0907",
    surface: "#17100b",
    gold: "#ff8a5c",
    text: "#ead2c4",
    muted: "#c08670",
    bubbleChar: "#110b08",
    bubbleUser: "#150e0a",
    quote: "#ff9a66",
    em: "#d9b3a0",
    warm: "#ffb547",
    accent2: "#ffb547"
  }),
  amber: P("Amber Terminal", {
    bg: "#140d07",
    surface: "#22170d",
    gold: "#ffb547",
    text: "#ecd9b4",
    muted: "#b89a72",
    bubbleChar: "#22170d",
    bubbleUser: "#1a1c10",
    quote: "#ffc35e",
    em: "#c9b28a",
    warm: "#c4561c",
    accent2: "#c9e39a"
  }),
  mystic: P("Mystic: Sorcerer Gold", {
    bg: "#0c0a14",
    surface: "#16121f",
    gold: "#f2a33a",
    text: "#ddd6ec",
    muted: "#a59cbb",
    bubbleChar: "#141020",
    bubbleUser: "#12162a",
    quote: "#ffc67a",
    em: "#bcb3d6",
    warm: "#ffcf8a",
    accent2: "#a9c1ff"
  }),
  quest: P("Fantasy Quest: Night Forest", {
    bg: "#0b0d24",
    surface: "#1e1a50",
    gold: "#f3c46b",
    text: "#ece9f8",
    muted: "#b9b1e0",
    bubbleChar: "#342478",
    bubbleUser: "#165268",
    quote: "#ffd27a",
    em: "#cbc4ec",
    warm: "#9b74f0",
    accent2: "#9b74f0"
  }),
  // 3.64: the Library's colours (Character Workspace's Library, Lorekeeper and the portrait card mockups)
  tome: P("Library: Indigo and Gold", {
    bg: "#141127",
    surface: "#1a1638",
    gold: "#f3c46b",
    text: "#ece8ff",
    muted: "#b9b2d9",
    bubbleChar: "#1a1638",
    bubbleUser: "#1f1b4d",
    quote: "#c9b8ff",
    em: "#b9b2d9",
    warm: "#f3c46b",
    accent2: "#a594ff",
    stripe: "#2a2560"
  }),
  // 3.59: the four new styles' palettes
  cathedral: P("Gilded Gothic: Midnight", {
    bg: "#060918",
    surface: "#0d1230",
    gold: "#d9b45a",
    accent2: "#6f8fff",
    text: "#e8e5f3",
    muted: "#a49fc4",
    bubbleChar: "#0b1029",
    bubbleUser: "#121433",
    quote: "#f2d184",
    em: "#bab5d8",
    warm: "#7da0ff",
    stripe: "#131a3e"
  }),
  cathedralCrimson: P("Gilded Gothic: Crimson", {
    bg: "#0b0507",
    surface: "#190b0f",
    gold: "#d9ae5c",
    accent2: "#cf3d48",
    text: "#efe3e1",
    muted: "#b59a9c",
    bubbleChar: "#150a0d",
    bubbleUser: "#1c0d11",
    quote: "#f2cc7e",
    em: "#c9b2b0",
    warm: "#e05a4e",
    stripe: "#2a0f15"
  }),
  stream: P("Neon Stream: Cyan", {
    bg: "#04060c",
    surface: "#0a101b",
    gold: "#22e3ff",
    accent2: "#ff3db8",
    text: "#e0f6ff",
    muted: "#8ba6ba",
    bubbleChar: "#07101d",
    bubbleUser: "#12091b",
    quote: "#7ff6ff",
    em: "#c9a8ff",
    warm: "#ff3db8",
    stripe: "#0b1a2a"
  }),
  streamToxic: P("Neon Stream: Toxic", {
    bg: "#040805",
    surface: "#09130c",
    gold: "#3dff8a",
    accent2: "#ffe14d",
    text: "#e2ffe9",
    muted: "#8fb39a",
    bubbleChar: "#07140b",
    bubbleUser: "#13140a",
    quote: "#a6ffc6",
    em: "#e8f59a",
    warm: "#ffe14d",
    stripe: "#0c2414"
  }),
  streamCrimson: P("Neon Stream: Crimson", {
    bg: "#0a0406",
    surface: "#16090d",
    gold: "#ff3b5c",
    accent2: "#ff9a3d",
    text: "#ffe6ea",
    muted: "#c0949c",
    bubbleChar: "#16070b",
    bubbleUser: "#170c07",
    quote: "#ff8fa3",
    em: "#ffc08a",
    warm: "#ff9a3d",
    stripe: "#2a0b12"
  }),
  arcade: P("Pixel: Night Sky", {
    bg: "#13133a",
    surface: "#22225c",
    gold: "#ffd23f",
    accent2: "#ff5c7a",
    text: "#f4f1ff",
    muted: "#b6b2e8",
    bubbleChar: "#262668",
    bubbleUser: "#1c4668",
    quote: "#8ee6ff",
    em: "#ffd8a8",
    warm: "#ff8a3d",
    stripe: "#2e2e7a"
  }),
  arcadeDungeon: P("Pixel: Dungeon", {
    bg: "#141210",
    surface: "#24201c",
    gold: "#f2a541",
    accent2: "#6fcf5a",
    text: "#f2ebdf",
    muted: "#b3a998",
    bubbleChar: "#2a2520",
    bubbleUser: "#1f2a1e",
    quote: "#ffd27d",
    em: "#cfe0a8",
    warm: "#e8553a",
    stripe: "#332d27"
  }),
  artdeco: P("Art Deco: Onyx and Gold", {
    bg: "#090908",
    surface: "#131210",
    gold: "#d6b04c",
    accent2: "#3a9c8e",
    text: "#efe8d4",
    muted: "#aaa28b",
    bubbleChar: "#11100e",
    bubbleUser: "#0e1615",
    quote: "#f2d47e",
    em: "#cbc1a6",
    warm: "#e8c56a",
    stripe: "#1c1a15"
  }),
  artdecoNavy: P("Art Deco: Midnight Navy", {
    bg: "#08101f",
    surface: "#0f1a30",
    gold: "#d8b562",
    accent2: "#c9d3e6",
    text: "#eee9dc",
    muted: "#a3a9b8",
    bubbleChar: "#0d172b",
    bubbleUser: "#111a2a",
    quote: "#f0d389",
    em: "#c4cad8",
    warm: "#e6c06a",
    stripe: "#16223a"
  }),
  // 3.10: palettes for any style
  photon: P("Photon (navy, red and gold)", {
    bg: "#0a0f24",
    surface: "#121a3a",
    gold: "#f5c542",
    accent2: "#e2465c",
    text: "#e8ecf7",
    muted: "#9ca8ca",
    bubbleChar: "#111936",
    bubbleUser: "#24152e",
    quote: "#ffd76a",
    em: "#b5bfdb",
    warm: "#ff6b4a",
    stripe: "#3a1424"
  }),
  nebula: P("Nebula (deep space)", {
    bg: "#070818",
    surface: "#12122c",
    gold: "#ff7ab6",
    accent2: "#ff9a4a",
    text: "#ece8f6",
    muted: "#a6a1c4",
    bubbleChar: "#111230",
    bubbleUser: "#1d1236",
    quote: "#ffb36b",
    em: "#bcb6da",
    warm: "#ff9a4a",
    stripe: "#2a1240"
  }),
  spaceTime: P("Space Time (cute space)", {
    bg: "#24225a",
    surface: "#2e2b6e",
    gold: "#ffcf3f",
    accent2: "#5bc6f2",
    text: "#f2f1ff",
    muted: "#b6b3e2",
    bubbleChar: "#2b2867",
    bubbleUser: "#353283",
    quote: "#86d9ff",
    em: "#c8c5ee",
    warm: "#f07a52",
    stripe: "#3b3790"
  }),
  woods: P("Fantasy Woods", {
    bg: "#0b120d",
    surface: "#142019",
    gold: "#c9a85a",
    accent2: "#7fc28a",
    text: "#dfe8dc",
    muted: "#94a894",
    bubbleChar: "#122019",
    bubbleUser: "#1b2618",
    quote: "#b8e08f",
    em: "#aabaa7",
    warm: "#e0a050",
    stripe: "#1d3322",
    parch: "#e4dcc4",
    ink: "#1f2a1c",
    inkQuote: "#2f5a24",
    inkEm: "#5a4a24",
    rule: "#8a7a3a",
    waxChar: "#2f5a24",
    waxUser: "#6b3a1c"
  }),
  grimoire: P("Grimoire (dark leather)", {
    bg: "#0b0807",
    stripe: "#2b1710",
    stripeA: 0.72,
    gold: "#c8923a",
    accent2: "#c56a48",
    text: "#e8dcc8",
    parch: "#e6d3ad",
    ink: "#2a1b12",
    inkQuote: "#6e1f14",
    inkEm: "#4a3a1a",
    rule: "#8a5a24",
    waxChar: "#5a1a12",
    waxUser: "#2e3a5a"
  }),
  library: P("Asgard Library", {
    bg: "#0d0a07",
    stripe: "#2a1d0e",
    stripeA: 0.7,
    gold: "#e0b252",
    accent2: "#8db2de",
    text: "#ece2cf",
    parch: "#efe2c2",
    ink: "#2a2014",
    inkQuote: "#24456e",
    inkEm: "#5e4520",
    rule: "#a88334",
    waxChar: "#6b4a12",
    waxUser: "#24456e"
  })
};
for (const [id, group, name2] of [
  ["emerald", "Gilded", "Gilded: Emerald"],
  ["gilded", "Gilded", "Gilded: Crimson"],
  ["frost", "Gilded", "Gilded: Azure"],
  ["moonlit", "Moonlit", "Moonlit"],
  ["tavern", "Tavern", "Tavern: Rose"],
  ["halcyon", "Holographic", "Holographic: Arc Blue"],
  ["halcyonIce", "Holographic", "Holographic: Ice Cyan"],
  ["halcyonGraphite", "Holographic", "Holographic: Graphite"],
  ["glass", "Glass", "Glass: Clear"],
  ["glassRose", "Glass", "Glass: Rose Quartz"],
  ["glassSmoke", "Glass", "Glass: Smoke"],
  ["ink", "Ink", "Ink: Paper"],
  ["inkSepia", "Ink", "Ink: Sepia"],
  ["inkNight", "Ink", "Ink: Night"],
  ["tva", "Control Panel", "Control Panel: Orange"],
  ["amber", "Amber Terminal", "Amber Terminal"],
  ["mystic", "Mystic", "Mystic: Sorcerer Gold"],
  ["quest", "Fantasy Quest", "Fantasy Quest: Night Forest"],
  ["woods", "Fantasy Quest", "Fantasy Quest: Woods"],
  ["cathedral", "Gilded Gothic", "Gilded Gothic: Midnight"],
  ["cathedralCrimson", "Gilded Gothic", "Gilded Gothic: Crimson"],
  ["stream", "Neon Stream", "Neon Stream: Cyan"],
  ["streamToxic", "Neon Stream", "Neon Stream: Toxic"],
  ["streamCrimson", "Neon Stream", "Neon Stream: Crimson"],
  ["arcade", "Pixel", "Pixel: Night Sky"],
  ["arcadeDungeon", "Pixel", "Pixel: Dungeon"],
  ["artdeco", "Art Deco", "Art Deco: Onyx and Gold"],
  ["artdecoNavy", "Art Deco", "Art Deco: Midnight Navy"],
  ["tome", "Library", "Library: Indigo and Gold"],
  ["photon", "Extras", "Extras: Photon"],
  ["nebula", "Extras", "Extras: Nebula"],
  ["spaceTime", "Extras", "Extras: Space Time"],
  ["grimoire", "Extras", "Extras: Dark Leather"],
  ["library", "Extras", "Extras: Asgard Library"]
]) Object.assign(BUILTIN_PALETTES[id], { group, name: name2 });
for (const [id, v] of Object.entries(PORT_PALETTES)) BUILTIN_PALETTES[id] ??= P(v.label, v.colors, v.family);
var PAL_GROUPS = {
  Gilded: "Gold leaf",
  Moonlit: "Soft night",
  Tavern: "Charcoal",
  Holographic: "Cool tech",
  Glass: "Frosted",
  Ink: "Ink and paper",
  "Control Panel": "Console",
  "Amber Terminal": "Screen glow",
  Mystic: "Deep jewel",
  "Fantasy Quest": "Storybook",
  Library: "Bookish",
  "Gilded Gothic": "Gothic",
  "Neon Stream": "Neon",
  "Art Deco": "Deco",
  Comic: "Bright print",
  Cyberdeck: "Neon terminal",
  Aphelion: "Deep space",
  Grimoire: "Pigments",
  Thornfield: "Wine and gilt",
  Mosaic: "Gemstones",
  Journal: "Notebook ink",
  Typewriter: "Typed page"
};
var PAL_NAMES = { moonlit: "Grey and gold", thornfield: "Wine and gilt", typewriter: "Typed page", amber: "Amber", library: "Old Library" };
for (const [id, v] of Object.entries(BUILTIN_PALETTES)) {
  const g = PAL_GROUPS[v.group];
  if (!g && !PAL_NAMES[id]) continue;
  const tail = PAL_NAMES[id] || String(v.name).replace(/^[^:]*:\s*/, "");
  v.group = g || v.group;
  v.name = tail === v.group ? tail : `${v.group}: ${tail}`;
}
var FONT_CSS = {
  book: "https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Lora:ital,wght@0,400;0,500;1,400;1,500&display=swap",
  noto: "https://fonts.googleapis.com/css2?family=Noto+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Noto+Serif:ital,wght@0,400;1,400&display=swap",
  inter: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap",
  readout: "https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=Inter:ital,wght@0,400;0,500;0,600;1,400;1,500&family=JetBrains+Mono:wght@400;500&display=swap",
  manuscript: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap",
  editorial: "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Source+Serif+4:ital,wght@0,400;0,600;1,400&family=Source+Sans+3:wght@400;500;600&display=swap",
  typewriter: "https://fonts.googleapis.com/css2?family=Special+Elite&family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Sans:wght@400;500;600&display=swap",
  storybook: "https://fonts.googleapis.com/css2?family=Alegreya+SC:wght@500;700&family=Alegreya:ital,wght@0,400;0,500;1,400&family=Alegreya+Sans:wght@400;500&display=swap",
  gothic: "https://fonts.googleapis.com/css2?family=UnifrakturMaguntia&family=Crimson+Pro:ital,wght@0,400;0,500;1,400&display=swap",
  starship: "https://fonts.googleapis.com/css2?family=Orbitron:wght@500;600;700&family=Exo+2:ital,wght@0,400;0,500;0,600;1,400&display=swap",
  grotesk: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap",
  journal: "https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Kalam:wght@400;700&family=Nunito:wght@400;600&display=swap",
  rounded: "https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,400;0,600;0,700;1,400&display=swap",
  soft: "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&family=Figtree:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap",
  // 3.10
  bureau: "https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap",
  terminal: "https://fonts.googleapis.com/css2?family=VT323&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap",
  arcane: "https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap",
  // 3.59
  cathedral: "https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&family=Cinzel:wght@500;600&family=Crimson+Pro:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap",
  stream: "https://fonts.googleapis.com/css2?family=Chakra+Petch:ital,wght@0,500;0,600;0,700;1,500&family=Exo+2:ital,wght@0,400;0,500;0,600;1,400&display=swap",
  arcade: "https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Pixelify+Sans:wght@400;500;600;700&display=swap",
  artdeco: "https://fonts.googleapis.com/css2?family=Limelight&family=Josefin+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap",
  tome: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Inter:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap",
  quest: "https://fonts.googleapis.com/css2?family=Spectral:ital,wght@0,500;0,600;0,700;1,500&family=Nunito:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap"
};
var F = (name2, fontCss2, headingFont, chatFont, uiFont) => ({ name: name2, builtin: true, fontCss: fontCss2, headingFont, chatFont, uiFont });
var BUILTIN_FONT_SETS = {
  book: F("Book: Cinzel and Lora", FONT_CSS.book, '"Cinzel", "Trajan Pro", Georgia, serif', '"Lora", Georgia, serif', ""),
  noto: F("Noto", FONT_CSS.noto, '"Noto Sans", system-ui, sans-serif', '"Noto Sans", system-ui, sans-serif', '"Noto Sans", system-ui, sans-serif'),
  inter: F("Inter", FONT_CSS.inter, '"Inter", system-ui, sans-serif', '"Inter", system-ui, sans-serif', '"Inter", system-ui, sans-serif'),
  readout: F("Readout: Rajdhani and Inter", FONT_CSS.readout, '"Rajdhani", "Segoe UI", system-ui, sans-serif', '"Inter", system-ui, sans-serif', '"Inter", system-ui, sans-serif'),
  soft: F("Soft: Outfit and Figtree", FONT_CSS.soft, '"Outfit", system-ui, sans-serif', '"Figtree", system-ui, sans-serif', '"Figtree", system-ui, sans-serif'),
  // 3.6: more sets, for any finish
  manuscript: F("Manuscript: Cormorant Garamond and EB Garamond", FONT_CSS.manuscript, '"Cormorant Garamond", Garamond, Georgia, serif', '"EB Garamond", Garamond, Georgia, serif', ""),
  editorial: F("Editorial: Playfair Display and Source Serif", FONT_CSS.editorial, '"Playfair Display", Georgia, serif', '"Source Serif 4", Georgia, serif', '"Source Sans 3", system-ui, sans-serif'),
  typewriter: F("Typewriter: Special Elite and Courier Prime", FONT_CSS.typewriter, '"Special Elite", "Courier New", monospace', '"Courier Prime", "Courier New", monospace', '"IBM Plex Sans", system-ui, sans-serif'),
  storybook: F("Storybook: Alegreya SC and Alegreya", FONT_CSS.storybook, '"Alegreya SC", Georgia, serif', '"Alegreya", Georgia, serif', '"Alegreya Sans", system-ui, sans-serif'),
  gothic: F("Gothic: UnifrakturMaguntia and Crimson Pro", FONT_CSS.gothic, '"UnifrakturMaguntia", "Old English Text MT", serif', '"Crimson Pro", Georgia, serif', ""),
  starship: F("Starship: Orbitron and Exo 2", FONT_CSS.starship, '"Orbitron", "Segoe UI", sans-serif', '"Exo 2", system-ui, sans-serif', '"Exo 2", system-ui, sans-serif'),
  grotesk: F("Grotesk: Space Grotesk and IBM Plex Sans", FONT_CSS.grotesk, '"Space Grotesk", system-ui, sans-serif', '"IBM Plex Sans", system-ui, sans-serif', '"IBM Plex Sans", system-ui, sans-serif'),
  journal: F("Journal: Caveat and Kalam", FONT_CSS.journal, '"Caveat", "Segoe Print", cursive', '"Kalam", "Segoe Print", cursive', '"Nunito", system-ui, sans-serif'),
  rounded: F("Rounded: Nunito", FONT_CSS.rounded, '"Nunito", system-ui, sans-serif', '"Nunito", system-ui, sans-serif', '"Nunito", system-ui, sans-serif'),
  // 3.10: the new styles' own sets
  bureau: F("Bureau: Space Mono and IBM Plex Sans", FONT_CSS.bureau, '"Space Mono", "Courier New", monospace', '"IBM Plex Sans", system-ui, sans-serif', '"IBM Plex Sans", system-ui, sans-serif'),
  terminal: F("Terminal: VT323 and IBM Plex Sans", FONT_CSS.terminal, '"VT323", "Courier New", monospace', '"IBM Plex Sans", system-ui, sans-serif', '"IBM Plex Sans", system-ui, sans-serif'),
  arcane: F("Arcane: Cinzel and EB Garamond", FONT_CSS.arcane, '"Cinzel", "Trajan Pro", Georgia, serif', '"EB Garamond", Garamond, Georgia, serif', ""),
  quest: F("Quest: Spectral and Nunito", FONT_CSS.quest, '"Spectral", Georgia, serif', '"Nunito", system-ui, sans-serif', '"Nunito", system-ui, sans-serif'),
  // 3.59
  cathedral: F("Cathedral: Cinzel Decorative and Crimson Pro", FONT_CSS.cathedral, '"Cinzel Decorative", "Cinzel", Georgia, serif', '"Crimson Pro", Georgia, serif', '"Cinzel", Georgia, serif'),
  stream: F("Stream: Chakra Petch and Exo 2", FONT_CSS.stream, '"Chakra Petch", "Segoe UI", sans-serif', '"Exo 2", system-ui, sans-serif', '"Chakra Petch", system-ui, sans-serif'),
  arcade: F("Arcade: Press Start 2P and Pixelify Sans", FONT_CSS.arcade, '"Press Start 2P", "Courier New", monospace', '"Pixelify Sans", system-ui, sans-serif', '"Pixelify Sans", system-ui, sans-serif'),
  artdeco: F("Deco: Limelight and Josefin Sans", FONT_CSS.artdeco, '"Limelight", Georgia, serif', '"Josefin Sans", system-ui, sans-serif', '"Josefin Sans", system-ui, sans-serif'),
  tome: F("Library: Cormorant Garamond and Inter", FONT_CSS.tome, '"Cormorant Garamond", Garamond, Georgia, serif', '"Inter", system-ui, sans-serif', '"Inter", system-ui, sans-serif')
};
for (const [id, [name2, css3, head, chat, ui2]] of Object.entries(PORT_FONT_SETS)) BUILTIN_FONT_SETS[id] ??= F(name2, css3, head, chat, ui2);
var FONT_NAMES = {
  arcane: "Engraved",
  quest: "Fantasy",
  cathedral: "Gothic capitals",
  stream: "Techno",
  arcade: "Pixel",
  tome: "Elegant serif",
  comic: "Comic lettering",
  cyberdeck: "Techno mono",
  aphelion: "Wide sci-fi",
  grimoire: "Spellbook",
  thornfield: "Swash capitals",
  mosaic: "Medieval",
  reverie: "Gentle serif",
  catppuccin: "Friendly rounded"
};
for (const [id, word] of Object.entries(FONT_NAMES)) if (BUILTIN_FONT_SETS[id]) BUILTIN_FONT_SETS[id].name = String(BUILTIN_FONT_SETS[id].name).replace(/^[^:]*:/, word + ":");
var FONT_SET_KEYS = ["fontCss", "headingFont", "chatFont", "uiFont"];
var LOOK_FONT_SET = { asgard: "book", moonlit: "noto", tavern: "inter", halcyon: "readout", glass: "soft", ink: "editorial", tva: "bureau", amber: "terminal", mystic: "arcane", quest: "quest", cathedral: "cathedral", stream: "stream", arcade: "arcade", artdeco: "artdeco", tome: "tome", ...Object.fromEntries(PORT_LOOKS.map((id) => [id, id])) };

// ../ygg/src/settings/defaults.js
var MODULE = "yggdrasil";
var VERSION = "3.86.4";
var FONTS = {
  asgard: "https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Lora:ital,wght@0,400;0,500;1,400;1,500&display=swap",
  moonlit: "https://fonts.googleapis.com/css2?family=Noto+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Noto+Serif:ital,wght@0,400;1,400&display=swap",
  tavern: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap",
  halcyon: "https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=Inter:ital,wght@0,400;0,500;0,600;1,400;1,500&family=JetBrains+Mono:wght@400;500&display=swap",
  glass: "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&family=Figtree:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap",
  ink: "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Source+Serif+4:ital,wght@0,400;0,600;1,400&family=Source+Sans+3:wght@400;500;600&display=swap",
  tva: FONT_CSS.bureau,
  amber: FONT_CSS.terminal,
  mystic: FONT_CSS.arcane,
  quest: FONT_CSS.quest,
  cathedral: FONT_CSS.cathedral,
  stream: FONT_CSS.stream,
  arcade: FONT_CSS.arcade,
  artdeco: FONT_CSS.artdeco,
  tome: FONT_CSS.tome
};
var LOOKS = [
  ["asgard", "Parchment", "Torn parchment, wax seals, gilded rules and a regal rail."],
  ["moonlit", "Moonlit", "Soft night glass, quiet greys, amber names and moonlight-blue dialogue."],
  ["tavern", "Tavern", "Charcoal surfaces, a rose accent and rounded bubbles with yours on the right."],
  ["halcyon", "Holographic", "A holographic display: dark glass, a glowing accent edge, readouts, and a live scan while the AI writes."],
  ["glass", "Glass", "Frosted, quiet and roomy: soft glass over a blurred backdrop, clean type and plenty of space. Pairs well with Layout → Panels → Centred."],
  ["ink", "Ink", "Ink on paper: flat sheets, crisp hairline rules and quiet type, no blur or glow. Light or dark."],
  ["tva", "Control Panel", "A 70s time-office console: a black grid screen in a bronze frame on a beige desk, glowing letter-spaced labels."],
  ["amber", "Amber Terminal", "Old amber monitors: each message on its own CRT screen with scanlines, and a blinking cursor while the AI writes."],
  ["mystic", "Mystic", "A faint rune circle turning behind the chat, gold rings round the avatars and rune scene breaks."],
  ["quest", "Fantasy Quest", "Night forest and fireflies, rounded jewel-tone panels and gold avatar rings."],
  // 3.59
  ["cathedral", "Gilded Gothic", "A midnight cathedral: fine gold linework on deep navy, pointed-arch avatars in gilded rings and name plaques."],
  ["stream", "Neon Stream", "A streamer overlay: black glass, cut-corner boxes with a glowing neon line and HUD brackets."],
  ["arcade", "Pixel", "An 8-bit game: chunky stepped boxes, pixel buttons and a night sky with pixel stars."],
  ["artdeco", "Art Deco", "Onyx and gold: stepped Deco corners, a gold sunburst and octagon avatars in a Deco diamond."],
  ["tome", "Library", "The Library and Lorekeeper in the chat: deep indigo, gold and lilac, Cormorant names and portrait cards."],
  // 3.64
  // 3.11: CharredButter's themes, brought in whole
  ...PORT_FINISHES
];
var OWN_LOOKS = ["asgard", "moonlit", "tavern", "halcyon", "glass", "ink", "tva", "amber", "mystic", "quest", "cathedral", "stream", "arcade", "artdeco", "tome"];
var ROW_LOOKS = ["cathedral", "stream", "arcade", "artdeco", "tome"];
var FINISH_AREAS = [
  ["messages", "Messages", "The message cards: their surface, border and glow"],
  ["names", "Names", "The name above a message and its timestamp"],
  ["avatar", "Avatar", "Rings and frames round the pictures, and the side portrait"],
  ["text", "Text colours", "Dialogue, actions and headings inside messages"],
  ["hr", "Scene breaks", "The rule between scenes"],
  ["thinking", "Thinking", "The thinking block"],
  ["composer", "Typing box", "Where you type, and its buttons"],
  ["panels", "Panels", "Settings panels, lists and pop-ups"],
  ["chrome", "Page, rail and menus", "The top bar or rail, menus, selection colour and the page itself"]
];
var GLASS_SEES = [["look", "Theme default"], ["solid", "Solid"], ["light", "A little see-through"], ["glassy", "Glassy"], ["clear", "Very glassy"]];
var GLASS_BLURS = [["look", "Theme default"], ["none", "None (fastest)"], ["light", "Light"], ["medium", "Medium"], ["strong", "Strong"], ["heavy", "Heavy"]];
var ROOMY = [["look", "Theme default (on for Glass)"], ["on", "On"], ["off", "Off"]];
var MODERN_LOOKS = ["moonlit", "tavern", "halcyon", "glass", "ink", "tva", "amber", "mystic", "quest", "cathedral", "stream", "arcade", "artdeco", "tome", ...PORT_LOOKS];
var isModern = (look) => MODERN_LOOKS.includes(look);
var COLOR_FIELDS = [
  ["bg", "Fallback behind everything"],
  ["stripe", "Avatar stripe"],
  ["gold", "Gold / main accent"],
  ["accent2", "Second accent"],
  ["text", "Text on dark areas"],
  ["hint", "Helper text"],
  ["parch", "Parchment"],
  ["ink", "Ink"],
  ["inkQuote", "Ink: quotes and names"],
  ["inkEm", "Ink: italics"],
  ["rule", "Gilded rules"],
  ["waxChar", "Character seal colour"],
  ["waxUser", "Your seal colour"]
];
var MODERN_COLOR_FIELDS = [
  ["bg", "Background"],
  ["surface", "Panels and bars"],
  ["gold", "Accent"],
  ["text", "Interface text"],
  ["muted", "Muted text"],
  ["bubbleChar", "Character messages"],
  ["bubbleUser", "Your messages"],
  ["quote", 'Dialogue ("quotes")'],
  ["em", "Italics (*asterisks*)"]
];
var HALCYON_COLOR_FIELDS = [...MODERN_COLOR_FIELDS, ["warm", "Warm accent"]];
var WARM_LOOKS = ["halcyon", "tva", "amber", "mystic", "quest", "cathedral", "stream", "arcade", "artdeco", "tome", ...PORT_LOOKS];
var PAPER_LOOKS = ["typewriter", "grimoire", "thornfield"];
var withPaper = (list2) => [list2[0], ["paper", "Paper"], ...list2.slice(1)];
var OPTIONAL_COLOR_FIELDS = [["head", "Headings"], ["chatText", "Chat text"], ["userText", "Your text"], ["userQuote", "Your dialogue"], ["userEm", "Your italics"], ["userEdge", "Your messages' border"]];
var baseFieldsFor = (look) => PAPER_LOOKS.includes(look) ? withPaper(HALCYON_COLOR_FIELDS) : WARM_LOOKS.includes(look) ? HALCYON_COLOR_FIELDS : isModern(look) ? MODERN_COLOR_FIELDS : COLOR_FIELDS;
var colorFieldsFor = (look) => [...baseFieldsFor(look), ...OPTIONAL_COLOR_FIELDS];
var AUTO_COLOR_KEYS = ["hint", "paper", "head", "chatText", "userText", "userQuote", "userEm", "userEdge"];
var COLOR_GROUPS = {
  page: ["bg", "paper", "surface", "stripe"],
  accents: ["gold", "accent2", "warm"],
  messages: ["bubbleChar", "bubbleUser", "userEdge", "parch"],
  seals: ["waxChar", "waxUser"],
  // 3.75: All colours lists them too
  text: ["head", "chatText", "userText", "text", "muted", "hint", "ink"],
  inmsg: ["quote", "em", "inkQuote", "inkEm", "rule", "userQuote", "userEm"],
  // 3.34: the Customize window puts each text colour beside its other settings
  msgtext: ["chatText", "userText", "ink"],
  uitext: ["head", "text", "muted", "hint"],
  dialogue: ["quote", "userQuote", "inkQuote"],
  actions: ["em", "userEm", "inkEm"],
  deco: ["rule"]
};
var PROSE_EM_LOOKS = ["typewriter"];
var SEAL_COLOR_KEYS = ["waxChar", "waxUser"];
var SEAL_POSITIONS = [
  ["left", "Bottom left"],
  ["right", "Bottom right"],
  ["center", "Bottom centre"],
  ["split", "Split: character left, you right"],
  ["splitR", "Split: character right, you left"]
];
var NAME_DEFAULTS = { on: false, font: "", size: 1.2, weight: "700", italic: false, case: "none", spacing: 0.05, charColor: "", userColor: "" };
var NAME_WEIGHTS = [["400", "Regular"], ["500", "Medium"], ["600", "Semibold"], ["700", "Bold"], ["800", "Extra bold"]];
var FONT_DEFAULTS = {
  headSize: "",
  headWeight: "",
  headCase: "",
  headSpacing: 0,
  headStyle: "",
  chatSize: "",
  chatWeight: "",
  chatCase: "",
  chatSpacing: 0,
  chatStyle: "",
  uiSize: "",
  uiWeight: "",
  uiCase: "",
  uiSpacing: 0,
  uiStyle: ""
};
var FONT_WEIGHTS = [["", "Theme default"], ["300", "Light"], ["400", "Regular"], ["500", "Medium"], ["600", "Semibold"], ["700", "Bold"], ["800", "Extra bold"], ["900", "Black"]];
var FONT_CASES = [["", "Theme default"], ["none", "As written"], ["uppercase", "UPPERCASE"], ["small-caps", "Small caps"], ["capitalize", "Capitalised"]];
var FONT_STYLES = [["", "Theme default"], ["normal", "Upright"], ["italic", "Italic"]];
var NAME_CASES = [["none", "As written"], ["uppercase", "UPPERCASE"], ["small-caps", "Small caps"], ["capitalize", "Capitalised"]];
var BREAK_DEFAULTS = { style: "look", line: "solid", fade: false, orn: "none", glyph: "✦", color: "", width: 60, space: 1.4, thick: 1, size: 1, dWidth: 0, dSpace: 0, dColor: "", align: "center" };
var BREAK_LINES = [["none", "None"], ["solid", "Solid"], ["double", "Double"], ["dashed", "Dashed"], ["dotted", "Dotted"], ["steps", "Deco steps"], ["ticks", "HUD ticks"], ["taper", "Tapered"]];
var BREAK_LENGTHS = [["0", "Own"], ["100", "Full"], ["75", "¾"], ["50", "Half"], ["25", "¼"]];
var BREAK_ORNS = [["none", "None"], ["one", "One in the middle"], ["three", "Three in a row"], ["dots", "With dots either side"]];
var BREAK_STYLES = [
  ["look", "Theme default"],
  ["line", "Single line"],
  ["double", "Double line"],
  ["fade", "Line that fades at the ends"],
  ["ornament", "Line with an ornament"],
  ["glyphs", "Three ornaments, no line"],
  ["space", "Blank space only"],
  // 3.12: the brought-in styles' own breaks, for any theme (css/pieces/hr/<id>.css)
  ["comic", "Dotted rule"],
  ["cyberdeck", "Circuit trace"],
  ["aphelion", "Orbit"],
  ["grimoire", "Moon phases"],
  ["thornfield", "Rose on a stem"],
  ["mosaic", "Quatrefoil"],
  ["journal", "Pen squiggle"],
  ["typewriter", "Typed #"]
];
var BREAK_GLYPHS = ["✦", "◆", "❖", "❦", "❧", "⚜", "✠", "☽", "★", "⁂", "•", "~"];
var SPEECH_DEFAULTS = {
  on: false,
  qColor: "",
  qBold: false,
  qItalic: false,
  qMark: "none",
  aColor: "",
  aItalic: true,
  aDim: false,
  tSource: "none",
  tColor: "",
  tItalic: true,
  tMark: "none"
};
var SPEECH_MARKS = [["none", "Plain"], ["tint", "Soft highlight"], ["underline", "Underline"]];
var THOUGHT_SOURCES = [
  ["none", "Not used"],
  ["code", "`Backticks`"],
  ["strong", "**Bold**"],
  ["del", "~~Strikethrough~~"]
];
var THOUGHT_MARKS = [["none", "Plain"], ["tint", "Soft highlight"], ["pill", "Rounded pill"]];
var IF_COMPOSERS = [["look", "Theme default"], ["plain", "Plain bar"], ["card", "Card"], ["pill", "Rounded pill"], ["float", "Floating glass over the chat"], ["index", "Index card"], ["sheet", "Typing sheet"], ["terminal", "Terminal line"], ["inked", "Inked box"]];
var IF_PANELS = [["look", "Theme default"], ["solid", "Solid"], ["glass", "Frosted glass"], ["paper", "Paper"], ["terminal", "Terminal screen"], ["inked", "Inked, with a hard shadow"]];
var IF_CORNERS = [["look", "Theme default"], ["square", "Square"], ["soft", "Slightly rounded"], ["round", "Rounded"]];
var IF_HEADERS = [["look", "Theme default"], ["plain", "Plain"], ["rule", "With a rule under them"], ["caps", "Small capitals"], ["display", "In the heading font and warm colour"], ["terminal", "Terminal: // CAPS"]];
var IF_POPUPS = [["follow", "Like the panels"], ["look", "Theme default"]];
var IF_LISTS = [["look", "Theme default"], ["cards", "Cards"], ["lines", "Rows with a line between"], ["compact", "Compact: small pictures, no descriptions"]];
var IF_SELECT = [["look", "Theme default"], ["accent", "Accent"], ["ink", "Inverted ink"], ["highlighter", "Highlighter yellow"]];
var IF_FOCUS = [["look", "Theme default"], ["ring", "Accent ring"], ["glow", "Soft glow"], ["dashed", "Dashed outline"]];
var ICON_SETS = [["fa", "Font Awesome (or a brought-in style's own icons)"], ["lucide", "Lucide: clean outlines"], ["tabler", "Tabler: rounder outlines"], ["phosphor", "Phosphor: light and even"], ["phosphor-bold", "Phosphor Bold: heavier outlines"], ["phosphor-duotone", "Phosphor Duotone: two tones"], ["phosphor-fill", "Phosphor Fill: solid shapes"]];
var ICON_AREAS = [["top", "Top bar and menu"], ["mes", "Message buttons"], ["comp", "Message box"], ["pan", "Panels, dialogs and notices"]];
var ICON_DEFAULTS = { set: "fa", size: 1, top: true, mes: true, comp: true, pan: true, swaps: [], rail: {}, railFollow: true };
var CORNER_DEFAULT = { mode: "look", tl: 12, tr: 12, br: 12, bl: 12, link: true, cut: false };
var IFACE_DEFAULTS = { composer: "look", panels: "look", corners: "look", headers: "look", popups: "follow", lists: "look", select: "look", focus: "look", icons: "look" };
var CHAT_DEFAULTS = {
  // the message
  style: "look",
  // card, bubble, flat, vn, chatapp, log
  avPlace: "look",
  // 3.33: the avatar inside the message box, outside it, or as the style has it
  avInGap: 14,
  // 3.85.3: inside the box: the space between the picture and the text (px)
  avFocusY: "own",
  avFocusX: "center",
  avZoom: 100,
  // 3.53: which part of the picture shows, and how close
  avTilt: 0,
  avTiltAlt: "none",
  // 3.53: the picture at an angle, and which way each message leans
  ptTop: "own",
  // 3.57: a portrait's top: its own, a round arch or a pointed Gothic arch
  userSide: "look",
  // alternate sides: the style's own, 'left' (off) or 'right' (on)
  cornerStyle: "look",
  cornerWhich: "all",
  cornerOther: "square",
  cornerMirror: true,
  // corners: a style, the corners it goes on, the rest
  mesShadow: "look",
  mesBorder: "look",
  mesSurface: "look",
  mesEdge: "look",
  avCorners: "look",
  dropCap: "look",
  indent: "look",
  measure: 0,
  ink: "none",
  ligatures: true,
  mesImg: "look",
  avPx: 0,
  avPxPhone: 0,
  swipes: "look",
  mesButtons: "look",
  mesButtonSize: 1,
  speakers: "look",
  thinking: "auto",
  // 3.11: the thinking block: auto, quiet, box, hidden
  // the avatar
  // 3.7: the avatar no longer follows the style (finish); every part is its own setting
  avatar: "picture",
  // portrait, panel, picture, letter, own, none (3.22.1: Tall card merged into Portrait)
  shape: "circle",
  // picture and letter: circle, rounded, square, tall, angled, hex, diamond, shield
  avRing: "strong",
  // the outline: none, line, strong, ring, hair, edge, shadow
  avRadius: 12,
  // rounded square and tall rectangle
  avGlow: false,
  avGlowColor: "",
  letterColor: "",
  letterBg: "",
  stripe: "off",
  stripeRound: false,
  sticky: true,
  // the stripe behind the avatar; portrait and tall: whether it travels
  stripeEdge: "line",
  // the stripe's edge on the message side: none, line, bar (a thick gold bar)
  avFrame: "none",
  // a frame inset into the picture: none, line, double, ornate
  // 3.86: Panel (Avatar → Kind): the picture on top, fading at its foot into a band with the name, details and buttons
  // 3.86.4: a line between messages, halfway across the gap: none, solid, dashed, dotted, double
  divLine: "none",
  divColor: "line",
  divHex: "",
  divAlpha: 100,
  divThick: 1,
  divLen: 100,
  divAlign: "center",
  divFade: false,
  pnW: 210,
  pnH: 320,
  pnFade: 30,
  pnRadius: 14,
  pnBand: "",
  pnArt: true,
  pnBtns: "panel",
  pnUser: "panel",
  rippleW: 160,
  rippleMW: 90,
  rippleHideUser: false,
  portraitArt: false,
  portraitW: 175,
  // 3.22.1: the full-size art in the portrait, and its width (per theme)
  noAvatarBorder: false,
  // the banner (a picture inside the message)
  art: "none",
  // top, echo (fade), whisper (wide), watermark
  artHideUser: false,
  artHideMobile: false,
  bannerH: 120,
  bannerAlign: "top",
  markOpacity: 14,
  echoW: 30,
  echoH: 300,
  echoMW: 35,
  echoMH: 220,
  whisperW: 50,
  whisperAlign: "center",
  fullArt: false,
  // full-size pictures instead of thumbnails
  vnHeight: 40,
  vnFade: true,
  // SillyTavern's own Visual Novel Mode (no longer in the panel)
  // text and details
  letter: 0,
  paraTop: 0,
  paraBottom: 0.7,
  justify: false,
  userNameSize: 0,
  details: false,
  detailsDur: 0.4,
  ctxStyle: "look",
  ctxColor: "",
  ctxThick: 2,
  stickyPic: false
  // 3.30: picture and letter avatars travel down long messages too
  // (3.30: the favourite mark and the icon set are interface settings, ui.favSymbol / ui.icons; the
  // per-theme copies that were left over from 3.0 and 3.15 are deleted when settings load)
};
var META_DEFAULTS = {
  place: "look",
  num: true,
  time: false,
  gen: true,
  tok: true,
  arrange: "inline",
  shape: "plain",
  sep: "dot",
  icons: false,
  fill: "none",
  fillHex: "",
  border: "none",
  borderHex: "",
  pad: 0,
  size: 0.8,
  color: "",
  font: "ui",
  align: "right",
  numFmt: "hash",
  timeFmt: "st",
  tokFmt: "t"
};
var META_PLACES = [["look", "Theme default"], ["avatar", "Under the picture"], ["name", "On the name line"], ["under", "Under the name"], ["footer", "Along the bottom of the message"], ["fade", "On the portrait card's picture"]];
var AV_FOCUS_Y = [["own", "Style's own"], ["top", "Top"], ["upper", "Upper"], ["center", "Centre"], ["lower", "Lower"], ["bottom", "Bottom"]];
var AV_FOCUS_X = [["left", "Left"], ["center", "Centre"], ["right", "Right"]];
var PT_TOPS = [["own", "Style's own"], ["arch", "Round arch"], ["gothic", "Gothic arch"]];
var AV_TILT_ALTS = [["none", "Same"], ["speaker", "Yours"], ["alternate", "Alternating"]];
var META_ARRANGES = [["inline", "In a row"], ["stack", "Stacked"], ["list", "Labelled list"]];
var META_SHAPES = [["plain", "Plain"], ["pill", "Pills"], ["box", "Boxes"], ["bar", "Bar"], ["group", "One pill"]];
var META_SEPS = [["dot", "·"], ["bar", "|"], ["slash", "/"], ["none", "None"]];
var META_FILLS = [["none", "None"], ["tint", "Tint"], ["surface", "Surface"], ["custom", "Your own"]];
var META_BORDERS = [["none", "None"], ["line", "Line"], ["accent", "Accent"], ["custom", "Your own"]];
var OLD_META_LOOKS = { plain: {}, chips: { shape: "pill", fill: "tint", border: "line" }, strip: { shape: "bar", border: "line" }, icons: { icons: true, sep: "none" } };
function migrateMeta(p) {
  const m = p.meta ??= {};
  if (m.v !== 2) {
    Object.assign(m, OLD_META_LOOKS[m.look] || {});
    delete m.look;
    if (!m.place || m.place === "look") m.time = false;
    m.v = 2;
  }
  if (!m.arrange || m.arrange === "auto") m.arrange = m.place === "avatar" ? "stack" : "inline";
  p.meta = { ...META_DEFAULTS, ...m };
  return p;
}
var META_FONTS = [["ui", "Interface font"], ["chat", "Chat font"], ["head", "Heading font"], ["mono", "Monospace"]];
var META_ALIGNS = [["right", "Right"], ["left", "Left"], ["speaker", "The speaker's side"]];
var META_NUM_FMTS = [["hash", "#12"], ["plain", "12"], ["no", "No. 12"], ["word", "Message 12"]];
var META_TIME_FMTS = [["st", "As SillyTavern shows it"], ["time", "Time only (9:41 PM)"], ["short", "Date and time (Nov 14, 9:41 PM)"], ["relative", "How long ago (2 hours ago)"]];
var META_TOK_FMTS = [["t", "312t"], ["tk", "312 tk"], ["word", "312 tokens"]];
var USER_SIDES = [["look", "Theme default"], ["left", "Off: everyone on the left"], ["right", "On: yours on the right"]];
var CHAT_STYLES = [
  ["look", "Theme default"],
  ["card", "Card: a full-width box"],
  ["bubble", "Bubble: only as wide as the text"],
  ["flat", "Flat: no box, a line between messages"],
  ["vn", "Visual novel: a dialogue box with a name plate"],
  ["chatapp", "Chat app: one bubble per paragraph"],
  ["log", "Log: full-width rows, names in a side column"]
];
var CORNER_SHAPES = [["square", "Square"], ["soft", "Slightly rounded"], ["round", "Rounded"], ["pill", "Very rounded"], ["angled", "Angled, cut"]];
var DROP_CAPS = [["look", "Theme default"], ["none", "None"], ["opening", "The story's first letter"], ["every", "Every reply from the character"]];
var INDENTS = [["look", "Theme default"], ["none", "None: space between paragraphs"], ["first", "Indent every paragraph after the first"], ["all", "Indent every paragraph"]];
var INKS = [["none", "Plain"], ["ribbon", "Uneven ribbon ink"], ["gilt", "Gold-leaf bold and headings"], ["soft", "Soft bleed into the paper"]];
var MES_IMAGES = [["look", "Theme default"], ["plain", "Plain"], ["candle", "Candlelit"], ["print", "Greyscale print"], ["taped", "Taped photo"], ["inked", "Inked panel"], ["leaded", "Leaded frame"], ["polaroid", "Polaroid"]];
var SWIPE_STYLES = [["look", "Theme default"], ["compact", "Compact: small arrows and count"], ["faint", "Faint until you point at the message"], ["hover", "Only when you point at the message (always shown on touch screens)"], ["nocount", "Arrows only, no count"]];
var MES_BUTTONS = [["look", "Theme default"], ["always", "Always shown"], ["faint", "Faint until you point at the message"], ["hover", "Only when you point at the message (always shown on touch screens)"]];
var SPEAKER_MARKS = [["look", "Theme default"], ["none", "Nothing extra"], ["rail", "A rail on the speaker's side: accent for characters, warm for you"], ["tint", "Your messages tinted with the accent"], ["quiet", "Your messages a little quieter"]];
var MES_EDGES = [["look", "Theme default"], ["none", "Clean"], ["parch", "Torn top and bottom"], ["torn", "Torn along the foot"], ["ragged", "Torn off a pad, top and foot"], ["punched", "Punched holes down the side"]];
var MES_CORNERS = [["look", "Theme default"], ...CORNER_SHAPES];
var STRIPES = [["on", "On"], ["off", "Off"]];
var THINK_DEFAULTS = { show: "shown", header: "line", marker: "arrow", font: "message", caps: false, italic: false, soft: false, color: "faint", hex: "", line: "solid", lw: 1, tint: false, size: 0.9, dSize: 0, dFont: "own", dItalic: "own", dHex: "" };
var THINK_PRESETS = {
  quiet: {},
  box: { header: "box", size: 0.92 },
  hidden: { show: "hidden" },
  carbon: { font: "mono", caps: true, color: "carbon", line: "dashed", soft: true },
  orbit: { marker: "ring", italic: true, line: "fade" },
  terminal: { marker: "brackets", font: "mono", caps: true, color: "accent", lw: 2, tint: true, size: 0.82 }
};
var THINK_SHOWS = [["shown", "Above the reply"], ["hidden", "Behind the lightbulb"]];
var THINK_HEADERS = [["line", "One faint line"], ["box", "A box"]];
var THINK_MARKERS = [["arrow", "Arrow"], ["ring", "Turning ring"], ["brackets", "[+] and [-]"], ["none", "Nothing"]];
var THINK_FONTS = [["message", "As the message"], ["mono", "Typewriter (mono)"]];
var THINK_COLORS = [["faint", "Faint"], ["accent", "Accent"], ["carbon", "Carbon blue"], ["custom", "Your own"]];
var THINK_LINES = [["solid", "Solid"], ["dashed", "Dashed"], ["fade", "Fading"], ["none", "None"]];
var THINKING_STYLES = [
  ["auto", "Theme default: Quiet (the brought-in styles keep their own)"],
  ["quiet", "Quiet: one faint line that opens to quiet text"],
  ["box", "Box: a box matched to the style"],
  ["hidden", "Hidden: shown with the lightbulb in the message's buttons"],
  ["carbon", "Carbon copy: typed in faint blue, as on a carbon"],
  ["orbit", "Orbit: a small turning ring, the thoughts set in italic"],
  ["terminal", "Terminal: [+] THINKING, opening to a monospace log"]
];
var STRIPE_EDGES = [["none", "None"], ["line", "A thin line"], ["bar", "A thick gold bar"]];
var BG_SCENES = SCENES;
var WALL_FX = [["none", "None"], ["tint", "Tint in the accent"], ["dim", "Dim"], ["fade", "Fade into the page colour"], ["vignette", "Darker at the edges"], ["blur", "Blur"], ["grey", "Greyscale"], ["sepia", "Sepia"], ["duotone", "Duotone in the accent"], ["halftone", "Halftone screen"], ["glass", "Stained glass"]];
var AMBIENTS = [["look", "The scene's own"], ["none", "None"], ["fireflies", "Fireflies"], ["dust", "Gold dust"], ["stars", "Twinkling stars"], ["runes", "Turning rune circle"], ["sparkles", "Sparkles"], ["glitch", "Glitch bursts"], ["snow", "Snow"], ["embers", "Rising embers"], ["rain", "Rain"]];
var BG_PATTERNS = [["look", "Theme default"], ["none", "None"], ["dots", "Dot grid"], ["grid", "Square grid"], ["lines", "Diagonal lines"]];
var MES_SHADOWS = [
  ["look", "Theme default"],
  ["none", "None"],
  ["soft", "Soft"],
  ["strong", "Strong"],
  ["glow", "Accent glow"],
  // 3.13: the brought-in styles' kinds of depth, for any style
  ["hard", "Hard offset, inked"],
  ["neon", "Neon glow"],
  ["candle", "Warm candle glow"],
  ["sheen", "Satin sheen"],
  ["lifted", "Lifted paper"],
  ["cabochon", "Poured glass"]
];
var MES_BORDERS = [
  ["look", "Theme default"],
  ["none", "None"],
  ["thin", "Thin line"],
  ["accent", "Accent line"],
  ["edge", "Accent edge on the avatar's side"],
  // 3.13
  ["inked", "Inked line"],
  ["neon", "Neon line"],
  ["double", "Double gold rule"],
  ["lead", "Lead came"],
  ["brackets", "Corner brackets"],
  ["dashed", "Dashed line"],
  ["tape", "Taped corners"],
  ["vine", "Gold vine margins"],
  ["briar", "Briar stems"]
];
var MES_SURFACES = [
  ["look", "Theme default"],
  ["solid", "Plain: just the colour"],
  ["glass", "Frosted glass"],
  ["parchment", "Parchment grain"],
  ["vellum", "Vellum with a soft edge"],
  ["ruled", "Ruled paper"],
  ["typed", "Typing paper"],
  ["satin", "Satin"],
  ["damask", "Flocked damask"],
  ["halftone", "Halftone dots"],
  ["scanlines", "Scanlines"]
];
var AVATAR_SHAPES = [
  ["own", "The frame's own (with a style's frame)"],
  ["circle", "Circle"],
  ["rounded", "Rounded square"],
  ["square", "Square"],
  ["tall", "Tall rectangle"],
  ["arch", "Arch"],
  ["blob", "Blob"],
  ["angled", "Angled corner"],
  ["hex", "Hexagon"],
  ["octagon", "Octagon"],
  ["pentagon", "Pentagon"],
  ["diamond", "Diamond"],
  ["tilted", "Tilted square"],
  ["shield", "Shield"],
  ["star", "Star"],
  ["gothic", "Gothic arch"]
];
var ART_STYLES = [
  ["none", "None"],
  ["top", "Top banner: a strip across the top of the message"],
  ["echo", "Fade: the portrait fades in from the side"],
  ["whisper", "Wide: a wide picture across the message"],
  ["watermark", "Watermark: a faint picture behind the text"]
];
var ALIGNS = [["top", "Top"], ["center", "Centre"], ["bottom", "Bottom"]];
var CTX_STYLES = [["look", "SillyTavern's own"], ["solid", "Solid line"], ["dashed", "Dashed line"], ["dotted", "Dotted line"], ["double", "Double line"], ["none", "Hidden"]];
var GLASS_DEFAULTS = {
  bgBlur: 0,
  bgOpacity: 100,
  chatBg: "",
  chatBlur: 0,
  chatBlurMobile: 0,
  pattern: "look",
  scene: "look",
  wall: "none",
  wallStrength: 60,
  ambient: "look",
  ambientStrength: 100,
  // 3.16: step 5
  railColor: "",
  railClear: false,
  iconColor: "",
  square: false,
  chatFade: false,
  see: "look",
  blur: "look",
  roomy: "look"
  // 3.31: glass and roomy lists for any style
};
var PHONE_DEFAULTS = {
  hideScroll: true,
  inputRow: false,
  inlineMeta: false,
  fullPanels: true,
  slimBars: false,
  kbHide: false,
  scrollHide: false,
  dockMenu: true,
  // 3.62: room for the chat
  padMobile: false,
  padDesktop: false,
  qrRows: 2,
  qrBelow: false,
  hotswapScroll: false,
  // 3.23: lighter drawing on phones: flat messages (no shadows or glows), plain message-button glyphs
  // (no icon-set masks), and a plain backdrop (no scene decorations or moving effects). Blur: phoneMotion.noBlur.
  liteShadow: true,
  liteIcons: true,
  liteScene: true
};
var QR_ROWS = [["1", "One row"], ["2", "Two rows"], ["3", "Three rows"]];
var TRACKER_COLOURS = {
  top: [["Accent", "Labels, icons and edges"], ["Ink", "Text"], ["Fill", "Background"], ["Line", "Borders and rules"], ["Label", "The Time, Location… labels"]],
  fold: [["Accent", "Arrows and edges"], ["Ink", "Text"], ["Fill", "Background"], ["Line", "Borders and rules"], ["Label", "The button's words"]],
  cards: [["Accent", "Edges and rules"], ["Ink", "Text"], ["Fill", "Card background"], ["Line", "Borders and rules"], ["Label", "Grooming, Outfit… labels"], ["Name", "Character names"]]
};
var colourKeys = Object.fromEntries(Object.entries(TRACKER_COLOURS).flatMap(([part, list2]) => list2.map(([k]) => [part + k, ""])));
var TRACKER_DEFAULTS = {
  v: 2,
  style: "chips",
  top: "chips",
  fold: "chips",
  cards: "chips",
  size: 86,
  accent: "",
  labels: false,
  icons: true,
  present: true,
  npcs: true,
  foldWords: "",
  foldOpen: false,
  cardMin: 230,
  ...colourKeys,
  // the <hr> after the tracker
  hr: "hide",
  hrGlyph: "✦",
  hrColor: "",
  hrWidth: 100,
  hrSpace: 0.6,
  hrThick: 1,
  hrSize: 1
};
var SPEAKER_DEFAULTS = { on: false, name: true, edge: true, user: false, groupOnly: false };
var SEAL_DEFAULTS = { show: true, position: "left", size: 48, charIcon: "crown", userIcon: "star", charLetter: "", userLetter: "", charFa: "dragon", userFa: "feather-pointed" };
var OLD_GOLDS = { "#e3a93c": "#e09a2b", "#e8ae3e": "#e39a2a", "#e6b247": "#e0a031" };
var URL_FIELDS = [
  ["bg", "Background image URL", "https://… (shown behind the whole chat)"],
  ["fontCss", "Font stylesheet URL", "e.g. a Google Fonts css2?family=… link"],
  ["headingFont", "Heading font family", 'e.g. "Cinzel", serif'],
  ["chatFont", "Chat font family", 'e.g. "Lora", serif'],
  ["uiFont", "Interface font family", 'e.g. "Inter", sans-serif'],
  ["crest", "Rail crest image URL", "replaces the horned crown"],
  ["sealChar", "Character wax-seal image URL", "replaces the generated seal"],
  ["sealUser", "Your wax-seal image URL", "replaces the generated seal"],
  ["paper", "Paper texture image URL", "replaces the generated grain"]
];
var LOOK_FONTS = {
  asgard: { fontCss: FONTS.asgard, headingFont: '"Cinzel", "Trajan Pro", Georgia, serif', chatFont: '"Lora", Georgia, serif', uiFont: "" },
  moonlit: { fontCss: FONTS.moonlit, headingFont: '"Noto Sans", system-ui, sans-serif', chatFont: '"Noto Sans", system-ui, sans-serif', uiFont: '"Noto Sans", system-ui, sans-serif' },
  tavern: { fontCss: FONTS.tavern, headingFont: '"Inter", system-ui, sans-serif', chatFont: '"Inter", system-ui, sans-serif', uiFont: '"Inter", system-ui, sans-serif' },
  halcyon: { fontCss: FONTS.halcyon, headingFont: '"Rajdhani", "Segoe UI", system-ui, sans-serif', chatFont: '"Inter", system-ui, sans-serif', uiFont: '"Inter", system-ui, sans-serif' },
  glass: { fontCss: FONTS.glass, headingFont: '"Outfit", system-ui, sans-serif', chatFont: '"Figtree", system-ui, sans-serif', uiFont: '"Figtree", system-ui, sans-serif' },
  ink: { fontCss: FONTS.ink, headingFont: '"Playfair Display", Georgia, serif', chatFont: '"Source Serif 4", Georgia, serif', uiFont: '"Source Sans 3", system-ui, sans-serif' },
  tva: { fontCss: FONTS.tva, headingFont: '"Space Mono", "Courier New", monospace', chatFont: '"IBM Plex Sans", system-ui, sans-serif', uiFont: '"IBM Plex Sans", system-ui, sans-serif' },
  amber: { fontCss: FONTS.amber, headingFont: '"VT323", "Courier New", monospace', chatFont: '"IBM Plex Sans", system-ui, sans-serif', uiFont: '"IBM Plex Sans", system-ui, sans-serif' },
  mystic: { fontCss: FONTS.mystic, headingFont: '"Cinzel", "Trajan Pro", Georgia, serif', chatFont: '"EB Garamond", Garamond, Georgia, serif', uiFont: "" },
  quest: { fontCss: FONTS.quest, headingFont: '"Spectral", Georgia, serif', chatFont: '"Nunito", system-ui, sans-serif', uiFont: '"Nunito", system-ui, sans-serif' }
};
for (const id of ["cathedral", "stream", "arcade", "artdeco", "tome"]) {
  const f = BUILTIN_FONT_SETS[id];
  LOOK_FONTS[id] = { fontCss: f.fontCss, headingFont: f.headingFont, chatFont: f.chatFont, uiFont: f.uiFont };
}
for (const id of PORT_LOOKS) {
  const f = BUILTIN_FONT_SETS[id];
  if (f) LOOK_FONTS[id] = { fontCss: f.fontCss, headingFont: f.headingFont, chatFont: f.chatFont, uiFont: f.uiFont };
}
function profile(name2, colors, extra = {}) {
  const look = extra.look || "asgard";
  return {
    name: name2,
    builtin: true,
    look,
    palette: extra.palette || "",
    fontSet: LOOK_FONT_SET[look] || "book",
    colors: completePalette(colors),
    urls: { bg: "", hideStBg: true, ...LOOK_FONTS[look], crest: "", sealChar: "", sealUser: "", paper: "" },
    ornate: true,
    bars: true,
    decor: { v: 2, fleurons: true },
    torn: true,
    seals: { ...SEAL_DEFAULTS },
    fonts: { ...FONT_DEFAULTS },
    vars: "",
    css: "",
    ...extra
  };
}
var pal = (id) => BUILTIN_PALETTES[id].colors;
var BUILTIN_THEMES = {
  gilded: profile("Gilded", pal("gilded")),
  moonlit: profile("Moonlit", pal("moonlit"), { look: "moonlit", ornate: false, bars: false }),
  tavern: profile("Tavern", pal("tavern"), { look: "tavern", ornate: false, bars: false }),
  halcyon: profile("Holographic", pal("halcyon"), { look: "halcyon", ornate: false, bars: false, fx: true }),
  glass: profile("Glass", pal("glass"), { look: "glass", ornate: false, bars: false }),
  ink: profile("Ink", pal("ink"), { look: "ink", ornate: false, bars: false }),
  // 3.10
  tva: profile("TVA Control Panel", pal("tva"), { look: "tva", ornate: false, bars: false, fx: true }),
  amber: profile("TVA Amber Terminal", pal("amber"), { look: "amber", ornate: false, bars: false, fx: true }),
  mystic: profile("Mystic", pal("mystic"), { look: "mystic", ornate: false, bars: false, fx: true }),
  quest: profile("Fantasy Quest", pal("quest"), { look: "quest", ornate: false, bars: false, fx: true }),
  // 3.59: built from rows (name tabs, corner ornaments, box shapes, frames, button shapes, scene breaks)
  cathedral: profile("Gilded Gothic", pal("cathedral"), {
    look: "cathedral",
    ornate: false,
    bars: false,
    fx: true,
    pieces: { around: "goldring" },
    onbox: { tab: "edge", tabShape: "plaque", tabFill: "surface", tabBorder: "accent", tabInk: "accent", tabSide: "speaker", tabPad: 14, orn: "gothic", ornSize: 24, ornColor: "accent", ornInset: 5, ornAlpha: 85 },
    breaks: { style: "values", line: "taper", fade: false, orn: "dots", glyph: "✠", color: "", width: 70, space: 1.5, thick: 1, size: 1 },
    swc: { aShape: "plaque", aBorder: "accent", aInk: "accent", shape: "plain", ink: "accent", font: "head" },
    ctl: { bShape: "plaque" }
  }),
  stream: profile("Neon Stream", pal("stream"), {
    look: "stream",
    ornate: false,
    bars: false,
    fx: true,
    pieces: { around: "hudring" },
    onbox: {
      tab: "above",
      tabShape: "slant",
      tabFill: "accent",
      tabBorder: "none",
      tabInk: "dark",
      tabSide: "start",
      tabPad: 14,
      orn: "hud",
      ornSize: 20,
      ornColor: "accent",
      ornInset: 6,
      ornAlpha: 90,
      shape: "chamfer",
      shapeDepth: 16,
      shapeLine: "single",
      shapeColor: "accent",
      shapeWidth: 1.5,
      shapeGlow: true
    },
    breaks: { style: "values", line: "ticks", fade: false, orn: "none", glyph: "◆", color: "", width: 80, space: 1.4, thick: 1, size: 1 },
    swc: { layout: "around", side: "right", aShape: "slant", aFill: "tint", aBorder: "accent", aInk: "accent", shape: "slant", fill: "accent", ink: "custom", inkHex: "#04060c", font: "mono", bold: "bold" },
    ctl: { bShape: "slant" }
  }),
  arcade: profile("Pixel", pal("arcade"), {
    look: "arcade",
    ornate: false,
    bars: false,
    fx: true,
    onbox: {
      tab: "above",
      tabShape: "box",
      tabFill: "accent",
      tabBorder: "custom",
      tabBorderHex: "#0a0a1e",
      tabInk: "dark",
      tabSide: "speaker",
      tabPad: 10,
      shape: "pixel",
      shapeDepth: 12,
      shapeLine: "single",
      shapeColor: "text",
      shapeWidth: 3,
      shapeGlow: false
    },
    breaks: { style: "values", line: "dotted", fade: false, orn: "three", glyph: "♥", color: "", width: 60, space: 1.4, thick: 3, size: 1 },
    swc: { aShape: "pixel", aFill: "surface", aInk: "accent", shape: "pixel", fill: "accent", ink: "custom", inkHex: "#13133a", font: "head", size: 9 },
    ctl: { bShape: "pixel" }
  }),
  artdeco: profile("Art Deco", pal("artdeco"), {
    look: "artdeco",
    ornate: false,
    bars: false,
    fx: true,
    onbox: { tab: "edge", tabShape: "box", tabFill: "accent", tabBorder: "none", tabInk: "dark", tabSide: "center", tabPad: 16, orn: "deco", ornSize: 30, ornColor: "accent", ornInset: 8, ornAlpha: 95 },
    breaks: { style: "values", line: "steps", fade: false, orn: "one", glyph: "◆", color: "", width: 50, space: 1.6, thick: 1, size: 1 },
    swc: { aShape: "square", aBorder: "accent", aInk: "accent", shape: "plain", ink: "accent", font: "head" }
  }),
  // 3.64: the Library's look, built on the portrait card (Messages → Portrait card) and Details on its picture
  tome: profile("Library", pal("tome"), {
    look: "tome",
    ornate: false,
    bars: false,
    fx: false,
    pcard: { on: true, width: 230, fade: 42, art: true, actions: "side", swipes: "numbers", latest: true, phone: "flat", lore: true, loreAlways: "fold", loreMax: 6 },
    meta: { place: "fade", num: true, time: false, gen: true, tok: true, arrange: "list", shape: "plain", sep: "dot", icons: false, fill: "none", border: "none", pad: 0, size: 0.8, color: "", font: "ui", align: "right", numFmt: "hash", timeFmt: "st", tokFmt: "t", v: 2 },
    breaks: { style: "values", line: "taper", fade: false, orn: "one", glyph: "◆", color: "", width: 60, space: 1.5, thick: 1, size: 1 }
  })
};
for (const [id, t] of Object.entries(PORT_THEMES)) {
  BUILTIN_THEMES[id] = profile(t.name, pal(t.palette), { look: id, palette: t.palette, ornate: false, bars: false, fx: true });
}
for (const [id, t] of Object.entries(BUILTIN_THEMES)) if (BUILTIN_PALETTES[id]) t.palette = id;
var DEFAULT_PROFILES = BUILTIN_THEMES;
var BUILTIN_IDS = Object.keys(DEFAULT_PROFILES);
var FIRST_THEME = "mine";
var DEFAULTS = {
  enabled: true,
  tidyMenus: true,
  active: FIRST_THEME,
  profiles: { [FIRST_THEME]: { ...structuredClone(DEFAULT_PROFILES.gilded), name: "My theme", builtin: false } },
  v372: true,
  // nothing to retire on a new install
  palettes: {},
  // your own saved palettes
  fontSets: {}
  // your own saved font sets
};
var MOTION_SECTIONS = [
  ["scene", "Background and scene", "The scene's turning, drifting and twinkling"],
  ["avatar", "Avatars", "Avatar frames and their hover"],
  ["messages", "Messages", "The message box and its hover"],
  ["names", "Names", "Foil, shimmer and other name effects"],
  ["text", "Message text", "Effects inside the text and the scene breaks"],
  ["thinking", "Thinking", "The thinking line while the AI thinks"],
  ["interface", "Menus and panels", "The top bar, rail, drawers, panels and popups"]
];
var MOTION_LEVELS = [
  ["full", "Full: everything as the theme draws it"],
  ["reduced", "Reduced: the background, text, names and menus keep still; hovers still move"],
  ["still", "Still: nothing moves, and the brought-in styles use their lighter versions"]
];
var MOTION_DEFAULTS = { level: "full", move: {}, glow: {}, noBlur: false };
var PHONE_MOTION_DEFAULTS = { level: "still", move: {}, glow: {}, noBlur: true };
var UI_DEFAULTS = {
  motion: structuredClone(MOTION_DEFAULTS),
  phoneMotion: structuredClone(PHONE_MOTION_DEFAULTS),
  phone: { ...PHONE_DEFAULTS },
  noAnim: false,
  noSpinners: true,
  compactWI: false,
  favSymbol: "",
  favPulse: true,
  // 3.27: the Library (landing page) and the character drawer's cards
  library: { on: true, drawerCards: true, panelCards: true, versions: true, followChat: true, sort: "chatted", view: "all", tag: "", perPage: "auto", details: "side", sidebar: false },
  // 3.35: details side|wide, filter sidebar
  frostMes: false,
  // 3.23: frosted glass behind each message (computers; Moonlit, Glass and Quest show it)
  splash: { on: true, runes: "48", hold: "400", ghost: false },
  // 3.67: the loading screen (features/splash.js)
  auto: { mode: "off", light: "", dark: "", lightAt: "07:00", darkAt: "19:00" },
  // 3.75: automatic light and dark
  // 3.77: SillyTavern's own panels in the Wide or Workspace look (features/wsp.js). look: st|wide|ws;
  // per: one panel's own look ('' follows look). Characters, World Info and Backgrounds start as SillyTavern's.
  // 3.78: the world band (features/worldband.js). layout: one (inside the Top Info Bar) | two (a row under it)
  // | band (3.78.1: the band on top, the Top Info Bar behind a button). width: full | chat (on its own row).
  // ticker: hide | keep Living World's own ticker while the band shows its events.
  band: { on: false, layout: "one", width: "full", time: true, place: true, weather: true, mood: true, events: true, ticker: "hide" },
  wsp: { look: "st", bar: "normal", title: "heading", width: "wide", side: "long", pad: 22, gap: 18, around: 18, per: { chars: "st", wi: "st", bg: "st" } }
};
var LAYOUT_DEFAULTS = {
  widthMode: "st",
  pct: 85,
  px: 1e3,
  fullUpTo: 750,
  railSide: "left",
  railShow: "always",
  railKey: "Alt+M",
  sheetW: {},
  pin: "",
  pinPush: true,
  btnPos: "tr",
  // the one-button menu: tr, tl, tc (top), br, bl, bc (bottom), mr, ml (middle of the side)
  panelStyle: "side",
  scrimDim: 55,
  scrimBlur: 6,
  panelAlpha: 92,
  sections: true,
  // centred panels over a dimmed background
  chatPos: "middle",
  portrait: true,
  avatarW: 175,
  avatarSize: 48,
  textSize: 100,
  lineH: 1.6,
  paperA: 100,
  gap: 10
};
var DRAW_PRESETS = {
  pc: {
    full: { frostMes: true, "motion.noBlur": false, "motion.level": "full" },
    balanced: { frostMes: false, "motion.noBlur": false, "motion.level": "full" },
    light: { frostMes: false, "motion.noBlur": true, "motion.level": "still" }
  },
  phone: {
    full: { "phone.liteShadow": false, "phone.liteIcons": false, "phone.liteScene": false, "phoneMotion.noBlur": false, "phoneMotion.level": "full" },
    balanced: { "phone.liteShadow": true, "phone.liteIcons": false, "phone.liteScene": false, "phoneMotion.noBlur": true, "phoneMotion.level": "reduced" },
    light: { "phone.liteShadow": true, "phone.liteIcons": true, "phone.liteScene": true, "phoneMotion.noBlur": true, "phoneMotion.level": "still" }
  }
};
var DRAW_LEVELS = [["full", "Full: everything the theme draws"], ["balanced", "Balanced"], ["light", "Light: fastest"]];
var THINK_DFONTS = [["own", "The design's own"], ["message", "Message font"], ["mono", "Typewriter"]];
var THINK_DITALICS = [["own", "The design's own"], ["on", "Italic"], ["off", "Upright"]];

// ../ygg/src/st.js
var ctx = () => SillyTavern.getContext();
var save = () => ctx().saveSettingsDebounced();

// ../ygg/src/settings/onbox.js
var ONBOX_DEFAULTS = {
  tab: "own",
  tabShape: "pill",
  tabFill: "box",
  tabFillHex: "",
  tabBorder: "line",
  tabBorderHex: "",
  tabInk: "own",
  tabInkHex: "",
  tabSide: "start",
  tabPad: 10,
  orn: "none",
  ornSize: 26,
  ornColor: "accent",
  ornHex: "",
  ornInset: 6,
  ornAlpha: 90,
  // 3.56: the box's outline shape
  shape: "none",
  shapeDepth: 18,
  shapeLine: "single",
  shapeColor: "accent",
  shapeHex: "",
  shapeWidth: 1.5,
  shapeGlow: false
};
var TAB_PLACES = [["own", "Style's own"], ["edge", "On the top edge"], ["above", "A tab above the box"]];
var TAB_SHAPES = [["pill", "Pill"], ["box", "Box"], ["rounded", "Rounded"], ["plaque", "Plaque"], ["slant", "Slanted"]];
var TAB_FILLS = [["box", "As the box"], ["surface", "Surface"], ["tint", "Tint"], ["accent", "Accent"], ["custom", "Your own"]];
var TAB_BORDERS = [["none", "None"], ["line", "Line"], ["accent", "Accent"], ["custom", "Your own"]];
var TAB_INKS = [["own", "Name's own"], ["text", "Text"], ["accent", "Accent"], ["dark", "Dark"], ["custom", "Your own"]];
var TAB_SIDES = [["start", "Left"], ["center", "Centre"], ["end", "Right"], ["speaker", "Speaker's side"]];
var ORN_KINDS = [["none", "None"], ["filigree", "Gilded filigree"], ["deco", "Art Deco steps"], ["gothic", "Gothic tips"], ["hud", "HUD brackets"], ["vine", "Curl"], ["dot", "Diamond and dots"]];
var BOX_SHAPES = [["none", "Style's own"], ["banner", "Banner"], ["chamfer", "Cut corners"], ["notch", "HUD notch"], ["ticket", "Ticket"], ["pixel", "Pixel steps"], ["deco", "Deco notches"]];
var SHAPE_LINES = [["none", "None"], ["single", "Single"], ["double", "Double"]];
var ORN_COLORS = [["accent", "Accent"], ["text", "Text"], ["line", "Line"], ["speaker", "Speaker"], ["custom", "Your own"]];
function migrateOnbox(p) {
  p.onbox = { ...ONBOX_DEFAULTS, ...p.onbox || {} };
  return p;
}

// ../ygg/src/settings/registry.js
var FAM = { comic: "Comic", cyberdeck: "Cyberdeck", aphelion: "Aphelion", grimoire: "Grimoire", thornfield: "Thornfield", mosaic: "Mosaic", journal: "Journal", typewriter: "Typewriter" };
var NAMES = {
  // 3.18: a style's panels and settings screens, and its icon set
  panels: {
    comic: "Inked comic panels",
    cyberdeck: "Terminal panels",
    aphelion: "Satin panels",
    grimoire: "Vellum panels with gold",
    thornfield: "Gilt and damask panels",
    mosaic: "Leaded-glass panels",
    journal: "Notebook panels",
    typewriter: "Typed paper panels"
  },
  icons: {
    // 3.85: what each set is drawn from (each is a fixed list of about 130 of SillyTavern's icons)
    comic: "Heavy outlines (Lucide, thick stroke)",
    cyberdeck: "Square glyphs (Carbon)",
    aphelion: "Medium outlines (Tabler)",
    grimoire: "Fine outlines, with moon, candle and quill (Lucide)",
    thornfield: "Fine outlines, with rose, mask and candle (Lucide)",
    mosaic: "Two-tone glyphs (Phosphor Duotone)",
    journal: "Wobbly hand-drawn outlines",
    typewriter: "Fine outlines, inked and worn (Lucide)"
  },
  // 3.17 (step 6): the message itself, its text, the message box and the thinking block
  layout: {
    comic: "Comic panels",
    cyberdeck: "Deck cards with a signal rail",
    aphelion: "Satin plates",
    grimoire: "Vellum page with gold vines",
    thornfield: "Old novel page, your lines on wine",
    mosaic: "Leaded glass panes",
    journal: "Ruled notebook page",
    typewriter: "Manuscript sheet"
  },
  text: {
    comic: "Bold lettering",
    cyberdeck: "Readout text",
    aphelion: "Satin text",
    grimoire: "Illuminated text",
    thornfield: "Old novel text",
    mosaic: "Stained-glass text",
    journal: "Handwritten notes",
    typewriter: "Typed, with ribbon ink"
  },
  composer: {
    comic: "Inked box",
    cyberdeck: "Terminal with a scanning sweep",
    aphelion: "Satin bar",
    grimoire: "Vellum bar",
    thornfield: "Gilt bar",
    mosaic: "Leaded bar",
    journal: "Index card",
    typewriter: "Typing sheet"
  },
  thinking: {
    comic: "Thought bubble",
    cyberdeck: "[+] terminal",
    aphelion: "Orbit",
    grimoire: "Margin note",
    thornfield: "Aside",
    mosaic: "Glass panel",
    journal: "Pencilled note",
    typewriter: "Carbon copy"
  },
  avatar: {
    comic: "Inked panel with a hard shadow",
    cyberdeck: "Chamfered, with targeting brackets",
    aphelion: "Satin disc with a foil ring",
    grimoire: "Gold seal with turning rings",
    thornfield: "Cameo oval in a gilt frame",
    mosaic: "Rose window in leaded glass",
    journal: "Taped photo, slightly tilted",
    typewriter: "Clipped greyscale print"
  },
  avhover: {
    comic: "Pops out with a starburst",
    cyberdeck: "Glitch tear",
    aphelion: "Foil ring sweeps round",
    grimoire: "Seal rings turn, gold glow",
    thornfield: "Briar and rose climb the frame",
    mosaic: "Rose window turns a step",
    journal: "Photo lifts and straightens",
    typewriter: "Print comes into colour"
  },
  names: {
    comic: "Tilted caption box",
    cyberdeck: "Readout plate",
    aphelion: "Holographic foil",
    grimoire: "Gold-leaf shimmer",
    thornfield: "Swash capitals",
    mosaic: "Lettered ribbon",
    journal: "Handwritten",
    typewriter: "Typed label"
  },
  mshover: { aphelion: "Soft glow round the plate", cyberdeck: "Neon edge strikes", mosaic: "Light comes through the lead" },
  avtreat: { typewriter: "Greyscale print, clipped" },
  hr: {
    comic: "Dotted rule",
    cyberdeck: "Circuit trace",
    aphelion: "Orbit",
    grimoire: "Moon phases",
    thornfield: "Rose on a stem",
    mosaic: "Quatrefoil",
    journal: "Pen squiggle",
    typewriter: "Typed #"
  }
};
var OWN = {
  layout: [["ygg", "Yggdrasil's own (the Look setting below)"]],
  text: [["ygg", "Yggdrasil's own (Dialogue, actions and thoughts on the Fonts tab)"]],
  avatar: [["ygg", "Yggdrasil's own (the shape, outline and frame below)"]],
  avhover: [["none", "None"], ["grow", "Grows a little"], ["lift", "Lifts with a shadow"], ["tilt", "Tilts and grows"], ["glow", "Glows in the accent colour"]],
  mshover: [["none", "None"], ["lift", "Lifts a little"], ["glow", "Glows in the accent colour"], ["edge", "Edge brightens"]],
  names: [["ygg", "Yggdrasil's own (set on the Fonts tab)"]],
  // 3.13: the picture's colour, and what sits round the avatar
  avtreat: [
    ["none", "None: the picture as it is"],
    ["greyscale", "Greyscale"],
    ["sepia", "Sepia"],
    ["duotone", "Duotone in the accent colour"],
    ["faded", "Faded"],
    ["contrast", "High contrast"],
    ["candle", "Candlelit warmth"],
    ["night", "Cool night"]
  ],
  around: [
    ["none", "None"],
    ["mat", "Mat: a plate round the picture"],
    ["halo", "Halo: a soft glow behind it"],
    ["ring", "Ring: a gap, then an accent ring"],
    ["tape", "Tape strip across the top"],
    ["pin", "Pin at the top"],
    ["clip", "Paper clip at the corner"],
    ["goldring", "Gilded ring with four diamonds"],
    ["hudring", "Turning HUD ring"],
    ["decoframe", "Art Deco diamond"],
    ["runering", "Rune circle"]
  ]
  // 3.57
};
var SHADOW_AROUND = ["mat", "halo", "ring"];
var OWN_DEFAULT = { layout: "ygg", text: "ygg", avatar: "ygg", avhover: "none", mshover: "none", names: "ygg", hr: "", avtreat: "none", around: "none" };
var PIECES = {
  panels: "Panels design",
  icons: "Icon set design",
  layout: "Message layout",
  text: "Message text",
  thinking: "Thinking design",
  composer: "Message box design",
  avatar: "Avatar design",
  avhover: "Avatar hover",
  mshover: "Message hover",
  names: "Names and details",
  hr: "Scene breaks",
  avtreat: "Picture treatment",
  around: "Around the avatar"
};
var famList = (pc) => PORT_PIECES[pc] || [];
var isFamily = (pc, id) => famList(pc).some(([f]) => f === id);
function recipe(look, pc) {
  if (PORT_LOOKS.includes(look)) {
    if (isFamily(pc, look)) return look;
    return pc === "avatar" || pc === "names" ? "ygg" : OWN_DEFAULT[pc] || "none";
  }
  return OWN_DEFAULT[pc];
}
function pieceOf(p, pc) {
  if (pc === "hr") {
    const st = p.breaks?.style;
    if (st && st !== "look") return isFamily("hr", st) ? st : "";
    return recipe(p.look, "hr");
  }
  if (pc === "panels" || pc === "icons") {
    const w = pc === "panels" ? p.iface?.panels : p.icons?.set;
    if (pc === "panels" && (isPart(w) || w === "values")) return "none";
    return isFamily(pc, w) ? w : recipe(p.look, pc);
  }
  if (pc === "composer" || pc === "thinking") {
    const w = pc === "composer" ? p.iface?.composer : p.chat?.thinking;
    if (isFamily(pc, w)) return w;
    return !w || w === "look" || w === "auto" ? recipe(p.look, pc) : "none";
  }
  const v = p.pieces?.[pc];
  if (!v || v === "look") return recipe(p.look, pc);
  if (isPart(v)) return OWN_DEFAULT[pc];
  if (OWN[pc]?.some(([id]) => id === v) || isFamily(pc, v)) return v;
  return recipe(p.look, pc);
}
function optionLabel(pc, id) {
  if (isFamily(pc, id)) return NAMES[pc]?.[id] || FAM[id];
  if (OWN_LOOKS.includes(id)) return OWN_PART_LABELS[pc]?.[id] || lookName(id);
  if (id === "none") return PLAIN[pc] || "Plain";
  return OWN[pc]?.find(([k]) => k === id)?.[1] || (pc === "hr" && !id ? "The style's own" : id);
}
function needsOf(pc, id) {
  if (isPart(id) && OWN_DEFAULT[pc]) id = OWN_DEFAULT[pc];
  if (pc === "avatar" && (isFamily(pc, id) || id === "ygg")) return { avKind: true };
  if (pc === "around" && SHADOW_AROUND.includes(id)) return { roundish: true };
  return null;
}
function pieceOptions(pc, p, { parts = true } = {}) {
  const out = [["look", PART_PCS.includes(pc) ? "Theme default" : "Theme default: " + optionLabel(pc, recipe(p.look, pc))]];
  const more2 = PART_PCS.includes(pc) && parts ? partChoices("Plain", pc) : [];
  const own = (OWN[pc] || []).filter(([id]) => id !== "ygg");
  out.push(...sortChoices([...more2, ...own, ...famList(pc).filter(([id]) => !SAME_AS_OWN[pc]?.[id]).map(([id]) => [id, optionLabel(pc, id)])], pc));
  const cur2 = p.pieces?.[pc];
  if (unlisted(pc, cur2)) out.push([cur2, EARLIER]);
  return out.map(([id, label2]) => {
    const need = id === "look" ? "" : unmet(pc, id, p);
    return [id, label2, need, /^not with/.test(need)];
  });
}
var STYLE_NAME = (id) => FAM[id] || id;
var isPart = (v) => v === "none" || OWN_LOOKS.includes(v);
var PART_PCS = ["layout", "names", "avatar", "text"];
var PLAIN = {
  layout: "Plain (shape, surface and border set below)",
  names: "Plain (set below)",
  avatar: "Plain (shape, outline and frame set below)",
  text: "Plain (the Fonts tab's colours)"
};
var lookName = (id) => LOOKS.find(([k]) => k === id)?.[1] || FAM[id] || id;
var OWN_PART_LABELS = {
  layout: { asgard: "Parchment page, gold trim and seals", halcyon: "Angled holographic card" },
  names: {},
  text: { asgard: "Ruled quotes and inked code" },
  thinking: { asgard: "Ink on parchment" },
  hr: { asgard: "Gilded ornament between two lines", tva: "Three slashes between two lines", amber: "Three fading stripes", mystic: "A sigil between fading lines", quest: "A round gem between fading lines" }
};
var partChoices = (plain = "Plain", pc = "") => [["none", plain], ...OWN_LOOKS.filter((id) => !pc || !OWN_PART_LABELS[pc] || OWN_PART_LABELS[pc][id]).map((id) => [id, OWN_PART_LABELS[pc]?.[id] || lookName(id)])];
var EARLIER = "An earlier choice, from a style";
var unlisted = (pc, id) => OWN_LOOKS.includes(id) && !!OWN_PART_LABELS[pc] && !OWN_PART_LABELS[pc][id];
var SAME_AS_OWN = { thinking: { aphelion: "orbit", cyberdeck: "terminal", typewriter: "carbon" }, composer: { journal: "index", typewriter: "sheet" } };
var PART_FIELD = {
  messages: (p) => p.pieces?.layout,
  names: (p) => p.pieces?.names,
  avatar: (p) => p.pieces?.avatar,
  text: (p) => p.pieces?.text,
  // 3.84.7: a brought-in drawing replaces the break; the look's own break under it leaked its sizes into it
  hr: (p) => p.breaks?.style === "values" || PORT_LOOKS.includes(p.breaks?.style) ? "none" : p.breaks?.style,
  thinking: (p) => p.chat?.thinking === "values" ? "none" : p.chat?.thinking,
  composer: (p) => p.iface?.composer === "values" ? p.comp?.from === "none" || OWN_LOOKS.includes(p.comp?.from) ? p.comp.from : p.look : p.iface?.composer,
  panels: (p) => p.iface?.panels === "values" ? p.pan?.from === "none" || OWN_LOOKS.includes(p.pan?.from) ? p.pan.from : p.look : p.iface?.panels,
  chrome: (p) => p.finish?.chrome
};
function partsOf(p, look = p.look) {
  const out = {};
  for (const [a, get] of Object.entries(PART_FIELD)) {
    const v = get(p);
    const ok = (id) => OWN_LOOKS.includes(id) || a === "chrome" && PORT_LOOKS.includes(id);
    out[a] = v === "none" ? "none" : ok(v) ? v : ok(look) ? look : "none";
  }
  return out;
}
function sortChoices(list2, pc = "") {
  const plain = list2.filter(([id]) => id === "none").map(([id, l]) => [id, pc && PLAIN[pc] ? PLAIN[pc] : l]);
  const rest = list2.filter(([id]) => id !== "none").sort((a, b) => a[1].localeCompare(b[1]));
  return [...plain, ...rest];
}
function unmet(pc, id, p) {
  if (isPart(id) && OWN_DEFAULT[pc]) id = OWN_DEFAULT[pc];
  const n = needsOf(pc, id);
  if (!n) return "";
  if (n.avatar && pieceOf(p, "avatar") !== n.avatar) return `needs the ${STYLE_NAME(n.avatar)} avatar design`;
  if (n.look && p.look !== n.look) return `needs the ${STYLE_NAME(n.look)} style`;
  if (n.roundish && pieceOf(p, "avatar") === "ygg" && ["angled", "hex", "diamond", "shield", "octagon", "pentagon", "star", "tilted", "gothic"].includes(p.chat?.shape)) return "switches the shape to Circle";
  if (n.notDesign?.includes(pieceOf(p, "avatar"))) return `not with the ${STYLE_NAME(pieceOf(p, "avatar"))} avatar design`;
  if (n.avKind) {
    const k = avatarLook(p);
    if (id === "ygg" && k === "own") return "switches the avatar to Picture";
    if (id === "ygg" && PORT_LOOKS.includes(p.look) && k === "portrait") return "switches the avatar to Picture (no portrait column in this style)";
    if (id !== "ygg" && !["picture", "own"].includes(k)) return "switches the avatar to Picture";
  }
  return "";
}
function meetNeeds(pc, id, p) {
  const n = needsOf(pc, id);
  if (!n || !unmet(pc, id, p)) return "";
  p.pieces ??= {};
  if (n.avatar) {
    p.pieces.avatar = n.avatar;
    return `Avatar design set to ${optionLabel("avatar", n.avatar)}, which this hover needs.`;
  }
  if (n.roundish && pieceOf(p, "avatar") === "ygg" && ["angled", "hex", "diamond", "shield", "octagon", "pentagon", "star", "tilted", "gothic"].includes(p.chat?.shape)) return "switches the shape to Circle";
  if (n.notDesign?.includes(pieceOf(p, "avatar"))) return `not with the ${STYLE_NAME(pieceOf(p, "avatar"))} avatar design`;
  if (n.avKind) {
    p.chat.avatar = "picture";
    return "Avatar style set to Picture, which this design needs.";
  }
  if (n.roundish) {
    p.chat.shape = "circle";
    return "Avatar shape set to Circle: a cut shape would cut this off.";
  }
  return "";
}
function pieceSheet(pc, id, still = false) {
  if (!isFamily(pc, id)) return null;
  return `css/pieces/${pc}/${id}${still && PORT_PIECES_LITE[pc]?.includes(id) ? "-lite" : ""}.css`;
}
var familyOptions = (pc) => famList(pc).map(([id]) => [id, optionLabel(pc, id)]);
var PIECE_CLASSES = Object.keys(PIECES).flatMap((pc) => [
  ...(OWN[pc] || []).map(([id]) => `lrt-pc-${pc}-${id}`),
  ...famList(pc).map(([id]) => `lrt-pc-${pc}-${id}`)
]);

// ../ygg/src/settings/box.js
var BOX_DEFAULTS = {
  from: "",
  // the border round the box
  border: true,
  line: "solid",
  thick: 1,
  color: "edge",
  hex: "",
  alpha: 100,
  sides: "all",
  css: "1px solid #000000",
  // a line inset into the box
  inner: false,
  innerLine: "solid",
  innerThick: 1,
  innerColor: "accent",
  innerHex: "",
  innerAlpha: 35,
  innerIn: 5,
  innerCss: "1px solid #ffffff",
  // shadow or glow round it
  shadow: "none",
  shadowColor: "accent",
  shadowHex: "",
  shadowAlpha: 40,
  shadowSize: 18,
  shadowCss: "0 10px 26px rgb(0 0 0 / .3)",
  // 3.48: space inside the box (0: the style's own)
  pad: 0,
  // 3.86.1: space where: above and below the text (-1: three quarters of the space inside), and a picture
  // inside the box from the box's side and from its top and bottom (-1: the same as the text; 0: flush)
  padY: -1,
  avPadX: -1,
  avPadY: -1,
  // 3.86.3: p.box.padSides { mode: 'own' | 'set', t, r, b, l, link }: the text's space side by side. Kept out of
  // these defaults (an object here would be shared by every theme that copies them)
  // 3.81: the box's fill: 'own' (the look's colour and surface) or 'none' (no fill: text on the background)
  fill: "own",
  // 3.79: over a brought-in design's own border (its line kept): colour ('' its own) and thickness (-1 its own)
  dEdge: "",
  dThick: -1
};
var BOX_LINES = [["solid", "Solid"], ["double", "Double"], ["dashed", "Dashed"], ["dotted", "Dotted"], ["groove", "Groove"], ["ridge", "Ridge"], ["custom", "Custom…"]];
var BOX_COLORS = [["edge", "The style's edge"], ["accent", "Accent"], ["warm", "Warm accent"], ["accent2", "Second accent"], ["text", "Text"], ["line", "Line"], ["speaker", "Speaker"], ["quote", "Dialogue colour"], ["custom", "Your own"]];
var BOX_SIDES = [["all", "All round"], ["avatar", "The avatar's side"], ["tb", "Top and bottom"], ["bottom", "Bottom only"]];
var BOX_SHADOWS = [["none", "None"], ["soft", "Soft shadow"], ["strong", "Strong shadow"], ["glow", "Glow"], ["hard", "Hard offset"], ["custom", "Custom…"]];
var BOX_BORDER_ART = [["double", "Double gold rule"], ["lead", "Lead came"], ["neon", "Neon line"], ["brackets", "Corner brackets"], ["tape", "Taped corners"], ["vine", "Gold vine margins"], ["briar", "Briar stems"]];
var BOX_SHADOW_ART = [["neon", "Neon glow"], ["candle", "Warm candle glow"], ["sheen", "Satin sheen"], ["lifted", "Lifted paper"], ["cabochon", "Poured glass"]];
var BORDER_ART = BOX_BORDER_ART.map(([id]) => id);
var SHADOW_ART = BOX_SHADOW_ART.map(([id]) => id);
var MSG_DEFAULTS = { style: "look", surface: "look", edge: "look", side: "look", corner: "", mirror: true };
var SHAPE_KEYS = ["shape", "shapeDepth", "shapeLine", "shapeColor", "shapeHex", "shapeWidth", "shapeGlow"];
var SHAPE_DEFAULTS = Object.fromEntries(SHAPE_KEYS.map((k) => [k, ONBOX_DEFAULTS[k]]));
var cornerKey = (o) => {
  const c = { ...CORNER_DEFAULT, ...o || {} };
  return JSON.stringify({ mode: c.mode, tl: Number(c.tl), tr: Number(c.tr), br: Number(c.br), bl: Number(c.bl), link: !!c.link, cut: !!c.cut });
};
MSG_DEFAULTS.corner = cornerKey(CORNER_DEFAULT);
var corner = (tl, tr, br, bl, cut = false) => cornerKey({ mode: "custom", tl, tr, br, bl, link: (/* @__PURE__ */ new Set([tl, tr, br, bl])).size === 1, cut });
var BOX_STYLES = [
  ["frosted", "Frosted glass", "See-through glass over the background: no border, big corners, room to breathe"],
  ["bubbles", "Chat bubbles", "Bubbles as wide as their text, yours on the right, a tail corner by the avatar"],
  ["moonline", "Moonlit line", "No box: the text on the background, with a line of light down the avatar's side"],
  ["page", "Open page", "A page with a thin gilt edge and a second line inset, square-ish corners"]
];
var STYLE_PRESETS = {
  frosted: {
    msg: { style: "card", surface: "glass", corner: corner(22, 22, 22, 22) },
    box: { border: false, shadow: "custom", shadowCss: "0 20px 50px rgb(0 0 0 / .35)" }
  },
  bubbles: {
    msg: { style: "bubble", side: "right", corner: corner(20, 20, 20, 6), mirror: true },
    box: { border: false, shadow: "none" }
  },
  moonline: {
    msg: { style: "card", surface: "solid", corner: corner(0, 0, 0, 0) },
    box: { fill: "none", border: true, line: "solid", thick: 2, color: "quote", alpha: 75, sides: "avatar", shadow: "none" }
  },
  page: {
    msg: { style: "card", surface: "solid", corner: corner(4, 4, 4, 4) },
    box: { border: true, line: "solid", thick: 1, color: "accent", alpha: 35, inner: true, innerLine: "solid", innerThick: 1, innerColor: "accent2", innerAlpha: 25, innerIn: 5, shadow: "none" }
  }
};
var STARTER_BOX = { glass: "frosted", tavern: "bubbles", moonlit: "moonline", tome: "page" };
var starterBox = (look) => STARTER_BOX[look] || look;
var sm = "var(--lrt-shadow-sm)";
var OWN2 = {
  none: { border: { border: true, thick: 1, color: "line" }, shadow: { shadow: "none" } },
  asgard: { border: { border: false }, shadow: { shadow: "custom", shadowCss: "inset 0 0 46px color-mix(in srgb, var(--vr-age-deep, #5f370e) 46%, transparent), inset 0 0 0 1px color-mix(in srgb, var(--vr-age-deep, #6e4816) 40%, transparent)" } },
  moonlit: { border: { border: true, thick: 3, color: "speaker", sides: "avatar" }, shadow: { shadow: "custom", shadowCss: sm } },
  tavern: { border: { border: false }, shadow: { shadow: "custom", shadowCss: sm } },
  halcyon: { border: { border: false }, shadow: { shadow: "none" } },
  glass: { border: { border: true, thick: 1, color: "custom", hex: "#ffffff0f" }, shadow: { shadow: "custom", shadowCss: "0 10px 30px rgb(0 0 0 / .22), inset 0 1px 0 rgb(255 255 255 / .05)" } },
  ink: { border: { border: true, thick: 1, color: "edge" }, shadow: { shadow: "none" } },
  tva: { border: { border: false }, shadow: { shadow: "none" } },
  amber: { border: { border: true, thick: 2, color: "edge" }, shadow: { shadow: "custom", shadowCss: "inset 0 0 30px rgb(0 0 0 / .45), 0 0 0 1px rgb(0 0 0 / .6)" } },
  mystic: { border: { border: true, thick: 1, color: "edge" }, shadow: { shadow: "custom", shadowCss: "var(--lrt-shadow-sm), var(--my-glow)" } },
  quest: { border: { border: true, thick: 1, color: "edge" }, shadow: { shadow: "custom", shadowCss: "0 10px 26px rgb(0 0 0 / .3)" } },
  // 3.59: the new styles are rows only (their sheets don't draw the box)
  cathedral: { border: { border: true, thick: 1, color: "accent", alpha: 55, inner: true, innerLine: "solid", innerThick: 1, innerColor: "accent", innerAlpha: 22, innerIn: 4 }, shadow: { shadow: "custom", shadowCss: "0 14px 34px rgb(0 0 0 / .5), 0 0 28px -6px color-mix(in srgb, var(--lrt-accent2) 30%, transparent)" } },
  stream: { border: { border: false }, shadow: { shadow: "none" } },
  arcade: { border: { border: true, thick: 3, color: "custom", hex: "#0a0a1e" }, shadow: { shadow: "custom", shadowCss: "inset 3px 3px 0 rgb(255 255 255 / .12), inset -3px -3px 0 rgb(0 0 0 / .28), 5px 5px 0 rgb(0 0 0 / .45)" } },
  tome: { border: { border: true, thick: 1, color: "text", alpha: 14 }, shadow: { shadow: "none" } },
  // 3.64: the Library's thin lilac-white line
  artdeco: { border: { border: true, thick: 1, color: "accent", alpha: 70, inner: true, innerLine: "solid", innerThick: 1, innerColor: "accent", innerAlpha: 40, innerIn: 5 }, shadow: { shadow: "custom", shadowCss: "0 12px 30px rgb(0 0 0 / .55)" } }
};
var LINE_DESIGNS = ["comic", "cyberdeck", "aphelion"];
var LOOK_DRAWS = new Set(OWN_LOOKS.filter((l) => l !== "moonlit" && !ROW_LOOKS.includes(l)));
var myBoxStyles = () => store().boxStyles || {};
function presetOf(id) {
  if (id && id.startsWith("my:")) {
    const m = myBoxStyles()[id.slice(3)];
    if (m?.preset) return full(m.preset);
  }
  if (PORT_LOOKS.includes(id)) return full({ border: "look", depth: "look", box: {} });
  if (STYLE_PRESETS[id]) return full({ border: "values", depth: "values", ...STYLE_PRESETS[id] });
  const o = OWN2[id] || OWN2.none;
  return full({ border: "values", depth: "values", box: { ...o.border, ...o.shadow } });
}
var full = (o) => ({ border: o.border || "values", depth: o.depth || "values", box: { ...BOX_DEFAULTS, ...o.box || {}, from: "" }, msg: { ...MSG_DEFAULTS, ...o.msg || {} }, shape: { ...SHAPE_DEFAULTS, ...o.shape || {} } });
var srcOf = (v, art) => v === "look" ? "look" : art.includes(v) ? v : "values";
function valuesOf(p) {
  const c = p.chat || {};
  const ob = p.onbox || {};
  return {
    border: srcOf(c.mesBorder, BORDER_ART),
    depth: srcOf(c.mesShadow, SHADOW_ART),
    box: { ...BOX_DEFAULTS, ...p.box || {} },
    msg: { style: c.style || "look", surface: c.mesSurface || "look", edge: c.mesEdge || "look", side: c.userSide || "look", corner: cornerKey(c.mesCorner), mirror: c.cornerMirror !== false },
    shape: Object.fromEntries(SHAPE_KEYS.map((k) => [k, ob[k] ?? SHAPE_DEFAULTS[k]]))
  };
}
var MSG_PATHS = { "chat.style": "style", "chat.mesSurface": "surface", "chat.mesEdge": "edge", "chat.userSide": "side", "chat.mesCorner": "corner", "chat.cornerMirror": "mirror" };
var PRESET_PATHS = ["chat.mesBorder", "chat.mesShadow", ...Object.keys(MSG_PATHS), ...SHAPE_KEYS.map((k) => "onbox." + k), ...Object.keys(BOX_DEFAULTS).filter((k) => k !== "from").map((k) => "box." + k)];
var readPath = (v, path) => path === "chat.mesBorder" ? v.border : path === "chat.mesShadow" ? v.depth : MSG_PATHS[path] ? v.msg?.[MSG_PATHS[path]] : path.startsWith("onbox.") ? v.shape?.[path.slice(6)] : v.box[path.slice(4)];
var fromOf = (p) => p.box?.from || p.look;
function presetValue(p, path) {
  return readPath(presetOf(fromOf(p)), path);
}
var same = (a, b) => typeof a === "number" || typeof b === "number" ? Number(a) === Number(b) : String(a ?? "") === String(b ?? "");
function counts(v, path) {
  if (path.startsWith("box.") && !path.startsWith("box.inner")) {
    const isShadow = path.startsWith("box.shadow");
    if ((isShadow ? v.depth : v.border) !== "values") return false;
  }
  return true;
}
function changedPaths(p) {
  const now = valuesOf(p), pre = presetOf(fromOf(p));
  return PRESET_PATHS.filter((path) => !same(readPath(now, path), readPath(pre, path)) && (counts(now, path) || counts(pre, path)));
}
function writePath(p, path, v) {
  p.chat ??= {};
  p.box ??= { ...BOX_DEFAULTS };
  if (path === "chat.mesBorder") p.chat.mesBorder = v;
  else if (path === "chat.mesShadow") p.chat.mesShadow = v;
  else if (path === "chat.mesCorner") {
    try {
      p.chat.mesCorner = { ...CORNER_DEFAULT, ...JSON.parse(v) };
    } catch {
      p.chat.mesCorner = { ...CORNER_DEFAULT };
    }
  } else if (path === "chat.cornerMirror") p.chat.cornerMirror = v !== false;
  else if (MSG_PATHS[path]) p.chat[path.slice(5)] = v;
  else if (path.startsWith("onbox.")) {
    p.onbox ??= {};
    p.onbox[path.slice(6)] = v;
  } else p.box[path.slice(4)] = v;
}
function startFrom(p, id, keep) {
  const mine = keep ? new Set(changedPaths(p)) : /* @__PURE__ */ new Set();
  const pre = presetOf(id), out = [];
  for (const path of PRESET_PATHS) {
    if (mine.has(path)) continue;
    const v = readPath(pre, path);
    if (!same(v, readPath(valuesOf(p), path))) out.push(path);
    writePath(p, path, v);
  }
  p.box.from = id;
  return out;
}
function migrateBox(p) {
  const c = p.chat || {}, look = p.look || "asgard";
  const own = !PORT_LOOKS.includes(look);
  const pre = presetOf(own ? look : "none");
  const box = { ...pre.box };
  const b = c.mesBorder || "look", s = c.mesShadow || "look";
  const BORDER = {
    none: { border: false },
    thin: { border: true, line: "solid", thick: 1, color: "line", alpha: 100, sides: "all" },
    accent: { border: true, line: "solid", thick: 1.5, color: "speaker", alpha: 100, sides: "all" },
    edge: { border: true, line: "solid", thick: 3, color: "speaker", alpha: 100, sides: "avatar" },
    inked: { border: true, line: "solid", thick: 2, color: "text", alpha: 100, sides: "all" },
    dashed: { border: true, line: "dashed", thick: 1.5, color: "text", alpha: 45, sides: "all" }
  };
  const SHADOW2 = {
    none: { shadow: "none" },
    soft: { shadow: "soft", shadowSize: 14, shadowAlpha: 30 },
    strong: { shadow: "strong", shadowSize: 15, shadowAlpha: 55 },
    glow: { shadow: "glow", shadowSize: 18, shadowAlpha: 40, shadowColor: "speaker" },
    hard: { shadow: "hard", shadowSize: 13, shadowAlpha: 100, shadowColor: "text" }
  };
  let mesBorder = c.mesBorder, mesShadow = c.mesShadow;
  if (BORDER[b]) {
    Object.assign(box, BORDER[b]);
    mesBorder = "values";
  } else if (b === "look") mesBorder = own ? "values" : "look";
  if (SHADOW2[s]) {
    Object.assign(box, SHADOW2[s]);
    mesShadow = "values";
  } else if (s === "look") mesShadow = own ? "values" : "look";
  p.chat.mesBorder = mesBorder;
  p.chat.mesShadow = mesShadow;
  box.from = look;
  return box;
}
function reasons(p, ctx4) {
  const v = valuesOf(p), b = v.box;
  const noBox = ctx4?.boxed === false ? "This look has no box (Flat, Chat app and Log draw none)" : "";
  const art = v.border !== "values" ? v.border === "look" ? "The style's own design draws its border" : "The border drawing from a style is on" : "";
  const bWhy = noBox || art || (!b.border ? "Border is off" : "");
  const custom = b.line === "custom" ? parseLine(b.css) : null;
  const iWhy = noBox || (!b.inner ? "Inner line is off" : "");
  const icustom = b.innerLine === "custom" ? parseLine(b.innerCss) : null;
  const dArt = v.depth !== "values" ? v.depth === "look" ? "The style's own design draws its depth" : "The depth drawing from a style is on" : "";
  const sWhy = noBox || dArt || (b.shadow === "none" ? "No shadow or glow" : b.shadow === "custom" ? "Set by your custom shadow" : "");
  return {
    "chat.mesBorder": noBox,
    "chat.mesShadow": noBox,
    "box.border": noBox || art,
    "box.line": bWhy,
    "box.css": bWhy,
    "box.sides": bWhy,
    "box.thick": bWhy || (custom && custom.w !== null ? "Set by your custom border" : ""),
    "box.color": bWhy || (custom && custom.c ? "Set by your custom border" : ""),
    "box.alpha": bWhy || (custom && custom.c ? "Set by your custom border" : ""),
    "box.inner": noBox,
    "box.innerLine": iWhy,
    "box.innerCss": iWhy,
    "box.innerIn": iWhy,
    "box.innerThick": iWhy || (icustom && icustom.w !== null ? "Set by your custom line" : ""),
    "box.innerColor": iWhy || (icustom && icustom.c ? "Set by your custom line" : ""),
    "box.innerAlpha": iWhy || (icustom && icustom.c ? "Set by your custom line" : ""),
    "box.shadow": noBox || dArt,
    "box.shadowCss": noBox || dArt,
    "box.shadowSize": sWhy,
    "box.shadowColor": sWhy || (["soft", "strong"].includes(b.shadow) ? "Soft and strong shadows are always dark" : ""),
    "box.shadowAlpha": sWhy,
    "box.dEdge": "",
    "box.dThick": ""
  };
}

// ../ygg/src/settings/names.js
var lookFont = (id) => BUILTIN_FONT_SETS[LOOK_FONT_SET[id]]?.headingFont || "";
var NAMES_VALUES = {
  font: "",
  size: 1,
  weight: "600",
  case: "none",
  spacing: 0,
  italic: false,
  glow: "none",
  glowColor: "accent",
  glowHex: "",
  glowAlpha: 70,
  glowSize: 8,
  glowCss: "0 0 8px #f3c46b",
  ul: "none",
  ulThick: 1,
  ulColor: "accent",
  ulHex: "",
  ulAlpha: 60
};
var NAME_GLOWS = [["none", "None"], ["soft", "Soft glow"], ["strong", "Strong glow"], ["shadow", "Drop shadow"], ["custom", "Custom…"]];
var NAME_ULS = [["none", "None"], ["solid", "Line"], ["double", "Double"], ["dotted", "Dotted"], ["dashed", "Dashed"], ["wavy", "Wavy"]];
var KEYS = Object.keys(NAMES_VALUES);
var OWN3 = {
  none: { size: 1, weight: "600" },
  asgard: { size: 1.35, weight: "700", case: "uppercase", spacing: 0.14 },
  moonlit: { size: 0.82, weight: "700", case: "uppercase", spacing: 0.1 },
  tavern: { size: 0.95, weight: "600" },
  halcyon: { size: 1.04, weight: "700", case: "uppercase", spacing: 0.14 },
  glass: { size: 1.02, weight: "600", spacing: 0.01 },
  ink: { size: 1.08, weight: "700", spacing: 0.01 },
  tva: { size: 1.02, weight: "700", case: "uppercase", spacing: 0.18, glow: "custom", glowCss: "var(--tva-glow)" },
  amber: { size: 1.55, weight: "400", case: "uppercase", spacing: 0.04, glow: "custom", glowCss: "var(--amb-glow)" },
  mystic: { size: 1.05, weight: "700", spacing: 0.12 },
  quest: { size: 1.18, weight: "700", spacing: 0.01 },
  // 3.59 (rows only: written out, not drawn by a sheet)
  cathedral: { size: 1.12, weight: "700", spacing: 0.05, glow: "soft", glowColor: "accent", glowAlpha: 35, glowSize: 10 },
  stream: { size: 0.98, weight: "700", case: "uppercase", spacing: 0.14, glow: "soft", glowColor: "accent", glowAlpha: 75, glowSize: 8 },
  arcade: { size: 0.78, weight: "400", spacing: 0.04 },
  artdeco: { size: 1.12, weight: "400", case: "uppercase", spacing: 0.18 },
  tome: { size: 1.3, weight: "600", spacing: 0.01 },
  // 3.64: Cormorant Garamond runs small
  // 3.76: the brought-in styles' names as values too, read from their sheets (css/pieces/names/<id>.css).
  // Their sheet still draws what isn't a row (Comic's name plate, the foil and gilt text, Journal's ruled row);
  // a row you change is written over it.
  comic: { size: 1.15, weight: "400", spacing: 0.06 },
  cyberdeck: { size: 1.07, weight: "600", case: "uppercase", spacing: 0.06, glow: "custom", glowCss: "0 0 10px var(--deck-voice-glow)" },
  aphelion: { size: 0.9, weight: "400", case: "uppercase", spacing: 0.06 },
  grimoire: { size: 1.27, weight: "400" },
  thornfield: { size: 1.6, weight: "400" },
  mosaic: { size: 1.3, weight: "700" },
  journal: { size: 1.75, weight: "700" },
  typewriter: { size: 1.07, weight: "400", case: "uppercase", spacing: 0.04 }
};
var myNameStyles = () => store().nameStyles || {};
function presetOf2(id) {
  if (id && id.startsWith("my:")) {
    const m = myNameStyles()[id.slice(3)];
    if (m?.preset) return { design: m.preset.design || "ygg", names: { ...NAMES_VALUES, ...m.preset.names } };
  }
  if (PORT_LOOKS.includes(id)) return { design: "look", names: { ...NAMES_VALUES, ...OWN3[id] || {}, font: lookFont(id) } };
  return { design: "ygg", names: { ...NAMES_VALUES, ...OWN3[id] || OWN3.none, font: OWN3[id] ? lookFont(id) : "" } };
}
var lookNames = (look) => ({ ...NAMES_VALUES, ...OWN3[look] || OWN3.none });
var fromOf2 = (p) => p.names?.from || p.look;
var valuesOf2 = (p) => ({ design: p.pieces?.names === "look" || !p.pieces?.names ? PORT_LOOKS.includes(p.look) ? "look" : "ygg" : p.pieces.names, names: { ...NAMES_VALUES, ...pick(p.names) } });
var pick = (n) => Object.fromEntries(KEYS.filter((k) => n && k in n).map((k) => [k, n[k]]));
var PRESET_PATHS2 = KEYS.map((k) => "names." + k);
var readPath2 = (v, path) => v.names[path.slice(6)];
var same2 = (a, b) => typeof a === "number" || typeof b === "number" ? Number(a) === Number(b) : String(a ?? "") === String(b ?? "");
var presetValue2 = (p, path) => readPath2(presetOf2(fromOf2(p)), path);
function changedPaths2(p) {
  const now = valuesOf2(p), pre = presetOf2(fromOf2(p));
  const ownFont = (path) => path === "names.font" && !readPath2(now, path) && fromOf2(p) === p.look;
  return PRESET_PATHS2.filter((path) => !ownFont(path) && !same2(readPath2(now, path), readPath2(pre, path)));
}
function writePath2(p, path, v) {
  p.names ??= {};
  p.names[path.slice(6)] = v;
}
function startFrom2(p, id, keep) {
  const mine = keep ? new Set(changedPaths2(p)) : /* @__PURE__ */ new Set();
  const pre = presetOf2(id), out = [];
  for (const path of PRESET_PATHS2) {
    if (mine.has(path)) continue;
    const v = readPath2(pre, path);
    if (!same2(v, readPath2(valuesOf2(p), path))) out.push(path);
    writePath2(p, path, v);
  }
  p.names.from = id;
  const d = PORT_LOOKS.includes(id) ? id : presetOf2(id).design;
  p.pieces ??= {};
  if (isFamily("names", d)) {
    if (p.pieces.names !== d) out.push("$design");
    p.pieces.names = d;
  } else if (isFamily("names", p.pieces.names)) {
    p.pieces.names = "ygg";
    out.push("$design");
  }
  return out;
}
function migrateNames(p) {
  const n = p.names || {};
  const look = PORT_LOOKS.includes(p.look) ? "none" : p.look || "asgard";
  const base = lookNames(look);
  const out = { ...n };
  if (!n.on) for (const k of ["font", "size", "weight", "case", "spacing", "italic"]) out[k] = base[k];
  for (const k of KEYS) if (!(k in out)) out[k] = base[k];
  out.from = p.look || "asgard";
  out.v = 2;
  delete out.on;
  return out;
}
function portOf(p) {
  const v = p.pieces?.names;
  if (PORT_LOOKS.includes(v)) return v;
  return (!v || v === "look") && PORT_LOOKS.includes(p.look) ? p.look : "";
}
function migrateNames3(p) {
  const port = portOf(p);
  if (port) {
    const base = lookNames(port);
    for (const k of KEYS) p.names[k] = base[k];
  }
  p.names.v = 3;
}
function reasons2(p, pieceOf2) {
  const n = valuesOf2(p).names;
  const fam2 = "";
  const r = {};
  for (const k of KEYS) r["names." + k] = fam2;
  const gWhy = fam2 || (n.glow === "none" ? "No glow" : n.glow === "custom" ? "Set by your custom glow" : "");
  for (const k of ["glowColor", "glowAlpha", "glowSize"]) r["names." + k] = gWhy;
  if (!fam2 && n.glow === "shadow") r["names.glowColor"] = "A drop shadow is always dark";
  const uWhy = fam2 || (n.ul === "none" ? "No underline" : "");
  for (const k of ["ulThick", "ulColor", "ulAlpha"]) r["names." + k] = uWhy;
  return r;
}

// ../ygg/src/settings/comp.js
var COMP_DEFAULTS = {
  from: "",
  fill: "own",
  fillHex: "",
  fillAlpha: 100,
  blur: "st",
  blurSize: 10,
  border: true,
  line: "solid",
  thick: 1,
  color: "edge",
  hex: "",
  alpha: 100,
  sides: "all",
  css: "1px solid #000000",
  rounding: "set",
  radius: 10,
  round: "bottom",
  shadow: "none",
  shadowColor: "accent",
  shadowHex: "",
  shadowAlpha: 40,
  shadowSize: 18,
  shadowCss: "0 8px 24px rgb(0 0 0 / .35)",
  focus: "faint",
  font: "chat",
  prompt: "none",
  promptText: ">",
  // 3.76: over a brought-in style's design (it keeps its own look; these start as its own: own / -1 / empty)
  dFont: "own",
  dRadius: -1,
  dFill: "",
  dEdge: ""
};
var COMP_DFONTS = [["own", "The design's own"], ...[["chat", "Message font"], ["ui", "Interface font"], ["heading", "Heading font"], ["mono", "Typewriter (mono)"]]];
var COMP_FILLS = [["own", "Style's own"], ["tint", "Blur tint"], ["surface", "Surface"], ["surface2", "Raised"], ["bg", "Page"], ["deep", "Deep"], ["clear", "See-through"], ["custom", "Your own"]];
var COMP_BLURS = [["none", "None"], ["theme", "The theme's"], ["st", "SillyTavern's"], ["blur", "Set here"]];
var COMP_ROUNDING = [["theme", "The style's"], ["set", "Set here"]];
var COMP_LINES = [["solid", "Solid"], ["double", "Double"], ["dashed", "Dashed"], ["dotted", "Dotted"], ["custom", "Custom…"]];
var COMP_COLORS = [["edge", "The style's edge"], ["accent", "Accent"], ["warm", "Warm accent"], ["text", "Text"], ["line", "Line"], ["custom", "Your own"]];
var COMP_SIDES = [["all", "All round"], ["top", "Top only"], ["tb", "Top and bottom"]];
var COMP_ROUND = [["all", "All corners"], ["bottom", "Bottom corners"], ["top", "Top corners"]];
var COMP_SHADOWS = [["none", "None"], ["soft", "Soft shadow"], ["strong", "Strong shadow"], ["glow", "Glow"], ["hard", "Hard offset"], ["custom", "Custom…"]];
var COMP_FOCUS = [["none", "Nothing"], ["faint", "A faint outline (SillyTavern's)"], ["line", "Accent border"], ["glow", "An accent glow"]];
var COMP_FONTS = [["chat", "Message font"], ["ui", "Interface font"], ["heading", "Heading font"], ["mono", "Typewriter (mono)"]];
var COMP_PROMPTS = [["none", "None"], ["mark", "A mark before the text"]];
var COMP_ART = [["index", "Index card"], ["sheet", "Typing sheet"]];
var ART = COMP_ART.map(([id]) => id);
var MODERN = { blur: "theme", rounding: "theme", round: "all", shadow: "custom", shadowCss: "var(--lrt-shadow-sm)" };
var OWN4 = {
  none: {},
  moonlit: {},
  asgard: { sides: "top" },
  // Parchment with its ornate details on: a gilded bar across the top instead of the line, and a shadow
  asgardOrnate: { border: false, shadow: "custom", shadowCss: "0 -6px 18px rgba(0, 0, 0, .4)" },
  tavern: { blur: "none" },
  halcyon: { blur: "blur", blurSize: 10, shadow: "custom", shadowCss: "inset 0 -2px 0 color-mix(in srgb, var(--lrt-accent) 70%, transparent), 0 10px 24px -14px var(--lrt-accent)" },
  glass: { color: "custom", hex: "#ffffff14", shadow: "custom", shadowCss: "0 12px 34px rgb(0 0 0 / .3), inset 0 1px 0 rgb(255 255 255 / .06)" },
  ink: { blur: "none", shadow: "none" },
  tva: { blur: "none", thick: 1.5, shadow: "custom", shadowCss: "var(--tva-glow-box)" },
  amber: { blur: "none", thick: 2, shadow: "custom", shadowCss: "inset 0 0 18px rgb(0 0 0 / .5)", focus: "glow" },
  mystic: { rounding: "set", radius: 999, round: "all", shadow: "custom", shadowCss: "var(--my-glow)" },
  quest: { shadow: "custom", shadowCss: "0 8px 24px rgb(0 0 0 / .35)" },
  // 3.59 (rows only)
  cathedral: { color: "accent", alpha: 45, shadow: "custom", shadowCss: "0 10px 28px rgb(0 0 0 / .45)", focus: "line" },
  stream: { color: "accent", alpha: 70, radius: 2, round: "all", blur: "blur", blurSize: 10, shadow: "custom", shadowCss: "0 0 18px color-mix(in srgb, var(--lrt-accent) 28%, transparent)", focus: "glow" },
  arcade: { blur: "none", fill: "surface", thick: 3, color: "text", alpha: 85, radius: 0, round: "all", shadow: "custom", shadowCss: "inset 3px 3px 0 rgb(255 255 255 / .1), 4px 4px 0 rgb(0 0 0 / .5)", focus: "line" },
  artdeco: { color: "accent", alpha: 60, radius: 0, round: "all", shadow: "none", focus: "line" },
  tome: { color: "text", alpha: 26, radius: 16, round: "all", shadow: "none", focus: "line" }
  // 3.64
};
var RADIUS_VAR = { tva: "--lrt-radius", amber: "--lrt-radius-lg", quest: "--lrt-radius-lg" };
var OLD = {
  plain: { fill: "surface", blur: "none", border: true, thick: 1, color: "line", sides: "top", radius: 0, round: "all", shadow: "none", focus: "none" },
  card: { fill: "surface2", blur: "none", border: true, thick: 1, color: "line", sides: "all", radius: 12, round: "all", shadow: "custom", shadowCss: "var(--lrt-shadow-sm)", focus: "line" },
  pill: { fill: "surface2", blur: "none", border: true, thick: 1, color: "line", sides: "all", radius: 999, round: "all", shadow: "custom", shadowCss: "var(--lrt-shadow-sm)", focus: "none" },
  float: { fill: "surface2", fillAlpha: 75, blur: "blur", blurSize: 12, border: true, thick: 1, color: "line", sides: "all", radius: 12, round: "all", shadow: "custom", shadowCss: "var(--lrt-shadow)", focus: "none" },
  terminal: { fill: "deep", blur: "none", border: true, thick: 1, color: "accent", alpha: 55, sides: "all", radius: 0, round: "all", shadow: "custom", shadowCss: "0 0 0 1px rgb(0 0 0 / .4)", focus: "glow", font: "mono", prompt: "mark", promptText: ">" },
  inked: { fill: "surface", blur: "none", border: true, thick: 2, color: "text", sides: "all", radius: 0, round: "all", shadow: "hard", shadowSize: 13, shadowAlpha: 100, shadowColor: "text", focus: "none" }
};
var myCompStyles = () => store().compStyles || {};
var compArea = (p) => {
  const f = p.comp?.from;
  if (f === "none" || OWN_LOOKS.includes(f)) return f;
  return OWN_LOOKS.includes(p.look) ? p.look : "none";
};
var lookComp = (look, p) => ({ ...COMP_DEFAULTS, ...isModern(p?.look ?? look) ? MODERN : {}, ...OWN4[look] || OWN4.none, ...look === "asgard" && p?.ornate ? OWN4.asgardOrnate : {}, from: "" });
var barsOn = (p) => p?.bars === true;
function presetOf3(id, p) {
  if (id && id.startsWith("my:")) {
    const m = myCompStyles()[id.slice(3)];
    if (m?.preset) return { design: m.preset.design || "values", comp: { ...COMP_DEFAULTS, ...m.preset.comp, from: "" } };
  }
  if (PORT_LOOKS.includes(id)) return { design: "look", comp: lookComp("none", p) };
  return { design: "values", comp: lookComp(id, p) };
}
var KEYS2 = Object.keys(COMP_DEFAULTS).filter((k) => k !== "from");
var fromOf3 = (p) => p.comp?.from || p.look;
var designOf = (v) => v === "look" || ART.includes(v) || isFamily("composer", v) ? v : "values";
var valuesOf3 = (p) => ({ design: designOf(p.iface?.composer), comp: { ...COMP_DEFAULTS, ...p.comp || {} } });
var PRESET_PATHS3 = ["iface.composer", ...KEYS2.map((k) => "comp." + k)];
var readPath3 = (v, path) => path === "iface.composer" ? v.design : v.comp[path.slice(5)];
var same3 = (a, b) => typeof a === "number" || typeof b === "number" ? Number(a) === Number(b) : String(a ?? "") === String(b ?? "");
var presetValue3 = (p, path) => readPath3(presetOf3(fromOf3(p), p), path);
function changedPaths3(p) {
  const now = valuesOf3(p), pre = presetOf3(fromOf3(p), p);
  const rest = now.design !== "values" && pre.design !== "values";
  return PRESET_PATHS3.filter((path) => !same3(readPath3(now, path), readPath3(pre, path)) && (path === "iface.composer" || !rest));
}
function writePath3(p, path, v) {
  p.iface ??= {};
  p.comp ??= { ...COMP_DEFAULTS };
  if (path === "iface.composer") p.iface.composer = v;
  else p.comp[path.slice(5)] = v;
}
function startFrom3(p, id, keep) {
  const mine = keep ? new Set(changedPaths3(p)) : /* @__PURE__ */ new Set();
  const pre = presetOf3(id, p), out = [];
  for (const path of PRESET_PATHS3) {
    if (mine.has(path)) continue;
    const v = readPath3(pre, path);
    if (!same3(v, readPath3(valuesOf3(p), path))) out.push(path);
    writePath3(p, path, v);
  }
  p.comp.from = id;
  if (!keep && !String(id).startsWith("my:")) p.bars = id === "asgard";
  return out;
}
function migrateComp(p) {
  const look = p.look || "asgard", own = !PORT_LOOKS.includes(look);
  const w = p.iface?.composer || "look";
  p.iface ??= {};
  let comp = lookComp(own ? look : "none", p), from = look;
  if (w === "look" || w === "auto" || !w) p.iface.composer = own ? "values" : "look";
  else if (w === "none" || OWN_LOOKS.includes(w)) {
    comp = lookComp(w, p);
    from = w;
    p.iface.composer = "values";
  } else if (OLD[w]) {
    comp = { ...lookComp(own ? look : "none", p), ...OLD[w] };
    p.iface.composer = "values";
  }
  return { ...comp, from, v: 1 };
}
function reasons3(p) {
  const v = valuesOf3(p), c = v.comp;
  const art = v.design !== "values" ? v.design === "look" ? "The style's own design draws the typing box" : "A whole drawing from a style is on" : "";
  const r = {};
  for (const k of KEYS2) r["comp." + k] = art;
  for (const k of ["dFont", "dRadius", "dFill", "dEdge"]) r["comp." + k] = "";
  if (art) return r;
  const bars = barsOn(p) ? "The parchment writing field is on (top of this page): it draws this" : "";
  if (bars) {
    for (const k of ["fill", "fillHex", "fillAlpha", "blur", "blurSize", "border", "line", "thick", "color", "hex", "alpha", "sides", "css", "rounding", "radius", "round", "shadow", "shadowColor", "shadowHex", "shadowAlpha", "shadowSize", "shadowCss", "focus"]) r["comp." + k] = bars;
    return r;
  }
  const custom = c.line === "custom" ? parseLine(c.css) : null;
  const bWhy = !c.border ? "Border is off" : "";
  for (const k of ["line", "css", "sides"]) r["comp." + k] = bWhy;
  r["comp.thick"] = bWhy || (custom && custom.w !== null ? "Set by your custom border" : "");
  for (const k of ["color", "alpha"]) r["comp." + k] = bWhy || (custom && custom.c ? "Set by your custom border" : "");
  r["comp.fillAlpha"] = c.fill === "clear" ? "See-through has no colour" : "";
  r["comp.blurSize"] = c.blur !== "blur" ? c.blur === "none" ? "No blur" : c.blur === "theme" ? "Follows the theme's Blur behind (Interface → Panels)" : "Set by SillyTavern's Blur Strength" : "";
  r["comp.radius"] = c.rounding === "theme" ? "Follows the style's rounding" : "";
  r["comp.round"] = c.rounding !== "theme" && Number(c.radius) <= 0 ? "Square corners" : "";
  const sWhy = c.shadow === "none" ? "No shadow or glow" : c.shadow === "custom" ? "Set by your custom shadow" : "";
  for (const k of ["shadowSize", "shadowAlpha"]) r["comp." + k] = sWhy;
  r["comp.shadowColor"] = sWhy || (["soft", "strong"].includes(c.shadow) ? "Soft and strong shadows are always dark" : "");
  r["comp.promptText"] = c.prompt === "none" ? "No mark" : "";
  return r;
}

// ../ygg/src/settings/pan.js
var PAN_DEFAULTS = {
  from: "",
  fill: "own",
  fillHex: "",
  fillAlpha: 100,
  texture: "own",
  blur: "own",
  blurSize: 16,
  border: "own",
  line: "solid",
  thick: 1,
  color: "line",
  hex: "",
  alpha: 100,
  css: "1px solid #000000",
  shadow: "own",
  shadowColor: "accent",
  shadowHex: "",
  shadowAlpha: 40,
  shadowSize: 20,
  shadowCss: "0 16px 40px rgb(0 0 0 / .5)",
  hFont: "own",
  hSize: "own",
  hCase: "own",
  hSpace: "own",
  hColor: "own",
  hHex: "",
  hRule: "own",
  hPrefix: ""
};
var OWN1 = ["own", "Style's own"];
var PAN_FILLS = [OWN1, ["surface", "Surface"], ["surface2", "Raised"], ["bg", "Page"], ["deep", "Deep"], ["custom", "Your own"]];
var PAN_TEXTURES = [OWN1, ["none", "None"], ["grain", "Paper grain"], ["sheen", "Glass sheen"], ["lines", "Scan lines"]];
var PAN_BLURS = [OWN1, ["none", "None"], ["theme", "The theme's"], ["set", "Set here"]];
var PAN_BORDERS = [OWN1, ["none", "None"], ["line", "A line"]];
var PAN_LINES = [["solid", "Solid"], ["double", "Double"], ["dashed", "Dashed"], ["dotted", "Dotted"], ["custom", "Custom…"]];
var PAN_COLORS = [["line", "Line"], ["accentline", "Soft accent"], ["accent", "Accent"], ["warm", "Warm accent"], ["text", "Text"], ["custom", "Your own"]];
var PAN_SHADOWS = [OWN1, ["none", "None"], ["soft", "Soft shadow"], ["strong", "Strong shadow"], ["glow", "Glow"], ["hard", "Hard offset"], ["custom", "Custom…"]];
var PAN_HFONTS = [OWN1, ["ui", "Interface"], ["heading", "Heading"], ["mono", "Mono"]];
var PAN_HSIZES = [OWN1, ["small", "Smaller"], ["normal", "Normal"], ["large", "Larger"]];
var PAN_HCASES = [OWN1, ["none", "As written"], ["uppercase", "Capitals"], ["small-caps", "Small caps"]];
var PAN_HSPACES = [OWN1, ["normal", "Normal"], ["wide", "Wide"], ["wider", "Wider"]];
var PAN_HCOLORS = [OWN1, ["text", "Text"], ["muted", "Muted"], ["accent", "Accent"], ["warm", "Warm accent"], ["custom", "Your own"]];
var PAN_HRULES = [OWN1, ["none", "None"], ["line", "A line under them"]];
var KEYS3 = Object.keys(PAN_DEFAULTS).filter((k) => k !== "from");
var OLD2 = {
  solid: { fill: "surface", texture: "none", blur: "none", border: "line", thick: 1, color: "line", shadow: "custom", shadowCss: "var(--lrt-shadow)" },
  glass: { fill: "surface", fillAlpha: 62, texture: "sheen", blur: "set", blurSize: 18, border: "line", thick: 1, color: "custom", hex: "#ffffff1f", shadow: "custom", shadowCss: "var(--lrt-shadow)" },
  paper: { fill: "surface", texture: "grain", border: "line", thick: 1, color: "warm", alpha: 35, shadow: "custom", shadowCss: "var(--lrt-shadow)" },
  terminal: { fill: "deep", texture: "lines", blur: "none", border: "line", thick: 1, color: "accentline", shadow: "custom", shadowCss: "0 0 0 1px rgb(0 0 0 / .5), 0 0 24px color-mix(in srgb, var(--lrt-accent) 12%, transparent)" },
  inked: { fill: "surface", texture: "none", blur: "none", border: "line", thick: 2, color: "text", shadow: "hard", shadowSize: 20, shadowAlpha: 100, shadowColor: "text" }
};
var OLD_HEADS = {
  plain: { hFont: "ui", hCase: "none", hSpace: "normal", hColor: "text" },
  rule: { hRule: "line" },
  caps: { hFont: "ui", hSize: "small", hCase: "uppercase", hSpace: "wider", hColor: "muted" },
  display: { hFont: "heading", hColor: "warm", hSpace: "wide" },
  terminal: { hFont: "mono", hCase: "uppercase", hSpace: "wider", hColor: "accent", hPrefix: "// " }
};
var myPanStyles = () => store().panStyles || {};
function presetOf4(id) {
  if (id && id.startsWith("my:")) {
    const m = myPanStyles()[id.slice(3)];
    if (m?.preset) return { design: m.preset.design || "values", pan: { ...PAN_DEFAULTS, ...m.preset.pan, from: "" } };
  }
  return { design: PORT_LOOKS.includes(id) ? "look" : "values", pan: { ...PAN_DEFAULTS, from: "" } };
}
var fromOf4 = (p) => p.pan?.from || p.look;
var designOf2 = (v) => v === "look" || isFamily("panels", v) ? v : "values";
var valuesOf4 = (p) => ({ design: designOf2(p.iface?.panels), pan: { ...PAN_DEFAULTS, ...p.pan || {} } });
var PRESET_PATHS4 = ["iface.panels", ...KEYS3.map((k) => "pan." + k)];
var readPath4 = (v, path) => path === "iface.panels" ? v.design : v.pan[path.slice(4)];
var same4 = (a, b) => typeof a === "number" || typeof b === "number" ? Number(a) === Number(b) : String(a ?? "") === String(b ?? "");
var presetValue4 = (p, path) => readPath4(presetOf4(fromOf4(p)), path);
function changedPaths4(p) {
  const now = valuesOf4(p), pre = presetOf4(fromOf4(p));
  const rest = now.design !== "values" && pre.design !== "values";
  return PRESET_PATHS4.filter((path) => !same4(readPath4(now, path), readPath4(pre, path)) && (path === "iface.panels" || !rest) && !hidden(now.pan, path));
}
function hidden(v, path) {
  const k = path.slice(4);
  if (["fillHex", "fillAlpha"].includes(k)) return v.fill === "own" || k === "fillHex" && v.fill !== "custom";
  if (k === "blurSize") return v.blur !== "set";
  if (["line", "thick", "color", "hex", "alpha", "css"].includes(k)) return v.border !== "line";
  if (["shadowColor", "shadowHex", "shadowAlpha", "shadowSize", "shadowCss"].includes(k)) return ["own", "none"].includes(v.shadow);
  if (k === "hHex") return v.hColor !== "custom";
  return false;
}
function writePath4(p, path, v) {
  p.iface ??= {};
  p.pan ??= { ...PAN_DEFAULTS };
  if (path === "iface.panels") p.iface.panels = v;
  else p.pan[path.slice(4)] = v;
}
function startFrom4(p, id, keep) {
  const mine = keep ? new Set(changedPaths4(p)) : /* @__PURE__ */ new Set();
  const pre = presetOf4(id), out = [];
  for (const path of PRESET_PATHS4) {
    if (mine.has(path)) continue;
    const v = readPath4(pre, path);
    if (!same4(v, readPath4(valuesOf4(p), path))) out.push(path);
    writePath4(p, path, v);
  }
  p.pan.from = id;
  return out;
}
function migratePan(p) {
  const look = p.look || "asgard", own = !PORT_LOOKS.includes(look);
  p.iface ??= {};
  const w = p.iface.panels || "look";
  let pan = { ...PAN_DEFAULTS }, from = look;
  if (w === "look" || !w) p.iface.panels = own ? "values" : "look";
  else if (w === "none" || OWN_LOOKS.includes(w)) {
    from = w;
    p.iface.panels = "values";
  } else if (OLD2[w]) {
    Object.assign(pan, OLD2[w]);
    p.iface.panels = "values";
  }
  const h = p.iface.headers;
  if (OLD_HEADS[h]) Object.assign(pan, OLD_HEADS[h]);
  p.iface.headers = "look";
  return { ...pan, from, v: 1 };
}
function reasons4(p) {
  const v = valuesOf4(p), c = v.pan;
  const r = {};
  for (const k of KEYS3) r["pan." + k] = "";
  const own = "The style's own";
  r["pan.fillAlpha"] = c.fill === "own" ? own : "";
  r["pan.blurSize"] = c.blur !== "set" ? c.blur === "own" ? own : c.blur === "none" ? "No blur" : "Follows Blur behind below" : "";
  const custom = c.line === "custom" ? parseLine(c.css) : null;
  const bWhy = c.border !== "line" ? c.border === "own" ? "The style's own border" : "No border" : "";
  for (const k of ["line", "css"]) r["pan." + k] = bWhy;
  r["pan.thick"] = bWhy || (custom && custom.w !== null ? "Set by your custom border" : "");
  for (const k of ["color", "alpha"]) r["pan." + k] = bWhy || (custom && custom.c ? "Set by your custom border" : "");
  const sWhy = ["own", "none"].includes(c.shadow) ? c.shadow === "own" ? "The style's own shadow" : "No shadow or glow" : c.shadow === "custom" ? "Set by your custom shadow" : "";
  for (const k of ["shadowSize", "shadowAlpha"]) r["pan." + k] = sWhy;
  r["pan.shadowColor"] = sWhy || (["soft", "strong"].includes(c.shadow) ? "Soft and strong shadows are always dark" : "");
  return r;
}

// ../ygg/src/settings/bar.js
var BAR_DEFAULTS = {
  from: "",
  fill: "own",
  fillHex: "",
  fillAlpha: 100,
  edge: "own",
  edgeThick: 1,
  edgeColor: "line",
  edgeHex: "",
  edgeAlpha: 100,
  shadow: "own",
  shadowColor: "accent",
  shadowHex: "",
  shadowAlpha: 40,
  shadowSize: 16,
  shadowCss: "0 0 24px rgb(0 0 0 / .4)",
  icons: "own",
  iconHex: "",
  active: "own",
  activeHex: "",
  // 3.59: a menu button under the pointer
  hover: "own",
  hoverColor: "accent",
  hoverHex: "",
  hoverIcon: "own",
  hoverIconHex: "",
  hoverShape: "own",
  hoverGrow: false
};
var OWN12 = ["own", "Style's own"];
var BAR_FILLS = [OWN12, ["surface", "Surface"], ["surface2", "Raised"], ["bg", "Page"], ["deep", "Deep"], ["clear", "See-through"], ["custom", "Your own"]];
var BAR_EDGES = [OWN12, ["none", "None"], ["line", "A line"]];
var BAR_COLORS = [["line", "Line"], ["accentline", "Soft accent"], ["accent", "Accent"], ["warm", "Warm accent"], ["text", "Text"], ["custom", "Your own"]];
var BAR_SHADOWS = [OWN12, ["none", "None"], ["soft", "Soft shadow"], ["strong", "Strong shadow"], ["glow", "Glow"], ["custom", "Custom…"]];
var BAR_HOVERS = [OWN12, ["none", "Nothing"], ["tint", "Tint"], ["fill", "Filled"], ["outline", "Outline"], ["glow", "Glow"], ["bar", "Side bar"]];
var BAR_HOVER_ICONS = [OWN12, ["text", "Text"], ["accent", "Accent"], ["warm", "Warm accent"], ["dark", "Dark"], ["custom", "Your own"]];
var BAR_HOVER_SHAPES = [OWN12, ["square", "Square"], ["rounded", "Rounded"], ["round", "Round"]];
var BAR_ICONS = [OWN12, ["text", "Text"], ["muted", "Muted"], ["accent", "Accent"], ["warm", "Warm accent"], ["custom", "Your own"]];
var KEYS4 = Object.keys(BAR_DEFAULTS).filter((k) => k !== "from");
var myBarStyles = () => store().barStyles || {};
var chromeFor = (id, p) => !id || id === p?.look ? "look" : id;
function presetOf5(id, p) {
  if (id && id.startsWith("my:")) {
    const m = myBarStyles()[id.slice(3)];
    if (m?.preset) return { chrome: chromeFor(m.preset.chrome, p), bar: { ...BAR_DEFAULTS, ...m.preset.bar, from: "" } };
  }
  const ok = id === "none" || OWN_LOOKS.includes(id) || PORT_LOOKS.includes(id);
  return { chrome: ok ? chromeFor(id, p) : "look", bar: { ...BAR_DEFAULTS, from: "" } };
}
var fromOf5 = (p) => p.bar?.from || p.look;
var valuesOf5 = (p) => ({ chrome: chromeFor(p.finish?.chrome, p), bar: { ...BAR_DEFAULTS, ...p.bar || {} } });
var PRESET_PATHS5 = ["finish.chrome", ...KEYS4.map((k) => "bar." + k)];
var readPath5 = (v, path) => path === "finish.chrome" ? v.chrome : v.bar[path.slice(4)];
var same5 = (a, b) => typeof a === "number" || typeof b === "number" ? Number(a) === Number(b) : String(a ?? "") === String(b ?? "");
var presetValue5 = (p, path) => readPath5(presetOf5(fromOf5(p), p), path);
function hidden2(v, path) {
  const k = path.slice(4);
  if (["fillHex", "fillAlpha"].includes(k)) return ["own", "clear"].includes(v.fill) || k === "fillHex" && v.fill !== "custom";
  if (k.startsWith("edge") && k !== "edge") return v.edge !== "line" || k === "edgeHex" && v.edgeColor !== "custom";
  if (k.startsWith("shadow") && k !== "shadow") return ["own", "none"].includes(v.shadow);
  if (k === "iconHex") return v.icons !== "custom";
  if (k === "activeHex") return v.active !== "custom";
  if (k === "hoverColor") return ["own", "none"].includes(v.hover);
  if (k === "hoverHex") return ["own", "none"].includes(v.hover) || v.hoverColor !== "custom";
  if (k === "hoverIconHex") return v.hoverIcon !== "custom";
  return false;
}
function changedPaths5(p) {
  const now = valuesOf5(p), pre = presetOf5(fromOf5(p), p);
  return PRESET_PATHS5.filter((path) => !same5(readPath5(now, path), readPath5(pre, path)) && !(path !== "finish.chrome" && hidden2(now.bar, path)));
}
function writePath5(p, path, v) {
  p.finish ??= {};
  p.bar ??= { ...BAR_DEFAULTS };
  if (path === "finish.chrome") p.finish.chrome = v;
  else p.bar[path.slice(4)] = v;
}
function startFrom5(p, id, keep) {
  const mine = keep ? new Set(changedPaths5(p)) : /* @__PURE__ */ new Set();
  const pre = presetOf5(id, p), out = [];
  for (const path of PRESET_PATHS5) {
    if (mine.has(path)) continue;
    const v = readPath5(pre, path);
    if (!same5(v, readPath5(valuesOf5(p), path))) out.push(path);
    writePath5(p, path, v);
  }
  p.bar.from = id;
  return out;
}
function migrateBar(p) {
  const g = p.glass || {}, bar2 = { ...BAR_DEFAULTS };
  if (g.railClear) bar2.fill = "clear";
  else if (g.railColor) {
    bar2.fill = "custom";
    bar2.fillHex = g.railColor;
  }
  if (g.iconColor) {
    bar2.icons = "custom";
    bar2.iconHex = g.iconColor;
  }
  if (p.glass) {
    p.glass.railClear = false;
    p.glass.railColor = "";
    p.glass.iconColor = "";
  }
  const ch = p.finish?.chrome;
  return { ...bar2, from: ch && ch !== "look" ? ch : p.look || "asgard", v: 1 };
}
function reasons5(p) {
  const b = valuesOf5(p).bar, r = {};
  const own = "The style's own";
  if (menuMode() !== "rail") {
    const why2 = "For the rail: pick Rail under Menu above";
    for (const k of ["fill", "fillHex", "fillAlpha", "edge", "edgeThick", "edgeColor", "edgeHex", "edgeAlpha", "shadow", "shadowColor", "shadowHex", "shadowAlpha", "shadowSize", "shadowCss"]) r["bar." + k] = why2;
    return r;
  }
  r["bar.fillAlpha"] = b.fill === "own" ? own : b.fill === "clear" ? "See-through has no colour" : "";
  const eWhy = b.edge !== "line" ? b.edge === "own" ? "The style's own edge" : "No edge line" : "";
  for (const k of ["edgeThick", "edgeColor", "edgeAlpha"]) r["bar." + k] = eWhy;
  const sWhy = b.fill === "clear" ? "A see-through rail has no shadow" : ["own", "none"].includes(b.shadow) ? b.shadow === "own" ? "The style's own shadow" : "No shadow or glow" : b.shadow === "custom" ? "Set by your custom shadow" : "";
  r["bar.shadow"] = b.fill === "clear" ? sWhy : "";
  r["bar.shadowCss"] = b.fill === "clear" ? sWhy : "";
  for (const k of ["shadowSize", "shadowAlpha"]) r["bar." + k] = sWhy;
  r["bar.shadowColor"] = sWhy || (["soft", "strong"].includes(b.shadow) ? "Soft and strong shadows are always dark" : "");
  return r;
}

// ../ygg/src/settings/picks.js
var uidOf = () => "s" + Math.random().toString(36).slice(2, 8);
var ROW_PARTS = {
  box: {
    noun: "Message box",
    key: "boxStyles",
    fromOf,
    setFrom: (p, id) => {
      p.box ??= {};
      p.box.from = id;
    },
    changed: (p) => changedPaths(p),
    snapshot: (p) => {
      const v = valuesOf(p);
      return { border: v.border, depth: v.depth, box: { ...v.box, from: "" }, msg: { ...v.msg }, shape: { ...v.shape } };
    }
  },
  avatar: {
    noun: "Avatar",
    key: "avStyles",
    fromOf: (p) => p.av?.from || p.look,
    setFrom: (p, id) => {
      p.av ??= {};
      p.av.from = id;
    },
    changed: (p) => changedPaths6(p, pieceOf),
    snapshot: (p) => {
      const v = valuesOf6(p, pieceOf);
      return { kind: v.kind, shape: v.shape, radius: v.radius, frame: v.frame, av: { ...v.av, from: "" } };
    }
  },
  names: {
    noun: "Names",
    key: "nameStyles",
    fromOf: fromOf2,
    setFrom: (p, id) => {
      p.names ??= {};
      p.names.from = id;
    },
    changed: (p) => changedPaths2(p),
    snapshot: (p) => {
      const v = valuesOf2(p);
      return { design: v.design, names: { ...v.names, from: "" } };
    }
  },
  comp: {
    noun: "Typing box",
    key: "compStyles",
    fromOf: fromOf3,
    setFrom: (p, id) => {
      p.comp ??= {};
      p.comp.from = id;
    },
    changed: (p) => changedPaths3(p),
    snapshot: (p) => {
      const v = valuesOf3(p);
      return { design: v.design, comp: { ...v.comp, from: "" } };
    }
  },
  pan: {
    noun: "Panels",
    key: "panStyles",
    fromOf: fromOf4,
    setFrom: (p, id) => {
      p.pan ??= {};
      p.pan.from = id;
    },
    changed: (p) => changedPaths4(p),
    snapshot: (p) => {
      const v = valuesOf4(p);
      return { design: v.design, pan: { ...v.pan, from: "" } };
    }
  },
  bar: {
    noun: "Rail and menu",
    key: "barStyles",
    fromOf: fromOf5,
    setFrom: (p, id) => {
      p.bar ??= {};
      p.bar.from = id;
    },
    changed: (p) => changedPaths5(p),
    snapshot: (p) => {
      const v = valuesOf5(p);
      return { chrome: v.chrome === "look" ? p.look : v.chrome, bar: { ...v.bar, from: "" } };
    }
  }
};
var stable = (o) => JSON.stringify(o, Object.keys(flat(o)).sort());
function flat(o, out = {}) {
  if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) {
    out[k] = 1;
    flat(v, out);
  }
  return out;
}
function syncPicks(s, id) {
  const p = s.profiles?.[id];
  if (!p) return false;
  let touched2 = false;
  const picks = p.picks && typeof p.picks === "object" ? p.picks : (p.picks = {}, touched2 = true, p.picks);
  for (const [part, R5] of Object.entries(ROW_PARTS)) {
    const from = R5.fromOf(p);
    let pick3;
    try {
      if (!R5.changed(p).length) pick3 = from;
      else {
        const lib = s[R5.key] ??= {};
        const cur2 = picks[part]?.startsWith?.("my:") ? picks[part].slice(3) : "";
        const own = cur2 && lib[cur2]?.owner === id ? cur2 : Object.keys(lib).find((k) => lib[k]?.owner === id && lib[k]?.part === part);
        const preset = R5.snapshot(p);
        if (own) {
          const st = lib[own];
          if (stable(st.preset) !== stable(preset) || st.base !== from) {
            st.preset = preset;
            st.base = from;
            touched2 = true;
          }
          if (st.name !== `${p.name || "Theme"}: ${R5.noun}`) {
            st.name = `${p.name || "Theme"}: ${R5.noun}`;
            touched2 = true;
          }
          pick3 = "my:" + own;
        } else {
          const nid = uidOf();
          lib[nid] = { name: `${p.name || "Theme"}: ${R5.noun}`, part, owner: id, base: from, preset };
          pick3 = "my:" + nid;
          touched2 = true;
        }
      }
    } catch (err) {
      console.warn("[Yggdrasil] picks:", part, err);
      continue;
    }
    if (picks[part] !== pick3) {
      picks[part] = pick3;
      touched2 = true;
    }
  }
  return touched2;
}
function syncAllPicks(s) {
  let touched2 = false;
  for (const id of Object.keys(s.profiles || {})) touched2 = syncPicks(s, id) || touched2;
  return dropOrphans(s) || touched2;
}
function dropOrphans(s) {
  let touched2 = false;
  for (const R5 of Object.values(ROW_PARTS)) {
    const lib = s[R5.key];
    if (!lib) continue;
    for (const [k, st] of Object.entries(lib)) {
      if (!st?.owner) continue;
      const p = s.profiles?.[st.owner];
      const used = Object.values(s.profiles || {}).some((t) => Object.values(t.picks || {}).includes("my:" + k) || Object.values(ROW_PARTS).some((r) => r.fromOf(t) === "my:" + k));
      if (!p || !used) {
        delete lib[k];
        touched2 = true;
      }
    }
  }
  return touched2;
}
var listable = (lib) => Object.fromEntries(Object.entries(lib || {}).filter(([, st]) => !st?.owner));
function stylesFor(s, p) {
  const out = {};
  for (const [part, R5] of Object.entries(ROW_PARTS)) {
    for (const ref of /* @__PURE__ */ new Set([p.picks?.[part], R5.fromOf(p)])) {
      if (!ref?.startsWith?.("my:")) continue;
      const st = s[R5.key]?.[ref.slice(3)];
      if (st) (out[R5.key] ??= {})[ref.slice(3)] = structuredClone(st);
    }
  }
  return out;
}
function adoptStyles(s, p, styles, newId) {
  if (!styles || typeof styles !== "object") return;
  const remap = {};
  for (const R5 of Object.values(ROW_PARTS)) {
    const incoming = styles[R5.key];
    if (!incoming || typeof incoming !== "object") continue;
    const lib = s[R5.key] ??= {};
    for (const [oldId, st] of Object.entries(incoming)) {
      if (!st?.preset) continue;
      const nid = uidOf();
      lib[nid] = { ...structuredClone(st), ...st.owner ? { owner: newId } : {} };
      remap["my:" + oldId] = "my:" + nid;
    }
  }
  for (const [part, R5] of Object.entries(ROW_PARTS)) {
    if (remap[R5.fromOf(p)]) R5.setFrom(p, remap[R5.fromOf(p)]);
    if (p.picks?.[part] && remap[p.picks[part]]) p.picks[part] = remap[p.picks[part]];
  }
}

// ../ygg/src/settings/avatar.js
var AV_DEFAULTS = {
  from: "",
  // the border round the picture
  border: false,
  line: "solid",
  thick: 2,
  color: "accent",
  hex: "",
  alpha: 100,
  gap: 0,
  css: "3px solid #000000",
  // a line inside the picture
  inner: false,
  innerLine: "solid",
  innerThick: 1,
  innerColor: "accent",
  innerHex: "",
  innerAlpha: 60,
  innerIn: 4,
  innerCss: "1px solid #ffffff",
  // a second, outer ring
  ring2: false,
  ring2Line: "solid",
  ring2Thick: 1,
  ring2Color: "line",
  ring2Hex: "",
  ring2Alpha: 100,
  ring2Gap: 2,
  ring2Css: "1px dashed #ffffff",
  // light or shadow round it
  glow: "none",
  glowColor: "accent",
  glowHex: "",
  glowAlpha: 85,
  glowSize: 14,
  glowCss: "0 0 12px 2px #f3c46b"
};
var AV_LINES = [["solid", "Solid"], ["double", "Double"], ["dashed", "Dashed"], ["dotted", "Dotted"], ["groove", "Groove"], ["ridge", "Ridge"], ["gradient", "Gradient"], ["custom", "Custom…"]];
var AV_LINES_PLAIN = AV_LINES.filter(([id]) => id !== "gradient");
var AV_COLORS = [["accent", "Accent"], ["warm", "Warm accent"], ["accent2", "Second accent"], ["text", "Text"], ["line", "Line"], ["speaker", "Speaker"], ["custom", "Your own"]];
var AV_GLOWS = [["none", "None"], ["soft", "Soft glow"], ["strong", "Strong glow"], ["drop", "Drop shadow"], ["hard", "Hard shadow"], ["custom", "Custom…"]];
var AV_KINDS = [["picture", "Picture"], ["portrait", "Portrait"], ["panel", "Panel"], ["letter", "Letter"], ["none", "None"]];
var CUT_SHAPES = ["angled", "hex", "diamond", "shield", "octagon", "pentagon", "star", "tilted", "gothic"];
var LINE_IDS = AV_LINES.map(([id]) => id);
var CSS_LINES = ["solid", "double", "dashed", "dotted", "groove", "ridge", "inset", "outset"];
var RING = {
  line: { border: true, thick: 1, color: "accent", alpha: 60 },
  strong: { border: true, thick: 2, color: "line", alpha: 100 },
  ring: { border: true, thick: 1, color: "accent", alpha: 55, gap: 2, glow: "drop", glowSize: 16, glowAlpha: 40 },
  hair: { border: true, thick: 1, color: "text", alpha: 22 },
  edge: { border: true, thick: 1, color: "accent", alpha: 30 },
  shadow: { glow: "drop", glowSize: 18, glowAlpha: 35 }
};
var ring = (id) => ({ line: "solid", gap: 0, ...RING[id] || {} });
var OWN5 = {
  none: { kind: "picture", shape: "circle", av: {} },
  asgard: { kind: "portrait", shape: "square", frame: "ornate", av: {} },
  moonlit: { kind: "picture", shape: "circle", av: ring("strong") },
  tavern: { kind: "picture", shape: "circle", av: ring("strong") },
  halcyon: { kind: "picture", shape: "angled", av: ring("edge") },
  glass: { kind: "picture", shape: "rounded", radius: 16, av: ring("strong") },
  ink: { kind: "picture", shape: "circle", av: ring("hair") },
  tva: { kind: "picture", shape: "rounded", radius: 6, av: ring("line") },
  amber: { kind: "picture", shape: "rounded", radius: 12, av: ring("line") },
  // 3.10: Mystic's dashed rune ring and Fantasy Quest's gold ring were drawn by the style itself
  mystic: { kind: "picture", shape: "circle", av: { ...ring("ring"), ring2: true, ring2Line: "dashed", ring2Thick: 1, ring2Color: "accent", ring2Alpha: 48, ring2Gap: 2 } },
  quest: { kind: "picture", shape: "circle", av: { border: true, line: "solid", thick: 2.5, color: "accent", alpha: 100, gap: 1 } },
  // 3.59
  cathedral: { kind: "picture", shape: "gothic", av: { border: true, line: "solid", thick: 1.5, color: "accent", alpha: 90, gap: 0, glow: "drop", glowSize: 14, glowAlpha: 30 } },
  stream: { kind: "picture", shape: "hex", av: { border: true, line: "solid", thick: 2, color: "accent", alpha: 100, gap: 0, glow: "drop", glowSize: 14, glowAlpha: 70 } },
  arcade: { kind: "picture", shape: "square", av: { border: true, line: "solid", thick: 3, color: "text", alpha: 100, gap: 0 } },
  tome: { kind: "picture", shape: "circle", av: { border: true, line: "solid", thick: 1, color: "accent", alpha: 55, gap: 0 } },
  // 3.64
  artdeco: { kind: "picture", shape: "octagon", av: { border: true, line: "solid", thick: 1.5, color: "accent", alpha: 100, gap: 0, ring2: true, ring2Line: "solid", ring2Thick: 1, ring2Color: "accent", ring2Alpha: 55, ring2Gap: 4 } }
};
var myStyles = () => store().avStyles || {};
function presetOf6(id) {
  if (id && id.startsWith("my:")) {
    const m = myStyles()[id.slice(3)];
    if (m?.preset) return fullPreset(m.preset);
  }
  if (PORT_LOOKS.includes(id)) return fullPreset({ kind: "picture", shape: isFamily("avatar", id) ? "own" : "circle", frame: isFamily("avatar", id) ? id : "", av: {} });
  return fullPreset(OWN5[id] || OWN5.none);
}
var fullPreset = (o) => ({ kind: o.kind || "picture", shape: o.shape || "circle", radius: o.radius ?? 12, frame: o.frame || "", av: { ...AV_DEFAULTS, ...o.av || {}, from: "" } });
function frameOf(p, pieceOf2) {
  const d = pieceOf2(p, "avatar");
  if (isFamily("avatar", d)) return d;
  return p.chat?.avFrame === "ornate" ? "ornate" : "";
}
var kindOf = (p) => {
  const k = p.chat?.avatar;
  return k === "own" || k === "tall" ? k === "tall" ? "portrait" : "picture" : ["picture", "portrait", "panel", "letter", "none"].includes(k) ? k : "picture";
};
function valuesOf6(p, pieceOf2) {
  return { kind: kindOf(p), shape: p.chat?.shape || "circle", radius: Number(p.chat?.avRadius ?? 12), frame: frameOf(p, pieceOf2), av: { ...AV_DEFAULTS, ...p.av || {} } };
}
var PRESET_PATHS6 = ["chat.avatar", "chat.shape", "chat.avRadius", "$frame", ...Object.keys(AV_DEFAULTS).filter((k) => k !== "from").map((k) => "av." + k)];
var readPath6 = (v, path) => path === "chat.avatar" ? v.kind : path === "chat.shape" ? v.shape : path === "chat.avRadius" ? v.radius : path === "$frame" ? v.frame : v.av[path.slice(3)];
function presetValue6(p, path) {
  const pre = presetOf6(p.av?.from || p.look);
  if (path === "chat.avatar" && kindOf(p) === pre.kind) return p.chat?.avatar;
  return readPath6(pre, path);
}
var same6 = (a, b) => typeof a === "number" || typeof b === "number" ? Number(a) === Number(b) : String(a ?? "") === String(b ?? "");
function changedPaths6(p, pieceOf2) {
  const now = valuesOf6(p, pieceOf2), pre = presetOf6(p.av?.from || p.look);
  return PRESET_PATHS6.filter((path) => !same6(readPath6(now, path), readPath6(pre, path)));
}
function writePath6(p, path, v) {
  p.chat ??= {};
  p.av ??= { ...AV_DEFAULTS };
  if (path === "chat.avatar") {
    p.chat.avatar = v === "picture" && p.chat.avatar === "own" ? "own" : v;
  } else if (path === "chat.shape") p.chat.shape = v;
  else if (path === "chat.avRadius") p.chat.avRadius = Number(v);
  else if (path === "$frame") setFrame(p, v);
  else p.av[path.slice(3)] = v;
}
function setFrame(p, v) {
  p.pieces ??= {};
  p.chat ??= {};
  if (isFamily("avatar", v)) {
    p.pieces.avatar = v;
    p.chat.shape = "own";
    if (p.chat.avFrame === "ornate") p.chat.avFrame = "none";
    if (p.chat.avatar === "own") p.chat.avatar = "picture";
  } else {
    p.pieces.avatar = OWN_LOOKS.includes(p.look) ? "look" : "ygg";
    p.chat.avFrame = v === "ornate" ? "ornate" : "none";
    if (p.chat.shape === "own") p.chat.shape = "circle";
    if (p.chat.avatar === "own") p.chat.avatar = "picture";
  }
  for (const k of ["avhover", "avtreat"]) {
    if (isFamily(k, v)) p.pieces[k] = v;
    else if (isFamily(k, p.pieces[k])) p.pieces[k] = "none";
  }
}
function startFrom6(p, id, keep, pieceOf2) {
  const mine = keep ? new Set(changedPaths6(p, pieceOf2)) : /* @__PURE__ */ new Set();
  const pre = presetOf6(id), out = [];
  for (const path of ["$frame", ...PRESET_PATHS6.filter((x) => x !== "$frame")]) {
    if (mine.has(path)) continue;
    const v = readPath6(pre, path), was = readPath6(valuesOf6(p, pieceOf2), path);
    if (!same6(v, was)) out.push(path);
    writePath6(p, path, v);
  }
  p.av.from = id;
  return out;
}
function migrateAv(p) {
  const c = p.chat || {};
  const area = p.pieces?.avatar === "none" ? "none" : OWN_LOOKS.includes(p.pieces?.avatar) ? p.pieces.avatar : OWN_LOOKS.includes(p.look) ? p.look : "none";
  const av = { ...AV_DEFAULTS };
  const ringId = c.noAvatarBorder ? "none" : c.avRing;
  Object.assign(av, ring(ringId));
  if (!RING[ringId] || c.avatar === "portrait" || c.avatar === "tall") {
    av.border = false;
    if (RING[ringId]?.glow) av.glow = "none";
  }
  if (area === "quest") Object.assign(av, OWN5.quest.av);
  if (area === "mystic") Object.assign(av, OWN5.mystic.av);
  if (ROW_LOOKS.includes(area)) Object.assign(av, OWN5[area].av);
  const inset = c.avatar === "portrait" || c.avatar === "tall" ? 6 : 3;
  if (c.avFrame === "line") Object.assign(av, { inner: true, innerLine: "solid", innerThick: 1, innerColor: "accent", innerAlpha: 60, innerIn: inset });
  if (c.avFrame === "double") Object.assign(av, { inner: true, innerLine: "double", innerThick: 3, innerColor: "accent", innerAlpha: 60, innerIn: inset - 1 });
  if (c.avGlow) Object.assign(av, { glow: "soft", glowSize: 14, glowAlpha: 85, glowColor: c.avGlowColor ? "custom" : "speaker", glowHex: c.avGlowColor || "" });
  av.from = p.look || "asgard";
  return av;
}
function parseLine(text4) {
  const out = { w: null, st: null, c: null, err: "" };
  for (const t of String(text4 || "").trim().split(/\s+/)) {
    if (!t) continue;
    const tl = t.toLowerCase();
    if (/^\d*\.?\d+(px)?$/.test(tl)) out.w = parseFloat(tl);
    else if (CSS_LINES.includes(tl)) out.st = tl;
    else if (tl.startsWith("#")) {
      if (/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(tl)) out.c = tl;
      else {
        out.err = `${t} isn't a colour: it needs 3, 4, 6 or 8 digits after #`;
        break;
      }
    } else if (globalThis.CSS?.supports?.("color", tl)) out.c = tl;
    else {
      out.err = `Didn't understand "${t}"`;
      break;
    }
  }
  if (!out.err && out.w !== null && (out.w < 0 || out.w > 40)) out.err = "Keep the thickness between 0 and 40 px";
  return out;
}
function parseShadow(text4) {
  const t = String(text4 || "").trim();
  if (!t) return { ok: false, err: "Type a shadow, like 0 0 12px 2px #f3c46b" };
  if (/[;{}<>]|url\(/i.test(t)) return { ok: false, err: "Only a shadow: no ; { } or url()" };
  if (globalThis.CSS?.supports && !CSS.supports("box-shadow", t)) return { ok: false, err: "That isn't a shadow the browser can draw" };
  return { ok: true, value: t };
}
function parseNote(kind, text4) {
  if (kind === "shadow") {
    const r2 = parseShadow(text4);
    return r2.ok ? { ok: true, text: "Drawn as typed" } : { ok: false, text: r2.err };
  }
  const r = parseLine(text4);
  if (r.err) return { ok: false, text: r.err };
  return { ok: true, text: "Read as: " + [r.w !== null ? r.w + " px" : "thickness from the row below", r.st || "solid", r.c || "colour from the row below"].join(" · ") };
}
function reasons6(p, pieceOf2, aroundOf2) {
  const v = valuesOf6(p, pieceOf2), a = v.av, k = v.kind;
  const none = k === "none", portrait = k === "portrait", fam2 = isFamily("avatar", v.frame);
  const cut = !portrait && CUT_SHAPES.includes(v.shape);
  const NA = "No avatar is shown";
  const famWhy = "";
  const ornWhy = v.frame === "ornate" ? "Parchment's frame draws its own lines" : "";
  const bWhy = ornWhy || (!a.border ? "Border is off" : "");
  const innerOff = fam2 && k === "own" ? "The style's frame draws inside the picture itself" : cut ? "Not with cut shapes" : v.frame === "ornate" ? "Parchment's frame already has inner lines" : "";
  const iWhy = innerOff || (!a.inner ? "Inner border is off" : "");
  const own = (onWhy, more2 = "") => none ? NA : famWhy || onWhy || more2;
  const custom = a.line === "custom" ? parseLine(a.css) : null;
  const icustom = a.innerLine === "custom" ? parseLine(a.innerCss) : null;
  const around = aroundOf2?.(p);
  const r = {
    "chat.shape": none ? NA : portrait ? "A portrait is always a tall card" : v.shape === "own" && !fam2 ? "Pick a shape: there is no frame to take one from" : "",
    "chat.avRadius": none ? NA : famWhy || (portrait ? "Set the portrait's corners below" : !["rounded", "tall"].includes(v.shape) ? v.shape === "circle" ? "A circle has no corners" : v.shape === "square" ? "Square keeps sharp corners (pick Rounded square)" : "Cut shapes have no corners to round" : ""),
    "$frame": none ? NA : portrait && fam2 ? "A style's frame is drawn for a small picture, so it rests on a portrait" : "",
    "av.border": own(ornWhy),
    "av.line": own(bWhy),
    "av.css": own(bWhy),
    "av.thick": own(bWhy || (custom && custom.w !== null ? "Set by your custom border" : "")),
    "av.color": own(bWhy || (custom && custom.c ? "Set by your custom border" : "")),
    "av.alpha": own(bWhy || (custom && custom.c ? "Set by your custom border" : "")),
    "av.gap": own(bWhy || (portrait ? "A portrait's border sits on its edge" : cut ? "Cut shapes sit flush against their border" : "")),
    "av.inner": own(innerOff),
    "av.innerLine": own(iWhy),
    "av.innerCss": own(iWhy),
    "av.innerThick": own(iWhy || (icustom && icustom.w !== null ? "Set by your custom line" : "")),
    "av.innerColor": own(iWhy || (icustom && icustom.c ? "Set by your custom line" : "")),
    "av.innerAlpha": own(iWhy || (icustom && icustom.c ? "Set by your custom line" : "")),
    "av.innerIn": own(iWhy),
    "av.ring2": own(portrait ? "A portrait fills its column: no room outside it" : cut ? "Not with cut shapes" : a.border && a.line === "gradient" ? "Not with a gradient border" : ""),
    "av.glow": own(["mat", "halo", "ring"].includes(around) ? "Avatar extras → Around it already draws round the picture" : "")
  };
  for (const k2 of ["ring2Line", "ring2Thick", "ring2Color", "ring2Alpha", "ring2Gap", "ring2Css"]) r["av." + k2] = r["av.ring2"] || (!a.ring2 ? "Second ring is off" : "");
  for (const k2 of ["glowColor", "glowAlpha", "glowSize"]) r["av." + k2] = r["av.glow"] || (a.glow === "none" ? "No glow or shadow" : a.glow === "custom" ? "Set by your custom shadow" : "");
  if (a.glow === "drop" && !r["av.glowColor"]) r["av.glowColor"] = "A drop shadow is always dark";
  r["av.glowCss"] = r["av.glow"];
  return r;
}
function settle2(p, path, pieceOf2) {
  const v = valuesOf6(p, pieceOf2), a = p.av;
  const cut = v.kind !== "portrait" && CUT_SHAPES.includes(v.shape);
  if (cut && a.border && !["solid", "custom"].includes(a.line)) {
    a.line = "solid";
    return "Border line set to Solid: cut shapes take a solid border.";
  }
  if (v.kind === "portrait" && a.border && a.line === "gradient") {
    a.line = "solid";
    return "Border line set to Solid: a portrait can't take a gradient border.";
  }
  if (path === "av.line" && a.line === "gradient" && a.ring2) {
    a.ring2 = false;
    return "Second ring turned off: it can't go with a gradient border.";
  }
  if (!LINE_IDS.includes(a.line)) a.line = "solid";
  return "";
}
function lineChoices(p, pieceOf2) {
  const v = valuesOf6(p, pieceOf2);
  const cut = v.kind !== "portrait" && CUT_SHAPES.includes(v.shape);
  return AV_LINES.map(([id, l]) => [id, l, cut && !["solid", "custom"].includes(id) || v.kind === "portrait" && id === "gradient"]);
}

// ../ygg/src/util/dom.js
function svgUrl(svg2) {
  return `url("data:image/svg+xml,${encodeURIComponent(svg2)}")`;
}
function el(id, tag, parent) {
  let node = document.getElementById(id);
  if (!node) {
    node = document.createElement(tag);
    node.id = id;
    (parent || document.head).appendChild(node);
  }
  return node;
}
function removeEl(id) {
  document.getElementById(id)?.remove();
}
var esc2 = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// ../ygg/src/ornaments.js
var CROWN = [
  "M10.500 24C10.500 18 12.500 15 16 15s5.500 3 5.500 9z",
  // helm dome
  "M10.500 21.500C3 21 .8 11 6 1 6.800 8 10.500 12.500 14.200 15.500z",
  // left horn
  "M21.500 21.500c7.500-.5 9.700-10.500 4.500-20.500C25.200 8 21.500 12.500 17.800 15.500z",
  // right horn
  "M16 4.500l2.200 9.500-2.200 2.500-2.200-2.500z",
  // crest fin
  "M9 24.500h14v3H9z"
  // band
];
var crownPaths = () => CROWN.map((d) => `<path d="${d}"/>`).join("");
var STAR_PATH = "M32 14l4.500 11.500L48 22l-6.500 10L48 42l-11.500-3.500L32 50l-4.500-11.500L16 42l6.500-10L16 22l11.500 3.500z";
function crestUrl(color) {
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g fill="${color}">${crownPaths()}</g></svg>`);
}
var SEAL_ICONS = [
  ["crown", "Horned crown"],
  ["star", "Star"],
  ["hammer", "Hammer"],
  ["valknut", "Valknut"],
  ["rune", "Rune (Algiz)"],
  ["letter", "Letter (type it below)"],
  ["fa", "Font Awesome icon (type its name below)"],
  ["none", "Plain (no mark)"]
];
var faCache = /* @__PURE__ */ new Map();
var glyphListeners = [];
function onGlyphDrawn(fn) {
  glyphListeners.push(fn);
}
function faClasses(name2) {
  const parts = String(name2 || "").trim().toLowerCase().split(/\s+/).filter(Boolean).map((w) => /^fa-/.test(w) || /^fa[srb]$/.test(w) ? w : "fa-" + w);
  if (!parts.some((w) => /^fa-(solid|regular|brands)$|^fa[srb]$/.test(w))) parts.unshift("fa-solid");
  return parts.filter((w) => /^[a-z0-9-]+$/.test(w)).join(" ");
}
function faGlyph(name2, color) {
  const cls = faClasses(name2);
  const key2 = cls + "|" + color;
  if (faCache.has(key2)) return faCache.get(key2);
  faCache.set(key2, null);
  (async () => {
    let url = "";
    try {
      const i = document.createElement("i");
      i.className = cls;
      i.style.cssText = "position:absolute;left:-9999px;top:0";
      document.body.appendChild(i);
      const before = getComputedStyle(i, "::before");
      const glyph = (before.content || "").replace(/^["']|["']$/g, "");
      const family = before.fontFamily, weight = before.fontWeight || "900";
      i.remove();
      if (glyph && glyph !== "none" && glyph !== "normal") {
        await document.fonts.load(`${weight} 96px ${family}`, glyph);
        const c = document.createElement("canvas");
        c.width = c.height = 128;
        const g = c.getContext("2d");
        g.font = `${weight} 96px ${family}`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        const m = g.measureText(glyph);
        const y = 64 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
        g.fillStyle = color;
        g.fillText(glyph, 64, y);
        url = c.toDataURL("image/png");
      }
    } catch (err) {
      console.warn("[Yggdrasil] could not draw icon", name2, err);
    }
    faCache.set(key2, url);
    for (const fn of glyphListeners) fn();
  })();
  return null;
}
function sealMark(kind, hi, lo, letter, fa) {
  const ink = `fill="${lo}" fill-opacity=".8"`;
  const line = `fill="none" stroke="${lo}" stroke-opacity=".82" stroke-linecap="round" stroke-linejoin="round"`;
  switch (kind) {
    case "crown":
      return `<g transform="translate(19.2 20.2) scale(.8)" ${ink}>${crownPaths()}</g>`;
    case "star":
      return `<path d="${STAR_PATH}" ${ink}/><circle cx="32" cy="32" r="4" fill="${hi}" fill-opacity=".5"/>`;
    case "hammer":
      return `<g ${ink}><path d="M19 19h26l-2.500 5.500L45 30H19l2.500-5.500z"/><path d="M29.600 30h4.800v13h-4.800z"/><circle cx="32" cy="45.500" r="2.800"/></g>`;
    case "valknut":
      return `<g ${line} stroke-width="2.200"><path d="M32 18l8 13.500H24z"/><path d="M27.500 25.500l8 13.500h-16z"/><path d="M36.500 25.500l8 13.500h-16z"/></g>`;
    case "rune":
      return `<g ${line} stroke-width="3.600"><path d="M32 18v28M32 32L22.500 20M32 32l9.500-12"/></g>`;
    case "letter": {
      const ch = esc2(String(letter || "").trim().slice(0, 2) || "A");
      return `<text x="32" y="40.500" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${ch.length > 1 ? 18 : 23}" font-weight="700" ${ink}>${ch}</text>`;
    }
    case "fa": {
      const png = faGlyph(fa || "dragon", lo);
      return png ? `<image href="${png}" x="20" y="20" width="24" height="24" opacity=".85"/>` : "";
    }
    default:
      return "";
  }
}
function sealUrl(kind, wax, letter, fa) {
  const hi = shade(wax, 0.32), lo = shade(wax, -0.5), mid = shade(wax, -0.2);
  const blob = "M32 3c6 0 9 4 15 5s10 6 9 13 5 9 3 16-6 9-8 14-8 7-14 7-9 4-15 0-9-5-12-11-8-8-6-15 3-9 4-15 8-9 13-11 7-3 11-3z";
  const mark3 = sealMark(kind, hi, lo, letter, fa);
  return svgUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="g" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="${hi}"/><stop offset=".5" stop-color="${wax}"/><stop offset="1" stop-color="${lo}"/></radialGradient></defs><path d="${blob}" fill="url(#g)"/><path d="${blob}" fill="none" stroke="${mid}" stroke-width="1.6" stroke-opacity=".7" transform="translate(32 32) scale(.8) translate(-32 -32)"/><circle cx="32" cy="32" r="19.500" fill="none" stroke="${lo}" stroke-opacity=".55" stroke-width="2"/>` + mark3 + `</svg>`
  );
}
function cornerSvg(c, rot) {
  return svgUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><g transform="rotate(${rot} 24 24)"><g fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round"><path d="M3 33V3h30" stroke-width="1.8"/><path d="M8 24V8h16" stroke-width="1"/><path d="M33 3c5 0 7.500 3.500 5.500 6.500-1.700 2.500-5.500 1.500-4.800-1.200" stroke-width="1.4"/><path d="M3 33c0 5 3.500 7.500 6.500 5.500 2.500-1.700 1.500-5.500-1.200-4.800" stroke-width="1.4"/><path d="M8 8l6.500 6.500" stroke-width="1.2"/><path d="M24 8c3 0 4 3 2 4.500M8 24c0 3 3 4 4.500 2" stroke-width="1"/></g><g fill="${c}"><circle cx="3" cy="3" r="2.600"/><path d="M17 13.500l3.500 3.500-3.500 3.500-3.500-3.500z"/><circle cx="33" cy="3" r="1.300"/><circle cx="3" cy="33" r="1.300"/></g></g></svg>`
  );
}
var corners = (c) => [0, 90, 180, 270].map((r) => cornerSvg(c, r));
function dividerSvg(c) {
  return svgUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 16"><g fill="none" stroke="${c}" stroke-linecap="round"><path d="M46 8c6 0 8-5 13-5M94 8c-6 0-8-5-13-5" stroke-width="1.2"/><path d="M46 8c6 0 8 5 13 5M94 8c-6 0-8 5-13 5" stroke-width="1.2"/></g><g fill="${c}"><path d="M70 1l7 7-7 7-7-7z"/><circle cx="56" cy="8" r="1.800"/><circle cx="84" cy="8" r="1.800"/><circle cx="40" cy="8" r="1.200"/><circle cx="100" cy="8" r="1.200"/></g></svg>`
  );
}
function fleuronSvg(c) {
  return svgUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><g fill="${c}"><path d="M10 2l3.200 8L10 18l-3.200-8z"/><path d="M2 10l8-2.400 8 2.400-8 2.400z" fill-opacity=".75"/><circle cx="10" cy="10" r="1.600" fill-opacity=".5"/></g></svg>`
  );
}

// ../ygg/src/theme/text.js
var MES = "html.lrt-on #chat .mes .mes_text";
var cssString = (t) => '"' + [...t].map((ch) => {
  const c = ch.codePointAt(0);
  return c < 32 || c > 126 || ch === '"' || ch === "\\" ? `\\${c.toString(16)} ` : ch;
}).join("") + '"';
var glyphCache = /* @__PURE__ */ new Map();
function glyphFor(input) {
  const raw = String(input ?? "").trim().slice(0, 40);
  if (!raw) return { content: '"✦"', font: "" };
  if (glyphCache.has(raw)) return glyphCache.get(raw);
  let out = { content: cssString(raw.slice(0, 6)), font: "" };
  if (/^[a-z0-9 -]+$/i.test(raw) && raw.length > 1) {
    const i = document.createElement("i");
    i.className = faClasses(raw);
    i.style.cssText = "position:absolute;left:-9999px;top:0";
    document.body.appendChild(i);
    const b = getComputedStyle(i, "::before");
    const ch = (b.content || "").replace(/^["']|["']$/g, "");
    if (ch && ch !== "none" && ch !== "normal") {
      const fam2 = String(b.fontFamily || "").replace(/[^\w\s,"'-]/g, "");
      out = { content: cssString(ch), font: `font-family: ${fam2} !important; font-weight: ${b.fontWeight || 900} !important;` };
    }
    i.remove();
  }
  glyphCache.set(raw, out);
  return out;
}
var BREAK_SHAPES = { line: { line: "solid" }, double: { line: "double" }, fade: { line: "solid", fade: true }, ornament: { line: "solid", orn: "one" }, glyphs: { line: "none", orn: "three" }, space: { line: "none", orn: "none" } };
function breakCss(p, drawing = "") {
  const b = p.breaks || {};
  if (b.style === "values") return dividerCss(b, `${MES} hr`, "var(--lrt-break-look)");
  return placeCss(b, drawing) + "\n" + (drawing ? overDrawingCss(b, drawing) : "");
}
var BREAK_ALIGNS = [["left", "Left"], ["center", "Centre"], ["right", "Right"]];
var sides = (a) => a === "left" ? ["0", "auto"] : a === "right" ? ["auto", "0"] : ["auto", "auto"];
function placeCss(b, id) {
  const page4 = id === "journal" ? ":not(.lrt-pc-text-journal)" : "";
  const HR = `html.lrt-on${page4}:not(#lrtx):not(#lrty):not(#lrtz) :is(.mes_text, .mes_reasoning) hr`;
  const [l, r] = sides(b.align);
  const w = Number(b.dWidth) || 0;
  return `${HR} { margin-left: ${l} !important; margin-right: ${r} !important; text-align: ${b.align === "left" || b.align === "right" ? b.align : "center"} !important;${w ? ` width: ${num(w, 10, 100, 100)}% !important; max-width: 100% !important;` : ""} }`;
}
var DRAWING_COLOUR = {
  comic: (c) => `--ht-ink: ${c} !important;`,
  typewriter: (c) => `color: ${c} !important;`,
  aphelion: (c) => `--aph-holo-beam: linear-gradient(90deg, transparent, ${c} 50%, transparent) !important; --aph-holo-glow: color-mix(in srgb, ${c} 30%, transparent) !important;`,
  cyberdeck: (c) => `--deck-primary: ${c} !important; --deck-edge-voice: ${c} !important;`,
  journal: (c) => `--journal-primary-ink: ${c} !important;`
};
var DRAWING_FIXED_SIZE = ["journal"];
var drawingTakesColour = (id) => !!DRAWING_COLOUR[id];
var drawingTakesSize = (id) => !DRAWING_FIXED_SIZE.includes(id);
function overDrawingCss(b, id) {
  const HR = "html.lrt-on:not(#lrtx):not(#lrty):not(#lrtz) :is(.mes_text, .mes_reasoning) hr";
  const d = [];
  const sp = Number(b.dSpace) || 0, c = okColor(b.dColor);
  if (drawingTakesSize(id) && sp) d.push(`margin-top: ${num(sp, 0.2, 4, 1)}em !important; margin-bottom: ${num(sp, 0.2, 4, 1)}em !important;`);
  if (c && DRAWING_COLOUR[id]) d.push(DRAWING_COLOUR[id](c));
  return d.length ? `${HR} { ${d.join(" ")} }` : "";
}
function dividerCss(b, hr, fallback) {
  const c = okColor(b.color) || fallback;
  const w = num(b.width, 10, 100, 60), sp = num(b.space, 0, 4, 1.4), t = num(b.thick, 1, 6, 1), sz = num(b.size, 0.6, 3, 1);
  const line = ["solid", "double", "dashed", "dotted", "steps", "ticks", "taper"].includes(b.line) ? b.line : "none";
  const orn2 = ["one", "three", "dots"].includes(b.orn) ? b.orn : "none";
  const g = glyphFor(b.glyph);
  const lineH = line === "double" ? t * 2 + 3 : line === "steps" ? t * 3 + 6 : line === "ticks" ? t + 6 : line === "taper" ? t + 2 : t;
  const tall = orn2 !== "none" ? `max(${lineH}px, ${sz * 1.2}em)` : `${lineH}px`;
  const out = [
    `${hr} { display: block !important; position: relative !important; overflow: visible !important; box-sizing: border-box !important; width: ${w}% !important; height: ${line === "none" && orn2 === "none" ? "0" : tall} !important; margin: ${line === "none" && orn2 === "none" ? sp * 1.5 : sp}em ${sides(b.align)[1]} ${line === "none" && orn2 === "none" ? sp * 1.5 : sp}em ${sides(b.align)[0]} !important; padding: 0 !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; opacity: 1 !important; color: ${c} !important; background: none !important; }`,
    `${hr}::before, ${hr}::after { content: none !important; }`
  ];
  if (line !== "none") {
    const seg = { solid: c, dashed: `repeating-linear-gradient(90deg, ${c} 0 ${t * 4}px, transparent ${t * 4}px ${t * 7}px)`, dotted: `repeating-linear-gradient(90deg, ${c} 0 ${t}px, transparent ${t}px ${t * 3}px)` };
    const L2 = (pos, wd, h = t) => `linear-gradient(${c}, ${c}) ${pos} / ${wd} ${h}px no-repeat`;
    const fill = line === "double" ? `${L2("top", "100%")}, ${L2("bottom", "100%")}` : line === "steps" ? `${L2("center top", "100%")}, ${L2("center", "66%")}, ${L2("center bottom", "33%")}` : line === "ticks" ? `${L2("center", "100%")}, ${L2("left center", "16px", t + 4)}, ${L2("right center", "16px", t + 4)}, repeating-linear-gradient(90deg, ${c} 0 1px, transparent 1px 12px) center / 100% ${t + 6}px no-repeat` : line === "taper" ? `linear-gradient(90deg, transparent, ${c} 50%, transparent) center / 100% ${t}px no-repeat, linear-gradient(90deg, transparent 20%, ${c} 50%, transparent 80%) center / 100% ${t + 2}px no-repeat` : line === "solid" ? c : seg[line];
    const masks = [];
    if (b.fade) masks.push("linear-gradient(90deg, transparent, #000 25%, #000 75%, transparent)");
    if (orn2 !== "none") {
      const gap = orn2 === "three" ? sz * 3.2 + 0.6 : orn2 === "dots" ? sz * 2.1 + 0.5 : sz * 0.9 + 0.5;
      masks.push(`linear-gradient(90deg, #000 calc(50% - ${gap}em), transparent calc(50% - ${gap}em), transparent calc(50% + ${gap}em), #000 calc(50% + ${gap}em))`);
    }
    const mask = masks.length ? `-webkit-mask: ${masks.join(", ")}; mask: ${masks.join(", ")}; ${masks.length > 1 ? "-webkit-mask-composite: source-in; mask-composite: intersect;" : ""}` : "";
    out.push(`${hr}::before { content: "" !important; display: block !important; opacity: 1 !important; position: absolute !important; left: 0 !important; right: 0 !important; top: 50% !important; height: ${lineH}px !important; transform: translateY(-50%) !important; background: ${fill} !important; ${mask} }`);
  }
  if (orn2 !== "none") {
    const content = orn2 === "three" ? g.content.replace(/^"(.*)"$/, '"$1   $1   $1"') : orn2 === "dots" ? g.content.replace(/^"(.*)"$/, '"·  ·  $1  ·  ·"') : g.content;
    out.push(`${hr}::after { content: ${content} !important; display: block !important; position: absolute !important; left: 50% !important; top: 50% !important; transform: translate(-50%, -52%) !important; ${g.font} font-size: ${sz}em !important; line-height: 1 !important; white-space: pre !important; color: ${c} !important; ${orn2 === "three" ? "letter-spacing: .15em !important;" : ""} }`);
  }
  return out.join("\n");
}
var THOUGHT_SEL = {
  code: `${MES} :not(pre) > code`,
  strong: `${MES} strong`,
  del: `${MES} :is(del, s)`
};
var mark = (kind, colour7) => {
  if (kind === "tint") return `background: color-mix(in srgb, ${colour7} 14%, transparent) !important; border-radius: 3px !important; padding: 0 .15em !important; -webkit-box-decoration-break: clone; box-decoration-break: clone;`;
  if (kind === "underline") return `text-decoration: underline 1px color-mix(in srgb, ${colour7} 55%, transparent) !important; text-underline-offset: .22em !important;`;
  if (kind === "pill") return `background: color-mix(in srgb, ${colour7} 16%, transparent) !important; border-radius: 999px !important; padding: .05em .5em !important; -webkit-box-decoration-break: clone; box-decoration-break: clone;`;
  return "";
};
function speechCss(p) {
  const s = p.speech || {};
  if (!s.on) return "";
  const out = [];
  const qColour = "var(--SmartThemeQuoteColor)";
  out.push(`${MES} q { font-weight: ${s.qBold ? 700 : "inherit"} !important; font-style: ${s.qItalic ? "italic" : "inherit"} !important; ${mark(s.qMark, qColour)} }`);
  out.push(`${MES} :is(em, i):not(q *) { font-style: ${s.aItalic ? "italic" : "normal"} !important; ${s.aDim ? "opacity: .8;" : ""} }`);
  const sel2 = THOUGHT_SEL[s.tSource];
  if (sel2) {
    const tc = okColor(s.tColor);
    const tColour = tc || "var(--lrt-em, currentColor)";
    out.push(`${sel2} { font-family: inherit !important; font-size: inherit !important; font-weight: inherit !important; font-style: ${s.tItalic ? "italic" : "normal"} !important; text-decoration: none !important; color: ${tc || "inherit"} !important; background: none !important; border: 0 !important; padding: 0 !important; ${mark(s.tMark, tColour)} }`);
  }
  return out.join("\n");
}

// ../ygg/src/settings/ctl.js
var OWN13 = ["own", "Style's own"];
var CTL_DEFAULTS = {
  fill: "own",
  bFill: "own",
  border: "own",
  thick: 1,
  color: "strong",
  hex: "",
  corners: "own",
  shadow: "own",
  ink: "own",
  font: "own",
  bCase: "own",
  hover: "own",
  focus: "own",
  ticks: "own",
  bShape: "own"
};
var CTL_FILLS = [OWN13, ["none", "None"], ["surface", "Surface"], ["surface2", "Raised"], ["surface3", "Raised more"], ["deep", "Deep"]];
var CTL_BORDERS = [OWN13, ["none", "None"], ["line", "A line"]];
var CTL_COLORS = [["faint", "Faint line"], ["strong", "Line"], ["accentline", "Soft accent"], ["accent", "Accent"], ["text", "Text"], ["custom", "Your own"]];
var CTL_CORNERS = [OWN13, ["square", "Square"], ["small", "Slightly round"], ["theme", "The theme's rounding"], ["pill", "Fully round"]];
var CTL_SHADOWS = [OWN13, ["none", "None"], ["inset", "Pressed in"], ["hard", "Hard offset"]];
var CTL_INKS = [OWN13, ["text", "Text"], ["accent", "Accent"]];
var CTL_FONTS = [OWN13, ["ui", "Interface"], ["mono", "Mono"]];
var CTL_CASES = [OWN13, ["none", "As written"], ["caps", "Capitals"], ["bold", "Bold"]];
var CTL_BSHAPES = [OWN13, ["plaque", "Plaque"], ["slant", "Slanted"], ["pixel", "Pixel"]];
var CTL_HOVERS = [OWN13, ["soft", "A soft tint"], ["accent", "Accent outline and text"], ["fill", "Filled with the accent"], ["press", "Pressed down when clicked"]];
var CTL_FOCUS = [OWN13, ["ring", "Accent line and ring"], ["glow", "Accent line and glow"]];
var CTL_TICKS = [OWN13, ["accent", "Accent"], ["text", "Text"]];
var SCR_DEFAULTS = { show: "own", width: "own", color: "own", hex: "", track: "own", corners: "own" };
var SCR_SHOWS = [OWN13, ["shown", "Shown"], ["hidden", "Hidden"]];
var SCR_WIDTHS = [OWN13, ["thin", "Thin"], ["medium", "Medium"], ["thick", "Thick"]];
var SCR_COLORS = [OWN13, ["line", "Line"], ["accentline", "Soft accent"], ["accent", "Accent"], ["custom", "Your own"]];
var SCR_TRACKS = [OWN13, ["clear", "Clear"], ["filled", "Filled"]];
var SCR_CORNERS = [OWN13, ["round", "Round"], ["square", "Square"]];
var TYP_DEFAULTS = { shape: "own", color: "own", font: "own", type: "own", size: "own", cursor: "own" };
var TYP_SHAPES = [OWN13, ["bare", "Just the words"], ["pill", "A small pill"]];
var TYP_COLORS = [OWN13, ["faint", "Faint"], ["muted", "Muted"], ["text", "Text"], ["accent", "Accent"]];
var TYP_FONTS = [OWN13, ["ui", "Interface"], ["mono", "Mono"]];
var TYP_TYPES = [OWN13, ["none", "As written"], ["italic", "Italic"], ["caps", "Spaced capitals"]];
var TYP_SIZES = [OWN13, ["normal", "Normal"], ["small", "Small"], ["smaller", "Smaller"]];
var TYP_CURSORS = [OWN13, ["none", "None"], ["blink", "A blinking _"]];
var OLD_CTL = {
  plain: { fill: "none", bFill: "none", border: "line", thick: 1, color: "strong", corners: "small", shadow: "none", font: "ui", hover: "soft" },
  matched: { fill: "surface2", bFill: "surface3", border: "line", thick: 1, color: "faint", corners: "theme", shadow: "inset", ink: "text", hover: "accent", focus: "ring", ticks: "accent" },
  terminal: { fill: "deep", bFill: "none", border: "line", thick: 1, color: "accentline", corners: "square", shadow: "none", ink: "accent", font: "mono", bCase: "caps", hover: "fill", focus: "glow", ticks: "accent" },
  inked: { fill: "surface", bFill: "surface2", border: "line", thick: 2, color: "text", corners: "square", shadow: "hard", bCase: "bold", hover: "press", ticks: "text" }
};
var OLD_SCR = {
  thin: { show: "shown", width: "thin", color: "line", track: "clear", corners: "round" },
  accent: { show: "shown", width: "medium", color: "accentline", track: "clear", corners: "round" },
  block: { show: "shown", width: "thick", color: "accent", track: "filled", corners: "square" },
  hidden: { show: "hidden" }
};
var OLD_TYP = {
  quiet: { shape: "bare", color: "faint", type: "italic", size: "small" },
  pill: { shape: "pill", color: "muted" },
  terminal: { shape: "bare", color: "accent", font: "mono", type: "caps", size: "smaller", cursor: "blink" }
};
function migrateCtl(p) {
  const f = p.iface ??= {}, g = p.glass ??= {};
  p.ctl = { ...CTL_DEFAULTS, ...p.ctl || {}, ...OLD_CTL[f.controls] || {} };
  p.scr = { ...SCR_DEFAULTS, ...p.scr || {}, ...OLD_SCR[f.scroll] || {} };
  p.typ = { ...TYP_DEFAULTS, ...p.typ || {}, ...OLD_TYP[f.typing] || {} };
  if (String(g.scrollColor || "").trim()) {
    p.scr.color = "custom";
    p.scr.hex = String(g.scrollColor).trim();
  }
  delete f.controls;
  delete f.scroll;
  delete f.typing;
  delete g.scrollColor;
  return p;
}

// ../ygg/src/settings/swc.js
var OWN14 = ["own", "Style's own"];
var PAD_DEFAULT = { mode: "own", t: 0, r: 0, b: 0, l: 0, link: true };
var SWC_DEFAULTS = {
  // the layout
  layout: "own",
  side: "right",
  gap: 4,
  // the arrows
  aShape: "own",
  aFill: "own",
  aSet: "fa",
  aLeft: "chevron-left",
  aRight: "chevron-right",
  aMirror: true,
  aFillHex: "",
  aBorder: "own",
  aBorderHex: "",
  aInk: "own",
  aInkHex: "",
  aSize: 0,
  aGlyph: "own",
  aPad: { ...PAD_DEFAULT },
  // the number
  shape: "own",
  fill: "own",
  fillHex: "",
  border: "own",
  borderHex: "",
  ink: "own",
  inkHex: "",
  font: "own",
  size: 0,
  bold: "own",
  pad: { ...PAD_DEFAULT },
  format: "own",
  // 3.85.3: room round the whole row (arrows and number together), from the box's edges
  rowPad: { ...PAD_DEFAULT }
};
var SWC_LAYOUTS = [OWN14, ["around", "‹ 2/5 ›"], ["after", "‹ › 2/5"], ["before", "2/5 ‹ ›"], ["numtop", "2/5 over ‹ ›"], ["numbottom", "‹ › over 2/5"]];
var SWC_SIDES = [["left", "Left"], ["center", "Centre"], ["right", "Right"]];
var SWC_ASHAPES = [OWN14, ["plain", "Plain"], ["square", "Square"], ["rounded", "Rounded"], ["round", "Round"], ["plaque", "Plaque"], ["slant", "Slanted"], ["pixel", "Pixel"]];
var SWC_GLYPHS = [OWN14, ["chevron", "❯"], ["angle", "›"], ["caret", "▸"], ["arrow", "→"], ["custom", "Your own"]];
var SWC_SHAPES = [OWN14, ["plain", "Plain"], ["pill", "Pill"], ["box", "Box"], ["soft", "Rounded"], ["round", "Badge"], ["under", "Underline"], ["plaque", "Plaque"], ["slant", "Slanted"], ["pixel", "Pixel"]];
var SWC_FILLS = [OWN14, ["none", "None"], ["tint", "Tint"], ["surface", "Surface"], ["accent", "Accent"], ["custom", "Your own"]];
var SWC_BORDERS = [OWN14, ["none", "None"], ["line", "Line"], ["accent", "Accent"], ["custom", "Your own"]];
var SWC_INKS = [OWN14, ["muted", "Muted"], ["text", "Text"], ["accent", "Accent"], ["custom", "Your own"]];
var SWC_FONTS = [OWN14, ["ui", "Interface"], ["chat", "Chat"], ["head", "Heading"], ["mono", "Mono"]];
var SWC_BOLDS = [OWN14, ["normal", "Regular"], ["bold", "Bold"]];
var SWC_FORMATS = [OWN14, ["slash", "2/5"], ["spaced", "2 / 5"], ["of", "2 of 5"], ["current", "2"], ["word", "Reply 2 of 5"]];
function migrateSwc(p) {
  const old = p.swc || {};
  p.swc = { ...SWC_DEFAULTS, ...old };
  if (!old.pad && (Number(old.padX) || Number(old.padY))) {
    const x = Number(old.padX) || 0, y = Number(old.padY) || 0;
    p.swc.pad = { mode: "set", t: y, r: x, b: y, l: x, link: x === y };
  }
  delete p.swc.padX;
  delete p.swc.padY;
  p.swc.pad = { ...PAD_DEFAULT, ...p.swc.pad || {} };
  p.swc.aPad = { ...PAD_DEFAULT, ...p.swc.aPad || {} };
  p.swc.rowPad = { ...PAD_DEFAULT, ...p.swc.rowPad || {} };
  return p;
}

// ../ygg/src/settings/pcard.js
var PCARD_DEFAULTS = {
  on: false,
  width: 230,
  // the portrait's width on computers (px)
  fade: 42,
  // where the dark band starts, from the top of the picture (%)
  art: true,
  // the full-size picture instead of the avatar thumbnail
  actions: "side",
  // side, bar (attached under the box), between (in the gap under the message), st (SillyTavern's own)
  swipes: "numbers",
  // numbers (1 2 3 …, paged past 5), st (SillyTavern's own arrows)
  latest: true,
  // the newest message gets an accent ring
  travel: true,
  // 3.64.2: the picture (with its name and details) travels down long replies
  shape: "2:3",
  // 3.64.3: the picture's shape: 3:4, 2:3 or 9:16 (width : height)
  phone: "flat",
  // flat (small picture, the name line), card (the card, narrower)
  lore: false,
  // Lore used chips (any layout)
  loreAlways: "fold",
  // always-on entries: fold (one "+N always on" chip), show, hide
  loreMax: 6,
  // 3.63.1: chips shown before "+N more" (0: all)
  loreWhy: "chip",
  // 3.65.0: the keyword that brought an entry in (Lorekeeper 2.5.0): chip, tip (on hover), off
  loreGroup: "none",
  // 3.65.0: none (prompt order), book (grouped under each lorebook's name)
  loreHide: [],
  // 3.65.0: lorebooks whose entries aren't shown as chips
  loreClick: "card"
  // 3.68.0: a chip opens a card about its entry (card), or the entry in Lorekeeper (open)
};
var PCARD_ACTIONS = [["side", "A column on the right"], ["bar", "A bar under the box"], ["between", "A bar between messages"], ["st", "SillyTavern's own"]];
var PCARD_SHAPES = [["3:4", "3:4, shorter"], ["2:3", "2:3"], ["9:16", "9:16, taller"]];
var PCARD_SHAPE_K = { "3:4": 4 / 3, "2:3": 1.5, "9:16": 16 / 9 };
var PCARD_SWIPES = [["numbers", "Numbers (1 2 3 …)"], ["st", "SillyTavern's arrows"]];
var PCARD_PHONES = [["flat", "Flat: small picture, name line"], ["card", "The card, narrower"]];
var LORE_WHY = [["chip", "On the chip"], ["tip", "On hover only"], ["off", "Not shown"]];
var LORE_CLICK = [["card", "A card about the entry"], ["open", "Lorekeeper"]];
var LORE_GROUP = [["none", "In prompt order"], ["book", "Grouped by lorebook"]];
var LORE_ALWAYS = [["fold", 'One chip: "+N always on"'], ["show", "A chip each"], ["hide", "Left out"]];
var LORE_KEYS = ["lore", "loreAlways", "loreMax", "loreWhy", "loreGroup", "loreHide", "loreClick"];
function migrateLore(s) {
  if (s.ui.lore) return;
  const themes = Object.values(s.profiles || {});
  const from = [s.profiles?.[s.active], ...themes].find((t) => t?.pcard?.lore) || s.profiles?.[s.active] || {};
  const lore = {};
  for (const k of LORE_KEYS) lore[k] = structuredClone(from.pcard?.[k] ?? PCARD_DEFAULTS[k]);
  if (!Array.isArray(lore.loreHide)) lore.loreHide = [];
  s.ui.lore = lore;
}
function migratePcard(p, loreOn = false) {
  p.pcard = { ...PCARD_DEFAULTS, ...p.pcard || {} };
  if (typeof p.pcard.loreShow !== "boolean") p.pcard.loreShow = !!loreOn;
  if (!Array.isArray(p.pcard.loreHide)) p.pcard.loreHide = [];
  return p;
}

// ../ygg/src/settings/store.js
var isFamilyAvatar = (d) => isFamily("avatar", d);
function migrate353(p, layout2) {
  if (!p || p.v353frame) return p;
  p.v353frame = true;
  p.chat ??= {};
  const old = Number(layout2?.avatarSize);
  if (old && old !== 48 && ["picture", "letter"].includes(p.chat.avatar) && !(Number(p.chat.avPx) >= 16)) p.chat.avPx = old;
  const d = p.pieces?.avatar;
  if (d && !["look", "ygg", "none"].includes(d) && p.chat.avatar !== "own" && isFamilyAvatar(d)) p.chat.shape = "own";
  return p;
}
var avatarFor = (c) => c.avatar || "picture";
var OLD_TALL_RADIUS = { asgard: 0, moonlit: 14, tavern: 12, halcyon: 4, glass: 16, ink: 4 };
var FAMILIES = {
  gilded: { ids: ["emerald", "gilded", "frost"], name: "Gilded", old: ["Emerald Scroll", "Gilded Throne", "Frost and Silver", "Frost and Gold"] },
  halcyon: { ids: ["halcyon", "halcyonIce", "halcyonGraphite"], name: "Holographic", old: ["Halcyon: Arc Blue", "Halcyon: Ice Cyan", "Halcyon: Graphite", "Halcyon"] },
  glass: { ids: ["glass", "glassRose", "glassSmoke"], name: "Glass", old: ["Glass: Clear", "Glass: Rose Quartz", "Glass: Smoke"] },
  ink: { ids: ["ink", "inkSepia", "inkNight"], name: "Ink", old: ["Ink: Paper", "Ink: Sepia", "Ink: Night"] }
};
var lc = (v) => String(v ?? "").toLowerCase();
function keepPieces(s, id, p) {
  const pal2 = BUILTIN_PALETTES[p.palette] || s.palettes[p.palette];
  const want = pal2 ? completePalette(pal2.colors) : null;
  if (p.colors && (!want || PALETTE_KEYS.some((k) => lc(p.colors[k]) !== lc(want[k])))) {
    s.palettes["v38-" + id] = { name: `${p.name} colours`.slice(0, 40), colors: structuredClone(p.colors) };
  }
  const set2 = BUILTIN_FONT_SETS[p.fontSet] || s.fontSets[p.fontSet];
  if (p.urls && (!set2 || FONT_SET_KEYS.some((k) => (p.urls[k] || "") !== (set2[k] || "")))) {
    s.fontSets["v38-" + id] = { name: `${p.name} fonts`.slice(0, 40), ...Object.fromEntries(FONT_SET_KEYS.map((k) => [k, p.urls[k] || ""])) };
  }
}
function migrate38(s) {
  s.palettes ??= {};
  s.fontSets ??= {};
  for (const [keep, fam2] of Object.entries(FAMILIES)) {
    const present = fam2.ids.filter((id) => s.profiles[id]?.builtin);
    if (!present.length) continue;
    const from = present.includes(s.active) ? s.active : present[0];
    const t = s.profiles[from];
    for (const id of present) {
      if (id === from) continue;
      keepPieces(s, id, s.profiles[id]);
      delete s.profiles[id];
    }
    if (from !== keep) {
      delete s.profiles[from];
      s.profiles[keep] = t;
    }
    if (fam2.ids.includes(s.active)) s.active = keep;
    if (fam2.old.includes(t.name)) t.name = fam2.name;
  }
  const order = [...BUILTIN_IDS.filter((id) => s.profiles[id]), ...Object.keys(s.profiles).filter((id) => !BUILTIN_IDS.includes(id))];
  s.profiles = Object.fromEntries(order.map((id) => [id, s.profiles[id]]));
  s.v38 = true;
}
function migrate3221(s) {
  const shared = Number(s.layout?.avatarW) || 175;
  for (const p of Object.values(s.profiles || {})) {
    const c = p.chat;
    if (!c) continue;
    if (!Number(c.portraitW)) c.portraitW = c.avatar === "tall" ? Number(c.rippleW) || 160 : shared;
    if (c.avatar !== "tall") continue;
    c.avatar = "portrait";
    c.portraitArt = true;
    if (!c.avCorners || c.avCorners === "look") {
      const r = Number(c.avRadius ?? 12);
      c.avCorners = r <= 2 ? "look" : r <= 9 ? "soft" : r <= 20 ? "round" : "pill";
    }
  }
  s.v3221 = true;
}
function migrate321(s) {
  for (const p of Object.values(s.profiles || {})) {
    const sp = p.speech, n = p.names;
    if (sp && p.colors) {
      if (sp.on && okColor(sp.qColor)) p.colors.quote = sp.qColor;
      if (sp.on && okColor(sp.aColor)) p.colors.em = sp.aColor;
      sp.qColor = "";
      sp.aColor = "";
    }
    if (n && !n.on) {
      n.charColor = "";
      n.userColor = "";
    }
  }
  s.v321 = true;
}
function retireStarters(s) {
  const keep = new Set([s.active, s.phoneTheme].filter(Boolean));
  const gone = [];
  for (const id of BUILTIN_IDS) {
    const p = s.profiles[id];
    if (!p) continue;
    if (keep.has(id) || p.locked) {
      p.builtin = false;
      if (p.name === DEFAULT_PROFILES[id]?.name) p.name = `${p.name} (mine)`.slice(0, 40);
      continue;
    }
    delete s.profiles[id];
    if (s.locks) delete s.locks[id];
    gone.push(id);
  }
  if (gone.length) s.dropSaved = [.../* @__PURE__ */ new Set([...s.dropSaved || [], ...gone])];
  delete s.seenBuiltins;
  s.v372 = true;
}
function migrate(s) {
  s.profiles ??= structuredClone(DEFAULTS.profiles);
  s.palettes ??= {};
  s.fontSets ??= {};
  if (!s.v38) migrate38(s);
  if (!s.v321) migrate321(s);
  if (!s.v3221) migrate3221(s);
  s.tidyMenus ??= true;
  s.letters ??= {};
  s.charPieces ??= {};
  s.speakerColors ??= {};
  s.avStyles ??= {};
  s.boxStyles ??= {};
  s.nameStyles ??= {};
  s.compStyles ??= {};
  s.panStyles ??= {};
  s.barStyles ??= {};
  if (!s.v372) retireStarters(s);
  if (!Object.keys(s.profiles).length) s.profiles = structuredClone(DEFAULTS.profiles);
  if (!s.profiles[s.active]) s.active = Object.keys(s.profiles)[0];
  s.palettes ??= {};
  s.fontSets ??= {};
  if (!s.ui) {
    const cur2 = s.profiles[s.active] || {};
    s.ui = {
      ...structuredClone(UI_DEFAULTS),
      phone: { ...UI_DEFAULTS.phone, ...cur2.phone || {} },
      noAnim: !!cur2.glass?.noAnim,
      noSpinners: cur2.glass?.noSpinners !== false,
      compactWI: !!cur2.glass?.compactWI,
      favSymbol: cur2.chat?.favSymbol || "",
      favPulse: cur2.chat?.favPulse !== false
    };
  }
  const hadMotion = !!s.ui.motion;
  s.ui = { ...structuredClone(UI_DEFAULTS), ...s.ui, phone: { ...UI_DEFAULTS.phone, ...s.ui.phone || {} }, library: { ...UI_DEFAULTS.library, ...s.ui.library || {} }, icons: { ...ICON_DEFAULTS, ...UI_DEFAULTS.icons, ...s.ui.icons || {} }, splash: { ...UI_DEFAULTS.splash, ...s.ui.splash || {} } };
  migrateLore(s);
  s.ui.auto = { ...UI_DEFAULTS.auto, ...s.ui.auto || {} };
  s.ui.band = { ...UI_DEFAULTS.band, ...s.ui.band || {} };
  s.ui.wsp = { ...UI_DEFAULTS.wsp, ...s.ui.wsp || {}, per: { ...UI_DEFAULTS.wsp.per, ...s.ui.wsp?.per || {} } };
  s.ui.pins = { chats: {}, who: {}, ...s.ui.pins || {} };
  for (const k of ["motion", "phoneMotion"]) s.ui[k] = { ...structuredClone(UI_DEFAULTS[k]), ...s.ui[k], move: { ...s.ui[k].move || {} }, glow: { ...s.ui[k].glow || {} } };
  if (!hadMotion && s.profiles?.[s.active]?.fx === false) s.ui.motion.level = "still";
  if (!s.v323) {
    s.ui.phoneMotion.noBlur = true;
    s.v323 = true;
  }
  delete s.ui.panelAll;
  delete s.assign;
  for (const id of Object.keys(s.profiles)) {
    const p = s.profiles[id];
    p.look ??= "asgard";
    p.palette ??= p.builtin && BUILTIN_PALETTES[id] ? id : "";
    p.fontSet ??= LOOK_FONT_SET[p.look] || "book";
    delete p.looks;
    const base = DEFAULT_PROFILES[isModern(p.look) ? p.look : "gilded"];
    const raw = (BUILTIN_PALETTES[isModern(p.look) ? p.look : "emerald"] || BUILTIN_PALETTES[p.palette] || BUILTIN_PALETTES.emerald).colors;
    p.colors = completePalette({ ...raw, ...p.colors || {} });
    p.urls = { ...base.urls, ...p.urls || {} };
    p.vars ??= "";
    p.css ??= "";
    p.ornate ??= !isModern(p.look);
    p.bars ??= !isModern(p.look);
    p.fx ??= true;
    p.torn ??= true;
    if (p.torn === false && (!p.chat?.mesEdge || p.chat.mesEdge === "look")) {
      p.chat ??= {};
      p.chat.mesEdge = "none";
    }
    p.torn = true;
    p.seals = { ...SEAL_DEFAULTS, ...p.seals || {} };
    p.names = { ...NAME_DEFAULTS, ...p.names || {} };
    p.fonts = { ...FONT_DEFAULTS, ...p.fonts || {} };
    for (const k of ["headSize", "uiSize"]) if (typeof p.fonts[k] === "number") p.fonts[k] = p.fonts[k] === 100 ? "" : +(p.fonts[k] / 100).toFixed(2) + "em";
    p.breaks = { ...BREAK_DEFAULTS, ...p.breaks || {} };
    p.chat ??= {};
    if (THINK_PRESETS[p.chat.thinking]) {
      p.think = { ...THINK_DEFAULTS, ...THINK_PRESETS[p.chat.thinking] };
      p.chat.thinking = "values";
    }
    p.think = { ...THINK_DEFAULTS, ...p.think || {} };
    if (BREAK_SHAPES[p.breaks.style]) {
      Object.assign(p.breaks, { line: "solid", fade: false, orn: "none" }, BREAK_SHAPES[p.breaks.style]);
      p.breaks.style = "values";
    }
    p.pieces = { layout: "look", text: "look", avatar: "look", avhover: "look", mshover: "look", names: "look", avtreat: "look", around: "look", ...p.pieces || {} };
    p.speech = { ...SPEECH_DEFAULTS, ...p.speech || {} };
    p.speakers = { ...SPEAKER_DEFAULTS, ...p.speakers || {} };
    if (!p.chat?.v37) {
      const c0 = { ...p.chat || {} };
      const lay = { portrait: "portrait", cards: "picture", bubbles: "picture", hush: "none", ripple: "tall" }[c0.style];
      if (lay && (!c0.avatar || c0.avatar === "look")) c0.avatar = lay;
      if (c0.avatar === "ripple") c0.avatar = "tall";
      p.chat = { ...c0, ...finishAvatar(c0, p.look, p.ornate ?? !isModern(p.look)), v37: true };
    }
    p.chat = { ...CHAT_DEFAULTS, ...p.chat || {} };
    if (p.box && Number(p.box.padY) >= 0) {
      const x = Number(p.box.pad) || 0, y = Math.round(Number(p.box.padY));
      if (p.box.padSides?.mode !== "set") p.box.padSides = { mode: "set", t: y, r: x, b: y, l: x, link: x === y };
      p.box.padY = -1;
    }
    p.iface = { ...IFACE_DEFAULTS, ...p.iface || {} };
    if (!p.chat.v371) {
      if (p.chat.avatar === "tall") p.chat.avRadius = OLD_TALL_RADIUS[p.look] ?? 12;
      p.chat.v371 = true;
    }
    if (["echo", "whisper"].includes(p.chat.style)) {
      p.chat.art = p.chat.style;
      p.chat.style = "look";
    }
    if (p.chat.style === "ripple") {
      p.chat.avatar = "ripple";
      p.chat.style = "look";
    }
    {
      const c = p.chat;
      const lay = { portrait: ["card", "portrait"], cards: ["card", "picture"], bubbles: ["bubble", "picture"], hush: ["flat", "none"], tide: ["chatapp"], terminal: ["log"] }[c.style];
      if (lay) {
        c.style = lay[0];
        if (lay[1] && c.avatar === "look") c.avatar = lay[1];
      }
      if (c.avatar === "ripple") c.avatar = "tall";
      if (c.mesCorners && c.mesCorners !== "look" && c.cornerStyle === "look") c.cornerStyle = c.mesCorners;
      delete c.mesCorners;
      if (c.stripe === true || c.stripe === "look") c.stripe = avatarFor(c) === "portrait" ? "on" : "off";
      else if (c.stripe === false) c.stripe = "off";
      if (["look", ""].includes(c.avatar)) c.avatar = "picture";
      if (["look", ""].includes(c.shape)) c.shape = "circle";
      if (["look", ""].includes(c.avFrame)) c.avFrame = "none";
      if (!c.v33) {
        c.artHideUser = !!c.echoHideUser;
        c.artHideMobile = !!c.echoHideMobile;
        c.v33 = true;
      }
      delete c.echoHideUser;
      delete c.echoHideMobile;
    }
    p.glass = { ...GLASS_DEFAULTS, ...p.glass || {} };
    delete p.phone;
    for (const k of ["noAnim", "noSpinners", "compactWI"]) delete p.glass[k];
    for (const k of ["favSymbol", "favPulse", "icons"]) delete p.chat[k];
    migrateMeta(p);
    if (!p.v332) {
      const f = p.finish || {}, own = p.look && OWN_LOOKS.includes(p.look);
      p.pieces ??= {};
      p.breaks ??= {};
      p.iface ??= {};
      const into = {
        messages: [p.pieces, "layout"],
        names: [p.pieces, "names"],
        avatar: [p.pieces, "avatar"],
        text: [p.pieces, "text"],
        hr: [p.breaks, "style"],
        thinking: [p.chat, "thinking"],
        composer: [p.iface, "composer"],
        panels: [p.iface, "panels"]
      };
      for (const [a, [o, k]] of Object.entries(into)) if (f[a] && f[a] !== "look" && (f[a] === "none" || OWN_LOOKS.includes(f[a]))) o[k] = f[a];
      for (const k of ["layout", "names", "avatar", "text"]) if (p.pieces[k] === "ygg") p.pieces[k] = own ? "look" : "none";
      p.v332 = true;
    }
    p.finish = { chrome: p.finish?.chrome || "look" };
    if (!p.v333) {
      const c = p.chat, R5 = { square: 0, soft: 6, round: 14, pill: 24, angled: 12 }, ids2 = Object.keys(R5);
      if (ids2.includes(c.cornerStyle)) {
        const sets2 = { all: "tl tr bl br", top: "tl tr", bottom: "bl br", left: "tl bl", right: "tr br", tl: "tl", tr: "tr", bl: "bl", br: "br", tlbr: "tl br", trbl: "tr bl", notl: "tr bl br", notr: "tl bl br", nobl: "tl tr br", nobr: "tl tr bl" };
        const pick3 = (sets2[c.cornerWhich] || sets2.all).split(" "), other = ids2.includes(c.cornerOther) ? c.cornerOther : "square";
        const shape2 = (k) => pick3.includes(k) ? c.cornerStyle : other;
        const cut = ["tl", "tr", "br", "bl"].some((k) => shape2(k) === "angled");
        const px6 = (k) => cut ? shape2(k) === "angled" ? 12 : 0 : R5[shape2(k)];
        c.mesCorner = { mode: "custom", tl: px6("tl"), tr: px6("tr"), br: px6("br"), bl: px6("bl"), cut };
        c.mesCorner.link = (/* @__PURE__ */ new Set([px6("tl"), px6("tr"), px6("br"), px6("bl")])).size === 1;
      }
      const AV = { soft: 6, round: 14, pill: 26 };
      if (AV[c.avCorners]) {
        const r = AV[c.avCorners];
        c.avCorner = { mode: "custom", tl: r, tr: r, br: r, bl: r };
      } else if (c.avCorners === "messages") c.avCorner = { mode: "messages" };
      const PN = { square: 0, soft: 6, round: 14 };
      if (p.iface.corners in PN) {
        const r = PN[p.iface.corners];
        p.iface.corner = { mode: "custom", tl: r, tr: r, br: r, bl: r };
      }
      p.v333 = true;
    }
    if (!p.av) p.av = migrateAv(p);
    p.av = { ...AV_DEFAULTS, ...p.av };
    if (!p.av.from) p.av.from = p.look || "asgard";
    if (p.decorV !== 1) migrateDecor(p);
    if (p.decor?.v !== 2) migrateDecor2(p);
    if (p.names?.v !== 2 && p.names?.v !== 3) p.names = migrateNames(p);
    if (p.names.v === 2) migrateNames3(p);
    if (!p.comp) p.comp = migrateComp(p);
    if (!p.pan) p.pan = migratePan(p);
    if (!p.bar) p.bar = migrateBar(p);
    migrateCtl(p);
    migrateSwc(p);
    migrateOnbox(p);
    migratePcard(p, s.ui?.lore?.lore);
    if (!p.box) p.box = migrateBox(p);
    p.box = { ...BOX_DEFAULTS, ...p.box };
    if (!p.box.from) p.box.from = p.look || "asgard";
    p.chat.mesCorner = { ...CORNER_DEFAULT, ...p.chat.mesCorner || {} };
    p.chat.avCorner = { ...CORNER_DEFAULT, ...p.chat.avCorner || {} };
    p.iface.corner = { ...CORNER_DEFAULT, ...p.iface.corner || {} };
    const tk = p.tracker || {};
    if (!tk.top && ["ledger", "chips", "banner"].includes(tk.style)) tk.top = tk.fold = tk.cards = tk.style;
    if (tk.top && !tk.v) {
      tk.icons = tk.top === "chips";
      tk.labels = tk.top === "chips" ? !!tk.labels : true;
      tk.v = 2;
    }
    p.tracker = { ...TRACKER_DEFAULTS, ...tk };
    const g = String(p.colors.gold).toLowerCase();
    if (p.builtin && OLD_GOLDS[g]) p.colors.gold = OLD_GOLDS[g];
  }
  for (const p of Object.values(s.profiles)) migrate353(p, s.layout);
  s.locks ??= {};
  for (const id of Object.keys(s.locks)) if (!s.profiles[id]?.locked) delete s.locks[id];
  for (const [id, p] of Object.entries(s.profiles)) {
    if (p.locked && s.locks[id]?.v !== VERSION) s.locks[id] = { v: VERSION, p: structuredClone(p) };
  }
}
function migrateDecor(p) {
  if (isModern(p.look || "asgard") && !Object.values(p.finish || {}).includes("asgard") && !Object.values(p.pieces || {}).includes("asgard")) {
    p.ornate = false;
    p.bars = false;
    p.seals = { ...p.seals || {}, show: false };
  }
  p.decorV = 1;
}
function migrateDecor2(p) {
  const orn2 = p.ornate !== false;
  p.decor = { ...p.decor || {}, v: 2, fleurons: p.decor?.fleurons ?? orn2 };
  p.onbox ??= {};
  if (orn2 && (!p.onbox.orn || p.onbox.orn === "none")) p.onbox.orn = "filigree";
  p.bars = orn2 && p.bars !== false;
}
function store() {
  const { extensionSettings } = ctx();
  if (!extensionSettings[MODULE]) extensionSettings[MODULE] = structuredClone(DEFAULTS);
  const s = extensionSettings[MODULE];
  if (!s.__migrated) {
    migrate(s);
    Object.defineProperty(s, "__migrated", { value: true, enumerable: false });
    syncAllPicks(s);
  }
  if (!s.profiles[s.active]) s.active = Object.keys(s.profiles)[0];
  if (s.phoneTheme && !s.profiles[s.phoneTheme]) s.phoneTheme = "";
  return s;
}
function remigrate() {
  const s = store();
  migrate(s);
  syncAllPicks(s);
  return s;
}
function pinKeys() {
  const c = ctx();
  let chat = "";
  try {
    chat = c.getCurrentChatId?.() || "";
  } catch {
  }
  const ch = c.characterId != null && c.characterId !== "" ? c.characters?.[c.characterId] : null;
  const who = c.groupId ? "g:" + c.groupId : ch?.avatar ? "c:" + ch.avatar : "";
  return { chat, who, group: !!c.groupId, name: c.groupId ? c.groups?.find((g) => g.id === c.groupId)?.name || "this group" : ch?.name || "" };
}
var shownMemo = null;
function forgetShowing() {
  shownMemo = null;
}
function showing() {
  if (shownMemo) return shownMemo;
  shownMemo = work();
  if (typeof queueMicrotask === "function") queueMicrotask(() => {
    shownMemo = null;
  });
  else shownMemo = null;
  return shownMemo ?? work();
}
function work() {
  const s = store(), pins = s.ui?.pins, k = pinKeys();
  const has2 = (id) => !!(id && s.profiles[id]);
  if (k.chat && has2(pins?.chats?.[k.chat])) return { why: "chat", id: pins.chats[k.chat] };
  if (k.who && has2(pins?.who?.[k.who])) return { why: "who", id: pins.who[k.who] };
  if (isPhone() && has2(s.phoneTheme)) return { why: "phone", id: s.phoneTheme };
  const a = s.ui?.auto;
  if (a && a.mode !== "off") {
    const slot = isDark(a) ? "dark" : "light";
    if (has2(a[slot])) return { why: "auto", slot, id: a[slot] };
  }
  return { why: "chosen", id: s.active };
}
var darkMq = null;
function isDark(a = store().ui?.auto) {
  if (a?.mode === "system") {
    darkMq ??= typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
    return !!darkMq?.matches;
  }
  const mins = (t) => {
    const [h, m] = String(t || "").split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
  };
  const d = /* @__PURE__ */ new Date(), now = d.getHours() * 60 + d.getMinutes(), l = mins(a?.lightAt ?? "07:00"), k = mins(a?.darkAt ?? "19:00");
  return l < k ? now < l || now >= k : now >= k && now < l;
}
var effectiveId = () => showing().id;
var active = () => store().profiles[effectiveId()];
var ui = () => store().ui;
function layout() {
  const s = store();
  s.layout = { ...LAYOUT_DEFAULTS, ...s.layout || {} };
  return s.layout;
}

// ../ygg/src/settings/rename.js
import { extension_settings, extensionNames } from "../../../../../extensions.js";
import { saveSettingsDebounced } from "../../../../../../script.js";
var OLD3 = "asgardRail";
var OLD_XW = "asgardRailExpanded";
var NEW_XW = "yggdrasilExpanded";
var OLD_FOLDER = "third-party/SillyTavern-AsgardRail";
function adoptOldSettings() {
  let moved = false;
  if (!extension_settings[MODULE] && extension_settings[OLD3]) {
    extension_settings[MODULE] = structuredClone(extension_settings[OLD3]);
    moved = true;
  }
  if (!extension_settings[NEW_XW] && extension_settings[OLD_XW]) {
    extension_settings[NEW_XW] = structuredClone(extension_settings[OLD_XW]);
    moved = true;
  }
  if (moved) {
    saveSettingsDebounced();
    console.info("[Yggdrasil] settings copied from Asgard Rail");
  }
  if (!moved && extension_settings[MODULE] && !oldStillOn() && (extension_settings[OLD3] || extension_settings[OLD_XW])) {
    delete extension_settings[OLD3];
    delete extension_settings[OLD_XW];
    saveSettingsDebounced();
    console.info("[Yggdrasil] removed the old Asgard Rail settings");
  }
  return moved;
}
function oldStillOn() {
  try {
    return extensionNames.includes(OLD_FOLDER) && !(extension_settings.disabledExtensions || []).includes(OLD_FOLDER);
  } catch {
    return false;
  }
}

// ../ygg/src/features/basetheme.js
var NAME = "Yggdrasil";
var URL_ = new URL("../../theme/Yggdrasil.json", import.meta.url).href;
var baseThemeInstalled = () => !!document.querySelector(`#themes option[value="${NAME}"]`);
var baseThemeActive = () => $("#themes").val() === NAME;
async function installBaseTheme() {
  if (baseThemeInstalled()) return true;
  const { powerUserSettings, saveSettingsDebounced: saveSettingsDebounced2 } = SillyTavern.getContext();
  const before = powerUserSettings.theme;
  const input = document.getElementById("ui_preset_import_file");
  if (!input) return false;
  const text4 = await (await fetch(URL_, { cache: "no-cache" })).text();
  const file = new File([text4], `${NAME}.json`, { type: "application/json" });
  const dt = new DataTransfer();
  dt.items.add(file);
  input.files = dt.files;
  input.dispatchEvent(new Event("change", { bubbles: true }));
  for (let i = 0; i < 30 && !baseThemeInstalled(); i++) await new Promise((r) => setTimeout(r, 100));
  await new Promise((r) => setTimeout(r, 150));
  if (before && powerUserSettings.theme !== before) {
    powerUserSettings.theme = before;
    $("#themes").val(before);
    saveSettingsDebounced2();
  }
  return baseThemeInstalled();
}
async function useBaseTheme() {
  if (!await installBaseTheme()) {
    toastr.error("Could not add the Yggdrasil UI theme.", "Yggdrasil");
    return;
  }
  $("#themes").val(NAME).trigger("change");
}
async function offerBaseTheme() {
  const s = store();
  if (s.baseThemeOffered) return;
  s.baseThemeOffered = true;
  save();
  if (baseThemeInstalled()) return;
  try {
    if (await installBaseTheme()) toastr.info("Pick it in User Settings → UI Theme, or in Yggdrasil → Advanced → Base theme.", "Yggdrasil UI theme added", { timeOut: 9e3 });
  } catch (e) {
    console.warn("[Yggdrasil] base theme", e);
  }
}

// ../ygg/src/util/fresh.js
var EXT_ROOT = new URL("../../", import.meta.url).href;
var assetUrl = (path) => `${EXT_ROOT}${path}?v=${encodeURIComponent(VERSION)}`;
var TRIED = "lrt-refresh-tried";
async function checkFresh() {
  let installed = "";
  try {
    const r = await fetch(EXT_ROOT + "manifest.json", { cache: "no-store" });
    installed = r.ok ? String((await r.json()).version || "") : "";
  } catch {
    return;
  }
  if (!installed || installed === VERSION) {
    try {
      sessionStorage.removeItem(TRIED);
    } catch {
    }
    return;
  }
  console.warn(`[Yggdrasil] ${installed} is installed, but the browser is running cached scripts from ${VERSION}`);
  let tried = "";
  try {
    tried = sessionStorage.getItem(TRIED) || "";
  } catch {
  }
  const { Popup } = SillyTavern.getContext();
  if (tried === installed) {
    toastr.warning(`Yggdrasil ${installed} is installed, but this browser is still running ${VERSION}. Hard-refresh the page (Ctrl+Shift+R; on a phone, clear the site's cached files) to finish the update.`, "Yggdrasil", { timeOut: 0, extendedTimeOut: 0, closeButton: true });
    return;
  }
  const urls = new Set(performance.getEntriesByType("resource").map((e) => e.name.split("?")[0]).filter((u) => u.startsWith(EXT_ROOT)));
  urls.add(EXT_ROOT + "index.js");
  await Promise.allSettled([...urls].map((u) => fetch(u, { cache: "reload" })));
  try {
    sessionStorage.setItem(TRIED, installed);
  } catch {
  }
  const ok = await Popup.show.confirm("Yggdrasil was updated", `Version ${installed} is installed, but this page is still running ${VERSION} from the browser's cache. Reload now to finish the update?`);
  if (ok) location.reload();
}

// ../ygg/src/theme/icons.js
var ICON_SET_CHOICES = [["fa", "Font Awesome"], ["lucide", "Lucide"], ["tabler", "Tabler"], ["phosphor", "Phosphor"], ["phosphor-bold", "Phosphor Bold"], ["phosphor-duotone", "Phosphor Duotone"], ["phosphor-fill", "Phosphor Fill"]];
var SETS = ICON_SET_CHOICES.map(([id]) => id).filter((id) => id !== "fa");
var WRAP = /^(ph|ph-(fill|bold|duotone|light|thin|regular)|ti|ti-filled|lucide|fa|fa-(solid|regular|brands|light|thin|duotone|sharp)|fas|far|fab|fa-fw)$/;
var clean = (name2) => {
  let s = String(name2 || "").trim();
  const cls = s.match(/class(?:Name)?\s*=\s*["'{]+([^"'}]*)["'}]/i);
  if (cls) s = cls[1];
  else {
    const tag = s.match(/<\s*([A-Z][A-Za-z0-9]*)/);
    if (tag) s = tag[1];
  }
  if (/^[A-Z][A-Za-z0-9]*$/.test(s)) s = s.replace(/Icon$/, "").replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([A-Z])([A-Z][a-z])/g, "$1-$2");
  const toks = s.toLowerCase().split(/\s+/).filter((t) => t && !WRAP.test(t));
  return (toks.at(-1) || "").replace(/^(ph|ti|fa|lucide)-/, "").replace(/[^a-z0-9-]/g, "");
};
var probe = null;
var faCache2 = /* @__PURE__ */ new Map();
function faContent(name2) {
  const n = clean(name2);
  if (!n) return "";
  if (faCache2.has(n)) return faCache2.get(n);
  if (!probe) {
    probe = document.createElement("i");
    probe.setAttribute("aria-hidden", "true");
    probe.style.cssText = "position:absolute;left:-9999px;top:-9999px;visibility:hidden";
    document.body.append(probe);
  }
  probe.className = `fa-solid fa-${n}`;
  let c = getComputedStyle(probe, "::before").content;
  if (!c || c === "none" || c === "normal" || c === '""') {
    probe.className = `fa-regular fa-${n}`;
    c = getComputedStyle(probe, "::before").content;
  }
  const ch = c && c !== "none" && c !== "normal" && c !== '""' ? c.replace(/^"(.*)"$/, "$1") : "";
  const out = ch ? `"${[...ch].map((x) => "\\" + x.codePointAt(0).toString(16)).join("")}"` : "";
  faCache2.set(n, out);
  return out;
}
var brands = null;
function faBrand(name2) {
  if (!brands) {
    brands = /* @__PURE__ */ new Set();
    for (const sh of document.styleSheets) {
      if (!/brands/i.test(sh.href || "")) continue;
      let rules;
      try {
        rules = sh.cssRules;
      } catch {
        continue;
      }
      for (const r of rules) {
        const s = r.selectorText;
        if (s) for (const m of s.matchAll(/\.fa-([a-z0-9-]+):{1,2}before/g)) brands.add(m[1]);
      }
    }
  }
  return brands.has(clean(name2));
}
var faFont = (name2) => faBrand(name2) ? 'font-family: "Font Awesome 6 Brands" !important; font-weight: 400 !important;' : 'font-family: "Font Awesome 6 Free" !important; font-weight: 900 !important;';
var faStyle = (name2) => faBrand(name2) ? "fa-brands" : "fa-solid";
function faNames() {
  const out = /* @__PURE__ */ new Set();
  for (const sh of document.styleSheets) {
    let rules;
    try {
      rules = sh.cssRules;
    } catch {
      continue;
    }
    for (const r of rules) {
      const s = r.selectorText;
      if (!s || !s.includes(":before")) continue;
      for (const m of s.matchAll(/\.fa-([a-z0-9-]+):{1,2}before/g)) out.add(m[1]);
    }
  }
  return [...out].sort();
}
var sets = /* @__PURE__ */ new Map();
var loading = /* @__PURE__ */ new Map();
function loadSet(set2) {
  if (!SETS.includes(set2)) return Promise.resolve(null);
  if (sets.has(set2)) return Promise.resolve(sets.get(set2));
  if (loading.has(set2)) return loading.get(set2);
  const p = fetch(assetUrl(`css/icons/${set2}.css`)).then((r) => r.text()).then((text4) => {
    const map3 = /* @__PURE__ */ new Map();
    for (const m of text4.matchAll(/^html\.lrt-ic-[a-z-]+ ([^{]+)\{\s*--lrt-ic:\s*(url\("[^"]+"\))/gm)) {
      for (const n of m[1].matchAll(/\.fa-([a-z0-9-]+)/g)) map3.set(n[1], m[2]);
    }
    sets.set(set2, map3);
    window.dispatchEvent(new Event("lrt-icons-ready"));
    return map3;
  }).catch(() => {
    sets.set(set2, /* @__PURE__ */ new Map());
    return null;
  });
  loading.set(set2, p);
  return p;
}
var fulls = /* @__PURE__ */ new Map();
var fullLoading = /* @__PURE__ */ new Map();
var fullUrls = /* @__PURE__ */ new Map();
function loadFull(set2) {
  if (!SETS.includes(set2)) return Promise.resolve(null);
  if (fulls.has(set2)) return Promise.resolve(fulls.get(set2));
  if (fullLoading.has(set2)) return fullLoading.get(set2);
  const p = fetch(assetUrl(`icons/full/${set2}.json`)).then((r) => r.ok ? r.json() : null).catch(() => null).then((j) => {
    fulls.set(set2, j && typeof j === "object" ? j : null);
    window.dispatchEvent(new Event("lrt-icons-ready"));
    return fulls.get(set2);
  });
  fullLoading.set(set2, p);
  return p;
}
var svgUrl2 = (svg2) => `url("data:image/svg+xml,${encodeURIComponent(svg2).replace(/'/g, "%27").replace(/"/g, "%22")}")`;
function setIcon(set2, name2) {
  const n = clean(name2);
  const map3 = sets.get(set2);
  if (!map3) {
    loadSet(set2);
    return "";
  }
  if (!n) return "";
  const key2 = set2 + "|" + n;
  if (fullUrls.has(key2)) return fullUrls.get(key2);
  const hit = map3.get(n) || "";
  if (!fulls.has(set2)) {
    loadFull(set2);
    return hit;
  }
  const lib = fulls.get(set2) || {};
  let svg2 = lib[n];
  if (!svg2 && set2.startsWith("phosphor")) svg2 = lib[n.replace(/-(fill|bold|duotone|light|thin|regular)$/, "")];
  const u = svg2 ? svgUrl2(svg2) : hit;
  fullUrls.set(key2, u);
  return u;
}
var page = { set: null, follow: true };
function setPageIcons(set2, follow) {
  page = { set: SETS.includes(set2) ? set2 : null, follow: follow !== false };
}
var followSet = () => page.follow ? page.set : null;
function sheetHas(set2, fa) {
  const m = sets.get(set2);
  return !!(m && m.get(clean(fa)));
}
var followUrls = /* @__PURE__ */ new Map();
function followIcon(set2, fa) {
  const n = clean(fa);
  if (!n || !SETS.includes(set2)) return "";
  const map3 = sets.get(set2);
  if (!map3) {
    loadSet(set2);
    return "";
  }
  if (map3.get(n)) return map3.get(n);
  if (!fulls.has(set2)) {
    loadFull(set2);
    return "";
  }
  const key2 = set2 + "|" + n;
  if (followUrls.has(key2)) return followUrls.get(key2);
  const lib = fulls.get(set2) || {};
  const svg2 = lib[n] || lib[n.replace(/-/g, "")] || (set2 === "tabler" ? lib[n + "-filled"] : "") || "";
  const u = svg2 ? svgUrl2(svg2) : "";
  followUrls.set(key2, u);
  return u;
}
var followStage = (set2) => !SETS.includes(set2) ? 2 : sets.has(set2) ? fulls.has(set2) ? 2 : 1 : 0;
function followLoad(set2, full2 = false) {
  loadSet(set2);
  if (full2) loadFull(set2);
}
async function setNames(set2) {
  const [map3, full2] = await Promise.all([loadSet(set2), loadFull(set2)]);
  const out = new Set(map3 ? map3.keys() : []);
  for (const k of Object.keys(full2 || {})) out.add(k);
  return [...out].sort();
}
var iconName = clean;
var setLoaded = (set2) => sets.has(set2) && fulls.has(set2);
var tagFiles = /* @__PURE__ */ new Map();
var tagId = (set2) => set2 === "fa" ? "fa" : set2.startsWith("phosphor") ? "phosphor" : set2;
function setTags(set2) {
  const id = tagId(set2);
  if (!tagFiles.has(id)) tagFiles.set(id, fetch(assetUrl(`icons/full/${id}.tags.json`)).then((r) => r.ok ? r.json() : {}).catch(() => ({})));
  return tagFiles.get(id);
}
async function libraryNames(set2) {
  if (set2 === "fa") {
    const tags = await setTags("fa");
    const all2 = faNames();
    const known = all2.filter((n) => n in tags);
    return known.length > 300 ? known : all2;
  }
  const lib = await loadFull(set2);
  if (lib) return Object.keys(lib).sort();
  return [...(await loadSet(set2) || /* @__PURE__ */ new Map()).keys()].sort();
}

// ../ygg/src/theme/iconswaps.js
var S2 = "html:not(#lrtw1):not(#lrtw2):not(#lrtw3):not(#lrtw4):not(#lrtw5):not(#lrtw6)";
function swapsCss(list2) {
  const out = [];
  for (const w of Array.isArray(list2) ? list2 : []) {
    const from = iconName(w?.from), name2 = iconName(w?.name);
    if (!from || !name2) continue;
    const sel2 = `${S2} .fa-${from}::before`;
    if (!w.set || w.set === "fa") {
      const ch = faContent(name2);
      if (ch) out.push(`${sel2} { content: ${ch} !important; display: inline-block !important; width: auto !important; height: auto !important; background: none !important; -webkit-mask: none !important; mask: none !important; ${faFont(name2)} font-style: normal !important; }`);
    } else {
      const u = setIcon(w.set, name2);
      if (u) out.push(`${sel2} { content: "" !important; display: inline-block !important; width: 1em !important; height: 1em !important; vertical-align: -.125em; background: currentColor !important; -webkit-mask: ${u} center / contain no-repeat !important; mask: ${u} center / contain no-repeat !important; clip-path: none !important; }`);
    }
  }
  return out.join("\n");
}

// ../ygg/src/features/shortcuts.js
var visible = (el2) => el2 && getComputedStyle(el2).display !== "none";
var text = (el2) => (el2?.textContent || "").replace(/\s+/g, " ").trim();
var YGG_LABEL = "Customize Yggdrasil";
var GO = [
  { label: "Living World for this chat", fa: "earth-europe", ready: () => typeof window.LivingWorld?.open === "function", open: () => window.LivingWorld.open() }
];
function shortcutTargets() {
  const out = [{ kind: "ygg", label: YGG_LABEL, fa: "tree" }];
  for (const g of GO) if (g.ready()) out.push({ kind: "go", label: g.label, fa: g.fa });
  const seen = /* @__PURE__ */ new Set();
  for (const ic of document.querySelectorAll("#extensionsMenu .extensionsMenuExtensionButton")) {
    const row = ic.closest(".list-group-item") || ic.parentElement;
    const label2 = text(row);
    if (!label2 || !visible(row) || row.id === "lrt-wand" || seen.has("w" + label2)) continue;
    seen.add("w" + label2);
    const fa = [...ic.classList].find((c) => c.startsWith("fa-") && !/^fa-(solid|regular|brands|fw)$/.test(c))?.slice(3) || "";
    out.push({ kind: "wand", label: label2, fa });
  }
  for (const d of topDrawers()) {
    const label2 = settingsLabel(d);
    if (!label2 || seen.has("s" + label2)) continue;
    seen.add("s" + label2);
    out.push({ kind: "settings", label: label2, fa: "puzzle-piece" });
  }
  return out.sort((a, b) => a.kind === b.kind ? a.label.localeCompare(b.label) : 0);
}
var topDrawers = () => [...document.querySelectorAll("#extensions_settings .inline-drawer, #extensions_settings2 .inline-drawer")].filter((d) => !d.parentElement.closest(".inline-drawer"));
function settingsLabel(d) {
  const h = d.querySelector(":scope > .inline-drawer-header, :scope > .inline-drawer-toggle");
  return text(h?.querySelector("b") || h).replace(/\s*\?$/, "");
}
function findWand(label2) {
  for (const ic of document.querySelectorAll("#extensionsMenu .extensionsMenuExtensionButton")) {
    const row = ic.closest(".list-group-item") || ic.parentElement;
    if (text(row) === label2) return row;
  }
  return null;
}
function findSettings(label2) {
  return topDrawers().find((d) => settingsLabel(d) === label2) || null;
}
function run(sc) {
  if (sc.kind === "ygg") {
    closePop();
    window.dispatchEvent(new Event("lrt-toggle-ygg"));
    return;
  }
  if (sc.kind === "go") {
    const g = GO.find((x) => x.label === sc.label);
    if (!g?.ready()) return toastr.info(`"${sc.label}" can't open now. Is the extension on?`);
    closePop();
    try {
      g.open();
    } catch (err) {
      console.error("[Yggdrasil]", err);
      toastr.error(`"${sc.label}" didn't open.`);
    }
    return;
  }
  if (sc.kind === "wand") {
    const row = findWand(sc.label);
    if (!row) return toastr.info(`"${sc.label}" isn't in the wand menu now. Is the extension on?`);
    row.click();
    return;
  }
  const d = findSettings(sc.label);
  if (!d) return toastr.info(`No settings called "${sc.label}" in the Extensions panel now. Is the extension on?`);
  openPop(sc, d);
}
var pop = null;
var held = null;
function closePop() {
  if (held) {
    const { node, home, shown: shown2 } = held;
    if (home.parentNode) home.replaceWith(node);
    node.style.display = shown2;
    held = null;
  }
  pop?.classList.remove("is-open");
  document.documentElement.classList.remove("lrt-scpop-open");
}
function openPop(sc, d) {
  if (held?.label === sc.label) {
    closePop();
    return;
  }
  closePop();
  const node = d.querySelector(":scope > .inline-drawer-content");
  if (!node) return toastr.info(`"${sc.label}" has no settings to show.`);
  if (!pop) {
    pop = document.createElement("div");
    pop.id = "lrt-scpop";
    pop.setAttribute("role", "dialog");
    pop.innerHTML = '<div class="lrt-scpop-head"><span class="lrt-scpop-ic"></span><b class="lrt-scpop-title"></b><button type="button" class="lrt-scpop-full menu_button" title="Show it in the Extensions panel"><i class="fa-solid fa-up-right-from-square"></i></button><button type="button" class="lrt-scpop-x menu_button" title="Close"><i class="fa-solid fa-xmark"></i></button></div><div class="lrt-scpop-body"></div>';
    pop.querySelector(".lrt-scpop-x").addEventListener("click", closePop);
    pop.querySelector(".lrt-scpop-full").addEventListener("click", () => {
      const lab = held?.label;
      closePop();
      if (lab) inPanel(findSettings(lab));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && held) closePop();
    });
    document.body.append(pop);
  }
  const home = document.createComment("lrt-scpop");
  node.replaceWith(home);
  held = { label: sc.label, node, home, shown: node.style.display };
  node.style.display = "block";
  pop.querySelector(".lrt-scpop-title").textContent = sc.label;
  pop.querySelector(".lrt-scpop-ic").innerHTML = iconHtml(sc.set, sc.name, sc.fa || "puzzle-piece");
  const body = pop.querySelector(".lrt-scpop-body");
  body.replaceChildren(node);
  body.scrollTop = 0;
  pop.classList.add("is-open");
  document.documentElement.classList.add("lrt-scpop-open");
}
function inPanel(d) {
  if (!d) return;
  const panel = document.getElementById("rm_extensions_block");
  const toggle3 = document.querySelector("#extensions-settings-button > .drawer-toggle");
  const content = d.querySelector(":scope > .inline-drawer-content");
  if (!panel?.classList.contains("openDrawer")) toggle3?.click();
  if (!(content && visible(content))) d.querySelector(":scope > .inline-drawer-toggle, :scope > .inline-drawer-header")?.click();
  setTimeout(() => d.scrollIntoView({ block: "start", behavior: "smooth" }), 260);
}
function iconHtml(set2, name2, fallback = "puzzle-piece") {
  const own = iconName(name2), n = own || fallback;
  const masked = (u) => `<div class="drawer-icon lrt-sc-set" style="-webkit-mask: ${u.replace(/"/g, "&quot;")} center / contain no-repeat; mask: ${u.replace(/"/g, "&quot;")} center / contain no-repeat;"></div>`;
  if (own && set2 && set2 !== "fa") {
    const u = setIcon(set2, n);
    if (u) return masked(u);
  }
  const fs = !own && followSet();
  if (fs) {
    const u = followIcon(fs, n);
    if (u) return masked(u);
    if (followStage(fs) < 2) followLoad(fs, true);
  }
  return `<div class="drawer-icon lrt-sc-fa ${faStyle(faContent(n) ? n : fallback)} fa-${faContent(n) ? n : fallback}"></div>`;
}
function runShortcut(i, list2) {
  const sc = (list2 || [])[i];
  if (sc) run(sc);
}
var drawn = "";
function renderShortcuts(list2) {
  const holder = document.getElementById("top-settings-holder");
  if (!holder) return;
  const items = Array.isArray(list2) ? list2.filter((s) => s?.label) : [];
  const fs = followSet();
  const sig4 = JSON.stringify(items) + "|" + items.map((s) => s.set && s.set !== "fa" ? setIcon(s.set, s.name) ? 1 : 0 : 1).join("") + "|" + fs + (fs ? followStage(fs) : "");
  document.documentElement.classList.toggle("lrt-has-sc", items.length > 0);
  if (sig4 === drawn && holder.querySelectorAll(".lrt-shortcut").length === items.length) return;
  drawn = sig4;
  holder.querySelectorAll(".lrt-shortcut").forEach((el2) => el2.remove());
  const before = document.getElementById("lrt-quick");
  items.forEach((sc, i) => {
    const d = document.createElement("div");
    d.id = `lrt-sc-${i}`;
    d.className = "drawer lrt-shortcut" + (i === 0 ? " lrt-shortcut-first" : "") + (i === items.length - 1 ? " lrt-shortcut-last" : "");
    const title = sc.kind === "settings" ? `${sc.label} settings` : sc.kind === "ygg" ? "Yggdrasil" : sc.label;
    d.innerHTML = `<div class="drawer-toggle" title="${title.replace(/"/g, "&quot;")}">${iconHtml(sc.set, sc.name, sc.fa || "puzzle-piece")}</div>`;
    d.querySelector(".drawer-toggle").addEventListener("click", (e) => {
      e.stopPropagation();
      run(sc);
    });
    holder.insertBefore(d, before && before.parentElement === holder ? before : null);
  });
}

// ../ygg/src/features/railicons.js
var S3 = "html:not(#lrtr1):not(#lrtr2):not(#lrtr3):not(#lrtr4):not(#lrtr5):not(#lrtr6)";
var NOT_ICON = /^fa-(solid|regular|brands|fw|xs|sm|lg|xl|2xl|\dx)$/;
var slug = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
function railButtons() {
  const holder = document.getElementById("top-settings-holder");
  if (!holder) return [];
  const out = [], seen = /* @__PURE__ */ new Set();
  for (const d of holder.children) {
    if (d.classList.contains("lrt-shortcut")) continue;
    const toggle3 = d.matches(".drawer-toggle") ? d : d.querySelector(":scope > .drawer-toggle") || (d.matches(".drawer, [id]") ? d : null);
    if (!toggle3) continue;
    const icon = toggle3.querySelector(".drawer-icon") || toggle3.querySelector('i[class*="fa-"], div[class*="fa-"], span[class*="fa-"]') || toggle3.querySelector("img, svg");
    if (!icon || d.offsetParent === null && getComputedStyle(d).display === "none") continue;
    const title = toggle3.getAttribute("title") || icon.getAttribute?.("title") || d.getAttribute("title") || "";
    let key2 = d.id || toggle3.id || slug(title);
    if (!key2 || seen.has(key2)) continue;
    seen.add(key2);
    const fa = icon.classList ? [...icon.classList].find((c) => c.startsWith("fa-") && !NOT_ICON.test(c))?.slice(3) || "" : "";
    out.push({ key: key2, label: title || d.id.replace(/[-_]+/g, " ").replace(/^\w/, (c) => c.toUpperCase()), toggle: toggle3, icon, fa, picture: /^(IMG|svg)$/i.test(icon.tagName) });
  }
  return out;
}
var MARK = "@mark";
var map = {};
var SM = "html:not(#lrtm1):not(#lrtm2):not(#lrtm3):not(#lrtm4):not(#lrtm5):not(#lrtm6):where(.lrt-menu-rail) #top-settings-holder::before";
var markTimer2 = 0;
function markEmblem(again = true) {
  const w = map[MARK], name2 = iconName(w?.name);
  let el2 = document.getElementById("lrt-style-railmark");
  let css3 = "";
  if (name2) {
    if (!w.set || w.set === "fa") {
      const ch = faContent(name2);
      if (ch) css3 = `${SM} { content: ${ch} !important; ${faFont(name2)} }`;
    } else {
      const u = setIcon(w.set, name2);
      const holder = document.getElementById("top-settings-holder");
      if (u && holder) {
        el2?.remove();
        el2 = null;
        const ink = getComputedStyle(holder, "::before").color || "currentColor";
        const tinted = u.replace(/currentColor/g, encodeURIComponent(ink)).replace(/(fill|stroke)='(black|%23000000?|#000000?)'/g, `$1='${encodeURIComponent(ink)}'`);
        css3 = `${SM} { content: "" !important; background-image: ${tinted} !important; background-repeat: no-repeat !important; background-position: center !important; background-size: 18px 18px !important; }`;
      }
    }
  }
  if (!css3) {
    el2?.remove();
    return;
  }
  if (!el2) {
    el2 = document.createElement("style");
    el2.id = "lrt-style-railmark";
  }
  if (el2.textContent !== css3) el2.textContent = css3;
  if (el2 !== document.head.lastElementChild) document.head.append(el2);
  if (again) {
    clearTimeout(markTimer2);
    markTimer2 = setTimeout(() => markEmblem(false), 450);
  }
}
function emblemNow() {
  const h = document.getElementById("top-settings-holder");
  if (!h) return "";
  const c = getComputedStyle(h, "::before").content;
  return c && c !== "none" && c !== "normal" ? c.replace(/^"(.*)"$/, "$1") : "";
}
var observer = null;
var follows = /* @__PURE__ */ new Map();
function followOf(key2) {
  const f = follows.get(key2);
  return f ? f === "fa" ? { fa: true } : { url: f } : null;
}
function followCss() {
  let el2 = document.getElementById("lrt-style-railfollow");
  const out = [];
  for (const [key2, f] of follows) {
    const k = String(key2).replace(/["\\]/g, "");
    const sel2 = `${S3} #top-settings-holder [data-lrt-railfollow="${k}"]::before`;
    out.push(f === "fa" ? `${sel2} { font-size: .8em !important; }` : `${sel2} { content: "" !important; display: inline-block !important; width: 1em !important; height: 1em !important; background: currentColor !important; -webkit-mask: ${f} center / contain no-repeat !important; mask: ${f} center / contain no-repeat !important; clip-path: none !important; }`);
  }
  const css3 = out.join("\n");
  if (!css3) {
    el2?.remove();
    return;
  }
  if (!el2) {
    el2 = document.createElement("style");
    el2.id = "lrt-style-railfollow";
  }
  if (el2.textContent !== css3) el2.textContent = css3;
  if (!el2.isConnected) document.head.append(el2);
}
function mark2() {
  const want = /* @__PURE__ */ new Set(), wantF = /* @__PURE__ */ new Set();
  const fset = followSet();
  follows.clear();
  for (const b of railButtons()) {
    const on2 = map[b.key] && iconName(map[b.key].name);
    const el2 = b.picture ? b.toggle : b.icon;
    if (on2) {
      want.add(el2);
      if (el2.dataset.lrtRailic !== b.key) el2.dataset.lrtRailic = b.key;
      el2.classList.toggle("lrt-railic-pic", b.picture);
      continue;
    }
    if (!fset || b.picture || !b.fa) continue;
    const stage2 = followStage(fset);
    if (!stage2) {
      followLoad(fset);
      continue;
    }
    if (sheetHas(fset, b.fa)) continue;
    const u = followIcon(fset, b.fa);
    if (!u && stage2 < 2) {
      followLoad(fset, true);
      continue;
    }
    follows.set(b.key, u || "fa");
    wantF.add(el2);
    if (el2.dataset.lrtRailfollow !== b.key) el2.dataset.lrtRailfollow = b.key;
  }
  for (const el2 of document.querySelectorAll("#top-settings-holder [data-lrt-railic]")) {
    if (!want.has(el2)) {
      delete el2.dataset.lrtRailic;
      el2.classList.remove("lrt-railic-pic");
    }
  }
  for (const el2 of document.querySelectorAll("#top-settings-holder [data-lrt-railfollow]")) if (!wantF.has(el2)) delete el2.dataset.lrtRailfollow;
  followCss();
}
var markTimer = 0;
var markedSig = null;
var queueMark = () => {
  clearTimeout(markTimer);
  markTimer = setTimeout(mark2, 120);
};
function railIconsCss(m) {
  map = m && typeof m === "object" ? m : {};
  const holder = document.getElementById("top-settings-holder");
  if (holder && !observer) {
    observer = new MutationObserver(queueMark);
    observer.observe(holder, { childList: true });
  }
  const fs = followSet();
  const sig4 = JSON.stringify(map) + "|" + fs + (fs ? followStage(fs) : "");
  if (sig4 !== markedSig) {
    markedSig = sig4;
    mark2();
  }
  const out = [];
  markEmblem();
  for (const [key2, w] of Object.entries(map)) {
    const name2 = iconName(w?.name);
    if (!name2 || key2 === MARK) continue;
    const k = String(key2).replace(/["\\]/g, "");
    const sel2 = `${S3} #top-settings-holder [data-lrt-railic="${k}"]::before`;
    if (!w.set || w.set === "fa") {
      const ch = faContent(name2);
      if (ch) out.push(`${sel2} { content: ${ch} !important; display: inline-block !important; width: auto !important; height: auto !important; background: none !important; -webkit-mask: none !important; mask: none !important; ${faFont(name2)} font-style: normal !important; }`);
    } else {
      const u = setIcon(w.set, name2);
      if (u) out.push(`${sel2} { content: "" !important; display: inline-block !important; width: 1em !important; height: 1em !important; background: currentColor !important; -webkit-mask: ${u} center / contain no-repeat !important; mask: ${u} center / contain no-repeat !important; clip-path: none !important; }`);
    }
  }
  if (out.length) out.push(
    `${S3} #top-settings-holder .lrt-railic-pic > :is(img, svg) { display: none !important; }`,
    `${S3} #top-settings-holder .lrt-railic-pic::before { font-size: var(--lrt-icon-size, 1.15em); }`
  );
  return out.join("\n");
}

// ../ygg/src/settings/paper.js
var hex2 = (v) => {
  const c = okColor(v);
  return c && /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : null;
};
function paperSplit(p) {
  const paper = PAPER_LOOKS.includes(p?.look) ? hex2(p.colors?.paper) : null, bg = hex2(p?.colors?.bg);
  return paper && bg && paper !== bg ? { paper, backdrop: bg } : null;
}
function keepPaper(p) {
  if (PAPER_LOOKS.includes(p?.look) && !hex2(p.colors?.paper) && hex2(p.colors?.bg)) p.colors.paper = hex2(p.colors.bg);
}
function keepProse(p) {
  if (PROSE_EM_LOOKS.includes(p?.look) && !hex2(p.colors?.chatText) && hex2(p.colors?.em)) p.colors.chatText = hex2(p.colors.em);
}

// ../ygg/src/fonts/catalog.js
var FONT_CATALOG = [
  // ── System / Web-Safe ──
  { name: "Georgia", family: "Georgia", category: "system", source: "system", weights: [400, 700], fallback: "serif" },
  { name: "Palatino", family: "'Palatino Linotype', 'Book Antiqua', Palatino", category: "system", source: "system", weights: [400, 700], fallback: "serif" },
  { name: "Garamond", family: "Garamond", category: "system", source: "system", weights: [400, 700], fallback: "serif" },
  { name: "Consolas", family: "Consolas", category: "system", source: "system", weights: [400, 700], fallback: "monospace" },
  { name: "Trebuchet MS", family: "'Trebuchet MS'", category: "system", source: "system", weights: [400, 700], fallback: "sans-serif" },
  // ── Display / Dramatic ──
  { name: "Cinzel", family: "'Cinzel'", category: "display", source: "google", weights: [400, 700, 900], fallback: "serif" },
  { name: "Cinzel Decorative", family: "'Cinzel Decorative'", category: "display", source: "google", weights: [400, 700, 900], fallback: "serif" },
  { name: "Playfair Display", family: "'Playfair Display'", category: "display", source: "google", weights: [400, 700, 900], fallback: "serif" },
  { name: "Abril Fatface", family: "'Abril Fatface'", category: "display", source: "google", weights: [400], fallback: "serif" },
  { name: "Berkshire Swash", family: "'Berkshire Swash'", category: "display", source: "google", weights: [400], fallback: "serif" },
  { name: "Righteous", family: "'Righteous'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Bungee", family: "'Bungee'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Monoton", family: "'Monoton'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Rubik Moonrocks", family: "'Rubik Moonrocks'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Orbitron", family: "'Orbitron'", category: "display", source: "google", weights: [400, 700, 900], fallback: "sans-serif" },
  { name: "Audiowide", family: "'Audiowide'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Rajdhani", family: "'Rajdhani'", category: "display", source: "google", weights: [400, 600, 700], fallback: "sans-serif" },
  { name: "Poiret One", family: "'Poiret One'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Megrim", family: "'Megrim'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Julius Sans One", family: "'Julius Sans One'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  // ── Fantasy / Medieval / Gothic ──
  { name: "MedievalSharp", family: "'MedievalSharp'", category: "fantasy", source: "google", weights: [400], fallback: "serif" },
  { name: "Almendra", family: "'Almendra'", category: "fantasy", source: "google", weights: [400, 700], fallback: "serif" },
  { name: "Pirata One", family: "'Pirata One'", category: "fantasy", source: "google", weights: [400], fallback: "serif" },
  { name: "UnifrakturMaguntia", family: "'UnifrakturMaguntia'", category: "fantasy", source: "google", weights: [400], fallback: "serif" },
  { name: "Caesar Dressing", family: "'Caesar Dressing'", category: "fantasy", source: "google", weights: [400], fallback: "serif" },
  { name: "Uncial Antiqua", family: "'Uncial Antiqua'", category: "fantasy", source: "google", weights: [400], fallback: "serif" },
  { name: "Eagle Lake", family: "'Eagle Lake'", category: "fantasy", source: "google", weights: [400], fallback: "serif" },
  { name: "Grenze Gotisch", family: "'Grenze Gotisch'", category: "fantasy", source: "google", weights: [400, 700, 900], fallback: "serif" },
  // ── Horror / Edgy ──
  { name: "Creepster", family: "'Creepster'", category: "horror", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Nosifer", family: "'Nosifer'", category: "horror", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Metal Mania", family: "'Metal Mania'", category: "horror", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Eater", family: "'Eater'", category: "horror", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Butcherman", family: "'Butcherman'", category: "horror", source: "google", weights: [400], fallback: "sans-serif" },
  // ── Retro / Pixel ──
  { name: "Press Start 2P", family: "'Press Start 2P'", category: "retro", source: "google", weights: [400], fallback: "monospace" },
  { name: "Silkscreen", family: "'Silkscreen'", category: "retro", source: "google", weights: [400, 700], fallback: "monospace" },
  { name: "VT323", family: "'VT323'", category: "retro", source: "google", weights: [400], fallback: "monospace" },
  { name: "DotGothic16", family: "'DotGothic16'", category: "retro", source: "google", weights: [400], fallback: "monospace" },
  // ── Elegant Serif ──
  { name: "Cormorant Garamond", family: "'Cormorant Garamond'", category: "serif", source: "google", weights: [300, 400, 600, 700], fallback: "serif" },
  { name: "Spectral", family: "'Spectral'", category: "serif", source: "google", weights: [300, 400, 600, 700], fallback: "serif" },
  { name: "Lora", family: "'Lora'", category: "serif", source: "google", weights: [400, 600, 700], fallback: "serif" },
  { name: "Merriweather", family: "'Merriweather'", category: "serif", source: "google", weights: [300, 400, 700, 900], fallback: "serif" },
  { name: "Crimson Text", family: "'Crimson Text'", category: "serif", source: "google", weights: [400, 600, 700], fallback: "serif" },
  { name: "Libre Baskerville", family: "'Libre Baskerville'", category: "serif", source: "google", weights: [400, 700], fallback: "serif" },
  { name: "EB Garamond", family: "'EB Garamond'", category: "serif", source: "google", weights: [400, 600, 700], fallback: "serif" },
  { name: "Noto Serif", family: "'Noto Serif'", category: "serif", source: "google", weights: [400, 700], fallback: "serif" },
  // ── Modern Sans ──
  { name: "Inter", family: "'Inter'", category: "sans", source: "google", weights: [300, 400, 600, 700], fallback: "sans-serif" },
  { name: "Montserrat", family: "'Montserrat'", category: "sans", source: "google", weights: [300, 400, 600, 700, 900], fallback: "sans-serif" },
  { name: "Poppins", family: "'Poppins'", category: "sans", source: "google", weights: [300, 400, 600, 700], fallback: "sans-serif" },
  { name: "Raleway", family: "'Raleway'", category: "sans", source: "google", weights: [300, 400, 600, 700], fallback: "sans-serif" },
  { name: "Outfit", family: "'Outfit'", category: "sans", source: "google", weights: [300, 400, 600, 700], fallback: "sans-serif" },
  { name: "Josefin Sans", family: "'Josefin Sans'", category: "sans", source: "google", weights: [300, 400, 600, 700], fallback: "sans-serif" },
  { name: "Nunito", family: "'Nunito'", category: "sans", source: "google", weights: [300, 400, 600, 700], fallback: "sans-serif" },
  { name: "Source Sans 3", family: "'Source Sans 3'", category: "sans", source: "google", weights: [400, 500, 600, 700], fallback: "sans-serif" },
  { name: "IBM Plex Sans", family: "'IBM Plex Sans'", category: "sans", source: "google", weights: [400, 500, 600, 700], fallback: "sans-serif" },
  { name: "Space Grotesk", family: "'Space Grotesk'", category: "sans", source: "google", weights: [400, 500, 600, 700], fallback: "sans-serif" },
  { name: "Exo 2", family: "'Exo 2'", category: "sans", source: "google", weights: [400, 500, 600, 700], fallback: "sans-serif" },
  { name: "Alegreya Sans", family: "'Alegreya Sans'", category: "sans", source: "google", weights: [400, 500, 700], fallback: "sans-serif" },
  // ── Handwriting / Script ──
  { name: "Dancing Script", family: "'Dancing Script'", category: "script", source: "google", weights: [400, 700], fallback: "cursive" },
  { name: "Great Vibes", family: "'Great Vibes'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Pacifico", family: "'Pacifico'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Sacramento", family: "'Sacramento'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Caveat", family: "'Caveat'", category: "script", source: "google", weights: [400, 700], fallback: "cursive" },
  { name: "Indie Flower", family: "'Indie Flower'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Satisfy", family: "'Satisfy'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Kalam", family: "'Kalam'", category: "script", source: "google", weights: [300, 400, 700], fallback: "cursive" },
  // ── Added from Bunny/Google Fonts (user picks) ──
  // Sans-Serif
  { name: "Abel", family: "'Abel'", category: "sans", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Advent Pro", family: "'Advent Pro'", category: "sans", source: "google", weights: [300, 400, 500, 700], fallback: "sans-serif" },
  { name: "Alumni Sans", family: "'Alumni Sans'", category: "sans", source: "google", weights: [400, 600, 700], fallback: "sans-serif" },
  { name: "Armata", family: "'Armata'", category: "sans", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Exo", family: "'Exo'", category: "sans", source: "google", weights: [300, 400, 600, 700], fallback: "sans-serif" },
  { name: "Genos", family: "'Genos'", category: "sans", source: "google", weights: [400, 700], fallback: "sans-serif" },
  { name: "Geo", family: "'Geo'", category: "sans", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Gidole", family: "'Gidole'", category: "sans", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Imprima", family: "'Imprima'", category: "sans", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Inder", family: "'Inder'", category: "sans", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Kosugi", family: "'Kosugi'", category: "sans", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Quicksand", family: "'Quicksand'", category: "sans", source: "google", weights: [300, 400, 500, 700], fallback: "sans-serif" },
  { name: "Savate", family: "'Savate'", category: "sans", source: "google", weights: [400, 600, 700], fallback: "sans-serif" },
  { name: "Spinnaker", family: "'Spinnaker'", category: "sans", source: "google", weights: [400], fallback: "sans-serif" },
  // Serif
  { name: "Caladea", family: "'Caladea'", category: "serif", source: "google", weights: [400, 700], fallback: "serif" },
  { name: "Cherry Swash", family: "'Cherry Swash'", category: "serif", source: "google", weights: [400, 700], fallback: "serif" },
  { name: "Diphylleia", family: "'Diphylleia'", category: "serif", source: "google", weights: [400], fallback: "serif" },
  { name: "Imbue", family: "'Imbue'", category: "serif", source: "google", weights: [400, 700], fallback: "serif" },
  { name: "Marcellus SC", family: "'Marcellus SC'", category: "serif", source: "google", weights: [400], fallback: "serif" },
  { name: "Source Serif 4", family: "'Source Serif 4'", category: "serif", source: "google", weights: [400, 600, 700], fallback: "serif" },
  { name: "Crimson Pro", family: "'Crimson Pro'", category: "serif", source: "google", weights: [400, 500, 600], fallback: "serif" },
  { name: "Alegreya", family: "'Alegreya'", category: "serif", source: "google", weights: [400, 500, 700], fallback: "serif" },
  { name: "Alegreya SC", family: "'Alegreya SC'", category: "serif", source: "google", weights: [400, 500, 700], fallback: "serif" },
  { name: "Newsreader", family: "'Newsreader'", category: "serif", source: "google", weights: [400, 500, 600], fallback: "serif" },
  // Display
  { name: "Asimovian", family: "'Asimovian'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Bangers", family: "'Bangers'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Barrio", family: "'Barrio'", category: "display", source: "google", weights: [400], fallback: "cursive" },
  { name: "Baumans", family: "'Baumans'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Black Ops One", family: "'Black Ops One'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Diplomata", family: "'Diplomata'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Faster One", family: "'Faster One'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Frijole", family: "'Frijole'", category: "display", source: "google", weights: [400], fallback: "cursive" },
  { name: "Iceland", family: "'Iceland'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Medula One", family: "'Medula One'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Monofett", family: "'Monofett'", category: "display", source: "google", weights: [400], fallback: "monospace" },
  { name: "Nabla", family: "'Nabla'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Rubik 80s Fade", family: "'Rubik 80s Fade'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Rubik Glitch", family: "'Rubik Glitch'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Rye", family: "'Rye'", category: "display", source: "google", weights: [400], fallback: "serif" },
  { name: "Sekuya", family: "'Sekuya'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Taprom", family: "'Taprom'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Tourney", family: "'Tourney'", category: "display", source: "google", weights: [400, 700], fallback: "sans-serif" },
  { name: "Trade Winds", family: "'Trade Winds'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Train One", family: "'Train One'", category: "display", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Vast Shadow", family: "'Vast Shadow'", category: "display", source: "google", weights: [400], fallback: "serif" },
  // Retro & Pixel
  { name: "Sixtyfour", family: "'Sixtyfour'", category: "retro", source: "google", weights: [400], fallback: "monospace" },
  // Script & Handwriting
  { name: "Annie Use Your Telescope", family: "'Annie Use Your Telescope'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Beau Rivage", family: "'Beau Rivage'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Borel", family: "'Borel'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Charm", family: "'Charm'", category: "script", source: "google", weights: [400, 700], fallback: "cursive" },
  { name: "Covered By Your Grace", family: "'Covered By Your Grace'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Dr Sugiyama", family: "'Dr Sugiyama'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Finger Paint", family: "'Finger Paint'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Fleur De Leah", family: "'Fleur De Leah'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Homemade Apple", family: "'Homemade Apple'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Ma Shan Zheng", family: "'Ma Shan Zheng'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Meddon", family: "'Meddon'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Montez", family: "'Montez'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Permanent Marker", family: "'Permanent Marker'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Rock Salt", family: "'Rock Salt'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Sedgwick Ave Display", family: "'Sedgwick Ave Display'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Splash", family: "'Splash'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Walter Turncoat", family: "'Walter Turncoat'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  { name: "Yeon Sung", family: "'Yeon Sung'", category: "script", source: "google", weights: [400], fallback: "cursive" },
  // Cute & Playful
  { name: "Bellota", family: "'Bellota'", category: "cute", source: "google", weights: [300, 400, 700], fallback: "sans-serif" },
  { name: "Bubblegum Sans", family: "'Bubblegum Sans'", category: "cute", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Carter One", family: "'Carter One'", category: "cute", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Chelsea Market", family: "'Chelsea Market'", category: "cute", source: "google", weights: [400], fallback: "sans-serif" },
  { name: "Hachi Maru Pop", family: "'Hachi Maru Pop'", category: "cute", source: "google", weights: [400], fallback: "cursive" },
  { name: "Henny Penny", family: "'Henny Penny'", category: "cute", source: "google", weights: [400], fallback: "cursive" },
  // Monospace
  { name: "Courier Prime", family: "'Courier Prime'", category: "mono", source: "google", weights: [400, 700], fallback: "monospace" },
  { name: "Special Elite", family: "'Special Elite'", category: "mono", source: "google", weights: [400], fallback: "monospace" },
  { name: "Fira Code", family: "'Fira Code'", category: "mono", source: "google", weights: [300, 400, 500, 700], fallback: "monospace" },
  // ── Fontshare ──
  { name: "Clash Display", family: "'Clash Display'", category: "display", source: "fontshare", slug: "clash-display", weights: [400, 500, 600, 700], fallback: "sans-serif" },
  { name: "Cabinet Grotesk", family: "'Cabinet Grotesk'", category: "sans", source: "fontshare", slug: "cabinet-grotesk", weights: [400, 500, 700, 800], fallback: "sans-serif" },
  { name: "Satoshi", family: "'Satoshi'", category: "sans", source: "fontshare", slug: "satoshi", weights: [400, 500, 700], fallback: "sans-serif" },
  { name: "General Sans", family: "'General Sans'", category: "sans", source: "fontshare", slug: "general-sans", weights: [400, 500, 600, 700], fallback: "sans-serif" },
  { name: "Boska", family: "'Boska'", category: "display", source: "fontshare", slug: "boska", weights: [400, 500, 700], fallback: "serif" },
  { name: "Zodiak", family: "'Zodiak'", category: "display", source: "fontshare", slug: "zodiak", weights: [400, 700], fallback: "serif" },
  { name: "Erode", family: "'Erode'", category: "serif", source: "fontshare", slug: "erode", weights: [400, 600, 700], fallback: "serif" },
  { name: "Chillax", family: "'Chillax'", category: "display", source: "fontshare", slug: "chillax", weights: [400, 600, 700], fallback: "sans-serif" },
  { name: "Gambetta", family: "'Gambetta'", category: "display", source: "fontshare", slug: "gambetta", weights: [400, 600, 700], fallback: "serif" },
  { name: "Panchang", family: "'Panchang'", category: "display", source: "fontshare", slug: "panchang", weights: [400, 600, 700, 800], fallback: "sans-serif" },
  { name: "Switzer", family: "'Switzer'", category: "sans", source: "fontshare", slug: "switzer", weights: [400, 500, 600, 700], fallback: "sans-serif" }
];
var FONT_CATEGORIES = [
  { id: "system", label: "System" },
  { id: "display", label: "Display" },
  { id: "fantasy", label: "Fantasy & Gothic" },
  { id: "horror", label: "Horror" },
  { id: "retro", label: "Retro & Pixel" },
  { id: "serif", label: "Serif" },
  { id: "sans", label: "Sans-Serif" },
  { id: "script", label: "Script & Handwriting" },
  { id: "cute", label: "Cute & Playful" },
  { id: "mono", label: "Monospace" }
];
var unquote = (s) => String(s || "").trim().replace(/^['"]|['"]$/g, "");
var BY_NAME = new Map(FONT_CATALOG.map((f) => [f.name.toLowerCase(), f]));
function findFont(family) {
  const first = unquote(String(family || "").split(",")[0]);
  return first ? BY_NAME.get(first.toLowerCase()) || null : null;
}
function familyValue(font) {
  const fam2 = font.source === "system" ? font.family : `"${font.name}"`;
  return font.fallback ? `${fam2}, ${font.fallback}` : fam2;
}
function fontUrl(font) {
  if (font.source === "google") return `https://fonts.googleapis.com/css2?family=${encodeURIComponent(font.name).replace(/%20/g, "+")}:wght@${font.weights.join(";")}&display=swap`;
  if (font.source === "fontshare") return `https://api.fontshare.com/v2/css?f[]=${font.slug}@${font.weights.join(",")}&display=swap`;
  return "";
}
function loadFont(font) {
  if (!font || font.source === "system") return;
  const id = "lrt-font-" + font.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = fontUrl(font);
  document.head.appendChild(link);
}

// ../ygg/src/panel/fontpicker.js
var OWN6 = "The look's own";
function fontPicker(attr2, placeholder = 'or type a font-family, e.g. "Cinzel", serif') {
  return `<div class="lrt-fp">
          <button type="button" class="lrt-fp-btn" aria-haspopup="listbox"><span class="lrt-fp-name">${OWN6}</span><small class="lrt-fp-src"></small><i class="fa-solid fa-chevron-down"></i></button>
          <input type="text" class="text_pole lrt-fp-text" ${attr2} placeholder="${esc2(placeholder)}" spellcheck="false">
        </div>`;
}
function syncFontPickers(root2 = document) {
  (root2.matches?.(".lrt-fp") ? [root2] : root2.querySelectorAll(".lrt-fp")).forEach((fp) => {
    const v = fp.querySelector(".lrt-fp-text").value.trim();
    const font = findFont(v);
    const name2 = fp.querySelector(".lrt-fp-name");
    if (font) loadFont(font);
    name2.textContent = font ? font.name : v ? v.split(",")[0].replace(/['"]/g, "").trim() : OWN6;
    name2.style.fontFamily = v || "";
    fp.querySelector(".lrt-fp-src").textContent = font ? sourceLabel(font) : v ? "typed" : "";
  });
}
var sourceLabel = (f) => f.source === "google" ? "Google" : f.source === "fontshare" ? "Fontshare" : "System";
var pop2 = null;
var current = null;
var observer2 = null;
var category = "all";
function ensurePop() {
  if (pop2) return pop2;
  pop2 = document.createElement("div");
  pop2.id = "lrt-fp-pop";
  pop2.className = "lrt-ui";
  pop2.hidden = true;
  pop2.innerHTML = `
      <input type="search" class="text_pole lrt-fp-search" placeholder="Search fonts" spellcheck="false" aria-label="Search fonts">
      <div class="lrt-fp-cats" role="tablist">${[["all", "All"], ...FONT_CATEGORIES.map((c) => [c.id, c.label])].map(([id, label2]) => `<button type="button" class="lrt-fp-cat" data-cat="${id}">${esc2(label2)}</button>`).join("")}</div>
      <div class="lrt-fp-list" role="listbox"></div>`;
  document.body.appendChild(pop2);
  for (const ev of ["mousedown", "touchstart", "pointerdown"]) pop2.addEventListener(ev, (e) => e.stopPropagation());
  pop2.querySelector(".lrt-fp-search").addEventListener("input", renderList);
  pop2.querySelector(".lrt-fp-cats").addEventListener("click", (e) => {
    const b = e.target.closest(".lrt-fp-cat");
    if (!b) return;
    category = b.dataset.cat;
    renderList();
  });
  pop2.querySelector(".lrt-fp-list").addEventListener("click", (e) => {
    const row = e.target.closest(".lrt-fp-row");
    if (!row) return;
    choose(row.dataset.font === "" ? "" : familyValue(FONT_CATALOG[Number(row.dataset.font)]));
  });
  pop2.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close(true);
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const rows = [...pop2.querySelectorAll(".lrt-fp-row")];
      const i = rows.indexOf(document.activeElement);
      const next = rows[Math.max(0, Math.min(rows.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
      next?.focus();
      e.preventDefault();
    }
  });
  document.addEventListener("pointerdown", (e) => {
    if (!pop2.hidden && !pop2.contains(e.target) && !e.target.closest(".lrt-fp-btn")) close();
  }, true);
  window.addEventListener("resize", () => close());
  return pop2;
}
function renderList() {
  const list2 = pop2.querySelector(".lrt-fp-list");
  const q = pop2.querySelector(".lrt-fp-search").value.trim().toLowerCase();
  pop2.querySelectorAll(".lrt-fp-cat").forEach((b) => b.classList.toggle("is-on", b.dataset.cat === category));
  const value = current?.querySelector(".lrt-fp-text").value.trim() || "";
  const chosen = findFont(value);
  const rows = FONT_CATALOG.map((f, i) => [f, i]).filter(([f]) => (category === "all" || f.category === category) && (!q || f.name.toLowerCase().includes(q)));
  const head = q || category !== "all" ? "" : `<button type="button" class="lrt-fp-row${value ? "" : " is-current"}" role="option" data-font=""><span class="lrt-fp-row-name">${OWN6}</span><small>Reset</small></button>`;
  list2.innerHTML = head + (rows.length ? rows.map(([f, i]) => `
        <button type="button" class="lrt-fp-row${chosen === f ? " is-current" : ""}" role="option" data-font="${i}">
          <span class="lrt-fp-row-name" data-family="${esc2(familyValue(f))}">${esc2(f.name)}</span>
          <small>${sourceLabel(f)} · ${f.weights.length > 1 ? f.weights[0] + "–" + f.weights.at(-1) : f.weights[0]}</small>
        </button>`).join("") : '<p class="lrt-fp-empty">No fonts match. You can still type any font-family in the box.</p>');
  observer2?.disconnect();
  observer2 = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const row = en.target, f = FONT_CATALOG[Number(row.dataset.font)];
      if (f) {
        loadFont(f);
        const n = row.querySelector(".lrt-fp-row-name");
        n.style.fontFamily = n.dataset.family;
      }
      observer2.unobserve(row);
    }
  }, { root: list2, rootMargin: "120px 0px" });
  list2.querySelectorAll('.lrt-fp-row[data-font]:not([data-font=""])').forEach((r) => observer2.observe(r));
}
function place(btn3) {
  const r = btn3.getBoundingClientRect();
  const w = Math.max(300, r.width), h = Math.min(440, innerHeight - 24);
  let top = r.bottom + 4;
  if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 4);
  pop2.style.width = w + "px";
  pop2.style.maxHeight = h + "px";
  pop2.style.left = Math.min(Math.max(8, r.left), innerWidth - w - 8) + "px";
  pop2.style.top = top + "px";
}
function open(fp) {
  ensurePop();
  current = fp;
  const chosen = findFont(fp.querySelector(".lrt-fp-text").value);
  category = "all";
  pop2.querySelector(".lrt-fp-search").value = "";
  renderList();
  pop2.hidden = false;
  place(fp.querySelector(".lrt-fp-btn"));
  fp.querySelector(".lrt-fp-btn").setAttribute("aria-expanded", "true");
  const sel2 = pop2.querySelector(".lrt-fp-row.is-current");
  if (chosen && sel2) sel2.scrollIntoView({ block: "center" });
  pop2.querySelector(".lrt-fp-search").focus({ preventScroll: true });
}
function close(refocus = false) {
  if (!pop2 || pop2.hidden) return;
  pop2.hidden = true;
  observer2?.disconnect();
  const btn3 = current?.querySelector(".lrt-fp-btn");
  btn3?.setAttribute("aria-expanded", "false");
  if (refocus) btn3?.focus();
  current = null;
}
function choose(value) {
  const fp = current;
  if (!fp) return;
  const input = fp.querySelector(".lrt-fp-text");
  input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
  close(true);
  syncFontPickers(fp);
}
function bindFontPickers(root2) {
  root2.addEventListener("click", (e) => {
    const btn3 = e.target.closest(".lrt-fp-btn");
    if (!btn3) return;
    const fp = btn3.closest(".lrt-fp");
    if (pop2 && !pop2.hidden && current === fp) close();
    else open(fp);
  });
  root2.addEventListener("change", (e) => {
    if (e.target.classList?.contains("lrt-fp-text")) syncFontPickers(e.target.closest(".lrt-fp"));
  });
}

// ../ygg/src/panel/iconpicker.js
var PAGE = 400;
var label = (id) => (ICON_SET_CHOICES.find(([v]) => v === id) || ["", id])[1];
function iconBrowse(setSel = "") {
  return `<button type="button" class="menu_button lrt-ip-btn"${setSel ? ` data-ip-set="${esc2(setSel)}"` : ""} title="Browse icons" aria-haspopup="listbox"><i class="fa-solid fa-icons"></i><span>Browse</span></button>`;
}
var pop3 = null;
var cur = null;
var set = "fa";
var shown = PAGE;
var observer3 = null;
var timer = 0;
var token = 0;
function boxesOf(btn3) {
  const row = btn3.closest("[data-ric]") || btn3.closest(".lrt-icon-pick");
  const name2 = row?.querySelector('input[type="text"]');
  const sel2 = btn3.dataset.ipSet ? (btn3.closest("#lrt-body") || document).querySelector(btn3.dataset.ipSet) : row?.querySelector("select");
  return { btn: btn3, name: name2, sel: sel2 };
}
function ensurePop2() {
  if (pop3) return pop3;
  pop3 = document.createElement("div");
  pop3.id = "lrt-ip-pop";
  pop3.className = "lrt-ui";
  pop3.hidden = true;
  pop3.innerHTML = `
      <input type="search" class="text_pole lrt-ip-search" placeholder="Search icons: a name or a word (book, memory, arrow…)" spellcheck="false" aria-label="Search icons">
      <div class="lrt-ip-sets" role="tablist">${ICON_SET_CHOICES.map(([id, l]) => `<button type="button" class="lrt-ip-set" data-set="${id}" role="tab">${esc2(l)}</button>`).join("")}</div>
      <div class="lrt-ip-count"></div>
      <div class="lrt-ip-grid" role="listbox"></div>`;
  document.body.appendChild(pop3);
  for (const ev of ["mousedown", "touchstart", "pointerdown"]) pop3.addEventListener(ev, (e) => e.stopPropagation());
  pop3.querySelector(".lrt-ip-search").addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      shown = PAGE;
      render();
    }, 120);
  });
  pop3.querySelector(".lrt-ip-sets").addEventListener("click", (e) => {
    const b = e.target.closest(".lrt-ip-set");
    if (!b) return;
    set = b.dataset.set;
    shown = PAGE;
    render();
  });
  pop3.querySelector(".lrt-ip-grid").addEventListener("click", (e) => {
    if (e.target.closest(".lrt-ip-more")) {
      shown += PAGE;
      render(true);
      return;
    }
    const t = e.target.closest(".lrt-ip-tile");
    if (!t) return;
    choose2(t.dataset.name);
  });
  pop3.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close2(true);
      return;
    }
    if (e.key === "Enter" && e.target.classList.contains("lrt-ip-search")) {
      const first = pop3.querySelector(".lrt-ip-tile:not(.lrt-ip-none)");
      if (first) {
        e.preventDefault();
        choose2(first.dataset.name);
      }
      return;
    }
    const tiles = [...pop3.querySelectorAll(".lrt-ip-tile")];
    const i = tiles.indexOf(document.activeElement);
    const cols = Math.max(1, Math.round(pop3.querySelector(".lrt-ip-grid").clientWidth / (tiles[0]?.offsetWidth || 70)));
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    if (step === void 0) return;
    if (e.target.classList.contains("lrt-ip-search") && e.key !== "ArrowDown") return;
    tiles[i < 0 ? 0 : Math.max(0, Math.min(tiles.length - 1, i + step))]?.focus();
    e.preventDefault();
  });
  document.addEventListener("pointerdown", (e) => {
    if (!pop3.hidden && !pop3.contains(e.target) && !e.target.closest(".lrt-ip-btn")) close2();
  }, true);
  window.addEventListener("resize", () => close2());
  return pop3;
}
function matches(names, tags, q) {
  if (!q) return names;
  const words2 = q.toLowerCase().split(/[\s,]+/).filter(Boolean);
  const scored = [];
  for (const n of names) {
    const t = tags[n] || "";
    let score = 0;
    for (const w of words2) {
      const s = n === w ? 0 : n.startsWith(w) ? 1 : n.includes(w) ? 2 : t.split(" ").includes(w) ? 3 : t.includes(w) ? 4 : -1;
      if (s < 0) {
        score = -1;
        break;
      }
      score += s;
    }
    if (score >= 0) scored.push([score, n]);
  }
  return scored.sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1])).map((x) => x[1]);
}
function draw(tile) {
  const n = tile.dataset.name, i = tile.querySelector("i");
  if (!n || !i || i.dataset.drawn) return;
  if (set === "fa") {
    i.className = `${faStyle(n)} fa-${n}`;
    i.dataset.drawn = "1";
    return;
  }
  const u = setIcon(set, n);
  if (!u) return;
  i.style.setProperty("-webkit-mask", `${u} center / contain no-repeat`);
  i.style.setProperty("mask", `${u} center / contain no-repeat`);
  i.dataset.drawn = "1";
}
async function render(keepScroll = false) {
  const my = ++token;
  const grid = pop3.querySelector(".lrt-ip-grid");
  const count = pop3.querySelector(".lrt-ip-count");
  pop3.querySelectorAll(".lrt-ip-set").forEach((b) => {
    b.classList.toggle("is-on", b.dataset.set === set);
    b.setAttribute("aria-selected", b.dataset.set === set);
  });
  if (!grid.childElementCount || !keepScroll) {
    grid.innerHTML = '<p class="lrt-ip-empty">Loading the icons…</p>';
    count.textContent = "";
  }
  const [names, tags] = await Promise.all([libraryNames(set), setTags(set)]);
  if (my !== token || pop3.hidden) return;
  const q = pop3.querySelector(".lrt-ip-search").value.trim();
  const list2 = matches(names, tags, q);
  const value = cur?.name ? iconName(cur.name.value) : "";
  const curSet = cur?.sel?.value || "fa";
  const top = keepScroll ? grid.scrollTop : 0;
  const none = q ? "" : `<button type="button" class="lrt-ip-tile lrt-ip-none${value ? "" : " is-current"}" data-name="" role="option" title="Back to the usual icon"><i class="fa-solid fa-ban"></i><span>None</span></button>`;
  grid.classList.toggle("is-fa", set === "fa");
  grid.innerHTML = none + list2.slice(0, shown).map((n) => `<button type="button" class="lrt-ip-tile${n === value && set === curSet ? " is-current" : ""}" data-name="${esc2(n)}" role="option" title="${esc2(n + (tags[n] ? " · " + tags[n].split(" ").slice(0, 8).join(", ") : ""))}"><i class="lrt-ip-ic"></i><span>${esc2(n)}</span></button>`).join("") + (list2.length > shown ? `<button type="button" class="menu_button lrt-ip-more">Show more (${(list2.length - shown).toLocaleString()} left)</button>` : "") + (list2.length ? "" : `<p class="lrt-ip-empty">No icons in ${esc2(label(set))} match "${esc2(q)}". Try another word, or another set above.</p>`);
  count.textContent = `${list2.length.toLocaleString()} ${q ? "found in" : "icons in"} ${label(set)}`;
  grid.scrollTop = top;
  observer3?.disconnect();
  observer3 = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) {
      draw(en.target);
      if (en.target.querySelector("i")?.dataset.drawn) observer3.unobserve(en.target);
    }
  }, { root: grid, rootMargin: "160px 0px" });
  grid.querySelectorAll(".lrt-ip-tile:not(.lrt-ip-none)").forEach((t) => observer3.observe(t));
  if (!keepScroll) grid.querySelector(".lrt-ip-tile.is-current:not(.lrt-ip-none)")?.scrollIntoView({ block: "center" });
}
window.addEventListener("lrt-icons-ready", () => {
  if (pop3 && !pop3.hidden) pop3.querySelectorAll(".lrt-ip-tile").forEach(draw);
});
function place2(btn3) {
  const r = btn3.getBoundingClientRect();
  const w = Math.min(560, innerWidth - 16), h = Math.min(520, innerHeight - 24);
  let top = r.bottom + 4;
  if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 4);
  pop3.style.width = w + "px";
  pop3.style.height = h + "px";
  pop3.style.left = Math.min(Math.max(8, r.right - w), innerWidth - w - 8) + "px";
  pop3.style.top = top + "px";
}
function open2(btn3) {
  ensurePop2();
  cur = boxesOf(btn3);
  set = cur.sel?.value || "fa";
  if (!ICON_SET_CHOICES.some(([v]) => v === set)) set = "fa";
  shown = PAGE;
  pop3.querySelector(".lrt-ip-search").value = "";
  pop3.hidden = false;
  place2(btn3);
  btn3.setAttribute("aria-expanded", "true");
  render();
  pop3.querySelector(".lrt-ip-search").focus({ preventScroll: true });
}
function close2(refocus = false) {
  if (!pop3 || pop3.hidden) return;
  pop3.hidden = true;
  observer3?.disconnect();
  clearTimeout(timer);
  cur?.btn?.setAttribute("aria-expanded", "false");
  if (refocus) cur?.btn?.focus();
  cur = null;
}
function choose2(name2) {
  const c = cur;
  if (!c?.name) return close2();
  if (c.sel && name2 && c.sel.value !== set) {
    c.sel.value = set;
    c.sel.dispatchEvent(new Event("change", { bubbles: true }));
  }
  c.name.value = name2;
  c.name.dispatchEvent(new Event("input", { bubbles: true }));
  c.name.dispatchEvent(new Event("change", { bubbles: true }));
  close2(true);
}
function bindIconPickers(root2) {
  root2.addEventListener("click", (e) => {
    const btn3 = e.target.closest(".lrt-ip-btn");
    if (!btn3) return;
    e.preventDefault();
    if (pop3 && !pop3.hidden && cur?.btn === btn3) close2();
    else open2(btn3);
  });
}

// ../ygg/src/features/splash.js
var ELDER = Array.from("ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ");
var FUTHORC = Array.from("ᚠᚢᚦᚩᚱᚳᚷᚹᚻᚾᛁᛄᛇᛈᛉᛋᛏᛒᛖᛗᛚᛝᛟᛞᚪᚫᚣᛡᛠᛢᛣᚸᛤ");
var SPLASH_RUNES = [["24", "24: Elder Futhark"], ["33", "33: Anglo-Saxon futhorc"], ["48", "48: Elder Futhark, twice round"]];
var SPLASH_HOLDS = [["0", "No pause"], ["400", "A moment (0.4 s)"], ["800", "Longer (0.8 s)"], ["1500", "Savour it (1.5 s)"]];
var START = 34;
var STEPS = [
  ["/api/avatars/get", 46, "Gathering personas", "Gathering the threads"],
  ["/api/characters/all", 70, "Loading characters", "Gathering the threads"],
  ["/api/backgrounds/all", 84, "Hanging backgrounds", "The branches spread"],
  [null, 100, "Opening world info", "The branches spread"]
  // the rest of start-up, until APP_INITIALIZED
];
var EARLY = [[17, "Waking extensions"], [START, "Reading settings"]];
var SEAL_URL = EXT_ROOT + "assets/seal.svg";
var FONT_URL = EXT_ROOT + "assets/NotoSansRunic.woff2";
var paths = null;
function loadPaths() {
  paths ??= fetch(SEAL_URL).then((r) => r.ok ? r.text() : Promise.reject(r.status)).then((txt) => {
    const doc2 = new DOMParser().parseFromString(txt, "image/svg+xml");
    const d = (id) => doc2.getElementById(id)?.getAttribute("d") || "";
    const out = { knot: d("ygg-seal-knot"), tree: d("ygg-seal-tree") };
    if (!out.knot || !out.tree) throw new Error("seal.svg has no knot/tree paths");
    return out;
  }).catch((e) => {
    paths = null;
    throw e;
  });
  return paths;
}
function css2() {
  if (document.getElementById("ygg-splash-css")) return;
  const st = document.createElement("style");
  st.id = "ygg-splash-css";
  st.textContent = `
@font-face { font-family: 'Ygg Runic'; src: url("${FONT_URL}") format('woff2'); font-display: block; unicode-range: U+16A0-16FF; }
#loader.splash-screen.ygg-live { gap: 0; }
dialog.popup.ygg-splash-pop, dialog.popup.ygg-splash-pop .popup-body, dialog.popup.ygg-splash-pop .popup-content {
  background: transparent !important; border-color: transparent !important; box-shadow: none !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
dialog.popup.ygg-splash-pop::before, dialog.popup.ygg-splash-pop::after { display: none !important; }
#loader.splash-screen.ygg-live::before, #loader.splash-screen.ygg-live::after,
#loader.splash-screen.ygg-live > :not(#ygg-splash) { display: none !important; }
#ygg-splash { --ys: min(68vmin, 460px); --ygg-p: 0; display: flex; flex-direction: column; align-items: center; gap: calc(var(--ys) * .035);
  color: var(--lrt-accent, var(--ygg-splash-colour, #d9b46a)); text-align: center; pointer-events: none; user-select: none; }
#ygg-splash .ygg-ss-seal { position: relative; width: var(--ys); height: var(--ys); flex: none; }
#ygg-splash svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
#ygg-splash .ygg-ss-ring { fill: none; stroke: currentColor; opacity: calc(.3 + .7 * var(--ygg-p)); }
#ygg-splash .ygg-ss-dim { fill: currentColor; opacity: .2; }
#ygg-splash .ygg-ss-lit { fill: currentColor; }
#ygg-splash .ygg-ss-tree { fill: currentColor; opacity: calc(.25 + .75 * var(--ygg-p)); }
#ygg-splash .ygg-ss-rune { position: absolute; left: 50%; top: 50%; font: 400 calc(var(--ys) * var(--ygg-rf, .038)) / 1 'Ygg Runic', 'Segoe UI Historic', 'Noto Sans Runic', serif;
  opacity: 0; transition: opacity .35s ease; }
#ygg-splash.ghost .ygg-ss-rune { opacity: .12; }
#ygg-splash .ygg-ss-rune.on { opacity: 1; text-shadow: 0 0 calc(var(--ys) * .011) currentColor, 0 0 calc(var(--ys) * .035) currentColor; }
#ygg-splash .ygg-ss-rune > span { display: inline-block; }
#ygg-splash .ygg-ss-rune.new > span { animation: ygg-ss-flare .7s ease-out both; }
#ygg-splash .ygg-ss-title { font: 600 calc(var(--ys) * .068) / 1.1 var(--lrt-font-head, 'Cinzel', Georgia, serif); letter-spacing: .32em; margin: calc(var(--ys) * .03) 0 0 .32em; }
#ygg-splash .ygg-ss-line { font: italic 400 calc(var(--ys) * .046) / 1.3 var(--lrt-font-chat, Georgia, serif); color: var(--lrt-text, #ece4d3); opacity: .8; }
#ygg-splash .ygg-ss-status { display: flex; align-items: center; gap: .9em; font: 500 calc(var(--ys) * .028) / 1 var(--lrt-font-ui, Georgia, serif);
  letter-spacing: .22em; text-transform: uppercase; color: var(--lrt-muted, #a99f8c); }
#ygg-splash .ygg-ss-status i { width: 1px; height: 1.1em; background: currentColor; opacity: .5; }
#ygg-splash .ygg-ss-pct { color: var(--lrt-accent, #d9b46a); min-width: 3.2em; text-align: left; font-variant-numeric: tabular-nums; }
#ygg-splash.done .ygg-ss-seal { animation: ygg-ss-ready 1.4s ease-in-out infinite; }
#ygg-splash.done .ygg-ss-art { filter: drop-shadow(0 0 calc(var(--ys) * .012) currentColor); }
@keyframes ygg-ss-flare { 0% { transform: scale(1.9); filter: brightness(2.4); } 100% { transform: none; filter: none; } }
@keyframes ygg-ss-ready { 0%, 100% { filter: brightness(1); } 40% { filter: brightness(1.45); } }
@media (prefers-reduced-motion: reduce) { #ygg-splash .ygg-ss-rune.new > span, #ygg-splash.done .ygg-ss-seal { animation: none; } }
html.lrt-still #ygg-splash .ygg-ss-rune.new > span, html.lrt-still #ygg-splash.done .ygg-ss-seal { animation: none; }
#ygg-splash-try { position: fixed; inset: 0; z-index: 100000; display: grid; place-items: center; cursor: pointer;
  background: radial-gradient(ellipse at 50% 42%, color-mix(in srgb, var(--lrt-bg, #0d0b14) 90%, var(--lrt-accent, #d9b46a) 10%), var(--lrt-bg, #0d0b14) 65%);
  transition: opacity .45s ease, filter .45s ease; }
#ygg-splash-try.out { opacity: 0; filter: blur(15px); }`;
  document.head.append(st);
}
function build(p0, opts2) {
  const n = opts2.runes === "24" ? 24 : opts2.runes === "33" ? 33 : 48;
  const glyphs = n === 24 ? ELDER : n === 33 ? FUTHORC : ELDER.concat(ELDER);
  const rf = n === 24 ? 0.052 : n === 33 ? 0.0457 : 0.038;
  const el2 = document.createElement("div");
  el2.id = "ygg-splash";
  el2.setAttribute("role", "progressbar");
  el2.setAttribute("aria-label", "SillyTavern is loading");
  el2.setAttribute("aria-valuemin", "0");
  el2.setAttribute("aria-valuemax", "100");
  el2.classList.toggle("ghost", !!opts2.ghost);
  el2.style.setProperty("--ygg-rf", String(rf));
  const runes = glyphs.map((g, i) => `<span class="ygg-ss-rune" style="transform: translate(-50%, -50%) rotate(${(i * 360 / n).toFixed(2)}deg) translateY(calc(var(--ys) * -.4413))"><span>${g}</span></span>`).join("");
  el2.innerHTML = `<div class="ygg-ss-seal">
<svg viewBox="0 0 460 460" aria-hidden="true">
<circle class="ygg-ss-ring" cx="230" cy="230" r="225" stroke-width="1.6"></circle>
<circle class="ygg-ss-ring" cx="230" cy="230" r="186" stroke-width="1"></circle>
<svg class="ygg-ss-art" x="50.2" y="50.2" width="359.6" height="359.6" viewBox="0 0 1000 1000" overflow="visible">
<defs><path id="ygg-ss-knot" fill-rule="evenodd" d="${p0.knot}"></path><clipPath id="ygg-ss-clip"><path d="M500 500Z"></path></clipPath></defs>
<use class="ygg-ss-dim" href="#ygg-ss-knot"></use>
<use class="ygg-ss-lit" href="#ygg-ss-knot" clip-path="url(#ygg-ss-clip)"></use>
<path class="ygg-ss-tree" fill-rule="evenodd" d="${p0.tree}"></path>
</svg></svg>${runes}</div>
<div class="ygg-ss-title">YGGDRASIL</div>
<div class="ygg-ss-line"></div>
<div class="ygg-ss-status"><span class="ygg-ss-stage"></span><i></i><span class="ygg-ss-pct"></span></div>`;
  const spans = [...el2.querySelectorAll(".ygg-ss-rune")];
  const wedge = el2.querySelector("#ygg-ss-clip path");
  const line = el2.querySelector(".ygg-ss-line"), stage2 = el2.querySelector(".ygg-ss-stage"), pct = el2.querySelector(".ygg-ss-pct");
  let lit = 0, shown2 = -1;
  function paint6(p, label2, text4) {
    const f = Math.max(0, Math.min(1, p / 100)), whole = Math.floor(f * 100);
    el2.style.setProperty("--ygg-p", f.toFixed(3));
    const want = Math.floor(f * n + 1e-9);
    if (want !== lit) {
      for (let i = 0; i < n; i++) spans[i].classList.toggle("on", i < want);
      spans[lit - 1]?.classList.remove("new");
      if (want > lit && want < n) spans[want - 1].classList.add("new");
      lit = want;
    }
    if (f >= 1) wedge.setAttribute("d", "M-60 -60H1060V1060H-60Z");
    else if (f <= 0) wedge.setAttribute("d", "M500 500Z");
    else {
      const a = f * 2 * Math.PI, x = 500 + 600 * Math.sin(a), y = 500 - 600 * Math.cos(a);
      wedge.setAttribute("d", `M500 500L500 -100A600 600 0 ${f > 0.5 ? 1 : 0} 1 ${x.toFixed(1)} ${y.toFixed(1)}Z`);
    }
    if (whole !== shown2) {
      shown2 = whole;
      pct.textContent = whole + "%";
      el2.setAttribute("aria-valuenow", String(whole));
    }
    if (stage2.textContent !== label2) stage2.textContent = label2;
    if (line.textContent !== text4) line.textContent = text4;
    el2.classList.toggle("done", f >= 1);
  }
  return { el: el2, paint: paint6 };
}
function words(p, step) {
  if (p >= 100) return ["Ready", "The World Tree wakes"];
  if (p < START) {
    const e = EARLY.find(([to]) => p < to) || EARLY[EARLY.length - 1];
    return [e[1], "The roots stir"];
  }
  const s = STEPS[Math.min(step, STEPS.length - 1)];
  return [s[2], s[3]];
}
var running = false;
function startSplash() {
  const o = ui().splash || {};
  const host = document.querySelector("#loader.splash-screen");
  if (running || o.on === false || !host) return;
  running = true;
  css2();
  const ended = /* @__PURE__ */ new Set();
  let obs2 = null;
  try {
    obs2 = new PerformanceObserver((list2) => {
      for (const e of list2.getEntries()) ended.add(new URL(e.name, location.href).pathname);
    });
    obs2.observe({ type: "resource", buffered: true });
  } catch {
  }
  let p = 0, step = 0, ready2 = false, seal = null, raf3 = 0, last2 = performance.now();
  let finish = null;
  const hold = Math.max(0, Math.min(3e3, Number(o.hold ?? 400) || 0));
  function frame3(now) {
    if (seal ? !seal.el.isConnected : !document.querySelector("#loader.splash-screen")) {
      obs2?.disconnect();
      return;
    }
    const dt = Math.min(100, now - last2) / 16.7;
    last2 = now;
    while (step < STEPS.length - 1 && ended.has(STEPS[step][0])) step++;
    const done = step > 0 ? STEPS[step - 1][1] : START;
    let goal;
    if (ready2) goal = 100;
    else if (p < done - 0.5) goal = done;
    else goal = null;
    if (goal !== null) p += Math.max((goal - p) * (ready2 ? 0.3 : 0.14), ready2 ? 2.5 : 0.35) * dt;
    else p += Math.max(0, (STEPS[step][1] - 4 - p) * 6e-3) * dt;
    p = Math.min(ready2 ? 100 : 99, p);
    if (seal) seal.paint(p, ...words(p, step));
    if (ready2 && p >= 100) {
      if (finish) {
        const f = finish;
        finish = null;
        setTimeout(f, hold);
      }
      obs2?.disconnect();
      return;
    }
    raf3 = requestAnimationFrame(frame3);
  }
  loadPaths().then((d) => {
    const box = document.querySelector("#loader.splash-screen");
    if (!box || !box.isConnected) return;
    const t = performance.now();
    seal = build(d, o);
    seal.paint(p, ...words(p, step));
    box.prepend(seal.el);
    box.classList.add("ygg-live");
    box.closest("dialog")?.classList.add("ygg-splash-pop");
    console.debug(`[Yggdrasil] loading screen: live seal drawn in ${Math.round(performance.now() - t)} ms`);
  }).catch((e) => console.warn("[Yggdrasil] loading screen: seal artwork not loaded", e));
  raf3 = requestAnimationFrame(frame3);
  const { eventSource, event_types } = SillyTavern.getContext();
  const onInit = () => {
    eventSource.removeListener(event_types.APP_INITIALIZED, onInit);
    if (!seal || !document.querySelector("#loader.splash-screen")) {
      cancelAnimationFrame(raf3);
      obs2?.disconnect();
      return;
    }
    ready2 = true;
    return new Promise((res) => {
      finish = res;
      setTimeout(() => {
        if (finish) {
          finish = null;
          res();
        }
      }, 1600 + hold);
    });
  };
  (eventSource.makeLast ? eventSource.makeLast.bind(eventSource) : eventSource.on.bind(eventSource))(event_types.APP_INITIALIZED, onInit);
}
async function playSplash() {
  if (document.getElementById("ygg-splash-try")) return;
  css2();
  let d;
  try {
    d = await loadPaths();
  } catch {
    toastr.warning("The seal artwork (assets/seal.svg) could not be loaded.", "Yggdrasil");
    return;
  }
  const o = ui().splash || {};
  const hold = Math.max(0, Math.min(3e3, Number(o.hold ?? 400) || 0));
  const wrap = document.createElement("div");
  wrap.id = "ygg-splash-try";
  wrap.title = "Click to close";
  const seal = build(d, o);
  wrap.append(seal.el);
  document.body.append(wrap);
  const marks = [700, 1500, 2300, 3e3];
  const t0 = performance.now();
  let p = 0, last2 = t0, closed = false;
  const close4 = () => {
    if (closed) return;
    closed = true;
    wrap.classList.add("out");
    setTimeout(() => wrap.remove(), 480);
  };
  wrap.addEventListener("click", close4);
  function frame3(now) {
    if (closed) return;
    const t = now - t0, dt = Math.min(100, now - last2) / 16.7;
    last2 = now;
    const step = marks.slice(0, 3).filter((m) => t >= m).length;
    const ready2 = t >= marks[3];
    const done = step > 0 ? STEPS[step - 1][1] : START;
    const early = t < 500;
    const goal = ready2 ? 100 : early ? START * (t / 500) : p < done - 0.5 ? done : null;
    if (goal !== null) p += Math.max((goal - p) * 0.14, ready2 ? 1.1 : 0.35) * dt;
    else p += Math.max(0, (STEPS[step][1] - 4 - p) * 6e-3) * dt;
    p = Math.min(ready2 ? 100 : early ? START : 99, p);
    seal.paint(p, ...words(p, step));
    if (ready2 && p >= 100) {
      setTimeout(close4, hold + 300);
      return;
    }
    requestAnimationFrame(frame3);
  }
  requestAnimationFrame(frame3);
}

// ../ygg/src/panel/template.js
var opts = (list2) => list2.map(([v, l, h]) => `<option value="${v}"${h === "hidden" ? " hidden" : ""}>${esc2(l)}</option>`).join("");
var text2 = (title, desc) => `<div class="lrt-item-text"><b>${title}</b>${desc ? `<small>${desc}</small>` : ""}</div>`;
var item = (title, desc, control, { id = "", cls = "" } = {}) => `
        <div class="lrt-item ${cls}"${id ? ` id="${id}"` : ""}>${text2(title, desc)}<div class="lrt-item-control">${control}</div></div>`;
var toggle = (id, title, desc = "", { wrap = "" } = {}) => `
        <label class="lrt-item lrt-toggle"${wrap ? ` id="${wrap}"` : ""} for="${id}">${text2(title, desc)}<input type="checkbox" id="${id}"></label>`;
var range = (attr2, min, max, step, out = "") => `<div class="lrt-range"><input type="range" min="${min}" max="${max}" step="${step}" ${attr2}><label class="lrt-numbox"><input type="number" class="lrt-num" min="${min < 0 ? min : 0}" step="${step}" ${/^data-p="/.test(attr2) ? attr2 : ""} aria-label="Type a value"><span class="lrt-unit"></span></label><output${out ? ` ${out}` : ""}></output></div>`;
var sizeBox = (path, title, desc, ph) => item(title, desc, `<input type="text" class="text_pole lrt-size" data-p="${path}" placeholder="${ph}" spellcheck="false" pattern="\\s*\\d*\\.?\\d+\\s*(px|em|rem)?\\s*" title="A number with px or em, e.g. 1.2em or 18px">`);
var slider = (key2, title, desc, min, max, step) => item(title, desc, range(`data-lay="${key2}"`, min, max, step, `data-lay-v="${key2}"`), { id: `lrt-lay-${key2}` });
var colour = (key2, title, desc) => item(title, desc, `<div class="lrt-colour"><input type="color" data-color="${key2}"><input type="text" class="text_pole lrt-hex" data-colortext="${key2}" spellcheck="false"></div>`);
var section = (id, title, body, { icon = "", cls = "" } = {}) => `
      <section class="lrt-sec ${cls}" data-sec="${id}">
        <header class="lrt-sec-head" role="button" tabindex="0">${icon ? `<i class="fa-solid ${icon}"></i>` : ""}<span>${title}</span><i class="fa-solid fa-chevron-up lrt-sec-chevron"></i></header>
        <div class="lrt-sec-body">${body}
        </div>
      </section>`;
var pToggle = (path, title, desc = "") => `
        <label class="lrt-item lrt-toggle">${text2(title, desc)}<input type="checkbox" data-p="${path}"></label>`;
var pSelect = (path, title, desc, list2) => item(title, desc, `<select class="text_pole" data-p="${path}">${opts(list2)}</select>`);
var pRange = (path, title, desc, min, max, step) => item(title, desc, range(`data-p="${path}"`, min, max, step, `data-p-v="${path}"`));
var gToggle = (path, title, desc = "") => `
        <label class="lrt-item lrt-toggle">${text2(title, desc)}<input type="checkbox" data-g="${path}"></label>`;
var gSelect = (path, title, desc, list2) => item(title, desc, `<select class="text_pole" data-g="${path}">${opts(list2)}</select>`);
var pColour = (path, title, desc) => item(title, desc, `<div class="lrt-colour"><input type="color" data-p-color="${path}"><input type="text" class="text_pole lrt-hex" data-p="${path}" placeholder="theme default" spellcheck="false"><div class="menu_button menu_button_icon fa-solid fa-xmark" data-p-clear="${path}" title="Use the theme default colour"></div></div>`);
var pcSelect = (pc, title, desc) => item(title, desc, `<select class="text_pole" data-pc="${pc}"></select>`);
var SIDE_KEYS = [["t", "Top"], ["r", "Right"], ["b", "Bottom"], ["l", "Left"]];
var sideBox = (path, title, desc, { own = "Style's own", setL = "Set", max = 40 } = {}) => `
        <div class="lrt-item lrt-corners lrt-sides" data-sides="${path}" data-sd-max="${max}">${text2(title, desc)}
          <div class="lrt-item-control">
            <div class="lrt-seg" role="radiogroup">
              <button type="button" data-sd-mode="own">${own}</button><button type="button" data-sd-mode="set">${setL}</button>
            </div>
            <div class="lrt-cn-box" data-when="${path}.mode=set">
              <div class="lrt-cn-grid">${SIDE_KEYS.map(([k, label2]) => `
                <label class="lrt-cn" title="${label2}"><span class="lrt-sd-l">${label2}</span><input type="number" class="text_pole" min="0" max="${max}" step="1" data-sd="${k}" aria-label="${label2}"><span>px</span></label>`).join("")}
              </div>
              <label class="lrt-cn-link"><input type="checkbox" data-sd-link> <span>All four the same</span></label>
            </div>
          </div>
        </div>`;
var CORNER_KEYS = [["tl", "Top left"], ["tr", "Top right"], ["bl", "Bottom left"], ["br", "Bottom right"]];
var cornerBox = (path, title, desc, { messages = false, extra = "" } = {}) => `
        <div class="lrt-item lrt-corners" data-corners="${path}">${text2(title, desc)}
          <div class="lrt-item-control">
            <div class="lrt-seg" role="radiogroup">
              <button type="button" data-cn-mode="look">Theme default</button>${messages ? '<button type="button" data-cn-mode="messages">As the messages</button>' : ""}<button type="button" data-cn-mode="custom">Custom</button>
            </div>
            <div class="lrt-cn-box" data-when="${path}.mode=custom">
              <div class="lrt-cn-grid">${CORNER_KEYS.map(([k, label2]) => `
                <label class="lrt-cn" title="${label2}"><i class="lrt-cn-ico lrt-cn-${k}" aria-hidden="true"></i><input type="number" class="text_pole" min="0" max="200" step="1" data-cn="${k}" aria-label="${label2}"><span>px</span></label>`).join("")}
              </div>
              <label class="lrt-cn-link"><input type="checkbox" data-cn-link> <span>All four the same</span></label>${extra}
            </div>
          </div>
        </div>`;
var sub = (label2) => `<h5 class="lrt-subhead">${label2}</h5>`;
var why = (path, row) => `<div class="lrt-why-row" data-why="${path}">${row}</div>`;
var pSeg = (path, title, desc, list2, { grid = false, swatch = null } = {}) => item(title, desc, `<div class="lrt-seg${grid ? " lrt-seg-grid" : ""}${swatch ? " lrt-seg-sw" : ""}" role="radiogroup" aria-label="${esc2(title)}" data-seg="${path}">${list2.map(([v, l]) => `<button type="button" role="radio" aria-checked="false" data-v="${v}">${swatch ? `<i class="lrt-sw" style="background:${swatch(v)}"></i>` : ""}<span>${esc2(l)}</span></button>`).join("")}</div>`);
var WSP_LOOKS = [["st", "SillyTavern's"], ["wide", "Wide"], ["ws", "Workspace"]];
var WSP_PER = [["", "Same as all"], ...WSP_LOOKS];
var gSeg = (path, title, desc, list2) => item(title, desc, `<div class="lrt-seg" role="radiogroup" aria-label="${esc2(title)}" data-gseg="${path}">${list2.map(([v, l]) => `<button type="button" role="radio" aria-checked="false" data-v="${v}"><span>${esc2(l)}</span></button>`).join("")}</div>`);
var pCustom = (path, title, desc, kind, ph) => item(title, desc, `<div class="lrt-custom"><input type="text" class="text_pole lrt-custom-in" data-p="${path}" placeholder="${esc2(ph)}" spellcheck="false" autocomplete="off"><small class="lrt-parse" data-parse="${path}" data-parse-kind="${kind}"></small></div>`, { cls: "lrt-item-wide" });
var SWATCH = { edge: "var(--lrt-line-strong, #777)", accent: "var(--lrt-accent)", warm: "var(--lrt-warm, var(--lrt-accent))", accent2: "var(--lrt-accent2, var(--lrt-accent))", text: "var(--lrt-text, #ddd)", line: "var(--lrt-line-strong, #777)", accentline: "var(--lrt-accent-line, var(--lrt-accent))", muted: "var(--lrt-muted, #999)", speaker: "conic-gradient(#e0705a, #e0c35a, #5ac38a, #5a8ae0, #b05ae0, #e0705a)", custom: "repeating-linear-gradient(45deg, #888 0 3px, #444 3px 6px)" };
var key = (root2, pre, name2) => `${root2}.${pre ? pre + name2[0].toUpperCase() + name2.slice(1) : name2}`;
var partColour = (root2, pre, title, desc, colors = AV_COLORS) => `
  ${why(key(root2, pre, "color"), pSeg(key(root2, pre, "color"), title, desc, colors, { swatch: (v) => SWATCH[v] }))}
  ${when(`${key(root2, pre, "color")}=custom`, why(key(root2, pre, "color"), pColour(key(root2, pre, "hex"), "Your own colour", "")))}
  ${why(key(root2, pre, "alpha"), pRange(key(root2, pre, "alpha"), "Strength", "How solid the colour is", 0, 100, 1))}`;
var partLine = (root2, pre, onTitle, onDesc, lines, colors = AV_COLORS, onKey3 = null) => `
  ${why(`${root2}.${onKey3 || pre || "border"}`, pToggle(`${root2}.${onKey3 || pre || "border"}`, onTitle, onDesc))}
  ${why(key(root2, pre, "line"), pSeg(key(root2, pre, "line"), "Line", "", lines, { grid: true }))}
  ${when(`${key(root2, pre, "line")}=custom`, why(key(root2, pre, "css"), pCustom(key(root2, pre, "css"), "Custom line", "Thickness, line and colour in any order, the way CSS writes a border. What you leave out comes from the rows below", "line", "3px solid #000000")))}
  ${why(key(root2, pre, "thick"), pRange(key(root2, pre, "thick"), "Thickness", "Double needs at least 3 px to show both lines", 0.5, 12, 0.5))}
  ${partColour(root2, pre, "Colour", "A colour from the palette follows it; Speaker uses each character's colour", colors)}`;
var avColour = (pre, title, desc) => partColour("av", pre, title, desc);
var avLine = (pre, onTitle, onDesc, lines) => partLine("av", pre, onTitle, onDesc, lines);
var partFrom = (part, noun, lead = `This ${noun} starts from`) => `
        <div class="lrt-avfrom" data-part="${part}">
          <div class="lrt-avfrom-text"><small>${lead}</small><b class="lrt-pf-name">Plain</b></div>
          <span class="lrt-avfrom-n lrt-pf-n"></span>
          <div class="lrt-avfrom-tools">
            <button type="button" class="menu_button lrt-pf-save" title="Keep these choices as a style of your own, to start any theme's ${noun} from"><i class="fa-solid fa-bookmark"></i>Save as a style…</button>
            <button type="button" class="menu_button lrt-pf-switch"><i class="fa-solid fa-shuffle"></i>Start from another style…</button>
            <button type="button" class="menu_button lrt-pf-reset" title="Every row back to the style's"><i class="fa-solid fa-rotate-left"></i><span class="lrt-pf-reset-l">Reset to the style</span></button>
          </div>
        </div>`;
var glyphPicks = (path) => `<div class="lrt-glyphs">${BREAK_GLYPHS.map((g) => `<button type="button" class="lrt-glyph" data-glyph-for="${path}" data-glyph="${esc2(g)}">${esc2(g)}</button>`).join("")}</div>`;
var when = (cond, body) => `<div data-when="${cond}">${body}</div>`;
var COLOUR_HINTS = {
  bg: "Behind everything, where nothing else is drawn",
  stripe: "The column behind each avatar, the rail and the bars",
  gold: "Highlights, names, open menu items and buttons",
  accent2: "Your name in chat, and small tags and badges on dark areas",
  hint: "Notes under settings, placeholders, token counts and the / command list. Clear it for automatic; lightened if too dark to read",
  text: "Text on dark areas: menus, bars and panels (lightened if too dark to read)",
  head: "Character names and the headings in menus and popups. Empty: the theme's own",
  chatText: "The plain message text, not dialogue or italics. Empty: the theme's own",
  userText: "The plain text of your own messages, so it can differ from the character's. Empty: the same as theirs",
  userQuote: "Dialogue in your own messages. Empty: the same as the character's",
  userEdge: "The border around your messages, where the box has one. Empty: the style's own",
  userEm: "Italics in your own messages. Empty: the same as the character's",
  parch: "The paper behind each message",
  ink: "Text on the parchment",
  inkQuote: "Dialogue and names on the parchment",
  inkEm: "Italics on the parchment",
  rule: "Rules, dividers and corner filigree on the parchment",
  surface: "Panels, the rail, the top bar and the message box",
  muted: "Secondary text: times, counts, descriptions",
  bubbleChar: "Behind the character's messages",
  bubbleUser: "Behind your messages",
  quote: 'Text inside "quotes"',
  em: "Text inside *asterisks*",
  warm: "Anything live: the message being written, the stop button"
};
var PAPER_HINTS = {
  bg: "Behind the chat column: the desk around the page",
  paper: "The page the chat is written on. Empty: the same as Background"
};
var MODERN_HINTS = {
  text: "Menus, panels and bars. Also the message text, unless Chat text is set",
  em: "Text inside *asterisks*"
};
var hiddenOwn = (pc) => OWN_LOOKS.filter((id) => unlisted(pc, id)).map((id) => [id, EARLIER, "hidden"]);
var notSame = (pc) => ([id]) => !SAME_AS_OWN[pc]?.[id];
var partList = (dflt, rest, pc = "") => [dflt, ...sortChoices([...partChoices("Plain", pc), ...rest], pc), ...hiddenOwn(pc)];
var THINKING_LIST = [THINKING_STYLES[0], ["values", "The rows below"], ...partList(["_", ""], familyOptions("thinking").filter(notSame("thinking")), "thinking").slice(1)];
var BREAK_LIST = [BREAK_STYLES[0], ["values", "The rows below"], ...partList(["_", ""], familyOptions("hr"), "hr").slice(1)];
var COMPOSER_LIST = [["values", "The rows below"], ["look", "A brought-in style's own design"], ...COMP_ART, ...familyOptions("composer").filter(notSame("composer"))];
var PANELS_LIST = [["values", "The rows below"], ["look", "A brought-in style's own panels"], ...familyOptions("panels")];
var CHROME_LIST = partList(["look", "The theme's own style"], PORT_LOOKS.map((id) => [id, lookName(id)]));
var ALL_COLOUR_GROUPS = [
  ["Page and surfaces", "page", ""],
  ["Accents", "accents", ""],
  ["Message backgrounds", "messages", "messages|box|Messages → Box"],
  ["Message text", "msgtext", "fonts|msgtext|Fonts → Message text"],
  ["Dialogue", "dialogue", "fonts|speech|Fonts → Dialogue"],
  ["Italics", "actions", "fonts|actions|Fonts → Actions and thoughts"],
  ["Interface text", "uitext", "fonts|uitext|Fonts → SillyTavern UI"],
  ["Decoration", "deco", "messages|decor|Messages → Decorations"],
  ["Wax seals", "seals", "messages|decor|Messages → Decorations"]
  // 3.75
];
function colorRowsHtml(look, group) {
  const hints = { ...COLOUR_HINTS, ...isModern(look) ? MODERN_HINTS : {}, ...PAPER_LOOKS.includes(look) ? PAPER_HINTS : {} };
  const fields = new Map(colorFieldsFor(look));
  if (group === "all") {
    for (const [k, l] of [["accent2", "Second accent"], ["warm", "Warm accent"], ["stripe", "Stripe and rail"], ["hint", "Helper text"], ["waxChar", "The character's wax"], ["waxUser", "Your wax"]]) if (!fields.has(k)) fields.set(k, l);
    return ALL_COLOUR_GROUPS.map(([label2, g, home]) => {
      if (g === "page") {
        const keys2 = COLOR_GROUPS.page.filter((k) => fields.has(k));
        return `<div class="lrt-allcol-head">${sub(label2)}</div>` + keys2.map((k) => colour(k, esc2(fields.get(k)), hints[k] || "")).join("") + pRange("colors.stripeA", "Stripe strength", "How solid the column behind the avatar is", 0, 1, 0.01);
      }
      const keys = COLOR_GROUPS[g].filter((k) => fields.has(k));
      if (!keys.length) return "";
      const [pg, sec, where2] = home.split("|");
      const go = home ? `<button type="button" class="lrt-col-go" data-goto="${pg}|${sec}" title="Open ${esc2(where2)}"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i><span>${esc2(where2)}</span></button>` : "";
      return `<div class="lrt-allcol-head">${sub(label2)}${go}</div>` + keys.map((k) => colour(k, esc2(fields.get(k)), hints[k] || "")).join("");
    }).join("");
  }
  return COLOR_GROUPS[group].filter((k) => fields.has(k)).map((k) => colour(k, esc2(fields.get(k)), hints[k] || "")).join("");
}
function sealSide(who, label2, colorKey) {
  return `
        <div class="lrt-sub"><h5>${label2}</h5>
          ${colour(colorKey, "Colour", who === "char" ? "The character's wax" : "Your wax")}
          ${item("Mark", "Pressed into the middle of the seal", `<select class="text_pole" data-seal="${who}Icon">${opts(SEAL_ICONS)}</select>`)}
          ${item("Letter", "One or two characters", `<input type="text" class="text_pole" maxlength="2" data-seal="${who}Letter" placeholder="e.g. L">`, { id: `lrt-letter-${who}` })}
          ${item(`Icon name <i class="fa-solid lrt-fa-preview" data-fa-preview="${who}"></i>`, "A Font Awesome icon, e.g. dragon, skull, fa-brands fa-github", `<input type="text" class="text_pole" data-seal="${who}Fa" placeholder="dragon">`, { id: `lrt-fa-${who}` })}
          ${item("Seal image URL", "Replaces the whole seal with your own image", `<input type="text" class="text_pole" data-url="${who === "char" ? "sealChar" : "sealUser"}" placeholder="https://…">`)}
        </div>`;
}
var pieceBar = (kind, title, desc) => item(title, desc, `
          <select id="lrt-${kind}" class="text_pole lrt-q-${kind}"></select>
          <div class="menu_button menu_button_icon fa-solid fa-floppy-disk" id="lrt-${kind}-save" title="Save these as a new ${kind === "palette" ? "palette" : "font set"}"></div>
          <div class="menu_button menu_button_icon fa-solid fa-trash" id="lrt-${kind}-del" title="Delete this saved ${kind === "palette" ? "palette" : "font set"}"></div>`);
var nameColour = (key2, title, desc) => item(title, desc, `<div class="lrt-colour"><input type="color" data-name-color="${key2}"><input type="text" class="text_pole lrt-hex" data-name="${key2}" placeholder="theme default" spellcheck="false"><div class="menu_button menu_button_icon fa-solid fa-xmark" data-name-clear="${key2}" title="Use the theme default colour"></div></div>`);
var colours = (group) => `<div class="lrt-colors" data-colors="${group}"></div>`;
var page2 = (id, label2, intro, body) => `
    <div class="lrt-tab-panel" data-tab-panel="${id}" data-tab-label="${label2}" hidden>
      ${intro ? `<p class="lrt-note lrt-page-intro">${intro}</p>` : ""}${body}
    </div>`;
var startSelects = () => `
        <div class="lrt-start-box">
          <h4 class="lrt-start-h"><i class="fa-solid fa-swatchbook"></i>Theme</h4>
          <p class="lrt-start-d">A theme is your own collection of choices: everything on these pages. Pick one to show it; Save keeps it as it is now, and Restore puts it back to its last save. New theme starts one from a style.</p>
          <div class="lrt-start-row">
            <select class="text_pole lrt-q-theme" title="The theme showing everywhere"></select>
            <button type="button" class="menu_button menu_button_icon lrt-q-save" title="Save: keep this theme as it is now"><i class="fa-solid fa-floppy-disk"></i></button>
            <button type="button" class="menu_button menu_button_icon lrt-saveas" title="Save as new theme: make these choices a new theme; this one goes back to how it was saved"><i class="fa-solid fa-copy"></i></button>
            <button type="button" class="menu_button menu_button_icon lrt-lock" title="Lock this theme"><i class="fa-solid fa-lock-open"></i></button>
            <button type="button" class="menu_button menu_button_icon lrt-q-revert" title="Restore: go back to the last save of this theme"><i class="fa-solid fa-clock-rotate-left"></i></button>
            <button type="button" class="menu_button menu_button_icon lrt-keepcopy" title="Keep a copy: a copy of this theme as it is now, saved; you stay on this one and keep editing"><i class="fa-solid fa-clone"></i></button>
            <button type="button" class="menu_button menu_button_icon lrt-newtheme" title="New theme: a theme of your own, made from a style"><i class="fa-solid fa-plus"></i></button>
          </div>
          <p class="lrt-start-state lrt-q-state"></p>
          <div class="lrt-start-row lrt-start-phone"><span class="lrt-start-lbl"><i class="fa-solid fa-mobile-screen"></i> On phones</span><select class="text_pole lrt-q-phonetheme" title="The theme phones and tablets show; the computer keeps its own"></select></div>
          <p class="lrt-start-state lrt-q-device"></p>
        </div>
        <div class="lrt-start-box lrt-which">
          <h4 class="lrt-start-h"><i class="fa-solid fa-thumbtack"></i>Which theme shows</h4>
          <p class="lrt-start-d">Pin a theme to this chat, or to its character or group, and it shows whenever that chat is open. Light and dark can switch by themselves. A pin comes first, then the phone's own theme, then light and dark.</p>
          <div class="lrt-start-row"><label class="lrt-start-lbl" for="lrt-pin-chat"><i class="fa-solid fa-comment"></i> This chat</label><select id="lrt-pin-chat" class="text_pole lrt-pin" data-pin="chat"></select></div>
          <div class="lrt-start-row"><label class="lrt-start-lbl lrt-pin-who-lbl" for="lrt-pin-who"><i class="fa-solid fa-user"></i> This character</label><select id="lrt-pin-who" class="text_pole lrt-pin" data-pin="who"></select></div>
          <div class="lrt-start-row"><label class="lrt-start-lbl" for="lrt-auto-mode"><i class="fa-solid fa-circle-half-stroke"></i> Light and dark</label><select id="lrt-auto-mode" class="text_pole lrt-auto" data-auto="mode">
            <option value="off">Off</option><option value="system">Follow the device's setting</option><option value="time">By the clock</option></select></div>
          <div class="lrt-auto-more">
            <div class="lrt-start-row"><label class="lrt-start-lbl" for="lrt-auto-light"><i class="fa-solid fa-sun"></i> Light</label><select id="lrt-auto-light" class="text_pole lrt-auto lrt-auto-theme" data-auto="light"></select><input type="time" class="text_pole lrt-auto lrt-auto-at" data-auto="lightAt" aria-label="Light from"></div>
            <div class="lrt-start-row"><label class="lrt-start-lbl" for="lrt-auto-dark"><i class="fa-solid fa-moon"></i> Dark</label><select id="lrt-auto-dark" class="text_pole lrt-auto lrt-auto-theme" data-auto="dark"></select><input type="time" class="text_pole lrt-auto lrt-auto-at" data-auto="darkAt" aria-label="Dark from"></div>
          </div>
          <p class="lrt-start-state lrt-q-why"></p>
        </div>
        <div class="lrt-start-box">
          <h4 class="lrt-start-h"><i class="fa-solid fa-wand-magic-sparkles"></i>Style</h4>
          <p class="lrt-start-d">A style is a ready-made set of choices, built in and never changed. Applying one sets this theme's choices from it (you're asked whether to keep your changes); edit from there and save it as a theme. To try a style without touching this theme, use New theme (+) and start it from that style.</p>
          <div class="lrt-start-row"><select class="text_pole lrt-q-look" title="Apply a style to this theme">${opts(FINISHES.map(([id, name2]) => [id, name2]))}</select></div>
          <p class="lrt-start-state">Shows the style this theme was made from.</p>
        </div>`;
var PART_PAGES = [
  ["box", "p-box", "Message box", "fa-message", "chat", "The shell each message sits in: its look, fill, border, corners, shadow and space inside."],
  ["avatar", "p-avatar", "Avatar", "fa-circle-user", "chat", "The picture by each message: its kind, shape, frame, border and glow."],
  ["names", "p-names", "Names", "fa-signature", "chat", "Only the speaker's name on each message: its lettering (font, size, capitals, glow, underline), any name plate, and where it sits. Text and fonts never changes it."],
  ["text", "p-text", "Text and fonts", "fa-font", "chat", "Everything but the names: the fonts for headings, messages and menus, and how message text, dialogue and actions look. The speaker's name is set under Names."],
  ["breaks", "p-breaks", "Scene breaks", "fa-minus", "chat", "The rule between scenes."],
  ["comp", "p-comp", "Typing box", "fa-keyboard", "chat", "Where you type, and its buttons."],
  ["pan", "p-pan", "Panels", "fa-window-maximize", "around", "SillyTavern's settings panels, lists and pop-ups."],
  ["bar", "p-bar", "Rail and menu", "fa-bars", "around", "The top bar or rail, its buttons and the menus."],
  ["bg", "p-bg", "Background", "fa-image", "around", "The picture or scene behind the chat, its wallpaper and tint."],
  ["icons", "p-icons", "Icons", "fa-icons", "around", "The icon set, and single icons swapped."],
  ["colours", "p-colours", "Colours", "fa-palette", "around", "The palette, and every colour in it."]
];
var STYLE_TABS = PART_PAGES.filter(([k]) => ["box", "avatar", "names", "comp", "pan", "bar"].includes(k)).map(([k, , t, i]) => [k, t, i]);
function homePage() {
  return page2("home", "Home", "", section("home", "Your theme", '<div class="lrt-home" id="lrt-home"></div>', { icon: "fa-house" }));
}
function partPages() {
  return PART_PAGES.map(([part, id, title, icon, , desc]) => page2(id, title, "", section("gal-" + part, title, `
        <div class="lrt-gal" data-part="${part}" data-title="${title}" data-icon="${icon}" data-desc="${desc.replace(/"/g, "&quot;")}"></div>${part === "names" ? '<div class="lrt-gal-place" data-seg="onbox.tab"></div>' : ""}`, { icon, cls: "lrt-gal-sec" })).replace('class="lrt-tab-panel"', 'class="lrt-tab-panel lrt-part-page"')).join("");
}
function themesPage() {
  return page2("themes", "Themes", "", section("themes", "Themes", `
        <div class="lrt-th-cols">
          <div class="lrt-th-list">
            <div class="lrt-th-listhead"><h4 class="lrt-gal-h">Your themes</h4>
              <button type="button" class="menu_button lrt-cz-tool" id="lrt-cz-import" title="Add a theme from a file, as a new theme"><i class="fa-solid fa-file-import"></i>Import theme</button></div>
            <div id="lrt-th-mine"></div>
            <h4 class="lrt-gal-h">Starter themes</h4>
            <p class="lrt-note">The old looks, as a set of picks. Click one to make a theme of your own from it.</p>
            <div class="lrt-sts" id="lrt-th-starters"></div>
          </div>
          <div class="lrt-thd">
            <div class="lrt-thd-head">
              <h2 id="lrt-thd-name"></h2><span class="lrt-thd-badge" id="lrt-thd-badge"></span>
              <span class="lrt-thd-sp"></span>
              <button type="button" class="menu_button lrt-cz-tool lrt-lock" title="Lock this theme"><i class="fa-solid fa-lock-open"></i><span class="lrt-lock-l">Lock</span></button>
              <button type="button" class="menu_button lrt-cz-tool" data-press="lrt-dup" title="A copy of this theme, and switch to it"><i class="fa-solid fa-copy"></i>Duplicate</button>
              <button type="button" class="menu_button lrt-cz-tool" id="lrt-cz-export" title="This theme on its own, with its styles, as a file to keep or share"><i class="fa-solid fa-file-export"></i>Export</button>
              <details class="lrt-thd-more"><summary class="menu_button lrt-cz-tool" title="More"><i class="fa-solid fa-ellipsis"></i></summary>
                <div class="lrt-thd-menu">
                  <button type="button" class="lrt-saveas" title="Make these choices a new theme; this one goes back to how it was saved"><i class="fa-solid fa-code-branch"></i>Save as new</button>
                  <button type="button" data-press="lrt-rename"><i class="fa-solid fa-pen"></i>Rename</button>
                  <button type="button" id="lrt-cz-reset" title="Every setting on every page back to this theme's starting point"><i class="fa-solid fa-rotate-left"></i>Reset all</button>
                  <button type="button" class="caution" data-press="lrt-del"><i class="fa-solid fa-trash"></i>Delete</button>
                </div></details>
            </div>
            <p class="lrt-note">A theme is one pick per part. Change a pick here or on the part's page; Save keeps it.</p>
            <div id="lrt-thd-rows"></div>
            <p class="lrt-note lrt-thd-foot">Export saves the theme with every style it uses, so it opens the same on another computer.</p>
          </div>
        </div>`, { icon: "fa-layer-group" }));
}
function overviewPage() {
  return page2("overview", "Overview", "", `
      ${section("start", "Start", `
        <div class="lrt-start">${startSelects()}</div>
        <h4 class="lrt-cards-title">Pages</h4>
        <div class="lrt-cards" id="lrt-cards"></div>`, { icon: "fa-house" })}`);
}
function messagesPage() {
  return page2("messages", "Messages", "", `
      ${section("box", "Box", `
        ${partFrom("box", "message box")}
        ${pcSelect("layout", "Design", "Plain and Yggdrasil's styles use the settings below; a brought-in style's design brings its own box, spacing, buttons and swipes. The avatar keeps your Avatar settings")}
        ${when("$lay=ygg", pSelect("chat.style", "Look", "Theme default is Card for Parchment, Moonlit and Glass, and Bubble for Tavern and Holographic", CHAT_STYLES))}
        ${when("$box=yes", `
          ${pSeg("box.fill", "Fill", "The box's colour and surface, or none: the text sits straight on the chat's background", [["own", "The look's own"], ["none", "None"]])}
          ${when("box.fill=own,undefined,", pSelect("chat.mesSurface", "Surface", "What the box is made of, laid over its colour: any style's paper, glass or texture", MES_SURFACES))}
          ${pSelect("chat.mesEdge", "Paper edge", "Tear or punch the box like a page, on any style. Takes the shadow off, since it would be cut too. Theme default: Parchment tears its top and bottom", MES_EDGES)}
          ${sub("Border")}
          ${why("chat.mesBorder", pSelect("chat.mesBorder", "Drawn from", "The rows below, or a whole border drawing from one of the styles", [["values", "The rows below"], ["look", "A brought-in design's own border"], ...BOX_BORDER_ART]))}
          ${when("$boxd=line", `
            <p class="lrt-note">The brought-in design keeps its own border. These change it; each starts as the design's own.</p>
            ${pColour("box.dEdge", "Border colour", "Empty: the design's own")}
            ${pRange("box.dThick", "Thickness", "In pixels. -1: the design's own", -1, 8, 1)}`)}
          ${when("$boxd=plain", '<p class="lrt-note">This design draws no line round the box. Pick The rows below to give it one.</p>')}
          ${when("$boxd=tile", `<p class="lrt-note">This design's border is a drawing of its own. Pick The rows below to swap it for a line.</p>`)}
          ${partLine("box", "", "Border", "The line round the box. Off keeps your line, thickness and colour for when you turn it back on", BOX_LINES, BOX_COLORS)}
          ${why("box.sides", pSeg("box.sides", "Which sides", "", BOX_SIDES))}
          ${sub("Inner line")}
          ${partLine("box", "inner", "Inner line", "A line inset into the box, like a frame inside a page", BOX_LINES, BOX_COLORS)}
          ${why("box.innerIn", pRange("box.innerIn", "Inset", "How far in from the edge", 0, 30, 1))}
          ${sub("Space")}
          ${sideBox("box.padSides", "Space round the text", "Between the box's edges and its text: one size all round (the slider below), or each side in pixels. With the picture inside the box, the side by the picture is Avatar → Space between picture and text", { own: "All round", setL: "Each side", max: 120 })}
          ${when("box.padSides.mode=own,undefined,", why("box.pad", pRange("box.pad", "Space inside the box", "Padding between the edge of the message box and its text (three quarters of it above and below). 0: the style's own", 0, 40, 1)))}
          ${when("chat.avPlace=inside", `
            ${pRange("box.avPadX", "Picture: space from the box's side", "How far the picture sits in from the box's edge. 0: flush against it. -1: the same as the text's left side", -1, 80, 1)}
            ${pRange("box.avPadY", "Picture: space from the top and bottom", "0: flush against the box's top and bottom. -1: the same as the text. A panel flush on all three sides takes the box's corner rounding", -1, 80, 1)}`)}
          ${sub("Shape")}
          ${pSeg("onbox.shape", "Box shape", "Cut from the box, with its own outline. The box's border and shadow rest while a shape is on", BOX_SHAPES, { grid: true })}
          ${when("onbox.shape=banner,chamfer,notch,ticket", `
            ${when("onbox.shape=banner,chamfer,notch", pRange("onbox.shapeDepth", "Depth", "How deep the points or cut corners go", 4, 60, 1))}
            ${pSeg("onbox.shapeLine", "Outline", "", SHAPE_LINES)}
            ${when("onbox.shapeLine=single,double", `
              ${pSeg("onbox.shapeColor", "Colour", "", ORN_COLORS, { grid: true })}
              ${when("onbox.shapeColor=custom", pColour("onbox.shapeHex", "Your own colour", ""))}
              ${pRange("onbox.shapeWidth", "Thickness", "", 0.5, 6, 0.5)}
              ${pToggle("onbox.shapeGlow", "Glow", "Neon light along the outline")}`)}`)}
          ${sub("Shadow or glow")}
          ${why("chat.mesShadow", pSelect("chat.mesShadow", "Drawn from", "The rows below, or a whole depth drawing from one of the styles", [["values", "The rows below"], ["look", "A brought-in design's own depth"], ...BOX_SHADOW_ART]))}
          ${why("box.shadow", pSeg("box.shadow", "Shadow or glow", "A shadow under the box, or light round it", BOX_SHADOWS, { grid: true }))}
          ${when("box.shadow=custom", why("box.shadowCss", pCustom("box.shadowCss", "Custom shadow", "A CSS box-shadow, e.g. 0 10px 26px rgb(0 0 0 / .3). Several can be joined with commas", "shadow", "0 10px 26px rgb(0 0 0 / .3)")))}
          ${when("box.shadow=soft,strong,glow,hard", `
            ${why("box.shadowSize", pRange("box.shadowSize", "Size", "How far it spreads", 0, 60, 1))}
            ${partColour("box", "shadow", "Colour", "For a glow or a hard offset", BOX_COLORS)}`)}
          ${sub("Corners")}
          ${cornerBox("chat.mesCorner", "Corners", "A torn paper edge (Paper edge) keeps its torn shape. Theme default: Holographic's angled corner, Tavern's small corner by the avatar", { extra: `
              <label class="lrt-cn-link"><input type="checkbox" data-p="chat.mesCorner.cut"> <span>Cut at an angle instead of rounded</span></label>
              <label class="lrt-cn-link"><input type="checkbox" data-p="chat.cornerMirror"> <span>Mirror on your messages when they sit on the other side</span></label>` })}`)}
        <div class="lrt-only-asgard">
          ${item("Paper texture image URL", "Replaces the generated grain on the parchment", '<input type="text" class="text_pole" data-url="paper" placeholder="https://…">')}
        </div>
        ${slider("paperA", "Opacity", "How much of the background shows through each message", 40, 100, 5)}
        ${slider("gap", "Space between messages", "Gap between one message and the next", 0, 48, 2)}
        ${pSelect("chat.divLine", "Line between messages", "A line across the gap, halfway between one message and the next (the space above it is the same as below)", [["none", "None"], ["solid", "Solid"], ["dashed", "Dashed"], ["dotted", "Dotted"], ["double", "Double"]])}
        ${when("chat.divLine=solid,dashed,dotted,double", `
          ${pSeg("chat.divColor", "Colour", "", [["line", "Line"], ["muted", "Muted text"], ["text", "Text"], ["accent", "Accent"], ["warm", "Warm accent"], ["accent2", "Second accent"], ["custom", "Your own"]], { grid: true })}
          ${when("chat.divColor=custom", pColour("chat.divHex", "Your own colour", ""))}
          ${pRange("chat.divAlpha", "Strength", "", 5, 100, 1)}
          ${pRange("chat.divThick", "Thickness", "Double needs at least 3", 1, 12, 1)}
          ${pRange("chat.divLen", "Length", "How much of the chat's width it spans", 5, 100, 1)}
          ${pSeg("chat.divAlign", "Sits", "Where a line shorter than the chat sits", [["left", "Left"], ["center", "Centre"], ["right", "Right"]])}
          ${pToggle("chat.divFade", "Fade at the ends", "The line fades out towards both ends")}`)}
        ${pSelect("chat.userSide", "Alternate sides", "Put your own messages on the other side, in any look", USER_SIDES)}
        ${pSelect("chat.speakers", "Telling speakers apart", "A mark that sets your messages apart from the character's, in any style", SPEAKER_MARKS)}
        ${sub("Colours")}
        ${when("box.fill=none", `<p class="lrt-note">Box → Fill is None, so the box colours below don't show.</p>`)}
        ${colours("messages")}`, { icon: "fa-message" })}
      ${section("pcard", "Portrait card", `
        ${when("$av=panel", '<p class="lrt-note">Avatar → Kind is Panel, which draws instead of the card while it is picked. The Lore used rows below still apply.</p>')}
        <p class="lrt-note">Each message as one card: a large picture on the left that fades into a dark band with the name and the details, the message in the middle, and its buttons and swipes beside it, under it or between messages. On phones it can go flat: a small picture, the name, a line, then the details.</p>
        ${when("$lay=fam", '<p class="lrt-note">A brought-in message design (Box → Design) draws its own box, so the card rests while one is chosen.</p>')}
        ${pToggle("pcard.on", "Draw messages as portrait cards", "Your Box, Avatar and Name settings rest on the card; the colours, fonts and Details still apply")}
        ${when("pcard.on=true", `
          ${pRange("pcard.width", "Picture width", "On computers. Phones narrow it to fit", 160, 360, 5)}
          ${pSeg("pcard.shape", "Picture shape", "Width to height. The width is Picture width; a long reply never stretches it", PCARD_SHAPES)}
          ${pRange("pcard.fade", "Fade starts", "How far down the picture the dark band begins", 10, 80, 1)}
          ${pToggle("pcard.art", "Use the full-size picture", "Sharper than the avatar thumbnail at this size")}
          ${pToggle("pcard.travel", "Travels down long messages", "The picture keeps its shape at the top of the card; with this on it follows you, with its name and details, as you scroll a long reply")}
          ${sub("Buttons and swipes")}
          ${pSelect("pcard.actions", "Where they sit", "A column on the right, a bar joined to the bottom of the card, a bar in the gap under it, or SillyTavern's own row", PCARD_ACTIONS)}
          ${when("pcard.actions=side,bar,between", pSeg("pcard.swipes", "Swipes", "Numbers: every swipe up to five, then 1 … 6 7 8 … 12 with a count that opens them all", PCARD_SWIPES))}
          ${pToggle("pcard.latest", "Ring the newest message", "An accent ring round the last message")}
          ${sub("On phones")}
          ${pSeg("pcard.phone", "Phones", "Flat puts the details on the name line and the buttons in a bar under the text", PCARD_PHONES)}
          <p class="lrt-note">To put the details in the band: Characters → Details → Where they sit → On the portrait card's picture. Every arrangement and shape works there, and Labelled list shows each with its name.</p>`)}
        ${sub("Lore used")}
        <p class="lrt-note">On or off for each theme (on for your computer theme, off for your phone theme, say). How the chips look is shared by every theme.</p>
        ${pToggle("pcard.loreShow", "Lore used under each reply", "Chips naming the lorebook entries that went into the reply; a chip opens the entry in Lorekeeper. Lorekeeper 2.4.0 records them, for replies written from now on. Works with any layout, not only the card")}
        ${when("$lore=on", `
          ${item("Chips shown", 'The rest wait behind "+N more", which opens them all. 0 shows every one', range('data-g="lore.loreMax"', 0, 30, 1))}
          ${gSeg("lore.loreAlways", "Always-on entries", "Entries that go into every reply", LORE_ALWAYS)}
          ${gSeg("lore.loreWhy", "What brought it in", "The keyword that matched (or the entry whose text pulled it in). Lorekeeper 2.5.0 records it, for replies written from now on", LORE_WHY)}
          ${gSeg("lore.loreClick", "Clicking a chip opens", "The card shows the lorebook, the entry, its keywords and its text, with a button to open it in Lorekeeper", LORE_CLICK)}
          ${gSeg("lore.loreGroup", "Order", "Grouped: each lorebook's name, then its entries", LORE_GROUP)}
          ${item("Lorebooks left out", "Click a lorebook to hide its chips (struck through: hidden). Lists the lorebooks this chat's replies used, then the rest", '<div class="lrt-lorehide" id="lrt-lorehide" role="group" aria-label="Lorebooks left out"></div>')}`)}`, { icon: "fa-id-badge" })}
      ${section("decor", "Decorations", `
        <p class="lrt-note">Ornaments for any style, in the theme's colours. Filigree is a Corner ornament below; the fleurons are under Names, and the parchment writing field under Typing box.</p>
        <div>
          ${toggle("lrt-ornate", "Gilded trim on torn parchment", "Only where the Torn parchment styles are used (message box, names, typing box, rail and menus): gilded lines, filigree and fleurons drawn into the paper")}
          ${sub("Corner ornaments")}
          ${pSeg("onbox.orn", "Corners", "A small drawing in each corner of the message box, in any style", ORN_KINDS, { grid: true })}
          ${when("onbox.orn=filigree", `<p class="lrt-note">Parchment's gold filigree, in the theme's accent. Not on a box drawn by a brought-in style, a box on the speaker's edge, or chats without a box.</p>`)}
          ${when("onbox.orn=deco,gothic,hud,vine,dot", `
            ${pSeg("onbox.ornColor", "Colour", "", ORN_COLORS, { grid: true })}
            ${when("onbox.ornColor=custom", pColour("onbox.ornHex", "Your own colour", ""))}
            ${pRange("onbox.ornSize", "Size", "", 12, 80, 1)}
            ${pRange("onbox.ornInset", "Inset", "How far in from the box's edge. Below 0 sits over the edge", -10, 30, 1)}
            ${pRange("onbox.ornAlpha", "Strength", "", 10, 100, 5)}`)}
          ${colours("deco")}
          ${sub("Wax seals")}
          ${toggle("lrt-seals-show", "Show wax seals", "A seal at the foot of every message")}
          <div id="lrt-seal-opts">
            ${item("Position", "Where the seal sits at the foot of the box", `<select class="text_pole" data-seal="position">${opts(SEAL_POSITIONS)}</select>`)}
            ${item("Size", "The seal's width on desktop (phones use 80%)", range('data-seal="size"', 28, 80, 1, 'id="lrt-seal-size-v"'))}
            ${item("Room above the seal", "Extra space between the message (and its buttons) and the seal, so it doesn't sit over anything", range('data-seal="gap"', 0, 80, 2, 'id="lrt-seal-gap-v"'))}
            ${sealSide("char", "Character", "waxChar")}
            ${sealSide("user", "You", "waxUser")}
          </div>
        </div>
`, { icon: "fa-stamp" })}
      ${section("chatparts", "Buttons and swipes", `
        ${pSelect("chat.swipes", "Swipes", "The arrows and count for other replies", SWIPE_STYLES)}
        ${sub("Layout")}
        ${pSeg("swc.layout", "Arrangement", "Style's own; the arrows and the number in one row; or the number stacked over or under the arrows", SWC_LAYOUTS, { grid: true })}
        ${when("swc.layout=around,after,before,numtop,numbottom", `
          ${pSeg("swc.side", "Side", "", SWC_SIDES)}
          ${pRange("swc.gap", "Space between", "", 0, 24, 1)}
          ${sideBox("swc.rowPad", "Space round the row", "Room round the arrows and the number together. Top: from the text or Lore used above. Bottom: from the box's bottom edge. Sides: from the text's edge")}`)}
        ${sub("Arrows")}
        ${pSeg("swc.aGlyph", "Arrow", "", SWC_GLYPHS, { grid: true })}
        ${when("swc.aGlyph=custom", `
          ${pSelect("swc.aSet", "Icon set", "Font Awesome: any free icon from fontawesome.com. A set: its whole library, by its own names (lucide.dev, tabler.io/icons, phosphoricons.com)", ICON_SET_CHOICES)}
          ${item("Left arrow", "Browse to pick one, or type an icon's name (e.g. angles-left, hand-point-left, arrow-left)", '<div class="lrt-icon-pick"><input type="text" class="text_pole" data-p="swc.aLeft" list="lrt-icon-names" spellcheck="false" autocomplete="off"><i class="lrt-icon-prev" data-icon-prev="swc.aLeft"></i>' + iconBrowse('select[data-p="swc.aSet"]') + "</div>")}
          ${pToggle("swc.aMirror", "Right arrow: the left one, mirrored")}
          ${when("swc.aMirror=false", item("Right arrow", "", '<div class="lrt-icon-pick"><input type="text" class="text_pole" data-p="swc.aRight" list="lrt-icon-names" spellcheck="false" autocomplete="off"><i class="lrt-icon-prev" data-icon-prev="swc.aRight"></i>' + iconBrowse('select[data-p="swc.aSet"]') + "</div>"))}
          <datalist id="lrt-icon-names"></datalist>`)}
        ${pSeg("swc.aShape", "Shape", "", SWC_ASHAPES, { grid: true })}
        ${pSeg("swc.aFill", "Fill", "", SWC_FILLS, { grid: true })}
        ${when("swc.aFill=custom", pColour("swc.aFillHex", "Your own fill", ""))}
        ${pSeg("swc.aBorder", "Border", "", SWC_BORDERS, { grid: true })}
        ${when("swc.aBorder=custom", pColour("swc.aBorderHex", "Your own border", ""))}
        ${pSeg("swc.aInk", "Colour", "", SWC_INKS, { grid: true })}
        ${when("swc.aInk=custom", pColour("swc.aInkHex", "Your own colour", ""))}
        ${pRange("swc.aSize", "Size", "0 keeps the style's own", 0, 48, 1)}
        ${sideBox("swc.aPad", "Swipe arrow padding", "Room inside each swipe arrow's box")}
        ${sub("The number")}
        ${pSeg("swc.format", "Format", "How the count reads. 2 shows only the reply you are on", SWC_FORMATS, { grid: true })}
        ${pSeg("swc.shape", "Shape", "", SWC_SHAPES, { grid: true })}
        ${pSeg("swc.fill", "Fill", "", SWC_FILLS, { grid: true })}
        ${when("swc.fill=custom", pColour("swc.fillHex", "Your own fill", ""))}
        ${pSeg("swc.border", "Border", "", SWC_BORDERS, { grid: true })}
        ${when("swc.border=custom", pColour("swc.borderHex", "Your own border", ""))}
        ${pSeg("swc.ink", "Text colour", "", SWC_INKS, { grid: true })}
        ${when("swc.ink=custom", pColour("swc.inkHex", "Your own text colour", ""))}
        ${pSeg("swc.font", "Font", "", SWC_FONTS, { grid: true })}
        ${pSeg("swc.bold", "Weight", "", SWC_BOLDS)}
        ${pRange("swc.size", "Size", "0 keeps the style's own", 0, 24, 1)}
        ${sideBox("swc.pad", "Swipe counter padding", "Room round the swipe number")}
        ${sub("Message buttons")}
        ${pSelect("chat.mesButtons", "Message buttons", "Edit, copy and the rest. The message's hover never moves or hides them", MES_BUTTONS)}
        ${pRange("chat.mesButtonSize", "Button size", "", 0.6, 1.6, 0.05)}
        ${pcSelect("mshover", "Hover", "What the message does when you point at it. Its buttons are never moved or hidden by it")}`, { icon: "fa-ellipsis" })}
      ${section("thinking", "Thinking", `
        ${pSelect("chat.thinking", "Drawn from", "How the AI's thinking (reasoning) shows above a reply: the style's own, the rows below, or a drawing", THINKING_LIST)}
        ${when("chat.thinking=values", `
          ${pSeg("think.show", "Where", "Above the reply, or out of sight until the lightbulb in the message's buttons is pressed", THINK_SHOWS)}
          ${sub("The line you click")}
          ${pSeg("think.header", "Shape", "", THINK_HEADERS)}
          ${pSeg("think.marker", "Mark", 'Before "Thought for…". The ring turns and [+] blinks while the AI thinks (not with motion off)', THINK_MARKERS, { grid: true })}
          ${pSeg("think.font", "Font", "For the line and the thoughts", THINK_FONTS)}
          ${pToggle("think.caps", "Capitals", "Small spaced capitals on the line")}
          ${pSeg("think.color", "Colour", "Of the line and the thoughts", THINK_COLORS, { grid: true })}
          ${when("think.color=custom", pColour("think.hex", "Your own colour", ""))}
          ${sub("The thoughts")}
          ${pRange("think.size", "Size", "Relative to the message text", 0.6, 1.2, 0.02)}
          ${pToggle("think.italic", "Italic", "")}
          ${pToggle("think.soft", "Pressed in", "Slightly soft, as typed through a carbon")}
          ${pToggle("think.tint", "Shaded behind", "A faint panel behind the thoughts")}
          ${pSeg("think.line", "Line beside them", "", THINK_LINES, { grid: true })}
          ${when("think.line=solid,dashed,fade", pSeg("think.lw", "Thickness", "", [[1, "1px"], [2, "2px"]]))}`)}
        ${when("$thkdraw=yes", `
          <p class="lrt-note">A brought-in design keeps its line, marks and frame. These change the thoughts inside it; each starts as the design's own.</p>
          ${pRange("think.dSize", "Size", "Relative to the message text. 0: the design's own", 0, 1.4, 0.02)}
          ${pSeg("think.dFont", "Font", "", THINK_DFONTS)}
          ${pSeg("think.dItalic", "Slant", "", THINK_DITALICS)}
          ${pColour("think.dHex", "Colour", "Empty: the design's own")}`)}`, { icon: "fa-brain" })}
      ${section("breaks", "Lines", `
        <p class="lrt-note">A line with only <code>---</code> or <code>***</code> in a message becomes a scene break.</p>
        ${pSelect("breaks.style", "Scene breaks", "The style's own, the rows below, or a drawing", BREAK_LIST)}
        ${when("breaks.style=values", `
          ${pSeg("breaks.line", "Line", "", BREAK_LINES, { grid: true })}
          ${pToggle("breaks.fade", "Fade at the ends", "The line fades out towards both sides")}
          ${pSeg("breaks.orn", "Ornament", "A character in the middle of the line, or three in a row", BREAK_ORNS)}
          ${when("breaks.orn=one,three", `
            ${item("Character", "A character or two, or a Font Awesome icon name such as feather, moon or dragon", `
              <input type="text" class="text_pole" data-p="breaks.glyph" maxlength="40" spellcheck="false">
              ${glyphPicks("breaks.glyph")}`)}
            ${pRange("breaks.size", "Ornament size", "Relative to the message text", 0.6, 3, 0.1)}`)}
          ${pColour("breaks.color", "Colour", "Leave empty for the theme default")}
          ${pRange("breaks.thick", "Line thickness", "In pixels", 1, 6, 1)}
          ${pSeg("breaks.width", "Length", "How much of the message it spans", BREAK_LENGTHS.slice(1))}
          ${pRange("breaks.width", "Exact length", "Of the message, in %", 10, 100, 5)}
          ${pRange("breaks.space", "Space around it", "Above and below, in lines", 0.2, 4, 0.1)}`)}
        ${when("$hrown=yes", `
          ${pSeg("breaks.dWidth", "Length", "How much of the message it spans. Own: as the drawing comes", BREAK_LENGTHS)}
          ${pRange("breaks.dWidth", "Exact length", "Of the message, in %. 0: the drawing's own", 0, 100, 5)}`)}
        ${pSeg("breaks.align", "Sits", "Left, centre or right of the message. Shows when the break is shorter than the message", BREAK_ALIGNS)}
        ${when("$hrdraw=yes", `
          <p class="lrt-note">A drawing keeps its shape. At 0 (or empty) each of these is the drawing's own.</p>
          ${when("$hrsize=yes", pRange("breaks.dSpace", "Space around it", "Above and below, in lines. 0: the drawing's own", 0, 4, 0.1))}
          ${when("$hrsize=no", `<p class="lrt-note">This drawing sits on its notebook page's ruled rows, so its length and space are the page's.</p>`)}
          ${when("$hrcol=yes", pColour("breaks.dColor", "Colour", "Empty: the drawing's own colours"))}
          ${when("$hrcol=no", '<p class="lrt-note">This drawing is in colours of its own.</p>')}`)}
        ${sub("Context limit line")}
        ${pSelect("chat.ctxStyle", "Style", "The line above the oldest message still sent to the AI", CTX_STYLES)}
        ${when("chat.ctxStyle=solid,dashed,dotted,double", `
          ${pColour("chat.ctxColor", "Line colour", "Leave empty for the accent colour")}
          ${pRange("chat.ctxThick", "Line thickness", "", 1, 8, 1)}`)}`, { icon: "fa-grip-lines" })}
      ${section("composer", "Typing box", `
        ${partFrom("comp", "typing box")}
        ${toggle("lrt-bars", "Parchment writing field", "A parchment field to type on, in a gilded frame with filigree corners and gold buttons, and a gilded Chat Top Bar. The Torn parchment style turns it on")}
        ${why("iface.composer", pSelect("iface.composer", "Drawn from", "The rows below, or a whole drawing from one of the styles (its buttons too)", COMPOSER_LIST))}
        ${when("$compdraw=yes", `
          <p class="lrt-note">A brought-in design keeps its own look and buttons. These change it; each starts as the design's own.</p>
          ${pSeg("comp.dFont", "Font", "The letters you type", COMP_DFONTS, { grid: true })}
          ${pRange("comp.dRadius", "Corners", "How round, in pixels. -1: the design's own", -1, 40, 1)}
          ${pColour("comp.dFill", "Fill colour", "Empty: the design's own. A textured box keeps its texture")}
          ${pColour("comp.dEdge", "Border colour", "Empty: the design's own")}`)}
        ${sub("Fill")}
        ${why("comp.fill", pSeg("comp.fill", "Fill", "Blur tint is SillyTavern's own (User Settings); Page is the page colour, Deep a shade darker", COMP_FILLS, { grid: true }))}
        ${when("comp.fill=custom", why("comp.fill", pColour("comp.fillHex", "Your own colour", "")))}
        ${why("comp.fillAlpha", pRange("comp.fillAlpha", "Strength", "Lower lets the chat show through", 0, 100, 1))}
        ${why("comp.blur", pSeg("comp.blur", "Blur behind", "Frosted glass behind the box. Stronger is slower on phones", COMP_BLURS))}
        ${when("comp.blur=blur", why("comp.blurSize", pRange("comp.blurSize", "Blur", "", 0, 40, 1)))}
        ${sub("Border")}
        ${partLine("comp", "", "Border", "The line round the box. Off keeps your line, thickness and colour for when you turn it back on", COMP_LINES, COMP_COLORS)}
        ${why("comp.sides", pSeg("comp.sides", "Which sides", "", COMP_SIDES))}
        ${sub("Corners")}
        ${why("comp.rounding", pSeg("comp.rounding", "Rounding", "The style's own is the rounding it uses everywhere", COMP_ROUNDING))}
        ${why("comp.radius", pRange("comp.radius", "How round", "0 is square; type 999 for round ends", 0, 40, 1))}
        ${why("comp.round", pSeg("comp.round", "Which corners", "", COMP_ROUND))}
        ${sub("Shadow or glow")}
        ${why("comp.shadow", pSeg("comp.shadow", "Shadow or glow", "A shadow under the box, or light round it", COMP_SHADOWS, { grid: true }))}
        ${when("comp.shadow=custom", why("comp.shadowCss", pCustom("comp.shadowCss", "Custom shadow", "A CSS box-shadow, e.g. 0 8px 24px rgb(0 0 0 / .35). Several can be joined with commas", "shadow", "0 8px 24px rgb(0 0 0 / .35)")))}
        ${when("comp.shadow=soft,strong,glow,hard", `
          ${why("comp.shadowSize", pRange("comp.shadowSize", "Size", "How far it spreads", 0, 60, 1))}
          ${partColour("comp", "shadow", "Colour", "For a glow or a hard offset", COMP_COLORS)}`)}
        ${why("comp.focus", pSeg("comp.focus", "While typing", "How the box shows it has the cursor", COMP_FOCUS))}
        ${sub("Text")}
        ${why("comp.font", pSeg("comp.font", "Font", "The letters you type", COMP_FONTS, { grid: true }))}
        ${why("comp.prompt", pSeg("comp.prompt", "Prompt mark", "A mark before the text, like a terminal", COMP_PROMPTS))}
        ${when("comp.prompt=mark", why("comp.promptText", item("Mark", "Up to 4 characters", '<input type="text" class="text_pole" data-p="comp.promptText" maxlength="4" placeholder=">">')))}
        ${sub('"Is typing" line')}
        ${pSeg("typ.shape", "Shape", "The line that shows while the AI writes", TYP_SHAPES)}
        ${pSeg("typ.color", "Colour", "", TYP_COLORS, { grid: true })}
        ${pSeg("typ.font", "Font", "", TYP_FONTS)}
        ${pSeg("typ.type", "Letters", "", TYP_TYPES, { grid: true })}
        ${pSeg("typ.size", "Size", "", TYP_SIZES, { grid: true })}
        ${pSeg("typ.cursor", "Cursor", "After the words", TYP_CURSORS)}`, { icon: "fa-keyboard" })}`);
}
function charactersPage() {
  return page2("characters", "Characters", "", `
      ${section("avatars", "Avatar", `
        ${partFrom("avatar", "avatar")}
        ${sub("Picture")}
        ${pSeg("chat.avatar", "Kind", "A picture in a shape, a tall portrait beside the message, a panel (the picture with the name, details and buttons under it), the first letter, or nothing", AV_KINDS)}
        ${when("$av=panel", `
          ${sub("Panel")}
          <p class="lrt-note">The picture on top, fading at its foot into a band with the name (Names), the details (Details → Under the picture) and the message's buttons. It has no box of its own: Messages → Box and Avatar place below decide whether it sits inside the message's box or beside it.</p>
          ${pRange("chat.pnW", "Width", "The panel's width (narrower on phones)", 120, 400, 5)}
          ${pRange("chat.pnH", "Picture height", "How tall the picture is, above the band", 120, 640, 5)}
          ${pRange("chat.pnFade", "Fade", "How far up the picture the band fades in, as a share of its height. 0: a clean edge", 0, 80, 1)}
          ${pRange("chat.pnRadius", "Corner rounding", "", 0, 40, 1)}
          ${pColour("chat.pnBand", "Band colour", "Leave empty for a dark shade of the page")}
          ${pToggle("chat.pnArt", "Use the full-size art", "The character's full picture, sharper than the avatar thumbnail")}
          ${pSeg("chat.pnBtns", "Message buttons", "In the band under the details, or SillyTavern's own row at the top of the message", [["panel", "In the panel"], ["st", "At the top of the message"]])}
          ${pSeg("chat.pnUser", "Your messages", "The same panel, or a small round picture so short replies stay short", [["panel", "The same panel"], ["small", "A small round picture"]])}`)}
        ${when("$av=picture,letter", why("chat.shape", pSelect("chat.shape", "Shape", "Round shapes take any border; cut shapes take a solid one", AVATAR_SHAPES)))}
        ${when("$av=picture,letter", why("chat.avRadius", pRange("chat.avRadius", "Corner rounding", "For a rounded square or tall rectangle", 0, 40, 1)))}
        ${when("$av=picture,letter", when("chat.shape=rounded,square,tall", cornerBox("chat.avCorner", "Corners one by one", "Or the same as the messages", { messages: true })))}
        ${when("$av=portrait", cornerBox("chat.avCorner", "Portrait corners", "", { messages: true }))}
        ${when("$av=portrait", pSeg("chat.ptTop", "Portrait top", "A round or pointed arch over the portrait, like a church window", PT_TOPS))}
        ${when("$av=picture,portrait,letter,none", pRange("chat.avPx", "Size", "One size for every avatar, whatever the style: a frame, mat and margins grow with it. 0 keeps the style's own size", 0, 400, 2))}
        ${when("$av=portrait", when("$avpx=off", pRange("chat.portraitW", "Portrait width", "The width of the portrait beside each message, for this theme (wide screens)", 60, 400, 5)))}
        ${when("$av=picture,portrait,panel", `
          ${sub("Crop and zoom")}
          ${pSeg("chat.avFocusY", "Which part shows", "Up and down. Upper suits most character art, where the face sits high", AV_FOCUS_Y, { grid: true })}
          ${pSeg("chat.avFocusX", "Side to side", "", AV_FOCUS_X)}
          ${pRange("chat.avZoom", "Zoom", "Closer in on the part chosen above. 100% shows the whole picture", 100, 300, 5)}`)}
        ${when("$av=picture,portrait,letter", `
          ${pRange("chat.avTilt", "Tilt", "An angle, like a photo pinned to the page. 0 keeps it straight", -20, 20, 1)}
          ${pSeg("chat.avTiltAlt", "Which way", "Same: every picture leans the same way. Yours: yours lean the other way. Alternating: every other message", AV_TILT_ALTS)}`)}
        ${why("$frame", item("Frame from a style", "A whole frame from one of the styles. A brought-in style's frame draws its own border and glow, so those rows rest while it is on", '<select class="text_pole" id="lrt-avframe"></select>'))}
        ${sub("Border")}
        ${avLine("", "Border", "The line round the picture. Off keeps your line, thickness and colour for when you turn it back on", AV_LINES)}
        ${why("av.gap", pRange("av.gap", "Gap", "Space between the picture and its border", 0, 12, 0.5))}
        ${sub("Inner border")}
        ${avLine("inner", "Inner border", "A line inset into the picture", AV_LINES_PLAIN)}
        ${why("av.innerIn", pRange("av.innerIn", "Inset", "How far in from the edge", 0, 30, 1))}
        ${sub("Second ring")}
        ${avLine("ring2", "Second ring", "A ring further out, round the border", AV_LINES_PLAIN)}
        ${why("av.ring2Gap", pRange("av.ring2Gap", "Gap", "Space between the border and this ring", 0, 16, 0.5))}
        ${sub("Glow or shadow")}
        ${why("av.glow", pSeg("av.glow", "Glow or shadow", "Light round the picture, or a shadow under it", AV_GLOWS, { grid: true }))}
        ${when("av.glow=custom", why("av.glowCss", pCustom("av.glowCss", "Custom shadow", "A CSS box-shadow, e.g. 0 0 12px 2px #f3c46b. Several can be joined with commas", "shadow", "0 0 12px 2px #f3c46b")))}
        ${when("av.glow=soft,strong,drop,hard", `
          ${why("av.glowSize", pRange("av.glowSize", "Size", "How far it spreads", 0, 60, 1))}
          ${avColour("glow", "Colour", "Drop shadows are always dark")}`)}
        ${sub("Picture colour and hover")}
        ${pcSelect("avtreat", "Picture colour", "A colour treatment on the picture itself")}
        ${pcSelect("avhover", "Hover", "What the avatar does when you point at it. Only the avatar moves: the message and its buttons stay put")}
        ${sub("Place")}
        ${when("$box=yes", when("$avn=yes", pSelect("chat.avPlace", "Inside or outside the box", "Whether the picture sits inside the message box or beside it. Theme default: beside it for Yggdrasil's styles, inside for the brought-in ones", [["look", "Theme default"], ["inside", "Inside the box"], ["outside", "Outside, beside the box"], ["edge", "Half over the box's edge"], ["corner", "Over the box's top corner"]])))}
        ${when("chat.avPlace=inside", pRange("chat.avInGap", "Space between picture and text", "Inside the box. The picture sits in from the box's edges by the box's own Space inside the box", 0, 80, 1))}
        ${when("$av=portrait", `
          ${pToggle("chat.portraitArt", "Use the full-size art", "The character's full picture, sharper than the avatar thumbnail and cropped from the top")}
          ${pToggle("chat.rippleHideUser", "None beside your messages")}`)}`, { icon: "fa-user" })}
      ${section("avextras", "Avatar extras", `
        ${pcSelect("around", "Around it", "What sits round the picture: a mat, a halo, a ring, tape, a pin or a paper clip. Works with any design")}
        ${when("$avd=fam", `<p class="lrt-note">The stripe belongs to Yggdrasil's own avatar: pick No frame under Avatar → Frame from a style to use it.</p>`)}
        <div data-when="$avd=ygg">
        ${when("$av=portrait,picture,letter", `
          ${pSelect("chat.stripe", "Stripe behind the avatar", "A column that runs the full height of each message", STRIPES)}
          ${when("$stripe=on", `
            ${item("Stripe opacity", "How solid the column is", range('id="lrt-stripeA"', 0, 1, 0.01, 'id="lrt-stripeA-v"'))}
            ${pToggle("chat.stripeRound", "Round the stripe", "Rounded corners on the stripe (and the portrait)")}
            ${when("chat.stripeRound=false", pSelect("chat.stripeEdge", "Edge", "The edge between the stripe and the message", STRIPE_EDGES))}`)}`)}
        ${when("$av=portrait,panel", pToggle("chat.sticky", "Travels down long messages", "The picture follows you as you scroll a long message, instead of staying at its top"))}
        ${when("$av=picture,letter", pToggle("chat.stickyPic", "Travels down long messages", "The picture (and any details under it) follows you as you scroll a long message"))}
        ${when("$av=letter", `
          ${sub("Letters")}
          <p class="lrt-note">Each speaker's first letter, in the heading font. Set your own letter for anyone below.</p>
          ${pColour("chat.letterColor", "Letter colour", "Leave empty for the accent, or each speaker's colour when speaker colours are on")}
          ${pColour("chat.letterBg", "Shape colour", "Leave empty for a dark tint of the letter colour")}
          <div id="lrt-letter-rows"></div>`)}
        </div>`, { icon: "fa-wand-sparkles" })}
      ${section("details", "Details", `
        <p class="lrt-note">The small details SillyTavern shows under the picture: the message number, how long the reply took and its tokens (and, if you want it, the time sent from beside the name). SillyTavern's own switches (User Settings → Chat/Message Handling) still decide which exist at all.</p>
        ${pcSelect("names", "Name and details design", "Plain and Yggdrasil's styles use Fonts → Name and the settings below; a brought-in style's design brings its own")}
        ${pSelect("meta.place", "Where they sit", "Theme default leaves them as the style draws them", META_PLACES)}
        ${when("meta.place=fade", '<p class="lrt-note">In the dark band at the foot of the picture, under the name, when Messages → Portrait card is on (on a flat phone card: on the name line, after the line). Without the card they sit under the picture.</p>')}
        ${when("$av=panel", `<p class="lrt-note">With Avatar → Panel, Under the picture, On the portrait card's picture and Theme default all put them in the panel's band, under the name.</p>`)}
        ${when("meta.place=avatar,name,under,footer,fade", `
          ${sub("Which")}
          ${pToggle("meta.num", "Message number")}
          ${pToggle("meta.gen", "Reply time", "How long the reply took to write")}
          ${pToggle("meta.tok", "Tokens")}
          ${pToggle("meta.time", "Time sent", "The date and time from beside the name, moved in with the rest")}
          ${sub("How they look")}
          ${pSeg("meta.arrange", "Arrangement", "", META_ARRANGES)}
          ${pSeg("meta.shape", "Shape", "Pills and Boxes put each in its own; Bar and One pill hold them all", META_SHAPES, { grid: true })}
          ${when("meta.shape=plain,group", pSeg("meta.sep", "Between them", "For a row", META_SEPS))}
          ${pToggle("meta.icons", "Icons", "A small icon before each one")}
          ${pSeg("meta.fill", "Fill", "", META_FILLS, { grid: true })}
          ${when("meta.fill=custom", pColour("meta.fillHex", "Your own fill", ""))}
          ${pSeg("meta.border", "Border", "", META_BORDERS, { grid: true })}
          ${when("meta.border=custom", pColour("meta.borderHex", "Your own border", ""))}
          ${pRange("meta.pad", "Details padding", "Extra room inside each details pill or box", 0, 12, 1)}
          ${pRange("meta.size", "Size", "Relative to the message text", 0.6, 1.4, 0.05)}
          ${pColour("meta.color", "Colour", "Leave empty for the muted text colour")}
          ${pSelect("meta.font", "Font", "", META_FONTS)}
          ${when("meta.place=footer,under", pSelect("meta.align", "Side", "", META_ALIGNS))}
          ${sub("Wording")}
          ${pSelect("meta.numFmt", "Number as", "", META_NUM_FMTS)}
          ${pSelect("meta.timeFmt", "Time as", "", META_TIME_FMTS)}
          ${pSelect("meta.tokFmt", "Tokens as", "", META_TOK_FMTS)}`)}
        ${pToggle("chat.details", "Only on hover", "The details (and the message buttons) appear when you point at or tap a message")}
        ${when("chat.details=true", pRange("chat.detailsDur", "Fade time", "How quickly they appear and disappear", 0, 2, 0.1))}`, { icon: "fa-signature" })}
      ${section("banner", "Art", `
        ${sub("Banner")}
        <p class="lrt-note">The speaker's picture inside the message itself. Works with any message and avatar.</p>
        ${pSelect("chat.art", "Banner", "", ART_STYLES)}
        ${when("chat.art=top", `
          ${pRange("chat.bannerH", "Height", "Smaller on phones", 40, 320, 5)}
          ${pSelect("chat.bannerAlign", "Show which part", "Which part of the picture shows in the strip", ALIGNS)}`)}
        ${when("chat.art=echo", `
          ${pRange("chat.echoW", "Width", "How far across the message the picture reaches", 10, 80, 1)}
          ${pRange("chat.echoH", "Height", "Tallest the picture gets", 80, 900, 10)}
          ${pRange("chat.echoMW", "Width on phones", "", 10, 90, 1)}
          ${pRange("chat.echoMH", "Height on phones", "", 60, 700, 10)}`)}
        ${when("chat.art=whisper", `
          ${pRange("chat.whisperW", "Width", "How far across the message the picture reaches", 15, 100, 1)}
          ${pSelect("chat.whisperAlign", "Show which part", "Which part of a tall picture stays in view", ALIGNS)}`)}
        ${when("chat.art=watermark", pRange("chat.markOpacity", "Strength", "How strongly the picture shows through", 4, 60, 1))}
        ${when("chat.art=top,echo,whisper,watermark", pToggle("chat.artHideUser", "None on your messages"))}
        ${when("$pics=yes", pToggle("chat.fullArt", "Full-size pictures", "Sharper, but slower to load than the small avatar copies"))}
        ${sub("Portrait beside the chat")}
        ${toggle("lrt-portrait-on", "Character portrait", "The character's picture in the free space beside the chat. Needs the chat on the left or right (General UI → Chat area)")}`, { icon: "fa-image" })}
      ${section("speakers", "Speakers", `
        ${pToggle("speakers.on", "Colour each speaker", "Each character gets an accent taken from their avatar. Handy in group chats")}
        <div class="lrt-opts" data-off="speakers.on">
          ${pToggle("speakers.name", "Colour the name")}
          ${pToggle("speakers.edge", "Stripe on the message edge")}
          ${pToggle("speakers.user", "Include you", "Give your own messages a colour too")}
          ${pToggle("speakers.groupOnly", "Group chats only")}
          ${sub("Colours in this chat")}
          <p class="lrt-note">Picked from each avatar. Choose your own to change one; it is kept for that character everywhere.</p>
          <div id="lrt-spk-rows"></div>
        </div>`, { icon: "fa-palette" })}
      ${section("onechar", "One character", `
        <p class="lrt-note">Give one character or persona their own avatar design, name tag or hover, in every theme. Pick a name from the chat or type one exactly as it shows on their messages.</p>
        ${item("Who", "", `<input class="text_pole" id="lrt-cp-who" list="lrt-cp-names" placeholder="A character or persona name" autocomplete="off"><datalist id="lrt-cp-names"></datalist>`)}
        <div id="lrt-cp-rows">
          ${[["avatar", "Avatar design"], ["around", "Around it"], ["avtreat", "Picture colour"], ["avhover", "Avatar hover"], ["names", "Name and details"], ["mshover", "Message hover"]].map(([pc, label2]) => item(label2, "", `<select class="text_pole" data-cp="${pc}"></select>`)).join("")}
          <div class="lrt-buttons"><div class="menu_button" id="lrt-cp-clear"><i class="fa-solid fa-eraser"></i>Back to the theme for this name</div></div>
        </div>
        <p class="lrt-note" id="lrt-cp-list"></p>`, { icon: "fa-user-pen" })}`);
}
function fontsPage() {
  const textOpts = (k) => pSelect(`fonts.${k}Case`, "Letter case", "As written, capitals, small caps or capitalised", FONT_CASES) + pRange(`fonts.${k}Spacing`, "Letter spacing", "Space between letters. 0: theme default", -0.05, 0.4, 0.01) + pSelect(`fonts.${k}Style`, "Italic", "Slanted or upright letters", FONT_STYLES);
  const fam2 = (key2, title, desc, extras) => `
        <div class="lrt-fp-item">${item(title, desc, fontPicker(`data-url="${key2}"`))}<div class="lrt-sub-font">${extras}</div></div>`;
  return page2("fonts", "Fonts", "", `
      ${section("families", "Families", `
        ${pieceBar("fontset", "Font set", "The heading, chat and interface fonts together. Changing a font below changes this theme only; save them to use in other themes")}
        <p class="lrt-note">Pick a font from the list, or type any font-family in the box under it. Fonts from the list load by themselves.</p>
        ${fam2(
    "headingFont",
    "Headings",
    "Character names and the headings in menus",
    sizeBox("fonts.headSize", "Size", "e.g. 1.2em (times the text around it) or 20px. Empty: theme default", "theme default") + pSelect("fonts.headWeight", "Weight", "Weights the font doesn't have are greyed out", FONT_WEIGHTS) + textOpts("head")
  )}
        ${fam2(
    "chatFont",
    "Chat",
    "The message text",
    sizeBox("fonts.chatSize", "Size", "e.g. 1.1em or 17px. Empty: Message text → Text size", "Message text → Text size") + pSelect("fonts.chatWeight", "Weight", "Weights the font doesn't have are greyed out", FONT_WEIGHTS) + textOpts("chat")
  )}
        ${fam2(
    "uiFont",
    "Interface",
    "Menus, panels and buttons",
    sizeBox("fonts.uiSize", "Size", "Not the messages. e.g. 1.1em (times SillyTavern's size and Font scale) or 15px. Empty: SillyTavern's own", "SillyTavern's own") + pSelect("fonts.uiWeight", "Weight", "Weights the font doesn't have are greyed out", FONT_WEIGHTS) + textOpts("ui")
  )}
        ${item("Extra font stylesheet", "Only for fonts that aren't in the list, e.g. a Google Fonts css2?family=… link", '<input type="text" class="text_pole" data-url="fontCss" placeholder="https://fonts.googleapis.com/css2?family=…">')}`, { icon: "fa-book-open" })}
      ${section("name", "Name", `
        ${partFrom("names", "name")}
        <p class="lrt-note">The speaker's name above each message. A brought-in style's name design (Characters → Details) draws its own and rests these.</p>
        ${pToggle("decor.fleurons", "Fleurons", "A small gold flower either side of the name (Parchment's)")}
        ${why("names.font", item("Font family", "Pick from the list, or type any font-family. Empty: the style's heading font", fontPicker('data-name="font"')))}
        ${why("names.size", item("Size", "Relative to the message text", range('data-name="size"', 0.6, 3, 0.05, 'data-name-v="size"')))}
        ${why("names.weight", item("Weight", "How heavy the letters are", `<select class="text_pole" data-name="weight">${opts(NAME_WEIGHTS)}</select>`))}
        ${why("names.case", item("Letter case", "As written, capitals, small caps or capitalised", `<select class="text_pole" data-name="case">${opts(NAME_CASES)}</select>`))}
        ${why("names.spacing", item("Letter spacing", "Space between letters", range('data-name="spacing"', -0.05, 0.4, 0.01, 'data-name-v="spacing"')))}
        ${why("names.italic", toggle("lrt-name-italic", "Italic", "Slanted letters"))}
        ${sub("Colour")}
        ${nameColour("charColor", "Character name", "Over Headings, for the names above the character's messages. Empty: the theme's own")}
        ${nameColour("userColor", "Your name", "Over Headings, for the name above your messages. Empty: the theme's own")}
        ${pRange("chat.userNameSize", "Your name size", "Relative to the message text. 0 keeps it the same as the character's", 0, 3, 0.05)}
        ${sub("Glow")}
        ${why("names.glow", pSeg("names.glow", "Glow or shadow", "Light round the letters, or a shadow under them", NAME_GLOWS, { grid: true }))}
        ${when("names.glow=custom", why("names.glowCss", pCustom("names.glowCss", "Custom glow", "A CSS text-shadow, e.g. 0 0 8px #f3c46b. Several can be joined with commas", "shadow", "0 0 8px #f3c46b")))}
        ${when("names.glow=soft,strong,shadow", `
          ${why("names.glowSize", pRange("names.glowSize", "Size", "How far it spreads", 0, 40, 1))}
          ${partColour("names", "glow", "Colour", "")}`)}
        ${sub("Underline")}
        ${why("names.ul", pSeg("names.ul", "Underline", "A line under the name", NAME_ULS, { grid: true }))}
        ${when("names.ul=solid,double,dotted,dashed,wavy", `
          ${why("names.ulThick", pRange("names.ulThick", "Thickness", "", 0.5, 6, 0.5))}
          ${partColour("names", "ul", "Colour", "")}`)}
        ${sub("Where the name sits")}
        ${pSeg("onbox.tab", "Place", "On the top edge: a tab half over the box's border. A tab above the box: like a folder tab", TAB_PLACES)}
        ${when("onbox.tab=edge,above", `
          ${pSeg("onbox.tabShape", "Tab shape", "", TAB_SHAPES, { grid: true })}
          ${pSeg("onbox.tabFill", "Fill", "", TAB_FILLS, { grid: true })}
          ${when("onbox.tabFill=custom", pColour("onbox.tabFillHex", "Your own fill", ""))}
          ${pSeg("onbox.tabBorder", "Border", "", TAB_BORDERS)}
          ${when("onbox.tabBorder=custom", pColour("onbox.tabBorderHex", "Your own border", ""))}
          ${pSeg("onbox.tabInk", "Name colour", "", TAB_INKS, { grid: true })}
          ${when("onbox.tabInk=custom", pColour("onbox.tabInkHex", "Your own colour", ""))}
          ${pSeg("onbox.tabSide", "Side", "", TAB_SIDES, { grid: true })}
          ${pRange("onbox.tabPad", "Name tab padding", "Room at the sides of the name tab", 0, 30, 1)}`)}`, { icon: "fa-signature" })}
      ${section("msgtext", "Message text", `
        ${pcSelect("text", "Design", "Dialogue, emphasis, quotes and code inside messages. Plain uses the colours and styles on these tabs")}
        ${colours("msgtext")}
        ${slider("textSize", "Text size", "Message text, relative to SillyTavern's font size. A size under Families → Chat replaces this", 70, 160, 5)}
        ${slider("lineH", "Line height", "Space between lines of message text", 1.1, 2.4, 0.05)}
        ${pRange("chat.letter", "Letter spacing", "Space between the letters of message text", -0.05, 0.3, 0.01)}
        ${pRange("chat.paraTop", "Space above paragraphs", "", 0, 3, 0.05)}
        ${pRange("chat.paraBottom", "Space below paragraphs", "", 0, 3, 0.05)}
        ${pToggle("chat.justify", "Justify text", "Straight edges on both sides. Best for Chinese, Japanese and Korean")}
        ${pSelect("chat.dropCap", "Large first letter", "A drop cap in the heading font, for the story's opening or every reply", DROP_CAPS)}
        ${pSelect("chat.indent", "Paragraph indent", "Indented paragraphs sit close together, like a printed book", INDENTS)}
        ${pRange("chat.measure", "Line width", "The longest a line of text can run, in letters. Under 30: no limit. 60 to 75 reads most easily", 0, 120, 1)}
        ${pSelect("chat.ink", "Ink", "How the letters sit on the page", INKS)}
        ${pToggle("chat.ligatures", "Joined letters", "Ligatures such as fi and ct, where the font has them. Off keeps every letter apart")}
        ${pSelect("chat.mesImg", "Pictures in messages", "How attached pictures and pictures in the text are framed", MES_IMAGES)}`, { icon: "fa-paragraph" })}
      ${section("speech", "Dialogue", `
        ${colours("dialogue")}
        ${pToggle("speech.on", "Custom text styles", "Style dialogue, actions and thoughts yourself instead of using the theme default. Covers this tab and the next")}
        <div class="lrt-opts" data-off="speech.on">
          ${pSelect("speech.qMark", "Highlight", "A soft background or an underline", SPEECH_MARKS)}
          ${pToggle("speech.qBold", "Bold")}
          ${pToggle("speech.qItalic", "Italic")}
        </div>`, { icon: "fa-quote-left" })}
      ${section("actions", "Actions and thoughts", `
        ${sub("Actions <code>*…*</code>")}
        ${colours("actions")}
        <div class="lrt-opts" data-off="speech.on">
          ${pToggle("speech.aItalic", "Italic", "Off makes actions upright like the rest of the text")}
          ${pToggle("speech.aDim", "Softer", "Fade actions a little so dialogue stands out")}
        </div>
        ${sub("Thoughts")}
        ${pColour("speech.tColor", "Colour", "Used when the thoughts are written in their own markup (below). Empty: matches the text")}
        <div class="lrt-opts" data-off="speech.on">
          ${pSelect("speech.tSource", "Written as", "The markup your character uses for inner thoughts", THOUGHT_SOURCES)}
          ${when("speech.tSource=code,strong,del", `
            ${pSelect("speech.tMark", "Highlight", "Plain, a soft background, or a rounded pill", THOUGHT_MARKS)}
            ${pToggle("speech.tItalic", "Italic")}`)}
        </div>
        <p class="lrt-note">The styles here follow Dialogue → Custom text styles.</p>`, { icon: "fa-asterisk" })}
      ${section("uitext", "SillyTavern UI", `
        <p class="lrt-note">Text outside the messages: headings, menus, panels and notes. The fonts are under Families.</p>
        ${colours("uitext")}`, { icon: "fa-table-list" })}`);
}
function motionBlock(key2) {
  const rows = MOTION_SECTIONS.map(([k, label2, desc]) => `
          <div class="lrt-mo-row"><span class="lrt-mo-name" title="${esc2(desc)}">${esc2(label2)}</span>
            <label class="lrt-mo-cell"><input type="checkbox" data-mo="${key2}.move.${k}"><span>Motion</span></label>
            <label class="lrt-mo-cell"><input type="checkbox" data-mo="${key2}.glow.${k}"><span>Glow</span></label></div>`).join("");
  return `
        ${gSelect(key2 + ".level", "Motion and glow", "Full and Reduced let you switch each part below; Still keeps everything still", MOTION_LEVELS)}
        <div class="lrt-mo-grid" data-mo-grid="${key2}">${rows}
        </div>
        ${gToggle(key2 + ".noBlur", "No blur", "Turns off the frosted-glass blur behind panels, the rail, the message box and frosted messages, the heaviest effect to draw")}`;
}
function generalPage() {
  return page2("general", "General UI", "Everything around the chat.", `
      ${section("rail", "Top bar and rail", `
        ${partFrom("bar", "rail", "The page, rail and menus start from")}
        ${why("finish.chrome", pSelect("finish.chrome", "Page, rail and menus", "Which style draws the top bar or rail, the menus, the selection colour and the page itself. A brought-in style's also brings its pictures in the character list and edit screen, its chat-list pop-ups and side panels", CHROME_LIST))}
        ${sub("Menu")}
        ${item("Menu", "Saved on this device only. The rail shows on screens wider than 1000px; phones and tablets keep SillyTavern's top bar", `<select id="lrt-menu-mode" class="text_pole">
            <option value="top">SillyTavern default (top bar)</option>
            <option value="rail">Rail (a bar you can move)</option>
            <option value="button">One button</option></select>`)}
        <div id="lrt-btn-opts">
        ${item("Button position", "Where the button sits on the screen. The list of menus opens beside it", `<select id="lrt-btn-pos" class="text_pole">
            <option value="tr">Top right</option><option value="tl">Top left</option><option value="tc">Top centre</option>
            <option value="mr">Middle right</option><option value="ml">Middle left</option>
            <option value="br">Bottom right</option><option value="bl">Bottom left</option><option value="bc">Bottom centre</option></select>`)}
        </div>
        <div id="lrt-rail-opts">
        ${item("Position", "Which edge the rail sits on. Panels open beside it: along its edge, or centred for top and bottom", `<select id="lrt-rail-side" class="text_pole">
            <option value="left">Left</option><option value="right">Right</option><option value="top">Top</option><option value="bottom">Bottom</option></select>`)}
        ${item("Show", "Always, when the pointer reaches its edge, or only when opened", `<select id="lrt-rail-show" class="text_pole">
            <option value="always">Always</option>
            <option value="hover">When the pointer reaches its edge</option>
            <option value="toggle">Only when opened (tab or shortcut)</option></select>`)}
        ${item("Shortcut", "Shows or hides the rail. Click the field, then press the keys; Backspace clears it", '<input type="text" id="lrt-rail-key" class="text_pole" placeholder="click, then press keys" readonly>')}
        </div>
        ${sub("Rail")}
        ${why("bar.fill", pSeg("bar.fill", "Fill", "Only the fill: the style's edges and ornaments stay. See-through lets the page show through (no blur or shadow)", BAR_FILLS, { grid: true }))}
        ${when("bar.fill=custom", why("bar.fill", pColour("bar.fillHex", "Your own colour", "")))}
        ${why("bar.fillAlpha", pRange("bar.fillAlpha", "Strength", "Lower lets the page show through", 0, 100, 1))}
        ${why("bar.edge", pSeg("bar.edge", "Edge line", "The line between the rail and the chat", BAR_EDGES))}
        ${when("bar.edge=line", `
          ${why("bar.edgeThick", pRange("bar.edgeThick", "Thickness", "", 0.5, 6, 0.5))}
          ${partColour("bar", "edge", "Colour", "A colour from the palette follows it", BAR_COLORS)}`)}
        ${why("bar.shadow", pSeg("bar.shadow", "Shadow or glow", "", BAR_SHADOWS, { grid: true }))}
        ${when("bar.shadow=custom", why("bar.shadowCss", pCustom("bar.shadowCss", "Custom shadow", "A CSS box-shadow, e.g. 0 0 24px rgb(0 0 0 / .4)", "shadow", "0 0 24px rgb(0 0 0 / .4)")))}
        ${when("bar.shadow=soft,strong,glow", `
          ${why("bar.shadowSize", pRange("bar.shadowSize", "Size", "How far it spreads", 0, 60, 1))}
          ${partColour("bar", "shadow", "Colour", "For a glow", BAR_COLORS)}`)}
        ${sub("Icons")}
        ${why("bar.icons", pSeg("bar.icons", "Icons", "The menu icons on the rail or top bar", BAR_ICONS, { grid: true }))}
        ${when("bar.icons=custom", pColour("bar.iconHex", "Your own colour", ""))}
        ${why("bar.active", pSeg("bar.active", "Open menu", "The icon of the menu that is open", BAR_ICONS, { grid: true }))}
        ${when("bar.active=custom", pColour("bar.activeHex", "Your own colour", ""))}
        ${sub("Under the pointer")}
        ${why("bar.hover", pSeg("bar.hover", "Hover", "How a menu button looks with the pointer over it", BAR_HOVERS, { grid: true }))}
        ${when("bar.hover=tint,fill,outline,glow,bar", pSeg("bar.hoverColor", "Hover colour", "", BAR_COLORS, { grid: true }))}
        ${when("bar.hover=tint,fill,outline,glow,bar", when("bar.hoverColor=custom", pColour("bar.hoverHex", "Your own colour", "")))}
        ${pSeg("bar.hoverIcon", "Icon on hover", "Dark suits a filled hover", BAR_HOVER_ICONS, { grid: true })}
        ${when("bar.hoverIcon=custom", pColour("bar.hoverIconHex", "Your own colour", ""))}
        ${pSeg("bar.hoverShape", "Button shape", "The shape the hover fills", BAR_HOVER_SHAPES)}
        ${pToggle("bar.hoverGrow", "Grow on hover", "The icon gets a little larger")}
        <div class="lrt-only-asgard">
          ${item("Rail crest image URL", "Replaces the horned crown at the top of the rail", '<input type="text" class="text_pole" data-url="crest" placeholder="https://…">')}
        </div>`, { icon: "fa-bars-staggered" })}
      ${section("iface", "Panels", `
        ${partFrom("pan", "panels", "These panels start from")}
        <p class="lrt-note">The character list, settings, extensions, World Info and the rest; dialogs, notices and menus too when they follow the panels (Controls). Rows on <b>Style's own</b> leave that part to the style.</p>
        ${why("iface.panels", pSelect("iface.panels", "Drawn from", "The rows below, or a brought-in style's whole panels", PANELS_LIST))}
        ${sub("Fill")}
        ${why("pan.fill", pSeg("pan.fill", "Fill", "What the panels are filled with", PAN_FILLS, { grid: true }))}
        ${when("pan.fill=custom", why("pan.fill", pColour("pan.fillHex", "Your own colour", "")))}
        ${why("pan.fillAlpha", pRange("pan.fillAlpha", "Strength", "Lower lets what is behind show through", 0, 100, 1))}
        ${why("pan.texture", pSeg("pan.texture", "Texture", "Laid over the fill", PAN_TEXTURES, { grid: true }))}
        ${why("pan.blur", pSeg("pan.blur", "Blur behind", "The theme's follows Blur behind under Everywhere", PAN_BLURS))}
        ${when("pan.blur=set", why("pan.blurSize", pRange("pan.blurSize", "Blur", "Stronger is slower on phones", 0, 40, 1)))}
        ${sub("Border")}
        ${why("pan.border", pSeg("pan.border", "Border", "", PAN_BORDERS))}
        ${when("pan.border=line", `
          ${why("pan.line", pSeg("pan.line", "Line", "", PAN_LINES, { grid: true }))}
          ${when("pan.line=custom", why("pan.css", pCustom("pan.css", "Custom line", "Thickness, line and colour in any order, the way CSS writes a border. What you leave out comes from the rows below", "line", "1px solid #c9a14a")))}
          ${why("pan.thick", pRange("pan.thick", "Thickness", "Double needs at least 3 px to show both lines", 0.5, 8, 0.5))}
          ${partColour("pan", "", "Colour", "A colour from the palette follows it", PAN_COLORS)}`)}
        ${sub("Corners")}
        ${cornerBox("iface.corner", "Panel corners", "Panels, and dialogs when they follow the panels")}
        ${sub("Shadow or glow")}
        ${why("pan.shadow", pSeg("pan.shadow", "Shadow or glow", "A shadow under the panels, or light round them", PAN_SHADOWS, { grid: true }))}
        ${when("pan.shadow=custom", why("pan.shadowCss", pCustom("pan.shadowCss", "Custom shadow", "A CSS box-shadow, e.g. 0 16px 40px rgb(0 0 0 / .5). Several can be joined with commas", "shadow", "0 16px 40px rgb(0 0 0 / .5)")))}
        ${when("pan.shadow=soft,strong,glow,hard", `
          ${why("pan.shadowSize", pRange("pan.shadowSize", "Size", "How far it spreads", 0, 60, 1))}
          ${partColour("pan", "shadow", "Colour", "For a glow or a hard offset", PAN_COLORS)}`)}
        ${sub("Headings")}
        ${why("pan.hFont", pSeg("pan.hFont", "Font", "The headings inside panels", PAN_HFONTS))}
        ${why("pan.hSize", pSeg("pan.hSize", "Size", "", PAN_HSIZES))}
        ${why("pan.hCase", pSeg("pan.hCase", "Letter case", "", PAN_HCASES))}
        ${why("pan.hSpace", pSeg("pan.hSpace", "Letter spacing", "", PAN_HSPACES))}
        ${why("pan.hColor", pSeg("pan.hColor", "Colour", "", PAN_HCOLORS, { grid: true }))}
        ${when("pan.hColor=custom", why("pan.hColor", pColour("pan.hHex", "Your own colour", "")))}
        ${why("pan.hRule", pSeg("pan.hRule", "Line under them", "", PAN_HRULES))}
        ${why("pan.hPrefix", item("Mark before them", "Up to 6 characters, e.g. // or ✦. Empty for none", '<input type="text" class="text_pole" data-p="pan.hPrefix" maxlength="6" placeholder="// ">'))}
        ${sub("Everywhere")}
        ${pSelect("glass.see", "See-through", "How much shows through panels, bars and cards", GLASS_SEES)}
        ${pSelect("glass.blur", "Blur behind", "Frosted blur behind panels, bars and cards. Stronger is slower on phones", GLASS_BLURS)}
        ${pSelect("glass.roomy", "Roomy lists", "More space between list rows and settings, as in Glass", ROOMY)}
        ${toggle("lrt-tidy", "Tidy SillyTavern's menus", "Cards, switches and one style of field in SillyTavern's own menus")}
        ${gToggle("noAnim", "No panel animations", "Panels open instantly; smoother on slow phones")}
        ${gToggle("compactWI", "Compact World Info", "Tighter header and entries")}`, { icon: "fa-swatchbook" })}
      ${section("panels", "Where panels open", `
        <p class="lrt-note">Drag the outer edge of any open panel to resize it; double-click the edge to reset one. The <i class="fa-solid fa-thumbtack"></i> tab beside an open panel pins it.</p>
        ${item("Where panels open", "Beside the menu, or centred over the chat with everything behind dimmed (wide screens; phones always use full pages)", `<select id="lrt-panel-style" class="text_pole">
            <option value="side">Beside the menu</option>
            <option value="centre">Centred, over a dimmed background</option></select>`)}
        <div id="lrt-centre-opts">
          ${slider("scrimDim", "Dim behind", "How dark everything behind an open panel goes", 0, 90, 5)}
          ${slider("scrimBlur", "Blur behind", "Frosted glass: how much the chat behind is blurred. 0 for none (fastest)", 0, 24, 1)}
          ${slider("panelAlpha", "Panel opacity", "Lower lets the blurred chat show through the panel", 50, 100, 1)}
        </div>
        ${toggle("lrt-sections", "Split long menus into sections", "AI Response (Chat Completion), User Settings and Formatting show one section at a time, with a row of section buttons at the top")}
        ${toggle("lrt-pin-push", "Move the chat aside", "Make room for a pinned panel instead of letting it cover the chat (wide screens)")}
        <div class="lrt-buttons"><div class="menu_button" id="lrt-sheet-reset"><i class="fa-solid fa-arrows-left-right-to-line"></i>Reset all panel widths</div></div>`, { icon: "fa-window-maximize" })}
      ${section("panellooks", "Panel looks", `
        <p class="lrt-note">SillyTavern's own panels in a wider frame. <b>Wide</b> keeps SillyTavern's drawers and columns and adds a title bar, the width and your spacing. <b>Workspace</b> adds a list down the side to move between sections, and puts the settings on cards. Pinned panels keep SillyTavern's look.</p>
        ${gSeg("wsp.look", "Panel look", "For every panel below that is set to Same as all", WSP_LOOKS)}
        ${when("$wsp=on", `
          ${gSeg("wsp.bar", "Title bar", "", [["slim", "Slim"], ["normal", "Normal"], ["tall", "Tall"]])}
          ${gSeg("wsp.title", "Title in", "", [["heading", "Heading font"], ["ui", "Interface font"]])}
          ${gSeg("wsp.width", "Width", "Drawer keeps the width you dragged the panel to. Full covers the whole screen, rail and all, like the lorebook library. Wide screens only; on phones panels fill the screen", [["drawer", "Drawer"], ["wide", "Wide"], ["full", "Full"]])}
          ${gSeg("wsp.side", "Side list", "Workspace look: a list down the side, or a row of buttons along the top. Long panels: those with four sections or more", [["long", "Long panels"], ["always", "Always"], ["never", "Never"]])}
          ${item("Space inside the edges", "In pixels", range('data-g="wsp.pad"', 4, 48, 1))}
          ${item("Space between cards", "In pixels", range('data-g="wsp.gap"', 4, 40, 1))}
          ${item("Space around the panel", "In pixels, wide screens. Full covers the whole screen", range('data-g="wsp.around"', 0, 80, 1))}`)}
        ${sub("Each panel")}
        ${gSelect("wsp.per.ext", "Extensions", "", WSP_PER)}
        ${gSelect("wsp.per.user", "User Settings", "", WSP_PER)}
        ${gSelect("wsp.per.presets", "Presets", "", WSP_PER)}
        ${gSelect("wsp.per.conn", "Connections", "", WSP_PER)}
        ${gSelect("wsp.per.fmt", "AI Response Formatting", "", WSP_PER)}
        ${gSelect("wsp.per.persona", "Persona", "", WSP_PER)}
        ${gSelect("wsp.per.wi", "World Info", "", WSP_PER)}
        ${gSelect("wsp.per.chars", "Characters", "", WSP_PER)}
        ${gSelect("wsp.per.bg", "Backgrounds", "", WSP_PER)}
        <p class="lrt-note">Same as all follows Panel look above.</p>`, { icon: "fa-table-columns" })}
      ${section("worldband", "World band", `
        <p class="lrt-note lrt-note-warn"><i class="fa-solid fa-circle-info"></i> Needs the <b>Living World</b> extension and a <b>Tracker</b> running in the chat: the band shows what they've written, so without them it stays hidden. The preview shows it with made-up news.</p>
        <p class="lrt-note">One line at the top of the chat: Tracker's time, place and weather, Living World's world mood and what's happening off-screen. Click it for the world sheet. Parts with nothing to show stay hidden.</p>
        ${gToggle("band.on", "World band", "")}
        ${when("$band=on", `
          ${gSeg("band.layout", "With the Top Info Bar", "One bar puts the band inside it and folds its file, profile, new, rename, delete and close buttons into ⋯. Two rows keeps it as it is, with the band underneath. Band only hides it: the button at the band's start brings it back. Without the Top Info Bar the band is its own row; on phones it is always a row you can swipe", [["one", "One bar"], ["two", "Two rows"], ["band", "Band only"]])}
          ${gSeg("band.width", "Width", "On its own row: across the whole screen with the words centred over the chat, or as wide as the chat", [["full", "Full"], ["chat", "Chat"]])}
          ${sub("Show")}
          ${gToggle("band.time", "Time", "From Tracker")}
          ${gToggle("band.place", "Place", "From Tracker")}
          ${gToggle("band.weather", "Weather", "From Tracker")}
          ${gToggle("band.mood", "World mood", "Living World's meter furthest from the middle; the sheet shows them all")}
          ${gToggle("band.events", "Off-screen events", "Living World's newest event, and how many more")}
          ${gSeg("band.ticker", "Living World's own ticker", "While the band shows the events", [["hide", "Hide it"], ["keep", "Keep it"]])}`)}`, { icon: "fa-earth-europe" })}
      ${section("controls", "Controls", `
        ${pSelect("iface.popups", "Dialogs, notices and menus", "Popups, toasts and drop-down lists. They follow the panel choices", IF_POPUPS)}
        ${pSelect("iface.lists", "Lists", "Characters, group members and lorebook entries", IF_LISTS)}
        ${pSelect("iface.select", "Selected text", "", IF_SELECT)}
        ${pSelect("iface.focus", "Keyboard focus", "The outline on whatever you reach with Tab", IF_FOCUS)}
        ${gToggle("noSpinners", "No arrows in number fields", "More room to type")}
        ${sub("Fields and buttons")}
        ${pSeg("ctl.fill", "Field fill", "Text fields and drop-downs inside panels and dialogs", CTL_FILLS, { grid: true })}
        ${pSeg("ctl.bFill", "Button fill", "", CTL_FILLS, { grid: true })}
        ${pSeg("ctl.border", "Border", "", CTL_BORDERS)}
        ${when("ctl.border=line", `
          ${pRange("ctl.thick", "Thickness", "", 0.5, 6, 0.5)}
          ${pSeg("ctl.color", "Colour", "Also the colour of a hard offset shadow", CTL_COLORS, { grid: true })}
          ${when("ctl.color=custom", pColour("ctl.hex", "Your own colour", ""))}`)}
        ${pSeg("ctl.corners", "Corners", "", CTL_CORNERS, { grid: true })}
        ${pSeg("ctl.shadow", "Shadow", "Pressed in is for fields only", CTL_SHADOWS, { grid: true })}
        ${pSeg("ctl.ink", "Text colour", "", CTL_INKS)}
        ${pSeg("ctl.font", "Font", "", CTL_FONTS)}
        ${pSeg("ctl.bShape", "Button shape", "Plaque has pointed ends; Pixel has stepped 8-bit corners", CTL_BSHAPES, { grid: true })}
        ${pSeg("ctl.bCase", "Button text", "", CTL_CASES, { grid: true })}
        ${pSeg("ctl.hover", "Buttons under the pointer", "", CTL_HOVERS, { grid: true })}
        ${pSeg("ctl.focus", "A field you are typing in", "", CTL_FOCUS)}
        ${pSeg("ctl.ticks", "Ticks and sliders", "", CTL_TICKS)}`, { icon: "fa-sliders" })}
      ${section("scrollbars", "Scrollbars", `
        ${pSeg("scr.show", "Show them", "", SCR_SHOWS)}
        ${when("scr.show=own,shown", `
          ${pSeg("scr.width", "Width", "", SCR_WIDTHS, { grid: true })}
          ${pSeg("scr.color", "Colour", "", SCR_COLORS, { grid: true })}
          ${when("scr.color=custom", pColour("scr.hex", "Your own colour", ""))}
          ${pSeg("scr.track", "Behind them", "", SCR_TRACKS)}
          ${pSeg("scr.corners", "Ends", "", SCR_CORNERS)}`)}`, { icon: "fa-arrows-up-down" })}
      ${section("chat", "Chat area", `
        ${item("Position", "Where the chat sits on wide screens", '<select id="lrt-chat-pos" class="text_pole"><option value="middle">Middle</option><option value="left">Left</option><option value="right">Right</option></select>')}
        ${item("Width", "On screens wider than a phone", `<select id="lrt-w-mode" class="text_pole">
            <option value="st">SillyTavern's Chat Width setting</option>
            <option value="pct">Percent of the space beside the rail</option>
            <option value="px">Fixed width in pixels</option></select>`)}
        ${item("Percent", "Of the space the rail leaves", range('id="lrt-w-pct"', 30, 100, 1, 'id="lrt-w-pct-v"'), { id: "lrt-w-pct-row" })}
        ${item("Pixels", "Shrinks to fit smaller windows", '<input type="number" min="320" max="4000" step="10" id="lrt-w-px" class="text_pole">', { id: "lrt-w-px-row" })}
        ${pToggle("glass.chatFade", "Fade the top and bottom of the chat", "Messages melt away at the edges as they scroll")}
        ${gToggle("phone.padDesktop", "Extra space under the message box", "Clear of the window's bottom edge. Phones have their own, under Phone → Layout")}`, { icon: "fa-table-columns" })}
      ${section("splash", "Loading screen", `
        ${gToggle("splash.on", "Rune circle while SillyTavern starts", "The seal on the loading screen comes alive: runes light up round the circle as SillyTavern loads, the knot border fills with them and the World Tree brightens. Off: the seal stays still and dim")}
        ${gSelect("splash.runes", "Runes round the circle", "", SPLASH_RUNES)}
        ${gToggle("splash.ghost", "Show the unlit runes faintly", "Like carvings waiting to be lit, instead of an empty band")}
        ${gSelect("splash.hold", "Show the full circle for", "SillyTavern waits this long before it fades the loading screen out", SPLASH_HOLDS)}
        ${item("See it now", "Plays the loading screen over this page with made-up timings. Click it to close", '<button type="button" id="lrt-splash-try" class="menu_button menu_button_icon"><i class="fa-solid fa-play" aria-hidden="true"></i><span>Play it</span></button>')}
        <p class="lrt-note">The very first moment, before Yggdrasil has loaded, is drawn by your <b>data/_css/user.css</b> (the dim seal in its own colour). Yggdrasil then takes over in the theme's accent colour.</p>`, { icon: "fa-hourglass-half" })}`);
}
function backgroundPage() {
  return page2("background", "Background", "Saved with the theme.", `
      ${section("bgpic", "Picture", `
        ${item("Background image URL", "https://… (shown behind the whole chat)", '<input type="text" class="text_pole" data-url="bg" placeholder="https://…">')}
        ${toggle("lrt-hidebg", "Hide SillyTavern's background", "While a background URL is set above")}
        ${pRange("glass.bgBlur", "Blur", "Softens SillyTavern's chat background", 0, 40, 1)}
        ${pRange("glass.bgOpacity", "Strength", "Lower lets the page colour show through", 0, 100, 5)}`, { icon: "fa-image" })}
      ${section("scene", "Scene", `
        ${pSelect("glass.scene", "Scene", "The backdrop drawn behind the chat. Any style can use any scene. Theme default: the style's own (a background picture replaces it)", BG_SCENES)}
        ${pSelect("glass.ambient", "Moving effect", "Drawn over any scene or wallpaper. Follows Speed and motion: still when the Scene part is still", AMBIENTS)}
        ${when("glass.ambient=fireflies,dust,stars,runes,sparkles,glitch,snow,embers,rain", pRange("glass.ambientStrength", "Amount", "How strongly it shows", 0, 100, 5))}
        ${pSelect("glass.pattern", "Pattern", "A faint pattern over the background in the accent colour. Theme default: Holographic's dot grid", BG_PATTERNS)}`, { icon: "fa-mountain-sun" })}
      ${section("wallpaper", "Wallpaper", `
        ${pSelect("glass.wall", "Treatment", "What happens to SillyTavern's wallpaper, or the scene, behind the chat", WALL_FX)}
        ${when("glass.wall=tint,dim,fade,vignette,blur,grey,sepia,duotone,halftone,glass", pRange("glass.wallStrength", "Strength", "", 0, 100, 5))}`, { icon: "fa-panorama" })}
      ${section("chattint", "Chat tint", `
        ${pColour("glass.chatBg", "Colour", "A tint behind the whole chat column. Leave empty for none")}
        ${pRange("glass.chatBlur", "Blur", "Frosted glass behind the chat column. Phones have their own, under Phone → Theme", 0, 40, 1)}`, { icon: "fa-droplet" })}`);
}
function coloursPage() {
  return page2("colours", "Colours", "", `
      ${section("palette", "Palette", `
        <p class="lrt-note" id="lrt-phone-col-note" hidden><i class="fa-solid fa-mobile-screen"></i> This phone shows the <b id="lrt-phone-col-name"></b> palette, picked under Phone → Theme. The colours here are the theme's own, which computers show.</p>
        ${pieceBar("palette", "Palette", "Every palette works with every style. Changing a colour changes this theme only; save it to use it in other themes")}
        <p class="lrt-note">Every colour of this theme is under <b>All colours</b> below; each also sits beside what it colours (text colours on the Fonts page, message colours under Messages → Box). A change in either place changes both.</p>`, { icon: "fa-swatchbook" })}
      ${section("maincol", "Main colours", `
        ${sub("Page")}
        ${colours("page")}
        ${sub("Accents")}
        ${colours("accents")}`, { icon: "fa-palette" })}
      ${section("allcol", "All colours", `
        <p class="lrt-note">The whole palette in one list: surfaces, accents, message backgrounds and every text colour. Change one here, or follow its link to where it is used.</p>
        ${colours("all")}`, { icon: "fa-list" })}`);
}
function iconsPage() {
  return page2("icons", "Icons and rail buttons", "", `
      ${section("icons", "Icon set", `
        <p class="lrt-note">One icon set for every theme, drawn in place of SillyTavern's Font Awesome icons. Areas switched off keep Font Awesome.</p>
        ${gSelect("icons.set", "Icon set", "Lucide (ISC licence), Tabler and Phosphor (MIT licence), or any style's own set", [...ICON_SETS, ...familyOptions("icons")])}
        <div data-when="$icons=on">
        ${ICON_AREAS.map(([a, label2]) => gToggle("icons." + a, label2)).join("")}
        ${item("Size", "The whole set, larger or smaller", range('data-g="icons.size"', 0.7, 1.6, 0.05))}
        </div>`, { icon: "fa-icons" })}
      ${section("railicons", "Rail button icons", `
        <p class="lrt-note">Give any button on the rail its own icon, the ones extensions add too: type an icon's name, from Font Awesome or any icon in a set's library (lucide.dev, tabler.io/icons, phosphoricons.com). For every theme; empty keeps its own.</p>
        <div data-when="$icons=on">${gToggle("icons.railFollow", "Follow the icon set", "Buttons without an icon of yours are drawn from the icon set above, extensions' buttons and your extension buttons too. Where the set has nothing to match, the Font Awesome icon is drawn at the set's size")}</div>
        <div id="lrt-ric-list" class="lrt-ric-list"></div>`, { icon: "fa-bars-staggered" })}
      ${section("railbtns", "Extension buttons", `
        <p class="lrt-note">Add buttons at the foot of the rail. One can open Yggdrasil's Customize window, open Living World for the chat you're in, run an extension's entry in the wand menu, or open an extension's settings in a window of their own (click again, or ×, to close). The pencil on a button changes what it opens or its icon. For every theme; on computers.</p>
        <div id="lrt-sc-list" class="lrt-isw-list"></div>
        ${item("Opens", "Wand menu entries run what the extension does there", '<select id="lrt-sc-target" class="text_pole"></select>')}
        ${item("Icon", "Empty uses the extension's own icon (or a puzzle piece)", `<div class="lrt-icon-pick"><select id="lrt-sc-set" class="text_pole" style="max-width:170px">${ICON_SET_CHOICES.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select><input type="text" id="lrt-sc-name" class="text_pole" spellcheck="false" autocomplete="off" placeholder="icon name"><i class="lrt-icon-prev" id="lrt-sc-prev"></i>${iconBrowse()}</div>`)}
        <div class="lrt-isw-add-row"><button type="button" id="lrt-sc-cancel" class="menu_button" hidden><i class="fa-solid fa-xmark"></i> Cancel</button><button type="button" id="lrt-sc-add" class="menu_button"><i class="fa-solid fa-plus"></i> Add button</button></div>`, { icon: "fa-puzzle-piece" })}
      ${section("iconswaps", "Swap single icons", `
        <p class="lrt-note">Change one icon wherever it shows, for any Font Awesome icon or one from a set. Works with or without an icon set above, for every theme.</p>
        <div id="lrt-isw-list" class="lrt-isw-list"></div>
        ${sub("Add a swap")}
        ${item("Replace", "Click an icon below, or type its name (e.g. book-atlas, gear, user)", '<div class="lrt-icon-pick"><input type="text" id="lrt-isw-from" class="text_pole" list="lrt-isw-from-names" spellcheck="false" autocomplete="off" placeholder="icon name"><i class="lrt-icon-prev" id="lrt-isw-from-prev"></i></div><datalist id="lrt-isw-from-names"></datalist>')}
        <div id="lrt-isw-picks" class="lrt-isw-picks"></div>
        ${item("From", "", `<select id="lrt-isw-set" class="text_pole">${ICON_SET_CHOICES.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select>`)}
        ${item("With", "Browse the set chosen above, or type the new icon's name", '<div class="lrt-icon-pick"><input type="text" id="lrt-isw-to" class="text_pole" list="lrt-isw-to-names" spellcheck="false" autocomplete="off" placeholder="icon name"><i class="lrt-icon-prev" id="lrt-isw-to-prev"></i>' + iconBrowse("#lrt-isw-set") + '</div><datalist id="lrt-isw-to-names"></datalist>')}
        <div class="lrt-isw-add-row"><button type="button" id="lrt-isw-add" class="menu_button"><i class="fa-solid fa-plus"></i> Add swap</button></div>`, { icon: "fa-shuffle" })}`);
}
function speedPage() {
  return page2("speed", "Speed and motion", 'The same for every theme. Pick a speed, or set the switches yourself; it then reads "Your own mix".', `
      ${section("draw", "Computer", `
        ${item("Speed", "Balanced is how Yggdrasil starts. Also sets Motion and No blur below", `<select class="text_pole" data-draw="pc">${opts(DRAW_LEVELS)}<option value="">Your own mix</option></select>`)}
        ${gToggle("frostMes", "Frosted messages", "Blurs what lies behind each message (Moonlit, Glass and Fantasy Quest show it). Every message then has its own layer to composite, so long chats draw slower")}
        ${motionBlock("motion")}`, { icon: "fa-desktop" })}
      ${section("drawphone", "Phone", `
        ${item("Speed", "Light is how Yggdrasil starts on phones. Also sets Motion and No blur below", `<select class="text_pole" data-draw="phone">${opts(DRAW_LEVELS)}<option value="">Your own mix</option></select>`)}
        ${gToggle("phone.liteShadow", "Flat messages", "No shadows, glows or drop-shadow filters on messages and avatars; the look's borders and colours stay")}
        ${gToggle("phone.liteIcons", "Plain message-button glyphs", "The message buttons keep Font Awesome's glyphs instead of the chosen icon set; the top bar, message box and panels still use the set")}
        ${gToggle("phone.liteScene", "Plain backdrop", "The scene's decorations, the moving effect and the wallpaper treatment stay off; the scene's colours stay, and the backdrop scrolls with the page")}
        ${motionBlock("phoneMotion")}`, { icon: "fa-mobile-screen" })}`);
}
function phonePage() {
  return page2("phone", "Phone", "Phones and tablets: any screen 1000px wide or less.", `
      ${section("phonetheme", "Theme", `
        ${item("Theme", "A different theme for phones, or the same as the computer. On a phone, the theme list and every setting then work on this theme", '<select id="lrt-phone-theme" class="text_pole lrt-q-phonetheme"></select>')}
        ${item("Colours", `A palette for phones, or the theme's own colours. Saved with the theme phones show (<b id="lrt-phone-palette-for"></b>)`, '<select id="lrt-phone-palette" class="text_pole"></select>', { id: "lrt-phone-palette-row" })}
        ${pRange("glass.chatBlurMobile", "Chat tint blur", "Saved with the theme. Frosted glass behind the chat column; keep low on slower phones", 0, 40, 1)}`, { icon: "fa-mobile-screen" })}
      ${section("phone", "Layout", `
        ${gToggle("phone.fullPanels", "Full-screen panels", "Menus open as a whole page with a Back button at the top, instead of over the chat")}
        ${gToggle("phone.hideScroll", "Hide scrollbars")}
        ${gToggle("phone.inputRow", "Message box on its own row", "A full-width box with the buttons underneath")}
        ${gToggle("phone.padMobile", "Extra space under the message box", "Clear of the home bar")}
        ${gSelect("phone.qrRows", "Quick replies shown", "Rows of quick-reply buttons before they scroll", QR_ROWS)}
        ${gToggle("phone.qrBelow", "Quick replies under the message box")}
        ${gToggle("phone.hotswapScroll", "Scroll the quick character bar sideways", "Instead of wrapping onto more rows")}`, { icon: "fa-table-cells" })}
        ${sub("More room for the chat")}
        ${item("Menu on this device", "The same as General UI → Menu, saved on this device only. One button on a phone gives the menu as a full-screen list", `<select class="text_pole lrt-menu-mode-copy">
            <option value="top">SillyTavern default (top bar)</option>
            <option value="rail">Rail (a bar you can move)</option>
            <option value="button">One button</option></select>`)}
        ${gToggle("phone.slimBars", "Slimmer bars", "A thinner top menu, the chat bar and tracker banner on one line each, and the message box one line tall until you tap it")}
        ${gToggle("phone.kbHide", "Hide the bars while typing", "With the keyboard up, the top menu, chat bar and tracker banner slide away. Editing a message puts the message box away too")}
        ${gToggle("phone.scrollHide", "Hide the bars when scrolling back", "Scrolling up through the chat tucks the bars away; scrolling down, reaching the newest message or tapping the little tab at the top brings them back")}
        ${gToggle("phone.dockMenu", "Menu button in the chat bar", "With the one-button menu (General UI → Menu, set on this phone), the button sits at the end of the chat bar instead of keeping a strip of its own. Its menu fills the screen")}
      ${section("phonesizes", "Sizes", `
        ${when("$avpx=on", pRange("chat.avPxPhone", "Avatar size", "0 uses the computer's size, up to 96 px, so a big portrait doesn't crowd a narrow screen", 0, 240, 2))}
        ${when("$avpx=off", '<p class="lrt-note">The avatar follows its style on phones. Set Characters → Avatar → Size in pixels to choose a phone size here.</p>')}
        ${gToggle("phone.inlineMeta", "Name, time and icons on one line")}
        ${when("chat.art=top,echo,whisper,watermark", pToggle("chat.artHideMobile", "No banner on phones"))}`, { icon: "fa-up-right-and-down-left-from-center" })}`);
}
function libraryPage() {
  return page2("library", "Library", "", `
      ${section("library", "Character screens", `
        <p class="lrt-note">The Library, the character editor and card versions are the Character Workspace extension now: their settings are in Extensions → Character Workspace &amp; Library. These two only restyle SillyTavern's own character screens.</p>
        ${gToggle("library.drawerCards", "Character drawer as cards", "Character Management's list shows the same picture cards as the library")}
        ${gToggle("library.panelCards", "Character panels restyled", "Character Management's top bar and the character edit screen get the library's look")}`, { icon: "fa-book-open" })}
      ${section("favmark", "Favourite mark", `
        ${item("Favourite mark", "Shown before favourite characters in SillyTavern's character list, e.g. ♥ or ★. Empty for none", '<input type="text" class="text_pole" data-g="favSymbol" maxlength="4" placeholder="♥">')}
        ${gToggle("favPulse", "Pulse the favourite mark")}`, { icon: "fa-heart" })}`);
}
function advancedPage() {
  return page2("advanced", "Advanced", "", `
      ${section("vars", "URL variables", `
        <p class="lrt-note">One per line, <code>name = https://…</code>. Use them in Custom CSS as <code>var(--url-name)</code>.</p>
        <textarea id="lrt-varlines" class="text_pole lrt-code" rows="4" spellcheck="false" placeholder="banner = https://example.com/banner.png"></textarea>`, { icon: "fa-link" })}
      ${section("css", "Custom CSS", `
        <p class="lrt-note">Applies live and is saved with this theme. It loads last, so it wins.</p>
        <details class="lrt-note lrt-classlist"><summary>Classes you can target</summary>
          <p>Every choice puts a class on <code>&lt;html&gt;</code>, so your CSS can follow it. A few useful ones:</p>
          <ul>
            <li>Style: <code>.lrt-look-&lt;style&gt;</code> (e.g. <code>.lrt-look-grimoire</code>); brought-in styles also get <code>.lrt-port</code></li>
            <li>Pieces: <code>.lrt-pc-&lt;piece&gt;-&lt;option&gt;</code> (avatar, avhover, mshover, names, avtreat, around)</li>
            <li>Parts taken from a style: <code>.lrt-fin-&lt;area&gt;-&lt;style&gt;</code> (messages, names, avatar, text, hr, thinking, composer, panels, chrome), and <code>.lrt-own-&lt;style&gt;</code> while any part of a style is in use</li>
            <li>Message box: <code>.lrt-msf-*</code> surface, <code>.lrt-mb-*</code> border, <code>.lrt-msh-*</code> depth, <code>.lrt-me-*</code> edge, <code>.lrt-spk-*</code> speakers, <code>.lrt-sw-*</code> swipes, <code>.lrt-mbt-*</code> buttons</li>
            <li>Text: <code>.lrt-dc-*</code>, <code>.lrt-ind-*</code>, <code>.lrt-ink-*</code>, <code>.lrt-mi-*</code> pictures, <code>.lrt-think-*</code></li>
            <li>Interface: <code>.lrt-if-comp-*</code> message box, <code>.lrt-if-pan-*</code> panels, <code>.lrt-if-lst-*</code> lists, <code>.lrt-if-sel-*</code>, <code>.lrt-if-foc-*</code></li>
            <li>Motion: <code>.lrt-still-&lt;section&gt;</code>, <code>.lrt-noglow-&lt;section&gt;</code>, <code>.lrt-noblur</code></li>
            <li>Icons: <code>.lrt-ic-on</code> and <code>.lrt-ic-&lt;set&gt;</code>. To change one icon: <code>html.lrt-ic-on .fa-trash-can { --lrt-ic: url("…svg"); }</code></li>
          </ul>
        </details>
        <textarea id="lrt-css" class="text_pole lrt-code" rows="14" spellcheck="false" placeholder="/* your CSS */"></textarea>`, { icon: "fa-code" })}
      ${section("basetheme", "Base theme", `
        <p class="lrt-note">A SillyTavern UI theme also called Yggdrasil, in User Settings → UI Theme. It has no custom CSS and only plain settings (timestamps on, blur allowed, flat chat), so it never gets in the extension's way: while Yggdrasil is on, the look's colours take over; when it's off, SillyTavern stays deep green and gold.</p>
        <div class="lrt-buttons">
          <div class="menu_button" id="lrt-basetheme-use"><i class="fa-solid fa-tree"></i><span>Use the Yggdrasil UI theme</span></div>
          <span class="lrt-note" id="lrt-basetheme-state"></span>
        </div>`, { icon: "fa-tree" })}
      ${section("speed", "Speed check", `
        <p class="lrt-note">For a page that freezes or slows down, on a phone with no developer tools. It times what every extension (and SillyTavern) runs, and catches each moment the page stops drawing. A badge in the corner opens the report, which survives a reload. Turn it on on the device that is slow; it costs a little speed itself, so turn it off afterwards.</p>
        <div class="lrt-buttons">
          <div class="menu_button" id="lrt-speed-toggle"><i class="fa-solid fa-stopwatch"></i><span>Start speed check (reloads)</span></div>
          <div class="menu_button" id="lrt-speed-show" hidden><i class="fa-solid fa-list"></i><span>Show report</span></div>
          <div class="menu_button" id="lrt-speed-find" hidden><i class="fa-solid fa-magnifying-glass"></i><span>Find the slow stylesheet</span></div>
          <span class="lrt-note" id="lrt-speed-state"></span>
        </div>`, { icon: "fa-stopwatch" })}
      ${section("backup", "Backup", `
        <p class="lrt-note">One file with everything: themes, your palettes and font sets, interface and panel widths.</p>
        <div class="lrt-buttons">
          <div class="menu_button" id="lrt-backup"><i class="fa-solid fa-download"></i>Export all</div>
          <div class="menu_button" id="lrt-backup-in"><i class="fa-solid fa-upload"></i>Import all</div>
          <div class="menu_button" id="lrt-lay-reset"><i class="fa-solid fa-rotate-left"></i>Reset the interface settings</div>
          <div class="menu_button caution" id="lrt-reset-all"><i class="fa-solid fa-triangle-exclamation"></i>Reset everything</div>
          <input type="file" id="lrt-file-all" accept=".json,application/json" hidden>
        </div>`, { icon: "fa-box-archive" })}`);
}
var PAGES = [
  ["home", "Home", "fa-house"],
  ["themes", "Themes", "fa-layer-group"],
  // 3.84.9: under Home
  ...PART_PAGES.map(([, id, title, icon]) => [id, title, icon]),
  ["general", "Interface", "fa-table-columns"],
  ["speed", "Speed and motion", "fa-bolt"],
  ["phone", "Phone", "fa-mobile-screen"],
  ["library", "Library", "fa-book-open"],
  ["advanced", "Advanced", "fa-code"],
  // 3.84: their sections moved to the part pages; kept (with no button) so old links still find them
  ["overview", "Overview", "fa-gauge"],
  ["messages", "Messages", "fa-message"],
  ["characters", "Characters", "fa-user"],
  ["fonts", "Fonts", "fa-font"],
  ["background", "Background", "fa-image"],
  ["colours", "Colours", "fa-palette"],
  ["icons", "Icons", "fa-icons"]
];
var NAV_HIDDEN = ["overview", "messages", "characters", "fonts", "background", "colours", "icons"];
var PREVIEW_PAGES = [...PART_PAGES.map(([, id]) => id), "messages", "characters", "fonts", "general", "background", "colours", "icons", "speed"];
function panelHtml() {
  return `
<div class="inline-drawer" id="lrt-panel">
  <div class="inline-drawer-toggle inline-drawer-header">
    <b>Yggdrasil</b>
    <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
  </div>
  <div class="inline-drawer-content">
  <div id="lrt-drawer" class="lrt-ui">
    <label class="lrt-item lrt-toggle" for="lrt-enabled"><div class="lrt-item-text"><b>Theme on</b></div><input type="checkbox" id="lrt-enabled"></label>
    <div id="lrt-conflict" class="lrt-warn" hidden></div>
    <div class="lrt-preset">
      <h4>Theme</h4>
      <div class="lrt-preset-row">
        <select id="lrt-profile" class="text_pole" title="The theme showing everywhere"></select>
        <div class="menu_button menu_button_icon fa-solid fa-floppy-disk" id="lrt-save" title="Save: keep this theme as it is now. Saved themes are also written to a file, so an update or an old browser tab can't lose them."></div>
        <div class="menu_button menu_button_icon fa-solid fa-copy lrt-saveas" title="Save as new theme: make these choices a new theme; this one goes back to how it was saved"></div>
        <div class="menu_button menu_button_icon lrt-lock" role="button" title="Lock this theme"><i class="fa-solid fa-lock-open"></i></div>
        <div class="menu_button menu_button_icon fa-solid fa-ellipsis" id="lrt-more" title="More: new theme, import, export, share, duplicate, rename, delete" aria-expanded="false"></div>
      </div>
      <div class="lrt-preset-tools" id="lrt-tools" hidden>
        <div class="menu_button lrt-newtheme" id="lrt-new" title="A new theme of your own, made from a style"><i class="fa-solid fa-plus"></i>New theme</div>
        <div class="menu_button" id="lrt-import"><i class="fa-solid fa-file-import"></i>Import</div>
        <div class="menu_button" id="lrt-export"><i class="fa-solid fa-file-export"></i>Export</div>
        <div class="menu_button" id="lrt-recipe" title="Every choice, without your custom CSS, links or pictures"><i class="fa-solid fa-share-nodes"></i>Share recipe</div>
        <div class="menu_button" id="lrt-dup" title="A copy of this theme, and switch to it"><i class="fa-solid fa-copy"></i>Duplicate</div>
        <div class="menu_button lrt-keepcopy" title="A copy of this theme as it is now; you stay on this one"><i class="fa-solid fa-clone"></i>Keep a copy</div>
        <div class="menu_button" id="lrt-rename"><i class="fa-solid fa-pen"></i>Rename</div>
        <div class="menu_button caution" id="lrt-del"><i class="fa-solid fa-trash"></i>Delete</div>
        <input type="file" id="lrt-file" accept=".json,application/json" hidden>
      </div>
      <div class="lrt-saved" id="lrt-saved">
        <span class="lrt-saved-state" id="lrt-saved-state"></span>
        <div class="menu_button" id="lrt-revert" title="Go back to the last saved version of this theme"><i class="fa-solid fa-clock-rotate-left"></i> Revert</div>
      </div>
      <p class="lrt-note" id="lrt-phone-note"></p>
    </div>
    <div class="lrt-drawer-picks">
      ${item("Apply a style", "", `<select class="text_pole lrt-q-look">${opts(FINISHES.map(([id, name2]) => [id, name2]))}</select>`)}
      ${item("Palette", "", '<select class="text_pole lrt-q-palette"></select>')}
      ${item("Font set", "", '<select class="text_pole lrt-q-fontset"></select>')}
      ${item("On phones", "", '<select class="text_pole lrt-q-phonetheme" title="The theme phones and tablets show"></select>')}
    </div>
    <button type="button" class="lrt-open-cz" id="lrt-open-cz"><i class="fa-solid fa-sliders"></i>Customize everything…</button>
    <p class="lrt-note">Every other setting is in the Customize window: messages, characters, fonts, the page, background, phone and more.</p>
    <p class="lrt-version">Yggdrasil <b>${VERSION}</b> · <span class="lrt-credit">a UI and theme overhaul for SillyTavern</span></p>
  </div>
  </div>
</div>`;
}
function windowHtml() {
  const GROUP = { "p-box": "Chat", "p-pan": "Around it", general: "More" };
  const nav = PAGES.filter(([id]) => !NAV_HIDDEN.includes(id)).map(([id, label2, icon]) => (GROUP[id] ? `<p class="lrt-nav-group">${GROUP[id]}</p>` : "") + `<button type="button" class="lrt-tab lrt-nav${id === "advanced" ? " lrt-nav-end" : ""}" role="tab" data-tab="${id}"><i class="fa-solid ${icon}" aria-hidden="true"></i><span>${label2}</span></button>`).join("");
  const navActs = `<p class="lrt-version lrt-cz-ver">Yggdrasil <b>${VERSION}</b> · <span class="lrt-credit">a UI and theme overhaul for SillyTavern</span></p>`;
  return `
<div id="lrt-cz" class="lrt-cz" hidden>
  <button type="button" class="lrt-cz-back" id="lrt-cz-back"><i class="fa-solid fa-sliders"></i>Back to Customize</button>
  <div id="lrt-body" class="lrt-ui lrt-cz-win" role="dialog" aria-modal="true" aria-labelledby="lrt-cz-title">
    <header class="lrt-cz-head">
      <button type="button" class="lrt-cz-close" id="lrt-cz-close" aria-label="Back" title="Back to SillyTavern (Esc)"><i class="fa-solid fa-arrow-left"></i></button>
      <h2 id="lrt-cz-title">Customize Yggdrasil</h2>
      <button type="button" class="menu_button lrt-cz-tool lrt-cz-peek" id="lrt-cz-peek" title="Hide this window to see your chat with the changes. Click Back to Customize (or press Esc) to return"><i class="fa-solid fa-eye"></i>Peek</button>
      <div class="lrt-cz-spacer"></div>
      <label class="lrt-search"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input type="search" id="lrt-search" class="text_pole" placeholder="Find a setting or style…" autocomplete="off" aria-label="Find a setting or style"></label>
      <label class="lrt-cz-themepick"><span>Theme</span><select class="text_pole" id="lrt-cz-theme" title="The theme you're editing (and showing)"></select></label>
      <span class="lrt-cz-saved" id="lrt-cz-saved" role="status"></span>
      <button type="button" class="menu_button lrt-cz-tool" id="lrt-cz-revert" title="Go back to the last saved version of this theme"><i class="fa-solid fa-clock-rotate-left"></i>Revert</button>
      <button type="button" class="menu_button lrt-cz-tool lrt-cz-save" id="lrt-cz-save" title="Keep this theme as it is now"><i class="fa-solid fa-floppy-disk"></i>Save</button>
    </header>
    <div class="lrt-avsw" id="lrt-avsw" hidden role="dialog" aria-modal="true" aria-labelledby="lrt-avsw-title"></div>
    <div class="lrt-cz-main">
      <nav class="lrt-cz-nav lrt-tabs" role="tablist" aria-label="Pages">${nav}${navActs}</nav>
      <div class="lrt-cz-content">
       <div class="lrt-pp-side"><div class="lrt-pp-top" id="lrt-pp-top"></div><div class="lrt-pp-now" id="lrt-pp-now"></div></div>
       <div class="lrt-cz-col">
        <div class="lrt-ed-bar" id="lrt-ed-bar"></div>
        <div class="lrt-ed-tools" id="lrt-ed-tools"></div>
        <div class="lrt-cz-top">
          <nav class="lrt-cz-tabs" role="tablist" aria-label="Tabs"></nav>
          <div class="lrt-cz-tabhead"><span class="lrt-cz-tabnote"></span><button type="button" class="menu_button lrt-cz-tabreset" id="lrt-cz-tabreset"><i class="fa-solid fa-rotate-left"></i>Reset tab</button></div>
        </div>
        <div class="lrt-cz-scroll">
          <p class="lrt-note" id="lrt-search-none" hidden>Nothing matches.</p>
          ${homePage()}
          ${partPages()}
          ${themesPage()}
          ${overviewPage()}
          ${messagesPage()}
          ${charactersPage()}
          ${fontsPage()}
          ${generalPage()}
          ${backgroundPage()}
          ${coloursPage()}
          ${iconsPage()}
          ${speedPage()}
          ${phonePage()}
          ${libraryPage()}
          ${advancedPage()}
        </div>
       </div>
       <div class="lrt-cz-stage" id="lrt-cz-stage"><span class="lrt-cz-stage-note">Preview · click a part to go to its settings</span></div>
      </div>
    </div>
  </div>
</div>`;
}

// ../ygg/src/theme/vars.js
var RADII = {
  asgard: [0, 0, 0, 0],
  moonlit: [6, 10, 14, 18],
  tavern: [4, 8, 12, 16],
  halcyon: [2, 3, 4, 4],
  glass: [8, 12, 16, 22],
  ink: [2, 3, 4, 6],
  tva: [3, 4, 6, 8],
  amber: [6, 10, 14, 16],
  mystic: [6, 10, 14, 16],
  quest: [8, 12, 18, 20],
  cathedral: [2, 3, 4, 6],
  stream: [2, 3, 4, 4],
  arcade: [0, 0, 0, 0],
  artdeco: [0, 0, 0, 0],
  tome: [8, 12, 16, 20]
};
var GLASS_SEE = { solid: 0.97, light: 0.9, glassy: 0.78, clear: 0.66 };
var GLASS_BLUR = { none: "0px", light: "6px", medium: "12px", strong: "18px", heavy: "26px" };
function sharedTokens(p, col) {
  const look = p.look || "asgard";
  const modern = isModern(look);
  const t = {};
  const text4 = col("text");
  const bg = col("bg");
  const accent = col("gold");
  if (modern) {
    const surface = col("surface");
    t["--lrt-bg"] = bg;
    t["--lrt-surface"] = surface;
    const light = luminance(bg) > 0.4;
    t["--lrt-surface-2"] = mix(surface, light ? "#000000" : "#ffffff", light ? 0.04 : 0.05);
    t["--lrt-surface-3"] = mix(surface, light ? "#000000" : "#ffffff", light ? 0.08 : 0.11);
    t["--lrt-scheme"] = light ? "light" : "dark";
    const ownGlass = look === "moonlit" ? 0.72 : look === "glass" ? 0.66 : look === "quest" ? 0.9 : look === "halcyon" ? 0.94 : look === "stream" ? 0.86 : look === "cathedral" ? 0.92 : 0.97;
    t["--lrt-glass"] = rgba(surface, GLASS_SEE[p.glass?.see] ?? ownGlass);
    t["--lrt-line"] = rgba(text4, 0.08);
    t["--lrt-line-strong"] = rgba(text4, 0.16);
    t["--lrt-muted"] = col("muted");
    t["--lrt-faint"] = mix(col("muted"), bg, 0.4);
    t["--lrt-bubble-char"] = col("bubbleChar");
    t["--lrt-bubble-user"] = col("bubbleUser");
    t["--lrt-quote"] = col("quote");
    t["--lrt-em"] = col("em");
    t["--lrt-accent2"] = col("accent2");
    t["--lrt-blur"] = GLASS_BLUR[p.glass?.blur] ?? (look === "moonlit" ? "14px" : look === "glass" ? "18px" : look === "quest" ? "8px" : look === "stream" ? "10px" : look === "cathedral" ? "6px" : "0px");
    t["--lrt-rail-w"] = "64px";
    t["--lrt-shadow-sm"] = light ? "0 1px 4px rgb(0 0 0 / .08)" : "0 2px 10px rgb(0 0 0 / .28)";
    t["--lrt-shadow"] = light ? "0 12px 32px rgb(0 0 0 / .16)" : "0 16px 40px rgb(0 0 0 / .5)";
    t["--lrt-warm"] = okColor(col("warm")) || accent;
    if (["halcyon", "tva", "amber", "mystic", "quest", "cathedral", "stream", "arcade", "artdeco", "tome", ...PORT_LOOKS].includes(look)) {
      t["--lrt-muted"] = readable(col("muted"), [bg, surface, col("bubbleChar")]);
      t["--lrt-faint"] = readable(mix(col("muted"), bg, 0.25), [bg, surface], 3.2);
    }
  } else {
    const stripe = col("stripe");
    t["--lrt-bg"] = bg;
    t["--lrt-surface"] = mix(bg, stripe, 0.55);
    t["--lrt-surface-2"] = stripe;
    t["--lrt-surface-3"] = mix(stripe, accent, 0.12);
    t["--lrt-glass"] = rgba(bg, GLASS_SEE[p.glass?.see] ?? 0.96);
    t["--lrt-line"] = rgba(accent, 0.24);
    t["--lrt-line-strong"] = rgba(accent, 0.42);
    const own = okColor(p.colors?.hint);
    t["--lrt-muted"] = own && own.startsWith("#") ? helperColor(p, col) : readable(mix(text4, bg, 0.35), [bg, col("stripe")]);
    t["--lrt-faint"] = mix(text4, bg, 0.55);
    t["--lrt-quote"] = accent;
    t["--lrt-em"] = col("accent2");
    t["--lrt-blur"] = GLASS_BLUR[p.glass?.blur] ?? "0px";
    t["--lrt-rail-w"] = p.ornate !== false ? "60px" : "56px";
    t["--lrt-shadow-sm"] = "0 2px 8px rgb(0 0 0 / .4)";
    t["--lrt-shadow"] = "0 10px 30px rgb(0 0 0 / .55)";
  }
  t["--lrt-text"] = text4;
  t["--lrt-accent"] = accent;
  t["--lrt-warm"] ??= accent;
  t["--lrt-accent2"] ??= okColor(col("accent2")) || accent;
  t["--lrt-quote"] ??= accent;
  t["--lrt-bubble-char"] ??= t["--lrt-surface"];
  t["--lrt-bubble-user"] ??= t["--lrt-surface-2"] || t["--lrt-surface"];
  t["--lrt-accent-ink"] = luminance(accent) > 0.45 ? "#141414" : "#ffffff";
  t["--lrt-accent-on"] = contrast(accent, "#141414") >= contrast(accent, "#ffffff") ? "#141414" : "#ffffff";
  const [sm2, md, lg, xl] = RADII[look] || (isModern(look) ? [4, 6, 8, 10] : RADII.asgard);
  t["--lrt-radius-sm"] = sm2 + "px";
  t["--lrt-radius"] = md + "px";
  t["--lrt-radius-lg"] = lg + "px";
  t["--lrt-radius-xl"] = xl + "px";
  return Object.entries(t).map(([k, v]) => `${k}: ${v};`);
}
function helperColor(p, col) {
  const bgs = [col("bg"), col("stripe")];
  const own = okColor(p.colors?.hint);
  if (own && own.startsWith("#")) return readable(own, bgs);
  const accent2 = col("accent2");
  if (bgs.every((b) => contrast(accent2, b) >= 4.5)) return accent2;
  return readable(mix(col("text"), col("bg"), 0.3), bgs);
}
function asgardVars(p, col) {
  const c = p.colors;
  const lines = [];
  lines.push(`--vr-bg: ${col("bg")};`);
  lines.push(`--vr-stripe: ${rgba(col("stripe"), Number(c.stripeA ?? 0.7))};`);
  lines.push(`--vr-accent: ${col("gold")};`);
  lines.push(`--vr-accent-2: ${col("accent2")};`);
  lines.push(`--vr-parch: ${col("parch")};`);
  lines.push(`--vr-ink: ${col("ink")};`);
  lines.push(`--vr-ink-quote: ${col("inkQuote")};`);
  lines.push(`--vr-ink-em: ${col("inkEm")};`);
  lines.push(`--vr-rule: ${col("rule")};`);
  lines.push(`--vr-on-accent: ${col("bg")};`);
  const gold = col("gold"), rule2 = col("rule"), stripe = col("stripe");
  const silver = saturation(gold) < 0.4;
  const hi = silver ? "#ffffff" : "#ffdf9a", lo = silver ? "#1a2230" : "#4a2504";
  lines.push(`--vr-gold-hi: ${mix(gold, hi, silver ? 0.5 : 0.55)};`);
  lines.push(`--vr-gold-lo: ${mix(gold, lo, 0.55)};`);
  lines.push(`--vr-rule-hi: ${mix(rule2, hi, 0.35)};`);
  lines.push(`--vr-age: ${mix(rule2, "#000000", 0.12)};`, `--vr-age-deep: ${mix(rule2, "#000000", 0.42)};`);
  lines.push(`--vr-stripe-solid: ${stripe};`);
  lines.push(`--vr-stripe-deep: ${mix(stripe, "#000000", 0.35)};`);
  lines.push(`--vr-wax-char: ${col("waxChar")};`);
  lines.push(`--vr-wax-user: ${col("waxUser")};`);
  const [rtl, rtr, rbr, rbl] = corners(rule2), [gtl, gtr, gbr, gbl] = corners(gold);
  lines.push(`--vr-c-tl: ${rtl};`, `--vr-c-tr: ${rtr};`, `--vr-c-br: ${rbr};`, `--vr-c-bl: ${rbl};`);
  lines.push(`--vr-gc-tl: ${gtl};`, `--vr-gc-tr: ${gtr};`, `--vr-gc-br: ${gbr};`, `--vr-gc-bl: ${gbl};`);
  lines.push(`--vr-divider: ${dividerSvg(rule2)};`, `--vr-divider-gold: ${dividerSvg(gold)};`);
  lines.push(`--vr-fleuron: ${fleuronSvg(rule2)};`, `--vr-fleuron-gold: ${fleuronSvg(gold)};`);
  lines.push(`--vr-rail-w: ${p.ornate !== false ? 60 : 56}px;`);
  lines.push(`--lrt-gc-tl: ${gtl};`, `--lrt-gc-tr: ${gtr};`, `--lrt-gc-br: ${gbr};`, `--lrt-gc-bl: ${gbl};`);
  const u = p.urls;
  lines.push(`--vr-crest: ${cssUrl(u.crest) || crestUrl(gold)};`);
  const sl = p.seals || SEAL_DEFAULTS;
  lines.push(`--vr-seal-char: ${cssUrl(u.sealChar) || sealUrl(sl.charIcon, col("waxChar"), sl.charLetter, sl.charFa)};`);
  lines.push(`--vr-seal-user: ${cssUrl(u.sealUser) || sealUrl(sl.userIcon, col("waxUser"), sl.userLetter, sl.userFa)};`);
  lines.push(`--vr-seal-size: ${Math.max(24, Math.min(96, Number(sl.size) || 48))}px;`, `--vr-seal-gap: ${Math.max(0, Math.min(80, Number(sl.gap) || 0))}px;`);
  const paper = cssUrl(u.paper);
  if (paper) lines.push(`--vr-grain: ${paper};`, `--vr-fibers: none;`);
  lines.push(`--SmartThemeBodyColor: ${col("text")} !important;`);
  lines.push(`--SmartThemeEmColor: ${helperColor(p, col)} !important;`);
  lines.push(`--SmartThemeQuoteColor: ${gold} !important;`);
  lines.push(`--SmartThemeUnderlineColor: ${col("text")} !important;`);
  lines.push(`--SmartThemeBlurTintColor: ${rgba(col("bg"), 0.96)} !important;`);
  lines.push(`--SmartThemeUserMesBlurTintColor: ${rgba(stripe, 0.25)} !important;`);
  lines.push(`--SmartThemeBotMesBlurTintColor: ${rgba(stripe, 0.25)} !important;`);
  lines.push(`--SmartThemeBorderColor: ${rgba(gold, 0.24)} !important;`);
  return lines;
}
function modernVars(p, col) {
  return [
    `--SmartThemeBodyColor: ${col("text")} !important;`,
    // helper text in menus and the / command list: lightened if it would not read
    `--SmartThemeEmColor: ${["halcyon", "tva", "amber", "mystic", "quest", "cathedral", "stream", "arcade", "artdeco", "tome"].includes(p.look) ? readable(col("em"), [col("bg"), col("surface")]) : col("em")} !important;`,
    `--SmartThemeQuoteColor: ${col("quote")} !important;`,
    `--SmartThemeUnderlineColor: ${col("gold")} !important;`,
    `--SmartThemeBlurTintColor: ${rgba(col("surface"), 0.94)} !important;`,
    `--SmartThemeUserMesBlurTintColor: ${col("bubbleUser")} !important;`,
    `--SmartThemeBotMesBlurTintColor: ${col("bubbleChar")} !important;`,
    `--SmartThemeBorderColor: ${rgba(col("text"), 0.1)} !important;`,
    `--SmartThemeBlurStrength: 0px !important;`
  ];
}
function buildVars(p) {
  const c = p.colors, u = p.urls;
  const base = completePalette(c);
  const raw = (k) => {
    const v = okColor(c[k]);
    return v && v.startsWith("#") ? v : base[k] ?? "#808080";
  };
  const split = paperSplit(p);
  const col = isModern(p.look) ? split ? (k) => k === "bg" ? split.paper : raw(k) : raw : (k) => k === "text" ? readable(raw("text"), [raw("bg"), raw("stripe")]) : raw(k);
  const lines = [...sharedTokens(p, col)];
  if (split) lines.push(`--lrt-backdrop: ${split.backdrop};`);
  lines.push(...isModern(p.look) ? modernVars(p, col) : asgardVars(p, col));
  if (isModern(p.look)) {
    const pc = (k) => k === "text" ? readable(raw("text"), [raw("bg"), raw("stripe")]) : raw(k);
    lines.push(...asgardVars(p, pc).filter((l) => l.startsWith("--vr-")));
  }
  lines.push(`--SmartThemeChatTintColor: transparent !important;`, `--SmartThemeShadowColor: transparent !important;`);
  lines.push(`--lrt-stripe: ${rgba(raw("stripe"), Number(c.stripeA ?? 0.7))};`);
  if (isModern(p.look)) {
    const [a, b, d, e] = corners(raw("gold"));
    lines.push(`--lrt-gc-tl: ${a};`, `--lrt-gc-tr: ${b};`, `--lrt-gc-br: ${d};`, `--lrt-gc-bl: ${e};`);
  }
  const head = okFont(u.headingFont), chat = okFont(u.chatFont), ui2 = okFont(u.uiFont);
  if (head) lines.push(`--vr-name-font: ${head};`, `--lrt-font-head: ${head};`);
  if (chat) lines.push(`--vr-chat-font: ${chat};`, `--lrt-font-chat: ${chat};`);
  if (ui2) lines.push(`--mainFontFamily: ${ui2} !important;`, `--lrt-font-ui: ${ui2};`);
  const bg = cssUrl(u.bg);
  if (bg) lines.push(`--lrt-bg-image: ${bg};`);
  lines.push(`--lrt-mes-alpha: ${Math.round((FINISH_ALPHA[p.look] ?? 92) * num(layout().paperA, 40, 100, 100) / 100)}%;`);
  for (const row of String(p.vars || "").split("\n")) {
    const m = row.match(/^\s*([\w-]+)\s*=\s*(\S+)\s*$/);
    const v = m && cssUrl(m[2]);
    if (v) lines.push(`--url-${m[1]}: ${v};`);
  }
  return `:root:root {
  ${lines.join("\n  ")}
}
`;
}
var WEIGHT = (w) => /^[1-9]00$/.test(String(w)) ? String(w) : "";
function cssSize(v, { minPx = 8, maxPx = 72, minEm = 0.4, maxEm = 4 } = {}) {
  const m = String(v ?? "").trim().toLowerCase().match(/^(\d*\.?\d+)\s*(px|em|rem)?$/);
  if (!m) return null;
  const n = Number(m[1]), unit = m[2] === "px" ? "px" : "em";
  if (unit === "px") return n >= minPx && n <= maxPx ? { n, unit, css: `${n}px` } : null;
  return n >= minEm && n <= maxEm ? { n, unit, css: `${n}em` } : null;
}
function textRules(caseV, spacing, style, important) {
  const imp2 = important ? " !important" : "";
  const r = [];
  if (["none", "uppercase", "capitalize"].includes(caseV)) r.push(`text-transform: ${caseV}${imp2};`, `font-variant: normal${imp2};`);
  if (caseV === "small-caps") r.push(`text-transform: none${imp2};`, `font-variant: small-caps${imp2};`);
  const sp = Number(spacing);
  if (Number.isFinite(sp) && sp !== 0) r.push(`letter-spacing: ${num(sp, -0.05, 0.4, 0)}em${imp2};`);
  if (["normal", "italic"].includes(style)) r.push(`font-style: ${style}${imp2};`);
  return r.join(" ");
}
function fontCss(p) {
  const f = p.fonts || {}, out = [];
  const names = "#chat .mes .ch_name .name_text, ";
  const rest = ".drawer-content :is(h3, h4, h5), .popup :is(h2, h3), .swipe_picker_popup h3, #another-character-library-root .acl-card h2";
  const hs = cssSize(f.headSize), hw = WEIGHT(f.headWeight);
  if (hs) out.push(`html.lrt-on :is(${namesTouched(p).some((g) => ["size", "weight"].includes(g)) ? "" : names}${rest}) { font-size: ${hs.css} !important; }`);
  if (hw) out.push(`html.lrt-on :is(${namesTouched(p).some((g) => ["size", "weight"].includes(g)) ? "" : names}${rest}) { font-weight: ${hw} !important; }`);
  const cs = cssSize(f.chatSize), cw = WEIGHT(f.chatWeight);
  if (cs) out.push(`:root:root:root { --lrt-text-size: ${cs.css}; --vr-text-size: ${cs.css}; --lrt-text-k: ${cs.unit === "px" ? +(cs.n / 15).toFixed(4) : cs.n}; }`);
  if (cw) out.push(`html.lrt-on #chat .mes_text { font-weight: ${cw}; }`);
  const us = cssSize(f.uiSize, { minPx: 8, maxPx: 32, minEm: 0.5, maxEm: 2.5 }), uw = WEIGHT(f.uiWeight);
  if (us) {
    out.push(`html.lrt-on:root { --mainFontSize: ${us.unit === "px" ? us.css : `calc(var(--fontScale, 1) * 15px * ${us.n})`} !important; }`);
    out.push(`html.lrt-on #chat { --mainFontSize: calc(var(--fontScale, 1) * 15px); font-size: var(--mainFontSize); }`);
  }
  if (uw) out.push(`html.lrt-on body { font-weight: ${uw}; }`, `html.lrt-on #chat { font-weight: ${cw || 400}; }`);
  const heads = `html.lrt-on :is(${namesTouched(p).length ? "" : names}${rest})`;
  const head = textRules(f.headCase, f.headSpacing, f.headStyle, true);
  if (head) out.push(`${heads} { ${head} }`);
  const chat = textRules(f.chatCase, f.chatSpacing, f.chatStyle, true);
  if (chat) out.push(`html.lrt-on #chat .mes_text { ${chat} }`);
  const ui2 = textRules(f.uiCase, f.uiSpacing, f.uiStyle, false);
  if (ui2) out.push(`html.lrt-on body { ${ui2} }`, "html.lrt-on #chat { text-transform: none; font-variant: normal; letter-spacing: normal; font-style: normal; }");
  return out.join("\n");
}
var HEAD_SEL = "#chat .mes .ch_name .name_text, .drawer-content :is(h3, h4, h5), .popup :is(h2, h3), .swipe_picker_popup h3, #another-character-library-root .acl-card h2";
function textColourCss(p) {
  const c = p.colors || {}, n = p.names || {}, out = [];
  const head = okColor(c.head), chat = okColor(c.chatText);
  if (head) out.push(`html.lrt-on:not(#lrtx) :is(${HEAD_SEL}) { color: ${head} !important; -webkit-text-fill-color: currentColor; }`);
  if (chat) out.push(`html.lrt-on:not(#lrtx) #chat .mes_text, html.lrt-on:not(#lrtx) #chat .mes_text :is(p, li, ol, ul, blockquote, span:not([class]), div:not([class])) { color: ${chat} !important; }`);
  const ut = okColor(c.userText), uq = okColor(c.userQuote), ue = okColor(c.userEm);
  const U = 'html.lrt-on:not(#lrtx):not(#lrty) #chat .mes[is_user="true"]';
  if (ut) out.push(`${U} .mes_text, ${U} .mes_text :is(p, li, ol, ul, blockquote, span:not([class]), div:not([class])) { color: ${ut} !important; }`);
  if (uq || ue) out.push(`${U}, ${U} .mes_text { ${uq ? `--lrt-quote: ${uq} !important; --SmartThemeQuoteColor: ${uq} !important;` : ""}${ue ? ` --lrt-em: ${ue} !important; --SmartThemeEmColor: ${ue} !important;` : ""} }`);
  if (ue) out.push(`${U} .mes_text :is(em, i) { color: ${ue} !important; }`);
  if (uq) out.push(`${U} .mes_text :is(q, .lrt-quote), ${U} .mes_text :is(q, .lrt-quote) :is(em, i) { color: ${uq} !important; }`);
  const ug = okColor(c.userEdge);
  if (ug) out.push(`html.lrt-on:not(.lrt-famlay):not(#lrtx):not(#lrty):not(#lrtz) #chat .mes[is_user="true"] > .mes_block, html.lrt-on.lrt-famlay:not(#lrtx):not(#lrty):not(#lrtz) #chat .mes[is_user="true"], html.lrt-on.lrt-pcd:not(.lrt-pcd-flat):not(#lrtx):not(#lrty):not(#lrtz) #chat > .mes[is_user="true"] { border-color: ${ug} !important; }`);
  const cc = okColor(n.charColor), uc = okColor(n.userColor);
  if (cc) out.push(`html.lrt-on:not(#lrtx) #chat .mes[is_user="false"] .ch_name .name_text { color: ${cc} !important; -webkit-text-fill-color: currentColor; }`);
  if (uc) out.push(`html.lrt-on:not(#lrtx) #chat .mes[is_user="true"] .ch_name .name_text { color: ${uc} !important; -webkit-text-fill-color: currentColor; }`);
  return out.join("\n");
}
var NAME_ROLE = { accent: "var(--lrt-accent)", warm: "var(--lrt-warm, var(--lrt-accent))", accent2: "var(--lrt-accent2, var(--lrt-accent))", text: "var(--lrt-text)", line: "var(--lrt-line-strong)", speaker: "var(--lrt-speaker, var(--lrt-accent))" };
var nameColour2 = (role, hex3, a) => {
  const base = role === "custom" ? okColor(hex3) || NAME_ROLE.accent : NAME_ROLE[role] || NAME_ROLE.accent;
  const x = num(a, 0, 100, 100);
  return x >= 100 ? base : `color-mix(in srgb, ${base} ${x}%, transparent)`;
};
var GLOW_VARS = { "--tva-glow": "0 0 6px color-mix(in srgb, var(--lrt-accent) 70%, transparent)", "--amb-glow": "0 0 4px var(--lrt-accent), 0 0 12px color-mix(in srgb, var(--lrt-accent) 50%, transparent)", "--deck-voice-glow": "var(--lrt-accent)" };
var glowWithFallback = (css3) => String(css3 || "").replace(/var\((--[\w-]+)\)/g, (m, v) => GLOW_VARS[v] ? `var(${v}, ${GLOW_VARS[v]})` : m);
function nameDecls(n) {
  const font = okFont(n.font), S4 = num(n.glowSize, 0, 60, 8), gc = nameColour2(n.glowColor, n.glowHex, n.glowAlpha);
  const glow = n.glow === "soft" ? `0 0 ${S4}px ${gc}` : n.glow === "strong" ? `0 0 ${(S4 * 0.6).toFixed(1)}px ${gc}, 0 0 ${(S4 * 1.6).toFixed(1)}px ${gc}` : n.glow === "shadow" ? `0 2px ${(S4 * 0.5).toFixed(1)}px rgb(0 0 0 / ${num(n.glowAlpha, 0, 100, 70) / 100})` : n.glow === "custom" && /^[^;{}<>]*$/.test(n.glowCss || "") && !/url\(/i.test(n.glowCss || "") ? glowWithFallback(n.glowCss) : "none";
  const ul = ["solid", "double", "dotted", "dashed", "wavy"].includes(n.ul) ? n.ul : "none";
  return {
    font: font ? `font-family: ${font} !important;` : "",
    size: `font-size: ${num(n.size, 0.4, 3, 1)}em !important;`,
    weight: /^[1-9]00$/.test(String(n.weight)) ? `font-weight: ${n.weight} !important;` : "",
    italic: `font-style: ${n.italic ? "italic" : "normal"} !important;`,
    case: `text-transform: ${["uppercase", "capitalize", "lowercase"].includes(n.case) ? n.case : "none"} !important; font-variant: ${n.case === "small-caps" ? "small-caps" : "normal"} !important;`,
    spacing: `letter-spacing: ${num(n.spacing, -0.1, 0.5, 0)}em !important;`,
    glow: `text-shadow: ${glow} !important;`,
    ul: ul === "none" ? "text-decoration: none !important;" : `text-decoration: underline ${ul} ${nameColour2(n.ulColor, n.ulHex, n.ulAlpha)} !important; text-decoration-thickness: ${num(n.ulThick, 0.5, 8, 1)}px !important; text-underline-offset: .25em;`
  };
}
var GROUPS = { font: ["font"], size: ["size"], weight: ["weight"], italic: ["italic"], case: ["case"], spacing: ["spacing"], glow: ["glow", "glowColor", "glowHex", "glowAlpha", "glowSize", "glowCss"], ul: ["ul", "ulThick", "ulColor", "ulHex", "ulAlpha"] };
function namesTouched(p) {
  const pc = pieceOf(p, "names");
  if (pc !== "ygg" && !PORT_LOOKS.includes(pc)) return [];
  const n = { ...NAMES_VALUES, ...p.names }, area = partsOf(p).names;
  const base = PORT_LOOKS.includes(pc) ? lookNames(pc) : lookNames(OWN_LOOKS.includes(area) && !ROW_LOOKS.includes(area) ? area : "none");
  return Object.keys(GROUPS).filter((g) => GROUPS[g].some((k) => String(n[k] ?? "") !== String(base[k] ?? "")));
}
function nameCss(p) {
  const n = { ...NAMES_VALUES, ...p.names }, d = nameDecls(n);
  const touched2 = namesTouched(p);
  const out = [`#lrt-body .lrt-pv-name { ${Object.values(d).join(" ")} }`];
  if (touched2.length) out.unshift(`html.lrt-on #chat .mes .ch_name .name_text { ${touched2.map((g) => d[g]).join(" ")} }`);
  return out.join("\n") + "\n";
}
function buildLayoutCss() {
  const l = layout(), out = [];
  const pct = num(l.pct, 30, 100, 85), px6 = num(l.px, 320, 4e3, 1e3);
  if (l.widthMode === "pct") out.push(`@media (min-width: 1001px) { :root:root { --sheldWidth: calc((100vw - var(--lrt-rail-space)) * ${pct / 100}) !important; } }`);
  if (l.widthMode === "px") out.push(`@media (min-width: 1001px) { :root:root { --sheldWidth: min(${px6}px, calc(100vw - var(--lrt-rail-space))) !important; } }`);
  out.push(`@media (min-width: 1001px) { :root:root { --vr-avatar-w: ${num(l.avatarW, 60, 400, 175)}px; } }`);
  const text4 = num(l.textSize, 70, 160, 100), lh = num(l.lineH, 1.1, 2.4, 1.6), gap = num(l.gap, 0, 48, 10);
  out.push(`:root:root { --lrt-scrim-dim: ${num(l.scrimDim, 0, 90, 55) / 100}; --lrt-scrim-blur: ${num(l.scrimBlur, 0, 24, 6)}px; --lrt-panel-alpha: ${num(l.panelAlpha, 50, 100, 92)}%; }`);
  out.push(`:root:root { --lrt-avatar: ${num(l.avatarSize, 24, 400, 48)}px; --lrt-text-size: ${text4}%; --vr-text-size: ${text4}%; --lrt-text-k: ${text4 / 100}; --lrt-line-h: ${lh}; --lrt-line-k: ${+(lh / 1.6).toFixed(4)}; --vr-line-h: ${lh}; --vr-parch-a: ${num(l.paperA, 40, 100, 100)}%; --lrt-mes-gap: ${gap}px; --vr-mes-gap: ${gap}px; }`);
  return out.join("\n");
}

// ../ygg/src/features/conflicts.js
var sheetLoaded = (part) => [...document.querySelectorAll('link[rel="stylesheet"], style')].some((n) => !n.disabled && (n.getAttribute("href") || n.dataset?.source || "").includes(part));
var CONFLICTS = [
  [() => document.body.classList.contains("yodayo-tavern"), "Yodayo Tavern Theme"],
  [() => sheetLoaded("SillyTavern-MoonlitEchoesTheme/style.css"), "Moonlit Echoes"]
];
function checkConflicts(toast = false) {
  if (!store().enabled) {
    $("#lrt-conflict").prop("hidden", true);
    return;
  }
  const on2 = CONFLICTS.filter(([test]) => {
    try {
      return test();
    } catch {
      return false;
    }
  }).map(([, name2]) => name2);
  const msg = on2.length ? `${on2.join(" and ")} ${on2.length > 1 ? "are" : "is"} also switched on. ${on2.length > 1 ? "They restyle" : "It restyles"} the same rail, chat and menus, so parts of Yggdrasil (like the rail's green and gold) won't show. Turn ${on2.length > 1 ? "them" : "it"} off in ${on2.length > 1 ? "their" : "its"} own settings or in Manage Extensions.` : "";
  $("#lrt-conflict").text(msg).prop("hidden", !on2.length);
  if (toast && on2.length) {
    const key2 = "lrt-conflict-told", what = on2.join("|");
    let told = "";
    try {
      told = sessionStorage.getItem(key2) || "";
    } catch {
    }
    if (told === what) return;
    try {
      sessionStorage.setItem(key2, what);
    } catch {
    }
    const { Popup } = SillyTavern.getContext();
    if (Popup?.show?.text) Popup.show.text("Another theme is switched on", msg);
    else toastr.warning(msg, "Yggdrasil", { timeOut: 12e3 });
  }
}

// ../ygg/src/features/recipe.js
var RECIPE_KIND = "yggdrasilRecipe";
var PERSONAL_URLS = ["bg", "crest", "sealChar", "sealUser", "paper"];
function makeRecipe(p, store2) {
  const r = structuredClone(p);
  delete r.builtin;
  delete r.css;
  delete r.vars;
  for (const k of PERSONAL_URLS) if (r.urls && k in r.urls) r.urls[k] = "";
  if (r.seals) {
    for (const k of ["charIcon", "userIcon"]) if (k in r.seals) r.seals[k] = "";
  }
  if (r.glass?.chatBg) r.glass.chatBg = "";
  if (r.art) r.art = {};
  if (r.av?.from?.startsWith("my:")) r.av.from = r.look;
  if (r.box?.from?.startsWith("my:")) r.box.from = r.look;
  if (r.names?.from?.startsWith("my:")) r.names.from = r.look;
  if (r.comp?.from?.startsWith("my:")) r.comp.from = r.look;
  if (r.pan?.from?.startsWith("my:")) r.pan.from = r.look;
  if (r.bar?.from?.startsWith("my:")) r.bar.from = r.look;
  const out = { [RECIPE_KIND]: 1, version: VERSION, name: p.name, recipe: r };
  const fs = store2.fontSets?.[p.fontSet];
  if (fs && !BUILTIN_FONT_SETS[p.fontSet]) out.fontSet = { id: p.fontSet, ...fs };
  const pal2 = store2.palettes?.[p.palette];
  if (pal2) out.palette = { id: p.palette, ...pal2 };
  return out;
}
function readRecipe(data, store2, base) {
  if (!data || data[RECIPE_KIND] !== 1 || typeof data.recipe !== "object") throw new Error("not a Yggdrasil recipe");
  const r = data.recipe;
  if (data.palette?.id && !store2.palettes[data.palette.id]) store2.palettes[data.palette.id] = { name: String(data.palette.name || "Shared palette").slice(0, 40), colors: data.palette.colors || {} };
  if (data.fontSet?.id && !store2.fontSets[data.fontSet.id] && !BUILTIN_FONT_SETS[data.fontSet.id]) {
    const { id, ...fs } = data.fontSet;
    store2.fontSets[id] = fs;
  }
  const p = { ...structuredClone(base), ...r, builtin: false, css: "", vars: "" };
  p.name = String(data.name || r.name || "Shared theme").slice(0, 60);
  return p;
}

// ../ygg/src/features/pins.js
var NATIVE = {
  "right-nav-panel": "rm_button_panel_pin",
  "left-nav-panel": "lm_button_panel_pin",
  "WorldInfo": "WI_panel_pin"
};
var PUSH_MIN = 1001;
var btn = null;
var target = null;
var drawers = () => [...document.querySelectorAll("#top-settings-holder .drawer-content[id]")];
var iconOf = (d) => d.closest(".drawer")?.querySelector(".drawer-icon");
function ensureButton() {
  if (btn) return btn;
  btn = document.createElement("div");
  btn.id = "lrt-pin";
  btn.className = "fa-solid fa-thumbtack";
  btn.setAttribute("role", "button");
  btn.tabIndex = 0;
  btn.addEventListener("mousedown", (e) => e.stopPropagation());
  btn.addEventListener("touchstart", (e) => e.stopPropagation(), { passive: true });
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (target) setPin(target, !target.classList.contains("pinnedOpen"));
  });
  btn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      btn.click();
    }
  });
  document.body.appendChild(btn);
  return btn;
}
function setPin(drawer, on2) {
  if (!drawer) return;
  if (on2) {
    for (const d of drawers()) if (d !== drawer && d.classList.contains("pinnedOpen")) setPin(d, false);
  }
  const nat = document.getElementById(NATIVE[drawer.id] || "");
  if (nat) {
    if (nat.checked !== on2) nat.click();
  } else {
    drawer.classList.toggle("pinnedOpen", on2);
    iconOf(drawer)?.classList.toggle("drawerPinnedOpen", on2);
    const l = layout();
    if (on2) l.pin = drawer.id;
    else if (l.pin === drawer.id) l.pin = "";
    save();
  }
  updatePins();
}
function restorePin() {
  if (!railOn()) return;
  const id = layout().pin;
  const d = id && !NATIVE[id] && document.getElementById(id);
  if (!d) return;
  d.classList.add("pinnedOpen");
  iconOf(d)?.classList.add("drawerPinnedOpen");
}
function updatePins(sheet2 = null, rect = null, side = "left") {
  const root2 = document.documentElement;
  const on2 = store().enabled;
  const pinned = on2 && railOn() ? document.querySelector("#top-settings-holder .drawer-content.pinnedOpen.openDrawer") : null;
  const push = !!pinned && innerWidth >= PUSH_MIN && layout().pinPush !== false;
  root2.classList.toggle("lrt-pinned", push);
  if (push) root2.style.setProperty("--lrt-pin-w", Math.round(pinned.getBoundingClientRect().width) + "px");
  else root2.style.removeProperty("--lrt-pin-w");
  const b = ensureButton();
  target = sheet2;
  if (!on2 || !sheet2 || !rect || !railOn()) {
    b.classList.remove("is-on");
    return;
  }
  const isPinned = sheet2.classList.contains("pinnedOpen");
  b.classList.add("is-on");
  b.classList.toggle("is-pinned", isPinned);
  b.title = isPinned ? "Unpin this panel" : "Pin this panel open beside the chat";
  b.style.top = rect.top + 64 + "px";
  b.style.left = (side === "right" ? rect.left - 36 : rect.right + 6) + "px";
}

// ../ygg/src/features/sheets.js
var MIN_W = 300;
var grip = null;
var dragging = null;
function openSheet() {
  if (!railOn()) return null;
  return document.querySelector("#top-settings-holder .drawer-content.openDrawer[id]:not(.pinnedOpen)") || document.querySelector("#top-settings-holder .drawer-content.openDrawer[id]");
}
function sideOf(sheet2) {
  if (sheet2.classList.contains("lrt-wsp") && !sheet2.classList.contains("pinnedOpen")) return "top";
  if (layout().panelStyle === "centre" && !sheet2.classList.contains("pinnedOpen")) return "top";
  const side = layout().railSide;
  return (side === "top" || side === "bottom") && sheet2.classList.contains("pinnedOpen") ? "left" : side;
}
function ensureGrip() {
  if (grip) return grip;
  grip = document.createElement("div");
  grip.id = "lrt-grip";
  grip.title = "Drag to resize. Double-click to reset.";
  grip.addEventListener("pointerdown", startDrag);
  grip.addEventListener("dblclick", resetWidth);
  document.body.appendChild(grip);
  return grip;
}
function updateGrip() {
  const s = store();
  const sheet2 = s.enabled ? openSheet() : null;
  const g = ensureGrip();
  if (!sheet2) {
    g.classList.remove("is-on");
    updatePins();
    return;
  }
  const r = sheet2.getBoundingClientRect();
  if (!r.width || !r.height) {
    g.classList.remove("is-on");
    updatePins();
    return;
  }
  const framed = sheet2.classList.contains("lrt-wsp") && !sheet2.classList.contains("pinnedOpen");
  if (framed && (ui()?.wsp?.width || "wide") !== "drawer") {
    g.classList.remove("is-on");
    updatePins(sheet2, r, sideOf(sheet2));
    return;
  }
  const side = sideOf(sheet2);
  updatePins(sheet2, r, side);
  g.classList.add("is-on");
  g.style.top = r.top + "px";
  g.style.height = r.height + "px";
  g.style.left = (side === "right" ? r.left - 5 : r.right - 5) + "px";
}
function startDrag(e) {
  const sheet2 = openSheet();
  if (!sheet2) return;
  e.preventDefault();
  const r = sheet2.getBoundingClientRect();
  dragging = { sheet: sheet2, left: r.left, right: r.right, center: r.left + r.width / 2, side: sideOf(sheet2) };
  grip.setPointerCapture(e.pointerId);
  grip.classList.add("is-dragging");
  document.documentElement.classList.add("lrt-sheet-dragging");
  grip.addEventListener("pointermove", onDrag);
  grip.addEventListener("pointerup", endDrag, { once: true });
  grip.addEventListener("pointercancel", endDrag, { once: true });
}
function widthAt(x) {
  const d = dragging;
  if (d.side === "right") return d.right - x;
  if (d.side === "top" || d.side === "bottom") return 2 * Math.abs(x - d.center);
  return x - d.left;
}
function onDrag(e) {
  if (!dragging) return;
  const w = Math.round(Math.max(MIN_W, Math.min(widthAt(e.clientX), innerWidth - 24)));
  dragging.sheet.style.setProperty("--lrt-sheet-w", w + "px");
  dragging.w = w;
  updateGrip();
}
function endDrag() {
  if (!dragging) return;
  grip.removeEventListener("pointermove", onDrag);
  grip.classList.remove("is-dragging");
  document.documentElement.classList.remove("lrt-sheet-dragging");
  if (dragging.w) {
    const l = layout();
    l.sheetW = { ...l.sheetW || {}, [dragging.sheet.id]: dragging.w };
    save();
  }
  dragging = null;
}
function resetWidth() {
  const sheet2 = openSheet();
  if (!sheet2) return;
  const l = layout();
  if (l.sheetW) {
    delete l.sheetW[sheet2.id];
    save();
  }
  sheet2.style.removeProperty("--lrt-sheet-w");
  requestAnimationFrame(updateGrip);
}
function watchSheets() {
  const holder = document.getElementById("top-settings-holder");
  if (holder) {
    new MutationObserver(() => requestAnimationFrame(updateGrip)).observe(holder, { subtree: true, attributes: true, attributeFilter: ["class", "style"] });
  }
  window.addEventListener("resize", () => requestAnimationFrame(updateGrip));
  document.addEventListener("transitionend", (e) => {
    if (e.target?.classList?.contains("drawer-content")) updateGrip();
  }, true);
}
function sheetWidthCss() {
  const w = layout().sheetW || {};
  return Object.entries(w).filter(([id, px6]) => /^[\w-]+$/.test(id) && Number(px6) >= MIN_W).map(([id, px6]) => `:root:root #${id} { --lrt-sheet-w: ${Math.round(Number(px6))}px; }`).join("\n");
}

// ../ygg/src/features/speakers.js
var hues = /* @__PURE__ */ new Map();
var queued = 0;
var measured = [];
function onSpeakersMeasured(fn) {
  measured.push(fn);
}
var tellT = 0;
function speakerKey(mes) {
  const src = mes.querySelector(".avatar img")?.getAttribute("src") || "";
  const m = src.match(/[?&]type=(\w+)&file=([^&]+)/);
  if (m) return `${m[1]}:${decodeURIComponent(m[2])}`;
  const file = src.match(/\/(?:characters|User Avatars)\/([^/?#]+)$/);
  if (file) return `file:${decodeURIComponent(file[1])}`;
  return "name:" + (mes.getAttribute("ch_name") || mes.querySelector(".name_text")?.textContent || "").trim();
}
function nameHue(text4) {
  let h = 7;
  for (const ch of String(text4)) h = h * 31 + ch.codePointAt(0) >>> 0;
  return h % 360;
}
function measure(key2, src, name2) {
  hues.set(key2, null);
  const done = (h) => {
    hues.set(key2, h);
    schedulePaint();
    clearTimeout(tellT);
    tellT = setTimeout(() => measured.forEach((fn) => fn()), 100);
  };
  if (!src) {
    done(nameHue(name2));
    return;
  }
  const img = new Image();
  img.onload = () => {
    try {
      const c = document.createElement("canvas");
      c.width = c.height = 24;
      const g = c.getContext("2d", { willReadFrequently: true });
      g.drawImage(img, 0, 0, 24, 24);
      const d = g.getImageData(0, 0, 24, 24).data;
      const bins = new Float64Array(36);
      const sums = new Float64Array(36);
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i] / 255, gr = d[i + 1] / 255, b = d[i + 2] / 255;
        const max = Math.max(r, gr, b), min = Math.min(r, gr, b), v = max, s = max ? (max - min) / max : 0;
        if (d[i + 3] < 128 || v < 0.18 || s < 0.22) continue;
        let h = max === min ? 0 : max === r ? (gr - b) / (max - min) : max === gr ? 2 + (b - r) / (max - min) : 4 + (r - gr) / (max - min);
        h = (h * 60 + 360) % 360;
        const w = s * v;
        const bin = Math.floor(h / 10) % 36;
        bins[bin] += w;
        sums[bin] += h * w;
      }
      let best = -1, total = 0;
      bins.forEach((w, i) => {
        total += w;
        if (best < 0 || w > bins[best]) best = i;
      });
      done(total > 4 ? Math.round(sums[best] / bins[best]) : nameHue(name2));
    } catch {
      done(nameHue(name2));
    }
  };
  img.onerror = () => done(nameHue(name2));
  img.src = src;
}
function clear(mes) {
  if (!mes.hasAttribute("data-lrt-spk")) return;
  mes.removeAttribute("data-lrt-spk");
  mes.style.removeProperty("--lrt-speaker");
  mes.style.removeProperty("--lrt-speaker-h");
}
function speakersOn() {
  const s = store(), sp = active()?.speakers;
  return !!(s.enabled && sp?.on && (!sp.groupOnly || ctx().groupId));
}
function paintSpeakers() {
  queued = 0;
  const on2 = speakersOn();
  const sp = active()?.speakers || {};
  const root2 = document.documentElement;
  root2.classList.toggle("lrt-spk-name", on2 && sp.name !== false);
  root2.classList.toggle("lrt-spk-edge", on2 && sp.edge !== false);
  const mine = store().speakerColors || {};
  for (const mes of document.querySelectorAll("#chat > .mes")) {
    const user = mes.getAttribute("is_user") === "true";
    if (!on2 || mes.getAttribute("is_system") === "true" || user && !sp.user) {
      clear(mes);
      continue;
    }
    const key2 = speakerKey(mes);
    const own = mine[key2];
    if (own && /^#[0-9a-f]{6}$/i.test(own)) {
      mes.style.setProperty("--lrt-speaker", own);
      mes.style.removeProperty("--lrt-speaker-h");
    } else {
      if (!hues.has(key2)) measure(key2, mes.querySelector(".avatar img")?.getAttribute("src"), mes.getAttribute("ch_name") || key2);
      const h = hues.get(key2);
      if (h === null || h === void 0) continue;
      mes.style.removeProperty("--lrt-speaker");
      mes.style.setProperty("--lrt-speaker-h", String(h));
    }
    mes.setAttribute("data-lrt-spk", "");
  }
}
function schedulePaint() {
  if (queued) return;
  queued = requestAnimationFrame(paintSpeakers);
}
function chatSpeakers() {
  const sp = active()?.speakers || {};
  const seen = /* @__PURE__ */ new Map();
  for (const mes of document.querySelectorAll("#chat > .mes")) {
    if (mes.getAttribute("is_system") === "true") continue;
    const user = mes.getAttribute("is_user") === "true";
    if (user && !sp.user) continue;
    const key2 = speakerKey(mes);
    if (seen.has(key2)) continue;
    const name2 = (mes.querySelector(".name_text")?.textContent || mes.getAttribute("ch_name") || key2).trim();
    const h = hues.get(key2);
    const paper = document.documentElement.classList.contains("lrt-look-asgard");
    seen.set(key2, { key: key2, name: name2, auto: typeof h === "number" ? hslHex(h, paper ? 0.55 : 0.62, paper ? 0.3 : 0.68) : "#888888" });
  }
  return [...seen.values()];
}
function watchSpeakers() {
  const chat = document.getElementById("chat");
  if (!chat) return;
  new MutationObserver(schedulePaint).observe(chat, { childList: true });
  schedulePaint();
}

// ../ygg/src/features/art.js
var LAYER_STYLES = /* @__PURE__ */ new Set(["top", "echo", "whisper", "watermark"]);
function letterFor(mes) {
  const own = store().letters?.[speakerKey(mes)];
  if (own) return String(own).slice(0, 2);
  const name2 = (mes.getAttribute("ch_name") || mes.querySelector(".name_text")?.textContent || "?").trim();
  return [...name2.replace(/^[^\p{L}\p{N}]+/u, "")][0]?.toUpperCase() || "?";
}
var queued2 = 0;
function fullSize(src) {
  const m = String(src).match(/\/thumbnail\?type=(avatar|persona)&file=([^&]+)/);
  if (!m) return src;
  return (m[1] === "avatar" ? "/characters/" : "/User Avatars/") + m[2];
}
var cssUrl2 = (u) => `url("${String(u).replace(/["\\\n\r]/g, encodeURIComponent)}")`;
function paintArt() {
  queued2 = 0;
  const s = store(), c = active()?.chat || {};
  const layer = s.enabled && LAYER_STYLES.has(c.art);
  const av = s.enabled ? avatarLook(active()) : "";
  const art = layer || av === "portrait" && !!c.portraitArt;
  const letters = av === "letter";
  for (const mes of document.querySelectorAll("#chat > .mes")) {
    const box = mes.querySelector(".avatar");
    const lt = box?.querySelector(":scope > .lrt-letter");
    if (letters && box) {
      const ch = letterFor(mes);
      if (!lt) {
        const d = document.createElement("span");
        d.className = "lrt-letter";
        d.setAttribute("aria-hidden", "true");
        d.textContent = ch;
        box.append(d);
      } else if (lt.textContent !== ch) lt.textContent = ch;
    } else lt?.remove();
    const block = mes.querySelector(":scope > .mes_block");
    const old = block?.querySelector(":scope > .lrt-art");
    if (!art) {
      mes.style.removeProperty("--lrt-art");
      old?.remove();
      continue;
    }
    const src = mes.querySelector(".avatar img")?.src;
    if (!src) continue;
    const url = cssUrl2(c.fullArt ? fullSize(src) : src);
    if (mes.style.getPropertyValue("--lrt-art") !== url) mes.style.setProperty("--lrt-art", url);
    if (layer && block && !old) {
      const d = document.createElement("div");
      d.className = "lrt-art";
      d.setAttribute("aria-hidden", "true");
      block.prepend(d);
    } else if (!layer) old?.remove();
  }
}
function scheduleArt() {
  if (queued2) return;
  queued2 = requestAnimationFrame(paintArt);
}
function watchArt() {
  const chat = document.getElementById("chat");
  if (!chat) return;
  new MutationObserver(scheduleArt).observe(chat, { childList: true });
  scheduleArt();
}

// ../ygg/src/features/wsp.js
var WSP_PANELS = {
  ext: { id: "rm_extensions_block", title: "Extensions", tools: [["extensions_details", "Manage extensions", "fa-cubes"], ["third_party_extension_button", "Install extension", "fa-plus", true]] },
  user: { id: "user-settings-block", title: "User Settings" },
  presets: { id: "left-nav-panel", title: "Presets", label: "preset" },
  conn: { id: "rm_api_block", title: "Connections", label: "status" },
  fmt: { id: "AdvancedFormatting", title: "AI Response Formatting", tools: [["af_master_import", "Import", "fa-file-import"], ["af_master_export", "Export", "fa-file-export"]] },
  persona: { id: "PersonaManagement", title: "Persona" },
  wi: { id: "WorldInfo", title: "World Info" },
  bg: { id: "Backgrounds", title: "Backgrounds" },
  chars: { id: "right-nav-panel", title: "Characters" }
};
var KEY_OF = Object.fromEntries(Object.entries(WSP_PANELS).map(([k, v]) => [v.id, k]));
var cfg = () => ui()?.wsp || {};
var okLook = (v) => ["st", "wide", "ws"].includes(v) ? v : "";
function lookOf(id) {
  const key2 = KEY_OF[id];
  if (!key2 || !store()?.enabled || !document.documentElement.classList.contains("lrt-on")) return "st";
  const c = cfg();
  return okLook(c.per?.[key2]) || okLook(c.look) || "st";
}
var anyWsp = () => Object.values(WSP_PANELS).some((p) => lookOf(p.id) !== "st");
var num2 = (v, lo, hi, d) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
};
var BAR_H = { slim: 44, normal: 56, tall: 70 };
function wspCss() {
  const c = cfg();
  const w = c.width === "full" ? "100vw" : "1280px";
  return `:root:root { --lrt-ws-pad: ${num2(c.pad, 4, 48, 22)}px; --lrt-ws-gap: ${num2(c.gap, 4, 40, 18)}px; --lrt-ws-around: ${num2(c.around, 0, 80, 18)}px; --lrt-ws-bar: ${BAR_H[c.bar] || 56}px; --lrt-ws-w: ${w}; }`;
}
var iconOf2 = (panel) => {
  const ic = panel.closest(".drawer")?.querySelector(".drawer-icon");
  const keep = [...ic?.classList || []].filter((c) => /^fa-/.test(c));
  return keep.length ? keep.join(" ") : "fa-solid fa-window-maximize";
};
var visible2 = (el2) => !!el2 && getComputedStyle(el2).display !== "none" && !el2.closest(".displayNone");
function makeBar(panel, def) {
  const bar2 = document.createElement("header");
  bar2.className = "lrt-wsbar";
  const tools = (def.tools || []).map(([id, label2, icon, main]) => `<button type="button" class="lrt-wsbar-btn${main ? " is-main" : ""}" data-press="${id}"><i class="fa-solid ${icon}" aria-hidden="true"></i><span>${label2}</span></button>`).join("");
  bar2.innerHTML = `<i class="lrt-wsbar-icon ${iconOf2(panel)}" aria-hidden="true"></i><h2 class="lrt-wsbar-title"></h2><span class="lrt-wsbar-sub"></span><span class="lrt-wsbar-fill"></span>` + (def.label ? '<button type="button" class="lrt-wsbar-label"></button>' : "") + tools + '<button type="button" class="lrt-wsbar-close"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>';
  bar2.querySelector(".lrt-wsbar-title").textContent = def.title;
  bar2.querySelector(".lrt-wsbar-close").setAttribute("aria-label", "Close " + def.title);
  bar2.querySelector(".lrt-wsbar-close").title = "Close";
  bar2.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.classList.contains("lrt-wsbar-close")) {
      panel.closest(".drawer")?.querySelector(".drawer-toggle")?.click();
      return;
    }
    if (b.dataset.press) {
      document.getElementById(b.dataset.press)?.click();
      return;
    }
    if (b.classList.contains("lrt-wsbar-label")) {
      const target2 = def.label === "preset" ? presetSelect() : document.getElementById("main_api");
      if (!target2) return;
      target2.scrollIntoView({ block: "center", behavior: "smooth" });
      target2.focus({ preventScroll: true });
      try {
        target2.showPicker?.();
      } catch {
      }
    }
  });
  panel.prepend(bar2);
  return bar2;
}
var PRESET_LISTS = { openai: "settings_preset_openai", novel: "settings_preset_novel", textgenerationwebui: "settings_preset_textgenerationwebui", kobold: "settings_preset", koboldhorde: "settings_preset" };
var presetSelect = () => document.getElementById(PRESET_LISTS[document.getElementById("main_api")?.value] || "") || [...document.querySelectorAll("#respective-presets-block select")].find(visible2);
function labelText(def) {
  if (def.label === "preset") {
    const sel2 = presetSelect();
    return sel2?.selectedOptions?.[0]?.textContent?.trim() || "";
  }
  if (def.label === "status") {
    const st = [...document.querySelectorAll("#rm_api_block .online_status")].find(visible2);
    const txt = st?.querySelector(".online_status_text")?.textContent?.trim() || "";
    const ok = !!st?.querySelector(".online_status_indicator.success");
    return txt ? { txt, ok } : "";
  }
  return "";
}
function refreshBar(id) {
  const panel = document.getElementById(id);
  const bar2 = panel?.querySelector(":scope > .lrt-wsbar");
  if (!bar2) return;
  const def = WSP_PANELS[KEY_OF[id]];
  const cur2 = panel.querySelector(".lrt-secnav-btn.is-on");
  bar2.querySelector(".lrt-wsbar-sub").textContent = cur2 ? cur2.dataset.label || cur2.textContent.trim() : "";
  const lab = bar2.querySelector(".lrt-wsbar-label");
  if (lab) {
    const v = labelText(def);
    const txt = typeof v === "string" ? v : v.txt;
    lab.hidden = !txt;
    lab.classList.toggle("is-ok", typeof v === "object" && v.ok);
    lab.classList.toggle("is-status", def.label === "status");
    lab.textContent = txt;
  }
}
function updateWsp() {
  const root2 = document.documentElement;
  const on2 = root2.classList.contains("lrt-on") && store()?.enabled;
  const c = cfg();
  for (const [key2, def] of Object.entries(WSP_PANELS)) {
    const panel = document.getElementById(def.id);
    if (!panel) continue;
    const look = on2 ? lookOf(def.id) : "st";
    panel.classList.toggle("lrt-wsp", look !== "st");
    panel.classList.toggle("lrt-wsp-wide", look === "wide");
    panel.classList.toggle("lrt-wsp-ws", look === "ws");
    let bar2 = panel.querySelector(":scope > .lrt-wsbar");
    if (look === "st") {
      bar2?.remove();
      continue;
    }
    if (!bar2) bar2 = makeBar(panel, def);
    panel.dataset.lrtWsp = key2;
    refreshBar(def.id);
  }
  const any = on2 && anyWsp();
  root2.classList.toggle("lrt-wsp-any", any);
  for (const k of ["slim", "tall"]) root2.classList.toggle("lrt-ws-bar-" + k, any && c.bar === k);
  root2.classList.toggle("lrt-ws-title-ui", any && c.title === "ui");
  for (const k of ["drawer", "wide", "full"]) root2.classList.toggle("lrt-ws-w-" + k, any && (c.width || "wide") === k);
  updateSections();
  syncConn();
  updateOpen();
}
var WSP_STATE_CLASSES = ["lrt-ws-full-open", "lrt-wsp-any", "lrt-ws-bar-slim", "lrt-ws-bar-tall", "lrt-ws-title-ui", "lrt-ws-w-drawer", "lrt-ws-w-wide", "lrt-ws-w-full"];
var openFramed = () => document.querySelector("#top-settings-holder .drawer-content.lrt-wsp.openDrawer:not(.pinnedOpen)");
function updateOpen() {
  const full2 = !isPhone() && cfg().width === "full" && !!openFramed() && document.documentElement.classList.contains("lrt-wsp-any");
  document.documentElement.classList.toggle("lrt-ws-full-open", full2);
}
function onKey(e) {
  if (e.key !== "Escape" || document.documentElement.classList.contains("lrt-panel-open")) return;
  if (document.querySelector('dialog[open], .popup[open], #shadow_popup[style*="display: block"], .select2-container--open, #lrt-fp-pop:not([hidden])')) return;
  if (e.target?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
  const panel = openFramed();
  if (!panel) return;
  e.preventDefault();
  panel.closest(".drawer")?.querySelector(".drawer-toggle")?.click();
}
var CONN_MAIN = [["create_connection_profile", "New"], ["update_connection_profile", "Save"]];
var CONN_MORE = [["edit_connection_profile", "Rename"], ["reload_connection_profile", "Reload"], ["view_connection_profile", "Details"], ["delete_connection_profile", "Delete"]];
var connSel = () => document.getElementById("connection_profiles");
var connWanted = () => {
  const panel = document.getElementById("rm_api_block");
  return !!panel && !!connSel() && lookOf("rm_api_block") === "ws" && !panel.classList.contains("pinnedOpen") && !isPhone();
};
var faOf = (id) => [...document.getElementById(id)?.classList || []].filter((c) => /^fa-/.test(c) && c !== "fa-solid").join(" ");
var connSig = "";
var connMo = null;
function syncConn() {
  const panel = document.getElementById("rm_api_block");
  if (!panel) return;
  let nav = panel.querySelector(":scope > .lrt-wsconn");
  const src = connSel()?.closest(".wide100p");
  if (!connWanted()) {
    if (nav) {
      nav.remove();
      panel.classList.remove("lrt-ws-side");
      src?.classList.remove("lrt-wsconn-src");
      connSig = "";
      refreshBar("rm_api_block");
    }
    return;
  }
  const sel2 = connSel();
  if (!nav) {
    nav = document.createElement("nav");
    nav.className = "lrt-wsside lrt-wsconn";
    nav.setAttribute("aria-label", "Connection profiles");
    const tool = ([id, label2], words2) => `<button type="button" class="lrt-wsconn-tool" data-press="${id}" title="${label2}" aria-label="${label2}"><i class="fa-solid ${faOf(id)}" aria-hidden="true"></i>${words2 ? `<span>${label2}</span>` : ""}</button>`;
    nav.innerHTML = `<div class="lrt-wsconn-tools is-main">${CONN_MAIN.map((t) => tool(t, true)).join("")}</div><div class="lrt-wsconn-tools">${CONN_MORE.map((t) => tool(t, false)).join("")}</div><div class="lrt-wsside-grp">Connection profiles</div><div class="lrt-wsside-list" role="listbox" aria-label="Connection profiles"></div>`;
    nav.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || b.disabled) return;
      if (b.dataset.press) {
        document.getElementById(b.dataset.press)?.click();
        setTimeout(syncConn, 300);
        return;
      }
      const s2 = connSel();
      if (!s2 || b.dataset.v === void 0 || s2.value === b.dataset.v) return;
      s2.value = b.dataset.v;
      s2.dispatchEvent(new Event("change", { bubbles: true }));
      syncConn();
    });
    const bar2 = panel.querySelector(":scope > .lrt-wsbar");
    if (bar2) bar2.after(nav);
    else panel.prepend(nav);
    panel.classList.add("lrt-ws-side");
    src?.classList.add("lrt-wsconn-src");
    connMo?.disconnect();
    connMo = new MutationObserver(() => syncConn());
    connMo.observe(sel2, { childList: true, subtree: true, characterData: true });
  }
  for (const b of nav.querySelectorAll("[data-press]")) b.disabled = !!document.getElementById(b.dataset.press)?.classList.contains("disabled");
  const opts2 = [...sel2.options].map((o) => [o.value, o.textContent.trim(), o.selected]);
  const sig4 = JSON.stringify(opts2);
  if (sig4 !== connSig) {
    connSig = sig4;
    const list2 = nav.querySelector(".lrt-wsside-list");
    list2.replaceChildren(...opts2.map(([v, label2, on2]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "lrt-secnav-btn" + (on2 ? " is-on" : "") + (v ? "" : " is-none");
      b.dataset.v = v;
      b.dataset.label = label2;
      b.setAttribute("role", "option");
      b.setAttribute("aria-selected", String(on2));
      b.textContent = label2;
      b.title = label2;
      return b;
    }));
  }
  refreshBar("rm_api_block");
}
function watchWsp() {
  let t = 0;
  const later3 = () => {
    clearTimeout(t);
    t = setTimeout(() => {
      for (const p of Object.values(WSP_PANELS)) refreshBar(p.id);
    }, 150);
  };
  document.addEventListener("change", (e) => {
    if (e.target?.closest?.("#left-nav-panel, #rm_api_block")) later3();
  }, true);
  document.addEventListener("lrt-sec-shown", (e) => refreshBar(e.detail?.id));
  const status = document.querySelectorAll("#rm_api_block .online_status_text");
  for (const el2 of status) new MutationObserver(later3).observe(el2, { childList: true, characterData: true, subtree: true });
  window.addEventListener("resize", () => {
    clearTimeout(t);
    t = setTimeout(updateWsp, 200);
  });
  document.addEventListener("keydown", onKey);
  let raf3 = 0;
  const onPanels = () => {
    if (!raf3) raf3 = requestAnimationFrame(() => {
      raf3 = 0;
      syncConn();
      updateOpen();
    });
  };
  const holder = document.getElementById("top-settings-holder");
  if (holder) new MutationObserver(onPanels).observe(holder, { subtree: true, attributes: true, attributeFilter: ["class"] });
  document.addEventListener("change", (e) => {
    if (e.target?.id === "connection_profiles") setTimeout(syncConn, 50);
  }, true);
  try {
    const { eventSource, event_types } = SillyTavern.getContext();
    if (event_types?.CONNECTION_PROFILE_LOADED) eventSource.on(event_types.CONNECTION_PROFILE_LOADED, () => setTimeout(syncConn, 50));
  } catch {
  }
  updateWsp();
}

// ../ygg/src/features/sections.js
var $id = (id) => document.getElementById(id);
var text3 = (el2) => (el2?.textContent || "").replace(/\s+/g, " ").trim();
var headingOf = (el2) => text3(el2?.querySelector(":scope > h4, :scope > .standoutHeader, :scope > div > h4, h4, .inline-drawer-header b, .inline-drawer-header"));
var MENUS = {
  "user-settings-block": {
    mountBefore: () => $id("user-settings-block-content"),
    columns: () => [...$id("user-settings-block-content")?.children || []],
    sections: () => {
      const custom = $id("UI-Customization");
      const charBlock = custom?.children[0];
      const misc = custom?.children[1];
      const css3 = $id("CustomCSS-block");
      const opts2 = $id("power-user-option-checkboxes");
      const chat = opts2?.children[0];
      return [
        { key: "theme", label: headingOf($id("UI-presets-block")) || "Theme", els: [$id("UI-Theme-Block")] },
        { key: "chat", label: headingOf(chat) || "Chat", els: [chat] },
        { key: "characters", label: headingOf(charBlock) || "Characters", els: [charBlock] },
        { key: "misc", label: headingOf(misc) || "Miscellaneous", els: misc ? [...misc.children].filter((c) => c !== css3) : [] },
        { key: "css", label: headingOf(css3) || "Custom CSS", els: [css3] },
        { key: "scripts", label: "AutoComplete & STscript", els: opts2 ? [...opts2.children].slice(1) : [] }
      ];
    },
    search: () => $id("settingsSearch")
  },
  "AdvancedFormatting": {
    mountBefore: () => $id("ContextSettings")?.parentElement,
    columns: () => [...$id("ContextSettings")?.parentElement?.children || []],
    sections: () => {
      const sys = $id("SystemPromptColumn");
      const kids = sys ? [...sys.children] : [];
      const rest = kids.slice(2).map((el2, i) => ({ key: "sys" + i, label: headingOf(el2) || (el2.querySelector("#tokenizer") ? "Tokenizer" : "More"), els: [el2] }));
      return [
        { key: "context", label: headingOf($id("ContextSettings")) || "Context", els: [$id("ContextSettings")] },
        { key: "instruct", label: headingOf($id("InstructSettingsColumn")) || "Instruct", els: [$id("InstructSettingsColumn")] },
        { key: "system", label: text3(kids[0]) || "System Prompt", els: kids.slice(0, 2) },
        ...rest
      ];
    }
  },
  "left-nav-panel": {
    // Chat Completion only: other APIs fill this panel differently
    when: () => $id("main_api")?.value === "openai",
    mountBefore: () => $id("respective-ranges-and-temps"),
    columns: () => ["common-gen-settings-block", "respective-ranges-and-temps", "advanced-ai-config-block"].map($id).filter(Boolean),
    sections: () => {
      const rbo = $id("range_block_openai");
      const quick = $id("main_prompt_quick_edit_textarea")?.closest(".inline-drawer");
      const util = $id("impersonation_prompt_restore")?.closest(".inline-drawer");
      const sampling = rbo ? [...rbo.children].filter((c) => c !== quick && c !== util) : [];
      const pm = $id("completion_prompt_manager")?.closest(".range-block");
      const bias = $id("logit_bias_openai")?.closest(".range-block");
      const behaviour = $id("openai_settings")?.firstElementChild;
      return [
        { key: "sampling", label: "Sampling", els: sampling },
        { key: "prompts", label: "Prompts", els: [pm, quick, util] },
        { key: "behaviour", label: "Behaviour", els: [behaviour] },
        { key: "bias", label: text3(bias?.querySelector(".range-block-title")) || "Logit Bias", els: [bias] }
      ];
    }
  },
  // 3.77: Workspace look only. Each extension's settings (anything with a drawer header) is a section.
  "rm_extensions_block": {
    onlyWs: true,
    fresh: true,
    // extensions add their settings late, so the list is made again each time it opens
    mountBefore: () => $id("extensions_settings")?.parentElement,
    columns: () => ["extensions_settings", "extensions_settings2"].map($id).filter(Boolean),
    sections: () => extSections()
  }
};
var ST_BOXES = /* @__PURE__ */ new Set(["assets_container", "typing_indicator_container", "expressions_container", "sd_container", "tts_container", "rvc_container", "stt_container", "audio_container", "silence_container", "objective_container", "blip_container", "live2d_container", "vrm_container", "timelines_container", "webllm_container", "rss_container", "websearch_container", "emulatorjs_container", "qr_container", "translation_container", "caption_container", "idle_container", "summarize_container", "hypebot_container", "regex_container", "vectors_container", "randomizer_container", "chromadb_container", "message_limit_container", "injects_container", "accuweather_container", "dice_container"]);
var extrasEls = () => {
  const col = $id("extensions_settings2"), out = [];
  for (let el2 = col?.nextElementSibling; el2; el2 = el2.nextElementSibling) if (!el2.matches(".lrt-secnav, .lrt-wsside")) out.push(el2);
  return out;
};
function extSections() {
  const out = [], seen = /* @__PURE__ */ new Set();
  for (const col of ["extensions_settings", "extensions_settings2"].map($id).filter(Boolean)) {
    for (const el2 of col.children) {
      const head = el2.querySelector(".inline-drawer-header");
      if (!head || getComputedStyle(el2).display === "none") continue;
      const label2 = text3(head.querySelector("b")) || text3(head);
      if (!label2) continue;
      let key2 = "x-" + (el2.id || label2).replace(/[^\w]+/g, "-").toLowerCase();
      while (seen.has(key2)) key2 += "-";
      seen.add(key2);
      out.push({ key: key2, label: label2, group: ST_BOXES.has(el2.id) ? "Built in" : "Installed", els: [el2], open: el2.matches(".inline-drawer") ? el2 : el2.querySelector(".inline-drawer") });
    }
  }
  const extras = extrasEls();
  if (extras.some((el2) => el2.querySelector("#extensions_url"))) out.push({ key: "x-extras-api", label: "Extras API", group: "Built in", els: extras, span: true });
  return out.sort((a, b) => a.group === b.group ? a.label.localeCompare(b.label) : a.group === "Installed" ? -1 : 1);
}
var extMo = null;
var extT = 0;
function watchExtColumns(on2) {
  if (!on2) {
    extMo?.disconnect();
    extMo = null;
    return;
  }
  if (extMo) return;
  extMo = new MutationObserver(() => {
    clearTimeout(extT);
    extT = setTimeout(() => {
      if (built.has("rm_extensions_block")) {
        teardown("rm_extensions_block");
        build2("rm_extensions_block");
      }
    }, 200);
  });
  for (const c of ["extensions_settings", "extensions_settings2"].map($id).filter(Boolean)) extMo.observe(c, { childList: true });
}
var built = /* @__PURE__ */ new Map();
var storeKey = (id) => "lrt-sec-" + id;
var wsOn = (id) => lookOf(id) === "ws" && !$id(id)?.classList.contains("pinnedOpen");
function enabled(id) {
  if (!document.documentElement.classList.contains("lrt-on")) return false;
  if (wsOn(id)) return true;
  return !MENUS[id]?.onlyWs && layout().sections !== false;
}
function modeOf(id, n) {
  if (!wsOn(id) || isPhone()) return "top";
  const side = ui()?.wsp?.side || "long";
  return side === "never" ? "top" : side === "always" ? "side" : n >= 4 ? "side" : "top";
}
var CARD_CLS = ["lrt-ws-card", "lrt-ws-span", "lrt-ws-cardgrid", "lrt-ws-head", "lrt-ws-open"];
var isHeading = (el2) => /^(H[1-6]|HR)$/.test(el2.tagName) || el2.classList.contains("standoutHeader");
var wideContent = (el2) => !!el2.querySelector("textarea, #completion_prompt_manager, table");
function clearCards(b) {
  for (const el2 of b.carded || []) el2.classList.remove(...CARD_CLS, "lrt-ws-grid");
  b.carded = [];
}
function cardsFor(b, sec) {
  clearCards(b);
  if (!b.ws || !sec) return;
  const mark3 = (el2, ...c) => {
    el2.classList.add(...c);
    b.carded.push(el2);
  };
  if (sec.open) mark3(sec.open, "lrt-ws-open");
  const els = sec.els;
  const parents = new Set(els.map((el2) => el2.parentElement));
  if (els.length > 6 && parents.size === 1) {
    const parent = [...parents][0];
    if (parent && !parent.classList.contains("drawer-content")) {
      mark3(parent, "lrt-ws-card", "lrt-ws-cardgrid", "lrt-ws-span");
      if (parent.parentElement) mark3(parent.parentElement, "lrt-ws-grid");
      return;
    }
  }
  for (const p of parents) if (p && !p.classList.contains("drawer-content")) mark3(p, "lrt-ws-grid");
  const cards = els.filter((el2) => !isHeading(el2));
  for (const el2 of els) {
    if (isHeading(el2)) {
      mark3(el2, "lrt-ws-head");
      continue;
    }
    mark3(el2, "lrt-ws-card");
    if (cards.length === 1 || sec.span || wideContent(el2)) el2.classList.add("lrt-ws-span");
  }
}
var wordsOf = (s) => s._words ??= (s.label + " " + s.els.map((el2) => el2.textContent).join(" ")).replace(/\s+/g, " ").toLowerCase().slice(0, 2e4);
function show(id, key2) {
  const b = built.get(id);
  if (!b) return;
  if (!b.sections.some((s) => s.key === key2)) key2 = b.sections[0].key;
  b.current = key2;
  try {
    localStorage.setItem(storeKey(id), key2);
  } catch {
  }
  for (const s of b.sections) for (const el2 of s.els) el2.classList.toggle("lrt-sec-off", s.key !== key2);
  const cur2 = b.sections.find((s) => s.key === key2);
  for (const col of b.columns) col.classList.toggle("lrt-sec-empty", !cur2.els.some((el2) => col === el2 || col.contains(el2)));
  b.nav.querySelectorAll("button[data-sec]").forEach((btn3) => {
    const on2 = btn3.dataset.sec === key2;
    btn3.classList.toggle("is-on", on2);
    btn3.setAttribute("aria-selected", String(on2));
  });
  cardsFor(b, cur2);
  document.dispatchEvent(new CustomEvent("lrt-sec-shown", { detail: { id } }));
}
function teardown(id) {
  const b = built.get(id);
  if (!b) return;
  for (const s of b.sections) for (const el2 of s.els) el2.classList.remove("lrt-sec-off");
  for (const col of b.columns) col.classList.remove("lrt-sec-empty");
  clearCards(b);
  b.nav.remove();
  $id(id)?.classList.remove("lrt-sectioned", "lrt-sec-search", "lrt-ws-side");
  built.delete(id);
  if (id === "rm_extensions_block") watchExtColumns(false);
  document.dispatchEvent(new CustomEvent("lrt-sec-shown", { detail: { id } }));
}
function build2(id) {
  const def = MENUS[id];
  const panel = $id(id);
  if (!def || !panel) return;
  const want = enabled(id) && (!def.when || def.when());
  if (!want) {
    teardown(id);
    return;
  }
  if (built.has(id)) return;
  const mount = def.mountBefore();
  if (!mount) return;
  const sections = def.sections().map((s) => ({ ...s, els: (s.els || []).filter(Boolean) })).filter((s) => s.els.length);
  if (sections.length < (wsOn(id) ? 1 : 2)) return;
  const mode = modeOf(id, sections.length), ws = wsOn(id);
  const nav = document.createElement(mode === "side" ? "nav" : "div");
  nav.className = mode === "side" ? "lrt-wsside" : "lrt-secnav";
  let list2 = nav;
  if (mode === "side") {
    nav.setAttribute("aria-label", "Sections");
    nav.innerHTML = '<label class="lrt-wsside-find"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input type="search" placeholder="Find a setting" aria-label="Find a section or setting"></label><div class="lrt-wsside-list" role="tablist" aria-orientation="vertical"></div>';
    list2 = nav.querySelector(".lrt-wsside-list");
  } else nav.setAttribute("role", "tablist");
  let group = "";
  for (const s of sections) {
    if (mode === "side" && s.group && s.group !== group) {
      group = s.group;
      const g = document.createElement("div");
      g.className = "lrt-wsside-grp";
      g.textContent = group;
      list2.appendChild(g);
    }
    const btn3 = document.createElement("button");
    btn3.type = "button";
    btn3.className = "lrt-secnav-btn";
    btn3.dataset.sec = s.key;
    btn3.dataset.label = s.label;
    btn3.setAttribute("role", "tab");
    btn3.textContent = s.label;
    list2.appendChild(btn3);
  }
  nav.addEventListener("click", (e) => {
    const btn3 = e.target.closest(".lrt-secnav-btn");
    if (!btn3) return;
    show(id, btn3.dataset.sec);
    const scroller = nav.closest(".scrollableInner") || nav.closest(".drawer-content");
    scroller?.scrollTo({ top: 0 });
  });
  if (mode === "side") {
    nav.querySelector("input").addEventListener("input", function() {
      const q = this.value.trim().toLowerCase();
      for (const btn3 of list2.querySelectorAll(".lrt-secnav-btn")) {
        const s = sections.find((x) => x.key === btn3.dataset.sec);
        btn3.hidden = !!q && !q.split(/\s+/).every((w) => wordsOf(s).includes(w));
      }
      for (const g of list2.querySelectorAll(".lrt-wsside-grp")) {
        let n = g.nextElementSibling, any = false;
        while (n && !n.classList.contains("lrt-wsside-grp")) {
          if (!n.hidden) any = true;
          n = n.nextElementSibling;
        }
        g.hidden = !any;
      }
    });
    const scroller = panel.querySelector(":scope > .scrollableInner") || panel;
    const bar2 = scroller.querySelector(":scope > .lrt-wsbar");
    if (bar2) bar2.after(nav);
    else scroller.prepend(nav);
    panel.classList.add("lrt-ws-side");
  } else mount.before(nav);
  panel.classList.add("lrt-sectioned");
  built.set(id, { nav, sections, columns: (def.columns?.() || []).filter(Boolean), current: null, mode, ws, carded: [] });
  if (id === "rm_extensions_block") watchExtColumns(true);
  let saved2 = null;
  try {
    saved2 = localStorage.getItem(storeKey(id));
  } catch {
  }
  show(id, saved2 || sections[0].key);
  const search = def.search?.();
  if (search && !search.dataset.lrtSec) {
    search.dataset.lrtSec = "1";
    search.addEventListener("input", () => panel.classList.toggle("lrt-sec-search", !!search.value.trim()));
  }
}
function updateSections() {
  for (const id of Object.keys(MENUS)) {
    const panel = $id(id);
    if (!panel) continue;
    if (!enabled(id)) {
      teardown(id);
      continue;
    }
    const b = built.get(id), open4 = panel.classList.contains("openDrawer");
    if (b && (b.ws !== wsOn(id) || b.mode !== modeOf(id, b.sections.length) || MENUS[id].fresh && !open4)) teardown(id);
    if (open4 || built.has(id)) build2(id);
  }
}
function watchSections() {
  const holder = $id("top-settings-holder");
  let raf3 = 0;
  const schedule4 = () => {
    if (!raf3) raf3 = requestAnimationFrame(() => {
      raf3 = 0;
      updateSections();
    });
  };
  if (holder) new MutationObserver(schedule4).observe(holder, { subtree: true, attributes: true, attributeFilter: ["class"] });
  $("#main_api").on("change", () => {
    teardown("left-nav-panel");
    setTimeout(updateSections, 300);
  });
  schedule4();
}

// ../ygg/src/features/saved.js
var FILE = "yggdrasil-saved-themes.json";
var URL_PATH = "/user/files/" + FILE;
var SKIP = /* @__PURE__ */ new Set(["builtin"]);
var fileReady = false;
function hideSaved(s, v) {
  Object.defineProperty(s, "saved", { value: v, writable: true, enumerable: false, configurable: true });
}
var saved = () => {
  const s = store();
  if (!s.savedInFile) return s.saved ??= {};
  if (!Object.prototype.hasOwnProperty.call(s, "saved")) hideSaved(s, {});
  else if (Object.prototype.propertyIsEnumerable.call(s, "saved")) hideSaved(s, s.saved || {});
  return s.saved;
};
var savedAt = () => store().savedAt ??= {};
var savedOf = (id) => saved()[id];
function differs(savedVal, liveVal) {
  if (savedVal && typeof savedVal === "object" && !Array.isArray(savedVal)) {
    if (!liveVal || typeof liveVal !== "object") return true;
    return Object.keys(savedVal).some((k) => !SKIP.has(k) && differs(savedVal[k], liveVal[k]));
  }
  if (liveVal === void 0) return false;
  if (Array.isArray(savedVal)) return JSON.stringify(savedVal) !== JSON.stringify(liveVal);
  return String(savedVal ?? "").toLowerCase() !== String(liveVal ?? "").toLowerCase();
}
var memo = /* @__PURE__ */ new Map();
var forgetUnsaved = () => memo.clear();
function isUnsaved(id) {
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
function deepAssign(target2, src) {
  for (const [k, v] of Object.entries(src)) {
    if (SKIP.has(k)) continue;
    if (v && typeof v === "object" && !Array.isArray(v)) deepAssign(target2[k] && typeof target2[k] === "object" ? target2[k] : target2[k] = {}, v);
    else target2[k] = structuredClone(v);
  }
  return target2;
}
function toBase64(text4) {
  const bytes = new TextEncoder().encode(text4);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(bin);
}
var writing = Promise.resolve();
function writeFile() {
  if (store().savedInFile && !fileReady) return writing;
  const body = JSON.stringify({ yggdrasilSaved: 1, at: Date.now(), saved: saved() });
  writing = writing.then(async () => {
    try {
      const r = await fetch("/api/files/upload", {
        method: "POST",
        headers: ctx().getRequestHeaders(),
        body: JSON.stringify({ name: FILE, data: toBase64(body) })
      });
      if (!r.ok) throw new Error(r.status + " " + await r.text());
    } catch (e) {
      console.warn("[Yggdrasil] could not write saved themes file", e);
      toastr.warning("The theme was saved in your settings, but the backup file couldn't be written.", "Yggdrasil");
    }
  });
  return writing;
}
async function readFile() {
  try {
    const r = await fetch(URL_PATH, { cache: "no-store" });
    if (!r.ok) return null;
    const data = await r.json();
    return data?.yggdrasilSaved && data.saved && typeof data.saved === "object" ? data : null;
  } catch {
    return null;
  }
}
function saveTheme(id) {
  const p = store().profiles[id];
  if (!p) return;
  if (store().savedInFile && !fileReady) {
    toastr.warning("Saved themes aren't loaded (their file could not be read). Reload and try again.", "Yggdrasil");
    return;
  }
  const copy = structuredClone(p);
  for (const k of SKIP) delete copy[k];
  const at = Date.now();
  saved()[id] = { at, theme: copy };
  savedAt()[id] = at;
  save();
  return writeFile();
}
function restoreInto(p, t) {
  deepAssign(p, t);
  if (!t.av) p.av = migrateAv(p);
  p.av = { ...AV_DEFAULTS, ...p.av };
  if (!p.av.from) p.av.from = p.look || "asgard";
  if (t.decorV !== 1) migrateDecor(p);
  if (t.decor?.v !== 2) migrateDecor2(p);
  if (t.names?.v !== 2 && t.names?.v !== 3) {
    p.names = { ...t.names || {} };
    p.names = migrateNames(p);
  }
  if (p.names?.v === 2) migrateNames3(p);
  if (!t.comp) p.comp = migrateComp(p);
  if (!t.pan) p.pan = migratePan(p);
  if (!t.bar) p.bar = migrateBar(p);
  if (!t.box) p.box = migrateBox(p);
  for (const k of ["ctl", "scr", "typ", "swc", "onbox", "pcard"]) if (!t[k]) delete p[k];
  if (!t.v353frame) {
    delete p.v353frame;
    migrate353(p, store().layout);
  }
  migrateCtl(p);
  migrateSwc(p);
  migrateOnbox(p);
  migratePcard(p, store().ui?.lore?.lore);
  if (p.meta) {
    if (!t.meta?.v) delete p.meta.v;
    migrateMeta(p);
  }
  p.box = { ...BOX_DEFAULTS, ...p.box };
  if (!p.box.from) p.box.from = p.look || "asgard";
  return p;
}
function revertTheme(id) {
  const sv = savedOf(id), p = store().profiles[id];
  if (!sv || !p) return false;
  restoreInto(p, sv.theme);
  save();
  return true;
}
function forgetTheme(id) {
  if (!saved()[id]) return;
  delete saved()[id];
  delete savedAt()[id];
  save();
  writeFile();
}
var dropping = (id) => (store().dropSaved || []).includes(id);
function dropRetired() {
  const s = store(), ids2 = s.dropSaved;
  if (!ids2?.length) return false;
  for (const id of ids2) {
    delete saved()[id];
    delete savedAt()[id];
  }
  delete s.dropSaved;
  save();
  return true;
}
function forgetAll() {
  const s = store();
  if (s.savedInFile) hideSaved(s, {});
  else s.saved = {};
  s.savedAt = {};
  save();
  writeFile();
}
function saveAllOnce() {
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
async function restoreFromFile() {
  const file = await readFile();
  const s = store();
  if (s.savedInFile) return restoreFileOnly(file);
  fileReady = true;
  if (!file) {
    dropRetired();
    if (s.savedSeeded && Object.keys(saved()).length) {
      await writeFile();
      await moveToFile();
    }
    return [];
  }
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
  const dropped = dropRetired();
  const newer = dropped || Object.entries(saved()).some(([id, e]) => !file.saved[id] || e.at > file.saved[id].at);
  if (back.length) save();
  if (newer) await writeFile();
  await moveToFile();
  return back;
}
async function moveToFile() {
  const s = store(), mine = saved();
  if (s.savedInFile || !Object.keys(mine).length) return;
  const back = await readFile();
  const ok = back && Object.entries(mine).every(([id, e]) => back.saved[id]?.at === e.at && JSON.stringify(back.saved[id].theme) === JSON.stringify(e.theme));
  if (!ok) {
    console.warn("[Yggdrasil] saved themes stay in the settings for now: the file did not read back the same");
    return;
  }
  s.savedAt = Object.fromEntries(Object.entries(mine).map(([id, e]) => [id, e.at]));
  s.savedInFile = true;
  hideSaved(s, mine);
  save();
  console.log("[Yggdrasil] saved themes now live in user/files/" + FILE + " only");
}
function restoreFileOnly(file) {
  const s = store();
  if (!file) {
    console.warn("[Yggdrasil] " + FILE + " could not be read: saved themes are not loaded, and the file is left alone");
    toastr.warning("Your saved themes file (" + FILE + ") could not be read, so Save and Revert are unavailable until a reload reads it. Nothing was changed.", "Yggdrasil", { timeOut: 12e3 });
    return [];
  }
  hideSaved(s, {});
  const back = [], at = savedAt();
  for (const [id, entry] of Object.entries(file.saved)) {
    if (!entry?.theme || !entry.at || dropping(id)) continue;
    s.saved[id] = entry;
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
  if (store().dropSaved?.length) {
    dropRetired();
    writeFile();
  }
  return back;
}
function watchTabs() {
  if (typeof BroadcastChannel === "undefined") return;
  const me = Date.now() + Math.random();
  const ch = new BroadcastChannel("yggdrasil-tabs");
  let warned = false;
  ch.onmessage = (e) => {
    if (e.data?.type !== "hello" || !(e.data.at > me) || warned) return;
    warned = true;
    toastr.warning("SillyTavern was opened in another tab. Reload or close this one: if it saves, it can put old settings back over your changes.", "Yggdrasil: old tab", { timeOut: 0, extendedTimeOut: 0, closeButton: true, tapToDismiss: false });
  };
  ch.postMessage({ type: "hello", at: me });
}

// ../ygg/src/settings/catalog.js
var lookName2 = (id) => FINISHES.find(([k]) => k === id)?.[1] || id;
var PRESET = {
  box: (id) => presetOf(id),
  avatar: (id) => presetOf6(id),
  names: (id) => presetOf2(id),
  comp: (id) => presetOf3(id, { look: "" }),
  pan: (id) => presetOf4(id),
  bar: (id) => presetOf5(id, { look: "" })
  // 3.83: not the look itself, so the preset names its page and rail
};
var KEY = { box: "boxStyles", avatar: "avStyles", names: "nameStyles", comp: "compStyles", pan: "panStyles", bar: "barStyles" };
var strip = (o) => JSON.stringify(o, (k, v) => k === "from" ? void 0 : v);
var AVATAR_NAMES = {
  none: ["Plain circle", "A round picture, no border"],
  asgard: ["Ornate portrait", "A tall picture in a gold double frame"],
  moonlit: ["Lined circle", "A round picture with a thin line around it"],
  halcyon: ["Clipped corner", "A square picture with the top corner cut away and a faint accent edge"],
  glass: ["Soft square", "A square with big rounded corners and a thin line"],
  ink: ["Hairline circle", "A round picture with a barely-there line in the text colour"],
  tva: ["Tight square", "A square with small rounded corners and a soft accent edge"],
  amber: ["Rounded tile", "A square with rounded corners and a soft accent edge"],
  mystic: ["Double halo", "A round picture, an accent ring, a dashed ring outside it and a soft glow"],
  quest: ["Gold ring", "A round picture in a thick accent ring, set slightly apart"],
  cathedral: ["Pointed arch", "An arched-window top, an accent edge and a faint glow"],
  stream: ["Neon hexagon", "Six-sided, with a bright accent edge and glow"],
  arcade: ["Pixel block", "A hard square with a thick border in the text colour"],
  artdeco: ["Deco octagon", "Eight-sided, an accent edge and a second ring set out from it"],
  tome: ["Faint ring", "A round picture with a thin, soft accent line"],
  comic: ["Ink burst", "A thick ink outline with a drop shadow; a starburst pops behind it on hover"],
  cyberdeck: ["Scanline screen", "A small rounded square with screen lines across it"],
  aphelion: ["Holo ring", "A round picture inside a thin shimmering ring in your theme's warm, second-accent and dialogue colours"],
  grimoire: ["Gilded seal", "A round picture in a gold seal with tick marks"],
  thornfield: ["Briar cameo", "A round cameo where a briar and a rose climb the frame on hover"],
  mosaic: ["Rose window", "A round picture in a small stained-glass rose"],
  journal: ["Taped photo", "A tilted print with a white border, taped into the margin"],
  typewriter: ["Clipped print", "A tilted greyscale print held by a paper clip"]
};
var NAME_NAMES = {
  none: ["Plain", "SillyTavern's name, as it is"],
  asgard: ["Engraved capitals", "Large, bold capitals, spaced out"],
  moonlit: ["Small label", "Small bold capitals with a little spacing"],
  tavern: ["Quiet", "A little smaller, semi-bold, as typed"],
  halcyon: ["Readout", "Bold capitals in a technical face, widely spaced"],
  glass: ["Clean", "Semi-bold and as typed, at the text size"],
  ink: ["Bold serif", "Bold, as typed, a touch larger"],
  tva: ["Lit label", "Bold capitals, very widely spaced, glowing"],
  amber: ["Screen font", "Big capitals in a monitor font, glowing"],
  mystic: ["Spaced bold", "Bold, as typed, letters spread apart"],
  quest: ["Storybook", "Bold, as typed, in a storybook face"],
  cathedral: ["Gilded", "Bold and slightly spaced, with a soft gold glow"],
  stream: ["Neon tag", "Bold capitals, widely spaced, with a glow"],
  arcade: ["Pixel font", "Small, in a blocky 8-bit face"],
  artdeco: ["Tall capitals", "Thin, tall capitals, very widely spaced"],
  tome: ["Book title", "Large, in an elegant book face"],
  comic: ["Caption box", "Lettered in a tilted caption box"],
  cyberdeck: ["Signal tag", "Capitals with a neon glow"],
  aphelion: ["Foil", "Small capitals in holographic foil that shifts as you scroll"],
  grimoire: ["Spellbook gilt", "Large gilt letters in the spellbook face, with a shine that sweeps across"],
  thornfield: ["Romantic script", "Very large gilt letters in a romantic script"],
  mosaic: ["Stained-glass face", "Bold and large, in the stained-glass face"],
  journal: ["Handwritten", "Big, in handwriting"],
  typewriter: ["Typed", "Typewriter capitals"]
};
var MADE_OF = {
  none: ["Plain", "SillyTavern's own"],
  asgard: ["Torn parchment", "Aged paper with torn edges and gilded rules"],
  moonlit: ["Night glass", "Soft, blurred glass with rounded corners"],
  tavern: ["Charcoal", "Solid charcoal with rounded corners"],
  halcyon: ["Glow-edge glass", "Dark glass with a glowing accent edge"],
  glass: ["Clear pane", "Frosted glass with a faint white edge and a soft shadow"],
  ink: ["Paper sheet", "A flat sheet with a crisp hairline edge, no blur or glow"],
  tva: ["Console", "A black grid screen in a bronze frame, with glowing labels"],
  amber: ["CRT screen", "A rounded amber screen with scanlines and a thick edge"],
  mystic: ["Rune glass", "Dark glass with a thin edge and a soft accent shadow"],
  quest: ["Jewel panel", "A rounded jewel-tone panel with gold trim"],
  cathedral: ["Gilt line", "Deep navy with a gold line and a fainter one inset"],
  stream: ["Neon cut", "Black glass with cut corners and a neon line"],
  arcade: ["Pixel box", "Chunky stepped edges with a thick dark border"],
  artdeco: ["Deco frame", "Onyx with stepped gold corners and a second line inset"],
  tome: ["Indigo page", "Deep indigo with a barely-there edge"],
  comic: ["Inked panel", "Comic panels lifted off newsprint"],
  cyberdeck: ["Cut-corner neon", "Cut corners and neon edges that strike on hover"],
  aphelion: ["Satin plate", "Deep-space satin plates"],
  grimoire: ["Dark vellum", "A page of dark vellum with a gold vine"],
  thornfield: ["Papered column", "A dark papered column hung with gilt"],
  mosaic: ["Leaded glass", "Ribboned panes of coloured glass"],
  journal: ["Ruled sheet", "A ruled notebook sheet"],
  typewriter: ["Typed page", "A typed manuscript page"]
};
var BOX_NAMES = {
  moonlit: ["Speaker stripe", "Soft night glass with a thick line in the speaker's colour down the avatar side"],
  tavern: ["Charcoal bubble", "Solid charcoal bubbles with rounded corners"]
};
var COMP_NAMES = { asgard: ["Torn parchment", "A parchment field to type on, in a gilded frame with filigree corners"] };
var PAN_NAMES = {
  asgard: ["Engraved headings", "The plain panel, with spaced capital headings in the heading font"],
  tome: ["Rounded sheet", "A thin line, big rounded corners and book-face headings"]
};
var NAMED = { avatar: AVATAR_NAMES, names: NAME_NAMES, box: BOX_NAMES, comp: COMP_NAMES, pan: PAN_NAMES };
var PAN_PLAIN = ["moonlit", "tavern"];
function builtInName(part, id) {
  return NAMED[part]?.[id] || MADE_OF[id] || [lookName2(id), ""];
}
var NO_FOLD = /* @__PURE__ */ new Set(["comp", "pan", "bar"]);
var cache = null;
function builtIns() {
  if (cache) return cache;
  cache = {};
  for (const part of Object.keys(PRESET)) {
    const out = [], seen = /* @__PURE__ */ new Map();
    const add2 = (id, name2, desc, from) => {
      let key2;
      try {
        key2 = strip(PRESET[part](id));
      } catch {
        return;
      }
      if (from && (OWN_LOOKS.includes(from) ? NO_FOLD.has(part) && !(part === "pan" && PAN_PLAIN.includes(from)) : part === "bar")) key2 += "|" + from;
      if (seen.has(key2)) {
        seen.get(key2).sameAs.push(id);
        return;
      }
      const e = { id, name: name2, from, desc, sameAs: [], look: from ? lookName2(from) : "" };
      seen.set(key2, e);
      out.push(e);
    };
    add2("none", ...builtInName(part, "none"), "");
    if (part === "box") for (const [id, name2, desc] of BOX_STYLES) add2(id, name2, desc, "");
    for (const id of OWN_LOOKS) add2(id, ...builtInName(part, id), id);
    for (const id of PORT_LOOKS) {
      if (["box", "pan", "comp"].includes(part)) add2(id, "Brought-in design", "Comic, Cyberdeck and the other brought-in styles draw their own", id);
      else add2(id, ...builtInName(part, id), id);
    }
    cache[part] = out;
  }
  return cache;
}
function yours(s, part, owned = false) {
  const lib = s[KEY[part]] || {};
  return Object.entries(owned ? lib : listable(lib)).map(([id, st]) => ({ id: "my:" + id, name: st.name || "Your style", owner: st.owner || "", base: st.base || "" })).reverse();
}
function styleLabel(s, part, id) {
  if (!id) return "";
  if (id.startsWith("my:")) return s[KEY[part]]?.[id.slice(3)]?.name || "Your style";
  return builtIns()[part]?.find((e) => e.id === id || e.sameAs.includes(id))?.name || lookName2(id);
}

// ../ygg/src/panel/partpanel.js
var $id2 = (id) => document.getElementById(id);
var getPath = (obj, path) => path.split(".").reduce((o, k) => o == null ? void 0 : o[k], obj);
var aroundOf = (p) => pieceOf(p, "around");
var name = (list2, v) => list2.find(([id]) => id === v)?.[1]?.replace("…", "");
var PARTS = {
  avatar: {
    noun: "avatar",
    test: /^(av\.|chat\.(avatar|shape|avRadius)$|\$frame$)/,
    stylesKey: "avStyles",
    fromOf: (p) => p.av?.from || p.look,
    setFrom: (p, id) => {
      p.av.from = id;
    },
    changed: (p) => changedPaths6(p, pieceOf),
    startFrom: (p, id, keep) => startFrom6(p, id, keep, pieceOf),
    presetValue: (p, path) => presetValue6(p, path),
    write: (p, path, v) => writePath6(p, path, v),
    values: (p) => valuesOf6(p, pieceOf),
    read: readPath6,
    reasons: (p) => reasons6(p, pieceOf, aroundOf),
    settle: (p, path) => settle2(p, path, pieceOf),
    snapshot: (p) => {
      const v = valuesOf6(p, pieceOf);
      return { kind: v.kind, shape: v.shape, radius: v.radius, frame: v.frame, av: { ...v.av, from: "" } };
    },
    LABEL: { "chat.avatar": "Kind", "chat.shape": "Shape", "chat.avRadius": "Corner rounding", "$frame": "Frame", "av.border": "Border", "av.line": "Border line", "av.thick": "Border thickness", "av.color": "Border colour", "av.alpha": "Border strength", "av.gap": "Border gap", "av.css": "Custom border", "av.inner": "Inner border", "av.ring2": "Second ring", "av.glow": "Glow or shadow", "av.glowSize": "Glow size", "av.glowColor": "Glow colour" },
    show(path, v) {
      if (path === "$frame") return v ? v === "ornate" ? "Parchment ornate" : optionLabel("avatar", v).split(":")[0] : "None";
      return name({ "chat.avatar": AV_KINDS, "av.line": AV_LINES, "av.color": AV_COLORS, "av.glow": AV_GLOWS, "av.glowColor": AV_COLORS, "chat.shape": AVATAR_SHAPES }[path] || [], v);
    }
  },
  box: {
    noun: "message box",
    test: /^(box\.|chat\.(mesBorder|mesShadow|style|mesSurface|mesEdge|userSide|cornerMirror)$|chat\.mesCorner(\.|$)|onbox\.shape)/,
    stylesKey: "boxStyles",
    fromOf,
    setFrom: (p, id) => {
      p.box.from = id;
    },
    changed: (p) => changedPaths(p),
    startFrom: (p, id, keep) => startFrom(p, id, keep),
    presetValue: (p, path) => presetValue(p, path),
    write: (p, path, v) => writePath(p, path, v),
    values: (p) => valuesOf(p),
    read: readPath,
    reasons: (p) => reasons(p),
    settle: () => "",
    snapshot: (p) => {
      const v = valuesOf(p);
      return { border: v.border, depth: v.depth, box: { ...v.box, from: "" }, msg: { ...v.msg }, shape: { ...v.shape } };
    },
    LABEL: { "chat.style": "Look", "chat.mesSurface": "Surface", "chat.mesEdge": "Paper edge", "chat.userSide": "Alternate sides", "chat.mesCorner": "Corners", "chat.cornerMirror": "Mirror corners", "onbox.shape": "Box shape", "onbox.shapeDepth": "Shape depth", "onbox.shapeLine": "Shape outline", "onbox.shapeColor": "Shape colour", "onbox.shapeWidth": "Shape thickness", "onbox.shapeGlow": "Shape glow", "box.fill": "Fill", "box.pad": "Space inside", "chat.mesBorder": "Border drawn from", "chat.mesShadow": "Depth drawn from", "box.border": "Border", "box.line": "Border line", "box.thick": "Border thickness", "box.color": "Border colour", "box.alpha": "Border strength", "box.sides": "Which sides", "box.css": "Custom border", "box.inner": "Inner line", "box.shadow": "Shadow or glow", "box.shadowSize": "Shadow size", "box.shadowColor": "Shadow colour", "box.shadowCss": "Custom shadow" },
    show(path, v) {
      const src = [["values", "The rows"], ["look", "The design's own"]];
      if (path === "chat.mesCorner") {
        try {
          const c = JSON.parse(v);
          return c.mode === "custom" ? `${c.tl} ${c.tr} ${c.br} ${c.bl}px${c.cut ? ", cut" : ""}` : "Theme default";
        } catch {
          return v;
        }
      }
      if (path === "box.fill") return v === "none" ? "None" : "The look's own";
      return name({ "chat.mesBorder": [...src, ...BOX_BORDER_ART], "chat.mesShadow": [...src, ...BOX_SHADOW_ART], "box.line": BOX_LINES, "box.color": BOX_COLORS, "box.sides": BOX_SIDES, "box.shadow": BOX_SHADOWS, "box.shadowColor": BOX_COLORS }[path] || [], v);
    }
  },
  comp: {
    noun: "typing box",
    test: /^(comp\.(?!from$)|iface\.composer$)/,
    stylesKey: "compStyles",
    fromOf: fromOf3,
    setFrom: (p, id) => {
      p.comp.from = id;
    },
    changed: (p) => changedPaths3(p),
    startFrom: (p, id, keep) => startFrom3(p, id, keep),
    presetValue: (p, path) => presetValue3(p, path),
    write: (p, path, v) => writePath3(p, path, v),
    values: (p) => valuesOf3(p),
    read: readPath3,
    reasons: (p) => reasons3(p),
    settle: () => "",
    snapshot: (p) => {
      const v = valuesOf3(p);
      return { design: v.design, comp: { ...v.comp, from: "" } };
    },
    LABEL: { "iface.composer": "Drawn from", "comp.fill": "Fill", "comp.fillHex": "Fill colour", "comp.fillAlpha": "Fill strength", "comp.blur": "Blur behind", "comp.blurSize": "Blur", "comp.border": "Border", "comp.line": "Border line", "comp.thick": "Border thickness", "comp.color": "Border colour", "comp.hex": "Border colour (your own)", "comp.alpha": "Border strength", "comp.sides": "Which sides", "comp.css": "Custom border", "comp.rounding": "Rounding", "comp.radius": "How round", "comp.round": "Which corners", "comp.shadow": "Shadow or glow", "comp.shadowSize": "Shadow size", "comp.shadowColor": "Shadow colour", "comp.shadowHex": "Shadow colour (your own)", "comp.shadowAlpha": "Shadow strength", "comp.shadowCss": "Custom shadow", "comp.focus": "While typing", "comp.font": "Font", "comp.prompt": "Prompt mark", "comp.promptText": "Mark" },
    show(path, v) {
      if (path === "iface.composer") return v === "values" ? "The rows" : v === "look" ? "The style's own design" : name(COMP_ART, v) || optionLabel("composer", v);
      if (path === "comp.radius") return Number(v) >= 999 ? "Round ends" : v + " px";
      return name({ "comp.fill": COMP_FILLS, "comp.blur": COMP_BLURS, "comp.rounding": COMP_ROUNDING, "comp.line": COMP_LINES, "comp.color": COMP_COLORS, "comp.sides": COMP_SIDES, "comp.round": COMP_ROUND, "comp.shadow": COMP_SHADOWS, "comp.shadowColor": COMP_COLORS, "comp.focus": COMP_FOCUS, "comp.font": COMP_FONTS, "comp.prompt": COMP_PROMPTS }[path] || [], v);
    }
  },
  bar: {
    noun: "page, rail and menus",
    test: /^(bar\.(?!from$)|finish\.chrome$)/,
    stylesKey: "barStyles",
    fromOf: fromOf5,
    setFrom: (p, id) => {
      p.bar.from = id;
    },
    changed: (p) => changedPaths5(p),
    startFrom: (p, id, keep) => startFrom5(p, id, keep),
    presetValue: (p, path) => presetValue5(p, path),
    write: (p, path, v) => writePath5(p, path, v),
    values: (p) => valuesOf5(p),
    read: readPath5,
    reasons: (p) => reasons5(p),
    settle: () => "",
    snapshot: (p) => {
      const v = valuesOf5(p);
      return { chrome: v.chrome === "look" ? p.look : v.chrome, bar: { ...v.bar, from: "" } };
    },
    LABEL: { "bar.hover": "Hover", "bar.hoverColor": "Hover colour", "bar.hoverHex": "Hover colour (your own)", "bar.hoverIcon": "Icon on hover", "bar.hoverIconHex": "Icon on hover (your own)", "bar.hoverShape": "Hover shape", "bar.hoverGrow": "Grow on hover", "finish.chrome": "Page, rail and menus", "bar.fill": "Rail fill", "bar.fillHex": "Rail colour", "bar.fillAlpha": "Rail strength", "bar.edge": "Edge line", "bar.edgeThick": "Edge thickness", "bar.edgeColor": "Edge colour", "bar.edgeAlpha": "Edge strength", "bar.shadow": "Shadow or glow", "bar.shadowSize": "Shadow size", "bar.shadowColor": "Shadow colour", "bar.shadowAlpha": "Shadow strength", "bar.shadowCss": "Custom shadow", "bar.icons": "Icons", "bar.iconHex": "Icon colour", "bar.active": "Open menu icon", "bar.activeHex": "Open menu icon colour" },
    show(path, v) {
      if (path === "finish.chrome") return v === "look" ? "The theme's style" : v === "none" ? "Plain" : lookName(v);
      return name({ "bar.fill": BAR_FILLS, "bar.edge": BAR_EDGES, "bar.edgeColor": BAR_COLORS, "bar.shadow": BAR_SHADOWS, "bar.shadowColor": BAR_COLORS, "bar.icons": BAR_ICONS, "bar.active": BAR_ICONS, "bar.hover": BAR_HOVERS, "bar.hoverColor": BAR_COLORS, "bar.hoverIcon": BAR_HOVER_ICONS, "bar.hoverShape": BAR_HOVER_SHAPES }[path] || [], v) || v;
    }
  },
  pan: {
    noun: "panels",
    test: /^(pan\.(?!from$)|iface\.panels$)/,
    stylesKey: "panStyles",
    fromOf: fromOf4,
    setFrom: (p, id) => {
      p.pan.from = id;
    },
    changed: (p) => changedPaths4(p),
    startFrom: (p, id, keep) => startFrom4(p, id, keep),
    presetValue: (p, path) => presetValue4(p, path),
    write: (p, path, v) => writePath4(p, path, v),
    values: (p) => valuesOf4(p),
    read: readPath4,
    reasons: (p) => reasons4(p),
    settle: () => "",
    snapshot: (p) => {
      const v = valuesOf4(p);
      return { design: v.design, pan: { ...v.pan, from: "" } };
    },
    LABEL: { "iface.panels": "Drawn from", "pan.fill": "Fill", "pan.fillHex": "Fill colour", "pan.fillAlpha": "Fill strength", "pan.texture": "Texture", "pan.blur": "Blur behind", "pan.blurSize": "Blur", "pan.border": "Border", "pan.line": "Border line", "pan.thick": "Border thickness", "pan.color": "Border colour", "pan.alpha": "Border strength", "pan.css": "Custom border", "pan.shadow": "Shadow or glow", "pan.shadowSize": "Shadow size", "pan.shadowColor": "Shadow colour", "pan.shadowAlpha": "Shadow strength", "pan.shadowCss": "Custom shadow", "pan.hFont": "Heading font", "pan.hSize": "Heading size", "pan.hCase": "Heading case", "pan.hSpace": "Heading spacing", "pan.hColor": "Heading colour", "pan.hRule": "Line under headings", "pan.hPrefix": "Heading mark" },
    show(path, v) {
      if (path === "iface.panels") return v === "values" ? "The rows" : v === "look" ? "The style's own design" : optionLabel("panels", v);
      if (path === "pan.hPrefix") return v || "None";
      return name({ "pan.fill": PAN_FILLS, "pan.texture": PAN_TEXTURES, "pan.blur": PAN_BLURS, "pan.border": PAN_BORDERS, "pan.line": PAN_LINES, "pan.color": PAN_COLORS, "pan.shadow": PAN_SHADOWS, "pan.shadowColor": PAN_COLORS, "pan.hFont": PAN_HFONTS, "pan.hSize": PAN_HSIZES, "pan.hCase": PAN_HCASES, "pan.hSpace": PAN_HSPACES, "pan.hColor": PAN_HCOLORS, "pan.hRule": PAN_HRULES }[path] || [], v);
    }
  },
  names: {
    noun: "name",
    test: /^names\.(?!charColor$|userColor$|from$)/,
    stylesKey: "nameStyles",
    fromOf: fromOf2,
    setFrom: (p, id) => {
      p.names.from = id;
    },
    changed: (p) => changedPaths2(p),
    startFrom: (p, id, keep) => startFrom2(p, id, keep),
    presetValue: (p, path) => presetValue2(p, path),
    write: (p, path, v) => writePath2(p, path, v),
    values: (p) => valuesOf2(p),
    read: readPath2,
    reasons: (p) => reasons2(p, pieceOf),
    settle: () => "",
    snapshot: (p) => ({ names: { ...valuesOf2(p).names } }),
    LABEL: { "names.font": "Font", "names.size": "Size", "names.weight": "Weight", "names.case": "Letter case", "names.spacing": "Letter spacing", "names.italic": "Italic", "names.glow": "Glow or shadow", "names.glowSize": "Glow size", "names.glowColor": "Glow colour", "names.glowCss": "Custom glow", "names.ul": "Underline", "names.ulThick": "Underline thickness", "names.ulColor": "Underline colour" },
    show(path, v) {
      if (path === "names.font") return v || "The style's heading font";
      if (path === "names.size" || path === "names.spacing") return Number(v).toFixed(2) + "em";
      return name({ "names.glow": NAME_GLOWS, "names.ul": NAME_ULS, "names.glowColor": AV_COLORS, "names.ulColor": AV_COLORS, "names.case": [["none", "As written"], ["uppercase", "Capitals"], ["small-caps", "Small caps"], ["capitalize", "Capitalised"]] }[path] || [], v);
    }
  }
};
var partOf = (path) => Object.values(PARTS).find((pt) => pt.test.test(path));
var myStyles2 = (part) => store()[part.stylesKey] || {};
var boxStyleName = (id) => BOX_STYLES.find(([k]) => k === id)?.[1];
var keyOf = (part) => Object.keys(PARTS).find((k) => PARTS[k] === part);
var builtName = (part, id) => builtInName(keyOf(part), id)[0];
var styleName = (part, id) => id?.startsWith("my:") ? myStyles2(part)[id.slice(3)]?.name || "Your style" : boxStyleName(id) || builtName(part, id);
var choicesFor = (part) => [["none", builtName(part, "none")], ...part === PARTS.box ? BOX_STYLES.map(([id, nm]) => [id, nm]) : [], ...OWN_LOOKS.map((id) => [id, builtName(part, id)]), ...PORT_LOOKS.map((id) => [id, builtName(part, id)]), ...Object.entries(listable(myStyles2(part))).map(([id, m]) => ["my:" + id, m.name || "My style"])];
function syncParts() {
  const body = $id2("lrt-body");
  if (!body?.querySelector(".lrt-avfrom")) return;
  const p = active();
  for (const seg of body.querySelectorAll("[data-seg]")) {
    let v = String(getPath(p, seg.dataset.seg) ?? "");
    if (seg.dataset.seg === "chat.avatar" && (v === "own" || v === "tall")) v = v === "own" ? "picture" : "portrait";
    const blocked = seg.dataset.seg === "av.line" ? new Set(lineChoices(p, pieceOf).filter((c) => c[2]).map((c) => c[0])) : null;
    for (const b of seg.querySelectorAll("button[data-v]")) {
      const on2 = b.dataset.v === v;
      b.classList.toggle("is-on", on2);
      b.setAttribute("aria-checked", String(on2));
      b.disabled = !!blocked?.has(b.dataset.v);
      b.title = b.disabled ? "Not with this shape or kind" : "";
    }
  }
  const fr = $id2("lrt-avframe");
  if (fr) {
    if (!fr.options.length) {
      const opts2 = [["", "No frame"], ["ornate", "Ornate double line with filigree corners"], ...PORT_LOOKS.filter((id) => isFamily("avatar", id)).map((id) => [id, optionLabel("avatar", id)])];
      fr.innerHTML = opts2.map(([v, l]) => `<option value="${v}">${esc2(l)}</option>`).join("");
    }
    fr.value = valuesOf6(p, pieceOf).frame;
  }
  for (const el2 of body.querySelectorAll("[data-parse]")) {
    const r = parseNote(el2.dataset.parseKind, getPath(p, el2.dataset.parse));
    el2.textContent = r.text;
    el2.classList.toggle("is-bad", !r.ok);
    el2.closest(".lrt-custom")?.querySelector("input")?.classList.toggle("is-bad", !r.ok);
  }
  const why2 = Object.assign({}, ...Object.values(PARTS).map((pt) => pt.reasons(p)));
  for (const wrap of body.querySelectorAll("[data-why]")) {
    const r = why2[wrap.dataset.why] || "";
    const row = wrap.querySelector(".lrt-item");
    if (!row) continue;
    row.classList.toggle("is-blocked", !!r);
    let note = row.querySelector(":scope > .lrt-item-text > .lrt-why");
    if (r && !note) {
      note = document.createElement("em");
      note.className = "lrt-why";
      row.querySelector(":scope > .lrt-item-text")?.append(note);
    }
    if (note) {
      note.textContent = r;
      note.hidden = !r;
    }
    for (const el2 of row.querySelectorAll("input, select, button")) if (!el2.classList.contains("lrt-rs")) el2.tabIndex = r ? -1 : 0;
  }
  for (const strip2 of body.querySelectorAll(".lrt-avfrom[data-part]")) {
    const part = PARTS[strip2.dataset.part];
    if (!part) continue;
    const n = part.changed(p).length, from = styleName(part, part.fromOf(p));
    strip2.querySelector(".lrt-pf-name").textContent = from;
    strip2.querySelector(".lrt-pf-n").textContent = n ? `${n} changed` : "Nothing changed";
    strip2.querySelector(".lrt-pf-n").classList.toggle("is-changed", !!n);
    strip2.querySelector(".lrt-pf-reset-l").textContent = `Reset to ${from}`;
    strip2.querySelector(".lrt-pf-reset").disabled = !n;
  }
}
function partChanged(path) {
  const msg = partOf(path)?.settle(active(), path);
  if (msg) toastr.info(msg);
  commit();
  syncPanel();
}
function partSettle(path) {
  const part = partOf(path);
  if (!part) return false;
  const msg = part.settle(active(), path);
  if (msg) {
    toastr.info(msg);
    syncPanel();
  }
  syncParts();
  return true;
}
function rowsTable(part, p, id, keep) {
  const scratch = structuredClone(p);
  const moved = part.startFrom(scratch, id, keep);
  const mine = keep ? part.changed(p) : [];
  const now = part.values(p), after = part.values(scratch);
  const show2 = (vals, path) => {
    const v = part.read(vals, path);
    const named = part.show(path, v);
    if (named) return named;
    if (typeof v === "boolean") return v ? "On" : "Off";
    return v === "" || v == null ? "—" : String(v);
  };
  const KIND = { "bar.shadowCss": ["bar.shadow", "custom"], "pan.css": ["pan.line", "custom"], "pan.shadowCss": ["pan.shadow", "custom"], "comp.css": ["comp.line", "custom"], "comp.shadowCss": ["comp.shadow", "custom"], "names.glowCss": ["names.glow", "custom"], "box.shadowCss": ["box.shadow", "custom"], "box.css": ["box.line", "custom"], "av.css": ["av.line", "custom"], "av.glowCss": ["av.glow", "custom"] };
  const used = (x) => !KIND[x] || [now, after].some((v) => part.read(v, KIND[x][0]) === KIND[x][1]);
  const paths2 = [.../* @__PURE__ */ new Set([...moved, ...mine])].filter((x) => part.LABEL[x] && used(x));
  if (!paths2.length) return `<p class="lrt-note">Nothing changes: the ${part.noun} already matches.</p>`;
  return `<table class="lrt-avsw-tb"><thead><tr><th scope="col">Row</th><th scope="col">Now</th><th scope="col">After</th></tr></thead><tbody>${paths2.map((x) => {
    const kept = mine.includes(x);
    return `<tr><td>${part.LABEL[x]}</td><td>${esc2(show2(now, x))}</td><td class="${kept ? "is-kept" : ""}">${esc2(show2(after, x))}${kept ? " <small>yours, kept</small>" : ""}</td></tr>`;
  }).join("")}</tbody></table>`;
}
function openSwitch(part) {
  const box = $id2("lrt-avsw"), p = active();
  if (!box) return;
  const n = part.changed(p).length;
  const choices = choicesFor(part).filter(([id]) => id !== part.fromOf(p));
  let pick3 = choices.find(([id]) => id === p.look)?.[0] || choices[0][0], keep = true, whole = false;
  const draw2 = () => {
    const canWhole = OWN_LOOKS.includes(pick3) || PORT_LOOKS.includes(pick3);
    if (!canWhole) whole = false;
    box.innerHTML = `
          <div class="lrt-avsw-card">
            <header><h3 id="lrt-avsw-title">Start the ${part.noun} from another style</h3><button type="button" class="lrt-avsw-x" data-sw="cancel" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></header>
            <div class="lrt-avsw-body">
              <label class="lrt-avsw-field"><span>Style</span><select class="text_pole" data-sw="pick">${choices.map(([id, l]) => `<option value="${esc2(id)}"${id === pick3 ? " selected" : ""}>${esc2(l)}</option>`).join("")}</select></label>
              <div class="lrt-avsw-field"><span>Use it for</span><div class="lrt-seg" role="radiogroup" aria-label="Use it for">
                <button type="button" role="radio" data-sw="part" aria-checked="${!whole}" class="${!whole ? "is-on" : ""}"><span>Just the ${part.noun}</span></button>
                <button type="button" role="radio" data-sw="whole" aria-checked="${whole}" class="${whole ? "is-on" : ""}" ${canWhole ? "" : `disabled title="Your own styles are for the ${part.noun} only"`}><span>The whole theme's style</span></button></div></div>
              ${n ? `<p class="lrt-note">You've changed ${n} thing${n === 1 ? "" : "s"} on this ${part.noun}.</p>
              <label class="lrt-avsw-choice${keep ? " is-on" : ""}"><input type="radio" name="lrt-avsw-keep" data-sw="keep" ${keep ? "checked" : ""}><span><b>Keep my changes</b>The new style fills in everything else; your changes stay, with their gold dots.</span></label>
              <label class="lrt-avsw-choice${!keep ? " is-on" : ""}"><input type="radio" name="lrt-avsw-keep" data-sw="replace" ${!keep ? "checked" : ""}><span><b>Replace everything</b>Every ${part.noun} row becomes the new style's. Your changes are dropped.</span></label>` : ""}
              ${whole ? '<p class="lrt-note">The whole theme takes this style: every part starts from it (keeping your changes if you chose to), and messages, names, panels and the rest follow it. Your palette and font set stay.</p>' : ""}
              ${rowsTable(part, p, pick3, keep)}
            </div>
            <footer><button type="button" class="menu_button" data-sw="cancel">Cancel</button><button type="button" class="menu_button lrt-avsw-go" data-sw="go">Start from ${esc2(styleName(part, pick3))}</button></footer>
          </div>`;
  };
  draw2();
  box.hidden = false;
  box.onchange = (e) => {
    const t = e.target.dataset.sw;
    if (t === "pick") pick3 = e.target.value;
    if (t === "keep") keep = true;
    if (t === "replace") keep = false;
    draw2();
  };
  box.onclick = (e) => {
    const t = e.target.closest("[data-sw]")?.dataset.sw;
    if (e.target === box || t === "cancel") {
      box.hidden = true;
      return;
    }
    if (t === "part") {
      whole = false;
      draw2();
    }
    if (t === "whole") {
      whole = true;
      draw2();
    }
    if (t === "go") {
      const q = active();
      if (whole) styleChosen(q, pick3, keep);
      else {
        part.startFrom(q, pick3, keep);
        part.settle(q, "");
      }
      box.hidden = true;
      commit();
      syncPanel();
      toastr.success(`The ${whole ? "theme" : part.noun} now starts from ${styleName(part, pick3)}${keep && n ? ", with your changes kept" : ""}.`);
    }
  };
}
async function saveStyle(part) {
  const p = active();
  const nm = await ctx().Popup.show.input("Save as a style", `A name for these ${part.noun} choices. The style shows in Start from another style, on any theme.`, `${p.name} ${part.noun}`);
  if (!nm) return;
  const s = store(), id = Date.now().toString(36);
  s[part.stylesKey] = { ...s[part.stylesKey] || {}, [id]: { name: String(nm).trim().slice(0, 40), preset: part.snapshot(p) } };
  part.setFrom(p, "my:" + id);
  commit();
  syncPanel();
  toastr.success(`Saved as "${s[part.stylesKey][id].name}". Start any theme's ${part.noun} from it with Start from another style.`);
}
function bindParts() {
  const body = $("#lrt-body");
  body.on("click", "[data-seg] button[data-v]", function() {
    const path = this.closest("[data-seg]").dataset.seg, v = this.dataset.v;
    const p = active();
    if (path === "chat.avatar") {
      if (["portrait", "panel", "letter"].includes(v) && isFamily("avatar", pieceOf(p, "avatar"))) {
        setFrame(p, "");
        toastr.info("Frame from a style taken off: it only draws its own picture.");
      }
      p.chat.avatar = v === "picture" && p.chat.avatar === "own" && isFamily("avatar", pieceOf(p, "avatar")) ? "own" : v;
    } else {
      const keys = path.split("."), last2 = keys.pop(), o = keys.reduce((o2, k) => o2[k] ??= {}, p);
      o[last2] = typeof o[last2] === "number" && v !== "" && Number.isFinite(Number(v)) ? Number(v) : v;
    }
    partChanged(path);
  });
  body.on("change", "#lrt-avframe", function() {
    setFrame(active(), this.value);
    partChanged("$frame");
  });
  const partAt = (el2) => PARTS[el2.closest("[data-part]")?.dataset.part];
  body.on("click", ".lrt-pf-switch", function() {
    const pt = partAt(this);
    if (pt) openSwitch(pt);
  });
  body.on("click", ".lrt-pf-save", function() {
    const pt = partAt(this);
    if (pt) saveStyle(pt);
  });
  body.on("click", ".lrt-pf-reset", async function() {
    const part = partAt(this), p = active();
    const n = part?.changed(p).length;
    if (!n) return;
    if (!await ctx().Popup.show.confirm(`Reset the ${part.noun}`, `Put the ${n} ${part.noun} row${n === 1 ? "" : "s"} you changed back to ${esc2(styleName(part, part.fromOf(p)))}'s?`)) return;
    part.startFrom(p, part.fromOf(p), false);
    commit();
    syncPanel();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && $id2("lrt-avsw") && !$id2("lrt-avsw").hidden) {
      e.stopPropagation();
      $id2("lrt-avsw").hidden = true;
    }
  }, true);
}
function styleChosen(p, look, keep = true) {
  p.look = look;
  for (const part of Object.values(PARTS)) {
    const to = part === PARTS.box ? starterBox(look) : look;
    if (part.fromOf(p) !== to || !keep) part.startFrom(p, to, keep);
    part.settle(p, "");
  }
}

// ../ygg/src/panel/panel.js
var panelReady = false;
var built2 = false;
var afterSync = null;
function setBuilt(fn) {
  built2 = true;
  afterSync = fn;
}
var isBuilt = () => built2;
function setPanelReady() {
  panelReady = true;
  snapPhoneShared();
}
function themeColour(k) {
  const el2 = document.querySelector(k === "head" ? "#chat .mes .ch_name .name_text" : "#chat .mes .mes_text");
  if (!el2) return null;
  const c = getComputedStyle(el2).color, m = c.match(/-?\d*\.?\d+/g);
  if (!m || m.length < 3) return null;
  const k255 = c.startsWith("color(") ? 255 : 1;
  return "#" + m.slice(0, 3).map((n) => Math.max(0, Math.min(255, Math.round(+n * k255))).toString(16).padStart(2, "0")).join("");
}
function syncPanel() {
  if (!panelReady) return;
  syncDrawer();
  if (!built2) return;
  const s = store(), p = active();
  const lay = layout();
  $("#lrt-w-mode").val(lay.widthMode);
  $("#lrt-w-pct").val(lay.pct);
  $("#lrt-w-pct-v").text(lay.pct + "%");
  $("#lrt-w-px").val(lay.px);
  $("#lrt-menu-mode, .lrt-menu-mode-copy").val(menuMode());
  $("#lrt-rail-opts").toggle(menuMode() === "rail");
  $("#lrt-btn-opts").toggle(menuMode() === "button");
  $("#lrt-btn-pos").val(lay.btnPos || "tr");
  $("#lrt-w-pct-row").toggle(lay.widthMode === "pct");
  $("#lrt-w-px-row").toggle(lay.widthMode === "px");
  $("#lrt-rail-side").val(lay.railSide);
  $("#lrt-rail-show").val(lay.railShow);
  $("#lrt-rail-key").val(lay.railKey);
  $("#lrt-chat-pos").val(lay.chatPos);
  $("#lrt-portrait-on").prop("checked", !!lay.portrait);
  $("#lrt-panel-style").val(lay.panelStyle || "side");
  $("#lrt-centre-opts").toggle(lay.panelStyle === "centre");
  for (const k of ["avatarW", "avatarSize", "textSize", "lineH", "paperA", "gap", "scrimDim", "scrimBlur", "panelAlpha"]) {
    $(`[data-lay="${k}"]`).val(lay[k]);
    $(`[data-lay-v="${k}"]`).text(layLabel(k, lay[k]));
  }
  const phoneId = s.phoneTheme && s.profiles[s.phoneTheme] ? s.phoneTheme : s.active;
  const phoneP = s.profiles[phoneId];
  const lib = palettes();
  const ppSel = $("#lrt-phone-palette");
  fillPieceSelect(ppSel, lib, phoneP?.phonePalette || "", false, "");
  ppSel.find('option[value=""]').remove();
  ppSel.prepend(new Option(`The theme's own colours`, "")).val(lib[phoneP?.phonePalette] ? phoneP.phonePalette : "");
  $("#lrt-phone-palette-for").text(phoneP?.name || "");
  const onPhonePal = isPhone() && !!lib[active().phonePalette];
  $("#lrt-phone-col-note").prop("hidden", !onPhonePal);
  if (onPhonePal) $("#lrt-phone-col-name").text(lib[active().phonePalette].name);
  const look = p.look || "asgard";
  $("#lrt-body").attr("data-look", isModern(look) ? "modern" : "asgard");
  $("#lrt-body").attr("data-parch", !isModern(look) || Object.values(partsOf(active())).includes("asgard") ? "yes" : "no");
  $("#lrt-tidy").prop("checked", s.tidyMenus !== false);
  for (const box of document.querySelectorAll("#lrt-body .lrt-colors[data-colors]")) {
    if (box.dataset.look !== look) {
      box.innerHTML = colorRowsHtml(look, box.dataset.colors);
      box.dataset.look = look;
    }
  }
  const rawHex = (c) => /^#[0-9a-f]{6}$/i.test(p.colors[c] || "") ? p.colors[c] : DEFAULT_PROFILES.gilded.colors[c] || "#808080";
  const profileHex = (c) => c === "text" ? readable(rawHex("text"), [rawHex("bg"), rawHex("stripe")]) : rawHex(c);
  const extra = ["accent2", "warm", "stripe", "hint"].filter((k) => !colorFieldsFor(look).some(([f]) => f === k)).map((k) => [k]);
  for (const [k] of [...colorFieldsFor(look), ...extra, ...COLOR_FIELDS.filter(([key2]) => SEAL_COLOR_KEYS.includes(key2))]) {
    const auto = AUTO_COLOR_KEYS.includes(k) && !p.colors[k];
    const v = auto ? "" : p.colors[k];
    $(`[data-colortext="${k}"]`).val(v).attr("placeholder", { hint: "Automatic", paper: "Same as Background", head: "theme default", chatText: "theme default", userText: "same as the character's", userQuote: "same as the character's", userEm: "same as the character's", userEdge: "the style's own" }[k] ?? null);
    const twin = { userText: "chatText", userQuote: "quote", userEm: "em" }[k];
    const shown2 = !auto ? v : k === "hint" ? helperColor(p, profileHex) : k === "paper" ? rawHex("bg") : twin ? p.colors[twin] && /^#|^rgb/.test(p.colors[twin]) ? p.colors[twin] : themeColour(twin) || rawHex(twin === "chatText" ? "text" : twin) : k === "userEdge" ? rawHex("stripe") : themeColour(k) || rawHex("text");
    const hex3 = /^#[0-9a-f]{6}$/i.test(shown2) ? shown2 : "#" + parseHex(shown2).map((n2) => n2.toString(16).padStart(2, "0")).join("");
    $(`[data-color="${k}"]`).val(hex3);
  }
  $("#lrt-stripeA").val(p.colors.stripeA ?? 0.7);
  $("#lrt-stripeA-v").text(Number(p.colors.stripeA ?? 0.7).toFixed(2));
  for (const [k] of URL_FIELDS) $(`[data-url="${k}"]`).val(p.urls[k] || "");
  $("#lrt-hidebg").prop("checked", !!p.urls.hideStBg);
  $("#lrt-ornate").prop("checked", p.ornate !== false);
  $("#lrt-bars").prop("checked", p.bars === true);
  const sl = p.seals;
  $("#lrt-seals-show").prop("checked", sl.show !== false);
  $("#lrt-seal-opts").toggle(sl.show !== false);
  for (const key2 of ["position", "size", "gap", "charIcon", "userIcon", "charLetter", "userLetter", "charFa", "userFa"]) $(`[data-seal="${key2}"]`).val(sl[key2]);
  $("#lrt-seal-size-v").text(sl.size + "px");
  $("#lrt-letter-char").toggle(sl.charIcon === "letter");
  $("#lrt-letter-user").toggle(sl.userIcon === "letter");
  for (const who of ["char", "user"]) {
    $(`#lrt-fa-${who}`).toggle(sl[who + "Icon"] === "fa");
    $(`[data-fa-preview="${who}"]`).attr("class", "lrt-fa-preview " + faClasses(sl[who + "Fa"] || "dragon"));
  }
  const n = p.names;
  $("#lrt-name-italic").prop("checked", !!n.italic);
  for (const k of ["font", "size", "weight", "case", "spacing", "charColor", "userColor"]) $(`[data-name="${k}"]`).val(n[k] ?? "");
  $('[data-name-v="size"]').text(Number(n.size).toFixed(2) + "em");
  $('[data-name-v="spacing"]').text(Number(n.spacing).toFixed(2) + "em");
  for (const k of ["charColor", "userColor"]) {
    const v = n[k];
    $(`[data-name-color="${k}"]`).val(/^#[0-9a-f]{6}$/i.test(v || "") ? v : "#888888");
  }
  $("#lrt-body [data-p]").each(function() {
    const v = getPath2(p, this.dataset.p);
    if (this.type === "checkbox") this.checked = !!v;
    else this.value = v ?? "";
  });
  $("#lrt-body [data-p-v]").each(function() {
    this.textContent = pLabel(this.dataset.pV, getPath2(p, this.dataset.pV));
  });
  $("#lrt-body [data-p-color]").each(function() {
    const v = getPath2(p, this.dataset.pColor);
    this.value = /^#[0-9a-f]{6}$/i.test(v || "") ? v : "#888888";
  });
  $("#lrt-body [data-g]").each(function() {
    const v = getPath2(ui(), this.dataset.g);
    if (this.type === "checkbox") this.checked = !!v;
    else this.value = v ?? "";
  });
  $("#lrt-body [data-gseg]").each(function() {
    const v = String(getPath2(ui(), this.dataset.gseg) ?? "");
    for (const b of this.querySelectorAll("button[data-v]")) {
      const on2 = b.dataset.v === v;
      b.classList.toggle("is-active", on2);
      b.setAttribute("aria-checked", String(on2));
    }
  });
  syncCorners(p);
  syncSides(p);
  syncIconPicker(p);
  syncSwaps();
  queueRailIcons();
  syncShortcuts();
  syncLoreHide();
  syncPieceSelects(p);
  syncMotion();
  $("#lrt-body [data-draw]").each(function() {
    const sets2 = DRAW_PRESETS[this.dataset.draw] || {};
    this.value = Object.keys(sets2).find((k) => Object.entries(sets2[k]).every(([path, v]) => getPath2(ui(), path) === v)) || "";
  });
  syncFonts(p);
  refreshConditions();
  syncParts();
  syncNums();
  renderSpeakerRows();
  renderLetterRows();
  $("#lrt-pin-push").prop("checked", lay.pinPush !== false);
  $("#lrt-sections").prop("checked", lay.sections !== false);
  $("#lrt-varlines").val(p.vars);
  $("#lrt-css").val(p.css);
  afterSync?.();
}
function syncDrawer() {
  const s = store();
  syncPieces();
  checkConflicts();
  $("#lrt-enabled").prop("checked", s.enabled);
  const sel2 = $("#lrt-profile").empty();
  const shown2 = effectiveId();
  for (const [id, pr] of Object.entries(s.profiles)) sel2.append(new Option(pr.name, id, false, id === shown2));
  $(".lrt-q-theme").each(function() {
    const q = $(this).empty();
    for (const [id, pr] of Object.entries(s.profiles)) q.append(new Option(pr.name, id, false, id === shown2));
    q.val(shown2);
  });
  {
    const pc = s.profiles[s.active]?.name || "", ph = s.phoneTheme && s.profiles[s.phoneTheme] ? s.profiles[s.phoneTheme].name : "";
    $(".lrt-q-device").text(isPhone() ? ph ? `This phone shows "${ph}"; the computer keeps "${pc}". Picking a theme here changes the phone's only.` : `This phone shows the computer's theme. Picking another here gives the phone its own; the computer keeps "${pc}".` : ph ? `Phones show "${ph}"; picking a theme here changes the computer's only.` : "Phones show this theme too, unless you pick one for them.");
  }
  $(".lrt-q-phonetheme").each(function() {
    const psel = $(this).empty().append(new Option("Same as the computer", "", false, !s.phoneTheme));
    for (const [id, pr] of Object.entries(s.profiles)) psel.append(new Option(pr.name, id, false, id === s.phoneTheme));
    psel.val(s.phoneTheme && s.profiles[s.phoneTheme] ? s.phoneTheme : "");
  });
  syncWhich();
  $("#lrt-phone-note").prop("hidden", shown2 === s.active).text(shown2 === s.active ? "" : "This phone shows its own theme; the list and every setting work on it.");
  $(".lrt-q-look").val(active().look || "asgard");
  $(".lrt-start-name").text(active().name || "");
  syncSaved();
  syncLock();
}
var WHY_TEXT = {
  chat: () => "pinned to this chat",
  who: (k) => `pinned to ${k.group ? "this group" : `"${k.name || "this character"}"`}`,
  phone: () => "this phone's own theme",
  auto: (sh) => `automatic: ${sh.slot === "dark" ? "dark" : "light"} for now`,
  chosen: () => "the theme you chose"
};
function syncWhich() {
  const s = store(), k = pinKeys(), sh = showing(), pins = s.ui.pins, a = s.ui.auto;
  const fill = (sel2, cur2, none) => {
    sel2.innerHTML = "";
    sel2.append(new Option(none, "", false, !cur2));
    for (const [id, pr] of Object.entries(s.profiles)) sel2.append(new Option(pr.name, id, false, id === cur2));
    sel2.value = cur2 && s.profiles[cur2] ? cur2 : "";
  };
  const chat = document.getElementById("lrt-pin-chat"), who = document.getElementById("lrt-pin-who");
  if (chat) {
    fill(chat, pins.chats[k.chat], k.chat ? "Not pinned" : "No chat open");
    chat.disabled = !k.chat;
  }
  if (who) {
    fill(who, pins.who[k.who], k.who ? "Not pinned" : "No character open");
    who.disabled = !k.who;
  }
  $(".lrt-pin-who-lbl").html(k.group ? '<i class="fa-solid fa-users"></i> This group' : `<i class="fa-solid fa-user"></i> ${k.name ? esc2(k.name) : "This character"}`);
  $('.lrt-auto[data-auto="mode"]').val(a.mode);
  $(".lrt-auto-theme").each(function() {
    fill(this, a[this.dataset.auto], "Choose a theme");
  });
  $(".lrt-auto-at").each(function() {
    this.value = a[this.dataset.auto] || "";
    this.hidden = a.mode !== "time";
  });
  $(".lrt-auto-more").prop("hidden", a.mode === "off");
  const name2 = s.profiles[sh.id]?.name || "";
  $(".lrt-q-why").text(`Showing "${name2}": ${WHY_TEXT[sh.why](sh.why === "auto" ? sh : k)}.` + (sh.why === "chat" || sh.why === "who" ? " Picking a theme in the list changes the pin." : sh.why === "auto" ? ` Picking a theme in the list changes the ${sh.slot} one.` : ""));
}
function bindWhich() {
  $(document).on("change", ".lrt-pin", function() {
    const s = store(), k = pinKeys(), map3 = this.dataset.pin === "chat" ? s.ui.pins.chats : s.ui.pins.who, key2 = this.dataset.pin === "chat" ? k.chat : k.who;
    if (!key2) return;
    if (this.value) map3[key2] = this.value;
    else delete map3[key2];
    commit();
    syncPanel();
  });
  $(document).on("change", ".lrt-auto", function() {
    const a = store().ui.auto;
    a[this.dataset.auto] = this.value;
    if (this.dataset.auto === "mode" && this.value !== "off") {
      const cur2 = effectiveId();
      a.light ||= cur2;
      a.dark ||= cur2;
    }
    commit();
    syncPanel();
  });
}
function syncPieceSelects(p) {
  $("#lrt-body select[data-pc]").each(function() {
    const pc = this.dataset.pc;
    this.innerHTML = pieceOptions(pc, p).map(([id, label2, need, blocked]) => `<option value="${esc2(id)}"${need ? ' class="lrt-opt-needs"' : ""}${blocked ? " disabled" : ""}>${esc2(label2 + (need ? ` · ${need}` : ""))}</option>`).join("");
    this.value = p.pieces?.[pc] || "look";
  });
  const own = recipe(p.look, "hr");
  $('#lrt-body select[data-p="breaks.style"] option[value="look"]').text(own ? `Theme default: ${optionLabel("hr", own)}` : "Theme default");
}
var iconListFor = "";
function syncIconPicker(p) {
  const list2 = document.getElementById("lrt-icon-names");
  if (!list2) return;
  const set2 = p.swc?.aSet || "fa";
  if (iconListFor !== set2) {
    iconListFor = set2;
    const fill = (names) => {
      if (iconListFor === set2) list2.innerHTML = names.map((n) => `<option value="${n}">`).join("");
    };
    if (set2 === "fa") fill(faNames());
    else setNames(set2).then(fill);
  }
  $("#lrt-body [data-icon-prev]").each(function() {
    const name2 = iconName(getPath2(p, this.dataset.iconPrev));
    const miss = name2 && (set2 === "fa" ? !faContent(name2) : setLoaded(set2) && !setIcon(set2, name2));
    this.title = miss ? "Not in this set: the style's own arrow is kept" : "";
    if (miss) {
      this.className = "lrt-icon-prev lrt-icon-miss";
      this.textContent = "?";
      this.style.removeProperty("-webkit-mask");
      this.style.removeProperty("mask");
      this.style.removeProperty("background");
      return;
    }
    this.textContent = "";
    if (set2 === "fa") {
      this.className = `lrt-icon-prev ${faStyle(name2)} fa-${name2}`;
      this.style.removeProperty("-webkit-mask");
      this.style.removeProperty("mask");
      this.style.removeProperty("background");
    } else {
      this.className = "lrt-icon-prev lrt-icon-prev-set";
      const u = setIcon(set2, name2);
      this.style.setProperty("-webkit-mask", u ? `${u} center / contain no-repeat` : "none");
      this.style.setProperty("mask", u ? `${u} center / contain no-repeat` : "none");
      this.style.setProperty("background", u ? "currentColor" : "transparent");
    }
  });
}
window.addEventListener("lrt-icons-ready", () => {
  try {
    syncIconPicker(active());
    syncSwaps();
    syncRailIcons();
    syncShortcuts();
  } catch {
  }
});
var NOT_ICON2 = /* @__PURE__ */ new Set(["fa-solid", "fa-regular", "fa-brands", "fa-fw", "fa-xs", "fa-sm", "fa-lg", "fa-xl", "fa-2xl", "fa-1x", "fa-2x", "fa-3x", "fa-spin", "fa-beat", "fa-fade", "fa-flip", "fa-shake", "fa-bounce", "fa-rotate-90", "fa-rotate-180", "fa-rotate-270", "fa-flip-horizontal", "fa-flip-vertical", "fa-stack", "fa-inverse"]);
var iconOf3 = (el2) => [...el2.classList].find((c) => c.startsWith("fa-") && !NOT_ICON2.has(c))?.slice(3) || "";
function drawPreview(el2, set2, raw) {
  if (!el2) return true;
  const name2 = iconName(raw);
  el2.textContent = "";
  el2.title = "";
  for (const k of ["-webkit-mask", "mask", "background"]) el2.style.removeProperty(k);
  if (!name2) {
    el2.className = "lrt-icon-prev";
    return true;
  }
  if (set2 === "fa" || !set2) {
    if (!faContent(name2)) {
      el2.className = "lrt-icon-prev lrt-icon-miss";
      el2.textContent = "?";
      el2.title = "No Font Awesome icon by this name";
      return false;
    }
    el2.className = `lrt-icon-prev ${faStyle(name2)} fa-${name2}`;
    return true;
  }
  const u = setIcon(set2, name2);
  if (!u) {
    el2.className = "lrt-icon-prev" + (setLoaded(set2) ? " lrt-icon-miss" : "");
    if (setLoaded(set2)) {
      el2.textContent = "?";
      el2.title = "Not in this set";
    }
    return false;
  }
  el2.className = "lrt-icon-prev lrt-icon-prev-set";
  el2.style.setProperty("-webkit-mask", `${u} center / contain no-repeat`);
  el2.style.setProperty("mask", `${u} center / contain no-repeat`);
  el2.style.setProperty("background", "currentColor");
  return true;
}
var swapNamesFor = "";
function syncSwaps() {
  const list2 = document.getElementById("lrt-isw-list");
  if (!list2) return;
  const swaps = ui().icons?.swaps || [];
  const label2 = (id) => (ICON_SET_CHOICES.find(([v]) => v === id) || ["", "Font Awesome"])[1];
  list2.innerHTML = swaps.length ? swaps.map((w, i) => `<div class="lrt-isw-row"><code>${esc2(w.from)}</code><i class="fa-solid fa-arrow-right lrt-isw-to"></i><i class="lrt-icon-prev" data-isw-prev="${i}"></i><span class="lrt-isw-what">${esc2(w.name)} <small>${esc2(label2(w.set))}</small></span><button type="button" class="menu_button lrt-isw-del" data-isw-del="${i}" title="Remove this swap"><i class="fa-solid fa-xmark"></i></button></div>`).join("") : '<p class="lrt-note lrt-isw-none">No icons swapped yet.</p>';
  swaps.forEach((w, i) => drawPreview(list2.querySelector(`[data-isw-prev="${i}"]`), w.set, w.name));
  const picks = document.getElementById("lrt-isw-picks");
  if (picks) {
    const groups = [["Top bar", "#top-settings-holder .drawer-icon, #top-settings-holder .drawer-toggle > i"], ["Typing box", "#leftSendForm i, #rightSendForm i, #options_button, #extensionsMenuButton"], ["Message buttons", "#chat .mes:last-child .mes_button, #chat .mes:last-child .mes_edit, #chat .mes:last-child .swipe_left, #chat .mes:last-child .swipe_right"]];
    const seen = /* @__PURE__ */ new Set();
    const html = groups.map(([g, sel2]) => {
      const names = [...document.querySelectorAll(sel2)].map(iconOf3).filter((n) => n && !seen.has(n) && seen.add(n));
      return names.length ? `<div class="lrt-isw-group"><span>${g}</span>${names.map((n) => `<button type="button" class="lrt-isw-pick" data-isw-pick="${n}" title="${n}"><i class="fa-solid fa-${n}"></i></button>`).join("")}</div>` : "";
    }).join("");
    if (picks.dataset.html !== html) {
      picks.dataset.html = html;
      picks.innerHTML = html;
    }
    const dl = document.getElementById("lrt-isw-from-names");
    if (dl && !dl.childElementCount) dl.innerHTML = faNames().map((n) => `<option value="${n}">`).join("");
  }
  const set2 = $("#lrt-isw-set").val() || "fa";
  if (swapNamesFor !== set2) {
    swapNamesFor = set2;
    const fill = (names) => {
      const dl = document.getElementById("lrt-isw-to-names");
      if (dl && swapNamesFor === set2) dl.innerHTML = names.map((n) => `<option value="${n}">`).join("");
    };
    if (set2 === "fa") fill(faNames());
    else setNames(set2).then(fill);
  }
  drawPreview(document.getElementById("lrt-isw-from-prev"), "fa", $("#lrt-isw-from").val());
  drawPreview(document.getElementById("lrt-isw-to-prev"), set2, $("#lrt-isw-to").val());
}
var ricKeys = "";
var ricDatalist = (set2) => {
  const id = `lrt-ric-names-${set2}`;
  if (!document.getElementById(id)) {
    const dl = document.createElement("datalist");
    dl.id = id;
    document.getElementById("lrt-ric-list")?.after(dl);
    const fill = (names) => {
      dl.innerHTML = names.map((n) => `<option value="${n}">`).join("");
    };
    if (set2 === "fa") fill(faNames());
    else setNames(set2).then(fill);
  }
  return id;
};
function syncLoreHide() {
  const box = document.getElementById("lrt-lorehide");
  if (!box) return;
  const hidden4 = new Set(ui().lore?.loreHide || []);
  const used = [];
  for (const m of ctx().chat || []) for (const x of m?.extra?.lore_used || []) if (x?.world && !used.includes(x.world)) used.push(x.world);
  let all2 = [];
  try {
    all2 = ctx().getWorldInfoNames?.() || [];
  } catch {
  }
  const names = [.../* @__PURE__ */ new Set([...used, ...hidden4, ...[...all2].sort((a, b) => a.localeCompare(b))])];
  const html = names.length ? names.map((n) => `<button type="button" class="lrt-lorehide-b${hidden4.has(n) ? " is-hidden" : ""}${used.includes(n) ? " is-used" : ""}" data-lorehide="${esc2(n)}" aria-pressed="${hidden4.has(n)}" title="${hidden4.has(n) ? "Hidden: click to show its chips" : "Click to hide its chips"}">${esc2(n)}</button>`).join("") : '<span class="lrt-note">No lorebooks yet.</span>';
  if (box.dataset.html !== html) {
    box.dataset.html = html;
    box.innerHTML = html;
  }
}
var ricTimer = 0;
function queueRailIcons() {
  clearTimeout(ricTimer);
  ricTimer = setTimeout(syncRailIcons, 250);
}
function syncRailIcons() {
  const box = document.getElementById("lrt-ric-list");
  if (!box) return;
  const map3 = ui().icons?.rail || {};
  const btns = [{ key: MARK, label: "Emblem at the top of the rail", fa: "" }, ...railButtons()];
  const keys = btns.map((b) => b.key).join("|");
  if (ricKeys !== keys || !box.childElementCount) {
    ricKeys = keys;
    box.innerHTML = btns.length ? btns.map((b) => {
      const w = map3[b.key] || {}, set2 = w.set || "fa";
      return `<div class="lrt-ric-row" data-ric="${esc2(b.key)}">
              <span class="lrt-ric-now" data-ric-now></span>
              <span class="lrt-ric-label" title="${esc2(b.key)}">${esc2(b.label || b.key)}</span>
              <select class="text_pole lrt-ric-set">${ICON_SET_CHOICES.map(([v, l]) => `<option value="${v}"${v === set2 ? " selected" : ""}>${l}</option>`).join("")}</select>
              <input type="text" class="text_pole lrt-ric-name" value="${esc2(w.name || "")}" placeholder="${esc2(b.fa || "icon name")}" list="${ricDatalist(set2)}" spellcheck="false" autocomplete="off">
              <i class="lrt-icon-prev" data-ric-prev></i>
              ${iconBrowse()}
              <button type="button" class="menu_button lrt-ric-clear" title="Back to its own icon"${w.name ? "" : " disabled"}><i class="fa-solid fa-xmark"></i></button>
            </div>`;
    }).join("") : '<p class="lrt-note">The rail has no buttons to show yet.</p>';
  }
  for (const b of btns) {
    const row = box.querySelector(`[data-ric="${CSS.escape(b.key)}"]`);
    if (!row) continue;
    const w = map3[b.key] || {};
    const now = row.querySelector("[data-ric-now]");
    if (b.key === MARK) {
      const i = document.createElement("i");
      i.className = "lrt-ric-emblem";
      i.textContent = map3[MARK]?.name ? "" : emblemNow();
      now.replaceChildren(i);
    } else {
      const f = !w.name && followOf(b.key);
      if (f?.url) {
        const i = document.createElement("i");
        i.className = "lrt-icon-prev lrt-icon-prev-set";
        for (const k of ["-webkit-mask", "mask"]) i.style.setProperty(k, `${f.url} center / contain no-repeat`);
        i.style.setProperty("background", "currentColor");
        now.replaceChildren(i);
      } else {
        const clone = (b.picture ? b.toggle : b.icon).cloneNode(true);
        clone.removeAttribute("id");
        clone.classList.remove("openIcon");
        delete clone.dataset.lrtRailfollow;
        now.replaceChildren(clone);
      }
    }
    const name2 = row.querySelector(".lrt-ric-name");
    if (document.activeElement !== name2) name2.value = w.name || "";
    drawPreview(row.querySelector("[data-ric-prev]"), row.querySelector(".lrt-ric-set").value, name2.value);
    row.querySelector(".lrt-ric-clear").disabled = !w.name;
  }
}
var scTargets = "";
var scEdit = -1;
function syncShortcuts() {
  const list2 = document.getElementById("lrt-sc-list");
  if (!list2) return;
  const items = ui().shortcuts || [];
  if (scEdit >= items.length) scEdit = -1;
  list2.innerHTML = items.length ? items.map((sc, i) => `<div class="lrt-isw-row${i === scEdit ? " is-editing" : ""}"><span class="lrt-sc-ic">${iconHtml(sc.set, sc.name, sc.fa || "puzzle-piece")}</span><span class="lrt-isw-what">${esc2(sc.label)} <small>${sc.kind === "settings" ? "opens its settings in a window" : sc.kind === "ygg" ? "opens the Customize window" : sc.kind === "go" ? "opens it directly" : "wand menu entry"}${sc.name ? ` · ${esc2(sc.name)}` : ""}</small></span><button type="button" class="menu_button lrt-isw-del" data-sc-edit="${i}" title="${i === scEdit ? "Editing this button (below)" : "Change what it opens or its icon"}" aria-pressed="${i === scEdit}"><i class="fa-solid fa-pen"></i></button>${i ? `<button type="button" class="menu_button lrt-isw-del" data-sc-up="${i}" title="Move up"><i class="fa-solid fa-arrow-up"></i></button>` : ""}<button type="button" class="menu_button lrt-isw-del" data-sc-del="${i}" title="Remove this button"><i class="fa-solid fa-xmark"></i></button></div>`).join("") : '<p class="lrt-note lrt-isw-none">No extension buttons yet.</p>';
  const sel2 = document.getElementById("lrt-sc-target");
  const t = shortcutTargets();
  const ed = items[scEdit];
  if (ed && !t.some((x) => x.kind === ed.kind && x.label === ed.label)) t.push({ kind: ed.kind, label: ed.label, fa: ed.fa || "", gone: true });
  const sig4 = JSON.stringify(t);
  if (sel2 && sig4 !== scTargets) {
    scTargets = sig4;
    const keep = sel2.value;
    const og = (label2, kind) => {
      const rows = t.filter((x) => x.kind === kind);
      return rows.length ? `<optgroup label="${label2}">${rows.map((x) => `<option value="${kind}|${esc2(x.label)}" data-fa="${esc2(x.fa)}">${esc2(x.label)}${x.gone ? " (not found now)" : ""}</option>`).join("")}</optgroup>` : "";
    };
    sel2.innerHTML = og("Yggdrasil", "ygg") + og("Open directly", "go") + og("Wand menu", "wand") + og("Extension settings", "settings") || '<option value="">No extensions found</option>';
    if (keep) sel2.value = keep;
  }
  const add2 = document.getElementById("lrt-sc-add"), cancel = document.getElementById("lrt-sc-cancel");
  if (add2) add2.innerHTML = ed ? '<i class="fa-solid fa-check"></i> Save changes' : '<i class="fa-solid fa-plus"></i> Add button';
  if (cancel) cancel.hidden = !ed;
  const setSel = document.getElementById("lrt-sc-set"), fs = followSet();
  if (setSel && !ed && !setSel.dataset.touched && fs && setSel.value !== fs && !$("#lrt-sc-name").val()) setSel.value = fs;
  const set2 = $("#lrt-sc-set").val() || "fa";
  const fa = sel2?.selectedOptions[0]?.dataset.fa || "puzzle-piece";
  const nameEl = document.getElementById("lrt-sc-name");
  if (nameEl) {
    nameEl.placeholder = fa;
    nameEl.setAttribute("list", ricDatalist(set2));
  }
  drawPreview(document.getElementById("lrt-sc-prev"), set2, $("#lrt-sc-name").val() || (set2 === "fa" ? fa : ""));
}
function saveShortcuts(items) {
  ui().shortcuts = items;
  commit();
  syncShortcuts();
}
function endScEdit() {
  scEdit = -1;
  $("#lrt-sc-name").val("");
}
function setRailIcon(key2, set2, name2) {
  const rail = { ...ui().icons?.rail || {} };
  const n = iconName(name2);
  if (n) rail[key2] = { set: set2, name: n };
  else delete rail[key2];
  ui().icons = { ...ui().icons || {}, rail };
  commit();
}
function saveSwaps(list2) {
  ui().icons = { ...ui().icons || {}, swaps: list2 };
  commit();
  syncSwaps();
}
function syncSides(p) {
  $("#lrt-body [data-sides]").each(function() {
    const o = getPath2(p, this.dataset.sides) || {};
    $(this).find("[data-sd-mode]").each(function() {
      this.classList.toggle("is-active", this.dataset.sdMode === (o.mode || "own"));
      this.setAttribute("aria-checked", String(this.classList.contains("is-active")));
    });
    $(this).find("[data-sd]").each(function() {
      if (document.activeElement !== this) this.value = o[this.dataset.sd] ?? 0;
    });
    $(this).find("[data-sd-link]").prop("checked", o.link !== false);
  });
}
function syncCorners(p) {
  $("#lrt-body [data-corners]").each(function() {
    const o = getPath2(p, this.dataset.corners) || {};
    $(this).find("[data-cn-mode]").each(function() {
      this.classList.toggle("is-active", this.dataset.cnMode === (o.mode || "look"));
      this.setAttribute("aria-checked", String(this.classList.contains("is-active")));
    });
    $(this).find("[data-cn]").each(function() {
      if (document.activeElement !== this) this.value = o[this.dataset.cn] ?? 0;
    });
    $(this).find("[data-cn-link]").prop("checked", o.link !== false);
  });
}
function syncMotion() {
  const u = ui();
  $("#lrt-body [data-mo]").each(function() {
    const [key2, kind, sec] = this.dataset.mo.split(".");
    const m = u[key2] || {};
    const forced = kind === "move" && (m.level === "still" || m.level === "reduced" && ["scene", "text", "names", "interface"].includes(sec));
    this.checked = !forced && m[kind]?.[sec] !== false;
    this.disabled = forced;
    this.closest(".lrt-mo-cell")?.classList.toggle("is-off", forced);
  });
}
var conflictTimer = 0;
var queueConflicts = () => {
  clearTimeout(conflictTimer);
  conflictTimer = setTimeout(() => checkConflicts(), 400);
};
function commit() {
  forgetShowing();
  forgetUnsaved();
  guardLocks();
  guardPhoneShared();
  syncAllPicks(store());
  save();
  apply();
  queueConflicts();
  queueSyncSaved();
}
var phoneSnap = null;
function snapPhoneShared() {
  const s = store();
  phoneSnap = isPhone() && !(s.phoneTheme && s.profiles[s.phoneTheme]) && s.profiles[s.active] ? { id: s.active, p: structuredClone(s.profiles[s.active]) } : null;
}
function guardPhoneShared() {
  const s = store();
  if (!isPhone() || s.phoneTheme && s.profiles[s.phoneTheme]) {
    phoneSnap = null;
    return;
  }
  const id = s.active, p = s.profiles[id];
  if (!p || !phoneSnap || phoneSnap.id !== id) {
    snapPhoneShared();
    return;
  }
  if (sameTheme(p, phoneSnap.p)) return;
  const changed2 = structuredClone(p);
  for (const k of Object.keys(p)) delete p[k];
  Object.assign(p, structuredClone(phoneSnap.p));
  const nid = uid();
  changed2.name = `${String(p.name || "Theme").slice(0, 32)} (phone)`;
  changed2.builtin = false;
  changed2.locked = false;
  s.profiles[nid] = changed2;
  s.phoneTheme = nid;
  phoneSnap = null;
  setTimeout(syncPanel);
  toastr.success(`Made "${changed2.name}" for this phone, with your change. Your computer keeps "${p.name}".`);
}
var lockAsking = false;
var noPicks = (p) => {
  const { picks, ...rest } = p || {};
  return rest;
};
var sameTheme = (a, b) => JSON.stringify(noPicks(a)) === JSON.stringify(noPicks(b));
function guardLocks() {
  const s = store(), locks = s.locks ??= {};
  for (const [id, p] of Object.entries(s.profiles)) {
    if (!p.locked) continue;
    const l = locks[id] ??= { v: VERSION, p: structuredClone(p) };
    if (sameTheme(p, l.p)) continue;
    const changed2 = structuredClone(p), picks = p.picks;
    for (const k of Object.keys(p)) delete p[k];
    Object.assign(p, structuredClone(l.p));
    if (picks) p.picks = picks;
    if (id === effectiveId()) offerLockedCopy(id, changed2);
    else toastr.info(`"${p.name}" is locked, so it was left as it is.`);
  }
}
function offerLockedCopy(id, changed2) {
  setTimeout(syncPanel);
  if (lockAsking) return;
  lockAsking = true;
  setTimeout(async () => {
    try {
      const s = store(), name2 = s.profiles[id]?.name || "";
      const nm = await ctx().Popup.show.input(
        "This theme is locked",
        `"${esc2(name2)}" is locked, so the change was not made. To keep the change, give it a name for a new theme.`,
        `${name2} 2`
      );
      if (!nm) return;
      const nid = uid(), copy = changed2;
      copy.name = String(nm).trim().slice(0, 40);
      copy.builtin = false;
      copy.locked = false;
      s.profiles[nid] = copy;
      if (isPhone()) s.phoneTheme = nid;
      else s.active = nid;
      commit();
      syncPanel();
      toastr.success(`Made "${copy.name}" with your change. "${name2}" stays locked.`);
    } finally {
      lockAsking = false;
    }
  });
}
function toggleLock() {
  const s = store(), id = effectiveId(), p = active();
  if (p.locked) {
    p.locked = false;
    delete s.locks?.[id];
    toastr.info(`"${p.name}" is unlocked: changes are made to it again.`);
  } else {
    p.locked = true;
    (s.locks ??= {})[id] = { v: VERSION, p: structuredClone(p) };
    toastr.success(`"${p.name}" is locked. Changes to it will be offered as a new theme.`);
  }
  commit();
  syncPanel();
}
function syncLock() {
  const on2 = !!active()?.locked;
  $(".lrt-lock").toggleClass("is-on", on2).attr("title", on2 ? "Locked: changes are offered as a new theme. Click to unlock." : "Lock this theme: changes are then offered as a new theme").find("i").attr("class", "fa-solid " + (on2 ? "fa-lock" : "fa-lock-open"));
  $(".lrt-lock .lrt-lock-l").text(on2 ? "Unlock" : "Lock");
}
var when2 = (t) => {
  const d = new Date(t), today = (/* @__PURE__ */ new Date()).toDateString() === d.toDateString();
  return today ? d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : d.toLocaleDateString([], { day: "numeric", month: "short" }) + ", " + d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
};
function syncSaved() {
  const id = effectiveId(), sv = savedOf(id), dirty = isUnsaved(id);
  const box = $("#lrt-saved");
  if (!box.length) return;
  box.toggleClass("is-dirty", dirty || !sv);
  $("#lrt-saved-state").html(!sv ? '<i class="fa-solid fa-circle-exclamation"></i> Not saved yet' : dirty ? '<i class="fa-solid fa-circle-exclamation"></i> Unsaved changes' : `<i class="fa-solid fa-circle-check"></i> Saved · ${esc2(when2(sv.at))}`);
  $("#lrt-save").toggleClass("disabled", !!sv && !dirty);
  $("#lrt-revert").toggle(!!sv && dirty);
  $(".lrt-q-save").toggleClass("disabled", !!sv && !dirty);
  $(".lrt-q-revert").toggleClass("disabled", !sv || !dirty);
  $(".lrt-q-state").html(!sv ? '<i class="fa-solid fa-circle-exclamation"></i> Not saved yet' : dirty ? '<i class="fa-solid fa-circle-exclamation"></i> Unsaved changes since ' + esc2(when2(sv.at)) : `<i class="fa-solid fa-circle-check"></i> Saved · ${esc2(when2(sv.at))}`).toggleClass("is-dirty", !sv || dirty);
  $("#lrt-profile option, .lrt-q-theme option").each(function() {
    const name2 = store().profiles[this.value]?.name ?? this.textContent;
    this.textContent = (store().profiles[this.value]?.locked ? "🔒 " : "") + name2 + (isUnsaved(this.value) ? " •" : "");
  });
}
var savedTimer = 0;
var queueSyncSaved = () => {
  clearTimeout(savedTimer);
  savedTimer = setTimeout(syncSaved, 200);
};
var getPath2 = (obj, path) => path.split(".").reduce((o, k) => o == null ? void 0 : o[k], obj);
function setPath(obj, path, v) {
  const keys = path.split("."), last2 = keys.pop();
  const o = keys.reduce((acc, k) => acc[k] ??= {}, obj);
  o[last2] = v;
}
var P_UNITS = {
  "breaks.width": "%",
  "breaks.thick": "px",
  "breaks.space": "",
  "breaks.size": "em",
  "chat.echoW": "%",
  "chat.echoH": "px",
  "chat.echoMW": "%",
  "chat.echoMH": "px",
  "chat.whisperW": "%",
  "chat.rippleW": "px",
  "chat.portraitW": "px",
  "chat.rippleMW": "px",
  "chat.vnHeight": "%",
  "chat.letter": "em",
  "chat.paraTop": "em",
  "chat.paraBottom": "em",
  "chat.userNameSize": "em",
  "chat.detailsDur": "s",
  "chat.ctxThick": "px",
  "meta.size": "em",
  "glass.bgBlur": "px",
  "glass.bgOpacity": "%",
  "glass.chatBlur": "px",
  "glass.chatBlurMobile": "px",
  // 3.39: the avatar
  "chat.avRadius": "px",
  "chat.avPx": "px",
  "av.thick": "px",
  "av.gap": "px",
  "av.innerThick": "px",
  "av.innerIn": "px",
  "av.ring2Thick": "px",
  "av.ring2Gap": "px",
  "av.glowSize": "px",
  "av.alpha": "%",
  "av.innerAlpha": "%",
  "av.ring2Alpha": "%",
  "av.glowAlpha": "%",
  "chat.divAlpha": "%",
  "chat.divThick": "px",
  "chat.divLen": "%",
  "box.pad": "px",
  "box.padY": "px",
  "box.avPadX": "px",
  "box.avPadY": "px",
  "box.thick": "px",
  "box.innerThick": "px",
  "box.innerIn": "px",
  "box.shadowSize": "px",
  "box.alpha": "%",
  "box.innerAlpha": "%",
  "box.shadowAlpha": "%",
  "names.glowSize": "px",
  "names.ulThick": "px",
  "names.glowAlpha": "%",
  "names.ulAlpha": "%",
  // 3.42: the typing box
  "bar.fillAlpha": "%",
  "bar.edgeThick": "px",
  "bar.edgeAlpha": "%",
  "bar.shadowSize": "px",
  "bar.shadowAlpha": "%",
  "ctl.thick": "px",
  "onbox.ornSize": "px",
  "onbox.ornInset": "px",
  "onbox.ornAlpha": "%",
  "onbox.tabPad": "px",
  "onbox.shapeDepth": "px",
  "onbox.shapeWidth": "px",
  "chat.avZoom": "%",
  "chat.avTilt": "°",
  "meta.pad": "px",
  "pcard.width": "px",
  "pcard.fade": "%",
  "pcard.loreMax": "",
  "colors.stripeA": "",
  "breaks.dWidth": "%",
  "breaks.dSpace": "em",
  "think.dSize": "em",
  "comp.dRadius": "px",
  "box.dThick": "px",
  "swc.size": "px",
  "swc.aSize": "px",
  "swc.gap": "px",
  "pan.fillAlpha": "%",
  "pan.blurSize": "px",
  "pan.thick": "px",
  "pan.alpha": "%",
  "pan.shadowSize": "px",
  "pan.shadowAlpha": "%",
  "comp.fillAlpha": "%",
  "comp.blurSize": "px",
  "comp.thick": "px",
  "comp.alpha": "%",
  "comp.radius": "px",
  "comp.shadowSize": "px",
  "comp.shadowAlpha": "%"
};
function pLabel(path, v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return "";
  if (path === "chat.userNameSize" && !n) return "same";
  if (["box.padY", "box.avPadX", "box.avPadY"].includes(path) && n < 0) return "same";
  if (/^fonts\.\w+Spacing$/.test(path)) return n ? +n.toFixed(2) + "em" : "own";
  return String(+n.toFixed(2)) + (P_UNITS[path] ?? "");
}
var anyWspSet = () => {
  const w = ui().wsp || {};
  return ["ext", "user", "presets", "conn", "fmt", "persona", "wi", "chars", "bg"].some((k) => ((["st", "wide", "ws"].includes(w.per?.[k]) ? w.per[k] : w.look) || "st") !== "st");
};
var VIRTUAL = {
  $av: (p) => avatarLook(p),
  $avd: (p) => isFamily("avatar", pieceOf(p, "avatar")) ? "fam" : "ygg",
  $nmd: (p) => isFamily("names", pieceOf(p, "names")) ? "fam" : "ygg",
  // 3.76: a brought-in scene-break drawing, and which rows fit over it
  $hrdraw: (p) => PORT_LOOKS.includes(pieceOf(p, "hr")) ? "yes" : "no",
  $hrsize: (p) => PORT_LOOKS.includes(pieceOf(p, "hr")) && drawingTakesSize(pieceOf(p, "hr")) ? "yes" : "no",
  $hrown: (p) => p.breaks?.style !== "values" && drawingTakesSize(pieceOf(p, "hr")) ? "yes" : "no",
  // 3.85: a length for any break not drawn from the rows
  $hrcol: (p) => drawingTakesColour(pieceOf(p, "hr")) ? "yes" : "no",
  $compdraw: (p) => isFamily("composer", pieceOf(p, "composer")) && p.iface?.composer !== "values" ? "yes" : "no",
  $thkdraw: (p) => isFamily("thinking", pieceOf(p, "thinking")) && p.chat?.thinking !== "values" ? "yes" : "no",
  $boxd: (p) => p.chat?.mesBorder !== "look" || !isFamily("layout", pieceOf(p, "layout")) ? "no" : LINE_DESIGNS.includes(pieceOf(p, "layout")) || !PORT_LOOKS.includes(p.look) ? "line" : pieceOf(p, "layout") === "mosaic" ? "tile" : "plain",
  // 3.79
  $boxed: (p) => ["card", "bubble", "vn"].includes(messageLook(p)) ? "yes" : "no",
  $box: (p) => ["card", "bubble", "vn"].includes(messageLook(p)) || isFamily("layout", pieceOf(p, "layout")) ? "yes" : "no",
  $avn: (p) => avatarLook(p) === "none" ? "no" : "yes",
  // 3.33
  $avpx: (p) => Number(p.chat?.avPx) >= 16 ? "on" : "off",
  // 3.19
  $lay: (p) => isFamily("layout", pieceOf(p, "layout")) ? "fam" : "ygg",
  // 3.17
  $stripe: (p) => p.chat?.stripe === "on" || p.chat?.stripe === true ? "on" : "off",
  $lore: (p) => p.pcard?.loreShow ? "on" : "off",
  // 3.85.1: per theme
  $wsp: () => anyWspSet() ? "on" : "off",
  $band: () => ui().band?.on ? "on" : "off",
  // 3.78: the world band   // 3.77: any panel in the Wide or Workspace look   // 3.74: Lore used, the same for every theme
  $icons: () => ["lucide", "tabler", "phosphor", "phosphor-bold", "phosphor-duotone", "phosphor-fill"].includes(ui().icons?.set) ? "on" : "off",
  // 3.15: global, not the theme's
  $pics: (p) => avatarLook(p) === "portrait" && !!p.chat?.portraitArt || ["top", "echo", "whisper", "watermark"].includes(p.chat?.art) ? "yes" : "no"
};
function refreshConditions() {
  const p = active();
  $("#lrt-body [data-when]").each(function() {
    const [path, list2] = this.dataset.when.split("=");
    const v = VIRTUAL[path] ? VIRTUAL[path](p) : getPath2(p, path);
    this.hidden = !list2.split(",").includes(String(v));
  });
  $("#lrt-body [data-off]").each(function() {
    this.classList.toggle("is-off", !getPath2(p, this.dataset.off));
  });
}
function renderSpeakerRows() {
  const box = document.getElementById("lrt-spk-rows");
  if (!box) return;
  const mine = store().speakerColors || {};
  const rows = chatSpeakers();
  box.innerHTML = rows.length ? rows.map((r) => {
    const own = mine[r.key];
    return `<div class="lrt-spk-row" data-spk="${esc2(r.key)}">
            <span class="lrt-spk-dot" style="background:${esc2(own || r.auto)}"></span>
            <span class="lrt-spk-name">${esc2(r.name)}</span>
            <input type="color" value="${esc2(own || r.auto)}" title="Choose a colour">
            <div class="menu_button menu_button_icon fa-solid fa-rotate-left${own ? "" : " is-hidden"}" title="Back to the avatar's colour"></div>
          </div>`;
  }).join("") : '<p class="lrt-note">Open a chat to see its speakers here.</p>';
}
function renderLetterRows() {
  const box = document.getElementById("lrt-letter-rows");
  if (!box) return;
  const mine = store().letters || {};
  const seen = /* @__PURE__ */ new Map();
  for (const mes of document.querySelectorAll("#chat > .mes")) {
    if (mes.getAttribute("is_system") === "true") continue;
    const key2 = speakerKey(mes);
    if (!seen.has(key2)) seen.set(key2, { key: key2, name: (mes.querySelector(".name_text")?.textContent || mes.getAttribute("ch_name") || key2).trim(), auto: letterFor(mes) });
  }
  box.innerHTML = seen.size ? [...seen.values()].map((r) => `<div class="lrt-spk-row lrt-letter-row" data-letter="${esc2(r.key)}">
            <span class="lrt-spk-name">${esc2(r.name)}</span>
            <input type="text" class="text_pole" maxlength="2" value="${esc2(mine[r.key] || "")}" placeholder="${esc2(r.auto)}" title="Leave empty for the first letter of the name">
          </div>`).join("") : '<p class="lrt-note">Open a chat to see its speakers here.</p>';
}
function refreshAll() {
  remigrate();
  save();
  apply();
  syncPanel();
}
function syncNums() {
  for (const n of document.querySelectorAll("#lrt-body .lrt-range .lrt-num")) {
    const box = n.closest(".lrt-range"), r = box.querySelector('input[type="range"]'), out = box.querySelector("output");
    if (!n.hasAttribute("data-p") && n !== document.activeElement && r) n.value = r.value;
    const u = box.querySelector(".lrt-unit");
    if (u) u.textContent = (out?.textContent || "").replace(/^-?[\d.]+\s*/, "").replace(/^(same|own)$/, "");
  }
}
function layLabel(k, v) {
  v = Number(v);
  return k === "avatarW" || k === "avatarSize" || k === "gap" || k === "scrimBlur" ? v + "px" : k === "lineH" ? v.toFixed(2) : v + "%";
}
function syncFonts(p) {
  const body = document.getElementById("lrt-body");
  if (!body) return;
  syncFontPickers(body);
  const pairs = [
    ['[data-p="fonts.headWeight"]', p.urls.headingFont],
    ['[data-p="fonts.chatWeight"]', p.urls.chatFont],
    ['[data-p="fonts.uiWeight"]', p.urls.uiFont],
    ['[data-name="weight"]', p.names?.font]
  ];
  for (const [sel2, fam2] of pairs) {
    const font = findFont(fam2);
    body.querySelectorAll(`select${sel2} option`).forEach((o) => {
      const missing = !!(font && o.value && !font.weights.includes(Number(o.value)));
      o.disabled = missing;
      o.textContent = o.textContent.replace(/ \(not in this font\)$/, "") + (missing ? " (not in this font)" : "");
    });
  }
}
var uid = () => "p" + Math.random().toString(36).slice(2, 8);
var palettes = () => ({ ...BUILTIN_PALETTES, ...store().palettes });
var fontSets = () => ({ ...BUILTIN_FONT_SETS, ...store().fontSets });
var sameColours = (a, b) => Object.keys(b).every((k) => k === "stripeA" || String(a[k] || "").toLowerCase() === String(b[k] || "").toLowerCase());
function paletteState(p) {
  const pal2 = palettes()[p.palette];
  return { pal: pal2, edited: !!pal2 && !sameColours(p.colors, completePalette(pal2.colors)) };
}
function fontSetState(p) {
  const set2 = fontSets()[p.fontSet];
  return { set: set2, edited: !!set2 && FONT_SET_KEYS.some((k) => String(p.urls[k] || "") !== String(set2[k] || "")) };
}
function fillPieceSelect(sel2, lib, current3, edited, ownLabel) {
  sel2.empty();
  const built5 = /* @__PURE__ */ new Map();
  for (const [id, v] of Object.entries(lib)) if (v.builtin) {
    const k = v.group || "Ready-made";
    if (!built5.has(k)) built5.set(k, []);
    built5.get(k).push([id, v]);
  }
  const groups = [...built5, ["Yours", Object.entries(lib).filter(([, v]) => !v.builtin)]];
  for (const [label2, rows] of groups) {
    if (!rows.length) continue;
    const g = $("<optgroup>").attr("label", label2);
    for (const [id, v] of rows) g.append(new Option(v.name + (id === current3 && edited ? " (changed)" : ""), id, false, id === current3));
    sel2.append(g);
  }
  if (!lib[current3]) sel2.prepend(new Option(ownLabel, "", false, true));
}
function syncPieces() {
  const p = active();
  const ps = paletteState(p), fs = fontSetState(p);
  $(".lrt-q-palette").each(function() {
    fillPieceSelect($(this), palettes(), p.palette, ps.edited, "This theme's own colours");
  });
  $(".lrt-q-fontset").each(function() {
    fillPieceSelect($(this), fontSets(), p.fontSet, fs.edited, "This theme's own fonts");
  });
  $("#lrt-palette-del").toggle(!!store().palettes[p.palette]);
  $("#lrt-fontset-del").toggle(!!store().fontSets[p.fontSet]);
}
var styleLabel2 = (look) => FINISHES.find(([id]) => id === look)?.[1] || look;
var styleTheme = (look) => DEFAULT_PROFILES[isModern(look) ? look : "gilded"] || Object.values(DEFAULT_PROFILES).find((t) => t.look === look);
async function applyStyle(look) {
  const p = active(), c = ctx(), name2 = esc2(p.name), sty = esc2(styleLabel2(look));
  const html = `<h3>Apply ${sty} to ${name2}?</h3>
      <p>Styles are built in and never change; this changes the theme <b>${name2}</b>.</p>
      <p><b>Keep my changes:</b> every part starts from ${sty}; the rows you changed stay, and so do your palette and fonts.</p>
      <p><b>Replace everything:</b> ${name2} takes all of ${sty}'s choices, its palette and fonts too, as the style was made.</p>
      <p class="lrt-note">To keep ${name2} as it is, choose <b>Save as new theme</b> afterwards: the new choices become a theme of their own and ${name2} goes back to how it was saved.</p>`;
  const r = await c.callGenericPopup(html, c.POPUP_TYPE.TEXT, "", { okButton: "Keep my changes", cancelButton: "Cancel", customButtons: [{ text: "Replace everything", result: 2, classes: ["lrt-pop-replace"] }], wide: false });
  if (r !== 1 && r !== 2) return false;
  if (r === 2) {
    const base = styleTheme(look);
    if (!base) return false;
    const keepName = p.name;
    for (const k of Object.keys(p)) delete p[k];
    Object.assign(p, structuredClone(base), { name: keepName, builtin: false });
    remigrate();
    if (STARTER_BOX[look]) startFrom(p, STARTER_BOX[look], false);
  } else styleChosen(p, look, true);
  commit();
  syncPanel();
  toastr.success(r === 2 ? `${p.name} now has all of ${styleLabel2(look)}'s choices.` : `${p.name} now starts from ${styleLabel2(look)}, with your changes kept.`);
  return true;
}
async function saveAsNewTheme() {
  const s = store(), from = effectiveId(), p = active();
  const nm = await ctx().Popup.show.input("Save as new theme", `A name for the new theme. ${savedOf(from) ? `"${esc2(p.name)}" goes back to how it was saved.` : `"${esc2(p.name)}" was never saved, so it keeps these changes too.`}`, `${p.name} 2`);
  if (!nm) return;
  const id = uid(), copy = structuredClone(p);
  copy.name = String(nm).trim().slice(0, 40);
  copy.builtin = false;
  copy.locked = false;
  s.profiles[id] = copy;
  if (savedOf(from)) revertTheme(from);
  if (isPhone()) s.phoneTheme = id;
  else s.active = id;
  remigrate();
  await saveTheme(id);
  commit();
  syncPanel();
  syncSaved();
  toastr.success(`Saved as "${copy.name}".`);
}
async function newTheme(look) {
  const s = store(), c = ctx(), p = active();
  const pick3 = { look: typeof look === "string" && look ? look : p.look, name: "" };
  const opts2 = FINISHES.map(([id2, name3]) => `<option value="${esc2(id2)}"${id2 === pick3.look ? " selected" : ""}>${esc2(name3)}</option>`).join("");
  const html = `<h3>New theme</h3>
      <p>A theme of your own, starting with every choice of a style. The style itself never changes.</p>
      <div class="lrt-newt" style="display:grid;grid-template-columns:auto 1fr;gap:.5em .8em;align-items:center;text-align:left">
        <label for="lrt-newt-look">Style</label><select id="lrt-newt-look" class="text_pole lrt-newt-look">${opts2}</select>
        <label for="lrt-newt-name">Name</label><input id="lrt-newt-name" class="text_pole lrt-newt-name" maxlength="40" placeholder="The style's name">
      </div>`;
  $(document).on("change.lrtnewt", ".lrt-newt-look", function() {
    pick3.look = this.value;
  }).on("input.lrtnewt", ".lrt-newt-name", function() {
    pick3.name = this.value;
  });
  let r;
  try {
    r = await c.callGenericPopup(html, c.POPUP_TYPE.TEXT, "", { okButton: "Make theme", cancelButton: "Cancel", wide: false });
  } finally {
    $(document).off(".lrtnewt");
  }
  if (r !== 1) return;
  const base = styleTheme(pick3.look);
  if (!base) return;
  const names = new Set(Object.values(s.profiles).map((t2) => t2.name));
  let name2 = String(pick3.name).trim().slice(0, 40) || styleLabel2(pick3.look);
  for (let n = 2; names.has(name2); n++) name2 = `${(String(pick3.name).trim() || styleLabel2(pick3.look)).slice(0, 36)} ${n}`;
  const id = uid(), t = structuredClone(base);
  Object.assign(t, { name: name2, builtin: false, locked: false });
  for (const k of ["avPx", "avPxPhone"]) if (Number(p.chat?.[k])) {
    t.chat ??= {};
    t.chat[k] = p.chat[k];
  }
  s.profiles[id] = t;
  if (isPhone()) s.phoneTheme = id;
  else s.active = id;
  remigrate();
  if (STARTER_BOX[pick3.look]) startFrom(t, STARTER_BOX[pick3.look], false);
  await saveTheme(id);
  commit();
  syncPanel();
  syncSaved();
  toastr.success(`"${name2}" made from ${styleLabel2(pick3.look)}.`);
}
function bindDrawer() {
  $(document).on("change", ".lrt-q-look", async function() {
    const look = this.value, p = active();
    $(this).val(p.look);
    if (look === p.look) return;
    await applyStyle(look);
  });
  $(document).on("click", ".lrt-saveas", () => saveAsNewTheme());
  $(document).on("click", ".lrt-newtheme", () => newTheme());
  $(document).on("change", ".lrt-q-palette", async function() {
    const pal2 = palettes()[this.value];
    if (!pal2) return;
    const p = active(), was = p.palette, ps = paletteState(p);
    const own = !ps.pal || ps.edited;
    if (own && !Object.values(store().palettes).some((mp) => sameColours(p.colors, completePalette(mp.colors)))) {
      const pick3 = this.value;
      $(this).val(was);
      const ok = await ctx().Popup.show.confirm("Replace your colours?", `"${esc2(pal2.name)}" replaces this theme's colours, including the ones you changed (like dialogue); Paper, Headings and Chat text are kept. To keep yours, use <b>Save palette</b> first.${savedOf(effectiveId()) ? " Your saved version of the theme is kept: Revert brings it back." : ""}`);
      if (!ok) return;
      $(this).val(pick3);
    }
    const kept = Object.fromEntries(["paper", "head", "chatText", "userText", "userQuote", "userEm"].filter((k) => p.colors?.[k] && !pal2.colors?.[k]).map((k) => [k, p.colors[k]]));
    p.colors = { ...completePalette(structuredClone(pal2.colors)), ...kept };
    p.palette = this.value;
    commit();
    syncPanel();
  });
  $(document).on("change", ".lrt-q-fontset", function() {
    const set2 = fontSets()[this.value];
    if (!set2) return;
    const p = active();
    if (p.names && !p.names.font && p.urls?.headingFont) p.names.font = p.urls.headingFont;
    for (const k of FONT_SET_KEYS) p.urls[k] = set2[k] || "";
    p.fontSet = this.value;
    commit();
    syncPanel();
  });
  $("#lrt-enabled").on("change", function() {
    store().enabled = this.checked;
    commit();
  });
  $("#lrt-profile").on("change", function() {
    const s = store();
    const sh = showing(), k = pinKeys();
    if (sh.why === "chat") s.ui.pins.chats[k.chat] = this.value;
    else if (sh.why === "who") s.ui.pins.who[k.who] = this.value;
    else if (sh.why === "auto") s.ui.auto[sh.slot] = this.value;
    else if (isPhone()) s.phoneTheme = this.value === s.active ? "" : this.value;
    else s.active = this.value;
    commit();
    syncPanel();
  });
  $(document).on("change", ".lrt-q-theme", function() {
    $("#lrt-profile").val(this.value).trigger("change");
  });
  $(document).on("click", ".lrt-q-save", () => $("#lrt-save").trigger("click"));
  $(document).on("click", ".lrt-q-revert", function() {
    if (!this.classList.contains("disabled")) $("#lrt-revert").trigger("click");
  });
  bindWhich();
  $(document).on("change", ".lrt-q-phonetheme", function() {
    store().phoneTheme = this.value;
    commit();
    syncPanel();
  });
  $("#lrt-more").on("click", function() {
    const t = $("#lrt-tools");
    t.prop("hidden", !t.prop("hidden"));
    this.setAttribute("aria-expanded", String(!t.prop("hidden")));
  });
  $("#lrt-drawer").on("input change", queueSyncSaved);
  $("#lrt-save").on("click", async () => {
    const id = effectiveId();
    if (savedOf(id) && !isUnsaved(id)) return;
    await saveTheme(id);
    syncSaved();
    toastr.success(`"${active().name}" saved.`);
  });
  $("#lrt-revert").on("click", async () => {
    const id = effectiveId(), sv = savedOf(id);
    if (!sv) return;
    if (!await ctx().Popup.show.confirm("Revert theme", `Undo the changes to "${esc2(active().name)}" since it was saved (${esc2(when2(sv.at))})?`)) return;
    revertTheme(id);
    remigrate();
    snapPhoneShared();
    commit();
    syncPanel();
  });
  $("#lrt-dup").on("click", () => {
    const s = store(), id = uid(), copy = structuredClone(active());
    copy.name = copy.name + " copy";
    copy.builtin = false;
    copy.locked = false;
    s.profiles[id] = copy;
    s.active = id;
    commit();
    syncPanel();
  });
  $(document).on("click", ".lrt-keepcopy", async () => {
    const s = store(), cur2 = active();
    const names = new Set(Object.values(s.profiles).map((t) => t.name));
    let name2 = `${String(cur2.name).slice(0, 34)} copy`;
    for (let n = 2; names.has(name2); n++) name2 = `${String(cur2.name).slice(0, 32)} copy ${n}`;
    const id = uid(), copy = structuredClone(cur2);
    Object.assign(copy, { name: name2, builtin: false, locked: false });
    s.profiles[id] = copy;
    await saveTheme(id);
    commit();
    syncPanel();
    toastr.success(`Kept a copy as "${name2}". You're still editing "${cur2.name}".`);
  });
  $("#lrt-rename").on("click", async () => {
    const name2 = await ctx().Popup.show.input("Rename theme", "New name", active().name);
    if (name2) {
      const s = store(), p = active();
      p.name = String(name2).trim().slice(0, 40);
      if (p.locked && s.locks?.[effectiveId()]) s.locks[effectiveId()].p.name = p.name;
      commit();
      syncPanel();
    }
  });
  $("#lrt-del").on("click", async () => {
    const s = store();
    if (Object.keys(s.profiles).length < 2) return toastr.info("Keep at least one theme (or switch the extension off).");
    const id = effectiveId();
    if (active().locked) return toastr.info(`"${active().name}" is locked. Unlock it first to delete it.`);
    const ok = await ctx().Popup.show.confirm("Delete theme", `Delete "${active().name}"?`);
    if (!ok) return;
    delete s.profiles[id];
    forgetTheme(id);
    if (!s.profiles[s.active]) s.active = Object.keys(s.profiles)[0];
    commit();
    syncPanel();
  });
  $("#lrt-export").on("click", () => {
    const blob = new Blob([JSON.stringify({ yggdrasilProfile: true, profile: active(), styles: stylesFor(store(), active()) }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Yggdrasil - ${active().name}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
  });
  $("#lrt-recipe").on("click", () => {
    const blob = new Blob([JSON.stringify(makeRecipe(active(), store()), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Yggdrasil recipe - ${active().name}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
  });
  $(document).on("click", ".lrt-lock", toggleLock);
  $("#lrt-import").on("click", () => $("#lrt-file").trigger("click"));
  $("#lrt-file").on("change", async function() {
    const f = this.files?.[0];
    this.value = "";
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (data?.[RECIPE_KIND]) {
        const s2 = store(), id2 = uid();
        s2.profiles[id2] = readRecipe(data, s2, DEFAULT_PROFILES.gilded);
        s2.active = id2;
        commit();
        syncPanel();
        toastr.success(`Recipe imported as a new theme: ${s2.profiles[id2].name}`);
        return;
      }
      if (!(data.yggdrasilProfile || data.asgardRailProfile) || !data.profile) throw new Error("not a Yggdrasil theme or recipe");
      const s = store(), id = uid();
      s.profiles[id] = { ...structuredClone(DEFAULT_PROFILES.gilded), ...data.profile, builtin: false, locked: false };
      adoptStyles(s, s.profiles[id], data.styles, id);
      s.active = id;
      remigrate();
      commit();
      syncPanel();
      toastr.success("Theme imported");
    } catch (err) {
      toastr.error("Could not import: " + err.message);
    }
  });
}
function bindWindow() {
  bindParts();
  $("#lrt-body").on("input change", ".lrt-num:not([data-p])", function(e) {
    const r = this.closest(".lrt-range")?.querySelector('input[type="range"]');
    if (!r || this.value === "" || !Number.isFinite(Number(this.value))) return;
    r.value = this.value;
    r.dispatchEvent(new Event(e.type, { bubbles: true }));
  });
  $("#lrt-body").on("input", '.lrt-range input[type="range"]', function() {
    const n = this.closest(".lrt-range")?.querySelector(".lrt-num");
    if (n && n !== document.activeElement) n.value = this.value;
  });
  $("#lrt-palette-save").on("click", async () => {
    const p = active();
    const name2 = await ctx().Popup.show.input("Save palette", "Name for this palette", `${p.name} colours`);
    if (!name2) return;
    const id = uid();
    store().palettes[id] = { name: String(name2).trim().slice(0, 40), colors: structuredClone(p.colors) };
    p.palette = id;
    commit();
    syncPanel();
    toastr.success("Palette saved. Pick it for any theme in the drawer or under Colours → Palette.");
  });
  $("#lrt-palette-del").on("click", async () => {
    const p = active(), mine = store().palettes;
    if (!mine[p.palette]) return;
    if (!await ctx().Popup.show.confirm("Delete palette", `Delete the palette "${mine[p.palette].name}"? Themes using it keep their colours.`)) return;
    const gone = p.palette;
    delete mine[gone];
    for (const t2 of Object.values(store().profiles)) if (t2.palette === gone) t2.palette = "";
    commit();
    syncPanel();
  });
  $("#lrt-fontset-save").on("click", async () => {
    const p = active();
    const name2 = await ctx().Popup.show.input("Save font set", "Name for this font set", `${p.name} fonts`);
    if (!name2) return;
    const id = uid();
    store().fontSets[id] = { name: String(name2).trim().slice(0, 40), ...Object.fromEntries(FONT_SET_KEYS.map((k) => [k, p.urls[k] || ""])) };
    p.fontSet = id;
    commit();
    syncPanel();
    toastr.success("Font set saved. Pick it for any theme in the drawer or under Fonts → Families.");
  });
  $("#lrt-fontset-del").on("click", async () => {
    const p = active(), mine = store().fontSets;
    if (!mine[p.fontSet]) return;
    if (!await ctx().Popup.show.confirm("Delete font set", `Delete the font set "${mine[p.fontSet].name}"? Themes using it keep their fonts.`)) return;
    const gone = p.fontSet;
    delete mine[gone];
    for (const t2 of Object.values(store().profiles)) if (t2.fontSet === gone) t2.fontSet = "";
    commit();
    syncPanel();
  });
  $("#lrt-body").on("input change", "[data-g]", function(e) {
    if (e.type === "input" && (this.type === "checkbox" || this.tagName === "SELECT")) return;
    let v = this.type === "checkbox" ? this.checked : this.value;
    if (this.dataset.g === "phone.qrRows" || this.type === "range") v = Number(v);
    setPath(ui(), this.dataset.g, v);
    if (this.type === "text" && e.type === "input") {
      clearTimeout(this._t);
      this._t = setTimeout(commit, 350);
      return;
    }
    commit();
    if (/Motion\.level$|^motion\.level$/.test(this.dataset.g)) syncMotion();
    if (this.dataset.g === "icons.set" || this.dataset.g === "lore.lore" || this.dataset.g.startsWith("wsp.") || this.dataset.g.startsWith("band.")) refreshConditions();
  });
  $("#lrt-body").on("click", "[data-gseg] button[data-v]", function() {
    const box = this.closest("[data-gseg]");
    setPath(ui(), box.dataset.gseg, this.dataset.v);
    commit();
    for (const b of box.querySelectorAll("button[data-v]")) {
      const on2 = b === this;
      b.classList.toggle("is-active", on2);
      b.setAttribute("aria-checked", String(on2));
    }
    if (box.dataset.gseg.startsWith("wsp.") || box.dataset.gseg.startsWith("band.")) refreshConditions();
  });
  $("#lrt-body").on("click", "#lrt-splash-try", () => playSplash());
  $("#lrt-tidy").on("change", function() {
    store().tidyMenus = this.checked;
    commit();
  });
  $("#lrt-body").on("input change", "#lrt-sc-target, #lrt-sc-set, #lrt-sc-name", () => syncShortcuts());
  $("#lrt-body").on("change", "#lrt-sc-set", function() {
    this.dataset.touched = "1";
  });
  $("#lrt-body").on("click", "[data-sc-del]", function() {
    const l = [...ui().shortcuts || []], i = Number(this.dataset.scDel);
    l.splice(i, 1);
    if (scEdit === i) endScEdit();
    else if (scEdit > i) scEdit--;
    saveShortcuts(l);
  });
  $("#lrt-body").on("click", "[data-sc-up]", function() {
    const l = [...ui().shortcuts || []], i = Number(this.dataset.scUp);
    [l[i - 1], l[i]] = [l[i], l[i - 1]];
    if (scEdit === i) scEdit--;
    else if (scEdit === i - 1) scEdit++;
    saveShortcuts(l);
  });
  $("#lrt-body").on("click", "[data-sc-edit]", function() {
    const i = Number(this.dataset.scEdit), sc = (ui().shortcuts || [])[i];
    if (!sc || scEdit === i) {
      endScEdit();
      syncShortcuts();
      return;
    }
    scEdit = i;
    syncShortcuts();
    const sel2 = document.getElementById("lrt-sc-target");
    if (sel2) sel2.value = `${sc.kind}|${sc.label}`;
    $("#lrt-sc-set").val(sc.name && sc.set ? sc.set : "fa");
    $("#lrt-sc-name").val(sc.name || "");
    syncShortcuts();
    document.getElementById("lrt-sc-target")?.closest(".lrt-item")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });
  $("#lrt-body").on("click", "#lrt-sc-cancel", () => {
    endScEdit();
    syncShortcuts();
  });
  $("#lrt-body").on("click", "#lrt-sc-add", () => {
    const opt = document.getElementById("lrt-sc-target")?.selectedOptions[0];
    if (!opt?.value) return toastr.info("Pick what the button opens.");
    const [kind, ...rest] = opt.value.split("|"), label2 = rest.join("|");
    const set2 = $("#lrt-sc-set").val() || "fa", name2 = iconName($("#lrt-sc-name").val());
    if (name2 && (set2 === "fa" ? !faContent(name2) : setLoaded(set2) && !setIcon(set2, name2))) return toastr.warning(`"${name2}" isn't in ${set2 === "fa" ? "Font Awesome" : "that set"}.`);
    const l = [...ui().shortcuts || []];
    if (l[scEdit]) {
      const old = l[scEdit], same8 = old.kind === kind && old.label === label2;
      l[scEdit] = { ...old, kind, label: label2, fa: same8 ? old.fa || opt.dataset.fa || "" : opt.dataset.fa || "", set: name2 ? set2 : "fa", name: name2 };
      endScEdit();
      saveShortcuts(l);
    } else saveShortcuts([...l, { kind, label: label2, fa: opt.dataset.fa || "", set: name2 ? set2 : "fa", name: name2 }]);
    $("#lrt-sc-name").val("");
    syncShortcuts();
  });
  $("#lrt-body").on("change", ".lrt-ric-set", function() {
    const row = this.closest("[data-ric]"), name2 = row.querySelector(".lrt-ric-name");
    name2.setAttribute("list", ricDatalist(this.value));
    drawPreview(row.querySelector("[data-ric-prev]"), this.value, name2.value);
    if (iconName(name2.value)) setRailIcon(row.dataset.ric, this.value, name2.value);
  });
  $("#lrt-body").on("input", ".lrt-ric-name", function() {
    const row = this.closest("[data-ric]"), set2 = row.querySelector(".lrt-ric-set").value;
    drawPreview(row.querySelector("[data-ric-prev]"), set2, this.value);
    const n = iconName(this.value), ok = set2 === "fa" ? !!faContent(n) : !setLoaded(set2) || !!setIcon(set2, n);
    if (ok || !n) setRailIcon(row.dataset.ric, set2, this.value);
  });
  $("#lrt-body").on("click", "[data-lorehide]", function() {
    const lo = ui().lore ??= {}, n = this.dataset.lorehide;
    const set2 = new Set(Array.isArray(lo.loreHide) ? lo.loreHide : []);
    set2.has(n) ? set2.delete(n) : set2.add(n);
    lo.loreHide = [...set2];
    commit();
    syncLoreHide();
  });
  $("#lrt-body").on("click", ".lrt-ric-clear", function() {
    const row = this.closest("[data-ric]");
    setRailIcon(row.dataset.ric, "fa", "");
    row.querySelector(".lrt-ric-name").value = "";
    syncRailIcons();
  });
  $("#lrt-body").on("input change", "#lrt-isw-from, #lrt-isw-to, #lrt-isw-set", () => syncSwaps());
  $("#lrt-body").on("click", "[data-isw-pick]", function() {
    $("#lrt-isw-from").val(this.dataset.iswPick);
    syncSwaps();
    $("#lrt-isw-to").trigger("focus");
  });
  $("#lrt-body").on("click", "[data-isw-del]", function() {
    const l = [...ui().icons?.swaps || []];
    l.splice(Number(this.dataset.iswDel), 1);
    saveSwaps(l);
  });
  $("#lrt-body").on("click", "#lrt-isw-add", () => {
    const from = iconName($("#lrt-isw-from").val()), name2 = iconName($("#lrt-isw-to").val()), set2 = $("#lrt-isw-set").val() || "fa";
    if (!from || !name2) {
      toastr.info("Type the icon to replace and the icon to use.");
      return;
    }
    if (set2 === "fa" ? !faContent(name2) : setLoaded(set2) && !setIcon(set2, name2)) {
      toastr.warning(`"${name2}" isn't in ${set2 === "fa" ? "Font Awesome" : "that set"}.`);
      return;
    }
    const l = (ui().icons?.swaps || []).filter((w) => iconName(w.from) !== from);
    saveSwaps([...l, { from, set: set2, name: name2 }]);
    $("#lrt-isw-from, #lrt-isw-to").val("");
    syncSwaps();
  });
  $("#lrt-body").on("change", "select[data-pc]", function() {
    const p = active(), pc = this.dataset.pc;
    p.pieces ??= {};
    p.pieces[pc] = this.value;
    const changed2 = meetNeeds(pc, this.value === "look" ? recipe(p.look, pc) : this.value, p);
    if (changed2) toastr.info(changed2);
    commit();
    syncPanel();
  });
  $("#lrt-body").on("change", "[data-mo]", function() {
    const [key2, kind, sec] = this.dataset.mo.split(".");
    const m = ui()[key2];
    m[kind] ??= {};
    if (this.checked) delete m[kind][sec];
    else m[kind][sec] = false;
    commit();
  });
  bindFontPickers(document.getElementById("lrt-body"));
  bindIconPickers(document.getElementById("lrt-body"));
  $("#lrt-body").on("change", '[data-name="font"]', () => setTimeout(() => syncFonts(active())));
  $("#lrt-sheet-reset").on("click", () => {
    layout().sheetW = {};
    document.querySelectorAll("#top-settings-holder .drawer-content").forEach((d) => d.style.removeProperty("--lrt-sheet-w"));
    commit();
    updateGrip();
    toastr.info("Every panel is back to its default width.");
  });
  const sideObj = (el2) => {
    const path = el2.closest("[data-sides]").dataset.sides;
    let o = getPath2(active(), path);
    if (!o) {
      o = {};
      setPath(active(), path, o);
    }
    return o;
  };
  $("#lrt-body").on("click", "[data-sd-mode]", function() {
    const o = sideObj(this);
    if (this.dataset.sdMode === "set" && this.closest("[data-sides]").dataset.sides === "box.padSides" && !["t", "r", "b", "l"].some((k) => Number(o[k]) > 0)) {
      const x = Number(active().box?.pad) || 0, y = Math.round(x * 0.75);
      Object.assign(o, { t: y, r: x, b: y, l: x, link: x === y });
    }
    o.mode = this.dataset.sdMode;
    syncSides(active());
    refreshConditions();
    commit();
  });
  let sdT;
  $("#lrt-body").on("input", "[data-sd]", function() {
    const o = sideObj(this), max = Number(this.closest("[data-sides]").dataset.sdMax) || 40, n = Math.max(0, Math.min(max, Math.round(Number(this.value) || 0)));
    const keys = o.link !== false ? ["t", "r", "b", "l"] : [this.dataset.sd];
    for (const k of keys) o[k] = n;
    $(this.closest("[data-sides]")).find("[data-sd]").each(function() {
      if (this !== document.activeElement) this.value = o[this.dataset.sd] ?? 0;
    });
    clearTimeout(sdT);
    sdT = setTimeout(commit, 120);
  });
  $("#lrt-body").on("change", "[data-sd-link]", function() {
    const o = sideObj(this);
    o.link = this.checked;
    if (o.link) {
      const n = Number(o.t) || 0;
      o.r = o.b = o.l = n;
    }
    syncSides(active());
    commit();
  });
  const cornerObj = (el2) => {
    const path = el2.closest("[data-corners]").dataset.corners;
    let o = getPath2(active(), path);
    if (!o) {
      o = {};
      setPath(active(), path, o);
    }
    return o;
  };
  $("#lrt-body").on("click", "[data-cn-mode]", function() {
    cornerObj(this).mode = this.dataset.cnMode;
    syncCorners(active());
    refreshConditions();
    commit();
  });
  let cnT;
  $("#lrt-body").on("input", "[data-cn]", function() {
    const o = cornerObj(this), n = Math.max(0, Math.min(200, Math.round(Number(this.value) || 0)));
    const keys = o.link !== false ? ["tl", "tr", "br", "bl"] : [this.dataset.cn];
    for (const k of keys) o[k] = n;
    const path = this.closest("[data-corners]").dataset.corners;
    $(`#lrt-body [data-corners="${path}"] [data-cn]`).each(function() {
      if (this !== document.activeElement) this.value = o[this.dataset.cn] ?? 0;
    });
    clearTimeout(cnT);
    cnT = setTimeout(commit, 120);
  });
  $("#lrt-body").on("change", "[data-cn-link]", function() {
    const o = cornerObj(this);
    o.link = this.checked;
    if (o.link) {
      const n = Number(o.tl) || 0;
      o.tr = o.br = o.bl = n;
    }
    syncCorners(active());
    commit();
  });
  let pT;
  $("#lrt-body").on("input change", "[data-p]", function(e) {
    if (e.type === "input" && (this.type === "checkbox" || this.tagName === "SELECT")) return;
    const path = this.dataset.p;
    let v = this.type === "checkbox" ? this.checked : this.value;
    if (this.type === "number" && (v === "" || !Number.isFinite(Number(v)))) return;
    if (this.type === "range" || this.type === "number") v = Number(v);
    if (this.classList.contains("lrt-hex")) {
      v = String(v).trim();
      if (v && !okColor(v)) return;
      if (/^#[0-9a-f]{6}$/i.test(v)) $(`[data-p-color="${path}"]`).val(v);
    }
    setPath(active(), path, v);
    $(`[data-p-v="${path}"]`).text(pLabel(path, v));
    if (/^swc\.a(Set|Left|Right)$/.test(path)) syncIconPicker(active());
    if (this.type === "range" || this.type === "number") $(`#lrt-body [data-p="${path}"]`).not(this).val(v);
    partSettle(path);
    if (path === "chat.avatar" && ["portrait", "panel", "letter"].includes(v) && isFamily("avatar", pieceOf(active(), "avatar"))) {
      active().pieces = { ...active().pieces || {}, avatar: "ygg" };
      toastr.info("Avatar design switched to Yggdrasil's own: a style's design only draws its own picture.");
      syncPanel();
    }
    if (["chat.style", "chat.avatar", "chat.art"].includes(path)) syncPieces();
    $("#lrt-body").attr("data-parch", !isModern(active().look || "asgard") || Object.values(partsOf(active())).includes("asgard") ? "yes" : "no");
    if (path === "chat.avatar") renderLetterRows();
    refreshConditions();
    if (path === "speakers.user") renderSpeakerRows();
    if (this.type === "text" && e.type === "input") {
      clearTimeout(pT);
      pT = setTimeout(commit, 350);
      return;
    }
    if (e.type === "change" && this.type === "range") return;
    commit();
  });
  $("#lrt-body").on("input", "[data-p-color]", function() {
    const path = this.dataset.pColor;
    setPath(active(), path, this.value);
    $(`[data-p="${path}"]`).val(this.value);
    commit();
  });
  $("#lrt-body").on("click", "[data-p-clear]", function() {
    setPath(active(), this.dataset.pClear, "");
    commit();
    syncPanel();
  });
  $("#lrt-body").on("click", ".lrt-glyph", function() {
    setPath(active(), this.dataset.glyphFor || "breaks.glyph", this.dataset.glyph);
    commit();
    syncPanel();
  });
  $("#lrt-body").on("input", ".lrt-letter-row input", function() {
    const key2 = this.closest(".lrt-letter-row").dataset.letter, v = this.value.trim().slice(0, 2);
    if (v) store().letters[key2] = v;
    else delete store().letters[key2];
    save();
    scheduleArt();
  });
  $("#lrt-body").on("input", '.lrt-spk-row input[type="color"]', function() {
    const key2 = this.closest(".lrt-spk-row").dataset.spk;
    store().speakerColors[key2] = this.value;
    $(this).siblings(".lrt-spk-dot").css("background", this.value);
    $(this).siblings(".menu_button").removeClass("is-hidden");
    save();
    schedulePaint();
  });
  $("#lrt-body").on("click", ".lrt-spk-row .menu_button", function() {
    delete store().speakerColors[this.closest(".lrt-spk-row").dataset.spk];
    save();
    schedulePaint();
    setTimeout(renderSpeakerRows, 60);
  });
  onSpeakersMeasured(renderSpeakerRows);
  {
    let lt = 0;
    const chat = document.getElementById("chat");
    if (chat) new MutationObserver(() => {
      if (avatarLook(active()) !== "letter") return;
      clearTimeout(lt);
      lt = setTimeout(renderLetterRows, 400);
    }).observe(chat, { childList: true });
  }
  $("#lrt-pin-push").on("change", function() {
    layout().pinPush = this.checked;
    save();
    updateGrip();
  });
  $("#lrt-sections").on("change", function() {
    layout().sections = this.checked;
    save();
    updateSections();
  });
  $("#lrt-name-italic").on("change", function() {
    active().names.italic = this.checked;
    commit();
    syncParts();
  });
  let nameT;
  $("#lrt-body").on("input change", "[data-name]", function(e) {
    const k = this.dataset.name, n = active().names;
    let v = this.value;
    if (k === "size" || k === "spacing") {
      v = Number(v);
      $(`[data-name-v="${k}"]`).text(v.toFixed(2) + "em");
    }
    if (k === "charColor" || k === "userColor") {
      v = v.trim();
      if (e.type === "change" && v && !okColor(v)) {
        toastr.warning("Use a hex colour like #e3a93c, or leave it empty.");
        this.value = n[k] || "";
        return;
      }
      if (v && !okColor(v)) return;
    }
    n[k] = v;
    if (this.type === "text" && e.type === "input") {
      clearTimeout(nameT);
      nameT = setTimeout(() => {
        commit();
        syncParts();
      }, 350);
      return;
    }
    commit();
    syncParts();
  });
  $("#lrt-body").on("input", "[data-name-color]", function() {
    const k = this.dataset.nameColor;
    active().names[k] = this.value;
    $(`[data-name="${k}"]`).val(this.value);
    commit();
  });
  $("#lrt-body").on("click", "[data-name-clear]", function() {
    const k = this.dataset.nameClear;
    active().names[k] = "";
    commit();
    syncPanel();
  });
  $("#lrt-phone-palette").on("change", function() {
    const s = store(), id = s.phoneTheme && s.profiles[s.phoneTheme] ? s.phoneTheme : s.active;
    if (this.value) s.profiles[id].phonePalette = this.value;
    else delete s.profiles[id].phonePalette;
    commit();
    syncPanel();
  });
  $("#lrt-body").on("change", "[data-draw]", function() {
    const set2 = DRAW_PRESETS[this.dataset.draw]?.[this.value];
    if (!set2) return;
    for (const [path, v] of Object.entries(set2)) setPath(ui(), path, v);
    commit();
    syncPanel();
  });
  $("#lrt-search").on("input", function() {
    const q = this.value.trim().toLowerCase(), body = $("#lrt-body");
    body.toggleClass("lrt-searching", !!q);
    body.find(".lrt-hit, .lrt-has-hit, .lrt-hit-in").removeClass("lrt-hit lrt-has-hit lrt-hit-in");
    if (!q) {
      $("#lrt-search-none").prop("hidden", true);
      return;
    }
    const words2 = q.split(/\s+/);
    let n = 0;
    body.find(".lrt-tab-panel .lrt-item, .lrt-tab-panel .lrt-sc").each(function() {
      const t2 = (this.textContent + " " + $(this).closest(".lrt-sec").find("> .lrt-sec-head").text()).toLowerCase();
      if (!words2.every((w) => t2.includes(w))) return;
      n++;
      $(this).addClass("lrt-hit").parents(".lrt-sec, .lrt-tab-panel").addClass("lrt-has-hit");
      $(this).parentsUntil(".lrt-tab-panel").addClass("lrt-hit-in");
    });
    $("#lrt-search-none").prop("hidden", n > 0);
  });
  $("#lrt-body").on("input", "[data-color]", function() {
    const k = this.dataset.color;
    if (k === "bg") keepPaper(active());
    if (k === "em") keepProse(active());
    active().colors[k] = this.value;
    $(`[data-colortext="${k}"]`).val(this.value);
    commit();
    syncPieces();
  });
  $("#lrt-body").on("change", "[data-colortext]", function() {
    const k = this.dataset.colortext;
    if (AUTO_COLOR_KEYS.includes(k) && !this.value.trim()) {
      delete active().colors[k];
      commit();
      syncPanel();
      return;
    }
    if (!okColor(this.value)) {
      toastr.warning("Use a hex colour like #e3a93c or an rgb()/hsl() value.");
      syncPanel();
      return;
    }
    if (k === "bg") keepPaper(active());
    if (k === "em") keepProse(active());
    active().colors[k] = this.value.trim();
    commit();
    syncPanel();
  });
  $("#lrt-stripeA").on("input", function() {
    active().colors.stripeA = Number(this.value);
    $("#lrt-stripeA-v").text(Number(this.value).toFixed(2));
    commit();
  });
  $("#lrt-body").on("change", "[data-url]", function() {
    const k = this.dataset.url, v = this.value.trim();
    if (/Font$/.test(k)) active().urls[k] = okFont(v);
    else {
      if (v && !okUrl(v)) toastr.warning("That does not look like a usable http(s) or data:image URL.");
      active().urls[k] = okUrl(v) ? v : "";
    }
    commit();
    syncPanel();
  });
  $("#lrt-hidebg").on("change", function() {
    active().urls.hideStBg = this.checked;
    commit();
  });
  $("#lrt-ornate").on("change", function() {
    active().ornate = this.checked;
    commit();
    syncPanel();
  });
  $("#lrt-bars").on("change", function() {
    active().bars = this.checked;
    commit();
  });
  $("#lrt-w-mode").on("change", function() {
    layout().widthMode = this.value;
    commit();
    syncPanel();
  });
  $("#lrt-w-pct").on("input", function() {
    layout().pct = Number(this.value);
    $("#lrt-w-pct-v").text(this.value + "%");
    commit();
  });
  $("#lrt-w-px").on("change", function() {
    layout().px = Math.max(320, Math.min(4e3, Number(this.value) || 1e3));
    commit();
    syncPanel();
  });
  $("#lrt-menu-mode").on("change", function() {
    setMenuMode(this.value);
    apply();
    syncPanel();
  });
  $("#lrt-body").on("change", ".lrt-menu-mode-copy", function() {
    $("#lrt-menu-mode").val(this.value).trigger("change");
  });
  $("#lrt-rail-side").on("change", function() {
    layout().railSide = this.value;
    commit();
  });
  $("#lrt-btn-pos").on("change", function() {
    layout().btnPos = this.value;
    commit();
  });
  $("#lrt-panel-style").on("change", function() {
    layout().panelStyle = this.value;
    commit();
    syncPanel();
  });
  $("#lrt-rail-show").on("change", function() {
    layout().railShow = this.value;
    resetRailFlip();
    commit();
  });
  $("#lrt-rail-key").on("keydown", function(e) {
    if (e.key === "Tab") return;
    e.preventDefault();
    e.stopPropagation();
    if (e.key === "Backspace" || e.key === "Delete") {
      layout().railKey = "";
      this.value = "";
      save();
      ensureRailTab();
      return;
    }
    const combo = comboFromEvent(e);
    if (combo === null) return;
    if (!combo) {
      toastr.info("Use a combination with Alt, Ctrl, Shift or Meta (or an F-key), e.g. Alt+M.");
      return;
    }
    layout().railKey = combo;
    this.value = combo;
    save();
    ensureRailTab();
  });
  $("#lrt-chat-pos").on("change", function() {
    layout().chatPos = this.value;
    commit();
    syncPanel();
  });
  $("#lrt-portrait-on").on("change", function() {
    layout().portrait = this.checked;
    commit();
  });
  $("#lrt-body").on("input", "[data-lay]", function() {
    const k = this.dataset.lay;
    layout()[k] = Number(this.value);
    $(`[data-lay="${k}"]`).not(this).val(this.value);
    $(`[data-lay-v="${k}"]`).text(layLabel(k, this.value));
    commit();
  });
  $("#lrt-lay-reset").on("click", async () => {
    if (!await ctx().Popup.show.confirm("Reset interface", "The menu, panels, chat width and position, phone and other interface settings go back to their defaults. Themes are not changed.")) return;
    const s = store();
    s.layout = { ...LAYOUT_DEFAULTS };
    s.ui = structuredClone(UI_DEFAULTS);
    resetRailFlip();
    commit();
    syncPanel();
  });
  const baseState = () => $("#lrt-basetheme-state").text(baseThemeActive() ? "In use" : baseThemeInstalled() ? "Added, not in use" : "Not added yet");
  $("#lrt-basetheme-use").on("click", async () => {
    await useBaseTheme();
    setTimeout(baseState, 300);
  });
  $(document).on("change", "#themes", () => setTimeout(baseState, 50));
  setTimeout(baseState, 3500);
  const speedState = () => {
    const on2 = speedCheckOn();
    $("#lrt-speed-toggle span").text(on2 ? "Stop speed check (reloads)" : "Start speed check (reloads)");
    $("#lrt-speed-state").text(on2 ? "On in this browser" : "");
    $("#lrt-speed-show, #lrt-speed-find").prop("hidden", !on2);
  };
  speedState();
  $("#lrt-speed-toggle").on("click", () => setSpeedCheck(!speedCheckOn()));
  $("#lrt-speed-show").on("click", () => showReport());
  $("#lrt-speed-find").on("click", () => {
    document.getElementById("lrt-cz-close")?.click();
    runBisect();
  });
  $("#lrt-backup").on("click", () => {
    const blob = new Blob([JSON.stringify({ yggdrasilBackup: 1, saved: (/* @__PURE__ */ new Date()).toISOString(), settings: { ...store(), saved: store().saved } }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Yggdrasil backup ${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
  });
  $("#lrt-backup-in").on("click", () => $("#lrt-file-all").trigger("click"));
  $("#lrt-file-all").on("change", async function() {
    const f = this.files?.[0];
    this.value = "";
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!(data.yggdrasilBackup || data.asgardRailBackup) || typeof data.settings !== "object" || !data.settings.profiles) throw new Error("not a Yggdrasil backup");
      const ok = await ctx().Popup.show.confirm("Import all settings", "This replaces every Yggdrasil setting with the ones in the file.");
      if (!ok) return;
      ctx().extensionSettings[MODULE] = structuredClone(data.settings);
      if (store().savedInFile) writeFile();
      refreshAll();
      toastr.success("Settings imported");
    } catch (err) {
      toastr.error("Could not import: " + err.message);
    }
  });
  $("#lrt-reset-all").on("click", async () => {
    const ok = await ctx().Popup.show.confirm("Reset everything", "This puts every Yggdrasil setting back to its default: themes, your palettes and font sets and interface. Export a backup first if you might want them back.");
    if (!ok) return;
    ctx().extensionSettings[MODULE] = structuredClone(DEFAULTS);
    forgetAll();
    refreshAll();
    toastr.success("Yggdrasil reset");
  });
  $("#lrt-seals-show").on("change", function() {
    active().seals.show = this.checked;
    commit();
    syncPanel();
  });
  $("#lrt-body").on("input change", "[data-seal]", function(e) {
    const key2 = this.dataset.seal;
    let v = this.value;
    if (key2 === "size") {
      v = Number(v);
      $("#lrt-seal-size-v").text(v + "px");
    }
    if (key2 === "gap") {
      v = Number(v);
      $("#lrt-seal-gap-v").text(v + "px");
    }
    if (/Letter$/.test(key2)) v = v.trim().slice(0, 2);
    if (/Fa$/.test(key2)) {
      v = v.trim().slice(0, 60);
      $(`[data-fa-preview="${key2.slice(0, -2)}"]`).attr("class", "lrt-fa-preview " + faClasses(v || "dragon"));
      if (this.type === "text" && e.type === "input") {
        active().seals[key2] = v;
        clearTimeout(this._t);
        this._t = setTimeout(commit, 400);
        return;
      }
    }
    active().seals[key2] = v;
    commit();
    if (/Icon$/.test(key2)) syncPanel();
  });
  let t;
  const debounced = (fn) => {
    clearTimeout(t);
    t = setTimeout(fn, 250);
  };
  $("#lrt-varlines").on("input", function() {
    active().vars = this.value;
    debounced(commit);
  });
  $("#lrt-css").on("input", function() {
    active().css = this.value;
    debounced(commit);
  });
  $("#lrt-css, #lrt-varlines").on("keydown", function(e) {
    if (e.key !== "Tab") return;
    e.preventDefault();
    const a = this.selectionStart, b = this.selectionEnd;
    this.value = this.value.slice(0, a) + "  " + this.value.slice(b);
    this.selectionStart = this.selectionEnd = a + 2;
    $(this).trigger("input");
  });
  $("#lrt-body").on("input change", queueSyncSaved);
  const cpWho = () => String($("#lrt-cp-who").val() || "").trim();
  const syncCharPieces = () => {
    const names = new Set([...document.querySelectorAll("#chat .mes[ch_name]")].map((m) => m.getAttribute("ch_name")).filter(Boolean));
    Object.keys(store().charPieces || {}).forEach((n) => names.add(n));
    $("#lrt-cp-names").html([...names].sort().map((n) => `<option value="${esc2(n)}"></option>`).join(""));
    const who = cpWho(), mine = store().charPieces?.[who] || {};
    $("#lrt-cp-rows").toggle(!!who);
    $("#lrt-cp-rows select[data-cp]").each(function() {
      const pc = this.dataset.cp;
      const opts2 = pieceOptions(pc, active(), { parts: false }).map(([id, label2]) => id === "look" ? ["look", "Same as the theme"] : [id, label2]);
      $(this).html(opts2.map(([id, label2]) => `<option value="${id}">${esc2(label2)}</option>`).join("")).val(mine[pc] || "look");
    });
    const set2 = Object.entries(store().charPieces || {}).filter(([, o]) => Object.values(o).some((v) => v && v !== "look"));
    $("#lrt-cp-list").text(set2.length ? "Set for: " + set2.map(([n]) => n).join(", ") : "");
  };
  $("#lrt-cp-who").on("input change focus", syncCharPieces);
  $("#lrt-cp-rows").on("change", "select[data-cp]", function() {
    const who = cpWho();
    if (!who) return;
    const all2 = store().charPieces ||= {}, o = all2[who] ||= {};
    if (this.value === "look") delete o[this.dataset.cp];
    else o[this.dataset.cp] = this.value;
    if (!Object.keys(o).length) delete all2[who];
    commit();
    syncCharPieces();
  });
  $("#lrt-cp-clear").on("click", () => {
    const who = cpWho();
    if (store().charPieces?.[who]) {
      delete store().charPieces[who];
      commit();
    }
    syncCharPieces();
  });
  syncCharPieces();
}

// ../ygg/src/panel/breaks.js
var V = (o) => ({ style: "values", line: "solid", fade: false, orn: "none", glyph: "✦", color: "", width: 60, space: 1.4, thick: 1, size: 1, ...o });
var fromLook = (id) => V(DEFAULT_PROFILES[id]?.breaks || {});
var BREAKS = [
  ["look", "Theme's own", "Whatever this theme's look draws", { style: "look" }],
  ["v-line", "Single line", "A plain thin line", V({})],
  ["v-double", "Double line", "Two thin lines", V({ line: "double" })],
  ["v-fade", "Fading line", "A line that fades out at both ends", V({ fade: true, width: 80 })],
  ["v-orn", "Line with a star", "A line broken by a ✦ in the middle", V({ orn: "one" })],
  ["v-three", "Three stars", "Three ✦ and no line", V({ line: "none", orn: "three" })],
  ["v-space", "Blank space", "Just a gap between the scenes", V({ line: "none", orn: "none" })],
  ["cathedral", "Tapered crosses", "A line thick in the middle, with ✠ and dots", fromLook("cathedral")],
  ["stream", "Tick gauge", "A long line with small ticks and heavy ends", fromLook("stream")],
  ["arcade", "Pixel hearts", "A thick dotted line with three ♥", fromLook("arcade")],
  ["artdeco", "Deco steps", "Three stacked lines, each shorter, with a ◆", fromLook("artdeco")],
  ["tome", "Tapered diamond", "A line thick in the middle with a ◆", fromLook("tome")],
  ["amber", "Signal blocks", "Three bars of colour between fading lines", { style: "amber" }],
  ["quest", "Firefly", "A glowing dot between two fading lines", { style: "quest" }],
  ["mystic", "Rune sigil", "A rune circle between two fading lines", { style: "mystic" }],
  ["tva", "Hatched gauge", "A hatched block between two lines", { style: "tva" }],
  ["comic", "Dotted rule", "A row of halftone dots", { style: "comic" }],
  ["cyberdeck", "Circuit trace", "A circuit line with little components in the middle", { style: "cyberdeck" }],
  ["aphelion", "Orbit", "A thin beam of light", { style: "aphelion" }],
  ["grimoire", "Moon phases", "The moon waxing and waning along a line", { style: "grimoire" }],
  ["thornfield", "Rose on a stem", "A rose on a thorny stem", { style: "thornfield" }],
  ["mosaic", "Quatrefoil", "A stained-glass flower between two lines", { style: "mosaic" }],
  ["journal", "Pen squiggle", "A hand-drawn wave of ink", { style: "journal" }],
  ["typewriter", "Typed #", "A typed # in the middle", { style: "typewriter" }]
];
var DRAWN_LOOKS = ["amber", "quest", "mystic", "tva"];
var PORTS = ["comic", "cyberdeck", "aphelion", "grimoire", "thornfield", "mosaic", "journal", "typewriter"];
var SAME = ["line", "fade", "orn"];
function breakOf(p) {
  const b = p.breaks || {};
  if (!b.style || b.style === "look") return "look";
  if (b.style !== "values") return BREAKS.some(([id]) => id === b.style) ? b.style : "";
  const hit = BREAKS.find(([, , , v]) => v.style === "values" && SAME.every((k) => String(v[k]) === String(b[k] ?? V({})[k])) && (v.orn === "none" || v.glyph === b.glyph));
  return hit?.[0] || "";
}
function setBreak(p, id) {
  const e = BREAKS.find(([k]) => k === id);
  if (!e) return;
  p.breaks = { ...p.breaks || {}, ...structuredClone(e[3]) };
}
var breakName = (id) => BREAKS.find(([k]) => k === id)?.[1] || "Your own rows";
var SCOPE = (id) => `.lrt-brk-th[data-b="${id}"]`;
var built3 = false;
function ensureBreakThumbCss() {
  if (built3) return;
  built3 = true;
  const css3 = BREAKS.filter(([, , , v]) => v.style === "values").map(([id, , , v]) => dividerCss(v, `${SCOPE(id)} hr`, "var(--lrt-accent)"));
  const style = document.createElement("style");
  style.id = "lrt-brk-th-css";
  style.textContent = css3.join("\n");
  document.head.append(style);
  const rules = (text4, test, rewrite2) => {
    const out = [];
    for (const m of text4.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const sel2 = m[1].trim();
      if (test(sel2)) out.push(`${rewrite2(sel2)} { ${m[2]} }`);
    }
    return out.join("\n");
  };
  const vars = (text4, sel2) => {
    const m = text4.match(new RegExp(sel2.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*\\{([^{}]*)\\}"));
    return m ? (m[1].match(/--[\w-]+\s*:(?:url\("[^"]*"\)|[^;])+;/g) || []).join(" ") : "";
  };
  const add2 = (text4) => {
    style.textContent += "\n" + text4;
  };
  for (const id of PORTS) fetch(assetUrl(`css/pieces/hr/${id}.css`)).then((r) => r.ok ? r.text() : "").then((t) => add2(rules(
    t.replace(/\/\*[\s\S]*?\*\//g, ""),
    (s) => s.includes(`lrt-pc-hr-${id}`) && !s.includes("mes_reasoning hr") && !s.includes("lrt-pc-text-"),
    (s) => s === `html.lrt-pc-hr-${id}` ? SCOPE(id) : s.replace(new RegExp(`html\\.lrt-pc-hr-${id}(?::not\\(#lrtx\\))*\\s*(?::is\\(\\.mes_text, \\.mes_reasoning\\)\\s*)?hr`, "g"), `${SCOPE(id)} hr`)
  ))).catch(() => {
  });
  for (const id of DRAWN_LOOKS) fetch(assetUrl(`css/looks/${id}.css`)).then((r) => r.ok ? r.text() : "").then((t) => {
    t = t.replace(/\/\*[\s\S]*?\*\//g, "");
    add2(`${SCOPE(id)} { ${vars(t, `html.lrt-fin-chrome-${id}`)} }`);
    add2(rules(t, (s) => s.includes(`lrt-fin-hr-${id}`), (s) => s.replace(new RegExp(`html\\.lrt-fin-hr-${id}[^\\s]*\\s+#chat\\s+\\.mes_text\\s+hr`, "g"), `${SCOPE(id)} hr`)));
  }).catch(() => {
  });
}
var breakThumb = (id) => `<span class="lrt-brk-th" data-b="${id}">${id === "look" ? `<i class="lrt-brk-own">this theme's</i>` : "<hr>"}</span>`;

// ../ygg/src/panel/stylespanel.js
var $id3 = (id) => document.getElementById(id);
var PART_NAME = Object.fromEntries(PART_PAGES.map(([k, , n]) => [k, n]));
var PAGE_OF = Object.fromEntries(PART_PAGES.map(([k, id]) => [k, id]));
var ROWS = new Set(Object.keys(ROW_PARTS));
var safe = (v) => String(v ?? "").replace(/[^-\w\s.,()#%/'"]/g, "").slice(0, 160);
var ROLE = { edge: "var(--lrt-line-strong, #888)", accent: "var(--lrt-accent, #c9a14a)", warm: "var(--lrt-warm, var(--lrt-accent))", accent2: "var(--lrt-accent2, var(--lrt-accent))", text: "var(--lrt-text, #ddd)", line: "var(--lrt-line-strong, #888)", speaker: "var(--lrt-accent, #c9a14a)", quote: "var(--lrt-quote, var(--lrt-accent))" };
var roleColour = (role, hex3, alpha = 100) => {
  const c = role === "custom" ? /^#[0-9a-f]{3,8}$/i.test(hex3 || "") ? hex3 : ROLE.accent : ROLE[role] || ROLE.accent;
  return Number(alpha) >= 100 ? c : `color-mix(in srgb, ${c} ${Number(alpha) || 0}%, transparent)`;
};
var SHADOW = { soft: "0 4px 12px rgb(0 0 0 / .35)", strong: "0 8px 22px rgb(0 0 0 / .55)", glow: "0 0 12px var(--lrt-accent)", hard: "4px 4px 0 rgb(0 0 0 / .6)" };
function boxThumb(id) {
  let pre;
  try {
    pre = presetOf(id);
  } catch {
    return "";
  }
  if (pre.border === "look") return '<span class="lrt-th-word">Drawn by the layout</span>';
  const b = pre.box, m = pre.msg || {};
  let radius = "10px";
  try {
    const c = JSON.parse(m.corner || "{}");
    if (c.mode === "custom") radius = `${+c.tl}px ${+c.tr}px ${+c.br}px ${+c.bl}px`;
  } catch {
  }
  const side = { avatar: "border-left", tb: "border-block", bottom: "border-bottom" }[b.sides] || "border";
  const line = b.border ? `${side}: ${Math.min(+b.thick || 1, 4)}px ${["double", "dashed", "dotted"].includes(b.line) ? b.line : "solid"} ${roleColour(b.color, b.hex, b.alpha)};` : "";
  const inner = b.inner ? `outline: 1px solid ${roleColour(b.innerColor, b.innerHex, b.innerAlpha)}; outline-offset: -${Math.min(+b.innerIn || 4, 8)}px;` : "";
  const shadow = b.shadow === "custom" ? safe(b.shadowCss) : SHADOW[b.shadow] || "none";
  const fill = b.fill === "none" ? "transparent" : m.surface === "glass" ? "rgb(255 255 255 / .1)" : "var(--lrt-bubble-char, var(--lrt-surface, #2a2a2e))";
  const bubble = m.style === "bubble", right = m.side === "right";
  const one = (w, mine) => `<i class="lrt-th-msg" style="width:${w}%;${mine && right ? "align-self:flex-end;" : ""}background:${mine ? "var(--lrt-bubble-user, " + fill + ")" : fill};${line}${inner}border-radius:${radius};box-shadow:${shadow};"></i>`;
  return `<span class="lrt-th-box">${one(bubble ? 72 : 92, false)}${one(bubble ? 52 : 92, true)}</span>`;
}
var AV_CLIP = {
  angled: "polygon(0 0, 78% 0, 100% 22%, 100% 100%, 0 100%)",
  hex: "polygon(25% 3%, 75% 3%, 100% 50%, 75% 97%, 25% 97%, 0 50%)",
  diamond: "polygon(50% 0, 100% 50%, 50% 100%, 0 50%)",
  shield: "polygon(0 0, 100% 0, 100% 55%, 50% 100%, 0 55%)",
  gothic: "polygon(0 100%, 0 45%, 1.5% 36%, 6% 27.2%, 13.4% 19%, 23.4% 11.6%, 35.7% 5.2%, 50% 0, 64.3% 5.2%, 76.6% 11.6%, 86.6% 19%, 94% 27.2%, 98.5% 36%, 100% 45%, 100% 100%)",
  octagon: "polygon(29% 0, 71% 0, 100% 29%, 100% 71%, 71% 100%, 29% 100%, 0 71%, 0 29%)",
  pentagon: "polygon(50% 0, 100% 38%, 81% 100%, 19% 100%, 0 38%)",
  star: "polygon(50% 0, 62% 34%, 98% 35%, 69% 57%, 79% 92%, 50% 72%, 21% 92%, 31% 57%, 2% 35%, 38% 34%)",
  tilted: "polygon(14% 0, 100% 14%, 86% 100%, 0 86%)"
};
var PIC = "background: radial-gradient(circle at 50% 36%, #e6c3a2 0 17%, transparent 18%), radial-gradient(ellipse 46% 40% at 50% 100%, #7b6aa6 0 98%, transparent 100%), linear-gradient(160deg, #46577e, #232a40);";
var AV_FRAME = {
  ornate: (w, h) => `<span class="lrt-avt" style="width:${w}px;height:${h}px;${PIC}border-radius:2px;box-shadow:0 0 0 2px var(--lrt-accent),0 0 0 4px var(--lrt-bg, #111),0 0 0 5px var(--lrt-accent)"></span>`,
  comic: () => `<span class="lrt-avt-burst"></span><span class="lrt-avt" style="width:42px;height:42px;${PIC}border-radius:50%;border:2.5px solid #111;box-shadow:3px 3px 0 #111"></span>`,
  cyberdeck: () => `<span class="lrt-avt" style="width:44px;height:44px;${PIC}border-radius:6px"><i class="lrt-avt-scan"></i></span>`,
  aphelion: () => `<span class="lrt-avt" style="width:44px;height:44px;${PIC}border-radius:50%;box-shadow:0 0 0 2px #0000,0 0 0 4px #0000"><i class="lrt-avt-holo"></i></span>`,
  grimoire: () => `<span class="lrt-avt" style="width:40px;height:40px;${PIC}border-radius:50%;box-shadow:0 0 0 1.5px #c9a457,0 0 0 5px #15121c,0 0 0 6.5px #c9a457"><i class="lrt-avt-ticks"></i></span>`,
  thornfield: () => `<span class="lrt-avt" style="width:40px;height:46px;${PIC}border-radius:50%;box-shadow:0 0 0 2px #b08a4a,0 0 0 5px #3a1426;outline:2px dotted #6a8a3a;outline-offset:5px"></span><span class="lrt-avt-rose"></span>`,
  mosaic: () => `<span class="lrt-avt" style="width:40px;height:40px;${PIC}border-radius:50%;box-shadow:0 0 0 2px #1a1a1a"><i class="lrt-avt-rosewin"></i></span>`,
  journal: () => `<span class="lrt-avt" style="width:36px;height:44px;${PIC}border:3px solid #fff;border-bottom-width:9px;transform:rotate(-5deg);box-shadow:0 2px 5px rgb(0 0 0/.5)"><i class="lrt-avt-tape"></i></span>`,
  typewriter: () => `<span class="lrt-avt" style="width:38px;height:44px;${PIC}filter:grayscale(1);border:3px solid #fff;transform:rotate(4deg);box-shadow:0 1px 3px rgb(0 0 0/.5)"><i class="lrt-avt-clip"></i></span>`
};
function loadFontCss(id, url) {
  if (!url || !/^https:\/\//.test(url) || document.querySelector(`link[data-lrt-fs="${CSS.escape(id)}"]`)) return;
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = url;
  l.dataset.lrtFs = id;
  document.head.append(l);
}
function avatarThumb(id) {
  let pre;
  try {
    pre = presetOf6(id);
  } catch {
    return "";
  }
  if (AV_FRAME[pre.frame]) return `<span class="lrt-th-avbox">${AV_FRAME[pre.frame](34, 46)}</span>`;
  const a = pre.av || {}, tall = pre.kind === "portrait" || pre.shape === "tall";
  const w = tall ? 34 : 44, h = tall ? 48 : 44;
  const cut = !tall && AV_CLIP[pre.shape];
  const radius = tall ? "8px" : { circle: "50%", rounded: `${Math.round((+pre.radius || 12) * 44 / 64)}px`, square: "2px" }[pre.shape] ?? "50%";
  const line = a.border ? roleColour(a.color, a.hex, a.alpha) : "";
  const t = a.border ? Math.max(1, Math.min(+a.thick || 1, 4)) : 0, gap = Math.min(+a.gap || 0, 3);
  const glow = a.glow && a.glow !== "none" ? `filter:drop-shadow(0 0 ${Math.round((+a.glowSize || 14) / 2.5)}px ${roleColour(a.glowColor, a.glowHex, Math.max(+a.glowAlpha || 60, 50))});` : "";
  const ring2 = a.ring2 ? `outline:${Math.max(1, +a.ring2Thick || 1)}px ${a.ring2Line === "dashed" ? "dashed" : a.ring2Line === "dotted" ? "dotted" : "solid"} ${roleColour(a.ring2Color, a.ring2Hex, a.ring2Alpha)};outline-offset:${Math.min(+a.ring2Gap || 2, 5) + t + gap}px;` : "";
  if (cut) {
    const inner = `<span class="lrt-avt" style="position:absolute;inset:${t + gap}px;${PIC}clip-path:${cut}"></span>`;
    return `<span class="lrt-th-avbox"><span style="position:relative;display:block;width:${w}px;height:${h}px;${glow}"><span style="position:absolute;inset:0;clip-path:${cut};background:${line || "transparent"}"></span>${gap ? `<span style="position:absolute;inset:${t}px;clip-path:${cut};background:var(--lrt-bg, #111)"></span>` : ""}${inner}</span></span>`;
  }
  const ring3 = t ? `box-shadow:${gap ? `0 0 0 ${gap}px var(--lrt-bg, #111),` : ""}0 0 0 ${t + gap}px ${line};` : "";
  return `<span class="lrt-th-avbox"><span class="lrt-avt" style="width:${w}px;height:${h}px;${PIC}border-radius:${radius};${ring3}${ring2}${glow}"></span></span>`;
}
function namesThumb(id) {
  let pre;
  try {
    pre = presetOf2(id);
  } catch {
    return "";
  }
  const n = pre.names || pre || {};
  const look = id === "none" || id?.startsWith?.("my:") ? "" : id, fs = look ? BUILTIN_FONT_SETS[LOOK_FONT_SET[look]] : null;
  if (fs?.fontCss && $id3("lrt-body")?.dataset.page === "p-names") loadFontCss(LOOK_FONT_SET[look], fs.fontCss);
  const font = n.font ? `font-family:${safe(n.font).replace(/"/g, "'")};` : fs?.headingFont ? `font-family:${safe(fs.headingFont).replace(/"/g, "'")};` : "font-family:var(--lrt-head-font, inherit);";
  const size = `font-size:${Math.round(17 * Math.min(Math.max(+n.size || 1, 0.7), 1.8))}px;`;
  const tcase = n.case === "small-caps" ? "font-variant:small-caps;" : n.case && n.case !== "none" ? `text-transform:${safe(n.case)};` : "";
  const glow = n.glow && n.glow !== "none" ? "text-shadow:0 0 8px var(--lrt-accent);" : "";
  const mark3 = { comic: " lrt-thn-caption", aphelion: " lrt-thn-foil", grimoire: " lrt-thn-gilt", thornfield: " lrt-thn-gilt" }[id] || "";
  return `<span class="lrt-th-name${mark3}" style="${font}${size}${tcase}${glow}font-weight:${safe(n.weight) || 600};${n.italic ? "font-style:italic;" : ""}letter-spacing:${Number(n.spacing) || 0}em">Evie</span>`;
}
function compThumb(id) {
  let pre;
  try {
    pre = presetOf3(id, active());
  } catch {
    return "";
  }
  if (pre.design && pre.design !== "values") return '<span class="lrt-th-word">Drawn by the style</span>';
  const c = pre.comp || {};
  const radius = c.rounding === "set" ? Number(c.radius) >= 999 ? "999px" : `${Math.min(+c.radius || 0, 40)}px` : "10px";
  const line = c.border ? `border: ${Math.min(+c.thick || 1, 3)}px solid ${roleColour(c.color, c.hex, c.alpha)};` : "border: 1px solid transparent;";
  return `<span class="lrt-th-comp" style="border-radius:${radius};${line}"><i></i></span>`;
}
var cA = "var(--lrt-accent)";
var cT = "var(--lrt-text)";
var cS = "var(--lrt-surface, #2a2a2e)";
var cL = "var(--lrt-line-strong, #666)";
var MAT = {
  none: { r: 8, edge: `1px solid ${cL}` },
  asgard: { r: 2, edge: `1px solid ${cA}`, extra: `box-shadow:inset 0 0 0 3px ${cS}, inset 0 0 0 4px color-mix(in srgb, ${cA} 50%, transparent);`, clip: "polygon(0 4%, 8% 0, 20% 3%, 35% 0, 52% 4%, 70% 0, 86% 3%, 100% 0, 100% 96%, 90% 100%, 72% 97%, 55% 100%, 38% 96%, 20% 100%, 6% 97%, 0 100%)" },
  moonlit: { r: 14, edge: `1px solid color-mix(in srgb, ${cT} 16%, transparent)`, extra: `background:color-mix(in srgb, ${cS} 70%, transparent);backdrop-filter:blur(4px);` },
  tavern: { r: 999, edge: "0" },
  halcyon: { r: 4, edge: `1px solid ${cA}`, extra: `box-shadow:0 0 8px color-mix(in srgb, ${cA} 60%, transparent);` },
  glass: { r: 16, edge: "1px solid rgb(255 255 255 / .22)", extra: `background:color-mix(in srgb, ${cS} 55%, transparent);box-shadow:0 6px 16px rgb(0 0 0 / .3);` },
  ink: { r: 0, edge: `1px solid color-mix(in srgb, ${cT} 60%, transparent)` },
  tva: { r: 2, edge: `3px solid color-mix(in srgb, ${cA} 70%, #5a4020)`, extra: `background:repeating-linear-gradient(0deg, transparent 0 5px, color-mix(in srgb, ${cA} 10%, transparent) 5px 6px), #0d0d0d;` },
  amber: { r: 10, edge: `3px solid color-mix(in srgb, ${cA} 40%, #222)`, extra: `background:repeating-linear-gradient(0deg, transparent 0 2px, rgb(0 0 0 / .25) 2px 3px), ${cS};` },
  mystic: { r: 12, edge: `1px solid color-mix(in srgb, ${cA} 45%, transparent)`, extra: `box-shadow:0 0 10px color-mix(in srgb, ${cA} 25%, transparent);` },
  quest: { r: 14, edge: `1px solid ${cA}`, extra: `background:linear-gradient(160deg, color-mix(in srgb, ${cS} 85%, ${cA}), ${cS});` },
  cathedral: { r: 2, edge: `1px solid ${cA}`, extra: `box-shadow:inset 0 0 0 3px ${cS}, inset 0 0 0 4px color-mix(in srgb, ${cA} 45%, transparent);` },
  stream: { r: 0, edge: `1px solid ${cA}`, extra: `box-shadow:0 0 6px ${cA};`, clip: "polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)" },
  arcade: { r: 0, edge: "3px solid #111", extra: `box-shadow:3px 3px 0 #111;` },
  artdeco: { r: 0, edge: `1px solid ${cA}`, extra: `box-shadow:inset 0 0 0 3px ${cS}, inset 0 0 0 4px ${cA};`, clip: "polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px)" },
  tome: { r: 8, edge: `1px solid color-mix(in srgb, ${cA} 25%, transparent)` },
  comic: { r: 2, edge: "2px solid #111", extra: "box-shadow:3px 3px 0 #111;" },
  cyberdeck: { r: 0, edge: `1px solid ${cA}`, extra: `box-shadow:0 0 6px ${cA};`, clip: "polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)" },
  aphelion: { r: 10, edge: `1px solid color-mix(in srgb, ${cT} 25%, transparent)`, extra: `background:linear-gradient(160deg, color-mix(in srgb, ${cS} 80%, #fff), ${cS});` },
  grimoire: { r: 2, edge: `1px solid ${cA}`, extra: `box-shadow:inset 0 0 0 3px ${cS}, inset 0 0 0 4px color-mix(in srgb, ${cA} 40%, transparent);` },
  thornfield: { r: 3, edge: `1px solid ${cA}` },
  mosaic: { r: 4, edge: "3px solid #1a1a1a" },
  journal: { r: 2, edge: `1px solid ${cL}`, extra: `background:repeating-linear-gradient(0deg, ${cS} 0 7px, color-mix(in srgb, ${cT} 18%, ${cS}) 7px 8px);` },
  typewriter: { r: 1, edge: "0", extra: "box-shadow:0 2px 6px rgb(0 0 0 / .4);" }
};
var matCss = (id) => {
  const m = MAT[id] || MAT.none;
  return `background:${cS};border:${m.edge};border-radius:${m.r >= 999 ? "999px" : m.r + "px"};${m.clip ? `clip-path:${m.clip};` : ""}${m.extra || ""}`;
};
function lookThumb(part, id) {
  const s = store(), st = id?.startsWith?.("my:") ? s[ROW_PARTS[part].key]?.[id.slice(3)] : null;
  const look = st ? st.base && !st.base.startsWith("my:") ? st.base : "none" : id;
  const m = matCss(look), pg = "var(--lrt-bg, #111)";
  if (part === "bar") return `<span class="lrt-th-page" style="background:${pg}"><span class="lrt-th-rail" style="${m}"><i style="background:${cA}"></i><i style="background:${cT}"></i><i style="background:${cT}"></i></span></span>`;
  if (part === "pan") return `<span class="lrt-th-page" style="background:${pg}"><span class="lrt-th-panel" style="${m}"><b style="background:${cA}"></b><i style="background:${cT}"></i><i style="background:${cT}"></i></span></span>`;
  return `<span class="lrt-th-comp" style="${m}"><i style="background:${cT}"></i></span>`;
}
function plainThumb(part, id) {
  const ic = { pan: "fa-window-maximize", bar: "fa-bars" }[part] || "fa-swatchbook";
  return `<i class="fa-solid ${ic} lrt-hc-ic" aria-hidden="true"></i>`;
}
var THUMB = { box: boxThumb, avatar: avatarThumb, names: namesThumb, comp: (id) => OWN_LOOKS.includes(id) || id === "none" || MAT[id] ? lookThumb("comp", id) : compThumb(id), pan: (id) => lookThumb("pan", id), bar: (id) => lookThumb("bar", id) };
var thumb = (part, id) => {
  try {
    return (THUMB[part] || ((x) => plainThumb(part, x)))(id);
  } catch {
    return "";
  }
};
function restOf(p, part) {
  if (p.pcard?.on && ["box", "avatar", "names"].includes(part)) return "pcard";
  if (part === "box" && isFamily("layout", pieceOf(p, "layout"))) return "design";
  return "";
}
var REST_NOTE = {
  pcard: "The portrait card is on, so it draws the messages itself and this part rests: picking a style here is kept, and shows once the card is off.",
  design: "A brought-in message design is on (Message box → Edit rows → Design). It draws its own box, so this style shows once the design is set back to Plain or Yggdrasil's."
};
var picked = (p, part) => p.picks?.[part] || ROW_PARTS[part].fromOf(p);
var originOf = (s, part, id) => {
  if (!id?.startsWith?.("my:")) return builtIns()[part]?.find((x) => x.id === id || x.sameAs.includes(id))?.desc || "";
  const st = s[ROW_PARTS[part].key]?.[id.slice(3)];
  if (!st) return "yours";
  return st.owner ? `this theme's own${st.base ? ", from " + styleLabel(s, part, st.base) : ""}` : "yours";
};
var SELECT = {
  text: () => document.querySelector(".lrt-q-fontset"),
  colours: () => document.querySelector(".lrt-q-palette"),
  breaks: () => document.querySelector('#lrt-body select[data-p="breaks.style"]'),
  bg: () => document.querySelector('#lrt-body select[data-p="glass.scene"]'),
  icons: () => document.querySelector('#lrt-body select[data-g="icons.set"]')
};
function selectChoices(part) {
  if (part === "breaks") return { sel: null, cur: breakOf(active()), mine: [], built: BREAKS.map(([id, name2, note]) => ({ id, name: name2, note })) };
  const sel2 = SELECT[part]?.();
  if (!sel2) return { sel: null, cur: "", mine: [], built: [] };
  const s = store(), mineKeys = part === "text" ? s.fontSets || {} : part === "colours" ? s.palettes || {} : {};
  const mine = [], built5 = [];
  for (const o of sel2.options) {
    if (o.disabled || !o.value && part !== "colours" && part !== "text") continue;
    if (!o.value) continue;
    const e = { id: o.value, name: o.textContent.replace(/ \(changed\)$/, ""), note: o.parentElement?.tagName === "OPTGROUP" && !["Ready-made", "Yours"].includes(o.parentElement.label) ? o.parentElement.label : "" };
    (mineKeys[o.value] ? mine : built5).push(e);
  }
  return { sel: sel2, cur: sel2.value, mine, built: built5 };
}
var ICON_PICK = ["gear", "user", "book", "image"];
var iconCache = {};
function iconThumb(id) {
  if (id === "fa") return `<span class="lrt-th-icons">${ICON_PICK.map((n) => `<i class="fa-solid fa-${n}"></i>`).join("")}</span>`;
  const got = iconCache[id];
  if (!got) {
    iconCache[id] = "loading";
    const path = isFamily("icons", id) ? `css/pieces/icons/${id}.css` : `css/icons/${id}.css`;
    fetch(assetUrl(path)).then((r) => r.ok ? r.text() : "").then((t) => {
      const urls = [];
      if (path.includes("pieces")) {
        const names = { gear: /--i-(?:settings|gear|cog)\b/, user: /--i-(?:user|circle-user)\b/, book: /--i-(?:book|book-open)\b/, image: /--i-(?:image|images)\b/ };
        for (const n of ICON_PICK) {
          const m = t.match(new RegExp(names[n].source + '\\s*:\\s*(url\\("[^"]*"\\))'));
          if (m) urls.push(m[1]);
        }
        if (urls.length < 4) for (const m of t.matchAll(/--i-[\w-]+\s*:\s*(url\("[^"]*"\))/g)) {
          if (urls.length >= 4) break;
          if (!urls.includes(m[1])) urls.push(m[1]);
        }
      } else {
        for (const n of ICON_PICK) {
          const m = t.match(new RegExp("\\.fa-" + n + '[ ,{][^{]*\\{\\s*--lrt-ic:\\s*(url\\("[^"]*"\\))'));
          if (m) urls.push(m[1]);
        }
      }
      iconCache[id] = urls;
      renderChoices();
    }).catch(() => {
      iconCache[id] = [];
    });
    return '<span class="lrt-th-icons"></span>';
  }
  if (!Array.isArray(got)) return '<span class="lrt-th-icons"></span>';
  return `<span class="lrt-th-icons">${got.map((u) => `<i class="lrt-ic-mask" style="-webkit-mask-image:${esc2(u)};mask-image:${esc2(u)}"></i>`).join("")}</span>`;
}
function choiceThumb(part, id) {
  const q = (v) => safe(v).replace(/"/g, "'");
  if (part === "colours") {
    const raw = store().palettes?.[id]?.colors || BUILTIN_PALETTES[id]?.colors;
    if (!raw) return "";
    const c = completePalette(structuredClone(raw)), k = (x) => safe(c[x]) || "transparent";
    return `<span class="lrt-th-pal" style="background:${k("bg")}"><span style="background:${k("bubbleChar")};border-color:${k("rule")}"><b style="color:${k("gold")}">Evie</b><i style="color:${k("text")}"><q style="color:${k("quote")}">"Stay."</q> she says</i></span><span class="lrt-th-pal-u" style="background:${k("bubbleUser")}"></span></span>`;
  }
  if (part === "text") {
    const f = store().fontSets?.[id] || BUILTIN_FONT_SETS[id] || {};
    if (f.fontCss && $id3("lrt-body")?.dataset.page === "p-text") loadFontCss(id, f.fontCss);
    return `<span class="lrt-th-font"><b style="font-family:${q(f.headingFont)}">Evie</b><i style="font-family:${q(f.chatFont)}">"It would be rude."</i></span>`;
  }
  if (part === "breaks") {
    ensureBreakThumbCss();
    return breakThumb(id);
  }
  if (part === "bg") return id === "none" ? '<i class="fa-solid fa-ban lrt-hc-ic"></i>' : id === "look" ? `<i class="lrt-brk-own">this theme's</i>` : `<img class="lrt-th-scene" src="${assetUrl(`assets/scenes/${id}.webp`)}" alt="" loading="lazy">`;
  if (part === "icons") return iconThumb(id);
  return "";
}
function renderChoices() {
  const body = $id3("lrt-body");
  if (!body) return;
  const s = store(), p = active();
  renderThemePick(s);
  renderHome(s, p);
  for (const el2 of body.querySelectorAll(".lrt-gal[data-part]")) renderGallery(el2, s, p);
  for (const el2 of body.querySelectorAll(".lrt-gal-place")) renderPlace(el2);
  renderThemes(s, p);
}
function renderThemePick(s) {
  const sel2 = $id3("lrt-cz-theme");
  if (!sel2) return;
  const cur2 = effectiveId();
  const html = Object.entries(s.profiles).map(([id, t]) => `<option value="${esc2(id)}"${id === cur2 ? " selected" : ""}>${t.locked ? "🔒 " : ""}${esc2(t.name || "Theme")}${isUnsaved(id) ? " •" : ""}</option>`).join("");
  if (sel2.dataset.html !== html) {
    sel2.innerHTML = html;
    sel2.dataset.html = html;
  }
  sel2.value = cur2;
}
function inUse(s, p, part) {
  if (ROWS.has(part)) {
    const id = picked(p, part);
    return { id, name: styleLabel(s, part, id), origin: originOf(s, part, id), thumb: thumb(part, id), n: ROW_PARTS[part].changed(p).length, rest: restOf(p, part) };
  }
  if (part === "breaks") {
    const id = breakOf(p);
    return { id, name: breakName(id), origin: id ? BREAKS.find(([k]) => k === id)?.[2] || "" : "set on the rows", thumb: choiceThumb(part, id), n: 0, rest: "" };
  }
  const c = selectChoices(part), e = [...c.mine, ...c.built].find((x) => x.id === c.cur);
  const own = { text: "This theme's own fonts", colours: "This theme's own colours" }[part];
  if (part === "icons") {
    const e2 = [...c.mine, ...c.built].find((x) => x.id === c.cur);
    return { id: c.cur, name: e2?.name || "—", origin: "for every theme, saved as you pick (not part of a theme)", thumb: choiceThumb(part, c.cur), n: 0, rest: "" };
  }
  return { id: c.cur, name: e?.name || own || "—", origin: c.mine.some((x) => x.id === c.cur) ? "yours" : e?.note || (e ? "" : "changed from its set"), thumb: choiceThumb(part, c.cur), n: 0, rest: "" };
}
function renderHome(s, p) {
  const box = $id3("lrt-home");
  if (!box || box.closest("[hidden]")) return;
  const cards = PART_PAGES.map(([part, pg, name2, icon]) => {
    const u = inUse(s, p, part);
    return `<button type="button" class="lrt-hc${u.rest ? " is-resting" : ""}" data-goto="${pg}"${u.rest ? ` title="${esc2(REST_NOTE[u.rest])}"` : ""}>
          <span class="lrt-hc-thumb">${u.thumb}</span>
          <span class="lrt-hc-meta"><small>${esc2(name2)}</small><b>${esc2(u.name)}</b><em>${u.rest ? `<i class="fa-solid fa-moon"></i> resting: ${u.rest === "pcard" ? "the portrait card is on" : "a brought-in design is on"}` : esc2(u.origin) + (u.n ? `${u.origin ? " · " : ""}${u.n} changed` : "")}</em></span></button>`;
  }).join("");
  const html = `<div class="lrt-home-head"><h2>${esc2(p.name)} is using</h2><span>Click a part to pick another style for it, or make your own.</span></div>
      <div class="lrt-hcs">${cards}
        <button type="button" class="lrt-hc lrt-hc-save" data-goto="themes"><span class="lrt-hc-meta"><b>Save these picks as a theme</b><em>Saves one pick per part, with the colours and fonts, as a theme you can switch to, share or export.</em></span></button>
      </div>
      <p class="lrt-note">"yours" means a style you saved. Each part's detailed rows are on its page, under Edit rows.</p>`;
  if (box.dataset.html !== html) {
    box.innerHTML = html;
    box.dataset.html = html;
  }
}
function card(part, e, cur2, s) {
  const on2 = e.id === cur2;
  const mine = e.id.startsWith("my:"), owned = mine && !!s[ROW_PARTS[part]?.key]?.[e.id.slice(3)]?.owner;
  const th = ROWS.has(part) ? thumb(part, e.id) : choiceThumb(part, e.id);
  return `<div class="lrt-sc${on2 ? " is-on" : ""}" data-part="${part}" data-id="${esc2(e.id)}">
        <button type="button" class="lrt-sc-use" data-use="${esc2(e.id)}" title="${on2 ? "In use" : "Use this for the " + esc2(PART_NAME[part].toLowerCase())}${e.tip ? " · " + esc2(e.tip) : ""}" aria-pressed="${on2}">
          <span class="lrt-sc-thumb">${th}</span>
          <span class="lrt-sc-meta"><b>${esc2(e.name)}${on2 ? ' <i class="fa-solid fa-check"></i>' : ""}</b><small>${esc2(e.note)}</small></span>
        </button>
        ${mine && !owned ? `<span class="lrt-sc-tools"><button type="button" data-ren="${esc2(e.id)}" title="Rename" aria-label="Rename"><i class="fa-solid fa-pen"></i></button><button type="button" data-del="${esc2(e.id)}" title="Delete" aria-label="Delete"><i class="fa-solid fa-trash"></i></button></span>` : ""}
      </div>`;
}
function renderGallery(el2, s, p) {
  const part = el2.dataset.part, id = effectiveId(), u = inUse(s, p, part);
  let mine, built5, cur2 = u.id;
  if (ROWS.has(part)) {
    const lib = s[ROW_PARTS[part].key] || {}, seen = /* @__PURE__ */ new Set();
    mine = yours(s, part, true).filter((y) => !y.owner || y.owner === id).filter((y) => {
      if (y.id === cur2) return true;
      const sig4 = y.name + "|" + JSON.stringify(lib[y.id.slice(3)]?.preset || {});
      if (seen.has(sig4)) return false;
      seen.add(sig4);
      return true;
    }).map((y) => ({ id: y.id, name: y.name, note: y.owner ? "this theme's own" : "yours" }));
    built5 = builtIns()[part].map((e) => ({ id: e.id, name: e.name, note: e.desc || "" }));
    if (!cur2.startsWith("my:") && !built5.some((e) => e.id === cur2)) cur2 = builtIns()[part].find((b) => b.sameAs.includes(cur2))?.id || cur2;
  } else ({ mine, built: built5 } = selectChoices(part));
  if (el2.closest(".lrt-tab-panel") && !el2.closest(".lrt-tab-panel").hidden) renderTop(el2, s, p, u);
  const html = `
      ${u.rest ? `<div class="lrt-gal-rest"><i class="fa-solid fa-moon"></i><span>${esc2(REST_NOTE[u.rest])}</span>${u.rest === "pcard" ? '<button type="button" class="menu_button lrt-cz-tool" data-pcardoff="1">Turn the portrait card off</button>' : '<button type="button" class="menu_button lrt-cz-tool" data-goto="p-box|box">Go to Design</button>'}</div>` : ""}
      ${mine.length ? `<div class="lrt-gal-row"><h4 class="lrt-gal-h">Current</h4><span>${mine.length} style${mine.length === 1 ? "" : "s"}</span></div><div class="lrt-scs">${mine.map((e) => card(part, e, cur2, s)).join("")}</div>` : ""}
      <div class="lrt-gal-row"><h4 class="lrt-gal-h">Styles</h4><span>${built5.length} ${{ text: "font sets", colours: "palettes", breaks: "scene breaks", bg: "scenes", icons: "icon sets" }[part] || "to pick from"}</span></div>
      <div class="lrt-scs">${built5.map((e) => card(part, e, cur2, s)).join("")}</div>`;
  if (el2.dataset.html !== html) {
    el2.innerHTML = html;
    el2.dataset.html = html;
  }
}
var NEW_STYLE = { colours: "lrt-palette-save", text: "lrt-fontset-save" };
function renderTop(el2, s, p, u) {
  const part = el2.dataset.part, editing2 = $id3("lrt-body")?.classList.contains("lrt-cz-editing");
  const canNew = ROWS.has(part) || NEW_STYLE[part];
  const put = (box, html) => {
    if (box && box.dataset.html !== html) {
      box.innerHTML = html;
      box.dataset.html = html;
    }
  };
  put($id3("lrt-pp-top"), `<h2><i class="fa-solid ${esc2(el2.dataset.icon)}"></i>${esc2(el2.dataset.title)}</h2><span class="lrt-pp-desc">${esc2(el2.dataset.desc)}</span><span class="lrt-pp-sp"></span>
        ${canNew ? `<button type="button" class="menu_button lrt-cz-tool lrt-pp-new" data-newstyle="${part}" title="${ROWS.has(part) ? "A new style of your own, starting from the one in use, and open its rows" : "Save the one in use as your own, to use on any theme"}"><i class="fa-solid fa-plus"></i>New style</button>` : ""}`);
  const changed2 = u.n ? `${u.n} row${u.n === 1 ? "" : "s"} changed from ${esc2(styleLabel(s, part, ROW_PARTS[part].fromOf(p)))}. ` : "";
  put($id3("lrt-pp-now"), `<small>In use</small><b>${esc2(u.name)}</b>
        <em>${u.origin ? esc2(u.origin) + ". " : ""}${changed2}${ROWS.has(part) && !u.n && !String(u.id).startsWith("my:") ? "Change any row and it becomes your own style." : ""}</em>
        <span class="lrt-gal-acts">
          <button type="button" class="menu_button lrt-cz-tool${editing2 ? " is-on" : ""}" data-rows="1" aria-expanded="${!!editing2}"><i class="fa-solid fa-sliders"></i>${editing2 ? "Done" : "Edit rows"}</button>
          ${ROWS.has(part) ? `<button type="button" class="menu_button lrt-cz-tool" data-keep="${part}" title="Keep the ${esc2(PART_NAME[part].toLowerCase())} as it is now as a style of your own, to use on any theme"><i class="fa-solid fa-copy"></i>Duplicate</button>` : ""}
        </span>
        <p class="lrt-pp-help">${ROWS.has(part) || TRY_SET[part] ? "Point at a style below to try it; click it to use it." : "Click a style below to use it."} <b>Edit rows</b> lets you change this part setting by setting (its font, colours, size and so on).</p>`);
  renderEdTools(el2.closest(".lrt-tab-panel"));
  put($id3("lrt-ed-bar"), `<button type="button" class="menu_button lrt-cz-tool lrt-ed-done" data-rows="1" title="Back to the styles for the ${esc2(PART_NAME[part].toLowerCase())}"><i class="fa-solid fa-arrow-left"></i>Back to styles</button>
        <span><small>Editing</small><b title="${esc2(u.name)}">${esc2(u.name)}</b></span><span class="lrt-pp-sp"></span>
        ${ROWS.has(part) ? `<button type="button" class="menu_button lrt-cz-tool" data-keep="${part}"><i class="fa-solid fa-copy"></i>Save as a style</button>` : ""}`);
}
function renderEdTools(panel) {
  const box = $id3("lrt-ed-tools");
  if (!box || !panel || box.dataset.page === panel.dataset.tabPanel) return;
  box.dataset.page = panel.dataset.tabPanel;
  document.querySelectorAll("#lrt-body .lrt-ed-miss").forEach((n) => n.classList.remove("lrt-ed-miss"));
  const heads = [];
  for (const sec of panel.querySelectorAll(":scope > .lrt-row-sec")) {
    const t = sec.querySelector(":scope > .lrt-sec-head span")?.textContent.trim();
    if (!sec.id) sec.id = "lrt-rs-" + sec.dataset.sec;
    heads.push({ id: sec.id, t, top: true, sec: sec.id });
    sec.querySelectorAll("h5.lrt-subhead, .lrt-sub > h5").forEach((h, i) => {
      if (!h.id) h.id = `lrt-rs-${sec.dataset.sec}-${i}`;
      heads.push({ id: h.id, t: h.textContent.trim(), sec: sec.id });
    });
  }
  box.innerHTML = `<label class="lrt-ed-find"><i class="fa-solid fa-magnifying-glass"></i><input type="search" placeholder="Find in ${esc2(panel.querySelector(".lrt-gal")?.dataset.title || "this part")}…" aria-label="Find in this part"><button type="button" class="lrt-ed-clear" title="Clear" hidden><i class="fa-solid fa-xmark"></i></button></label>
        <nav class="lrt-ed-jump" aria-label="Jump to">
          <div class="lrt-ed-tops">${heads.filter((h) => h.t && h.top).map((h) => `<button type="button" class="is-top" data-jump="${esc2(h.id)}" data-sec="${esc2(h.sec)}">${esc2(h.t)}</button>`).join("")}</div>
          <div class="lrt-ed-subs">${heads.filter((h) => h.t && !h.top).map((h) => `<button type="button" data-jump="${esc2(h.id)}" data-sec="${esc2(h.sec)}" hidden>${esc2(h.t)}</button>`).join("")}</div>
        </nav>
        <p class="lrt-ed-none" hidden>Nothing here matches. Try the search at the top for every part.</p>`;
}
function findInPart(q) {
  const panel = $id3("lrt-body")?.querySelector(".lrt-tab-panel.show-rows:not([hidden])");
  if (!panel) return;
  const words2 = q.toLowerCase().split(/\s+/).filter(Boolean);
  let any = false;
  for (const sec of panel.querySelectorAll(":scope > .lrt-row-sec")) {
    let secHit = false;
    sec.querySelectorAll(".lrt-item, .lrt-sc").forEach((it) => {
      const hit = !words2.length || words2.every((w) => it.textContent.toLowerCase().includes(w));
      it.classList.toggle("lrt-ed-miss", !hit);
      secHit ||= hit;
    });
    sec.querySelectorAll("h5.lrt-subhead").forEach((h) => {
      let n = h.nextElementSibling, hit = false;
      while (n && !n.matches("h5.lrt-subhead")) {
        if (n.matches(".lrt-item:not(.lrt-ed-miss)") || n.querySelector?.(".lrt-item:not(.lrt-ed-miss)")) hit = true;
        n = n.nextElementSibling;
      }
      h.classList.toggle("lrt-ed-miss", !!words2.length && !hit);
    });
    sec.classList.toggle("lrt-ed-miss", !!words2.length && !secHit);
    any ||= secHit;
  }
  const tools = $id3("lrt-ed-tools");
  tools?.querySelector(".lrt-ed-none")?.toggleAttribute("hidden", any || !words2.length);
  tools?.querySelector(".lrt-ed-clear")?.toggleAttribute("hidden", !words2.length);
  tools?.querySelector(".lrt-ed-jump")?.toggleAttribute("hidden", !!words2.length);
  $id3("lrt-body").querySelector(".lrt-cz-scroll").scrollTop = 0;
}
function markJump() {
  const sc = $id3("lrt-body")?.querySelector(".lrt-cz-scroll"), nav = $id3("lrt-ed-tools")?.querySelector(".lrt-ed-jump");
  if (!sc || !nav || !$id3("lrt-body").classList.contains("lrt-cz-editing")) return;
  const top = sc.getBoundingClientRect().top + 12;
  const past = (b) => {
    const el2 = document.getElementById(b.dataset.jump);
    return el2 && el2.offsetParent && el2.getBoundingClientRect().top <= top;
  };
  const tops = [...nav.querySelectorAll(".lrt-ed-tops [data-jump]")];
  const curTop = tops.filter(past).pop() || tops[0];
  const secId = curTop?.dataset.sec;
  const subs = [...nav.querySelectorAll(".lrt-ed-subs [data-jump]")];
  subs.forEach((b) => {
    b.hidden = b.dataset.sec !== secId;
  });
  const curSub = subs.filter((b) => !b.hidden && past(b)).pop();
  for (const b of [...tops, ...subs]) b.classList.toggle("is-on", b === curTop || b === curSub);
  nav.querySelector(".lrt-ed-subs").toggleAttribute("hidden", !subs.some((b) => !b.hidden));
}
var PLACE_THUMB = {
  own: '<span class="lrt-th-place"><b>Evie</b><i></i></span>',
  edge: '<span class="lrt-th-place is-edge"><i><b>Evie</b></i></span>',
  above: '<span class="lrt-th-place is-above"><b>Evie</b><i></i></span>'
};
var PLACE_NOTE = { own: "Where the message box style puts it, usually above the text", edge: "In a tab that sits across the box's top edge", above: "In a folder tab standing on top of the box" };
function renderPlace(el2) {
  const seg = document.querySelector(`#lrt-body [data-seg="${el2.dataset.seg}"]`);
  if (!seg) return;
  const cur2 = seg.querySelector('[aria-checked="true"]')?.dataset.v || "own";
  const html = `<div class="lrt-gal-row"><h4 class="lrt-gal-h">Where the name sits</h4><span>the tab's shape, fill and colours are under Edit rows</span></div>
      <div class="lrt-scs">${[...seg.querySelectorAll("[data-v]")].map((b) => `<div class="lrt-sc${b.dataset.v === cur2 ? " is-on" : ""}"><button type="button" class="lrt-sc-use" data-place="${esc2(b.dataset.v)}" aria-pressed="${b.dataset.v === cur2}">
          <span class="lrt-sc-thumb">${PLACE_THUMB[b.dataset.v] || ""}</span><span class="lrt-sc-meta"><b>${esc2(b.textContent.trim())}${b.dataset.v === cur2 ? ' <i class="fa-solid fa-check"></i>' : ""}</b><small>${esc2(PLACE_NOTE[b.dataset.v] || "")}</small></span></button></div>`).join("")}</div>`;
  if (el2.dataset.html !== html) {
    el2.innerHTML = html;
    el2.dataset.html = html;
  }
}
function swatches(p) {
  const c = p.colors || {};
  return `<span class="lrt-sw">${["bg", "surface", "gold", "quote", "text"].map((k) => `<i style="background:${safe(c[k]) || "transparent"}"></i>`).join("")}</span>`;
}
function renderThemes(s, p) {
  const list2 = $id3("lrt-th-mine");
  if (!list2 || list2.closest("[hidden]")) return;
  const cur2 = effectiveId();
  const mine = Object.entries(s.profiles).map(([id, t]) => `
        <button type="button" class="lrt-tr${id === cur2 ? " is-on" : ""}" data-theme="${esc2(id)}">
          ${swatches(t)}
          <span><b>${esc2(t.name || "Theme")}</b><small>${t.locked ? '<i class="fa-solid fa-lock"></i> ' : ""}${id === cur2 ? "In use" : id === s.phoneTheme ? "Used on phones" : "Click to switch"}${isUnsaved(id) ? " · unsaved" : ""}</small></span>
          ${id === cur2 ? '<i class="fa-solid fa-circle lrt-tr-dot"></i>' : ""}
        </button>`).join("");
  const starters = FINISHES.map(([id, name2]) => `<button type="button" class="lrt-st" data-newfrom="${esc2(id)}" title="A new theme of your own, starting from ${esc2(name2)}">${swatches(DEFAULT_PROFILES[id] || Object.values(DEFAULT_PROFILES).find((t) => t.look === id) || {})}<b>${esc2(name2)}</b></button>`).join("");
  const rows = PART_PAGES.map(([part, pg, name2]) => {
    const u = inUse(s, p, part);
    return `<div class="lrt-tp"><span>${esc2(name2)}</span><b>${esc2(u.name)}${part === "colours" ? " " + swatches(p) : ""}</b><small>${esc2(u.origin)}</small><button type="button" class="lrt-tp-ch" data-goto="${pg}">Change</button></div>`;
  }).join("");
  const put = (el2, html) => {
    if (el2 && el2.dataset.html !== html) {
      el2.innerHTML = html;
      el2.dataset.html = html;
    }
  };
  put(list2, mine);
  put($id3("lrt-th-starters"), starters);
  put($id3("lrt-thd-rows"), rows);
  const nm = $id3("lrt-thd-name");
  if (nm) nm.textContent = p.name || "Theme";
  const bd = $id3("lrt-thd-badge");
  if (bd) bd.textContent = p.locked ? "Locked" : isUnsaved(cur2) ? "In use · unsaved" : "In use";
}
function useStyle(part, id) {
  const s = store(), p = active(), R5 = ROW_PARTS[part], PT2 = PARTS[part === "avatar" ? "avatar" : part];
  const cur2 = p.picks?.[part];
  if (cur2?.startsWith("my:")) {
    const st = s[R5.key]?.[cur2.slice(3)];
    if (st?.owner) {
      delete st.owner;
      toastr.info(`Your ${PART_NAME[part].toLowerCase()} is kept under Current as "${st.name}".`);
    }
  }
  PT2.startFrom(p, id, false);
  PT2.settle?.(p, "");
  commit();
  syncPanel();
}
function useChoice(part, id) {
  if (part === "breaks") {
    setBreak(active(), id);
    commit();
    syncPanel();
    return;
  }
  const sel2 = SELECT[part]?.();
  if (!sel2) return;
  sel2.value = id;
  sel2.dispatchEvent(new Event("change", { bubbles: true }));
}
async function newStyle(part) {
  if (NEW_STYLE[part]) {
    $id3(NEW_STYLE[part])?.click();
    return;
  }
  if (await keepStyle(part)) showRows(true);
}
async function keepStyle(part) {
  const p = active(), R5 = ROW_PARTS[part];
  const nm = await ctx().Popup.show.input("Save as a style", `A name for this ${PART_NAME[part].toLowerCase()} style. It shows under Current on every theme.`, `${p.name} ${PART_NAME[part].toLowerCase()}`);
  if (!nm) return false;
  const s = store(), nid = "s" + Math.random().toString(36).slice(2, 8);
  (s[R5.key] ??= {})[nid] = { name: String(nm).trim().slice(0, 40), part, preset: R5.snapshot(p) };
  R5.setFrom(p, "my:" + nid);
  commit();
  syncPanel();
  toastr.success(`Saved as "${String(nm).trim().slice(0, 40)}".`);
  return true;
}
async function renameStyle(part, id) {
  const st = store()[ROW_PARTS[part].key]?.[id.slice(3)];
  if (!st) return;
  const nm = await ctx().Popup.show.input("Rename style", "", st.name);
  if (!nm) return;
  st.name = String(nm).trim().slice(0, 40);
  commit();
  syncPanel();
}
async function deleteStyle(part, id) {
  const s = store(), lib = s[ROW_PARTS[part].key], st = lib?.[id.slice(3)];
  if (!st) return;
  const users = Object.values(s.profiles).filter((t) => ROW_PARTS[part].fromOf(t) === id).map((t) => t.name);
  const msg = users.length ? `Themes that start from it keep their look: ${esc2(users.join(", "))}.` : "";
  if (!await ctx().Popup.show.confirm(`Delete "${esc2(st.name)}"?`, msg)) return;
  for (const t of Object.values(s.profiles)) if (ROW_PARTS[part].fromOf(t) === id) ROW_PARTS[part].setFrom(t, t.look || "none");
  delete lib[id.slice(3)];
  commit();
  syncPanel();
}
var trying = null;
var tryTimer = 0;
var endTimer = 0;
var canHover = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
function restoreTry() {
  const p = store().profiles[trying.pid];
  if (p) {
    for (const k of Object.keys(p)) delete p[k];
    Object.assign(p, structuredClone(trying.snap));
  }
  if (trying.ui) store().ui.icons = structuredClone(trying.ui);
}
var setIn = (o, path, v) => {
  const ks = path.split(".");
  let t = o;
  for (const k of ks.slice(0, -1)) t = t[k] ??= {};
  t[ks.at(-1)] = v;
};
var TRY_SET = {
  text: (p, id) => {
    const f = store().fontSets?.[id] || BUILTIN_FONT_SETS[id];
    if (!f) return;
    p.urls ??= {};
    if (p.names && !p.names.font && p.urls.headingFont) p.names.font = p.urls.headingFont;
    for (const k of FONT_SET_KEYS) p.urls[k] = f[k] || "";
    p.fontSet = id;
  },
  colours: (p, id) => {
    const pal2 = store().palettes?.[id] || BUILTIN_PALETTES[id];
    if (!pal2) return;
    const kept = Object.fromEntries(["paper", "head", "chatText", "userText", "userQuote", "userEm"].filter((k) => p.colors?.[k] && !pal2.colors?.[k]).map((k) => [k, p.colors[k]]));
    p.colors = { ...completePalette(structuredClone(pal2.colors)), ...kept };
    p.palette = id;
  },
  breaks: (p, id) => setBreak(p, id),
  bg: (p, id) => setIn(p, "glass.scene", id),
  icons: (p, id) => {
    store().ui.icons ??= {};
    store().ui.icons.set = id;
  }
};
function tryStyle(part, id) {
  const p = active();
  if (trying && trying.key === part + "|" + id) return;
  if (trying) restoreTry();
  else trying = { pid: effectiveId(), snap: structuredClone(p) };
  trying.key = part + "|" + id;
  if (part === "icons" && !trying.ui) trying.ui = structuredClone(store().ui.icons || {});
  if (TRY_SET[part]) {
    try {
      TRY_SET[part](p, id);
    } catch (err) {
      console.warn("[Yggdrasil] try style", err);
    }
    apply();
    document.getElementById("lrt-body")?.classList.add("lrt-trying");
    return;
  }
  if (picked(p, part) === id) {
    apply();
    return;
  }
  try {
    PARTS[part].startFrom(p, id, false);
    PARTS[part].settle?.(p, "");
  } catch (err) {
    console.warn("[Yggdrasil] try style", err);
  }
  apply();
  document.getElementById("lrt-body")?.classList.add("lrt-trying");
}
function endTry() {
  clearTimeout(tryTimer);
  clearTimeout(endTimer);
  if (!trying) return;
  restoreTry();
  trying = null;
  document.getElementById("lrt-body")?.classList.remove("lrt-trying");
  apply();
}
function switchTheme(id) {
  const sel2 = $id3("lrt-profile");
  if (!sel2 || !store().profiles[id]) return;
  sel2.value = id;
  $(sel2).trigger("change");
}
function bindChoices() {
  const bodyEl = $id3("lrt-body");
  bodyEl.addEventListener("input", (e) => {
    if (e.target.closest(".lrt-ed-find")) findInPart(e.target.value);
  });
  bodyEl.addEventListener("click", (e) => {
    const j = e.target.closest("[data-jump]");
    if (j) {
      const t = document.getElementById(j.dataset.jump);
      t?.scrollIntoView({ block: "start", behavior: "smooth" });
      setTimeout(markJump, 450);
      return;
    }
    if (e.target.closest(".lrt-ed-clear")) {
      const inp = $id3("lrt-ed-tools").querySelector("input");
      inp.value = "";
      findInPart("");
      inp.focus();
    }
  });
  bodyEl.querySelector(".lrt-cz-scroll")?.addEventListener("scroll", () => requestAnimationFrame(markJump), { passive: true });
  const body = $id3("lrt-body");
  body.addEventListener("click", (e) => {
    const t = e.target.closest("[data-use], [data-keep], [data-ren], [data-del], [data-theme], [data-newfrom], [data-press], [data-pcardoff], [data-rows], [data-newstyle], [data-place]");
    if (!t || !body.contains(t)) return;
    const part = t.closest("[data-part]")?.dataset.part;
    if (t.dataset.use) {
      endTry();
      if (ROWS.has(part)) useStyle(part, t.dataset.use);
      else useChoice(part, t.dataset.use);
    } else if (t.dataset.rows) {
      const inp = $id3("lrt-ed-tools")?.querySelector("input");
      if (inp?.value) {
        inp.value = "";
        findInPart("");
      }
      showRows(!$id3("lrt-body").classList.contains("lrt-cz-editing"));
      requestAnimationFrame(markJump);
    } else if (t.dataset.newstyle) newStyle(t.dataset.newstyle);
    else if (t.dataset.place) {
      document.querySelector(`#lrt-body [data-seg="onbox.tab"] [data-v="${CSS.escape(t.dataset.place)}"]`)?.click();
      setTimeout(renderChoices, 60);
    } else if (t.dataset.keep) keepStyle(t.dataset.keep);
    else if (t.dataset.ren) renameStyle(part, t.dataset.ren);
    else if (t.dataset.del) deleteStyle(part, t.dataset.del);
    else if (t.dataset.theme) switchTheme(t.dataset.theme);
    else if (t.dataset.newfrom) newTheme(t.dataset.newfrom);
    else if (t.dataset.press) $id3(t.dataset.press)?.click();
    else if (t.dataset.pcardoff) {
      const p = active();
      p.pcard ??= {};
      p.pcard.on = false;
      commit();
      syncPanel();
      toastr.info("Portrait card off. Message box → Edit rows → Portrait card turns it back on.");
    }
  });
  $id3("lrt-cz-theme")?.addEventListener("change", function() {
    endTry();
    switchTheme(this.value);
  });
  body.addEventListener("mouseover", (e) => {
    if (!canHover()) return;
    const c = e.target.closest(".lrt-sc-use");
    if (!c) return;
    clearTimeout(endTimer);
    clearTimeout(tryTimer);
    const part = c.closest("[data-part]")?.dataset.part, id = c.dataset.use;
    if (!ROWS.has(part) && !TRY_SET[part]) return;
    tryTimer = setTimeout(() => tryStyle(part, id), 140);
  });
  body.addEventListener("mouseout", (e) => {
    if (!e.target.closest?.(".lrt-sc-use") || e.relatedTarget?.closest?.(".lrt-sc-use")) return;
    clearTimeout(tryTimer);
    endTimer = setTimeout(endTry, 120);
  });
}

// ../ygg/src/features/worldband.js
var $id4 = (id) => document.getElementById(id);
var cfg2 = () => ui()?.band || {};
var enabled2 = () => document.documentElement.classList.contains("lrt-on") && !!store()?.enabled && !!cfg2().on;
var esc3 = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
var ctx2 = () => {
  try {
    return SillyTavern.getContext();
  } catch {
    return null;
  }
};
var FOLD = ["extensionTopBarToggleConnectionProfiles", "extensionTopBarChatManager", "extensionTopBarNewChat", "extensionTopBarRenameChat", "extensionTopBarDeleteChat", "extensionTopBarCloseChat"];
function latestTracker() {
  const chat = ctx2()?.chat ?? [];
  for (let i = chat.length - 1; i >= 0; i--) {
    const t = globalThis.Scribe?.trackerOf ? globalThis.Scribe.trackerOf(chat[i]) : chat[i]?.tracker;
    if (t && typeof t === "object" && Object.keys(t).length) return t;
  }
  return null;
}
var str = (v) => (Array.isArray(v) ? v.join(", ") : typeof v === "string" || typeof v === "number" ? String(v) : "").trim();
var pick2 = (t, ...keys) => {
  for (const k of keys) {
    const v = str(t?.[k]);
    if (v) return v;
  }
  return "";
};
function lw() {
  const L2 = window.LivingWorld;
  if (!L2?.state) return null;
  try {
    const set2 = L2.settings?.() || {};
    if (set2.enabled === false) return null;
    const st = L2.state();
    return st ? { st, set: set2 } : null;
  } catch {
    return null;
  }
}
var pretty = (id) => {
  const s = String(id).replace(/[-_]+/g, " ").trim();
  return s ? s[0].toUpperCase() + s.slice(1) : s;
};
function meters(L2) {
  if (!L2 || L2.set?.meters?.on === false) return [];
  try {
    const m = window.LivingWorld?.meters?.();
    if (Array.isArray(m)) return m.filter((x) => Number.isFinite(x?.value));
  } catch {
  }
  return Object.entries(L2.st.meters || {}).filter(([, v]) => Number.isFinite(v)).map(([id, value]) => ({ id, label: pretty(id), value }));
}
function writing2(L2) {
  if (!L2) return null;
  try {
    const p = window.LivingWorld?.progress?.();
    const on2 = window.LivingWorld?.generating?.();
    if (p && p.done && p.done !== "ok") return { fail: p.done === "stopped" ? "Stopped" : "Couldn't write it", msg: String(p.msg || "") };
    if (on2 || p && !p.done) return { label: String(p?.label || "an event") };
  } catch {
  }
  return null;
}
var STAGE = { breaking: "Breaking", developing: "Developing", resolved: "Over" };
var TIER = { news: "News", rumor: "Rumor", cast: "Cast", world: "World", cosmic: "Cosmic" };
var stageText = (ev) => (ev.stage === "developing" ? ev.text?.developing : ev.stage === "resolved" ? ev.text?.resolved : ev.text?.breaking) || "";
function gather() {
  const t = latestTracker();
  const L2 = lw();
  const active2 = (L2?.st?.active || []).filter((e) => e && e.title);
  const live = active2.filter((e) => e.stage !== "resolved");
  return {
    time: pick2(t, "Time", "time"),
    place: pick2(t, "Location", "location"),
    weather: pick2(t, "Weather", "weather"),
    elapsed: pick2(t, "TimeElapsed", "timeElapsed"),
    you: String(ctx2()?.name1 || ""),
    npcs: t?.NPCs && typeof t.NPCs === "object" ? Object.keys(t.NPCs) : [],
    present: Array.isArray(t?.CharactersPresent) ? t.CharactersPresent.map(str).filter(Boolean) : str(t?.CharactersPresent).split(/\s*[,;]\s*/).filter(Boolean),
    lw: !!L2,
    events: active2,
    lead: live[live.length - 1] || active2[active2.length - 1] || null,
    pending: (L2?.st?.pending || []).length,
    meters: meters(L2),
    writing: writing2(L2)
  };
}
function hourOf(time) {
  const m = String(time).toLowerCase().match(/(\d{1,2}):(\d{2})\s*(am|pm)?/);
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (m[3] === "pm") h += 12;
  else if (!m[3]) h = Number(m[1]);
  return h;
}
var timeIcon = (time) => {
  const h = hourOf(time);
  return h === null ? "fa-clock" : h >= 6 && h < 19 ? "fa-sun" : "fa-moon";
};
function weatherIcon(w) {
  const s = String(w).toLowerCase();
  if (/thunder|storm|lightning/.test(s)) return "fa-cloud-bolt";
  if (/snow|sleet|blizzard|flurr/.test(s)) return "fa-snowflake";
  if (/rain|drizzle|shower|downpour/.test(s)) return "fa-cloud-rain";
  if (/fog|mist|haze|smog/.test(s)) return "fa-smog";
  if (/wind|gust|breez/.test(s)) return "fa-wind";
  if (/overcast|cloud|grey|gray/.test(s)) return "fa-cloud";
  if (/clear|sun|bright|fair/.test(s)) return "fa-sun";
  return "fa-cloud-sun";
}
function splitTime(time) {
  const m = time.match(/\b\d{1,2}:\d{2}(?::\d{2})?\s*(?:[ap]\.?m\.?)?/i);
  if (m) {
    const rest = (time.slice(0, m.index) + " " + time.slice(m.index + m[0].length)).replace(/\s*[;,]\s*(?=[;,]|$)/g, "").replace(/^[\s;,\-–·]+|[\s;,\-–·]+$/g, "").replace(/\s{2,}/g, " ");
    return [m[0].trim(), rest];
  }
  const i = time.search(/[;,]|\s\(|\s-\s/);
  return i > 0 ? [time.slice(0, i).trim(), time.slice(i).replace(/^[;,\s-]+/, "").trim()] : [time, ""];
}
var loudest = (ms) => ms.slice().sort((a, b) => Math.abs(b.value - 50) - Math.abs(a.value - 50))[0];
var segs = (v, n = 5) => {
  const on2 = Math.round(v / 100 * n);
  return Array.from({ length: n }, (_, i) => `<i class="${i < on2 ? "on" : ""}"></i>`).join("");
};
function bandHtml(d) {
  const c = cfg2(), parts = [];
  if (c.time !== false && d.time) {
    const [a, b] = splitTime(d.time);
    parts.push(`<span class="lrt-band-it lrt-band-time" title="${esc3(d.time)}"><i class="fa-solid ${timeIcon(d.time)}" aria-hidden="true"></i><b>${esc3(a)}</b>${b ? `<span class="lrt-band-mu">${esc3(b)}</span>` : ""}</span>`);
  }
  if (c.place !== false && d.place) parts.push(`<span class="lrt-band-it lrt-band-place" title="${esc3(d.place)}"><i class="fa-solid fa-location-dot" aria-hidden="true"></i><span>${esc3(d.place)}</span></span>`);
  if (c.weather !== false && d.weather) parts.push(`<span class="lrt-band-it lrt-band-weather" title="${esc3(d.weather)}"><i class="fa-solid ${weatherIcon(d.weather)}" aria-hidden="true"></i><span>${esc3(d.weather)}</span></span>`);
  if (c.mood !== false && d.meters.length) {
    const m = loudest(d.meters);
    parts.push(`<span class="lrt-band-it lrt-band-mood" title="${esc3(m.label)}: ${Math.round(m.value)} of 100"><span class="lrt-band-mu">${esc3(m.label)}</span><span class="lrt-band-segs" role="img" aria-label="${esc3(m.label)} ${Math.round(m.value)} of 100">${segs(m.value)}</span></span>`);
  }
  let news = "";
  const chip = c.events !== false && d.writing ? d.writing.fail ? `<span class="lrt-band-wait is-fail" title="${esc3(d.writing.msg)}"><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> ${esc3(d.writing.fail)}</span>` : `<span class="lrt-band-wait is-writing"><i class="fa-solid fa-feather-pointed" aria-hidden="true"></i> Writing ${esc3(d.writing.label)}…</span>` : "";
  if (c.events !== false && d.lead) {
    const ev = d.lead, more2 = d.events.length - 1;
    news = `<span class="lrt-band-news" title="${esc3(TIER[ev.tier] || "")} · ${esc3(STAGE[ev.stage] || "")}: ${esc3(stageText(ev))}"><span class="lrt-band-tag is-${esc3(ev.stage || "breaking")}">${esc3(STAGE[ev.stage] || "Breaking")}</span><span class="lrt-band-title">${esc3(ev.title)}</span>${more2 > 0 ? `<span class="lrt-band-mu">+${more2}</span>` : ""}${d.pending ? `<span class="lrt-band-wait" title="Waiting for your OK">${d.pending} waiting</span>` : ""}${chip}</span>`;
  } else if (c.events !== false && (d.pending || chip)) {
    news = `<span class="lrt-band-news">${d.pending ? `<span class="lrt-band-wait">${d.pending} waiting for your OK</span>` : ""}${chip}</span>`;
  }
  const empty = !parts.length && !news;
  return { html: `<span class="lrt-band-items">${parts.join("")}</span>${news}`, empty };
}
var TIER_TONE = { world: "gold", news: "gold", cosmic: "gold", rumor: "violet", cast: "violet" };
var MOOD_SHOW = 5;
function sheetHtml(d) {
  const you = d.you.toLowerCase();
  const named = new Set(d.present.map((n) => n.toLowerCase()));
  const others = d.npcs.filter((n) => !named.has(n.toLowerCase())).length;
  const chips = d.present.map((n) => `<span class="lrt-band-chip">${esc3(n)}${n.toLowerCase() === you ? ' <span class="lrt-band-mu">(you)</span>' : ""}</span>`).join("") + (others ? `<span class="lrt-band-chip is-more" title="${esc3(d.npcs.join(", "))}">+${others} other${others > 1 ? "s" : ""}</span>` : "");
  const scene = `<section class="lrt-band-col"><h3>The scene</h3>
        ${d.place ? `<div class="lrt-band-big">${esc3(d.place)}</div>` : '<div class="lrt-band-none">No scene from Tracker yet.</div>'}
        <div class="lrt-band-lines">${[d.time, d.weather, d.elapsed && `${/^\d/.test(d.elapsed) ? "+" : ""}${d.elapsed} since the last reply`].filter(Boolean).map(esc3).join("<br>")}</div>
        ${chips ? `<div class="lrt-band-chips">${chips}</div>` : ""}</section>`;
  const ms = d.meters.slice().sort((a, b) => Math.abs(b.value - (b.start ?? 50)) - Math.abs(a.value - (a.start ?? 50)));
  const loud = ms[0];
  const rest = ms.length - MOOD_SHOW;
  const mood = ms.length ? `<section class="lrt-band-col"><h3>World mood</h3>${ms.slice(0, MOOD_SHOW).map((m) => `
        <div class="lrt-band-meter"><div><span>${esc3(m.label)}</span><span>${m.low && m.high ? `${esc3(m.low)} ↔ ${esc3(m.high)}` : ""}</span></div>
        <div class="lrt-band-bar" role="img" aria-label="${esc3(m.label)} ${Math.round(m.value)} of 100"><span class="${m === loud ? "is-loud" : ""}" style="width:${Math.max(2, Math.min(100, m.value))}%"></span></div></div>`).join("")}
        ${rest > 0 ? `<div class="lrt-band-none">+${rest} more, holding steady</div>` : ""}</section>` : "";
  const evs = d.lw ? `<section class="lrt-band-col"><h3>Happening off-screen</h3>
        ${d.events.length ? d.events.slice().reverse().map((ev) => `<div class="lrt-band-ev is-${TIER_TONE[ev.tier] || "gold"}${ev.stage === "resolved" ? " is-over" : ""}">
            <span class="lrt-band-evk">${esc3([TIER[ev.tier], ev.tier === "world" && ev.severity, STAGE[ev.stage]].filter(Boolean).join(" · "))}${ev.pulled ? " · in the story" : ""}</span>
            <span class="lrt-band-evh">${esc3(ev.title)}</span>${stageText(ev) ? `<span class="lrt-band-evt">${esc3(stageText(ev))}</span>` : ""}</div>`).join("") : '<div class="lrt-band-none">Nothing happening right now.</div>'}
        ${d.writing && !d.writing.fail ? `<div class="lrt-band-none">Writing ${esc3(d.writing.label)}…</div>` : ""}
        ${d.pending ? `<div class="lrt-band-none">${d.pending} waiting for your OK.</div>` : ""}
        ${window.LivingWorld?.open ? '<button type="button" class="lrt-band-lw">Open Living World</button>' : ""}</section>` : "";
  return `<div class="lrt-band-grip" aria-hidden="true"></div>${scene}${mood}${evs}`;
}
var band = null;
var sheet = null;
var more = null;
var menu = null;
var wide = null;
var sig = "";
var sheetSig = "";
function ensure() {
  if (band) return;
  band = document.createElement("div");
  band.id = "lrt-band";
  band.setAttribute("role", "region");
  band.setAttribute("aria-label", "The world");
  band.innerHTML = '<span class="lrt-band-in"><button type="button" class="lrt-band-bar" aria-pressed="false" title="Show the chat bar: chat name, search and its buttons" aria-label="Show the chat bar"><i class="fa-solid fa-comments" aria-hidden="true"></i></button><button type="button" class="lrt-band-main" aria-expanded="false" aria-controls="lrt-band-sheet"><span class="lrt-band-body"></span><i class="fa-solid fa-chevron-down lrt-band-chev" aria-hidden="true"></i></button></span>';
  band.querySelector(".lrt-band-main").addEventListener("click", () => toggleSheet());
  band.querySelector(".lrt-band-bar").addEventListener("click", () => {
    const h = document.documentElement.classList, show2 = !h.contains("lrt-band-barshow");
    h.toggle("lrt-band-barshow", show2);
    band.querySelector(".lrt-band-bar").setAttribute("aria-pressed", String(show2));
    placeWide();
  });
  wide = document.createElement("div");
  wide.id = "lrt-band-wide";
  wide.setAttribute("aria-hidden", "true");
  document.body.appendChild(wide);
  sheet = document.createElement("div");
  sheet.id = "lrt-band-sheet";
  sheet.hidden = true;
  sheet.setAttribute("role", "dialog");
  sheet.setAttribute("aria-label", "The world");
  sheet.addEventListener("click", (e) => {
    if (e.target.closest(".lrt-band-lw")) {
      toggleSheet(false);
      try {
        window.LivingWorld.open();
      } catch {
      }
    }
  });
  document.body.appendChild(sheet);
}
function ensureMore(top) {
  if (!more) {
    more = document.createElement("button");
    more.type = "button";
    more.id = "lrt-band-more";
    more.className = "fa-solid fa-ellipsis right_menu_button";
    more.title = "More: chat files, profiles, new, rename, delete, close";
    more.setAttribute("aria-label", "More chat actions");
    more.setAttribute("aria-haspopup", "menu");
    more.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMenu();
    });
    menu = document.createElement("div");
    menu.id = "lrt-band-menu";
    menu.setAttribute("role", "menu");
    menu.hidden = true;
    menu.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-press]");
      if (!b) return;
      toggleMenu(false);
      $id4(b.dataset.press)?.click();
    });
    document.body.appendChild(menu);
  }
  if (more.parentElement !== top) top.appendChild(more);
}
function toggleMenu(open4 = menu.hidden) {
  if (!menu) return;
  if (open4) {
    menu.innerHTML = FOLD.map($id4).filter((el2) => el2 && !el2.classList.contains("displayNone")).map((el2) => {
      const icon = [...el2.classList].filter((c) => /^fa-/.test(c)).join(" ");
      return `<button type="button" role="menuitem" data-press="${el2.id}"${el2.classList.contains("not-in-chat") ? " disabled" : ""}><i class="${icon}" aria-hidden="true"></i>${esc3(el2.title)}</button>`;
    }).join("");
    const r = more.getBoundingClientRect();
    menu.style.top = Math.round(r.bottom + 6) + "px";
    menu.style.right = Math.max(8, Math.round(innerWidth - r.right)) + "px";
  }
  menu.hidden = !open4;
  more.setAttribute("aria-expanded", String(open4));
}
function place3() {
  const top = $id4("extensionTopBar"), chat = $id4("chat");
  const layout2 = cfg2().layout || "one";
  const one = layout2 === "one" && !!top;
  const only = layout2 === "band" && !!top;
  const inBar = one && !isPhone();
  const h = document.documentElement.classList;
  h.toggle("lrt-band-onebar", one);
  h.toggle("lrt-band-only", only);
  if (!only) h.remove("lrt-band-barshow");
  if (inBar) {
    const anchor2 = top.querySelector("#extensionTopBarSearchInput");
    if (band.parentElement !== top || band.nextElementSibling !== anchor2) top.insertBefore(band, anchor2 || null);
  } else if (only) {
    if (band.nextElementSibling !== top) top.before(band);
  } else if (top) {
    if (top.nextElementSibling !== band) top.after(band);
  } else if (chat?.parentElement) {
    const before = $id4("lw_ticker")?.parentElement === chat.parentElement ? $id4("lw_ticker") : chat;
    if (band.nextElementSibling !== before) chat.parentElement.insertBefore(band, before);
  }
  band.classList.toggle("is-inbar", inBar);
  band.classList.toggle("has-bar", only);
  const full2 = !inBar && !isPhone() && cfg2().width !== "chat";
  band.classList.toggle("is-full", full2);
  if (one) ensureMore(top);
  else more?.remove();
  placeWide();
}
function railEdges() {
  const h = document.documentElement;
  if (!h.classList.contains("lrt-menu-rail") || h.classList.contains("lrt-rail-h")) return [0, 0];
  const sp = parseFloat(getComputedStyle(h).getPropertyValue("--lrt-rail-space")) || 0;
  return h.classList.contains("lrt-rail-right") ? [0, sp] : [sp, 0];
}
function placeWide() {
  if (!wide) return;
  const on2 = band?.classList.contains("is-full") && !band.classList.contains("is-empty") && band.isConnected;
  wide.hidden = !on2;
  if (!on2) return;
  const r = band.getBoundingClientRect();
  const [l, rr] = railEdges();
  Object.assign(wide.style, { top: Math.round(r.top) + "px", height: Math.round(r.height) + "px", left: l + "px", right: rr + "px" });
}
function placeSheet() {
  if (!sheet || sheet.hidden) return;
  if (isPhone()) {
    sheet.style.left = sheet.style.width = "";
    sheet.style.top = Math.max(0, Math.round((window.visualViewport?.height || innerHeight) - sheet.offsetHeight)) + "px";
    return;
  }
  const r = band.getBoundingClientRect();
  const col = ($id4("sheld") || band).getBoundingClientRect();
  sheet.style.top = Math.round(r.bottom) + "px";
  sheet.style.left = Math.round(col.left + 12) + "px";
  sheet.style.width = Math.round(Math.max(320, col.width - 24)) + "px";
}
function toggleSheet(open4 = sheet.hidden) {
  if (!sheet) return;
  if (open4) {
    sheetSig = "";
    renderSheet(gather());
  }
  sheet.hidden = !open4;
  band.querySelector(".lrt-band-main")?.setAttribute("aria-expanded", String(open4));
  band.classList.toggle("is-open", open4);
  placeSheet();
}
function renderSheet(d) {
  const s = JSON.stringify(d);
  if (s === sheetSig) return;
  sheetSig = s;
  sheet.innerHTML = sheetHtml(d);
}
function teardown2() {
  band?.remove();
  sheet?.remove();
  more?.remove();
  menu?.remove();
  wide?.remove();
  band = sheet = more = menu = wide = null;
  sig = sheetSig = "";
  const h = document.documentElement.classList;
  h.remove(...BAND_STATE_CLASSES);
}
var DROP = [".lrt-band-time .lrt-band-mu", ".lrt-band-mood", ".lrt-band-weather", ".lrt-band-place"];
function fit() {
  const body = band?.querySelector(".lrt-band-body");
  if (!body) return;
  for (const el2 of body.querySelectorAll(".is-fit-off, .is-first")) el2.classList.remove("is-fit-off", "is-first");
  if (!isPhone()) {
    for (const sel2 of DROP) {
      if (body.scrollWidth <= body.clientWidth + 1) break;
      body.querySelector(sel2)?.classList.add("is-fit-off");
    }
  }
  body.querySelector(".lrt-band-it:not(.is-fit-off)")?.classList.add("is-first");
}
function updateBand() {
  if (!enabled2() || !ctx2()?.getCurrentChatId?.()) {
    if (band) teardown2();
    return;
  }
  ensure();
  const d = gather();
  const s = JSON.stringify([d, cfg2()]);
  if (s !== sig) {
    sig = s;
    const { html, empty } = bandHtml(d);
    band.querySelector(".lrt-band-body").innerHTML = html;
    band.classList.toggle("is-empty", empty);
    if (!sheet.hidden) renderSheet(d);
  }
  const h = document.documentElement.classList;
  h.add("lrt-band-on");
  h.toggle("lrt-band-noticker", cfg2().events !== false && cfg2().ticker !== "keep" && d.lw);
  place3();
  fit();
  placeWide();
  placeSheet();
}
function sampleBandHtml() {
  const ev = { title: "The bridge guard changes at dusk", stage: "developing", tier: "news" };
  const d = { time: "Evening, 7:40 pm", place: "The old bridge", weather: "Light rain", elapsed: "", you: "", npcs: [], present: [], lw: true, events: [ev], lead: ev, pending: 1, meters: [{ label: "Tension", value: 62 }], writing: null };
  let body = "";
  try {
    body = bandHtml(d).html;
  } catch {
    body = "";
  }
  return `<span class="lrt-band-in"><button type="button" class="lrt-band-bar" aria-hidden="true" tabindex="-1"><i class="fa-solid fa-comments"></i></button><button type="button" class="lrt-band-main" tabindex="-1"><span class="lrt-band-body">${body}</span><i class="fa-solid fa-chevron-down lrt-band-chev"></i></button></span>`;
}
var BAND_STATE_CLASSES = ["lrt-band-on", "lrt-band-onebar", "lrt-band-only", "lrt-band-barshow", "lrt-band-noticker"];
function watchBand() {
  let t = 0;
  const soon = () => {
    clearTimeout(t);
    t = setTimeout(updateBand, 120);
  };
  try {
    const { eventSource, event_types: E } = ctx2();
    for (const k of ["CHAT_CHANGED", "MESSAGE_RECEIVED", "MESSAGE_EDITED", "MESSAGE_SWIPED", "MESSAGE_DELETED", "MESSAGE_UPDATED", "CHARACTER_MESSAGE_RENDERED", "GENERATION_ENDED"]) {
      if (E?.[k]) eventSource.on(E[k], soon);
    }
    if (E?.CHAT_CHANGED) eventSource.on(E.CHAT_CHANGED, () => {
      if (sheet && !sheet.hidden) toggleSheet(false);
    });
  } catch {
  }
  setInterval(() => {
    if (band && !document.hidden) updateBand();
  }, 4e3);
  window.addEventListener("resize", () => {
    if (band) {
      place3();
      fit();
      placeWide();
      placeSheet();
    }
  });
  document.addEventListener("livingworld:changed", soon);
  document.addEventListener("click", (e) => {
    if (menu && !menu.hidden && !e.target.closest("#lrt-band-menu, #lrt-band-more")) toggleMenu(false);
    if (sheet && !sheet.hidden && !e.target.closest("#lrt-band-sheet, #lrt-band")) toggleSheet(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (menu && !menu.hidden) {
      toggleMenu(false);
      more?.focus();
    } else if (sheet && !sheet.hidden) {
      toggleSheet(false);
      band.querySelector(".lrt-band-main")?.focus();
    }
  });
  updateBand();
}

// ../ygg/src/features/meta.js
import { timestampToMoment } from "../../../../../utils.js";
var PLACES = ["avatar", "name", "under", "footer", "fade"];
var LABEL = { num: "Message", time: "Sent", gen: "Reply took", tok: "Tokens" };
var ICON = { num: "fa-hashtag", time: "fa-clock", gen: "fa-stopwatch", tok: "fa-coins" };
var esc4 = (s) => String(s ?? "").replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
var cfg3 = null;
var sig2 = "";
var watcher = null;
var relTimer = 0;
function placeNow() {
  if (cfg3?.place !== "fade") return cfg3?.place;
  const h = document.documentElement.classList;
  return h.contains("lrt-pcd") && h.contains("lrt-pcd-flat") ? "flat" : "fade";
}
var NUM = { hash: (n) => `#${n}`, plain: (n) => `${n}`, no: (n) => `No. ${n}`, word: (n) => `Message ${n}` };
var TOK = { t: (n) => `${n}t`, tk: (n) => `${n} tk`, word: (n) => `${n} token${n === 1 ? "" : "s"}` };
function timeText(m, mes, fmt2) {
  if (fmt2 === "st" || !m?.send_date) return { text: mes.querySelector(".timestamp")?.textContent?.trim() || "", rel: false };
  const mo3 = timestampToMoment(m.send_date);
  if (!mo3?.isValid?.()) return { text: mes.querySelector(".timestamp")?.textContent?.trim() || "", rel: false };
  if (fmt2 === "time") return { text: mo3.format("LT"), rel: false };
  if (fmt2 === "short") return { text: mo3.format("MMM D, LT"), rel: false };
  return { text: mo3.fromNow(), rel: true };
}
function genText(m, mes) {
  const a = m?.gen_started && Date.parse(m.gen_started), b = m?.gen_finished && Date.parse(m.gen_finished);
  if (a && b && b >= a) return `${((b - a) / 1e3).toFixed(1)}s`;
  return mes.querySelector(".mes_timer")?.textContent?.trim() || "";
}
function tokCount(m, mes) {
  const n = Number(m?.extra?.token_count);
  if (Number.isFinite(n) && n > 0) return n;
  const t = parseInt(mes.querySelector(".tokenCounterDisplay")?.textContent || "", 10);
  return Number.isFinite(t) && t > 0 ? t : 0;
}
function stripHtml(mes) {
  const id = Number(mes.getAttribute("mesid"));
  const m = ctx().chat?.[id];
  const c = cfg3, parts = [];
  const add2 = (k, text4, title, extra = "") => {
    if (text4) parts.push(`<span class="lrt-md-i lrt-md-${k}" title="${esc4(title)}"${extra}><i class="fa-solid ${ICON[k]}" aria-hidden="true"></i><span class="lrt-md-l">${LABEL[k]}</span><span class="lrt-md-v">${esc4(text4)}</span></span>`);
  };
  if (c.num && Number.isFinite(id)) add2("num", (NUM[c.numFmt] || NUM.hash)(id), "Message number");
  if (c.time) {
    const t = timeText(m, mes, c.timeFmt);
    add2("time", t.text, m?.send_date ? String(timestampToMoment(m.send_date)?.format?.("LLLL") || "") : "Sent", t.rel ? ' data-rel="1"' : "");
  }
  if (c.gen && !m?.is_user) add2("gen", genText(m, mes), mes.querySelector(".mes_timer")?.title || "How long the reply took");
  if (c.tok) {
    const n = tokCount(m, mes);
    if (n) add2("tok", (TOK[c.tokFmt] || TOK.t)(n), "Tokens");
  }
  return parts.join("");
}
function paint(mes) {
  if (!cfg3 || !mes || mes.getAttribute("is_system") === "true") return;
  let el2 = mes.querySelector(":scope .lrt-md");
  let place5 = placeNow();
  const hc = document.documentElement.classList;
  if (hc.contains("lrt-pnl") && ["avatar", "fade"].includes(place5)) place5 = mes.getAttribute("is_user") === "true" && hc.contains("lrt-pnl-us") ? "name" : "fade";
  const host = place5 === "avatar" ? mes.querySelector(".mesAvatarWrapper") : place5 === "fade" ? mes.querySelector(".mesAvatarWrapper .lrt-pcd-foot") || mes.querySelector(".mesAvatarWrapper") : place5 === "name" ? mes.querySelector(".ch_name .alignItemsBaseline") || mes.querySelector(".ch_name") : place5 === "flat" ? mes.querySelector(".ch_name > .flex1") || mes.querySelector(".ch_name") : mes.querySelector(".mes_block");
  if (!host) return;
  if (!el2) {
    el2 = document.createElement("div");
    el2.className = "lrt-md";
    el2.setAttribute("aria-label", "Message details");
  }
  if (el2.parentElement !== host || place5 === "under" && el2.previousElementSibling !== mes.querySelector(".mes_block > .ch_name")) {
    if (place5 === "under") {
      const name2 = mes.querySelector(".mes_block > .ch_name");
      name2 ? name2.after(el2) : host.prepend(el2);
    } else if (place5 === "footer") {
      const after = mes.querySelector(".mes_block > .mes_text");
      after ? after.after(el2) : host.append(el2);
    } else host.append(el2);
  }
  const html = stripHtml(mes);
  if (el2.innerHTML !== html) el2.innerHTML = html;
  el2.hidden = !html;
  watch(mes);
}
function watch(mes) {
  if (!watcher) watcher = new MutationObserver((recs) => {
    const seen = /* @__PURE__ */ new Set();
    for (const r of recs) {
      const m = r.target.parentElement?.closest?.(".mes") || r.target.closest?.(".mes");
      if (m && !seen.has(m)) {
        seen.add(m);
        paint(m);
      }
    }
  });
  if (mes.dataset.lrtMdWatched) return;
  mes.dataset.lrtMdWatched = "1";
  for (const sel2 of [".mesIDDisplay", ".mes_timer", ".tokenCounterDisplay", ".timestamp"]) {
    const n = mes.querySelector(sel2);
    if (n) watcher.observe(n, { childList: true, characterData: true, subtree: true });
  }
}
function paintMeta(mes) {
  if (cfg3) paint(mes);
}
function paintAll() {
  if (!cfg3) return;
  document.querySelectorAll("#chat > .mes").forEach(paint);
}
function clearAll() {
  document.querySelectorAll("#chat .lrt-md").forEach((el2) => el2.remove());
  document.querySelectorAll("#chat .mes[data-lrt-md-watched]").forEach((m) => delete m.dataset.lrtMdWatched);
  watcher?.disconnect();
}
var ROOT_CLASSES = () => [...document.documentElement.classList].filter((c) => c.startsWith("lrt-md-"));
function updateMeta(p) {
  let m = p?.meta;
  const h = document.documentElement.classList;
  if (m && h.contains("lrt-av-none") && !h.contains("lrt-pcd") && ["look", "avatar", "fade"].includes(m.place || "look")) m = { ...m, place: "name" };
  else if (m && h.contains("lrt-pnl") && (m.place || "look") === "look") m = { ...m, place: "fade" };
  const on2 = !!m && PLACES.includes(m.place);
  const root2 = document.documentElement;
  const pick3 = (v, list2, d) => list2.includes(v) ? v : d;
  const arr = pick3(m?.arrange, ["auto", "inline", "stack", "list"], "auto");
  const stacked = arr === "stack" || arr === "auto" && ["avatar", "fade"].includes(m?.place);
  const want = on2 ? [
    "lrt-md-on",
    `lrt-md-at-${m.place}`,
    arr === "list" ? "lrt-md-list" : stacked ? "lrt-md-stack" : "lrt-md-row",
    `lrt-md-sh-${pick3(m.shape, ["plain", "pill", "box", "bar", "group"], "plain")}`,
    `lrt-md-sep-${pick3(m.sep, ["dot", "bar", "slash", "none"], "dot")}`,
    m.icons ? "lrt-md-icons" : "",
    m.time ? "lrt-md-has-time" : "",
    ["footer", "under"].includes(m.place) ? `lrt-md-align-${pick3(m.align, ["left", "right", "speaker"], "right")}` : ""
  ].filter(Boolean) : [];
  for (const c of ROOT_CLASSES()) if (!want.includes(c)) root2.classList.remove(c);
  for (const c of want) root2.classList.add(c);
  if (on2) {
    root2.style.setProperty("--lrt-md-size", `${Number(m.size) || 0.8}em`);
    root2.style.setProperty("--lrt-md-font", { chat: "var(--lrt-font-chat, inherit)", head: "var(--lrt-font-head, inherit)", mono: "var(--lrt-font-mono, ui-monospace, Menlo, Consolas, monospace)" }[m.font] || "var(--lrt-font-ui, inherit)");
    if (m.color) root2.style.setProperty("--lrt-md-color", m.color);
    else root2.style.removeProperty("--lrt-md-color");
    root2.style.setProperty("--lrt-md-c", m.color ? "var(--lrt-md-color)" : "var(--lrt-muted, var(--SmartThemeEmColor, #999))");
    const ok = (c) => /^#[0-9a-f]{3,8}$|^(rgb|hsl)a?\([^;{}]*\)$/i.test(String(c || "").trim()) ? String(c).trim() : "";
    const fill = { tint: "color-mix(in srgb, var(--lrt-md-c) 14%, transparent)", surface: "var(--lrt-surface-2)", custom: ok(m.fillHex) }[m.fill] || "transparent";
    const line = { line: "color-mix(in srgb, var(--lrt-md-c) 40%, transparent)", accent: "var(--lrt-accent)", custom: ok(m.borderHex) }[m.border] || "";
    root2.style.setProperty("--lrt-md-fill", fill);
    if (line) root2.style.setProperty("--lrt-md-line", `1px solid ${line}`);
    else root2.style.removeProperty("--lrt-md-line");
    root2.style.setProperty("--lrt-md-pad", `${Math.max(0, Math.min(16, Number(m.pad) || 0))}px`);
  } else for (const v of ["--lrt-md-size", "--lrt-md-font", "--lrt-md-color", "--lrt-md-c", "--lrt-md-fill", "--lrt-md-line", "--lrt-md-pad"]) root2.style.removeProperty(v);
  const next = on2 ? JSON.stringify(m) : "";
  if (next === sig2) return;
  sig2 = next;
  cfg3 = on2 ? { ...m } : null;
  clearAll();
  if (on2) {
    ensureCss();
    paintAll();
  }
  clearInterval(relTimer);
  if (on2 && m.time && m.timeFmt === "relative") relTimer = setInterval(() => document.querySelectorAll("#chat .lrt-md [data-rel]").forEach((el2) => paint(el2.closest(".mes"))), 6e4);
}
var cssDone = false;
function ensureCss() {
  if (cssDone || document.getElementById("lrt-css-meta")) {
    cssDone = true;
    return;
  }
  const l = document.createElement("link");
  l.id = "lrt-css-meta";
  l.rel = "stylesheet";
  l.href = assetUrl("css/meta.css");
  document.head.append(l);
  cssDone = true;
}
function initMeta() {
  const c = ctx(), ev = c.eventTypes;
  const one = (id) => {
    const mes = document.querySelector(`#chat > .mes[mesid="${id}"]`);
    if (mes) paint(mes);
  };
  for (const name2 of ["CHARACTER_MESSAGE_RENDERED", "USER_MESSAGE_RENDERED", "MESSAGE_UPDATED", "MESSAGE_SWIPED", "MESSAGE_EDITED"]) {
    if (ev[name2]) c.eventSource.on(ev[name2], (id) => queueMicrotask(() => Number.isFinite(Number(id)) ? one(id) : paintAll()));
  }
  for (const name2 of ["CHAT_CHANGED", "MORE_MESSAGES_LOADED", "MESSAGE_DELETED", "GENERATION_ENDED"]) {
    if (ev[name2]) c.eventSource.on(ev[name2], () => setTimeout(paintAll, 0));
  }
  const chat = document.getElementById("chat");
  if (chat) new MutationObserver((recs) => {
    if (!cfg3) return;
    for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1 && n.classList.contains("mes")) paint(n);
  }).observe(chat, { childList: true });
}

// ../ygg/src/features/lorecard.js
var books = /* @__PURE__ */ new Map();
async function bookData(name2) {
  const c = books.get(name2);
  if (c && Date.now() - c.at < 2e4) return c.data;
  const data = await ctx().loadWorldInfo(name2);
  books.set(name2, { at: Date.now(), data });
  return data;
}
var LOGIC = { 0: "and any of", 1: "and not all of", 2: "and none of", 3: "and all of" };
var pop4 = null;
var anchor = null;
var offs = [];
function closeLoreCard({ refocus = false } = {}) {
  offs.forEach((f) => f());
  offs = [];
  pop4?.remove();
  pop4 = null;
  const a = anchor;
  anchor = null;
  a?.setAttribute("aria-expanded", "false");
  if (refocus) a?.focus();
}
function place4() {
  if (!pop4 || !anchor) return;
  if (!anchor.isConnected) {
    closeLoreCard();
    return;
  }
  if (isPhone()) {
    pop4.classList.add("is-sheet");
    const vv = window.visualViewport, vh = vv?.height || innerHeight, vt = vv?.offsetTop || 0;
    pop4.style.left = "8px";
    pop4.style.width = `${Math.max(200, innerWidth - 16)}px`;
    pop4.style.top = `${Math.max(8, vt + vh - pop4.offsetHeight - 8)}px`;
    return;
  }
  pop4.style.width = "";
  pop4.classList.remove("is-sheet");
  const r = anchor.getBoundingClientRect(), w = pop4.offsetWidth, h = pop4.offsetHeight, m = 8;
  let left = Math.min(Math.max(m, r.left), innerWidth - w - m);
  let top = r.bottom + 6;
  if (top + h > innerHeight - m) top = Math.max(m, r.top - h - 6);
  pop4.style.left = `${left}px`;
  pop4.style.top = `${top}px`;
}
var keyChip = (k, hit) => `<span class="lrt-lp-key${hit ? " is-hit" : ""}"${hit ? ' title="This one matched"' : ""}>${esc2(k)}</span>`;
var same7 = (a, b) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();
function whyLine(x) {
  if (x.constant) return "Always on: goes into every reply";
  if (x.why?.by) return `Brought in by “${esc2(x.why.key)}” in the text of <b>${esc2(x.why.by)}</b>`;
  if (x.why?.key) return `Brought in by “${esc2(x.why.key)}”${x.why.also ? ` with “${esc2(x.why.also)}”` : ""}`;
  return "";
}
function bodyHtml(x, e) {
  const why2 = whyLine(x);
  if (!e) return `${why2 ? `<p class="lrt-lp-why">${why2}</p>` : ""}<p class="lrt-lp-note">This entry is no longer in the lorebook${x.uid < 0 ? " (a sample in the preview)" : ""}.</p>`;
  const keys = (e.key || []).filter((k) => String(k).trim());
  const second = (e.keysecondary || []).filter((k) => String(k).trim());
  const hitKey = x.why?.key;
  const primaryHit = (k) => same7(k, hitKey) || /^\/.+\/[a-z]*$/s.test(String(k).trim()) && !keys.some((y) => same7(y, hitKey)) && !!hitKey;
  const rows = [];
  if (keys.length) rows.push(`<div class="lrt-lp-keys"><span class="lrt-lp-lab">Keywords</span>${keys.map((k) => keyChip(k, primaryHit(k))).join("")}</div>`);
  if (e.selective && second.length) rows.push(`<div class="lrt-lp-keys"><span class="lrt-lp-lab">${LOGIC[e.selectiveLogic ?? 0] || "and any of"}</span>${second.map((k) => keyChip(k, same7(k, x.why?.also))).join("")}</div>`);
  const flags = [e.constant && "Always on", e.disable && "Turned off", e.vectorized && "Vector"].filter(Boolean);
  const text4 = String(e.content ?? "").trim();
  return `${why2 ? `<p class="lrt-lp-why">${why2}</p>` : ""}${rows.join("")}
        <div class="lrt-lp-body" tabindex="0">${text4 ? esc2(text4) : '<span class="lrt-lp-note">No text.</span>'}</div>
        ${flags.length ? `<div class="lrt-lp-flags">${flags.map((f) => `<span>${esc2(f)}</span>`).join("")}</div>` : ""}`;
}
async function openLoreCard(btn3, x) {
  if (anchor === btn3) {
    closeLoreCard({ refocus: true });
    return;
  }
  closeLoreCard();
  anchor = btn3;
  btn3.setAttribute("aria-expanded", "true");
  const lk = window.Lorekeeper;
  pop4 = document.createElement("div");
  pop4.className = "lrt-lorepop";
  pop4.setAttribute("role", "dialog");
  pop4.setAttribute("aria-label", `Lore entry: ${x.title}`);
  pop4.innerHTML = `
        <div class="lrt-lp-head">
          <div class="lrt-lp-titles"><span class="lrt-lp-book"><i class="fa-solid fa-book" aria-hidden="true"></i>${esc2(x.world)}</span><span class="lrt-lp-title">${esc2(x.title)}</span></div>
          <button type="button" class="lrt-lp-x" aria-label="Close"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
        </div>
        <div class="lrt-lp-main"><p class="lrt-lp-note">Reading the entry…</p></div>
        ${lk?.openEntry || lk?.openWorkspace ? '<div class="lrt-lp-foot"><button type="button" class="lrt-lp-open"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>Open in Lorekeeper</button></div>' : ""}`;
  document.body.append(pop4);
  place4();
  pop4.querySelector(".lrt-lp-x").addEventListener("click", () => closeLoreCard({ refocus: true }));
  pop4.querySelector(".lrt-lp-open")?.addEventListener("click", async () => {
    closeLoreCard();
    try {
      if (lk.openEntry) await lk.openEntry(x.world, Number(x.uid));
      else await lk.openWorkspace(x.world);
    } catch (err) {
      console.warn("[Yggdrasil] lore card:", err);
    }
  });
  const onKey3 = (ev) => {
    if (ev.key === "Escape") {
      ev.stopPropagation();
      closeLoreCard({ refocus: true });
    }
  };
  const onDown = (ev) => {
    if (pop4 && !pop4.contains(ev.target) && !anchor?.contains(ev.target)) closeLoreCard();
  };
  const onScroll2 = (ev) => {
    if (!pop4?.contains(ev.target)) isPhone() ? null : closeLoreCard();
  };
  const onResize = () => place4();
  document.addEventListener("keydown", onKey3, true);
  document.addEventListener("pointerdown", onDown, true);
  document.addEventListener("scroll", onScroll2, true);
  addEventListener("resize", onResize);
  const { eventSource, eventTypes } = ctx();
  const onChat = () => closeLoreCard();
  eventSource?.on?.(eventTypes.CHAT_CHANGED, onChat);
  offs = [
    () => document.removeEventListener("keydown", onKey3, true),
    () => document.removeEventListener("pointerdown", onDown, true),
    () => document.removeEventListener("scroll", onScroll2, true),
    () => removeEventListener("resize", onResize),
    () => eventSource?.removeListener?.(eventTypes.CHAT_CHANGED, onChat)
  ];
  pop4.querySelector(".lrt-lp-x").focus({ preventScroll: true });
  const mine = pop4;
  let e = null;
  try {
    if (x.uid >= 0 || x.uid === 0) {
      const data = await bookData(x.world);
      e = Object.values(data?.entries ?? {}).find((v) => Number(v.uid) === Number(x.uid)) || null;
    }
  } catch (err) {
    console.warn("[Yggdrasil] lore card:", err);
  }
  if (pop4 !== mine) return;
  pop4.querySelector(".lrt-lp-main").innerHTML = bodyHtml(x, e);
  place4();
}

// ../ygg/src/features/pcard.js
var esc5 = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
var cssUrl3 = (u) => `url("${String(u).replace(/["\\\n\r]/g, encodeURIComponent)}")`;
var fullSize2 = (src) => {
  const m = String(src).match(/\/thumbnail\?type=(avatar|persona)&file=([^&]+)/);
  return m ? (m[1] === "avatar" ? "/characters/" : "/User Avatars/") + m[2] : src;
};
var cfg4 = null;
var sig3 = "";
var watcher2 = null;
var phoneMq = null;
var PAGE2 = 5;
var DIRECT = [
  [".mes_edit", "Edit", "fa-pencil"],
  [".mes_create_branch", "Branch", "fa-code-branch"],
  [".mes_copy", "Copy", "fa-copy"]
];
function nameOf(mes) {
  return (mes.querySelector(".mes_block .ch_name .name_text")?.textContent || mes.getAttribute("ch_name") || "").trim();
}
function footOf(mes) {
  const wrap = mes.querySelector(":scope > .mesAvatarWrapper");
  if (!wrap) return null;
  const host = wrap.querySelector(":scope > .avatar") || wrap;
  let foot = wrap.querySelector(".lrt-pcd-foot");
  if (foot && foot.parentElement !== host) host.append(foot);
  if (!foot) {
    foot = document.createElement("div");
    foot.className = "lrt-pcd-foot";
    foot.innerHTML = '<div class="ch_name lrt-pcd-name"><span class="name_text"></span></div><span class="lrt-pcd-rule" aria-hidden="true"></span>';
    host.append(foot);
  }
  const n = foot.querySelector(".lrt-pcd-name > .name_text"), name2 = nameOf(mes);
  if (n.textContent !== name2) n.textContent = name2;
  return foot;
}
function swipeHtml(mes, m) {
  if (cfg4.swipes !== "numbers" || !m || m.is_user || m.is_system) return "";
  const shown2 = mes.classList.contains("swipes_visible") || mes.classList.contains("last_swipe");
  if (!shown2 || document.body.classList.contains("hideAllSwipeButtons")) return "";
  const n = Math.max(1, Array.isArray(m.swipes) ? m.swipes.length : 1);
  const cur2 = Math.min(n, Math.max(1, Number(m.swipe_id ?? 0) + 1));
  const canNew = mes.classList.contains("last_swipe") || mes.classList.contains("last_mes");
  const pill = (i) => `<button type="button" class="lrt-pcd-sw${i === cur2 ? " is-on" : ""}" data-pcd="swipe" data-n="${i}" aria-label="Swipe ${i}${i === cur2 ? ", shown" : ""}"${i === cur2 ? ' aria-current="true"' : ""}>${i}</button>`;
  const gap = '<span class="lrt-pcd-gap" aria-hidden="true"></span>';
  let seq2 = [];
  if (n <= PAGE2) for (let i = 1; i <= n; i++) seq2.push(i);
  else {
    const lo = Math.max(2, Math.min(cur2 - 1, n - 3)), hi = Math.min(n - 1, Math.max(cur2 + 1, 4));
    seq2.push(1);
    if (lo > 2) seq2.push("gap");
    for (let i = lo; i <= hi; i++) seq2.push(i);
    if (hi < n - 1) seq2.push("gap");
    seq2.push(n);
  }
  const parts = [
    `<button type="button" class="lrt-pcd-arrow" data-pcd="prev" aria-label="Previous swipe"${cur2 <= 1 ? " disabled" : ""}><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>`,
    ...seq2.map((i) => i === "gap" ? gap : pill(i)),
    `<button type="button" class="lrt-pcd-arrow" data-pcd="next" aria-label="Next swipe"${cur2 >= n && !canNew ? " disabled" : ""}><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>`
  ];
  if (canNew) parts.push('<button type="button" class="lrt-pcd-sw lrt-pcd-new" data-pcd="new" aria-label="New swipe" title="Write another reply">+</button>');
  if (n > PAGE2 || n > 1 && flatNow()) parts.push(`<button type="button" class="lrt-pcd-count" data-pcd="all" aria-label="All ${n} swipes" aria-haspopup="true" title="All ${n} swipes"><b>${cur2}</b>/${n}</button>`);
  return `<div class="lrt-pcd-swipes" role="group" aria-label="Swipes">${parts.join("")}</div>`;
}
function mactPlaces() {
  const a = ctx().extensionSettings?.messageActions;
  return a?.enabled && document.documentElement.classList.contains("mact-on") ? a.place || {} : null;
}
var placeOf = (b, places) => {
  if (!places || !b) return null;
  for (const c of b.classList) if (places[c]) return places[c];
  return null;
};
function probing(fn) {
  const root2 = document.documentElement, had = root2.classList.contains("mact-probe");
  if (!had) root2.classList.add("mact-probe");
  try {
    return fn();
  } finally {
    if (!had) root2.classList.remove("mact-probe");
  }
}
function buttonsHtml(mes) {
  const out = [], places = mactPlaces();
  const proxy = (sel2, label2, icons) => `<button type="button" class="lrt-pcd-btn" data-pcd="proxy" data-sel="${esc5(sel2)}" aria-label="${esc5(label2)}" title="${esc5(label2)}"><i class="${esc5(icons)}" aria-hidden="true"></i></button>`;
  if (places) for (const x of shownByMact(mes, places)) out.push(proxy(x.sel, x.label, x.icons));
  else for (const [sel2, label2, icon] of DIRECT) {
    const b = mes.querySelector(`.mes_buttons ${sel2}`);
    if (!b || b.style.display === "none") continue;
    out.push(proxy(sel2, label2, `fa-solid ${icon}`));
  }
  out.push('<button type="button" class="lrt-pcd-btn" data-pcd="more" aria-label="More actions" aria-haspopup="true" title="More"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i></button>');
  return `<div class="lrt-pcd-btns">${out.join("")}</div>`;
}
var ROW_BUTTONS = ".mes_buttons .mes_button, .mes_buttons .extraMesButtons > div";
function shownByMact(mes, places) {
  const direct = new Map(DIRECT.map(([s, l, i]) => [s.slice(1), [l, i]]));
  const rank = mactRank(), seen = /* @__PURE__ */ new Set(), out = [];
  for (const b of mes.querySelectorAll(ROW_BUTTONS)) {
    if (b.classList.contains("extraMesButtonsHint")) continue;
    const key2 = [...b.classList].find((c) => places[c]) || [...b.classList].find((c) => direct.has(c));
    if (!key2 || seen.has(key2)) continue;
    if ((places[key2] || (direct.has(key2) ? "inline" : null)) !== "inline") continue;
    if (b.style.display === "none" || getComputedStyle(b).display === "none") continue;
    seen.add(key2);
    const d = direct.get(key2);
    const label2 = d ? d[0] : (b.getAttribute("title") || b.dataset.tooltip || b.getAttribute("aria-label") || key2).split("\n")[0].trim();
    out.push({ key: key2, sel: "." + CSS.escape(key2), label: label2, icons: d ? `fa-solid ${d[1]}` : iconsOf(b) || "fa-solid fa-circle" });
  }
  return out.sort((x, y) => rank(x.key) - rank(y.key));
}
function mactRank() {
  const order = ctx().extensionSettings?.messageActions?.order;
  const at = new Map((Array.isArray(order) ? order : []).map((k, i) => [k, i]));
  return (key2) => at.has(key2) ? at.get(key2) : 1e6;
}
function editing(mes) {
  const eb = mes.querySelector(".mes_edit_buttons");
  return !!eb && !!eb.style.display && eb.style.display !== "none";
}
var iconsOf = (b) => [...b.classList].filter((c) => /^fa-/.test(c) || ["fa", "fa-solid", "fa-regular"].includes(c)).join(" ");
function editHtml(mes) {
  const out = [];
  for (const b of mes.querySelectorAll(".mes_edit_buttons > .menu_button")) {
    if (b.style.display === "none" || getComputedStyle(b).display === "none") continue;
    const sel2 = [...b.classList].find((c) => c.startsWith("mes_edit_"));
    if (!sel2) continue;
    const label2 = (b.getAttribute("title") || "").trim() || sel2.replace("mes_edit_", "");
    const off = b.classList.contains("disabled");
    out.push(`<button type="button" class="lrt-pcd-btn${sel2 === "mes_edit_done" ? " is-primary" : ""}" data-pcd="edit" data-sel=".${sel2}" aria-label="${esc5(label2)}" title="${esc5(label2)}"${off ? " disabled" : ""}><i class="${esc5(iconsOf(b))}" aria-hidden="true"></i></button>`);
  }
  return `<div class="lrt-pcd-btns lrt-pcd-editbtns" role="group" aria-label="Editing">${out.join("")}</div>`;
}
function actsOf(mes, m) {
  const host = cfg4.open ? footOf(mes) : mes;
  let acts = mes.querySelector(".lrt-pcd-acts");
  if (cfg4.actions === "st" || !host) {
    acts?.remove();
    return;
  }
  if (acts && acts.parentElement !== host) {
    acts.remove();
    acts = null;
  }
  if (!acts) {
    acts = document.createElement("div");
    acts.className = "lrt-pcd-acts";
    acts.setAttribute("role", "toolbar");
    acts.setAttribute("aria-label", "Message actions");
    host.append(acts);
  }
  const ed = editing(mes);
  const html = ed ? editHtml(mes) : swipeHtml(mes, m) + buttonsHtml(mes);
  acts.classList.toggle("is-editing", ed);
  if (acts.dataset.html !== html) {
    acts.dataset.html = html;
    acts.innerHTML = html;
  }
  acts.classList.toggle("has-swipes", html.includes("lrt-pcd-swipes"));
}
function artOf(mes) {
  const src = mes.querySelector(".mesAvatarWrapper .avatar img")?.src;
  if (!cfg4.art || !src) {
    mes.style.removeProperty("--lrt-pcd-art");
    return;
  }
  const url = cssUrl3(fullSize2(src));
  if (mes.style.getPropertyValue("--lrt-pcd-art") !== url) mes.style.setProperty("--lrt-pcd-art", url);
}
var whyText = (x) => x.constant ? "always on" : x.why?.by ? `“${x.why.key}” in ${x.why.by}` : x.why?.key ? `“${x.why.key}”${x.why.also ? ` + “${x.why.also}”` : ""}` : "";
function loreOf(mes, m) {
  const block = mes.querySelector(":scope > .mes_block");
  let row = block?.querySelector(":scope > .lrt-lore");
  const raw = cfg4.lore && m && !m.is_user && Array.isArray(m.extra?.lore_used) ? m.extra.lore_used : null;
  const list2 = raw ? raw.filter((x) => !cfg4.loreHide.has(x.world)) : null;
  const always = list2 ? list2.filter((x) => x.constant) : [];
  const picked2 = list2 ? list2.filter((x) => !x.constant) : [];
  const chip = (x) => {
    const why2 = whyText(x), tip = `${x.world} · ${x.title}${why2 ? `
Brought in by ${why2}` : ""}`;
    const small = cfg4.loreWhy === "chip" && x.why?.key ? `<small class="lrt-lore-why">${esc5(x.why.by ? `via ${x.why.by}` : x.why.key)}</small>` : "";
    return `<button type="button" class="lrt-lore-chip" data-pcd="lore"${cfg4.loreClick === "card" ? ' aria-haspopup="dialog" aria-expanded="false"' : ""} data-book="${esc5(x.world)}" data-uid="${esc5(x.uid)}" title="${esc5(cfg4.loreWhy === "off" ? `${x.world} · ${x.title}` : tip)}">${esc5(x.title)}${small}</button>`;
  };
  let all2 = cfg4.loreAlways === "show" ? picked2.concat(always) : picked2;
  if (cfg4.loreGroup === "book") {
    const order = [...new Set(all2.map((x) => x.world))];
    all2 = order.flatMap((w) => all2.filter((x) => x.world === w));
  }
  const open4 = mes.dataset.lrtLoreOpen === "1";
  const cut = cfg4.loreMax > 0 && all2.length > cfg4.loreMax && !open4 ? cfg4.loreMax : all2.length;
  let chips = [], book = null;
  for (const x of all2.slice(0, cut)) {
    if (cfg4.loreGroup === "book" && x.world !== book) {
      if (book !== null) chips.push('<span class="lrt-lore-br" aria-hidden="true"></span>');
      book = x.world;
      chips.push(`<span class="lrt-lore-book">${esc5(book)}</span>`);
    }
    chips.push(chip(x));
  }
  if (cut < all2.length) chips.push(`<button type="button" class="lrt-lore-chip lrt-lore-more" data-pcd="lore-more" aria-expanded="false" title="${esc5(all2.slice(cut).map((x) => x.title).join(", "))}">+${all2.length - cut} more</button>`);
  else if (open4 && cfg4.loreMax > 0 && all2.length > cfg4.loreMax) chips.push('<button type="button" class="lrt-lore-chip lrt-lore-more" data-pcd="lore-more" aria-expanded="true">Show fewer</button>');
  if (cfg4.loreAlways === "fold" && always.length) chips.push(`<span class="lrt-lore-chip lrt-lore-fold" tabindex="0" title="${esc5(always.map((x) => `${x.world} · ${x.title}`).join("\n"))}">+${always.length} always on</span>`);
  if (!chips.length) {
    row?.remove();
    return;
  }
  if (!row) {
    row = document.createElement("div");
    row.className = "lrt-lore";
    row.setAttribute("aria-label", "Lore used");
    const after = block.querySelector(":scope > .mes_text");
    after ? after.after(row) : block.append(row);
  }
  row.classList.toggle("is-grouped", cfg4.loreGroup === "book");
  const html = `<span class="lrt-lore-h"><i class="fa-solid fa-book-open" aria-hidden="true"></i>Lore used</span>${chips.join("")}`;
  if (row.dataset.html !== html) {
    row.dataset.html = html;
    row.innerHTML = html;
  }
}
function paint2(mes) {
  if (!cfg4 || !mes?.classList?.contains("mes")) return;
  const id = Number(mes.getAttribute("mesid"));
  const m = Number.isFinite(id) ? ctx().chat?.[id] : null;
  if (cfg4.card) {
    const had = !!mes.querySelector(":scope > .mesAvatarWrapper .lrt-pcd-foot");
    footOf(mes);
    if (!had) paintMeta(mes);
    actsOf(mes, m);
    artOf(mes);
  }
  loreOf(mes, m);
  watch2(mes);
}
function previewParts(el2, m) {
  if (!el2) return;
  if (!cfg4) {
    el2.querySelectorAll(":scope .lrt-pcd-foot, :scope > .lrt-pcd-acts, :scope .lrt-lore").forEach((x) => x.remove());
    return;
  }
  if (cfg4.card) {
    footOf(el2);
    actsOf(el2, m);
    artOf(el2);
  } else el2.querySelectorAll(":scope .lrt-pcd-foot, :scope > .lrt-pcd-acts").forEach((x) => x.remove());
  if (cfg4.lore) loreOf(el2, m);
  else el2.querySelector(":scope > .mes_block > .lrt-lore")?.remove();
}
function paintAll2() {
  if (!cfg4) return;
  document.querySelectorAll("#chat > .mes").forEach(paint2);
}
function clearAll2() {
  closePop2();
  document.querySelectorAll("#chat .lrt-pcd-foot, #chat .lrt-pcd-acts, #chat .lrt-lore").forEach((el2) => el2.remove());
  document.querySelectorAll("#chat > .mes").forEach((m) => {
    m.style.removeProperty("--lrt-pcd-art");
    delete m.dataset.lrtPcdWatched;
  });
  watcher2?.disconnect();
  paintAll();
}
function watch2(mes) {
  if (!watcher2) watcher2 = new MutationObserver((recs) => {
    const seen = /* @__PURE__ */ new Set();
    for (const r of recs) {
      const m = r.target.closest?.("#chat > .mes");
      if (m && !seen.has(m)) {
        seen.add(m);
        paint2(m);
      }
    }
  });
  if (mes.dataset.lrtPcdWatched) return;
  mes.dataset.lrtPcdWatched = "1";
  watcher2.observe(mes, { attributes: true, attributeFilter: ["class"] });
  const eb = mes.querySelector(".mes_edit_buttons");
  if (eb) watcher2.observe(eb, { attributes: true, subtree: true, attributeFilter: ["style", "class"] });
}
var pop5 = null;
function closePop2() {
  if (!pop5) return;
  pop5.el.remove();
  pop5.btn?.setAttribute("aria-expanded", "false");
  document.removeEventListener("pointerdown", onOutside, true);
  document.removeEventListener("keydown", onPopKey, true);
  pop5 = null;
}
function onOutside(e) {
  if (pop5 && !pop5.el.contains(e.target) && e.target !== pop5.btn && !pop5.btn?.contains(e.target)) closePop2();
}
function onPopKey(e) {
  if (e.key === "Escape" && pop5) {
    const b = pop5.btn;
    closePop2();
    b?.focus();
    e.stopPropagation();
  }
}
function openPop2(btn3, html, cls) {
  const same8 = pop5?.btn === btn3;
  closePop2();
  if (same8) return;
  const el2 = document.createElement("div");
  el2.className = `lrt-pcd-pop ${cls}`;
  el2.setAttribute("role", "menu");
  el2.innerHTML = html;
  const acts = btn3.closest(".lrt-pcd-acts");
  acts.append(el2);
  el2.style.setProperty("--lrt-pop-y", `${Math.max(6, Math.min(btn3.offsetTop - 6, acts.clientHeight - el2.offsetHeight - 6))}px`);
  btn3.setAttribute("aria-expanded", "true");
  pop5 = { el: el2, btn: btn3 };
  document.addEventListener("pointerdown", onOutside, true);
  document.addEventListener("keydown", onPopKey, true);
  el2.querySelector("button")?.focus();
}
function moreButtons(mes) {
  const places = mactPlaces();
  return places ? probing(() => collectMore(mes, places)) : collectMore(mes, null);
}
function collectMore(mes, places) {
  const direct = new Set(DIRECT.map(([s]) => s.slice(1)));
  const out = [];
  for (const b of mes.querySelectorAll(ROW_BUTTONS)) {
    if (b.classList.contains("extraMesButtonsHint")) continue;
    const place5 = placeOf(b, places);
    if (place5 === "hidden") continue;
    const isDirect = [...b.classList].some((c) => direct.has(c));
    if (isDirect && place5 !== "menu") continue;
    if (!isDirect && place5 === "inline") continue;
    if (b.style.display === "none" || getComputedStyle(b).display === "none") continue;
    const label2 = (b.getAttribute("title") || b.dataset.tooltip || b.getAttribute("aria-label") || b.textContent || "").split("\n")[0].trim();
    if (!label2) continue;
    const icons = [...b.classList].filter((c) => /^fa-/.test(c) || ["fa", "fa-solid", "fa-regular"].includes(c)).join(" ");
    out.push({ b, label: label2, icons, key: places ? [...b.classList].find((c) => places[c]) : null });
  }
  if (places) {
    const rank = mactRank();
    out.sort((x, y) => rank(x.key) - rank(y.key));
  }
  const rd = mes.classList.contains("reasoning") && mes.querySelector('.mes_reasoning_details[data-has-content="true"]');
  if (rd) for (const [sel2, label2, icons] of REASONING_BUTTONS) {
    const b = rd.querySelector(sel2);
    if (b) out.push({ b, label: label2, icons, open: sel2 === ".mes_reasoning_edit" ? rd : null });
  }
  return out;
}
var REASONING_BUTTONS = [
  [".mes_reasoning_edit", "Edit reasoning", "fa-solid fa-pencil"],
  [".mes_reasoning_copy", "Copy reasoning", "fa-solid fa-copy"],
  [".mes_reasoning_close_all", "Fold every reasoning block", "fa-solid fa-minimize"]
];
function press(el2) {
  if (!el2) return;
  try {
    el2.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, cancelable: true, pointerType: "mouse", isPrimary: true }));
  } catch {
  }
  el2.click();
}
async function toSwipe(mes, target2) {
  const c = ctx(), id = Number(mes.getAttribute("mesid")), m = c.chat?.[id];
  if (!m || !c.swipe?.to) return;
  const cur2 = Number(m.swipe_id ?? 0);
  if (target2 === cur2) return;
  await c.swipe.to(null, target2 > cur2 ? "right" : "left", { forceMesId: id, forceSwipeId: target2, message: m });
}
async function onClick(e) {
  const btn3 = e.target.closest?.("[data-pcd]");
  if (!btn3 || !cfg4) return;
  const mes = btn3.closest(".mes");
  if (!mes) return;
  e.preventDefault();
  e.stopPropagation();
  const kind = btn3.dataset.pcd;
  const m = ctx().chat?.[Number(mes.getAttribute("mesid"))];
  try {
    if (kind === "proxy") {
      closePop2();
      press(mes.querySelector(`.mes_buttons ${btn3.dataset.sel}`));
    } else if (kind === "edit") {
      closePop2();
      press(mes.querySelector(`.mes_edit_buttons ${btn3.dataset.sel}`));
    } else if (kind === "more") {
      const list2 = moreButtons(mes);
      mes._lrtMore = list2;
      openPop2(btn3, list2.length ? list2.map((x, i) => `<button type="button" role="menuitem" data-pcd="item" data-i="${i}"><i class="${esc5(x.icons)}" aria-hidden="true"></i><span>${esc5(x.label)}</span></button>`).join("") : '<p class="lrt-pcd-none">No other actions</p>', "lrt-pcd-menu");
    } else if (kind === "item") {
      const x = mes._lrtMore?.[Number(btn3.dataset.i)];
      closePop2();
      if (x?.open) x.open.open = true;
      press(x?.b);
    } else if (kind === "swipe") {
      closePop2();
      await toSwipe(mes, Number(btn3.dataset.n) - 1);
    } else if (kind === "prev") {
      closePop2();
      const left = mes.querySelector(".swipe_left");
      if (left) left.click();
      else await toSwipe(mes, Number(m?.swipe_id ?? 0) - 1);
    } else if (kind === "next") {
      closePop2();
      const right = mes.querySelector(".swipeRightBlock > .swipe_right") || mes.querySelector(".swipe_right");
      if (right) right.click();
      else await toSwipe(mes, Number(m?.swipe_id ?? 0) + 1);
    } else if (kind === "new" && m) {
      closePop2();
      const c = ctx(), n = Array.isArray(m.swipes) ? m.swipes.length : 1;
      await c.swipe?.to?.(null, "right", { forceMesId: Number(mes.getAttribute("mesid")), forceSwipeId: n, message: m });
    } else if (kind === "all") {
      const n = Array.isArray(m?.swipes) ? m.swipes.length : 1, cur2 = Number(m?.swipe_id ?? 0) + 1;
      let html = "";
      for (let i = 1; i <= n; i++) html += `<button type="button" role="menuitem" class="lrt-pcd-sw${i === cur2 ? " is-on" : ""}" data-pcd="swipe" data-n="${i}" aria-label="Swipe ${i}">${i}</button>`;
      openPop2(btn3, html, "lrt-pcd-grid");
    } else if (kind === "lore-more") {
      mes.dataset.lrtLoreOpen = mes.dataset.lrtLoreOpen === "1" ? "" : "1";
      loreOf(mes, m);
      mes.querySelector(".lrt-lore .lrt-lore-more")?.focus();
    } else if (kind === "lore") {
      const book = btn3.dataset.book, uid2 = Number(btn3.dataset.uid);
      const lk = window.Lorekeeper;
      if (cfg4.loreClick === "card") {
        const m3 = ctx().chat?.[Number(mes.getAttribute("mesid"))];
        const x = (m3?.extra?.lore_used || []).find((i) => i.world === book && Number(i.uid) === uid2) || { world: book, uid: uid2, title: btn3.firstChild?.textContent || "" };
        await openLoreCard(btn3, x);
        return;
      }
      if (lk?.openEntry) await lk.openEntry(book, uid2);
      else if (lk?.openWorkspace) await lk.openWorkspace(book);
      else toastr.info(`${book}: ${btn3.textContent}`, "Lore used");
    }
  } catch (err) {
    console.warn("[Yggdrasil] portrait card:", err);
  }
}
var ROOT = () => [...document.documentElement.classList].filter((c) => c === "lrt-pcd" || c.startsWith("lrt-pcd-") || c === "lrt-lore-on" || c === "lrt-pnl" || c.startsWith("lrt-pnl-"));
function flatNow() {
  return !!cfg4?.card && cfg4.phone === "flat" && !!phoneMq?.matches;
}
function updatePcard(p, famLayout = false, shared = null) {
  const v = p ? { ...p.pcard || {}, ...shared || {} } : null;
  if (!v?.lore) closeLoreCard();
  const open4 = !famLayout && !!p && document.documentElement.classList.contains("lrt-cl-panel");
  const card2 = open4 || !!v?.on && !famLayout;
  const lore = !!v?.lore;
  const pc = p?.chat || {};
  const root2 = document.documentElement;
  const pick3 = (x, list2, d) => list2.includes(x) ? x : d;
  const next = card2 || lore ? {
    card: card2,
    lore,
    open: open4,
    actions: open4 ? pc.pnBtns === "st" ? "st" : "panel" : pick3(v.actions, ["side", "bar", "between", "st"], "side"),
    swipes: open4 ? "st" : pick3(v.swipes, ["numbers", "st"], "numbers"),
    art: open4 ? pc.pnArt !== false : v.art !== false,
    latest: !open4 && v.latest !== false,
    travel: !open4 && v.travel !== false,
    phone: open4 ? "card" : pick3(v.phone, ["flat", "card"], "flat"),
    user: open4 && pc.pnUser === "small" ? "small" : "panel",
    pn: open4 ? {
      w: Math.max(120, Math.min(400, Number(pc.pnW) || 210)),
      h: Math.max(120, Math.min(640, Number(pc.pnH) || 320)),
      fade: Math.max(0, Math.min(80, Number.isFinite(Number(pc.pnFade)) ? Number(pc.pnFade) : 30)),
      r: Math.max(0, Math.min(40, Number.isFinite(Number(pc.pnRadius)) ? Number(pc.pnRadius) : 14)),
      band: typeof pc.pnBand === "string" && /^#[0-9a-f]{3,8}$|^rgba?\(/i.test(pc.pnBand.trim()) ? pc.pnBand.trim() : ""
    } : null,
    loreAlways: pick3(v.loreAlways, ["fold", "show", "hide"], "fold"),
    loreMax: Math.max(0, Math.min(30, Number.isFinite(Number(v.loreMax)) ? Number(v.loreMax) : 6)),
    loreWhy: pick3(v.loreWhy, ["chip", "tip", "off"], "chip"),
    loreGroup: pick3(v.loreGroup, ["none", "book"], "none"),
    loreHide: new Set(Array.isArray(v.loreHide) ? v.loreHide : []),
    loreClick: pick3(v.loreClick, ["card", "open"], "card"),
    width: Math.max(120, Math.min(400, Number(v.width) || 230)),
    fade: Math.max(10, Math.min(90, Number(v.fade) || 42)),
    shapeK: PCARD_SHAPE_K[v.shape] || 1.5
  } : null;
  cfg4 = next;
  if (!phoneMq) {
    phoneMq = matchMedia(`(max-width: ${PHONE_MAX}px)`);
    phoneMq.addEventListener?.("change", () => {
      if (!cfg4) return;
      setRoot();
      paintAll();
    });
  }
  setRoot();
  const pv = {
    "--lrt-pnl-w": next?.pn && `${next.pn.w}px`,
    "--lrt-pnl-h": next?.pn && `${next.pn.h}px`,
    "--lrt-pnl-fade": next?.pn && `${Math.round(next.pn.h * next.pn.fade / 100)}px`,
    "--lrt-pnl-r": next?.pn && `${next.pn.r}px`,
    "--lrt-pnl-band-set": next?.pn?.band || null
  };
  for (const [k, val] of Object.entries(pv)) {
    if (val) root2.style.setProperty(k, val);
    else root2.style.removeProperty(k);
  }
  if (next) {
    root2.style.setProperty("--lrt-pcd-w-set", `${next.width}px`);
    root2.style.setProperty("--lrt-pcd-fade", `${next.fade}%`);
    root2.style.setProperty("--lrt-pcd-k", String(+next.shapeK.toFixed(4)));
  } else {
    root2.style.removeProperty("--lrt-pcd-w-set");
    root2.style.removeProperty("--lrt-pcd-fade");
    root2.style.removeProperty("--lrt-pcd-k");
  }
  const s = next ? JSON.stringify(next, (k, v2) => v2 instanceof Set ? [...v2].sort() : v2) : "";
  if (s === sig3) return;
  sig3 = s;
  clearAll2();
  if (next) {
    ensureCss2();
    paintAll2();
  }
}
function setRoot() {
  const root2 = document.documentElement, c = cfg4;
  const box = c?.card && !c.open;
  const want = c ? [
    c.open ? "lrt-pnl" : "",
    c.open && c.actions === "st" ? "lrt-pnl-btn-st" : "",
    c.open && c.art ? "lrt-pnl-art" : "",
    c.open && c.user === "small" ? "lrt-pnl-us" : "",
    box ? "lrt-pcd" : "",
    box ? `lrt-pcd-act-${c.actions}` : "",
    box ? `lrt-pcd-sw-${c.swipes}` : "",
    box && c.latest ? "lrt-pcd-latest" : "",
    box && c.art ? "lrt-pcd-art" : "",
    box && c.travel ? "lrt-pcd-travel" : "",
    flatNow() ? "lrt-pcd-flat" : "",
    c.lore ? "lrt-lore-on" : ""
  ].filter(Boolean) : [];
  for (const x of ROOT()) if (!want.includes(x)) root2.classList.remove(x);
  for (const x of want) root2.classList.add(x);
}
var cssDone2 = false;
function ensureCss2() {
  if (cssDone2 || document.getElementById("lrt-css-pcard")) {
    cssDone2 = true;
    return;
  }
  const l = document.createElement("link");
  l.id = "lrt-css-pcard";
  l.rel = "stylesheet";
  l.href = assetUrl("css/pcard.css");
  document.head.append(l);
  cssDone2 = true;
}
function initPcard() {
  const c = ctx(), ev = c.eventTypes;
  const one = (id) => {
    const mes = document.querySelector(`#chat > .mes[mesid="${id}"]`);
    if (mes) paint2(mes);
  };
  document.addEventListener("mact:changed", () => paintAll2());
  for (const name2 of ["CHARACTER_MESSAGE_RENDERED", "USER_MESSAGE_RENDERED", "MESSAGE_UPDATED", "MESSAGE_SWIPED", "MESSAGE_EDITED"]) {
    if (ev[name2]) c.eventSource.on(ev[name2], (id) => queueMicrotask(() => Number.isFinite(Number(id)) ? one(id) : paintAll2()));
  }
  for (const name2 of ["CHAT_CHANGED", "MORE_MESSAGES_LOADED", "MESSAGE_DELETED", "GENERATION_ENDED", "GENERATION_STOPPED"]) {
    if (ev[name2]) c.eventSource.on(ev[name2], () => setTimeout(paintAll2, 0));
  }
  document.addEventListener("lorekeeper:lore-used", (e) => one(e.detail?.id));
  const chat = document.getElementById("chat");
  if (!chat) return;
  chat.addEventListener("click", onClick, true);
  new MutationObserver((recs) => {
    if (!cfg4) return;
    for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1 && n.classList.contains("mes")) paint2(n);
  }).observe(chat, { childList: true });
}

// ../ygg/src/panel/stpreview.js
var V_W = 1180;
var V_H = 760;
var ROOT_SKIP = ["lrt-cz-open"];
var frame2 = null;
var doc = null;
var stage = null;
var ready = false;
var map2 = /* @__PURE__ */ new Map();
var focusSec = "";
var focusPage = "";
var goTo = () => {
};
var timer2 = 0;
var obs = null;
var built4 = false;
var zoom = "all";
var SCENES2 = {
  msgs: { show: '#chat > .mes[mesid="0"], #chat > .mes[mesid="1"]' },
  box: { show: '#chat > .mes[mesid="1"], #chat > .mes[mesid="2"]' },
  // 3.84.5: the last message has the swipes
  breaks: { show: '#chat > .mes[mesid="2"]' },
  comp: { show: "#form_sheld", above: 110, max: 1.2 },
  // 3.84.7: Interface → World band and Scrollbars: the band (with made-up news) over the first message,
  // and the chat in a short box so its scrollbar shows
  band: { show: '#lrt-band, #chat > .mes[mesid="0"]', max: 1.3 },
  scroll: { show: "#chat", max: 1.1, self: true }
  // the box itself, not the messages scrolled out of it
};
var cardFor = null;
var ringFor = null;
var refit = 0;
function setZoom(m) {
  if (m === "chat") m = "msgs";
  if (zoom === m) return;
  zoom = m;
  cardFor = ringFor = null;
  if (doc) syncRoot();
  fit2();
}
var ctx3 = () => {
  try {
    return SillyTavern.getContext();
  } catch {
    return {};
  }
};
function people() {
  const c = ctx3();
  const liveChar = [...document.querySelectorAll('#chat > .mes[is_user="false"]:not([is_system="true"])')].pop();
  const liveUser = [...document.querySelectorAll('#chat > .mes[is_user="true"]')].pop();
  const ch = c.characters?.[c.characterId];
  const charAv = liveChar?.querySelector(".avatar img")?.src || (ch?.avatar ? `/thumbnail?type=avatar&file=${encodeURIComponent(ch.avatar)}` : "img/ai4.png");
  const userAv = liveUser?.querySelector(".avatar img")?.src || "img/user-default.png";
  return {
    char: liveChar?.querySelector(".name_text")?.textContent?.trim() || c.name2 || "Elowen",
    user: liveUser?.querySelector(".name_text")?.textContent?.trim() || c.name1 || "You",
    charAv,
    userAv,
    liveChar,
    liveUser
  };
}
var SAMPLE = (who) => [
  { id: 0, user: false, html: `<p><em>${who.char} sets the lantern on the mossy stone and looks back at you.</em> <q>"The path splits here. One way glows."</q></p>` },
  { id: 1, user: true, html: '<p><q>"Then we follow the glow."</q> <em>You lift the lantern and step onto the trail.</em></p>' },
  {
    id: 2,
    user: false,
    last: true,
    swipes: "2/3",
    reasoning: "<p>They chose the glowing path. Keep the forest quiet and let the lantern lead; a hint of danger, nothing more yet.</p>",
    html: '<p><em>The light leads you down a narrow trail between the roots.</em> <q>"Stay close. The woods listen."</q></p><hr><p><em>Night settles over the clearing.</em></p>'
  }
];
var SAMPLE_LORE = [
  { world: "World", uid: -1, title: "The old bridge", constant: false, why: { key: "bridge" } },
  { world: "World", uid: -2, title: "Heimdall", constant: false, why: { key: "heimdall", by: "The old bridge" } },
  { world: "Characters", uid: -3, title: "Raven · past", constant: false, why: { key: "Raven" } },
  { world: "Style", uid: -4, title: "Writing style", constant: true }
];
var sampleData = (m) => m.user ? { is_user: true, swipes: [""], swipe_id: 0, extra: {} } : { is_user: false, swipes: m.last ? ["", "", ""] : [""], swipe_id: m.last ? 1 : 0, extra: { lore_used: SAMPLE_LORE } };
function messageEl(m, who) {
  const shell = (m.user ? who.liveUser : who.liveChar) || document.querySelector("#message_template .mes");
  const el2 = doc.importNode(shell, true);
  el2.classList.remove("last_mes", "reasoning", "smallSysMes", "fade", "lrt-think-shown");
  el2.removeAttribute("id");
  el2.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
  el2.querySelectorAll("textarea, .mes_edit_textarea, .reasoning_edit_textarea").forEach((n) => n.remove());
  el2.querySelectorAll(".mes_media_wrapper, .mes_file_wrapper, .mes_bias").forEach((n) => {
    n.innerHTML = "";
  });
  el2.setAttribute("mesid", String(m.id));
  el2.setAttribute("swipeid", "0");
  el2.setAttribute("is_user", String(!!m.user));
  el2.setAttribute("is_system", "false");
  el2.setAttribute("ch_name", m.user ? who.user : who.char);
  el2.toggleAttribute("data-reasoning-state", false);
  const set2 = (sel2, fn) => el2.querySelectorAll(sel2).forEach(fn);
  set2(".name_text", (n) => {
    n.textContent = m.user ? who.user : who.char;
  });
  set2(".avatar img", (n) => {
    n.src = m.user ? who.userAv : who.charAv;
    n.removeAttribute("srcset");
  });
  set2(".mesIDDisplay", (n) => {
    n.textContent = "#" + m.id;
  });
  set2(".timestamp", (n) => {
    if (!n.textContent.trim()) n.textContent = (/* @__PURE__ */ new Date()).toLocaleString(void 0, { dateStyle: "long", timeStyle: "short" });
  });
  set2(".mes_text", (n) => {
    n.innerHTML = m.html;
  });
  const det = el2.querySelector(".mes_reasoning_details");
  if (det) {
    const on2 = !!m.reasoning;
    el2.classList.toggle("reasoning", on2);
    if (on2) el2.dataset.reasoningState = "done";
    det.dataset.state = on2 ? "done" : "none";
    if (on2) det.dataset.hasContent = "true";
    else delete det.dataset.hasContent;
    det.open = on2 && (ctx3().powerUserSettings?.reasoning?.auto_expand ?? true);
    const body = det.querySelector(".mes_reasoning");
    if (body) body.innerHTML = m.reasoning || "";
    const title = det.querySelector(".mes_reasoning_header_title");
    if (title && on2) title.textContent = "Thought for 9 seconds";
  }
  el2.classList.toggle("last_mes", !!m.last);
  el2.classList.toggle("last_swipe", !!m.last);
  el2.classList.toggle("swipes_visible", !!m.last);
  el2._lrtSample = sampleData(m);
  set2(".swipe_right, .swipe_left", (n) => {
    n.style.display = m.last ? "flex" : "none";
  });
  set2(".swipes-counter", (n) => {
    n.textContent = m.swipes || "";
    n.style.display = m.last ? "" : "none";
  });
  return el2;
}
var PANEL = `
  <div class="flex-container alignItemsBaseline"><h3 class="margin0">User Settings</h3></div>
  <div class="inline-drawer wide100p">
    <div class="inline-drawer-toggle inline-drawer-header"><b>UI Theme</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div>
    <div class="inline-drawer-content" style="display:block">
      <div class="flex-container"><select class="text_pole flex1"><option>Yggdrasil</option></select><div class="menu_button menu_button_icon"><i class="fa-solid fa-floppy-disk"></i><span>Save</span></div></div>
      <label class="checkbox_label"><input type="checkbox" checked><span>Fast UI mode</span></label>
      <label class="checkbox_label"><input type="checkbox"><span>Waifu mode</span></label>
      <label class="checkbox_label"><input type="checkbox" checked><span>Show timestamps</span></label>
      <div class="range-block"><div class="range-block-title">Font scale</div><div class="range-block-range-and-counter"><div class="range-block-range"><input type="range" min="0" max="100" value="60"></div><div class="range-block-counter"><input type="number" class="text_pole" value="1.00"></div></div></div>
      <input type="text" class="text_pole" value="A text field" readonly>
    </div>
  </div>
  <h4 class="standoutHeader">Chat style</h4>
  <div class="flex-container"><div class="menu_button">Flat</div><div class="menu_button">Bubbles</div><div class="menu_button">Document</div></div>`;
var PANEL_SECS = ["iface", "panels", "controls", "scrollbars", "uitext", "icons"];
function cloneShallow(el2) {
  return el2 ? doc.importNode(el2, false) : null;
}
function buildBody() {
  const b = doc.body;
  b.textContent = "";
  for (const id of ["bg1", "bg_custom", "lrt-ambient"]) {
    const el2 = document.getElementById(id);
    if (el2) b.append(doc.importNode(el2, true));
  }
  const bar2 = document.getElementById("top-bar");
  if (bar2) b.append(doc.importNode(bar2, true));
  const holder = document.getElementById("top-settings-holder");
  if (holder) {
    const h = cloneShallow(holder);
    for (const d of holder.children) {
      const d2 = cloneShallow(d);
      for (const c of d.children) {
        if (c.classList.contains("drawer-content")) {
          const c2 = cloneShallow(c);
          c2.classList.remove("openDrawer");
          c2.classList.add("closedDrawer");
          c2.removeAttribute("style");
          if (c.id === "user-settings-block") {
            c2.innerHTML = PANEL;
            c2.classList.add("lrt-pvst-panel");
          }
          d2.append(c2);
        } else d2.append(doc.importNode(c, true));
      }
      d2.querySelectorAll(".drawer-icon.openIcon").forEach((i) => {
        i.classList.remove("openIcon");
        i.classList.add("closedIcon");
      });
      h.append(d2);
    }
    b.append(h);
  }
  const sheld = document.getElementById("sheld");
  const s = cloneShallow(sheld) || doc.createElement("div");
  s.id = "sheld";
  const head = document.getElementById("sheldheader");
  if (head) s.append(doc.importNode(head, true));
  const chat = cloneShallow(document.getElementById("chat")) || Object.assign(doc.createElement("div"), { id: "chat" });
  const who = people();
  for (const m of SAMPLE(who)) chat.append(messageEl(m, who));
  s.append(chat);
  const form = document.getElementById("form_sheld");
  if (form) {
    const f = doc.importNode(form, true);
    f.querySelectorAll("textarea").forEach((t) => {
      t.value = "";
      t.readOnly = true;
    });
    s.append(f);
  }
  b.append(s);
  b.insertAdjacentHTML("beforeend", '<div class="lrt-pvst-rings"></div>');
  built4 = true;
  requestAnimationFrame(() => {
    const c = doc.getElementById("chat");
    if (c) c.scrollTop = c.scrollHeight;
    rings();
  });
}
var OWN_CSS = `
  html, body { overflow: hidden !important; }
  #chat > .mes { animation: none !important; }
  body * { cursor: pointer !important; }
  .lrt-pvst-rings { position: fixed; inset: 0; pointer-events: none; z-index: 2147483000; }
  .lrt-pvst-ring { position: fixed; border: 3px solid var(--lrt-accent, #f3c46b); border-radius: 10px; box-shadow: 0 0 0 1px rgb(0 0 0 / .5), 0 0 24px color-mix(in srgb, var(--lrt-accent, #f3c46b) 45%, transparent); }
  .lrt-pvst-hover { position: fixed; border: 2px dashed var(--lrt-accent, #f3c46b); border-radius: 8px; opacity: .8; }
  /* 3.84.2: the staged scenes. The chat lays out at full height (nothing scrolled or cut off), and only
     the scene's pieces show: no bar, rail or menus, no typing box unless it's the scene */
  html.lrt-pvst-scene #top-bar:not(#a), html.lrt-pvst-scene #top-settings-holder:not(#a), html.lrt-pvst-scene #sheldheader:not(#a),
  html.lrt-pvst-scene .drawer-content:not(#a) { display: none !important; }
  html.lrt-pvst-scene #sheld { position: absolute !important; top: 24px !important; bottom: auto !important; height: auto !important; max-height: none !important; }
  html.lrt-pvst-scene #chat { height: auto !important; max-height: none !important; overflow: visible !important; flex: none !important; }
  html.lrt-pvst-scene-msgs #chat > .mes[mesid="2"]:not(#a):not(#b), html.lrt-pvst-scene-box #chat > .mes[mesid="0"]:not(#a):not(#b), html.lrt-pvst-scene-breaks #chat > .mes:not([mesid="2"]):not(#a):not(#b),
  html.lrt-pvst-scene-comp #chat > .mes:not([mesid="1"]):not(#a):not(#b), html.lrt-pvst-scene:not(.lrt-pvst-scene-comp) #form_sheld:not(#a):not(#b) { display: none !important; }
  html.lrt-pvst-scene-comp #form_sheld { position: relative !important; bottom: auto !important; }
  html.lrt-pvst-scene-band #chat > .mes:not([mesid="0"]):not(#a):not(#b) { display: none !important; }
  html.lrt-pvst-scene-scroll:not(#a) #chat:not(#b) { height: 360px !important; max-height: 360px !important; overflow-y: scroll !important; }`;
function styleText(s) {
  const t = s.textContent;
  if (t.trim() || !s.sheet) return t;
  try {
    return [...s.sheet.cssRules].map((r) => r.cssText).join("\n");
  } catch {
    return t;
  }
}
function syncHead() {
  const src = [...document.querySelectorAll('link[rel~="stylesheet"], style')].filter((n) => n.id !== "lrt-css-customize");
  const keep = /* @__PURE__ */ new Set();
  let prev = doc.getElementById("lrt-pvst-base");
  for (const s of src) {
    let t = map2.get(s);
    if (!t) {
      t = doc.createElement(s.tagName === "LINK" ? "link" : "style");
      if (s.tagName === "LINK") t.rel = "stylesheet";
      map2.set(s, t);
    }
    if (s.tagName === "LINK") {
      if (t.href !== s.href) t.href = s.href;
      if (s.media) t.media = s.media;
    } else {
      const txt = styleText(s);
      if (t.textContent !== txt) t.textContent = txt;
    }
    t.disabled = !!s.disabled;
    if (prev.nextSibling !== t) prev.after(t);
    prev = t;
    keep.add(t);
  }
  for (const [s, t] of map2) if (!keep.has(t)) {
    t.remove();
    map2.delete(s);
  }
  const own = doc.getElementById("lrt-pvst-own");
  if (prev.nextSibling !== own) prev.after(own);
}
function syncRoot() {
  const h = document.documentElement, fh = doc.documentElement;
  const cls = [...h.classList].filter((c) => !ROOT_SKIP.includes(c)).concat("lrt-pvst-frame", ...SCENES2[zoom] ? ["lrt-pvst-scene", "lrt-pvst-scene-" + zoom] : [], ...zoom === "band" ? ["lrt-band-on"] : []).join(" ");
  if (fh.className !== cls) fh.className = cls;
  const st = h.getAttribute("style") || "";
  if ((fh.getAttribute("style") || "") !== st) fh.setAttribute("style", st);
  if (doc.body.className !== document.body.className) doc.body.className = document.body.className;
  const bst = document.body.getAttribute("style") || "";
  if ((doc.body.getAttribute("style") || "") !== bst) doc.body.setAttribute("style", bst);
  for (const id of ["bg1", "bg_custom"]) {
    const a = document.getElementById(id), b = doc.getElementById(id);
    if (a && b && b.getAttribute("style") !== a.getAttribute("style")) b.setAttribute("style", a.getAttribute("style") || "");
  }
}
function syncPanel2() {
  const panel = doc.querySelector(".lrt-pvst-panel");
  if (!panel) return;
  const on2 = focusPage === "general" && PANEL_SECS.includes(focusSec);
  panel.classList.toggle("openDrawer", on2);
  panel.classList.toggle("closedDrawer", !on2);
  panel.style.display = on2 ? "block" : "";
  const icon = panel.parentElement?.querySelector(".drawer-icon");
  icon?.classList.toggle("openIcon", on2);
  icon?.classList.toggle("closedIcon", !on2);
}
function syncCard() {
  const msgs = [...doc.querySelectorAll("#chat > .mes")];
  for (const el2 of msgs) {
    try {
      previewParts(el2, el2._lrtSample);
    } catch (e) {
      console.warn("[Yggdrasil] preview card", e);
    }
  }
  const chat = doc.getElementById("chat"), last2 = doc.querySelector('#chat > .mes[mesid="2"]');
  if (!chat || SCENES2[zoom]) return;
  const want = focusPage === "messages" && focusSec === "pcard" && last2 ? Math.max(0, last2.offsetTop - 8) : chat.scrollHeight;
  const key2 = focusPage + "|" + focusSec;
  if (cardFor === key2) return;
  cardFor = key2;
  if (Math.abs(chat.scrollTop - want) > 2) chat.scrollTop = want;
}
function syncNow() {
  if (!ready) return;
  syncHead();
  syncRoot();
  if (!built4) {
    buildBody();
    cardFor = ringFor = null;
  }
  const bandEl = doc.getElementById("lrt-band");
  if (zoom === "band" && !bandEl) {
    const b = doc.createElement("div");
    b.id = "lrt-band";
    b.innerHTML = sampleBandHtml();
    doc.getElementById("chat")?.before(b);
    doc.documentElement.classList.add("lrt-band-on");
  } else if (zoom !== "band" && bandEl) bandEl.remove();
  syncCard();
  syncPanel2();
  if (SCENES2[zoom]) fit2();
  ringsSoon();
}
var ringsSoon = () => {
  for (const t of [40, 250, 700]) setTimeout(rings, t);
};
var hidden3 = () => !stage?.offsetParent;
function schedule() {
  clearTimeout(timer2);
  timer2 = setTimeout(() => {
    if (!hidden3()) syncNow();
  }, 90);
}
function rebuild() {
  built4 = false;
  schedule();
}
var RING2 = {
  "messages|pcard": '.mes[mesid="2"]',
  "messages|box": '.mes[mesid="2"] .mes_block, .mes[mesid="1"] .mes_block',
  "messages|decor": '.mes[mesid="2"] .mes_block',
  "messages|chatparts": '.mes[mesid="2"] .mes_buttons, .mes[mesid="2"] .swipe_right, .mes[mesid="2"] .swipe_left, .mes[mesid="2"] .swipes-counter',
  "messages|thinking": '.mes[mesid="2"] .mes_reasoning_details',
  "messages|breaks": '.mes[mesid="2"] .mes_text hr',
  "messages|composer": "#send_form",
  "characters|avatars": ".mes .mesAvatarWrapper",
  "characters|avextras": ".mes .mesAvatarWrapper",
  "characters|details": '.mes[mesid="2"] .ch_name',
  "fonts|name": ".mes .name_text",
  "fonts|msgtext": '.mes[mesid="2"] .mes_text',
  "fonts|speech": ".mes .mes_text q",
  "fonts|actions": ".mes .mes_text em",
  "fonts|uitext": ".lrt-pvst-panel",
  "general|rail": "#top-settings-holder",
  "general|iface": ".lrt-pvst-panel",
  "general|panels": ".lrt-pvst-panel",
  "general|controls": ".lrt-pvst-panel",
  "general|scrollbars": ".lrt-pvst-panel",
  "general|chat": "#chat"
};
function rings() {
  if (!ready || !built4) return;
  const box = doc.querySelector(".lrt-pvst-rings");
  if (!box) return;
  box.querySelectorAll(".lrt-pvst-ring").forEach((n) => n.remove());
  let sel2 = RING2[focusPage + "|" + focusSec];
  if (!sel2) return;
  if (zoom === "msgs") sel2 = sel2.replace(/mesid="2"/g, 'mesid="0"');
  const els = [...doc.querySelectorAll(sel2)].filter((e) => e.getClientRects().length).slice(0, 6);
  const chat = doc.getElementById("chat");
  const key2 = focusPage + "|" + focusSec;
  if (els[0] && chat?.contains(els[0]) && ringFor !== key2) {
    ringFor = key2;
    const cr = chat.getBoundingClientRect(), er = els[0].getBoundingClientRect();
    if (er.top < cr.top || er.bottom > cr.bottom) chat.scrollTop += er.top - cr.top - Math.max(0, (cr.height - er.height) / 2);
  }
  for (const e of []) {
    const r = e.getBoundingClientRect(), pad = 4;
    if (r.width < 2 || r.height < 1) continue;
    const d = doc.createElement("div");
    d.className = "lrt-pvst-ring";
    Object.assign(d.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` });
    box.append(d);
  }
}
var CLICK = [
  [".mes_reasoning_details", "messages|thinking"],
  [".mes_text hr", "messages|breaks"],
  [".mes_buttons, .swipe_left, .swipe_right, .swipes-counter, .swipeRightBlock", "messages|chatparts"],
  [".mesAvatarWrapper", "characters|avatars"],
  [".name_text", "fonts|name"],
  [".mes_text q", "fonts|speech"],
  [".mes_text em", "fonts|actions"],
  [".mes_text", "fonts|msgtext"],
  [".ch_name", "characters|details"],
  [".mes", "messages|box"],
  ["#form_sheld", "messages|composer"],
  [".drawer-content", "general|iface"],
  ["#top-settings-holder, #top-bar", "general|rail"],
  ["#chat", "general|chat"]
];
var where = (t) => t instanceof doc.defaultView.Element ? (CLICK.find(([s]) => t.closest(s)) || [null, "background|bgpic"])[1] : null;
function hover(t) {
  const box = doc.querySelector(".lrt-pvst-rings");
  box?.querySelector(".lrt-pvst-hover")?.remove();
  if (!t || !(t instanceof doc.defaultView.Element)) return;
  const hit = CLICK.find(([s]) => t.closest(s));
  if (!hit) return;
  const r = t.closest(hit[0]).getBoundingClientRect();
  const d = doc.createElement("div");
  d.className = "lrt-pvst-hover";
  Object.assign(d.style, { left: `${r.left - 2}px`, top: `${r.top - 2}px`, width: `${r.width + 4}px`, height: `${r.height + 4}px` });
  box.append(d);
}
var NONE = /^(none|rgba\(0, 0, 0, 0\)|transparent)$/;
function paints(n) {
  const cs = doc.defaultView.getComputedStyle(n);
  if (cs.visibility === "hidden" || +cs.opacity === 0) return false;
  if (/^(IMG|SVG|CANVAS|VIDEO|HR|INPUT|TEXTAREA|BUTTON)$/i.test(n.tagName)) return true;
  if (!NONE.test(cs.backgroundColor) || cs.backgroundImage !== "none" || cs.boxShadow !== "none") return true;
  if (parseFloat(cs.borderTopWidth) || parseFloat(cs.borderLeftWidth) || parseFloat(cs.borderRightWidth) || parseFloat(cs.borderBottomWidth)) return true;
  return [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
}
function selfBounds(els) {
  let l = Infinity, t = Infinity, r = -Infinity, btm = -Infinity;
  for (const e of els) {
    const b = e.getBoundingClientRect();
    l = Math.min(l, b.left);
    t = Math.min(t, b.top);
    r = Math.max(r, b.right);
    btm = Math.max(btm, b.bottom);
  }
  return { l, t, r, btm };
}
function bounds(els) {
  let l = Infinity, t = Infinity, r = -Infinity, btm = -Infinity;
  for (const e of els) for (const n of [e, ...e.querySelectorAll("*")]) {
    const b = n.getBoundingClientRect();
    if (b.width < 1 || b.height < 1 || !paints(n)) continue;
    l = Math.min(l, b.left);
    t = Math.min(t, b.top);
    r = Math.max(r, b.right);
    btm = Math.max(btm, b.bottom);
  }
  return { l, t, r, btm };
}
function fit2() {
  if (!frame2 || !stage) return;
  const w = stage.clientWidth, h = stage.clientHeight;
  if (!w || !h) return;
  const sc = SCENES2[zoom];
  const sheld = doc?.getElementById("sheld");
  if (sc && built4 && doc && sheld) {
    const els = [...doc.querySelectorAll(sc.show)].filter((e) => e.getClientRects().length);
    if (els.length) {
      const pad = 32, max = sc.max || 1.6;
      frame2.style.width = "1400px";
      frame2.style.height = "1600px";
      const at = (cw) => {
        sheld.style.setProperty("width", cw + "px", "important");
        sheld.style.setProperty("left", `calc(50% - ${cw / 2}px)`, "important");
        sheld.style.removeProperty("top");
        for (const k of ["margin-left", "margin-right"]) sheld.style.setProperty(k, "0", "important");
        sheld.style.setProperty("right", "auto", "important");
        const bx = sc.self ? selfBounds(els) : bounds(els);
        bx.t -= sc.above || 0;
        return bx;
      };
      let best = null;
      for (const cw of [560, 700, 860, 1040, 1240]) {
        const bx = at(cw), bw = bx.r - bx.l, bh = bx.btm - bx.t;
        if (!(bw > 0 && bh > 0)) continue;
        const scale2 = Math.max(0.35, Math.min((w - pad * 2) / bw, (h - pad * 2) / bh, max));
        if (!best || scale2 > best.scale + 0.01) best = { cw, scale: scale2 };
      }
      if (best) {
        const { cw } = best;
        let { scale: scale2 } = best;
        let fw = 0, fh = 0, l, t, r, btm;
        for (let i = 0; i < 3; i++) {
          const w2 = Math.max(1001, Math.ceil(w / scale2) + 2, cw + 40), h2 = Math.max(1600, Math.ceil(h / scale2) + 2);
          if (w2 === fw && h2 === fh) break;
          fw = w2;
          fh = h2;
          frame2.style.width = fw + "px";
          frame2.style.height = fh + "px";
          ({ l, t, r, btm } = at(cw));
          scale2 = Math.max(0.35, Math.min((w - pad * 2) / (r - l), (h - pad * 2) / (btm - t), max));
        }
        const cs = doc.defaultView.getComputedStyle(sheld);
        sheld.style.setProperty("left", Math.round(parseFloat(cs.left) + (fw / 2 - (l + r) / 2)) + "px", "important");
        sheld.style.setProperty("top", Math.round(parseFloat(cs.top) + (fh / 2 - (t + btm) / 2)) + "px", "important");
        const tx = Math.round((w - fw * scale2) / 2), ty = Math.round((h - fh * scale2) / 2);
        frame2.style.transform = `translate(${tx}px, ${ty}px) scale(${scale2})`;
        setTimeout(rings, 30);
        return;
      }
    }
  }
  if (sheld) for (const k of ["width", "left", "top", "right", "margin-left", "margin-right"]) sheld.style.removeProperty(k);
  const scale = Math.min(w / V_W, h / V_H);
  frame2.style.width = Math.round(w / scale) + "px";
  frame2.style.height = Math.round(h / scale) + "px";
  frame2.style.transform = `scale(${scale})`;
  setTimeout(rings, 30);
}
function mountPreview(host, go) {
  stage = host;
  goTo = go;
  frame2 = document.createElement("iframe");
  frame2.className = "lrt-pvst";
  frame2.title = "Preview: click a part to go to its settings";
  frame2.setAttribute("tabindex", "-1");
  frame2.srcdoc = '<!DOCTYPE html><html><head><meta charset="utf-8"><base id="lrt-pvst-base"><style id="lrt-pvst-own"></style></head><body></body></html>';
  frame2.addEventListener("load", () => {
    doc = frame2.contentDocument;
    doc.getElementById("lrt-pvst-base").href = location.href;
    doc.getElementById("lrt-pvst-own").textContent = OWN_CSS;
    map2 = /* @__PURE__ */ new Map();
    built4 = false;
    ready = true;
    doc.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const w = where(e.target);
      if (w) goTo(w);
    }, true);
    doc.addEventListener("mousedown", (e) => e.preventDefault(), true);
    doc.addEventListener("mouseover", (e) => hover(e.target));
    doc.addEventListener("mouseleave", () => hover(null));
    doc.addEventListener("wheel", (e) => e.preventDefault(), { passive: false });
    syncNow();
    doc.addEventListener("load", () => {
      clearTimeout(refit);
      refit = setTimeout(() => SCENES2[zoom] ? fit2() : rings(), 60);
    }, true);
  });
  host.append(frame2);
  new ResizeObserver(fit2).observe(host);
  fit2();
  obs = new MutationObserver((recs) => {
    if (recs.some((r) => r.target.closest?.("#lrt-cz"))) return;
    schedule();
  });
  obs.observe(document.head, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["href", "media", "disabled"] });
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style"] });
  obs.observe(document.body, { attributes: true, attributeFilter: ["class", "style"] });
  for (const id of ["bg1", "bg_custom"]) {
    const el2 = document.getElementById(id);
    if (el2) obs.observe(el2, { attributes: true, attributeFilter: ["style", "class"] });
  }
}
function setFocus(pg, sec) {
  if ((pg || "") !== focusPage || (sec || "") !== focusSec) cardFor = ringFor = null;
  focusPage = pg || "";
  focusSec = sec || "";
  const fz = { "general|worldband": "band", "general|scrollbars": "scroll" }[focusPage + "|" + focusSec];
  if (fz) setZoom(fz);
  else if (zoom === "band" || zoom === "scroll") setZoom("all");
  if (!ready) return;
  syncCard();
  syncPanel2();
  ringsSoon();
}

// ../ygg/src/panel/customize.js
var $id5 = (id) => document.getElementById(id);
var getPath3 = (obj, path) => path.split(".").reduce((o, k) => o == null ? void 0 : o[k], obj);
function setPath2(obj, path, v) {
  const keys = path.split("."), last2 = keys.pop();
  const o = keys.reduce((acc, k) => acc[k] ??= {}, obj);
  if (v === void 0) delete o[last2];
  else o[last2] = structuredClone(v);
}
var baseCache = /* @__PURE__ */ new Map();
function baseline(srcId) {
  if (!baseCache.has(srcId)) {
    const s = { profiles: { b: structuredClone(DEFAULT_PROFILES[srcId]) }, active: "b", v38: true, v321: true, v3221: true, v323: true, v372: true, ui: {}, layout: {} };
    try {
      migrate(s);
    } catch {
    }
    s.ui.icons = { ...ICON_DEFAULTS, ...s.ui.icons || {} };
    baseCache.set(srcId, s);
  }
  return baseCache.get(srcId);
}
function baseProfile() {
  const p = active();
  const src = isModern(p.look) && DEFAULT_PROFILES[p.look] ? p.look : "gilded";
  return baseline(src).profiles.b;
}
var baseUi = () => baseline("gilded").ui;
var P2 = (path) => partOf(path) ? PT(path) : { now: () => getPath3(active(), path), was: () => getPath3(baseProfile(), path), reset: () => setPath2(active(), path, getPath3(baseProfile(), path)) };
var PT = (path) => {
  const part = partOf(path);
  return {
    now: () => path === "chat.avatar" && active().chat?.avatar === "own" ? "picture" : getPath3(active(), path),
    was: () => {
      const v = part.presetValue(active(), path);
      return path === "chat.avatar" && v === "own" ? "picture" : v;
    },
    reset: () => {
      part.write(active(), path, part.presetValue(active(), path));
      part.settle(active(), path);
    }
  };
};
var G = (path) => ({ now: () => getPath3(ui(), path), was: () => getPath3(baseUi(), path), reset: () => setPath2(ui(), path, getPath3(baseUi(), path)) });
var L = (key2) => ({ now: () => layout()[key2], was: () => LAYOUT_DEFAULTS[key2], reset: () => setPath2(layout(), key2, LAYOUT_DEFAULTS[key2]) });
var BY_ID = {
  "lrt-ornate": P2("ornate"),
  "lrt-bars": P2("bars"),
  "lrt-seals-show": P2("seals.show"),
  "lrt-hidebg": P2("urls.hideStBg"),
  "lrt-stripeA": P2("colors.stripeA"),
  "lrt-name-italic": P2("names.italic"),
  "lrt-css": P2("css"),
  "lrt-varlines": P2("vars"),
  "lrt-tidy": { now: () => store().tidyMenus !== false, was: () => true, reset: () => {
    store().tidyMenus = true;
  } },
  "lrt-w-mode": L("widthMode"),
  "lrt-w-pct": L("pct"),
  "lrt-w-px": L("px"),
  "lrt-rail-side": L("railSide"),
  "lrt-rail-show": L("railShow"),
  "lrt-rail-key": L("railKey"),
  "lrt-chat-pos": L("chatPos"),
  "lrt-portrait-on": L("portrait"),
  "lrt-panel-style": L("panelStyle"),
  "lrt-pin-push": L("pinPush"),
  "lrt-sections": L("sections"),
  "lrt-btn-pos": L("btnPos"),
  "lrt-avframe": { now: () => frameOf(active(), pieceOf), was: () => presetValue6(active(), "$frame"), reset: () => {
    setFrame(active(), presetValue6(active(), "$frame"));
    settle2(active(), "$frame", pieceOf);
  } }
  // 3.39
};
var ATTRS = [
  ["data-p", (v) => P2(v)],
  ["data-seg", (v) => P2(v)],
  ["data-g", (v) => G(v)],
  ["data-gseg", (v) => G(v)],
  ["data-lay", (v) => L(v)],
  ["data-corners", (v) => P2(v)],
  ["data-pc", (v) => P2("pieces." + v)],
  ["data-color", (v) => P2("colors." + v)],
  ["data-colortext", (v) => P2("colors." + v)],
  ["data-url", (v) => P2("urls." + v)],
  ["data-name", (v) => P2("names." + v)],
  ["data-seal", (v) => P2("seals." + v)]
];
function bindingOf(row) {
  if (row._lrtB !== void 0) return row._lrtB;
  let b = null;
  for (const el2 of row.querySelectorAll("input, select, textarea, [data-corners], [data-seg], [data-gseg]")) {
    if (el2.closest(".lrt-item") !== row && !el2.matches("[data-corners]")) continue;
    if (el2.id && BY_ID[el2.id]) {
      b = BY_ID[el2.id];
      break;
    }
    const a = ATTRS.find(([name2]) => el2.hasAttribute(name2));
    if (a) {
      b = a[1](el2.getAttribute(a[0]));
      break;
    }
  }
  if (!b && row.matches("[data-corners]")) b = P2(row.dataset.corners);
  return row._lrtB = b;
}
var norm = (v) => v == null || v === "" || v === "look" ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
var isChanged = (b) => {
  try {
    return norm(b.now()) !== norm(b.was());
  } catch {
    return false;
  }
};
function refreshMarks() {
  const body = $id5("lrt-body");
  if (!body) return;
  const counts2 = {};
  for (const row of body.querySelectorAll(".lrt-tab-panel .lrt-item")) {
    const b = bindingOf(row);
    if (!b) continue;
    const on2 = isChanged(b);
    row.classList.toggle("is-changed", on2);
    if (on2 && !row.querySelector(":scope > .lrt-rs")) row.insertAdjacentHTML("beforeend", `<button type="button" class="lrt-rs" title="Back to the theme's starting value" aria-label="Reset this setting"><i class="fa-solid fa-rotate-left"></i></button>`);
    if (on2 && !row.closest('[hidden]:not(.lrt-tab-panel), [style*="display: none"]')) {
      const pg = row.closest(".lrt-tab-panel").dataset.tabPanel, sec = row.closest(".lrt-sec")?.dataset.sec;
      counts2[pg] = (counts2[pg] || 0) + 1;
      counts2[pg + "|" + sec] = (counts2[pg + "|" + sec] || 0) + 1;
    }
  }
  for (const nav of body.querySelectorAll(".lrt-nav")) {
    const n = counts2[nav.dataset.tab] || 0;
    let badge2 = nav.querySelector(".lrt-nav-n");
    if (!badge2) {
      badge2 = document.createElement("span");
      badge2.className = "lrt-nav-n";
      nav.append(badge2);
    }
    badge2.textContent = n || "";
    badge2.hidden = !n;
  }
  for (const pill of body.querySelectorAll(".lrt-cz-pill")) pill.classList.toggle("is-changed", !!counts2[pill.dataset.page + "|" + pill.dataset.sec]);
  renderCards(counts2);
  renderChoices();
  syncPreview();
  const cur2 = currentSec();
  $id5("lrt-cz-tabreset")?.toggleAttribute("disabled", !cur2 || !cur2.querySelector(".lrt-item.is-changed"));
  const id = effectiveId(), sv = savedOf(id), dirty = !sv || isUnsaved(id);
  const st = $id5("lrt-cz-saved");
  if (st && !st.dataset.flash) {
    st.innerHTML = !sv ? "Not saved yet" : dirty ? '<i class="lrt-cz-dot" aria-hidden="true"></i>Unsaved changes' : "All saved";
    st.classList.toggle("is-dirty", !!sv && dirty);
  }
  $id5("lrt-cz-revert")?.toggleAttribute("disabled", !sv || !dirty);
  $id5("lrt-cz-save")?.toggleAttribute("disabled", !dirty);
  const titled = active().name + (sv && dirty ? " •" : "");
  const note = body.querySelector(".lrt-cz-tabnote");
  if (note) note.textContent = "Editing " + titled;
}
var CARD_TEXT = {
  messages: "The box, decorations, buttons, thinking, lines and the typing box",
  characters: "Avatar, details, art and speaker colours",
  fonts: "Families, names, message text, dialogue and actions",
  general: "Top bar and rail, panels, controls, scrollbars, chat area",
  background: "Picture, scene, wallpaper and chat tint",
  colours: "Palette and main colours",
  icons: "The icon set",
  speed: "Speed, motion and glow on computer and phone",
  phone: "Theme, layout and sizes on phones",
  library: "Character drawer cards and the favourite mark",
  advanced: "URL variables, custom CSS, base theme, backup"
};
function renderCards(counts2) {
  const box = $id5("lrt-cards");
  if (!box) return;
  box.innerHTML = PAGES.filter(([id]) => !["overview", "library", "advanced"].includes(id)).map(([id, label2, icon]) => {
    const n = counts2[id] || 0;
    return `<button type="button" class="lrt-card" data-goto="${id}"><i class="fa-solid ${icon}"></i><b>${esc2(label2)}</b><small>${esc2(CARD_TEXT[id] || "")}</small><span class="lrt-card-n${n ? " is-changed" : ""}">${n ? `${n} changed` : "As the theme"}</span></button>`;
  }).join("");
}
var syncPreview = () => schedule();
var page3 = "home";
var currentSec = () => $id5("lrt-body")?.querySelector(`.lrt-tab-panel[data-tab-panel="${page3}"] .lrt-sec.is-current`);
var remember = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch {
  }
};
var recall = (k) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
var PART_ROWS = {
  "p-box": ["box", "pcard", "decor", "chatparts", "thinking"],
  "p-avatar": ["avatars", "avextras", "details", "banner", "speakers", "onechar"],
  "p-names": ["name"],
  "p-text": ["families", "msgtext", "speech", "actions", "uitext"],
  "p-breaks": ["breaks"],
  "p-comp": ["composer"],
  "p-pan": ["iface", "panels", "panellooks"],
  "p-bar": ["rail", "railicons", "railbtns"],
  "p-bg": ["bgpic", "scene", "wallpaper", "chattint"],
  "p-icons": ["icons", "iconswaps"],
  "p-colours": ["palette", "maincol", "allcol"]
};
function moveRows(body) {
  for (const [pg, secs2] of Object.entries(PART_ROWS)) {
    const panel = body.querySelector(`.lrt-tab-panel[data-tab-panel="${pg}"]`);
    if (!panel) continue;
    for (const id of secs2) {
      const sec = body.querySelector(`.lrt-tab-panel .lrt-sec[data-sec="${id}"]`);
      if (!sec) continue;
      sec.dataset.origPage = sec.closest(".lrt-tab-panel").dataset.tabPanel;
      sec.classList.add("lrt-row-sec");
      panel.append(sec);
    }
  }
}
function markShared(body) {
  for (const el2 of body.querySelectorAll(".lrt-tab-panel [data-g], .lrt-tab-panel [data-gseg]")) {
    const row = el2.closest(".lrt-item");
    const label2 = row?.querySelector(".lrt-item-text > b");
    if (!label2 || label2.querySelector(".lrt-shared")) continue;
    label2.insertAdjacentHTML("beforeend", ` <span class="lrt-shared" title="Shared by every theme. Saved as soon as you change it, so there's nothing to Save.">all themes · saves itself</span>`);
  }
  let t = 0;
  const said = () => {
    const st = $id5("lrt-cz-saved");
    if (!st) return;
    clearTimeout(t);
    st.dataset.flash = "1";
    st.innerHTML = '<i class="fa-solid fa-check"></i> Saved for every theme';
    t = setTimeout(() => {
      delete st.dataset.flash;
      refreshMarks();
    }, 2600);
  };
  body.addEventListener("change", (e) => {
    if (e.target.closest("[data-g]")) said();
  });
  body.addEventListener("click", (e) => {
    if (e.target.closest("[data-gseg] [data-v]")) said();
  });
}
var isPart2 = (id) => PART_PAGES.some(([, pid]) => pid === id);
function showRows(on2 = true, secId) {
  const panel = $id5("lrt-body")?.querySelector(`.lrt-tab-panel[data-tab-panel="${page3}"]`);
  if (!panel || !isPart2(page3)) return;
  const body = $id5("lrt-body");
  panel.classList.toggle("show-rows", on2);
  body.classList.toggle("lrt-cz-editing", on2);
  const first = secId ? panel.querySelector(`.lrt-sec[data-sec="${secId}"]`) : panel.querySelector(".lrt-row-sec");
  if (first) setFocus(first.dataset.origPage, first.dataset.sec);
  body.querySelector(".lrt-cz-content").scrollTop = 0;
  const sc = body.querySelector(".lrt-cz-scroll");
  sc.scrollTop = 0;
  if (on2 && secId && first) first.scrollIntoView({ block: "start" });
  refreshMarks();
  schedule();
}
function showPage(id, secId, sel2) {
  endTry();
  const body = $id5("lrt-body");
  if (secId) {
    const at = body.querySelector(`.lrt-tab-panel .lrt-sec[data-sec="${secId}"]`)?.closest(".lrt-tab-panel")?.dataset.tabPanel;
    if (at) id = at;
  }
  if (!body.querySelector(`.lrt-tab-panel[data-tab-panel="${id}"] > .lrt-sec`)) id = "home";
  if (isPart2(id)) {
    page3 = id;
    clearSearch();
    body.querySelectorAll(".lrt-nav").forEach((b) => {
      const on2 = b.dataset.tab === id;
      b.classList.toggle("is-active", on2);
      b.setAttribute("aria-selected", String(on2));
    });
    body.querySelectorAll(".lrt-tab-panel").forEach((pn) => {
      pn.hidden = pn.dataset.tabPanel !== id;
    });
    body.dataset.page = id;
    body.classList.add("lrt-cz-haspv", "lrt-cz-partpg");
    setZoom({ "p-box": "box", "p-avatar": "msgs", "p-names": "msgs", "p-text": "msgs", "p-breaks": "breaks", "p-comp": "comp" }[id] || "all");
    body.querySelector(".lrt-cz-tabs").innerHTML = "";
    body.querySelector(".lrt-cz-tabhead").hidden = true;
    remember("lrt-cz-page", id);
    const panel2 = body.querySelector(`.lrt-tab-panel[data-tab-panel="${id}"]`);
    const rowsOn = !!secId;
    panel2.classList.toggle("show-rows", rowsOn);
    body.classList.toggle("lrt-cz-editing", rowsOn);
    const first = panel2.querySelector(secId ? `.lrt-sec[data-sec="${secId}"]` : ".lrt-row-sec");
    if (first) setFocus(first.dataset.origPage, first.dataset.sec);
    body.querySelector(".lrt-cz-scroll").scrollTop = 0;
    body.querySelector(".lrt-cz-content").scrollTop = 0;
    refreshMarks();
    if (secId && first) {
      const hit = sel2 ? [...first.querySelectorAll(sel2)].map((el2) => el2.closest(".lrt-item") || el2).find((el2) => el2.offsetParent) : null;
      (hit || first).scrollIntoView({ block: hit ? "center" : "start" });
      if (hit) {
        hit.classList.remove("lrt-flash");
        void hit.offsetWidth;
        hit.classList.add("lrt-flash");
        setTimeout(() => hit.classList.remove("lrt-flash"), 1600);
      }
    }
    schedule();
    return;
  }
  body.classList.remove("lrt-cz-partpg", "lrt-cz-editing");
  setZoom("all");
  page3 = id;
  clearSearch();
  body.querySelectorAll(".lrt-nav").forEach((b) => {
    const on2 = b.dataset.tab === id;
    b.classList.toggle("is-active", on2);
    b.setAttribute("aria-selected", String(on2));
  });
  body.querySelectorAll(".lrt-tab-panel").forEach((pn) => {
    pn.hidden = pn.dataset.tabPanel !== id;
  });
  body.dataset.page = id;
  body.classList.toggle("lrt-cz-haspv", PREVIEW_PAGES.includes(id));
  const panel = body.querySelector(`.lrt-tab-panel[data-tab-panel="${id}"]`);
  const secs2 = [...panel.querySelectorAll(":scope > .lrt-sec")];
  body.querySelector(".lrt-cz-tabs").innerHTML = secs2.length > 1 ? secs2.map((s) => {
    const head = s.querySelector(".lrt-sec-head");
    return `<button type="button" class="lrt-cz-pill" role="tab" data-page="${id}" data-sec="${s.dataset.sec}">${head.querySelector("i")?.outerHTML || ""}<span>${esc2(head.textContent.trim())}</span></button>`;
  }).join("") : "";
  remember("lrt-cz-page", id);
  showTab(secId || recall("lrt-cz-tab-" + id) || secs2[0]?.dataset.sec, sel2);
  schedule();
}
function setPreviewParts(sec) {
  setFocus(page3, sec);
}
function showTab(secId, sel2) {
  const body = $id5("lrt-body");
  const panel = body.querySelector(`.lrt-tab-panel[data-tab-panel="${page3}"]`);
  const secs2 = [...panel.querySelectorAll(":scope > .lrt-sec")];
  const sec = secs2.find((s) => s.dataset.sec === secId) || secs2[0];
  if (!sec) return;
  secs2.forEach((s) => s.classList.toggle("is-current", s === sec));
  setPreviewParts(sec.dataset.sec);
  body.querySelectorAll(".lrt-cz-pill").forEach((b) => {
    const on2 = b.dataset.sec === sec.dataset.sec;
    b.classList.toggle("is-active", on2);
    b.setAttribute("aria-selected", String(on2));
  });
  body.querySelector(".lrt-cz-tabhead").hidden = ["overview", "home", "themes", "styles"].includes(page3);
  remember("lrt-cz-tab-" + page3, sec.dataset.sec);
  const scroll = body.querySelector(".lrt-cz-scroll");
  if (!sel2) {
    scroll.scrollTop = 0;
    refreshMarks();
    return;
  }
  const hit = [...sec.querySelectorAll(sel2)].map((el2) => el2.closest(".lrt-item") || el2).find((el2) => el2.offsetParent);
  refreshMarks();
  if (!hit) return;
  hit.scrollIntoView({ block: "center", behavior: "smooth" });
  hit.classList.remove("lrt-flash");
  void hit.offsetWidth;
  hit.classList.add("lrt-flash");
  setTimeout(() => hit.classList.remove("lrt-flash"), 1600);
}
function clearSearch() {
  const s = $id5("lrt-search");
  if (s?.value) {
    s.value = "";
    $(s).trigger("input");
  }
}
function goTo2(where2) {
  const [pg, sec, sel2] = String(where2).split("|");
  openCustomize();
  showPage(pg, sec, sel2);
}
function resetRows(rows) {
  let n = 0;
  for (const row of rows) {
    const b = bindingOf(row);
    if (b && isChanged(b)) {
      b.reset();
      n++;
    }
  }
  if (n) {
    remigrate();
    commit();
    syncPanel();
  }
  return n;
}
async function resetAll() {
  const id = effectiveId(), p = active(), sv = savedOf(id);
  if (sv && isUnsaved(id)) {
    if (!await ctx().Popup.show.confirm("Reset all", `Undo the changes to "${esc2(p.name)}" since it was saved?`)) return;
    revertTheme(id);
  } else {
    const src = isModern(p.look) && DEFAULT_PROFILES[p.look] ? p.look : "gilded", base = DEFAULT_PROFILES[src];
    if (!await ctx().Popup.show.confirm("Reset all", `Put every setting of "${esc2(p.name)}" back to how the ${esc2(base.name)} style has it? Interface settings shared by every theme (menu, panels, speed, icons) are not changed.${sv ? " Your saved version is kept: Revert brings it back." : ""}`)) return;
    const name2 = p.name, locked = p.locked;
    store().profiles[id] = { ...structuredClone(base), name: name2, builtin: false, locked };
  }
  remigrate();
  commit();
  syncPanel();
}
var cssLoaded = false;
function loadCss() {
  if (cssLoaded || $id5("lrt-css-customize")) return;
  cssLoaded = true;
  const l = document.createElement("link");
  l.id = "lrt-css-customize";
  l.rel = "stylesheet";
  l.href = assetUrl("css/customize.css");
  document.head.append(l);
}
function build3() {
  loadCss();
  document.body.insertAdjacentHTML("beforeend", windowHtml());
  moveRows($id5("lrt-body"));
  markShared($id5("lrt-body"));
  bindWindow();
  bindChoices();
  setBuilt(refreshMarks);
  mountPreview($id5("lrt-cz-stage"), (w) => goTo2(w));
  const cz = $id5("lrt-cz"), body = $id5("lrt-body");
  cz.addEventListener("mousedown", (e) => {
    if (e.target === cz) closeCustomize();
  });
  $id5("lrt-cz-close").addEventListener("click", closeCustomize);
  $id5("lrt-cz-export").addEventListener("click", () => $id5("lrt-export")?.click());
  $id5("lrt-cz-import").addEventListener("click", () => $id5("lrt-file")?.click());
  $id5("lrt-cz-reset").addEventListener("click", resetAll);
  $id5("lrt-cz-save").addEventListener("click", () => {
    $id5("lrt-save")?.click();
    setTimeout(refreshMarks, 300);
  });
  $id5("lrt-cz-revert").addEventListener("click", () => {
    $id5("lrt-revert")?.click();
    setTimeout(refreshMarks, 300);
  });
  $id5("lrt-cz-peek").addEventListener("click", () => peek(true));
  $id5("lrt-cz-back").addEventListener("click", () => peek(false));
  $id5("lrt-cz-tabreset").addEventListener("click", () => {
    const sec = currentSec();
    if (sec && !resetRows(sec.querySelectorAll(".lrt-item.is-changed"))) toastr.info("Nothing changed on this tab.");
  });
  body.addEventListener("click", (e) => {
    const rs = e.target.closest(".lrt-rs");
    if (rs) {
      e.preventDefault();
      e.stopPropagation();
      resetRows([rs.closest(".lrt-item")]);
      return;
    }
    const nav = e.target.closest(".lrt-nav");
    if (nav?.dataset.tab) {
      showPage(nav.dataset.tab);
      return;
    }
    if (nav) return;
    const pill = e.target.closest(".lrt-cz-pill");
    if (pill) {
      showTab(pill.dataset.sec);
      return;
    }
    const g = e.target.closest("[data-goto]");
    if (g) {
      e.preventDefault();
      goTo2(g.dataset.goto);
      return;
    }
    const hit = body.classList.contains("lrt-searching") && e.target.closest(".lrt-sec-head");
    if (hit) {
      const sec = hit.closest(".lrt-sec");
      goTo2(sec.closest(".lrt-tab-panel").dataset.tabPanel + "|" + sec.dataset.sec);
    }
  }, true);
  let mt = 0;
  body.addEventListener("input", () => {
    clearTimeout(mt);
    mt = setTimeout(refreshMarks, 150);
  });
  body.addEventListener("change", () => {
    clearTimeout(mt);
    mt = setTimeout(refreshMarks, 50);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || cz.hidden || document.querySelector("dialog[open], .popup[open]")) return;
    if (cz.classList.contains("is-peeking")) {
      peek(false);
      return;
    }
    if ($id5("lrt-search") === document.activeElement && $id5("lrt-search").value) return;
    closeCustomize();
  });
}
function openCustomize(pg) {
  const first = !isBuilt();
  if (first) build3();
  const cz = $id5("lrt-cz"), wasOpen = !cz.hidden;
  cz.hidden = false;
  cz.classList.remove("is-peeking");
  document.documentElement.classList.add("lrt-cz-open");
  if (!wasOpen) {
    syncPanel();
    rebuild();
  }
  if (pg || first || !wasOpen) showPage(pg || "home");
}
function peek(on2) {
  const cz = $id5("lrt-cz");
  if (!cz) return;
  cz.classList.toggle("is-peeking", on2);
  document.documentElement.classList.toggle("lrt-cz-open", !on2);
  (on2 ? $id5("lrt-cz-back") : $id5("lrt-cz-peek"))?.focus();
  if (!on2) schedule();
}
function closeCustomize() {
  const cz = $id5("lrt-cz");
  if (!cz) return;
  endTry();
  cz.hidden = true;
  cz.classList.remove("is-peeking");
  document.documentElement.classList.remove("lrt-cz-open");
}
var customizeOpen = () => !!$id5("lrt-cz") && !$id5("lrt-cz").hidden;
function toggleCustomize() {
  customizeOpen() ? closeCustomize() : openCustomize();
}
function bindCustomizeButton() {
  $(document).on("click", "#lrt-open-cz", (e) => {
    e.preventDefault();
    openCustomize();
  });
}

// ../ygg/src/features/rail.js
var LAYOUT_CLASSES = ["lrt-rail-left", "lrt-rail-right", "lrt-rail-top", "lrt-rail-bottom", "lrt-rail-h", "lrt-rail-always", "lrt-rail-hover", "lrt-rail-toggle", "lrt-rail-flip", "lrt-chat-left", "lrt-chat-right"];
var railFlip = false;
function isRailFlipped() {
  return railFlip;
}
function resetRailFlip() {
  railFlip = false;
}
function flipRail() {
  railFlip = !railFlip;
  document.documentElement.classList.toggle("lrt-rail-flip", railFlip);
  ensureRailTab();
  setTimeout(updatePortrait, 260);
}
function ensureRailTab() {
  let tab2 = document.getElementById("lrt-rail-tab");
  if (!tab2) {
    tab2 = document.createElement("div");
    tab2.id = "lrt-rail-tab";
    tab2.setAttribute("role", "button");
    tab2.tabIndex = 0;
    tab2.addEventListener("click", (e) => {
      e.stopPropagation();
      flipRail();
    });
    tab2.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        flipRail();
      }
    });
    document.body.appendChild(tab2);
  }
  const arrow = { left: "fa-chevron-right", right: "fa-chevron-left", top: "fa-chevron-down", bottom: "fa-chevron-up" };
  tab2.className = "fa-solid " + (arrow[layout().railSide] || arrow.left);
  tab2.title = `Show the menu rail (${layout().railKey || "no shortcut"})`;
}
function keyMatch(e, combo) {
  const parts = String(combo || "").split("+").map((x) => x.trim().toLowerCase()).filter(Boolean);
  if (!parts.length) return false;
  const key2 = parts.pop();
  const want = { alt: parts.includes("alt"), ctrl: parts.includes("ctrl"), shift: parts.includes("shift"), meta: parts.includes("meta") || parts.includes("cmd") };
  if (e.altKey !== want.alt || e.ctrlKey !== want.ctrl || e.shiftKey !== want.shift || e.metaKey !== want.meta) return false;
  const code = (e.code || "").toLowerCase();
  return (e.key || "").toLowerCase() === key2 || code === "key" + key2 || code === "digit" + key2;
}
function comboFromEvent(e) {
  if (["Alt", "Control", "Shift", "Meta", "AltGraph"].includes(e.key)) return null;
  const mods = [];
  if (e.ctrlKey) mods.push("Ctrl");
  if (e.altKey) mods.push("Alt");
  if (e.shiftKey) mods.push("Shift");
  if (e.metaKey) mods.push("Meta");
  let k = /^Key[A-Z]$/.test(e.code) ? e.code.slice(3) : /^Digit\d$/.test(e.code) ? e.code.slice(5) : e.key;
  if (k === " ") k = "Space";
  if (!mods.length && !/^F\d{1,2}$/.test(k)) return "";
  return [...mods, k.length === 1 ? k.toUpperCase() : k].join("+");
}
function onRailKey(e) {
  const s = store();
  if (!s.enabled || !railOn() || e.target?.id === "lrt-rail-key") return;
  if (keyMatch(e, layout().railKey)) {
    e.preventDefault();
    e.stopPropagation();
    flipRail();
  }
}
function toggleYggdrasil() {
  toggleCustomize();
}
window.addEventListener("lrt-toggle-ygg", () => toggleYggdrasil());
function addWandEntry() {
  const menu2 = document.getElementById("extensionsMenu");
  if (!menu2 || document.getElementById("lrt-wand")) return;
  const row = document.createElement("div");
  row.id = "lrt-wand";
  row.className = "list-group-item flex-container flexGap5";
  row.title = "Open the Yggdrasil settings in a floating window";
  row.innerHTML = '<div class="fa-solid fa-tree extensionsMenuExtensionButton"></div><span>Yggdrasil</span>';
  row.addEventListener("click", toggleYggdrasil);
  menu2.appendChild(row);
}

// ../ygg/src/features/portrait.js
function updatePortrait() {
  const s = store(), l = layout(), c = ctx();
  const ch = !c.groupId ? c.characters?.[c.characterId] : null;
  let box = document.getElementById("lrt-portrait");
  if (!s.enabled || !l.portrait || l.chatPos === "middle" || isPhone() || !ch?.avatar) {
    box?.remove();
    return;
  }
  if (!box) {
    box = document.createElement("div");
    box.id = "lrt-portrait";
    box.innerHTML = '<div class="lrt-portrait-frame"><img alt="" decoding="async"></div><div class="lrt-portrait-name"></div>';
    document.body.appendChild(box);
  }
  const src = "/characters/" + encodeURIComponent(ch.avatar);
  const img = box.querySelector("img");
  if (img.getAttribute("src") !== src) img.src = src;
  img.alt = ch.name || "";
  box.querySelector(".lrt-portrait-name").textContent = ch.name || "";
  positionPortrait();
}
function positionPortrait() {
  const box = document.getElementById("lrt-portrait");
  const sheld = document.getElementById("sheld");
  if (!box || !sheld) return;
  const l = layout(), sh = sheld.getBoundingClientRect();
  const holder = document.getElementById("top-settings-holder");
  const rail = railOn();
  const shown2 = rail && l.railShow === "always" && !isRailFlipped() && holder;
  const horizontal = l.railSide === "top" || l.railSide === "bottom";
  const space = shown2 && !horizontal ? holder.getBoundingClientRect().width : 0;
  const topBar = rail ? 0 : document.getElementById("top-bar")?.getBoundingClientRect().height || 0;
  const railH = shown2 && horizontal ? holder.getBoundingClientRect().height : topBar;
  const railRight = rail && l.railSide === "right";
  let left, right;
  if (l.chatPos === "left") {
    left = sh.right;
    right = innerWidth - (railRight ? space : 0);
  } else {
    left = railRight ? 0 : space;
    right = sh.left;
  }
  const free = right - left, h = innerHeight - railH, top0 = !rail || l.railSide === "top" ? railH : 0;
  if (free < 200 || h < 300) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  const w = Math.max(140, Math.min(free - 56, (h - 130) * 2 / 3, 560));
  const ph = w * 1.5;
  box.style.width = w + "px";
  box.style.left = Math.round(left + (free - w) / 2) + "px";
  box.style.top = top0 + Math.max(20, Math.round((h - ph - 50) / 2)) + "px";
  box.querySelector(".lrt-portrait-frame").style.height = Math.round(ph) + "px";
}

// ../ygg/src/features/charpieces.js
var CHAR_PIECES = ["avatar", "avhover", "avtreat", "around", "names", "mshover"];
var STYLE_ID = "lrt-charpieces";
var cache2 = /* @__PURE__ */ new Map();
var lastKey = "";
var seq = 0;
var fetchText = (path) => {
  if (!cache2.has(path)) cache2.set(path, fetch(assetUrl(path)).then((r) => r.ok ? r.text() : "").catch(() => ""));
  return cache2.get(path);
};
var attr = (n) => `[ch_name="${String(n).replace(/["\\]/g, "\\$&")}"]`;
function overridesByPiece(charPieces) {
  const out = {};
  for (const [name2, o] of Object.entries(charPieces || {})) {
    if (!name2.trim()) continue;
    for (const pc of CHAR_PIECES) {
      const v = o?.[pc];
      if (v && v !== "look") ((out[pc] ||= {})[v] ||= []).push(name2);
    }
  }
  return out;
}
var keepsClass = (pc, value, charPieces) => !overridesByPiece(charPieces)[pc] || isFamily(pc, value) || ["ygg", "none", ""].includes(value);
function splitSel(text4) {
  const out = [];
  let depth2 = 0, cur2 = "";
  for (const ch of text4) {
    if (ch === "(") depth2++;
    else if (ch === ")") depth2--;
    if (ch === "," && !depth2) {
      out.push(cur2);
      cur2 = "";
    } else cur2 += ch;
  }
  out.push(cur2);
  return out.map((s) => s.trim()).filter(Boolean);
}
function rewrite(text4, pc, id, names, only, pickOwn) {
  let sheet2;
  try {
    sheet2 = new CSSStyleSheet();
    sheet2.replaceSync(text4);
  } catch {
    return "";
  }
  const cls = new RegExp(`\\.lrt-pc-${pc}-${id}(?![\\w-])`, "g"), has2 = new RegExp(cls.source);
  const who = only ? `:is(${names.map(attr).join(", ")})` : `:not(${names.map(attr).join(", ")})`;
  const walk = (list2) => {
    const out = [];
    for (const r of list2) {
      if (r instanceof CSSStyleRule) {
        let sels = splitSel(r.selectorText);
        if (pickOwn) sels = sels.filter((s) => has2.test(s));
        sels = sels.map((s) => s.replace(cls, "")).map((s) => {
          if (!/\.mes(?![\w-])/.test(s)) return only && !/^html(:not\(#lrt[xy]\))*$/.test(s.trim()) ? null : s;
          return s.replace(/\.mes(?![\w-])/g, `.mes${who}`);
        }).filter(Boolean);
        if (sels.length) out.push(`${sels.join(", ")} { ${r.style.cssText} }`);
      } else if (r instanceof CSSMediaRule || r instanceof CSSSupportsRule) {
        const inner = walk(r.cssRules);
        if (inner.length) out.push(`@${r instanceof CSSMediaRule ? "media " + r.conditionText : "supports " + r.conditionText} {
${inner.join("\n")}
}`);
      } else if (!pickOwn || only) out.push(r.cssText);
    }
    return out;
  };
  return walk(sheet2.cssRules).join("\n");
}
async function cssFor(pc, value, names, only, still) {
  if (isFamily(pc, value)) return rewrite(await fetchText(pieceSheet(pc, value, still)), pc, value, names, only, false);
  if (["ygg", "none", "", "look"].includes(value)) return "";
  return rewrite(await fetchText("css/pieces.css"), pc, value, names, only, true);
}
function applyCharPieces(charPieces, global, still) {
  const by = overridesByPiece(charPieces);
  const replaced = new Set(Object.keys(by).filter((pc) => isFamily(pc, global(pc))));
  const key2 = JSON.stringify([by, Object.keys(by).map(global), still]);
  if (key2 === lastKey) return replaced;
  lastKey = key2;
  const mine = ++seq;
  if (!Object.keys(by).length) {
    document.getElementById(STYLE_ID)?.remove();
    return replaced;
  }
  (async () => {
    const parts = [];
    for (const [pc, values] of Object.entries(by)) {
      const all2 = Object.values(values).flat();
      parts.push(`/* ${pc}: the theme's choice, for everyone else */
` + await cssFor(pc, global(pc), all2, false, still));
      for (const [v, names] of Object.entries(values)) parts.push(`/* ${pc} = ${v}: ${names.join(", ")} */
` + await cssFor(pc, v, names, true, still));
    }
    if (mine !== seq) return;
    let el2 = document.getElementById(STYLE_ID);
    if (!el2) {
      el2 = document.createElement("style");
      el2.id = STYLE_ID;
    }
    el2.textContent = parts.join("\n\n");
    const vars = document.getElementById("lrt-style-vars");
    if (vars) vars.before(el2);
    else document.head.append(el2);
  })();
  return replaced;
}
function removeCharPieces() {
  lastKey = "";
  seq++;
  document.getElementById(STYLE_ID)?.remove();
}

// ../ygg/src/theme/avcss.js
var ROLE2 = {
  accent: "var(--lrt-accent, #c9a14a)",
  warm: "var(--lrt-warm, var(--lrt-accent))",
  accent2: "var(--lrt-accent2, var(--lrt-accent))",
  text: "var(--lrt-text, #ddd)",
  line: "var(--lrt-line-strong, rgb(255 255 255 / .16))",
  speaker: "var(--lrt-speaker, var(--lrt-accent, #c9a14a))"
};
var LINES = ["solid", "double", "dashed", "dotted", "groove", "ridge", "inset", "outset"];
function colour2(role, hex3, alpha) {
  const base = role === "custom" ? okColor(hex3) || ROLE2.accent : ROLE2[role] || ROLE2.accent;
  const a = num(alpha, 0, 100, 100);
  return a >= 100 ? base : `color-mix(in srgb, ${base} ${a}%, transparent)`;
}
var px = (n) => `${+Number(n).toFixed(2)}px`;
function lineOf(a, pre) {
  const style = a[pre === "" ? "line" : pre + "Line"];
  const K = (k) => a[pre === "" ? k : pre + k[0].toUpperCase() + k.slice(1)];
  let w = num(K("thick"), 0, 40, 1), st = LINES.includes(style) ? style : "solid";
  let c = colour2(K("color"), K("hex"), K("alpha"));
  if (style === "custom") {
    const r = parseLine(pre === "" ? a.css : a[pre + "Css"]);
    if (!r.err) {
      if (r.w !== null) w = r.w;
      if (r.st) st = r.st;
      if (r.c && okColor(r.c)) c = r.c;
    }
  }
  if (st === "double") w = Math.max(3, w);
  return { w, st, c, gradient: style === "gradient" };
}
function avatarClasses(p, pieceOf2, kind) {
  const out = [];
  if (kind === "none" || kind === "own") return out;
  if (isFamily("avatar", frameOf(p, pieceOf2))) return out;
  out.push("lrt-avs");
  return out;
}
var PV = "#lrt-body .lrt-pv-av";
var CUT_CLIP = { angled: "polygon(0 0, 78% 0, 100% 22%, 100% 100%, 0 100%)", hex: "polygon(25% 3%, 75% 3%, 100% 50%, 75% 97%, 25% 97%, 0 50%)", diamond: "polygon(50% 0, 100% 50%, 50% 100%, 0 50%)", shield: "polygon(0 0, 100% 0, 100% 55%, 50% 100%, 0 55%)" };
function previewCss(p, pieceOf2, kind, rules, S4) {
  const c = p.chat || {}, out = [`${PV} { position: relative; } ${PV} > .lrt-pv-avimg { border: 0 !important; }`];
  if (kind === "none") return out.concat(`${PV} { visibility: hidden; }`).join("\n");
  if (kind === "own" || isFamily("avatar", frameOf(p, pieceOf2))) return out.concat(`${PV} > .lrt-pv-avimg { box-shadow: 0 0 0 2px var(--lrt-accent, #888); }`).join("\n");
  const portrait = kind === "portrait";
  const r = portrait ? "6px" : c.shape === "circle" ? "50%" : ["rounded", "tall"].includes(c.shape) ? "var(--lrt-av-r, 12px)" : "0px";
  out.push(`${PV} { border-radius: ${r}; ${portrait ? "width: 40px; height: 56px;" : c.shape === "tall" ? "height: 58px;" : ""} }`);
  if (!portrait && CUT_CLIP[c.shape]) out.push(`${PV} > .lrt-pv-avimg { clip-path: ${CUT_CLIP[c.shape]}; border-radius: 0; }`);
  for (const rule2 of rules) out.push(rule2.split(S4).join(PV));
  return out.join("\n");
}
function overFrameCss(p) {
  const a = { ...AV_DEFAULTS, ...p.av || {} };
  const S4 = "html.lrt-on:not(#lrtx):not(#lrty) #chat .mes .avatar img";
  const d = [], shadows = [];
  let outer = 0;
  if (a.border) {
    const L2 = lineOf(a, "");
    const G3 = num(a.gap, 0, 40, 0);
    if (L2.gradient) {
      shadows.push(`0 0 0 ${px(G3)} transparent`, `0 0 0 ${px(G3 + L2.w)} ${L2.c}`);
    } else d.push(`outline: ${px(L2.w)} ${L2.st} ${L2.c} !important; outline-offset: ${px(G3)} !important;`);
    outer = G3 + L2.w;
  }
  if (a.ring2) {
    const L2 = lineOf(a, "ring2");
    const R5 = outer + num(a.ring2Gap, 0, 40, 2);
    shadows.push(`0 0 0 ${px(R5 + L2.w)} ${L2.c}`);
    if (R5 > 0) shadows.unshift(`0 0 0 ${px(R5)} var(--lrt-bg, transparent)`);
  }
  const G2 = num(a.glowSize, 0, 80, 14), ga = num(a.glowAlpha, 0, 100, 85);
  const gc = (al) => colour2(a.glowColor, a.glowHex, al);
  if (a.glow === "soft") shadows.push(`0 0 ${px(G2 * 0.43)} ${gc(ga)}`, `0 0 ${px(G2)} ${gc(ga * 0.53)}`);
  if (a.glow === "strong") shadows.push(`0 0 ${px(G2 * 1.4)} ${px(G2 * 0.35)} ${gc(ga)}`);
  if (a.glow === "drop") shadows.push(`0 ${px(G2 * 0.4)} ${px(G2)} rgb(0 0 0 / ${ga / 100})`);
  if (a.glow === "hard") shadows.push(`${px(G2 * 0.35)} ${px(G2 * 0.35)} 0 ${a.glowColor === "accent" && !a.glowHex ? `rgb(0 0 0 / ${ga / 100})` : gc(ga)}`);
  if (a.glow === "custom") {
    const r = parseShadow(a.glowCss);
    if (r.ok) shadows.push(r.value);
  }
  if (shadows.length) d.push(`box-shadow: ${shadows.join(", ")} !important;`);
  return d.length ? `${S4} { ${d.join(" ")} }` : "";
}
function avatarCss(p, pieceOf2, kind) {
  const S0 = "html.lrt-on.lrt-avs:not(#lrtx) #chat .mes .avatar";
  if (kind === "own" && isFamily("avatar", frameOf(p, pieceOf2))) return overFrameCss(p) + "\n" + previewCss(p, pieceOf2, kind, [], S0);
  if (kind === "none" || kind === "own") return previewCss(p, pieceOf2, kind, [], S0);
  const a = { ...AV_DEFAULTS, ...p.av || {} };
  const c = p.chat || {};
  const portrait = kind === "portrait";
  const cut = !portrait && CUT_SHAPES.includes(c.shape);
  const S4 = "html.lrt-on.lrt-avs:not(#lrtx) #chat .mes .avatar";
  const rules = [];
  const shadows = [];
  let filter = "";
  const radius = portrait ? null : c.shape === "circle" ? "50%" : null;
  const grow = (n) => radius || `calc(var(--lrt-avs-r, 0px) + ${px(n)})`;
  let outerEdge = 0;
  if (a.border && frameOf(p, pieceOf2) !== "ornate") {
    const L2 = lineOf(a, "");
    const G3 = portrait ? 0 : num(a.gap, 0, 40, 0);
    if (cut) {
      const w = px(Math.max(0.5, L2.w));
      filter = [`drop-shadow(${w} 0 0 ${L2.c})`, `drop-shadow(-${w} 0 0 ${L2.c})`, `drop-shadow(0 ${w} 0 ${L2.c})`, `drop-shadow(0 -${w} 0 ${L2.c})`].join(" ");
    } else if (L2.gradient) {
      const g = `conic-gradient(from 210deg, ${L2.c}, var(--lrt-warm, var(--lrt-accent)), var(--lrt-accent2, var(--lrt-accent)), ${L2.c})`;
      rules.push(`${S4} { overflow: visible !important; }`);
      rules.push(`${S4}::before { content: "" !important; display: block !important; position: absolute; z-index: 0; pointer-events: none; inset: -${px(G3 + L2.w)}; padding: ${px(L2.w)}; border-radius: ${grow(G3 + L2.w)}; background: ${g}; -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); }`);
      outerEdge = G3 + L2.w;
    } else {
      const off = portrait ? -L2.w : G3;
      rules.push(`${S4} { outline: ${px(L2.w)} ${L2.st} ${L2.c} !important; outline-offset: ${px(off)} !important; }`);
      outerEdge = portrait ? 0 : G3 + L2.w;
    }
  }
  if (a.ring2 && !portrait && !cut && !(a.border && a.line === "gradient")) {
    const L2 = lineOf(a, "ring2");
    const R5 = outerEdge + num(a.ring2Gap, 0, 40, 2);
    rules.push(`${S4} { overflow: visible !important; }`);
    rules.push(`${S4}::before { content: "" !important; display: block !important; position: absolute; z-index: 0; pointer-events: none; inset: -${px(R5 + L2.w)}; border: ${px(L2.w)} ${L2.st} ${L2.c}; border-radius: ${grow(R5 + L2.w)}; background: none; }`);
  }
  if (a.inner && !cut && frameOf(p, pieceOf2) !== "ornate") {
    const L2 = lineOf(a, "inner");
    const I = num(a.innerIn, 0, 60, 4);
    rules.push(`${S4}::after { content: "" !important; display: block !important; position: absolute; z-index: 2; pointer-events: none; inset: ${px(I)}; border: ${px(L2.w)} ${L2.st} ${L2.c}; border-radius: ${radius || "inherit"}; background: none; }`);
  }
  const G2 = num(a.glowSize, 0, 80, 14);
  const gc = (alpha) => colour2(a.glowColor, a.glowHex, alpha);
  const ga = num(a.glowAlpha, 0, 100, 85);
  let glowF = "";
  if (a.glow === "soft") {
    shadows.push(`0 0 ${px(G2 * 0.43)} ${gc(ga)}`, `0 0 ${px(G2)} ${gc(ga * 0.53)}`);
    glowF = `drop-shadow(0 0 ${px(G2 * 0.43)} ${gc(ga)}) drop-shadow(0 0 ${px(G2)} ${gc(ga * 0.53)})`;
  }
  if (a.glow === "strong") {
    shadows.push(`0 0 ${px(G2 * 1.4)} ${px(G2 * 0.35)} ${gc(ga)}`);
    glowF = `drop-shadow(0 0 ${px(G2 * 0.8)} ${gc(ga)})`;
  }
  if (a.glow === "drop") {
    shadows.push(`0 ${px(G2 * 0.4)} ${px(G2)} rgb(0 0 0 / ${ga / 100})`);
    glowF = `drop-shadow(0 ${px(G2 * 0.3)} ${px(G2 * 0.6)} rgb(0 0 0 / ${ga / 100}))`;
  }
  if (a.glow === "hard") {
    shadows.push(`${px(G2 * 0.35)} ${px(G2 * 0.35)} 0 ${a.glowColor === "accent" && !a.glowHex ? `rgb(0 0 0 / ${ga / 100})` : gc(ga)}`);
    glowF = `drop-shadow(${px(G2 * 0.3)} ${px(G2 * 0.3)} 0 rgb(0 0 0 / ${ga / 100}))`;
  }
  if (a.glow === "custom") {
    const r = parseShadow(a.glowCss);
    if (r.ok) {
      shadows.push(r.value);
      glowF = "";
    }
  }
  if (cut) {
    if (filter || glowF) rules.push(`${S4} { --lrt-avr-f: ${filter || " "}; --lrt-glow-f: ${glowF || " "}; filter: ${[filter, glowF].filter(Boolean).join(" ")} !important; }`);
  } else if (shadows.length) {
    rules.push(`${S4} { box-shadow: ${shadows.join(", ")} !important; }`);
  }
  if (!radius) rules.push(`${S4} { --lrt-avs-r: ${portrait ? "0px" : c.shape === "square" ? "0px" : "var(--lrt-av-r, 12px)"}; }`);
  if (rules.length) rules.unshift(`${S4} { position: relative; }`);
  return rules.join("\n") + "\n" + previewCss(p, pieceOf2, kind, rules, S4);
}

// ../ygg/src/theme/boxcss.js
var EDGE = { quest: "--q-edge", mystic: "--my-line", amber: "--amb-bezel", ink: "--lrt-ink-rule", tva: "--tva-line", cathedral: "--gg-line", stream: "--ns-line", arcade: "--px-line", artdeco: "--ad-line", tome: "--lib-line" };
var LINES2 = ["solid", "double", "dashed", "dotted", "groove", "ridge", "inset", "outset"];
var px2 = (n) => `${+Number(n).toFixed(2)}px`;
function colour3(role, hex3, alpha, look) {
  const ROLE5 = {
    edge: `var(${EDGE[look] || "--lrt-line"}, var(--lrt-line, rgb(255 255 255 / .1)))`,
    accent: "var(--lrt-accent, #c9a14a)",
    warm: "var(--lrt-warm, var(--lrt-accent))",
    accent2: "var(--lrt-accent2, var(--lrt-accent))",
    text: "var(--lrt-text, #ddd)",
    line: "var(--lrt-line-strong, var(--SmartThemeBorderColor))",
    speaker: "var(--lrt-speaker, var(--lrt-accent-line, var(--lrt-accent, #c9a14a)))",
    quote: "var(--lrt-quote, var(--SmartThemeQuoteColor, var(--lrt-accent, #c9a14a)))"
    // 3.81
  };
  const base = role === "custom" ? okColor(hex3) || ROLE5.accent : ROLE5[role] || ROLE5.accent;
  const a = num(alpha, 0, 100, 100);
  return a >= 100 ? base : `color-mix(in srgb, ${base} ${a}%, transparent)`;
}
function lineOf2(b, pre, look) {
  const K = (k) => b[pre ? pre + k[0].toUpperCase() + k.slice(1) : k];
  const style = K("line");
  let w = num(K("thick"), 0, 40, 1), st = LINES2.includes(style) ? style : "solid", c = colour3(K("color"), K("hex"), K("alpha"), look);
  if (style === "custom") {
    const r = parseLine(pre ? b[pre + "Css"] : b.css);
    if (!r.err) {
      if (r.w !== null) w = r.w;
      if (r.st) st = r.st;
      if (r.c && okColor(r.c)) c = r.c;
    }
  }
  if (st === "double") w = Math.max(3, w);
  return `${px2(w)} ${st} ${c}`;
}
var BORDER_KEYS = ["border", "line", "thick", "color", "hex", "alpha", "sides", "css"];
var SHADOW_KEYS = ["shadow", "shadowColor", "shadowHex", "shadowAlpha", "shadowSize", "shadowCss"];
var sameGroup = (a, b, keys) => keys.every((k) => String(a[k] ?? "") === String(b[k] ?? ""));
function shadowOf(b, look) {
  const S4 = num(b.shadowSize, 0, 80, 18), a = num(b.shadowAlpha, 0, 100, 40);
  const c = colour3(b.shadowColor, b.shadowHex, a, look);
  if (b.shadow === "none") return "none";
  if (b.shadow === "soft") return `0 ${px2(S4 * 0.3)} ${px2(S4)} rgb(0 0 0 / ${a / 100})`;
  if (b.shadow === "strong") return `0 ${px2(S4 * 0.67)} ${px2(S4 * 2)} rgb(0 0 0 / ${a / 100}), 0 2px 6px rgb(0 0 0 / ${(a * 0.73 / 100).toFixed(2)})`;
  if (b.shadow === "glow") return `0 0 ${px2(S4)} ${c}`;
  if (b.shadow === "hard") return `${px2(S4 * 0.3)} ${px2(S4 * 0.3)} 0 ${c}`;
  if (b.shadow === "custom") {
    const r = parseShadow(b.shadowCss);
    return r.ok ? r.value : "";
  }
  return "";
}
var overLine = (p) => LINE_DESIGNS.includes(pieceOf(p, "layout")) || !PORT_LOOKS.includes(p.look);
function boxCss(p, { box, fam: fam2 }) {
  const v = valuesOf(p), b = v.box, look = p.look;
  const S4 = fam2 ? "html.lrt-on.lrt-famlay:not(#lrtx):not(#lrty) #chat .mes" : "html.lrt-on:not(.lrt-famlay):not(#lrtx) #chat .mes > .mes_block";
  const SR = fam2 ? 'html.lrt-on.lrt-famlay.lrt-cl-right:not(#lrtx):not(#lrty) #chat .mes[is_user="true"]' : 'html.lrt-on.lrt-cl-right:not(.lrt-famlay):not(#lrtx) #chat .mes[is_user="true"] > .mes_block';
  const LITE = fam2 ? "html.lrt-on.lrt-famlay.lrt-ph-lite-shadow:not(#lrtx):not(#lrty):not(#lrtz) #chat .mes" : "html.lrt-on.lrt-ph-lite-shadow:not(.lrt-famlay):not(#lrtx):not(#lrty) #chat .mes > .mes_block";
  const PV2 = "#lrt-body .lrt-pv-mes", PVR = "#lrt-body .lrt-pv-user";
  const own = presetOf(look).box;
  const drawn2 = LOOK_DRAWS.has(look) && !fam2;
  const rules = [], pv = [];
  const borderRules = (sel2, selR) => {
    const out = [];
    if (!b.border) return [`${sel2} { border-color: transparent !important; border-image: none !important; }`];
    const L2 = lineOf2(b, "", look);
    if (b.sides === "all") out.push(`${sel2} { border: ${L2} !important; border-image: none !important; }`);
    else if (b.sides === "tb") out.push(`${sel2} { border: 0 !important; border-image: none !important; border-top: ${L2} !important; border-bottom: ${L2} !important; }`);
    else if (b.sides === "bottom") out.push(`${sel2} { border: 0 !important; border-image: none !important; border-bottom: ${L2} !important; }`);
    else {
      out.push(`${sel2} { border: 0 !important; border-image: none !important; border-left: ${L2} !important; }`);
      out.push(`${selR} { border-left: 0 !important; border-right: ${L2} !important; }`);
    }
    return out;
  };
  if (box && v.border === "values") {
    if (!(drawn2 && sameGroup(b, own, BORDER_KEYS))) rules.push(...borderRules(S4, SR));
  }
  if (v.border === "values") pv.push(...borderRules(PV2, PVR));
  if (box && b.inner) {
    const L2 = lineOf2(b, "inner", look), I = num(b.innerIn, 0, 40, 5);
    const w = parseFloat(L2);
    rules.push(`${S4} { outline: ${L2} !important; outline-offset: ${px2(-(I + w))} !important; }`);
    pv.push(`${PV2} { outline: ${L2}; outline-offset: ${px2(-(Math.min(I, 4) + w))}; }`);
  }
  if (v.depth === "values") {
    const sh = shadowOf(b, look);
    if (box && sh && !(drawn2 && sameGroup(b, own, SHADOW_KEYS))) rules.push(`${S4} { box-shadow: ${sh} !important; }`, `@media (max-width: 1000px) { ${LITE} { box-shadow: none !important; } }`);
    if (sh) pv.push(`${PV2} { box-shadow: ${sh}; }`);
  }
  if (fam2 && v.border === "look" && overLine(p)) {
    const d = [], edge = okColor(b.dEdge), t = Number(b.dThick);
    if (edge) d.push(`border-color: ${edge} !important;`);
    if (Number.isFinite(t) && t >= 0) d.push(`border-width: ${px2(Math.min(t, 12))} !important;`);
    if (d.length) rules.push(`html.lrt-on.lrt-famlay:not(#lrtx):not(#lrty):not(#lrtz) #chat .mes { ${d.join(" ")} }`);
  }
  if (b.fill === "none") rules.push(`${S4} { background: transparent !important; background-image: none !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }`);
  const set2 = (v2, max = 80) => {
    const n = Number(v2);
    return Number.isFinite(n) && n >= 0 ? Math.min(max, Math.round(n)) : null;
  };
  const ps = b.padSides?.mode === "set" ? b.padSides : null;
  const pad0 = Number(b.pad) || 0;
  const side = ps ? { t: set2(ps.t) ?? 0, r: set2(ps.r) ?? 0, b: set2(ps.b) ?? 0, l: set2(ps.l) ?? 0 } : pad0 > 0 ? { t: Math.round(pad0 * 0.75), r: pad0, b: Math.round(pad0 * 0.75), l: pad0 } : null;
  const padY = side ? side.t : null;
  const avX = set2(b.avPadX) ?? (side ? side.l : null), avY = set2(b.avPadY) ?? padY;
  const ig = Number(p.chat?.avInGap);
  if (side) rules.push(`html.lrt-on { --lrt-box-pb: ${side.b}px; }`);
  rules.push(`html.lrt-on.lrt-avin { ${avY !== null ? `--lrt-in-i: ${avY}px;` : ""} ${avX !== null ? `--lrt-in-x: ${avX}px;` : ""} --lrt-in-g: ${Number.isFinite(ig) ? Math.max(0, Math.min(80, ig)) : 14}px; }`);
  const pc = p.chat || {}, cm = pc.mesCorner?.mode === "custom" ? pc.mesCorner : null;
  if (avX === 0 && avY === 0) {
    const r = (k) => cm ? `${Math.max(0, Number(cm[k]) || 0)}px` : "var(--lrt-pnl-r, 14px)";
    rules.push(`html.lrt-on.lrt-avin.lrt-pnl { --lrt-pnl-rtl: ${r("tl")}; --lrt-pnl-rbl: ${r("bl")}; }`);
    rules.push(`html.lrt-on.lrt-avin.lrt-pnl.lrt-cl-right #chat > .mes[is_user="true"] { --lrt-pnl-rtl: var(--lrt-pnl-r, 14px); --lrt-pnl-rbl: var(--lrt-pnl-r, 14px); --lrt-pnl-rtr: ${cm ? `${Math.max(0, Number(pc.cornerMirror === false ? cm.tr : cm.tl) || 0)}px` : "var(--lrt-pnl-r, 14px)"}; --lrt-pnl-rbr: ${cm ? `${Math.max(0, Number(pc.cornerMirror === false ? cm.br : cm.bl) || 0)}px` : "var(--lrt-pnl-r, 14px)"}; }`);
  }
  if (side) {
    const pp = `${side.t}px ${side.r}px ${side.b}px ${side.l}px`;
    rules.push(`${S4} { padding-left: calc(var(--lrt-band-l, 0px) + ${side.l}px) !important; padding-right: calc(var(--lrt-band-r, 0px) + ${side.r}px) !important; padding-top: ${side.t}px !important; }`);
    if (side.l !== side.r) rules.push(`${SR} { padding-left: calc(var(--lrt-band-l, 0px) + ${side.r}px) !important; padding-right: calc(var(--lrt-band-r, 0px) + ${side.l}px) !important; }`);
    const rest = S4.replace(/^html\.lrt-on/, "");
    rules.push(`html.lrt-on:not(.lrt-fin-messages-asgard)${rest}, html.lrt-on.lrt-no-seals${rest} { padding-bottom: ${side.b}px !important; }`);
    pv.push(`${PV2}, ${PVR} { padding: ${pp} !important; }`);
  }
  return [...rules, ...pv].join("\n");
}

// ../ygg/src/theme/compcss.js
var ST_EDGE = "var(--SmartThemeBorderColor)";
var MODERN_EDGE = "var(--lrt-line)";
var EDGE2 = { halcyon: "var(--hc-edge)", ink: "var(--lrt-ink-rule)", tva: "var(--tva-line)", amber: "var(--amb-bezel)", mystic: "var(--my-line-strong)", quest: "var(--q-edge-gold)", cathedral: "var(--gg-line)", stream: "var(--ns-line)", arcade: "var(--px-line)", artdeco: "var(--ad-line)", tome: "var(--lib-line)", glass: "rgb(255 255 255 / .08)" };
var MODERN_FILL = "var(--lrt-glass)";
var FILL = {
  tavern: "var(--lrt-surface)",
  halcyon: "var(--lrt-glass)",
  glass: "color-mix(in srgb, var(--lrt-surface) 62%, transparent)",
  ink: "var(--lrt-surface)",
  tva: "var(--lrt-bg)",
  amber: "color-mix(in srgb, var(--lrt-bg) 70%, #000)",
  mystic: "color-mix(in srgb, var(--lrt-bg) 85%, transparent)",
  quest: "color-mix(in srgb, var(--lrt-surface) 82%, transparent)"
};
var LINES3 = ["solid", "double", "dashed", "dotted"];
var FONTS2 = { ui: "var(--lrt-font-ui, var(--mainFontFamily))", chat: "var(--lrt-font-chat, var(--mainFontFamily))", heading: "var(--lrt-font-head, var(--mainFontFamily))", mono: 'var(--lrt-font-mono, ui-monospace, "Cascadia Mono", Consolas, monospace)' };
var px3 = (n) => `${+Number(n).toFixed(2)}px`;
var mix2 = (c, a) => a >= 100 ? c : `color-mix(in srgb, ${c} ${a}%, transparent)`;
function colour4(role, hex3, alpha, area, modern) {
  const ROLE5 = {
    edge: EDGE2[area] || (modern ? MODERN_EDGE : ST_EDGE),
    accent: "var(--lrt-accent, #c9a14a)",
    warm: "var(--lrt-warm, var(--lrt-accent))",
    text: "var(--lrt-text, #ddd)",
    line: "var(--lrt-line-strong, var(--SmartThemeBorderColor))"
  };
  const base = role === "custom" ? okColor(hex3) || ROLE5.accent : ROLE5[role] || ROLE5.accent;
  return mix2(base, num(alpha, 0, 100, 100));
}
function fillOf(c, area, modern) {
  const a = num(c.fillAlpha, 0, 100, 100);
  const F2 = {
    own: FILL[area] || (modern ? MODERN_FILL : "var(--SmartThemeBlurTintColor)"),
    tint: "var(--SmartThemeBlurTintColor)",
    surface: "var(--lrt-surface)",
    surface2: "var(--lrt-surface-2, var(--lrt-surface))",
    bg: "var(--lrt-bg)",
    deep: "color-mix(in srgb, var(--lrt-bg) 85%, #000)",
    custom: okColor(c.fillHex) || "var(--lrt-surface)"
  };
  return c.fill === "clear" ? "transparent" : mix2(F2[c.fill] || F2.own, a);
}
function lineOf3(c, area, modern) {
  let w = num(c.thick, 0, 40, 1), st = LINES3.includes(c.line) ? c.line : "solid", col = colour4(c.color, c.hex, c.alpha, area, modern);
  if (c.line === "custom") {
    const r = parseLine(c.css);
    if (!r.err) {
      if (r.w !== null) w = r.w;
      if (r.st) st = r.st;
      if (r.c && okColor(r.c)) col = r.c;
    }
  }
  if (st === "double") w = Math.max(3, w);
  return `${px3(w)} ${st} ${col}`;
}
function shadowOf2(c, area, modern) {
  const S4 = num(c.shadowSize, 0, 80, 18), a = num(c.shadowAlpha, 0, 100, 40);
  const col = colour4(c.shadowColor, c.shadowHex, a, area, modern);
  if (c.shadow === "soft") return `0 ${px3(S4 * 0.3)} ${px3(S4)} rgb(0 0 0 / ${a / 100})`;
  if (c.shadow === "strong") return `0 ${px3(S4 * 0.67)} ${px3(S4 * 2)} rgb(0 0 0 / ${a / 100}), 0 2px 6px rgb(0 0 0 / ${(a * 0.73 / 100).toFixed(2)})`;
  if (c.shadow === "glow") return `0 0 ${px3(S4)} ${col}`;
  if (c.shadow === "hard") return `${px3(S4 * 0.3)} ${px3(S4 * 0.3)} 0 ${col}`;
  if (c.shadow === "custom") {
    const r = parseShadow(c.shadowCss);
    return r.ok ? r.value : "none";
  }
  return "none";
}
var GROUPS2 = {
  fill: ["fill", "fillHex", "fillAlpha"],
  blur: ["blur", "blurSize"],
  border: ["border", "line", "thick", "color", "hex", "alpha", "sides", "css"],
  shape: ["rounding", "radius", "round"],
  shadow: ["shadow", "shadowColor", "shadowHex", "shadowAlpha", "shadowSize", "shadowCss"],
  focus: ["focus"],
  font: ["font"],
  prompt: ["prompt", "promptText"]
};
var sameGroup2 = (a, b, keys) => keys.every((k) => String(a[k] ?? "") === String(b[k] ?? ""));
function decls(c, area, modern) {
  const L2 = lineOf3(c, area, modern);
  const R5 = c.rounding === "theme" ? `var(${RADIUS_VAR[area] || (modern ? "--lrt-radius-xl" : "--lrt-radius-lg")})` : px3(num(c.radius, 0, 999, 10));
  const rad = c.round === "bottom" ? `0 0 ${R5} ${R5}` : c.round === "top" ? `${R5} ${R5} 0 0` : R5;
  const border = !c.border ? ["border-color: transparent", "border-image: none"] : c.sides === "top" ? ["border: 0", "border-top: " + L2, "border-image: none"] : c.sides === "tb" ? ["border: 0", "border-top: " + L2, "border-bottom: " + L2, "border-image: none"] : ["border: " + L2, "border-image: none"];
  const blur = c.blur === "none" ? "none" : c.blur === "st" ? "blur(var(--SmartThemeBlurStrength))" : c.blur === "theme" ? `blur(var(--lrt-blur))${area === "glass" ? " saturate(1.2)" : ""}` : `blur(${px3(num(c.blurSize, 0, 60, 10))})`;
  return {
    border,
    blur: ["backdrop-filter: " + blur, "-webkit-backdrop-filter: " + blur],
    shape: ["border-radius: " + rad, "clip-path: none"],
    shadow: ["box-shadow: " + shadowOf2(c, area, modern)]
  };
}
var bang = (list2) => list2.map((d) => d + " !important").join("; ");
function compCss(p) {
  const v = valuesOf3(p);
  if (v.design !== "values") return overDesignCss(p, v);
  const c = { ...COMP_DEFAULTS, ...v.comp }, area = compArea(p), own = lookComp(ROW_LOOKS.includes(area) ? "none" : area, p);
  const S4 = "html.lrt-on:not(#lrtx):not(#lrty) #form_sheld #send_form";
  const PV2 = "#lrt-body .lrt-pv-comp";
  const BAR_GROUPS = ["font", "prompt"];
  const touched2 = Object.keys(GROUPS2).filter((g) => (!barsOn(p) || BAR_GROUPS.includes(g)) && !sameGroup2(c, own, GROUPS2[g]));
  const modern = isModern(p.look);
  const D = decls(c, area, modern), fill = fillOf(c, area, modern), sh = shadowOf2(c, area, modern);
  const out = [];
  const write = (sel2, groups, pv) => {
    const list2 = [];
    for (const g of ["blur", "border", "shape", "shadow"]) if (groups.includes(g)) list2.push(...D[g]);
    if (list2.length) out.push(`${sel2} { ${bang(list2)}; }`);
    if (groups.includes("fill")) {
      if (pv) out.push(`${sel2} { background: ${fill} !important; }`);
      else {
        out.push(`html.lrt-on:not(.lrt-bars):not(#lrtx):not(#lrty) #form_sheld #send_form { background: ${fill} !important; background-image: none !important; }`);
        out.push(`html.lrt-on.lrt-bars:not(#lrtx):not(#lrty) #form_sheld #send_form { background-color: ${fill} !important; }`);
      }
    }
    if (["focus", "border", "shadow"].some((g) => groups.includes(g))) {
      const f = [];
      if (pv) {
      } else {
        f.push("outline: 0");
        if (c.focus === "faint") f.push("outline: 1px solid var(--interactable-outline-color-faint)", "border-color: var(--interactable-outline-color-faint)");
        if (c.focus === "line") f.push("border-color: var(--lrt-accent, var(--interactable-outline-color-faint))");
        if (c.focus === "glow") f.push("outline: 1px solid var(--interactable-outline-color-faint)", "border-color: var(--interactable-outline-color-faint)");
        f.push("box-shadow: " + (c.focus === "glow" ? (sh === "none" ? "" : sh + ", ") + "0 0 10px color-mix(in srgb, var(--lrt-accent) 35%, transparent)" : sh));
        out.push(`${sel2}:focus-within { ${bang(f)}; }`);
      }
    }
    if (groups.includes("font")) out.push(`${sel2} #send_textarea { font-family: ${FONTS2[c.font] || FONTS2.ui} !important; }`);
    if (groups.includes("prompt") && c.prompt === "mark") {
      const t = String(c.promptText || ">").slice(0, 4).replace(/["\\]/g, "\\$&");
      if (pv) out.push(`${sel2}::before { content: "${t}"; margin-right: 6px; color: var(--lrt-accent); font-family: ${FONTS2.mono}; }`);
      else {
        out.push(`${sel2} { position: relative; padding-left: 18px !important; }`);
        out.push(`${sel2}::before { content: "${t}" !important; position: absolute !important; left: 8px !important; top: 50% !important; translate: 0 -50%; inset: auto; width: auto !important; height: auto !important; background: none !important; opacity: 1 !important; animation: none !important; color: var(--lrt-accent); font-family: ${FONTS2.mono}; pointer-events: none; z-index: 1; }`);
      }
    }
  };
  write(S4, touched2, false);
  const glowy = c.shadow === "glow" || c.shadow === "strong" || c.shadow === "custom" && /glow|(^|,)\s*0 0 \d/.test(String(c.shadowCss || ""));
  if (!barsOn(p) && glowy) {
    const reach = c.shadow === "custom" ? 12 : Math.round(num(c.shadowSize, 0, 80, 18) * (c.shadow === "strong" ? 1.3 : 1));
    if (reach > 0) out.push(`@media (min-width: 1001px) { html.lrt-on:not(#lrtx) #form_sheld { padding-left: ${Math.min(reach, 28)}px !important; padding-right: ${Math.min(reach, 28)}px !important; box-sizing: border-box !important; } }`);
  }
  if (modern && touched2.some((g) => g === "border" || g === "shape")) out.push(`@media (max-width: 1000px) { ${S4} { border-radius: 0 !important; border-left: 0 !important; border-right: 0 !important; border-bottom: 0 !important; } }`);
  write(PV2, Object.keys(GROUPS2), true);
  return out.join("\n");
}
function overDesignCss(p, v) {
  if (!isFamily("composer", pieceOf(p, "composer"))) return "";
  const c = { ...COMP_DEFAULTS, ...v.comp }, S4 = "html.lrt-on:not(#lrtx):not(#lrty):not(#lrtz) #form_sheld #send_form", d = [], out = [];
  const r = Number(c.dRadius);
  if (Number.isFinite(r) && r >= 0) d.push(`border-radius: ${Math.min(r, 999)}px !important;`);
  const fill = okColor(c.dFill), edge = okColor(c.dEdge);
  if (fill) d.push(`background-color: ${fill} !important;`);
  if (edge) d.push(`border-color: ${edge} !important;`);
  if (d.length) out.push(`${S4} { ${d.join(" ")} }`);
  if (FONTS2[c.dFont]) out.push(`${S4} #send_textarea { font-family: ${FONTS2[c.dFont]} !important; }`);
  return out.join("\n");
}

// ../ygg/src/theme/pancss.js
var PANELS = ":is(#top-settings-holder :is(.drawer-content, #WorldInfo), #movingDivs > div, .lrt-sheet)";
var POPS = ":is(dialog.popup, .popup:not(dialog), #toast-container > .toast, .ui-tooltip, .list-group:not(.select2-results__options))";
var HEADS = ":is(h3, h4, .standoutHeader, .inline-drawer-header > b, .inline-drawer-header > span:first-child, .lrt-sec-title)";
var RULED = ":is(h3, h4, .standoutHeader)";
var GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .08 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url%28%23n%29'/%3E%3C/svg%3E"), radial-gradient(ellipse at 50% 30%, transparent 60%, rgb(0 0 0 / .18))`;
var TEXTURE = { none: "none", grain: GRAIN, sheen: "linear-gradient(160deg, rgb(255 255 255 / .05), transparent 40%)", lines: "repeating-linear-gradient(180deg, transparent 0 2px, rgb(0 0 0 / .12) 2px 3px)" };
var LINES4 = ["solid", "double", "dashed", "dotted"];
var FONTS3 = { ui: "var(--lrt-font-ui)", heading: "var(--lrt-font-head)", mono: 'var(--lrt-font-mono, ui-monospace, "Cascadia Mono", Consolas, monospace)' };
var SPACES = { normal: "normal", wide: ".04em", wider: ".12em" };
var SIZES = { small: ".82em", normal: "1em", large: "1.15em" };
var px4 = (n) => `${+Number(n).toFixed(2)}px`;
var mix3 = (c, a) => a >= 100 ? c : `color-mix(in srgb, ${c} ${a}%, transparent)`;
var ROLE3 = {
  line: "var(--lrt-line-strong, var(--SmartThemeBorderColor))",
  accentline: "var(--lrt-accent-line, var(--lrt-accent))",
  accent: "var(--lrt-accent, #c9a14a)",
  warm: "var(--lrt-warm, var(--lrt-accent))",
  text: "var(--lrt-text, #ddd)",
  muted: "var(--lrt-muted, var(--lrt-text))"
};
var colour5 = (role, hex3, alpha) => mix3(role === "custom" ? okColor(hex3) || ROLE3.accent : ROLE3[role] || ROLE3.accent, num(alpha, 0, 100, 100));
function shadowOf3(c) {
  const S4 = num(c.shadowSize, 0, 80, 20), a = num(c.shadowAlpha, 0, 100, 40);
  const col = colour5(c.shadowColor, c.shadowHex, a);
  if (c.shadow === "none") return "none";
  if (c.shadow === "soft") return `0 ${px4(S4 * 0.3)} ${px4(S4)} rgb(0 0 0 / ${a / 100})`;
  if (c.shadow === "strong") return `0 ${px4(S4 * 0.67)} ${px4(S4 * 2)} rgb(0 0 0 / ${a / 100}), 0 2px 6px rgb(0 0 0 / ${(a * 0.73 / 100).toFixed(2)})`;
  if (c.shadow === "glow") return `0 0 ${px4(S4)} ${col}`;
  if (c.shadow === "hard") return `${px4(S4 * 0.3)} ${px4(S4 * 0.3)} 0 ${col}`;
  if (c.shadow === "custom") {
    const r = parseShadow(c.shadowCss);
    return r.ok ? r.value : "";
  }
  return "";
}
function lineOf4(c) {
  let w = num(c.thick, 0, 40, 1), st = LINES4.includes(c.line) ? c.line : "solid", col = colour5(c.color, c.hex, c.alpha);
  if (c.line === "custom") {
    const r = parseLine(c.css);
    if (!r.err) {
      if (r.w !== null) w = r.w;
      if (r.st) st = r.st;
      if (r.c && okColor(r.c)) col = r.c;
    }
  }
  if (st === "double") w = Math.max(3, w);
  return `${px4(w)} ${st} ${col}`;
}
function boxDecls(c) {
  const d = [];
  if (c.fill !== "own") {
    const F2 = { surface: "var(--lrt-surface)", surface2: "var(--lrt-surface-2, var(--lrt-surface))", bg: "var(--lrt-bg)", deep: "color-mix(in srgb, var(--lrt-bg) 88%, #000)", custom: okColor(c.fillHex) || "var(--lrt-surface)" };
    d.push("background-color: " + mix3(F2[c.fill] || F2.surface, num(c.fillAlpha, 0, 100, 100)));
  }
  if (c.texture !== "own") d.push("background-image: " + (TEXTURE[c.texture] || "none"));
  if (c.blur !== "own") {
    const b = c.blur === "none" ? "none" : c.blur === "theme" ? "blur(var(--lrt-blur))" : `blur(${px4(num(c.blurSize, 0, 60, 16))})`;
    d.push("backdrop-filter: " + b, "-webkit-backdrop-filter: " + b);
  }
  if (c.border === "none") d.push("border-color: transparent", "border-image: none");
  else if (c.border === "line") d.push("border: " + lineOf4(c), "border-image: none");
  if (c.shadow !== "own") {
    const s = shadowOf3(c);
    if (s) d.push("box-shadow: " + s);
  }
  return d;
}
function headDecls(c) {
  const d = [];
  if (c.hFont !== "own") d.push("font-family: " + (FONTS3[c.hFont] || FONTS3.ui));
  if (c.hSize !== "own") d.push("font-size: " + (SIZES[c.hSize] || "1em"));
  if (c.hCase === "small-caps") d.push("text-transform: none", "font-variant: small-caps");
  else if (c.hCase !== "own") d.push("text-transform: " + (c.hCase === "uppercase" ? "uppercase" : "none"), "font-variant: normal");
  if (c.hSpace !== "own") d.push("letter-spacing: " + (SPACES[c.hSpace] || "normal"));
  if (c.hColor !== "own") d.push("color: " + colour5(c.hColor, c.hHex, 100));
  return d;
}
var bang2 = (list2) => list2.map((x) => x + " !important").join("; ");
function panCss(p) {
  const v = valuesOf4(p);
  const c = { ...PAN_DEFAULTS, ...v.pan };
  const pops = (p.iface?.popups || "follow") === "follow";
  const H = "html.lrt-on:not(#lrtx):not(#lrty)";
  const out = [];
  const box = boxDecls(c);
  if (box.length) {
    out.push(`${H} ${PANELS} { ${bang2(box)}; }`);
    if (pops) out.push(`${H} ${POPS} { ${bang2(box.filter((x) => !x.startsWith("background-image")))}; }`);
    if (c.blur !== "own" && c.blur !== "none") out.push(`html.lrt-on.lrt-noblur:not(#lrtx):not(#lrty) :is(${PANELS}${pops ? ", " + POPS : ""}) { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }`);
  }
  const head = headDecls(c);
  if (head.length) out.push(`${H} ${PANELS} ${HEADS} { ${bang2(head)}; }`);
  if (c.hRule === "none") out.push(`${H} ${PANELS} ${RULED} { border-bottom: 0 !important; }`);
  else if (c.hRule === "line") out.push(`${H} ${PANELS} ${RULED} { border-bottom: 1px solid var(--lrt-accent-line) !important; padding-bottom: 4px !important; }`);
  const pre = String(c.hPrefix || "").slice(0, 6).replace(/["\\]/g, "\\$&");
  if (pre) out.push(`${H} ${PANELS} ${RULED}::before { content: "${pre}"; opacity: .6; }`);
  return out.join("\n");
}

// ../ygg/src/theme/barcss.js
var px5 = (n) => `${+Number(n).toFixed(2)}px`;
var mix4 = (c, a) => a >= 100 ? c : `color-mix(in srgb, ${c} ${a}%, transparent)`;
var ROLE4 = {
  line: "var(--lrt-line-strong, var(--SmartThemeBorderColor))",
  accentline: "var(--lrt-accent-line, var(--lrt-accent))",
  accent: "var(--lrt-accent, #c9a14a)",
  warm: "var(--lrt-warm, var(--lrt-accent))",
  text: "var(--lrt-text, #ddd)",
  muted: "var(--lrt-muted, var(--lrt-text))"
};
var colour6 = (role, hex3, alpha = 100) => mix4(role === "custom" ? okColor(hex3) || ROLE4.accent : ROLE4[role] || ROLE4.accent, num(alpha, 0, 100, 100));
function barCss(p) {
  const b = { ...BAR_DEFAULTS, ...p.bar || {} }, out = [];
  const R5 = "html.lrt-on:where(.lrt-menu-rail) #top-settings-holder:not(#lrtx):not(#lrty)";
  const side = (s) => `html.lrt-on.lrt-rail-${s}:where(.lrt-menu-rail) #top-settings-holder:not(#lrtx):not(#lrty)`;
  if (b.fill === "clear") out.push(`${R5} { background: transparent !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; box-shadow: none !important; }`);
  else if (b.fill !== "own") {
    const F2 = { surface: "var(--lrt-surface)", surface2: "var(--lrt-surface-2, var(--lrt-surface))", bg: "var(--lrt-bg)", deep: "color-mix(in srgb, var(--lrt-bg) 85%, #000)", custom: okColor(b.fillHex) || "var(--lrt-surface)" };
    out.push(`:root:root { --lrt-rail-fill: ${mix4(F2[b.fill] || F2.surface, num(b.fillAlpha, 0, 100, 100))}; }`);
  }
  if (b.edge === "none") out.push(`${R5} { border-color: transparent !important; border-image: none !important; }`);
  else if (b.edge === "line") {
    const L2 = `${px5(num(b.edgeThick, 0, 12, 1))} solid ${colour6(b.edgeColor, b.edgeHex, b.edgeAlpha)}`;
    out.push(`${R5} { border: 0 !important; border-image: none !important; border-right: ${L2} !important; }`);
    out.push(`${side("right")} { border-right: 0 !important; border-left: ${L2} !important; }`);
    out.push(`${side("top")} { border-right: 0 !important; border-bottom: ${L2} !important; }`);
    out.push(`${side("bottom")} { border-right: 0 !important; border-top: ${L2} !important; }`);
  }
  if (b.fill !== "clear" && b.shadow !== "own") {
    const S4 = num(b.shadowSize, 0, 80, 16), a = num(b.shadowAlpha, 0, 100, 40);
    let sh = "none";
    if (b.shadow === "soft") sh = `0 0 ${px5(S4)} rgb(0 0 0 / ${a / 100})`;
    else if (b.shadow === "strong") sh = `0 0 ${px5(S4 * 2)} rgb(0 0 0 / ${a / 100}), 0 0 6px rgb(0 0 0 / ${(a * 0.73 / 100).toFixed(2)})`;
    else if (b.shadow === "glow") sh = `0 0 ${px5(S4)} ${colour6(b.shadowColor, b.shadowHex, a)}`;
    else if (b.shadow === "custom") {
      const r = parseShadow(b.shadowCss);
      sh = r.ok ? r.value : "none";
    }
    out.push(`${R5} { box-shadow: ${sh} !important; }`);
  }
  if (b.icons !== "own") out.push(`html.lrt-on #top-settings-holder .drawer-icon:not(.openIcon), html.lrt-on #lrt-quick .drawer-icon { color: ${colour6(b.icons, b.iconHex)} !important; }`);
  if (b.active !== "own") out.push(`html.lrt-on #top-settings-holder .drawer-icon.openIcon { color: ${colour6(b.active, b.activeHex)} !important; }`);
  const H = "html.lrt-on #top-settings-holder:not(#lrtx):not(#lrty) .drawer-toggle:hover";
  const hc = colour6(b.hoverColor, b.hoverHex);
  const HOVER = {
    none: "background: transparent !important; box-shadow: none !important; outline: 0 !important; border-color: transparent !important;",
    tint: `background: ${mix4(hc, 18)} !important; box-shadow: none !important; border-color: transparent !important;`,
    fill: `background: ${hc} !important; box-shadow: none !important; border-color: transparent !important;`,
    outline: `background: transparent !important; box-shadow: inset 0 0 0 1.5px ${hc} !important; border-color: transparent !important;`,
    glow: `background: ${mix4(hc, 10)} !important; box-shadow: 0 0 14px ${mix4(hc, 60)}, inset 0 0 0 1px ${mix4(hc, 50)} !important; border-color: transparent !important;`,
    bar: `background: ${mix4(hc, 10)} !important; box-shadow: inset 3px 0 0 ${hc} !important; border-color: transparent !important;`
  };
  if (HOVER[b.hover]) out.push(`${H} { ${HOVER[b.hover]} }`);
  if (b.hover === "bar") {
    out.push(`html.lrt-on.lrt-rail-right #top-settings-holder:not(#lrtx):not(#lrty) .drawer-toggle:hover { box-shadow: inset -3px 0 0 ${hc} !important; }`);
    out.push(`html.lrt-on:not(.lrt-menu-rail) #top-settings-holder:not(#lrtx):not(#lrty) .drawer-toggle:hover { box-shadow: inset 0 -3px 0 ${hc} !important; }`);
  }
  const R22 = { square: "0", rounded: "8px", round: "50%" }[b.hoverShape];
  if (R22) out.push(`html.lrt-on #top-settings-holder:not(#lrtx):not(#lrty) .drawer-toggle { border-radius: ${R22} !important; }`);
  if (b.hoverIcon !== "own") {
    const ic = b.hoverIcon === "dark" ? "var(--lrt-bg, #111)" : colour6(b.hoverIcon, b.hoverIconHex);
    out.push(`${H} .drawer-icon, ${H} .drawer-icon.openIcon { color: ${ic} !important; }`);
  }
  if (b.hoverGrow) {
    out.push(`html.lrt-on #top-settings-holder .drawer-toggle .drawer-icon { transition: transform .15s ease, color .15s ease; }`);
    out.push(`${H} .drawer-icon { transform: scale(1.18); }`);
  }
  return out.join("\n");
}

// ../ygg/src/theme/shapes.js
var PIX = "polygon(0 4px, 2px 4px, 2px 2px, 4px 2px, 4px 0, calc(100% - 4px) 0, calc(100% - 4px) 2px, calc(100% - 2px) 2px, calc(100% - 2px) 4px, 100% 4px, 100% calc(100% - 4px), calc(100% - 2px) calc(100% - 4px), calc(100% - 2px) calc(100% - 2px), calc(100% - 4px) calc(100% - 2px), calc(100% - 4px) 100%, 4px 100%, 4px calc(100% - 2px), 2px calc(100% - 2px), 2px calc(100% - 4px), 0 calc(100% - 4px))";
function buttonShape(shape2, edge = "var(--lrt-line-strong, var(--lrt-line))") {
  if (shape2 === "plaque") return ["border-radius: 0", "clip-path: polygon(0 50%, .55em 0, calc(100% - .55em) 0, 100% 50%, calc(100% - .55em) 100%, .55em 100%)", "padding-inline: .9em"];
  if (shape2 === "slant") return ["border-radius: 0", "clip-path: polygon(.4em 0, 100% 0, calc(100% - .4em) 100%, 0 100%)", "padding-inline: .75em"];
  if (shape2 === "pixel") return ["border-radius: 0", `clip-path: ${PIX}`, `box-shadow: inset 0 0 0 2px ${edge}`, "border-color: transparent", "image-rendering: pixelated"];
  return [];
}
var BUTTON_SHAPES = ["plaque", "slant", "pixel"];

// ../ygg/src/theme/ctlcss.js
var R = "html.lrt-on:not(#lrtx):not(#lrty)";
var SCOPE2 = `${R} :is(.drawer-content, .popup, #lrt-body, dialog, #extensions_settings, #extensions_settings2)`;
var FIELD = `${SCOPE2} :is(.text_pole, input[type=text], input[type=search], input[type=number], input[type=url], input[type=password], textarea, select)`;
var BTN = `${SCOPE2} .menu_button`;
var MONO = 'var(--lrt-font-mono, ui-monospace, "Cascadia Mono", Consolas, monospace)';
var LINE = {
  faint: "var(--lrt-line)",
  strong: "var(--lrt-line-strong)",
  accentline: "var(--lrt-accent-line)",
  accent: "var(--lrt-accent)",
  text: "var(--lrt-text)"
};
var FILL2 = {
  none: "transparent",
  surface: "var(--lrt-surface)",
  surface2: "var(--lrt-surface-2)",
  surface3: "var(--lrt-surface-3)",
  deep: "color-mix(in srgb, var(--lrt-bg) 80%, #000)"
};
var RADIUS = { square: "0", small: "var(--lrt-radius-sm)", theme: "var(--lrt-radius)", pill: "999px" };
var rule = (sel2, d) => d.length ? `${sel2} { ${d.map((x) => x + " !important").join("; ")}; }` : "";
function ctlCss(c) {
  const out = [], f = [], b = [];
  const lc2 = c.color === "custom" ? okColor(c.hex) || LINE.accent : LINE[c.color] || LINE.strong;
  const w = num(c.thick, 0, 12, 1);
  if (FILL2[c.fill]) f.push("background: " + FILL2[c.fill], "background-image: none");
  if (FILL2[c.bFill]) b.push("background: " + FILL2[c.bFill], "background-image: none");
  for (const d of [f, b]) {
    if (c.border === "none") d.push("border: 0", "border-image: none");
    else if (c.border === "line") d.push(`border: ${w}px solid ${lc2}`, "border-image: none");
    if (RADIUS[c.corners]) d.push("border-radius: " + RADIUS[c.corners]);
    if (c.border !== "own" || c.corners !== "own" || c.fill !== "own" || c.bFill !== "own") d.push("clip-path: none");
    if (c.ink === "text" || c.ink === "accent") d.push(`color: var(--lrt-${c.ink})`);
    if (c.font === "ui") d.push("font-family: var(--lrt-font-ui)");
    else if (c.font === "mono") d.push("font-family: " + MONO);
  }
  if (c.shadow === "none") {
    f.push("box-shadow: none");
    b.push("box-shadow: none");
  } else if (c.shadow === "inset") f.push("box-shadow: inset 0 1px 2px rgb(0 0 0 / .2)");
  else if (c.shadow === "hard") {
    f.push(`box-shadow: 2px 2px 0 ${lc2}`);
    b.push(`box-shadow: 3px 3px 0 ${lc2}`);
  }
  const bs = buttonShape(c.bShape, c.border === "line" ? lc2 : void 0);
  out.push(rule(FIELD, f), rule(BTN, [...b, ...bs]));
  if (c.bCase === "caps") out.push(`${BTN} { text-transform: uppercase; letter-spacing: .06em; }`);
  else if (c.bCase === "bold") out.push(`${BTN} { font-weight: 700; }`);
  else if (c.bCase === "none") out.push(`${BTN} { text-transform: none; letter-spacing: normal; font-weight: normal; }`);
  if (c.hover === "soft") out.push(`${BTN}:hover { background: var(--lrt-accent-soft) !important; }`);
  else if (c.hover === "accent") out.push(`${BTN}:hover { border-color: var(--lrt-accent-line) !important; color: var(--lrt-accent) !important; }`);
  else if (c.hover === "fill") out.push(`${BTN}:hover { background: var(--lrt-accent) !important; color: var(--lrt-accent-ink, #000) !important; }`);
  else if (c.hover === "press") {
    out.push(`${BTN} { transition: transform .1s, box-shadow .1s; }`);
    out.push(`${BTN}:active { transform: translate(2px, 2px); ${c.shadow === "hard" ? `box-shadow: 1px 1px 0 ${lc2} !important;` : ""} }`);
  }
  if (c.focus === "ring") out.push(`${FIELD}:focus-visible { border-color: var(--lrt-accent) !important; outline: 0 !important; box-shadow: 0 0 0 3px var(--lrt-accent-soft) !important; }`);
  else if (c.focus === "glow") out.push(`${FIELD}:focus-visible { border-color: var(--lrt-accent) !important; outline: 0 !important; box-shadow: 0 0 8px color-mix(in srgb, var(--lrt-accent) 35%, transparent) !important; }`);
  if (c.ticks === "accent" || c.ticks === "text") {
    out.push(`${SCOPE2} input[type=checkbox] { accent-color: var(--lrt-${c.ticks}); }`);
    out.push(`${SCOPE2} input[type=range] { accent-color: var(--lrt-accent); }`);
  }
  return out.filter(Boolean);
}
var SW = { thin: 6, medium: 8, thick: 12 };
var SCOL = { line: "var(--lrt-line-strong)", accentline: "var(--lrt-accent-line)", accent: "var(--lrt-accent)" };
function scrCss(s) {
  const out = [];
  if (s.show === "hidden") return [`${R}, ${R} * { scrollbar-width: none; }`, `${R} ::-webkit-scrollbar { width: 0; height: 0; }`];
  const col = s.color === "custom" ? okColor(s.hex) : SCOL[s.color];
  const track = s.track === "filled" ? "var(--lrt-surface)" : "transparent";
  const std = [];
  if (SW[s.width]) std.push(`scrollbar-width: ${s.width === "thick" ? "auto" : "thin"}`);
  if (col || s.track !== "own") std.push(`scrollbar-color: ${col || "var(--lrt-line-strong)"} ${track}`);
  if (std.length) out.push(`${R}, ${R} * { ${std.join("; ")}${s.color === "custom" && s.width === "own" && s.track === "own" ? " !important" : ""}; }`);
  if (SW[s.width]) out.push(`${R} ::-webkit-scrollbar { width: ${SW[s.width]}px; height: ${SW[s.width]}px; }`);
  const th = [];
  if (col) th.push("background: " + col);
  if (s.corners === "round" || s.corners === "own" && SW[s.width]) th.push(`border-radius: ${SW[s.width] || 8}px`);
  else if (s.corners === "square") th.push("border-radius: 0");
  if (s.track === "filled") th.push("border: 2px solid var(--lrt-surface)");
  else if (s.track === "clear") th.push("border: 0");
  if (th.length) out.push(`${R} ::-webkit-scrollbar-thumb { ${th.join("; ")}; }`);
  if (s.color === "accentline") out.push(`${R} ::-webkit-scrollbar-thumb:hover { background: var(--lrt-accent); }`);
  if (s.track !== "own") out.push(`${R} ::-webkit-scrollbar-track { background: ${track}; }`);
  return out;
}
var TCOL = { faint: "var(--lrt-muted)", muted: "var(--lrt-muted)", text: "var(--lrt-text)", accent: "var(--lrt-accent)" };
var TSIZE = { normal: "1em", small: ".85em", smaller: ".78em" };
function typCss(t) {
  const out = [], d = [], soft = [];
  const T = `${R} .typing_indicator`;
  if (t.shape === "bare") d.push("background: none !important", "border: 0 !important", "box-shadow: none !important");
  else if (t.shape === "pill") d.push("background: var(--lrt-surface-2) !important", "border: 1px solid var(--lrt-line) !important", "border-radius: 999px !important", "padding: 2px 12px !important", "box-shadow: var(--lrt-shadow-sm) !important");
  if (TCOL[t.color]) d.push(`color: ${TCOL[t.color]} !important`);
  if (t.color === "faint") soft.push("opacity: .8");
  if (t.font === "ui") d.push("font-family: var(--lrt-font-ui) !important");
  else if (t.font === "mono") d.push(`font-family: ${MONO} !important`);
  if (t.type === "italic") soft.push("font-style: italic");
  else if (t.type === "caps") soft.push("text-transform: uppercase", "letter-spacing: .1em");
  else if (t.type === "none") soft.push("font-style: normal", "text-transform: none", "letter-spacing: normal");
  if (TSIZE[t.size]) d.push(`font-size: ${TSIZE[t.size]} !important`);
  if (d.length || soft.length) out.push(`${T} { ${[...d, ...soft].join("; ")}; }`);
  if (t.cursor === "blink") {
    out.push(`${T}::after { content: "_"; animation: lrt-blink 1s steps(1) infinite; }`);
    out.push(`html.lrt-on.lrt-still-interface:not(#lrtx):not(#lrty) .typing_indicator::after { animation: none; }`);
  }
  return out;
}
function ctlRowsCss(p) {
  const c = { ...CTL_DEFAULTS, ...p.ctl || {} }, s = { ...SCR_DEFAULTS, ...p.scr || {} }, t = { ...TYP_DEFAULTS, ...p.typ || {} };
  return [...ctlCss(c), ...scrCss(s), ...typCss(t)].join("\n");
}

// ../ygg/src/theme/swccss.js
var R2 = "html.lrt-on:not(#lrtx):not(#lrty)";
var FAMS = ["comic", "cyberdeck", "aphelion", "grimoire", "thornfield", "mosaic", "journal", "typewriter"].map((f) => `.lrt-pc-layout-${f}`).join(", ");
var M = `${R2} #chat .mes`;
var C = `${M} .swipes-counter`;
var A = `${M} :is(.swipe_left, .swipe_right)`;
var FILL3 = { none: "transparent", tint: "color-mix(in srgb, var(--lrt-accent) 16%, transparent)", surface: "var(--lrt-surface-2)", accent: "var(--lrt-accent)" };
var LINE2 = { line: "var(--lrt-line-strong, var(--lrt-line))", accent: "var(--lrt-accent)" };
var INK = { muted: "var(--lrt-muted)", text: "var(--lrt-text)", accent: "var(--lrt-accent)" };
var FONT = { ui: "var(--lrt-font-ui, inherit)", chat: "var(--lrt-font-chat, inherit)", head: "var(--lrt-font-head, inherit)", mono: "var(--lrt-font-mono, ui-monospace, Consolas, monospace)" };
var RADIUS2 = { plain: "0", pill: "999px", box: "0", soft: "var(--lrt-radius-sm, 6px)", round: "999px", under: "0" };
var A_RADIUS = { plain: "0", square: "0", rounded: "var(--lrt-radius-sm, 6px)", round: "50%" };
var GLYPH = { chevron: ["\\f053", "\\f054"], angle: ["\\f104", "\\f105"], caret: ["\\f0d9", "\\f0da"], arrow: ["\\f060", "\\f061"] };
var imp = (d) => d.map((x) => x + " !important").join("; ");
function pads(o) {
  const p = { ...PAD_DEFAULT, ...o || {} };
  if (p.mode !== "set") return null;
  return ["t", "r", "b", "l"].map((k) => num(p[k], 0, 40, 0));
}
function paint3(d, c, k, shape2, under) {
  const fill = c[k.fill] === "custom" ? okColor(c[k.fill + "Hex"]) : FILL3[c[k.fill]];
  if (fill && shape2 !== "plain" && shape2 !== "under") d.push("background: " + fill, "background-image: none");
  if (c[k.border] === "none") d.push("border: 0");
  else if (c[k.border] !== "own") {
    const lc2 = c[k.border] === "custom" ? okColor(c[k.border + "Hex"]) || LINE2.accent : LINE2[c[k.border]];
    d.push(under ? "border: 0" : "border: 1px solid " + lc2);
    if (under) d.push("border-bottom: 1px solid " + lc2);
  }
  const ink = c[k.ink] === "custom" ? okColor(c[k.ink + "Hex"]) : INK[c[k.ink]];
  if (ink) d.push("color: " + ink, "opacity: 1");
  else if (c[k.fill] === "accent") d.push("color: var(--lrt-accent-ink, #000)", "opacity: 1");
}
function swcCss(p) {
  const c = { ...SWC_DEFAULTS, ...p.swc || {} }, out = [];
  const stack = ["numtop", "numbottom"].includes(c.layout);
  const row = ["around", "after", "before"].includes(c.layout) || stack;
  {
    const d = [], size = num(c.aSize, 0, 48, 0), ap = pads(c.aPad);
    if (BUTTON_SHAPES.includes(c.aShape)) d.push(...buttonShape(c.aShape, c.aBorder === "accent" ? "var(--lrt-accent)" : void 0), "width: auto", "min-width: var(--lrt-sw)");
    else if (c.aShape !== "own") {
      d.push("border-radius: " + A_RADIUS[c.aShape]);
      if (c.aShape === "plain") d.push("background: transparent", "border: 0", "box-shadow: none");
    }
    paint3(d, c, { fill: "aFill", border: "aBorder", ink: "aInk" }, c.aShape, false);
    if (ap) d.push(`padding: ${ap.map((n) => n + "px").join(" ")}`, "box-sizing: content-box");
    if (d.length) out.push(`${A} { ${imp(d)}; }`);
    if (size) {
      out.push(`${M} { --lrt-sw: ${size}px; }`);
      out.push(`${A} { width: ${size}px !important; height: ${size}px !important; font-size: ${Math.round(size * 0.46)}px !important; }`);
    }
    const g = GLYPH[c.aGlyph];
    if (g) out.push(`${M} .swipe_left::before { content: "${g[0]}" !important; }`, `${M} .swipe_right::before { content: "${g[1]}" !important; }`);
    if (c.aGlyph === "custom") {
      const mirror2 = c.aMirror !== false;
      const draw2 = (side, name2, flip) => {
        const sel2 = `${M} .swipe_${side}::before`;
        const turn = flip ? " transform: scaleX(-1);" : "";
        if (c.aSet === "fa" || !c.aSet) {
          const ch = faContent(name2);
          if (ch) out.push(`${sel2} { content: ${ch} !important; ${faFont(name2)} display: inline-block;${turn} -webkit-mask: none !important; mask: none !important; background: none !important; }`);
        } else {
          const u = setIcon(c.aSet, name2);
          if (u) out.push(`${sel2} { content: "" !important; display: inline-block !important; width: 1.15em !important; height: 1.15em !important; background: currentColor !important; -webkit-mask: ${u} center / contain no-repeat !important; mask: ${u} center / contain no-repeat !important;${turn} }`);
        }
      };
      draw2("left", c.aLeft, false);
      draw2("right", mirror2 ? c.aLeft : c.aRight, mirror2);
    }
  }
  {
    const d = [], size = num(c.size, 0, 24, 0), np = pads(c.pad);
    const shaped = c.shape !== "own";
    if (BUTTON_SHAPES.includes(c.shape)) {
      d.push(...buttonShape(c.shape, c.border === "accent" ? "var(--lrt-accent)" : void 0));
      if (!row) d.push("align-self: flex-end");
    } else if (shaped) {
      d.push("border-radius: " + RADIUS2[c.shape]);
      if (!row) d.push("align-self: " + (c.shape === "plain" || c.shape === "under" ? "stretch" : "flex-end"));
      if (c.shape === "plain") d.push("background: transparent", "border: 0", "box-shadow: none");
      if (c.shape === "under") d.push("background: transparent", "border: 0", "border-bottom: 1px solid currentColor", "box-shadow: none");
      if (c.shape === "round") d.push("min-width: 1.6em");
    }
    paint3(d, c, { fill: "fill", border: "border", ink: "ink" }, c.shape, c.shape === "under");
    if (FONT[c.font]) d.push("font-family: " + FONT[c.font]);
    if (size) d.push(`font-size: ${size}px`);
    if (c.bold === "bold") d.push("font-weight: 700");
    else if (c.bold === "normal") d.push("font-weight: 400");
    if (np) d.push(`padding: ${np.map((n) => n + "px").join(" ")}`);
    const long = ["spaced", "of", "word"].includes(c.format);
    if (np || shaped) d.push("width: auto", "line-height: 1.2", "display: flex", "align-items: center", "justify-content: center");
    if (long || shaped || np) d.push("white-space: nowrap");
    if (d.length) out.push(`${C} { ${imp(d)}; }`);
    if (!row) {
      if (np || size || shaped) out.push(`${M} { --lrt-sw-count: calc(${size || 11}px * 1.2 + ${np ? np[0] + np[2] : 0}px + 2px); }`);
      if (long || np || shaped && c.shape !== "plain" && c.shape !== "under") {
        out.push(`${R2}:is(${FAMS}) #chat .mes .swipes-counter { position: absolute !important; right: 0 !important; bottom: calc(100% + 4px) !important; width: auto !important; margin: 0 !important; }`);
      }
    }
  }
  if (row) {
    const gap = num(c.gap, 0, 24, 4);
    const B = `${M} .swipeRightBlock`;
    const at = c.side === "left" ? "left: var(--lrt-sw-r, 10px) !important; right: auto !important; translate: none" : c.side === "center" ? "left: 50% !important; right: auto !important; translate: -50% 0" : "right: var(--lrt-sw-r, 10px) !important; left: auto !important; translate: none";
    out.push(`${B} { position: absolute !important; display: flex !important; flex-direction: row !important; flex-wrap: nowrap !important; align-items: center !important; justify-content: center !important; gap: ${gap}px !important; width: auto !important; height: auto !important; top: auto !important; bottom: var(--lrt-sw-b, 6px) !important; ${at}; margin: 0 !important; transform: none !important; }`);
    out.push(`${B} > :is(.swipe_left, .swipe_right, .swipes-counter) { position: static !important; inset: auto !important; margin: 0 !important; transform: none !important; translate: none !important; flex: none !important; align-self: center !important; }`);
    const rp = pads(c.rowPad);
    if (rp) out.push(`${B} { padding: ${rp.map((n) => n + "px").join(" ")} !important; box-sizing: content-box !important; }`);
    out.push(`${B} > .swipe_left { order: 0 !important; }`);
    out.push(`${B} > .swipe_right { order: 2 !important; }`);
    out.push(`${B} > .swipes-counter { order: ${c.layout === "around" ? 1 : c.layout === "after" ? 3 : -1} !important; align-self: center !important; height: auto !important; min-height: 0 !important; width: auto !important; white-space: nowrap !important; }`);
    const F2 = `html.lrt-on:not(.lrt-pcd):not(#lrtx):not(#lrty):not(#lrtz) #chat .mes:not([is_user="true"]):is(.last_mes, body.swipeAllMessages .mes)`;
    const self = c.side === "left" ? "flex-start" : c.side === "center" ? "center" : "flex-end";
    out.push(`${F2} > .mes_block { display: flex !important; flex-direction: column !important; padding-bottom: var(--lrt-box-pb, 6px) !important; }`);
    out.push(`${F2} > .mes_block > .swipeRightBlock { position: relative !important; inset: auto !important; translate: none !important; transform: none !important; align-self: ${self} !important; flex: none !important; margin: auto 0 calc(-1 * var(--lrt-box-pb, 6px)) !important; padding: ${rp ? rp.map((n) => n + "px").join(" ") : "10px 0 var(--lrt-box-pb, 6px)"} !important; box-sizing: content-box !important; }`);
    out.push(`html.lrt-on:not(.lrt-pcd):not(#lrtx):not(#lrty) body:not(.swipeAllMessages) #chat .mes:not(.last_mes) > .mes_block > .swipeRightBlock, html.lrt-on:not(.lrt-pcd):not(#lrtx):not(#lrty) #chat .mes[is_user="true"] > .mes_block > .swipeRightBlock { display: none !important; }`);
    out.push(`${B} > .swipes-counter[hidden] { display: none !important; }`);
    if (stack) {
      out.push(`${B} { flex-wrap: wrap !important; width: max-content !important; max-width: calc(var(--lrt-sw) * 2 + ${gap}px + 40px) !important; row-gap: ${Math.max(2, Math.round(gap / 2))}px !important; }`);
      out.push(`${B} > .swipes-counter { order: ${c.layout === "numtop" ? -1 : 3} !important; flex: 0 0 100% !important; width: 100% !important; text-align: center !important; justify-content: center !important; }`);
    }
  }
  return out.join("\n");
}

// ../ygg/src/theme/avimg.js
var R3 = "html.lrt-on:not(#lrtx):not(#lrty)";
var IMG = `${R3} #chat .mes .avatar img`;
var FY = { top: 0, upper: 0.25, center: 0.5, lower: 0.75, bottom: 1 };
var FX = { left: 0, center: 0.5, right: 1 };
function avImageCss(p) {
  const c = p.chat || {}, out = [];
  const fy = FY[c.avFocusY], fx = FX[c.avFocusX] ?? 0.5;
  const zoom2 = num(c.avZoom, 100, 300, 100) / 100;
  if (fy !== void 0 || zoom2 > 1) {
    const y = fy ?? 0.5, d = [`object-fit: cover`, `object-position: ${fx * 100}% ${y * 100}%`];
    if (zoom2 > 1) {
      const cut = (1 - 1 / zoom2) * 100, r = (v) => +v.toFixed(2);
      d.push(`object-view-box: inset(${r(cut * y)}% ${r(cut * (1 - fx))}% ${r(cut * (1 - y))}% ${r(cut * fx)}%)`);
    }
    out.push(`${IMG} { ${d.map((x) => x + " !important").join("; ")}; }`);
  }
  const tilt = num(c.avTilt, -20, 20, 0);
  if (tilt) {
    const A2 = `${R3} #chat .mes .avatar`;
    out.push(`${A2} { rotate: ${tilt}deg; }`);
    if (c.avTiltAlt === "speaker") out.push(`${R3} #chat .mes[is_user="true"] .avatar { rotate: ${-tilt}deg; }`);
    else if (c.avTiltAlt === "alternate") out.push(`${R3} #chat .mes:nth-child(even of .mes) .avatar { rotate: ${-tilt}deg; }`);
  }
  const PT2 = `${R3}.lrt-cl-portrait #chat .mes .avatar`;
  if (c.ptTop === "arch") out.push(`${PT2}, ${PT2} img { clip-path: inset(0 round 50% 50% 0 0 / 22% 22% 0 0) !important; border-radius: 0 !important; }`);
  else if (c.ptTop === "gothic") out.push(`${PT2}, ${PT2} img { clip-path: polygon(0 100%, 0 26%, 1.5% 20.8%, 6% 15.7%, 13.4% 11%, 23.4% 6.7%, 35.7% 3%, 50% 0, 64.3% 3%, 76.6% 6.7%, 86.6% 11%, 94% 15.7%, 98.5% 20.8%, 100% 26%, 100% 100%) !important; border-radius: 0 !important; }`);
  return out.join("\n");
}

// ../ygg/src/theme/onboxcss.js
var R4 = "html.lrt-on:not(#lrtx):not(#lrty)";
var TAB = `${R4} #chat .mes .ch_name .name_text`;
var ORN = {
  deco: `<path d='M1.5 38.5V1.5H38.5M7 31V7H31M12.5 22V12.5H22' stroke-width='1.6'/><path d='M17.5 14l3.5 3.5-3.5 3.5-3.5-3.5z' fill='black' stroke='none'/>`,
  gothic: `<path d='M5 38V5H38' stroke-width='1.4'/><path d='M10 24Q10 10 24 10' stroke-width='1'/><path d='M5 .8L9.2 5 5 9.2.8 5z' fill='black' stroke='none'/><path d='M5 34.5l2 2.5-2 2.5-2-2.5zM34.5 5l2.5-2 2.5 2-2.5 2z' fill='black' stroke='none'/>`,
  hud: `<path d='M2 18V2H18' stroke-width='3'/><path d='M2 24V31M24 2H31' stroke-width='1.4'/><rect x='7' y='7' width='3.5' height='3.5' fill='black' stroke='none'/>`,
  vine: `<path d='M4 38V13Q4 4 13 4H38' stroke-width='1.3'/><path d='M4 14Q4 22 12 22Q17 22 17 17Q17 13 13 13Q10.5 13 10.5 15.5' stroke-width='1.2'/><path d='M14 4Q22 4 22 12Q22 17 17 17' stroke-width='1.2'/>`,
  dot: `<path d='M4 35V4H35' stroke-width='1.2'/><path d='M4 .5L7.5 4 4 7.5.5 4z' fill='black' stroke='none'/><circle cx='4' cy='13' r='1.5' fill='black' stroke='none'/><circle cx='13' cy='4' r='1.5' fill='black' stroke='none'/><circle cx='4' cy='21' r='1' fill='black' stroke='none'/><circle cx='21' cy='4' r='1' fill='black' stroke='none'/>`
};
var svg = (body, turn) => `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40' fill='none' stroke='black' stroke-linecap='square'><g transform='rotate(${turn} 20 20)'>${body}</g></svg>`)}")`;
var LINE3 = { line: "var(--lrt-line-strong, var(--lrt-line))", accent: "var(--lrt-accent)" };
var ORN_C = { accent: "var(--lrt-accent)", text: "var(--lrt-text)", line: "var(--lrt-line-strong, var(--lrt-line))", speaker: "var(--lrt-speaker, var(--lrt-accent))" };
function onboxCss(p) {
  const o = { ...ONBOX_DEFAULTS, ...p.onbox || {} }, out = [];
  if (o.tab === "edge" || o.tab === "above") {
    const above = o.tab === "above";
    const fill = o.tabFill === "custom" ? okColor(o.tabFillHex) || "var(--lrt-surface-2)" : { box: "var(--lrt-tab-bg, var(--lrt-bubble-char, var(--lrt-surface)))", surface: "var(--lrt-surface-2)", tint: "color-mix(in srgb, var(--lrt-accent) 18%, var(--lrt-surface))", accent: "var(--lrt-accent)" }[o.tabFill];
    const line = o.tabBorder === "none" ? "" : o.tabBorder === "custom" ? okColor(o.tabBorderHex) || LINE3.accent : LINE3[o.tabBorder] || LINE3.line;
    const ink = o.tabInk === "custom" ? okColor(o.tabInkHex) : { text: "var(--lrt-text)", accent: "var(--lrt-accent)", dark: "var(--lrt-accent-ink, #111)" }[o.tabInk];
    const pad = num(o.tabPad, 0, 30, 10);
    const shape2 = {
      pill: "border-radius: 999px",
      box: "border-radius: 0",
      rounded: "border-radius: var(--lrt-radius-sm, 6px)",
      plaque: `border-radius: 0; clip-path: polygon(0 50%, .7em 0, calc(100% - .7em) 0, 100% 50%, calc(100% - .7em) 100%, .7em 100%); padding-inline: calc(${pad}px + .5em) !important`,
      slant: `border-radius: 0; clip-path: polygon(.5em 0, 100% 0, calc(100% - .5em) 100%, 0 100%); padding-inline: calc(${pad}px + .35em) !important`
    }[o.tabShape] || "border-radius: 999px";
    const at = { start: "left: calc(var(--lrt-tab-dx, 0px) + 14px); right: auto", center: "left: calc(var(--lrt-tab-dx, 0px) + var(--lrt-tab-w, 100%) / 2); right: auto", end: "right: calc(var(--lrt-tab-dxr, 0px) + 14px); left: auto" };
    const side = o.tabSide === "speaker" ? "start" : o.tabSide in at ? o.tabSide : "start";
    const tx = side === "center" ? "-50%" : "0";
    const bd = line ? above ? `border: 1px solid ${line}; border-bottom: 0` : `border: 1px solid ${line}` : "border: 0";
    const rad = above && o.tabShape !== "plaque" && o.tabShape !== "slant" ? "; border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important" : "";
    out.push(`${TAB} { position: absolute !important; top: var(--lrt-tab-dy, 0px) !important; ${at[side]} !important; translate: ${tx} ${above ? "-100%" : "-50%"} !important; z-index: 4 !important; margin: 0 !important; padding: .18em ${pad}px !important; background: ${fill} !important; ${bd} !important; ${shape2} !important${rad}; white-space: nowrap !important; max-width: 70% !important; overflow: hidden !important; text-overflow: ellipsis !important; line-height: 1.35 !important; box-shadow: var(--lrt-shadow-sm, none);${ink ? ` color: ${ink} !important; -webkit-text-fill-color: ${ink} !important;` : ""} }`);
    out.push(`${TAB} { -webkit-background-clip: border-box !important; background-clip: border-box !important; animation: none !important; }`);
    if (!ink) out.push(`${R4}:is(.lrt-pc-names-grimoire, .lrt-pc-names-aphelion) #chat .mes .ch_name .name_text { color: var(--grim-gilt, var(--aph-foreground, var(--lrt-accent))) !important; -webkit-text-fill-color: currentColor !important; }`);
    out.push(`${R4}.lrt-pc-layout-cyberdeck #chat .mes:not([is_user="true"]) { clip-path: polygon(-600px -4em, 100% -4em, 100% calc(100% - var(--deck-cut)), calc(100% - var(--deck-cut)) 100%, -600px 100%) !important; }`);
    out.push(`${R4}.lrt-pc-layout-cyberdeck #chat .mes[is_user="true"] { clip-path: polygon(0 -4em, calc(100% + 600px) -4em, calc(100% + 600px) 100%, var(--deck-cut) 100%, 0 calc(100% - var(--deck-cut))) !important; }`);
    out.push(`${TAB}::before, ${TAB}::after { display: none !important; }`);
    if (o.tabSide === "speaker") out.push(`${R4}.lrt-cl-right #chat .mes[is_user="true"] .ch_name .name_text { right: calc(var(--lrt-tab-dxr, 0px) + 14px) !important; left: auto !important; }`);
    if (o.tabFill === "box") out.push(`${R4} #chat .mes[is_user="true"] { --lrt-tab-bg: var(--lrt-bubble-user, var(--lrt-surface)); }`);
    out.push(`${R4} #chat .mes > .mes_block, ${R4}.lrt-famlay #chat .mes { overflow: visible !important; }`);
    out.push(`${R4}.lrt-avover:not(.lrt-famlay) #chat .mes .ch_name .name_text { margin-left: calc(var(--lrt-out-w, var(--lrt-avatar, 48px)) * .5) !important; }`);
    out.push(`${R4} #chat .mes { margin-top: ${above ? "1.7em" : "1em"} !important; }`);
    if (above) out.push(`${R4} #chat .mes .mes_block { border-top-left-radius: 0; }`);
  }
  if (ORN[o.orn]) {
    const b = ORN[o.orn], s = num(o.ornSize, 12, 80, 26), i = num(o.ornInset, -10, 30, 6), a = num(o.ornAlpha, 10, 100, 90);
    const c = o.ornColor === "custom" ? okColor(o.ornHex) || ORN_C.accent : ORN_C[o.ornColor] || ORN_C.accent;
    const m = [svg(b, 0), svg(b, 90), svg(b, 180), svg(b, 270)];
    out.push(`${R4} { --lrt-orn-tl: ${m[0]}; --lrt-orn-tr: ${m[1]}; --lrt-orn-br: ${m[2]}; --lrt-orn-bl: ${m[3]}; }`);
    out.push(`${R4}:not(.lrt-famlay) #chat .mes > .mes_block, ${R4}.lrt-famlay #chat .mes { isolation: isolate; }`);
    out.push(`${R4} #chat .mes .lrt-orn { display: block; position: absolute; inset: ${i}px; z-index: -1; pointer-events: none; opacity: ${a / 100}; background: ${c};
  -webkit-mask: var(--lrt-orn-tl) left top / ${s}px ${s}px no-repeat, var(--lrt-orn-tr) right top / ${s}px ${s}px no-repeat, var(--lrt-orn-br) right bottom / ${s}px ${s}px no-repeat, var(--lrt-orn-bl) left bottom / ${s}px ${s}px no-repeat;
  mask: var(--lrt-orn-tl) left top / ${s}px ${s}px no-repeat, var(--lrt-orn-tr) right top / ${s}px ${s}px no-repeat, var(--lrt-orn-br) right bottom / ${s}px ${s}px no-repeat, var(--lrt-orn-bl) left bottom / ${s}px ${s}px no-repeat; }`);
    out.push(`${R4}.lrt-pcd:not(.lrt-pcd-flat) #chat > .mes > .mes_block { position: relative !important; isolation: isolate; }`);
    out.push(`${R4}.lrt-pcd:not(.lrt-pcd-flat) #chat > .mes > .mes_block > .lrt-orn, ${R4}.lrt-pcd:not(.lrt-pcd-flat) #chat > .mes > .lrt-orn { display: block !important; }`);
  }
  if (["banner", "chamfer", "notch", "ticket", "pixel", "deco"].includes(o.shape)) {
    const D = num(o.shapeDepth, 4, 60, 18);
    const BOX = `${R4}:not(.lrt-famlay) #chat .mes > .mes_block, ${R4}.lrt-famlay #chat .mes`;
    const clip = {
      banner: `polygon(0 -4em, 100% -4em, calc(100% - ${D}px) 0, 100% 50%, calc(100% - ${D}px) 100%, ${D}px 100%, 0 50%, ${D}px 0)`,
      chamfer: `polygon(0 -4em, 100% -4em, calc(100% - ${D}px) 0, 100% ${D}px, 100% calc(100% - ${D}px), calc(100% - ${D}px) 100%, ${D}px 100%, 0 calc(100% - ${D}px), 0 ${D}px, ${D}px 0)`,
      // 3.59: two pixel steps at each corner (each half the depth), and Deco's square notches
      pixel: `polygon(0 -4em, 100% -4em, calc(100% - ${D}px) 0, calc(100% - ${D}px) ${D / 2}px, calc(100% - ${D / 2}px) ${D / 2}px, calc(100% - ${D / 2}px) ${D}px, 100% ${D}px, 100% calc(100% - ${D}px), calc(100% - ${D / 2}px) calc(100% - ${D}px), calc(100% - ${D / 2}px) calc(100% - ${D / 2}px), calc(100% - ${D}px) calc(100% - ${D / 2}px), calc(100% - ${D}px) 100%, ${D}px 100%, ${D}px calc(100% - ${D / 2}px), ${D / 2}px calc(100% - ${D / 2}px), ${D / 2}px calc(100% - ${D}px), 0 calc(100% - ${D}px), 0 ${D}px, ${D / 2}px ${D}px, ${D / 2}px ${D / 2}px, ${D}px ${D / 2}px, ${D}px 0)`,
      deco: `polygon(0 -4em, 100% -4em, calc(100% - ${D}px) 0, calc(100% - ${D}px) ${D}px, 100% ${D}px, 100% calc(100% - ${D}px), calc(100% - ${D}px) calc(100% - ${D}px), calc(100% - ${D}px) 100%, ${D}px 100%, ${D}px calc(100% - ${D}px), 0 calc(100% - ${D}px), 0 ${D}px, ${D}px ${D}px, ${D}px 0)`,
      notch: `polygon(0 -4em, 40% -4em, 40% 0, calc(40% + 6px) 6px, calc(40% + 84px) 6px, calc(40% + 90px) 0, calc(40% + 90px) -4em, 100% -4em, 100% calc(100% - ${D}px), calc(100% - ${D}px) 100%, 0 100%, 0 ${D}px, ${D}px 0)`
    }[o.shape];
    const d = [`border-color: transparent`, `border-image: none`, `box-shadow: none`, `outline: 0`, `overflow: visible`];
    if (clip) d.push(`clip-path: ${clip}`);
    else d.push(`-webkit-mask: radial-gradient(circle at 0 50%, transparent 10px, #000 10.5px) left / 51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent 10px, #000 10.5px) right / 51% 100% no-repeat`, `mask: radial-gradient(circle at 0 50%, transparent 10px, #000 10.5px) left / 51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent 10px, #000 10.5px) right / 51% 100% no-repeat`);
    if (o.shape === "banner") d.push(`padding-left: ${D + 12}px`, `padding-right: ${D + 12}px`);
    if (o.shape === "ticket") d.push("padding-left: 24px", "padding-right: 24px");
    out.push(`${BOX} { ${d.map((x) => x + " !important").join("; ")}; isolation: isolate; }`);
    out.push(`${BOX} > .lrt-shape { display: block; }`);
    const sc = o.shapeColor === "custom" ? okColor(o.shapeHex) || ORN_C.accent : ORN_C[o.shapeColor] || ORN_C.accent;
    out.push(`${R4} #chat .mes .lrt-shape { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none; overflow: visible; color: ${sc};${o.shapeGlow ? ` filter: drop-shadow(0 0 3px ${sc}) drop-shadow(0 0 6px color-mix(in srgb, ${sc} 50%, transparent));` : ""} }`);
  }
  const place5 = p.chat?.avPlace;
  if (place5 === "edge" || place5 === "corner") {
    const W = "var(--lrt-out-w, var(--lrt-avatar, 48px))";
    const up = place5 === "corner" ? `calc(${W} * -.4)` : "0px";
    out.push(`${R4}:not(.lrt-famlay) #chat .mes:not([is_user="true"]) > .mesAvatarWrapper, ${R4}:not(.lrt-famlay):not(.lrt-cl-right) #chat .mes[is_user="true"] > .mesAvatarWrapper { margin-right: calc(${W} * -.5) !important; margin-top: ${up} !important; position: relative; z-index: 4; }`);
    out.push(`${R4}:not(.lrt-famlay) #chat .mes:not([is_user="true"]) > .mes_block, ${R4}:not(.lrt-famlay):not(.lrt-cl-right) #chat .mes[is_user="true"] > .mes_block { padding-left: calc(${W} * .5 + 12px) !important; }`);
    out.push(`${R4}.lrt-cl-right:not(.lrt-famlay) #chat .mes[is_user="true"] > .mesAvatarWrapper { margin-left: calc(${W} * -.5) !important; margin-top: ${up} !important; position: relative; z-index: 4; }`);
    out.push(`${R4}.lrt-cl-right:not(.lrt-famlay) #chat .mes[is_user="true"] > .mes_block { padding-right: calc(${W} * .5 + 12px) !important; }`);
    out.push(`${R4}.lrt-famlay.lrt-avout { --lrt-out-g: calc(${W} * -.5); }`);
    out.push(`${R4}.lrt-famlay.lrt-avout #chat .mes .mesAvatarWrapper { z-index: 4; margin-top: ${up} !important; }`);
    out.push(`${R4}.lrt-famlay.lrt-avout:not(.lrt-cl-right):not(.lrt-avout-ur) #chat .mes, ${R4}.lrt-famlay.lrt-avout:is(.lrt-cl-right, .lrt-avout-ur) #chat .mes:not([is_user="true"]) { padding-left: calc(${W} * .5 + 10px) !important; }`);
    out.push(`${R4}.lrt-famlay.lrt-avout:is(.lrt-cl-right, .lrt-avout-ur) #chat .mes[is_user="true"] { padding-right: calc(${W} * .5 + 10px) !important; }`);
    if (place5 === "corner") out.push(`${R4} #chat .mes { margin-top: max(1em, calc(${W} * .45)) !important; }`);
  }
  return out.join("\n");
}

// ../ygg/src/theme/extras.js
var MES_SHADOW_IDS = MES_SHADOWS.map(([k]) => k).filter((k) => k !== "look");
var MES_BORDER_IDS = MES_BORDERS.map(([k]) => k).filter((k) => k !== "look");
var MES_SURFACE_IDS = MES_SURFACES.map(([k]) => k).filter((k) => k !== "look");
var avOwnRows = (p) => {
  const d = pieceOf(p, "avatar");
  return d === "ygg" || isFamily("avatar", d) && p.chat?.avatar !== "own";
};
function sceneOf(p) {
  const g = p.glass || {};
  const auto = !g.scene || g.scene === "look";
  if (auto && okUrl(p.urls?.bg)) return null;
  const sc = auto ? FINISH_SCENE[p.look] : g.scene;
  return SCENE_IDS.includes(sc) ? sc : null;
}
var ids = (l) => l.map(([id]) => id).filter((id) => id !== "look");
var DC_IDS = ids(DROP_CAPS);
var IND_IDS = ids(INDENTS);
var INK_IDS = ids(INKS).filter((id) => id !== "none");
var MI_IDS = ids(MES_IMAGES);
var SW_IDS = ids(SWIPE_STYLES);
var MBT_IDS = ids(MES_BUTTONS);
var SPK_IDS = ids(SPEAKER_MARKS);
var IF_PIECES = [
  ["composer", "comp", IF_COMPOSERS],
  ["panels", "pan", IF_PANELS],
  ["corners", "pcor", IF_CORNERS],
  ["headers", "phd", IF_HEADERS],
  ["lists", "lst", IF_LISTS],
  ["select", "sel", IF_SELECT],
  ["focus", "foc", IF_FOCUS]
].map(([k, c, l]) => [k, c, ids(l)]);
var WALL_IDS = ids(WALL_FX).filter((id) => id !== "none");
var AMB_IDS = ids(AMBIENTS).filter((id) => id !== "none");
var IC_SETS = ICON_SETS.map(([id]) => id).filter((id) => id !== "fa");
var IF_CLASSES = ["lrt-amb-set", ...WALL_IDS.map((id) => "lrt-wall-" + id), ...AMB_IDS.map((id) => "lrt-amb-" + id), "lrt-ic-on", "lrt-ic-sized", ...IC_SETS.map((id) => "lrt-ic-" + id), ...ICON_AREAS.map(([a]) => "lrt-ic-no-" + a), "lrt-if-pop", ...IF_PIECES.flatMap(([, c, l]) => l.map((id) => `lrt-if-${c}-${id}`))];
var IF_PANEL_IDS = ids(IF_PANELS);
var IF_CORNER_IDS = ids(IF_CORNERS);
var EXTRA_CLASSES = [
  ...MES_SHADOW_IDS.map((k) => "lrt-msh-" + k),
  ...MES_BORDER_IDS.map((k) => "lrt-mb-" + k),
  ...MES_SURFACE_IDS.map((k) => "lrt-msf-" + k),
  ...PIECE_CLASSES,
  ...IF_CLASSES,
  "lrt-famlay",
  "lrt-think-quiet",
  "lrt-think-box",
  "lrt-think-hidden",
  "lrt-think-carbon",
  "lrt-think-orbit",
  "lrt-think-terminal",
  "lrt-thk-on",
  "lrt-thk-mk-ring",
  "lrt-thk-mk-brackets",
  "lrt-thk-mk-none",
  "lrt-thk-mono",
  "lrt-thk-caps",
  "lrt-thk-italic",
  "lrt-thk-soft",
  "lrt-thk-tint",
  "lrt-thk-ln-dashed",
  "lrt-thk-ln-fade",
  "lrt-thk-ln-none",
  "lrt-thk-lw2",
  "lrt-scene",
  ...SCENE_IDS.map((id) => "lrt-sc-" + id),
  "lrt-cl-portrait",
  "lrt-cl-panel",
  "lrt-cl-right",
  "lrt-ms-card",
  "lrt-ms-bubble",
  "lrt-ms-flat",
  "lrt-ms-vn",
  "lrt-cs-tide",
  "lrt-cs-terminal",
  "lrt-mc-on",
  "lrt-mc-cut",
  "lrt-avpx",
  "lrt-sw-compact",
  "lrt-sw-faint",
  "lrt-sw-hover",
  "lrt-sw-nocount",
  "lrt-mbt-always",
  "lrt-mbt-faint",
  "lrt-mbt-hover",
  "lrt-mbt-size",
  "lrt-spk-none",
  "lrt-spk-rail",
  "lrt-spk-tint",
  "lrt-spk-quiet",
  "lrt-dc-none",
  "lrt-dc-opening",
  "lrt-dc-every",
  "lrt-ind-none",
  "lrt-ind-first",
  "lrt-ind-all",
  "lrt-ink-ribbon",
  "lrt-ink-gilt",
  "lrt-ink-soft",
  "lrt-nolig",
  "lrt-measure",
  "lrt-mi-plain",
  "lrt-mi-candle",
  "lrt-mi-print",
  "lrt-mi-taped",
  "lrt-mi-inked",
  "lrt-mi-leaded",
  "lrt-mi-polaroid",
  "lrt-me-none",
  "lrt-me-parch",
  "lrt-me-torn",
  "lrt-me-ragged",
  "lrt-me-punched",
  "lrt-avc-custom",
  "lrt-avc-messages",
  "lrt-if-pcor-custom",
  "lrt-msh-none",
  "lrt-msh-soft",
  "lrt-msh-strong",
  "lrt-msh-glow",
  "lrt-mb-none",
  "lrt-mb-thin",
  "lrt-mb-accent",
  "lrt-mb-edge",
  "lrt-av-stripe",
  "lrt-av-stripe-round",
  "lrt-avf-line",
  "lrt-avf-double",
  "lrt-avf-ornate",
  "lrt-bgp-dots",
  "lrt-bgp-grid",
  "lrt-bgp-lines",
  "lrt-av-small",
  "lrt-av-letter",
  "lrt-av-none",
  "lrt-av-static",
  "lrt-av-travel",
  "lrt-av-glow",
  "lrt-pt-nostripe",
  "lrt-pt-round",
  "lrt-cs-ripple",
  "lrt-pt-art",
  "lrt-avin",
  "lrt-avout",
  "lrt-sh-circle",
  "lrt-sh-rounded",
  "lrt-sh-square",
  "lrt-sh-tall",
  "lrt-sh-angled",
  "lrt-sh-hex",
  "lrt-sh-diamond",
  "lrt-sh-shield",
  "lrt-sh-cut",
  "lrt-swl-row",
  "lrt-avover",
  "lrt-sh-arch",
  "lrt-sh-blob",
  "lrt-sh-octagon",
  "lrt-sh-pentagon",
  "lrt-sh-star",
  "lrt-sh-tilted",
  "lrt-sh-gothic",
  "lrt-avr-line",
  "lrt-avr-strong",
  "lrt-avr-ring",
  "lrt-avr-hair",
  "lrt-avr-edge",
  "lrt-avr-shadow",
  "lrt-avs",
  "lrt-stripe-bar",
  "lrt-stripe-noedge",
  "lrt-cs-echo",
  "lrt-cs-whisper",
  "lrt-cs-top",
  "lrt-cs-mark",
  "lrt-art-hide-user",
  "lrt-art-hide-mobile",
  "lrt-ripple-hide-user",
  "lrt-no-av-border",
  "lrt-justify",
  "lrt-div",
  "lrt-hide-details",
  "lrt-vn-fade",
  "lrt-ctx-custom",
  "lrt-square",
  "lrt-chat-fade",
  "lrt-no-anim",
  "lrt-no-spin",
  "lrt-compact-wi",
  "lrt-chat-glass",
  "lrt-ph-hidescroll",
  "lrt-ph-full",
  "lrt-ph-inputrow",
  "lrt-ph-inline",
  "lrt-ph-padm",
  "lrt-ph-padd",
  "lrt-qr-below",
  "lrt-hotswap-scroll",
  "lrt-ph-lite-shadow",
  "lrt-ph-lite-scene",
  "lrt-skip-off",
  "lrt-ph-slim",
  "lrt-ph-kbhide",
  "lrt-ph-scrollhide",
  "lrt-ph-dockmenu"
  // 3.23: lighter drawing on phones
];
var MES_EDGE_IDS = MES_EDGES.map(([id]) => id).filter((id) => id !== "look");
var px42 = (o, k) => num(o?.[k], 0, 200, 0);
function cornerMap(c) {
  const o = c.mesCorner;
  if (o?.mode !== "custom") return null;
  return { tl: px42(o, "tl"), tr: px42(o, "tr"), br: px42(o, "br"), bl: px42(o, "bl"), cut: !!o.cut };
}
var radii = (o) => `${px42(o, "tl")}px ${px42(o, "tr")}px ${px42(o, "br")}px ${px42(o, "bl")}px`;
function cornerVars(m) {
  const r = (k) => (m.cut ? 0 : m[k]) + "px", cut = (k) => (m.cut ? m[k] : 0) + "px";
  const radius = `${r("tl")} ${r("tr")} ${r("br")} ${r("bl")}`;
  const clip = `polygon(${cut("tl")} 0, calc(100% - ${cut("tr")}) 0, 100% ${cut("tr")}, 100% calc(100% - ${cut("br")}), calc(100% - ${cut("br")}) 100%, ${cut("bl")} 100%, 0 calc(100% - ${cut("bl")}), 0 ${cut("tl")})`;
  return `--lrt-mes-radius: ${radius}; --lrt-mes-clip: ${clip};`;
}
var mirror = (m) => ({ ...m, tl: m.tr, tr: m.tl, bl: m.br, br: m.bl });
function extraClasses(p) {
  const c = p.chat || {}, g = p.glass || {}, ph = p.phone || {};
  const on2 = /* @__PURE__ */ new Set();
  const look = p.look || "asgard";
  const ms = messageLook(p);
  const famOnOwn = isFamily("layout", pieceOf(p, "layout")) && !PORT_LOOKS.includes(look);
  if (!famOnOwn) on2.add({ chatapp: "lrt-cs-tide", log: "lrt-cs-terminal" }[ms] || "lrt-ms-" + ms);
  if (ms === "chatapp" || c.userSide === "right" || c.userSide !== "left" && FINISH_RIGHT[look]) on2.add("lrt-cl-right");
  const boxed = !famOnOwn && ["card", "bubble", "vn"].includes(ms);
  const famLayout = isFamily("layout", pieceOf(p, "layout"));
  if (famLayout) on2.add("lrt-famlay");
  const corners2 = (boxed || famLayout) && cornerMap(c);
  if (corners2) {
    on2.add("lrt-mc-on");
    if (corners2.cut && ["tl", "tr", "br", "bl"].some((k) => corners2[k] > 0)) on2.add("lrt-mc-cut");
  }
  const box = boxed || famLayout;
  if (box && MES_SHADOW_IDS.includes(c.mesShadow)) on2.add("lrt-msh-" + c.mesShadow);
  const border = !c.mesBorder || c.mesBorder === "look" ? FINISH_BORDER[look] : c.mesBorder;
  if (box && MES_BORDER_IDS.includes(border)) on2.add("lrt-mb-" + border);
  if (box && MES_SURFACE_IDS.includes(c.mesSurface)) on2.add("lrt-msf-" + c.mesSurface);
  if (box && MES_EDGE_IDS.includes(c.mesEdge)) on2.add("lrt-me-" + c.mesEdge);
  else if (box && (!c.mesEdge || c.mesEdge === "look") && partsOf(p).messages === "asgard") on2.add("lrt-me-parch");
  if (DC_IDS.includes(c.dropCap)) on2.add("lrt-dc-" + c.dropCap);
  if (IND_IDS.includes(c.indent)) on2.add("lrt-ind-" + c.indent);
  if (INK_IDS.includes(c.ink)) on2.add("lrt-ink-" + c.ink);
  if (c.ligatures === false) on2.add("lrt-nolig");
  if (num(c.measure, 0, 120, 0) >= 30) on2.add("lrt-measure");
  if (MI_IDS.includes(c.mesImg)) on2.add("lrt-mi-" + c.mesImg);
  const fc = p.iface || {};
  for (const [k, cls, l] of IF_PIECES) if (k !== "corners" && l.includes(fc[k])) on2.add(`lrt-if-${cls}-${fc[k]}`);
  const pcor = fc.corner?.mode === "custom";
  if (pcor) on2.add("lrt-if-pcor-custom");
  if (fc.popups !== "look" && (IF_PANEL_IDS.includes(fc.panels) || pcor)) on2.add("lrt-if-pop");
  if (WALL_IDS.includes(g.wall)) on2.add("lrt-wall-" + g.wall);
  if (g.ambient && g.ambient !== "look") {
    on2.add("lrt-amb-set");
    if (AMB_IDS.includes(g.ambient)) on2.add("lrt-amb-" + g.ambient);
  }
  const ic = p.icons || {};
  if (IC_SETS.includes(ic.set)) {
    on2.add("lrt-ic-on");
    on2.add("lrt-ic-" + ic.set);
    for (const [a] of ICON_AREAS) if (ic[a] === false) on2.add("lrt-ic-no-" + a);
    if (num(ic.size, 0.7, 1.6, 1) !== 1) on2.add("lrt-ic-sized");
  }
  if (SW_IDS.includes(c.swipes)) on2.add("lrt-sw-" + c.swipes);
  if (MBT_IDS.includes(c.mesButtons)) on2.add("lrt-mbt-" + c.mesButtons);
  if (num(c.mesButtonSize, 0.6, 1.6, 1) !== 1) on2.add("lrt-mbt-size");
  if (num(c.avPx, 0, 400, 0) >= 16) on2.add("lrt-avpx");
  if (SPK_IDS.includes(c.speakers)) on2.add("lrt-spk-" + c.speakers);
  const pattern = !g.pattern || g.pattern === "look" ? FINISH_PATTERN[look] : g.pattern;
  if (["dots", "grid", "lines"].includes(pattern)) on2.add("lrt-bgp-" + pattern);
  const scene = sceneOf(p);
  if (scene) on2.add("lrt-sc-" + scene).add("lrt-scene");
  for (const pc of Object.keys(PIECES)) {
    const v = pieceOf(p, pc);
    if (v && keepsClass(pc, v, p.charPieces)) on2.add(`lrt-pc-${pc}-${v}`);
  }
  if (avatarLook(p) === "portrait" && avOwnRows(p)) {
    for (const x of [...on2]) if (x.startsWith("lrt-pc-avatar-")) on2.delete(x);
  }
  const yggAv = avOwnRows(p);
  const av = yggAv ? avatarLook(p) : avatarLook(p) === "none" ? "none" : "own";
  const stripe = c.stripe === "on" || c.stripe === true;
  if (av === "portrait") {
    on2.add("lrt-cl-portrait");
    if (!stripe) on2.add("lrt-pt-nostripe");
    else if (c.stripeRound) on2.add("lrt-pt-round");
  } else if (av === "panel") {
    on2.add("lrt-cl-panel");
  } else if (av !== "own") {
    on2.add("lrt-av-small");
    if (stripe && av !== "none") on2.add("lrt-av-stripe");
    if (stripe && av !== "none" && c.stripeRound) on2.add("lrt-av-stripe-round");
  }
  if (stripe && av !== "none" && av !== "own") {
    if (c.stripeEdge === "bar") on2.add("lrt-stripe-bar");
    else if (c.stripeEdge === "none") on2.add("lrt-stripe-noedge");
  }
  if (c.avFrame === "ornate" && !["none", "letter", "own"].includes(av)) on2.add("lrt-avf-ornate");
  for (const k of avatarClasses(p, pieceOf, av)) on2.add(k);
  if (c.avPlace === "inside" && boxed && ["portrait", "panel", "picture", "letter"].includes(av) && !on2.has("lrt-cs-ripple")) on2.add("lrt-avin");
  if (["outside", "edge", "corner"].includes(c.avPlace) && famLayout && av !== "none") on2.add("lrt-avout");
  if (["edge", "corner"].includes(c.avPlace) && av !== "none") on2.add("lrt-avover");
  if (av === "portrait" && c.portraitArt) on2.add("lrt-pt-art");
  if (av === "none") on2.add("lrt-av-none");
  if (av === "letter") on2.add("lrt-av-letter");
  const famFrame = isFamily("avatar", pieceOf(p, "avatar"));
  const shape0 = c.shape === "own" && !famFrame ? "circle" : c.shape;
  if (["around", "after", "before"].includes(p.swc?.layout)) on2.add("lrt-swl-row");
  const shape2 = shape0 === "own" ? "own" : ["circle", "rounded", "square", "tall", "arch", "blob", "angled", "hex", "diamond", "shield", "octagon", "pentagon", "star", "tilted", "gothic"].includes(shape0) ? shape0 : "circle";
  if (["picture", "letter"].includes(av) && shape2 !== "own") {
    on2.add("lrt-sh-" + shape2);
    if (["angled", "hex", "diamond", "shield", "octagon", "pentagon", "star", "tilted", "gothic"].includes(shape2)) on2.add("lrt-sh-cut");
  }
  if (c.sticky === false && av !== "own") on2.add("lrt-av-static");
  if (c.stickyPic && ["picture", "letter"].includes(av)) on2.add("lrt-av-travel");
  const avm = c.avCorner?.mode;
  if ((av === "portrait" || ["picture", "letter"].includes(av) && ["rounded", "square", "tall"].includes(shape2)) && ["custom", "messages"].includes(avm)) on2.add(avm === "custom" ? "lrt-avc-custom" : "lrt-avc-messages");
  const art = { top: "top", echo: "echo", whisper: "whisper", watermark: "mark" }[c.art];
  if (art) on2.add("lrt-cs-" + art);
  if (art && c.artHideUser) on2.add("lrt-art-hide-user");
  if (art && c.artHideMobile) on2.add("lrt-art-hide-mobile");
  if (av === "portrait" && c.rippleHideUser) on2.add("lrt-ripple-hide-user");
  if (av !== "own" && !p.av?.border && c.avFrame !== "ornate" && !isFamily("avatar", pieceOf(p, "avatar"))) on2.add("lrt-no-av-border");
  if (["solid", "dashed", "dotted", "double"].includes(c.divLine)) on2.add("lrt-div");
  if (c.justify) on2.add("lrt-justify");
  if (c.details) on2.add("lrt-hide-details");
  if (c.thinking === "values") {
    const t = { ...THINK_DEFAULTS, ...p.think || {} };
    on2.add(t.header === "box" ? "lrt-think-box" : "lrt-think-quiet");
    on2.add("lrt-thk-on");
    if (t.show === "hidden") on2.add("lrt-think-hidden");
    if (t.marker !== "arrow") on2.add("lrt-thk-mk-" + t.marker);
    if (t.font === "mono") on2.add("lrt-thk-mono");
    if (t.caps) on2.add("lrt-thk-caps");
    if (t.italic) on2.add("lrt-thk-italic");
    if (t.soft) on2.add("lrt-thk-soft");
    if (t.tint) on2.add("lrt-thk-tint");
    if (t.line !== "solid") on2.add("lrt-thk-ln-" + t.line);
    if (Number(t.lw) >= 2) on2.add("lrt-thk-lw2");
  } else {
    const think = ["quiet", "box", "hidden", "carbon", "orbit", "terminal"].includes(c.thinking) ? c.thinking : c.thinking === "none" || isFamily("thinking", pieceOf(p, "thinking")) ? "" : "quiet";
    if (think) on2.add("lrt-think-" + think);
    if (["hidden", "carbon", "orbit", "terminal"].includes(think)) on2.add("lrt-think-quiet");
  }
  if (c.vnFade !== false) on2.add("lrt-vn-fade");
  if (c.ctxStyle && c.ctxStyle !== "look") on2.add("lrt-ctx-custom");
  if (g.square) on2.add("lrt-square");
  if (g.chatFade) on2.add("lrt-chat-fade");
  if (g.noAnim) on2.add("lrt-no-anim");
  if (g.noSpinners !== false) on2.add("lrt-no-spin");
  if (g.compactWI) on2.add("lrt-compact-wi");
  if (okColor(g.chatBg) || num(g.chatBlur, 0, 40, 0) || num(g.chatBlurMobile, 0, 40, 0)) on2.add("lrt-chat-glass");
  if (ph.hideScroll !== false) on2.add("lrt-ph-hidescroll");
  if (ph.fullPanels !== false) on2.add("lrt-ph-full");
  if (ph.inputRow) on2.add("lrt-ph-inputrow");
  if (ph.inlineMeta) on2.add("lrt-ph-inline");
  if (ph.padMobile) on2.add("lrt-ph-padm");
  if (ph.padDesktop) on2.add("lrt-ph-padd");
  if (ph.qrBelow) on2.add("lrt-qr-below");
  if (ph.hotswapScroll) on2.add("lrt-hotswap-scroll");
  if (ph.slimBars) on2.add("lrt-ph-slim");
  if (ph.kbHide) on2.add("lrt-ph-kbhide");
  if (ph.scrollHide) on2.add("lrt-ph-scrollhide");
  if (ph.dockMenu !== false) on2.add("lrt-ph-dockmenu");
  if (ph.liteShadow !== false) on2.add("lrt-ph-lite-shadow");
  if (ph.liteScene !== false) on2.add("lrt-ph-lite-scene");
  if (isPhone() && ph.liteIcons !== false) on2.add("lrt-ic-no-mes");
  return on2;
}
var cssString2 = (t) => '"' + [...String(t)].slice(0, 4).map((ch) => {
  const n = ch.codePointAt(0);
  return n < 32 || n > 126 || ch === '"' || ch === "\\" ? `\\${n.toString(16)} ` : ch;
}).join("") + '"';
function extrasCss(p) {
  const c = p.chat || {}, g = p.glass || {}, ph = p.phone || {};
  const out_c = [];
  const pw = Number(c.portraitW) > 0 ? num(c.portraitW, 60, 400, 175) : 0;
  if (["solid", "dashed", "dotted", "double"].includes(c.divLine)) {
    const ROLE5 = { line: "var(--lrt-line-strong, var(--SmartThemeBorderColor, rgb(255 255 255 / .2)))", accent: "var(--lrt-accent, #c9a14a)", warm: "var(--lrt-warm, var(--lrt-accent))", accent2: "var(--lrt-accent2, var(--lrt-accent))", text: "var(--lrt-text, #ddd)", muted: "var(--lrt-muted, #999)" };
    const base = c.divColor === "custom" ? okColor(c.divHex) || ROLE5.line : ROLE5[c.divColor] || ROLE5.line;
    const a = num(c.divAlpha, 5, 100, 100);
    const t = c.divLine === "double" ? Math.max(3, num(c.divThick, 1, 12, 3)) : num(c.divThick, 1, 12, 1);
    const len = num(c.divLen, 5, 100, 100), al = c.divAlign === "left" ? 0 : c.divAlign === "right" ? 100 - len : (100 - len) / 2;
    out_c.push(`html.lrt-on.lrt-div { --lrt-div-c: ${a >= 100 ? base : `color-mix(in srgb, ${base} ${a}%, transparent)`}; --lrt-div-t: ${t}px; --lrt-div-s: ${c.divLine}; --lrt-div-w: ${len}%; --lrt-div-x: ${+al.toFixed(2)}%; }`);
    if (c.divFade) out_c.push(`html.lrt-on.lrt-div:not(#lrtx) #chat > .mes:not(.last_mes)::after { -webkit-mask-image: linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent); mask-image: linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent); }`);
  }
  if (pw) out_c.push(`@media (min-width: 1001px) { html.lrt-on.lrt-cl-portrait:not(#lrtx) { --vr-avatar-w: ${pw}px; } }`);
  const v = [
    `--lrt-echo-w: ${num(c.echoW, 10, 80, 30)}%;`,
    `--lrt-echo-h: ${num(c.echoH, 80, 900, 300)}px;`,
    `--lrt-echo-mw: ${num(c.echoMW, 10, 90, 35)}%;`,
    `--lrt-echo-mh: ${num(c.echoMH, 60, 700, 220)}px;`,
    `--lrt-whisper-w: ${num(c.whisperW, 15, 100, 50)}%;`,
    `--lrt-whisper-y: ${{ top: "0%", center: "35%", bottom: "100%" }[c.whisperAlign] || "35%"};`,
    `--lrt-ripple-w: ${num(c.rippleW, 60, 400, 160)}px;`,
    `--lrt-ripple-mw: ${num(c.rippleMW, 40, 200, 90)}px;`,
    `--lrt-av-r: ${num(c.avRadius, 0, 40, 12)}px;`,
    `--lrt-banner-h: ${num(c.bannerH, 40, 320, 120)}px;`,
    `--lrt-banner-y: ${{ top: "15%", center: "40%", bottom: "100%" }[c.bannerAlign] || "15%"};`,
    `--lrt-mark-a: ${num(c.markOpacity, 4, 60, 14) / 100};`,
    `--lrt-vn-h: ${num(c.vnHeight, 20, 90, 40)}dvh;`,
    `--lrt-letter: ${num(c.letter, -0.05, 0.3, 0)}em;`,
    `--lrt-para-top: ${num(c.paraTop, 0, 3, 0.4)}em;`,
    `--lrt-para-bottom: ${num(c.paraBottom, 0, 3, 0.7)}em;`,
    `--lrt-meta-dur: ${num(c.detailsDur, 0, 3, 0.4)}s;`,
    `--lrt-bg-blur: ${num(g.bgBlur, 0, 40, 0)}px;`,
    `--lrt-bg-opacity: ${num(g.bgOpacity, 0, 100, 100) / 100};`,
    `--lrt-chat-blur: ${num(g.chatBlur, 0, 40, 0)}px;`,
    `--lrt-chat-blur-m: ${num(g.chatBlurMobile, 0, 40, 0)}px;`,
    `--lrt-qr-rows: ${num(ph.qrRows, 1, 3, 2)};`,
    `--lrt-measure: ${num(c.measure, 0, 120, 0)}ch;`,
    `--lrt-mbt-scale: ${num(c.mesButtonSize, 0.6, 1.6, 1)};`,
    `--lrt-avpx-d: ${num(c.avPx, 0, 400, 0)};`,
    `--lrt-avpx-p: ${num(c.avPxPhone, 0, 400, 0) >= 16 ? num(c.avPxPhone, 0, 400, 0) : Math.min(num(c.avPx, 0, 400, 0), 96)};`,
    `--lrt-ic-scale: ${num(p.icons?.size, 0.7, 1.6, 1)};`,
    `--lrt-wall-s: ${num(g.wallStrength, 0, 100, 60) / 100};`,
    `--lrt-amb-s: ${num(g.ambientStrength, 0, 100, 100) / 100};`
  ];
  if (c.avCorner?.mode === "custom") v.push(`--lrt-avc-r: ${radii(c.avCorner)};`);
  if (p.iface?.corner?.mode === "custom") v.push(`--lrt-pcor-r: ${radii(p.iface.corner)};`);
  const cm = cornerMap(c);
  if (cm) {
    out_c.push(`:root:root { ${cornerVars(cm)} }`);
    const right = c.userSide === "right" || c.userSide !== "left" && FINISH_RIGHT[p.look || "asgard"];
    if (right && c.cornerMirror !== false) out_c.push(`html.lrt-on #chat .mes[is_user="true"] { ${cornerVars(mirror(cm))} }`);
  }
  const glow = okColor(c.avGlowColor), lc2 = okColor(c.letterColor), lb = okColor(c.letterBg);
  if (glow) v.push(`--lrt-av-glow: ${glow};`);
  if (lc2) v.push(`--lrt-letter-fg: ${lc2};`);
  if (lb) v.push(`--lrt-letter-bg: ${lb};`);
  const chatBg = okColor(g.chatBg);
  v.push(`--lrt-chat-bg: ${chatBg || "transparent"};`);
  const out = [`:root:root { ${v.join(" ")} }`, ...out_c];
  {
    const yggAv = avOwnRows(p);
    const av = yggAv ? avatarLook(p) : avatarLook(p) === "none" ? "none" : "own";
    const css3 = avatarCss(p, pieceOf, av);
    if (css3) out.push(css3);
  }
  {
    const ms = messageLook(p);
    const fam2 = isFamily("layout", pieceOf(p, "layout"));
    const famOnOwn = fam2 && !PORT_LOOKS.includes(p.look);
    const boxed = !famOnOwn && ["card", "bubble", "vn"].includes(ms);
    const css3 = boxCss(p, { box: boxed || fam2, fam: fam2 });
    if (css3) out.push(css3);
  }
  if (p.chat?.thinking === "values") {
    const t = { ...THINK_DEFAULTS, ...p.think || {} }, v2 = [`--lrt-think-size: ${num(t.size, 0.6, 1.4, 0.9)}em`];
    const hex3 = okColor(t.hex);
    if (t.color === "accent") v2.push("--lrt-think-ink: color-mix(in srgb, var(--lrt-accent) 35%, var(--lrt-text, #888))", "--lrt-think-hi: color-mix(in srgb, var(--lrt-accent) 60%, var(--lrt-text, #888))");
    if (t.color === "carbon") v2.push("--lrt-think-ink: color-mix(in srgb, #4a5aa8 70%, var(--lrt-text, #888))", "--lrt-think-line: color-mix(in srgb, #4a5aa8 45%, transparent)", "--lrt-think-hi: color-mix(in srgb, #5d6fd0 80%, var(--lrt-text, #888))");
    if (t.color === "custom" && hex3) v2.push(`--lrt-think-ink: ${hex3}`, `--lrt-think-line: color-mix(in srgb, ${hex3} 45%, transparent)`, `--lrt-think-hi: ${hex3}`);
    out.push(`html.lrt-on:not(#lrtx):not(#lrty):not(#lrtz) { ${v2.join("; ")}; }`);
  }
  if (isFamily("thinking", pieceOf(p, "thinking")) && p.chat?.thinking !== "values") {
    const t = { ...THINK_DEFAULTS, ...p.think || {} }, d = [];
    if (Number(t.dSize)) d.push(`font-size: calc(${num(t.dSize, 0.6, 1.4, 0.9)}em * var(--lrt-text-k, 1)) !important;`);
    if (t.dFont === "message") d.push("font-family: var(--lrt-font-chat, inherit) !important;");
    if (t.dFont === "mono") d.push("font-family: var(--lrt-font-mono, 'Courier Prime', 'Courier New', monospace) !important;");
    if (t.dItalic === "on" || t.dItalic === "off") d.push(`font-style: ${t.dItalic === "on" ? "italic" : "normal"} !important;`);
    const hex3 = okColor(t.dHex);
    if (hex3) d.push(`color: ${hex3} !important;`);
    if (d.length) out.push(`html.lrt-on:not(#lrtx):not(#lrty):not(#lrtz) #chat .mes .mes_reasoning { ${d.join(" ")} }`);
  }
  {
    const css3 = compCss(p);
    if (css3) out.push(css3);
  }
  {
    const css3 = panCss(p);
    if (css3) out.push(css3);
  }
  {
    const css3 = barCss(p);
    if (css3) out.push(css3);
  }
  {
    const css3 = ctlRowsCss(p);
    if (css3) out.push(css3);
  }
  {
    const css3 = swcCss(p);
    if (css3) out.push(css3);
  }
  {
    const css3 = avImageCss(p);
    if (css3) out.push(css3);
  }
  {
    const css3 = onboxCss(p);
    if (css3) out.push(css3);
  }
  out.push(`@media (max-width: 1000px) { :root:root { --lrt-banner-h: ${Math.min(num(c.bannerH, 40, 320, 120), 90)}px; } }`);
  const un = num(c.userNameSize, 0, 3, 0);
  if (un) out.push(`html.lrt-on #chat .mes[is_user="true"] .ch_name .name_text { font-size: ${un}em !important; }`);
  if (c.ctxStyle && c.ctxStyle !== "look") {
    const col = okColor(c.ctxColor) || "var(--lrt-accent, var(--SmartThemeQuoteColor))";
    const t = num(c.ctxThick, 1, 8, 2);
    out.push(c.ctxStyle === "none" ? "html.lrt-on #chat .mes.lastInContext { border-top: 0 !important; }" : `html.lrt-on #chat .mes.lastInContext { border-top: ${c.ctxStyle === "double" ? Math.max(3, t) : t}px ${c.ctxStyle} ${col} !important; }`);
  }
  if (String(c.favSymbol || "").trim()) {
    out.push(`html.lrt-on :is(.character_select, .group_select).is_fav :is(.ch_name, .group_name)::before { content: ${cssString2(String(c.favSymbol).trim())} " "; color: var(--lrt-accent, var(--golden)); ${c.favPulse !== false ? "display: inline-block; animation: lrt-fav-pulse 2.4s ease-in-out infinite;" : ""} }`);
    out.push(`html.lrt-on.lrt-drawer-cards #rm_print_characters_block { --lrt-fav-mark: ${cssString2(String(c.favSymbol).trim())}; }`);
    if (c.favPulse !== false) out.push("html.lrt-on.lrt-drawer-cards #rm_print_characters_block > .entity_block.is_fav::after { animation: lrt-fav-pulse 2.4s ease-in-out infinite; }");
    out.push(`html.lrt-on.lrt-drawer-cards #rm_print_characters_block .ch_name::before { content: none; }`);
  }
  return out.join("\n");
}

// ../ygg/src/features/menubutton.js
var btn2 = null;
var list = null;
var on = () => document.documentElement.classList.contains("lrt-on") && document.documentElement.classList.contains("lrt-menu-button");
var drawers2 = () => [...document.querySelectorAll("#top-settings-holder > .drawer")].filter((d) => d.id !== "lrt-quick" && d.querySelector(".drawer-toggle") && getComputedStyle(d).display !== "none");
function labelOf2(drawer) {
  const el2 = drawer.querySelector(".drawer-toggle [title], .drawer-toggle[title]");
  return el2?.getAttribute("title") || drawer.id.replace(/-button$|Holder$/, "").replace(/[-_]/g, " ");
}
function iconOf4(drawer) {
  const icon = drawer.querySelector(".drawer-icon");
  return icon ? [...icon.classList].filter((c) => /^fa-/.test(c)).join(" ") : "fa-solid fa-circle";
}
function ensure2() {
  if (btn2) return;
  btn2 = document.createElement("button");
  btn2.type = "button";
  btn2.id = "lrt-mbtn";
  btn2.title = "Menu";
  btn2.setAttribute("aria-label", "Menu");
  btn2.setAttribute("aria-haspopup", "menu");
  btn2.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
  btn2.addEventListener("click", (e) => {
    e.stopPropagation();
    list.hidden ? open3() : close3();
  });
  list = document.createElement("div");
  list.id = "lrt-mlist";
  list.className = "lrt-ui";
  list.hidden = true;
  list.setAttribute("role", "menu");
  for (const ev of ["mousedown", "touchstart"]) list.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
  list.addEventListener("click", (e) => {
    const item2 = e.target.closest(".lrt-mlist-item");
    if (!item2) return;
    e.stopPropagation();
    close3();
    if (item2.dataset.drawer === "yggdrasil") {
      toggleYggdrasil();
      return;
    }
    if (item2.dataset.sc) {
      runShortcut(Number(item2.dataset.sc), store().ui?.shortcuts);
      return;
    }
    const d = document.getElementById(item2.dataset.drawer);
    const open4 = d?.querySelector(".drawer-content.openDrawer");
    if (!open4) setTimeout(() => d?.querySelector(".drawer-toggle")?.click(), 0);
  });
  document.body.append(btn2, list);
  document.addEventListener("click", (e) => {
    if (!list.hidden && !list.contains(e.target) && e.target !== btn2) close3();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !list.hidden) {
      e.stopPropagation();
      close3();
      btn2.focus();
    }
  }, true);
}
function render2() {
  const rows = drawers2().map((d) => {
    const isOpen = !!d.querySelector(".drawer-content.openDrawer");
    return `<button type="button" class="lrt-mlist-item${isOpen ? " is-open" : ""}" role="menuitem" data-drawer="${d.id}">
            <i class="${iconOf4(d)}" aria-hidden="true"></i><span>${labelOf2(d).replace(/[<>&"]/g, "")}</span></button>`;
  });
  (store().ui?.shortcuts || []).forEach((sc, i) => {
    if (sc.kind === "ygg") return;
    const name2 = (sc.kind === "settings" ? `${sc.label} settings` : sc.label).replace(/[<>&"]/g, "");
    rows.push(`<button type="button" class="lrt-mlist-item lrt-mlist-sc" role="menuitem" data-sc="${i}">${iconHtml(sc.set, sc.name, sc.fa || "puzzle-piece").replace("drawer-icon", "lrt-mlist-ic")}<span>${name2}</span></button>`);
  });
  rows.push('<button type="button" class="lrt-mlist-item" role="menuitem" data-drawer="yggdrasil"><i class="fa-solid fa-tree" aria-hidden="true"></i><span>Yggdrasil</span></button>');
  list.innerHTML = `<div class="lrt-mlist-head"><span>Menu</span><button type="button" class="lrt-mlist-close" aria-label="Close menu"><i class="fa-solid fa-xmark"></i></button></div><div class="lrt-mlist-rows">${rows.join("")}</div>`;
  list.querySelector(".lrt-mlist-close").addEventListener("click", (e) => {
    e.stopPropagation();
    close3();
  });
}
function open3() {
  const panel = document.querySelector("#top-settings-holder .drawer-content.openDrawer:not(.pinnedOpen)");
  if (panel) panel.closest(".drawer")?.querySelector(".drawer-toggle")?.click();
  render2();
  list.hidden = false;
  btn2.setAttribute("aria-expanded", "true");
  list.querySelector(".lrt-mlist-item")?.focus({ preventScroll: true });
}
function close3() {
  if (!list || list.hidden) return;
  list.hidden = true;
  btn2.setAttribute("aria-expanded", "false");
}
function updateMenuButton() {
  ensure2();
  btn2.hidden = !on();
  if (!on()) close3();
  dock();
}
var phone = window.matchMedia("(max-width: 1000px)");
var docked = false;
var dockWatch = null;
function dock() {
  const bar2 = document.getElementById("extensionTopBar");
  const want = on() && phone.matches && !!bar2 && document.documentElement.classList.contains("lrt-ph-dockmenu");
  if (want && btn2.parentElement !== bar2) bar2.prepend(btn2);
  if (!want && btn2.parentElement !== document.body) document.body.append(btn2);
  docked = want;
  document.documentElement.classList.toggle("lrt-mbtn-docked", want);
  if (!dockWatch) {
    dockWatch = true;
    phone.addEventListener?.("change", dock);
    let n = 0;
    const t = setInterval(() => {
      if (document.getElementById("extensionTopBar") || ++n > 20) {
        clearInterval(t);
        dock();
      }
    }, 500);
  }
}

// ../ygg/src/features/phonebars.js
var phone2 = window.matchMedia("(max-width: 1000px)");
var root = document.documentElement;
var BARS = ["#extensionConnectionProfiles", "#extensionTopBar", "#tks-banner"];
var STEP = 40;
var QUIET = 350;
var kb = false;
var kbEdit = false;
var away = false;
var last = 0;
var handle = null;
var started = false;
var touched = 0;
var quietUntil = 0;
var ro = null;
var mo = null;
var measureQueued = false;
var watched = /* @__PURE__ */ new Set();
var has = (c) => root.classList.contains(c);
var floating = () => phone2.matches && (has("lrt-ph-kbhide") || has("lrt-ph-scrollhide"));
var panelOpen = () => !!document.querySelector("#top-settings-holder .drawer-content.openDrawer:not(.pinnedOpen), #lrt-mlist:not([hidden])");
var typingIn = (el2) => el2 && el2.matches?.('textarea, input:not([type]), input[type="text"], input[type="search"], [contenteditable="true"]') && !!el2.closest("#sheld") && !el2.closest("#extensionTopBar");
function measure2() {
  measureQueued = false;
  const sheld = document.getElementById("sheld");
  if (!sheld || !has("lrt-bars-float")) return;
  let y = 0;
  for (const el2 of sheld.children) {
    if (!BARS.some((s) => el2.matches(s))) continue;
    if (ro && !watched.has(el2)) {
      ro.observe(el2);
      watched.add(el2);
    }
    const cs = getComputedStyle(el2), z = parseFloat(cs.zoom) || 1;
    el2.style.setProperty("--lrt-fb-o", y + "px");
    el2.style.setProperty("--lrt-fb-z", String(z));
    if (cs.display !== "none") y += el2.getBoundingClientRect().height;
  }
  const tb = document.getElementById("top-bar");
  if (tb) {
    unsolid();
    const m = getComputedStyle(tb).backgroundColor.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
    const a = m ? m[4] === void 0 ? 1 : +m[4] : 1;
    if (m && a >= 0.85 && a < 1) {
      tb.style.setProperty("background-color", `rgb(${m[1]}, ${m[2]}, ${m[3]})`, "important");
      tb.dataset.lrtFbSolid = "1";
    }
  }
  const h = Math.round(y) + "px";
  if (root.style.getPropertyValue("--lrt-fb-h") !== h) {
    const chat = document.getElementById("chat");
    const nearEnd = chat && chat.scrollHeight - chat.scrollTop - chat.clientHeight < 40;
    const before = chat?.scrollTop;
    const old = parseFloat(root.style.getPropertyValue("--lrt-fb-h")) || 0;
    root.style.setProperty("--lrt-fb-h", h);
    if (chat && !nearEnd && before > 0) chat.scrollTop = before + (Math.round(y) - old);
  }
}
function unsolid() {
  const tb = document.getElementById("top-bar");
  if (tb?.dataset.lrtFbSolid) {
    tb.style.removeProperty("background-color");
    delete tb.dataset.lrtFbSolid;
  }
}
var queueMeasure = () => {
  if (!measureQueued) {
    measureQueued = true;
    requestAnimationFrame(measure2);
  }
};
function watchBars() {
  if (ro) return;
  ro = new ResizeObserver(queueMeasure);
  mo = new MutationObserver(queueMeasure);
  const sheld = document.getElementById("sheld");
  if (sheld) mo.observe(sheld, { childList: true });
}
function paint4() {
  const float = floating();
  root.classList.toggle("lrt-bars-float", float);
  if (float) {
    watchBars();
    queueMeasure();
  } else unsolid();
  const hideKb = has("lrt-ph-kbhide") && kb;
  const hideAway = has("lrt-ph-scrollhide") && away && !hideKb;
  const on2 = phone2.matches && (hideKb || hideAway) && !panelOpen();
  if (on2 !== has("lrt-bars-hide")) quietUntil = Date.now() + QUIET;
  root.classList.toggle("lrt-bars-hide", on2);
  root.classList.toggle("lrt-bars-away", on2 && hideAway);
  root.classList.toggle("lrt-kb-edit", phone2.matches && hideKb && kbEdit);
}
function onFocus() {
  const el2 = document.activeElement;
  kb = typingIn(el2);
  kbEdit = kb && !!el2.closest("#chat");
  const mes = kbEdit ? el2.closest(".mes") : null;
  for (const m of document.querySelectorAll("#chat .mes.lrt-editing")) if (m !== mes) m.classList.remove("lrt-editing");
  const chat = document.getElementById("chat");
  const anchor2 = mes || document.querySelector("#chat .mes.lrt-editing");
  const before = anchor2?.getBoundingClientRect().top;
  mes?.classList.add("lrt-editing");
  const wasEdit = has("lrt-kb-edit");
  paint4();
  if (chat && anchor2 && wasEdit !== has("lrt-kb-edit") && anchor2.isConnected) {
    chat.scrollTop += anchor2.getBoundingClientRect().top - before;
    last = chat.scrollTop;
  }
}
function onScroll(e) {
  const chat = e.target;
  if (chat?.id !== "chat" || !has("lrt-ph-scrollhide") || !phone2.matches) return;
  const top = chat.scrollTop, d = top - last;
  if (Date.now() - touched > 900 || Date.now() < quietUntil || Math.abs(d) > chat.clientHeight * 1.5) {
    last = top;
    return;
  }
  const nearEnd = chat.scrollHeight - top - chat.clientHeight < 40;
  if (nearEnd || d > STEP) {
    if (away) {
      away = false;
      paint4();
    }
  } else if (d < -STEP) {
    if (!away) {
      away = true;
      paint4();
    }
  }
  if (Math.abs(d) > STEP || nearEnd) last = top;
}
function ensureHandle() {
  if (handle) return;
  handle = document.createElement("button");
  handle.type = "button";
  handle.id = "lrt-bars-tab";
  handle.title = "Show the bars";
  handle.setAttribute("aria-label", "Show the bars");
  handle.innerHTML = '<i class="fa-solid fa-chevron-down" aria-hidden="true"></i>';
  handle.addEventListener("click", (e) => {
    e.stopPropagation();
    away = false;
    paint4();
  });
  document.body.append(handle);
}
function updatePhoneBars() {
  if (!started) {
    started = true;
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", () => setTimeout(onFocus, 60));
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    for (const ev of ["touchstart", "touchmove", "wheel"]) document.addEventListener(ev, (e) => {
      if (e.target.closest?.("#chat")) touched = Date.now();
    }, { capture: true, passive: true });
    phone2.addEventListener?.("change", paint4);
    document.addEventListener("click", () => setTimeout(paint4, 0), true);
  }
  ensureHandle();
  if (!has("lrt-ph-scrollhide")) away = false;
  paint4();
}

// ../ygg/src/features/swcount.js
var fmt = "own";
var watcher3 = null;
var RE = /(\d+|\?)\s*[​]?\s*(?:\/|of)\s*[​]?\s*(\d+|\?)/;
var FORMAT = {
  slash: (a, b) => `${a}​/​${b}`,
  spaced: (a, b) => `${a} / ${b}`,
  of: (a, b) => `${a} of ${b}`,
  current: (a) => `${a}`,
  word: (a, b) => `Reply ${a} of ${b}`
};
function fix(el2) {
  if (!el2) return;
  const raw = el2.dataset.lrtSwRaw && el2.textContent === el2.dataset.lrtSwOut ? el2.dataset.lrtSwRaw : el2.textContent;
  if (fmt === "own" || !FORMAT[fmt]) {
    if (el2.dataset.lrtSwRaw && el2.textContent === el2.dataset.lrtSwOut) el2.textContent = el2.dataset.lrtSwRaw;
    delete el2.dataset.lrtSwRaw;
    delete el2.dataset.lrtSwOut;
    return;
  }
  const m = RE.exec(raw);
  if (!m) return;
  const out = FORMAT[fmt](m[1], m[2]);
  el2.dataset.lrtSwRaw = `${m[1]}​/​${m[2]}`;
  el2.dataset.lrtSwOut = out;
  if (el2.textContent !== out) el2.textContent = out;
  if (fmt === "current") el2.title ||= `${m[1]} of ${m[2]}`;
}
function watch3(el2) {
  if (!watcher3) watcher3 = new MutationObserver((recs) => {
    const seen = /* @__PURE__ */ new Set();
    for (const r of recs) {
      const el22 = r.target.nodeType === 1 ? r.target : r.target.parentElement;
      const c = el22?.closest?.(".swipes-counter");
      if (c && !seen.has(c)) {
        seen.add(c);
        fix(c);
      }
    }
  });
  if (el2.dataset.lrtSwWatched) return;
  el2.dataset.lrtSwWatched = "1";
  watcher3.observe(el2, { childList: true, characterData: true, subtree: true });
}
function all() {
  document.querySelectorAll("#chat .mes .swipes-counter").forEach((el2) => {
    if (fmt !== "own") watch3(el2);
    fix(el2);
  });
}
function updateSwipeCount(p) {
  const next = p?.swc?.format || "own";
  if (next === fmt) return;
  fmt = next;
  all();
}
function initSwipeCount() {
  const c = ctx(), ev = c.eventTypes;
  for (const name2 of ["CHARACTER_MESSAGE_RENDERED", "USER_MESSAGE_RENDERED", "MESSAGE_SWIPED", "MESSAGE_UPDATED", "CHAT_CHANGED", "MORE_MESSAGES_LOADED", "MESSAGE_DELETED", "GENERATION_ENDED"]) {
    if (ev[name2]) c.eventSource.on(ev[name2], () => {
      if (fmt !== "own") setTimeout(all, 0);
    });
  }
  const chat = document.getElementById("chat");
  if (chat) new MutationObserver((recs) => {
    if (fmt === "own") return;
    for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1 && n.classList.contains("mes")) {
      const el2 = n.querySelector(".swipes-counter");
      if (el2) {
        watch3(el2);
        fix(el2);
      }
    }
  }).observe(chat, { childList: true });
}

// ../ygg/src/features/swipes.js
var PARTS2 = [".swipe_left", ".swipeRightBlock"];
var rowLayout = () => document.documentElement.classList.contains("lrt-swl-row");
function tuck(mes) {
  if (!(mes instanceof HTMLElement) || !mes.classList.contains("mes")) return;
  const block = mes.querySelector(":scope > .mes_block");
  if (!block) return;
  for (const sel2 of PARTS2) {
    const el2 = mes.querySelector(`:scope > ${sel2}`);
    if (el2) block.appendChild(el2);
  }
  const left = mes.querySelector(".swipe_left"), right = block.querySelector(":scope > .swipeRightBlock");
  if (!left || !right) return;
  if (rowLayout()) {
    if (left.parentElement !== right) right.prepend(left);
  } else if (left.parentElement !== block) block.insertBefore(left, right);
}
function placeSwipes() {
  document.querySelectorAll("#chat > .mes").forEach(tuck);
}
function tuckAllSwipes() {
  document.querySelectorAll("#chat > .mes").forEach(tuck);
}
function watchSwipes() {
  const chat = document.getElementById("chat");
  if (!chat) return;
  tuckAllSwipes();
  new MutationObserver((list2) => {
    for (const m of list2) m.addedNodes.forEach(tuck);
  }).observe(chat, { childList: true });
}

// ../ygg/src/features/boxdeco.js
var orn = false;
var tab = false;
var later = 0;
var later2 = 0;
var shape = null;
var NS = "http://www.w3.org/2000/svg";
var sizes = new ResizeObserver((list2) => {
  for (const e of list2) drawShape(e.target);
});
function outline(kind, x0, y0, x1, y1, D, H) {
  const cy = (y0 + y1) / 2, k = (y1 - y0) / H;
  if (kind === "banner") {
    const d = D * k;
    return `M${x0 + d} ${y0}H${x1 - d}L${x1} ${cy}L${x1 - d} ${y1}H${x0 + d}L${x0} ${cy}Z`;
  }
  if (kind === "chamfer") return `M${x0 + D} ${y0}H${x1 - D}L${x1} ${y0 + D}V${y1 - D}L${x1 - D} ${y1}H${x0 + D}L${x0} ${y1 - D}V${y0 + D}Z`;
  if (kind === "notch") {
    const n1 = (x0 + x1) * 0.4, i = y0;
    return `M${x0 + D} ${i}H${n1}L${n1 + 6} ${i + 6}H${n1 + 84}L${n1 + 90} ${i}H${x1}V${y1 - D}L${x1 - D} ${y1}H${x0}V${y0 + D}Z`;
  }
  if (kind === "pixel") {
    const u = D / 2;
    return `M${x0 + D} ${y0}H${x1 - D}V${y0 + u}H${x1 - u}V${y0 + D}H${x1}V${y1 - D}H${x1 - u}V${y1 - u}H${x1 - D}V${y1}H${x0 + D}V${y1 - u}H${x0 + u}V${y1 - D}H${x0}V${y0 + D}H${x0 + u}V${y0 + u}H${x0 + D}Z`;
  }
  if (kind === "deco") return `M${x0 + D} ${y0}H${x1 - D}V${y0 + D}H${x1}V${y1 - D}H${x1 - D}V${y1}H${x0 + D}V${y1 - D}H${x0}V${y0 + D}H${x0 + D}Z`;
  if (kind === "ticket") {
    const r = 10 + x0;
    return `M${x0} ${y0}H${x1}V${cy - r}A${r} ${r} 0 0 0 ${x1} ${cy + r}V${y1}H${x0}V${cy + r}A${r} ${r} 0 0 0 ${x0} ${cy - r}Z`;
  }
  return "";
}
function drawShape(box) {
  const svg2 = box.querySelector(":scope > .lrt-shape");
  if (!svg2 || !shape) return;
  const W = box.offsetWidth, H = box.offsetHeight;
  if (!W || !H) return;
  svg2.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const w = shape.width, h = w / 2, paths2 = [];
  if (shape.line !== "none") paths2.push(outline(shape.kind, h, h, W - h, H - h, shape.depth, H));
  if (shape.line === "double") {
    const g = w + 3.5;
    paths2.push(outline(shape.kind, g + h, g + h, W - g - h, H - g - h, Math.max(2, shape.depth - g * 0.6), H));
  }
  svg2.innerHTML = paths2.map((d) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linejoin="miter"/>`).join("");
}
var fam = () => document.documentElement.classList.contains("lrt-famlay");
var boxOf = (mes) => fam() ? mes : mes.querySelector(":scope > .mes_block");
function paint5(mes) {
  if (!(mes instanceof HTMLElement) || !mes.classList.contains("mes")) return;
  const box = boxOf(mes);
  const have = mes.querySelector(":scope .lrt-orn");
  if (orn && box) {
    if (!have || have.parentElement !== box) {
      have?.remove();
      const el2 = document.createElement("div");
      el2.className = "lrt-orn";
      el2.setAttribute("aria-hidden", "true");
      box.append(el2);
    }
    if (getComputedStyle(box).position === "static") box.style.position = "relative";
  } else have?.remove();
  const sv = mes.querySelector(":scope .lrt-shape");
  if (shape && box) {
    let el2 = sv;
    if (!el2 || el2.parentElement !== box) {
      sv?.remove();
      el2 = document.createElementNS(NS, "svg");
      el2.setAttribute("class", "lrt-shape");
      el2.setAttribute("aria-hidden", "true");
      el2.setAttribute("preserveAspectRatio", "none");
      box.append(el2);
    }
    if (getComputedStyle(box).position === "static") box.style.position = "relative";
    sizes.observe(box);
    drawShape(box);
  } else if (sv) {
    sizes.unobserve(sv.parentElement);
    sv.remove();
  }
  if (tab && box) {
    const name2 = mes.querySelector(".mes_block .ch_name .name_text") || mes.querySelector(".ch_name .name_text");
    const cb = name2?.offsetParent;
    if (cb && cb !== box) {
      const a = box.getBoundingClientRect(), b = cb.getBoundingClientRect();
      mes.style.setProperty("--lrt-tab-dy", `${Math.round(a.top - b.top)}px`);
      mes.style.setProperty("--lrt-tab-dx", `${Math.round(a.left - b.left)}px`);
      mes.style.setProperty("--lrt-tab-dxr", `${Math.round(b.right - a.right)}px`);
      mes.style.setProperty("--lrt-tab-w", `${Math.round(a.width)}px`);
    } else if (box) {
      for (const v of ["--lrt-tab-dy", "--lrt-tab-dx", "--lrt-tab-dxr"]) mes.style.removeProperty(v);
      mes.style.setProperty("--lrt-tab-w", `${Math.round(box.getBoundingClientRect().width)}px`);
    }
  } else for (const v of ["--lrt-tab-dy", "--lrt-tab-dx", "--lrt-tab-dxr", "--lrt-tab-w"]) mes.style.removeProperty(v);
}
function paintAll3() {
  document.querySelectorAll("#chat > .mes").forEach(paint5);
}
function updateBoxDeco(p) {
  const o = p?.onbox || {};
  orn = !!p && !!o.orn && o.orn !== "none";
  tab = !!p && (o.tab === "edge" || o.tab === "above");
  const kind = ["banner", "chamfer", "notch", "ticket", "pixel", "deco"].includes(o.shape) ? o.shape : null;
  shape = p && kind ? { kind, depth: Math.max(4, Math.min(60, Number(o.shapeDepth) || 18)), line: ["none", "single", "double"].includes(o.shapeLine) ? o.shapeLine : "single", width: Math.max(0.5, Math.min(6, Number(o.shapeWidth) || 1.5)) } : null;
  requestAnimationFrame(paintAll3);
  clearTimeout(later);
  later = setTimeout(paintAll3, 450);
  clearTimeout(later2);
  later2 = setTimeout(paintAll3, 1500);
}
function initBoxDeco() {
  const c = ctx(), ev = c.eventTypes;
  for (const name2 of ["CHARACTER_MESSAGE_RENDERED", "USER_MESSAGE_RENDERED", "MESSAGE_UPDATED", "MESSAGE_SWIPED", "CHAT_CHANGED", "MORE_MESSAGES_LOADED"]) {
    if (ev[name2]) c.eventSource.on(ev[name2], () => {
      if (orn || tab || shape) requestAnimationFrame(paintAll3);
    });
  }
  const chat = document.getElementById("chat");
  if (chat) new MutationObserver((recs) => {
    if (!orn && !tab && !shape) return;
    for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1 && n.classList.contains("mes")) paint5(n);
  }).observe(chat, { childList: true });
  let t = 0;
  window.addEventListener("resize", () => {
    if (!tab) return;
    clearTimeout(t);
    t = setTimeout(paintAll3, 150);
  });
}

// ../ygg/src/theme/apply.js
var updateLibrary = () => window.CharacterWorkspace?.updateLibrary?.();
var updateVersionBar = () => window.CharacterWorkspace?.updateVersionBar?.();
var CSS_FILES = [
  ["lrt-css-panelui", "css/panel.css"],
  // 3.24: SillyTavern loads this from the manifest with no version on it; this copy can't be stale
  ["lrt-css-core", "css/core.css"],
  ["lrt-css-chatlayouts", "css/chatlayouts.css"],
  // chat layouts: structure only, under the finishes
  ["lrt-css-modern", "css/looks/modern.css"],
  // shared by every look but Parchment
  // 3.23: the look's own sheet (css/looks/<look>.css) is loaded by lookSheets(), just before layouts.css
  ["lrt-css-layouts", "css/layouts.css"],
  // chat layouts, text, glass, phones: over the looks
  ["lrt-css-panels", "css/panels.css"],
  ["lrt-css-thinking", "css/thinking.css"],
  // 3.11: the thinking block
  ["lrt-css-pieces", "css/pieces.css"],
  ["lrt-css-decor", "css/decor.css"],
  // 3.40.1: decorations on any style
  ["lrt-css-iface", "css/iface.css"],
  ["lrt-css-backdrop", "css/backdrop.css"],
  ["lrt-css-avsize", "css/avsize.css"],
  // 3.19: one avatar size for every kind and design   // 3.16: wallpaper treatment and moving-effect layers         // 3.15: interface pieces (composer, controls, panels, lists, small details)       // 3.12: Yggdrasil's own piece options, and motion and glow by section
  ["lrt-css-integrations", "css/integrations.css"],
  ["lrt-css-rail", "css/rail.css"],
  // settles the rail's side and the panels
  ["lrt-css-wsp", "css/wsp.css"],
  // 3.77: panel looks (Wide, Workspace), after the rail's placing
  ["lrt-css-band", "css/band.css"]
  // 3.78: the world band
];
var LOOK_CLASSES = [...LOOKS.map(([id]) => "lrt-look-" + id), ...OWN_LOOKS.flatMap((id) => ["lrt-own-" + id, ...FINISH_AREAS.map(([a]) => `lrt-fin-${a}-${id}`)]), ...PORT_LOOKS.flatMap((id) => ["lrt-own-" + id, "lrt-fin-chrome-" + id])];
var STATE_CLASSES = ["lrt-noblur", "lrt-frost-mes", "lrt-drawer-cards", "lrt-panel-cards", ...MOTION_SECTIONS.flatMap(([k]) => ["lrt-still-" + k, "lrt-noglow-" + k]), "lrt-port", "lrt-port-chrome", "lrt-still", "lrt-on", "lrt-modern", "lrt-panels", "lrt-has-bg", "lrt-hide-stbg", "lrt-ornate", "lrt-bars", "lrt-no-torn", "lrt-no-seals", "lrt-dec-corners", "lrt-dec-names", "lrt-dec-seals", "lrt-fx", "lrt-pcenter", "lrt-panel-open", "lrt-roomy", "lrt-split-bg", ...WSP_STATE_CLASSES, ...BAND_STATE_CLASSES];
function ensureStylesheets() {
  for (const [id, path] of CSS_FILES) {
    if (document.getElementById(id)) continue;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = assetUrl(path);
    document.head.appendChild(link);
  }
}
var LOOK_SHEETS = Array.from({ length: 2 * OWN_LOOKS.length + 1 }, (_, i) => i ? `lrt-css-look-${i}` : "lrt-css-look");
var finishesOf = (p, look) => partsOf(p, look);
function lookSheets(look, used) {
  const ids2 = [...new Set([OWN_LOOKS.includes(look) && look, ...OWN_LOOKS.filter((id) => used.has(id))].filter(Boolean))];
  const files = ids2.flatMap((id) => id === "asgard" ? ["css/looks/asgard.css", "css/looks/asgard-extras.css"] : [`css/looks/${id}.css`]);
  LOOK_SHEETS.forEach((id, i) => {
    const path = files[i];
    const old = document.getElementById(id);
    if (!path) {
      old?.remove();
      return;
    }
    const href = assetUrl(path);
    if (old && old.getAttribute("href") === href) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = href;
    if (old) {
      old.id = id + "-old";
      link.addEventListener("load", () => old.remove(), { once: true });
      link.addEventListener("error", () => old.remove(), { once: true });
    }
    const before = document.getElementById("lrt-css-layouts");
    if (before?.parentNode === document.head) document.head.insertBefore(link, before);
    else document.head.appendChild(link);
  });
}
function lazySheet(id, path) {
  const old = document.getElementById(id);
  if (!path) {
    old?.remove();
    return;
  }
  const href = assetUrl(path);
  if (old && old.getAttribute("href") === href) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = href;
  if (old) {
    old.id = id + "-old";
    link.addEventListener("load", () => old.remove(), { once: true });
    link.addEventListener("error", () => old.remove(), { once: true });
  }
  const order = LAZY_ORDER.indexOf(id);
  const next = LAZY_ORDER.slice(order + 1).map((k) => document.getElementById(k)).find(Boolean) || document.getElementById("lrt-style-vars");
  if (next?.parentNode === document.head) document.head.insertBefore(link, next);
  else document.head.appendChild(link);
}
var EARLY_PIECES = ["panels", "icons"];
var LAZY_ORDER = [
  ...EARLY_PIECES.map((pc) => "lrt-css-pc-" + pc),
  "lrt-css-port",
  "lrt-css-scene",
  "lrt-css-amb",
  ...Object.keys(PIECES).filter((pc) => !EARLY_PIECES.includes(pc)).map((pc) => "lrt-css-pc-" + pc),
  "lrt-css-icondraw",
  "lrt-css-icons"
];
var ICON_SET_IDS = ICON_SETS.map(([id]) => id).filter((id) => id !== "fa");
function motionOf() {
  const u = store().ui || {};
  const m = (isPhone() ? u.phoneMotion : u.motion) || {};
  const level = ["full", "reduced", "still"].includes(m.level) ? m.level : "full";
  const still = /* @__PURE__ */ new Set(), noGlow = /* @__PURE__ */ new Set();
  for (const [k] of MOTION_SECTIONS) {
    if (level === "still" || level === "reduced" && ["scene", "text", "names", "interface"].includes(k) || m.move?.[k] === false) still.add(k);
    if (m.glow?.[k] === false) noGlow.add(k);
  }
  return { level, still, noGlow, noBlur: !!m.noBlur };
}
function portSheets(p, mo3 = motionOf()) {
  const look = p.look;
  const still = mo3.level === "still";
  const port = finishesOf(p, look).chrome;
  lazySheet("lrt-css-port", PORT_LOOKS.includes(port) ? `css/ports/${port}${still && PORT_LITE.includes(port) ? "-lite" : ""}.css` : null);
  const scene = sceneOf(p);
  lazySheet("lrt-css-scene", scene ? `css/scenes/${scene}.css` : null);
  const replaced = applyCharPieces(p.charPieces, (pc) => pieceOf(p, pc), still);
  for (const pc of Object.keys(PIECES)) lazySheet("lrt-css-pc-" + pc, replaced.has(pc) ? null : pieceSheet(pc, pieceOf(p, pc), still));
  const g = p.glass || {};
  backdropLayer("lrt-wallfx", WALL_IDS.includes(g.wall));
  const amb = AMB_IDS.includes(g.ambient) ? g.ambient : null;
  backdropLayer("lrt-ambient", !!amb);
  lazySheet("lrt-css-amb", amb ? `css/ambient/${amb}.css` : null);
  const ic = p.icons?.set;
  lazySheet("lrt-css-icons", ICON_SET_IDS.includes(ic) ? `css/icons/${ic}.css` : null);
  lazySheet("lrt-css-icondraw", ICON_SET_IDS.includes(ic) ? "css/icons/draw.css" : null);
  setPageIcons(p.icons?.top !== false ? ic : null, p.icons?.railFollow);
  const sw = [swapsCss(p.icons?.swaps), railIconsCss(p.icons?.rail)].filter(Boolean).join("\n");
  let el2 = document.getElementById("lrt-style-iconswaps");
  if (!sw) el2?.remove();
  else {
    if (!el2) {
      el2 = document.createElement("style");
      el2.id = "lrt-style-iconswaps";
    }
    if (el2.textContent !== sw) el2.textContent = sw;
    if (el2 !== document.head.lastElementChild) document.head.append(el2);
  }
}
function backdropLayer(id, on2) {
  const cur2 = document.getElementById(id);
  if (!on2) {
    cur2?.remove();
    return;
  }
  if (cur2) return;
  const d = document.createElement("div");
  d.id = id;
  d.setAttribute("aria-hidden", "true");
  const bg = document.getElementById("bg_custom") || document.getElementById("bg1");
  if (bg?.parentNode) bg.after(d);
  else document.body.prepend(d);
}
function removeAll() {
  for (const [id] of CSS_FILES) removeEl(id);
  for (const id of [...LAZY_ORDER, ...LOOK_SHEETS]) {
    removeEl(id);
    removeEl(id + "-old");
  }
  removeEl("lrt-style-vars");
  removeEl("lrt-font");
  removeEl("lrt-style-user");
  document.documentElement.classList.remove(...STATE_CLASSES, ...LOOK_CLASSES, ...SEAL_POSITIONS.map(([k]) => "lrt-seal-" + k), ...LAYOUT_CLASSES);
  document.getElementById("lrt-quick")?.remove();
  renderShortcuts([]);
  removeEl("lrt-style-railfollow");
  removeEl("lrt-portrait");
  removeEl("lrt-rail-tab");
  removeEl("lrt-wallfx");
  removeEl("lrt-ambient");
  removeCharPieces();
  document.getElementById("lrt-mbtn")?.setAttribute("hidden", "");
  document.getElementById("lrt-mlist")?.setAttribute("hidden", "");
  document.documentElement.classList.remove("lrt-menu-rail", "lrt-menu-button", ...BTN_POSITIONS.map((k) => "lrt-mbtn-" + k), "lrt-pinned", "lrt-spk-name", "lrt-spk-edge", ...EXTRA_CLASSES);
}
var phoneMq2 = null;
function watchPhone() {
  if (phoneMq2) return;
  phoneMq2 = matchMedia(`(max-width: ${PHONE_MAX}px)`);
  phoneMq2.addEventListener("change", () => apply());
}
function phoneColours(theme) {
  const id = theme?.phonePalette;
  const pal2 = id && { ...BUILTIN_PALETTES, ...store().palettes || {} }[id];
  if (!pal2?.colors) return null;
  const own = theme.colors || {};
  const kept = Object.fromEntries(["paper", "head", "chatText", "userText", "userQuote", "userEm"].filter((k) => own[k] && !pal2.colors[k]).map((k) => [k, own[k]]));
  return { ...completePalette(structuredClone(pal2.colors)), ...kept };
}
function measureOutsideNow() {
  const root2 = document.documentElement;
  if (!root2.classList.contains("lrt-avout") && !root2.classList.contains("lrt-avover")) return;
  requestAnimationFrame(() => {
    const a = document.querySelector("#chat .mes .mesAvatarWrapper");
    if (a?.offsetWidth) root2.style.setProperty("--lrt-out-w", a.offsetWidth + "px");
    const u = document.querySelector('#chat .mes[is_user="true"]');
    if (u) root2.classList.toggle("lrt-avout-ur", getComputedStyle(u).flexDirection === "row-reverse");
  });
}
var mo1 = 0;
var mo2 = 0;
function measureOutside() {
  measureOutsideNow();
  clearTimeout(mo1);
  mo1 = setTimeout(measureOutsideNow, 450);
  clearTimeout(mo2);
  mo2 = setTimeout(measureOutsideNow, 1500);
}
var iconsHooked = false;
function apply() {
  forgetShowing();
  if (!iconsHooked) {
    iconsHooked = true;
    window.addEventListener("lrt-icons-ready", () => apply());
  }
  const s = store();
  if (!s.enabled) {
    removeAll();
    schedulePaint();
    scheduleArt();
    updateGrip();
    updateLibrary();
    updateVersionBar();
    updateMeta(null);
    updateSwipeCount(null);
    placeSwipes();
    updateBoxDeco(null);
    updatePcard(null);
    updateWsp();
    updateBand();
    return;
  }
  const theme = active();
  const u = s.ui || {};
  const p = {
    ...theme,
    phone: u.phone || theme.phone,
    glass: { ...theme.glass, noAnim: !!u.noAnim, noSpinners: u.noSpinners !== false, compactWI: !!u.compactWI },
    chat: { ...theme.chat, favSymbol: u.favSymbol || "", favPulse: u.favPulse !== false },
    icons: { ...ICON_DEFAULTS, ...u.icons || {} },
    // 3.15: one icon set for every theme
    charPieces: store().charPieces || {}
    // 3.18: per-character overrides
  };
  const phoneCols = isPhone() ? phoneColours(theme) : null;
  if (phoneCols) p.colors = phoneCols;
  const look = FINISHES.some(([id]) => id === p.look) ? p.look : "asgard";
  const root2 = document.documentElement;
  ensureStylesheets();
  const fin = finishesOf(p, look), used = new Set(Object.values(fin));
  lookSheets(look, used);
  const fontHref = okUrl(p.urls.fontCss);
  if (fontHref) {
    const f = el("lrt-font", "link");
    f.rel = "stylesheet";
    if (f.getAttribute("href") !== fontHref) f.setAttribute("href", fontHref);
  } else removeEl("lrt-font");
  for (const fam2 of [p.urls.headingFont, p.urls.chatFont, p.urls.uiFont, p.names?.font]) loadFont(findFont(fam2));
  const nf = p.names?.font;
  if (nf && !findFont(nf)) {
    const set2 = Object.entries(BUILTIN_FONT_SETS).find(([, f]) => f.headingFont === nf);
    const href = okUrl(set2?.[1].fontCss);
    if (href) {
      const l2 = el("lrt-font-names", "link");
      l2.rel = "stylesheet";
      if (l2.getAttribute("href") !== href) l2.setAttribute("href", href);
    }
  } else removeEl("lrt-font-names");
  const vars = el("lrt-style-vars", "style");
  vars.textContent = [buildVars(p), buildLayoutCss(), sheetWidthCss(), wspCss(), nameCss(p), fontCss(p), breakCss(p, PORT_LOOKS.includes(pieceOf(p, "hr")) ? pieceOf(p, "hr") : ""), speechCss(p), extrasCss(p), textColourCss(p)].join("\n");
  document.head.appendChild(vars);
  const user = el("lrt-style-user", "style");
  user.textContent = p.css || "";
  document.head.appendChild(user);
  const cls = (name2, on2) => root2.classList.toggle(name2, !!on2);
  cls("lrt-on", true);
  for (const id of LOOKS.map(([k]) => k)) cls("lrt-look-" + id, look === id);
  for (const id of OWN_LOOKS) {
    cls("lrt-own-" + id, used.has(id) || look === id);
    for (const [a] of FINISH_AREAS) cls(`lrt-fin-${a}-${id}`, fin[a] === id);
  }
  for (const id of PORT_LOOKS) {
    cls("lrt-own-" + id, fin.chrome === id || look === id);
    cls("lrt-fin-chrome-" + id, fin.chrome === id);
  }
  cls("lrt-modern", isModern(look));
  const mo3 = motionOf();
  cls("lrt-fx", (FX_LOOKS.includes(look) || [...used].some((id) => FX_LOOKS.includes(id))) && mo3.level !== "still");
  cls("lrt-port", PORT_LOOKS.includes(look));
  cls("lrt-port-chrome", PORT_LOOKS.includes(fin.chrome));
  cls("lrt-still", mo3.level === "still" || mo3.still.has("scene"));
  for (const [k] of MOTION_SECTIONS) {
    cls("lrt-still-" + k, mo3.still.has(k));
    cls("lrt-noglow-" + k, mo3.noGlow.has(k));
  }
  cls("lrt-noblur", mo3.noBlur);
  cls("lrt-drawer-cards", u.library?.drawerCards !== false);
  cls("lrt-panel-cards", u.library?.panelCards !== false);
  cls("lrt-frost-mes", !!u.frostMes && !mo3.noBlur && !isPhone());
  watchPhone();
  portSheets(p, mo3);
  cls("lrt-panels", s.tidyMenus !== false);
  const hasBg = !!okUrl(p.urls.bg);
  cls("lrt-has-bg", hasBg);
  cls("lrt-split-bg", !!paperSplit(p));
  cls("lrt-hide-stbg", hasBg && p.urls.hideStBg);
  const asgard = !isModern(look) || used.has("asgard");
  const ornate = p.ornate !== false, sealsOn = p.seals?.show !== false;
  const quiet = ["flat", "chatapp", "log"].includes(messageLook(p));
  const parchMes = fin.messages === "asgard", edgeBox = fin.messages === "halcyon" || p.chat?.speakers === "edge";
  cls("lrt-ornate", ornate);
  cls("lrt-bars", p.bars === true);
  cls("lrt-no-torn", parchMes && !!p.chat?.mesEdge && p.chat.mesEdge !== "look");
  cls("lrt-no-seals", !parchMes || quiet || !sealsOn);
  cls("lrt-dec-corners", p.onbox?.orn === "filigree" && !parchMes && !quiet && !edgeBox);
  cls("lrt-dec-names", p.decor?.fleurons === true && fin.names !== "asgard");
  cls("lrt-dec-seals", sealsOn && !parchMes && !quiet && fin.messages !== "halcyon");
  for (const [k] of SEAL_POSITIONS) cls("lrt-seal-" + k, sealsOn && (p.seals?.position || "left") === k);
  cls("lrt-menu-rail", menuMode() === "rail");
  cls("lrt-menu-button", menuMode() === "button");
  const bp = BTN_POSITIONS.includes(layout().btnPos) ? layout().btnPos : "tr";
  for (const k of BTN_POSITIONS) cls("lrt-mbtn-" + k, menuMode() === "button" && bp === k);
  const l = layout();
  const side = ["left", "right", "top", "bottom"].includes(l.railSide) ? l.railSide : "left";
  for (const k of ["left", "right", "top", "bottom"]) cls("lrt-rail-" + k, side === k);
  cls("lrt-rail-h", side === "top" || side === "bottom");
  for (const m of ["always", "hover", "toggle"]) cls("lrt-rail-" + m, l.railShow === m);
  cls("lrt-rail-flip", railFlip);
  cls("lrt-pcenter", l.panelStyle === "centre" || menuMode() === "button");
  cls("lrt-roomy", l.panelStyle === "centre" || menuMode() === "button" || (p.glass?.roomy === "on" || p.glass?.roomy !== "off" && look === "glass"));
  cls("lrt-chat-left", l.chatPos === "left");
  cls("lrt-chat-right", l.chatPos === "right");
  const extra = extraClasses(p);
  for (const k of EXTRA_CLASSES) cls(k, extra.has(k));
  document.getElementById("lrt-quick")?.remove();
  renderShortcuts(store().ui?.shortcuts);
  ensureRailTab();
  updateMenuButton();
  updatePhoneBars();
  updateLibrary();
  updateVersionBar();
  updatePcard(p, isFamily("layout", pieceOf(p, "layout")), { ...s.ui?.lore || {}, lore: p.pcard?.loreShow ?? s.ui?.lore?.lore });
  updateMeta(p);
  updateSwipeCount(p);
  placeSwipes();
  updateBoxDeco(p);
  measureOutside();
  schedulePaint();
  scheduleArt();
  updateWsp();
  updateBand();
  requestAnimationFrame(() => {
    updatePortrait();
    updateGrip();
  });
}

// ../ygg/src/features/chardesigns.js
import { ensureSettings } from "../../expanded/settings.js";
var KEYS5 = ["nameColor", "dialogueColor", "boxColor", "bannerMode", "nameGradient", "dialogueGradient", "boxGradient", "nameOutlineWidth", "dialogueOutlineWidth"];
function hasCharDesigns() {
  const chars = SillyTavern.getContext().characters || [];
  return chars.some((c) => typeof c?.json_data === "string" && KEYS5.some((k) => c.json_data.includes(`"${k}"`)));
}
async function keepCharDesigns() {
  try {
    const s = ensureSettings();
    if (!s.charDrawerExpanded && !s.charDrawerTakeover) return;
    for (let i = 0; i < 20 && !(SillyTavern.getContext().characters || []).length; i++) await new Promise((r) => setTimeout(r, 500));
    if (!hasCharDesigns()) return;
    s.charDrawerTakeover = false;
    (await import("../../expanded/charDrawer/index.js")).initCharDrawer();
    console.info("[Yggdrasil] character designs from the old character editor are still drawn");
  } catch (e) {
    console.warn("[Yggdrasil] character designs", e);
  }
}

// ../ygg/src/features/around.js
var ON = ["lrt-pc-around-tape", "lrt-pc-around-pin", "lrt-pc-around-clip", "lrt-pc-around-goldring", "lrt-pc-around-hudring", "lrt-pc-around-decoframe", "lrt-pc-around-runering"];
var wanted = () => ON.some((c) => document.documentElement.classList.contains(c));
function add(mes) {
  const col = mes?.querySelector?.(":scope > .mesAvatarWrapper");
  if (!col || col.querySelector(":scope > .lrt-around")) return;
  const i = document.createElement("i");
  i.className = "lrt-around";
  i.setAttribute("aria-hidden", "true");
  col.append(i);
}
var addAll = () => {
  if (wanted()) {
    document.querySelectorAll("#chat > .mes").forEach(add);
    measureAround();
  }
};
var m1 = 0;
var m2 = 0;
function measureNow() {
  const root2 = document.documentElement, av = document.querySelector("#chat .mes .mesAvatarWrapper .avatar");
  const col = av?.closest(".mesAvatarWrapper");
  if (!av || !col || !av.offsetWidth) return;
  const a = av.getBoundingClientRect(), c = col.getBoundingClientRect();
  root2.style.setProperty("--lrt-av-box", `${Math.round(a.width)}px`);
  root2.style.setProperty("--lrt-av-cy", `${Math.round(a.top - c.top + a.height / 2)}px`);
  root2.style.setProperty("--lrt-av-cx", `${Math.round(a.left - c.left + a.width / 2)}px`);
}
function measureAround() {
  if (!wanted()) return;
  requestAnimationFrame(measureNow);
  clearTimeout(m1);
  m1 = setTimeout(measureNow, 450);
  clearTimeout(m2);
  m2 = setTimeout(measureNow, 1500);
}
function initAround() {
  const c = ctx();
  for (const name2 of ["CHAT_CHANGED", "MORE_MESSAGES_LOADED"]) if (c.eventTypes[name2]) c.eventSource.on(c.eventTypes[name2], () => setTimeout(() => {
    addAll();
    measureOutside();
  }, 0));
  const chat = document.getElementById("chat");
  if (chat) new MutationObserver((recs) => {
    if (!wanted()) return;
    for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1 && n.classList.contains("mes")) add(n);
  }).observe(chat, { childList: true });
  new MutationObserver(addAll).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  addAll();
}

// ../ygg/src/features/stzfix.js
var BODY_RULE = /^body:has\(\.drawer-content\.maximized\)\s*#top-settings-holder/;
var CSS2 = "html.lrt-stz.lrt-stz #top-settings-holder:has(.drawer-content.openDrawer:not(.fillLeft):not(.fillRight)) { z-index: 4005; }";
function swapRule() {
  for (const ss of document.styleSheets) {
    if (!/\/style\.css(\?|$)/.test(ss.href || "")) continue;
    let rules;
    try {
      rules = ss.cssRules;
    } catch {
      continue;
    }
    for (let i = rules.length - 1; i >= 0; i--) {
      if (BODY_RULE.test(rules[i].selectorText || "")) {
        ss.deleteRule(i);
        return true;
      }
    }
  }
  return false;
}
var drawers3 = document.getElementsByClassName("drawer-content");
var lifted = () => {
  for (const d of drawers3) if (d.classList.contains("maximized") || d.classList.contains("open")) return true;
  return !!document.getElementById("character_popup")?.classList.contains("open");
};
function initStzFix() {
  if (!swapRule()) return;
  const style = document.createElement("style");
  style.id = "lrt-stz-css";
  style.textContent = CSS2;
  document.head.append(style);
  const root2 = document.documentElement;
  let queued3 = false;
  const check = () => {
    queued3 = false;
    const on2 = lifted();
    if (root2.classList.contains("lrt-stz") !== on2) root2.classList.toggle("lrt-stz", on2);
  };
  const counts2 = (n) => n.nodeType === 1 && (n.classList.contains("drawer-content") || n.id === "character_popup" || !!n.getElementsByClassName("drawer-content").length);
  new MutationObserver((recs) => {
    if (queued3) return;
    for (const r of recs) {
      if (r.type === "attributes" ? r.target.classList.contains("drawer-content") || r.target.id === "character_popup" : [...r.addedNodes, ...r.removedNodes].some(counts2)) {
        queued3 = true;
        requestAnimationFrame(check);
        return;
      }
    }
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class"], childList: true });
  check();
}

// ../ygg/src/features/mobilepanels.js
var bar = null;
var current2 = null;
var raf = 0;
function ensureBar() {
  if (bar) return bar;
  bar = document.createElement("div");
  bar.id = "lrt-mback";
  bar.hidden = true;
  bar.innerHTML = '<button type="button" class="lrt-mback-btn"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i><span>Back</span></button><span class="lrt-mback-title"></span>';
  bar.querySelector("button").addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    current2?.closest(".drawer")?.querySelector(".drawer-toggle")?.click();
    schedule2();
  });
  for (const ev of ["mousedown", "touchstart"]) bar.addEventListener(ev, (e) => e.stopPropagation());
  document.body.appendChild(bar);
  return bar;
}
function titleOf(panel) {
  const drawer = panel.closest(".drawer");
  const icon = drawer?.querySelector(".drawer-toggle [title], .drawer-toggle[title]");
  return icon?.getAttribute("title") || panel.querySelector("h3, h4")?.textContent?.trim() || "Menu";
}
function update() {
  raf = 0;
  const html = document.documentElement;
  const on2 = isPhone() && html.classList.contains("lrt-on") && html.classList.contains("lrt-ph-full");
  const open4 = on2 ? document.querySelector("#top-settings-holder .drawer-content.openDrawer") : null;
  ensureBar();
  current2 = open4;
  bar.hidden = !open4;
  html.classList.toggle("lrt-mpanel-open", !!open4);
  if (open4) bar.querySelector(".lrt-mback-title").textContent = titleOf(open4);
}
var schedule2 = () => {
  if (!raf) raf = requestAnimationFrame(update);
};
function watchMobilePanels() {
  const holder = document.getElementById("top-settings-holder");
  if (holder) new MutationObserver(schedule2).observe(holder, { subtree: true, attributes: true, attributeFilter: ["class"] });
  new MutationObserver(schedule2).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("resize", schedule2);
  schedule2();
}

// ../ygg/src/features/panelmode.js
var scrim = null;
var raf2 = 0;
var openPanel = () => document.querySelector("#top-settings-holder .drawer-content.openDrawer:not(.pinnedOpen)");
var centred = () => document.documentElement.classList.contains("lrt-on") && document.documentElement.classList.contains("lrt-pcenter") && !isPhone();
function update2() {
  raf2 = 0;
  if (!scrim) {
    scrim = document.createElement("div");
    scrim.id = "lrt-scrim";
    scrim.setAttribute("aria-hidden", "true");
    document.body.appendChild(scrim);
  }
  document.documentElement.classList.toggle("lrt-panel-open", centred() && !!openPanel());
}
var schedule3 = () => {
  if (!raf2) raf2 = requestAnimationFrame(update2);
};
function onKey2(e) {
  if (e.key !== "Escape" || !document.documentElement.classList.contains("lrt-panel-open")) return;
  if (document.querySelector('dialog[open], .popup[open], #shadow_popup[style*="display: block"], .select2-container--open, #lrt-fp-pop:not([hidden])')) return;
  const panel = openPanel();
  if (!panel) return;
  e.preventDefault();
  panel.closest(".drawer")?.querySelector(".drawer-toggle")?.click();
}
function watchPanelMode() {
  const holder = document.getElementById("top-settings-holder");
  if (holder) new MutationObserver(schedule3).observe(holder, { subtree: true, attributes: true, attributeFilter: ["class"] });
  new MutationObserver(schedule3).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("resize", schedule3);
  document.addEventListener("keydown", onKey2);
  schedule3();
}

// ../ygg/src/features/breaks.js
var BREAK_LINE = /^[ \t]*(?:([-*_])(?:[ \t]*\1){2,}|⁂|[*•◆◇❖✦][ \t]+[*•◆◇❖✦][ \t]+[*•◆◇❖✦])[ \t]*$/;
var FENCE = /^[ \t]*(```|~~~)/;
function markBreaks(mes) {
  if (typeof mes !== "string" || !mes) return mes;
  if (!/[-*_⁂•◆◇❖✦]/.test(mes)) return mes;
  const lines = mes.split("\n");
  let fence = null, changed2 = false;
  for (let i = 0; i < lines.length; i++) {
    const f = lines[i].match(FENCE);
    if (f) {
      fence = fence ? fence === f[1] ? null : fence : f[1];
      continue;
    }
    if (fence) continue;
    if (BREAK_LINE.test(lines[i])) {
      lines[i] = "\n---\n";
      changed2 = true;
    }
  }
  return changed2 ? lines.join("\n") : mes;
}
var hooked = false;
function watchBreaks() {
  if (hooked) return;
  const mf = ctx().messageFormatter;
  if (!mf?.addHook) {
    console.warn("[Yggdrasil] this SillyTavern has no message-formatting hooks; scene breaks are left to Markdown");
    return;
  }
  mf.addHook((mes, info) => {
    if (info?.isReasoning) return mes;
    try {
      return store().enabled ? markBreaks(mes) : mes;
    } catch {
      return mes;
    }
  }, { stage: mf.stage?.AFTER_REGEX ?? "afterRegex" });
  hooked = true;
}

// ../ygg/src/features/thinking.js
var BTN2 = "lrt-think-btn";
function addButton(mes) {
  if (!(mes instanceof HTMLElement) || !mes.classList.contains("mes")) return;
  const row = mes.querySelector(".mes_buttons");
  if (!row || row.querySelector("." + BTN2)) return;
  const b = document.createElement("div");
  b.className = `mes_button ${BTN2} fa-solid fa-lightbulb`;
  b.title = "Show thinking";
  b.setAttribute("role", "button");
  b.tabIndex = 0;
  const edit = row.querySelector(":scope > .mes_edit");
  row.insertBefore(b, edit || null);
}
function toggle2(btn3) {
  const mes = btn3.closest(".mes");
  if (!mes) return;
  const on2 = !mes.classList.contains("lrt-think-shown");
  mes.classList.toggle("lrt-think-shown", on2);
  btn3.title = on2 ? "Hide thinking" : "Show thinking";
  const details = mes.querySelector(".mes_reasoning_details");
  if (details && on2) details.open = true;
}
function watchThinking() {
  const chat = document.getElementById("chat");
  if (!chat) return;
  chat.querySelectorAll(":scope > .mes").forEach(addButton);
  new MutationObserver((list2) => {
    for (const m of list2) m.addedNodes.forEach(addButton);
  }).observe(chat, { childList: true });
  chat.addEventListener("click", (e) => {
    const b = e.target instanceof Element && e.target.closest("." + BTN2);
    if (!b) return;
    e.stopPropagation();
    toggle2(b);
  });
  chat.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target instanceof Element && e.target.classList.contains(BTN2)) {
      e.preventDefault();
      toggle2(e.target);
    }
  });
}

// ../ygg/src/features/tidy.js
var FILE2 = "settings-archive-removed-extensions.json";
var GONE = [
  "modern_tavern_ui",
  "UIBedazzler",
  "EchoText",
  "echotext",
  "st_copilot",
  "charMemory",
  "Megumin-Suite",
  "third-party/rpg-companion-sillytavern",
  "third-party/Dooms-Enhancement-Suite",
  "WorldTracker",
  "SillyTavernCharacterGallery",
  "scenepulse",
  "yodayoTavernTheme",
  "simpleStatTracker",
  "BotBrowser",
  "deeplore",
  "npc_tracker",
  "openvault",
  "SillyTavern-TypefaceR",
  "Guinevere-UI-Extension",
  "seeker",
  "CharacterVaultExport",
  "npcNames",
  "stNicknames"
];
function toBase642(text4) {
  const bytes = new TextEncoder().encode(text4);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(bin);
}
async function tidyRemovedExtensions() {
  const s = store();
  if (s.tidiedRemoved) return 0;
  const E = ctx().extensionSettings || {};
  const here = GONE.filter((k) => k in E);
  if (!here.length) {
    s.tidiedRemoved = Date.now();
    return 0;
  }
  const data = Object.fromEntries(here.map((k) => [k, E[k]]));
  try {
    let old = null;
    try {
      const r = await fetch("/user/files/" + FILE2, { cache: "no-store" });
      if (r.ok) old = await r.json();
    } catch {
    }
    const body = JSON.stringify({ yggdrasilArchive: 1, at: Date.now(), note: "Settings of extensions that were no longer installed, moved out of settings.json by Yggdrasil 3.64.7", data: { ...old?.data || {}, ...data } });
    const up = await fetch("/api/files/upload", { method: "POST", headers: ctx().getRequestHeaders(), body: JSON.stringify({ name: FILE2, data: toBase642(body) }) });
    if (!up.ok) throw new Error("upload " + up.status);
    const back = await (await fetch("/user/files/" + FILE2, { cache: "no-store" })).json();
    if (here.some((k) => JSON.stringify(back?.data?.[k]) !== JSON.stringify(data[k]))) throw new Error("the archive did not read back the same");
  } catch (e) {
    console.warn("[Yggdrasil] settings of removed extensions stay for now", e);
    return 0;
  }
  for (const k of here) delete E[k];
  s.tidiedRemoved = Date.now();
  ctx().saveSettingsDebounced();
  const kb2 = Math.round(JSON.stringify(data).length / 1024);
  console.log(`[Yggdrasil] moved the settings of ${here.length} removed extensions (${kb2} KB) to user/files/${FILE2}`);
  return kb2;
}

// ../ygg/index.js
var started2 = false;
function init() {
  if (started2) return;
  started2 = true;
  adoptOldSettings();
  if (oldStillOn()) {
    toastr.warning('Asgard Rail is now Yggdrasil, and the old copy is still switched on. Turn off "Asgard Rail" in Manage Extensions (or delete its folder) and reload.', "Yggdrasil", { timeOut: 0, extendedTimeOut: 0, closeButton: true });
  }
  store();
  startSplash();
  $("#extensions_settings2").append(panelHtml());
  setPanelReady();
  bindDrawer();
  bindCustomizeButton();
  syncPanel();
  addWandEntry();
  onGlyphDrawn(apply);
  apply();
  document.addEventListener("keydown", onRailKey, true);
  let raf3 = 0;
  let wasPhone = isPhone();
  window.addEventListener("resize", () => {
    cancelAnimationFrame(raf3);
    raf3 = requestAnimationFrame(() => {
      if (isPhone() !== wasPhone) {
        wasPhone = isPhone();
        snapPhoneShared();
        apply();
        if (customizeOpen() || document.getElementById("lrt-drawer")?.getClientRects().length) syncPanel();
      }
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
  initPcard();
  initSwipeCount();
  initBoxDeco();
  initAround();
  initStzFix();
  watchMobilePanels();
  watchPanelMode();
  watchSections();
  watchWsp();
  watchBand();
  watchBreaks();
  watchThinking();
  setTimeout(checkFresh, 1500);
  setTimeout(() => checkConflicts(true), 2500);
  setTimeout(offerBaseTheme, 3e3);
  watchTabs();
  restoreFromFile().then((back) => {
    saveAllOnce();
    tidyRemovedExtensions().catch(() => {
    });
    snapPhoneShared();
    if (back.length) {
      apply();
      syncPanel();
      toastr.info(`Put back your saved version of ${back.join(", ")}. Your settings had been overwritten by an older copy.`, "Yggdrasil", { timeOut: 12e3 });
    } else syncPanel();
  });
}
jQuery(() => {
  const { eventSource, event_types } = SillyTavern.getContext();
  if (document.getElementById("extensions_settings2")) init();
  eventSource.on(event_types.APP_READY, init);
  const panelShowing = () => customizeOpen() || !!document.getElementById("lrt-drawer")?.getClientRects().length;
  const syncIfShowing = () => {
    if (panelShowing()) syncPanel();
  };
  if (event_types.CHAT_CHANGED) eventSource.on(event_types.CHAT_CHANGED, () => {
    if (started2) {
      apply();
      syncIfShowing();
      setTimeout(syncIfShowing, 900);
    }
  });
  let lastShown = "";
  const recheck = () => {
    if (!started2) return;
    forgetShowing();
    const id = effectiveId();
    if (lastShown && id !== lastShown) {
      apply();
      syncIfShowing();
    }
    lastShown = id;
  };
  try {
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", recheck);
  } catch {
  }
  setInterval(recheck, 6e4);
  if (event_types.CHAT_CHANGED) eventSource.on(event_types.CHAT_CHANGED, () => {
    lastShown = "";
    setTimeout(recheck, 0);
  });
  $(document).on("click", "#lrt-panel > .inline-drawer-toggle, #extensions-settings-button", () => setTimeout(syncIfShowing, 60));
});
