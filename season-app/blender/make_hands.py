# -*- coding: utf-8 -*-
"""Шаг сборки: руки с клюшкой (4 позы) и шайба -> out/hands.js, out/puck.js, .glb"""
import base64, os
import numpy as np
import lib, bl, export, hands

SCALE = 1 / 256.0


def assets(work=None):
    work = work or lib.WORK
    os.makedirs(work, exist_ok=True)
    m, T, poses, titles = hands.build()
    tp = os.path.join(work, 'hands.png'); T.save(tp)
    pm, PT = hands.build_puck()
    pp = os.path.join(work, 'puck.png'); PT.save(pp)
    return dict(mesh=m, tex=tp, poses=poses, titles=titles, puck=pm, puck_tex=pp)


def put(a, pose='carry', look='game', kit='#17a7b8', trim='#ffffff', with_puck=True):
    """Поставить руки в сцену Blender (в начале координат, герой смотрит к -y). Рукав красится подменой текстуры."""
    T = lib.Tex.load(a['tex'])
    for part, col in (('kit', kit), ('trim', trim)):
        i = hands.ORDER.index(part)
        c = np.array(lib.rgb(col), float)
        blk = T.a[i * 6:i * 6 + 6, 0:24, :3].astype(float)
        T.a[i * 6:i * 6 + 6, 0:24, :3] = np.clip(blk / 255.0 * c, 0, 255).astype(np.uint8)
    tp = a['tex'].replace('.png', '_%s.png' % kit.lstrip('#'))
    T.save(tp)
    objs = bl.add_mesh(a['poses'][pose], {'atlas': tp}, look, prefix=pose + '_')
    if with_puck and pose in ('carry', 'tense'):
        import bpy
        po = bl.add_mesh(a['puck'], {'atlas': a['puck_tex']}, look)
        for o in po:
            o.location = (-2.0, 56.0, 0.0)
        objs += po
    return objs


def run(work=None):
    a = assets(work)
    tex = os.path.join(lib.OUT, 'tex'); os.makedirs(tex, exist_ok=True)
    import shutil
    for k in ('tex', 'puck_tex'):
        dst = os.path.join(tex, os.path.basename(a[k])); shutil.copyfile(a[k], dst); a[k] = dst
    # позы: тот же порядок вершин, отдельный буфер на позу (те же 14 байт на вершину)
    base = a['mesh'].arrays()
    poses = {}
    for name, pm in a['poses'].items():
        pos, nrm, uvs, shd, idx, parts = pm.arrays()
        assert len(pos) == len(base[0]) and (idx == base[4]).all(), 'позы разошлись по числу вершин: ' + name
        poses[name] = base64.b64encode(lib.pack_vertices(pos, nrm, uvs, shd, SCALE)).decode()
    r = export.model(a['mesh'], {'atlas': a['tex']}, 'hands', scale=SCALE, extra=dict(poses=poses, poseTitles=a['titles']), kind='hands')
    print('руки с клюшкой: треугольников %d, вершин %d, поз %d, JS %d байт' % (r['tris'], r['verts'], len(poses), r['js']))
    r = export.model(a['puck'], {'atlas': a['puck_tex']}, 'puck', scale=SCALE, kind='prop')
    print('шайба: треугольников %d, JS %d байт' % (r['tris'], r['js']))
    export.write_index()
    return a


if __name__ == '__main__':
    run()
