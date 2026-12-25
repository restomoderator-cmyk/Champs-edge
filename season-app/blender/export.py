# -*- coding: utf-8 -*-
"""Выгрузка моделей для игры: один JS на модель (window.BL3D[имя]) и glTF рядом для просмотра."""
import json, os
import lib, bl

INDEX = []


def model(mesh, textures, key=None, scale=0.125, extra=None, kind='model', gltf=True, more_tex=None):
    """mesh: lib.Mesh; textures: {имя: путь PNG}. Пишет out/<key>.js и out/<key>.glb. Возвращает размеры."""
    key = key or mesh.name
    d = lib.model_dict(mesh, scale, extra)
    js = os.path.join(lib.OUT, key + '.js')
    n = lib.write_js(js, key, d, textures)
    rec = dict(key=key, file=key + '.js', kind=kind, tris=d['tris'], verts=d['nv'], js=n,
               tex={k: [os.path.getsize(v)] + list(mesh.tex_sizes[k]) for k, v in textures.items()}, title=mesh.meta.get('title', key))
    if gltf:
        bl.reset()
        bl.add_mesh(mesh, dict(textures, **(more_tex or {})), look='lit')
        rec['glb'] = bl.export_gltf(os.path.join(lib.OUT, key + '.glb'))
    INDEX[:] = [r for r in INDEX if r['key'] != key] + [rec]
    return rec


def texture(key, path, meta=None, kind='texture'):
    """Отдельная текстура (лист спрайтов) в виде JS: window.BL3D[key] = {tex: {main: data:...}, ...meta}."""
    d = dict(v=1, name=key)
    d.update(meta or {})
    n = lib.write_js(os.path.join(lib.OUT, key + '.js'), key, d, {'main': path})
    rec = dict(key=key, file=key + '.js', kind=kind, js=n, png=os.path.getsize(path), title=(meta or {}).get('title', key))
    INDEX[:] = [r for r in INDEX if r['key'] != key] + [rec]
    return rec


def write_index():
    """out/index.js: список всего, что лежит в out (его читает просмотрщик), и out/index.json для отчёта."""
    path = os.path.join(lib.OUT, 'index.json')
    old = []
    if os.path.exists(path):
        try:
            old = json.load(open(path, encoding='utf-8'))
        except Exception:
            old = []
    keys = [r['key'] for r in INDEX]
    allr = [r for r in old if r['key'] not in keys and os.path.exists(os.path.join(lib.OUT, r['file']))] + INDEX
    json.dump(allr, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    with open(os.path.join(lib.OUT, 'index.js'), 'w', encoding='utf-8') as f:
        f.write('window.BL3D_INDEX=' + json.dumps(allr, ensure_ascii=False, separators=(',', ':')) + ';\n')
    return allr
