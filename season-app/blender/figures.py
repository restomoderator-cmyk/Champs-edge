# -*- coding: utf-8 -*-
"""Кубические человечки: зрители в рядах, зрители-карточки, критик с блокнотом, руки в крагах для вида сверху и пр.
Лиц нет (две точки глаз на крупных фигурках), на реальных людей не похожи, надписей нет.

Фигурка собирается из коробок с ровными цветами в три тона (свет, основа, тень) из палитры игры
и снимается камерой Blender без сглаживания: получается пиксельный рисунок с настоящим объёмом."""
import math
import numpy as np
import lib
from lib import rgb, shadec, mixc


class CMesh:
    """Коробки с цветом на грань. Оси Blender: X вправо, Z вверх, человечек смотрит к -Y (на камеру)."""

    def __init__(s):
        s.f = []   # (4 точки, цвет rgb)

    @staticmethod
    def ramp(c, dark=None, light=None):
        c = rgb(c)
        return (rgb(dark) if dark else shadec(c, 0.72), c, rgb(light) if light else shadec(c, 1.22))

    def box(s, c, half, col, R=None, flat=False):
        """c: центр, half: полуразмеры, col: цвет или тройка (тень, основа, свет), R: матрица поворота 3x3."""
        c = np.array(c, float); h = np.array(half, float)
        R = np.eye(3) if R is None else np.array(R, float)
        rp = col if isinstance(col, tuple) and isinstance(col[0], tuple) else s.ramp(col)
        for ax in range(3):
            for sg in (-1, 1):
                n = np.zeros(3); n[ax] = sg
                a, b = [(1, 2), (2, 0), (0, 1)][ax]
                u = np.zeros(3); u[a] = 1
                v = np.zeros(3); v[b] = 1
                pts = []
                for (su, sv) in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                    p = n * h[ax] + u * su * h[a] + v * sv * h[b]
                    pts.append(tuple(c + R @ p))
                if sg < 0:
                    pts = pts[::-1]
                wn = R @ n
                f = 1.0 + 0.2 * max(0, wn[2]) - 0.38 * max(0, -wn[2]) - 0.14 * abs(wn[0]) - 0.02 * wn[0] - 0.3 * max(0, wn[1])
                tone = rp[1] if flat else (rp[2] if f > 1.08 else rp[1] if f > 0.9 else rp[0])
                s.f.append((pts, tone))

    def add(s, other, dx=0, dy=0, dz=0):
        for pts, col in other.f:
            s.f.append(([(p[0] + dx, p[1] + dy, p[2] + dz) for p in pts], col))


def rot_x(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])


def rot_y(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])


