# -*- coding: utf-8 -*-
"""Руки в крагах, клюшка и шайба для нырка: модель вместо «трубок».

Хват ЛЕВЫЙ (правило проекта): нижняя рука левая, верхняя правая, крюк слева от корпуса. Размер детский.
Система координат та же, что у рук в dive-next.js: герой в начале координат, смотрит к -y, глаза на высоте 43,
крюк в позе «ведение» лежит у точки (-2, -56, 2). Слой ставит модель матрицей (поворот по взгляду, масштаб HS 1.15).

Позы строятся одной функцией и имеют одинаковое число вершин: слой может подменять буфер вершин или смешивать позы.
Части модели = материалы: kit (рукав, перекрашивается умножением на цвет клуба), trim (полоса на рукаве, тоже перекрашивается),
glove, cuff, wood, tape, blade. Свет запечён в три тона, как у пиксельных фигурок."""
import math
import numpy as np
import lib
from lib import Tex, Mesh

EYE = 43.0
PITCH = 0.16
LIGHT = np.array((-0.35, 0.3, 0.88)); LIGHT = LIGHT / np.linalg.norm(LIGHT)      # в осях игры: слева-сзади-сверху

# материалы: (тень, основа, свет). kit и trim серые: слой умножает их на цвет клуба
MATS = dict(
    kit=('#a0a0a0', '#d2d2d2', '#ffffff'), trim=('#a0a0a0', '#d2d2d2', '#ffffff'),
    glove=('#181425', '#262b44', '#3a4466'), pad=('#262b44', '#3a4466', '#5a6988'), cuff=('#8b9bb4', '#c0cbdc', '#ffffff'),
    wood=('#733e39', '#b86f50', '#e4a672'), tape=('#8b9bb4', '#dfe9f5', '#ffffff'), blade=('#181425', '#1f1b30', '#3a4466'),
    grip=('#181425', '#262b44', '#3a4466'), puck=('#0e0c18', '#181425', '#3a4466'),
)
ORDER = ['kit', 'trim', 'glove', 'pad', 'cuff', 'wood', 'tape', 'blade', 'grip', 'puck']

POSES = {
    # heel: пятка крюка, up: верхняя (правая) кисть, t: где на клюшке нижняя (левая) кисть, el / er: локти, toe: куда смотрит носок крюка
    'carry': dict(title='ведение', heel=(-3.5, -48.8, 1.3), up=(10.5, -29.0, 17.5), t=0.5, el=(-13, -22, 1), er=(20, -12, 5), toe='along', open=0.0),
    'windup': dict(title='замах', heel=(-27.0, -36.0, 16.0), up=(4.0, -28.0, 17.5), t=0.5, el=(-15, -16, 0), er=(15, -12, 5), toe='along', open=0.0),
    'shot': dict(title='бросок', heel=(1.0, -66.0, 5.0), up=(9.0, -31.0, 18.0), t=0.47, el=(-8, -28, -2), er=(19, -15, 6), toe='across', open=0.0),
    'tense': dict(title='дрожь (сжал клюшку)', heel=(-3.5, -47.5, 1.3), up=(9.5, -29.0, 19.5), t=0.44, el=(-11, -22, 3), er=(18, -13, 8), toe='along', open=-0.3),
}
G = 0.86        # размер краги (детская)


def unit(v):
    v = np.array(v, float)
    return v / (np.linalg.norm(v) or 1.0)


