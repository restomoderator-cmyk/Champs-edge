# -*- coding: utf-8 -*-
"""Образцы «что ещё Blender может дать игре»: пиксельные картинки, отрендеренные из тех же 3D-моделей.

  tunnel   тоннель и выход на лёд (настоящий свет Cycles, потом сведение к палитре игры)
  bench    вид со скамейки от первого лица
  final    большой стадион для финала, общий план сверху
  strip    полоса трибун 320 x 64 для вида сверху (как ar_*_crowd_*.png), образец
  polosy   полосы трибун вида сверху для всех арен игры: пишет assets/ar_<арена>_crowd_calm|cheer|boo|empty.png (функция top_strips)
  zamboni  машина для заливки льда, спрайт
  cup      кубок, спрайт
  icon     значок приложения 64 x 64 (ворота и шайба)
  trailer  кадр «глазами игрока» с руками и клюшкой для трейлера

Все картинки: низкое разрешение, без сглаживания, цвета приводятся к палитре игры."""
import math, os
import numpy as np
import lib, bl, scene, arena
from lib import PAL, rgb
from figures import CMesh, add_cmesh, snap_palette, used_colors, rot_z

GAME_PAL = sorted(set(PAL.values()))


def quantize(path, out=None, colors=None, despeckle=True):
    """Свести картинку к палитре игры (ближайший цвет, без размытия) и убрать одиночные точки."""
    a = lib.png_read(path)
    q = snap_palette(a, colors or GAME_PAL, alpha_cut=1)
    if despeckle:
        key = q[:, :, 0].astype(np.int32) << 16 | q[:, :, 1].astype(np.int32) << 8 | q[:, :, 2]
        same = np.zeros(key.shape, np.int32)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            same += (np.roll(key, (dy, dx), (0, 1)) == key)
        lone = same == 0
        left = np.roll(q, 1, 1)
        q[lone] = left[lone]
    lib.png_write(out or path, q)
    return out or path


def crop_alpha(a, pad=1):
    ys, xs = np.where(a[:, :, 3] > 0)
    return a[max(0, ys.min() - pad):ys.max() + 1 + pad, max(0, xs.min() - pad):xs.max() + 1 + pad]


def sprite(cm, path, size, cam_dir=(0.55, -1.0, 0.45), scale=None, center=(0, 0, 0)):
    """Снять кубическую модель в спрайт: камера без перспективы под углом, обводка, палитра."""
    from people import outline
    bl.reset()
    add_cmesh(cm, 'prop')
    d = np.array(cam_dir, float); d /= np.linalg.norm(d)
    c = np.array(center, float)
    cam = bl.camera((0, 0, 0), ortho=scale or 60, clip=(1, 2000))
    cam.location = tuple(c + d * 400)
    from mathutils import Vector
    cam.rotation_euler = (Vector(tuple(-d))).to_track_quat('-Z', 'Y').to_euler()
    tmp = path + '.r.png'
    bl.render(tmp, size[0], size[1], samples=1, crisp=True, transparent=True)
    a = outline(snap_palette(bl.read_render(tmp), used_colors(cm)))
    os.remove(tmp)
    lib.png_write(path, a)
    return path


def zamboni_cmesh(c1='#17a7b8', c2='#0b5f6b'):
    cm = CMesh()
    B = cm.box
    R = CMesh.ramp
    B((0, 0, 9), (9, 15, 6), R(c1))                     # кузов
    B((0, -4, 16.5), (8.4, 10, 1.6), R('#ffffff'))       # бак со снегом
    B((0, -15.5, 8), (8.6, 1.2, 4.5), R(c2))             # передок
    B((0, 16.5, 6), (10, 2.2, 2.2), R('#5a6988'))        # нож и заливка сзади
    B((0, 19, 3.6), (10, 0.8, 0.8), R('#2ce8f5'))
    B((3.2, 9, 18), (3.6, 3.2, 3.0), R('#c0cbdc'))       # место водителя
    B((3.2, 9, 23.5), (2.2, 2.0, 2.4), R('#262b44'))     # водитель: куртка
    B((3.2, 8.6, 27.6), (1.5, 1.5, 1.6), R('#e8b796'))   # голова
    B((3.2, 8.6, 29.6), (1.7, 1.7, 0.7), R('#e43b44'))   # шапка
    B((3.2, 4.6, 21.5), (0.5, 0.5, 2.6), R('#181425'))   # руль
    for sx in (-1, 1):
        for sy in (-9, 9):
            B((sx * 9.3, sy, 3.6), (1.3, 3.6, 3.6), R('#181425'))
            B((sx * 10.2, sy, 3.6), (0.5, 1.6, 1.6), R('#8b9bb4'))
        B((sx * 9.2, -15.8, 11), (1.2, 0.5, 1.2), R('#fee761'))   # фары
    B((0, 0, 12.5), (9.2, 15.1, 0.8), R('#ffffff'))      # полоса по борту
    B((-5, -9, 19.2), (1.2, 1.2, 1.2), R('#feae34'))     # маячок
    return cm


