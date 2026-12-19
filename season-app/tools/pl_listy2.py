#!/usr/bin/env python3
"""Листы «было / стало» по снимкам обхода tools/pl_tour2.js (19.12.2026 днём).
python3 tools/pl_listy2.py <папка снимков «было»> <папка снимков «стало»> <куда класть листы> [пар на лист = 8]
Пары собираются по одинаковым именам снимков; снимок без пары (экрана раньше не было) идёт один. Имя листа: раздел и номер."""
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont
try: FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15); FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11)
except Exception: FB = FS = None
A, B, OUT = sys.argv[1], sys.argv[2], sys.argv[3]; PER = int(sys.argv[4]) if len(sys.argv) > 4 else 8
os.makedirs(OUT, exist_ok=True)
names = sorted(os.path.basename(f)[:-4] for f in glob.glob(B + '/*.png'))
groups = {}
for n in names: groups.setdefault(n.split('-')[0], []).append(n)
SEC = {'room': 'Раздевалки', 'mesto': 'Места сцен', 'lico': 'Лица', 'arena': 'Арены, длинный лёд', 'm8': 'Матч в 8 сторон, финты, буллиты', 'ded': 'Путь Деда', 'day': 'Матч дня', 'yard': 'Двор и альбом', 'games': 'Игры двора и квиз', 'small': 'Шкафчик, неделя, сезоны, кубок'}
SC = 0.5
def load(d, n):
    f = d + '/' + n + '.png'
    if not os.path.exists(f): return None
    im = Image.open(f).convert('RGB'); return im.resize((int(im.width * SC), int(im.height * SC)), Image.LANCZOS)
made = 0
for g, lst in groups.items():
    for k in range(0, len(lst), PER):
        ch = lst[k:k + PER]; pairs = [(n, load(A, n), load(B, n)) for n in ch]
        w = pairs[0][2].width; h = pairs[0][2].height; cw = w * 2 + 14; cols = min(4, len(pairs)); rows = (len(pairs) + cols - 1) // cols
        o = Image.new('RGB', (cols * cw + 6, rows * (h + 30) + 30), (24, 20, 37)); d = ImageDraw.Draw(o)
        d.text((8, 6), '%s. Слева было, справа стало. Лист %d' % (SEC.get(g, g), k // PER + 1), fill=(254, 231, 97), font=FB)
        for i, (n, a, b) in enumerate(pairs):
            x = 6 + (i % cols) * cw; y = 30 + (i // cols) * (h + 30)
            d.text((x, y), n[:46], fill=(192, 203, 220), font=FS)
            if a: o.paste(a, (x, y + 14))
            else: d.text((x + 10, y + 60), 'раньше такого\nэкрана не было', fill=(139, 155, 180), font=FS)
            o.paste(b, (x + w + 4, y + 14))
        o.save('%s/%s-%02d.png' % (OUT, g, k // PER + 1)); made += 1
print('листов', made, 'снимков', len(names))
