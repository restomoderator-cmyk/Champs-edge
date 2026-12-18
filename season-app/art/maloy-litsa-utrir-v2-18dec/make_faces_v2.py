# -*- coding: utf-8 -*-
"""Лица Малого в старом стиле игры (40x28), средний вариант (версия 2): брови и глаза как в игре, эмоция утрирована наклоном бровей, ртом и значками.
Запуск: python3 make_faces.py [ЧЧ-ММ]
Берёт основу из season-app/assets/fc_hero_norm_o.png, стирает черты и рисует новые попиксельно.
Пишет fc_hero_<emo>_o.png (40x28), fc_hero_<emo>_big.png (48x36, со значками вокруг) и два листа."""
import os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, '..', '..', 'assets')
if not os.path.isdir(ASSETS):
    ASSETS = '/home/user/Champs-edge/season-app/assets'
STAMP = sys.argv[1] if len(sys.argv) > 1 else '00-00'

C = {
    's': (232, 183, 150), 'd': (201, 138, 94), 'h': (76, 52, 38), 'H': (60, 28, 15),
    '#': (24, 20, 37), 'W': (255, 255, 255), 'm': (138, 98, 71), 'r': (228, 59, 68),
    'p': (233, 150, 132),   # румянец (мягкий)
    'P': (222, 128, 116),   # штрих румянца
    'n': (171, 119, 82),    # брови: чуть темнее игровых (201,138,94)
    'b': (95, 205, 228),    # пот, слёзы
    'B': (50, 130, 200),    # тень капли
    'y': (254, 231, 97),    # искры
    'g': (139, 155, 180),   # тучка, пар
    'G': (90, 105, 136),    # тень тучки, штрихи уныния
    'v': (104, 120, 190),   # синева страха на лбу
}
OX, OY = 4, 4  # лицо 40x28 внутри холста 48x36