def cup_cmesh():
    cm = CMesh()
    g = CMesh.ramp('#feae34', '#b86f50', '#fee761')
    B = cm.box
    B((0, 0, 1.5), (9, 9, 1.5), CMesh.ramp('#3e2731'))
    B((0, 0, 4.5), (7, 7, 1.5), CMesh.ramp('#733e39'))
    B((0, 0, 7), (4, 4, 1), g)
    B((0, 0, 11), (1.6, 1.6, 3), g)
    B((0, 0, 15), (3.2, 3.2, 1), g)
    for i, (r, z) in enumerate(((4.5, 17.5), (6, 20.5), (7, 23.5), (7.6, 26.5))):
        B((0, 0, z), (r, r, 1.5), g)
    B((0, 0, 28.4), (8.2, 8.2, 0.5), CMesh.ramp('#fee761', '#feae34', '#ffffff'))
    for sx in (-1, 1):          # ручки
        B((sx * 10, 0, 24.5), (1.0, 1.0, 1.0), g); B((sx * 11.5, 0, 21.5), (1.0, 1.0, 2.6), g); B((sx * 9.5, 0, 18.6), (1.6, 1.0, 1.0), g)
    B((0, -7.7, 23), (2.2, 0.3, 2.2), CMesh.ramp('#ffffff'))      # блик-звезда без надписей
    return cm


STRIP_W, STRIP_H, STRIP_U = 320, 64, 1.5      # полоса в точках; единиц площадки на точку (точка зрителя = точка экрана)
STRIP_Y0, STRIP_AISLES = 72.0, {'shkola': [210], 'ded': [210]}     # откуда берётся кусок боковой трибуны и где в нём проходы
STRIP_PITCH = 0.36          # наклон камеры: ряды видны один над другим, как сверху
NOISE_TINT = (1.02, 0.84, 0.84)      # чужая арена гудит: такой же красный оттенок у зрителей от первого лица (dive-next.js, nz)


def strip_names():
    return [n for n in arena.PRESETS if not n.startswith('gosti')] + [g + k for g in ('gosti_a', 'gosti_b') for k in [''] + ['_k%d' % i for i in range(8)]]


def strip_preset(name):
    base, k = (name.split('_k') + [None])[:2]
    p = dict(arena.PRESETS[base])
    if k is not None:
        p = arena.with_rival(p, int(k))
    # проходы с шагом 160 единиц: кусок длиной 480 стыкуется сам с собой
    p['aisles'] = dict(E=STRIP_AISLES.get(base, [STRIP_Y0 + 80 + 160 * i for i in range(3)]))
    return p


def strip_rows(part, gap):
    """Ряды полосы: у прохода не остаётся половинки зрителя (место = 12 единиц), соседние куски ряда не повторяют друг друга."""
    seat = 12.0
    out, rows = [], {}
    for (P, uv, nr, sh, tri) in part['quads']:
        y0, y1 = min(-v[1] for v in P), max(-v[1] for v in P)      # в модели y с обратным знаком
        if y1 < STRIP_Y0 or y0 > STRIP_Y0 + STRIP_W * STRIP_U:
            continue
        a = y0 - 5 + gap if y0 > STRIP_Y0 else STRIP_Y0 - seat * 4
        b = y1 + 5 - gap if y1 < STRIP_Y0 + STRIP_W * STRIP_U else STRIP_Y0 + STRIP_W * STRIP_U + seat * 4
        rows.setdefault(round(float(P[0][0]), 1), []).append(1)
        sh0 = (len(rows) * 7 + len(rows[round(float(P[0][0]), 1)]) * 5) % 16
        X, z0, z1 = P[0][0], min(v[2] for v in P), max(v[2] for v in P)
        v0, v1 = min(q[1] for q in uv), max(q[1] for q in uv)
        ua, ub = sh0 * 32.0, sh0 * 32.0 + (b - a) / seat * 32.0      # 512 точек = 16 мест
        out.append(([(X, -a, z1), (X, -b, z1), (X, -b, z0), (X, -a, z0)], [(ua, v0), (ub, v0), (ub, v1), (ua, v1)], nr, sh, tri))
    part['quads'] = out


