#!/usr/bin/env python3
"""Игровой шлем (рисунок из пакета художницы season-app/art/designer-18dec/maloy-shlem: игровой шлем, увеличенный вдвое)
надевается КОДОМ на наше лицо Малого: слой шлема (всё, кроме лица в вырезе) вырезается из рисунка, уменьшается
до размера нашей головы и кладётся поверх нашего кадра без шлема. Это черновой вход для PixelLab (он только чистит точки).
    shlem.py sloy <рисунок 64x64> <слой.png>      # слой шлема с прозрачным вырезом лица
"""
import sys
from PIL import Image
def is_skin(p):
    r, g, b, a = p
    return a > 128 and r > 150 and 90 < g < 215 and 60 < b < 180 and r - b > 40
def sloy(src):
    im = Image.open(src).convert("RGBA"); px = im.load(); W, H = im.size
    # лицо: кожа и всё, что внутри неё (глаза, брови, рот), заливкой от центра выреза; шлем, ремешок и ухо остаются
    hole = set(); st = [(36, 30)]
    def passable(p):
        r, g, b, a = p
        if a < 128: return False
        if min(r, g, b) > 180 and max(r, g, b) - min(r, g, b) < 40: return False   # белое и серое шлема
        if b > r + 30: return False                                              # бирюза
        return True
    while st:
        x, y = st.pop()
        if (x, y) in hole or not (0 <= x < W and 0 <= y < 47) or not passable(px[x, y]): continue
        hole.add((x, y)); st += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    out = im.copy(); o = out.load()
    for y in range(H):
        for x in range(W):
            if (x, y) in hole or y >= 47: o[x, y] = (0, 0, 0, 0)
    return out, hole
if __name__ == "__main__":
    if sys.argv[1] == "sloy":
        out, hole = sloy(sys.argv[2]); out.save(sys.argv[3])
        xs = [x for x, y in hole]; ys = [y for x, y in hole]; print("вырез", min(xs), max(xs), min(ys), max(ys))

def half(im):
    """2x -> 1x: самый частый цвет в каждом квадрате 2x2."""
    from collections import Counter
    im = im.convert("RGBA"); o = Image.new("RGBA", (im.width // 2, im.height // 2)); p = im.load(); q = o.load()
    for y in range(o.height):
        for x in range(o.width):
            q[x, y] = Counter(p[2 * x + i, 2 * y + j] for i in (0, 1) for j in (0, 1)).most_common(1)[0][0]
    return o
def is_hair(p):
    r, g, b, a = p
    return a > 128 and r < 110 and r > b and g < 80
def nadet(base2x, sloy_png, out, s, ox, oy, dy, W=40, H=40, sy=None, bx=0):
    """base2x: наш кадр без шлема (точка удвоена); слой шлема уменьшается в s раз (по высоте в sy) и кладётся в (ox, oy);
    лицо сдвигается вниз на dy. Волосы вне шлема убираются, под козырьком остаётся чёлка."""
    b = half(Image.open(base2x)); L = Image.open(sloy_png).convert("RGBA")
    bb = L.getbbox(); L = L.crop(bb)
    L = L.resize((round(L.width * s), round(L.height * (sy or s))), Image.NEAREST)
    c = Image.new("RGBA", (W, H)); c.alpha_composite(b, (bx, dy)); px = c.load(); lp = L.load()
    for y in range(H):
        for x in range(W):
            lx, ly = x - ox, y - oy
            inside = 0 <= lx < L.width and 0 <= ly < L.height
            if is_hair(px[x, y]):
                # волосы остаются только чёлкой: под шлемом, в пределах его ширины
                above = inside and any(lp[lx, j][3] > 128 for j in range(0, ly))
                if not above: px[x, y] = (0, 0, 0, 0)
    c.alpha_composite(L, (ox, oy))
    c.save(out.replace(".png", "_1x.png")); c.resize((W * 2, H * 2), Image.NEAREST).save(out)
if __name__ == "__main__" and sys.argv[1] == "nadet":
    a = sys.argv
    nadet(a[2], a[3], a[4], float(a[5]), int(a[6]), int(a[7]), int(a[8]), W=int(a[9]) if len(a) > 9 else 40, bx=int(a[10]) if len(a) > 10 else 0)