class Face:
    def __init__(self, nose=True, drop=0):
        base = Image.open(os.path.join(ASSETS, 'fc_hero_norm_o.png')).convert('RGBA')
        hair = (C['h'], C['H'])
        for y in range(8, 26):
            for x in range(9, 31):
                p = base.getpixel((x, y))
                if p[3] and p[:3] not in hair:
                    base.putpixel((x, y), C['s'] + (255,))
        self.face = Image.new('RGBA', (48, 36), (0, 0, 0, 0))
        self.face.paste(base, (OX, OY))
        self.fx = Image.new('RGBA', (48, 36), (0, 0, 0, 0))
        self.ic = Image.new('RGBA', (48, 36), (0, 0, 0, 0))
        self.drop = drop
        if drop:  # голова опущена: чёлка ниже на строку
            for x in range(10, 30):
                self.px(x, 8, 'H', shift=False)
            for x in range(21, 29):
                self.px(x, 7, 'h', shift=False)
        if nose:
            self.nose()

    def px(self, x, y, c, fx=False, shift=True):
        if c in '. ':
            return
        if shift and not fx:
            y += self.drop
        X, Y = x + OX, y + OY
        if 0 <= X < 48 and 0 <= Y < 36:
            (self.ic if fx == 'i' else self.fx if fx else self.face).putpixel((X, Y), C[c] + (255,))

    def spr(self, rows, x, y, fx=False, flip=False):
        for j, row in enumerate(rows):
            if flip:
                row = row[::-1]
            for i, c in enumerate(row):
                self.px(x + i, y + j, c, fx)

    def pair(self, rows, x, y):
        """Левый глаз в x,y и зеркальный правый (ось лица между 19 и 20)."""
        w = len(rows[0])
        self.spr(rows, x, y)
        self.spr(rows, 39 - x - w + 1, y, flip=True)

    def right(self, rows, x, y):
        """Спрайт нарисован как левый; ставится зеркально справа."""
        w = len(rows[0])
        self.spr(rows, 39 - x - w + 1, y, flip=True)

    def line(self, x0, y0, x1, y1, c='H', th=2, fx=False):
        n = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(n + 1):
            t = i / n if n else 0
            x = round(x0 + (x1 - x0) * t)
            y = round(y0 + (y1 - y0) * t)
            for k in range(th):
                self.px(x, y + k, c, fx)

    def brows(self, x0, y0, x1, y1, c='H', th=2):
        """Бровь от внешнего конца (x0,y0) к внутреннему (x1,y1), зеркально на обе стороны."""
        self.line(x0, y0, x1, y1, c, th)
        self.line(39 - x0, y0, 39 - x1, y1, c, th)

    def browL(self, x0, y0, x1, y1, c='H', th=2):
        self.line(x0, y0, x1, y1, c, th)

    def browR(self, x0, y0, x1, y1, c='H', th=2):
        self.line(39 - x0, y0, 39 - x1, y1, c, th)

    def rect(self, x0, y0, x1, y1, c, fx=False):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self.px(x, y, c, fx)

    def nose(self, y=19, small=False):
        if not small:
            self.rect(19, y, 20, y, 'd')
            self.rect(18, y + 1, 21, y + 1, 'd')
        else:
            self.rect(19, y, 20, y, 'd')

    def teeth(self, x0, y0, x1, y1):
        self.rect(x0, y0, x1, y1, '#')
        for y in range(y0 + 1, y1):
            for x in range(x0 + 1, x1):
                if (x - x0) % 3:
                    self.px(x, y, 'W')

    def blush(self, x0, y0, x1, y1, hatch=True):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self.px(x, y, 'P' if hatch and (x + y) % 4 == 0 else 'p')

    def cheeks(self, y0=18, y1=20, w=4):
        self.blush(10, y0, 10 + w - 1, y1)
        self.blush(30 - w, y0, 29, y1)

    def out(self):
        def outlined(layer, clip=None):
            """Тёмная обводка значка там, где он вне головы (чтобы был виден на светлом льду)."""
            o = layer.copy()
            for y in range(36):
                for x in range(48):
                    if layer.getpixel((x, y))[3] or self.face.getpixel((x, y))[3]:
                        continue
                    if clip and not (clip[0] <= x < clip[2] and clip[1] <= y < clip[3]):
                        continue
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        xx, yy = x + dx, y + dy
                        if 0 <= xx < 48 and 0 <= yy < 36 and layer.getpixel((xx, yy))[3]:
                            o.putpixel((x, y), C['#'] + (255,)); break
            return o
        sm = self.face.copy()
        sm.alpha_composite(outlined(self.ic, (OX, OY, OX + 40, OY + 28)))
        small = sm.crop((OX, OY, OX + 40, OY + 28))
        both = self.ic.copy(); both.alpha_composite(self.fx)
        big = self.face.copy()
        big.alpha_composite(outlined(both))
        return small, big


DROP = ['.b.', '.b.', 'bWb', 'bbb', '.B.']
DROP_S = ['.b.', 'bWb', '.B.']
SPARK = ['..y..', '..y..', 'yyWyy', '..y..', '..y..']
SPARK_S = ['.y.', 'yWy', '.y.']
VEIN = ['rr.rr', 'r...r', '.....', 'r...r', 'rr.rr']
EYE = ['.###W', '#####']            # щёлочка из игры
EYE_BIG = ['.###.', '###W#', '#####', '.###.']   # та же щёлочка, увеличенная и округлённая
BR = 'n'
I = 'i'  # слой значков, которые остаются и в 40x28


def eyes(f, rows, y, xl=13, xr=22):
    f.spr(rows, xl, y); f.spr(rows, xr, y)


def strah():
    f = Face()
    f.brows(11, 12, 17, 9, c=BR)
    eyes(f, EYE_BIG, 14)
    f.teeth(15, 21, 24, 24)
    f.px(14, 22, '#'); f.px(25, 22, '#'); f.px(14, 24, '#'); f.px(25, 24, '#')
    for x, n in ((20, 2), (22, 3), (24, 2), (26, 3), (28, 3)):
        f.rect(x, 8, x, 8 + n - 1, 'v')
    f.spr(DROP, 32, 11, fx=I); f.spr(DROP_S, 5, 13, fx=I)
    return f


def mandrazh():
    f = Face()
    f.brows(12, 12, 17, 10, c=BR)
    eyes(f, EYE, 15)
    f.cheeks(18, 20)
    ys = [21, 22, 23, 23, 22, 22, 23, 23, 22, 22, 23, 23, 22, 21]
    for i, y in enumerate(ys):
        f.px(13 + i, y, '#')
        if 0 < i < 13:
            f.px(13 + i, y + 1, 'W')
    f.spr(DROP, 31, 7, fx=I); f.spr(DROP_S, 34, 13, fx=I); f.spr(DROP_S, 4, 9, fx=I)
    return f


