// Yggdrasil: built from src/features/speedcheck.js. Edit the sources, not this file (node build/bundle.mjs <this folder>).

// src/features/speedcheck.js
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
function setSpeedCheck(on) {
  if (on) {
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
  const key = src + " · " + kind;
  S.frame[key] = (S.frame[key] || 0) + ms;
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
function wrapObserver(name, kind) {
  const Native = window[name];
  if (typeof Native !== "function") return;
  const Wrapped = function lrtProbeObserver(cb, ...rest) {
    return Reflect.construct(Native, [typeof cb === "function" ? timed(cb, lrtProbeSource(), kind) : cb, ...rest], new.target || Wrapped);
  };
  Wrapped.prototype = Native.prototype;
  Object.setPrototypeOf(Wrapped, Native);
  window[name] = Wrapped;
}
function wrapTimer(name, kind) {
  const native = window[name].bind(window);
  window[name] = function lrtProbeTimer(fn, ...rest) {
    return native(typeof fn === "function" ? timed(fn, lrtProbeSource(), kind) : fn, ...rest);
  };
  return native;
}
function wrapEvents() {
  const proto = EventTarget.prototype;
  const add = proto.addEventListener, remove = proto.removeEventListener;
  const map = /* @__PURE__ */ new WeakMap();
  const keyOf = (type, opt) => type + "|" + (typeof opt === "boolean" ? opt : !!opt?.capture);
  proto.addEventListener = function lrtProbeAdd(type, listener, opt) {
    if (!listener || typeof listener !== "function" && typeof listener.handleEvent !== "function") return add.call(this, type, listener, opt);
    let m = map.get(listener);
    if (!m) {
      m = /* @__PURE__ */ new Map();
      map.set(listener, m);
    }
    const k = keyOf(type, opt);
    let w = m.get(k);
    if (!w) {
      const fn = typeof listener === "function" ? listener : function(e) {
        return listener.handleEvent(e);
      };
      w = timed(fn, lrtProbeSource(), "event " + type);
      m.set(k, w);
    }
    return add.call(this, type, w, opt);
  };
  proto.removeEventListener = function lrtProbeRemove(type, listener, opt) {
    const w = listener && map.get(listener)?.get(keyOf(type, opt));
    return remove.call(this, type, w || listener, opt);
  };
}
function whatWasTapped(e) {
  const el = e.target instanceof Element ? e.target : null;
  if (!el) return;
  const drawer = el.closest(".drawer");
  const icon = drawer?.querySelector(".drawer-toggle [title], .drawer-toggle[title]");
  const named = el.closest("[title], [id], button, .menu_button");
  const label = (drawer && el.closest(".drawer-toggle") ? "opened " + (icon?.getAttribute("title") || drawer.id) : null) || named?.getAttribute("title") || (named?.id ? "#" + named.id : "") || (named?.textContent || "").trim().slice(0, 30) || el.tagName.toLowerCase();
  S.action = label;
  S.actionAt = nativeNow();
}
var OURS = "#lrt-speed-badge, #lrt-speed-report, #lrt-speed-probe";
var shortName = (el) => el ? el.id ? "#" + el.id : el.tagName.toLowerCase() + (el.classList?.[0] ? "." + el.classList[0] : "") : "?";
function pathOf(el) {
  const parts = [];
  for (let e = el, i = 0; e && e !== document.body && e !== document.documentElement && i < 4; e = e.parentElement, i++) {
    parts.unshift(shortName(e));
    if (e.id) break;
  }
  if (el?.parentElement === document.body) parts.unshift("body");
  return parts.join(" > ") || shortName(el);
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
    const el = r.target.nodeType === 1 ? r.target : r.target.parentElement;
    if (!el || el.closest?.(OURS)) continue;
    const key = pathOf(el) + " · " + (r.type === "attributes" ? "attr " + r.attributeName : r.type === "childList" ? "children" : "text");
    const c = changed.get(key);
    if (c) c.n++;
    else changed.set(key, { n: 1, el, type: r.type, attr: r.attributeName });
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
  const open = [...document.querySelectorAll(".drawer-content.openDrawer, dialog[open], #lrt-cz:not([hidden])")].map((e) => e.id || e.className.split(" ")[0]).join(", ");
  return { nodes: document.getElementsByTagName("*").length, pics, big, open };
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
    const text = reportText(logData());
    const data = btoa(unescape(encodeURIComponent(text)));
    fetch("/api/files/upload", { method: "POST", headers, body: JSON.stringify({ name: fileName, data }) }).catch(() => {
    });
  } catch {
  }
}
var nativeTimeout = setTimeout;
var nativeRaf = requestAnimationFrame;
function watchFrames() {
  let last = nativeNow();
  const tick = (now) => {
    const gap = now - last;
    last = now;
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
  const name = (el) => el.id ? "#" + el.id : el.tagName.toLowerCase() + (el.classList[0] ? "." + el.classList[0] : "");
  const walk = (el, depth2, path) => {
    for (const c of el.children) {
      const n = c.getElementsByTagName("*").length + 1;
      if (n < 400) continue;
      const p = path ? path + " > " + name(c) : name(c);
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
  const open = document.querySelector("#top-settings-holder .drawer-content.openDrawer");
  const expanded = open && [...open.querySelectorAll(".inline-drawer-content")].find((c) => c.offsetHeight > 0);
  const list = [
    ["top level of the page", document.body],
    ["chat", document.getElementById("chat")],
    ["open panel", expanded || open],
    ["Memory Books", document.getElementById("stmb-jobs-summary")]
  ];
  for (const c of lastChanges.slice(0, 4)) if (c.el?.isConnected && c.el.nodeType === 1 && !/^(img|input|textarea|select|br|hr)$/i.test(c.el.tagName)) list.push(["before stalls: " + c.key, c.el]);
  return list.filter(([, el]) => el);
}
async function costAt(host) {
  let probe = document.getElementById("lrt-speed-probe");
  if (!probe || probe.parentElement !== host) {
    probe?.remove();
    probe = document.createElement("span");
    probe.id = "lrt-speed-probe";
    probe.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    host.append(probe);
  }
  let best = Infinity;
  for (let i = 0; i < 3; i++) {
    await frame();
    const t = nativeNow();
    probe.textContent = String(Math.random()).slice(2, 6);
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
  let lost = 0, last = nativeNow();
  const end = last + ms;
  while (nativeNow() < end) {
    await frame();
    const now = nativeNow(), g = now - last;
    last = now;
    if (g > 60) lost += g - 17;
  }
  return Math.round(lost / (ms / 1e3));
}
function scrollBox() {
  const open = document.querySelector("#top-settings-holder .drawer-content.openDrawer");
  const cands = open ? [open, ...open.querySelectorAll("*")] : [document.getElementById("chat")];
  return cands.find((el) => el && el.scrollHeight > el.clientHeight + 40 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) || document.getElementById("chat");
}
var scrollEl = null;
async function scrollCost(ms = 2500) {
  const el = scrollEl || (scrollEl = scrollBox());
  if (!el) return 0;
  const start = el.scrollTop;
  let dir = 1, lost = 0, last = nativeNow();
  const end = last + ms;
  while (nativeNow() < end) {
    el.scrollTop += dir * 30;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) dir = -1;
    if (el.scrollTop <= 0) dir = 1;
    await frame();
    const now = nativeNow(), g = now - last;
    last = now;
    if (g > 60) lost += g - 17;
  }
  el.scrollTop = start;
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
  for (const el of document.querySelectorAll("body, body *")) {
    if (el.closest(OURS)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 40 || r.height < 40 || r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh) continue;
    const area = Math.round(Math.min(r.right, vw) - Math.max(r.left, 0)) * Math.round(Math.min(r.bottom, vh) - Math.max(r.top, 0));
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none") continue;
    const p = props(cs, el.parentElement ? getComputedStyle(el.parentElement) : null);
    if (p.length) rows.push([area, pathOf(el), Math.round(r.width) + "×" + Math.round(r.height), p.join(", ")]);
    if (r.width * r.height > 2e4) for (const pe of ["::before", "::after"]) {
      const ps = getComputedStyle(el, pe);
      if (!ps.content || ps.content === "none" || ps.display === "none") continue;
      const pp = props(ps, cs);
      if (pp.length) rows.push([area, pathOf(el) + pe, "≤" + Math.round(r.width) + "×" + Math.round(r.height), pp.join(", ")]);
    }
  }
  return rows.sort((a, b) => b[0] - a[0]).slice(0, 25).map(([, path, size, p]) => `    ${size}  ${path}: ${p}`);
}
var sheetName = (el) => {
  const href = el.href || "";
  if (href) return decodeURIComponent(href.replace(location.origin, "").replace(/\?.*$/, ""));
  return "<style" + (el.id ? " id=" + el.id : "") + "> " + (el.textContent || "").trim().slice(0, 50).replace(/\s+/g, " ");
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
  for (const el of document.querySelectorAll('link[rel~="stylesheet"], style')) {
    if (el.disabled || !el.sheet || el.id === "lrt-speed-css") continue;
    walk(el.sheet, sheetName(el));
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
  for (const [container, list] of byContainer) {
    const idx = list.map((it) => [...container.cssRules].indexOf(it.rule)).filter((i) => i >= 0).sort((x, y) => y - x);
    const saved = idx.map((i) => [i, container.cssRules[i].cssText]);
    for (const [i] of saved) container.deleteRule(i);
    restore.push(() => {
      for (const [i, text] of saved.slice().reverse()) {
        const at = Math.min(i, container.cssRules.length);
        try {
          container.insertRule(text, at);
        } catch {
          try {
            container.insertRule("lrt-speed-placeholder{}", at);
          } catch {
          }
        }
      }
      for (const it of list) {
        const j = saved.find(([, t]) => t === it.rule.cssText);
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
    const flipCost = async (el, c) => {
      let best = Infinity;
      for (let i = 0; i < 2; i++) {
        await frame();
        const t = nativeNow();
        el.classList.toggle(c);
        void document.body.offsetHeight;
        const a = nativeNow() - t;
        await frame();
        const t2 = nativeNow();
        el.classList.toggle(c);
        void document.body.offsetHeight;
        const b = nativeNow() - t2;
        best = Math.min(best, a, b);
      }
      return Math.round(best);
    };
    const flips = [...rootFlips.entries()].sort((x, y) => y[1] - x[1]).slice(0, 8);
    for (const [key, n] of flips) {
      const [who, c] = key.split(" ");
      log(`  Switching ${who} class "${c}" (switched ${n}× so far): ${await flipCost(who === "body" ? document.body : document.documentElement, c)} ms`);
    }
    if (document.documentElement.classList.contains("lrt-on")) log(`  Whole-page restyle (Yggdrasil's "lrt-on" off and on): ${await flipCost(document.documentElement, "lrt-on")} ms`);
    let worst = -1;
    for (const [label, el] of probePlaces()) {
      const c = await costAt(el);
      log(`  A small change in ${label}: ${c} ms`);
      if (c > worst) {
        worst = c;
        probeAt = el;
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
    let measure, full;
    if (idle >= 150) {
      measure = () => idleCost(2500);
      full = idle;
      log("Measuring: freezing on its own (2.5 s each try).");
    } else if (scroll >= 150) {
      measure = () => scrollCost(2500);
      full = scroll;
      log("Measuring: freezing while scrolling (2.5 s each try).");
    } else if (change >= 40) {
      measure = smallChangeCost;
      full = change;
      log("Measuring: one small change.");
    } else {
      log("The page isn't slow right now, even while scrolling: nothing to find.");
      return lines;
    }
    const target = full * 0.35;
    for (const [label, test] of KINDS) {
      const items = collectRules(test);
      let put = takeOut(items);
      await settle();
      const without = await measure();
      put();
      await settle();
      log(`Without all ${items.length} ${label}: ${without} ms`);
      if (without > target) continue;
      let pool = items.slice();
      for (let found = 0; found < 3 && pool.length; found++) {
        let cand = pool.slice();
        while (cand.length > 1) {
          const a = cand.slice(0, Math.ceil(cand.length / 2)), b = cand.slice(a.length);
          put = takeOut(a);
          await settle();
          const ca = await measure();
          put();
          await settle();
          put = takeOut(b);
          await settle();
          const cb = await measure();
          put();
          await settle();
          log(`  of ${cand.length}: first ${a.length} out → ${ca} ms, last ${b.length} out → ${cb} ms`);
          if (ca > target && cb > target) {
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
        const alone = await measure();
        put();
        await settle();
        log(`FOUND in ${hit.sheetLabel}: ${hit.rule.cssText.replace(/\s+/g, " ").slice(0, 300)}`);
        log(`  Without just that rule: ${alone} ms (with it: ${full} ms)`);
        if (alone <= target) break;
        pool = pool.filter((x) => x !== hit);
        log("  Still slow without it: looking for another…");
      }
      return lines;
    }
    const all = [...document.querySelectorAll('link[rel~="stylesheet"], style')].filter((el) => !el.disabled);
    for (const el of all) el.disabled = true;
    await settle();
    const bare = await measure();
    for (const el of all) el.disabled = false;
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
    const root = badgeEl.attachShadow ? badgeEl.attachShadow({ mode: "open" }) : badgeEl;
    root.innerHTML = '<button type="button" style="font:12px/1.35 system-ui,-apple-system,sans-serif;color:#f4f1e8;padding:5px 9px;border-radius:14px;border:1px solid #c9a227;background:#1b1a17ee;white-space:nowrap;max-width:200px;overflow:hidden;text-overflow:ellipsis"></button>';
    badgeText = root.querySelector("button");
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
  let saved = null;
  try {
    saved = JSON.parse(ls.get(LOG + "-prev") || "null");
  } catch {
  }
  const box = document.createElement("div");
  box.id = "lrt-speed-report";
  box.style.cssText = (css + "top:0;left:0;right:0;bottom:0;width:100vw;height:100dvh;max-width:none;max-height:none;min-height:0;margin:0;box-sizing:border-box;overflow:auto;-webkit-overflow-scrolling:touch;background:#121110;padding:calc(12px + env(safe-area-inset-top,0px)) 12px calc(20px + env(safe-area-inset-bottom,0px));").split(";").filter(Boolean).map((d) => d + " !important").join(";");
  const btn = (id, label, gold) => `<button type="button" data-a="${id}" style="font:inherit;font-size:13px;padding:7px 11px;margin:0 6px 6px 0;border-radius:8px;border:1px solid #c9a227;background:${gold ? "#c9a227" : "#24221d"};color:${gold ? "#121110" : "#f4f1e8"}">${label}</button>`;
  const stylesOff = document.documentElement.classList.contains("lrt-speed-nostyles");
  box.innerHTML = `
      <div style="font-size:15px;font-weight:600;margin-bottom:6px">Speed check</div>
      <div style="opacity:.8;margin-bottom:10px">Take a screenshot of this (scroll for more), or Copy and paste it to Claude. "Other" is time no measured script used: mostly the browser drawing the page (styles, layout, pictures), plus anything that started before the check or after a download.</div>
      <div>${btn("close", "Close", true)}${btn("copy", "Copy")}${btn("clear", "Clear")}${btn("bisect", "Find the slow stylesheet", true)}${btn("styles", stylesOff ? "Yggdrasil styles back on" : "Test: Yggdrasil styles off")}${btn("stop", "Stop speed check")}</div>
      <pre style="white-space:pre-wrap;word-break:break-word;font:11.5px/1.4 ui-monospace,Menlo,monospace;margin:8px 0 0">${esc(reportText(live))}${saved ? "\n\n— BEFORE THE LAST RELOAD —\n" + esc(reportText(saved)) : ""}</pre>`;
  for (const ev of ["mousedown", "touchstart"]) box.addEventListener(ev, (e) => e.stopPropagation());
  box.addEventListener("click", async (e) => {
    const a = e.target.closest("[data-a]")?.dataset.a;
    if (!a) return;
    e.stopPropagation();
    if (a === "close") box.remove();
    if (a === "copy") {
      const text = reportText(live) + (saved ? "\n\n— BEFORE THE LAST RELOAD —\n" + reportText(saved) : "");
      try {
        await navigator.clipboard.writeText(text);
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
  for (const el of document.querySelectorAll('link[rel="stylesheet"], style')) {
    const ours = (el.href || "").includes("/SillyTavern-Yggdrasil/") || /^lrt/.test(el.id || "");
    if (ours) el.disabled = off;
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
  const ready = () => {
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
  if (document.body) ready();
  else document.addEventListener("DOMContentLoaded", ready, { once: true });
}
try {
  if (speedCheckOn()) install();
} catch (e) {
  console.warn("[Yggdrasil] speed check could not start", e);
}
export {
  findSlowSheet,
  runBisect,
  setSpeedCheck,
  showReport,
  speedCheckOn
};
