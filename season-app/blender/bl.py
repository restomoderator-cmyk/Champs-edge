# -*- coding: utf-8 -*-
"""Мост к Blender (bpy): сцена из Mesh, материалы «как в игре» и «со светом», камера, рендер Cycles на процессоре, glTF."""
import math, os
import bpy
import numpy as np
from mathutils import Vector
import lib


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.render.dither_intensity = 0
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.image_settings.compression = 60
    sc.render.threads_mode = 'FIXED'
    sc.render.threads = int(os.environ.get('BL_THREADS', '3'))
    sc.cycles.use_denoising = False
    w = bpy.data.worlds.new('w')
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)
    sc.world = w
    return sc


def world(color, strength=1.0):
    bg = bpy.context.scene.world.node_tree.nodes['Background']
    c = lib.rgb(color)
    bg.inputs[0].default_value = tuple(srgb2lin(v / 255) for v in c) + (1,)
    bg.inputs[1].default_value = strength


def srgb2lin(v):
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def lin(c):
    c = lib.rgb(c)
    return tuple(srgb2lin(v / 255) for v in c) + (1,)


_IMG = {}


def image(path):
    key = os.path.abspath(path)
    im = bpy.data.images.get(os.path.basename(path))
    if im is None or _IMG.get(im.name) != key:
        im = bpy.data.images.load(key, check_existing=False)
        im.colorspace_settings.name = 'sRGB'
        _IMG[im.name] = key
    return im


