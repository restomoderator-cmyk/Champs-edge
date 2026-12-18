# -*- coding: utf-8 -*-
"""Проба: лица Малого в 2 раза выше разрешением (80x56, холст со значками 96x72).
Запуск: python3 make_faces_hires.py [ЧЧ-ММ]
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
    def __init__(self, nose=True, jaw=False):
        self.face = Image.new('RGBA', (96, 72), T)
        self.face.paste(make_base(jaw), (OX, OY))
        self.fx = Image.new('RGBA', (96, 72), T)
        self.ic = Image.new('RGBA', (96, 72), T)
        if nose:
            self.nose()

    def px(self, x, y, c, fx=False):
        if c in '. ':
            return
        X, Y = x + OX, y + OY
        if 0 <= X < 96 and 0 <= Y < 72:
            (self.ic if fx == 'i' else self.fx if fx else self.face).putpixel((X, Y), C[c] + (255,))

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
        sm = self.face.copy()
        sm.alpha_composite(outlined(self.ic, (OX, OY, OX + W0, OY + H0)))
        small = sm.crop((OX, OY, OX + W0, OY + H0))
        both = self.ic.copy(); both.alpha_composite(self.fx)
        big = self.face.copy(); big.alpha_composite(outlined(both))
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


EMO = [('norm', 'обычное', norm), ('strah', 'страх', strah), ('podvel', '«подвёл всех»', podvel),
       ('zlost', 'злость на себя', zlost), ('reshimost', 'решимость', reshimost), ('smeh', 'смех', smeh)]
BG = (38, 43, 68); ICE = (192, 203, 220)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def up(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def old_big(key):
    if key == 'norm':
        o = Image.new('RGBA', (48, 36), T)
        o.paste(Image.open(os.path.join(ASSETS, 'fc_hero_norm_o.png')).convert('RGBA'), (4, 4))
        return o
    return Image.open(os.path.join(BROVI, 'fc_hero_%s_big_broviA.png' % key)).convert('RGBA')


def main():
    res = []
    for key, name, fn in EMO:
        small, big = fn().out()
        small.save(os.path.join(HERE, 'fc_hero_%s_o_hires.png' % key))
        big.save(os.path.join(HERE, 'fc_hero_%s_big_hires.png' % key))
        res.append((key, name, old_big(key), big))
    # лист 1: слева 40x28 (x8), справа 80x56 (x4), одного размера на экране
    cw, ch = 384, 288
    colw = cw * 2 + 30
    Wd = colw * 2 + 30; Hd = 70 + 3 * (ch + 44)
    sh = Image.new('RGBA', (Wd, Hd), BG + (255,)); d = ImageDraw.Draw(sh)
    ft = ImageFont.truetype(FONT, 22); fh = ImageFont.truetype(FONT, 24)
    d.text((14, 8), 'Лица Малого: слева сейчас (40x28), справа проба в 2 раза выше разрешением (80x56)', font=fh, fill=(254, 231, 97))
    for i, (key, name, old, new) in enumerate(res):
        x = 15 + (i // 3) * (colw + 15); y = 50 + (i % 3) * (ch + 44)
        d.rectangle((x + cw + 10, y, x + cw + 10 + cw, y + ch), fill=(46, 52, 82))
        sh.alpha_composite(up(old, 8), (x, y)); sh.alpha_composite(up(new, 4), (x + cw + 10, y))
        d.text((x + 10, y + ch + 4), name + ': сейчас, 40x28', font=ft, fill=(255, 255, 255))
        d.text((x + cw + 20, y + ch + 4), name + ': 80x56', font=ft, fill=(255, 255, 255))
    sh.save(os.path.join(HERE, 'Лица Малого, высокое разрешение, проба (18.12.2026 %s).png' % STAMP))
    # лист 2: размер телефона (старое x2, новое x1), тёмный и светлый фон
    cw = 108; Wd = 20 + 6 * cw; rowh = 72 + 20
    s2 = Image.new('RGBA', (Wd, 4 * (rowh + 24) + 10), BG + (255,)); d = ImageDraw.Draw(s2)
    fs = ImageFont.truetype(FONT, 11); fm = ImageFont.truetype(FONT, 13)
    y = 4
    for title, idx, bg in (('Сейчас (40x28), размер на телефоне', 2, BG), ('Выше разрешением (80x56), тот же размер', 3, BG),
                           ('Сейчас, на светлом льду', 2, ICE), ('Выше разрешением, на светлом льду', 3, ICE)):
        if bg != BG:
            d.rectangle((0, y, Wd, y + rowh + 22), fill=bg)
        col = (254, 231, 97) if bg == BG else (24, 20, 37)
        d.text((10, y + 2), title, font=fm, fill=col)
        for i, r in enumerate(res):
            im = r[idx]
            if im.width == 48:
                im = up(im, 2)
            s2.alpha_composite(im, (10 + i * cw, y + 20))
            d.text((14 + i * cw, y + 20 + 72), r[1], font=fs, fill=(255, 255, 255) if bg == BG else (24, 20, 37))
        y += rowh + 24
    s2.save(os.path.join(HERE, 'Лица Малого, высокое разрешение, проба, мелко (18.12.2026 %s).png' % STAMP))


if __name__ == '__main__':
    main()
