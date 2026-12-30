# -*- coding: utf-8 -*-
"""Замеры: треугольники и вес в формате игры (window.BL3D[...] с текстурой внутри), как его пишет lib.write_js."""
import glob, json, os
from common import *
import build


def js_size(mesh, key, tex):
    p = os.path.join(WORK, 'zamer_%s.js' % key)
    return lib.write_js(p, key, lib.model_dict(mesh), tex)


def run():
    res = {}
    for kind in ('a', 'b'):
        a = build.assets(kind)
        cm, _ = fan_cards(a)
        r = dict(tris_arena=a['mesh'].tris(), tris_goal=a['goal'].tris(), tris_ice=2, tris_cards=cm.tris())
        r['tris_scene'] = r['tris_arena'] + r['tris_goal'] + r['tris_ice'] + r['tris_cards']
        r['tris_heroes'] = heroes_mesh()[0].tris()
        r['js_arena'] = js_size(a['mesh'], 'arena_' + kind, {'atlas': a['atlas']})
        r['js_goal'] = js_size(a['goal'], 'goal_' + kind, {'atlas': a['goal_tex']})
        r['png_atlas'] = os.path.getsize(a['atlas']); r['png_goal'] = os.path.getsize(a['goal_tex'])
        r['png_crowd'] = os.path.getsize(a['crowd']); r['png_ice'] = os.path.getsize(a['ice'])
        r['game_total'] = r['js_arena'] + r['js_goal']          # зрители и лёд в игре свои, они не меняются
        res[kind] = r
    v = dict(res['b'])
    tex = sorted(glob.glob(os.path.join(WORK, 'v', 'v_*.png')))
    v['png_textures'] = {os.path.basename(t): os.path.getsize(t) for t in tex}
    v['png_textures_total'] = sum(v['png_textures'].values())
    v['png_ice'] = v['png_textures'].get('v_ice.png', 0)
    from PIL import Image
    for tag in ('V-so-svetom', 'V-so-svetom-s-geroyami'):
        f = os.path.join(OUT, tag + '.png')
        if os.path.exists(f):
            im = Image.open(f).convert('RGB')
            j = os.path.join(WORK, tag + '.q85.jpg'); im.save(j, quality=85, optimize=True)
            v['kartinka_' + tag] = dict(png=os.path.getsize(f), jpg85=os.path.getsize(j), base64_jpg=os.path.getsize(j) * 4 // 3)
    res['v'] = v
    kp = os.path.join(OUT, 'kadry.json')
    if os.path.exists(kp):
        res['kadry'] = json.load(open(kp))
    json.dump(res, open(os.path.join(OUT, 'zamery.json'), 'w'), ensure_ascii=False, indent=1)
    for k in ('a', 'b', 'v'):
        print(k, {q: w for q, w in res[k].items() if not isinstance(w, dict)})
    print({k: w for k, w in res['v'].items() if isinstance(w, dict) and k != 'png_textures'})
    return res


if __name__ == '__main__':
    run()