def material(name, img, mode='opaque', look='game', crowd=None):
    """look='game': цвет текстуры, умноженный на запечённый свет, без света сцены: так же рисует слой игры.
    look='lit': обычный материал со светом сцены (для фонов, которые рендерятся в картинку).
    crowd: (число кадров в ширину, кадр, сдвиг настроения в долях высоты) для текстуры рядов зрителей."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    N, L = nt.nodes.new, nt.links.new
    out = N('ShaderNodeOutputMaterial')
    tex = N('ShaderNodeTexImage')
    tex.image = img
    tex.interpolation = 'Closest'
    tex.extension = 'REPEAT'
    if crowd:
        cols, frame, dv = crowd
        uv = N('ShaderNodeUVMap')
        sep = N('ShaderNodeSeparateXYZ'); L(uv.outputs[0], sep.inputs[0])
        fr = N('ShaderNodeMath'); fr.operation = 'FRACT'; L(sep.outputs[0], fr.inputs[0])
        ad = N('ShaderNodeMath'); ad.operation = 'ADD'; L(fr.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = frame
        dv_ = N('ShaderNodeMath'); dv_.operation = 'DIVIDE'; L(ad.outputs[0], dv_.inputs[0]); dv_.inputs[1].default_value = cols
        av = N('ShaderNodeMath'); av.operation = 'SUBTRACT'; L(sep.outputs[1], av.inputs[0]); av.inputs[1].default_value = dv
        cmb = N('ShaderNodeCombineXYZ'); L(dv_.outputs[0], cmb.inputs[0]); L(av.outputs[0], cmb.inputs[1])
        L(cmb.outputs[0], tex.inputs[0])
    sh = N('ShaderNodeAttribute'); sh.attribute_name = 'shade'
    if look == 'game':
        g1 = N('ShaderNodeGamma'); g1.inputs[1].default_value = 1 / 2.2; L(tex.outputs[0], g1.inputs[0])
        mul = N('ShaderNodeVectorMath'); mul.operation = 'SCALE'; L(g1.outputs[0], mul.inputs[0])
        if mode == 'emit':
            mul.inputs[3].default_value = 1.0
        else:
            L(sh.outputs[2], mul.inputs[3])
        g2 = N('ShaderNodeGamma'); g2.inputs[1].default_value = 2.2; L(mul.outputs[0], g2.inputs[0])
        em = N('ShaderNodeEmission'); L(g2.outputs[0], em.inputs[0])
        surf = em
    else:
        bs = N('ShaderNodeBsdfPrincipled')
        L(tex.outputs[0], bs.inputs['Base Color'])
        bs.inputs['Roughness'].default_value = 0.85
        if mode == 'emit':
            L(tex.outputs[0], bs.inputs['Emission Color'])
            bs.inputs['Emission Strength'].default_value = 4.0
        surf = bs
    if mode in ('cutout', 'blend', 'crowd'):
        tr = N('ShaderNodeBsdfTransparent')
        mix = N('ShaderNodeMixShader')
        if mode == 'blend':
            L(tex.outputs[1], mix.inputs[0])
        else:
            gt = N('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.5
            L(tex.outputs[1], gt.inputs[0]); L(gt.outputs[0], mix.inputs[0])
        L(tr.outputs[0], mix.inputs[1]); L(surf.outputs[0], mix.inputs[2])
        L(mix.outputs[0], out.inputs[0])
    else:
        L(surf.outputs[0], out.inputs[0])
    return m


def add_mesh(mesh, tex_paths, look='game', crowd_state=None, only=None, skip=None, prefix=''):
    """Mesh -> объекты Blender, по одному на часть. crowd_state: {'имя части': (кадр, настроение)}."""
    objs = []
    for name in mesh.order:
        if only and name not in only:
            continue
        if skip and name in skip:
            continue
        p = mesh.parts[name]
        if not p['quads']:
            continue
        tw, th = mesh.tex_sizes[p['tex']]
        verts, faces, uvs, shd = [], [], [], []
        for (P, uv, n, sh, tri) in p['quads']:
            k = len(verts)
            cnt = 3 if tri else 4
            order = [3, 2, 1, 0][4 - cnt:] if not tri else [2, 1, 0]
            for q in range(cnt):
                verts.append(tuple(P[q]))
            faces.append([k + q for q in order])
            for q in order:
                uvs.append((uv[q][0] / tw, 1 - uv[q][1] / th))
                shd.append(sh)
        me = bpy.data.meshes.new(prefix + mesh.name + '_' + name)
        me.from_pydata(verts, [], faces)
        uvl = me.uv_layers.new(name='UVMap')
        uvl.data.foreach_set('uv', np.array(uvs, np.float32).reshape(-1))
        at = me.attributes.new('shade', 'FLOAT', 'CORNER')
        at.data.foreach_set('value', np.array(shd, np.float32))
        me.update()
        ob = bpy.data.objects.new(prefix + mesh.name + '_' + name, me)
        bpy.context.scene.collection.objects.link(ob)
        crowd = None
        if p['mode'] == 'crowd':
            st = (crowd_state or {}).get(name, (0, 0))
            mt = mesh.meta.get('crowd', {})
            crowd = (mt.get('cols', 4), st[0], st[1] * mt.get('moodH', 0) / th)
        ob.data.materials.append(material(me.name, image(tex_paths[p['tex']]), p['mode'], look, crowd))
        objs.append(ob)
    return objs


def camera(pos, yaw=0.0, pitch=0.0, fov=75.0, ortho=None, clip=(1, 6000)):
    """pos в игровых осях. yaw 0: взгляд к чужим воротам (к меньшему y), плюс: вправо. pitch плюс: вниз. fov: угол по вертикали."""
    sc = bpy.context.scene
    cam = bpy.data.cameras.new('cam')
    ob = bpy.data.objects.new('cam', cam)
    sc.collection.objects.link(ob)
    ob.location = lib.to_bl(pos)
    d = Vector((math.sin(yaw) * math.cos(pitch), math.cos(yaw) * math.cos(pitch), -math.sin(pitch)))
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    cam.clip_start, cam.clip_end = clip
    if ortho:
        cam.type = 'ORTHO'
        cam.ortho_scale = ortho
    else:
        cam.sensor_fit = 'VERTICAL'
        cam.angle_y = math.radians(fov)
    sc.camera = ob
    return ob


def look_at(ob, target):
    d = Vector(lib.to_bl(target)) - ob.location
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def render(path, w, h, samples=1, crisp=True, transparent=False, denoise=False):
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
    sc.cycles.samples = samples
    sc.cycles.use_adaptive_sampling = False
    sc.cycles.pixel_filter_type = 'BOX' if crisp else 'BLACKMAN_HARRIS'
    sc.cycles.filter_width = 0.01 if crisp else 1.5
    sc.cycles.max_bounces = 6 if samples > 4 else 2
    sc.cycles.transparent_max_bounces = 24
    sc.cycles.use_denoising = denoise
    sc.render.film_transparent = transparent
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    return path


def light_area(pos, size, power, color='#ffffff', target=None, shape='SQUARE'):
    l = bpy.data.lights.new('L', 'AREA')
    l.shape = shape
    l.size = size if not isinstance(size, tuple) else size[0]
    if isinstance(size, tuple):
        l.shape = 'RECTANGLE'; l.size_y = size[1]
    l.energy = power
    l.color = lin(color)[:3]
    ob = bpy.data.objects.new('L', l)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = lib.to_bl(pos)
    look_at(ob, target if target else (pos[0], pos[1], pos[2] - 1))
    return ob


def light_point(pos, power, color='#ffffff', radius=2.0):
    l = bpy.data.lights.new('P', 'POINT')
    l.energy = power
    l.color = lin(color)[:3]
    l.shadow_soft_size = radius
    ob = bpy.data.objects.new('P', l)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = lib.to_bl(pos)
    return ob


def light_sun(direction, strength, color='#ffffff', angle=3.0):
    l = bpy.data.lights.new('S', 'SUN')
    l.energy = strength
    l.color = lin(color)[:3]
    l.angle = math.radians(angle)
    ob = bpy.data.objects.new('S', l)
    bpy.context.scene.collection.objects.link(ob)
    ob.rotation_euler = Vector(lib.to_bl(direction)).to_track_quat('-Z', 'Y').to_euler()
    return ob


def export_gltf(path, objs=None):
    for o in bpy.context.scene.objects:
        o.select_set(objs is None or o in objs)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=True,
                              export_apply=True, export_cameras=False, export_lights=False, export_animations=False)
    return os.path.getsize(path)


def save_blend(path):
    bpy.ops.wm.save_as_mainfile(filepath=path, compress=True)
    return os.path.getsize(path)


def read_render(path):
    return lib.png_read(path)
