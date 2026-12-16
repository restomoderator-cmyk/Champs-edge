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
import kadry_lib as KL
from functools import lru_cache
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
    """Туча-мысль: сколько пар глаз."""
    n = sum(1 for k in (T['ya'], T['vseh'], T['podvel']) if t >= k)
    if t > T['podvel']:
        n = min(8, 3 + int((t - T['podvel']) / 0.11))
    return n


# ---------------------------------------------------------------- кадры из библиотеки kadry-lib
POSES = KL._poses()


@lru_cache(maxsize=600)
def hero(name, emo=None, view=None):
    """Кадр Малого: (картинка с опорой «низ по центру», опорные точки относительно коньков, герой смотрит вправо)."""
    if not name.startswith('maloy_'):
        im = A.hero(name)
        return im, dict(golova=(0, 62), kryuk=(20, 2))
    kw = dict(POSES[name][2])
    if emo: kw['emo'] = emo
    if view: kw['view'] = view
    im, an = KL.maloy(**kw)
    out = Image.new('RGBA', (104, 100)); out.alpha_composite(im.crop((0, 0, 96, 100)), (8, 0))
    kr = an.get('kryuk', [70, 98])
    return out, dict(golova=(an['golova'][0] - 44, 100 - an['golova'][1]), kryuk=(kr[0] - 44, 100 - kr[1]))


KITS = {}


def kit(kind):
    """Форма массовки: партнёр (красная полоса на шлеме) и соперник (красная форма)."""
    if not KITS:
        KITS['partner'] = dict(head=KL.helmet_stripe(KL.face(KL.head_profile(), 'profil', 'norm'), KL.R_))
        KITS['sopernik'] = dict(jersey=KL.R_, shade=KL.n_, sock=KL.R_, head=KL.helmet_stripe(KL.face(KL.head_profile(), 'profil', 'reshimost'), KL.N_))
        KITS['sopernik_rad'] = dict(KITS['sopernik'], head=KL.helmet_stripe(KL.face(KL.head_profile(), 'profil', 'smeh'), KL.N_))
    return KITS[kind]


@lru_cache(maxsize=200)
def other(kind, name):
    """Кадр другого игрока (та же кукла, другая форма), непрозрачный."""
    kw = dict(POSES[name][2]); kw.pop('emo', None)
    im, an = KL.maloy(kit=kit(kind), **kw)
    out = Image.new('RGBA', (104, 100)); out.alpha_composite(im.crop((0, 0, 96, 100)), (8, 0))
    kr = an.get('kryuk', [70, 98])
    return out, kr[0] - 44


VX = 206                                         # где соперник принимает шайбу


def vrag(t, T):
    """Соперник в первой сцене: принял подарок, бросил, радуется, уехал. (вид формы, кадр, x, flip, прыжок)"""
    g = T['gol']
    if t < 0.45:
        return 'sopernik', 'maloy_beg_%d' % (int(t / 0.1) % 4 + 1), lerp(VX + 26, VX, out_cubic(t / 0.45)), True, 0
    if t < 0.66:
        return 'sopernik', 'maloy_brosok_1', VX + 1, True, 0
    if t < 0.80:
        return 'sopernik', 'maloy_brosok_3', VX - 2, True, 0
    if t < g + 0.05:
        return 'sopernik', 'maloy_brosok_4', VX - 3, True, 0
    if t < T['a3']:
        u = t - g - 0.05
        return 'sopernik_rad', 'maloy_radost_1', VX - 3, True, round(5 * abs(math.sin(u * 9)))
    u = t - T['a3']
    return 'sopernik_rad', 'maloy_beg_%d' % (int(u / 0.1) % 8 + 1), VX - 3 + 70 * u, False, 0


def extras(act, t, T):
    """Другие игроки: непрозрачные, в стороне от героя или на дальней дорожке за ним."""
    if t < T['a3'] + 1.2:                        # соперник
        kind, name, x, flip, air = vrag(t, T)
        if x < A.SW + 30:
            A.put(act, other(kind, name)[0], x, GY - air, flip=flip)
    if 3.0 <= t < 6.0:                           # партнёр справа: подъехал, отдал Малому шайбу, укатил
        if t < T['a4'] - 0.1:
            name, x = 'maloy_beg_%d' % (int(t / 0.1) % 4 + 1), lerp(262, 236, out_cubic(seg(t, 3.0, T['a4'] - 0.1)))
        elif t < T['a4'] + 0.5:
            name, x = ('maloy_pas_2' if t < T['a4'] + 0.1 else 'maloy_pas_3'), 236
        else:
            u = t - T['a4'] - 0.5; name, x = 'maloy_beg_%d' % (int(u / 0.1) % 8 + 1), 236 + 50 * u
        A.put(act, other('partner', name)[0], x, GY - 3, flip=t < T['a4'] + 0.5)

