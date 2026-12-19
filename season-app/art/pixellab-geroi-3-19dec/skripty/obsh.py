"""Общее: пути, входы 2x, сведение ответа 2x к 1x."""
import warnings; warnings.simplefilter("ignore")
import os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
A = "/home/user/Champs-edge/season-app/assets/"
ART = "/home/user/Champs-edge/season-app/art/"
V = pl.ROOT + "/вход/"
def x2(im): return im.resize((im.width * 2, im.height * 2), Image.NEAREST)
def bust(hero, pose="stand", top=0, h=40, name=None):
    """Верх фигуры (голова и плечи) 40xh из игрового спрайта, точка удвоена."""
    f = V + (name or f"{hero}_bust") + "_2x.png"
    if not os.path.exists(f):
        a = Image.open(A + f"ch_{hero}_{pose}.png").convert("RGBA").crop((0, top, 40, top + h)); x2(a).save(f)
    return f
def ref(src, name):
    f = V + name + "_2x.png"
    if not os.path.exists(f): x2(Image.open(src).convert("RGBA")).save(f)
    return f
def lst(xs): return "".join(f"Image {i+1}: {x}\n" for i, x in enumerate(xs))
def down(src):
    """Ответ на сетке 2x2 -> 1x (берётся самая частая точка блока)."""
    a = Image.open(src).convert("RGBA"); w, h = a.size; o = Image.new("RGBA", (w // 2, h // 2)); p = a.load(); q = o.load()
    for y in range(h // 2):
        for x in range(w // 2):
            c = [p[2 * x + i, 2 * y + j] for i in (0, 1) for j in (0, 1)]
            q[x, y] = max(set(c), key=c.count)
    return o
OUT = (0x18, 0x14, 0x25, 255)
def pal_of(*ims):
    s = set()
    for im in ims:
        for c in im.convert("RGBA").getdata():
            if c[3] > 200: s.add(c[:3])
    return s
def snap(im, pal):
    """Цвета к палитре (ближайший), полупрозрачное убрать."""
    pal = list(pal); o = im.convert("RGBA").copy(); p = o.load(); cache = {}
    for y in range(o.height):
        for x in range(o.width):
            c = p[x, y]
            if c[3] < 128: p[x, y] = (0, 0, 0, 0); continue
            k = c[:3]
            if k not in cache: cache[k] = min(pal, key=lambda q: (q[0]-k[0])**2 + (q[1]-k[1])**2 + (q[2]-k[2])**2)
            p[x, y] = cache[k] + (255,)
    return o
