# -*- coding: utf-8 -*-
"""Полный набор лиц Малого в высоком разрешении (80x56, холст со значками 96x72), для роликов.
Принцип как у эмодзи: каждая эмоция держится на 2-3 ключевых деталях (брови, глаза, рот, значок).
Версия 2: правки владельца (дождь фоном, растерян в 3 вариантах, надутые щёки обиды) и общая чистка.
Запуск: python3 make_faces_hires_nabor_v2.py [ЧЧ-ММ]
Основа: голова из season-app/assets/fc_hero_norm_o.png, черты стёрты, контур сглажен по правилу Scale2x
(без новых цветов), затем дорисованы пряди, тени и черты лица попиксельно. Стиль эмоций: «средний вариант»,
брови в цвет волос (вариант А)."""
import os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, '..', '..', 'assets')
if not os.path.isdir(ASSETS):
    ASSETS = '/home/user/Champs-edge/season-app/assets'
BROVI = '/home/user/Champs-edge/season-app/art/maloy-litsa-brovi-18dec'
STAMP = sys.argv[1] if len(sys.argv) > 1 else '00-00'

C = {
    's': (232, 183, 150), 'd': (201, 138, 94), 'h': (76, 52, 38), 'H': (60, 28, 15),
    '#': (24, 20, 37), 'W': (255, 255, 255), 'm': (138, 98, 71), 'r': (228, 59, 68),
    'p': (233, 150, 132), 'P': (222, 128, 116),
    'b': (95, 205, 228), 'B': (50, 130, 200), 'y': (254, 231, 97),
    'g': (139, 155, 180), 'G': (90, 105, 136), 'v': (104, 120, 190),
}
OX, OY = 8, 8
W0, H0 = 80, 56
T = (0, 0, 0, 0)


def scale2x(im):
    w, h = im.size
    out = Image.new('RGBA', (w * 2, h * 2), T)
    g = lambda x, y: im.getpixel((x, y)) if 0 <= x < w and 0 <= y < h else T
    for y in range(h):
        for x in range(w):
            p = g(x, y); a = g(x, y - 1); b = g(x + 1, y); c = g(x - 1, y); d = g(x, y + 1)
            e0 = a if (c == a and c != d and a != b) else p
            e1 = b if (a == b and a != c and b != d) else p
            e2 = c if (d == c and d != b and c != a) else p
            e3 = d if (b == d and b != a and d != c) else p
            out.putpixel((2 * x, 2 * y), e0); out.putpixel((2 * x + 1, 2 * y), e1)
            out.putpixel((2 * x, 2 * y + 1), e2); out.putpixel((2 * x + 1, 2 * y + 1), e3)
    return out


def make_base(jaw=False):
    base = Image.open(os.path.join(ASSETS, 'fc_hero_norm_o.png')).convert('RGBA')
    hair = (C['h'], C['H'])
    for y in range(28):
        for x in range(40):
            p = base.getpixel((x, y))
            if p[3] < 128:
                base.putpixel((x, y), T)
            else:
                base.putpixel((x, y), p[:3] + (255,))
    for y in range(8, 26):
        for x in range(9, 31):
            p = base.getpixel((x, y))
            if p[3] and p[:3] not in hair:
                base.putpixel((x, y), C['s'] + (255,))
    if jaw:  # челюсть вперёд: квадратный подбородок
        for y in range(23, 26):
            for x in range(9, 31):
                base.putpixel((x, y), C['s'] + (255,))
    b = scale2x(base)
    S = C['s'] + (255,); D = C['d'] + (255,); Hc = C['H'] + (255,); hc = C['h'] + (255,)
    # тень по краю челюсти и под подбородком
    src = b.copy()
    for y in range(40, 52):
        for x in range(1, 79):
            if src.getpixel((x, y)) == S and (src.getpixel((x - 1, y))[3] == 0 or src.getpixel((x + 1, y))[3] == 0):
                b.putpixel((x, y), D)
    for x in range(30, 50):
        if b.getpixel((x, 52)) == S:
            b.putpixel((x, 52), D)
    # тень под чёлкой на лбу
    for x in range(20, 60):
        if b.getpixel((x, 16)) == S and b.getpixel((x, 15))[:3] in hair:
            b.putpixel((x, 16), D)
    # уши: завиток
    for y in range(32, 38):
        b.putpixel((15, y), D); b.putpixel((64, y), D)
    # пряди чёлки: тонкие светлые штрихи по направлению зачёса и зубчики по нижнему краю
    def strand(x0, y0, x1, y1, col=hc):
        n = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(n + 1):
            x = round(x0 + (x1 - x0) * i / n); y = round(y0 + (y1 - y0) * i / n)
            if b.getpixel((x, y)) == Hc:
                b.putpixel((x, y), col)
    strand(42, 5, 26, 12); strand(48, 6, 33, 14); strand(36, 4, 24, 8)
    strand(50, 5, 60, 8); strand(54, 4, 62, 6)
    for x0, x1, dep in ((20, 23, 2), (25, 30, 1), (27, 29, 2), (33, 37, 1), (34, 35, 2), (41, 43, 1)):
        for x in range(x0, x1 + 1):
            for k in range(dep):
                if b.getpixel((x, 16 + k))[:3] not in hair:
                    b.putpixel((x, 16 + k), Hc)
    return b


