import json, re
U = json.load(open('u.json')); S = json.load(open('seen.json'))
frags = set()
for k, v in U.items():
    t = re.sub(r'<[^>]*>', '\n', v['ru'])
    for p in re.split(r'\{[^}]*\}|\n|¶', t):
        p = p.strip()
        if len(p) >= 2 and re.search('[А-Яа-яЁё]', p): frags.add(p.lower())
frags = sorted(frags, key=len, reverse=True)
miss = {}
for line, wh in S.items():
    l = line.lower()
    for f in frags:
        if len(l) < 2: break
        if f in l: l = l.replace(f, ' ')
    rest = re.sub(r'[^а-яё]', '', l)
    if len(rest) >= 2: miss[line] = (rest, wh)
print(len(S), 'не покрыто', len(miss))
for k, (r, w) in sorted(miss.items(), key=lambda x: x[1][1][0]): print(repr(k[:120]), '|', r[:40], '|', w[0])
big = '\n'.join(re.sub(r'\s+', ' ', re.sub(r'<[^>]*>', ' ', v['ru'])).lower() for v in U.values())
big2 = re.sub(r'\{[^}]*\}', '\u0000', big)
left = {}
for line, (r, w) in miss.items():
    l = re.sub(r'\s+', ' ', line.lower()).strip()
    chunks = [c.strip() for c in re.split(r'\d+|малой|метеор', l) if re.search('[а-яё]{2}', c)]
    if all(c in big for c in chunks): continue
    left[line] = w
print('после проверки переносов не найдено', len(left))
for k, w in left.items(): print(repr(k), w[:2])
json.dump(left, open('notfound.json', 'w'), ensure_ascii=False)
