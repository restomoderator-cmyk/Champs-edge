# -*- coding: utf-8 -*-
"""Зрители, путь (б): отдельные фигурки-карточки для первых рядов (сидят и встают на гол), и критик с блокнотом.

Фигурки кубические, без лиц (две точки глаз), на реальных людей не похожи, надписей нет.
Каждая снимается камерой Blender спереди без сглаживания, цвета только из палитры игры, вокруг тёмная обводка в одну точку."""
import os
import numpy as np
import lib
from lib import Rnd
from figures import CMesh, person, seat, add_cmesh, snap_palette, used_colors, fan_look

FAN_CELL = (28, 40)
FAN_PEOPLE = 6
FAN_FRAMES = ['sit', 'up_a', 'up_b']
CRITIC_CELL = (32, 40)
CRITIC_FRAMES = ['sit', 'look', 'write_a', 'write_b', 'think']
S = 1.2      # размер «точки» фигурки в единицах площадки (и в точках текстуры: 1 точка = 1 единица)


def outline(a, col='#181425'):
    """Тёмная обводка в одну точку вокруг непрозрачного."""
    m = a[:, :, 3] > 0
    n = np.zeros_like(m)
    n[1:, :] |= m[:-1, :]; n[:-1, :] |= m[1:, :]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]
    edge = n & ~m
    out = a.copy()
    out[edge] = lib.rgb(col) + (255,)
    return out


def render_cells(cm, cols, rows, cell, path, pot=True):
    import bl
    bl.reset()
    add_cmesh(cm, 'people')
    W, H = cols * cell[0], rows * cell[1]
    cam = bl.camera((W / 2, 300, H / 2), ortho=max(W, H), clip=(1, 1000))
    cam.location = (W / 2, -300, H / 2)
    cam.rotation_euler = (1.5707963, 0, 0)
    tmp = path + '.render.png'
    bl.render(tmp, W, H, samples=1, crisp=True, transparent=True)
    a = snap_palette(bl.read_render(tmp), used_colors(cm))
    os.remove(tmp)
    # обводка по каждой клетке отдельно, чтобы не залезать в соседнюю
    for r in range(rows):
        for c in range(cols):
            y, x = r * cell[1], c * cell[0]
            a[y:y + cell[1], x:x + cell[0]] = outline(a[y:y + cell[1], x:x + cell[0]])
            a[y, x:x + cell[0], 3] = 0; a[y + cell[1] - 1, x:x + cell[0], 3] = 0
            a[y:y + cell[1], x, 3] = 0; a[y:y + cell[1], x + cell[0] - 1, 3] = 0
    a[a[:, :, 3] == 0] = 0
    tw = th = 1
    if pot:
        tw, th = 32, 32
        while tw < W: tw *= 2
        while th < H: th *= 2
    else:
        tw, th = W, H
    out = np.zeros((th, tw, 4), np.uint8)
    out[:H, :W] = a
    lib.png_write(path, out)
    return (tw, th)


def make_fans(path, club, seat_col='#3a4466', seed=1):
    """Лист карточек зрителей: строки = люди, столбцы = сидит, встал (руки вверх, два кадра)."""
    rnd = Rnd(seed * 13 + 5)
    cm = CMesh()
    cw, ch = FAN_CELL
    H = FAN_PEOPLE * ch
    for r in range(FAN_PEOPLE):
        look = fan_look(rnd, club, 0.85)
        look.update(coat=look['coat'], sleeve=look['sleeve'], hatc=look['hat'] or club[0], eyes=False)
        if look['hat']:
            look['hat'] = 'beanie'
        look['glove'] = rnd.pick([look['skin'], club[1], '#262b44'])
        for c, fr in enumerate(FAN_FRAMES):
            o = (c * cw + cw / 2, 0, H - (r + 1) * ch + 1)
            sub = CMesh()
            if fr == 'sit':
                seat(sub, (0, 0, 0), S, seat_col)
                person(sub, (0, 0, 0), S, look, dict(sit=True, armL=(6, 28, 60), armR=(6, 28, 60)))
            else:
                seat(sub, (0, 0, 0), S, seat_col)
                a = fr == 'up_a'
                pose = dict(rise=1.0, armL=(18 if a else 34, 172, 4), armR=(34 if a else 18, 172, 4), head=(-8, 0))
                if look.get('scarf') and r % 2 == 0:
                    pose['hold'] = dict(scarf=(club[0], club[2]))
                    pose['armL'] = (10, 176, 2); pose['armR'] = (10, 176, 2)
                person(sub, (0, 0, 0 if a else 1.6), S, look, pose)
            cm.add(sub, o[0], o[1], o[2])
    size = render_cells(cm, len(FAN_FRAMES), FAN_PEOPLE, FAN_CELL, path)
    return dict(w=size[0], h=size[1], cellW=cw, cellH=ch, people=FAN_PEOPLE, frames=FAN_FRAMES, unitsPerTexel=1.0,
                title='Зрители-карточки для первых рядов', note='столбец 0 сидит, 1 и 2 встал с руками вверх (чередовать на гол)')


