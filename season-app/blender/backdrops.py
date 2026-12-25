# -*- coding: utf-8 -*-
"""Образцы «что ещё Blender может дать игре»: пиксельные картинки, отрендеренные из тех же 3D-моделей.

  tunnel   тоннель и выход на лёд (настоящий свет Cycles, потом сведение к палитре игры)
  bench    вид со скамейки от первого лица
  final    большой стадион для финала, общий план сверху
  strip    полоса трибун 320 x 64 для вида сверху (как ar_*_crowd_*.png)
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
