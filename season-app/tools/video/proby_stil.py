"""Три пробы стиля одной сцены трюка «Ошибка» (16.12.2026, Fable): А мультфильм, Б трансляция, В ретро-игра.

Сцена: Малой привёз гол, в голове «Я всех подвёл», прячется от шайбы; Дед: «Бывает с лучшими из нас».
Голос Деда: ОДНА запись всех трёх фраз, паузы не тронуты (срезаны только 0,05 с тишины в начале).
Запуск:  python3 proby_stil.py ГОЛОС.wav СЛОВА.json ПАПКА [a|b|c ...]
"""
import os, sys, json, math, subprocess, datetime
import numpy as np
from PIL import Image, ImageDraw
import kadry as K
import anim_stil as A
from anim_stil import GY, NETX, HEROX as HX, DEDX, seg, clamp, smooth, out_back, in_back, out_cubic, in_cubic, spring, twos, lerp, squash

LEAD = 0.05            # сколько тишины срезано в начале записи
TEXT = ['Привёз', 'гол,', 'и', 'думаешь:', '«Я', 'всех', 'подвёл»?', 'И', 'прячешься', 'от', 'шайбы.', 'Бывает', 'с', 'лучшими', 'из', 'нас.']
LINES = [(0, 4), (4, 7), (7, 11), (11, 16)]


def load_words(path):
    rec = json.load(open(path, encoding='utf-8'))
    assert len(rec) == len(TEXT), 'запись не совпала с текстом'
    ws = [(TEXT[i], r['start'] - LEAD, r['end'] - LEAD) for i, r in enumerate(rec)]
    return ws, [ws[a:b] for a, b in LINES]


# ================================================================ А. МУЛЬТФИЛЬМ
def cloud_state(t, T):
    """Туча-мысль: (размер, сколько пар глаз)."""
    n = sum(1 for k in (T['ya'], T['vseh'], T['podvel']) if t >= k)
    if t > T['podvel']:
        n = min(8, 3 + int((t - T['podvel']) / 0.11))
    return n


def frame_a(t, WS, T):
    tq = twos(t)
    talk = A.talking(WS, t)
    lamp = 0 if t < 0.30 else 2 if t < 0.42 or (int((t - 0.3) / 0.45) % 2 == 0 and t < 3.0) else 1
    crowd = int(t / 0.5) % 2
    world = A.side_bg(lamp, crowd, 'calm').copy()
    act = Image.new('RGBA', world.size)
    fx = Image.new('RGBA', world.size)
    hx, flip, pose, k_sq, hy = HX, False, 'stand', 0.0, 0
    ded_im, ded_dy = A.ded('cross', 'norm', talk), 0
    bulge = 0.0
    pk = None                                   # шайба (x, y, вытянутость)
    shadows = True

    if t < T['a2']:                              # --- А1. Пас назад, шайба в своих воротах
        p = seg(t, 0.0, 0.30)
        pk = (lerp(HX - 26, NETX - 9, p), GY - 1, 2 if p < 1 else 0)
        bulge = spring((t - 0.30) / 0.5, 4, 18) if t >= 0.30 else 0
        if t < 0.20:
            pose, k_sq = 'throw', -0.06 * spring(t / 0.25, 5, 12)
        elif t < 0.32:                           # замах перед поворотом: присел
            pose, k_sq = 'throw', 0.10 * smooth(seg(t, 0.20, 0.32))
        else:                                    # обернулся: вытянулся и осел
            pose, flip = ('stand_wow' if tq < 0.9 else 'stand_sad'), True
            k_sq = -0.16 * spring((t - 0.32) / 0.45, 4.5, 13)
        ded_im = A.ded('cross', 'norm' if t < 0.34 else 'sad', talk)
        ded_dy = round(2 * spring((t - 0.32) / 0.4, 5, 12)) if t >= 0.32 else 0
        cam = (lerp(138, 135, smooth(seg(t, 0.05, 0.45))), GY - 36, 8)
    elif t < T['a3']:                            # --- А2. Крупно: лицо, голова опускается
        u = t - T['a2']
        pose, flip = ('stand_wow' if u < 0.14 else 'stand_sad' if tq - T['a2'] < 0.5 else 'stand_down'), True
        k_sq = 0.03 * smooth(seg(u, 0.3, 0.8))
        pk = (NETX - 9, GY - 1, 0)
        cam = (HX - 3, GY - 51 + round(3 * smooth(seg(u, 0.2, 0.8))), 20)
        if u > 0.35:
            A.sweat(fx, HX + 9, GY - 71, seg(u, 0.35, 0.9))
    elif t < T['a4']:                            # --- А3. Мысль: туча с глазами растёт и давит
        u = t - T['a3']
        press = in_cubic(seg(t, T['podvel'] + 0.05, T['podvel'] + 0.4))
        land = t >= T['podvel'] + 0.4
        pose, flip = ('squat_down' if press > 0.75 else 'stand_down'), True
        k_sq = 0.08 * press + (0.07 * spring((t - T['podvel'] - 0.4) / 0.4, 5, 14) if land else 0)
        cy_cloud = GY - 108 + 13 * press
        A.eyes_cloud(fx, HX - 2, cy_cloud, grow=seg(u, 0.0, 0.42), n_eyes=cloud_state(t, T), t=t, look=(-1, 1), press=0.5 * press)
        pk = (NETX - 9, GY - 1, 0)
        cam = (HX, GY - 31 + round(3 * press), 9)
    elif t < T['a4b']:                           # --- А4. Шайба едет к нему, он отворачивается и тянет шлем на глаза
        u = t - T['a4']
        p = out_cubic(seg(u, 0.0, 0.55))
        pk = (lerp(HX + 80, HX + 27, p), GY - 1, 2 if p < 0.7 else 0)
        tu = T['pryach'] - T['a4']               # на слове «прячешься» замечает шайбу
        if u < tu:
            pose, flip, k_sq = 'squat_down', True, 0.03
        elif u < tu + 0.24:                      # обернулся на шайбу: вытянулся
            pose, flip, k_sq = 'squat_wow', False, -0.14 * spring((u - tu) / 0.3, 4, 12)
        elif u < tu + 0.36:                      # замах: качнулся к шайбе
            pose, flip, k_sq, hx = 'squat_wow', False, 0.10, HX + 2
        else:                                    # отвернулся и отъехал
            q = out_cubic(seg(u, tu + 0.36, tu + 0.7))
            hx, flip = HX - 9 * q, True
            pose = 'squat_sad' if tq - T['a4'] < tu + 0.5 else 'squat_helm1' if tq - T['a4'] < tu + 0.62 else 'squat_helm2'
            k_sq = -0.08 * spring((u - tu - 0.36) / 0.3, 5, 12)
            A.ice_spray(fx, hx + 14, GY - 1, seg(u, tu + 0.36, tu + 0.75), 1)
        A.eyes_cloud(fx, hx - 2, GY - 96, n_eyes=4, t=t, look=(1, 1), scale=0.62)
        ded_im = A.ded('cross', 'norm', talk)
        cam = (150, GY - 31, 9)
    elif t < T['a4c']:                           # --- А4б. Низко у льда: шайба стучится в конёк (гэг)
        u = t - T['a4b']
        hx, flip, pose = HX - 9, True, 'squat_helm2'
        taps = [0.28, 0.50]
        b = sum(spring((u - a) / 0.16, 6, 20) * (u >= a) for a in taps)
        back = sum((1 - seg(u, a - 0.10, a)) * (a - 0.10 <= u < a) for a in taps)
        pk = (hx + 23 + 3 * back * 1.0 + 0 * b, GY - 1 - (1 if 0 < back < 0.6 else 0), 0)
        hx = hx - round(1.0 * b)
        cam = (HX + 2, GY - 7, 20)
    elif t < T['a5']:                            # --- А4в. Крупно: шлем на глазах, сверху туча
        u = t - T['a4c']
        hx, flip = HX - 9, True
        pose = 'squat_helm2'
        k_sq = 0.05 * spring((u - 0.22) / 0.25, 6, 16) if u > 0.22 else 0
        A.eyes_cloud(fx, hx - 2, GY - 86, n_eyes=4, t=t, look=(1, 1), scale=0.62)
        pk = (hx + 23, GY - 1, 0)
        cam = (hx - 2, GY - 51, 20)
        A.sweat(fx, round(hx) - 12, GY - 62, seg(u, 0.1, 0.6))
    elif t < T['a6']:                            # --- А5. Дед: улыбается и отмахивается, Малой выглядывает
        u = t - T['a5']
        seq = [0, 1, 2, 1, 2, 1, 0]
        i = int(clamp((tq - T['a5'] - 0.06) / 0.133, 0, len(seq) - 1))
        ded_im = A.ded(face='joy', mouth=talk, wave=seq[i])
        ded_dy = round(1.5 * math.sin(u * 9)) if u < 1.0 else 0
        hx, flip = HX - 9, True
        peek = t >= T['luch']
        pose = 'squat_helm1' if peek else 'squat_helm2'
        k_sq = -0.05 * spring((t - T['luch']) / 0.3, 5, 12) if peek else 0
        sc = 0.62 if not peek else lerp(0.62, 0.4, out_back(seg(t, T['luch'], T['luch'] + 0.25)))
        A.eyes_cloud(fx, hx - 2, GY - 90, n_eyes=4 if not peek else 2, t=t, look=(1, -1), scale=sc)
        pk = (hx + 23, GY - 1, 0)
        cam = (153, GY - 44, 10)
    else:                                        # --- А6. Туча лопается, Малой поворачивается к Деду и встаёт в стойку
        u = t - T['a6']
        hx = HX - 9
        if u < 0.25:
            pose, flip = 'squat_helm1', True
        elif u < 0.6:
            pose, flip, k_sq = 'squat_sad', True, -0.07 * spring((u - 0.25) / 0.3, 5, 12)
        elif u < 0.72:
            pose, flip, k_sq = 'squat_sad', True, 0.12                     # замах перед разворотом
        elif u < 1.25:
            pose, flip, k_sq = 'stand', False, -0.15 * spring((u - 0.72) / 0.45, 4.5, 12)
        elif u < 1.37:
            pose, flip, k_sq = 'stand', False, 0.08
        else:
            pose, flip, k_sq = 'squat', False, -0.06 * spring((u - 1.37) / 0.3, 5, 12)
        if u < 0.38:
            A.eyes_cloud(fx, hx - 2, GY - 96 - 6 * u, n_eyes=1 if u < 0.2 else 0, t=t, look=(1, -1), scale=lerp(0.4, 0.26, seg(u, 0, 0.38)))
        elif u < 0.85:
            A.poof(fx, hx - 2, GY - 99, seg(u, 0.38, 0.85))
        ded_im = A.ded('cross', 'joy' if u < 0.5 else 'smirk', talk)
        ded_dy = round(2 * math.sin(seg(u, 0.9, 1.25) * math.pi))          # кивок
        pk = (hx + 23, GY - 1, 0)
        cam = (152, GY - 31, 9)

    A.ded_board(world, ded_im, DEDX, ded_dy)
    A.net(act, bulge, front=False)
    sx, sy = squash(k_sq)
    im = A.hero(pose)
    if lamp and t < T['a3']:
        im = A.tint(im, (255, 80, 90), 0.16 if lamp == 2 else 0.07)
    A.put(act, im, hx, GY + hy, sx=sx, sy=sy, flip=flip)
    if pk:
        A.puck(act, *pk)
    w = A.finish_side(world, act, shadows=[(round(hx), 15)])
    A.net(w, bulge, back=False)
    w.alpha_composite(fx)
    if T['a3'] <= t < T['a4']:
        w = A.spotlight(w, HX, GY - 50, 34, dark=0.62 * smooth(seg(t, T['a3'], T['a3'] + 0.7)))
    A.foreground(w)
    f = A.view(w, *cam)
    if t < T['a3']:
        A.title3(f, t, out=T['a3'] - 0.3)
    if T['a5'] <= t < T['a6'] + 0.2:
        A.plate(f, 'БЫВАЕТ С *ЛУЧШИМИ*', 236, t, T['a5'] + 0.1, tilt=True)
    return f


