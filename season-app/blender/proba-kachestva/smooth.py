# -*- coding: utf-8 -*-
"""Вариант В: та же модель с деталями, но настоящие материалы и свет от ламп (Cycles). Люди остаются пиксельным слоем."""
import math, os
import bpy
import numpy as np
from common import *
import build, gladkie

SAMPLES = int(os.environ.get('V_SAMPLES', '192'))
LAMP_W = float(os.environ.get('V_LAMP', '2.65e5'))       # мощность одной лампы под крышей
EXPOSURE = float(os.environ.get('V_EXPO', '0.0'))
CROWD_DIM = float(os.environ.get('V_CROWD', '0.6'))
CROWD_SOFT = os.environ.get('V_CROWD_SOFT', '1') == '1'    # зрители без резкой точки: меньше похожи на кубики


def _nodes(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    return m, nt, nt.nodes.new, nt.links.new


def _img(path, interp='Linear', ext='EXTEND'):
    im = bpy.data.images.load(os.path.abspath(path), check_existing=True)
    return im


def mat(name, color='#808080', rough=0.6, metal=0.0, tex=None, alpha=False, emit=0.0, coat=0.0, bump=0.0, bump_scale=0.3, repeat=False, tile=1.0, spec=0.5, emit_tex=True):
    """Обычный материал со светом: цвет или гладкая текстура, шероховатость, металл, свечение, лак, мелкий рельеф."""
    m, nt, N, L = _nodes(name)
    out = N('ShaderNodeOutputMaterial')
    bs = N('ShaderNodeBsdfPrincipled')
    bs.inputs['Base Color'].default_value = bl.lin(color)
    bs.inputs['Roughness'].default_value = rough
    bs.inputs['Metallic'].default_value = metal
    bs.inputs['Specular IOR Level'].default_value = spec
    bs.inputs['Coat Weight'].default_value = coat
    bs.inputs['Coat Roughness'].default_value = 0.08
    t = None
    if tex:
        t = N('ShaderNodeTexImage'); t.image = _img(tex); t.interpolation = 'Cubic' if not alpha else 'Linear'; t.extension = 'REPEAT' if repeat else 'EXTEND'
        if tile != 1.0:
            uv = N('ShaderNodeUVMap'); mp = N('ShaderNodeVectorMath'); mp.operation = 'SCALE'; mp.inputs[3].default_value = tile
            L(uv.outputs[0], mp.inputs[0]); L(mp.outputs[0], t.inputs[0])
        L(t.outputs[0], bs.inputs['Base Color'])
    if emit > 0:
        if t and emit_tex:
            L(t.outputs[0], bs.inputs['Emission Color'])
        else:
            bs.inputs['Emission Color'].default_value = bl.lin(color)
        bs.inputs['Emission Strength'].default_value = emit
    if bump > 0:
        nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = bump_scale; nz.inputs['Detail'].default_value = 4
        bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = 0.4
        L(nz.outputs[0], bp.inputs['Height']); L(bp.outputs[0], bs.inputs['Normal'])
    if t and alpha:
        tr = N('ShaderNodeBsdfTransparent'); mx = N('ShaderNodeMixShader')
        L(t.outputs[1], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(bs.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0])
    else:
        L(bs.outputs[0], out.inputs[0])
    return m


def mat_glass(name):
    """Защитное стекло: прозрачное, с бликом, который растёт на скользящих углах."""
    m, nt, N, L = _nodes(name)
    out = N('ShaderNodeOutputMaterial')
    tr = N('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (0.90, 0.95, 0.97, 1)
    gl = N('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = 0.04
    fr = N('ShaderNodeFresnel'); fr.inputs[0].default_value = 1.5
    k = N('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = 0.85
    mx = N('ShaderNodeMixShader')
    L(fr.outputs[0], k.inputs[0]); L(k.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(gl.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0])
    return m


def mat_ice(name, tex):
    """Лёд: разметка под слоем, почти зеркальный блеск, мелкие царапины меняют блеск и рельеф."""
    m, nt, N, L = _nodes(name)
    out = N('ShaderNodeOutputMaterial')
    bs = N('ShaderNodeBsdfPrincipled')
    t = N('ShaderNodeTexImage'); t.image = _img(tex); t.interpolation = 'Cubic'
    L(t.outputs[0], bs.inputs['Base Color'])
    co = N('ShaderNodeTexCoord')
    mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.5, 0.012, 1.0); mp.inputs['Rotation'].default_value = (0, 0, 0.5)
    mp2 = N('ShaderNodeMapping'); mp2.inputs['Scale'].default_value = (0.012, 0.5, 1.0); mp2.inputs['Rotation'].default_value = (0, 0, -0.3)
    n1 = N('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 1.0; n1.inputs['Detail'].default_value = 5
    n2 = N('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 1.0; n2.inputs['Detail'].default_value = 5
    L(co.outputs['Object'], mp.inputs[0]); L(co.outputs['Object'], mp2.inputs[0]); L(mp.outputs[0], n1.inputs[0]); L(mp2.outputs[0], n2.inputs[0])
    mxn = N('ShaderNodeMath'); mxn.operation = 'MAXIMUM'; L(n1.outputs[0], mxn.inputs[0]); L(n2.outputs[0], mxn.inputs[1])
    rr = N('ShaderNodeMapRange'); rr.inputs[1].default_value = 0.60; rr.inputs[2].default_value = 0.82; rr.inputs[3].default_value = 0.045; rr.inputs[4].default_value = 0.24
    L(mxn.outputs[0], rr.inputs[0]); L(rr.outputs[0], bs.inputs['Roughness'])
    bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.035; bp.inputs['Distance'].default_value = 0.3
    L(mxn.outputs[0], bp.inputs['Height']); L(bp.outputs[0], bs.inputs['Normal'])
    bs.inputs['Specular IOR Level'].default_value = 0.9
    bs.inputs['Coat Weight'].default_value = 1.0; bs.inputs['Coat Roughness'].default_value = 0.03; bs.inputs['Coat IOR'].default_value = 1.6
    L(bs.outputs[0], out.inputs[0])
    return m


def mat_blob(name):
    """Мягкое пятно под игроком."""
    m, nt, N, L = _nodes(name)
    out = N('ShaderNodeOutputMaterial')
    uv = N('ShaderNodeUVMap'); sub = N('ShaderNodeVectorMath'); sub.operation = 'SUBTRACT'; sub.inputs[1].default_value = (0.5, 0.5, 0)
    ln = N('ShaderNodeVectorMath'); ln.operation = 'LENGTH'
    rr = N('ShaderNodeMapRange'); rr.inputs[1].default_value = 0.12; rr.inputs[2].default_value = 0.5; rr.inputs[3].default_value = 0.6; rr.inputs[4].default_value = 0.0
    df = N('ShaderNodeBsdfDiffuse'); df.inputs[0].default_value = (0.02, 0.03, 0.05, 1)
    tr = N('ShaderNodeBsdfTransparent'); mx = N('ShaderNodeMixShader')
    L(uv.outputs[0], sub.inputs[0]); L(sub.outputs[0], ln.inputs[0]); L(ln.outputs['Value'], rr.inputs[0]); L(rr.outputs[0], mx.inputs[0])
    L(tr.outputs[0], mx.inputs[1]); L(df.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0])
    return m


def region_of(reg, uv):
    u = sum(q[0] for q in uv) / len(uv); v = sum(q[1] for q in uv) / len(uv)
    for n, (x, y, w, h) in reg.items():
        if x - 0.01 <= u <= x + w + 0.01 and y - 0.01 <= v <= y + h + 0.01:
            return n
    return None


def add_group(name, quads, rect, material):
    """Набор четырёхугольников одного кусочка -> объект Blender; UV считаются внутри кусочка (0..1)."""
    x, y, w, h = rect
    verts, faces, uvs = [], [], []
    for (P, uv, n, sh, tri) in quads:
        k = len(verts); cnt = 3 if tri else 4
        order = [2, 1, 0] if tri else [3, 2, 1, 0]
        for q in range(cnt):
            verts.append(tuple(P[q]))
        faces.append([k + q for q in order])
        for q in order:
            uvs.append(((uv[q][0] - x) / w, 1 - (uv[q][1] - y) / h))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.uv_layers.new(name='UVMap').data.foreach_set('uv', np.array(uvs, np.float32).reshape(-1))
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    me.materials.append(material)
    return ob


def avg_color(atlas, rect):
    x, y, w, h = [int(v) for v in rect]
    a = atlas[y:y + h, x:x + w]
    m = a[:, :, 3] > 0
    c = a[m][:, :3].mean(0) if m.any() else (128, 128, 128)
    return tuple(int(v) for v in c)


def put(a, heroes):
    p = a['preset']
    c1 = lib.hexc(p['club'][0])
    vt = gladkie.make(os.path.join(WORK, 'v'), p)
    ice_png = gladkie.ice(scene.ice_texture(os.path.join(WORK, 'v', 'ice_src.png')), os.path.join(WORK, 'v', 'v_ice.png'))
    cm, tp = fan_cards(a)
    sc = bl.reset()
    m, reg = a['mesh'], a['reg']
    atlas = lib.png_read(a['atlas'])
    T = lambda n, **kw: mat('v_' + n, tex=vt[n], **kw)
    table = {
        'board0': lambda: T('board0', rough=0.32, coat=0.3), 'board1': lambda: T('board1', rough=0.32, coat=0.3),
        'board2': lambda: T('board2', rough=0.32, coat=0.3), 'board3': lambda: T('board3', rough=0.32, coat=0.3),
        'boardout': lambda: mat('v_boardout', '#aeb7c6', 0.45), 'cap': lambda: mat('v_cap', c1, 0.28, coat=0.4),
        'glass': lambda: mat_glass('v_glass'), 'glass_end': lambda: mat_glass('v_glass_end'),
        'pnet': lambda: T('pnet', rough=0.9, alpha=True, repeat=True, tile=3.0, spec=0.0),
        'standfront': lambda: T('standfront', rough=0.5), 'suite': lambda: T('suite', rough=0.35, emit=1.1), 'fascia': lambda: T('fascia', rough=0.4, emit=1.2),
        'ring': lambda: T('ring', rough=0.4, emit=1.4), 'screen': lambda: T('screen', rough=0.25, emit=1.5),
        'banner0': lambda: T('banner0', rough=0.9, alpha=True, spec=0.1), 'banner1': lambda: T('banner1', rough=0.9, alpha=True, spec=0.1), 'banner2': lambda: T('banner2', rough=0.9, alpha=True, spec=0.1),
        'truss': lambda: T('truss', rough=0.38, metal=0.85, alpha=True), 'rail': lambda: T('rail', rough=0.3, metal=0.9, alpha=True),
        'stair': lambda: T('stair', rough=0.8), 'portal': lambda: T('portal', rough=0.6, emit=0.5),
        'sign0': lambda: T('sign0', rough=0.3, emit=0.9), 'sign1': lambda: T('sign1', rough=0.3, emit=0.9), 'sign2': lambda: T('sign2', rough=0.3, emit=0.9), 'sign3': lambda: T('sign3', rough=0.3, emit=0.9),
        'lamp': lambda: T('lamp', rough=0.4, emit=42.0), 'lampside': lambda: mat('v_lampside', '#fff6e0', 0.5, emit=4.0),
        'post': lambda: mat('v_post', '#c3cad6', 0.28, metal=1.0), 'speaker': lambda: mat('v_speaker', '#15151f', 0.55),
        'cubebody': lambda: mat('v_cubebody', '#1d2135', 0.35, metal=0.3), 'tread': lambda: mat('v_tread', '#3a425a', 0.9, bump=0.15, bump_scale=0.5),
        'riser': lambda: mat('v_riser', '#2e3549', 0.9), 'floor': lambda: mat('v_floor', '#272c3f', 0.85, bump=0.1), 'wall': lambda: mat('v_wall', '#232a44', 0.8, bump=0.08, bump_scale=0.05),
        'roof': lambda: mat('v_roof', '#12131f', 0.95), 'glow': None,
    }
    table.update(a.get('mats') or {})                            # материалы другой арены (стены, крыша, окна, гирлянда)
    groups = {}
    for pname in m.order:
        if pname.startswith('crowd'):
            continue
        for q in m.parts[pname]['quads']:
            groups.setdefault(region_of(reg, q[1]) or 'unknown', []).append(q)
    for rn, quads in groups.items():
        rect = reg.get(rn, (0, 0, 1, 1))
        f = table.get(rn, 0)
        if f is None:
            continue                                            # нарисованные пятна света у ламп не нужны: свет настоящий
        material = f() if f else mat('v_' + rn, avg_color(atlas, rect), 0.7)
        add_group('v_' + rn, quads, rect, material)
    # зрители: те же карточки, но под светом сцены, приглушённые и без резкой точки
    objs = bl.add_mesh(m, {'atlas': a['atlas'], 'crowd': a['crowd']}, 'lit', {'crowd_home': (0, 0), 'crowd_away': (0, 0)}, only=['crowd_home', 'crowd_away'])
    objs += bl.add_mesh(cm, tp, 'lit')
    for ob in objs:
        nt = ob.data.materials[0].node_tree
        bs = nt.nodes['Principled BSDF']
        bs.inputs['Roughness'].default_value = 1.0; bs.inputs['Specular IOR Level'].default_value = 0.0
        lk = bs.inputs['Base Color'].links[0]; src = lk.from_socket
        if CROWD_SOFT:
            for nd in nt.nodes:
                if nd.type == 'TEX_IMAGE':
                    nd.interpolation = 'Cubic'
        hs = nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = 0.92; hs.inputs['Value'].default_value = CROWD_DIM
        nt.links.remove(lk); nt.links.new(src, hs.inputs['Color']); nt.links.new(hs.outputs[0], bs.inputs['Base Color'])
    # лёд
    im = scene.ice_mesh()
    add_group('v_ice', im.parts['ice']['quads'], (0, 0, 320, 820), mat_ice('v_ice', ice_png))
    # ворота: крашеная труба и сетка из шнура
    g = a['goal']
    fr = {'red': [], 'white': [], 'dark': []}
    for q in g.parts['frame']['quads']:
        u = sum(t[0] for t in q[1]) / 4
        fr['red' if u < 8 else 'white' if u < 16 else 'dark'].append(q)
    add_group('v_goal_red', fr['red'], (0, 0, 8, 8), mat('v_goal_red', '#d92f3a', 0.22, coat=0.5))
    add_group('v_goal_white', fr['white'], (8, 0, 8, 8), mat('v_goal_white', '#eef1f5', 0.3))
    add_group('v_goal_dark', fr['dark'], (16, 0, 8, 8), mat('v_goal_dark', '#2a2a2e', 0.6))
    add_group('v_goal_net', g.parts['net']['quads'], (0, 16, 64, 32), T('goalnet', rough=0.85, alpha=True, repeat=True, tile=1.6, spec=0.1))
    # свет: по лампе на каждый прожектор под крышей
    for (lx, ly, lz) in m.anchors['lights']:
        ob = bl.light_area((lx, ly, lz - 1.5), (22, 9), LAMP_W, a.get('lampcol', '#fff3e2'))
        ob.data.spread = math.radians(150)
        ob.visible_glossy = False; ob.visible_camera = False     # в отражении льда видны сами лампы, а не квадрат источника
    bl.world('#1a2440', 0.06)
    hero_paths = None
    if heroes:                                                  # люди в сцене невидимы камере: дают только отражение во льду и пятно
        hm, hp = heroes_mesh(blob_k=1.5)
        for ob in bl.add_mesh(hm, hp, 'game'):
            if 'blob' in ob.name:
                ob.data.materials.clear(); ob.data.materials.append(mat_blob('v_blob')); ob.visible_glossy = False
            else:
                ob.visible_camera = False; ob.visible_shadow = False; ob.visible_diffuse = False
    cam()
    vs = sc.view_settings
    names = [i.identifier for i in vs.bl_rna.properties['view_transform'].enum_items]
    vs.view_transform = 'Khronos PBR Neutral' if 'Khronos PBR Neutral' in names else 'AgX'
    vs.exposure = EXPOSURE
    return sc


def render(path, size, samples):
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = size[0], size[1], 100
    c = sc.cycles
    c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.015
    c.pixel_filter_type = 'BLACKMAN_HARRIS'; c.filter_width = 1.5
    c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 4; c.transmission_bounces = 4; c.transparent_max_bounces = 32
    c.sample_clamp_indirect = 6.0; c.caustics_reflective = False; c.caustics_refractive = False
    c.use_denoising = True
    sc.render.film_transparent = False
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    return path


def glow(a, k=0.55, r=None):
    """Ореол вокруг ярких ламп и вывесок (делается после рендера)."""
    from PIL import Image, ImageFilter
    im = Image.fromarray(a[:, :, :3], 'RGB')
    f = np.asarray(im).astype(float) / 255
    br = np.clip((f - 0.86) / 0.14, 0, 1) * f
    r = r or a.shape[1] / 60.0
    out = f
    for rad, kk in ((r, k), (r * 3.5, k * 0.5)):
        b = np.asarray(Image.fromarray((br * 255).astype(np.uint8), 'RGB').filter(ImageFilter.GaussianBlur(rad))).astype(float) / 255
        out = 1 - (1 - out) * (1 - np.clip(b * kk * 2.2, 0, 1))
    res = a.copy(); res[:, :, :3] = (np.clip(out, 0, 1) * 255).astype(np.uint8); res[:, :, 3] = 255
    return res


def frame(heroes, tag, size=BIG, samples=None):
    a = build.assets('b')
    T = Timer()
    put(a, heroes)
    p = os.path.join(WORK, tag + '.render.png')
    render(p, size, samples or SAMPLES)
    sec = T()
    if os.environ.get('V_BLEND') and not heroes:
        for im in bpy.data.images:
            if im.filepath and not im.packed_file:
                try: im.pack()
                except Exception: pass
        bl.save_blend(os.path.join(OUT, 'V-so-svetom.blend'))
    A = glow(lib.png_read(p))
    k = size[0] // SMALL[0]
    if heroes:                                                  # пиксельный слой поверх: люди и руки в родной мелкой точке
        hm, hp = heroes_mesh(shadow=False)
        bl.reset(); bl.add_mesh(hm, hp, 'game'); cam()
        sp = bl.render(os.path.join(WORK, tag + '.people.png'), SMALL[0], SMALL[1], samples=12, crisp=True, transparent=True)
        A = over(A, lib.png_read(sp), k)
        A = over(A, lib.png_read(render_hands(os.path.join(WORK, 'hands_%s.png' % tag), SMALL)), k)
    out = os.path.join(OUT, tag + '.png')
    from PIL import Image
    Image.fromarray(A[:, :, :3], 'RGB').save(out, optimize=True)
    return dict(file=out, sec=round(sec, 1), tris=build.tris(a, heroes), samples=samples or SAMPLES)


if __name__ == '__main__':
    import sys
    sz = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (390, 573)
    print(frame(len(sys.argv) > 4, 'V-proba', sz, int(sys.argv[3]) if len(sys.argv) > 3 else 24))
