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
# shved: шведская стенка у стен (школьный каток); doski: дощатые борта и стены, гирлянда лампочек, тёплые старые лампы (каток Деда)
# mini: две небольшие вывески по сторонам настенного табло: (отступ от середины, полуширина, низ, верх) от крыши; nh, na: сколько мест отобрано для флагов и вспышек
SMALL = dict(portals=(), mostik=False, lamps2=False, signs='', bokflagi=False, cabins=False, stretch='', flags=False)
ZH = {
    'zvezda': {},
    'shkola': dict(SMALL, bok=(270, 458), nh=18, shved=True),
    'ded': dict(SMALL, bok=(270, 458), nh=22, doski=True),
    'medved': dict(portals=(('E', 218), ('E', 546), ('W', 218), ('N', 90)), lamps2=False, signs='', cabins=False, stretch='far', flags=False, mini=(112, 44, 62, 36), chisto=True, nh=18),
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
    if name in ('ded', 'medved'):
        p['v_lamp'] = '#ffe6b8'                      # тёплые лампы
    if name == 'shkola':
        p['v_lamp'] = '#f2f7ff'                      # школьный зал: холодные лампы дневного света (отличие от катка Деда, решено 1 января 2027)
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
        if p['zh'].get('doski'):
            doski(p, out, P, brick)
            for k in range(4):
                mats['board%d' % k] = (lambda k=k: smooth.mat('v_board%d' % k, tex=out['board%d' % k], rough=0.75))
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


def planks(t, w, h, step, base, k=0.16, seed=11, gap=None):
    """Вертикальные крашеные доски: у каждой свой оттенок, тёмный шов, пара сучков."""
    rnd = lib.Rnd(seed)
    x = 0.0
    while x < w:
        c = mix(base, '#181425' if rnd.u() < 0.5 else '#ffffff', k * rnd.u())
        t.grad(x, 0, step, h, mix(c, '#ffffff', 0.05), mix(c, '#181425', 0.1))
        t.box(x, 0, step * 0.07, h, gap or mix(base, '#181425', 0.55))
        if rnd.u() < 0.4:
            t.oval(x + step * (0.3 + 0.3 * rnd.u()), h * (0.15 + 0.7 * rnd.u()), step * 0.22, step * 0.3, mix(base, '#181425', 0.35))
        x += step


def doski(p, out, P, brick):
    """Каток Деда: дощатые борта с полосой клубного цвета от руки, дощатые стены, гирлянда тёплых лампочек."""
    C, INK, W = gladkie.C, '#181425', '#ffffff'
    c1 = lib.hexc(p['club'][0]); wl, wl2 = p['wall'], p['wall2']
    wood = '#b98a5e'
    for k in range(4):
        t = C(80, 20, 8, wood)
        planks(t, 80, 20, 4.0, wood, 0.22, 21 + k)
        t.grad(0, 0, 80, 1.3, '#8a5a3a', '#6f452c'); t.grad(0, 1.3, 80, 1.4, mix(c1, W, 0.1), mix(c1, INK, 0.2))      # поручень: тёмный брус и крашеная кромка
        t.grad(0, 15.2, 80, 4.8, '#7a5238', '#5e3d29'); t.box(0, 15.0, 80, 0.3, '#4a3022')                          # отбойная доска понизу
        band = Image.new('RGBA', t.im.size, (0, 0, 0, 0)); d = gladkie.ImageDraw.Draw(band); kk = t.k              # полоса краской, сквозь неё видны доски
        d.rectangle([0, 6.2 * kk, 80 * kk, 10.6 * kk], fill=gladkie.rgb(c1)[:3] + (150,))
        if k % 2 == 0:
            d.rectangle([0, 11.3 * kk, 80 * kk, 12.1 * kk], fill=(255, 255, 255, 120))
        else:
            for i in range(5):
                x = (8 + i * 16) * kk; d.polygon([(x, 8.4 * kk), (x + 3 * kk, 4.6 * kk), (x + 6 * kk, 8.4 * kk), (x + 3 * kk, 12.2 * kk)], fill=(255, 255, 255, 135))
        t.im = Image.alpha_composite(t.im, band); t.d = gladkie.ImageDraw.Draw(t.im)
        for x in (0, 40):
            t.box(x, 0, 0.5, 20, '#6f452c')
            for y in (4.2, 13.2):
                t.oval(x + 1.2, y, 0.7, 0.7, '#3a2a20'); t.oval((x - 1.9) % 80, y, 0.7, 0.7, '#3a2a20')
        out['board%d' % k] = t.save(P('doski%d' % k))               # своё имя файла: gladkie.make кладёт обычные борта в ту же папку
    base = mix(wl, wl2, 0.45)
    def wall(t):
        planks(t, 32, 32, 4.0, base, 0.2, 31)
        t.box(0, 20.6, 32, 0.9, mix(base, INK, 0.45)); t.box(0, 31.2, 32, 0.8, mix(base, INK, 0.5))
    t = C(32, 32, 8, base); wall(t); out['wall'] = t.save(P('wall'))
    t = C(32, 32, 8, base); wall(t)
    t.box(2.2, 3.2, 27.6, 23.6, '#e8dcc4', r=0.4); t.grad(4, 5, 24, 20, '#1d2550', '#3f6fa8')                        # окно в светлой деревянной раме
    for x, y in ((7, 8), (22, 10), (11, 11.5), (25, 6.5)):
        t.oval(x, y, 0.6, 0.6, W)
    t.box(15.2, 5, 1.6, 20, '#e8dcc4'); t.box(4, 14.1, 24, 1.3, '#e8dcc4'); t.box(1.8, 26.2, 28.4, 2.0, '#d2c3a4', r=0.3)
    out['window'] = t.save(P('window'))
    t = C(64, 10, 8)                                                                                                 # гирлянда лампочек вместо бумажных флажков
    sag = lambda x: 1.2 + 1.6 * math.sin(math.pi * x / 64)
    for i in range(32):
        t.line(i * 2, sag(i * 2), i * 2 + 2, sag(i * 2 + 2), '#2a2a33', 0.35)
    for i in range(8):
        x = i * 8 + 4; y = sag(x)
        t.box(x - 0.55, y, 1.1, 1.3, '#3a3a44'); t.oval(x - 2.2, y + 0.6, 4.4, 5.0, (255, 214, 130, 70)); t.oval(x - 1.4, y + 1.1, 2.8, 3.4, '#ffd27a'); t.oval(x - 0.8, y + 1.6, 1.4, 1.8, '#fff6d8')
    out['garland'] = t.save(P('garland'))


def extra_textures(name, p):
    """Гладкие рисунки новых деталей отдельных арен: {кусочек: (рисунок, размер в пиксельном листе)}."""
    out = {}
    if p['zh'].get('shved'):                                                                                        # шведская стенка: две стойки и перекладины, светлое дерево
        t = gladkie.C(24, 32, 8)
        for x in (1.2, 20.6):
            t.grad(x, 0.6, 2.2, 31.4, '#d9b07a', '#b98a55', r=0.5)
        t.box(11.2, 0.6, 1.6, 31.4, '#c79c66', r=0.4)
        for i in range(10):
            y = 2.2 + i * 3.0
            t.box(1.6, y + 0.45, 20.8, 0.5, '#7a5533'); t.grad(1.6, y, 20.8, 0.9, '#f0cf9a', '#c99a60', r=0.4)
        im = t.im.resize((t.im.size[0] // gladkie.SS, t.im.size[1] // gladkie.SS), Image.LANCZOS)
        out['shved'] = (im, (24, 32))
    return out


def extra_geo(m, A, p):
    """Новые детали отдельных арен в модели (оба набора)."""
    R, zh, ZR = A.r, p.get('zh', {}), float(p['roof'])
    x0, y0, x1, y1 = m.meta['hall']
    cx = (arena.RX0 + arena.RX1) / 2
    if zh.get('shved'):
        top = 12 + sum(t['rows'] * t['rise'] for t in p['tiers'])
        for sx in (-1, 1):                                          # на дальней стене по две секции с каждой стороны от табло, над верхним рядом лавок
            for j in range(2):
                xa = cx + sx * (62 + j * 46)
                m.wall('extra_cut', (xa - 20, y0 + 2.5), (xa + 20, y0 + 2.5), top + 3, top + 57, R('shved'), (0, 1), flat=0.95)
        if 'W' not in ''.join(t['segs'] for t in p['tiers']):       # у левой стены, где трибуны нет: от пола
            for yy in (150, 196, 330, 376, 510):
                m.wall('extra_cut', (x0 + 2.5, yy - 20), (x0 + 2.5, yy + 20), 3, 57, R('shved'), (1, 0), flat=0.95)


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
