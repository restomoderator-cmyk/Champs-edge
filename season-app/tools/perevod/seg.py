import json, re, html, collections
R = json.load(open('raw.json'))
CYR = re.compile('[А-Яа-яЁё]')
INLINE = re.compile(r'^</?(b|i|em|strong|u|br|s|small|mark)\b', re.I)
def segs(txt):
    # split on non-inline tags
    out = []; cur = ''; pos = 0
    for m in re.finditer(r'<[^<>]*>', txt):
        cur += txt[pos:m.start()]; tag = m.group(0); pos = m.end()
        if INLINE.match(tag): cur += re.sub(r'\s+(class|style)="[^"]*"', '', tag)
        else:
            attrs = re.findall(r'(aria-label|placeholder|title|alt)="([^"]*)"', tag)
            for a, v in attrs:
                if CYR.search(v): out.append(('attr:' + a, v))
            out.append(('t', cur)); cur = ''
    cur += txt[pos:]; out.append(('t', cur))
    return out
items = []
for r in R:
    for kind, s in segs(r['txt']):
        s2 = html.unescape(s)
        # strip stray partial tag fragments
        s2 = re.sub(r'^[^<]*?">', '', s2) if re.match(r'^[^<А-Яа-яЁё]*">', s2) else s2
        s2 = s2.strip()
        if not CYR.search(re.sub('\u0001\\d+\u0002', '', s2)): continue
        items.append(dict(r, seg=s2, kind=kind))
print(len(items))
c = collections.Counter(i['skip'] for i in items); print(c)
json.dump(items, open('items.json', 'w'), ensure_ascii=False)
