#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Показ пробы «кадры вручную»: листы сравнения и три короткие анимации.

    python3 pokaz.py ПАПКА

Пишет в ПАПКУ: лист сравнения (общий и по одному на движение) и три mp4 1080x1920.
Имена с датой и временем по Москве, старые файлы не трогает.
"""
import os, sys, subprocess, datetime
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.dirname(HERE))
import risuy as R
import kadry as K

APP = R.APP
LIB = os.path.join(os.path.dirname(HERE), 'kadry-lib')
PROF = R.PROF
CW, CH = R.CW, R.CH
INK = (24, 20, 37, 255); PAPER = (236, 242, 247, 255); CELL = (203, 219, 230, 255)


def stamp():
    t = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=3)
    return t.strftime('%d.%m.%Y %H-%M')


def her_frame(path, ox=R.OX, oy=R.OY):
    im = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
    im.alpha_composite(Image.open(path).convert('RGBA'), (ox, oy))
    return im


def old(name):
    return Image.open(os.path.join(LIB, name + '.png')).convert('RGBA')


# ------------------------------------------------------------------ лист
def block(title, rows, k=4, cols=5):
    """rows: [(подпись, [(кадр, подпись кадра), ...]), ...]"""
    cw, ch = CW * k, CH * k
    lab = 44; head = 70; cap = 34
    W = cols * cw + 40; H = head + len(rows) * (lab + ch + cap + 14) + 10
    sh = Image.new('RGBA', (W, H), PAPER); d = ImageDraw.Draw(sh)
    K.text(d, 'ps', 26, 20, 22, title, INK)
    y = head
    for text, frames in rows:
        K.text(d, 'hj', 36, 20, y, text, (58, 68, 102, 255))
        y += lab
        for i, (im, sub) in enumerate(frames):
            x = 20 + i * cw
            d.rectangle([x + 2, y, x + cw - 3, y + ch - 1], fill=CELL)
            d.line([x + 2, y + (R.OY + 84) * k, x + cw - 3, y + (R.OY + 84) * k], fill=(170, 192, 208, 255), width=2)
            sh.alpha_composite(im.resize((cw, ch), Image.NEAREST), (x, y))
            K.text(d, 'hj', 28, x + cw / 2, y + ch + 2, sub, INK, anchor='c')
        y += ch + cap + 14
    return sh


def sheets(fr):
    p = lambda n: os.path.join(PROF, n)
    a = os.path.join(APP, 'assets')
    b1 = block('БРОСОК', [
        ('1. Художница: ближайшие её спрайты', [
            (her_frame(p('ch_hero_profile_standi with a hockey stick.png')), 'стоит с клюшкой'),
            (her_frame(p('ch_hero_profile_makes a throw.png')), 'делает бросок')]),
        ('2. Было: kadry-lib, собрано программой', [(old('maloy_brosok_%d' % i), 'кадр %d' % i) for i in range(1, 6)]),
        ('3. Стало: нарисовано вручную по клеткам', [
            (fr['maloy_r_brosok_1'], 'замах'), (fr['maloy_r_brosok_2'], 'собрался'),
            (fr['maloy_r_brosok_3'], 'удар'), (fr['maloy_r_brosok_4'], 'проводка')]),
    ])
    b2 = block('ПАДЕНИЕ', [
        ('1. Художница: падения в профиль у неё нет, ближайшее', [
            (her_frame(p('ch_hero_profile_squat stance.png')), 'стойка'),
            (her_frame(os.path.join(a, 'ch_hero_slump.png'), 28, 24), 'поник (анфас)')]),
        ('2. Было: kadry-lib, собрано программой', [(old('maloy_padenie_%d' % i), 'кадр %d' % i) for i in range(1, 5)]),
        ('3. Стало: нарисовано вручную по клеткам', [
            (fr['maloy_r_padenie_1'], 'поскользнулся'), (fr['maloy_r_padenie_2'], 'летит'),
            (fr['maloy_r_padenie_3'], 'сидит на льду')]),
    ])
    b3 = block('КАТАНИЕ', [
        ('1. Художница: её спрайты', [
            (her_frame(p('ch_hero_profile_push with the left.png')), 'толчок левой'),
            (her_frame(p('ch_hero_profile_push with the righ.png')), 'толчок правой'),
            (her_frame(p('ch_hero_profile_squat stance.png')), 'стойка')]),
        ('2. Было: kadry-lib (8 кадров, показаны 1, 2, 3, 5, 7)', [(old('maloy_beg_%d' % i), 'кадр %d' % i) for i in (1, 2, 3, 5, 7)]),
        ('3. Стало: её корпус, ноги и клюшка вручную', [
            (fr['maloy_r_beg_1'], 'толчок ближней'), (fr['maloy_r_beg_2'], 'скольжение'),
            (fr['maloy_r_beg_3'], 'толчок дальней'), (fr['maloy_r_beg_4'], 'скольжение')]),
    ])
    return [('Бросок', b1), ('Падение', b2), ('Катание', b3)]


# ------------------------------------------------------------------ анимации
SW, SH_, K8 = 135, 240, 8
GY = 150                         # линия льда на сцене
ICE = (226, 238, 246, 255); ICE2 = (206, 224, 236, 255); WALL = (70, 86, 112, 255)
BORT = (244, 247, 250, 255); KICK = (254, 174, 52, 255); SHAD = (186, 208, 224, 255)


def scena(scroll=0):
    im = Image.new('RGBA', (SW, SH_), ICE); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, SW, 96], fill=WALL)
    d.rectangle([0, 97, SW, 122], fill=BORT)
    d.rectangle([0, 123, SW, 126], fill=KICK)
    d.rectangle([0, 96, SW, 96], fill=(192, 203, 220, 255))
    for i, (x, y, w) in enumerate([(10, 160, 14), (70, 172, 10), (110, 158, 8), (40, 186, 16), (95, 200, 12), (20, 214, 9)]):
        xx = (x - scroll * (1 + (y - 150) / 60.0)) % (SW + 20) - 10
        d.rectangle([xx, y, xx + w, y], fill=ICE2)
    for x in range(-40, SW + 40, 45):       # стойки борта едут вместе со льдом
        xx = (x - scroll) % 180 - 20
        d.rectangle([xx, 97, xx, 122], fill=(214, 224, 233, 255))
    return im


def put(sc, fr, x, y=0, shadow=None):
    d = ImageDraw.Draw(sc)
    if shadow:
        cx, w = shadow
        d.ellipse([x + cx - w, GY - 1, x + cx + w, GY + 3], fill=SHAD)
    sc.alpha_composite(fr, (x, GY - 100 + y)) if x >= 0 else sc.alpha_composite(fr.crop((-x, 0, CW, CH)), (0, GY - 100 + y))


def final(sc, title, sub):
    im = sc.resize((SW * K8, SH_ * K8), Image.NEAREST).convert('RGB')
    d = ImageDraw.Draw(im)
    K.text(d, 'ps', 44, 540, 90, title, (255, 255, 255), anchor='c', shadow=((24, 20, 37), 4))
    K.text(d, 'hj', 56, 540, 170, 'проба: кадры нарисованы вручную', (203, 219, 230), anchor='c')
    K.text(d, 'hj', 64, 540, 1700, sub, (58, 68, 102), anchor='c')
    return im


def write(frames, path, fps=30):
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
                          '-s', '1080x1920', '-r', str(fps), '-i', '-', '-c:v', 'libx264', '-crf', '20',
                          '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path],
                         stdin=subprocess.PIPE)
    for f in frames:
        p.stdin.write(f.tobytes())
    p.stdin.close(); p.wait()


def anim_brosok(fr):
    stand = her_frame(os.path.join(PROF, 'ch_hero_profile_standi with a hockey stick.png'))
    plan = [(stand, 14, 'её спрайт: стоит'), (fr['maloy_r_brosok_1'], 13, '1. замах'),
            (fr['maloy_r_brosok_2'], 4, '2. собрался'), (fr['maloy_r_brosok_3'], 3, '3. удар'),
            (fr['maloy_r_brosok_4'], 22, '4. проводка')]
    out = []; X = 14
    for loop in range(4):
        t = 0; px = None
        for n, (im, hold, sub) in enumerate(plan):
            for h in range(hold):
                sc = scena()
                dy = 0
                if n == 1 and h < 2: dy = 1            # присел перед замахом
                if n == 4 and h < 2: dy = -1           # отдача вверх после удара
                put(sc, im, X, dy, shadow=(48, 22))
                d = ImageDraw.Draw(sc)
                if n < 4:
                    px, py = X + 93, GY - 2
                else:
                    px += 16 if h else 6; py = GY - 2 - min(h, 6)
                d.rectangle([px, py, px + 4, py + 1], fill=INK)
                if n == 3 or (n == 4 and h < 2):        # лёд из-под крюка
                    for q, (ax, ay) in enumerate([(88, -3), (92, -6), (85, -5), (95, -2)]):
                        d.point((X + ax + h, GY + ay - h), fill=(255, 255, 255, 255))
                out.append(final(sc, 'БРОСОК', sub)); t += 1
    return out


def anim_beg(fr):
    plan = [(fr['maloy_r_beg_1'], 6, '1. толчок ближней', 1), (fr['maloy_r_beg_2'], 5, '2. скольжение', 0),
            (fr['maloy_r_beg_3'], 6, '3. толчок дальней', 1), (fr['maloy_r_beg_4'], 5, '4. скольжение', 0)]
    out = []; s = 0.0
    for loop in range(9):
        for im, hold, sub, push in plan:
            for h in range(hold):
                v = 3.2 if push else 2.4               # в толчке быстрее, в скольжении тише
                s += v
                sc = scena(s)
                put(sc, im, 14 + (1 if push and h > 2 else 0), 0, shadow=(44, 24))
                out.append(final(sc, 'КАТАНИЕ', sub))
    return out


def anim_padenie(fr):
    plan = [(fr['maloy_r_beg_2'], 5, 'едет'), (fr['maloy_r_beg_1'], 6, 'едет'),
            (fr['maloy_r_padenie_1'], 5, '1. поскользнулся'), (fr['maloy_r_padenie_2'], 4, '2. летит'),
            (fr['maloy_r_padenie_3'], 34, '3. сидит на льду')]
    out = []
    for loop in range(4):
        x = -6.0; s = 0.0
        for n, (im, hold, sub) in enumerate(plan):
            for h in range(hold):
                if n < 2: s += 2.6
                elif n < 4: x += 1.6; s += 1.0
                else: x += max(0.0, 1.2 - h * 0.2)
                dy = 0
                if n == 3: dy = -2 + h                  # дуга вниз
                if n == 4: dy = [3, -1, 1, 0][min(h, 3)]  # удар об лёд и отскок
                sc = scena(s)
                put(sc, im, int(x) + 10, dy, shadow=(46, 22 if n < 4 else 28))
                d = ImageDraw.Draw(sc)
                if n == 4 and h < 7:                    # крошка льда от удара
                    for ax, ay in [(18, -4), (26, -9), (74, -6), (82, -3), (12, -8), (88, -9)]:
                        d.point((int(x) + 10 + ax + (h if ax > 48 else -h), GY + ay - h + h * h // 5), fill=(255, 255, 255, 255))
                out.append(final(sc, 'ПАДЕНИЕ', sub))
    return out


if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    fr = R.build(False)
    st = stamp()
    bl = sheets(fr)
    W = max(b.width for _, b in bl); H = sum(b.height for _, b in bl)
    full = Image.new('RGBA', (W, H), PAPER); y = 0
    for name, b in bl:
        full.alpha_composite(b, (0, y)); y += b.height
        b.convert('RGB').save(os.path.join(out, 'Кадры вручную, сравнение. %s (%s).png' % (name, st)), optimize=True)
    full.convert('RGB').save(os.path.join(out, 'Кадры вручную, лист сравнения (%s).png' % st), optimize=True)
    if '--list' in sys.argv:
        sys.exit()
    for name, fn in (('Бросок', anim_brosok), ('Падение', anim_padenie), ('Катание', anim_beg)):
        write(fn(fr), os.path.join(out, 'Кадры вручную, анимация. %s (%s).mp4' % (name, st)))
    print('готово:', out)
