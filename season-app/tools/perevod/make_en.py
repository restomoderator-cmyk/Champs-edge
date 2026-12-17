"""Собирает словарь английской версии игры: season-app/en-data.json.
Источники (в порядке силы): tools/perevod/en-extra.json (новые и исправленные строки, 17 декабря) > таблица переводчика
docs/perevod/sezon-tekst-ru-en-PEREVOD-11dec.xlsx (листы с текстом) > лист «Словарь».
Запуск: python3 tools/perevod/make_en.py   (нужен openpyxl). Потом python3 build_next.py."""
import json, os, re, sys
T = os.path.dirname(os.path.abspath(__file__)); APP = os.path.dirname(os.path.dirname(T))
CYR = re.compile('[А-Яа-яЁё]')
def norm(s): return re.sub(r'\s+', ' ', str(s).replace('\u00a0', ' ')).strip()
def en_clean(s): return norm(s).replace('\u201c', '"').replace('\u201d', '"').replace('\u2018', "'").replace('\u2019', "'").replace('\u2014', ':').replace('\u00ab', '"').replace('\u00bb', '"')
x, p, bad = {}, {}, []
def add(ru, en, src):
    ru = norm(ru); en = en_clean(en)
    if not ru or not CYR.search(ru): return
    if CYR.search(re.sub(r'\{[^}]*\}', '', en)): bad.append((src, 'в английском остались русские буквы', ru[:60])); return
    names = re.findall(r'\{([^}]*)\}', ru)
    if not names:
        x[ru] = en
        m1 = re.match(r'^<(b|i)>([^<]*)</\1>$', ru); m2 = re.match(r'^<(b|i)>([^<]*)</\1>$', en)   # кнопка целиком в жирном: та же надпись без меток
        if m1 and m2 and m1.group(2) not in x: x[m1.group(2)] = m2.group(2)
        return
    key = re.sub(r'\{[^}]*\}', '{}', ru)
    if len(CYR.findall(key)) < 2 or '[^' in key: return
    used = {}
    def sub(m):
        n = m.group(1)
        if n.isdigit(): return m.group(0)
        if n not in names: bad.append((src, 'в английском подстановка, которой нет в русском: {%s}' % n, ru[:60])); return ''
        return '{%d}' % names.index(n)
    p[key] = re.sub(r'\{([^}]*)\}', sub, en)
cache = T + '/xlsx-rows.json'
xl = APP + '/docs/perevod/sezon-tekst-ru-en-PEREVOD-11dec.xlsx'
try:
    import openpyxl
    wb = openpyxl.load_workbook(xl); rows = []
    for ws in wb:
        if ws.title == 'Как заполнять': continue
        hdr = list(next(ws.iter_rows(min_row=1, max_row=1, values_only=True)))
        for r in ws.iter_rows(min_row=2, values_only=True):
            d = dict(zip(hdr, r)); rows.append([ws.title, d.get('№') or '', d.get('Русский') or d.get('Русский термин') or '', d.get('English') or ''])
except ImportError:
    rows = json.load(open(cache, encoding='utf-8'))
for sheet, num, ru, en in rows:
    if sheet != 'Словарь' or '(' in str(ru) or not en or '/' in str(en): continue
    add(ru, en, 'Словарь')
for sheet, num, ru, en in rows:
    if sheet == 'Словарь' or not en: continue
    add(ru, en, num)
nx = len(x) + len(p)
ex = T + '/en-extra.json'
if os.path.exists(ex):
    for ru, en in json.load(open(ex, encoding='utf-8')).items():
        if ru.startswith('//'): continue
        add(ru, en, 'en-extra')
out = {'x': x, 'p': sorted(([k, v] for k, v in p.items()), key=lambda q: -len(q[0]))}
json.dump(out, open(APP + '/en-data.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('строк целиком: %d, шаблонов: %d (из таблицы %d, остальное из en-extra.json)' % (len(x), len(p), nx))
for b in bad: print('ВНИМАНИЕ:', *b)
