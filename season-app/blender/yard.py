# -*- coding: utf-8 -*-
"""Двор и ночной каток для нырка: дворовая коробка с деревянными бортами, ворота, сугробы, сетка за воротами,
пятиэтажки с окнами, гаражи, фонари с пятном света, скамейка, снеговик, деревья.

Три времени суток одним кодом (mood): 'day' день, 'dusk' сумерки (двор 3 на 3), 'night' ночь (каток за гаражами).
Лёд не строится: его рисует игра (yard_rink.png для двора, rk_yard.png для ночного катка). Прямоугольник льда задаётся параметром rect."""
import math
import lib
from lib import Tex, Atlas, Mesh, Rnd, shadec, mixc

RECTS = {
    'dvor': (18.0, 100.0, 302.0, 482.0),    # двор 3 на 3: лёд на рисунке yard_rink.png
    'rk': (4.0, 80.0, 316.0, 500.0),        # ночной каток за гаражами: лёд на рисунке rk_yard.png
}
MOODS = {
    'day': dict(sky=('#a8d6f3', '#eaf1fa'), amb=1.0, snow='#eaf1fa', snow2='#c0d4ea', snow3='#8da3c7', lit=0.0, wall='#dbc4a5', wall2='#c0a789', wall3='#8da3c7',
                win='#3a4366', winlit='#fee761', wood='#b86f50', wood2='#8a5140', stars=0, lamp=False),
    'dusk': dict(sky=('#2d2f48', '#68386c'), amb=0.78, snow='#dae3eb', snow2='#b9c8d6', snow3='#8a9cb4', lit=0.45, wall='#3a405a', wall2='#33283c', wall3='#494f6e',
                 win='#1b1529', winlit='#fee761', wood='#8a5140', wood2='#594b64', stars=10, lamp=True),
    'night': dict(sky=('#131226', '#263c60'), amb=0.58, snow='#c1ccde', snow2='#8a9cb4', snow3='#5a6988', lit=0.6, wall='#222543', wall2='#1c203f', wall3='#2d2f48',
                  win='#131226', winlit='#fee761', wood='#733e39', wood2='#3e2731', stars=26, lamp=True),
}
BH = 18.0      # высота дворового борта


