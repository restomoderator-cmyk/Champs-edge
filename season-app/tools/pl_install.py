#!/usr/bin/env python3
"""Раскладка графики PixelLab (19.12.2026) из art/pixellab-*-19dec в assets/.
Прежние файлы с теми же именами один раз копируются в art/assets-do-pixellab-19dec/ (не перезаписываются).
Ленты анимаций игроков (assets/anim/*.png) кладутся в assets/ без подпапки: сборка вшивает только верхний уровень.
Кадры героя слалома sl_hero_* не кладутся: герой слалома остаётся кодом (кадры в запасе в art/).
Запуск: python3 tools/pl_install.py"""
import os, shutil, glob, json
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = here + '/assets/'; B = here + '/art/assets-do-pixellab-19dec/'; os.makedirs(B, exist_ok=True)
SRC = ['igroki', 'effekty-ui', 'geroi-1', 'geroi-2', 'geroi-3', 'minigry-fony']
new = rep = 0; seen = {}
def put(f):
    global new, rep
    n = os.path.basename(f)
    if n.startswith('sl_hero_'): return
    if n in seen and seen[n] != f: print('ДВА ИСТОЧНИКА', n, seen[n], f)
    seen[n] = f
    if os.path.exists(A + n):
        if not os.path.exists(B + n): shutil.copy2(A + n, B + n)
        rep += 1
    else: new += 1
    shutil.copy2(f, A + n)
for s in SRC:
    d = here + '/art/pixellab-%s-19dec/' % s
    for f in sorted(glob.glob(d + 'assets/*.png') + glob.glob(d + 'assets/anim/*.png') + glob.glob(d + 'novye/*.png')): put(f)
print('под замену', rep, 'новых', new, 'в запасе прежних', len(os.listdir(B)))