class Face:
    def __init__(self, nose=True, jaw=False, drop=0):
        self.dy = 0
        self.face = Image.new('RGBA', (96, 72), T)
        self.face.paste(make_base(jaw), (OX, OY))
        if drop:  # голова опущена: чёлка ниже, черты ниже
            for x in range(20, 60):
                for k in range(drop):
                    self.face.putpixel((x + OX, 16 + k + OY), C['H'] + (255,))
            for x0, x1 in ((20, 23), (27, 29), (34, 35)):
                for x in range(x0, x1 + 1):
                    self.face.putpixel((x + OX, 16 + drop + OY), C['H'] + (255,))
            for x in range(36, 60):
                self.face.putpixel((x + OX, 16 + drop + OY), C['d'] + (255,))
            self.dy = drop
        self.nose_on = nose
        self.fx = Image.new('RGBA', (96, 72), T)
        self.ic = Image.new('RGBA', (96, 72), T)
        self.bg = Image.new('RGBA', (96, 72), T)  # слой за головой (дождь)
        if nose:
            self.nose()

    def px(self, x, y, c, fx=False):
        if c in '. ':
            return
        X, Y = x + OX, y + OY + (0 if fx else self.dy)
        if 0 <= X < 96 and 0 <= Y < 72:
            (self.bg if fx == 'b' else self.ic if fx == 'i' else self.fx if fx else self.face).putpixel((X, Y), C[c] + (255,))

    def spr(self, rows, x, y, fx=False, flip=False):
        for j, row in enumerate(rows):
            if flip:
                row = row[::-1]
            for i, c in enumerate(row):
                self.px(x + i, y + j, c, fx)

    def pair(self, rows, x, y):
        w = len(rows[0])
        self.spr(rows, x, y)
        self.spr(rows, 79 - x - w + 1, y, flip=True)

    def line(self, x0, y0, x1, y1, c='h', th=2, fx=False):
        n = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(n + 1):
            t = i / n if n else 0
            x = round(x0 + (x1 - x0) * t); y = round(y0 + (y1 - y0) * t)
            for k in range(th):
                self.px(x, y + k, c, fx)

    def brow(self, x0, y0, x1, y1, side='LR', c='h'):
        """Бровь от внешнего конца к внутреннему: у внешнего конца тоньше (2), к носу толще (4), со скосом."""
        n = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(n + 1):
            t = i / n
            x = round(x0 + (x1 - x0) * t); y = round(y0 + (y1 - y0) * t)
            th = 2 if t < 0.25 else 3 if t < 0.6 else 4
            if i == n:
                th = 3
            for k in range(th):
                if 'L' in side:
                    self.px(x, y + k, c)
                if 'R' in side:
                    self.px(79 - x, y + k, c)

    def rect(self, x0, y0, x1, y1, c, fx=False):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self.px(x, y, c, fx)

    def nose(self, y=37):
        self.spr(['...dd...', '..dddd..', '.dddddd.', 'dddddddd', '.mddddm.'], 36, y)

    def shape(self, x, y, insets, fill):
        """Рот-фигура: строки с отступами от краёв, тёмный контур, заливка по функции fill(i, j, w)."""
        w = fill.w
        mask = set()
        for j, ins in enumerate(insets):
            for i in range(ins, w - ins):
                mask.add((i, j))
        for (i, j) in mask:
            edge = any((i + dx, j + dy) not in mask for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            self.px(x + i, y + j, '#' if edge else fill(i, j))

    def teeth(self, x0, y0, x1, y1):
        """Сжатые зубы: рамка, два ряда зубов, скруглённые углы."""
        mid = (y0 + y1) // 2
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                corner = (x in (x0, x1)) and (y in (y0, y1))
                if corner:
                    continue
                border = x in (x0, x1) or y in (y0, y1)
                c = '#'
                if not border and y != mid and (x - x0) % 4 != 0:
                    c = 'W'
                self.px(x, y, c)

    def cheeks(self, y0, y1, w):
        for y in range(y0, y1 + 1):
            for x in range(20, 20 + w):
                edge = (y in (y0, y1)) and (x in (20, 20 + w - 1))
                if not edge:
                    c = 'P' if (x + y) % 5 == 0 else 'p'
                    self.px(x, y, c); self.px(79 - x, y, c)

    def out(self):
        def outlined(layer, clip=None):
            o = layer.copy()
            for y in range(72):
                for x in range(96):
                    if layer.getpixel((x, y))[3] or self.face.getpixel((x, y))[3]:
                        continue
                    if clip and not (clip[0] <= x < clip[2] and clip[1] <= y < clip[3]):
                        continue
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        xx, yy = x + dx, y + dy
                        if 0 <= xx < 96 and 0 <= yy < 72 and layer.getpixel((xx, yy))[3]:
                            o.putpixel((x, y), C['#'] + (255,)); break
            return o
        sm = outlined(self.bg, (OX, OY, OX + W0, OY + H0))
        sm.alpha_composite(self.face)
        sm.alpha_composite(outlined(self.ic, (OX, OY, OX + W0, OY + H0)))
        small = sm.crop((OX, OY, OX + W0, OY + H0))
        both = self.ic.copy(); both.alpha_composite(self.fx)
        big = outlined(self.bg); big.alpha_composite(self.face); big.alpha_composite(outlined(both))
        return small, big


I = 'i'
EYE = ['...#####WW', '.#######WW', '##########', '.########.']
EYE_BIG = ['..######..', '.########.', '######WW##', '######WW##', '##########', '##W#######', '.########.', '..######..']
DROP = ['..b..', '..b..', '.bbb.', '.bWb.', 'bbWbb', 'bbbbb', 'bbbBb', '.BBB.']
DROP_S = ['.b.', '.b.', 'bWb', 'bbb', '.B.']
SPARK = ['....yy....', '....yy....', '....yy....', '...yWWy...', 'yyyWWWWyyy', 'yyyWWWWyyy', '...yWWy...', '....yy....', '....yy....', '....yy....']
SPARK_S = ['..y..', '..y..', 'yyWyy', '..y..', '..y..']
VEIN = ['.rrr..rrr.', 'rrrr..rrrr', 'rrr....rrr', 'rr......rr', '..........',
        '..........', 'rr......rr', 'rrr....rrr', 'rrrr..rrrr', '.rrr..rrr.']
CLOUD = ['.......gggggg.........', '....gggggggggggg......', '..gggggggggggggggg....', '.ggggggggggggggggggg..',
         'gggggggggggggggggggggg', 'gggGggggggGgggggggGggg', '.GGGGGGGGGGGGGGGGGGGG.', '...GGGGGGGGGGGGGGGG...']


def eyes(f, rows, y, xl=26, xr=44):
    f.spr(rows, xl, y); f.spr(rows, xr, y)


def norm():
    f = Face()
    f.line(24, 26, 26, 25, 'h', 2); f.line(26, 25, 35, 25, 'h', 2); f.px(36, 26, 'h')
    f.line(55, 26, 53, 25, 'h', 2); f.line(53, 25, 44, 25, 'h', 2); f.px(43, 26, 'h')
    eyes(f, EYE, 30)
    f.rect(26, 34, 34, 34, 'd'); f.rect(44, 34, 52, 34, 'd')
    f.spr(['dddddddddddd', '.mmmmmmmmmm.', '..WWWWWWWW..', '..WWWWWWWW..', '..dddddddd..', '...dddddd...'], 34, 44)
    return f


def strah():
    f = Face()
    f.brow(21, 25, 34, 18)
    eyes(f, EYE_BIG, 27)
    f.rect(27, 36, 34, 36, 'd'); f.rect(45, 36, 52, 36, 'd')
    f.teeth(29, 43, 49, 50)
    f.px(28, 45, '#'); f.px(28, 48, '#'); f.px(50, 45, '#'); f.px(50, 48, '#')
    f.rect(33, 52, 45, 52, 'd')
    for x, n in ((41, 3), (45, 5), (49, 4), (53, 6), (57, 5)):
        f.rect(x, 17, x + 1, 17 + n - 1, 'v')
    f.spr(DROP, 65, 20, fx=I); f.spr(DROP_S, 9, 26, fx=I); f.spr(DROP_S, 70, 31, fx=I)
    return f


def podvel():
    f = Face()
    f.brow(19, 27, 34, 18)
    eyes(f, EYE, 30)
    f.rect(26, 34, 35, 34, 'b'); f.rect(44, 34, 53, 34, 'b')
    f.px(27, 34, 'W'); f.px(45, 34, 'W'); f.px(33, 34, 'W'); f.px(51, 34, 'W')
    for y in range(35, 50):
        for (x0, s) in ((26, 1), (53, -1)):
            f.px(x0, y, 'b'); f.px(x0 + s, y, 'W' if y % 3 == 0 else 'b'); f.px(x0 + 2 * s, y, 'b'); f.px(x0 + 3 * s, y, 'B')
    f.spr(DROP_S, 24, 50); f.spr(DROP_S, 51, 50)
    # закушенная губа: уголки вниз, верхние зубы на нижней губе
    f.rect(33, 44, 46, 44, '#'); f.rect(31, 45, 32, 45, '#'); f.rect(47, 45, 48, 45, '#')
    f.px(30, 46, '#'); f.px(49, 46, '#')
    f.rect(36, 45, 43, 46, 'W'); f.px(39, 45, 'd'); f.px(39, 46, 'd'); f.px(40, 45, 'W')
    f.rect(35, 47, 44, 47, 'm'); f.rect(36, 48, 43, 48, 'd')
    f.spr(CLOUD, 54, -7, fx=True)
    for x, y in ((58, 3), (64, 2), (70, 3), (61, 6), (67, 6)):
        f.px(x, y, 'b', fx=True); f.px(x, y + 1, 'b', fx=True)
    return f


def zlost():
    f = Face()
    f.brow(21, 18, 37, 27)
    # глаза уголками
    for (x0, y0, x1, y1) in ((25, 27, 35, 31), (25, 36, 35, 32)):
        f.line(x0, y0, x1, y1, '#', 3); f.line(79 - x0, y0, 79 - x1, y1, '#', 3)
    f.px(35, 30, 's'); f.px(44, 30, 's')
    f.line(38, 29, 38, 33, 'd', 1); f.line(41, 29, 41, 33, 'd', 1)   # складки над переносицей
    f.teeth(24, 43, 55, 50)
    f.line(22, 41, 23, 44, 'd', 1); f.line(57, 41, 56, 44, 'd', 1)
    f.rect(32, 52, 47, 52, 'd')
    f.cheeks(36, 39, 5)
    f.spr(VEIN, 60, 2, fx=I)
    return f


def reshimost():
    f = Face(jaw=True)
    f.brow(21, 21, 37, 27)
    eyes(f, EYE, 30)
    f.rect(27, 34, 34, 34, 'd'); f.rect(45, 34, 52, 34, 'd')
    f.rect(28, 46, 45, 47, '#'); f.rect(46, 45, 48, 46, '#'); f.rect(49, 44, 50, 45, '#')
    f.rect(51, 42, 52, 44, '#'); f.rect(53, 40, 53, 42, '#')
    f.line(56, 37, 56, 41, 'd', 1)
    f.rect(32, 50, 44, 50, 'd'); f.rect(34, 51, 42, 51, 'd')
    f.spr(SPARK, 67, 10, fx=I)
    return f


class MouthFill:
    def __init__(self, w, h):
        self.w, self.h = w, h

    def __call__(self, i, j):
        w, h = self.w, self.h
        if j <= 3:
            return 'd' if (i % 5 == 0 and j < 3) else 'W'
        cx = (w - 1) / 2
        if j >= h - 6 and ((i - cx) / 9.5) ** 2 + ((j - (h - 1)) / 5.5) ** 2 <= 1:
            return 'P' if j == h - 5 and abs(i - cx) < 4 else 'r'
        return 'H'


def smeh():
    f = Face(nose=False)
    f.brow(22, 20, 27, 18); f.brow(27, 18, 35, 18)
    f.pair(['....####....', '..########..', '.####..####.', '###......###', '##........##'], 24, 25)
    f.spr(['..dddd..', '.dddddd.', '.mddddm.'], 36, 34)
    f.shape(24, 39, [1, 0, 0, 0, 0, 1, 1, 2, 3, 4, 6, 9], MouthFill(32, 12))
    f.cheeks(33, 36, 5)
    f.line(21, 38, 23, 36, 'd', 1); f.line(58, 38, 56, 36, 'd', 1)
    f.spr(DROP_S, 16, 26); f.spr(DROP_S, 60, 26)
    f.spr(DROP_S, 8, 19, fx=I); f.spr(DROP_S, 68, 19, fx=I)
    return f



PUFF = ['..WWW....', '.WWWWWW..', 'WWWWWWWW.', 'WWWWWWWWg', '.WWWWWgg.', '..gggg...']
PUFF_S = ['.WW.', 'WWWg', '.gg.']
QMARK = ['..yyyyyy..', '.yyyyyyyy.', 'yyy....yyy', 'yy......yy', '.......yyy', '......yyy.', '....yyyy..', '....yyy...',
         '....yy....', '..........', '....yy....', '....yy....']
EXCL = ['.yyy.', 'yyyyy', 'yyyyy', 'yyyyy', '.yyy.', '.yyy.', '.yyy.', '..y..', '.....', '.yyy.', '.yyy.']
STAR = ['.....#.....', '....#y#....', '....#y#....', '#####y#####', '#yyyyWyyyy#', '.#yyyWWyy#.', '..#yyyyy#..',
        '.#yyy#yyy#.', '.#yy#.#yy#.', '.###...###.']


def open_eye(f, x, y, w=10, h=5, pupil=(3, 1, 4, 3), lid=0, glint=True):
    """Открытый глаз с белком (там, где важен взгляд или глаза распахнуты): верхнее веко тёмное, нижнее мягкое."""
    ins = {3: [0, 0, 1], 4: [1, 0, 0, 1], 5: [2, 1, 0, 1, 2], 6: [2, 1, 0, 0, 1, 2], 7: [3, 1, 0, 0, 0, 1, 3],
           8: [3, 1, 0, 0, 0, 0, 1, 3]}[h]
    mask = set((i, j) for j in range(h) for i in range(ins[j], w - ins[j]))
    px0, py0, pw, ph = pupil
    for (i, j) in sorted(mask):
        edge = any((i + dx, j + dy) not in mask for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        if j < lid:
            c = 'd'
        elif j == lid:
            c = '#'
        elif edge:
            c = 'm' if j == h - 1 else '#'
        elif px0 <= i < px0 + pw and py0 <= j < py0 + ph:
            c = '#'
        else:
            c = 'W'
        f.px(x + i, y + j, c)
    if glint:
        gx, gy = px0 + pw - 1, max(py0, lid + 1)
        if (gx, gy) in mask and gy < h - 1:
            f.px(x + gx, y + gy, 'W')


def soft_brows(f, y=25, lift=0):
    f.line(24, y + 1, 26, y, 'h', 2); f.line(26, y, 35, y - lift, 'h', 2); f.px(36, y + 1 - lift, 'h')
    f.line(55, y + 1, 53, y, 'h', 2); f.line(53, y, 44, y - lift, 'h', 2); f.px(43, y + 1 - lift, 'h')


def joy():  # широкая улыбка с зубами, щёки приподняты, брови мягко вверх
    f = Face()
    soft_brows(f, 23)
    eyes(f, EYE, 29)
    f.line(26, 34, 34, 34, 'd', 1); f.line(45, 34, 53, 34, 'd', 1)
    f.px(25, 33, 'd'); f.px(35, 33, 'd'); f.px(44, 33, 'd'); f.px(54, 33, 'd')
    f.spr(['mm................mm',
           '.mmmmmmmmmmmmmmmmmm.',
           '..WWWWWWWWWWWWWWWW..',
           '...WWWWWWWWWWWWWW...',
           '....mWWWWWWWWWWm....',
           '.....dddddddddd.....',
           '.......dddddd.......'], 30, 43)
    f.px(29, 42, 'd'); f.px(50, 42, 'd')
    f.cheeks(37, 40, 5)
    return f


def sad():  # глаза опущены и закрыты дугой вниз, брови домиком, рот уголками вниз
    f = Face()
    f.line(23, 27, 35, 23, 'h', 2); f.line(56, 27, 44, 23, 'h', 2)
    arc = ['##......##', '.###..###.', '..######..']
    eyes(f, arc, 31)
    f.rect(27, 29, 34, 29, 'd'); f.rect(45, 29, 52, 29, 'd')
    f.spr(['....mmmmmmmm....',
           '..mmmddddddmmm..',
           '.mm..........mm.',
           'mm............mm'], 32, 45)
    f.rect(36, 50, 43, 50, 'd')
    return f


def smirk():  # лёгкая улыбка одним углом, взгляд прямой
    f = Face()
    f.line(24, 26, 26, 25, 'h', 2); f.line(26, 25, 35, 25, 'h', 2); f.px(36, 26, 'h')
    f.line(55, 24, 53, 22, 'h', 2); f.line(53, 22, 44, 23, 'h', 2); f.px(43, 25, 'h')
    eyes(f, EYE, 30)
    f.rect(26, 34, 34, 34, 'd'); f.rect(44, 34, 52, 34, 'd')
    f.rect(31, 46, 42, 46, 'm'); f.rect(43, 45, 46, 45, 'm'); f.rect(47, 44, 49, 44, 'm'); f.px(50, 43, 'm'); f.px(51, 42, 'm')
    f.rect(38, 47, 45, 47, 'W'); f.rect(43, 46, 47, 46, 'W'); f.rect(47, 45, 48, 45, 'W')
    f.rect(36, 48, 46, 48, 'm'); f.px(47, 47, 'm'); f.px(48, 46, 'm'); f.px(49, 45, 'm')
    f.rect(34, 47, 37, 47, 'm')
    f.rect(36, 50, 44, 50, 'd'); f.line(53, 40, 53, 42, 'd', 1)
    return f


def stern():  # хмурый: брови низко на глазах, морщина между бровей, рот уголками вниз
    f = Face()
    f.brow(22, 26, 37, 28)
    f.line(38, 23, 38, 29, 'm', 1); f.line(41, 23, 41, 29, 'm', 1); f.px(39, 22, 'd'); f.px(40, 22, 'd')
    eyes(f, ['.#######WW', '##########', '.########.'], 31)
    f.rect(27, 35, 34, 35, 'd'); f.rect(45, 35, 52, 35, 'd')
    f.spr(['..mmmmmmmmmmmm..', '.mm..........mm.', 'mm............mm'], 32, 46)
    f.rect(35, 47, 44, 47, 'd'); f.rect(36, 50, 43, 50, 'd')
    return f


def sobran():  # спокойный прищур в упор, ясный взгляд, рот твёрдой ровной линией, без морщины
    f = Face()
    f.line(23, 24, 36, 26, 'h', 3); f.line(56, 24, 43, 26, 'h', 3)
    open_eye(f, 26, 30, 10, 4, (3, 1, 4, 2)); open_eye(f, 44, 30, 10, 4, (3, 1, 4, 2))
    f.rect(27, 35, 34, 35, 'd'); f.rect(45, 35, 52, 35, 'd')
    f.rect(33, 46, 46, 47, '#'); f.px(32, 46, '#'); f.px(47, 46, '#')
    f.rect(36, 50, 43, 50, 'd')
    return f


class OFill:
    def __init__(self, w, h):
        self.w, self.h = w, h

    def __call__(self, i, j):
        return 'r' if j >= self.h - 3 and 2 <= i <= self.w - 3 else 'H'


def udivlenie():  # брови под чёлку, круглые глаза, рот «о», восклицательный
    f = Face()
    f.brow(22, 23, 27, 20); f.brow(27, 20, 35, 20)
    open_eye(f, 26, 26, 10, 8, (3, 2, 4, 4)); open_eye(f, 44, 26, 10, 8, (3, 2, 4, 4))
    f.shape(35, 43, [3, 1, 0, 0, 0, 0, 0, 1, 3], OFill(10, 9))
    f.spr(EXCL, 69, 2, fx=I)
    f.spr(EXCL[1:8] + ['.....', '.yyy.'], 76, -4, fx=True)
    return f


def strah():  # огромные глаза с точками-зрачками, синева на лбу, рот открыт и уголками вниз, пот
    f = Face()
    f.brow(21, 24, 34, 18)
    open_eye(f, 25, 25, 11, 8, (4, 3, 3, 3), glint=False); open_eye(f, 44, 25, 11, 8, (4, 3, 3, 3), glint=False)

    class M:
        w = 18
        def __call__(self, i, j):
            return 'W' if j in (1, 2) else 'H'
    f.shape(31, 43, [5, 3, 1, 0, 0, 0, 1], M())
    f.rect(35, 51, 44, 51, 'd')
    for x in range(19, 61):
        n = (4, 6, 3, 5, 7, 4, 6)[(x // 2) % 7] if x % 4 < 2 else 2
        if True:
            for y in range(16, 17 + n):
                if f.face.getpixel((x + OX, y + OY))[:3] == C['s']:
                    f.px(x, y, 'v')
    f.spr(DROP, 65, 20, fx=I); f.spr(DROP_S, 9, 26, fx=I); f.spr(DROP_S, 70, 31, fx=I)
    return f


def mandrazh():  # широко открытые глаза, широкий оскал с двумя рядами стиснутых зубов, красные щёки, капли
    f = Face()
    f.brow(22, 25, 34, 21)
    open_eye(f, 26, 27, 10, 6, (3, 1, 4, 4)); open_eye(f, 44, 27, 10, 6, (3, 1, 4, 4))
    f.cheeks(35, 40, 6)
    f.teeth(25, 43, 54, 50)
    f.px(24, 44, '#'); f.px(24, 49, '#'); f.px(55, 44, '#'); f.px(55, 49, '#')
    f.line(22, 42, 22, 44, 'd', 1); f.line(57, 42, 57, 44, 'd', 1)
    f.spr(DROP, 64, 16, fx=I); f.spr(DROP_S, 71, 27, fx=I); f.spr(DROP_S, 8, 20, fx=I); f.spr(DROP_S, 52, 19)
    return f


def styd():  # яркий румянец через всё лицо, глаза распахнуты и смотрят вниз, маленький сжатый рот, голова опущена
    f = Face(nose=False, drop=2)
    f.line(23, 25, 35, 22, 'h', 2); f.line(56, 25, 44, 22, 'h', 2)
    for y in range(33, 41):
        for x in range(18, 62):
            if (y in (33, 40)) and (x < 21 or x > 58):
                continue
            f.px(x, y, 'P' if (x + y) % 5 == 0 else 'p')
    open_eye(f, 26, 26, 10, 7, (3, 4, 4, 2), glint=False); open_eye(f, 44, 26, 10, 7, (3, 4, 4, 2), glint=False)
    f.spr(['...mm...', '..mmmm..', '.mmmmmm.', '.mPPPPm.'], 36, 36)
    f.spr(['.######.', '#......#'], 36, 45); f.rect(37, 47, 42, 47, 'd')
    f.spr(DROP, 65, 18, fx=I)
    return f


def rasteryan():  # одна бровь высоко, другая низко; зрачки в разные стороны; рот волной набок; вопрос
    f = Face()
    f.brow(21, 22, 27, 19, 'L'); f.brow(27, 19, 35, 20, 'L')
    f.brow(22, 28, 36, 27, 'R')
    open_eye(f, 25, 25, 11, 7, (1, 1, 4, 3))
    open_eye(f, 44, 31, 10, 6, (5, 2, 4, 3))
    pts = [0, 0, 0, 1, 1, 0, -1, -1, -1, 0, 1, 1, 1, 0, -1, -2, -2, -2, -3, -3]
    for i, dyy in enumerate(pts):
        x = 31 + i; y = 48 + dyy - i // 6
        f.px(x, y, '#'); f.px(x, y + 1, '#')
    f.spr(QMARK, 66, 1, fx=I)
    f.spr(['.yyy.', 'y...y', '...yy', '..yy.', '..y..', '.....', '..y..'], 78, -5, fx=True)
    f.spr(DROP, 7, 18, fx=I)
    return f


def obida():  # веки наполовину, зрачки в сторону, брови низко и сведены, надутые губы и щёки, пар «хмф»
    f = Face()
    for (x0, x1, y0, y1) in ((16, 17, 37, 47), (14, 15, 40, 45)):
        f.rect(x0, y0, x1, y1, 's'); f.rect(79 - x1, y0, 79 - x0, y1, 's')
    f.rect(13, 41, 13, 44, 'd'); f.rect(66, 41, 66, 44, 'd')
    f.px(14, 40, 'd'); f.px(14, 45, 'd'); f.px(65, 40, 'd'); f.px(65, 45, 'd'); f.px(16, 47, 'd'); f.px(63, 47, 'd')
    f.cheeks(37, 43, 8)
    f.brow(22, 24, 37, 27)
    open_eye(f, 26, 27, 10, 7, (1, 3, 4, 3), lid=2, glint=False); open_eye(f, 44, 27, 10, 7, (1, 3, 4, 3), lid=2, glint=False)
    f.spr(['..######..', '.#pppppp#.', '#PPPPPPPP#', '.#PPPPPP#.', '..dddddd..'], 35, 44)
    f.spr(PUFF, 68, 34, fx=I); f.spr(PUFF_S, 75, 29, fx=True)
    return f


def ustalost():  # тяжёлые веки, мешки под глазами, брови опущены, рот приоткрыт, облачко выдоха, пот
    f = Face()
    f.line(22, 28, 35, 24, 'h', 2); f.line(57, 28, 44, 24, 'h', 2)
    for xl in (26, 44):
        f.rect(xl + 1, 27, xl + 8, 27, 'm'); f.rect(xl, 28, xl + 9, 30, 'd')
        f.spr(['##########', '.#######W.'], xl, 31)
        f.rect(xl + 1, 34, xl + 8, 34, 'd'); f.rect(xl + 2, 35, xl + 7, 35, 'd'); f.rect(xl + 1, 36, xl + 2, 36, 'd')

    class M:
        w = 12
        def __call__(self, i, j):
            return 'r' if j == 4 and 3 <= i <= 8 else 'H'
    f.shape(34, 44, [3, 1, 0, 0, 0, 1], M())
    f.rect(36, 51, 43, 51, 'd')
    f.spr(DROP, 55, 17); f.spr(DROP, 65, 22, fx=I); f.spr(DROP_S, 21, 36)
    f.spr(PUFF, 60, 49, fx=True); f.spr(PUFF_S, 54, 53, fx=True)
    return f


def hitrost():  # прищур обоими глазами, взгляд искоса, одна бровь поднята, ухмылка одним углом
    f = Face()
    f.brow(21, 22, 27, 19, 'L'); f.brow(27, 19, 35, 21, 'L')
    f.brow(22, 26, 36, 27, 'R')
    for xl in (26, 44):
        open_eye(f, xl, 30, 10, 4, (5, 1, 4, 2), glint=False)
        f.rect(xl + 1, 34, xl + 8, 34, 'd'); f.rect(xl + 1, 29, xl + 8, 29, 'd')
    f.rect(28, 46, 44, 47, '#'); f.rect(45, 45, 47, 46, '#'); f.rect(48, 44, 49, 45, '#')
    f.rect(50, 42, 51, 44, '#'); f.rect(52, 39, 53, 42, '#')
    f.line(56, 36, 56, 40, 'd', 1)
    f.rect(32, 50, 42, 50, 'd')
    f.spr(SPARK_S, 68, 36, fx=I)
    return f


def vostorg():  # глаза-звёзды, рот открыт во всю ширину, румянец, искры
    f = Face(nose=False)
    f.brow(22, 22, 27, 19); f.brow(27, 19, 35, 19)
    f.spr(STAR, 25, 24); f.spr(STAR, 44, 24)
    f.spr(['..dddd..', '.dddddd.', '.mddddm.'], 36, 34)
    f.cheeks(35, 38, 5)
    f.shape(22, 39, [1, 0, 0, 0, 0, 0, 1, 2, 3, 4, 6, 9, 12], MouthFill(36, 13))
    f.spr(SPARK, 68, 2, fx=I); f.spr(SPARK_S, 3, 6, fx=I); f.spr(SPARK_S, 2, 30, fx=I); f.spr(SPARK_S, 71, 26, fx=I)
    f.spr(SPARK, -6, 42, fx=True); f.spr(SPARK_S, 80, 44, fx=True); f.spr(SPARK_S, -6, -6, fx=True)
    return f


def reshimost():  # брови резко к носу, взгляд в упор, челюсть вперёд, твёрдая улыбка одним углом
    f = Face(jaw=True)
    f.brow(21, 21, 37, 27)
    eyes(f, EYE, 30)
    f.rect(27, 34, 34, 34, 'd'); f.rect(45, 34, 52, 34, 'd')
    f.rect(30, 46, 46, 47, '#'); f.rect(47, 45, 49, 46, '#'); f.rect(50, 44, 51, 45, '#')
    f.rect(32, 50, 44, 50, 'd'); f.rect(34, 51, 42, 51, 'd')
    f.spr(SPARK, 67, 10, fx=I)
    return f


_zl = zlost
def zlost():
    f = _zl()
    f.cheeks(34, 40, 7)
    for (x0, y0, x1, y1) in ((25, 27, 35, 31), (25, 36, 35, 32)):
        f.line(x0, y0, x1, y1, '#', 3); f.line(79 - x0, y0, 79 - x1, y1, '#', 3)
    return f



C['S'] = (244, 208, 180)   # блик на коже (надутые щёки)


def rain(f, layer='b'):
    """Косой дождь по всему холсту за головой."""
    for r, gy in enumerate(range(-12, 70, 10)):
        for gx in range(-10, 100, 15):
            x = gx + (r % 3) * 5 - OX; y = gy + (gx // 15 % 2) * 4 - OY
            for k in range(5):
                f.px(x - k // 2, y + k, 'W' if k == 0 else 'b' if k < 4 else 'B', fx=layer)


def podvel():  # брови домиком, ручьи слёз, закушенная губа, дождь за головой
    f = Face()
    f.brow(19, 27, 34, 19)
    eyes(f, EYE, 30)
    f.rect(26, 34, 35, 34, 'b'); f.rect(44, 34, 53, 34, 'b')
    f.px(27, 34, 'W'); f.px(45, 34, 'W'); f.px(33, 34, 'W'); f.px(51, 34, 'W')
    for y in range(35, 50):
        for (x0, s) in ((26, 1), (53, -1)):
            f.px(x0, y, 'b'); f.px(x0 + s, y, 'W' if y % 3 == 0 else 'b'); f.px(x0 + 2 * s, y, 'b'); f.px(x0 + 3 * s, y, 'B')
    f.spr(DROP_S, 24, 50); f.spr(DROP_S, 51, 50)
    f.rect(33, 44, 46, 44, '#'); f.rect(31, 45, 32, 45, '#'); f.rect(47, 45, 48, 45, '#')
    f.px(30, 46, '#'); f.px(49, 46, '#')
    f.rect(36, 45, 43, 46, 'W'); f.px(39, 45, 'd'); f.px(39, 46, 'd')
    f.rect(35, 47, 44, 47, 'm'); f.rect(36, 48, 43, 48, 'd')
    rain(f)
    return f


def podvel_bg():
    """То же лицо на тёмном грозовом фоне с дождём (прямоугольник 96x72 без прозрачности)."""
    f = podvel()
    bg = Image.new('RGBA', (96, 72), (40, 46, 78, 255))
    for y in range(72):
        for x in range(96):
            if y < 10 and (x * 7 + y * 3) % 11 < 9 - y:
                bg.putpixel((x, y), (58, 68, 102, 255))
    bg.alpha_composite(f.bg)
    bg.alpha_composite(f.face)
    return bg


def strah():
    f = Face()
    f.brow(21, 25, 34, 20)
    open_eye(f, 25, 26, 11, 8, (4, 3, 3, 3), glint=False); open_eye(f, 44, 26, 11, 8, (4, 3, 3, 3), glint=False)

    class M:
        w = 18
        def __call__(self, i, j):
            return 'W' if j in (1, 2) else 'H'
    f.shape(31, 43, [5, 3, 1, 0, 0, 0, 1], M())
    f.rect(35, 51, 44, 51, 'd')
    for x in range(19, 61):
        n = (3, 5, 2, 4, 5, 3, 4)[(x // 2) % 7] if x % 4 < 2 else 2
        for y in range(16, 17 + n):
            if f.face.getpixel((x + OX, y + OY))[:3] in (C['s'], C['d']):
                f.px(x, y, 'v')
    f.spr(DROP, 65, 20, fx=I); f.spr(DROP_S, 9, 26, fx=I); f.spr(DROP_S, 70, 31, fx=I)
    return f


def _rast_base(f, eyes_open=True):
    f.brow(21, 23, 27, 20, 'L'); f.brow(27, 20, 35, 21, 'L')      # одна бровь сильно вверх
    f.line(56, 27, 43, 27, 'h', 3)                               # другая ровная, чуть ниже
    if eyes_open:
        open_eye(f, 26, 28, 10, 6, (5, 1, 4, 3)); open_eye(f, 44, 29, 10, 6, (5, 1, 4, 3))
    f.spr(DROP, 66, 22, fx=I)
    f.spr(QMARK, 66, 1, fx=I)
    f.spr(['.yyy.', 'y...y', '...yy', '..yy.', '..y..', '.....', '..y..'], 78, -5, fx=True)


def rasteryan():  # вариант А: одинаковые глаза, оба смотрят вверх-вбок, рот прямой наклонной чертой
    f = Face()
    _rast_base(f)
    for i in range(14):
        y = 49 - i // 3
        f.px(33 + i, y, '#'); f.px(33 + i, y + 1, '#')
    return f


def rasteryanB():  # вариант Б: игровые глаза-щёлочки, маленькая волна набок
    f = Face()
    _rast_base(f, eyes_open=False)
    f.spr(EYE, 26, 29); f.spr(EYE, 44, 30)
    f.rect(26, 33, 34, 33, 'd'); f.rect(44, 34, 52, 34, 'd')
    for i, dyy in enumerate([0, 0, -1, -1, -1, 0, 0, 1, 1, 0, -1, -2, -2, -3]):
        f.px(36 + i, 48 + dyy, '#'); f.px(36 + i, 49 + dyy, '#')
    return f


HAND = ['............mmmm..',
        '...........mssssm.',
        '...........mssssm.',
        '...........mssssm.',
        '...........mssssm.',
        '...........mssssm.',
        '..mmmmmmmmmmssssm.',
        '.mssssssssssssssm.',
        '.msssssssssdssssm.',
        '.msssssssssdssssm.',
        '..mmmmmmdssssssssm',
        '........mssdsdsdsm',
        '........mssssssssm',
        '........mssssssssm',
        '.........mssssssm.',
        '.........mssssssm.',
        '.........mssssssm.',
        '.........mssssssm.',
        '.........mssssssm.',
        '.........mssssssm.',
        '.........mssssssm.']


def rasteryanC():  # вариант В: как А, плюс рука у подбородка (палец у щеки), рот маленькой волной
    f = Face()
    _rast_base(f)
    for i, dyy in enumerate([0, 0, -1, -1, 0, 0, 1, 0, -1, -1]):
        f.px(31 + i, 46 + dyy, '#'); f.px(31 + i, 47 + dyy, '#')
    f.spr(HAND, 38, 43)
    return f


def obida():  # сильно надутые круглые щёки с бликом и румянцем, губы трубочкой, взгляд в сторону, «хмф»
    f = Face()
    for sgn in (1, -1):
        cx = 19 if sgn == 1 else 60
        pts = set()
        for y in range(32, 52):
            for x in range(cx - 11, cx + 11):
                if ((x - cx) / 9.0) ** 2 + ((y - 43) / 8.0) ** 2 <= 1:
                    pts.add((x, y))
        for (x, y) in pts:
            out = (x - sgn, y) not in pts or ((x, y + 1) not in pts and (x - cx) * sgn < 2) 
            f.px(x, y, 'd' if out and (x - cx) * sgn < 3 else 's')
        for y in range(38, 47):
            for x in range(cx - 5, cx + 5):
                if ((x - cx) / 5.0) ** 2 + ((y - 43.5) / 4.5) ** 2 <= 1:
                    f.px(x, y, 'P' if (x + y) % 5 == 0 else 'p')
        f.rect(cx - 5 * sgn - 1, 37, cx - 5 * sgn, 38, 'S'); f.px(cx - 7 * sgn, 40, 'S')
    f.brow(22, 24, 37, 27)
    open_eye(f, 26, 27, 10, 7, (1, 3, 4, 3), lid=2, glint=False); open_eye(f, 44, 27, 10, 7, (1, 3, 4, 3), lid=2, glint=False)
    f.nose()
    f.spr(['..####..', '.#pppp#.', '#PPPPPP#', '#PPPPPP#', '.#PPPP#.', '..####..'], 36, 44)
    f.rect(37, 51, 42, 51, 'd')
    f.spr(PUFF, 70, 28, fx=I); f.spr(PUFF_S, 78, 23, fx=True)
    return f


def ustalost():  # как 😩 и 😮‍💨: брови домиком, глаза зажмурены косо вниз, мешки, рот открыт уголками вниз, выдох
    f = Face()
    f.brow(21, 28, 34, 22)
    for k in range(10):
        y = 30 + (9 - k) // 3
        f.px(26 + k, y, '#'); f.px(26 + k, y + 1, '#'); f.px(53 - k, y, '#'); f.px(53 - k, y + 1, '#')
    for xl in (26, 44):
        f.rect(xl + 1, 35, xl + 8, 35, 'd'); f.rect(xl + 2, 36, xl + 7, 36, 'd')

    class M:
        w = 14
        def __call__(self, i, j):
            return 'r' if j >= 4 and 3 <= i <= 10 else 'H'
    f.shape(33, 43, [4, 2, 1, 0, 0, 0, 1], M())
    f.rect(36, 51, 43, 51, 'd')
    f.spr(DROP, 55, 17); f.spr(DROP, 65, 22, fx=I); f.spr(DROP_S, 20, 37)
    f.spr(PUFF, 63, 44, fx=I); f.spr(PUFF_S, 73, 50, fx=True)
    return f


def sobran():  # прищур в упор, крепкая челюсть, рот твёрдой линией с поджатыми уголками, блик у глаза
    f = Face(jaw=True)
    f.line(23, 25, 36, 27, 'h', 3); f.line(56, 25, 43, 27, 'h', 3)
    open_eye(f, 26, 31, 10, 4, (3, 1, 4, 2)); open_eye(f, 44, 31, 10, 4, (3, 1, 4, 2))
    f.rect(27, 30, 34, 30, 'd'); f.rect(45, 30, 52, 30, 'd')
    f.rect(27, 35, 34, 35, 'd'); f.rect(45, 35, 52, 35, 'd')
    f.rect(32, 46, 47, 47, '#'); f.rect(29, 46, 30, 47, 'd'); f.rect(49, 46, 50, 47, 'd')
    f.rect(36, 50, 43, 50, 'd')
    f.spr(SPARK_S, 68, 26, fx=I)
    return f


def udivlenie():
    f = Face()
    f.brow(22, 23, 27, 21); f.brow(27, 21, 35, 21)
    open_eye(f, 26, 27, 10, 8, (3, 2, 4, 4)); open_eye(f, 44, 27, 10, 8, (3, 2, 4, 4))
    f.shape(35, 43, [3, 1, 0, 0, 0, 0, 0, 1, 3], OFill(10, 9))
    f.spr(EXCL, 69, 2, fx=I)
    f.spr(EXCL[1:8] + ['.....', '.yyy.'], 76, -4, fx=True)
    return f


def vostorg():
    f = Face(nose=False)
    f.brow(22, 23, 27, 20); f.brow(27, 20, 35, 20)
    f.spr(STAR, 25, 25); f.spr(STAR, 44, 25)
    f.spr(['.dddddd.', '.mddddm.'], 36, 36)
    f.cheeks(36, 38, 5)
    f.shape(22, 39, [1, 0, 0, 0, 0, 0, 1, 2, 3, 4, 6, 9, 12], MouthFill(36, 13))
    f.spr(SPARK, 68, 2, fx=I); f.spr(SPARK_S, 3, 6, fx=I); f.spr(SPARK_S, 2, 30, fx=I); f.spr(SPARK_S, 71, 26, fx=I)
    f.spr(SPARK, -6, 42, fx=True); f.spr(SPARK_S, 80, 44, fx=True); f.spr(SPARK_S, -6, -6, fx=True)
    return f


_sm = smeh
def smeh():
    f = Face(nose=False)
    f.brow(22, 22, 27, 20); f.brow(27, 20, 35, 20)
    f.pair(['....####....', '..########..', '.####..####.', '###......###', '##........##'], 24, 26)
    f.spr(['..dddd..', '.dddddd.', '.mddddm.'], 36, 34)
    f.shape(24, 39, [1, 0, 0, 0, 0, 1, 1, 2, 3, 4, 6, 9], MouthFill(32, 12))
    f.cheeks(33, 36, 5)
    f.line(21, 38, 23, 36, 'd', 1); f.line(58, 38, 56, 36, 'd', 1)
    f.spr(DROP_S, 16, 27); f.spr(DROP_S, 60, 27)
    f.spr(DROP_S, 8, 19, fx=I); f.spr(DROP_S, 68, 19, fx=I)
    return f


EMO = [('norm', 'обычное', norm), ('joy', 'радость', joy), ('sad', 'грусть', sad), ('smirk', 'усмешка', smirk),
       ('stern', 'серьёзное', stern), ('udivlenie', 'удивление', udivlenie), ('strah', 'страх', strah),
       ('mandrazh', 'мандраж', mandrazh), ('styd', 'стыд', styd), ('podvel', '«подвёл всех»', podvel),
       ('zlost', 'злость на себя', zlost), ('rasteryan', 'растерян (А)', rasteryan), ('obida', 'обида', obida),
       ('ustalost', 'усталость', ustalost), ('sobran', 'собран', sobran), ('reshimost', 'решимость', reshimost),
       ('hitrost', 'хитрость', hitrost), ('smeh', 'смех', smeh), ('vostorg', 'восторг', vostorg)]
EXTRA = [('rasteryanB', 'растерян (Б): щёлочки, волна', rasteryanB), ('rasteryanC', 'растерян (В): рука у подбородка', rasteryanC)]
PAIRS = [('sobran', 'stern'), ('sobran', 'norm'), ('reshimost', 'hitrost'), ('smirk', 'hitrost'), ('obida', 'sad'),
         ('sad', 'podvel'), ('mandrazh', 'strah'), ('rasteryan', 'udivlenie'), ('joy', 'smeh'), ('ustalost', 'sad')]
BG = (38, 43, 68); ICE = (192, 203, 220)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def up(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def main():
    res = {}
    for key, name, fn in EMO + EXTRA:
        small, big = fn().out()
        small.save(os.path.join(HERE, 'fc_hero_%s_hires_v2.png' % key))
        big.save(os.path.join(HERE, 'fc_hero_%s_big_hires_v2.png' % key))
        res[key] = (name, small, big)
    pbg = podvel_bg(); pbg.save(os.path.join(HERE, 'fc_hero_podvel_fon_hires_v2.png'))
    ft = ImageFont.truetype(FONT, 22); fh = ImageFont.truetype(FONT, 24)
    K, COLS = 4, 5
    cw, ch = 96 * K + 10, 72 * K + 36
    rows = (len(EMO) + COLS - 1) // COLS
    sh = Image.new('RGBA', (COLS * cw + 10, 46 + rows * ch), BG + (255,)); d = ImageDraw.Draw(sh)
    d.text((14, 8), 'Лица Малого, высокое разрешение (80x56), полный набор, версия 2', font=fh, fill=(254, 231, 97))
    for i, (key, name, fn) in enumerate(EMO):
        x = 10 + (i % COLS) * cw; y = 46 + (i // COLS) * ch
        sh.alpha_composite(up(res[key][2], K), (x, y))
        d.text((x + 40, y + 72 * K), name, font=ft, fill=(255, 255, 255))
    sh.save(os.path.join(HERE, 'Лица Малого, набор v2 (18.12.2026 %s).png' % STAMP))
    cw = 104; COLS = 10; rowh = 72 + 18
    fs = ImageFont.truetype(FONT, 11); fm = ImageFont.truetype(FONT, 13)
    s2 = Image.new('RGBA', (20 + COLS * cw, 2 * (22 + 2 * rowh) + 8), BG + (255,)); d = ImageDraw.Draw(s2)
    y = 2
    for title, bg in (('Размер на телефоне, тёмный фон', BG), ('Размер на телефоне, светлый лёд', ICE)):
        if bg != BG:
            d.rectangle((0, y, s2.width, y + 22 + 2 * rowh), fill=bg)
        tc = (254, 231, 97) if bg == BG else (24, 20, 37)
        d.text((10, y + 2), title, font=fm, fill=tc)
        for i, (key, name, fn) in enumerate(EMO):
            x = 10 + (i % COLS) * cw; yy = y + 20 + (i // COLS) * rowh
            s2.alpha_composite(res[key][2], (x, yy))
            d.text((x + 4, yy + 72), name[:15], font=fs, fill=(255, 255, 255) if bg == BG else (24, 20, 37))
        y += 22 + 2 * rowh
    s2.save(os.path.join(HERE, 'Лица Малого, набор v2, мелко (18.12.2026 %s).png' % STAMP))
    K = 3; pw = 2 * 96 * K + 120; prow = 72 * K + 36
    nr = (len(PAIRS) + 2) // 3
    s3 = Image.new('RGBA', (3 * pw + 20, 46 + nr * prow), BG + (255,)); d = ImageDraw.Draw(s3)
    d.text((14, 8), 'Пары, которые легко спутать (справа от пары: размер на телефоне)', font=fh, fill=(254, 231, 97))
    fp = ImageFont.truetype(FONT, 18)
    for i, (a, b) in enumerate(PAIRS):
        x = 10 + (i % 3) * pw; y = 46 + (i // 3) * prow
        for j, k in enumerate((a, b)):
            s3.alpha_composite(up(res[k][2], K), (x + j * 96 * K, y))
            d.text((x + j * 96 * K + 30, y + 72 * K), res[k][0], font=fp, fill=(255, 255, 255))
            s3.alpha_composite(res[k][2], (x + 2 * 96 * K + 6, y + 10 + j * 90))
    s3.save(os.path.join(HERE, 'Лица Малого, набор v2, пары (18.12.2026 %s).png' % STAMP))
    # лист вариантов: растерян А/Б/В и «подвёл всех» с дождём (прозрачный и с фоном), на тёмном и на светлом
    K = 5; cw = 96 * K + 16
    s4 = Image.new('RGBA', (3 * cw + 20, 46 + 2 * (72 * K + 120)), BG + (255,)); d = ImageDraw.Draw(s4)
    d.text((14, 8), 'Варианты: «растерян» (выбрать один) и «подвёл всех» с дождём', font=fh, fill=(254, 231, 97))
    items = [('rasteryan', None), ('rasteryanB', None), ('rasteryanC', None)]
    for i, (k, _) in enumerate(items):
        x = 10 + i * cw; y = 46
        s4.alpha_composite(up(res[k][2], K), (x, y))
        d.text((x + 10, y + 72 * K), res[k][0], font=fp, fill=(255, 255, 255))
        d.rectangle((x + 110, y + 72 * K + 28, x + 110 + 100, y + 72 * K + 28 + 76), fill=ICE)
        s4.alpha_composite(res[k][2], (x + 6, y + 72 * K + 30)); s4.alpha_composite(res[k][2], (x + 112, y + 72 * K + 30))
    y = 46 + 72 * K + 120
    tiles = [('«подвёл всех»: дождь, прозрачный фон', res['podvel'][2], BG), ('то же на светлом льду', res['podvel'][2], ICE),
             ('«подвёл всех»: прямоугольник с фоном', pbg, BG)]
    for i, (name, im, bg) in enumerate(tiles):
        x = 10 + i * cw
        d.rectangle((x, y, x + 96 * K, y + 72 * K), fill=bg)
        s4.alpha_composite(up(im, K), (x, y))
        d.text((x + 10, y + 72 * K), name, font=fp, fill=(255, 255, 255))
        d.rectangle((x + 4, y + 72 * K + 28, x + 104, y + 72 * K + 104), fill=bg)
        s4.alpha_composite(im, (x + 6, y + 72 * K + 30))
    s4.save(os.path.join(HERE, 'Лица Малого, набор v2, варианты растерян и дождь (18.12.2026 %s).png' % STAMP))


if __name__ == '__main__':
    main()