def paint(q, seed=4):
    A = Atlas(512, 256)
    rnd = Rnd(seed)
    sn, sn2, sn3 = q['snow'], q['snow2'], q['snow3']

    def speck(t, cols, n):
        for _ in range(n):
            t.px(rnd.i(t.w), rnd.i(t.h), rnd.pick(cols))
        return t
    # доски борта: вертикальные доски, сверху шапка снега
    t = Tex(32, 18, q['wood'])
    for x in range(0, 32, 4):
        t.rect(x, 0, 1, 18, q['wood2'])
        if rnd.u() < 0.5:
            t.rect(x + 1, 3 + rnd.i(10), 3, 1, shadec(q['wood'], 0.85))
    t.rect(0, 9, 32, 1, q['wood2']); t.rect(0, 0, 32, 2, sn); t.rect(0, 2, 32, 1, sn2)
    for x in (5, 6, 14, 22, 23, 24):
        t.px(x, 3, sn2)
    A.add('planks', t)
    t = Tex(16, 18, q['wood2']); t.rect(0, 0, 16, 2, sn); t.rect(0, 9, 16, 1, shadec(q['wood2'], 0.7)); A.add('planksout', t)
    t = speck(Tex(16, 16, sn), [sn2, sn2, '#ffffff' if q['amb'] > 0.9 else sn], 22); A.add('snow', t)
    t = speck(Tex(16, 16, sn2), [sn3, sn], 18); A.add('snow2', t)
    t = speck(Tex(16, 16, sn3), [sn2, shadec(sn3, 0.8)], 14); A.add('snow3', t)
    # пятиэтажка: 4 окна на этаж, 5 этажей, часть окон светится
    for k, wc in enumerate((q['wall'], q['wall3'])):
        t = Tex(64, 80, wc)
        for fl in range(5):
            t.rect(0, fl * 16 + 15, 64, 1, shadec(wc, 0.8))
            for i in range(4):
                lit = rnd.u() < q['lit']
                c = q['winlit'] if lit else q['win']
                if lit and rnd.u() < 0.3:
                    c = rnd.pick(['#feae34', '#f6757a', '#2ce8f5', '#ffffff'])
                x, y = i * 16 + 4, fl * 16 + 3
                t.rect(x - 1, y - 1, 10, 10, shadec(wc, 0.7)); t.rect(x, y, 8, 8, c); t.rect(x + 3, y, 1, 8, shadec(wc, 0.7)); t.rect(x, y + 3, 8, 1, shadec(wc, 0.7))
                if lit and rnd.u() < 0.4:
                    t.rect(x, y + 5, 3, 3, shadec(c, 0.7))
                t.rect(x - 1, y + 9, 10, 1, sn)
        speck(t, [shadec(wc, 0.9), shadec(wc, 1.08)], 40)
        A.add('facade%d' % k, t)
    t = Tex(16, 16, shadec(q['wall'], 0.7)); A.add('side', t)
    t = Tex(16, 8, sn); t.rect(0, 6, 16, 2, sn2); A.add('roofsnow', t)
    # подъезд: дверь с козырьком и лампочкой
    t = Tex(16, 24, q['wall2']); t.rect(2, 4, 12, 20, '#3e2731'); t.rect(3, 6, 10, 18, '#733e39'); t.rect(8, 6, 1, 18, '#3e2731'); t.rect(0, 2, 16, 2, sn); t.rect(7, 0, 2, 2, q['winlit'] if q['lit'] else '#8b9bb4'); A.add('door', t)
    # гаражи: ворота разных цветов, шапка снега
    cols = ['#733e39', '#124e89', '#5a6988', '#a22633', '#265c42', '#3a4466']
    t = Tex(96, 28, q['wall2'])
    for i in range(3):
        c = shadec(cols[(i * 2 + seed) % 6], 0.55 + 0.45 * q['amb'])
        t.rect(i * 32, 4, 32, 24, shadec(c, 0.6)); t.rect(i * 32 + 3, 8, 26, 20, c); t.rect(i * 32 + 15, 8, 1, 20, shadec(c, 0.6)); t.rect(i * 32 + 3, 17, 26, 1, shadec(c, 0.75)); t.rect(i * 32 + 18, 18, 2, 2, '#181425')
    t.rect(0, 0, 96, 4, sn); t.rect(0, 4, 96, 1, sn2)
    A.add('garage', t)
    # сетка-рабица за воротами
    t = Tex(32, 32)
    for y in range(32):
        for x in range(32):
            if (x + y) % 8 == 0 or (x - y) % 8 == 0:
                t.px(x, y, '#8b9bb4' if q['amb'] > 0.7 else '#5a6988')
    t.rect(0, 0, 32, 1, '#5a6988'); A.add('mesh', t)
    t = Tex(4, 4, '#3a4466' if q['amb'] > 0.7 else '#262b44'); A.add('pole', t)
    t = Tex(8, 8, '#fee761'); t.rect(1, 1, 6, 6, '#ffffff'); A.add('bulb', t)
    # ореол и пятно света фонаря: ступенями, как на рисунке игры
    t = Tex(32, 32)
    for y in range(32):
        for x in range(32):
            d = math.hypot(x - 15.5, y - 15.5)
            if d < 15.5:
                t.px(x, y, '#fee761', 150 if d < 4 else 96 if d < 8 else 56 if d < 12 else 26)
    A.add('glow', t)
    t = Tex(48, 48)
    for y in range(48):
        for x in range(48):
            d = math.hypot(x - 23.5, y - 23.5)
            if d < 23.5:
                t.px(x, y, '#fee761', 70 if d < 6 else 50 if d < 11 else 34 if d < 16 else 20 if d < 20 else 10)
    A.add('spot', t)
    # голое дерево со снегом на ветках
    t = Tex(32, 48)
    tr = '#3e2731' if q['amb'] > 0.7 else '#181425'
    t.rect(15, 18, 2, 30, tr)
    for (x0, y0, dx, n) in ((15, 30, -1, 9), (16, 26, 1, 10), (15, 20, -1, 7), (16, 16, 1, 6), (15, 12, 0, 8), (14, 24, -1, 5), (17, 34, 1, 6)):
        x, y = x0, y0
        for i in range(n):
            x += dx; y -= 1 if i % 2 == 0 or dx == 0 else 0
            t.px(x, y, tr)
            if i > 2 and i % 2 == 0:
                t.px(x, y - 1, sn)
    A.add('tree', t)
    # скамейка, забор, небо, ворота
    t = Tex(16, 8, q['wood']); t.rect(0, 0, 16, 2, sn); t.rect(0, 5, 16, 1, q['wood2']); A.add('bench', t)
    t = Tex(32, 24, shadec('#5a6988', 0.5 + 0.5 * q['amb']))
    for x in range(0, 32, 8):
        t.rect(x, 0, 1, 24, shadec('#3a4466', 0.5 + 0.5 * q['amb']))
    t.rect(0, 0, 32, 2, sn); t.rect(0, 12, 32, 1, shadec('#3a4466', 0.5 + 0.5 * q['amb'])); A.add('fence', t)
    t = Tex(64, 128)
    s0, s1 = lib.rgb(q['sky'][0]), lib.rgb(q['sky'][1])
    for y in range(128):
        k = min(4, int(max(0, y - 28) / 100 * 5)) / 4.0
        t.rect(0, y, 64, 1, mixc(s0, s1, k))
    for _ in range(q['stars']):
        t.px(rnd.i(64), rnd.i(80), '#ffffff' if rnd.u() < 0.6 else '#8b9bb4')
    A.add('sky', t)
    t = Tex(16, 16, '#181425')
    for y in range(16):
        for x in range(16):
            if x % 4 == 0 or y % 4 == 0:
                t.px(x, y, '#3a4466')
    A.add('gnet', t)
    t = Tex(8, 8, '#e43b44'); t.rect(0, 0, 8, 1, sn); A.add('gpost', t)
    # снеговик: снег, морковка, ведро, угольки
    t = Tex(8, 8, '#f77622'); A.add('carrot', t)
    t = Tex(8, 8, '#5a6988'); t.rect(0, 0, 8, 2, '#8b9bb4'); A.add('bucket', t)
    t = Tex(4, 4, '#181425'); A.add('coal', t)
    # бельё на верёвке и ковёр на перекладине: дворовые мелочи
    t = Tex(32, 16)
    t.rect(0, 0, 32, 1, '#8b9bb4')
    for i, c in enumerate(('#e43b44', '#ffffff', '#17a7b8', '#fee761')):
        t.rect(2 + i * 8, 1, 5, 8 + (i % 2) * 4, shadec(c, 0.5 + 0.5 * q['amb']))
    A.add('laundry', t)
    return A