def vapor(fx, head, flip, t, phase=0.0):
    """Пар изо рта: три кадра, потом пауза."""
    u = ((t + phase) % 1.0) / 0.45
    if u >= 1:
        return
    im, _ = KL.kadr('fx_par_%d' % (int(u * 3) + 1))
    d = -1 if flip else 1
    A.put(fx, im, head[0] + d * 19, head[1] + 15, flip=flip)


def spray_fx(fx, x, k, d):
    if 0 < k < 1:
        im, _ = KL.kadr('fx_bryzgi_%d' % (1 + min(2, int(k * 3))))
        A.put(fx, im, x + d * 18, GY, flip=(d < 0))


def acting(t, T):
    """Игра Малого в боковом мире: (кадр, эмоция, вид, x, flip, сжатие, шайба, брызги)."""
    emo = view = None; k = 0.0; spray = None; flip = True; hx = HX
    PN = NETX - 9
    MX = HX - 1
    if t < T['a2']:                              # ошибка: отдал шайбу прямо на клюшку соперника, тот забил
        g = T['gol']; flip = False; hx = MX
        kr = lambda n: hero(n)[1]['kryuk'][0]
        if t < 0.18:
            name, k = 'maloy_pas_1', 0.06
        elif t < 0.30:
            name, k = 'maloy_pas_2', -0.05
        elif t < 0.52:
            name = 'maloy_pas_3'
        elif t < 0.74:
            name, emo, k = 'maloy_tormoz_1', 'udivlenie', -0.12 * spring((t - 0.52) / 0.3, 4, 12)
        elif t < g:
            name, emo, flip = 'maloy_vybil_1', 'strah', True
        else:
            name, emo, flip, k = 'maloy_tormoz_2', 'strah', True, 0.07 * spring((t - g) / 0.3, 5, 12)
        vb = VX - other('sopernik', 'maloy_brosok_1')[1] + 6
        if t < 0.22:
            pk = (hx + kr(name) - 4, GY - 1, 0)
        elif t < 0.45:
            pk = (lerp(hx + 28, vb, seg(t, 0.22, 0.45)), GY - 1, 1)
        elif t < 0.70:
            pk = (vb + (5 if t < 0.66 else 0), GY - 1, 0)
        else:
            p = seg(t, 0.70, g); pk = (lerp(vb, PN, p), GY - 1, 2 if p < 1 else 0)
    elif t < T['a3']:                            # «и думаешь»: оглядывается на трибуны и никнет
        u = t - T['a2']; hx = HX + 5; pk = (PN, GY - 1, 0)
        if u < 0.22:
            name, emo = 'maloy_tormoz_3', 'strah'
        elif u < 0.55:
            name, emo, view, k = 'maloy_povorot_2', 'strah', '34', -0.05 * spring((u - 0.22) / 0.3, 5, 12)
        elif u < 0.75:
            name, emo, view = 'maloy_povorot_2', 'styd', '34'
        else:
            name, emo = 'maloy_ponik_1', 'styd'
    elif t < T['a4']:                            # «Я всех подвёл»: туча давит, он сжимается
        hx = HX + 5; pk = (PN, GY - 1, 0)
        if t < T['vseh']:
            name = 'maloy_ponik_1'
        elif t < T['podvel'] + 0.3:
            name, k = 'maloy_ponik_2', 0.05 * spring((t - T['vseh']) / 0.3, 5, 12)
        else:
            name, emo, k = 'maloy_pryachetsya_1', 'styd', 0.09 * spring((t - T['podvel'] - 0.3) / 0.35, 5, 13)
    elif t < T['a5']:                            # шайба едет к нему: заметил, отвернулся, уехал, рука на шлем
        u = t - T['a4']; tu = T['pryach'] - T['a4']
        p = out_cubic(seg(u, 0.0, 0.55)); hx = HX + 5
        pk = (lerp(HX + 96, HX + 32, p), GY - 1, 2 if p < 0.7 else 0)
        if u < tu:
            name, emo = 'maloy_pryachetsya_1', 'styd'
        elif u < tu + 0.26:
            name, emo, flip, k = 'maloy_vybil_1', 'strah', False, -0.12 * spring((u - tu) / 0.3, 4, 12)
        elif u < tu + 0.36:
            name, emo, flip, k, hx = 'maloy_tormoz_1', 'strah', False, 0.08, HX + 7
        elif u < tu + 0.80:
            q = seg(u, tu + 0.36, tu + 0.80); hx = HX + 5 - 12 * out_cubic(q)
            name, emo = 'maloy_beg_%d' % (1 + int(q * 3.99)), 'strah'; spray = (hx + 14, q, 1)
        else:
            hx = HX - 7; name, emo = 'maloy_pryachetsya_2', 'styd'; k = 0.07 * spring((u - tu - 0.8) / 0.3, 5, 13)
        if t >= T['a4b']:                        # гэг: шайба подкрадывается и стучит в конёк
            v = t - T['a4b']; taps = [0.28, 0.50, 1.02]
            back = sum((1 - seg(v, a - 0.10, a)) * (a - 0.10 <= v < a) for a in taps)
            b = sum(spring((v - a) / 0.16, 6, 20) * (v >= a) for a in taps)
            pk = (lerp(HX + 32, hx + 15, smooth(seg(v, 0.0, 0.2))) + 3 * back, GY - 1, 0); hx = hx - round(b)
    elif t < T['a6']:                            # Дед говорит: выглядывает
        hx = HX - 7; pk = (hx + 15, GY - 1, 0)
        if t < T['luch']:
            name, emo = 'maloy_pryachetsya_2', 'styd'
        elif t < T['luch'] + 0.2:
            name, emo, flip, k = 'maloy_pryachetsya_1', 'udivlenie', False, -0.08 * spring((t - T['luch']) / 0.3, 5, 12)
        else:
            name, emo, flip = 'maloy_vybil_1', 'udivlenie', False
    else:                                        # встаёт, улыбается, забирает шайбу и едет
        u = t - T['a6']; flip = False; hx = HX - 7; pk = (hx + 15, GY - 1, 0)
        if u < 0.25:
            name, emo = 'maloy_vybil_1', 'udivlenie'
        elif u < 0.62:
            name, emo, k = 'maloy_padenie_4', 'norm', -0.07 * spring((u - 0.25) / 0.3, 5, 12)
        elif u < 1.0:
            name, emo, view, k = 'maloy_povorot_3', 'radost', '34', -0.10 * spring((u - 0.62) / 0.4, 4.5, 12)
        elif u < 1.16:
            name, emo, k = 'maloy_vybil_1', 'reshimost', 0.10
        else:
            q = u - 1.16; name = 'maloy_beg_%d' % (int(q / 0.1) % 8 + 1)
            hx = hx + 34 * q * q + 10 * q
            pk = (max(pk[0], hx + hero(name)[1]['kryuk'][0] - 4), GY - 1, 0)
    return name, emo, view, hx, flip, k, pk, spray


