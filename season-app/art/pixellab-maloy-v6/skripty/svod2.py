"""Сведение этого круга: как svod.py, плюс чистка остатков тёмного контура.
Тёмная точка (#181425), которая касается прозрачного фона, это остаток обводки: красится в цвет соседа (кожа, тень кожи, волосы)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import svod
from PIL import Image
R = svod.R
INK = (0x18, 0x14, 0x25)
def bez_kontura(o):
    px = o.load(); w, h = o.size; n = 0
    for _ in range(3):
        ch = []
        for y in range(h):
            for x in range(w):
                if not px[x, y][3] or px[x, y][:3] != INK: continue
                nb = [px[x+dx, y+dy] if 0 <= x+dx < w and 0 <= y+dy < h else (0, 0, 0, 0) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))]
                if any(p[3] == 0 for p in nb):
                    c = [p[:3] for p in nb if p[3] and p[:3] != INK]
                    if c: ch.append((x, y, max(set(c), key=c.count)))
        for x, y, c in ch: px[x, y] = c + (255,)
        n += len(ch)
        if not ch: break
    return o, n
def kadr(f, zapret=()):
    full = list(svod.PAL); svod.PAL[:] = [c for c in full if c not in zapret]
    o = svod.brovi(svod.svesti(f)); svod.PAL[:] = full
    return bez_kontura(o)