def blob(m, part, c, r, h, uv, uv2, sh=1.0, n=6, seed=0):
    """Сугроб: низкая горка из n граней вокруг вершины."""
    rnd = Rnd(seed + 3)
    pts = []
    for i in range(n):
        a = i / n * 2 * math.pi
        k = 0.75 + 0.5 * rnd.u()
        pts.append((c[0] + math.cos(a) * r[0] * k, c[1] + math.sin(a) * r[1] * k, c[2]))
    top = (c[0] + (rnd.u() - 0.5) * r[0] * 0.4, c[1] + (rnd.u() - 0.5) * r[1] * 0.4, c[2] + h)
    for i in range(n):
        a, b = pts[i], pts[(i + 1) % n]
        mid = ((a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1], h * 0.6)
        x, y, w, hh = uv if i % 2 == 0 else uv2
        m.quad(part, [top, b, a, a], [(x + w / 2, y), (x + w, y + hh), (x, y + hh), (x, y + hh)], mid, sh, tri=True)


def ball(m, part, c, r, uv, uv2, sh=1.0):
    """Шар снеговика: 6 граней по кругу, 3 пояса."""
    rings = [(-0.92, 0.38), (-0.35, 0.94), (0.35, 0.94), (0.92, 0.38)]
    n = 6
    for j in range(len(rings) - 1):
        for i in range(n):
            a0, a1 = i / n * 2 * math.pi, (i + 1) / n * 2 * math.pi
            z0, k0 = rings[j]; z1, k1 = rings[j + 1]
            p = [(c[0] + math.cos(a0) * r * k1, c[1] + math.sin(a0) * r * k1, c[2] + z1 * r), (c[0] + math.cos(a1) * r * k1, c[1] + math.sin(a1) * r * k1, c[2] + z1 * r),
                 (c[0] + math.cos(a1) * r * k0, c[1] + math.sin(a1) * r * k0, c[2] + z0 * r), (c[0] + math.cos(a0) * r * k0, c[1] + math.sin(a0) * r * k0, c[2] + z0 * r)]
            am = (a0 + a1) / 2
            m.quad(part, p, uv if (i + j) % 2 else uv2, (math.cos(am), math.sin(am), (z0 + z1) / 2), sh)
    for sg, (zz, kk) in ((1, rings[-1]), (-1, rings[0])):
        m.quad(part, [(c[0] - r * kk * 0.7, c[1] - r * kk * 0.7, c[2] + zz * r), (c[0] + r * kk * 0.7, c[1] - r * kk * 0.7, c[2] + zz * r),
                      (c[0] + r * kk * 0.7, c[1] + r * kk * 0.7, c[2] + zz * r), (c[0] - r * kk * 0.7, c[1] + r * kk * 0.7, c[2] + zz * r)], uv, (0, 0, sg), sh)


