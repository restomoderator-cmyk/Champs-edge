# -*- coding: utf-8 -*-
"""Новые детали арены поверх модели из arena.py: стойки стекла, перила, лестницы, порталы входов, объёмные фермы,
мостики под крышей, лишние лампы, вывески на стенах, флаги над трибунами, колонки и ферма подвеса у куба.
Одни и те же детали идут и в вариант Б, и в вариант В."""
import math
from common import arena
from arena import RX0, RX1, RY0, RY1, BT, BH, SEG, SIDES, NORMALS, BENCH, seg_pts, lerp2


def add(m, A, p):
    R = A.r
    zh = p.get('zh', {})         # какие детали ставить на этой арене; пусто: полный набор «Звезды Столицы»
    c0, d0 = p['c0'], p['d0']
    dark = p.get('dark', 1.0) * p.get('bright', 1.0)
    gs, ge = p['glass']
    ZR = float(p['roof'])
    cx = (RX0 + RX1) / 2
    x0, y0, x1, y1 = m.meta['hall']
    for part, mode in (('extra', 'opaque'), ('extra_cut', 'cutout'), ('extra_emit', 'emit')):
        m.part(part, 'atlas', mode)

    # ---- стойки стекла и столбы сетки за воротами
    nseg = int(round((RY1 - RY0) / SEG))
    for i in range(nseg + 1):
        y = RY0 + i * SEG
        for side, x in (('W', RX0 - 2), ('E', RX1 + 2)):
            if side == 'W' and BENCH[0] < y < BENCH[1]:      # у скамейки стекла нет
                continue
            m.beam('extra', (x, y, BH), (x, y, BH + gs + 2), 0.9, R('post'), sh=dark)
    for i in range(5):
        x = RX0 + i * (RX1 - RX0) / 4
        for y in (RY0 - 2, RY1 + 2):
            m.beam('extra', (x, y, BH), (x, y, BH + ge + (p.get('pnet', 0) if i in (0, 4) else 2)), 0.9 if i not in (0, 4) else 1.2, R('post'), sh=dark)
    for y in (RY0 - 2, RY1 + 2):
        m.beam('extra', (RX0, y, BH + ge + p.get('pnet', 0)), (RX1, y, BH + ge + p.get('pnet', 0)), 0.8, R('post'), sh=dark)

    # ---- ярусы: где какой ряд
    tiers, d, z = [], d0, 16.0 if p['style'] != 'school' else 12.0
    for ti, t in enumerate(p['tiers']):
        if ti > 0:
            d += 2; z += 42
        tiers.append(dict(d=d, z=z, **t))
        d += t['rows'] * t['tread']; z += t['rows'] * t['rise']

    # ---- лестницы в проходах и перила вдоль них
    for ti, t in enumerate(tiers):
        for k, sname in enumerate(SIDES):
            if sname not in 'NESW' or sname not in t['segs']:
                continue
            nrm = NORMALS[sname]
            for c in p.get('aisles', {}).get(sname, []):
                def pt(dd, off=0.0):
                    a, b = seg_pts(dd, c0, k)
                    if sname in 'EW':
                        return (a[0], c + off)
                    return (c + off, a[1])
                da, db = t['d'] - 0.4, t['d'] + t['rows'] * t['tread'] - 0.4
                za, zb = t['z'] - t['rise'], t['z'] + (t['rows'] - 1) * t['rise']
                (ax, ay), (bx, by) = pt(da, -4.6), pt(da, 4.6)
                (cx2, cy2), (dx2, dy2) = pt(db, 4.6), pt(db, -4.6)
                m.quad('extra', [(dx2, dy2, zb + 0.4), (cx2, cy2, zb + 0.4), (bx, by, za + 0.4), (ax, ay, za + 0.4)],
                       R('stair', (0, 0, 16, 8 * t['rows'])), (-nrm[0], -nrm[1], 0.5), flat=min(1.0, 0.9 * dark))
                for off in (-5.0, 5.0):
                    (px, py), (qx, qy) = pt(da, off), pt(db, off)
                    n = t['rows'] // 2 or 1
                    for j in range(n):
                        (ex, ey), (fx, fy) = lerp2((px, py), (qx, qy), j / n), lerp2((px, py), (qx, qy), (j + 1) / n)
                        ez, fz = za + (zb - za) * j / n, za + (zb - za) * (j + 1) / n
                        m.quad('extra_cut', [(ex, ey, ez + 12), (fx, fy, fz + 12), (fx, fy, fz + 4), (ex, ey, ez + 4)], R('rail'), None, flat=0.95)

    # ---- перила перед верхним ярусом
    for ti, t in enumerate(tiers[1:], 1):
        for k, sname in enumerate(SIDES):
            if sname not in t['segs']:
                continue
            a, b = seg_pts(t['d'] - 0.6, c0, k)
            nrm = NORMALS[sname]
            L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, int(round(L / 48)))
            for j in range(n):
                m.wall('extra_cut', lerp2(a, b, j / n), lerp2(a, b, (j + 1) / n), t['z'], t['z'] + 9, R('rail'), (-nrm[0], -nrm[1]), flat=1.0)

    # ---- порталы входов в нижнем ярусе
    t = tiers[0]
    for sname, c in zh.get('portals', (('E', 218), ('E', 546), ('W', 218), ('N', 160))):
        k = SIDES.index(sname)
        r0, r1 = 2, min(6, t['rows'] - 1)
        da, db = t['d'] + r0 * t['tread'], t['d'] + r1 * t['tread']
        zb, zt = t['z'] + (r0 - 1) * t['rise'], t['z'] + r1 * t['rise']
        a, _ = seg_pts(da, c0, k); b, _ = seg_pts(db, c0, k)
        if sname in 'EW':
            xa, xb = sorted((a[0], b[0]))
            m.box('extra', xa, xb, c - 17, c + 17, zb, zt + 4, R('wall'), R('tread'), faces=('yYZ'), sh=0.8 * dark)
            m.wall('extra', (a[0], c - 17), (a[0], c + 17), zb, zt + 4, R('portal'), (-1 if sname == 'E' else 1, 0), flat=min(1.0, dark))
        else:
            ya, yb = sorted((a[1], b[1]))
            m.box('extra', c - 17, c + 17, ya, yb, zb, zt + 4, R('wall'), R('tread'), faces=('xXZ'), sh=0.8 * dark)
            m.wall('extra', (c - 17, a[1]), (c + 17, a[1]), zb, zt + 4, R('portal'), (0, 1), flat=min(1.0, dark))

    # ---- фермы: вторая стенка и низ (ферма становится объёмной), два мостика вдоль зала
    ny = m.meta['trusses']
    n = max(2, int(round((x1 - x0) / 96)))
    for j in range(ny):
        yy = y0 + (j + 0.5) * (y1 - y0) / ny
        for i in range(n):
            xa, xb = x0 + i * (x1 - x0) / n, x0 + (i + 1) * (x1 - x0) / n
            m.wall('extra_cut', (xa, yy - 14), (xb, yy - 14), ZR - 18, ZR, R('truss'), (0, 1), flat=0.62)
            m.quad('extra_cut', [(xa, yy - 14, ZR - 18), (xb, yy - 14, ZR - 18), (xb, yy, ZR - 18), (xa, yy, ZR - 18)], R('truss'), (0, 0, -1), flat=0.7)
    nl = max(3, int(round((y1 - y0) / 96)))
    for xc in (cx - 118, cx + 118) if zh.get('mostik', True) else ():
        for i in range(nl):
            ya, yb = y0 + i * (y1 - y0) / nl, y0 + (i + 1) * (y1 - y0) / nl
            u = R('truss'); uv = [(u[0], u[1] + u[3]), (u[0], u[1]), (u[0] + u[2], u[1]), (u[0] + u[2], u[1] + u[3])]
            m.quad('extra_cut', [(xc - 9, ya, ZR - 26), (xc + 9, ya, ZR - 26), (xc + 9, yb, ZR - 26), (xc - 9, yb, ZR - 26)], uv, (0, 0, -1), flat=0.74)
            for sx in (-9, 9):
                m.wall('extra_cut', (xc + sx, ya), (xc + sx, yb), ZR - 26, ZR - 14, R('truss'), (-sx, 0), flat=0.66)

    # ---- лишние лампы между прежними (без светового пятна)
    for j in range(ny if zh.get('lamps2', True) else 0):
        yy = y0 + (j + 0.5) * (y1 - y0) / ny
        for i in range(5):
            lx = RX0 + i * (RX1 - RX0) / 4
            m.box('extra_emit', lx - 7, lx + 7, yy - 13, yy - 7, ZR - 23, ZR - 19, R('lampside'), R('lamp'), faces='yYz')

    # ---- куб-табло: верхний пояс, колонки, ферма подвеса
    if 'cube' in m.anchors and p.get('cube'):
        ccx, ccy, cz, w, h = m.anchors['cube']
        top = cz + h / 2 + 6
        m.box('extra_emit', ccx - w - 4, ccx + w + 4, ccy - w - 4, ccy + w + 4, top, top + 7, R('fascia'), faces='xXyY')
        m.box('extra', ccx - w - 4, ccx + w + 4, ccy - w - 4, ccy + w + 4, top + 7, top + 9, R('cubebody'), faces='xXyYZ', sh=0.9)
        for sx in (-1, 1):
            for sy in (-1, 1):
                bx, by = ccx + sx * (w + 12), ccy + sy * (w + 12)
                m.box('extra', bx - 5, bx + 5, by - 5, by + 5, top - 16, top + 4, R('speaker'), faces='xXyYz', sh=0.95)
                m.beam('extra', (bx, by, top + 4), (bx, by, ZR), 0.5, R('post'), flat=0.5)
        for (ax, ay, bx, by) in ((-1, -1, 1, -1), (1, -1, 1, 1), (1, 1, -1, 1), (-1, 1, -1, -1)):
            m.wall('extra_cut', (ccx + ax * w * 0.8, ccy + ay * w * 0.8), (ccx + bx * w * 0.8, ccy + by * w * 0.8), top + 9, top + 23, R('truss'), (ax + bx, ay + by), flat=0.8)

    # ---- вывески и светящаяся лента на стенах над верхним ярусом
    zs = ZR - 62
    walls = [((x0 + 1.5, y0 + 150), (x0 + 1.5, y1 - 150), (1, 0)), ((x1 - 1.5, y0 + 150), (x1 - 1.5, y1 - 150), (-1, 0)), ((x0 + 180, y0 + 1.5), (x1 - 180, y0 + 1.5), (0, 1))]
    q = 0
    walls = [w for w, k in zip(walls, 'WEN') if k in zh.get('signs', 'WEN')]
    for a, b, face in walls:
        L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(2, int(round(L / 110)))
        for j in range(n):
            pa, pb = lerp2(a, b, (j + 0.14) / n), lerp2(a, b, (j + 0.86) / n)
            m.wall('extra_emit', pa, pb, zs, zs + 26, R('sign%d' % (q % 4)), face); q += 1
        n2 = max(1, int(round(L / 64)))
        for j in range(n2):
            m.wall('extra_emit', lerp2(a, b, j / n2), lerp2(a, b, (j + 1) / n2), zs - 12, zs - 6, R('fascia'), face)

    # ---- флаги над боковыми трибунами
    for sx in (RX0 - 70, RX1 + 70) if zh.get('bokflagi', True) else ():
        for i, yy in enumerate(range(120, 700, 96)):
            m.wall('extra_cut', (sx - 11, yy), (sx + 11, yy), ZR - 72, ZR - 26, R('banner%d' % ((i + (sx > cx)) % 3)), (0, 1), flat=0.82)
    return m