def strip_wall(part, x):
    """Стена школьного катка за рядами: окно в каждой третьей секции. Три секции приводятся к 160 единицам, чтобы полоса стыковалась сама с собой."""
    wall = [n for n, q in enumerate(part['quads']) if all(abs(v[0] - x) < 0.5 for v in q[0])]
    ys = [-v[1] for n in wall for v in part['quads'][n][0]]
    k = 480.0 / ((max(ys) - min(ys)) / (len(wall) / 2) * 9)
    for n in wall:
        P, rest = part['quads'][n][0], part['quads'][n][1:]
        part['quads'][n] = ([(v[0], -(STRIP_Y0 - 160 + (-v[1] - min(ys)) * k), v[2]) for v in P],) + tuple(rest)


def top_strips(work=None, names=None, out=None):
    """Полосы трибун для вида сверху из тех же моделей, что стоят в сцене от первого лица: правая трибуна арены, камера без перспективы.
    calm: сидят, cheer: радуются, boo: чужая арена гудит (от первого лица это те же поднятые руки с красным оттенком).
    empty: та же трибуна без людей; по ней игра отделяет людей от скамеек, чтобы прыгали только люди (prCrowd в pravki-next.js)."""
    work = work or lib.WORK
    out = out or lib.ASSETS
    L = STRIP_W * STRIP_U
    done = []
    for name, empty in [(n, e) for n in (names or strip_names()) for e in (False, True)]:
        p = strip_preset(name)
        if empty:
            p.update(fill=0.0, away_fill=0.0)
        a = scene.arena_assets(name + '_strip', work, p, treads_all=True)
        m = a['mesh']
        front = arena.RX1 + arena.BT + p['d0'] - 0.5        # всё, что перед трибуной (борт, стекло, штрафные), не рисуется
        z1 = 12.0 if p['style'] == 'school' else 16.0
        for part in m.parts.values():
            keep = []
            for q in part['quads']:
                P = q[0]
                if max(v[0] for v in P) < front or min(v[0] for v in P) < 160:
                    continue
                if min(v[2] for v in P) > p['roof'] - 14:    # крыша и балки
                    continue
                keep.append(q)
            part['quads'] = keep
        if p['style'] == 'school':
            strip_wall(m.parts['shell'], m.meta['hall'][2])
        for part in ('crowd_home', 'crowd_away'):
            strip_rows(m.parts[part], 6.0 if len(p['aisles']['E']) == 1 else 8.0)
        c, s = math.cos(STRIP_PITCH), math.sin(STRIP_PITCH)
        for mood, nm in (((0, 'empty'),) if empty else ((0, 'calm'), (1, 'cheer'), (1, 'boo'))):
            bl.reset()
            scene.put_arena(a, mood=(mood, mood), frame=2 if nm == 'boo' else 1, with_ice=False, with_goal=False, skip=['glass', 'cutout', 'lights', 'cube_screen', 'floor'])
            # низ кадра: передняя кромка первого ряда. По высоте точка зрителя тоже равна точке экрана (сжатие от наклона возвращается)
            H = STRIP_H * STRIP_U * c
            up0 = (z1 - 1.5) * c + (front + 0.5) * s           # высота кромки в плоскости кадра
            dist = 900.0
            mid = up0 + H / 2
            # точка на оси камеры: x = front, z подобрана так, чтобы середина кадра была на mid
            zc = (mid - front * s) / c
            cam = bl.camera((front - dist * c, STRIP_Y0 + L / 2, zc + dist * s), math.pi / 2, STRIP_PITCH, ortho=L, clip=(1, 3000))
            sc = cam.users_scene[0]
            sc.render.pixel_aspect_x, sc.render.pixel_aspect_y = 1.0 / c, 1.0
            cam.data.sensor_fit = 'HORIZONTAL'
            cam.data.ortho_scale = L
            tmp = os.path.join(work, 'strip.png')
            bl.render(tmp, STRIP_W, STRIP_H)
            sc.render.pixel_aspect_x = 1.0
            im = bl.read_render(tmp).copy()
            if nm == 'boo':
                im[:, :, :3] = np.clip(im[:, :, :3] * np.array(NOISE_TINT) + 0.5, 0, 255).astype(np.uint8)
            im[:, :, 3] = 255
            path = os.path.join(out, 'ar_%s_crowd_%s.png' % (name, nm))
            lib.png_write(path, im)
            done.append(path)
    return done