def build(kind='dvor', mood='dusk', name=None):
    q = MOODS[mood]
    x0, y0, x1, y1 = RECTS[kind]
    A = paint(q, 4 if kind == 'dvor' else 9)
    m = Mesh(name or ('yard_' + mood), {'atlas': (A.w, A.h)})
    for part, mode in (('sky', 'emit'), ('ground', 'opaque'), ('shell', 'opaque'), ('lights', 'emit'), ('cutout', 'cutout'), ('glow', 'blend')):
        m.part(part, 'atlas', mode)
    R = A.r
    amb = q['amb']
    rnd = Rnd(11 if kind == 'dvor' else 29)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    W, L = x1 - x0, y1 - y0
    c = 26.0          # срез углов коробки

    # ---- небо: четыре далёкие стены и «потолок»
    D = 900.0
    for a, b in (((cx - D, cy - D), (cx + D, cy - D)), ((cx + D, cy - D), (cx + D, cy + D)), ((cx + D, cy + D), (cx - D, cy + D)), ((cx - D, cy + D), (cx - D, cy - D))):
        for j in range(6):
            pa, pb = (a[0] + (b[0] - a[0]) * j / 6, a[1] + (b[1] - a[1]) * j / 6), (a[0] + (b[0] - a[0]) * (j + 1) / 6, a[1] + (b[1] - a[1]) * (j + 1) / 6)
            m.wall('sky', pa, pb, -40, 600, R('sky'), (cx - (a[0] + b[0]) / 2, cy - (a[1] + b[1]) / 2))
    m.floor('sky', cx - D, cy - D, cx + D, cy + D, 600, R('sky', (0, 0, 64, 1)), up=False)
    # ---- снег вокруг
    m.floor('ground', cx - D, cy - D, cx + D, cy + D, -0.6, R('snow', (2, 2, 4, 4)), flat=amb)
    for i in range(10):
        gx, gy = cx + (rnd.u() - 0.5) * 900, cy + (rnd.u() - 0.5) * 1100
        if x0 - 30 < gx < x1 + 30 and y0 - 30 < gy < y1 + 30:
            continue
        m.floor('ground', gx - 40, gy - 30, gx + 40, gy + 30, -0.4, R('snow2'), flat=amb)

    # ---- коробка: восьмиугольник из досок, калитка на левом борту
    pts = [(x0 + c, y0), (x1 - c, y0), (x1, y0 + c), (x1, y1 - c), (x1 - c, y1), (x0 + c, y1), (x0, y1 - c), (x0, y0 + c)]
    gate = (cy + 40, cy + 84)
    for i in range(8):
        a, b = pts[i], pts[(i + 1) % 8]
        Ls = math.hypot(b[0] - a[0], b[1] - a[1])
        n = max(1, int(round(Ls / 48)))
        nrm = ((a[1] - b[1]) / Ls, (b[0] - a[0]) / Ls)
        if nrm[0] * (cx - a[0]) + nrm[1] * (cy - a[1]) < 0:
            nrm = (-nrm[0], -nrm[1])
        for j in range(n):
            pa, pb = (a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n), (a[0] + (b[0] - a[0]) * (j + 1) / n, a[1] + (b[1] - a[1]) * (j + 1) / n)
            if i == 6 and gate[0] < (pa[1] + pb[1]) / 2 < gate[1]:
                continue
            oa, ob = (pa[0] - nrm[0] * 3, pa[1] - nrm[1] * 3), (pb[0] - nrm[0] * 3, pb[1] - nrm[1] * 3)
            m.wall('shell', pa, pb, 0, BH, R('planks'), nrm, sh=amb)
            m.wall('shell', oa, ob, 0, BH, R('planksout'), (-nrm[0], -nrm[1]), sh=amb * 0.9)
            m.quad('shell', [(oa[0], oa[1], BH), (ob[0], ob[1], BH), (pb[0], pb[1], BH), (pa[0], pa[1], BH)], R('snow', (0, 0, 8, 3)), (0, 0, 1), sh=amb)
    # ---- сугробы за бортом
    k = 0
    for i in range(8):
        a, b = pts[i], pts[(i + 1) % 8]
        Ls = math.hypot(b[0] - a[0], b[1] - a[1])
        n = max(1, int(Ls / 70))
        for j in range(n):
            t = (j + 0.5) / n
            px, py = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
            ox, oy = px - cx, py - cy
            d = math.hypot(ox, oy)
            if i == 6 and gate[0] - 20 < py < gate[1] + 20:
                continue
            k += 1
            off = 16 + rnd.u() * 8
            blob(m, 'shell', (px + ox / d * off, py + oy / d * off, 0), (20 + rnd.u() * 12, 16 + rnd.u() * 10), 10 + rnd.u() * 12, R('snow'), R('snow2'), sh=amb, seed=k)

    # ---- дворовые ворота: красная рама, тёмная сетка
    def goal(gy, sg):
        gw, gh, gd = 34.0, 26.0, 14.0
        for sx in (-1, 1):
            m.beam('shell', (cx + sx * gw, gy, 0), (cx + sx * gw, gy, gh), 1.3, R('gpost', (0, 2, 8, 6)), sh=amb)
            m.quad('shell', [(cx + sx * gw, gy - sg * gd * 0.5, gh), (cx + sx * gw, gy, gh), (cx + sx * gw, gy, 0), (cx + sx * gw, gy - sg * gd, 0)], R('gnet'), (-sx, 0, 0), sh=amb * 0.9)
        m.beam('shell', (cx - gw - 1.3, gy, gh), (cx + gw + 1.3, gy, gh), 1.3, R('gpost'), sh=amb)
        m.quad('shell', [(cx - gw, gy - sg * gd * 0.5, gh), (cx + gw, gy - sg * gd * 0.5, gh), (cx + gw, gy - sg * gd, 0), (cx - gw, gy - sg * gd, 0)], R('gnet'), (0, sg, 0.3), sh=amb * 0.95)
        m.quad('shell', [(cx - gw, gy - sg * gd * 0.5, gh), (cx + gw, gy - sg * gd * 0.5, gh), (cx + gw, gy, gh), (cx - gw, gy, gh)], R('gnet', (0, 0, 16, 4)), (0, 0, -1), sh=amb * 0.8)
    goal(y0 + 22, 1)
    goal(y1 - 22, -1)
    m.anchors['goal_far'] = [cx, y0 + 22, 0, 34.0, 26.0]
    m.anchors['goal_near'] = [cx, y1 - 22, 0, 34.0, 26.0]

    # ---- сетка-рабица за воротами на столбах
    for gy, sg in ((y0 - 3.5, 1), (y1 + 3.5, -1)):
        for i in range(4):
            xa, xb = x0 + c + i * (W - 2 * c) / 4, x0 + c + (i + 1) * (W - 2 * c) / 4
            m.wall('cutout', (xa, gy), (xb, gy), BH, BH + 46, R('mesh'), (0, sg), flat=amb)
            m.beam('shell', (xa, gy, 0), (xa, gy, BH + 46), 1.0, R('pole'), sh=amb)
        m.beam('shell', (x1 - c, gy, 0), (x1 - c, gy, BH + 46), 1.0, R('pole'), sh=amb)

    # ---- пятиэтажки: две за дальним торцом, по одной по бокам, одна за спиной
    def house(ax, ay, bx, by, depth, tex, bays):
        H = 150.0
        Ls = math.hypot(bx - ax, by - ay)
        nx, ny = (ay - by) / Ls, (bx - ax) / Ls
        if nx * (cx - ax) + ny * (cy - ay) < 0:
            nx, ny = -nx, -ny
        for j in range(bays):
            pa, pb = (ax + (bx - ax) * j / bays, ay + (by - ay) * j / bays), (ax + (bx - ax) * (j + 1) / bays, ay + (by - ay) * (j + 1) / bays)
            m.wall('shell', pa, pb, 30, 30 + H, R(tex), (nx, ny), sh=amb)
            m.wall('shell', pa, pb, 0, 30, R(tex, (0, 64, 64, 16)) if j % 2 else R('side'), (nx, ny), sh=amb)
            if j % 2 == 1:
                dm = ((pa[0] + pb[0]) / 2 + nx * 0.6, (pa[1] + pb[1]) / 2 + ny * 0.6)
                tx, ty = (bx - ax) / Ls * 11, (by - ay) / Ls * 11
                m.wall('shell', (dm[0] - tx, dm[1] - ty), (dm[0] + tx, dm[1] + ty), 0, 32, R('door'), (nx, ny), sh=amb)
        ba, bb = (ax - nx * depth, ay - ny * depth), (bx - nx * depth, by - ny * depth)
        m.wall('shell', (ax, ay), ba, 0, 30 + H, R('side'), (ax - bx, ay - by), sh=amb)
        m.wall('shell', (bx, by), bb, 0, 30 + H, R('side'), (bx - ax, by - ay), sh=amb)
        m.quad('shell', [(ba[0], ba[1], 30 + H), (bb[0], bb[1], 30 + H), (bx, by, 30 + H), (ax, ay, 30 + H)], R('roofsnow', (0, 0, 16, 5)), (0, 0, 1), sh=amb)
        m.quad('shell', [(ax + nx, ay + ny, 30 + H + 4), (bx + nx, by + ny, 30 + H + 4), (bx + nx, by + ny, 30 + H - 3), (ax + nx, ay + ny, 30 + H - 3)], R('roofsnow'), (nx, ny, 0), sh=amb)
    house(x0 - 150, y0 - 230, x0 + 130, y0 - 230, 90, 'facade0', 5)
    house(x1 - 70, y0 - 300, x1 + 230, y0 - 300, 90, 'facade1', 5)
    house(x0 - 250, y0 - 60, x0 - 250, y0 + 280, 90, 'facade1', 6)
    house(x1 + 260, y0 + 60, x1 + 260, y1 - 60, 90, 'facade0', 6)
    house(x0 - 100, y1 + 280, x1 + 100, y1 + 280, 90, 'facade0', 7)

    # ---- гаражи: ряд за дальним торцом и ряд справа
    def garages(ax, ay, bx, by, n, depth=44.0):
        Ls = math.hypot(bx - ax, by - ay)
        nx, ny = (ay - by) / Ls, (bx - ax) / Ls
        if nx * (cx - ax) + ny * (cy - ay) < 0:
            nx, ny = -nx, -ny
        for j in range(n):
            pa, pb = (ax + (bx - ax) * j / n, ay + (by - ay) * j / n), (ax + (bx - ax) * (j + 1) / n, ay + (by - ay) * (j + 1) / n)
            m.wall('shell', pa, pb, 0, 38, R('garage'), (nx, ny), sh=amb)
        ba, bb = (ax - nx * depth, ay - ny * depth), (bx - nx * depth, by - ny * depth)
        m.quad('shell', [(ba[0], ba[1], 36), (bb[0], bb[1], 36), (bx, by, 38), (ax, ay, 38)], R('roofsnow', (0, 0, 16, 5)), (0, 0, 1), sh=amb)
        m.wall('shell', (ax, ay), ba, 0, 37, R('side'), (ax - bx, ay - by), sh=amb)
        m.wall('shell', (bx, by), bb, 0, 37, R('side'), (bx - ax, by - ay), sh=amb)
    garages(x0 - 20, y0 - 70, x1 + 20, y0 - 70, 3)
    garages(x1 + 90, y0 + 40, x1 + 90, y0 + 280, 2)

    # ---- забор слева
    for j in range(6):
        ya, yb = y0 + 300 + j * 48, y0 + 348 + j * 48
        m.wall('shell', (x0 - 120, ya), (x0 - 120, yb), 0, 36, R('fence'), (1, 0), sh=amb)

    # ---- фонари: столб, плафон, ореол и пятно света на земле
    lamps = [(x0 - 12, y0 + L * 0.28), (x1 + 12, y0 + L * 0.72)] + ([(x1 + 12, y0 + L * 0.2), (x0 - 12, y0 + L * 0.8)] if kind == 'rk' else [])
    for lx, ly in lamps:
        sg = 1 if lx < cx else -1
        m.beam('shell', (lx, ly, 0), (lx, ly, 96), 1.4, R('pole'), sh=amb)
        m.beam('shell', (lx, ly, 95), (lx + sg * 22, ly, 99), 1.1, R('pole'), sh=amb)
        hx = lx + sg * 22
        m.box('lights' if q['lamp'] else 'shell', hx - 5, hx + 5, ly - 4, ly + 4, 93, 98, R('bulb') if q['lamp'] else R('pole'), faces='xXyYz')
        if q['lamp']:
            m.quad('glow', [(hx - 30, ly, 124), (hx + 30, ly, 124), (hx + 30, ly, 64), (hx - 30, ly, 64)], R('glow'), (0, 1, 0), flat=1.0)
            m.quad('glow', [(hx, ly - 30, 124), (hx, ly + 30, 124), (hx, ly + 30, 64), (hx, ly - 30, 64)], R('glow'), (-sg, 0, 0), flat=1.0)
            m.floor('glow', hx + sg * 24 - 92, ly - 92, hx + sg * 24 + 92, ly + 92, 0.6, R('spot'), flat=1.0)
    m.anchors['lamps'] = [[lx + (22 if lx < cx else -22), ly, 95.0] for lx, ly in lamps]

    # ---- скамейка, снеговик, деревья, бельё
    bx_, by_ = x1 + 30, y1 - 120
    m.box('shell', bx_, bx_ + 8, by_, by_ + 44, 8, 10, R('bench'), faces='xXyYZz', sh=amb)
    m.box('shell', bx_ + 7, bx_ + 9, by_, by_ + 44, 12, 20, R('bench'), faces='xXyY', sh=amb)
    for yy in (by_ + 4, by_ + 38):
        m.box('shell', bx_ + 1, bx_ + 8, yy, yy + 2, 0, 20, R('pole'), faces='xXyY', sh=amb)
    m.anchors['bench'] = [bx_, by_, bx_ + 9, by_ + 44, 10.0]
    sx_, sy_ = x0 - 36, y0 + L * 0.45
    ball(m, 'shell', (sx_, sy_, 9), 10, R('snow'), R('snow2'), sh=amb)
    ball(m, 'shell', (sx_, sy_, 24), 7.5, R('snow'), R('snow2'), sh=amb)
    ball(m, 'shell', (sx_, sy_, 35.5), 5.5, R('snow'), R('snow2'), sh=amb)
    m.box('shell', sx_ - 4, sx_ + 4, sy_ - 4, sy_ + 4, 39.5, 46, R('bucket'), faces='xXyYZ', sh=amb)
    m.beam('shell', (sx_ + 5, sy_, 36), (sx_ + 11, sy_, 35.5), 0.9, R('carrot'), sh=amb)
    for dy in (-2, 2):
        m.box('shell', sx_ + 5, sx_ + 5.6, sy_ + dy - 0.7, sy_ + dy + 0.7, 37.5, 39, R('coal'), faces='X', flat=1.0)
    for dy, dz in ((-9, 1), (9, 3)):
        m.beam('shell', (sx_, sy_ + dy * 0.7, 26), (sx_ + 3, sy_ + dy * 1.9, 30 + dz), 0.6, R('pole'), sh=amb)
    m.anchors['snowman'] = [sx_, sy_, 0.0]
    for (tx, ty, s) in ((x0 - 70, y0 + 40, 1.3), (x1 + 60, y1 - 30, 1.5), (x0 - 150, y1 - 60, 1.2), (x1 + 150, y0 - 20, 1.4), (x0 + 40, y0 - 130, 1.3), (x1 + 170, y1 + 90, 1.6)):
        for dx, dy in ((1, 0), (0, 1)):
            m.wall('cutout', (tx - dx * 16 * s, ty - dy * 16 * s), (tx + dx * 16 * s, ty + dy * 16 * s), 0, 48 * s * 1.5, R('tree'), (dy, -dx) if dx else (1, 0), flat=amb)
    m.wall('cutout', (x0 - 110, y1 - 20), (x0 - 46, y1 - 20), 30, 62, R('laundry'), (0, -1), flat=amb)
    for xx in (x0 - 110, x0 - 46):
        m.beam('shell', (xx, y1 - 20, 0), (xx, y1 - 20, 64), 1.0, R('pole'), sh=amb)

    sk = lib.rgb(q['sky'][0])
    m.meta.update(title={'day': 'Двор днём', 'dusk': 'Двор в сумерках', 'night': 'Ночной каток'}[mood] + (' (коробка 3 на 3)' if kind == 'dvor' else ' (за гаражами)'),
                  rect=[x0, y0, x1, y1], boardH=BH, mood=mood, kind=kind, sky=[round(v / 255, 3) for v in sk], cam=[cx + 16, y0 + L * 0.62],
                  ice='yard_rink.png' if kind == 'dvor' else 'rk_yard.png')
    return m, A


