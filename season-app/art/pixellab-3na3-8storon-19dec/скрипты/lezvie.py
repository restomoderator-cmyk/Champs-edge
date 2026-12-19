"""Убрать лезвия коньков под валенками и ботинками (у всех, кроме Юлы; дворников не трогаем, у них лезвий не было, а варежки светлые).
Лезвие: мелкое светлое пятно (до 9 точек, не выше 2 строк) на нижнем краю фигуры: под ним пусто или контур, рядом нет кожи лица. Красится в цвет контура (получается подошва).
Отдельные тёмные чёрточки под ногами (лезвие без ботинка) убираются."""
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
K = (24, 20, 37)
S8 = np.ones((3, 3))
def deblade(im, report=False, loose=None):
    """loose: имя персонажа для прежних кадров лицом: там лезвие бывает и сбоку поднятой ноги; тогда красится любое мелкое светлое пятно в нижней части фигуры (у соседа 3 в белой куртке только в нижней трети)"""
    a = np.array(im.convert("RGBA")).astype(int); al = a[..., 3] > 0; r, g, b = a[..., 0], a[..., 1], a[..., 2]; H = a.shape[0]
    mx = a[..., :3].max(axis=2); mn = a[..., :3].min(axis=2)
    light = al & (mn > 150) & (mx - mn < 50)
    skin = al & (r > 200) & (g > 140) & (g < 215) & (b > 100) & (b < 190) & (r - b > 50)
    near_skin = ndi.binary_dilation(skin, iterations=3)
    dark = al & (mx < 80)
    lab, n = ndi.label(light, structure=S8); cnt = 0
    for i in range(1, n + 1):
        m = lab == i; ys, xs = np.nonzero(m)
        if (m & near_skin).any(): continue
        if loose and m.sum() <= 14:
            fy, fx = np.nonzero(al); top, bot = fy.min(), fy.max(); upright = (bot - top) > (fx.max() - fx.min()) * 0.8
            lim = top + (bot - top) * (0.7 if loose == "next2" else 0.55)
            if (upright and ys.min() >= lim) or (not upright and loose != "next2"):
                for c in range(3): a[..., c][m] = K[c]
                cnt += int(m.sum()); continue
        if m.sum() > 9 or (ys.max() - ys.min()) > 1: continue
        ok = 0
        for y, x in zip(ys, xs):   # под точкой: пусто, либо одна строка контура и пусто
            y1 = y + 1
            while y1 < H and m[y1, x]: y1 += 1
            if y1 >= H or not al[y1, x]: ok += 1
            elif dark[y1, x] and (y1 + 1 >= H or not al[y1 + 1, x]): ok += 1
        if ok < 0.7 * m.sum(): continue
        ring = ndi.binary_dilation(m, structure=S8) & ~m & al
        if ring.sum() and dark[ring].mean() < 0.35: continue   # вокруг должен быть контур
        for c in range(3): a[..., c][m] = K[c]
        cnt += int(m.sum())
    # отдельные чёрточки под ногами
    al2 = a[..., 3] > 0; lab, n = ndi.label(al2, structure=S8)
    if n > 1:
        sz = ndi.sum(al2, lab, range(1, n + 1)); bottom = np.nonzero(al2.any(axis=1))[0].max()
        for i in range(1, n + 1):
            m = lab == i; ys, xs = np.nonzero(m)
            if sz[i - 1] <= 10 and ys.min() >= bottom - 3 and (ys.max() - ys.min()) <= 1: a[m] = 0; cnt += int(sz[i - 1])
    out = Image.fromarray(a.astype(np.uint8), "RGBA")
    return (out, cnt) if report else out
