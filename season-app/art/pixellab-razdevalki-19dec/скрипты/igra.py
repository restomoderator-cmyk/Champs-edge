"""Перенос в Python перекраски игры (scenes-next.js, recolor и TINT) и правок главного экрана (hub-next.js, hubArt), чтобы собрать и проверить комнаты так, как их покажет игра."""
import colorsys
import numpy as np
from PIL import Image
ASSETS = "/home/user/Champs-edge/season-app/assets/"
TINT = {"up": (357, 0.95, 1), "away": (14, 0.95, 0.92), "med": (263, 0.55, 0.93), "stal": (22, 1, 0.96)}
WALL = {"up": (354, 0.3, 1.3)}
def hsl(r, g, b):
    r, g, b = r / 255, g / 255, b / 255; mx, mn = max(r, g, b), min(r, g, b); l = (mx + mn) / 2; d = mx - mn; h = s = 0
    if d:
        s = d / (1 - abs(2 * l - 1)); h = ((g - b) / d) % 6 if mx == r else (b - r) / d + 2 if mx == g else (r - g) / d + 4; h *= 60
        if h < 0: h += 360
    return h, s, l
def rgb(h, s, l):
    c0 = (1 - abs(2 * l - 1)) * s; x = c0 * (1 - abs((h / 60) % 2 - 1)); m = l - c0 / 2
    q = (c0, x, 0) if h < 60 else (x, c0, 0) if h < 120 else (0, c0, x) if h < 180 else (0, x, c0) if h < 240 else (x, 0, c0) if h < 300 else (c0, 0, x)
    return tuple(int(round((v + m) * 255)) for v in q)
def recolor(im, kind, room=True, box=None, wide=False):
    """как recolor() игры; box=(x0,y0,x1,y1): красить только внутри; wide: шире правило игры (тон 150-215, насыщенность от 0.08), чтобы бледные ступени света не остались бирюзовыми"""
    im = im.convert("RGB").copy(); p = im.load(); T = TINT[kind]; W = WALL.get(kind) if room else None; cache = {}
    x0, y0, x1, y1 = box or (0, 0, im.width, im.height)
    for y in range(y0, y1):
        for x in range(x0, x1):
            c = p[x, y]
            if c not in cache:
                h, s, l = hsl(*c); o = c
                if (150 <= h <= 215 and s > 0.08) if wide else (160 <= h <= 202 and s > 0.25):
                    o = rgb(W[0], min(1, s * W[1]), min(1, l * W[2])) if W and (s < 0.5 or l < 0.47) else rgb(T[0], min(1, s * T[1]), min(1, l * T[2]))
                cache[c] = o
            p[x, y] = cache[c]
    return im
def hub_art(im):
    im = im.copy()
    im.paste(im.crop((8, 246, 86, 290)), (8, 202)); src = im.copy()
    im.paste(src.crop((176, 186, 230, 248)), (228, 186)); im.paste(src.crop((100, 196, 112, 214)), (266, 196))
    return im
def teal_mask(im):
    a = np.array(im.convert("RGB")); out = np.zeros(a.shape[:2], bool); cache = {}
    for y in range(a.shape[0]):
        for x in range(a.shape[1]):
            c = tuple(int(v) for v in a[y, x])
            if c not in cache:
                h, s, l = hsl(*c); cache[c] = 160 <= h <= 202 and s > 0.25
            out[y, x] = cache[c]
    return out