def styd():
    f = Face(drop=1)
    f.brows(12, 12, 17, 10, c=BR)
    eyes(f, ['#####', '.###W'], 14)
    f.blush(9, 17, 30, 19)
    f.nose(18)
    f.rect(18, 22, 21, 22, '#'); f.px(17, 23, '#'); f.px(22, 23, '#')
    f.rect(18, 24, 21, 24, 'd')
    f.spr(DROP, 32, 9, fx=I)
    return f


def podvel():
    f = Face()
    f.brows(10, 13, 17, 9, c=BR)
    eyes(f, EYE + ['bbbbb'], 15)
    for y in range(18, 25):
        f.px(13, y, 'b'); f.px(14, y, 'W' if y % 2 else 'b')
        f.px(26, y, 'b'); f.px(25, y, 'W' if y % 2 else 'b')
    f.spr(DROP_S, 12, 25); f.spr(DROP_S, 25, 25)
    f.rect(17, 22, 22, 22, '#'); f.px(16, 23, '#'); f.px(23, 23, '#')
    f.rect(18, 23, 21, 23, 'W'); f.rect(17, 24, 22, 24, 'd')
    f.spr(['...gggg....', '.gggggggg..', 'ggggggggggg', '.GGGGGGGGG.'], 27, -3, fx=True)
    for x in (29, 32, 35):
        f.px(x, 2, 'b', fx=True)
    return f


def zlost():
    f = Face()
    f.brows(11, 9, 18, 13, c=BR)
    f.pair(['##...', '.##..', '..###', '.##..', '##...'], 12, 13)
    f.teeth(12, 21, 27, 24)
    f.px(12, 21, 's'); f.px(27, 21, 's')
    f.spr(VEIN, 30, 1, fx=I)
    f.cheeks(18, 19, 2)
    return f


def rasteryan():
    f = Face()
    f.browL(11, 9, 17, 8, c=BR)
    f.browR(11, 13, 17, 12, c=BR)
    f.spr(['W###.', '#####'], 13, 12)
    f.spr(['#####', '.###W'], 22, 15)
    for i, y in enumerate([24, 24, 23, 23, 22, 23, 23, 22, 22, 21]):
        f.px(16 + i, y, '#')
    f.spr(DROP, 3, 8, fx=I)
    f.spr(['.yyyy.', 'yy..yy', '....yy', '...yy.', '..yy..', '......', '..yy..'], 33, 1, fx=I)
    f.spr(['.yy.', 'y..y', '..y.', '....', '..y.'], 39, -3, fx=True)
    return f


def obida():
    f = Face()
    for y in range(18, 23):
        f.px(8, y, 's'); f.px(31, y, 's')
    for y in range(19, 22):
        f.px(7, y, 's'); f.px(32, y, 's'); f.px(6, y, 'd'); f.px(33, y, 'd')
    f.brows(11, 11, 18, 12, c=BR)
    eyes(f, ['ddddd', '####W'], 14)
    f.cheeks(18, 21, 4)
    f.rect(18, 22, 21, 22, '#'); f.px(17, 23, '#'); f.px(22, 23, '#')
    f.rect(18, 23, 21, 23, 'p'); f.rect(18, 24, 21, 24, 'P')
    return f


def ustalost():
    f = Face()
    f.brows(11, 13, 17, 11, c=BR)
    eyes(f, ['ddddd', 'ddddd', '####W'], 14)
    f.rect(13, 18, 16, 18, 'm'); f.rect(23, 18, 26, 18, 'm')
    f.spr(['.####.', '#HHHH#', '.####.'], 17, 22)
    f.rect(18, 25, 21, 25, 'd')
    f.spr(DROP, 27, 7, fx=I); f.spr(DROP_S, 33, 14, fx=I)
    return f


def sobran():
    f = Face()
    f.brows(11, 11, 17, 12, c=BR)
    eyes(f, ['####W', '.###.'], 15)
    f.rect(15, 23, 24, 23, '#')
    f.rect(17, 22, 22, 22, 'd'); f.rect(17, 24, 22, 24, 'm')
    f.spr(SPARK_S, 34, 12, fx=I)
    return f