def times_a(WS):
    w = {i: WS[i][1] for i in range(len(WS))}
    return dict(a2=w[2] - 0.02, a3=w[4] - 0.04, ya=w[4], vseh=w[5], podvel=w[6], a4=w[7] - 0.06, pryach=w[8],
                a4b=WS[10][2] - 0.42, a4c=WS[10][2] + 0.33, a5=w[11] - 0.05, luch=w[13], a6=w[14] - 0.05)


# ================================================================ Б. ТРАНСЛЯЦИЯ
def ticker3(img, t, out):
    """Заголовок-строка эфира с цифрой 3 (с кадра 0), уезжает влево."""
    if t > out + 0.3:
        return
    dx = -int(1100 * in_cubic(seg(t, out, out + 0.3)))
    d = ImageDraw.Draw(img); y = 236
    d.rectangle([54 + dx, y, 942 + dx, y + 94], fill=(18, 24, 48)); d.rectangle([54 + dx, y + 88, 942 + dx, y + 94], fill=K.RED)
    d.rectangle([54 + dx, y, 170 + dx, y + 88], fill=K.YELLOW)
    pop = 1.0 + 0.2 * spring(t / 0.5, 5, 14) if t < 0.5 else 1.0
    sz = int(72 * pop)
    K.text(d, 'ps', sz, 112 + dx, y + 46 - sz // 2, '3', (18, 24, 48), anchor='c')
    K.text(d, 'ps', 30, 192 + dx, y + 30, 'ДЕЙСТВИЯ ПОСЛЕ ОШИБКИ', K.CREAM, shadow=((0, 0, 0), 3))


def bug(img, t, t0, away, clock, flip_t=None):
    """Табло эфира: счёт и время. Цифра гостей перекидывается в момент flip_t."""
    k = out_back(seg(t, t0, t0 + 0.25), 1.2)
    if k <= 0:
        return
    d = ImageDraw.Draw(img); y = int(236 - 140 * (1 - k)); x = 66
    d.rectangle([x, y, x + 600, y + 76], fill=(18, 24, 48)); d.rectangle([x, y + 70, x + 600, y + 76], fill=(44, 200, 214))
    d.rectangle([x + 190, y, x + 262, y + 70], fill=(240, 244, 250)); d.rectangle([x + 262, y, x + 334, y + 70], fill=(240, 244, 250))
    K.text(d, 'ps', 30, x + 20, y + 22, 'ДОМА', (44, 232, 245)); K.text(d, 'ps', 30, x + 352, y + 22, 'ГОСТИ', K.CREAM)
    K.text(d, 'ps', 40, x + 226, y + 16, '0', (18, 24, 48), anchor='c')
    dy = 0; col = (18, 24, 48)
    if flip_t is not None and t >= flip_t:
        dy = int(-14 * spring((t - flip_t) / 0.4, 5, 14)); col = K.RED if t < flip_t + 1.2 else (18, 24, 48)
    K.text(d, 'ps', 40, x + 298, y + 16 + dy, str(away if flip_t is None or t >= flip_t else 0), col, anchor='c')
    d.rectangle([x + 610, y, x + 800, y + 76], fill=(240, 244, 250)); d.rectangle([x + 610, y + 70, x + 800, y + 76], fill=(44, 200, 214))
    K.text(d, 'ps', 30, x + 705, y + 22, clock, (18, 24, 48), anchor='c')


def replay_badge(img, t):
    d = ImageDraw.Draw(img); x, y = 66, 236
    d.rectangle([x, y, x + 330, y + 76], fill=K.RED); d.rectangle([x, y + 70, x + 330, y + 76], fill=(120, 20, 30))
    if int(t * 4) % 2 == 0:
        d.rectangle([x + 22, y + 24, x + 46, y + 48], fill=K.CREAM)
    K.text(d, 'ps', 34, x + 66, y + 20, 'ПОВТОР', K.CREAM, shadow=((90, 10, 20), 4))


def stinger(img, k):
    """Перебивка эфира: косые ледяные полосы проходят через кадр (k 0..1)."""
    d = ImageDraw.Draw(img)
    for i, col in enumerate(((44, 200, 214), (240, 244, 250), (18, 24, 48), K.RED)):
        x = int(-900 + (2900) * k) - i * 260
        d.polygon([(x, 0), (x + 250, 0), (x - 450, 1920), (x - 700, 1920)], fill=col)


def strap(img, t, t0, name, role):
    """Нижняя плашка эфира с именем."""
    k = out_cubic(seg(t, t0, t0 + 0.25))
    if k <= 0:
        return
    d = ImageDraw.Draw(img); x = int(66 - 700 * (1 - k)); y = 1030
    d.rectangle([x, y, x + 500, y + 78], fill=(18, 24, 48)); d.rectangle([x, y, x + 14, y + 78], fill=K.YELLOW); d.rectangle([x, y + 72, x + 500, y + 78], fill=(44, 200, 214))
    K.text(d, 'ps', 34, x + 36, y + 20, name, K.CREAM); K.text(d, 'ps', 22, x + 190, y + 28, role, (44, 232, 245))


def telestrator(img, cx, cy, rx, ry, k, arrow=None):
    """Жёлтый кружок комментатора, рисуется рукой (k 0..1), потом стрелка."""
    d = ImageDraw.Draw(img)
    n = int(60 * clamp(k * 1.25))
    pts = []
    for i in range(n + 1):
        a = -2.2 + i / 60 * 6.6
        w = 1 + 0.05 * math.sin(i * 0.9)
        pts.append((cx + rx * w * math.cos(a), cy + ry * w * math.sin(a) + i * 0.25))
    for p in pts:
        d.rectangle([p[0] - 6, p[1] - 6, p[0] + 6, p[1] + 6], fill=(255, 226, 60))
    if arrow and k > 0.8:
        q = seg(k, 0.8, 1.0); (ax, ay), (bx, by) = arrow
        ex, ey = lerp(ax, bx, q), lerp(ay, by, q)
        d.line([(ax, ay), (ex, ey)], fill=(255, 226, 60), width=14)
        if q >= 1:
            d.polygon([(bx, by + 4), (bx + 50, by - 26), (bx + 34, by + 40)], fill=(255, 226, 60))


def skate(u, period=0.4):
    """Толчок и скольжение: (доля пути 0..1 за шаг с ускорением в начале, какой ногой)."""
    i = int(u / period); f = (u % period) / period
    return i + out_cubic(f) * 0.75 + f * 0.25, i % 2


def side_scene(t, lamp, hero_args, ded_im=None, ded_dy=0, pk=None, bulge=0.0, fx=None, net_over=False, tint=0.0, fg=True):
    world = A.side_bg(lamp, int(t / 0.5) % 2, 'calm').copy()
    if ded_im is not None:
        A.ded_board(world, ded_im, DEDX, ded_dy)
    act = Image.new('RGBA', world.size)
    if not net_over:
        A.net(act, bulge, front=False)
    pose, hx, flip, k_sq = hero_args[:4]
    hy = hero_args[4] if len(hero_args) > 4 else 0
    sx, sy = squash(k_sq)
    im = A.hero(pose)
    if tint:
        im = A.tint(im, (255, 80, 90), tint)
    A.put(act, im, hx, GY + hy, sx=sx, sy=sy, flip=flip)
    if net_over:
        A.net(act, bulge, front=False)
    if pk:
        A.puck(act, *pk)
    w = A.finish_side(world, act, shadows=[(round(hx), 15)])
    A.net(w, bulge, back=False)
    if fx is not None:
        w.alpha_composite(fx)
    if fg:
        A.foreground(w)
    return w


def top_scene(lamp, actors, pk=None, behind=False, crowd=0):
    """actors: [(спрайт, x, y, flip, alpha)] по порядку."""
    w = A.top_bg(lamp, crowd).copy()
    for im, x, y, flip, al in actors:
        A.shadow_top(w, round(x), round(y))
    if pk:
        A.puck_top(w, *pk)
    for im, x, y, flip, al in actors:
        A.put(w, im, x, y, flip=flip, alpha=al)
    if behind:
        A.net_top(w)
    return w


def frame_b(t, WS, T):
    tq = twos(t)
    talk = A.talking(WS, t)
    mate = lambda n: A.ice(n, 'partner barbell')
    if t < T['a2']:                              # --- Б1. Эфир, камера сверху: пас через свой пятак, шайба в воротах
        p = seg(t, 0.0, 0.30)
        pk = (lerp(206, 172, p), lerp(196, A.GLINE - 3, p))
        him = A.ice('ice_hero_throw') if t < 0.42 else A.ice('ice_hero_feet_together')
        hop = -3 if 0.42 <= t < 0.55 else 0
        mu, leg = skate(t + 0.2, 0.45)
        w = top_scene(0 if t < 0.3 else 2 if t < 0.45 else 1,
                      [(mate('ice_barbell_push_left' if leg else 'ice_barbell_push_right'), 128 - mu * 6, 318 + mu * 8, True, 1.0),
                       (him, 228, 200 + hop, True, 1.0)], pk)
        f = A.view_top(w, 160, lerp(60, 49, smooth(seg(t, 0.02, 0.4))), 6)
        ticker3(f, t, T['a3'] - 0.3)
    elif t < T['a3']:                            # --- Б2. Камера от борта: лицо Малого, за ним Дед; на табло перекидывается счёт
        u = t - T['a2']
        pose = 'stand_wow' if u < 0.3 else 'stand_sad' if tq - T['a2'] < 0.62 else 'stand_down'
        w = side_scene(t, 1, (pose, HX, True, 0.03 * smooth(seg(u, 0.3, 0.8))), A.ded('cross', 'sad', talk), pk=(NETX - 9, GY - 1, 0), tint=0.06)
        f = A.view(w, lerp(157, 152, smooth(seg(u, 0, 0.9))), GY - 44, 10)
        ticker3(f, t, T['a3'] - 0.3)
    elif t < T['rep2']:                          # --- Б3. ПОВТОР, замедленно: пас и шайба в сетке, линия комментатора
        u = (t - T['a3']) / (T['rep2'] - T['a3'])
        us = math.floor(u * 11) / 11             # замедление: кадр держится дольше
        p = seg(us, 0.05, 0.72)
        pkx = lerp(HX - 26, NETX - 9, p)
        fx = Image.new('RGBA', (A.SW, A.SH)); d = ImageDraw.Draw(fx)
        for x in range(int(pkx) + 4, HX - 24, 4):
            d.rectangle([x, GY + 3, x + 1, GY + 3], fill=(255, 226, 60, 255))
        bulge = 1.0 * smooth(seg(us, 0.72, 0.9)) if us >= 0.72 else 0
        pose = 'throw' if us < 0.8 else 'throw_wow'
        w = side_scene(t, 2 if us >= 0.72 else 0, (pose, HX, False, -0.05 * (1 - seg(us, 0, 0.4))), A.ded('cross', 'norm', talk), pk=(pkx, GY - 1, 1 if p < 1 else 0), bulge=bulge, fx=fx)
        f = A.view(w, lerp(140, 132, us), GY - 36, 8)
        replay_badge(f, t)
        if t - T['a3'] < 0.17:
            stinger(f, (t - T['a3'] + 0.07) / 0.24)
    elif t < T['a4']:                            # --- Б3б. ПОВТОР, крупно: глаза, над шлемом растёт туча-мысль
        u = seg(t, T['rep2'], T['a4'])
        us = math.floor(u * 9) / 9
        pose = 'stand_wow' if us < 0.5 else 'stand_sad'
        fx = Image.new('RGBA', (A.SW, A.SH))
        A.eyes_cloud(fx, HX - 3, GY - 93, grow=seg(us, 0.1, 0.7), n_eyes=int(us * 7), t=t, look=(-1, 1), scale=0.8)
        w = side_scene(t, 1, (pose, HX, True, -0.08 * (1 - seg(us, 0, 0.5))), None, pk=(NETX - 9, GY - 1, 0), fx=fx, tint=0.1)
        f = A.view(w, HX - 3, GY - 55 - round(3 * us), 20)
        replay_badge(f, t)
    elif t < T['b5']:                            # --- Б4. Эфир сверху: партнёр даёт пас, Малой уезжает за ворота, камера ведёт его
        u = t - T['a4']; L = T['b5'] - T['a4']
        mu, leg = skate(u, 0.3)
        q = clamp(mu * 0.3 / L)
        path = [(228, 200), (246, 160), (232, 126)]
        a, b = (path[0], path[1]) if q < 0.5 else (path[1], path[2])
        qq = q * 2 if q < 0.5 else q * 2 - 1
        hx, hy = lerp(a[0], b[0], qq), lerp(a[1], b[1], qq)
        pp = out_cubic(seg(u, 0.05, 0.7))
        pk = (lerp(136, 222, pp), lerp(300, 199, pp))
        w = top_scene(1, [(A.ice('ice_hero_push_left' if leg else 'ice_hero_push_right'), hx, hy, False, 1.0),
                          (mate('ice_barbell_pass'), 116, 322, False, 1.0)], pk)
        d = ImageDraw.Draw(w)
        for i in range(3):                       # след коньков
            d.point((round(hx) - 6 - i * 5, round(hy) + 2 + i * 3), fill=(255, 255, 255, 255))
        f = A.view_top(w, lerp(160, 172, smooth(q)), lerp(49, 36, smooth(q)), 6)
        bug(f, t, 0, 1, '14:32')
    elif t < T['b5b']:                           # --- Б5. Камера за воротами: тормозит со снегом и приседает за сеткой
        u = t - T['b5']
        q = out_cubic(seg(u, 0, 0.4))
        hx = lerp(NETX + 8, NETX - 36, q)
        fx = Image.new('RGBA', (A.SW, A.SH))
        if 0.25 < u < 0.7:
            A.ice_spray(fx, hx - 12, GY - 1, seg(u, 0.25, 0.7), -1)
        pose = 'pl' if u < 0.2 else 'squat' if u < 0.42 else 'squat_sad'
        k = 0.12 * spring((u - 0.42) / 0.3, 5, 13) if u >= 0.42 else -0.04
        w = side_scene(t, 1, (pose, hx, False, k), None, fx=fx, net_over=True)
        f = A.view(w, 96, GY - 36, 8)
        bug(f, t, 0, 1, '14:32')
    elif t < T['a5']:                            # --- Б5б. Ближе: кружок комментатора находит его за сеткой (гэг)
        u = t - T['b5b']; L = T['a5'] - T['b5b']
        hx = NETX - 36
        duck = smooth(seg(u, L - 0.22, L - 0.08))
        w = side_scene(t, 1, ('squat_sad' if duck < 0.5 else 'squat_down', hx, False, 0.10 * duck, 0), None, net_over=True)
        cam = (hx + 12, GY - 50, 12)
        f = A.view(w, *cam)
        sx, sy = A.to_screen(hx + 3, GY - 62, *cam)
        telestrator(f, sx, sy, 250, 215, seg(u, 0.08, 0.5), arrow=((sx + 430, sy - 330), (sx + 250, sy - 190)))
        bug(f, t, 0, 1, '14:32')
    elif t < T['b7']:                            # --- Б6. Камера на скамейку: Дед улыбается и отмахивается; внизу окно «за воротами»
        u = t - T['a5']
        seq = [0, 1, 2, 1, 2, 1, 0]
        i = int(clamp((tq - T['a5'] - 0.06) / 0.133, 0, len(seq) - 1))
        dim = A.ded(face='joy', mouth=talk, wave=seq[i])
        hx = NETX - 36
        peek = t >= T['luch']
        w = side_scene(t, 0, ('squat_sad' if peek else 'squat_down', hx, False, -0.06 * spring((t - T['luch']) / 0.3, 5, 12) if peek else 0.08), dim,
                       ded_dy=round(1.5 * math.sin(u * 9)) if u < 1.0 else 0, net_over=True)
        f = A.view(w, DEDX - 6 + round(2 * smooth(seg(u, 0, 1.5))), GY - 46, 12)
        low = A.view(w, hx + 26, GY - 108, 8).crop((0, 1384, 1080, 1920))
        f.paste(low, (0, 1384))
        d = ImageDraw.Draw(f)
        d.rectangle([0, 1376, 1080, 1384], fill=(18, 24, 48)); d.rectangle([0, 1384, 1080, 1388], fill=(44, 200, 214))
        strap(f, t, T['a5'] + 0.1, 'ДЕД', 'ТРЕНЕР')
    else:                                        # --- Б7. Эфир: Малой встаёт из-за ворот, время на табло снова пошло
        u = t - T['b7']
        hx = NETX - 36
        if u < 0.22:
            hero = ('squat_sad', hx, False, 0.10 * smooth(u / 0.22))
        else:
            hero = ('stand', hx, False, -0.15 * spring((u - 0.22) / 0.45, 4.5, 12))
        w = side_scene(t, 0, hero, A.ded('cross', 'smirk', False), net_over=True)
        f = A.view(w, lerp(84, 89, smooth(seg(u, 0.1, 1.0))), GY - 40, 10)
        sec = 32 - int(max(0, u - 0.3) / 0.45)
        bug(f, t, T['b7'], 1, '14:%02d' % sec)
    return f


def times_b(WS):
    T = times_a(WS)
    T['rep2'] = WS[6][1] + 0.3
    T['b5'] = WS[9][1] + 0.05
    T['b5b'] = WS[10][2] + 0.22
    T['b7'] = WS[15][2] + 0.1
    return T


# ================================================================ В. РЕТРО-ИГРА
def cutin(img, sprite, t, t0, scale, y0=420, h=640, crop=None, dy=0):
    """Врезка, как в старых играх: полоса с крупным героем и бегущими линиями скорости."""
    k = clamp(math.floor((t - t0) * 30 / 2) / 2)       # въезжает рывком за 4 кадра
    if k <= 0:
        return
    band = Image.new('RGB', (1080, h), (22, 28, 60)); d = ImageDraw.Draw(band)
    for i in range(16):
        y = (i * 97) % h // 8 * 8; L = 120 + (i * 53) % 260
        x = int((i * 211 - t * 2600) % (1080 + L)) - L
        d.rectangle([x, y, x + L, y + 7], fill=(44, 200, 214) if i % 3 else (240, 244, 250))
    d.rectangle([0, 0, 1080, 15], fill=K.YELLOW); d.rectangle([0, h - 16, 1080, h], fill=K.YELLOW)
    sp = sprite if crop is None else sprite.crop(crop)
    big = sp.resize((sp.width * scale, sp.height * scale), Image.NEAREST)
    band.paste(big, ((1080 - big.width) // 2, h - 16 - big.height + dy), big)
    img.paste(band, (int(1080 * (1 - k)), y0))


def dialog(img, WS, LN, t, face, mouth):
    """Окно реплики, как в игре: портрет Деда слева, текст печатается по буквам вместе с голосом."""
    d = ImageDraw.Draw(img)
    x0, y0, x1, y1 = 54, 1124, 942, 1382
    d.rectangle([x0, y0, x1, y1], fill=(23, 20, 37)); d.rectangle([x0, y0, x1, y1], outline=K.FRAME, width=6)
    d.rectangle([x0 + 14, y0 + 14, x0 + 14 + 286, y1 - 14], fill=(112, 136, 176))
    fc = A.asset('fc_grandfather_%s_%s' % (face, 'o' if mouth else 'c'))
    big = fc.resize((280, 231), Image.NEAREST)
    img.paste(big, (x0 + 17, y1 - 14 - 231), big)
    d.rectangle([x0 + 14, y0 - 34, x0 + 110, y0], fill=K.YELLOW); K.text(d, 'ps', 22, x0 + 26, y0 - 27, 'ДЕД', (23, 20, 37))
    cur = LN[0]
    for i, ln in enumerate(LN):
        if t >= ln[0][1] - 0.05:
            cur = ln
    words = []
    for w, s, e in cur:
        n = len(w) if t >= e else int(len(w) * seg(t, s, e) + 0.999) if t >= s else 0
        words.append(w[:n])
    txt = ' '.join(x for x in words if x)
    full = ' '.join(w for w, _, _ in cur)
    lines = K.wrap('hj', 66, full, x1 - x0 - 350)
    n = len(txt); yy = y0 + 46 if len(lines) > 1 else y0 + 84
    for line in lines:
        K.text(d, 'hj', 66, x0 + 326, yy, line, K.GRAY)
        K.text(d, 'hj', 66, x0 + 326, yy, line[:max(0, n)], K.CREAM)
        n -= len(line) + 1; yy += 74
    if t > cur[-1][2] + 0.15 and int(t * 3) % 2 == 0:
        d.polygon([(x1 - 50, y1 - 44), (x1 - 26, y1 - 44), (x1 - 38, y1 - 26)], fill=K.YELLOW)


def conf_bar(img, t, segs, t0, label=True, flash=0.0):
    """Полоска уверенности из игры: иконка художницы и 10 делений."""
    k = clamp(math.floor((t - t0) * 15) / 3)
    if k <= 0:
        return
    d = ImageDraw.Draw(img); x, y = 66, int(236 - 160 * (1 - k))
    d.rectangle([x, y, x + 760, y + 100], fill=(23, 20, 37)); d.rectangle([x, y, x + 760, y + 100], outline=K.FRAME, width=6)
    ic = A.load(os.path.join(K.ART, 'designer-15dec', 'skills', 'mentality', 'composure.png')).resize((72, 72), Image.NEAREST)
    img.paste(ic, (x + 16, y + 14), ic)
    if label:
        K.text(d, 'ps', 22, x + 106, y + 14, 'УВЕРЕННОСТЬ', K.CREAM)
    col = (60, 200, 110) if segs > 5 else K.YELLOW if segs > 3 else K.RED
    if flash > 0 and int(t * 15) % 2 == 0:
        col = K.CREAM
    for i in range(10):
        bx = x + 106 + i * 63
        d.rectangle([bx, y + 48, bx + 54, y + 84], fill=col if i < segs else (52, 50, 70))


def menu(img, t, t0, items, cur, picked=False):
    k = clamp(math.floor((t - t0) * 15) / 2)
    if k <= 0:
        return
    d = ImageDraw.Draw(img); x, y, w = 150, 380, 700; h = int((44 + 86 * len(items)) * k)
    d.rectangle([x, y, x + w, y + h], fill=(23, 20, 37)); d.rectangle([x, y, x + w, y + h], outline=K.CREAM, width=6)
    if k < 1:
        return
    for i, it in enumerate(items):
        yy = y + 36 + i * 86
        on = i == cur
        if on and not (picked and int(t * 15) % 2 == 0):
            d.polygon([(x + 34, yy), (x + 34, yy + 44), (x + 66, yy + 22)], fill=K.YELLOW)
        K.text(d, 'ps', 40, x + 96, yy + 2, it, K.YELLOW if on else (150, 150, 170))


def bottom_hud(img, t, hpos, clock):
    """Низ экрана игры: мини-карта катка художницы с точками, счёт и время."""
    d = ImageDraw.Draw(img); y0 = 1404
    d.rectangle([0, y0, 1080, 1920], fill=(23, 20, 37)); d.rectangle([0, y0, 1080, y0 + 7], fill=K.FRAME)
    rink = A.asset('rink_long').rotate(90, expand=True).resize((664, 256), Image.NEAREST)
    img.paste(rink, (54, y0 + 44)); d.rectangle([48, y0 + 38, 54 + 664 + 5, y0 + 44 + 256 + 5], outline=K.CREAM, width=6)
    def dot(x, y, col, s):
        mx, my = 54 + (y - A.RY) * 0.8, y0 + 44 + (320 - x) * 0.8
        d.rectangle([mx - s - 4, my - s - 4, mx + s + 4, my + s + 4], fill=(23, 20, 37)); d.rectangle([mx - s, my - s, mx + s, my + s], fill=col)
    dot(116, 200, (29, 151, 159), 8)
    if int(t * 4) % 2 == 0:
        dot(hpos[0], hpos[1], (44, 232, 245), 10)
    K.text(d, 'ps', 26, 756, y0 + 50, 'ДОМА', (44, 232, 245)); K.text(d, 'ps', 26, 756, y0 + 150, 'ГОСТИ', K.CREAM)
    K.text(d, 'ps', 52, 930, y0 + 36, '0', K.CREAM); K.text(d, 'ps', 52, 930, y0 + 136, '1', K.RED)
    K.text(d, 'ps', 34, 756, y0 + 244, clock, K.YELLOW)
    for i in range(3):                           # кнопки приставки под экраном
        d.rectangle([120 + i * 150, y0 + 370, 220 + i * 150, y0 + 400], fill=(52, 50, 70))


def pix(v, step=2):
    """Движение целыми шагами, как у спрайта в игре."""
    return round(v / step) * step


def frame_c(t, WS, T):
    t8 = math.floor(t * 8) / 8                   # игровой такт анимации
    talk = A.talking(WS, t)
    mate = lambda n: A.ice(n, 'partner barbell')
    HX0, HY0 = 205, 198
    hpos = (HX0, HY0)
    face = 'norm'
    segs = 10; bar_on = None; bar_label = True; bar_flash = 0.0
    post = None
    if t < T['a2']:                              # --- В1. Игра: пас через пятак, шайба в своих воротах, сетка мигает
        p = seg(t, 0.03, 0.33)
        pk = (pix(lerp(HX0 - 22, 172, p)), pix(lerp(HY0 - 4, A.GLINE - 3, p)))
        name = 'ice_hero_wind_up' if t < 0.07 else 'ice_hero_throw' if t < 0.5 else 'ice_hero_feet_together'
        hop = -4 if 0.5 <= t < 0.63 else 0
        lamp = 0 if t < 0.33 else (2 if int((t - 0.33) * 8) % 2 == 0 else 1)
        w = top_scene(lamp, [(A.ice(name), HX0, HY0 + hop, True, 1.0)], pk)
        if 0.5 <= t:                             # знак «!» над головой, как в игре
            d = ImageDraw.Draw(w); d.rectangle([HX0 + 2, HY0 - 70 + hop, HX0 + 4, HY0 - 62 + hop], fill=A.RED); d.rectangle([HX0 + 2, HY0 - 60 + hop, HX0 + 4, HY0 - 58 + hop], fill=A.RED)
        f = A.view_top(w, 160, 63, 8)
        ticker3(f, t, T['a3'] - 0.3)
        face = 'norm' if t < 0.4 else 'sad'
    elif t < T['a3']:                            # --- В2. Врезка: лицо Малого крупно
        u = t - T['a2']
        w = top_scene(1, [(A.ice('ice_hero_feet_together'), HX0, HY0, True, 1.0)], (172, A.GLINE - 3))
        f = A.view_top(w, 160, 63, 8)
        f = Image.blend(f, Image.new('RGB', f.size, (16, 18, 40)), 0.62)
        fc = 'fc_hero_wow_c' if u < 0.36 else 'fc_hero_stern_c' if u < 0.44 else 'fc_hero_sad_c'
        cutin(f, A.asset(fc), t, T['a2'], 18, y0=500, h=580, dy=6 if u >= 0.44 else 0)
        ticker3(f, t, T['a3'] - 0.3)
        face = 'sad'
    elif t < T['a4']:                            # --- В3. Игра: над героем мысль с глазами, полоска уверенности падает по делениям
        u = t - T['a3']
        hits = [T['ya'], T['vseh'], T['podvel']]
        segs = max(2, 10 - sum(1 for h in hits if t >= h) - int(max(0, t - T['ya']) / 0.2))
        blink = any(h <= t < h + 0.26 for h in hits) and int(t * 15) % 2 == 0
        name = 'ice_hero_squat' if t >= T['podvel'] + 0.2 else 'ice_hero_feet_together'
        w = top_scene(1, [(A.ice(name), HX0, HY0, True, 0.0 if blink else 1.0)], (172, A.GLINE - 3))
        n = A.eyes_cloud
        fxn = sum(1 for h in hits if t >= h) + (int((t - T['podvel']) / 0.15) if t > T['podvel'] else 0)
        A.eyes_cloud(w, HX0, HY0 - 71, grow=1.0 if u > 0.1 else 0.5, n_eyes=min(6, fxn), t=t8, look=(-1, 1), scale=0.62, pixel=True)
        d = ImageDraw.Draw(w)
        for i, (bx, by) in enumerate(((HX0 - 6, HY0 - 57), (HX0 - 3, HY0 - 53))):   # хвостик мысли: пузырьки
            d.rectangle([bx, by, bx + 2 - i, by + 2 - i], fill=(48, 54, 86, 255))
        f = A.view_top(w, HX0, 88, 10)
        bar_on = T['a3']; bar_flash = 1.0 if blink else 0.0
        face = 'sad'
    elif t < T['a5']:                            # --- В4/В5. Партнёр даёт пас. Меню: курсор проезжает ПАС и БРОСОК и встаёт на ПРЯТАТЬСЯ. Он прячется за ворота
        u = t - T['a4']
        segs = 2; bar_on = 0; bar_label = False
        cur = 0 if t < T['pryach'] + 0.22 else 1 if t < T['ot'] else 2
        pick = T['shaiby_end'] - 0.05
        pp = seg(t, T['a4'] + 0.1, pick + 0.1)
        pk = (pix(lerp(142, 180, pp)), HY0 - 2)
        if t < pick + 0.2:
            actors = [(A.ice('ice_hero_squat'), HX0, HY0, True, 1.0)]
            behind = False
        else:
            v = t8 - (pick + 0.2)
            path = [(HX0, HY0), (228, 176), (228, 138), (190, 138)]
            dist = v * 150.0; hx, hy = path[-1]
            for a, b in zip(path, path[1:]):
                L = math.hypot(b[0] - a[0], b[1] - a[1])
                if dist <= L:
                    hx, hy = lerp(a[0], b[0], dist / L), lerp(a[1], b[1], dist / L); break
                dist -= L
            moving = (hx, hy) != path[-1]
            name = ('ice_hero_push_left' if int(v * 8) % 2 else 'ice_hero_push_right') if moving else 'ice_hero_squat'
            actors = [(A.ice(name), pix(hx), pix(hy), hx < 215 and hy < 140, 1.0)]
            behind = hy < 140
        actors.append((mate('ice_barbell_pass'), 116, 200, False, 1.0))
        w = top_scene(0, actors, pk, behind=behind)
        if t > pick + 0.75 and int(t * 4) % 2 == 0:                       # шайба осталась одна: над ней «?»
            d = ImageDraw.Draw(w); qx, qy = pk[0] + 4, pk[1] - 14
            for dx, dy in ((0, 0), (1, 0), (2, 0), (3, 1), (3, 2), (2, 3), (1, 4), (1, 6)):
                d.point((qx + dx, qy + dy), fill=A.DARK)
        hpos = (actors[0][1], actors[0][2])
        f = A.view_top(w, 160, round(lerp(63, 40, smooth(seg(t, pick + 0.3, pick + 0.9)))), 8)
        if T['a4'] + 0.12 <= t < pick + 0.2:
            menu(f, t, T['a4'] + 0.12, ['ПАС', 'БРОСОК', 'ПРЯТАТЬСЯ'], cur, picked=t >= pick)
            bar_on = None
        face = 'norm'
    elif t < T['c7']:                            # --- В6. Врезка: Дед улыбается и отмахивается; полоска получает деления
        u = t - T['a5']
        hpos = (190, 138)
        w = top_scene(0, [(A.ice('ice_hero_squat'), 190, 138 - (2 if t >= T['luch'] else 0), True, 1.0), (mate('ice_barbell_feet_together'), 116, 200, False, 1.0)], (180, HY0 - 2), behind=True)
        f = A.view_top(w, 160, 40, 8)
        f = Image.blend(f, Image.new('RGB', f.size, (16, 18, 40)), 0.62)
        seq = [0, 1, 2, 1, 2, 1, 0]
        i = int(clamp((t8 - T['a5']) / 0.125, 0, len(seq) - 1))
        cutin(f, A.ded(face='joy', mouth=talk, wave=seq[i]), t, T['a5'], 12, y0=560, h=540, crop=(0, 0, 52, 42))
        segs = 2 + sum(1 for k in (T['luch'], T['luch'] + 0.2, T['iz']) if t >= k)
        bar_on = 0; bar_label = False; bar_flash = 1.0 if any(k <= t < k + 0.15 for k in (T['luch'], T['luch'] + 0.2, T['iz'])) else 0
        face = 'joy'
    else:                                        # --- В7. Игра: мысль рассыпается на пиксели, Малой выезжает из-за ворот к шайбе
        u = t - T['c7']
        v = max(0.0, t8 - T['c7'] - 0.35)
        path = [(190, 138), (228, 138), (228, 176), (202, 196)]
        dist = v * 120.0; hx, hy = path[-1]
        for a, b in zip(path, path[1:]):
            L = math.hypot(b[0] - a[0], b[1] - a[1])
            if dist <= L:
                hx, hy = lerp(a[0], b[0], dist / L), lerp(a[1], b[1], dist / L); break
            dist -= L
        moving = v > 0 and (hx, hy) != path[-1]
        name = ('ice_hero_push_left' if int(v * 8) % 2 else 'ice_hero_push_right') if moving else ('ice_hero_squat' if v == 0 else 'ice_hero_feet_together')
        w = top_scene(0, [(A.ice(name), pix(hx), pix(hy), not moving or hy > 150, 1.0), (mate('ice_barbell_feet_together'), 116, 200, False, 1.0)],
                      (180, HY0 - 2), behind=hy < 140)
        d = ImageDraw.Draw(w)
        if u < 0.35:
            for i in range(10):                  # пиксели мысли разлетаются
                a = i * 0.63; r = 4 + 44 * u
                d.rectangle([190 + math.cos(a) * r, 80 + math.sin(a) * r * 0.6 - 10, 191 + math.cos(a) * r, 81 + math.sin(a) * r * 0.6 - 10], fill=(48, 54, 86, 255))
        hpos = (hx, hy)
        f = A.view_top(w, 164, round(lerp(40, 63, smooth(seg(v, 0.2, 0.9)))), 8)
        segs = 5 + (1 if u > 1.0 else 0); bar_on = 0; bar_label = False; bar_flash = 1.0 if 1.0 < u < 1.15 else 0
        face = 'smirk'
    if bar_on is not None:
        conf_bar(f, t, segs, bar_on, bar_label, bar_flash)
    bottom_hud(f, t, hpos, '14:32')
    dialog(f, WS, T['LN'], t, face, talk)
    return f


def times_c(WS):
    T = times_b(WS)
    T['ot'] = WS[9][1]; T['shaiby_end'] = WS[10][2]; T['iz'] = WS[14][1]
    T['c7'] = WS[15][2] + 0.1
    return T


# ================================================================ звук
SR = 48000


def _env(n, a=0.003, r=None):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    nr = n - na if r is None else min(n, int(r * SR))
    if nr > 0:
        e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e


def _lp(x, a):
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s += a * (x[i] - s); y[i] = s
    return y


def s_thud(f=85, dur=0.22, seed=1):
    n = int(dur * SR); t = np.arange(n) / SR; r = np.random.default_rng(seed)
    return (np.sin(2 * np.pi * f * t * (1 - 0.6 * t / dur)) + 0.35 * _lp(r.uniform(-1, 1, n), 0.2)) * _env(n, 0.002)


def s_noise(dur, a=0.5, seed=2, hp=False):
    n = int(dur * SR); x = np.random.default_rng(seed).uniform(-1, 1, n); l = _lp(x, a)
    return (x - l if hp else l) * _env(n, 0.02)


def s_tone(f0, f1, dur, kind='sin'):
    n = int(dur * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * (f0 * t + (f1 - f0) * t * t / (2 * dur))
    x = np.sin(ph) if kind == 'sin' else np.sign(np.sin(ph)) * 0.6
    return x * _env(n, 0.003)


def s_horn(dur=0.55):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(((t * f) % 1.0 - 0.5) for f in (196, 247, 294))
    return _lp(x, 0.12) * _env(n, 0.02, 0.25)


def build_audio(kind, voice_wav, WS, T, total, out):
    import golos as G, muzyka as M
    v = np.array(G.read_wav(voice_wav), dtype=np.float64) / 32768.0
    v = v[int(LEAD * SR):]                                   # срез только тишины перед первым словом
    v[:int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))
    v = v / np.max(np.abs(v)) * 0.7
    n = int(total * SR)
    mix = np.zeros(n); mix[:len(v)] += v[:n]
    rng = np.random.default_rng(7)
    amb = _lp(_lp(rng.uniform(-1, 1, n), 0.04), 0.04)        # гул арены: непрерывный, без склеек
    amb = amb / np.max(np.abs(amb)) * (0.030 + 0.008 * np.sin(np.arange(n) / SR * 1.3))
    mix += amb

    def add(x, t, g):
        s = int(t * SR)
        if s < n:
            x = x[:n - s]; mix[s:s + len(x)] += x * g

    if kind == 'a':
        add(s_thud(80), 0.30, 0.22); add(s_horn(0.5), 0.33, 0.035)
        for k in ('ya', 'vseh', 'podvel'):
            add(s_tone(300, 220, 0.09), T[k], 0.05)
        add(s_thud(55, 0.3), T['podvel'] + 0.4, 0.2)
        add(s_noise(0.45, 0.6, 3, hp=True), T['a4'] + 0.02, 0.05)
        add(s_noise(0.3, 0.7, 4, hp=True), T['pryach'] + 0.36, 0.09)
        for a in (0.28, 0.50):
            add(s_tone(900, 500, 0.04) + 0.6 * s_thud(180, 0.04)[:int(0.04 * SR)], T['a4b'] + a, 0.16)
        add(s_tone(700, 400, 0.05), T['a4c'] + 0.22, 0.10)
        for a in (0.19, 0.46):
            add(s_noise(0.16, 0.25, 5), T['a5'] + a, 0.10)
        add(s_tone(350, 900, 0.09), T['a6'] + 0.38, 0.10)
        add(s_noise(0.2, 0.7, 6, hp=True), T['a6'] + 0.72, 0.05)
    elif kind == 'b':
        add(s_thud(80), 0.30, 0.2); add(s_horn(0.6), 0.33, 0.05)
        add(s_noise(0.3, 0.12, 8), T['a3'] - 0.03, 0.22); add(s_thud(50, 0.35), T['a3'] + 0.1, 0.16)      # перебивка повтора
        add(s_thud(60, 0.5) * 0.8, T['a3'] + (T['rep2'] - T['a3']) * 0.72, 0.14)                              # замедленный удар в сетку
        add(s_noise(0.2, 0.12, 9), T['a4'] - 0.02, 0.14)
        for i in range(4):
            add(s_noise(0.14, 0.7, 10 + i, hp=True), T['a4'] + 0.05 + i * 0.3, 0.05)
        add(s_noise(0.35, 0.7, 4, hp=True), T['b5'] + 0.25, 0.1)
        add(s_tone(1500, 1900, 0.3) * 0.5, T['b5b'] + 0.08, 0.035)                                            # маркер комментатора
        for a in (0.19, 0.46):
            add(s_noise(0.16, 0.25, 5), T['a5'] + a, 0.09)
        for i in range(3):
            add(s_tone(1200, 1200, 0.025, 'sq'), T['b7'] + 0.3 + i * 0.45, 0.05)                              # время пошло
    else:
        bed = M.bed(total, bpm=120)
        mix += bed[:n] * 0.11
        sq = lambda f, d=0.06: s_tone(f, f, d, 'sq')
        add(sq(180, 0.1), 0.33, 0.12); add(sq(120, 0.16), 0.43, 0.12)                                         # гол в свои: «бу-бу»
        add(sq(990, 0.05), 0.5, 0.07)
        add(s_noise(0.12, 0.3, 3), T['a2'], 0.1)
        notes = [660, 622, 587, 554, 523, 494, 466, 440]
        for i in range(8):                                                                                    # полоска падает: нисходящая гамма
            add(sq(notes[i], 0.07), T['ya'] + i * 0.2, 0.06)
        for k in (T['a4'] + 0.12, T['pryach'] + 0.22, T['ot']):
            add(sq(880, 0.035), k, 0.07)
        add(sq(660, 0.06), T['shaiby_end'] - 0.05, 0.08); add(sq(990, 0.1), T['shaiby_end'] + 0.02, 0.08)
        for i in range(6):
            add(s_noise(0.05, 0.6, 20 + i, hp=True), T['shaiby_end'] + 0.2 + i * 0.125, 0.05)
        add(s_noise(0.12, 0.3, 3), T['a5'], 0.1)
        for i, k in enumerate((T['luch'], T['luch'] + 0.2, T['iz'])):
            add(sq(523 * (1.26 ** i), 0.07), k, 0.06)
        for i, f in enumerate((523, 659, 784)):
            add(sq(f, 0.08), T['c7'] + 1.0 + i * 0.08, 0.07)
    fade = int(0.3 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
    raw = os.path.join(out, 'mix_raw_%s.wav' % kind)
    import wave
    with wave.open(raw, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())

    def loud(path):
        r = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                           capture_output=True, text=True).stderr
        return json.loads(r[r.rindex('{'):r.rindex('}') + 1])
    m = loud(raw)
    g = -14.0 - float(m['input_i'])
    fin = os.path.join(out, 'mix_%s.wav' % kind)
    G.ff('-i', raw, '-af', 'volume=%.2fdB,alimiter=limit=0.84:level=false:attack=3:release=60,aresample=48000' % g, '-ac', '2', fin)
    m2 = loud(fin)
    g2 = min(-14.0 - float(m2['input_i']), -1.5 - float(m2['input_tp']))
    if abs(g2) > 0.1:
        fin2 = os.path.join(out, 'mix_%s_g.wav' % kind)
        G.ff('-i', fin, '-af', 'volume=%.2fdB' % g2, fin2); fin = fin2
    m3 = loud(fin)
    print('звук %s: %.1f LUFS, пик %.1f dBTP' % (kind, float(m3['input_i']), float(m3['input_tp'])))
    return fin, v


def wave_picture(path, v, WS, title):
    """Форма волны голоса: слова, паузы и самый резкий скачок между соседними отсчётами (щелчок был бы виден)."""
    Wd, Hh = 1800, 520
    im = Image.new('RGB', (Wd, Hh), (20, 24, 40)); d = ImageDraw.Draw(im)
    dur = len(v) / SR; x0, x1, mid, amp = 40, Wd - 40, 250, 150
    X = lambda t: x0 + (x1 - x0) * t / dur
    for i, (w, s, e) in enumerate(WS):
        d.rectangle([X(s), mid - amp - 10, X(e), mid + amp + 10], fill=(34, 44, 72))
        K.text(d, 'hj', 26, X(s), mid + amp + 16 + (i % 2) * 24, w, K.CREAM)
    for i in range(len(WS) - 1):
        gap = WS[i + 1][1] - WS[i][2]
        if gap > 0.25:
            d.rectangle([X(WS[i][2]), mid - amp - 34, X(WS[i + 1][1]), mid - amp - 14], fill=(60, 136, 72))
            K.text(d, 'hj', 26, X(WS[i][2]) + 4, mid - amp - 62, 'пауза %.2f с (как в записи)' % gap, (140, 230, 150))
    cols = x1 - x0; step = len(v) / cols
    for c in range(cols):
        s = v[int(c * step):int((c + 1) * step)]
        if len(s):
            d.line([(x0 + c, mid - s.max() * amp / 0.7), (x0 + c, mid - s.min() * amp / 0.7)], fill=(44, 232, 245))
    jump = np.abs(np.diff(v)); j = int(jump.argmax())
    K.text(d, 'hj', 30, 40, 10, title, K.YELLOW)
    wj = next((w for w, s, e in WS if s <= j / SR <= e), None)
    K.text(d, 'hj', 26, 40, Hh - 56, 'Запись одна, склеек внутри нет: срезано только %.2f с тишины до первого слова, вход плавный (4 мс). Самый резкий скачок соседних отсчётов %.3f на %.2f с: %s.'
           % (LEAD, jump.max() / 0.7, j / SR, ('внутри слова «%s», это звук речи, не стык' % wj.strip('«»?.,:')) if wj else 'ВНЕ слова, проверить на слух'), K.CREAM)
    im.save(path)



# ================================================================ сборка
def render(name, frame_fn, WS, LN, T, total, out_dir, sub=True):
    tmp = os.path.join(out_dir, 'video_%s.mp4' % name)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1080x1920', '-r', '30', '-i', '-',
                          '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-preset', 'medium', tmp], stdin=subprocess.PIPE)
    n = int(round(total * 30))
    for i in range(n):
        t = i / 30.0
        f = frame_fn(t, WS, T)
        if sub:
            A.subtitle(f, LN, t)
        p.stdin.write(f.tobytes())
    p.stdin.close(); p.wait()
    return tmp


def still(frame_fn, t, WS, LN, T, sub=True):
    f = frame_fn(t, WS, T)
    if sub:
        A.subtitle(f, LN, t)
    return f


PROBES = {'a': (frame_a, times_a, 'А мультфильм'), 'b': (frame_b, times_b, 'Б трансляция'), 'c': (frame_c, times_c, 'В ретро-игра')}

if __name__ == '__main__':
    voice, words, out = sys.argv[1:4]
    which = sys.argv[4:] or list(PROBES)
    os.makedirs(out, exist_ok=True)
    WS, LN = load_words(words)
    total = WS[-1][2] + 1.25
    for k in which:
        fn, tf, title = PROBES[k]
        T = tf(WS); T['LN'] = LN
        if os.environ.get('SHEET'):
            step = float(os.environ['SHEET'])
            n = int(total / step) + 1
            cols = 10; rows = (n + cols - 1) // cols
            S = Image.new('RGB', (cols * 218, rows * 396), (10, 10, 16)); d = ImageDraw.Draw(S)
            for i in range(n):
                f = still(fn, i * step, WS, LN, T, sub=k != 'c').resize((216, 384), Image.BILINEAR)
                S.paste(f, ((i % cols) * 218, (i // cols) * 396 + 12)); d.text(((i % cols) * 218 + 4, (i // cols) * 396), '%.2f' % (i * step), fill=(255, 255, 0))
            S.save(os.path.join(out, 'sheet_%s.jpg' % k), quality=88)
        else:
            vid = render(k, fn, WS, LN, T, total, out, sub=k != 'c')
            aud, v = build_audio(k, voice, WS, T, total, out)
            stamp = os.environ.get('STAMP') or datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=3))).strftime('%d.%m.%Y %H-%M')
            final = os.path.join(out, 'Проба стиля %s (%s).mp4' % (title, stamp))
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vid, '-i', aud, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
                            '-movflags', '+faststart', '-shortest', final], check=True)
            wave_picture(os.path.join(out, 'zvuk-%s.png' % k), v, WS, 'Голос Деда в пробе «%s»: одна запись, слова и паузы' % title)
            print(final)