def ground_texture(path, kind, mood):
    """Лёд двора для просмотрщика и рендеров: рисунок игры как есть (в игре его рисует сама игра)."""
    import os
    import numpy as np
    src = lib.png_read(os.path.join(lib.ASSETS, 'yard_rink.png' if kind == 'dvor' else 'rk_yard.png'))
    x0, y0, x1, y1 = [int(v) for v in RECTS[kind]]
    a = src[y0:y1, x0:x1].copy()
    if mood == 'day':     # днём тот же рисунок, высветленный к цвету дневного льда игры
        rgbv = a[:, :, :3].astype(np.float64)
        a[:, :, :3] = np.clip(rgbv * 0.55 + np.array(lib.rgb('#a8d6f3')) * 0.62, 0, 255).astype(np.uint8)
    lib.png_write(path, a)
    return path, (x1 - x0, y1 - y0)


def ground_mesh(kind, size):
    x0, y0, x1, y1 = RECTS[kind]
    m = Mesh('yardice', {'ice': size})
    m.part('ice', 'ice', 'opaque')
    c = 26.0
    # восьмиугольник льда: середина и две трапеции
    m.quad('ice', [(x0, y0 + c, 0), (x1, y0 + c, 0), (x1, y1 - c, 0), (x0, y1 - c, 0)], [(0, c), (size[0], c), (size[0], size[1] - c), (0, size[1] - c)], (0, 0, 1), flat=1.0)
    m.quad('ice', [(x0 + c, y0, 0), (x1 - c, y0, 0), (x1, y0 + c, 0), (x0, y0 + c, 0)], [(c, 0), (size[0] - c, 0), (size[0], c), (0, c)], (0, 0, 1), flat=1.0)
    m.quad('ice', [(x0, y1 - c, 0), (x1, y1 - c, 0), (x1 - c, y1, 0), (x0 + c, y1, 0)], [(0, size[1] - c), (size[0], size[1] - c), (size[0] - c, size[1]), (c, size[1])], (0, 0, 1), flat=1.0)
    return m