def run(work=None, only=None):
    work = work or lib.WORK
    out = os.path.join(lib.OUT, 'fony')
    os.makedirs(out, exist_ok=True)
    res = {}
    want = lambda k: (not only) or k in only
    big = None

    def arena_big(name='zvezda', **kw):
        p = dict(arena.PRESETS[name]); p.update(kw)
        return scene.arena_assets(name, work, p, treads_all=True)

    if want('bench') or want('final') or want('strip') or want('trailer') or want('icon'):
        big = arena_big()
    if want('bench'):       # вид со скамейки: борт перед глазами, лёд, дальние трибуны
        bl.reset(); scene.put_arena(big, mood=(0, 0))
        bl.camera((-12, 640, 38), 0.72, 0.1, 64)
        p = bl.render(os.path.join(out, 'skameyka.png'), 320, 480, samples=12)
        res['bench'] = quantize(p, despeckle=False)
    if want('final'):       # большой стадион, общий план с верхнего яруса, трибуны радуются
        g = arena_big('gosti_b', club=('#e43b44', '#9e2835', '#ffffff'))
        bl.reset(); scene.put_arena(g, mood=(1, 1), frame=1)
        cam = bl.camera((10, 960, 262), 0, 0, 62)
        bl.look_at(cam, (200, 330, 10))
        p = bl.render(os.path.join(out, 'final-stadion.png'), 320, 480, samples=12)
        res['final'] = quantize(p, despeckle=False)
    if want('strip'):       # полоса трибун для вида сверху: 320 x 64, три настроения
        for mood, nm in ((0, 'calm'), (1, 'cheer'), (2, 'boo')):
            bl.reset(); scene.put_arena(big, mood=(mood, mood), frame=1, with_goal=False, with_ice=False, skip=['glass', 'cutout', 'lights', 'cube_screen', 'floor'])
            cam = bl.camera((160, 300, 60), 0, -0.12, ortho=320, clip=(1, 3000))
            p = bl.render(os.path.join(out, 'polosa-tribun-%s.png' % nm), 320, 64)
            res['strip_' + nm] = quantize(p, despeckle=False)
    if only and 'polosy' in only:      # только по имени: пишет прямо в assets игры
        res['polosy'] = len(top_strips(work))
    if want('tunnel'):      # тоннель: тёмный коридор, в конце светлый лёд и трибуны. Свет настоящий, от льда и ламп
        t = arena_big('zvezda', gate_s=True, tiers=[dict(rows=7, rise=12, tread=14, segs='NaEWd'), dict(rows=8, rise=14, tread=13, segs='NaEWd')])
        bl.reset(); scene.put_arena(t, mood=(0, 0))
        cm = CMesh()
        y0, y1, hw, hh = 800.0, 1040.0, 34.0, 70.0
        wallc, floorc = '#3a4466', '#262b44'
        cm.box((160, -(y0 + y1) / 2, -1), (hw, (y1 - y0) / 2, 1), CMesh.ramp(floorc), flat=True)
        cm.box((160, -(y0 + y1) / 2, hh + 1), (hw, (y1 - y0) / 2, 1), CMesh.ramp('#262b44'), flat=True)
        for sx in (-1, 1):
            cm.box((160 + sx * (hw + 1), -(y0 + y1) / 2, hh / 2), (1, (y1 - y0) / 2, hh / 2), CMesh.ramp(wallc), flat=True)
            cm.box((160 + sx * (hw - 0.2), -(y0 + y1) / 2, 22), (0.3, (y1 - y0) / 2, 2), CMesh.ramp('#e43b44'), flat=True)     # полоса цвета клуба
            cm.box((160 + sx * (hw - 4), -(y0 + 150), 9), (4, 30, 1.2), CMesh.ramp('#b86f50'), flat=True)                     # лавка
            for k in range(4):
                cm.box((160 + sx * (hw - 0.6), -(y0 + 40 + k * 55), 40), (0.6, 9, 14), CMesh.ramp('#262b44'), flat=True)     # двери
        for k in range(8):       # резиновая дорожка: полосы
            cm.box((160, -(y0 + 15 + k * 30), 0.2), (14, 12, 0.2), CMesh.ramp('#181425'), flat=True)
        # рамка выхода
        cm.box((160, -(y0 + 1), hh + 16), (hw + 30, 1, 16), CMesh.ramp('#9e2835'), flat=True)
        for sx in (-1, 1):
            cm.box((160 + sx * (hw + 16), -(y0 + 1), hh / 2), (15, 1, hh / 2), CMesh.ramp('#9e2835'), flat=True)
        add_cmesh(cm, 'tunnel', lit=True)
        for k in range(3):
            bl.light_area((160, y0 + 50 + k * 80, hh - 1.5), (20, 6), 50000, '#c0cbdc')
        bl.light_area((160, y0 - 30, 160), 200, 2500000, '#dfe9f5', target=(160, y0 + 120, 0))
        bl.camera((166, y1 - 30, 50), 0, 0.04, 58)
        raw = os.path.join(work, 'tunnel_raw.png')
        bl.render(raw, 320, 480, samples=48, crisp=True, denoise=True)
        res['tunnel'] = quantize(raw, os.path.join(out, 'tonnel.png'))
    if want('zamboni'):
        res['zamboni'] = sprite(zamboni_cmesh(), os.path.join(out, 'zalivochnaya-mashina.png'), (64, 56), cam_dir=(0.7, -1.0, 0.5), scale=62, center=(0, 0, 13))
        sprite(zamboni_cmesh('#e43b44', '#9e2835'), os.path.join(out, 'zalivochnaya-mashina-krasnaya.png'), (64, 56), cam_dir=(-0.7, -1.0, 0.5), scale=62, center=(0, 0, 13))
    if want('cup'):
        res['cup'] = sprite(cup_cmesh(), os.path.join(out, 'kubok.png'), (41, 41), cam_dir=(0.0, -1.0, 0.22), scale=41, center=(0, 0, 14.5))
    if want('trailer') or want('icon'):
        import make_hands
        ha = make_hands.assets(work)
    if want('trailer'):     # кадр для трейлера: глазами игрока, руки с клюшкой, трибуны радуются
        res['trailer'] = pov_with_hands(big, ha, os.path.join(out, 'treyler-glazami-igroka.png'), mood=(1, 2), pose='shot', pos=(170, 330), kit='#e43b44')
    if want('icon'):        # значок: ворота, шайба на крюке. 64 x 64, увеличивается без сглаживания
        bl.reset(); bl.world('#17a7b8')
        scene.put_arena(big, with_ice=True, skip=['shell', 'floor', 'lights', 'cube_screen', 'cutout', 'crowd_home', 'crowd_away', 'glass'])
        cam = bl.camera((160, 190, 26), 0, 0.02, 44)
        raw = os.path.join(work, 'icon_raw.png')
        bl.render(raw, 64, 64)
        a = lib.png_read(raw)
        res['icon'] = quantize(raw, os.path.join(out, 'znachok-64.png'), despeckle=False)
        lib.png_write(os.path.join(out, 'znachok-512.png'), np.repeat(np.repeat(lib.png_read(res['icon']), 8, 0), 8, 1))
    return res


def pov_with_hands(a, ha, path, mood=(0, 0), frame=0, pose='carry', pos=(176, 560), yaw=0.0, kit='#17a7b8', trim='#ffffff', cards=None, put=None):
    """Кадр «глазами игрока»: арена (или двор) и поверх руки с клюшкой, как их накладывает слой игры."""
    import make_hands
    bl.reset()
    if put:
        put()
    else:
        scene.put_arena(a, mood=mood, frame=frame)
    if cards:
        cards()
    p1 = scene.pov(path + '.a.png', pos=pos, yaw=yaw)
    bl.reset()
    make_hands.put(ha, pose, kit=kit, trim=trim)
    bl.camera((0, 0, 43), 0, scene.PITCH, scene.FOV, clip=(1, 500))
    p2 = bl.render(path + '.h.png', scene.FRAME[0], scene.FRAME[1], transparent=True)
    A, H = lib.png_read(p1), lib.png_read(p2)
    m = H[:, :, 3] > 127
    A[m] = H[m]
    A[:, :, 3] = 255
    lib.png_write(path, A)
    os.remove(p1); os.remove(p2)
    return path


if __name__ == '__main__':
    import sys
    print(run(only=sys.argv[1:] or None))
