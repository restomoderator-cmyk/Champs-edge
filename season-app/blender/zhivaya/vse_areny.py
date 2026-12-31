# -*- coding: utf-8 -*-
"""Чем остальные шесть арен отличаются от рецепта «Звезды Столицы»: какие детали ставить, стены и крыша, перекраска чужих арен.
Размер, ярусы, цвета, крыша, заполненность и тип табло берутся из arena.PRESETS и здесь не меняются."""
import math, os
import numpy as np
from PIL import Image
import lib, arena, gladkie, pix, smooth

# portals: входы в нижнем ярусе; mostik: мостики под крышей; lamps2: лишние лампы между прожекторами; signs: вывески на стенах (W, E, N); bokflagi: флаги над боковыми трибунами
# cabins: кабины комментаторов; stretch: растяжки под фермами ('all', 'far' один дальний ряд, ''); flags: гирлянда флагов у дальней стены; poyas: табло и кабины на поясе между ярусами (дальняя стена закрыта трибуной)
# bok: вывески на длинных стенах (место по длине зала); chisto: без двух средних вымпелов у дальних ворот
# mini: две небольшие вывески по сторонам настенного табло: (отступ от середины, полуширина, низ, верх) от крыши; nh, na: сколько мест отобрано для флагов и вспышек
SMALL = dict(portals=(), mostik=False, lamps2=False, signs='', bokflagi=False, cabins=False, stretch='', flags=False)
ZH = {
    'zvezda': {},
    'shkola': dict(SMALL, bok=(270, 458), nh=18),
    'ded': dict(SMALL, bok=(270, 458), nh=22),
    'medved': dict(portals=(('E', 218), ('E', 546), ('W', 218), ('N', 90)), lamps2=False, signs='', cabins=False, stretch='far', flags=False, mini=(112, 44, 62, 36), chisto=True, nh=9),
    'stal': dict(signs='N', chisto=True, bokflagi=False, nh=76),
    'gosti_a': dict(portals=(('E', 218), ('E', 546), ('W', 218), ('N', 100)), chisto=True, nh=80),
    'gosti_b': dict(signs='', flags=False, poyas=True, nh=90),
}
mix = gladkie.mix


def dress(name, p):
    """Пресет с добавками для рецепта. У «Звезды Столицы» пресет остаётся как есть."""
    p = dict(p)
    p['zh'] = ZH[name]
    if name == 'zvezda':
        return p
    if name in ('shkola', 'medved'):
        p['v_lamp'] = '#ffe6b8'                      # тёплые лампы, как в пресете
    if name == 'shkola':
        p['v_truss'] = p['trussc']                   # деревянные фермы
    elif name in ('medved', 'gosti_b'):
        p['v_truss'] = '#7f8aa0'
    return p


def lift(name, lt, region):
    """Поправка запечённого света. Низкие катки: лампы светят только вниз, стены, крыша и люди проваливались в темноту, свет подмешивается ровный (в пресете крыша этих катков тоже светлая).
    Фермы у самых ламп не выбеливаются. Флажки гирлянды на просвет светятся своим цветом. Борта не трогаются: по ним меряется яркость."""
    k0 = {'shkola': 0.42, 'ded': 0.42, 'gosti_b': 0.1}.get(name, 0.05)
    out = {}
    for k, v in lt.items():
        rn = region(k)
        if rn in ('board0', 'board1', 'board2', 'board3', 'cap', 'boardout'):
            out[k] = v
        elif rn == 'crowd' and k0 > 0.4:
            out[k] = 0.6 + v * 0.5
        elif rn == 'garland':
            out[k] = np.maximum(v, 0.95)
        elif rn == 'truss' or rn.startswith(('banner', 'stretch', 'flag')):     # всё, что висит у самых ламп, не выбеливается
            out[k] = np.minimum(k0 + v * (1 - k0), 1.05)
        else:
            out[k] = k0 + v * (1 - k0 * 0.6)
    return out


