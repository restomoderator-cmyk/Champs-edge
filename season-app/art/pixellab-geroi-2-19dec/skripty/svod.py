"""Сведение ответа PixelLab (точка 2x2) к 1x. Цвет блока: самый частый; прозрачность: большинство. Тёмные точки рядом с #181425 приводятся к #181425."""
from PIL import Image
from collections import Counter
K = (24, 20, 37)
def down(path_or_im):
    a = (Image.open(path_or_im) if isinstance(path_or_im, str) else path_or_im).convert("RGBA")
    w, h = a.width // 2, a.height // 2; o = Image.new("RGBA", (w, h), (0, 0, 0, 0)); p = a.load(); q = o.load(); bad = 0
    for y in range(h):
        for x in range(w):
            c = [p[2*x+i, 2*y+j] for i in (0, 1) for j in (0, 1)]
            op = [v for v in c if v[3] > 127]
            if len(op) < 2: continue
            if len(op) == 2 and len(c) == 4: bad += 1
            v = Counter(op).most_common(1)[0][0]
            if len(set(op)) > 1: bad += 1
            r, g, b = v[:3]
            if abs(r-24)+abs(g-20)+abs(b-37) < 30: r, g, b = K
            q[x, y] = (r, g, b, 255)
    return o, bad
if __name__ == "__main__":
    import sys
    for f in sys.argv[1:]:
        o, bad = down(f); print(f, o.size, "блоков не по сетке:", bad)
