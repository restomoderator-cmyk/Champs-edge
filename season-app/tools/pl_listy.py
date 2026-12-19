#!/usr/bin/env python3
"""Листы «до / после» из двух обходов tools/pl_tour.js (одни и те же имена снимков).
Запуск: python3 tools/pl_listy.py <папка до> <папка после> <папка листов> [имена через запятую]
На листе 4 экрана: слева было, справа стало. Подписи по-русски."""
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont
do, posle, out = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)
def idx(d): return {os.path.basename(f)[4:-4]: f for f in sorted(glob.glob(d + '/*.png'))}
A, B = idx(do), idx(posle)
names = sys.argv[4].split(',') if len(sys.argv) > 4 else [n for n in B if n in A]
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
except Exception: font = ImageFont.load_default()
per = 4; k = 0
for i in range(0, len(names), per):
    part = [n for n in names[i:i + per] if n in A and n in B]
    if not part: continue
    a0 = Image.open(A[part[0]]); w, h = a0.size
    sh = Image.new('RGB', (len(part) * (2 * w + 30) + 10, h + 60), (24, 20, 37)); d = ImageDraw.Draw(sh)
    for j, n in enumerate(part):
        x = 10 + j * (2 * w + 30)
        sh.paste(Image.open(A[n]).convert('RGB'), (x, 50)); sh.paste(Image.open(B[n]).convert('RGB'), (x + w + 6, 50))
        d.text((x, 4), n, fill=(254, 231, 97), font=font); d.text((x, 26), 'было в игре', fill=(192, 203, 220), font=font); d.text((x + w + 6, 26), 'стало', fill=(99, 199, 77), font=font)
    k += 1; f = '%s/Было и стало, лист %02d.png' % (out, k); sh.save(f, optimize=True); print(f, part)