def reshimost():
    f = Face()
    f.rect(9, 23, 30, 25, 's'); f.rect(12, 26, 27, 26, 'd'); f.rect(14, 26, 25, 26, 's')
    f.brows(11, 10, 18, 13, c=BR)
    eyes(f, EYE, 15)
    f.rect(14, 23, 22, 23, '#'); f.px(23, 22, '#'); f.px(24, 22, '#'); f.px(25, 21, '#'); f.px(26, 20, '#')
    f.rect(15, 25, 22, 25, 'd')
    f.spr(SPARK, 34, 6, fx=I)
    return f


def hitrost():
    f = Face()
    f.browL(11, 10, 17, 9, c=BR)
    f.browR(11, 13, 17, 13, c=BR)
    f.spr(EYE, 13, 13)
    f.spr(['ddddd', '####W'], 22, 15)
    for i, y in enumerate([23, 23, 23, 23, 23, 23, 23, 23, 23, 22, 21, 20]):
        f.px(14 + i, y, '#'); f.px(14 + i, y + 1, '#' if i >= 8 else '.')
    f.px(27, 19, 'd'); f.px(27, 18, 'd')
    f.rect(16, 25, 21, 25, 'd')
    f.spr(SPARK, 34, 16, fx=I)
    return f


def udivlenie():
    f = Face()
    f.brows(11, 9, 13, 8, c=BR); f.brows(13, 8, 17, 8, c=BR)
    eyes(f, EYE_BIG, 12)
    f.spr(['.####.', '#HHHH#', '#HHHH#', '#HrrH#', '.####.'], 17, 21)
    f.spr(['yy', 'yy', 'yy', 'yy', '..', 'yy'], 35, 1, fx=I)
    f.spr(['yy', 'yy', 'yy', '..', 'yy'], 39, -3, fx=True)
    return f


def smeh():
    f = Face(nose=False)
    f.brows(11, 10, 13, 9, c=BR); f.brows(13, 9, 17, 9, c=BR)
    f.pair(['..###.', '.#####', '##..##', '#....#'], 12, 12)
    f.nose(18, small=True)
    f.spr(['################',
           '#WWWWWWWWWWWWWW#',
           '.#HHHHHHHHHHHH#.',
           '.#HHHrrrrrrHHH#.',
           '..#HrrrrrrrrH#..',
           '...##########...'], 12, 20)
    f.cheeks(17, 18, 2)
    f.spr(DROP_S, 8, 13); f.spr(DROP_S, 29, 13)
    f.spr(DROP_S, 4, 10, fx=I); f.spr(DROP_S, 33, 10, fx=I)
    return f


def vostorg():
    f = Face(nose=False)
    f.brows(11, 9, 13, 8, c=BR); f.brows(13, 8, 17, 8, c=BR)
    f.spr(['.####.', '###WW#', '###WW#', '.####.'], 12, 12); f.spr(['.####.', '###WW#', '###WW#', '.####.'], 22, 12)
    f.nose(18, small=True)
    f.cheeks(17, 18, 2)
    f.spr(['##################',
           '#WWWWWWWWWWWWWWWW#',
           '#HHHHHHHHHHHHHHHH#',
           '.#HHHHrrrrrrHHHH#.',
           '..##rrrrrrrrrr##..',
           '....##########....'], 11, 20)
    f.spr(SPARK, 34, 1, fx=I); f.spr(SPARK_S, 2, 3, fx=I); f.spr(SPARK_S, 1, 15, fx=I); f.spr(SPARK_S, 35, 13, fx=I)
    f.spr(SPARK, -3, 22, fx=True); f.spr(SPARK_S, 40, 22, fx=True); f.spr(SPARK_S, -3, -3, fx=True)
    return f


EMO = [
    ('strah', 'страх', strah), ('mandrazh', 'мандраж', mandrazh), ('styd', 'стыд', styd),
    ('podvel', '«подвёл всех»', podvel), ('zlost', 'злость на себя', zlost),
    ('rasteryan', 'растерян', rasteryan), ('obida', 'обида', obida), ('ustalost', 'усталость', ustalost),
    ('sobran', 'собран', sobran), ('reshimost', 'решимость', reshimost), ('hitrost', 'хитрость', hitrost),
    ('udivlenie', 'удивление', udivlenie), ('smeh', 'смех', smeh), ('vostorg', 'восторг', vostorg),
]
OLD = [('norm', 'обычное'), ('joy', 'радость'), ('sad', 'грусть'), ('smirk', 'усмешка'),
       ('stern', 'серьёзное'), ('wow', 'удивление (старое)')]
