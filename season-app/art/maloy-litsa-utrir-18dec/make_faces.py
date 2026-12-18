# -*- coding: utf-8 -*-
"""Лица Малого в старом стиле игры (40x28), утрированные мультяшные эмоции.
Запуск: python3 make_faces.py [ЧЧ-ММ]
Берёт основу из season-app/assets/fc_hero_norm_o.png, стирает черты и рисует новые попиксельно.
Пишет fc_hero_<emo>_o.png (40x28), fc_hero_<emo>_big.png (48x36, со значками вокруг) и два листа."""
import os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, '..', '..', 'assets')
STAMP = sys.argv[1] if len(sys.argv) > 1 else '00-00'

C = {
    's': (232, 183, 150), 'd': (201, 138, 94), 'h': (76, 52, 38), 'H': (60, 28, 15),
    '#': (24, 20, 37), 'W': (255, 255, 255), 'm': (138, 98, 71), 'r': (228, 59, 68),
    'p': (226, 120, 104),   # румянец
    'P': (200, 84, 80),     # штрих румянца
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
            (self.fx if fx else self.face).putpixel((X, Y), C[c] + (255,))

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
                self.px(x, y, 'P' if hatch and (x + y) % 3 == 0 else 'p')

    def cheeks(self, y0=18, y1=20, w=4):
        self.blush(10, y0, 10 + w - 1, y1)
        self.blush(30 - w, y0, 29, y1)

    def out(self):
        small = self.face.crop((OX, OY, OX + 40, OY + 28))
        big = self.face.copy()
        big.alpha_composite(self.fx)
        return small, big


DROP = ['.b.', '.b.', 'bWb', 'bbb', '.B.']
DROP_S = ['.b.', 'bWb', '.B.']
SPARK = ['..y..', '..y..', 'yyWyy', '..y..', '..y..']
SPARK_S = ['.y.', 'yWy', '.y.']
VEIN = ['rr.rr', 'r...r', '.....', 'r...r', 'rr.rr']
PUFF = ['.WW..', 'WWWW.', 'WWWWg', '.ggg.']


def shiver(f):
    """Штрихи дрожи по бокам головы."""
    for x in (2, 37):
        s = 1 if x == 2 else -1
        for y0 in (9, 15, 21):
            f.px(x, y0, 'W', fx=True); f.px(x - s, y0 + 1, 'W', fx=True); f.px(x, y0 + 2, 'W', fx=True)
        for y0 in (12, 18):
            f.px(x - 2 * s - s, y0, 'g', fx=True); f.px(x - 4 * s, y0 + 1, 'g', fx=True); f.px(x - 3 * s, y0 + 2, 'g', fx=True)


def strah():
    f = Face(nose=False)
    f.brows(10, 11, 16, 8)
    f.pair(['..###..', '.#WWW#.', '#WWWWW#', '#WW#WW#', '#WWWWW#', '.#WWW#.', '..###..'], 11, 11)
    f.nose(19, small=True)
    f.teeth(15, 21, 24, 24)
    f.px(14, 22, '#'); f.px(25, 22, '#'); f.px(14, 24, '#'); f.px(25, 24, '#')
    # синева на лбу и капли
    for x, n in ((19, 1), (21, 2), (23, 3), (25, 2), (27, 3), (29, 3)):
        f.rect(x, 8, x, 8 + n - 1, 'v')
    f.spr(DROP, 32, 11); f.spr(DROP_S, 5, 13)
    shiver(f)
    return f


def mandrazh():
    f = Face()
    f.brows(12, 11, 17, 9)
    f.pair(['.####.', '#WWWW#', '#W##W#', '#W##W#', '.####.'], 12, 13)
    f.cheeks(19, 21)
    ys = [21, 22, 23, 23, 22, 22, 23, 23, 22, 22, 23, 23, 22, 21]
    for i, y in enumerate(ys):
        f.px(13 + i, y, '#')
        if 0 < i < 13:
            f.px(13 + i, y + 1, 'W')
    f.spr(DROP, 31, 7); f.spr(DROP_S, 34, 12); f.spr(DROP_S, 4, 9)
    shiver(f)
    return f


def styd():
    f = Face(drop=1)
    f.brows(12, 12, 17, 10)
    f.pair(['######', 'WWWWWW', 'WW##WW', '.dddd.'], 12, 14)
    f.blush(9, 17, 30, 19)
    f.nose(18)
    f.rect(18, 22, 21, 22, '#'); f.px(17, 23, '#'); f.px(22, 23, '#')
    f.rect(18, 24, 21, 24, 'd')
    f.spr(DROP, 32, 9)
    # пар стыда над головой
    for x, y in ((8, -3), (9, -2), (8, -1), (30, -3), (31, -2), (30, -1), (19, -4), (20, -3), (19, -2)):
        f.px(x, y, 'p', fx=True)
    return f


def podvel():
    f = Face(nose=False)
    f.brows(10, 13, 17, 8)
    f.pair(['.#####.', '#W###W#', '#WW##W#', '#W###W#', '#bbbbb#', '.bbbbb.'], 11, 13)
    f.nose(20, small=True)
    # ручьи слёз
    for y in range(19, 25):
        f.px(12, y, 'b'); f.px(13, y, 'W' if y % 2 else 'b')
        f.px(27, y, 'b'); f.px(26, y, 'W' if y % 2 else 'b')
    f.spr(DROP_S, 11, 25); f.spr(DROP_S, 26, 25)
    # закушенная губа
    f.rect(16, 22, 23, 22, '#'); f.px(15, 23, '#'); f.px(24, 23, '#')
    f.rect(18, 23, 21, 23, 'W'); f.rect(17, 24, 22, 24, 'd')
    # тучка над головой
    f.spr(['...gggg....', '.gggggggg..', 'ggggggggggg', '.GGGGGGGGG.'], 27, -4, fx=True)
    for x in (29, 32, 35):
        f.px(x, 1, 'b', fx=True); f.px(x - 1, 3, 'b', fx=True)
    return f


def zlost():
    f = Face()
    f.brows(11, 9, 18, 13, c='#')
    f.pair(['##...', '.##..', '..###', '.##..', '##...'], 12, 13)
    f.teeth(12, 21, 27, 24)
    f.px(12, 21, 's'); f.px(27, 21, 's')
    f.spr(VEIN, 29, 1)
    f.spr(PUFF, -3, 16, fx=True); f.spr(PUFF, 38, 16, fx=True, flip=True)
    f.cheeks(18, 19, 2)
    return f


def rasteryan():
    f = Face()
    f.browL(11, 10, 17, 9)
    f.browR(11, 12, 17, 12)
    f.spr(['.####.', '###WW#', '###WW#', '#WWWW#', '#WWWW#', '.####.'], 12, 12)
    f.spr(['.###.', '#WWW#', '#WW##', '#WW##', '.###.'], 23, 14)
    for i, y in enumerate([24, 24, 23, 23, 22, 23, 23, 22, 22, 21]):
        f.px(16 + i, y, '#')
    f.spr(DROP, 3, 8)
    f.spr(['.yyyy.', 'yy..yy', '....yy', '...yy.', '..yy..', '......', '..yy..'], 34, 0)
    f.spr(['.yy.', 'y..y', '..y.', '....', '..y.'], 29, -4, fx=True)
    return f


def obida():
    f = Face()
    # надутые щёки: лицо шире
    for y in range(18, 23):
        f.px(8, y, 's'); f.px(31, y, 's')
    for y in range(19, 22):
        f.px(7, y, 's'); f.px(32, y, 's'); f.px(6, y, 'd'); f.px(33, y, 'd')
    f.brows(11, 11, 18, 12)
    eye = ['dddddd', '######', 'WWW###', '.WWW#.']
    f.spr(eye, 12, 13); f.spr(eye, 22, 13)
    f.cheeks(18, 21, 4)
    # надутые губы: дуга вниз и выпяченная нижняя губа
    f.rect(18, 22, 21, 22, '#'); f.px(17, 23, '#'); f.px(22, 23, '#')
    f.rect(18, 23, 21, 23, 'p'); f.rect(18, 24, 21, 24, 'P')
    f.spr(PUFF, 37, 20, fx=True, flip=True)
    f.spr(['W.', '.W', 'W.'], 36, 17, fx=True)
    return f


def ustalost():
    f = Face()
    f.brows(11, 12, 13, 11, th=1); f.brows(13, 11, 17, 11, th=1)
    f.pair(['dddddd', 'dddddd', '######', '.W##W.', '......', 'mmmmm.'], 12, 12)
    f.spr(['.####.', '#HHHH#', '#HHHH#', '#rrrr#', '.####.'], 17, 21)
    f.spr(DROP, 27, 7); f.spr(DROP_S, 33, 13)
    f.spr(PUFF, 37, 21, fx=True, flip=True); f.spr(['WW', 'Wg'], 35, 25, fx=True)
    return f


def sobran():
    f = Face()
    f.brows(11, 11, 17, 12)
    f.pair(['######', 'W####W'], 12, 15)
    f.rect(15, 23, 24, 23, '#')
    f.rect(17, 24, 22, 24, 'd')
    return f


def reshimost():
    f = Face()
    # челюсть вперёд: квадратный подбородок
    f.rect(9, 23, 30, 25, 's'); f.rect(12, 26, 27, 26, 'd'); f.rect(14, 26, 25, 26, 's')
    f.brows(11, 10, 18, 13, c='#')
    f.pair(['######', '#W##W#', '#W##W#', '.####.'], 12, 13)
    f.rect(14, 23, 22, 23, '#'); f.px(23, 22, '#'); f.px(24, 22, '#'); f.px(25, 21, '#'); f.px(26, 20, '#')
    f.rect(15, 25, 22, 25, 'd')
    f.spr(SPARK, 34, 6, fx=True)
    for x, y in ((1, 4), (0, 12), (1, 20), (41, 18), (40, 24)):
        f.rect(x - 3, y, x, y, 'W', fx=True)
    return f


def hitrost():
    f = Face()
    f.browL(11, 10, 17, 9)
    f.browR(11, 13, 17, 13, th=1)
    f.spr(['.####.', '#WW###', '#WW###', '.####.'], 12, 12)
    f.spr(['######', 'W####.'], 22, 15)
    for i, y in enumerate([23, 23, 23, 23, 23, 23, 23, 23, 23, 22, 21, 20]):
        f.px(14 + i, y, '#'); f.px(14 + i, y + 1, '#' if i >= 8 else '.')
    f.px(27, 19, 'd'); f.px(27, 18, 'd')
    f.rect(16, 25, 21, 25, 'd')
    f.spr(SPARK, 30, 19, fx=True)
    return f


def udivlenie():
    f = Face(nose=False)
    f.brows(11, 10, 13, 9); f.brows(13, 9, 17, 9)
    f.pair(['.####.', '#WWWW#', '#W##W#', '#W##W#', '#WWWW#', '.####.'], 12, 12)
    f.nose(19, small=True)
    f.spr(['.####.', '#HHHH#', '#HHHH#', '#HrrH#', '.####.'], 17, 21)
    # восклицательные знаки и штрихи
    f.spr(['yy', 'yy', 'yy', 'yy', '..', 'yy'], 35, 0)
    f.spr(['yy', 'yy', 'yy', '..', 'yy'], 38, -4, fx=True)
    for (x0, y0, x1, y1) in ((3, -1, 1, -3), (-1, 5, -3, 4), (10, -2, 9, -4)):
        f.line(x0, y0, x1, y1, 'W', 1, fx=True)
    return f


def smeh():
    f = Face(nose=False)
    f.brows(11, 10, 13, 9); f.brows(13, 9, 17, 9)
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
    f.px(6, 11, 'b', fx=True); f.px(33, 11, 'b', fx=True)
    for (x0, y0, x1, y1) in ((0, 6, -3, 4), (-1, 12, -4, 12), (39, 6, 42, 4), (40, 12, 43, 12)):
        f.line(x0, y0, x1, y1, 'W', 1, fx=True)
    return f


def vostorg():
    f = Face(nose=False)
    f.brows(11, 10, 13, 9, th=1); f.brows(13, 9, 17, 9, th=1)
    f.pair(['.#####.', '#WW####', '#WW####', '#######', '####yW#', '.#####.'], 11, 11)
    f.nose(18, small=True)
    f.cheeks(18, 19, 2)
    f.spr(['##################',
           '#WWWWWWWWWWWWWWWW#',
           '#HHHHHHHHHHHHHHHH#',
           '.#HHHHrrrrrrHHHH#.',
           '..##rrrrrrrrrr##..',
           '....##########....'], 11, 20)
    f.spr(SPARK, -3, 0, fx=True); f.spr(SPARK, 37, -3, fx=True)
    f.spr(SPARK_S, 36, 12); f.spr(SPARK_S, 1, 16); f.spr(SPARK_S, 4, -4, fx=True)
    f.spr(SPARK, 36, 22, fx=True); f.spr(SPARK_S, 35, 1); f.spr(SPARK_S, 2, 3)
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
        small.save(os.path.join(HERE, 'fc_hero_%s_o.png' % key))
        big.save(os.path.join(HERE, 'fc_hero_%s_big.png' % key))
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
    d.text((14, 10), 'Лица Малого, утрированные (значки вокруг: холст 48x36):', font=fh, fill=(254, 231, 97))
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
    sh.save(os.path.join(HERE, 'Лица Малого, утрированные (18.12.2026 %s).png' % STAMP))

    # лист 2: реальный размер на телефоне x2
    K = 2
    fs = ImageFont.truetype(FONT, 11); fm = ImageFont.truetype(FONT, 14)
    cw = 48 * K + 12
    W = 10 + 7 * cw
    blocks = [('Со значками (48x36), x2', [(n, b) for _, n, s, b in res], BG),
              ('Без выходящих значков (40x28), x2', [(n, s) for _, n, s, b in res], BG),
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
    s2.save(os.path.join(HERE, 'Лица Малого, утрированные, мелко x2 (18.12.2026 %s).png' % STAMP))


if __name__ == '__main__':
    main()
