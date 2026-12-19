#!/usr/bin/env python3
"""Правка после проверки в игре (19.12.2026): у Президента в усмешке красноватые точки на щеке (ямочка) читались как грязь.
Точки цвета рта, не связанные с самим ртом, перекрашиваются в тень кожи. Запуск: python3 tools/pl_fix_faces.py (после tools/pl_install.py)."""
import os
from PIL import Image
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RED = (155, 82, 81, 255); SKIN = (221, 154, 123, 255)
for n in ('fc_president_smirk_c.png', 'fc_president_smirk_o.png'):
    f = here + '/assets/' + n; im = Image.open(f).convert('RGBA'); px = im.load(); w, h = im.size
    seen = set(); comps = []
    for y in range(h):
        for x in range(w):
            if px[x, y] == RED and (x, y) not in seen:
                st = [(x, y)]; seen.add((x, y)); comp = []
                while st:
                    a, b = st.pop(); comp.append((a, b))
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            u, v = a + dx, b + dy
                            if 0 <= u < w and 0 <= v < h and (u, v) not in seen and px[u, v][3] and px[u, v] != (232, 183, 150, 255) and px[u, v] != SKIN and px[u, v] != (201, 138, 94, 255) and px[u, v][:3] != (24, 20, 37):
                                seen.add((u, v)); st.append((u, v))
                comps.append(comp)
    comps.sort(key=len, reverse=True); k = 0
    for comp in comps[1:]:
        for a, b in comp:
            if px[a, b] == RED: px[a, b] = SKIN; k += 1
    im.save(f); print(n, 'точек перекрашено', k)