class Builder:
    def __init__(s):
        s.T = Tex(64, 64)
        s.uv = {}
        for i, k in enumerate(ORDER):
            for j in range(3):
                s.T.rect(j * 8, i * 6, 8, 6, MATS[k][j])
                s.uv[(k, j)] = (j * 8 + 2, i * 6 + 2, 3, 2)
        s.m = Mesh('hands', {'atlas': (64, 64)})
        for k in ORDER[:-1]:
            s.m.part(k, 'atlas', 'opaque')

    def face(s, mat, pts, out):
        """Грань с тоном по нормали: свет, основа или тень."""
        P = [np.array(p, float) for p in pts]
        n = np.cross(P[1] - P[0], P[3] - P[0])
        if np.linalg.norm(n) < 1e-9:
            return
        n = unit(n)
        if np.dot(n, out) < 0:
            n = -n
        l = float(np.dot(n, LIGHT))
        tone = 2 if l > 0.55 else 1 if l > -0.05 else 0
        s.m.quad(mat, [tuple(p) for p in P], s.uv[(mat, tone)], tuple(n), flat=1.0)

    def obox(s, mat, c, X, Y, Z, h, mats=None):
        """Коробка с осями X, Y, Z и полуразмерами h. mats: {'+z': 'pad'} и т. п. для отдельных граней."""
        c = np.array(c, float)
        ax = [np.array(X, float), np.array(Y, float), np.array(Z, float)]
        for i, name in enumerate('xyz'):
            for sg in (-1, 1):
                a, b = ax[(i + 1) % 3] * h[(i + 1) % 3], ax[(i + 2) % 3] * h[(i + 2) % 3]
                o = c + ax[i] * h[i] * sg
                mt = (mats or {}).get(('+' if sg > 0 else '-') + name, mat)
                s.face(mt, [o - a + b, o + a + b, o + a - b, o - a - b], ax[i] * sg)

    def frustum(s, mat, c0, c1, U, V, h0, h1, caps=(True, True), mats=None):
        """Усечённая коробка от сечения c0 (полуразмеры h0) до c1 (h1); U, V: оси сечения."""
        c0, c1, U, V = np.array(c0, float), np.array(c1, float), np.array(U, float), np.array(V, float)
        d = unit(c1 - c0)
        for k, (su, sv) in enumerate(((1, 0), (0, 1), (-1, 0), (0, -1))):
            n = U * su + V * sv
            t = V * su - U * sv
            hn0, ht0 = (h0[0] if su else h0[1]), (h0[1] if su else h0[0])
            hn1, ht1 = (h1[0] if su else h1[1]), (h1[1] if su else h1[0])
            p = [c0 + n * hn0 - t * ht0, c0 + n * hn0 + t * ht0, c1 + n * hn1 + t * ht1, c1 + n * hn1 - t * ht1]
            s.face((mats or {}).get(k, mat), p, n)
        if caps[0]:
            s.face(mat, [c0 - U * h0[0] - V * h0[1], c0 + U * h0[0] - V * h0[1], c0 + U * h0[0] + V * h0[1], c0 - U * h0[0] + V * h0[1]], -d)
        if caps[1]:
            s.face(mat, [c1 - U * h1[0] - V * h1[1], c1 + U * h1[0] - V * h1[1], c1 + U * h1[0] + V * h1[1], c1 - U * h1[0] + V * h1[1]], d)


def build_pose(B, p):
    heel, up = np.array(p['heel'], float), np.array(p['up'], float)
    sd = unit(heel - up)                     # вдоль клюшки от верхней руки к пятке: клюшка прямая
    lo = up + (heel - up) * p['t']           # нижняя (левая) кисть лежит на древке
    butt = up - sd * 6.0                     # торец клюшки за верхней рукой
    side = unit(np.cross(sd, (0, 0, 1)))
    upv = unit(np.cross(side, sd))
    # --- клюшка: древко (детское: тонкое), обмотка-шишка на торце, обмотка под верхней рукой
    B.frustum('tape', butt - sd * 0.2, butt + sd * 2.4, side, upv, (1.2, 1.0), (1.2, 1.0))
    B.frustum('grip', butt + sd * 2.4, up + sd * 3.6, side, upv, (0.92, 0.7), (0.92, 0.7), caps=(False, False))
    B.frustum('wood', up + sd * 3.6, heel + sd * 0.3, side, upv, (0.88, 0.64), (0.84, 0.6), caps=(False, True))
    # --- крюк: два звена с загибом, белая обмотка посередине, тёмные носок и пятка
    fwd = unit((sd[0], sd[1], 0))
    left = np.array((-1.0, 0.0, 0.0))
    if p.get('toe') == 'across':             # бросок: крюк поперёк, носком влево, плоскостью к воротам
        bd = unit(left * 0.96 + np.array((0, -0.2, 0.18)))
        bn = np.array((0.0, -1.0, 0.0))
    else:                                    # ведение: носок продолжает клюшку по льду, загиб вправо (левый хват)
        bd = unit(fwd + np.array((0, 0, 0.02)))
        bn = unit(np.cross(bd, (0, 0, 1)))
        if bn[0] < 0:
            bn = -bn                         # сторона броска у левого хвата справа
    bz = unit(np.cross(bn, bd))
    if bz[2] < 0:
        bz = -bz
    h = 2.3
    base = heel + bz * (h - 1.1)
    b1 = base + bd * 5.2
    bd2 = unit(bd * 0.95 + bn * 0.26)
    b2 = b1 + bd2 * 6.2
    B.frustum('blade', base - bd * 0.7, base + bd * 1.2, bn, bz, (0.85, h), (0.85, h), caps=(True, False))
    B.frustum('tape', base + bd * 1.2, b1, bn, bz, (0.85, h), (0.85, h), caps=(False, False))
    B.frustum('tape', b1, b1 + bd2 * 4.4, bn, bz, (0.85, h), (0.85, h * 0.95), caps=(False, False))
    B.frustum('blade', b1 + bd2 * 4.4, b2, bn, bz, (0.85, h * 0.95), (0.7, h * 0.6), caps=(False, True))
    # --- кисти в крагах и рукава
    for key, g, el, sgn in (('lo', lo, np.array(p['el'], float), -1), ('up', up, np.array(p['er'], float), 1)):
        s_ = sd
        a = unit(el - g)                               # от кисти к локтю
        hdir = unit(-(a - s_ * np.dot(a, s_)))         # от запястья к костяшкам, поперёк клюшки
        back = unit(np.cross(s_, hdir))
        if back[2] < 0:
            back = -back
        op = p.get('open', 0.0)
        hs = lambda *v: tuple(x * G for x in v)
        # тыльная сторона ладони над древком
        hc = g + back * 1.9 * G - hdir * 0.6 * G
        B.obox('glove', hc, s_, hdir, back, hs(2.7, 2.3, 1.35))
        for k in range(3):       # три валика защиты поперёк
            B.obox('pad', hc + back * 1.55 * G + hdir * (-1.45 + k * 1.45) * G, s_, hdir, back, hs(2.45, 0.55, 0.45))
        # пальцы: четыре, огибают древко спереди
        for k in range(4):
            fc = g + (s_ * (-1.95 + k * 1.3) + hdir * 2.3 + back * 0.4) * G
            B.obox('glove', fc, s_, hdir, back, hs(0.55, 0.85, 1.9))
            B.obox('pad', fc + (hdir * 0.75 + back * 0.6) * G, s_, hdir, back, hs(0.5, 0.3, 0.85))
            B.obox('glove', g + (s_ * (-1.95 + k * 1.3) + hdir * (1.2 + op) - back * 1.35) * G, s_, hdir, back, hs(0.55, 1.35, 0.6))
        # большой палец сбоку
        B.obox('glove', g + (s_ * (3.3 * (1 if sgn < 0 else -1)) - hdir * 0.4 + back * 0.3) * G, s_, hdir, back, hs(0.75, 1.9, 0.9))
        # манжета: раструб от запястья к локтю, белая с тёмной полосой
        w0 = g + (back * 1.6 - hdir * 2.6) * G
        U_ = unit(np.cross(a, back))
        V_ = unit(np.cross(U_, a))
        B.frustum('cuff', w0, w0 + a * 2.2 * G, U_, V_, hs(2.5, 1.9), hs(3.1, 2.45), caps=(True, False))
        B.frustum('glove', w0 + a * 2.2 * G, w0 + a * 3.0 * G, U_, V_, hs(3.15, 2.5), hs(3.3, 2.6), caps=(False, False))
        B.frustum('cuff', w0 + a * 3.0 * G, w0 + a * 4.2 * G, U_, V_, hs(3.3, 2.6), hs(3.6, 2.9), caps=(False, True))
        # рукав: из-под манжеты к локтю, цвет клуба, полоса отделки
        e0 = w0 + a * 3.6 * G
        el2 = g + (el - g) * 1.3
        L = np.linalg.norm(el2 - e0)
        B.frustum('kit', e0, e0 + a * L * 0.2, U_, V_, hs(2.9, 2.4), hs(3.2, 2.7), caps=(False, False))
        B.frustum('trim', e0 + a * L * 0.2, e0 + a * L * 0.3, U_, V_, hs(3.25, 2.75), hs(3.35, 2.85), caps=(False, False))
        B.frustum('kit', e0 + a * L * 0.3, e0 + a * L, U_, V_, hs(3.35, 2.85), hs(4.4, 3.8), caps=(False, True))


