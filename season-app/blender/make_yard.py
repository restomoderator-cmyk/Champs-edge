# -*- coding: utf-8 -*-
"""Шаг сборки: двор (сумерки) и ночной каток -> out/yard*.js, .glb. Лёд двора кладётся отдельной частью только для просмотра."""
import os, sys
import lib, bl, export, yard

DEFAULT = [('dvor', 'dusk', 'yard'), ('rk', 'night', 'yard_night')]     # ещё можно: ('dvor', 'day', 'yard_day')


def assets(kind, mood, key, work=None):
    work = work or lib.WORK
    os.makedirs(work, exist_ok=True)
    m, A = yard.build(kind, mood, key)
    hh = 64
    while hh < A.used():
        hh *= 2
    ap = os.path.join(work, 'atlas_%s.png' % key)
    A.crop(0, 0, A.w, hh).save(ap)
    m.tex_sizes['atlas'] = (A.w, hh)
    gp, size = yard.ground_texture(os.path.join(work, 'ice_%s.png' % key), kind, mood)
    g = yard.ground_mesh(kind, size)
    # лёд игры кладём в ту же модель отдельной частью: просмотрщик покажет двор целиком, слой игры эту часть пропустит
    m.tex_sizes['ice'] = size
    m.part('ice', 'ice', 'opaque')
    m.parts['ice']['quads'] = g.parts['ice']['quads']
    return dict(mesh=m, atlas=ap, ice=gp, key=key)


def put(a, look='game'):
    return bl.add_mesh(a['mesh'], {'atlas': a['atlas'], 'ice': a['ice']}, look)


def run(sets=None, work=None):
    out = {}
    tex = os.path.join(lib.OUT, 'tex')
    os.makedirs(tex, exist_ok=True)
    import shutil
    for kind, mood, key in (sets or DEFAULT):
        a = assets(kind, mood, key, work)
        for k in ('atlas', 'ice'):
            dst = os.path.join(tex, os.path.basename(a[k])); shutil.copyfile(a[k], dst); a[k] = dst
        r = export.model(a['mesh'], {'atlas': a['atlas'], 'ice': a['ice']}, key, kind='yard')
        print('двор %-10s треугольников %5d, вершин %5d, JS %6d байт (лист %d, лёд игры %d)' % (key, r['tris'], r['verts'], r['js'], r['tex']['atlas'][0], r['tex']['ice'][0]))
        out[key] = a
    export.write_index()
    return out


if __name__ == '__main__':
    run()
