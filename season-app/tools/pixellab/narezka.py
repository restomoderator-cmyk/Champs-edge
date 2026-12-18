#!/usr/bin/env python3
"""Нарезка ответов PixelLab для ролика «Трюк 5 Критик» v7 (18.12.2026).
    python3 narezka.py <папка «ответы PixelLab как есть»> <папка пробы Малого «ответы PixelLab как есть»> <куда класть кадры>

Что делает (рисунок PixelLab не перерисовывается, только сетка, палитра и брови):
- Малой: картинка 96x96 целиком (голова и плечи; лицо лежит в окне x13-77, y10-74); цвета сводятся к палитре игры; брови из тёмных
  делаются светлыми (#8A6247); чтобы голова не прыгала, из кадра эмоции берётся только лицо, шлем и плечи из спокойного.
- Дед: кадр 64x96 как есть, цвета к палитре игры; голова и тело из одного опорного кадра позы, лицо (брови, глаза, нос)
  из кадра эмоции, низ лица (усы, рот) из кадра рта: закрыт (свой), полуоткрыт (d13), открыт (d12).
"""
import os, sys
from collections import Counter
from PIL import Image

RAW, PROBA, OUT = sys.argv[1:4]
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
PAL_M = [hx(c) for c in ('E8B796', 'C98A5E', '4C3426', '3C1C0F', '181425', 'FFFFFF', 'E9EDEE', 'C0CBDC', '2CE8F5', '8A6247')]
PAL_D = [hx(c) for c in ('3A4466', 'C0CBDC', 'E8B796', '262B44', '181425', '747F90', 'C98A5E', 'F6F7F8', 'FFFFFF', 'E43B44')]
BROW = hx('8A6247')


