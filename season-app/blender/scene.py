# -*- coding: utf-8 -*-
"""Сборка сцен в Blender из готовых моделей: арена + лёд игры + ворота + зрители, камера «глазами игрока»."""
import os
import numpy as np
import lib, bl, arena, crowd
from lib import Tex, Mesh

EYE_Z = 49.5        # высота глаз в нырке: EYE 43 * HS 1.15 (dive-next.js)
PITCH = 0.16        # наклон взгляда вниз, радианы
FOV = 75.0          # угол зрения по вертикали в нырке
FRAME = (320, 470)  # холст игры


def ice_texture(path, erase_goal=True):
    """Лёд: рисунок игры rink_long.png как есть. Нарисованные на нём ворота стираются, если ставится модель ворот."""
    src = lib.png_read(os.path.join(lib.ASSETS, 'rink_long.png'))
    t = Tex(320, 820, '#dfe9f5')
    h = min(src.shape[0] - 4, 790)
    t.a[28 + 2:28 + 2 + h, 8:312] = np.where(src[2:2 + h, 8:312, 3:4] > 0, src[2:2 + h, 8:312], t.a[28 + 2:28 + 2 + h, 8:312])
    if erase_goal:
        t.rect(104, 28 + 40, 112, 38, '#dfe9f5')
    t.save(path)
    return path


def ice_mesh():
    m = Mesh('ice', {'ice': (320, 820)})
    m.part('ice', 'ice', 'opaque')
    m.quad('ice', [(0, -28, 0), (320, -28, 0), (320, 792, 0), (0, 792, 0)], (0, 0, 320, 820), (0, 0, 1), flat=1.0)
    return m


def arena_assets(name, work, preset=None, treads_all=False):
    """Собрать арену и её текстуры в папку work. Возвращает словарь со всем нужным."""
    os.makedirs(work, exist_ok=True)
    m, A, cp = arena.build(name, preset, treads_all)
    atlas = os.path.join(work, 'atlas_%s.png' % name)
    # лист обрезается по высоте до степени двойки, которой хватает
    hh = 64
    while hh < A.used():
        hh *= 2
    A2 = A.crop(0, 0, A.w, hh)
    A2.save(atlas)
    m.tex_sizes['atlas'] = (A.w, hh)
    cpath = os.path.join(work, 'crowd_%s.png' % name)
    cmeta = crowd.make(cpath, cp['club'], cp['away'], cp['seat'], cp['fill'], cp['seed'], cp['bench'], cp['away_fill'])
    m.meta['crowd'] = cmeta
    g, GT = arena.build_goal()
    gpath = os.path.join(work, 'goal.png')
    GT.save(gpath)
    ipath = ice_texture(os.path.join(work, 'ice.png'))
    return dict(mesh=m, atlas=atlas, crowd=cpath, goal=g, goal_tex=gpath, ice=ipath, name=name)


def put_arena(a, look='game', mood=(0, 0), frame=0, with_ice=True, with_goal=True, skip=None):
    """Поставить арену в текущую сцену Blender. mood: (свои, гости) 0 сидят, 1 радуются, 2 расстроены."""
    objs = bl.add_mesh(a['mesh'], {'atlas': a['atlas'], 'crowd': a['crowd']}, look,
                       {'crowd_home': (frame, mood[0]), 'crowd_away': (frame, mood[1])}, skip=skip)
    if with_ice:
        objs += bl.add_mesh(ice_mesh(), {'ice': a['ice']}, look)
    if with_goal:
        objs += bl.add_mesh(a['goal'], {'atlas': a['goal_tex']}, look)
    return objs


def pov(path, pos=(176, 560), yaw=0.0, pitch=PITCH, fov=FOV, size=FRAME, samples=12, z=EYE_Z):
    bl.camera((pos[0], pos[1], z), yaw, pitch, fov)
    return bl.render(path, size[0], size[1], samples=samples, crisp=True)
