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
        cam = (138, GY - 36, 8)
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
        cam = (146, GY - 36, 8)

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


PROBES = {'a': (frame_a, times_a, 'А мультфильм')}

if __name__ == '__main__':
    voice, words, out = sys.argv[1:4]
    which = sys.argv[4:] or list(PROBES)
    os.makedirs(out, exist_ok=True)
    WS, LN = load_words(words)
    total = WS[-1][2] + 1.25
    for k in which:
        fn, tf, title = PROBES[k]
        T = tf(WS)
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
            print(render(k, fn, WS, LN, T, total, out, sub=k != 'c'))
