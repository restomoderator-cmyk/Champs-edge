# -*- coding: utf-8 -*-
"""Шаг сборки: арены, ворота и лёд -> out/*.js, out/*.glb, текстуры в out/tex/."""
import os, shutil, sys
import lib, bl, scene, export, arena

DEFAULT = ['shkola', 'stal', 'zvezda']     # маленькая, средняя, большая. Остальные: python build_all.py arenas ded medved gosti_a gosti_b


def run(names=None, work=None):
    work = work or lib.WORK
    tex = os.path.join(lib.OUT, 'tex')
    os.makedirs(tex, exist_ok=True)
    out = {}
    for n in (names or DEFAULT):
        preset = None
        key = n
        if n.startswith('gosti_') and '_k' in n:          # чужая арена в цветах набора соперника: gosti_a_k3
            base, k = n.rsplit('_k', 1)
            preset = arena.with_rival(arena.PRESETS[base], int(k))
        a = scene.arena_assets(n, work, preset)
        for k in ('atlas', 'crowd'):
            dst = os.path.join(tex, os.path.basename(a[k]))
            shutil.copyfile(a[k], dst)
            a[k] = dst
        r1 = export.model(a['mesh'], {'atlas': a['atlas']}, 'arena_' + key, kind='arena', more_tex={'crowd': a['crowd']})
        r2 = export.texture('crowd_' + key, a['crowd'], dict(a['mesh'].meta['crowd'], title='Зрители: ' + a['mesh'].meta['title']), kind='crowd')
        out[n] = a
        # файл Blender рядом (если меньше 2 МБ): открыть и покрутить арену руками
        bl.reset(); scene.put_arena(a, look='game')
        bdir = os.path.join(lib.OUT, 'blend'); os.makedirs(bdir, exist_ok=True)
        bp = os.path.join(bdir, 'arena_%s.blend' % key)
        import bpy
        for im in bpy.data.images:
            if im.filepath:
                im.pack()
        sz = bl.save_blend(bp)
        if sz > 2 * 1024 * 1024:
            os.remove(bp)
        for junk in (bp + '1',):
            if os.path.exists(junk):
                os.remove(junk)
        print('арена %-8s треугольников %5d, вершин %5d, JS %6d байт, лист %5d байт, зрители %5d байт (JS %d)' % (
            n, r1['tris'], r1['verts'], r1['js'], r1['tex']['atlas'][0], r2['png'], r2['js']))
    # ворота и лёд общие
    a = out[list(out)[0]]
    gt = os.path.join(tex, 'goal.png'); shutil.copyfile(a['goal_tex'], gt)
    r = export.model(a['goal'], {'atlas': gt}, 'goal', kind='prop')
    print('ворота: треугольников %d, JS %d байт' % (r['tris'], r['js']))
    it = os.path.join(tex, 'ice.png'); shutil.copyfile(a['ice'], it)
    r = export.model(scene.ice_mesh(), {'ice': it}, 'ice', kind='viewer-only')
    print('лёд (только для просмотрщика, в игре он свой): JS %d байт' % r['js'])
    export.write_index()
    return out


if __name__ == '__main__':
    run(sys.argv[1:] or None)
