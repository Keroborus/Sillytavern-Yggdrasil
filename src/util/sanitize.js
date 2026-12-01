// Only plain colours, font names and URLs get into the generated CSS,
// so a pasted or imported profile can't break out of it.

export const okColor = v => (/^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([\d\s.,%/-]+\))$/i.test(String(v).trim()) ? String(v).trim() : null);
export const okFont = v => (/^[\w\s,"'.-]+$/.test(String(v).trim()) ? String(v).trim() : '');
export function okUrl(v) {
    v = String(v || '').trim();
    if (!v) return '';
    if (/^(https?:\/\/|\/|data:image\/|\.\.?\/)/i.test(v) && !/[\n\r"<>\\]/.test(v)) return v.replace(/[()'\s]/g, encodeURIComponent);
    return '';
}
// relative paths ("./x", "../x") are made absolute against the page: CSS reads a url() in a
// variable against the stylesheet that uses it, which is in Yggdrasil's own folder
const absolute = u => { try { return /^\.\.?\//.test(u) && typeof document !== 'undefined' ? new URL(u, document.baseURI).href.replace(/[()'\s"]/g, encodeURIComponent) : u; } catch { return u; } };
export const cssUrl = v => { const u = okUrl(v); return u ? `url("${absolute(u)}")` : ''; };

export const num = (v, lo, hi, d) => { const n = Number(v); return Math.max(lo, Math.min(hi, Number.isFinite(n) ? n : d)); };