def rot_z(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


def limb(cm, a, b, r, col, rd=None):
    """Коробка-сегмент от точки a до точки b, полутолщина r (rd: полутолщина в глубину)."""
    a = np.array(a, float); b = np.array(b, float)
    d = b - a
    L = np.linalg.norm(d)
    if L < 1e-6:
        return
    z = d / L
    ref = np.array((0, 1, 0)) if abs(z[1]) < 0.9 else np.array((1, 0, 0))
    x = np.cross(ref, z); x /= np.linalg.norm(x)
    y = np.cross(z, x)
    R = np.stack([x, y, z], 1)
    cm.box((a + b) / 2, (r, rd or r, L / 2), col, R)


SKINS = ['#e8b796', '#e4a672', '#c28569', '#f0c8a8']
HAIRS = ['#3e2731', '#733e39', '#181425', '#b86f50', '#feae34', '#8b9bb4', '#5a6988']
COATS = ['#3a4466', '#5a6988', '#262b44', '#733e39', '#3a4466', '#5a6988', '#8b9bb4', '#b86f50', '#262b44', '#c0cbdc']


def fan_look(rnd, club, club_share=0.7):
    """Случайный вид зрителя. club: (основной, тёмный, отделка) цвета клуба."""
    is_club = rnd.u() < club_share
    coat = club[0] if is_club else rnd.pick(COATS)
    hatk = rnd.u()
    return dict(skin=rnd.pick(SKINS), hair=rnd.pick(HAIRS), coat=coat, sleeve=club[1] if is_club and rnd.u() < 0.5 else coat,
                hat=(club[0] if rnd.u() < 0.6 else rnd.pick(COATS)) if hatk < 0.35 else None, pom=hatk < 0.15,
                scarf=club[2] if (is_club and rnd.u() < 0.6) or rnd.u() < 0.12 else None, club=is_club,
                pants=rnd.pick(['#262b44', '#3a4466', '#181425', '#3e2731']))


def tiny_person(cm, x, z, look, pose, club):
    """Зритель для ряда: шаг 8 точек, всё по сетке точек. x: левый край места, z: уровень сиденья.
    pose: dict(up=0..3 на сколько привстал, arms='down'|'up'|'wide'|'head'|'scarf'|'clap', head=-1..0 опущена ли голова)."""
    up, arms, hd = pose.get('up', 0), pose.get('arms', 'down'), pose.get('head', 0)
    y = 0.0
    body = CMesh.ramp(look['coat'])
    cx = x + 4
    zt = z + 1 + up                # низ туловища
    cm.box((cx, y, zt + 3.5), (3, 1.5, 3.5), body, flat=True)                      # туловище 6 x 7
    cm.box((cx, y - 0.2, zt + 1), (3, 1.6, 1), CMesh.ramp(shadec(look['coat'], 0.8)), flat=True)   # тень понизу
    hz = zt + 7 + hd
    cm.box((cx, y - 0.5, hz + 2), (2, 1.5, 2), CMesh.ramp(look['skin']), flat=True)   # голова 4 x 4
    if look['hat']:
        cm.box((cx, y - 0.6, hz + 3.5), (2, 1.6, 1), CMesh.ramp(look['hat']), flat=True)
        if look['pom']:
            cm.box((cx, y - 0.6, hz + 4.5), (1, 1, 0.5), CMesh.ramp('#ffffff'), flat=True)
    else:
        cm.box((cx, y - 0.6, hz + 3.5), (2, 1.6, 0.5), CMesh.ramp(look['hair']), flat=True)
    if look['scarf']:
        cm.box((cx, y - 0.7, zt + 6.5), (3, 1.7, 0.5), CMesh.ramp(look['scarf']), flat=True)
    sl = CMesh.ramp(look['sleeve'] if look['sleeve'] != look['coat'] else shadec(look['coat'], 0.86))
    sk = CMesh.ramp(look['skin'])
    if arms == 'down':
        for sx in (-1, 1):
            cm.box((cx + sx * 3.5, y - 0.3, zt + 4), (0.5, 1.2, 2), sl, flat=True)
    elif arms in ('up', 'wide', 'scarf'):
        for sx in (-1, 1):
            ox = 3.5 if arms != 'wide' else 4.5
            cm.box((cx + sx * 3.5, y - 0.3, zt + 6), (0.5, 1.2, 1), sl, flat=True)
            cm.box((cx + sx * ox, y - 0.3, zt + 8.5), (0.5, 1.2, 1.5), sl, flat=True)
            cm.box((cx + sx * ox, y - 0.3, zt + 10.5), (0.5, 1.2, 0.5), sk, flat=True)
        if arms == 'scarf':
            cm.box((cx, y - 0.4, zt + 11.5), (5, 1, 1), CMesh.ramp(club[0]), flat=True)
            cm.box((cx, y - 0.5, zt + 11.5), (1.5, 1.1, 1), CMesh.ramp(club[2]), flat=True)
    elif arms == 'head':
        for sx in (-1, 1):
            cm.box((cx + sx * 3.5, y - 0.3, zt + 6.5), (0.5, 1.2, 1.5), sl, flat=True)
            cm.box((cx + sx * 2.5, y - 0.9, hz + 2.5), (0.5, 1.2, 1), sk, flat=True)
    elif arms == 'clap':
        cm.box((cx - 3.5, y - 0.3, zt + 4.5), (0.5, 1.2, 1.5), sl, flat=True)
        cm.box((cx + 3.5, y - 0.3, zt + 4.5), (0.5, 1.2, 1.5), sl, flat=True)
        cm.box((cx, y - 1.8, zt + 5), (1, 0.5, 1), sk, flat=True)


def person(cm, o, s, look, pose):
    """Крупная фигурка (карточка, критик). o: точка под ногами (x, y, z), s: размер одной «точки» фигурки.
    pose: sit (сидит), rise 0..1 (насколько встал), armL / armR: (угол в сторону, угол вперёд, сгиб локтя) в градусах,
    head: (наклон вперёд, поворот) в градусах, lean: наклон корпуса вперёд, hold: 'note' | 'pen' | 'scarf' | None на руку."""
    o = np.array(o, float)
    P = lambda x, y, z: o + np.array((x, y, z)) * s
    sit = pose.get('sit', False)
    rise = pose.get('rise', 0.0 if sit else 1.0)
    lean = math.radians(pose.get('lean', 0))
    hip = 4.0 + 5.0 * rise                # высота таза
    coat, sl = CMesh.ramp(look['coat']), CMesh.ramp(look.get('sleeve', look['coat']))
    pants, skin = CMesh.ramp(look.get('pants', '#262b44')), CMesh.ramp(look['skin'])
    shoe = CMesh.ramp(look.get('shoe', '#181425'))
    # ноги
    for sx in (-1, 1):
        if rise < 0.5:
            knee = P(sx * 1.6, -4.5, hip)
            limb(cm, P(sx * 1.6, 2.0, hip), knee, 1.3 * s, pants)
            limb(cm, knee, P(sx * 1.6, -4.5, 1), 1.2 * s, pants)
            cm.box(P(sx * 1.6, -5.2, 0.6), (1.3 * s, 2.0 * s, 0.7 * s), shoe)
        else:
            limb(cm, P(sx * 1.6, 0, hip), P(sx * 1.7, 0, 1), 1.3 * s, pants)
            cm.box(P(sx * 1.7, -0.8, 0.6), (1.3 * s, 2.0 * s, 0.7 * s), shoe)
    # корпус
    R = rot_x(lean)
    tc = P(0, 0, hip) + R @ (np.array((0, 0, 4.2)) * s)
    cm.box(tc, (3.4 * s, 2.0 * s, 4.4 * s), coat, R)
    sh = P(0, 0, hip) + R @ (np.array((0, 0, 8.0)) * s)      # линия плеч
    if look.get('scarf'):
        cm.box(sh + R @ (np.array((0, -0.2, 0.5)) * s), (2.8 * s, 2.3 * s, 0.9 * s), CMesh.ramp(look['scarf']), R)
        cm.box(sh + R @ (np.array((1.4, -2.3, -1.6)) * s), (0.9 * s, 0.4 * s, 2.0 * s), CMesh.ramp(look['scarf']), R)
    # голова
    hp, hy = math.radians(pose.get('head', (0, 0))[0]), math.radians(pose.get('head', (0, 0))[1])
    Rh = R @ rot_z(hy) @ rot_x(hp)
    hc = sh + R @ (np.array((0, -0.2, 1.2)) * s) + Rh @ (np.array((0, 0, 2.6)) * s)
    cm.box(hc, (2.6 * s, 2.5 * s, 2.6 * s), skin, Rh)
    if look.get('eyes', True):
        for sx in (-1, 1):
            cm.box(hc + Rh @ (np.array((sx * 1.2, -2.5, 0.2)) * s), (0.5 * s, 0.15 * s, 0.5 * s), CMesh.ramp('#181425'), Rh, flat=True)
    if look.get('glasses'):
        cm.box(hc + Rh @ (np.array((0, -2.6, 0.3)) * s), (2.7 * s, 0.12 * s, 0.25 * s), CMesh.ramp('#181425'), Rh, flat=True)
        for sx in (-1, 1):
            cm.box(hc + Rh @ (np.array((sx * 1.3, -2.62, 0.1)) * s), (0.9 * s, 0.14 * s, 0.8 * s), CMesh.ramp('#c0cbdc'), Rh, flat=True)
    hat = look.get('hat')
    if hat == 'cap' or look.get('cap'):
        hcol = CMesh.ramp(look.get('hatc', '#3a4466'))
        cm.box(hc + Rh @ (np.array((0, 0.1, 2.4)) * s), (2.8 * s, 2.8 * s, 1.0 * s), hcol, Rh)
        cm.box(hc + Rh @ (np.array((0, -3.2, 1.8)) * s), (2.6 * s, 1.2 * s, 0.4 * s), hcol, Rh)
    elif hat:
        hcol = CMesh.ramp(hat if hat != 'beanie' else look.get('hatc', '#e43b44'))
        cm.box(hc + Rh @ (np.array((0, 0, 2.2)) * s), (2.8 * s, 2.7 * s, 1.3 * s), hcol, Rh)
        if look.get('pom'):
            cm.box(hc + Rh @ (np.array((0, 0, 3.9)) * s), (1.0 * s, 1.0 * s, 0.8 * s), CMesh.ramp('#ffffff'), Rh)
    else:
        hair = CMesh.ramp(look['hair'])
        cm.box(hc + Rh @ (np.array((0, 0.4, 2.3)) * s), (2.75 * s, 2.5 * s, 0.9 * s), hair, Rh)
        cm.box(hc + Rh @ (np.array((0, 2.3, 0.3)) * s), (2.75 * s, 0.6 * s, 2.3 * s), hair, Rh)
    # руки
    hands = {}
    for key, sx in (('armL', -1), ('armR', 1)):   # armL: левая рука человечка, на картинке справа от зрителя? нет: x<0 слева на картинке
        a = pose.get(key, (8, 0, 10))
        side, fwd, bend = math.radians(a[0]), math.radians(a[1]), math.radians(a[2])
        s0 = sh + R @ (np.array((sx * 4.2, 0, -0.8)) * s)
        d1 = R @ rot_x(-fwd) @ rot_y(-sx * side) @ np.array((0, 0, -1.0))
        el = s0 + d1 * 4.2 * s
        d2 = R @ rot_x(-fwd - bend) @ rot_y(-sx * side) @ np.array((0, 0, -1.0))
        if len(a) > 3:     # предплечье ещё и к середине (для блокнота)
            d2 = R @ rot_x(-fwd - bend) @ rot_y(-sx * (side - math.radians(a[3]))) @ np.array((0, 0, -1.0))
        wr = el + d2 * 3.8 * s
        limb(cm, s0, el, 1.15 * s, sl)
        limb(cm, el, wr, 1.05 * s, sl)
        hp_ = wr + d2 * 0.9 * s
        cm.box(hp_, (1.1 * s, 1.1 * s, 1.1 * s), CMesh.ramp(look.get('glove', look['skin'])))
        hands[key] = (hp_, d2)
    hold = pose.get('hold') or {}
    if hold.get('note'):
        hp_, d2 = hands[hold['note']]
        Rn = R @ rot_x(math.radians(hold.get('tilt', -55)))
        cm.box(hp_ + Rn @ (np.array((1.2 if hold['note'] == 'armL' else -1.2, -0.6, 1.6)) * s), (2.3 * s, 0.35 * s, 2.9 * s), CMesh.ramp('#ffffff', '#c0cbdc'), Rn)
        cm.box(hp_ + Rn @ (np.array((1.2 if hold['note'] == 'armL' else -1.2, -0.3, 4.3)) * s), (2.3 * s, 0.45 * s, 0.35 * s), CMesh.ramp('#3a4466'), Rn)
    if hold.get('pen'):
        hp_, d2 = hands[hold['pen']]
        limb(cm, hp_ + np.array((0, -0.6, -0.6)) * s, hp_ + np.array((0.4, -1.0, 2.6)) * s, 0.35 * s, CMesh.ramp('#feae34'))
    if hold.get('scarf'):
        a, b = hands['armL'][0], hands['armR'][0]
        mid = (a + b) / 2 + np.array((0, 0, 1.2 * s))
        cm.box(mid, (abs(b[0] - a[0]) / 2 + 1.5 * s, 0.4 * s, 1.3 * s), CMesh.ramp(hold['scarf'][0]))
        cm.box(mid + np.array((0, -0.1 * s, 0)), (abs(b[0] - a[0]) / 6, 0.5 * s, 1.3 * s), CMesh.ramp(hold['scarf'][1]))
    return hands


def seat(cm, o, s, col, w=4.6):
    o = np.array(o, float)
    cm.box(o + np.array((0, 4.2, 3.6)) * s, (w * s, 2.6 * s, 0.6 * s), CMesh.ramp(col))
    cm.box(o + np.array((0, 6.4, 7.5)) * s, (w * s, 0.7 * s, 4.4 * s), CMesh.ramp(col))


# ---------------------------------------------------------------- съёмка фигурок в Blender
def add_cmesh(cm, name='fig', lit=False):
    import bpy
    verts, faces, cols = [], [], []
    for pts, col in cm.f:
        k = len(verts)
        verts += [tuple(p) for p in pts]
        faces.append([k, k + 1, k + 2, k + 3])
        cols += [(col[0] / 255, col[1] / 255, col[2] / 255, 1.0)] * 4
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    at = me.color_attributes.new('col', 'BYTE_COLOR', 'CORNER')
    # цвета заданы в sRGB: кладём как есть в линейном виде через пересчёт
    from bl import srgb2lin
    arr = np.array([[srgb2lin(c[0]), srgb2lin(c[1]), srgb2lin(c[2]), 1.0] for c in cols], np.float32).reshape(-1)
    at.data.foreach_set('color', arr)
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'col'
    em = nt.nodes.new('ShaderNodeBsdfDiffuse' if lit else 'ShaderNodeEmission')
    nt.links.new(a.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], out.inputs[0])
    me.materials.append(m)
    return ob


def snap_palette(a, colors, alpha_cut=128):
    """Привести картинку к точным цветам списка (рендер даёт погрешность в единицу), альфа: да или нет."""
    pal = np.array([rgb(c) for c in colors], np.int32)
    px = a[:, :, :3].astype(np.int32).reshape(-1, 1, 3)
    out = a.copy()
    best = np.zeros(px.shape[0], np.int32)
    for i in range(0, px.shape[0], 65536):
        d = ((px[i:i + 65536] - pal[None, :, :]) ** 2).sum(2)
        best[i:i + 65536] = d.argmin(1)
    out[:, :, :3] = pal[best].reshape(a.shape[0], a.shape[1], 3)
    m = a[:, :, 3] >= alpha_cut
    out[:, :, 3] = np.where(m, 255, 0)
    out[~m] = 0
    return out


def used_colors(cm):
    return sorted(set(col for _, col in cm.f))
