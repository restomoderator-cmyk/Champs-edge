# -*- coding: utf-8 -*-
"""Шаг сборки: зрители-карточки (по клубу хозяев) и критик -> out/fans_*.js, out/critic.js и PNG в out/tex/."""
import os
import lib, export, people, arena

DEFAULT = ['shkola', 'ded', 'medved', 'stal', 'zvezda']     # в игре карточки стоят на маленьких и полупустых: shkola, ded, medved


def run(names=None):
    tex = os.path.join(lib.OUT, 'tex'); os.makedirs(tex, exist_ok=True)
    out = {}
    for n in (names or DEFAULT):
        p = arena.PRESETS[n]
        path = os.path.join(tex, 'fans_%s.png' % n)
        meta = people.make_fans(path, p['club'], lib.shadec(p['seat'], 0.8), p.get('seed', 1))
        r = export.texture('fans_' + n, path, meta, kind='sprites')
        out['fans_' + n] = (path, meta)
        print('карточки зрителей %-8s PNG %d байт, JS %d' % (n, r['png'], r['js']))
    path = os.path.join(tex, 'critic.png')
    meta = people.make_critic(path)
    r = export.texture('critic', path, meta, kind='sprites')
    out['critic'] = (path, meta)
    print('критик: PNG %d байт, JS %d' % (r['png'], r['js']))
    export.write_index()
    return out


if __name__ == '__main__':
    run()
