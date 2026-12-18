#!/usr/bin/env python3
"""Общее для «Малой v3»: палитра игры, сетка из букв, сведение 2x -> 1x, лист сравнения."""
import os
from collections import Counter
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
# буквы сеток: A волосы светлые, B волосы тёмные, C кожа, D тень кожи, E тёмное (глаз), F белое, W бровь (решение владельца: #6E4A34)
L = {"A": "4C3426", "B": "3C1C0F", "C": "E8B796", "D": "C98A5E", "E": "181425", "F": "FFFFFF", "W": "6E4A34",
     "H": "2CE8F5", "I": "22B8C8", "J": "A8F0F5", "K": "1E96A0", "G": "C0CBDC", "T": "23BAC4", "U": "1D979F", "S": "565656"}
RGB = {k: hx(v) for k, v in L.items()}
HAIR, HAIR2, SKIN, SHADE, DARK, WHITE, BROW = (RGB[k] for k in "ABCDEFW")
PAL = list(RGB.values()) + [hx("262B44")]
def grid(rows, w=40):
    im = Image.new("RGBA", (w, len(rows))); px = im.load()
    for y, r in enumerate(rows):
        assert len(r) == w, (y, len(r), r)
        for x, ch in enumerate(r):
            if ch != ".": px[x, y] = RGB[ch] + (255,)
    return im
def half(im):
    im = im.convert("RGBA"); o = Image.new("RGBA", (im.width // 2, im.height // 2)); p = im.load(); q = o.load()
    for y in range(o.height):
        for x in range(o.width):
            q[x, y] = Counter(p[2 * x + i, 2 * y + j] for i in (0, 1) for j in (0, 1)).most_common(1)[0][0]
    return o
def dist(a, b): return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5
def snap(im, extra=None, thr=22):
    """Ближайший цвет палитры игры, если ближе thr; прочие (слеза, румянец, рот) собираются в общие группы extra. Полупрозрачное убирается."""
    extra = [] if extra is None else extra
    im = im.convert("RGBA"); px = im.load(); mp = {}
    for y in range(im.height):
        for x in range(im.width):
            p = px[x, y]
            if p[3] < 128: px[x, y] = (0, 0, 0, 0); continue
            c = p[:3]
            if c not in mp:
                b = min(PAL, key=lambda q: dist(c, q))
                if dist(c, b) > thr:
                    e = min(extra, key=lambda q: dist(c, q)) if extra else None
                    if e is None or dist(c, e) > 24: extra.append(c); e = c
                    b = e
                mp[c] = b
            px[x, y] = mp[c] + (255,)
    return im
def x2(im, k=2): return im.resize((im.width * k, im.height * k), Image.NEAREST)
def font(sz=16):
    for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",):
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()
def sheet(rows, out, k=8, cell=None, title=None, bg=(38, 43, 68)):
    """rows: список строк; строка = список (подпись, картинка или None). Все картинки крупно, без сглаживания, в одном масштабе k."""
    cw = cell[0] if cell else max(im.width for r in rows for _, im in r if im) * k + 16
    ch = cell[1] if cell else max(im.height for r in rows for _, im in r if im) * k + 30
    W = max(len(r) for r in rows) * cw + 8; H = len(rows) * ch + (34 if title else 4)
    s = Image.new("RGBA", (W, H), bg + (255,)); d = ImageDraw.Draw(s); f = font(15)
    y0 = 34 if title else 4
    if title: d.text((8, 6), title, fill=(254, 231, 97), font=font(18))
    for j, r in enumerate(rows):
        for i, (cap, im) in enumerate(r):
            d.text((i * cw + 8, y0 + j * ch), cap, fill=(254, 231, 97), font=f)
            if im: s.alpha_composite(x2(im.convert("RGBA"), k), (i * cw + 8, y0 + j * ch + 22))
    os.makedirs(os.path.dirname(out), exist_ok=True); s.save(out); return out
