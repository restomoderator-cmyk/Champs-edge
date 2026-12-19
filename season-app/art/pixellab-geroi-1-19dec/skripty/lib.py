"""Общее для героев 1: вход (игровой спрайт с удвоенной точкой), сведение ответа 2x в 1x, палитра."""
import os, sys
from PIL import Image
from collections import Counter
A = "/home/user/Champs-edge/season-app/assets/"
ART = "/home/user/Champs-edge/season-app/art/"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OFF = {"hero2": 4, "hero3": 0, "hero4": 0, "kid": 12, "hero": 10, "grandfather": 0}   # artOff стоячей позы
STAND = {"hero": "stand_kit"}
INK = (0x18, 0x14, 0x25, 255)
def op(f): return Image.open(f).convert("RGBA")
def frame40(hero, emo, pose=None, dy=0, h=40):
    """Кадр 40xh: верх стоячей фигуры и игровое лицо на своём месте. dy: сдвиг вниз (место под контур)."""
    b = op(A + f"ch_{hero}_{pose or STAND.get(hero, 'stand')}.png"); f = op(A + f"fc_{hero}_{emo}.png")
    c = Image.new("RGBA", (40, 84 + 8)); c.alpha_composite(b, (0, 0)); c.alpha_composite(f, (0, OFF[hero]))
    top = max(0, OFF[hero] - 2); dy = 3 - (OFF[hero] - top)   # старая макушка всегда в строке 3 кадра
    out = Image.new("RGBA", (40, h)); out.alpha_composite(c.crop((0, top, 40, top + h)), (0, dy)); return out
def pal(hero):
    """Палитра героя: все цвета его игровых файлов + контур, белый, брови."""
    import glob
    s = palette(*[op(f) for f in glob.glob(A + f"fc_{hero}_*.png") + glob.glob(A + f"ch_{hero}_*.png")])
    s |= {INK[:3], (255, 255, 255)}
    if hero in ("hero", "hero2", "hero3"): s.add((0x6E, 0x4A, 0x34))
    return sorted(s)
def clean(hero, im): return snap(down(im), pal(hero))
def x2(im): return im.resize((im.width * 2, im.height * 2), Image.NEAREST)
def down(im):
    """Ответ PixelLab на сетке 2x2 в 1x: в каждой клетке берётся самый частый цвет; полупрозрачное в прозрачное."""
    im = im.convert("RGBA"); w, h = im.width // 2, im.height // 2; o = Image.new("RGBA", (w, h)); p = im.load(); q = o.load()
    for y in range(h):
        for x in range(w):
            c = Counter(p[x * 2 + i, y * 2 + j] for i in (0, 1) for j in (0, 1)).most_common(1)[0][0]
            q[x, y] = c if c[3] > 127 else (0, 0, 0, 0)
    return o
def snap(im, pal):
    """Цвета к палитре (ближайший)."""
    q = im.load()
    for y in range(im.height):
        for x in range(im.width):
            c = q[x, y]
            if c[3] < 128: q[x, y] = (0, 0, 0, 0); continue
            q[x, y] = min(pal, key=lambda k: (k[0]-c[0])**2 + (k[1]-c[1])**2 + (k[2]-c[2])**2)[:3] + (255,)
    return im
def palette(*ims):
    s = set()
    for im in ims:
        for c in im.getdata():
            if c[3] > 127: s.add(c[:3])
    return s
def sheet(rows, scale=6, bg=(58, 62, 88, 255), gap=4):
    """rows: список списков картинок. Лист NEAREST."""
    W = max(sum(i.width + gap for i in r) for r in rows); H = sum(max(i.height for i in r) + gap for r in rows)
    s = Image.new("RGBA", (W + gap, H + gap), bg); y = gap
    for r in rows:
        x = gap
        for i in r: s.alpha_composite(i.convert("RGBA"), (x, y)); x += i.width + gap
        y += max(i.height for i in r) + gap
    return s.resize((s.width * scale, s.height * scale), Image.NEAREST)
