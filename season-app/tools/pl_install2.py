#!/usr/bin/env python3
"""Раскладка графики PixelLab, нарисованной 19.12.2026 днём (восемь пакетов art/pixellab-*-19dec), в assets/.
Прежние файлы с теми же именами один раз копируются в art/assets-do-pixellab-19dec-den/ (не перезаписываются).
В assets/ идёт только то, что игра показывает:
- матч в 8 сторон: без отдельных стоек (стойка = первый кадр катания), вратарь только лицом (s, se, sw) в трёх цветах головы;
  файл, точь-в-точь равный уже стоящему в игре (стороны e и w), не копируется: имя пишется в assets/pl2_alias.json;
- 3 на 3: атласы 8 сторон и ленты 19 поз лицом (отдельные кадры поз не нужны);
- буллиты: бросающий левого хвата duel_shooter_l_*; лёд duel_rink из пакета двора (ворота 96..224, как в коде);
- в запасе остаются: судья ref_*, клюшка it_stick_big, Батя и Король из assets-na-vybor и список SKIP ниже.
Запуск: python3 tools/pl_install2.py"""
import os, shutil, glob, json, hashlib, re
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = here + '/assets/'; B = here + '/art/assets-do-pixellab-19dec-den/'; os.makedirs(B, exist_ok=True)
P = lambda s: here + '/art/pixellab-%s-19dec/assets/' % s
new = rep = same = 0; alias = {}
md = {}
for f in glob.glob(A + '*.png'): md.setdefault(hashlib.md5(open(f, 'rb').read()).hexdigest(), os.path.basename(f))
# в запасе (в игре для них нет места или кода): раздевалка Академии (пролог анимированный, его не трогали), афиша и баул отдельными предметами,
# одиночные кадры мальчика 51 на 54 (мальчик идёт лентами 8 сторон), запасные позы ведущего, разбитое окно без соседа, части слоя плей-офф (стоит po_over целиком)
SKIP = set('bg_academy it_poster it_baul ice_k_stand ice_k_pl ice_k_pr ice_k_windup ice_k_shot ice_k_up ice_k_squat ice_k_pass ch_grandfather_host_shrug ch_grandfather_host_fists ch_grandfather_host_fist ch_grandfather_host_side rk_win_broken po_truss po_flags po_banners'.split())
def put(f, dedupe=False):
    global new, rep, same
    if os.path.basename(f)[:-4] in SKIP: return
    n = os.path.basename(f); h = hashlib.md5(open(f, 'rb').read()).hexdigest()
    if dedupe and h in md and md[h] != n and not os.path.exists(A + n): alias[n[:-4]] = md[h][:-4]; same += 1; return
    if os.path.exists(A + n):
        if open(A + n, 'rb').read() == open(f, 'rb').read(): return
        if not os.path.exists(B + n): shutil.copy2(A + n, B + n)
        rep += 1
    else: new += 1
    shutil.copy2(f, A + n); md.setdefault(h, n)
def g(s, pat): return sorted(glob.glob(P(s) + pat))
for f in g('razdevalki', '*.png') + g('areny', '*.png'):
    if os.path.basename(f) == 'duel_rink.png': continue
    put(f)
for f in g('dvor-3na3', 'duel_shooter_l_*.png') + g('dvor-3na3', 'duel_rink.png') + g('dvor-3na3', 'r3_boot.png') + g('dvor-3na3', 'r3_fan*.png') + g('dvor-3na3', 'yard_rink*.png') + g('dvor-3na3', 'rk_*.png'):
    if f.endswith('_strip.png'): continue
    put(f)
for f in g('3na3-8storon', 'r3_*_8dir.png') + g('3na3-8storon', 'r3_*_strip.png'): put(f)
for f in g('match-8storon', '*.png'):
    n = os.path.basename(f)
    if '_stand_' in n and not n.startswith('goalie_'): continue
    if n.startswith('goalie_') and (n.startswith('goalie_base_') or not re.search(r'_(s|se|sw)\.png$', n)): continue
    put(f, dedupe=True)
for f in g('dvor-zhiteli-melochi', '*.png'):
    n = os.path.basename(f)
    if n.startswith('ref_') or n == 'it_stick_big.png': continue
    put(f)
for f in g('kviz-mesta-ded', '*.png'): put(f)
for n in ('ice_hero_lacrosse_l.png', 'ice_hero_lacrosse_l.kryuk.json', 'ice_d_spin_def.png'):
    f = P('finty') + n
    if n.endswith('.json'):
        if os.path.exists(A + n) and open(A + n, 'rb').read() != open(f, 'rb').read() and not os.path.exists(B + n): shutil.copy2(A + n, B + n)
        shutil.copy2(f, A + n)
    else: put(f)
old = {}
if os.path.exists(A + 'pl2_alias.json'): old = json.load(open(A + 'pl2_alias.json'))
old.update(alias); json.dump(old, open(A + 'pl2_alias.json', 'w'), ensure_ascii=False, sort_keys=True, indent=0)
print('под замену', rep, 'новых', new, 'равных уже стоящим (имя в pl2_alias.json)', len(old), 'в запасе прежних', len(os.listdir(B)))
