# -*- coding: utf-8 -*-
"""Живая арена (31 декабря 2026): любая из семи арен игры для нырка камеры в двух наборах. Рецепт сделан на «Звезде Столицы», остальные шесть строятся по нему
из своих пресетов arena.PRESETS; чем они отличаются в деталях, записано в vse_areny.py.

  v    гладкие текстуры, свет от 36 ламп запечён в Blender (Cycles) в цвет вершин, отдельная карта света для льда
  pix  пиксельные текстуры варианта Б пробы качества, свет ступеньками, как у остальных арен

Модель у наборов одна и та же (детали пробы качества плюс верх кадра: кабина комментаторов, растяжки, флаги под крышей).
Пишет в blender/out: arena_<имя>_v.js и arena_<имя>_pix.js; для zvezda ещё goal_zv.js и goal_zv_pix.js (ворота общие). Модели игры arena_<имя>.js не трогает.
Запуск: python3 model.py [shkola ded medved stal zvezda gosti_a gosti_b]   (без имён: zvezda; pip install bpy pillow; 1-2 минуты на арену на 4 ядрах). Повторный запуск набора pix даёт те же байты; набор v считает свет заново (шум Cycles)."""
import base64, io, json, math, os, pickle, sys
HERE = os.path.dirname(os.path.abspath(__file__))
BLDIR = os.path.dirname(HERE)
os.environ.setdefault('BL_WORK', os.path.join(HERE, '_work'))
os.environ.setdefault('BL_OUT', os.path.join(HERE, '_out'))          # проба качества пишет свои побочные файлы сюда, не в blender/out
sys.path.insert(0, os.path.join(BLDIR, 'proba-kachestva')); sys.path.insert(0, BLDIR)
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from common import *            # lib, bl, scene, arena, crowd, NAME, WORK
import common, crowd, pix, details, smooth, gladkie, vse_areny, svet
import bpy

GAME_OUT = os.environ.get('ZV_OUT') or os.path.join(BLDIR, 'out')
SAMPLES = int(os.environ.get('ZV_SAMPLES', '192'))
LMAX = 2.0                      # свет в карте хранится как корень из доли от LMAX (тёмное без ступенек)
ICE_LM = (160, 410)             # карта света льда: точка на 2 единицы площадки


