# -*- coding: utf-8 -*-
"""Карта освещения арены (1 января 2027): свет считается в Blender (Cycles) для КАЖДОЙ точки поверхности, а не по вершинам.

У каждой грани модели свой прямоугольник на общей картинке (островок). Углы грани стоят в центрах крайних точек островка,
поэтому соседние грани читают на общем ребре одно и то же место зала и шва нет; вокруг островка одна точка запаса, закрашенная краем.
Размер островка зависит от того, насколько грань близко к глазам: борта и первые ряды подробнее, крыша и пол грубее.
В картинку пишется свет без цвета поверхности (прямой и отражённый): мягкие тени ферм, ярусов, бортов, затенение в углах, цветной отсвет от кресел и льда.
Игра умножает гладкий рисунок грани на эту карту. Место островка хранится в трёх байтах, где раньше лежал цвет света вершины (см. model.pack_lm)."""
import math, os
import numpy as np
import bpy
import smooth

W = 1024
HMAX = 1024
# единиц площадки на точку карты: чем меньше, тем подробнее
DENS = {'board0': 2, 'board1': 2, 'board2': 2, 'board3': 2, 'cap': 2, 'boardout': 3, 'glass': 6, 'glass_end': 6, 'pnet': 12, 'standfront': 2.5, 'benchwall': 3, 'benchseat': 3, 'rubber': 4, 'table': 3, 'booth': 4, 'tunnel': 4, 'canopy': 4,
        'crowd': 4, 'riser': 4, 'tread': 4, 'stair': 4, 'portal': 4, 'suite': 4, 'fascia': 4, 'wall': 7, 'window': 7, 'roof': 9, 'floor': 14, 'truss': 12, 'rail': 16, 'post': 10, 'cubebody': 6, 'speaker': 8}
DEFAULT = 6
EPS = 0.03


def region(m, reg, pname, q):
    return 'crowd' if pname.startswith('crowd') else (smooth.region_of(reg, q[1]) or 'unknown')


def lit(m, reg, pname, q):
    """Нужен ли грани свет из карты: светящиеся части и нарисованные пятна света его не берут."""
    return m.parts[pname]['mode'] != 'emit' and region(m, reg, pname, q) != 'glow'


def pack(m, reg):
    """Раскладка островков полками. Возвращает {(часть, грань): (x, y, w, h)} в точках картинки (без запаса) и высоту картинки."""
    items = []
    for pname in m.order:
        for qi, q in enumerate(m.parts[pname]['quads']):
            if not lit(m, reg, pname, q):
                continue
            P = [np.array(v, float) for v in q[0]]
            e1 = (np.linalg.norm(P[1] - P[0]) + (np.linalg.norm(P[2] - P[3]) if not q[4] else np.linalg.norm(P[1] - P[0]))) / 2
            e2 = (np.linalg.norm(P[2] - P[1]) + (np.linalg.norm(P[3] - P[0]) if not q[4] else np.linalg.norm(P[2] - P[1]))) / 2
            items.append(((pname, qi), region(m, reg, pname, q), e1, e2))
    for scale in (1.0, 1.15, 1.3, 1.5, 1.75, 2.0, 2.5, 3.0):
        rects, cells = {}, []
        for key, rn, e1, e2 in items:
            d = DENS.get(rn, DEFAULT) * scale
            w = int(min(W - 2, max(2, math.ceil(e1 / d) + 1))); h = int(min(254, max(2, math.ceil(e2 / d) + 1)))
            cells.append((h, w, key))
        cells.sort(key=lambda c: (-c[0], -c[1], c[2]))
        x = y = rowh = 0
        for h, w, key in cells:
            if x + w + 2 > W:
                x, y, rowh = 0, y + rowh, 0
            rects[key] = (x + 1, y + 1, w, h); x += w + 2; rowh = max(rowh, h + 2)
        H = y + rowh
        H = (H + 7) // 8 * 8
        if H <= HMAX:
            return rects, H, scale
    raise RuntimeError('карта света не помещается')


def corners(r, eps=0.0):
    """Углы островка в точках картинки, в порядке углов грани: центры крайних точек (с запасом eps наружу для запекания)."""
    x, y, w, h = r
    a, b, c, d = x + 0.5 - eps, y + 0.5 - eps, x + w - 0.5 + eps, y + h - 0.5 + eps
    return [(a, b), (c, b), (c, d), (a, d)]