def build():
    """Возвращает (Mesh позы «ведение», текстура, {поза: массив мест вершин}, {поза: подпись})."""
    out = {}
    base = None
    for name, p in POSES.items():
        B = Builder()
        build_pose(B, p)
        if base is None:
            base = B
        out[name] = B.m
    m = base.m
    m.meta.update(title='Руки в крагах и клюшка (левый хват)', eye=EYE, pitch=PITCH, hs=1.15, puck=[-2.0, -56.0, 0.0],
                  tint=['kit', 'trim'], note='герой в начале координат, смотрит к -y; модель ставится матрицей слоя, как MESH.hands')
    m.anchors['heel'] = {k: list(v['heel']) for k, v in POSES.items()}
    return m, base.T, out, {k: v['title'] for k, v in POSES.items()}


def build_puck():
    T = Tex(16, 16)
    T.rect(0, 0, 16, 8, '#262b44'); T.rect(0, 8, 16, 8, '#181425'); T.rect(0, 8, 16, 1, '#3a4466')
    m = Mesh('puck', {'atlas': (16, 16)})
    m.part('puck', 'atlas', 'opaque')
    r, h, n = 3.6, 2.6, 8
    pts = [(math.cos(i / n * 2 * math.pi) * r, math.sin(i / n * 2 * math.pi) * r) for i in range(n)]
    for i in range(n):
        a, b = pts[i], pts[(i + 1) % n]
        m.wall('puck', a, b, 0, h, (1, 9, 14, 6), ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), flat=0.85 + 0.15 * (a[0] + b[0]) / (2 * r) * -1 * 0.5)
    # крышка: веер из четырёхугольников
    for i in range(0, n, 2):
        a, b, c = pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        m.quad('puck', [(0, 0, h), (a[0], a[1], h), (b[0], b[1], h), (c[0], c[1], h)], (2, 2, 4, 4), (0, 0, 1), flat=1.0)
    m.meta.update(title='Шайба', note='центр в начале координат, лежит на льду; золотая: умножить на цвет')
    return m, T