# ---------------------------------------------------------------- верх кадра: новые детали (общие для обоих наборов)
def verh_textures(p):
    """Гладкие рисунки новых деталей. Без надписей и настоящих знаков: только цвета клуба, звезда и полосы."""
    C = gladkie.C
    c1, c2, c3 = [lib.hexc(c) for c in p['club']]
    W, INK, Y = '#ffffff', '#181425', '#fee761'
    out = {}
    for k, (a, b) in enumerate(((c1, c3), (c3, c1))):                 # растяжка: длинное полотно под фермой
        t = C(64, 16, 4, a)
        t.box(0, 0, 64, 1.4, Y); t.box(0, 14.8, 64, 1.2, gladkie.mix(a, INK, 0.35))
        t.star(32, 8, 5.2, b)
        for sx in (-1, 1):
            for i in range(3):
                x = 32 + sx * (12 + i * 6)
                t.poly([(x, 4), (x + sx * 3, 8), (x, 12), (x + sx * 2, 12), (x + sx * 5, 8), (x + sx * 2, 4)], b)
        t.box(2, 3.4, 5, 9.2, b, r=0.6); t.box(57, 3.4, 5, 9.2, b, r=0.6); t.box(3, 4.4, 3, 7.2, a, r=0.4); t.box(58, 4.4, 3, 7.2, a, r=0.4)
        arr = np.array(t.im).astype(float); xs = np.linspace(0, 1, arr.shape[1])[None, :]
        fold = 0.9 + 0.1 * np.cos(xs * math.pi * 9) + 0.04 * np.cos(xs * math.pi * 23 + 1)
        arr[:, :, :3] = np.clip(arr[:, :, :3] * fold[:, :, None], 0, 255); t.im = Image.fromarray(arr.astype(np.uint8), 'RGBA')
        out['stretch%d' % k] = t
    fl = [(c1, c3, 'star'), (c3, c1, 'half'), (c2, Y, 'diag'), ('#262b44', c3, 'star')]
    for k, (a, b, kind) in enumerate(fl):                               # флаги под крышей
        t = C(16, 12, 6, a)
        if kind == 'star':
            t.star(8, 6, 3.6, b)
        elif kind == 'half':
            t.box(0, 6, 16, 6, b); t.star(8, 6, 3.0, c2)
        else:
            t.poly([(0, 12), (5, 12), (16, 0), (11, 0)], b)
        arr = np.array(t.im).astype(float); xs = np.linspace(0, 1, arr.shape[1])[None, :]
        arr[:, :, :3] = np.clip(arr[:, :, :3] * (0.9 + 0.1 * np.cos(xs * math.pi * 4))[:, :, None], 0, 255); t.im = Image.fromarray(arr.astype(np.uint8), 'RGBA')
        out['flag%d' % k] = t
    t = C(64, 16, 6, '#14121f')                                         # кабина комментаторов: тёплое окно, три силуэта в наушниках, микрофоны, красная лампа эфира
    t.grad(0, 0, 64, 2, gladkie.mix(c1, W, 0.2), c1); t.box(0, 14, 64, 2, '#0b0a14')
    t.box(2.4, 3.4, 59.2, 9.6, '#3a4466', r=0.8); t.grad(3, 4, 58, 8.4, '#ffe9a0', '#d98a3a', r=0.5)
    for hx in (14, 30, 46):
        t.oval(hx - 1.6, 5.4, 3.2, 3.2, '#2a1c1c'); t.box(hx - 2.6, 8.2, 5.2, 4.2, '#2a1c1c', r=1.4)
        t.box(hx - 2.2, 6.4, 0.7, 1.6, '#0b0a14'); t.box(hx + 1.5, 6.4, 0.7, 1.6, '#0b0a14'); t.line(hx + 2, 8, hx + 4.5, 9.6, '#0b0a14', 0.35); t.oval(hx + 4.1, 9.1, 1, 1, '#0b0a14')
    for x in (21.8, 37.8):
        t.box(x, 4, 0.5, 8.4, '#3a4466')
    t.oval(58.6, 1.8 + 2.6, 1.6, 1.6, '#ff5560')
    out['cabin'] = t
    return {k: v.im.resize((v.im.size[0] // gladkie.SS, v.im.size[1] // gladkie.SS), Image.LANCZOS) for k, v in out.items()}


VERH_PIX = {'stretch0': (128, 32), 'stretch1': (128, 32), 'flag0': (32, 24), 'flag1': (32, 24), 'flag2': (32, 24), 'flag3': (32, 24), 'cabin': (128, 32)}


def pix_of(im, size):
    """Пиксельный вид гладкого рисунка: уменьшение и немного цветов, прозрачность «да или нет»."""
    q = im.resize(size, Image.BOX)
    a = np.array(q)
    rgbq = np.array(Image.fromarray(a[:, :, :3], 'RGB').quantize(12, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB'))
    a[:, :, :3] = rgbq; a[:, :, 3] = np.where(a[:, :, 3] > 127, 255, 0)
    t = Tex(size[0], size[1]); t.a[:, :, :] = a
    return t


def verh(m, A, p):
    """Новые детали под крышей. Места выбраны по кадру от первого лица: дальняя стена над верхним ярусом и фермы."""
    R = A.r
    zh = p.get('zh', {})
    ZR = float(p['roof'])
    x0, y0, x1, y1 = m.meta['hall']
    cx = (arena.RX0 + arena.RX1) / 2
    m.part('extra', 'atlas', 'opaque'); m.part('extra_cut', 'atlas', 'cutout'); m.part('extra_emit', 'atlas', 'emit')
    wy = y0 + 1.5
    # вывески посреди дальней стены уступают место табло
    zs = ZR - 62
    keep = []
    for q in m.parts['extra_emit']['quads']:
        xs = [v[0] for v in q[0]]; ys = [-v[1] for v in q[0]]; zz = [v[2] for v in q[0]]
        if max(ys) < y0 + 4 and min(zz) >= zs - 1 and max(zz) <= zs + 27 and abs(sum(xs) / 4 - cx) < 110:
            continue
        keep.append(q)
    m.parts['extra_emit']['quads'] = keep
    if zh.get('chisto'):                                              # средние вымпелы закрывали бы живое табло на дальней стене
        reg = {k: A.reg[k] for k in ('banner0', 'banner1', 'banner2')}
        m.parts['cutout']['quads'] = [q for q in m.parts['cutout']['quads'] if not (smooth.region_of(reg, q[1]) and -q[0][0][1] < 400 and abs(sum(v[0] for v in q[0]) / 4 - cx) < 40)]
    if not p.get('cube'):
        return verh_small(m, A, p)
    # табло на дальней стене: рама; экран рисует игра (счёт и время матча)
    m.box('extra', cx - 56, cx + 56, wy, wy + 4, ZR - 66, ZR - 8, R('cubebody'), faces='xXYZz', sh=0.9)
    m.wall('extra_emit', (cx - 52, wy + 4.2), (cx + 52, wy + 4.2), ZR - 63, ZR - 11, R('screen'), (0, 1))
    m.anchors['wallboard'] = [cx, round(wy + 4.5, 1), ZR - 37, 52.0, 52.0]
    if zh.get('poyas'):
        poyas_board(m, A, p)
    # кабины комментаторов и прессы: навесные, по сторонам от табло
    for sx, u in ((-1, 0), (1, 1)) if zh.get('cabins', True) and not zh.get('poyas') else ():
        xa, xb = cx + sx * 70, cx + sx * 178
        xa, xb = min(xa, xb), max(xa, xb)
        m.box('extra', xa, xb, wy, wy + 13, ZR - 58, ZR - 30, R('cubebody'), faces='xXZz', sh=0.8)
        rc = R('cabin'); uv = (rc[0], rc[1], rc[2], rc[3]) if sx < 0 else [(rc[0] + rc[2], rc[1]), (rc[0], rc[1]), (rc[0], rc[1] + rc[3]), (rc[0] + rc[2], rc[1] + rc[3])]
        m.wall('extra_emit', (xa, wy + 13.2), (xb, wy + 13.2), ZR - 58, ZR - 30, uv, (0, 1))
    stretches(m, A, p)
    if zh.get('flags', True):
        garland_flags(m, A, p)
    return m


def stretches(m, A, p, far=False):
    R, ZR, cx = A.r, float(p['roof']), (arena.RX0 + arena.RX1) / 2
    x0, y0, x1, y1 = m.meta['hall']
    # растяжки под фермами: два ряда, лицом к игроку
    ny = m.meta['trusses']
    q = 0
    for j in range(ny):
        yy = y0 + (j + 0.5) * (y1 - y0) / ny
        if not (-150 < yy < 620):
            continue
        for sx in (-1, 1):
            xa = cx + sx * 150
            m.wall('extra_cut', (xa - 46, yy - 15), (xa + 46, yy - 15), ZR - 48, ZR - 25, R('stretch%d' % (q % 2)), (0, 1), flat=0.9); q += 1
        if far:
            break


def garland_flags(m, A, p):
    R, ZR, cx = A.r, float(p['roof']), (arena.RX0 + arena.RX1) / 2
    x0, y0, x1, y1 = m.meta['hall']
    # флаги под крышей: гирлянда поперёк зала у дальнего торца
    yy = y0 + 86
    n = 10
    for i in range(n):
        xa = cx - 200 + i * 400 / (n - 1)
        if abs(xa - cx) < 64:
            continue                                              # над воротами висят вымпелы, флаги их не закрывают
        m.wall('extra_cut', (xa - 13, yy), (xa + 13, yy), ZR - 54, ZR - 34, R('flag%d' % (i % 4)), (0, 1), flat=0.92)
        m.beam('extra', (xa - 13, yy, ZR - 34), (xa - 13, yy, ZR - 20), 0.4, R('post'), flat=0.6)


def verh_small(m, A, p):
    """Арены без куба: живой экран встаёт на прежнее настенное табло, по сторонам две небольшие вывески. Кабин и ряда флагов нет."""
    R, zh, ZR = A.r, p.get('zh', {}), float(p['roof'])
    cb = m.anchors.pop('cube')
    m.anchors['wallboard'] = [cb[0], round(cb[1] + 0.3, 1), cb[2], cb[3], cb[4]]
    wy = m.meta['hall'][1] + 1.5
    if zh.get('mini'):
        off, hw, lo, hi = zh['mini']
        for k, sx in enumerate((-1, 1)):
            x = cb[0] + sx * off
            m.box('extra', x - hw - 2, x + hw + 2, wy, wy + 3, ZR - lo - 2, ZR - hi + 2, R('cubebody'), faces='xXYZz', sh=0.9)
            m.wall('extra_emit', (x - hw, wy + 3.2), (x + hw, wy + 3.2), ZR - lo, ZR - hi, R('sign%d' % (1 if k == 0 else 0)), (0, 1))
    if zh.get('bok'):                                                 # по две вывески на длинных стенах, в простенках между окнами
        x0, y0, x1, y1 = m.meta['hall']
        for x, s in ((x0 + 1.5, 1), (x1 - 1.5, -1)):
            for k, yy in enumerate(zh['bok']):
                m.wall('extra_emit', (x, yy - 30), (x, yy + 30), ZR - 46, ZR - 26, R('sign%d' % (1 if k % 2 == 0 else 0)), (s, 0))
    if zh.get('stretch'):
        stretches(m, A, p, zh['stretch'] == 'far')
    return m


def poyas_board(m, A, p):
    """Дальняя стена закрыта третьим ярусом: табло и кабины комментаторов стоят на поясе под ним, как экран на балконе."""
    R, cx = A.r, (arena.RX0 + arena.RX1) / 2
    for part in ('extra', 'extra_emit'):                              # рама и экран, поставленные на стену, убираются
        n = 5 if part == 'extra' else 1
        m.parts[part]['quads'] = m.parts[part]['quads'][:-n]
    d, z = p['d0'], 16.0
    for t in p['tiers'][:-1]:
        d += t['rows'] * t['tread'] + 2; z += t['rows'] * t['rise'] + 42
    d -= 2; z -= 42
    wy = arena.RY0 - arena.BT - d
    m.box('extra', cx - 43, cx + 43, wy, wy + 4, z - 1, z + 43, R('cubebody'), faces='xXYZz', sh=0.9)
    m.wall('extra_emit', (cx - 40, wy + 4.2), (cx + 40, wy + 4.2), z + 1, z + 41, R('screen'), (0, 1))
    m.anchors['wallboard'] = [cx, round(wy + 4.5, 1), z + 21, 40.0, 40.0]
    for sx in (-1, 1):
        xa, xb = sorted((cx + sx * 52, cx + sx * 142))
        m.box('extra', xa, xb, wy, wy + 4, z + 6, z + 32, R('cubebody'), faces='xXZz', sh=0.8)
        rc = R('cabin'); uv = (rc[0], rc[1], rc[2], rc[3]) if sx < 0 else [(rc[0] + rc[2], rc[1]), (rc[0], rc[1]), (rc[0], rc[1] + rc[3]), (rc[0] + rc[2], rc[1] + rc[3])]
        m.wall('extra_emit', (xa, wy + 4.2), (xb, wy + 4.2), z + 6, z + 32, uv, (0, 1))


def seats(m, n_home=84, n_away=22):
    """Места на трибунах для вспышек телефонов, флагов и шарфов: случайные точки на рядах зрителей (свои числа, со счётчиком)."""
    rnd = lib.Rnd(3107)
    res = {}
    for part, n in (('crowd_home', n_home), ('crowd_away', n_away)):
        qs = m.parts[part]['quads']
        ar = [np.linalg.norm(np.cross(q[0][1] - q[0][0], q[0][3] - q[0][0])) for q in qs]
        tot = sum(ar)
        pts = []
        if not qs:                                                    # сектора гостей на этой арене нет
            n = 0
        for _ in range(n):
            r = rnd.u() * tot
            for q, a in zip(qs, ar):
                r -= a
                if r <= 0:
                    break
            P = q[0]; u, v = rnd.u(), 0.15 + 0.7 * rnd.u()
            pt = P[0] + (P[1] - P[0]) * u + (P[3] - P[0]) * v
            nn = np.array(q[2]); nn = nn / (np.linalg.norm(nn) or 1)
            pt = pt + nn * 1.5
            pts.append([round(float(pt[0]), 1), round(float(-pt[1]), 1), round(float(pt[2]), 1)])
        res[part] = pts
    return res


# ---------------------------------------------------------------- сборка модели
def build_model(NAME='zvezda'):
    star = NAME == 'zvezda'
    common.NAME = NAME; common.fan_cards.c = None
    pix.EMBLEM = gladkie.EMBLEM = 'star' if star else 'square'
    p = vse_areny.dress(NAME, arena.PRESETS[NAME])
    pix.paint.orig = orig = arena.paint_atlas
    arena.paint_atlas = pix.paint
    try:
        m, A, cp = arena.build(NAME, p)
    finally:
        arena.paint_atlas = orig
    if not star:
        vse_areny.split(m, A.reg)
    details.add(m, A, p)
    vt = verh_textures(p)
    for k in sorted(vt):
        A.add(k, pix_of(vt[k], VERH_PIX[k]))
    for k, (im, size) in sorted(vse_areny.extra_textures(NAME, p).items()):     # детали отдельных арен (шведская стенка школьного катка)
        A.add(k, pix_of(im, size)); vt[k] = im
    verh(m, A, p)
    vse_areny.extra_geo(m, A, p)
    hh = 64
    while hh < A.used():
        hh *= 2
    work = os.path.join(WORK, 'zv' if star else NAME); os.makedirs(work, exist_ok=True)
    atlas = os.path.join(work, 'atlas_%s_pix.png' % NAME)
    A.crop(0, 0, A.w, hh).save(atlas)
    m.tex_sizes['atlas'] = (A.w, hh)
    reg = {k: tuple(v) for k, v in A.reg.items()}
    cpath = os.path.join(work, 'crowd_%s.png' % NAME)
    m.meta['crowd'] = crowd.make(cpath, cp['club'], cp['away'], cp['seat'], cp['fill'], cp['seed'], cp['bench'], cp['away_fill'])
    m.meta['reg'] = [list(q) for q in A.reg.values()]
    st = seats(m, p['zh'].get('nh', 84))
    if not star:
        m.meta['sq'] = 1                                              # знак клуба на табло: квадрат, а не звезда
    if p['style'] == 'school':
        m.meta['shl'] = [1.34, 1.3, 1.26]                             # пиксельный набор: стены и крыша светлее, как слой делает для Школы и катка Деда
    m.anchors['seats'] = st['crowd_home']; m.anchors['seatsA'] = st['crowd_away']
    g, GT = arena.build_goal()
    ext, flat, mats = vse_areny.textures(NAME, p, os.path.join(work, 'v'))
    if p['zh'].get('doski'):                                          # каток Деда: дощатые борта, стены и гирлянда лампочек и в пиксельном листе
        for k in ('board0', 'board1', 'board2', 'board3', 'wall', 'window', 'garland'):
            x, y, w, h = A.reg[k]
            A.a[y:y + h, x:x + w] = pix_of(Image.open(ext[k]).convert('RGBA'), (w, h)).a
        A.crop(0, 0, A.w, hh).save(atlas)
    return dict(ext=ext, flat=flat, mats=mats, lampcol={'shkola': '#eef4ff', 'medved': '#ffe3bd', 'ded': '#ffd9a6'}.get(NAME, '#fff3e2'), mesh=m, atlas=atlas, crowd=cpath, goal=g, goal_tex=pix.goal_texture(os.path.join(work, 'goal_pix.png')), ice=scene.ice_texture(os.path.join(work, 'ice.png')),
                name=NAME, reg=reg, atlas_h=hh, preset=p, vt=vt, work=work)


def recolor_parts(a):
    """Чужая арена: листы, разложенные на основу и доли цветов клуба. Возвращает {'pix': (основа, доли), 'v': (основа, доли)}."""
    P4, V4 = [], []
    vq = {k: pix_of(im, VERH_PIX[k]).a for k, im in a['vt'].items()}                     # разбивка на немногие цвета берётся у готового листа, чтобы доли её повторили
    for n, club in enumerate(vse_areny.BASIS):
        p = dict(a['preset'], club=club)
        A = pix.paint(p); vt = verh_textures(p)
        for k in sorted(vt):
            q = np.asarray(vt[k].resize(VERH_PIX[k], Image.BOX)).astype(float); ref = vq[k]
            code = (ref[:, :, 0].astype(int) << 16) | (ref[:, :, 1].astype(int) << 8) | ref[:, :, 2]; t = Tex(*VERH_PIX[k])
            for c in np.unique(code):
                s = (code == c) & (ref[:, :, 3] > 0)
                if s.any():
                    t.a[s, :3] = np.round(q[s][:, :3].mean(0))
            t.a[:, :, 3] = ref[:, :, 3]
            A.add(k, t)
        assert {k: tuple(v) for k, v in A.reg.items()} == a['reg']
        path = os.path.join(a['work'], 'osnova%d.png' % n); A.crop(0, 0, A.w, a['atlas_h']).save(path)
        P4.append(Image.open(path).convert('RGBA'))
        im, pos = v_atlas(dict(a, preset=p, vt=vt, atlas=path, work=os.path.join(a['work'], 'osnova%d' % n)))
        V4.append(im)
    return {'pix': vse_areny.weights(P4), 'v': vse_areny.weights(V4)}


# ---------------------------------------------------------------- свет: запекание в Blender
def bake_light(a):
    """Сцена варианта В (материалы и 36 ламп из smooth.py). Свет запекается в карту освещения (svet.py), у льда карта своя.
    Возвращает (карта H x W x 3, {(часть, грань): (x, y, w, h)}, карта света льда)."""
    m, reg = a['mesh'], a['reg']
    px, rects, H, scale = svet.bake(a, SAMPLES)
    print('карта света: %d x %d, островков %d, грубее в %.2f раза' % (svet.W, H, len(rects), scale))
    sc = bpy.context.scene
    # лёд: свет и тени от бортов, стекла, ворот и ферм запекаются в картинку
    ice = sc.objects['v_ice']
    nt = ice.data.materials[0].node_tree
    img = bpy.data.images.new('ice_lm', ICE_LM[0], ICE_LM[1], alpha=False, float_buffer=True)
    nd = nt.nodes.new('ShaderNodeTexImage'); nd.image = img; nt.nodes.active = nd
    bpy.ops.object.select_all(action='DESELECT'); ice.select_set(True); bpy.context.view_layer.objects.active = ice
    sc.cycles.samples = SAMPLES * 4
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='IMAGE_TEXTURES')
    return px, rects, np.array(img.pixels[:], np.float32).reshape(ICE_LM[1], ICE_LM[0], 4)[::-1, :, :3]


TONE_G = float(os.environ.get('ZV_GAMMA', '0.62'))


def tone(L, ref):
    """Свет сцены -> множитель цвета текстуры. Опорная яркость (борт под лампами) даёт 1; тёмное поднято, чтобы верх кадра не проваливался в чёрное."""
    x = np.maximum(L, 0) / ref
    return np.clip(np.power(x, TONE_G), 0, LMAX)


def soft(t):
    """Шум расчёта внутри островка: одиночные яркие точки срезаются по соседям (середина из девяти), потом мягкое сглаживание 3 x 3 (край повторяется, за островок не выходит)."""
    e = np.pad(t, ((1, 1), (1, 1), (0, 0)), mode='edge'); h, w = t.shape[:2]
    med = np.median(np.stack([e[j:j + h, i:i + w] for j in range(3) for i in range(3)]), 0)
    t = np.where(t > med * 1.25 + 1e-4, med, t)
    for ax in (0, 1):
        e = np.concatenate([t.take([0], ax), t, t.take([-1], ax)], ax)
        n = t.shape[ax]
        t = e.take(range(0, n), ax) * 0.25 + e.take(range(1, n + 1), ax) * 0.5 + e.take(range(2, n + 2), ax) * 0.25
    return t


def lightmap(a, px, rects):
    """Карта света для игры: по островкам сглажена, переведена в множитель цвета, поправлена для низких катков. Возвращает (картинка RGB, опорная яркость)."""
    m, reg, NAME = a['mesh'], a['reg'], a['name']
    rn = lambda k: svet.region(m, reg, k[0], m.parts[k[0]]['quads'][k[1]])
    ref = float(np.median([px[y:y + h, x:x + w].mean() for k, (x, y, w, h) in rects.items() if rn(k) in ('board0', 'board1', 'board2', 'board3')]))
    lt = {}
    for k, (x, y, w, h) in rects.items():
        t = soft(px[y:y + h, x:x + w].astype(np.float64))
        lt[k] = tone(np.pad(t, ((1, 1), (1, 1), (0, 0)), mode='edge'), ref)
    lt = vse_areny.lift(NAME, lt, rn)
    for k in lt:                                                      # ткань у самых ламп не выбеливается (иначе белые полотна дают во льду блик, как лампы)
        if rn(k).startswith(('banner', 'stretch', 'flag')):
            lt[k] = np.minimum(lt[k], 0.9)
    out = np.zeros(px.shape, np.float64)
    for k, (x, y, w, h) in rects.items():
        out[y - 1:y + h + 1, x - 1:x + w + 1] = lt[k][:min(h + 2, out.shape[0] - y + 1), :min(w + 2, out.shape[1] - x + 1)]
    im = Image.fromarray(np.uint8(np.round(np.sqrt(np.clip(out / LMAX, 0, 1)) * 255)), 'RGB')
    return im, ref


def pack_lm(r):
    """Место островка в трёх байтах по 7 бит (байты нормали): x 10 бит, y 11 бит. Игра собирает их обратно и прибавляет полточки."""
    if not r:
        return (0, 0, 0)
    x, y = int(r[0] - 0.5), int(r[1] - 0.5)
    assert 0 <= x < 1024 and 0 <= y < 2048
    return (x & 127, (x >> 7) | ((y & 15) << 3), y >> 4)


# ---------------------------------------------------------------- гладкий лист текстур
V_SCALE = {'board0': 2, 'board1': 2, 'board2': 2, 'board3': 2, 'suite': 2, 'fascia': 2, 'ring': 2, 'standfront': 2, 'truss': 2, 'rail': 2, 'stair': 1, 'portal': 1.5,
           'sign0': 2, 'sign1': 2, 'sign2': 2, 'sign3': 2, 'banner0': 2, 'banner1': 2, 'banner2': 2, 'screen': 1, 'lamp': 2, 'pnet': 2,
           'wall': 2, 'window': 2, 'garland': 1.5, 'stretch0': 2, 'stretch1': 2, 'flag0': 2, 'flag1': 2, 'flag2': 2, 'flag3': 2, 'cabin': 2, 'shved': 2}
V_FLAT = {'boardout': '#aeb7c6', 'post': '#c3cad6', 'speaker': '#15151f', 'cubebody': '#1d2135', 'tread': '#3a425a', 'riser': '#2e3549', 'floor': '#272c3f', 'wall': '#2b3352', 'roof': '#161826', 'lampside': '#fff6e0'}
PAD = 8


def c1hex(p):
    return lib.hexc(p['club'][0])


def v_glass(w, h):
    """Стекло: почти прозрачное, светлая кромка сверху, мягкий косой блик."""
    a = np.zeros((h, w, 4), np.float32)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    a[:, :, :3] = (228, 238, 250)
    al = 10 + 30 * np.exp(-((xx - yy * 0.55 - w * 0.42) / (w * 0.09)) ** 2) + 16 * np.exp(-((xx - yy * 0.55 - w * 0.62) / (w * 0.035)) ** 2)
    al += 150 * np.exp(-(yy / 1.6) ** 2) + 26 * np.exp(-((h - 1 - yy) / 2.5) ** 2)
    al += np.where(xx < 2.5, 190, 0) * 1.0
    a[:, :, 3] = np.clip(al, 0, 255)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def v_atlas(a):
    """Гладкий лист: рисунки варианта В пробы, новые детали, остальное увеличено из пиксельного листа. Возвращает картинку и {кусочек: прямоугольник}."""
    p, reg = a['preset'], a['reg']
    vt = gladkie.make(os.path.join(a['work'], 'v'), p)
    vt.update(a['ext'])
    flat = dict(V_FLAT, cap=c1hex(p)); flat.update(a['flat'])
    pixA = Image.open(a['atlas']).convert('RGBA')
    tiles = {}
    for name, (x, y, w, h) in reg.items():
        k = V_SCALE.get(name, 1)
        size = (int(round(w * k)), int(round(h * k)))
        if name == 'glow':
            im = Image.new('RGBA', (8, 8), (0, 0, 0, 0))
        elif name in ('glass', 'glass_end'):
            im = v_glass(w, h)
        elif name in a['vt']:
            im = a['vt'][name].resize(size, Image.LANCZOS)
        elif name in vt:
            im = Image.open(vt[name]).convert('RGBA').resize(size, Image.LANCZOS)
        elif name in flat:
            im = Image.new('RGBA', (8, 8), gladkie.rgb(flat[name]))
        else:
            src = pixA.crop((x, y, x + w, y + h))
            im = src.resize((w * 2, h * 2), Image.BICUBIC).filter(ImageFilter.GaussianBlur(0.7)).resize((w, h), Image.LANCZOS) if min(w, h) > 8 else src
        tiles[name] = im
    # раскладка полками, зазор PAD с каждой стороны закрашен краем кусочка: гладкая фильтрация и уменьшенные копии не подмешивают соседа
    W = 1024
    order = sorted(tiles, key=lambda n: (-tiles[n].size[1], n))
    pos, cxp, cyp, rowh = {}, PAD, PAD, 0
    for n in order:
        w, h = tiles[n].size
        if cxp + w + PAD > W:
            cxp, cyp, rowh = PAD, cyp + rowh + 2 * PAD, 0
        pos[n] = (cxp, cyp, w, h); cxp += w + 2 * PAD; rowh = max(rowh, h)
    H = 64
    while H < cyp + rowh + PAD:
        H *= 2
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for n, (x, y, w, h) in pos.items():
        t = np.array(tiles[n])
        e = np.pad(t, ((PAD, PAD), (PAD, PAD), (0, 0)), mode='edge')
        out.paste(Image.fromarray(e, 'RGBA'), (x - PAD, y - PAD))
    return out, pos


def remap(m, reg, pos, size_old, size_new):
    """UV граней из пиксельного листа в гладкий: тот же кусочек, та же доля внутри него."""
    uvn = {}
    for pname in m.order:
        if m.parts[pname]['tex'] != 'atlas':
            continue
        for qi, q in enumerate(m.parts[pname]['quads']):
            rn = smooth.region_of(reg, q[1])
            assert rn, (pname, qi, q[1])
            x, y, w, h = reg[rn]; X, Y, Wd, Hd = pos[rn]
            uvn[(pname, qi)] = (rn, [((u - x) / w * Wd + X, (v - y) / h * Hd + Y) for (u, v) in q[1]])
    return uvn


# ---------------------------------------------------------------- выгрузка в формат игры
def arrays(m, tex_sizes, uvn=None, light=None, drop=None):
    """Как lib.Mesh.arrays, но у грани своё место на карте света. light: {(часть, грань): (x, y, w, h)}; тогда в байты нормали кладётся место угла на карте (pack_lm)."""
    pos, nrm, uvs, shd, idx, parts = [], [], [], [], [], []
    seen = {}
    for name in m.order:
        p = m.parts[name]
        tw, th = tex_sizes[p['tex']]
        i0 = len(idx)
        for qi, (P, uv, n, sh, tri) in enumerate(p['quads']):
            if uvn is not None and p['tex'] == 'atlas':
                rn, uv = uvn[(name, qi)]
                if drop and rn in drop:
                    continue
            ids = []
            for k in range(4):
                if light is not None:
                    r = light.get((name, qi))
                    nv, s = pack_lm(svet.corners(r)[k] if r else None), 1.0
                else:
                    nv, s = (round(n[0], 2), round(-n[1], 2), round(n[2], 2)), sh
                key = (round(P[k][0], 3), round(P[k][1], 3), round(P[k][2], 3), round(uv[k][0], 3), round(uv[k][1], 3), round(s, 3), nv, p['tex'])
                j = seen.get(key)
                if j is None:
                    j = seen[key] = len(pos)
                    pos.append((P[k][0], -P[k][1], P[k][2])); nrm.append(nv); uvs.append((uv[k][0] / tw, uv[k][1] / th)); shd.append(s)
                ids.append(j)
            idx += [ids[0], ids[1], ids[2]]
            if not tri:
                idx += [ids[0], ids[2], ids[3]]
        parts.append(dict(n=name, tex=p['tex'], mode=p['mode'], i0=i0, ic=len(idx) - i0))
    return np.array(pos, np.float64).reshape(-1, 3), np.array(nrm, np.float64).reshape(-1, 3), np.array(uvs, np.float64).reshape(-1, 2), np.array(shd, np.float64), np.array(idx, np.int64), parts


def pack(pos, nrm, uvs, shd, scale, raw_nrm):
    buf = np.zeros(len(pos), dtype=[('p', '<i2', 3), ('n', 'i1', 3), ('s', 'u1'), ('t', '<i2', 2)])
    q = np.round(pos / scale); assert np.abs(q).max() < 32767
    buf['p'] = q.astype(np.int16)
    buf['n'] = nrm.astype(np.int8) if raw_nrm else np.clip(np.round(nrm * 127), -127, 127).astype(np.int8)
    buf['s'] = np.clip(np.round(shd * 255), 0, 255).astype(np.uint8)
    t = np.round(uvs * lib.UVK); assert np.abs(t).max() < 32767
    buf['t'] = t.astype(np.int16)
    return buf.tobytes()


def data_url(im, kind='png', quality=88):
    b = io.BytesIO()
    if kind == 'png':
        im.save(b, 'PNG', optimize=True)
    else:
        (im if im.mode == 'L' else im.convert('RGB')).save(b, 'JPEG', quality=quality, optimize=True)
    return 'data:image/%s;base64,' % ('png' if kind == 'png' else 'jpeg') + base64.b64encode(b.getvalue()).decode(), len(b.getvalue())


def write(key, m, arr, tex, extra_meta, raw_nrm, scale=0.125):
    pos, nrm, uvs, shd, idx, parts = arr
    assert len(pos) < 65536
    meta = dict(m.meta); meta.update(extra_meta)
    d = dict(v=1, name=m.name, scale=scale, uvScale=1 / lib.UVK, stride=lib.STRIDE, nv=int(len(pos)), ni=int(len(idx)), tris=int(len(idx) // 3),
             layout='pos:i16x3@0 nrm:i8x3@6 shade:u8@9 uv:i16x2@10' if not raw_nrm else 'pos:i16x3@0 lm:i8x3@6 (x = b0 + (b1 & 7) * 128, y = (b1 >> 3) + b2 * 16, центр точки карты света) shade:u8@9 uv:i16x2@10',
             bbox=[lib.r2(pos.min(0)), lib.r2(pos.max(0))], parts=parts, anchors=m.anchors, meta=meta,
             vb=base64.b64encode(pack(pos, nrm, uvs, shd, scale, raw_nrm)).decode(), ib=base64.b64encode(idx.astype('<u2').tobytes()).decode(), tex=tex)
    path = os.path.join(GAME_OUT, key + '.js')
    js = '(window.BL3D=window.BL3D||{})[' + json.dumps(key) + ']=' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(path, 'w', encoding='utf-8').write(js)
    return dict(key=key, tris=d['tris'], verts=d['nv'], js=len(js.encode('utf-8')))


def goal_v(path):
    """Ворота набора v: тот же раскрой листа 64 x 64, вчетверо крупнее: крашеная труба с бликом, сетка шнуром, тень в глубине."""
    k = 4
    im = Image.new('RGBA', (256, 256), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    def grad(x, y, w, h, c0, c1):
        a, b = np.array(gladkie.rgb(c0), float), np.array(gladkie.rgb(c1), float)
        t = np.linspace(0, 1, h)[:, None, None]
        im.paste(Image.fromarray(np.broadcast_to(a + (b - a) * t, (h, w, 4)).astype(np.uint8), 'RGBA'), (x, y))
    grad(0, 0, 32, 32, '#f0666d', '#b3252f'); d.rectangle([13, 0, 17, 31], fill=gladkie.rgb('#ff9aa0'))
    grad(32, 0, 32, 32, '#ffffff', '#cfd6e2'); d.rectangle([64, 0, 95, 31], fill=gladkie.rgb('#2a2a2e'))
    for (x0, bg, ln) in ((0, (238, 243, 250), (176, 205, 235)), (128, (205, 213, 226), (150, 176, 208))):
        t = Image.new('RGBA', (128 * 2, 128 * 2), bg + (255,)); dd = ImageDraw.Draw(t)
        for i in range(-256, 513, 20):
            dd.line([i, 0, i + 256, 256], fill=ln + (255,), width=3); dd.line([i, 256, i + 256, 0], fill=tuple(int(v * 0.92) for v in ln) + (255,), width=3)
        t = t.resize((128, 128), Image.LANCZOS)
        sh = np.linspace(1.0, 0.8, 128)[:, None, None]
        arr = np.array(t).astype(float); arr[:, :, :3] *= sh
        im.paste(Image.fromarray(arr.astype(np.uint8), 'RGBA'), (x0, 64))
    im.save(path)
    return path


def ice_map(ice, big=True):
    """Карта света льда: 1 (в картинке 170) это ровно освещённый лёд; пятна под лампами светлее, у бортов, под воротами и под фермами темнее. Перепады усилены: под 36 лампами свет почти ровный."""
    lum = ice.mean(2)
    g = np.exp(-(np.arange(-5, 6) / 1.7) ** 2 / 2); g /= g.sum()
    for ax in (0, 1):
        lum = np.apply_along_axis(lambda v: np.convolve(np.pad(v, 5, mode='edge'), g, mode='valid'), ax, lum)       # шум расчёта сглажен, цвет не хранится: карта серая
    mid = float(np.percentile(lum[20:-20, 12:-12], 50))
    rel = lum / mid
    c = ICE_CONTRAST if big else min(ICE_CONTRAST, ICE_TOP / max(0.01, float(np.percentile(rel[20:-20, 12:-12], 95)) - 1))     # на низких катках свет неровный сам по себе: светлые пятна не должны выбелить лёд
    k = np.clip(1 + (rel - 1) * c, 0.62, ICE_MAX)
    im = Image.fromarray(np.clip(k * 170, 0, 255).astype(np.uint8), 'L').filter(ImageFilter.GaussianBlur(0.8))
    return im


LQ_Q = 82                       # качество JPEG карты света
ICE_CONTRAST = 1.5              # пятна под лампами и тени у бортов чуть усилены; сильнее нельзя: с камеры сверху пятна выбеливали лёд
ICE_MAX = 1.1
ICE_TOP = 0.17                  # насколько светлее среднего бывает лёд под лампами на остальных аренах


def run(NAME='zvezda'):
    os.makedirs(GAME_OUT, exist_ok=True)
    a = build_model(NAME)
    guest = NAME.startswith('gosti_')
    rc = recolor_parts(a) if guest else None
    m = a['mesh']
    res = []
    crowd_meta = m.meta['crowd']
    # ---- набор pix
    pixim = Image.open(a['atlas'])
    pm = dict(look='pix')
    if guest:
        pixim = rc['pix'][0]; pm['wm'] = data_url(rc['pix'][1])[0]
    url, n = data_url(pixim)
    res.append(dict(write('arena_%s_pix' % NAME, m, arrays(m, m.tex_sizes), {'atlas': url}, pm, False), atlas=n))
    # ---- набор v
    cache = os.path.join(a['work'], 'svet2.pkl')                     # ZV_SVET=1: взять свет прошлого расчёта (правки цветов и поправок без нового запекания)
    if os.environ.get('ZV_SVET') == '1' and os.path.exists(cache):
        px, rects, ice = pickle.load(open(cache, 'rb'))
    else:
        px, rects, ice = bake_light(a); pickle.dump((px, rects, ice), open(cache, 'wb'))
    lqim, ref = lightmap(a, px, rects)
    lqim.save(os.path.join(a['work'], 'lq_%s.png' % NAME))
    url_l, nl = data_url(lqim, 'jpg', LQ_Q)
    vim, pos = v_atlas(a)
    vim.save(os.path.join(a['work'], 'atlas_%s_v.png' % NAME))
    wm = None
    if guest:
        vim = rc['v'][0]; wm = data_url(rc['v'][1].quantize(256, method=Image.MEDIANCUT, dither=Image.NONE))[0]
    q = vim.quantize(256, method=Image.FASTOCTREE, dither=Image.NONE)
    url_q, nq = data_url(q)
    url_f, nf = data_url(vim)
    uvn = remap(m, a['reg'], pos, m.tex_sizes['atlas'], vim.size)
    np.save(os.path.join(a['work'], 'ice_raw.npy'), ice)
    icim = ice_map(ice, NAME == 'zvezda')
    icim.save(os.path.join(a['work'], 'ice_lm.png'))
    url_i, ni = data_url(icim, 'jpg', 90)
    sizes = dict(m.tex_sizes); sizes['atlas'] = vim.size
    full = os.environ.get('ZV_FULLPNG') == '1'
    meta = dict(look='v', lmax=LMAX, reg=[list(v) for v in pos.values()], lm=url_i, lmRect=[0, -28, 320, 820], lref=round(ref, 3), lq=url_l, lqS=list(lqim.size))
    if wm:
        meta['wm'] = wm
    res.append(dict(write('arena_%s_v' % NAME, m, arrays(m, sizes, uvn, {k: (r[0], r[1], r[2], r[3]) for k, r in rects.items()}, drop=('glow',)), {'atlas': url_f if full else url_q}, meta, True), atlas=nf if full else nq, atlas_full=nf, atlas_q=nq, ice_lm=ni, lq=nl))
    # ---- ворота двух наборов: только текстуры (модель ворот общая у всех арен)
    for key, path in (('goal_zv', goal_v(os.path.join(a['work'], 'goal_v.png'))), ('goal_zv_pix', a['goal_tex'])) if NAME == 'zvezda' else ():
        im = Image.open(path)
        u, n = data_url(im if key.endswith('pix') else im.quantize(64, method=Image.FASTOCTREE, dither=Image.NONE))
        d = dict(v=1, name=key, cell=32, tex={'main': u})
        js = '(window.BL3D=window.BL3D||{})[' + json.dumps(key) + ']=' + json.dumps(d, separators=(',', ':')) + ';\n'
        open(os.path.join(GAME_OUT, key + '.js'), 'w').write(js); res.append(dict(key=key, js=len(js)))
    json.dump(res, open(os.path.join(a['work'], 'zamery.json'), 'w'), indent=1)
    for r in res:
        print(r)
    return a, res


if __name__ == '__main__':
    for nm in sys.argv[1:] or ['zvezda']:
        run(nm)
