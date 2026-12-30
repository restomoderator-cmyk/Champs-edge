#!/usr/bin/env python3
"""Проверка готовой библиотеки: python3 proverit.py <папка библиотеки>"""
import csv, glob, hashlib, os, re, sys, tempfile, zipfile
from PIL import Image
L = sys.argv[1]; APP = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); bad = []; md = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
A = {os.path.basename(p): p for p in glob.glob(APP + '/assets/*.png')}; O = glob.glob(L + '/Оригиналы/**/*.png', recursive=True); T = {os.path.basename(p): p for p in glob.glob(APP + '/blender/out/tex/*.png')}
for p in O:
    n = os.path.basename(p); src = A.get(n) if 'Вид от первого лица' not in p else T.get(n)
    if not src or md(src) != md(p): bad.append('оригинал отличается: ' + n)
no = re.findall(r'^  (\S+\.png)$', open(L + '/Не вошло (не используется в игре).txt', encoding='utf-8').read(), re.M); inn = [os.path.basename(p) for p in O if 'Вид от первого лица' not in p]
if sorted(no + inn) != sorted(A): bad.append('вошло и не вошло не складываются в assets')
D = L + '/Для Диска'; tsv = [l.split('\t') for l in open(D + '/Список для Диска.tsv', encoding='utf-8').read().splitlines()[1:]]; tot = 0
if sorted(r[0] for r in tsv) + ['Список для Диска.tsv'] != sorted(set(os.listdir(D)) - {'Список для Диска.tsv'}) + ['Список для Диска.tsv']: bad.append('список и папка не совпадают')
for f in os.listdir(D): z = os.path.getsize(D + '/' + f); tot += z; bad += ['больше 950 КБ: ' + f] if z >= 950 * 1000 else []
for n, z, h, t in tsv: bad += ['не та сумма: ' + n] if md(D + '/' + n) != h or os.path.getsize(D + '/' + n) != int(z) else []
with tempfile.TemporaryDirectory() as tmp:
    for f in glob.glob(D + '/*.zip'):
        with zipfile.ZipFile(f) as z: bad += ['битый архив: ' + f] if z.testzip() else []; z.extractall(tmp)
    for d in ('Оригиналы', 'Анимации', 'Снимки экранов', 'Каталог.html'):
        for p in glob.glob(L + '/' + d + '/**/*.*', recursive=True) or [L + '/' + d]:
            q = tmp + '/' + os.path.relpath(p, L)
            if not os.path.exists(q) or md(q) != md(p): bad.append('нет в архивах: ' + p)
for p in glob.glob(L + '/Листы/*.png'): im = Image.open(p); bad += ['лист: ' + p] if im.width > 2400 or os.path.getsize(p) > 950 * 1000 else []
for p in glob.glob(L + '/Анимации/**/*.gif', recursive=True): bad += ['не движется: ' + p] if Image.open(p).n_frames < 2 else []
for p in glob.glob(L + '/*.*'): bad += ['длинное тире: ' + p] if '\u2014' in open(p, encoding='utf-8').read() else []
rows = list(csv.DictReader(open(L + '/Каталог.csv', encoding='utf-8-sig'), delimiter=';')); bad += ['каталог и оригиналы не сходятся'] if len(rows) != len(O) else []
print('оригиналов', len(O), 'не вошло', len(no), 'источник не установлен', sum(r['Источник'] == 'не установлено' for r in rows), 'для Диска', len(os.listdir(D)), 'файлов', round(tot / 1e6, 1), 'МБ'); print('ОШИБКИ', bad) if bad else print('ВСЁ СХОДИТСЯ'); sys.exit(bool(bad))
