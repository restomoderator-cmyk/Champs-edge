# -*- coding: utf-8 -*-
"""Общее для пробы качества: пути, камера, пиксельные люди карточками, руки, склейка слоёв."""
import math, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
BLDIR = os.path.dirname(HERE)
os.environ.setdefault('BL_WORK', os.path.join(HERE, '_work'))
os.environ.setdefault('BL_OUT', os.path.join(HERE, '_out'))
os.environ.setdefault('BL_THREADS', '4')
sys.path.insert(0, BLDIR)
import numpy as np
import lib, bl, scene, arena, people, make_people, make_hands
from lib import Tex, Mesh

NAME = 'zvezda'
POS = (176, 560)
SMALL = (390, 573)          # родной мелкий размер пиксельного слоя
BIG = (780, 1146)           # итоговый кадр: ровно вдвое больше
WORK, OUT = lib.WORK, lib.OUT
os.makedirs(WORK, exist_ok=True); os.makedirs(OUT, exist_ok=True)

# кто стоит на льду: (файл, x, y, точек площадки на точку спрайта)
HEROES = [('goalie_hot_stand_s.png', 160, 92, 0.95),      # вратарь хозяев в воротах
          ('ice_d_skate_n.png', 128, 372, 1.05),           # партнёр рядом, спиной
          ('ice_b_skate_r.png', 236, 236, 1.05)]          # партнёр вдали, боком
KIT, TRIM = '#17a7b8', '#ffffff'                           # рукава героя: гость в бирюзовом


class Timer:
    def __init__(s): s.t = time.time()
    def __call__(s):
        d = time.time() - s.t; s.t = time.time(); return d


def sprite_frame(fname):
    """Первый кадр ленты 64 x 64 -> отдельный PNG в рабочей папке."""
    a = lib.png_read(os.path.join(lib.ASSETS, fname))
    a = a[:, :min(64, a.shape[1])]
    p = os.path.join(WORK, 'spr_' + fname)
    lib.png_write(p, a)
    return p, a


def heroes_mesh(eye=POS, shadow=True, blob_k=1.0):
    """Люди плоскими карточками, повёрнутыми к камере, и тёмное пятно под каждым."""
    sizes, paths = {}, {}
    cards = []
    for i, (f, x, y, upp) in enumerate(HEROES):
        p, a = sprite_frame(f)
        ys, xs = np.where(a[:, :, 3] > 0)
        x0, x1, y1 = xs.min(), xs.max() + 1, ys.max() + 1
        sizes['s%d' % i] = (a.shape[1], a.shape[0]); paths['s%d' % i] = p
        cards.append((i, x, y, upp, a.shape, (x0 + x1) / 2.0, y1, x1 - x0))
    sizes['blob'] = (16, 8)
    t = Tex(16, 8)
    for yy in range(8):
        for xx in range(16):
            if ((xx - 7.5) / 8.0) ** 2 + ((yy - 3.5) / 4.0) ** 2 < 1:
                t.px(xx, yy, '#9fb2cf', 255)
    paths['blob'] = t.save(os.path.join(WORK, 'spr_blob.png'))
    m = Mesh('heroes', sizes)
    for (i, x, y, upp, shp, cxp, footp, wp) in cards:
        if shadow:
            m.part('blob%d' % i, 'blob', 'cutout')
            w = wp * upp * 0.42 * blob_k
            m.quad('blob%d' % i, [(x - w, y - w * 0.45, 0.15), (x + w, y - w * 0.45, 0.15), (x + w, y + w * 0.45, 0.15), (x - w, y + w * 0.45, 0.15)], (0, 0, 16, 8), (0, 0, 1), flat=1.0)
    for (i, x, y, upp, shp, cxp, footp, wp) in cards:
        k = 's%d' % i
        m.part(k, k, 'cutout')
        dx, dy = eye[0] - x, eye[1] - y
        d = math.hypot(dx, dy) or 1
        ux, uy = -dy / d, dx / d                    # вправо, если смотреть с камеры... знак проверяет quad по face
        H, W = shp[0] * upp, shp[1] * upp
        l, r = -cxp * upp, (shp[1] - cxp) * upp
        zb = -(shp[0] - footp) * upp
        P = [(x + ux * l, y + uy * l, zb + H), (x + ux * r, y + uy * r, zb + H), (x + ux * r, y + uy * r, zb), (x + ux * l, y + uy * l, zb)]
        m.quad(k, P, (0, 0, shp[1], shp[0]), None, flat=1.0)
    return m, paths


def fan_cards(a):
    """Зрители-карточки первого ряда и критик: как в нынешнем кадре игры."""
    ppl = getattr(fan_cards, 'c', None) or make_people.run([NAME])
    fan_cards.c = ppl
    fpath, fmeta = ppl['fans_' + NAME]; cpath, cmeta = ppl['critic']
    cm = people.cards_mesh(a['mesh'].anchors, fmeta, cmeta, (0, 0), 0, POS)
    return cm, {'fans': fpath, 'critic': cpath}


def cam():
    return bl.camera((POS[0], POS[1], scene.EYE_Z), 0.0, scene.PITCH, scene.FOV)


def render_hands(path, size=SMALL, pose='carry'):
    ha = make_hands.assets(WORK)
    bl.reset()
    make_hands.put(ha, pose, kit=KIT, trim=TRIM)
    bl.camera((0, 0, 43), 0, scene.PITCH, scene.FOV, clip=(1, 500))
    return bl.render(path, size[0], size[1], transparent=True)


def over(base, layer, k=1):
    """Наложить слой (H x W x 4) на основу; слой сначала увеличить в k раз без сглаживания."""
    if k > 1:
        layer = np.repeat(np.repeat(layer, k, 0), k, 1)
    m = layer[:, :, 3] > 127
    out = base.copy()
    out[m] = layer[m]
    out[:, :, 3] = 255
    return out


def grow(a, k=2):
    return np.repeat(np.repeat(a, k, 0), k, 1)
