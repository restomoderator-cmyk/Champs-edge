"""Снять сетку с кадров владельца: шаг 9.31 экранной точки на точку арта, медиана середины клетки,
фон #FF00FF в прозрачный, цвета сведены в группы (палитра из самой картинки). Выход: сырой лист 1x."""
import sys
from PIL import Image
import numpy as np
SRC, OUT = sys.argv[1], sys.argv[2]
a = np.asarray(Image.open(SRC).convert("RGB")).astype(int)
P, OX, OY = 9.31, 2.3, 2.4
W = int((a.shape[1] - OX) / P); H = int((a.shape[0] - OY) / P)
o = np.zeros((H, W, 4), np.uint8)
for j in range(H):
    for i in range(W):
        x0, y0 = OX + i * P, OY + j * P
        c = a[int(round(y0 + 2.5)):int(round(y0 + P - 2.5)), int(round(x0 + 2.5)):int(round(x0 + P - 2.5))].reshape(-1, 3)
        m = np.median(c, axis=0)
        if m[0] > 170 and m[2] > 170 and m[1] < 110: continue
        o[j, i] = (*m.astype(int), 255)
Image.fromarray(o).save(OUT)
print(W, H)
