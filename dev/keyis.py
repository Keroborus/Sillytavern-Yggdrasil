"""Expand rules whose rightmost compound is a bare :is(a, b, c) into separate selectors.

Browsers file each rule under the class, id or tag at the right end of its selector and only test
it against elements that have it. A rule ending in :is(...) with several choices can't be filed
that way, so it is tested against every element on the page at every style change. Writing the
choices out as separate selectors gives each one its file. Only done when every choice has the
same specificity (so the cascade can't change) and the :is() is the whole rightmost compound
(apart from pseudo-classes and pseudo-elements after it)."""
import re, sys

def split_top(s, sep=','):
    out, depth, cur, q = [], 0, '', None
    for ch in s:
        if q:
            cur += ch
            if ch == q: q = None
            continue
        if ch in '"\'': q = ch; cur += ch; continue
        if ch in '([': depth += 1
        elif ch in ')]': depth -= 1
        if ch == sep and depth == 0: out.append(cur); cur = ''
        else: cur += ch
    out.append(cur)
    return out

def spec(sel):
    s = re.sub(r':(where|not)\(', lambda m: ':'+m.group(1)+'(', sel)
    s = re.sub(r':where\((?:[^()]|\([^()]*\))*\)', '', s)
    s = re.sub(r'"[^"]*"|\'[^\']*\'', '', s)
    a = len(re.findall(r'#[\w-]+', s))
    b = len(re.findall(r'\.[\w-]+|\[[^\]]*\]|:(?!:)(?!is\(|not\(|where\(|has\()[\w-]+', s))
    c = len(re.findall(r'(?:^|[\s>+~(,])([a-zA-Z][\w-]*)', s)) + len(re.findall(r'::[\w-]+', s))
    return (a, b, c)

def tail_ok(t):
    """Only pseudo-classes (with balanced brackets) and an optional ::pseudo-element after the :is()."""
    i = 0
    while i < len(t):
        m = re.match(r'::?[\w-]+', t[i:])
        if not m: return False
        i += m.end()
        if t[i:i+1] == '(':
            depth = 0
            for j in range(i, len(t)):
                if t[j] == '(': depth += 1
                elif t[j] == ')':
                    depth -= 1
                    if depth == 0: break
            else: return False
            i = j + 1
    return True

def find_key_is(sel):
    """If the last compound is :is(...) (optionally followed by pseudo-classes / ::pseudo), return (prefix, args, suffix)."""
    sel = sel.rstrip()
    m = None
    # walk back to the start of the last compound
    depth = 0; i = len(sel) - 1
    while i >= 0:
        ch = sel[i]
        if ch == ')': depth += 1
        elif ch == '(': depth -= 1
        elif depth == 0 and ch in ' >+~': break
        i -= 1
    head, last = sel[:i+1], sel[i+1:]
    if not last.startswith(':is('): return None
    depth = 0
    for j, ch in enumerate(last):
        if ch == '(': depth += 1
        elif ch == ')':
            depth -= 1
            if depth == 0: break
    inner, tail = last[4:j], last[j+1:]
    if tail and not tail_ok(tail): return None
    args = [a.strip() for a in split_top(inner)]
    if len(args) < 2: return None
    if any(a.startswith(('>', '+', '~')) for a in args): return None
    return head, args, tail

def is_compound(a):
    """No combinator outside brackets, and something to file it under (a class, id or tag)."""
    depth = 0
    for ch in a:
        if ch in '([': depth += 1
        elif ch in ')]': depth -= 1
        elif depth == 0 and ch in ' >+~': return False
    bare = re.sub(r'\((?:[^()]|\([^()]*\))*\)|\[[^\]]*\]', '', a)
    bare = re.sub(r'::?[\w-]+', '', bare)
    return bool(re.search(r'[#.][\w-]|^[a-zA-Z]', bare))

def expand_selector_list(sel_list):
    out, changed = [], False
    for sel in split_top(sel_list):
        s = sel.strip()
        k = find_key_is(s)
        if k:
            head, args, tail = k
            if len({spec(a) for a in args}) == 1:
                out += [head + a + tail for a in args]; changed = True; continue
            # different specificities: each choice X becomes :where(X):is(<all the choices>), which
            # matches exactly what X matched, keeps the original specificity (that of the :is), and
            # is filed under X's class, id or tag. Only for choices that are a single compound.
            if all(is_compound(a) for a in args):
                inner = ', '.join(args)
                out += [f'{head}:where({a}):is({inner}){tail}' for a in args]; changed = True; continue
        out.append(s)
    return out, changed

def process(css):
    res, i, n = [], 0, 0
    # rewrite selector preludes (text before '{' that isn't an at-rule)
    def repl(m):
        nonlocal n
        pre = m.group(1)
        lead = pre[:len(pre) - len(pre.lstrip())]
        body = pre.strip()
        if not body or body.startswith('@') or body.endswith('%') or body in ('from', 'to'): return m.group(0)
        sels, ch = expand_selector_list(body)
        if not ch: return m.group(0)
        n += 1
        return lead + ',\n'.join(sels) + ' {'
    # protect comments
    parts = re.split(r'(/\*.*?\*/)', css, flags=re.S)
    for idx, p in enumerate(parts):
        if idx % 2: continue
        parts[idx] = re.sub(r'([^{};]*?)\{', repl, p)
    return ''.join(parts), n

if __name__ == '__main__':
    tot = 0
    for f in sys.argv[2:]:
        css = open(f).read(); new, n = process(css)
        if n:
            tot += n; print(f'{n:4d} rules  {f}')
            if sys.argv[1] == 'write': open(f, 'w').write(new)
    print('total', tot)