def split(m, reg, step=128.0):
    """Большие стены и крыша делятся на куски: рисунок стены не растягивается на весь зал, а запечённый свет ложится ровнее."""
    def cut(q, nx, ny, tile):
        P, uv, n, sh, tri = q
        out = []
        f = lambda A, u, v: (np.array(A[0], float) * (1 - u) + np.array(A[1], float) * u) * (1 - v) + (np.array(A[3], float) * (1 - u) + np.array(A[2], float) * u) * v
        for j in range(ny):
            for i in range(nx):
                c = [(i / nx, j / ny), ((i + 1) / nx, j / ny), ((i + 1) / nx, (j + 1) / ny), (i / nx, (j + 1) / ny)]
                out.append(([f(P, u, v) for u, v in c], list(uv) if tile else [tuple(f(uv, u, v)) for u, v in c], n, sh, tri))
        return out
    res = []
    for q in m.parts['shell']['quads']:
        rn = smooth.region_of(reg, q[1])
        a, b = np.linalg.norm(q[0][1] - q[0][0]), np.linalg.norm(q[0][3] - q[0][0])
        if rn == 'wall' and a > step * 1.5:
            res += cut(q, int(round(a / step)), max(1, int(round(b / step))), True)
        elif rn == 'roof':
            res += cut(q, max(1, int(round(a / step))), max(1, int(round(b / step))), False)
        else:
            res.append(q)
    m.parts['shell']['quads'] = res


# ---------------------------------------------------------------- гладкие рисунки, которых не было у «Звезды Столицы»
def noise(t, seed, k):
    """Лёгкие пятна на стене: крупный шум со своим счётчиком, картинка повторяется байт в байт."""
    rnd = lib.Rnd(seed)
    n = 9
    g = np.array([[rnd.u() for _ in range(n)] for _ in range(n)], np.float32)
    g[:, -1] = g[:, 0]; g[-1, :] = g[0, :]           # край сходится с краем: куски стены стоят рядом
    im = np.asarray(Image.fromarray(np.uint8(g * 255), 'L').resize(t.im.size, Image.BICUBIC)).astype(float) / 255
    a = np.array(t.im).astype(float); a[:, :, :3] = np.clip(a[:, :, :3] * (1 + (im[:, :, None] - 0.5) * k), 0, 255)
    t.im = Image.fromarray(a.astype(np.uint8), 'RGBA')


