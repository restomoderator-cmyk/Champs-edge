# -*- coding: utf-8 -*-
"""Сборка моделей и текстур арены для трёх вариантов. Файлы игры и прежние скрипты не меняются."""
import os
from common import *
import crowd, pix, details


def assets(kind):
    """kind: 'a' как сейчас, 'b' мелкая точка и новые детали (эта же модель идёт и в вариант В)."""
    work = os.path.join(WORK, kind); os.makedirs(work, exist_ok=True)
    if kind == 'a':
        return scene.arena_assets(NAME, work)
    p = dict(arena.PRESETS[NAME])
    pix.paint.orig = orig = arena.paint_atlas
    arena.paint_atlas = pix.paint                 # подмена только на время сборки, файл arena.py не тронут
    try:
        m, A, cp = arena.build(NAME)
    finally:
        arena.paint_atlas = orig
    details.add(m, A, p)
    hh = 64
    while hh < A.used():
        hh *= 2
    atlas = os.path.join(work, 'atlas_%s.png' % NAME)
    A.crop(0, 0, A.w, hh).save(atlas)
    m.tex_sizes['atlas'] = (A.w, hh)
    reg = {k: (v[0], v[1], v[2], v[3]) for k, v in A.reg.items()}
    cpath = os.path.join(work, 'crowd_%s.png' % NAME)
    m.meta['crowd'] = crowd.make(cpath, cp['club'], cp['away'], cp['seat'], cp['fill'], cp['seed'], cp['bench'], cp['away_fill'])
    g, GT = arena.build_goal()
    gpath = pix.goal_texture(os.path.join(work, 'goal.png'))
    ipath = pix.ice_texture(os.path.join(work, 'ice.png'), m.anchors['lights'])
    return dict(mesh=m, atlas=atlas, crowd=cpath, goal=g, goal_tex=gpath, ice=ipath, name=NAME, reg=reg, atlas_h=hh, preset=p)


def tris(a, heroes=False):
    n = a['mesh'].tris() + a['goal'].tris() + scene.ice_mesh().tris()
    cm, _ = fan_cards(a)
    n += cm.tris()
    if heroes:
        n += heroes_mesh()[0].tris()
    return n
