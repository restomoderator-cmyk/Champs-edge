# -*- coding: utf-8 -*-
"""Вариант Б: пиксельные текстуры с точкой вдвое мельче и с новыми деталями. Имена кусочков те же, что в arena.py."""
import math, os
import numpy as np
from common import lib, arena, scene, Tex
from lib import Atlas, Rnd, shadec, mixc

K = 2       # во сколько раз точка мельче нынешней


class HD(Atlas):
    """Лист с мелкой точкой: arena.py просит кусочки в прежних точках, лист отвечает в мелких."""
    def r(s, name, sub=None):
        x, y, w, h = s.reg[name]
        if sub:
            return (x + sub[0] * K, y + sub[1] * K, sub[2] * K, sub[3] * K)
        return (x, y, w, h)


W_, S_, Y_, R_, INK = '#ffffff', '#c0cbdc', '#fee761', '#e43b44', '#181425'


EMBLEM = 'star'          # знак клуба: 'star' у «Звезды Столицы»; 'square' у остальных: квадрат с окошком, как на вымпелах и экране нынешних моделей (arena.py)


def star(t, cx, cy, r, c):
    """Пятиконечная звезда точками (эмблема «Звезды Столицы»)."""
    if EMBLEM == 'square':
        q = max(2, int(round(r * 0.8))); h = q // 2; x, y = int(round(cx)), int(round(cy))
        hole = t.a[min(t.h - 1, max(0, y)), min(t.w - 1, max(0, x))].copy()
        t.rect(x - q, y - q, 2 * q, 2 * q, c)
        t.a[max(0, y - h):y + h, max(0, x - h):x + h] = hole
        return
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.42
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    for y in range(int(cy - r) - 1, int(cy + r) + 2):
        for x in range(int(cx - r) - 1, int(cx + r) + 2):
            ins = False
            for i in range(10):
                (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % 10]
                if (y1 > y + .5) != (y2 > y + .5) and x + .5 < (x2 - x1) * (y + .5 - y1) / (y2 - y1) + x1:
                    ins = not ins
            if ins:
                t.px(x, y, c)


