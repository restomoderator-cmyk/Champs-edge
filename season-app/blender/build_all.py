# -*- coding: utf-8 -*-
"""Вся графика из Blender одной командой.

    python build_all.py                 всё: модели, зрители, кадры глазами игрока, образцы фонов, лист
    python build_all.py arenas          только арены (маленькая, средняя, большая), ворота, лёд для просмотра
    python build_all.py arenas ded medved gosti_a gosti_b gosti_a_k3     любые арены из набора
    python build_all.py yard | hands | people | pov | fony | sheet       отдельные шаги

Нужен Python с модулем bpy (pip install bpy). Лист с подписями собирает обычный python3 с Pillow.
Промежуточные файлы идут в папку BL_WORK (по умолчанию blender/_work), результат в blender/out/."""
import os, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)


def main(argv):
    steps = ['arenas', 'yard', 'hands', 'people', 'pov', 'fony', 'sheet']
    todo = [a for a in argv if a in steps] or steps
    extra = [a for a in argv if a not in steps]
    t0 = time.time()
    import lib
    os.makedirs(lib.WORK, exist_ok=True)
    if 'arenas' in todo:
        import make_arenas
        make_arenas.run(extra or None)
    if 'yard' in todo:
        import make_yard
        make_yard.run()
    if 'hands' in todo:
        import make_hands
        make_hands.run()
    if 'people' in todo:
        import make_people
        make_people.run()
    if 'pov' in todo:
        import make_pov
        make_pov.run()
    if 'fony' in todo:
        import backdrops
        backdrops.run()
    if 'sheet' in todo:
        py = os.environ.get('SHEET_PYTHON', 'python3')
        r = subprocess.run([py, os.path.join(HERE, 'sheet.py')])
        if r.returncode:
            print('лист не собран: нужен python3 с Pillow (pip install pillow), затем python3 sheet.py')
    import json
    idx = json.load(open(os.path.join(lib.OUT, 'index.json'), encoding='utf-8'))
    tot = sum(r['js'] for r in idx if r['kind'] != 'viewer-only')
    print('\nготово за %.0f с. Файлов для игры: %d, вместе %d байт (%.0f КБ)' % (time.time() - t0, len(idx), tot, tot / 1024))
    for r in idx:
        print('  %-16s %-8s %7d байт%s' % (r['key'], r['kind'], r['js'], ('  треугольников %d' % r['tris']) if 'tris' in r else ''))


if __name__ == '__main__':
    main(sys.argv[1:])