def dist(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


def snap(im, pal, thr=34, extra=None):
    """К палитре: ближайший цвет палитры, если он ближе thr; остальные цвета (форма, блокнот, слеза, рот)
    собираются в группы вокруг самых частых и добавляются в extra (общий список на всех кадрах героя)."""
    im = im.convert('RGBA')
    px = im.load()
    extra = [] if extra is None else extra
    cnt = Counter(p[:3] for p in im.get_flattened_data() if p[3] >= 128)
    mp = {}
    for c, _ in cnt.most_common():
        best = min(pal, key=lambda p: dist(c, p))
        if dist(c, best) <= thr:
            mp[c] = best
            continue
        e = min(extra, key=lambda p: dist(c, p)) if extra else None
        if e is None or dist(c, e) > 26:
            extra.append(c)
            e = c
        mp[c] = e
    for y in range(im.height):
        for x in range(im.width):
            p = px[x, y]
            px[x, y] = mp[p[:3]] + (255,) if p[3] >= 128 else (0, 0, 0, 0)
    return im


def brows(im, x0, y0=44, y1=50, x1=77):
    """Брови Малого: тёмно-коричневые точки под чёлкой становятся светлыми, как на игровом лице."""
    px = im.load()
    for y in range(y0, y1):
        for x in range(x0, x1):
            r, g, b, a = px[x, y]
            if a and r < 110 and r > g >= b and (r, g, b) != BROW:
                px[x, y] = BROW + (255,)
    return im


def merge(base, emo, box):
    out = base.copy()
    out.paste(emo.crop(box), box[:2])
    return out


def maloy():
    ex = []
    cut = lambda p: snap(Image.open(p).convert('RGBA'), PAL_M, extra=ex)
    src34 = {'norm': PROBA + '/r03_pixen_34_krupno96_00.png', 'strah': PROBA + '/r09_pixen_34_trevoga_v2_00.png',
             'hitrost': PROBA + '/r08_pixen_34_hitrost_00.png', 'sobran': RAW + '/m01_34_sobran_00.png',
             'podvel': RAW + '/m02_34_podvel_00.png', 'morg': RAW + '/m03_34_morg_00.png',
             'udivlenie_glaza': RAW + '/m04_34_udivlenie_00.png'}
    srcpr = {'norm': PROBA + '/r05_pixen_profil_v2_00.png', 'morg': RAW + '/m05_profil_morg_00.png',
             'reshimost': RAW + '/m06_profil_reshimost_00.png', 'radost': RAW + '/m07_profil_radost_00.png',
             'strah': RAW + '/m08_profil_trevoga_00.png', 'podvel': RAW + '/m09_profil_podvel_00.png'}
    res = {}
    for view, src, box, bx in (('34', src34, (35, 40, 80, 74), 37), ('profil', srcpr, (47, 38, 80, 74), 53)):
        base = brows(cut(src['norm']), bx)
        for emo, p in src.items():
            fr = merge(base, brows(cut(p), bx), box)
            res[(view, emo)] = fr
    # мягкое удивление: брови и рот «о» от PixelLab (m04), глаза-щёлочки от спокойного кадра PixelLab
    u = res[('34', 'udivlenie_glaza')].copy()
    u.paste(res[('34', 'norm')].crop((37, 50, 77, 54)), (37, 50))
    res[('34', 'udivlenie')] = u
    for (view, emo), fr in res.items():
        fr.save(os.path.join(OUT, 'maloy_lico_%s_%s.png' % (view, emo)))
    return res


FACE, UP, LOW = (14, 14, 50, 48), (14, 14, 50, 36), (16, 34, 48, 47)


def ded():
    ex = []
    L = lambda n: snap(Image.open(RAW + '/' + n + '_00.png'), PAL_D, extra=ex)
    R = {k: L(n) for k, n in (('norm', 'd01_ded_baza'), ('strog0', 'd02_ded_strogiy'), ('smirk', 'd03_ded_prishur'),
                              ('morg', 'd06_ded_morg'), ('zhmur', 'd07_ded_podmig'), ('note', 'd08_ded_bloknot'),
                              ('palec1', 'd09_ded_palec1'), ('palec2', 'd10_ded_palec2'), ('vniz', 'd11_ded_vniz'),
                              ('rot2', 'd12_ded_rot_otkr_v2'), ('rot1', 'd13_ded_rot_pol_v2'))}
    body = {'cross': R['norm'], 'note': R['note'], 'palec1': R['palec1'], 'palec2': merge(R['palec2'], R['palec1'], (0, 0, 50, 50))}
    wink = merge(R['smirk'], R['zhmur'], (32, 14, 50, 36))            # подмигнул: правый глаз из кадра d07
    face = {'norm': R['norm'], 'strog': R['palec1'], 'smirk': R['smirk'], 'morg': R['morg'], 'vniz': R['vniz'], 'podmig': wink}
    res = {}
    for b, bi in body.items():
        for f, fi in face.items():
            for r in (0, 1, 2):
                fr = merge(bi, fi, FACE)
                if r:
                    fr = merge(fr, R['rot%d' % r], LOW)
                res[(b, f, r)] = fr
                fr.save(os.path.join(OUT, 'ded_%s_%s_rot%d.png' % (b, f, r)))
    return res


def anim():
    """Анимации PixelLab (animate-with-text-v3): 9 кадров 64x64, первый = наш входной. Только палитра и брови."""
    n = 0
    for name, src, bx, views in (('povorot', 'a01_maloy_povorot', None, ('34',) * 5 + ('profil',) * 4),
                                 ('kivok', 'a02_maloy_kivok', 24, ('34',) * 9), ('snik', 'a03_maloy_snik', 40, ('profil',) * 9)):
        ex = []
        for i in range(9):
            cr = snap(Image.open('%s/%s_%02d.png' % (RAW, src, i)), PAL_M, extra=ex)
            brows(cr, bx if bx else 24 + 2 * i, 34, 40, 64)
            # кадр анимации 64x64 (окно лица) кладётся на плечи спокойного кадра 96x96 того же ракурса
            fr = Image.open(os.path.join(OUT, 'maloy_lico_%s_norm.png' % views[i])).convert('RGBA')
            fr.paste(cr, (13, 10))
            fr.save(os.path.join(OUT, 'maloy_anim_%s_%d.png' % (name, i)))
            n += 1
    return n


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    m, d = maloy(), ded()
    print(anim(), 'кадров анимации')
    print(len(m), 'кадров Малого,', len(d), 'кадров Деда в', OUT)
