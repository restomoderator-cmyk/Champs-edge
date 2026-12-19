"""Общее для сборки: сетка 2x -> 1x, палитра, листы. Кодом ничего не дорисовывается."""
import os
from collections import Counter
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = "/home/user/Champs-edge/season-app/assets/"
OT = ROOT + "/ответы/"; OUT = ROOT + "/assets/"; K2 = ROOT + "/kadry-2x/"
for d in (OUT, K2): os.makedirs(d, exist_ok=True)
def down2(im, thr=128):
    """2x -> 1x: лучший сдвиг сетки, в клетке берётся самый частый цвет"""
    im = im.convert("RGBA"); px = im.load(); W, H = im.size; best = None
    for oy in (0, 1):
        for ox in (0, 1):
            bad = 0; out = Image.new("RGBA", (W // 2, H // 2), (0, 0, 0, 0)); o = out.load()
            for y in range(H // 2):
                for x in range(W // 2):
                    c = [px[min(W - 1, max(0, x * 2 + ox - (1 if ox else 0) + i)), min(H - 1, max(0, y * 2 + oy - (1 if oy else 0) + j))] for j in (0, 1) for i in (0, 1)]
                    c = [(p[:3] + (255,)) if p[3] >= thr else (0, 0, 0, 0) for p in c]; m = Counter(c).most_common(1)[0]
                    if m[1] < 4: bad += 1
                    o[x, y] = m[0]
            if best is None or bad < best[0]: best = (bad, out)
    return best[1]
def quant(im, pal):
    im = im.convert("RGBA"); px = im.load(); cache = {}
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a < 128: px[x, y] = (0, 0, 0, 0); continue
            k = (r, g, b)
            if k not in cache: cache[k] = min(pal, key=lambda c: (c[0] - r) ** 2 * 2 + (c[1] - g) ** 2 * 4 + (c[2] - b) ** 2 * 3)
            px[x, y] = cache[k] + (255,)
    return im
def palette(*files):
    s = set()
    for f in files:
        for p in Image.open(f).convert("RGBA").getdata():
            if p[3] > 127: s.add(p[:3])
    return sorted(s)
def clean(im):
    w, h = im.size; px = im.load(); seen = set(); comps = []
    for y in range(h):
        for x in range(w):
            if px[x, y][3] and (x, y) not in seen:
                st = [(x, y)]; seen.add((x, y)); c = []
                while st:
                    a, b = st.pop(); c.append((a, b))
                    for u in (a - 1, a, a + 1):
                        for v in (b - 1, b, b + 1):
                            if 0 <= u < w and 0 <= v < h and px[u, v][3] and (u, v) not in seen: seen.add((u, v)); st.append((u, v))
                comps.append(c)
    if comps:
        big = max(len(c) for c in comps)
        for c in comps:
            if len(c) < max(6, big // 40):
                for a, b in c: px[a, b] = (0, 0, 0, 0)
    return im
def save(name, im):
    im.save(OUT + name + ".png"); im.resize((im.width * 2, im.height * 2), 0).save(K2 + name + ".png"); return im
def font(n=14):
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()
def sheet(path, title, rows, z=3, bg=(38, 43, 68)):
    """rows: [(подпись, [(подпись кадра, картинка)...])]"""
    F = font(15); f = font(12); pad = 14; W = 0; H = 40
    for cap, items in rows:
        W = max(W, pad + sum(im.width * z + pad for _, im in items)); H += 26 + max(im.height * z for _, im in items) + 22
    W = max(W, 700); s = Image.new("RGB", (W, H), bg); d = ImageDraw.Draw(s); d.text((pad, 10), title, fill="#fee761", font=font(18)); y = 40
    for cap, items in rows:
        d.text((pad, y), cap, fill="#ffffff", font=F); y += 24; x = pad; hh = max(im.height * z for _, im in items)
        for c, im in items:
            im = im.convert("RGBA"); big = im.resize((im.width * z, im.height * z), 0); s.paste(big, (x, y), big); d.text((x, y + hh + 3), c, fill="#c0cbdc", font=f); x += big.width + pad
        y += hh + 24
    s.save(path); return s