def ded_act(t, T, talk):
    """Игра Деда у борта: (картинка, сдвиг головы)."""
    L = lambda n: KL.kadr(n)[0]
    dy = 0; face = None
    if t < T['gol'] - 0.1:
        im = L('ded_termos_1')
    elif t < T['a2']:
        im, face = A.ded('cross', 'sad', talk), 'sad'; dy = round(2 * spring((t - T['gol']) / 0.4, 5, 12))
    elif t < T['pryach']:
        im, face = A.ded('cross', 'norm', talk), 'norm'
    elif t < T['pryach'] + 0.7:
        im = L('ded_palec_2' if int((t - T['pryach']) / 0.18) % 2 else 'ded_palec_1')
    elif t < T['a5']:
        im, face = A.ded('cross', 'norm', talk), 'norm'
    elif t < T['a6']:
        seq = [0, 1, 2, 1, 2, 1, 0]
        i = int(clamp((twos(t) - T['a5'] - 0.06) / 0.133, 0, len(seq) - 1))
        im = A.ded(face='joy', mouth=talk, wave=seq[i]); dy = round(1.5 * math.sin((t - T['a5']) * 9)) if t - T['a5'] < 1.0 else 0
    else:
        u = t - T['a6']
        if u < 0.45:
            im = A.ded('cross', 'joy', talk)
        elif u < 1.15:
            im = L('ded_hlopok_2' if int((u - 0.45) / 0.12) % 2 else 'ded_hlopok_1')
        else:
            im = L('ded_termos_2' if u > 1.35 else 'ded_termos_1')
    if face and not talk and (t % 2.3) < 0.12:   # моргает
        im = im.copy(); im.alpha_composite(L('ded_lico_%s_morg' % face).crop((8, 10, 32, 15)), (8, 10))
    return im, dy


