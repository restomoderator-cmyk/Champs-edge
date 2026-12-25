# -*- coding: utf-8 -*-
"""Зрители, путь (а): запечённые ряды для ярусов.

Один лист 512 x 256: по ширине 4 кадра движения (по 128 точек, это 16 мест), по высоте полосы по 20 точек:
настроение (0 сидят, 1 радуются, 2 расстроены) x вид ряда (0 и 1 свои болельщики, 2 сектор гостей).
Полоса ряда в текстуре: y = (настроение * 3 + вид) * 20. Слой сам повторяет полосу вдоль ряда (берёт дробную часть u)."""
import os
import numpy as np
import lib
from lib import Rnd, shadec
from figures import CMesh, tiny_person, fan_look, add_cmesh, snap_palette, used_colors

CELL_W, CELL_H, SEATS, FRAMES, MOODS, KINDS = 128, 20, 16, 4, 3, 3
TEX_W, TEX_H = 512, 256
MOOD_H = CELL_H * KINDS


def build_cmesh(club, away, seat, fill=0.9, seed=1, bench=False, away_fill=None):
    cm = CMesh()
    H = CELL_H * MOODS * KINDS
    for kind in range(KINDS):
        rnd = Rnd(seed * 31 + kind * 7)
        colors = away if kind == 2 else club
        people = []
        for i in range(SEATS):
            there = rnd.u() < (fill if kind < 2 else (away_fill if away_fill is not None else fill))
            people.append((there, fan_look(rnd, colors, (0.72 if kind == 0 else 0.6) if kind < 2 else 0.85), rnd.i(4), rnd.u()))
        for mood in range(MOODS):
            for fr in range(FRAMES):
                x0 = fr * CELL_W
                z0 = H - ((mood * KINDS + kind) + 1) * CELL_H
                # низ карточки: тёмная ступень, на ней спинки мест (или доска лавки)
                cm.box((x0 + CELL_W / 2, 2, z0 + 1.5), (CELL_W / 2, 0.5, 1.5), CMesh.ramp(shadec(seat, 0.42)), flat=True)
                if bench:
                    cm.box((x0 + CELL_W / 2, 2, z0 + 5), (CELL_W / 2, 0.5, 2), CMesh.ramp(seat), flat=True)
                    cm.box((x0 + CELL_W / 2, 1.9, z0 + 3.5), (CELL_W / 2, 0.5, 0.5), CMesh.ramp(shadec(seat, 0.7)), flat=True)
                    cm.box((x0 + CELL_W / 2, 1.9, z0 + 7.5), (CELL_W / 2, 0.5, 0.5), CMesh.ramp(shadec(seat, 1.15)), flat=True)
                    for k in range(0, CELL_W, 32):
                        cm.box((x0 + k + 0.5, 1.8, z0 + 5), (0.5, 0.5, 2), CMesh.ramp(shadec(seat, 0.7)), flat=True)
                else:
                    cm.box((x0 + CELL_W / 2, 2, z0 + 6), (CELL_W / 2, 0.5, 3), CMesh.ramp(shadec(seat, 0.5)), flat=True)
                for i, (there, look, ph, q) in enumerate(people):
                    x = x0 + i * 8
                    if not bench:
                        cm.box((x + 4, 1.5, z0 + 6), (3.5, 0.5, 3), CMesh.ramp(seat), flat=True)             # спинка
                        cm.box((x + 4, 1.4, z0 + 8.5), (3.5, 0.5, 0.5), CMesh.ramp(shadec(seat, 1.18)), flat=True)
                        cm.box((x + 4, 1.4, z0 + 3.5), (3.5, 0.5, 0.5), CMesh.ramp(shadec(seat, 0.72)), flat=True)
                    if not there:
                        continue
                    t = (fr + ph) % 4
                    if mood == 0:      # сидят: редкое покачивание, иногда хлопок
                        pose = dict(up=1 if (q < 0.25 and t == 0) else 0, arms='clap' if (q > 0.86 and t in (1, 3)) else 'down')
                    elif mood == 1:    # радуются: встали, руки вверх, подпрыгивают, шарфы над головой
                        if q < 0.12:
                            pose = dict(up=1 if t % 2 else 0, arms='clap' if t % 2 else 'down')
                        else:
                            pose = dict(up=2 + (1 if t in (1, 2) else 0), arms='scarf' if (q > 0.8 and look['club']) else ('wide' if t % 2 else 'up'))
                    else:              # расстроены: голова опущена, кто-то схватился за голову
                        pose = dict(up=0, head=-1 if not (q < 0.2 and t == 0) else 0, arms='head' if (q > 0.72 and t != 3) else 'down')
                    tiny_person(cm, x, z0 + 3, look, pose, colors)
    return cm


def make(path, club, away, seat, fill=0.9, seed=1, bench=False, away_fill=None):
    """Рендерит лист зрителей в Blender. club, away: (основной, тёмный, отделка)."""
    import bpy, bl
    sc = bl.reset()
    cm = build_cmesh(club, away, seat, fill, seed, bench, away_fill)
    add_cmesh(cm, 'crowd')
    H = CELL_H * MOODS * KINDS
    cam = bl.camera((TEX_W / 2, 200, H / 2), ortho=TEX_W, clip=(1, 1000))
    cam.location = (TEX_W / 2, -200, H / 2)
    cam.rotation_euler = (1.5707963, 0, 0)
    tmp = path + '.render.png'
    bl.render(tmp, TEX_W, H, samples=1, crisp=True, transparent=True)
    a = bl.read_render(tmp)
    os.remove(tmp)
    a = snap_palette(a, used_colors(cm))
    out = np.zeros((TEX_H, TEX_W, 4), np.uint8)
    out[:H] = a
    lib.png_write(path, out)
    return dict(w=TEX_W, h=TEX_H, cols=FRAMES, cellW=CELL_W, cellH=CELL_H, moodH=MOOD_H, kinds=['home_a', 'home_b', 'away'],
                moods=['calm', 'cheer', 'sad'], unitsPerTexel=1.5,
                keyHome=[lib.hexc(c) for c in club], keyAway=[lib.hexc(c) for c in away])


if __name__ == '__main__':
    import sys
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(lib.WORK, 'crowd_test.png')
    print(make(out, ('#e43b44', '#9e2835', '#ffffff'), ('#3b55b8', '#1b2a6b', '#feae34'), '#a22633'))
