# -*- coding: utf-8 -*-
"""Вариант В: гладкие текстуры (не пиксельные), нарисованные крупно и со сглаживанием. Нужен Pillow."""
import math, os
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

EMBLEM = 'star'     # знак клуба, как в pix.py: 'star' или 'square'
SS = 2      # рисуем вдвое крупнее и уменьшаем: края выходят гладкими


def rgb(h, a=255):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def mix(a, b, k):
    a, b = rgb(a) if isinstance(a, str) else a, rgb(b) if isinstance(b, str) else b
    return tuple(int(round(a[i] + (b[i] - a[i]) * k)) for i in range(3)) + (255,)


class C:
    """Холст в «своих» единицах: w x h, на точку приходится k точек картинки."""
    def __init__(s, w, h, k, fill=(0, 0, 0, 0)):
        s.w, s.h, s.k = w, h, k * SS
        s.im = Image.new('RGBA', (int(w * s.k), int(h * s.k)), rgb(fill) if isinstance(fill, str) else fill)
        s.d = ImageDraw.Draw(s.im)

    def _c(s, c): return rgb(c) if isinstance(c, str) else c
    def box(s, x, y, w, h, c, r=0):
        k = s.k
        s.d.rounded_rectangle([x * k, y * k, (x + w) * k - 1, (y + h) * k - 1], radius=r * k, fill=s._c(c))
    def grad(s, x, y, w, h, c0, c1, r=0):
        """Плавный переход сверху вниз."""
        k = s.k
        W, H = max(1, int(w * k)), max(1, int(h * k))
        a, b = np.array(s._c(c0), float), np.array(s._c(c1), float)
        t = np.linspace(0, 1, H)[:, None, None]
        g = Image.fromarray(np.broadcast_to(a + (b - a) * t, (H, W, 4)).astype(np.uint8), 'RGBA')
        m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, W - 1, H - 1], radius=r * k, fill=255)
        s.im.paste(g, (int(x * k), int(y * k)), m)
    def oval(s, x, y, w, h, c):
        k = s.k; s.d.ellipse([x * k, y * k, (x + w) * k, (y + h) * k], fill=s._c(c))
    def line(s, x0, y0, x1, y1, c, wd):
        k = s.k; s.d.line([x0 * k, y0 * k, x1 * k, y1 * k], fill=s._c(c), width=max(1, int(wd * k)))
    def poly(s, pts, c):
        k = s.k; s.d.polygon([(x * k, y * k) for x, y in pts], fill=s._c(c))
    def star(s, cx, cy, r, c):
        if EMBLEM == 'square':
            q = r * 0.8; k = s.k
            hole = s.im.getpixel((int(cx * k), int(cy * k)))
            s.box(cx - q, cy - q, 2 * q, 2 * q, c, r=q * 0.25); s.box(cx - q / 2, cy - q / 2, q, q, hole, r=q * 0.12)
            return
        pts = []
        for i in range(10):
            a = -math.pi / 2 + i * math.pi / 5
            rr = r if i % 2 == 0 else r * 0.42
            pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
        s.poly(pts, c)
    def save(s, path):
        im = s.im.resize((s.im.size[0] // SS, s.im.size[1] // SS), Image.LANCZOS)
        im.save(path)
        return path


def make(work, p):
    """Нарисовать все гладкие текстуры. Возвращает {имя кусочка: путь}."""
    os.makedirs(work, exist_ok=True)
    c1, c2, c3 = [('#%02x%02x%02x' % tuple(int(v) for v in __import__('lib').rgb(c))) for c in p['club']]
    aw = ['#%02x%02x%02x' % tuple(int(v) for v in __import__('lib').rgb(c)) for c in p['away']]
    out = {}
    P = lambda n: os.path.join(work, 'v_%s.png' % n)
    W, INK, Y = '#ffffff', '#181425', '#fee761'
    ads = [(c1, c3), ('#262b44', '#feae34'), (c2, c3), ('#124e89', '#ffffff')]
    for k in range(4):                                          # борт: белый пластик, красный поручень, жёлтый отбойник, реклама
        t = C(80, 20, 8, '#f4f6f9')
        t.grad(0, 2.5, 80, 12, '#fbfcfd', '#e6eaf0')
        t.grad(0, 0, 80, 1.2, '#aab4c4', '#8792a6'); t.grad(0, 1.2, 80, 1.5, '#f0555d', '#c22c36')
        t.grad(0, 14.6, 80, 5.4, '#ffe872', '#f2bf3a'); t.box(0, 14.4, 80, 0.3, '#9aa3b2'); t.box(0, 19.5, 80, 0.5, '#a8772c')
        for x in (0, 40):
            t.box(x - 0.1, 2.7, 0.25, 11.7, '#c5ccd8')
            for y in (4.5, 8.5, 12.5):
                t.oval(x + 1.0, y, 0.5, 0.5, '#9aa3b2'); t.oval((x - 1.5) % 80, y, 0.5, 0.5, '#9aa3b2')
        a, b = ads[k]
        t.box(6, 3.8, 68, 9.6, mix(a, INK, 0.3), r=1.2); t.grad(6.3, 4.1, 67.4, 9.0, mix(a, W, 0.12), mix(a, INK, 0.12), r=1.0)
        if k == 0:
            t.star(13, 8.6, 3.6, b)
            for i in range(4):
                t.oval(20 + i * 7, 6, 5.2, 5.2, b); t.oval(21.3 + i * 7, 7.3, 2.6, 2.6, a)
            t.box(50, 6, 20, 1.6, b, r=0.8); t.box(50, 8.5, 14, 1.1, b, r=0.5); t.box(50, 10.5, 17, 0.7, b, r=0.3)
        elif k == 1:
            for i in range(9):
                t.box(9 + i * 3.5, 5.5 + (i % 3) * 1.5, 2.4, 6 - (i % 3) * 1.5, b, r=0.5)
            t.box(43, 6.2, 27, 1.8, b, r=0.9); t.box(43, 9, 27, 0.5, Y); t.box(43, 10.2, 20, 1.1, b, r=0.5)
        elif k == 2:
            t.oval(9, 5.4, 6.6, 6.6, b); t.oval(10.6, 7, 3.4, 3.4, a); t.oval(11.7, 8.1, 1.2, 1.2, b)
            for i, w in enumerate((46, 35, 42, 25)):
                t.box(20, 5.6 + i * 1.6, w, 0.9 if i % 2 == 0 else 0.5, b, r=0.3)
            t.star(69, 8.6, 2.6, b)
        else:
            for i in range(14):
                t.box(9 + i * 4.5, 5.2 + (i * 5) % 9 * 0.5, 3, 2.4, b if i % 4 else '#2ce8f5', r=0.6)
        out['board%d' % k] = t.save(P('board%d' % k))
    # экран куба
    t = C(48, 32, 12, '#0b0a14')
    t.grad(1, 1, 46, 30, '#1a67ad', '#0d3a6e', r=0.6); t.grad(1, 1, 46, 6, '#2b3150', '#20243d', r=0.6)
    t.box(3, 2.5, 15, 1, '#aab4c4', r=0.5); t.box(3, 4.3, 9, 0.6, '#6b7a98', r=0.3); t.box(38, 2.4, 7, 2.6, '#e43b44', r=0.6); t.oval(39, 3.2, 1, 1, W)
    t.box(3.5, 9.5, 13, 13, mix(c1, INK, 0.3), r=1.2); t.grad(4, 10, 12, 12, mix(c1, W, 0.15), c1, r=1); t.star(10, 16.2, 5, c3)
    t.box(31.5, 9.5, 13, 13, mix(aw[0], INK, 0.3), r=1.2); t.grad(32, 10, 12, 12, mix(aw[0], W, 0.15), aw[0], r=1); t.poly([(38, 11.5), (42.5, 16), (38, 20.5), (33.5, 16)], aw[2]); t.poly([(38, 14), (40, 16), (38, 18), (36, 16)], aw[0])
    for x in (19, 25.5):
        t.box(x, 10.5, 4, 11, '#3a2f12', r=0.6); t.grad(x + 0.4, 10.9, 3.2, 10.2, '#fff6c0', '#fdbb3a', r=0.4)
    t.oval(23.6, 14, 1, 1, Y); t.oval(23.6, 17.5, 1, 1, Y)
    for i in range(3):
        t.oval(20 + i * 3, 25, 2, 2, '#63c74d' if i == 0 else '#3a4466')
    t.box(3, 25, 13, 0.9, '#aab4c4', r=0.4); t.box(3, 27, 9, 0.9, '#6b7a98', r=0.4); t.box(32, 25, 13, 0.9, '#aab4c4', r=0.4); t.box(36, 27, 9, 0.9, '#6b7a98', r=0.4)
    out['screen'] = t.save(P('screen'))
    # вымпелы: ткань со складками
    for k, (a, b) in enumerate(((c1, c3), (c3, c1), (c2, c3))):
        t = C(12, 24, 16)
        t.box(0, 0, 12, 24, a)
        t.star(6, 11, 4.2, b); t.box(1.5, 3.6, 9, 1, b); t.box(1.5, 5.3, 9, 0.45, b); t.box(2.5, 16.6, 7, 0.9, b, r=0.4); t.box(3.5, 18.4, 5, 0.5, b, r=0.2)
        arr = np.array(t.im).astype(float)
        H, Wd = arr.shape[:2]
        xs = np.linspace(0, 1, Wd)[None, :]
        fold = 0.88 + 0.12 * np.cos(xs * math.pi * 5) + 0.05 * np.cos(xs * math.pi * 11 + 1)
        arr[:, :, :3] = np.clip(arr[:, :, :3] * fold[:, :, None], 0, 255)
        t.im = Image.fromarray(arr.astype(np.uint8), 'RGBA'); t.d = ImageDraw.Draw(t.im)
        t.grad(0, 0, 12, 1.5, '#ffe872', '#c9962e')
        kk = t.k
        ImageDraw.Draw(t.im).polygon([(0, 24 * kk), (6 * kk, 20.5 * kk), (12 * kk, 24 * kk)], fill=(0, 0, 0, 0))
        out['banner%d' % k] = t.save(P('banner%d' % k))
    # пояс лож
    t = C(64, 28, 8, '#14121f')
    t.grad(0, 0, 64, 3.2, mix(c1, W, 0.3), c1); t.box(0, 3.2, 64, 0.8, mix(c1, INK, 0.5))
    for i in range(4):
        x = 2 + i * 16
        t.box(x - 0.6, 7.4, 13.2, 11.2, '#3a4466', r=0.8)
        if i % 2 == 0:
            t.grad(x, 8, 12, 10, '#ffe9a0', '#d98a3a', r=0.5)
            for hx in (2, 5.6, 8.8):
                t.oval(x + hx, 11.6, 1.7, 1.7, '#2a1c1c'); t.box(x + hx - 0.7, 13.2, 3.1, 4.8, '#2a1c1c', r=1.2)
        else:
            t.grad(x, 8, 12, 10, '#39456a', '#20243d', r=0.5); t.line(x + 9, 8.5, x + 5, 12.5, '#55658e', 0.5)
        t.box(x + 5.8, 8, 0.4, 10, '#14121f')
    t.box(0, 21, 64, 0.5, '#55658e'); t.box(0, 24, 64, 4, '#0b0a14')
    for x in range(0, 64, 8):
        t.oval(x + 3, 5, 2, 1, '#fff4c7')
    out['suite'] = t.save(P('suite'))
    t = C(64, 8, 8, '#20243d')                                   # светодиодная лента
    t.box(0, 0, 64, 1, '#55658e'); t.grad(0, 1.5, 64, 5, mix(c1, W, 0.2), c1)
    for x in range(0, 64, 16):
        t.star(x + 4, 4, 2.1, c3); t.box(x + 7.5, 3, 6, 0.6, c3, r=0.3); t.box(x + 7.5, 4.5, 4, 0.5, c3, r=0.2)
    out['fascia'] = out['ring'] = t.save(P('fascia'))
    t = C(32, 16, 8, mix(c2, INK, 0.2))                          # передняя стенка трибуны
    t.grad(0, 0, 32, 2, mix(c1, W, 0.2), c1); t.box(0, 13, 32, 3, INK)
    for x in (0, 16):
        t.box(x + 3, 4.5, 10, 6, W if x == 0 else '#262b44', r=0.6)
        if x == 0:
            t.star(x + 6, 7.5, 2.2, c1); t.box(x + 9, 6.2, 3, 0.5, c1); t.box(x + 9, 7.8, 2.2, 0.5, c1)
        else:
            t.box(x + 4.5, 6, 7, 1, '#feae34', r=0.4); t.box(x + 4.5, 8, 4.5, 0.6, '#feae34', r=0.3)
    out['standfront'] = t.save(P('standfront'))
    sg = [('#124e89', '#ffffff', '#2ce8f5'), (c1, c3, '#fee761'), ('#feae34', '#181425', '#ffffff'), ('#3e8948', '#ffffff', '#fee761')]
    for k, (a, b, c) in enumerate(sg):                           # световые короба на стенах
        t = C(48, 16, 10, '#0b0a14')
        t.grad(0.6, 0.6, 46.8, 14.8, mix(a, W, 0.18), mix(a, INK, 0.15), r=1)
        if k == 1:
            t.star(8, 8, 5, b)
        elif k == 0:
            t.oval(4, 4, 8, 8, b); t.oval(5.6, 5.6, 4.8, 4.8, a); t.oval(7, 7, 2, 2, c)
        elif k == 2:
            for i in range(4):
                t.box(3.5 + i * 2.5, 4 + (3 - i) * 2, 1.8, 8 - (3 - i) * 2, b, r=0.4)
        else:
            for i in range(3):
                t.box(4 + i * 3, 4, 2, 8, b, r=0.6)
        t.box(17, 4, 27, 2.4, b, r=1); t.box(17, 8, 20, 1.4, c, r=0.6); t.box(17, 11, 24, 0.9, b, r=0.4)
        out['sign%d' % k] = t.save(P('sign%d' % k))
    tc = p.get('v_truss', '#aab6c8')
    t = C(64, 12, 8)                                             # ферма: решётка с прозрачными окнами
    for x0 in range(0, 64, 16):
        t.line(x0, 1, x0 + 16, 11, mix(tc, INK, 0.25), 0.9); t.line(x0 + 16, 1, x0, 11, tc, 0.9); t.box(x0 - 0.6, 0, 1.2, 12, mix(tc, INK, 0.15))
    t.box(63.4, 0, 0.6, 12, mix(tc, INK, 0.15)); t.box(0, 0, 64, 1.5, tc); t.box(0, 10.5, 64, 1.5, mix(tc, INK, 0.2))
    out['truss'] = t.save(P('truss'))
    t = C(32, 8, 8)                                              # перила
    t.box(0, 0, 32, 0.9, '#c9d1dd'); t.box(0, 4, 32, 0.45, '#9aa3b2')
    for x in range(0, 32, 4):
        t.box(x, 0, 0.5 if x % 8 else 0.9, 8, '#9aa3b2')
    out['rail'] = t.save(P('rail'))
    t = C(16, 64, 8)                                             # лестница прохода
    for i in range(8):
        y = i * 8
        t.box(0, y, 16, 1.2, '#f2cf4a'); t.grad(0, y + 1.2, 16, 2.8, '#6f7c96', '#5c6984'); t.grad(0, y + 4, 16, 4, '#39445f', '#2c354c')
    out['stair'] = t.save(P('stair'))
    t = C(32, 48, 8, mix(c2, INK, 0.25))                         # портал входа
    t.grad(0, 0, 32, 3, mix(c1, W, 0.2), c1); t.box(2.5, 6.5, 27, 41.5, c3, r=0.6); t.grad(3, 7, 26, 41, '#07060d', '#16182a')
    t.grad(8, 16, 16, 32, '#2a3050', '#59688f', r=1); t.grad(11, 24, 10, 24, '#59688f', '#b9c4da', r=0.8)
    t.box(12, 8.2, 8, 2.6, '#3e8948', r=0.5); t.box(13, 9.1, 2.6, 0.7, W); t.box(16.4, 9.1, 2.2, 0.7, W)
    out['portal'] = t.save(P('portal'))
    t = C(32, 32, 8)                                             # сетка за воротами: тонкая нить
    for i in range(0, 33, 2):
        t.line(i, 0, i, 32, (235, 240, 248, 150), 0.16); t.line(0, i, 32, i, (235, 240, 248, 150), 0.16)
    out['pnet'] = t.save(P('pnet'))
    t = C(32, 32, 8)                                             # сетка ворот: шнур ромбом
    for i in range(-32, 65, 2):
        t.line(i, 0, i + 32, 32, (250, 250, 250, 255), 0.6); t.line(i, 32, i + 32, 0, (232, 236, 242, 255), 0.6)
    out['goalnet'] = t.save(P('goalnet'))
    t = C(16, 8, 16, '#1c2033')                                  # лампа: матрица диодов
    for y in range(3):
        for x in range(7):
            t.oval(1 + x * 2.1, 0.9 + y * 2.2, 1.5, 1.5, p.get('v_lamp', '#ffffff'))
    out['lamp'] = t.save(P('lamp'))
    return out


def ice(src_path, path, k=4):
    """Лёд: разметка игры, перерисованная гладко (каждый цвет разметки увеличен отдельно и обведён ровным краем)."""
    src = Image.open(src_path).convert('RGB')
    a = np.array(src).astype(int)
    h, w = a.shape[:2]
    ICE = np.array((223, 233, 245))
    cols = [(228, 59, 68), (25, 115, 184), (56, 148, 218), (254, 231, 97), (255, 255, 255), (53, 53, 53)]
    paint = [(214, 48, 58), (28, 104, 176), (86, 160, 222), None, None, None]      # жёлтое, белое и тёмное на гладком льду не нужны
    base = np.ones((h * k, w * k, 3), float) * np.array((238, 243, 249))
    d_ice = np.abs(a - ICE).sum(2)
    lab = np.full((h, w), -1)
    best = np.full((h, w), 90)
    for i, c in enumerate(cols):
        d = np.abs(a - np.array(c)).sum(2)
        m = (d < best) & (d < d_ice)
        lab[m] = i; best[m] = d[m]
    for i, pc in enumerate(paint):
        if pc is None:
            continue
        m = Image.fromarray(((lab == i) * 255).astype(np.uint8), 'L').resize((w * k, h * k), Image.BICUBIC).filter(ImageFilter.GaussianBlur(k * 0.55))
        al = np.clip((np.array(m).astype(float) / 255 - 0.24) / 0.22, 0, 1)[:, :, None] * 0.95      # краска под слоем льда: чуть бледнее
        base = base * (1 - al) + np.array(pc) * al
    Image.fromarray(base.astype(np.uint8), 'RGB').save(path)
    return path