BG = (38, 43, 68)
ICE = (192, 203, 220)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def up(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def main():
    res = []
    for key, name, fn in EMO:
        small, big = fn().out()
        small.save(os.path.join(HERE, 'fc_hero_%s_o_v2.png' % key))
        big.save(os.path.join(HERE, 'fc_hero_%s_big_v2.png' % key))
        res.append((key, name, small, big))
    olds = [(n, Image.open(os.path.join(ASSETS, 'fc_hero_%s_o.png' % k)).convert('RGBA')) for k, n in OLD]

    # лист 1: крупно x7
    K, COLS = 7, 5
    cw, chh = 48 * K + 14, 36 * K + 40
    rows = (len(res) + COLS - 1) // COLS
    W = COLS * cw + 20
    H = 50 + rows * chh + 50 + 28 * K + 50
    sh = Image.new('RGBA', (W, H), BG + (255,))
    d = ImageDraw.Draw(sh)
    ft = ImageFont.truetype(FONT, 24); fh = ImageFont.truetype(FONT, 26)
    d.text((14, 10), 'Лица Малого, средний вариант (брови и глаза как в игре, значки с обводкой):', font=fh, fill=(254, 231, 97))
    for i, (key, name, small, big) in enumerate(res):
        x = 10 + (i % COLS) * cw; y = 50 + (i // COLS) * chh
        sh.alpha_composite(up(big, K), (x, y))
        d.text((x + 30, y + 36 * K + 2), name, font=ft, fill=(255, 255, 255))
    y = 50 + rows * chh
    d.text((14, y + 8), 'Старые лица из игры (для сравнения):', font=fh, fill=(254, 231, 97))
    for i, (name, im) in enumerate(olds):
        x = 10 + i * (40 * K + 14)
        sh.alpha_composite(up(im, K), (x, y + 44))
        d.text((x + 30, y + 44 + 28 * K - 4), name, font=ft, fill=(255, 255, 255))
    sh.save(os.path.join(HERE, 'Лица Малого, средний вариант (18.12.2026 %s).png' % STAMP))

    # лист 2: реальный размер на телефоне x2
    K = 2
    fs = ImageFont.truetype(FONT, 11); fm = ImageFont.truetype(FONT, 14)
    cw = 48 * K + 12
    W = 10 + 7 * cw
    blocks = [('Со значками (48x36), x2', [(n, b) for _, n, s, b in res], BG),
              ('Без выходящих значков (40x28), x2', [(n, s) for _, n, s, b in res], BG),
              ('На светлом (лёд), 48x36, x2', [(n, b) for _, n, s, b in res], ICE),
              ('На светлом (лёд), 40x28, x2', [(n, s) for _, n, s, b in res], ICE),
              ('Старые лица из игры, x2', olds, BG)]
    H = sum(26 + ((len(b[1]) + 6) // 7) * (36 * K + 22) for b in blocks) + 10
    s2 = Image.new('RGBA', (W, H), BG + (255,))
    d = ImageDraw.Draw(s2)
    y = 6
    for title, items, bg in blocks:
        d.text((10, y), title, font=fm, fill=(254, 231, 97))
        y += 22
        nr = (len(items) + 6) // 7
        if bg != BG:
            d.rectangle((0, y - 2, W, y + nr * (36 * K + 22)), fill=bg)
        for i, (name, im) in enumerate(items):
            x = 10 + (i % 7) * cw; yy = y + (i // 7) * (36 * K + 22)
            s = up(im, K)
            s2.alpha_composite(s, (x + (48 * K - s.width) // 2, yy + (36 * K - s.height) // 2))
            d.text((x + 4, yy + 36 * K + 2), name[:14], font=fs, fill=(255, 255, 255) if bg == BG else (24, 20, 37))
        y += nr * (36 * K + 22) + 4
    s2.save(os.path.join(HERE, 'Лица Малого, средний вариант, мелко x2 (18.12.2026 %s).png' % STAMP))


if __name__ == '__main__':
    main()