def textures(name, p, work):
    """{кусочек: путь}: стена (кирпич или бетон), окно, гирлянда. И ровные цвета для остального."""
    out, flat, mats = {}, {}, {}
    if name == 'zvezda':
        return out, flat, mats
    C, INK, W = gladkie.C, '#181425', '#ffffff'
    os.makedirs(work, exist_ok=True)
    P = lambda n: os.path.join(work, 'v_%s.png' % n)
    wl, wl2, rc = p['wall'], p['wall2'], p['roofc']
    school = p['style'] == 'school'

    def brick(t):
        t.box(0, 0, 32, 32, mix(wl, INK, 0.38))
        rnd = lib.Rnd(77)
        for y in range(8):
            off = 4 if y % 2 else 0
            for x in range(-1, 4):
                c = mix(wl, wl2, 0.1 + 0.55 * lib.Rnd(y * 7 + (x % 4) * 3 + 5).u())
                t.box(x * 8 + off + 0.25, y * 4 + 0.25, 7.5, 3.5, c, r=0.3)
        noise(t, 5, 0.22)
    if school:
        t = C(32, 32, 8); brick(t); out['wall'] = t.save(P('wall'))
        t = C(32, 32, 8); brick(t)                    # окно: вечернее небо, рама, подоконник, как в пиксельном листе
        t.box(2.6, 3.6, 26.8, 22.8, INK, r=0.4); t.grad(4, 5, 24, 20, '#1d2550', '#3f6fa8')
        for x, y in ((7, 8), (22, 10), (11, 11.5), (25, 6.5)):
            t.oval(x, y, 0.6, 0.6, W)
        t.box(15.3, 5, 1.4, 20, INK); t.box(4, 14.2, 24, 1, INK); t.box(2.4, 26, 27.2, 1.8, '#c0cbdc', r=0.3)
        out['window'] = t.save(P('window'))
        t = C(64, 10, 8)
        cols = ['#e43b44', '#fee761', '#17a7b8', '#63c74d', '#f77622', '#b55088']
        sag = lambda x: 1.2 + 1.3 * math.sin(math.pi * x / 64)
        for i in range(32):
            t.line(i * 2, sag(i * 2), i * 2 + 2, sag(i * 2 + 2), '#c0cbdc', 0.4)
        for i in range(8):
            y = sag(i * 8 + 4); t.poly([(i * 8 + 1, y), (i * 8 + 7, y), (i * 8 + 4, y + 6)], cols[i % 6])
        out['garland'] = t.save(P('garland'))
        brown = '#733e39'
        flat.update(tread=mix(brown, INK, 0.38), riser=mix(brown, INK, 0.5), floor=mix(brown, INK, 0.55), roof=mix(rc, INK, 0.1), cap='#e43b44')
        mats['window'] = lambda: smooth.mat('v_window', tex=out['window'], rough=0.7)
        mats['garland'] = lambda: smooth.mat('v_garland', tex=out['garland'], rough=0.9, alpha=True, spec=0.1)
    elif p['style'] == 'concrete':
        t = C(32, 32, 8, mix(wl, INK, 0.12))          # бетонные плиты: швы, отверстия опалубки, потёки, светлая полоса, как в пиксельном листе
        t.grad(0, 0, 32, 32, mix(wl, W, 0.06), mix(wl, INK, 0.2))
        t.box(0, 6, 32, 1.8, mix(wl2, wl, 0.35)); t.box(0, 22, 32, 0.8, mix(wl2, wl, 0.45))
        noise(t, 9, 0.3); t.d = gladkie.ImageDraw.Draw(t.im)
        for y in (0, 15.7, 31.6):
            t.box(0, y, 32, 0.5, mix(wl, INK, 0.5))
        for x in (0, 16):
            t.box(x, 0, 0.35, 32, mix(wl, INK, 0.45))
            for y in (3.5, 12.5, 19.5, 28.5):
                t.oval(x + 3.6, y, 0.9, 0.9, mix(wl, INK, 0.5)); t.oval(x + 11.6, y, 0.9, 0.9, mix(wl, INK, 0.5))
        out['wall'] = t.save(P('wall')); flat.update(roof=mix(rc, W, 0.02))
    else:
        flat.update(wall=mix(wl, W, 0.05), roof=mix(rc, W, 0.01))
    hx = lambda c: lib.hexc(c)
    for k, rough in (('wall', 0.8), ('roof', 0.95), ('tread', 0.9), ('riser', 0.9), ('floor', 0.85), ('cap', 0.3)):
        if k in out:
            mats[k] = (lambda k=k, r=rough: smooth.mat('v_' + k, tex=out[k], rough=r))
        elif k in flat:
            mats[k] = (lambda k=k, r=rough: smooth.mat('v_' + k, hx(flat[k]), r))
    return out, {k: hx(v) for k, v in flat.items()}, mats


# ---------------------------------------------------------------- чужие арены: любой цвет клуба без новой модели
# Рисунок листа по цветам клуба линейный (смешивание, тень, складки ткани), поэтому лист = основа + W1*цвет1 + W2*цвет2 + W3*цвет3.
# Основа и доли считаются из четырёх рисований: все три цвета чёрные, и по очереди один из них белый.
BASIS = [('#000000',) * 3, ('#ffffff', '#000000', '#000000'), ('#000000', '#ffffff', '#000000'), ('#000000', '#000000', '#ffffff')]


def weights(ims):
    """Четыре листа (H x W x 4) -> основа RGBA и доли RGB."""
    a = [np.asarray(i.convert('RGBA')).astype(float) for i in ims]
    base = a[0].astype(np.uint8)
    w = np.stack([np.clip((a[k + 1][:, :, :3] - a[0][:, :, :3]).mean(2), 0, 255) for k in range(3)], 2)
    w[base[:, :, 3] == 0] = 0
    return Image.fromarray(base, 'RGBA'), Image.fromarray(np.round(w).astype(np.uint8), 'RGB')