def stage(t, T, talk, sq=True, pixel=False, cloud=True):
    """Боковой мир в момент t со всем движением: (картинка мира, сведения о герое)."""
    name, emo, view, hx, flip, k, pk, spray = acting(t, T)
    g = T['gol']
    lamp = 0 if t < g else 2 if t < g + 0.12 or (int((t - g) / 0.45) % 2 == 0 and t < 3.0) else 1
    cheer = g <= t < T['a3']
    world = A.side_bg(lamp, int(t / (0.2 if cheer else 0.5)) % 2, 'cheer' if cheer else 'calm').copy()
    if t >= T['a3']:                             # в первой сцене борт пустой: всё внимание на ошибку
        dim, ddy = ded_act(t, T, talk)
        A.ded_board(world, dim, DEDX, ddy)
    act = Image.new('RGBA', world.size); fx = Image.new('RGBA', world.size)
    extras(act, t, T)
    bulge = spring((t - g) / 0.5, 4, 18) if t >= g else 0
    A.net(act, bulge, front=False)
    im, an = hero(name, emo, view)
    sx, sy = squash(k if sq else 0)
    A.put(act, im, hx, GY, sx=sx, sy=sy, flip=flip)
    if pk:
        A.puck(act, *pk)
        if pk[2] and t < T['a2']:                  # след за шайбой, чтобы её полёт читался
            dd = ImageDraw.Draw(act); sgn = 1 if t > 0.5 else -1
            for i in range(4):
                x0 = pk[0] + sgn * (6 + i * 6)
                dd.rectangle([x0, GY - 2, x0 + 3, GY - 2], fill=(24, 20, 37, 255 - i * 50))
    w = A.finish_side(world, act, shadows=[(round(hx), 15)])
    A.net(w, bulge, back=False)
    d = -1 if flip else 1
    head = (hx + d * an['golova'][0], GY - an['golova'][1])
    if spray:
        spray_fx(fx, *spray)
    vapor(fx, head, flip, t)
    press = 0.0
    if cloud:
        if T['a3'] <= t < T['a4']:
            press = in_cubic(seg(t, T['podvel'] + 0.05, T['podvel'] + 0.4))
            A.eyes_cloud(fx, hx - 2, GY - 100 + 13 * press, grow=seg(t - T['a3'], 0.0, 0.42), n_eyes=cloud_state(t, T), t=t, look=(-1, 1), press=0.5 * press, pixel=pixel)
        elif T['a4'] <= t < T['a6']:
            peek = t >= T['luch']
            sc = 0.62 if not peek else lerp(0.62, 0.4, out_back(seg(t, T['luch'], T['luch'] + 0.25)))
            A.eyes_cloud(fx, head[0] - d * 2, head[1] - 34, n_eyes=2 if peek else 4, t=t, look=(1, -1 if peek else 1), scale=sc, pixel=pixel)
        elif t >= T['a6']:
            u = t - T['a6']
            if u < 0.38:
                A.eyes_cloud(fx, head[0], head[1] - 34 - 6 * u, n_eyes=1 if u < 0.2 else 0, t=t, look=(1, -1), scale=lerp(0.4, 0.26, seg(u, 0, 0.38)), pixel=pixel)
            elif u < 0.85:
                A.poof(fx, head[0], head[1] - 37, seg(u, 0.38, 0.85))
    w.alpha_composite(fx)
    return w, dict(hx=hx, head=head, flip=flip, pk=pk, press=press, name=name)


def frame_a(t, WS, T):
    talk = A.talking(WS, t)
    w, S = stage(t, T, talk)
    hx, head = S['hx'], S['head']
    if t < T['a3'] - 0.55:                       # А1. Общий: пас назад, шайба в своих воротах, тормозит
        cam = (lerp(163, 160, smooth(seg(t, 0.1, 0.9))), GY - 36, 8)
    elif t < T['a3']:                            # А2. Крупно: оглянулся в три четверти, поник, пар изо рта
        cam = (round(head[0]) - 2, round(head[1]) + 8, 18)
    elif t < T['a4']:                            # А3. Мысль: туча с глазами растёт и давит; мимо катят соперники
        w = A.spotlight(w, HX + 5, GY - 50, 38, dark=0.55 * smooth(seg(t, T['a3'], T['a3'] + 0.7)))
        cam = (HX + 5, GY - 30 + round(3 * S['press']), 10)
    elif t < T['a4b']:                           # А4. Шайба едет к нему: заметил, отвернулся, уехал
        cam = (lerp(158, 146, smooth(seg(t, T['a4'] + 0.2, T['a4b']))), GY - 30, 10)
    elif t < T['a4c']:                           # А4б. У самого льда: шайба стучит в конёк (гэг)
        cam = (HX + 2, GY - 25, 12)
    elif t < T['a5']:                            # А4в. Крупно: перчатка на шлеме, туча сверху
        cam = (round(head[0]) + 2, round(head[1]) + 4, 18)
    elif t < T['a6']:                            # А5. Дед отмахивается, Малой выглядывает
        cam = (148, GY - 33, 9)
    else:                                        # А6. Туча лопнула: встал, улыбнулся, поехал с шайбой; Дед хлопает
        cam = (lerp(138, 158, smooth(seg(t, T['a6'] + 0.9, T['a6'] + 1.6))), GY - 30, 10)
    A.foreground(w)
    f = A.view(w, *cam)
    if t < T['a3']:
        A.title3(f, t, out=T['a3'] - 0.3)
    if T['a5'] <= t < T['a6'] + 0.2:
        A.plate(f, 'БЫВАЕТ С *ЛУЧШИМИ*', 236, t, T['a5'] + 0.1, tilt=True)
    return f