def bake(a, samples=192, denoise=True):
    """Сцена варианта В со светом -> (картинка H x W x 3 линейного света, раскладка, высота)."""
    m, reg = a['mesh'], a['reg']
    rects, H, scale = pack(m, reg)
    sc = smooth.put(a, False)
    c = sc.cycles
    c.samples = samples; c.use_adaptive_sampling = False
    c.max_bounces = 8; c.diffuse_bounces = 4; c.glossy_bounces = 2; c.transmission_bounces = 4; c.transparent_max_bounces = 24
    c.sample_clamp_indirect = 8.0; c.caustics_reflective = False; c.caustics_refractive = False
    try:
        c.use_denoising = bool(denoise); c.denoiser = 'OPENIMAGEDENOISE'
    except Exception:
        pass
    # какой объект сцены и какая его грань отвечает грани модели (тот же порядок, что в smooth.put)
    where, cnt = {}, {}
    for pname in m.order:
        for qi, q in enumerate(m.parts[pname]['quads']):
            if pname.startswith('crowd'):
                key = '%s_%s' % (m.name, pname)
            else:
                rn = smooth.region_of(reg, q[1]) or 'unknown'
                if rn == 'glow':
                    continue
                key = 'v_' + rn
            where[(pname, qi)] = (key, cnt.get(key, 0)); cnt[key] = cnt.get(key, 0) + 1
    img = bpy.data.images.new('lm', W, H, alpha=False, float_buffer=True)
    img.colorspace_settings.name = 'Non-Color'
    uvs = {}
    for (pname, qi), (key, k) in where.items():
        r = rects.get((pname, qi))
        q = m.parts[pname]['quads'][qi]
        cs = corners(r, EPS) if r else [(0.25, 0.25)] * 4            # светящиеся грани того же объекта: в угол, их точки игра не читает
        uvs.setdefault(key, {})[k] = ([2, 1, 0] if q[4] else [3, 2, 1, 0], cs)
    obs = []
    for ob in list(sc.objects):
        if ob.type != 'MESH' or ob.name not in cnt:
            continue
        me = ob.data
        assert len(me.polygons) == cnt[ob.name], (ob.name, len(me.polygons), cnt[ob.name])
        if not any(rects.get(k2) for k2, v in where.items() if v[0] == ob.name):
            continue
        lay = me.uv_layers.new(name='lm')
        flat = []
        for k in range(len(me.polygons)):
            order, cs = uvs[ob.name][k]
            for src in order:
                flat += [cs[src][0] / W, 1 - cs[src][1] / H]
        lay.data.foreach_set('uv', np.array(flat, np.float32)); me.uv_layers.active = lay
        for mat in me.materials:
            nt = mat.node_tree
            nd = nt.nodes.new('ShaderNodeTexImage'); nd.image = img; nt.nodes.active = nd
        obs.append(ob)
    bpy.ops.object.select_all(action='DESELECT')
    for ob in obs:
        ob.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    sc.render.bake.margin = 0
    img.pixels.foreach_set(np.full(W * H * 4, -1.0, np.float32))
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='IMAGE_TEXTURES', use_clear=False, uv_layer='lm', margin=0)
    px = np.empty(W * H * 4, np.float32); img.pixels.foreach_get(px)
    px = px.reshape(H, W, 4)[::-1, :, :3].copy()
    return fill(px, rects, m), rects, H, scale


def fill(px, rects, m):
    """Точки островка, куда расчёт не попал (вторая половина у треугольной грани, край), берут свет ближайшей посчитанной; запас вокруг островка закрашивается краем."""
    miss = 0
    for (pname, qi), (x, y, w, h) in rects.items():
        t = px[y:y + h, x:x + w]
        bad = t[:, :, 0] < 0
        if bad.any():
            if bad.all():
                t[:] = 0.0; miss += 1
            else:
                ys, xs = np.nonzero(~bad); by, bx = np.nonzero(bad)
                d = (by[:, None] - ys[None, :]) ** 2 + (bx[:, None] - xs[None, :]) ** 2
                j = d.argmin(1); t[by, bx] = t[ys[j], xs[j]]
        px[y - 1, x:x + w] = t[0]; px[y + h, x:x + w] = t[-1] if y + h < px.shape[0] else 0
        px[y - 1:y + h + 1, x - 1] = px[y - 1:y + h + 1, x]
        if x + w < px.shape[1]:
            px[y - 1:y + h + 1, x + w] = px[y - 1:y + h + 1, x + w - 1]
    if miss:
        print('карта света: островков без расчёта', miss)
    return np.maximum(px, 0)
