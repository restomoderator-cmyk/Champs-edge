# Собирает docs/en-sverka-17dec.md: список новых и изменённых строк (из en-extra.json) по разделам игры.
# Запуск из season-app: python3 tools/perevod/pachki-17dec/sverka_doc.py
import json, collections, re, os
H = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(H + '/diff.json')); ex = json.load(open(H + '/../en-extra.json'))
mod = {k: v[0][0] for k, v in d['new'].items()}
g = collections.defaultdict(list)
for k, v in ex.items():
    m = mod.get(k) or mod.get(re.sub(r'\{[^}]*\}', '{}', k)) or 'составные строки и найденное при обходе экранов и прогонах ботов'
    g[m].append((k, v))
names = {'engine/base': 'Движок и общие экраны', 'scenes-next.js': 'Сцены', 'extras-next.js': 'Шкафчик, подарки, мелочи'}
esc = lambda s: str(s).replace('|', '\\|').replace('\n', ' ')
p = 'docs/en-sverka-17dec.md'; old = open(p, encoding='utf-8').read()
head = old.split('## Полный список новых и изменённых строк')[0]
head = re.sub(r'после 11 декабря\): \d+\.', 'после 11 декабря): %d.' % len(ex), head)
o = [head.rstrip('\n') + '\n', '## Полный список новых и изменённых строк\n']
for m in sorted(g, key=lambda x: -len(g[x])):
    o.append('### %s (%d)\n' % (names.get(m, m), len(g[m]))); o.append('| Русский | English |\n|---|---|')
    for k, v in g[m]: o.append('| %s | %s |' % (esc(k), esc(v)))
    o.append('')
open(p, 'w', encoding='utf-8').write('\n'.join(o)); print(len(ex))