def times_a(WS):
    w = {i: WS[i][1] for i in range(len(WS))}
    return dict(gol=WS[1][2], a2=w[2] - 0.02, a3=w[4] - 0.04, ya=w[4], vseh=w[5], podvel=w[6], a4=w[7] - 0.06, pryach=w[8],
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


def side_scene(t, lamp, hero_args, ded_im=None, ded_dy=0, pk=None, bulge=0.0, fx=None, net_over=False, tint=0.0, fg=True, mass=True):
    """Боковой мир для трансляции. hero_args: (кадр или (кадр, эмоция, вид), x, flip, сжатие). Возвращает (мир, голова)."""
    world = A.side_bg(lamp, int(t / 0.5) % 2, 'calm').copy()
    if ded_im is not None:
        A.ded_board(world, ded_im, DEDX, ded_dy)
    act = Image.new('RGBA', world.size)
    if not net_over:
        A.net(act, bulge, front=False)
    pose, hx, flip, k_sq = hero_args[:4]
    sx, sy = squash(k_sq)
    im, an = hero(*((pose,) if isinstance(pose, str) else pose))
    if tint:
        im = A.tint(im, (255, 80, 90), tint)
    A.put(act, im, hx, GY, sx=sx, sy=sy, flip=flip)
    if net_over:
        A.net(act, bulge, front=False)
    if pk:
        A.puck(act, *pk)
        if pk[2] and t < T['a2']:                  # след за шайбой, чтобы её полёт читался
            dd = ImageDraw.Draw(act); sgn = 1 if t > 0.5 else -1
            for i in range(4):
                x0 = pk[0] + sgn * (6 + i * 6)
                dd.rectangle([x0, GY - 2, x0 + 3, GY - 2], fill=(24, 20, 37, 255 - i * 50))
    w = A.finish_side(world, act, shadows=[(round(hx), 15)])
    A.net(w, bulge, back=False)
    d = -1 if flip else 1
    head = (hx + d * an['golova'][0], GY - an['golova'][1])
    vfx = Image.new('RGBA', world.size); vapor(vfx, head, flip, t); w.alpha_composite(vfx)
    if fx is not None:
        w.alpha_composite(fx)
    if fg:
        A.foreground(w)
    return w, head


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
    talk = A.talking(WS, t)
    mate = lambda n: A.ice(n, 'partner barbell')
    BX = NETX - 36                               # место за воротами
    if t < T['a2']:                              # --- Б1. Эфир, камера сверху: пас через свой пятак, шайба в воротах
        g = T['gol']
        p = seg(t, 0.33, g)
        pk = (lerp(206, 172, p), lerp(196, A.GLINE - 3, p))
        him = A.ice('ice_hero_wind_up') if t < 0.2 else A.ice('ice_hero_throw') if t < g + 0.08 else A.ice('ice_hero_hands up') if t < g + 0.3 else A.ice('ice_hero_feet_together')
        hop = -3 if g + 0.08 <= t < g + 0.2 else 0
        mu, leg = skate(t + 0.2, 0.36)
        w = top_scene(0 if t < g else 2 if t < g + 0.15 else 1,
                      [(mate('ice_barbell_push_left' if leg else 'ice_barbell_push_right'), 150 - mu * 4, 268, True, 1.0),
                       (him, 228, 200 + hop, True, 1.0)], pk)
        f = A.view_top(w, lerp(200, 192, smooth(seg(t, 0.02, 0.8))), lerp(68, 58, smooth(seg(t, 0.02, 0.8))), 9)
        ticker3(f, t, T['a3'] - 0.3)
    elif t < T['a3']:                            # --- Б2. Камера от борта: Малой оглядывается, за ним Дед
        u = t - T['a2']
        w, S = stage(t, T, talk, cloud=False)
        A.foreground(w)
        f = A.view(w, lerp(154, 148, smooth(seg(u, 0, 0.9))), GY - 44, 10)
        ticker3(f, t, T['a3'] - 0.3)
    elif t < T['rep2']:                          # --- Б3. ПОВТОР, замедленно: пас и шайба в сетке, линия комментатора
        u = (t - T['a3']) / (T['rep2'] - T['a3'])
        us = math.floor(u * 11) / 11             # замедление: кадр держится дольше
        tau = lerp(0.14, T['gol'] + 0.22, us)
        w, S = stage(tau, T, False, cloud=False)
        d = ImageDraw.Draw(w)
        if S['pk'] and tau > 0.33:
            for x in range(int(S['pk'][0]) + 4, HX - 14, 4):
                d.rectangle([x, GY + 3, x + 1, GY + 3], fill=(255, 226, 60, 255))
        A.foreground(w)
        f = A.view(w, lerp(142, 132, us), GY - 33, 9)
        replay_badge(f, t)
        if t - T['a3'] < 0.17:
            stinger(f, (t - T['a3'] + 0.07) / 0.24)
    elif t < T['a4']:                            # --- Б3б. ПОВТОР, крупно: глаза, над шлемом растёт туча-мысль
        u = seg(t, T['rep2'], T['a4'])
        us = math.floor(u * 9) / 9
        tau = lerp(T['gol'] + 0.05, T['a2'] + 0.74, us)
        w, S = stage(tau, T, False, cloud=False)
        A.eyes_cloud(w, S['head'][0], S['head'][1] - 37, grow=seg(us, 0.1, 0.7), n_eyes=int(us * 7), t=t, look=(-1, 1), scale=0.8)
        f = A.view(w, S['head'][0] - 3, S['head'][1] + 4, 18)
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
        pk = (lerp(172, 222, pp), lerp(262, 199, pp))
        mt = 'ice_barbell_pass' if u < 0.45 else ('ice_barbell_push_left' if int(u / 0.2) % 2 else 'ice_barbell_push_right')
        w = top_scene(1, [(A.ice('ice_hero_push_left' if leg else 'ice_hero_push_right'), hx, hy, False, 1.0),
                          (mate(mt), 160 + 10 * max(0, u - 0.45), 268, False, 1.0)], pk)
        d = ImageDraw.Draw(w)
        for i in range(3):                       # след коньков
            d.point((round(hx) - 6 - i * 5, round(hy) + 2 + i * 3), fill=(255, 255, 255, 255))
        f = A.view_top(w, lerp(196, 206, smooth(q)), lerp(64, 40, smooth(q)), 9)
        bug(f, t, 0, 1, '14:32')
    elif t < T['b5b']:                           # --- Б5. Камера за воротами: влетает, тормозит со снегом и сжимается за сеткой
        u = t - T['b5']
        q = out_cubic(seg(u, 0, 0.45))
        hx = lerp(NETX + 14, BX, q)
        fx = Image.new('RGBA', (A.SW, A.SH))
        spray_fx(fx, hx - 12, seg(u, 0.2, 0.7), -1)
        if u < 0.2:
            pose, k = ('maloy_beg_%d' % (1 + int(u / 0.07) % 3), 'strah'), -0.04
        elif u < 0.46:
            pose, k = ('maloy_tormoz_2', 'strah'), 0.0
        else:
            pose, k = ('maloy_pryachetsya_1', 'strah'), 0.12 * spring((u - 0.46) / 0.3, 5, 13)
        w, hd = side_scene(t, 1, (pose, hx, True, k), None, fx=fx, net_over=True, mass=False)
        f = A.view(w, 84, GY - 33, 9)
        bug(f, t, 0, 1, '14:32')
    elif t < T['a5']:                            # --- Б5б. Ближе: кружок комментатора находит его за сеткой (гэг)
        u = t - T['b5b']; L = T['a5'] - T['b5b']
        duck = u > L - 0.2
        pose = ('maloy_pryachetsya_2', 'styd') if duck else ('maloy_pryachetsya_1', 'strah' if u < 0.3 else 'hitrost', '34')
        w, hd = side_scene(t, 1, (pose, BX, True, 0.09 * spring((u - L + 0.2) / 0.25, 5, 13) if duck else 0), None, net_over=True, mass=False)
        cam = (BX + 10, GY - 46, 12)
        f = A.view(w, *cam)
        sx, sy = A.to_screen(hd[0], hd[1], *cam)
        telestrator(f, sx, sy, 250, 215, seg(u, 0.08, 0.5), arrow=((sx + 430, sy - 330), (sx + 250, sy - 190)))
        bug(f, t, 0, 1, '14:32')
    elif t < T['b7']:                            # --- Б6. Камера на скамейку: Дед отмахивается; внизу окно «за воротами»
        u = t - T['a5']
        dim, ddy = ded_act(t, T, talk)
        peek = t >= T['luch']
        pose = ('maloy_vybil_1', 'udivlenie') if peek else ('maloy_pryachetsya_2', 'styd')
        w, hd = side_scene(t, 0, (pose, BX, not peek, -0.07 * spring((t - T['luch']) / 0.3, 5, 12) if peek else 0.0), dim, ded_dy=ddy, net_over=True)
        f = A.view(w, DEDX - 6 + round(2 * smooth(seg(u, 0, 1.5))), GY - 46, 12)
        low = A.view(w, BX + 26, GY - 108, 8).crop((0, 1384, 1080, 1920))
        f.paste(low, (0, 1384))
        d = ImageDraw.Draw(f)
        d.rectangle([0, 1376, 1080, 1384], fill=(18, 24, 48)); d.rectangle([0, 1384, 1080, 1388], fill=(44, 200, 214))
        strap(f, t, T['a5'] + 0.1, 'ДЕД', 'ТРЕНЕР')
    else:                                        # --- Б7. Эфир: Малой выезжает из-за ворот, время на табло снова пошло
        u = t - T['b7']
        hx = BX
        if u < 0.2:
            hero_ = (('maloy_vybil_1', 'udivlenie'), hx, False, 0.10 * smooth(u / 0.2))
        elif u < 0.5:
            hero_ = (('maloy_padenie_4', 'norm'), hx, False, -0.10 * spring((u - 0.2) / 0.35, 4.5, 12))
        elif u < 0.8:
            hero_ = (('maloy_povorot_3', 'radost', '34'), hx, False, -0.06 * spring((u - 0.5) / 0.3, 5, 12))
        else:
            q = u - 0.8; hx = BX + 60 * q * q + 14 * q
            hero_ = (('maloy_beg_%d' % (int(q / 0.1) % 8 + 1), 'reshimost'), hx, False, 0.0)
        dim, ddy = ded_act(T['a6'] + u + 0.25, T, False)
        w, hd = side_scene(t, 0, hero_, dim, ded_dy=ddy, net_over=u < 0.9)
        f = A.view(w, lerp(86, 96, smooth(seg(u, 0.5, 1.1))), GY - 40, 10)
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
    d = ImageDraw.Draw(img); x, y, w = 150, 236, 700; h = int((44 + 86 * len(items)) * k)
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
    t8 = math.floor(t * 8) / 8                   # игровой такт: честные 8 кадров в секунду
    talk = A.talking(WS, t)
    face = 'norm'
    segs = 10; bar_on = None; bar_label = True; bar_flash = 0.0
    pick = T['shaiby_end'] - 0.05
    ta = t8
    if T['a4'] <= t < T['a5']:                   # в игре он прячется только после выбора в меню
        ta = min(t8, T['pryach'] + 0.25) if t < pick + 0.2 else T['pryach'] + 0.26 + (t8 - pick - 0.2)
    w, S = stage(ta, T, talk, sq=False, pixel=True)
    hx, head = S['hx'], S['head']
    d = ImageDraw.Draw(w)
    dark = lambda f: Image.blend(f, Image.new('RGB', f.size, (16, 18, 40)), 0.62)
    if t < T['a2']:                              # --- В1. Игра: пас назад, шайба в своих воротах, над героем «!»
        if t >= T['gol'] + 0.1:
            x, y = round(head[0]), round(head[1]) - 30
            d.rectangle([x, y, x + 2, y + 8], fill=A.RED); d.rectangle([x, y + 10, x + 2, y + 12], fill=A.RED)
        A.foreground(w)
        f = A.view(w, 138, GY - 23, 7)
        ticker3(f, t, T['a3'] - 0.3)
        face = 'norm' if t < T['gol'] else 'sad'
    elif t < T['a3']:                            # --- В2. Врезка: лицо Малого крупно, в три четверти
        u = t - T['a2']
        A.foreground(w)
        f = dark(A.view(w, 138, GY - 23, 7))
        e = 'udivlenie' if u < 0.25 else 'strah' if u < 0.55 else 'styd'
        cutin(f, KL.kadr('maloy_lico_34_' + e)[0].transpose(Image.FLIP_LEFT_RIGHT), t, T['a2'], 18, y0=500, h=580, dy=6 if u >= 0.55 else 0)
        ticker3(f, t, T['a3'] - 0.3)
        face = 'sad'
    elif t < T['a4']:                            # --- В3. Игра ближе: мысль с глазами, полоска уверенности падает по делениям
        hits = [T['ya'], T['vseh'], T['podvel']]
        segs = max(2, 10 - sum(1 for h in hits if t >= h) - int(max(0, t - T['ya']) / 0.2))
        bar_flash = 1.0 if any(h <= t < h + 0.26 for h in hits) and int(t * 15) % 2 == 0 else 0.0
        A.foreground(w)
        f = A.view(w, HX + 5, GY - 30, 8)
        bar_on = T['a3']
        face = 'sad'
    elif t < T['a5']:                            # --- В4/В5. Шайба едет к нему. Меню: ПАС, БРОСОК, ПРЯТАТЬСЯ. Он прячется
        segs = 2; bar_on = 0; bar_label = False
        cur = 0 if t < T['pryach'] + 0.22 else 1 if t < T['ot'] else 2
        if t > pick + 0.75 and int(t * 4) % 2 == 0 and S['pk']:          # над шайбой «?»
            qx, qy = round(S['pk'][0]) + 3, GY - 16
            for dx, dy in ((0, 0), (1, 0), (2, 0), (3, 1), (3, 2), (2, 3), (1, 4), (1, 6)):
                d.point((qx + dx, qy + dy), fill=A.DARK)
        A.foreground(w)
        if t < pick + 0.2:
            f = A.view(w, 146, GY - 23, 7)
        else:
            f = A.view(w, HX + 4, GY - 18, 9)
        if T['a4'] + 0.12 <= t < pick + 0.2:
            menu(f, t, T['a4'] + 0.12, ['ПАС', 'БРОСОК', 'ПРЯТАТЬСЯ'], cur, picked=t >= pick)
            bar_on = None
    elif t < T['c7']:                            # --- В6. Врезка: Дед отмахивается; полоска получает деления
        A.foreground(w)
        f = dark(A.view(w, 146, GY - 23, 7))
        seq = [0, 1, 2, 1, 2, 1, 0]
        i = int(clamp((t8 - T['a5']) / 0.125, 0, len(seq) - 1))
        cutin(f, A.ded(face='joy', mouth=talk, wave=seq[i]), t, T['a5'], 12, y0=560, h=540, crop=(0, 0, 52, 42))
        ks = (T['luch'], T['luch'] + 0.2, T['iz'])
        segs = 2 + sum(1 for k in ks if t >= k)
        bar_on = 0; bar_label = False; bar_flash = 1.0 if any(k <= t < k + 0.15 for k in ks) else 0
        face = 'joy'
    else:                                        # --- В7. Игра: мысль рассыпается на пиксели, Малой берёт шайбу и едет
        u = t - T['c7']
        if u < 0.35:
            for i in range(10):
                a = i * 0.63; r = 4 + 44 * u
                x, y = head[0] + math.cos(a) * r, head[1] - 34 + math.sin(a) * r * 0.6
                d.rectangle([x, y, x + 1, y + 1], fill=(48, 54, 86, 255))
        A.foreground(w)
        f = A.view(w, lerp(138, 154, smooth(seg(u, 0.5, 1.2))), GY - 20, 8)
        segs = 5 + (1 if u > 0.6 else 0) + (1 if u > 1.0 else 0); bar_on = 0; bar_label = False; bar_flash = 1.0 if 1.0 < u < 1.15 else 0
        face = 'smirk'
    if bar_on is not None:
        conf_bar(f, t, segs, bar_on, bar_label, bar_flash)
    bottom_hud(f, t, (205 + (hx - HX) * 0.8, 198), '14:32')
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
        add(s_tone(900, 500, 0.04), 0.22, 0.08); add(s_tone(700, 400, 0.05), 0.68, 0.10); add(s_thud(80), T['gol'], 0.22); add(s_horn(0.5), T['gol'] + 0.03, 0.035); add(s_noise(0.9, 0.5, 31), T['gol'] + 0.05, 0.05)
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
        add(s_tone(900, 500, 0.04), 0.33, 0.08); add(s_thud(80), T['gol'], 0.2); add(s_horn(0.6), T['gol'] + 0.03, 0.05)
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
        add(sq(180, 0.1), T['gol'], 0.12); add(sq(120, 0.16), T['gol'] + 0.1, 0.12)                                         # гол в свои: «бу-бу»
        add(sq(990, 0.05), T['gol'] + 0.17, 0.07)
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