def paint(p):
    base = paint.orig(p)
    c1, c2, c3 = p['club']
    aw = p['away']
    rnd = Rnd(p.get('seed', 1) + 7)
    A = HD(1024, 1024)
    ads = [(c1, c3), ('#262b44', '#feae34'), (c2, c3), ('#124e89', '#ffffff')]

    def board(k):
        t = Tex(160, 40, W_)
        t.rect(0, 0, 160, 2, '#8b9bb4'); t.rect(0, 2, 160, 1, S_); t.rect(0, 3, 160, 3, R_); t.rect(0, 5, 160, 1, '#a22633'); t.rect(0, 3, 160, 1, '#f6757a')
        t.rect(0, 28, 160, 1, S_); t.rect(0, 29, 160, 1, '#8b9bb4'); t.rect(0, 30, 160, 10, Y_); t.rect(0, 30, 160, 1, '#fff4c7'); t.rect(0, 37, 160, 3, '#feae34'); t.rect(0, 39, 160, 1, '#b86f50')
        for x in (0, 80):                                   # швы щитов и заклёпки
            t.rect(x, 6, 1, 22, S_); t.rect(x + 1, 6, 1, 22, '#eaf1fa')
            for y in (9, 17, 25):
                t.px(x + 3, y, '#8b9bb4'); t.px((x - 3) % 160, y, '#8b9bb4')
        a, b = ads[k]
        d = shadec(a, 0.75)
        t.rect(12, 8, 136, 18, d); t.rect(13, 9, 134, 16, a); t.rect(13, 9, 134, 1, shadec(a, 1.25))
        if k == 0:
            star(t, 26, 17, 7, b)
            for i in range(4):
                t.rect(40 + i * 14, 12, 10, 10, b); t.rect(42 + i * 14, 14, 6, 6, a); t.rect(44 + i * 14, 16, 2, 2, b)
            t.rect(100, 12, 40, 3, b); t.rect(100, 17, 28, 2, b); t.rect(100, 21, 34, 1, b)
        elif k == 1:
            for i in range(9):
                t.rect(18 + i * 7, 11 + (i % 3) * 3, 5, 9 - (i % 3) * 2, b)
            t.rect(86, 13, 54, 3, b); t.rect(86, 18, 54, 1, '#fee761'); t.rect(86, 20, 40, 2, b)
        elif k == 2:
            t.rect(18, 11, 14, 12, b); t.rect(21, 14, 8, 6, a); t.rect(24, 16, 2, 2, b)
            for i, w in enumerate((92, 70, 84, 50)):
                t.rect(40, 11 + i * 3, w, 2 if i % 2 == 0 else 1, b)
            star(t, 140, 17, 5, b)
        else:
            for i in range(16):
                t.rect(18 + i * 8, 11 + (i * 5) % 9, 5, 4, b if i % 4 else '#2ce8f5')
        for _ in range(7):                                  # следы шайбы внизу щита
            x = rnd.i(156); t.rect(x, 24 + rnd.i(5), 2 + rnd.i(3), 1, '#8b9bb4' if rnd.u() < .5 else '#3a4466')
        return t

    def glass(hgt):
        t = Tex(80, hgt)
        t.rect(0, 0, 80, hgt, '#dfe9f5', 16)
        t.rect(0, 0, 80, 2, S_, 235); t.rect(0, 2, 80, 1, W_, 120)
        t.rect(0, 0, 3, hgt, '#5a6988', 255); t.rect(3, 0, 1, hgt, '#8b9bb4', 255); t.rect(4, 0, 1, hgt, W_, 150)
        for j in range(2):                                  # блик лесенкой
            for i in range(7 + j * 4):
                t.px(60 - i - j * 14, 6 + i + j * 2, W_, 96 - j * 30)
        for _ in range(10):                                 # потёртости у нижней кромки
            t.px(6 + rnd.i(72), hgt - 1 - rnd.i(8), W_, 46)
        t.rect(0, hgt - 1, 80, 1, S_, 150)
        return t

    def pnet():
        t = Tex(64, 64)
        for i in range(0, 64, 8):
            t.rect(i, 0, 1, 64, S_, 58); t.rect(0, i, 64, 1, S_, 58)
        return t

    def standfront(t):
        for x in range(0, 64, 32):
            t.rect(x + 6, 9, 20, 12, shadec(c2, 0.62)); t.rect(x + 7, 10, 18, 10, W_ if (x // 32) % 2 == 0 else '#262b44')
            if (x // 32) % 2 == 0:
                star(t, x + 12, 15, 4, c1); t.rect(x + 18, 12, 5, 1, c1); t.rect(x + 18, 15, 4, 1, c1)
            else:
                t.rect(x + 9, 12, 14, 2, '#feae34'); t.rect(x + 9, 16, 9, 1, '#feae34')
        t.rect(0, 4, 64, 1, shadec(c1, 1.25))
        return t

    def suite():
        t = Tex(128, 56, INK)
        t.rect(0, 0, 128, 2, shadec(c1, 1.3)); t.rect(0, 2, 128, 4, c1); t.rect(0, 6, 128, 2, shadec(c1, 0.6))
        for x in range(0, 128, 4):
            t.px(x, 3, c3); t.px(x + 1, 4, shadec(c1, 0.8))
        for i in range(4):
            x = 4 + i * 32
            lit = i % 2 == 0
            t.rect(x - 1, 15, 26, 22, '#3a4466'); t.rect(x, 16, 24, 20, '#262b44')
            if lit:
                t.rect(x + 1, 17, 22, 18, '#feae34'); t.rect(x + 1, 17, 22, 6, '#fee761'); t.rect(x + 1, 30, 22, 5, '#b86f50')
                for hx in (4, 11, 17):                      # силуэты в ложе
                    t.rect(x + hx, 25, 3, 3, INK); t.rect(x + hx - 1, 28, 5, 7, INK)
            else:
                t.rect(x + 1, 17, 22, 18, '#262b44'); t.rect(x + 1, 17, 22, 5, '#3a4466')
                for q in range(6):
                    t.px(x + 16 - q, 19 + q, '#5a6988')
            t.rect(x + 11, 16, 1, 20, '#181425'); t.rect(x - 1, 37, 26, 1, '#5a6988')
        t.rect(0, 42, 128, 1, '#5a6988'); t.rect(0, 43, 128, 2, '#3a4466'); t.rect(0, 48, 128, 8, '#0e0c18')
        for x in range(0, 128, 16):
            t.rect(x + 6, 10, 4, 2, '#fff4c7')              # светильники над ложами
        return t

    def fascia():
        t = Tex(128, 16, '#262b44')
        t.rect(0, 0, 128, 2, '#5a6988'); t.rect(0, 3, 128, 10, c1); t.rect(0, 14, 128, 2, INK)
        for x in range(0, 128, 2):                          # точки светодиодной ленты
            for y in range(4, 12, 2):
                t.px(x, y, shadec(c1, 0.78))
        for x in range(0, 128, 32):
            star(t, x + 8, 8, 4, c3); t.rect(x + 15, 6, 12, 1, c3); t.rect(x + 15, 9, 8, 1, c3)
        return t

    def wall(t):
        wl = p['wall']
        if p['style'] == 'school':                          # кирпич остаётся кирпичом
            return t
        t.rect(0, 0, 1, 64, shadec(wl, 0.7)); t.rect(32, 0, 1, 64, shadec(wl, 0.8))
        for y in (20, 52):
            for x in range(6, 28, 4):
                t.rect(x, y, 2, 1, shadec(wl, 0.6))
        return t

    def truss():
        tc = p['trussc']
        hi, lo, dk = shadec(tc, 1.3), shadec(tc, 0.75), shadec(tc, 0.5)
        t = Tex(128, 24)
        for x0 in range(0, 128, 32):
            for q in range(32):                             # раскосы крест-накрест
                yy = 3 + q * 18 // 32
                t.rect(x0 + q, yy, 2, 2, lo); t.rect(x0 + 31 - q, yy, 2, 1, tc)
            t.rect(x0, 0, 3, 24, lo); t.rect(x0, 0, 1, 24, tc); t.rect(x0 - 1, 9, 5, 5, dk); t.rect(x0, 10, 3, 3, tc)
        t.rect(0, 0, 128, 3, tc); t.rect(0, 0, 128, 1, hi); t.rect(0, 21, 128, 3, lo); t.rect(0, 23, 128, 1, dk)
        return t

    def lamp():
        lc = p['lampc']
        t = Tex(32, 16, '#3a4466'); t.rect(1, 1, 30, 14, '#262b44')
        for y in range(2, 14, 4):
            for x in range(2, 30, 4):
                t.rect(x, y, 3, 3, lc); t.px(x, y, W_); t.px(x + 2, y + 2, mixc(lc, '#feae34', 0.25))
        return t

    def screen():
        t = Tex(96, 64, INK)
        t.rect(2, 2, 92, 60, '#124e89'); t.rect(2, 2, 92, 12, '#262b44'); t.rect(2, 13, 92, 1, '#5a6988')
        for y in range(15, 62, 2):                          # строки экрана
            t.rect(2, y, 92, 1, '#0f4478')
        t.rect(6, 5, 30, 2, '#8b9bb4'); t.rect(6, 9, 18, 1, '#5a6988'); t.rect(76, 5, 14, 5, '#e43b44'); t.rect(78, 7, 2, 1, W_)
        t.rect(7, 19, 26, 26, shadec(c1, 0.7)); t.rect(8, 20, 24, 24, c1); star(t, 20, 32, 10, c3)
        t.rect(63, 19, 26, 26, shadec(aw[0], 0.7)); t.rect(64, 20, 24, 24, aw[0]); t.rect(70, 26, 12, 12, aw[2]); t.rect(73, 29, 6, 6, aw[0])
        for x in (38, 51):                                  # счёт: светящиеся плашки без цифр
            t.rect(x, 21, 8, 22, '#3a2f12'); t.rect(x + 1, 22, 6, 20, Y_); t.rect(x + 1, 22, 6, 4, '#fff4c7'); t.rect(x + 1, 31, 6, 2, '#feae34')
        t.rect(47, 28, 2, 2, Y_); t.rect(47, 35, 2, 2, Y_)
        for i in range(3):
            t.rect(40 + i * 6, 50, 4, 4, '#63c74d' if i == 0 else '#3a4466')
        t.rect(6, 50, 26, 2, '#8b9bb4'); t.rect(6, 54, 18, 2, '#5a6988'); t.rect(64, 50, 26, 2, '#8b9bb4'); t.rect(72, 54, 18, 2, '#5a6988')
        t.rect(2, 58, 92, 4, '#262b44')
        for x in range(4, 92, 6):
            t.rect(x, 59, 3, 2, c1 if (x // 6) % 3 else Y_)
        return t

    def banner(k):
        a, b = ((c1, c3), (c3, c1), (c2, c3))[k]
        t = Tex(24, 48, a)
        t.rect(0, 0, 24, 3, Y_); t.rect(0, 3, 24, 1, '#b86f50'); t.rect(0, 4, 1, 44, shadec(a, 0.78)); t.rect(23, 4, 1, 44, shadec(a, 0.78)); t.rect(1, 4, 1, 44, shadec(a, 1.2))
        t.rect(3, 7, 18, 2, b); t.rect(3, 11, 18, 1, b)
        star(t, 12, 22, 8, b)
        t.rect(5, 33, 14, 2, b); t.rect(7, 37, 10, 1, b)
        for y in range(40, 48):                             # ласточкин хвост
            cut = (y - 40) * 12 // 8
            t.a[y, 12 - cut:12 + cut] = 0
        for x in (0, 1, 22, 23):
            t.px(x, 47, Y_)
        return t

    def speckle(t, cols, n):
        for _ in range(n):
            t.px(rnd.i(t.w), rnd.i(t.h), rnd.pick(cols))
        return t

    conc = '#5a6988' if p['style'] != 'school' else '#733e39'
    custom = {'board0': lambda t: board(0), 'board1': lambda t: board(1), 'board2': lambda t: board(2), 'board3': lambda t: board(3),
              'glass': lambda t: glass(48), 'glass_end': lambda t: glass(72), 'pnet': lambda t: pnet(), 'standfront': standfront,
              'suite': lambda t: suite(), 'fascia': lambda t: fascia(), 'wall': wall, 'truss': lambda t: truss(), 'lamp': lambda t: lamp(),
              'screen': lambda t: screen(), 'banner0': lambda t: banner(0), 'banner1': lambda t: banner(1), 'banner2': lambda t: banner(2),
              'tread': lambda t: speckle(t, [shadec(conc, 0.52), shadec(conc, 0.74)], 24),
              'floor': lambda t: speckle(t, [shadec(conc, 0.38), shadec(conc, 0.52)], 40)}
    for name, (x, y, w, h) in base.reg.items():
        t = base.crop(x, y, w, h).scaled(K)
        if name in custom:
            t = custom[name](t)
        A.add(name, t)

    # ---- новые кусочки для новых деталей
    t = Tex(8, 8, '#8b9bb4'); t.rect(0, 0, 2, 8, S_); t.rect(6, 0, 2, 8, '#5a6988'); A.add('post', t)
    t = Tex(64, 16)
    t.rect(0, 0, 64, 2, S_); t.rect(0, 2, 64, 1, '#5a6988'); t.rect(0, 8, 64, 1, '#8b9bb4')
    for x in range(0, 64, 16):
        t.rect(x, 0, 2, 16, '#8b9bb4')
    A.add('rail', t)
    t = Tex(32, 128)
    for i in range(8):
        y = i * 16
        t.rect(0, y, 32, 3, Y_); t.rect(0, y + 3, 32, 5, shadec(conc, 0.95)); t.rect(0, y + 8, 32, 8, shadec(conc, 0.6)); t.rect(0, y, 1, 16, '#3a4466'); t.rect(31, y, 1, 16, '#3a4466')
    A.add('stair', t)
    t = Tex(64, 96, shadec(c2, 0.8))
    t.rect(0, 0, 64, 6, c1); t.rect(0, 6, 64, 2, shadec(c1, 0.6)); t.rect(6, 14, 52, 82, '#0e0c18'); t.rect(10, 22, 44, 74, INK); t.rect(16, 32, 32, 64, '#262b44'); t.rect(22, 44, 20, 52, '#3a4466'); t.rect(27, 56, 10, 40, '#5a6988')
    t.rect(5, 13, 54, 1, c3); t.rect(5, 13, 1, 83, c3); t.rect(58, 13, 1, 83, c3); t.rect(24, 16, 16, 5, '#3e8948'); t.rect(26, 18, 5, 1, W_); t.rect(33, 18, 4, 1, W_); t.rect(27, 52, 10, 2, '#fff4c7')
    A.add('portal', t)
    sg = [('#124e89', '#ffffff', '#2ce8f5'), (c1, c3, '#fee761'), ('#feae34', '#181425', '#ffffff'), ('#3e8948', '#ffffff', '#fee761')]
    for k, (a, b, c) in enumerate(sg):
        t = Tex(96, 32, INK); t.rect(1, 1, 94, 30, shadec(a, 0.7)); t.rect(2, 2, 92, 28, a); t.rect(2, 2, 92, 2, shadec(a, 1.3))
        if k == 1:
            star(t, 16, 16, 10, b)
        elif k == 0:
            t.rect(8, 8, 16, 16, b); t.rect(11, 11, 10, 10, a); t.rect(14, 14, 4, 4, c)
        elif k == 2:
            for i in range(4):
                t.rect(7 + i * 5, 8 + (3 - i) * 4, 4, 16 - (3 - i) * 4, b)
        else:
            for i in range(3):
                t.rect(8 + i * 6, 8, 4, 16, b)
        t.rect(34, 8, 54, 5, b); t.rect(34, 16, 40, 3, c); t.rect(34, 22, 48, 2, b)
        A.add('sign%d' % k, t)
    t = Tex(16, 16, INK)
    for y in range(1, 15, 2):
        t.rect(1, y, 14, 1, '#262b44')
    t.rect(0, 0, 16, 1, '#3a4466'); A.add('speaker', t)
    return A


def ice_texture(path, lights):
    """Лёд игры с точкой вдвое мельче: световые пятна под лампами ступеньками, следы коньков, тень у борта."""
    base = Tex.load(scene.ice_texture(path + '.base.png')).scaled(K)
    a = base.a
    ICE = np.array(lib.rgb('#dfe9f5'))
    free = (np.abs(a[:, :, :3].astype(int) - ICE).sum(2) < 12)
    rnd = Rnd(41)
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    lay = np.zeros((h, w), int)
    for (lx, ly, lz) in lights:                              # пятна света
        cx, cy = lx * K, (ly + 28) * K
        d = ((xx - cx) / 46.0) ** 2 + ((yy - cy) / 30.0) ** 2
        lay = np.maximum(lay, np.where(d < 0.30, 3, np.where(d < 0.62, 2, np.where(d < 1.0, 1, 0))))
    dith = ((xx + yy) % 2 == 0)
    col = {1: '#e6eef8', 2: '#eef4fb', 3: '#f8fbff'}
    for k in (1, 2, 3):
        m = free & ((lay > k) | ((lay == k) & dith)) if k < 3 else free & (lay == 3)
        a[m, :3] = lib.rgb(col[k])
    edge = np.minimum(np.minimum(xx - 8 * K, 312 * K - 1 - xx), np.minimum(yy, h - 1 - yy))
    for dist, c in ((3, '#c3d0e4'), (7, '#d2deee')):         # тень от борта
        m = free & (edge >= 0) & (edge < dist) & (lay == 0)
        a[m, :3] = np.where(dith[m][:, None] | (dist == 3), lib.rgb(c), a[m, :3])
    for i in range(170):                                     # следы коньков: дуги
        cx, cy, r = 16 + rnd.u() * (w - 32), 20 + rnd.u() * (h - 40), 30 + rnd.u() * 200
        a0, da = rnd.u() * 6.283, (0.15 + rnd.u() * 0.5) * (1 if rnd.u() < .5 else -1)
        c = lib.rgb('#cbd9ec' if rnd.u() < 0.6 else '#f4f8fd')
        n = int(abs(da) * r) + 1
        for q in range(n):
            t = a0 + da * q / n
            x, y = int(cx + r * math.cos(t)), int(cy + r * math.sin(t) * 0.9)
            if 16 <= x < w - 16 and 0 <= y < h and free[y, x] and (q % 9) < 7:
                a[y, x, :3] = c
    for i in range(260):                                     # снежная крошка у ворот и в углах
        x, y = int(K * (110 + rnd.u() * 100)), int(K * (28 + 84 + rnd.u() * 60))
        if free[y, x]:
            a[y, x, :3] = (255, 255, 255)
    base.save(path)
    os.remove(path + '.base.png')
    return path


def goal_texture(path):
    """Ворота: тот же раскрой листа 64 x 64, но вчетверо мельче: сетка с тонкой ячейкой и тенью в глубине."""
    k = 4
    T = Tex(256, 256)
    red, w, blue = '#e43b44', '#ffffff', '#a3d4f9'
    T.rect(0, 0, 32, 32, red); T.rect(0, 0, 32, 5, '#f6757a'); T.rect(0, 26, 32, 6, '#a22633'); T.rect(12, 0, 4, 32, '#f6757a')
    T.rect(32, 0, 32, 32, w); T.rect(32, 26, 32, 6, S_)
    T.rect(64, 0, 32, 32, '#353535')
    for (x0, c_bg, c_ln) in ((0, w, blue), (128, S_, mixc(blue, '#5a6988', 0.25))):
        for y in range(128):
            sh = 1.0 if y < 40 else 0.94 if y < 84 else 0.86     # тень в глубине ступеньками
            for x in range(128):
                line = (x % 8 == 0 or y % 8 == 0)
                knot = (x % 8 == 0 and y % 8 == 0)
                c = shadec(c_ln, 0.8) if knot else c_ln if line else c_bg
                T.px(x0 + x, 64 + y, shadec(c, sh))
    T.save(path)
    return path