CRITIC_LOOK = dict(skin='#e8b796', hair='#8b9bb4', coat='#5a6988', sleeve='#5a6988', pants='#262b44', shoe='#181425', scarf='#feae34',
                   hat='cap', hatc='#3a4466', glasses=True, eyes=False)


def make_critic(path, seat_col='#3a4466'):
    """Критик с блокнотом: сидит, смотрит на лёд, пишет (два кадра), думает. Серое пальто, кепка, очки, жёлтый шарф."""
    cm = CMesh()
    cw, ch = CRITIC_CELL
    poses = {
        'sit': dict(sit=True, armL=(4, 36, 70, 30), armR=(6, 30, 62), head=(4, 0), hold=dict(note='armL', tilt=-62)),
        'look': dict(sit=True, lean=12, armL=(4, 30, 60, 30), armR=(10, 120, 60), head=(-10, 12), hold=dict(note='armL', tilt=-70)),
        'write_a': dict(sit=True, lean=8, armL=(4, 40, 76, 30), armR=(2, 44, 70, 34), head=(24, 0), hold=dict(note='armL', tilt=-50, pen='armR')),
        'write_b': dict(sit=True, lean=8, armL=(4, 40, 76, 30), armR=(2, 48, 62, 22), head=(26, 0), hold=dict(note='armL', tilt=-50, pen='armR')),
        'think': dict(sit=True, lean=-4, armL=(4, 36, 70, 30), armR=(4, 60, 118, 20), head=(-4, -14), hold=dict(note='armL', tilt=-62, pen='armR')),
    }
    for c, fr in enumerate(CRITIC_FRAMES):
        sub = CMesh()
        seat(sub, (0, 0, 0), S, seat_col)
        person(sub, (0, 0, 0), S, CRITIC_LOOK, poses[fr])
        cm.add(sub, c * cw + cw / 2, 0, 1)
    size = render_cells(cm, len(CRITIC_FRAMES), 1, CRITIC_CELL, path)
    return dict(w=size[0], h=size[1], cellW=cw, cellH=ch, frames=CRITIC_FRAMES, unitsPerTexel=1.0,
                title='Критик с блокнотом', note='кадры по порядку: сидит, смотрит на лёд, пишет (2 кадра), думает')


def cards_mesh(anchors, fans_meta, critic_meta, mood=(0, 0), frame=0, eye=(176, 560), critic_frame=2):
    """Карточки на своих местах арены как модель для рендера в Blender: каждая повёрнута к точке eye вокруг вертикали."""
    import math
    from lib import Mesh
    m = Mesh('cards', {'fans': (fans_meta['w'], fans_meta['h']), 'critic': (critic_meta['w'], critic_meta['h'])})
    m.part('fans', 'fans', 'cutout'); m.part('critic', 'critic', 'cutout')

    def card(part, x, y, z, w, h, uv):
        dx, dy = eye[0] - x, eye[1] - y
        d = math.hypot(dx, dy) or 1
        rx, ry = -dy / d * w / 2, dx / d * w / 2
        m.quad(part, [(x - rx, y - ry, z + h), (x + rx, y + ry, z + h), (x + rx, y + ry, z), (x - rx, y - ry, z)], uv, (dx, dy, 0), flat=1.0)
    cw, ch = fans_meta['cellW'], fans_meta['cellH']
    for i, f in enumerate(anchors.get('fans', [])):
        up = (mood[1] if f[5] else mood[0]) == 1
        col = 0 if not up else 1 + (frame + i) % 2
        card('fans', f[0], f[1], f[2], cw, ch, (col * cw, (i % fans_meta['people']) * ch, cw, ch))
    k = anchors.get('critic')
    if k:
        card('critic', k[0], k[1], k[2], critic_meta['cellW'], critic_meta['cellH'], (critic_frame * critic_meta['cellW'], 0, critic_meta['cellW'], critic_meta['cellH']))
    return m
