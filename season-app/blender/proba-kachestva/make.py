# -*- coding: utf-8 -*-
"""Проба качества объёмной арены «Звезда Столицы»: python3 make.py [a] [b] [v] [listy] [zamery]
Кадры ложатся в BL_OUT (по умолчанию proba-kachestva/_out)."""
import json, os, sys
from common import *
import build


def put_pixel(a, heroes):
    cm, tp = fan_cards(a)            # до очистки сцены: первая сборка карточек сама её очищает
    bl.reset()
    scene.put_arena(a, mood=(0, 0), frame=0)
    bl.add_mesh(cm, tp)
    if heroes:
        hm, hp = heroes_mesh()
        bl.add_mesh(hm, hp)
    cam()


def frame_pixel(kind, heroes, hands, tag):
    a = build.assets(kind)
    T = Timer()
    put_pixel(a, heroes)
    p = os.path.join(WORK, tag + '.small.png')
    bl.render(p, SMALL[0], SMALL[1], samples=12, crisp=True)
    sec = T()
    if os.environ.get('V_BLEND') and kind == 'b' and not heroes:      # сцену можно открыть в Blender и покрутить
        import bpy
        for im in bpy.data.images:
            if im.filepath and not im.packed_file:
                im.pack()
        bl.save_blend(os.path.join(OUT, tag + '.blend'))
    A = lib.png_read(p)
    if hands:
        A = over(A, lib.png_read(render_hands(os.path.join(WORK, 'hands_%s.png' % tag), SMALL)))
    A[:, :, 3] = 255
    out = os.path.join(OUT, tag + '.png')
    lib.png_write(out, grow(A, 2))
    return dict(file=out, sec=round(sec, 1), tris=build.tris(a, heroes), small=SMALL, a=a)


def run(what):
    res = {}
    if 'a' in what:
        import common
        common.KIT = '#e43b44'       # в нынешнем кадре игры рукав красный
        res['a'] = frame_pixel('a', False, True, 'A-kak-seychas')
        common.KIT = '#17a7b8'
    if 'b' in what:
        res['b'] = frame_pixel('b', False, False, 'B-pikselnyy')
        res['bh'] = frame_pixel('b', True, True, 'B-pikselnyy-s-geroyami')
    if 'v' in what:
        import smooth
        res['v'] = smooth.frame(False, 'V-so-svetom')
        res['vh'] = smooth.frame(True, 'V-so-svetom-s-geroyami')
    for k, v in res.items():
        v.pop('a', None)
        print(k, v)
    jp = os.path.join(OUT, 'kadry.json')
    old = json.load(open(jp)) if os.path.exists(jp) else {}
    old.update(res)
    json.dump(old, open(jp, 'w'), ensure_ascii=False, indent=1)
    if 'zamery' in what:
        import zamery; zamery.run()
    if 'listy' in what:
        import listy; listy.run()


if __name__ == '__main__':
    run(sys.argv[1:] or ['a', 'b', 'v', 'zamery', 'listy'])
