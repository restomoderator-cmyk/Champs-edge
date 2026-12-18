# -*- coding: utf-8 -*-
"""Набор лиц Деда в высоком разрешении (80x56, холст со значками 96x72), для роликов.
Манера та же, что у набора Малого (maloy-litsa-hires-nabor-v2-18dec): перерисовка, не растяжка;
каждая эмоция держится на 2-3 ключевых деталях (брови, глаза, усы и рот, значок).
Запуск: python3 make_ded_faces_hires.py [ЧЧ-ММ]
Основа: голова из season-app/assets/fc_grandfather_norm_o.png (верхние 28 строк, без шеи), черты стёрты,
контур сглажен по правилу Scale2x, затем попиксельно дорисованы пряди седины, морщины, густые брови,
усы и борода с тенями. Брови в цвет волос (светлый верх, тёмный низ, как в старых лицах)."""
import os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, '..', '..', 'assets')
if not os.path.isdir(ASSETS):
    ASSETS = '/home/user/Champs-edge/season-app/assets'
STAMP = sys.argv[1] if len(sys.argv) > 1 else '00-00'

C = {
    's': (232, 183, 150), 'd': (201, 138, 94), 'S': (244, 208, 180), 'm': (138, 98, 71),
    'L': (192, 203, 220), 'k': (116, 127, 144), 'w': (246, 247, 248), 'n': (154, 166, 186),
    '#': (24, 20, 37), 'W': (255, 255, 255), 'r': (228, 59, 68), 'H': (60, 28, 15),
    'p': (233, 150, 132), 'P': (222, 128, 116),
    'b': (95, 205, 228), 'B': (50, 130, 200), 'y': (254, 231, 97),
    'g': (139, 155, 180), 'G': (90, 105, 136), 'v': (104, 120, 190),
}
OX, OY = 8, 8
W0, H0 = 80, 56
T = (0, 0, 0, 0)
HAIRS = (C['L'], C['k'], C['w'], C['n'])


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


_BASE = None


def make_base():
    global _BASE
    if _BASE is not None:
        return _BASE.copy()
    src = Image.open(os.path.join(ASSETS, 'fc_grandfather_norm_o.png')).convert('RGBA').crop((0, 0, 40, 28))
    base = Image.new('RGBA', (40, 28), T)
    for y in range(28):
        for x in range(40):
            p = src.getpixel((x, y))
            if p[3] >= 128:
                c = p[:3]
                if c == (192, 203, 219):
                    c = C['L']
                base.putpixel((x, y), c + (255,))
    S = C['s'] + (255,); Lc = C['L'] + (255,); Kc = C['k'] + (255,); Wc = C['w'] + (255,); Nc = C['n'] + (255,)
    D = C['d'] + (255,)
    for y in range(10, 19):                 # стереть брови, глаза, нос
        for x in range(8, 32):
            base.putpixel((x, y), S)
    for y in range(20, 24):                 # стереть рот
        for x in range(14, 26):
            base.putpixel((x, y), Lc)
    for y in (26, 27):                      # убрать шею по бокам бородки
        base.putpixel((13, y), T); base.putpixel((26, y), T)
    b = scale2x(base)
    g = lambda x, y: b.getpixel((x, y)) if 0 <= x < 80 and 0 <= y < 56 else T

    def strand(x0, y0, x1, y1, col, only=(Lc,)):
        n = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(n + 1):
            x = round(x0 + (x1 - x0) * i / n); y = round(y0 + (y1 - y0) * i / n)
            if g(x, y) in only:
                b.putpixel((x, y), col)
    # тень под волосами на лбу и у висков
    for x in range(16, 64):
        for y in range(16, 22):
            if g(x, y) == S and g(x, y - 1)[:3] in HAIRS:
                b.putpixel((x, y), D)
    for y in range(20, 40):
        for x in (16, 63):
            if g(x, y) == S:
                b.putpixel((x, y), D)
    # пряди седины: зачёс от макушки к вискам
    for (x0, y0, x1, y1) in ((30, 3, 24, 7), (36, 3, 29, 9), (42, 5, 36, 11), (27, 9, 20, 13), (50, 8, 46, 12),
                             (56, 9, 61, 12), (62, 7, 67, 11), (52, 12, 57, 15)):
        strand(x0, y0, x1, y1, Nc)
    for (x0, y0, x1, y1) in ((38, 1, 46, 1), (36, 5, 40, 4), (57, 4, 61, 6)):
        strand(x0, y0, x1, y1, Wc)
    # виски: вертикальные пряди
    for (x, y0, y1) in ((10, 22, 30), (13, 26, 36), (69, 22, 28), (11, 34, 40), (68, 36, 42)):
        strand(x, y0, x, y1, Nc)
    # борода: пряди вниз и тень, блики
    for (x0, y0, x1, y1) in ((14, 42, 16, 48), (19, 41, 22, 49), (25, 44, 27, 50), (54, 44, 52, 50), (60, 41, 57, 49),
                             (65, 42, 63, 48), (33, 49, 34, 53), (46, 49, 45, 53), (39, 50, 39, 54), (40, 50, 40, 53)):
        strand(x0, y0, x1, y1, Nc)
    for (x0, y0, x1, y1) in ((22, 40, 24, 45), (57, 40, 55, 45), (30, 47, 31, 50), (49, 47, 48, 50)):
        strand(x0, y0, x1, y1, Wc)
    _BASE = b
    return b.copy()


class Face:
    def __init__(self):
        self.dy = 0
        self.face = Image.new('RGBA', (96, 72), T)
        self.face.paste(make_base(), (OX, OY))
        self.fx = Image.new('RGBA', (96, 72), T)
        self.ic = Image.new('RGBA', (96, 72), T)
        self.bg = Image.new('RGBA', (96, 72), T)

    def get(self, x, y):
        return self.face.getpixel((x + OX, y + OY))

    def px(self, x, y, c, fx=False):
        if c in '. ':
            return
        X, Y = x + OX, y + OY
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

    def line(self, x0, y0, x1, y1, c='d', th=1, fx=False):
        n = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(n + 1):
            t = i / n if n else 0
            x = round(x0 + (x1 - x0) * t); y = round(y0 + (y1 - y0) * t)
            for k in range(th):
                self.px(x, y + k, c, fx)

    def mline(self, x0, y0, x1, y1, c='d', th=1):
        self.line(x0, y0, x1, y1, c, th); self.line(79 - x0, y0, 79 - x1, y1, c, th)

    def rect(self, x0, y0, x1, y1, c, fx=False):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self.px(x, y, c, fx)

    def brow(self, x0, y0, x1, y1, side='LR', th=4):
        """Густая седая бровь от внешнего конца к внутреннему: светлый верх, тёмный низ, внешний кончик тоньше и с вихром."""
        n = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(n + 1):
            t = i / n
            x = round(x0 + (x1 - x0) * t); y = round(y0 + (y1 - y0) * t)
            cols = ['L', 'k'] if i == 0 else ['L', 'k', 'k'] if (i < 3 or i == n) else ['L', 'k', 'k', 'k']
            if i in (5, 9, 12) and len(cols) >= 4:
                cols = ['L', 'L', 'k', 'k']
            off = 1 if i == 0 else 0
            for k, c in enumerate(cols):
                if 'L' in side:
                    self.px(x, y + k + off, c)
                if 'R' in side:
                    self.px(79 - x, y + k + off, c)
        for s in side:                      # вихор на внешнем конце
            xx = x0 - 1 if s == 'L' else 79 - x0 + 1
            self.px(xx, y0, 'L'); self.px(xx, y0 + 1, 'k')

    def nose(self, y=31):
        self.spr(['...dd...', '...dd...', '..dddd..', '.dddddd.', 'dddddddd', 'dSdddddd', '.mddddm.'], 36, y)
        self.px(35, y + 4, 'd'); self.px(44, y + 4, 'd')

    def wrinkles(self, forehead=True, feet=True, y=27):
        if forehead:
            self.line(29, 18, 50, 18); self.line(33, 20, 46, 20)
        if feet:                            # «гусиные лапки» у глаз
            for (dx, dy) in ((0, 0), (1, 1), (0, 3), (1, 2)):
                self.px(20 + dx, y + dy, 'd'); self.px(59 - dx, y + dy, 'd')

    def bags(self, y=32, c='d'):
        self.rect(27, y, 34, y, c); self.rect(45, y, 52, y, c)
        self.px(26, y - 1, c); self.px(53, y - 1, c)

    def folds(self):                        # носогубные складки
        self.mline(32, 34, 30, 37)

    def mus(self, eL=0, eR=0, y0=38, wide=14):
        """Усы-щётка из двух долей. eL, eR: насколько опущен (+) или поднят (-) внешний кончик."""
        TOP = [0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 3, 3, 4, 5]
        TH = [3, 4, 5, 5, 6, 6, 6, 5, 5, 4, 4, 3, 3, 2]
        for side, e in ((-1, eL), (1, eR)):
            for dx in range(wide):
                x = 39 - dx if side == -1 else 40 + dx
                top = y0 + TOP[dx] + round(e * (dx / 13.0) ** 2)
                th = TH[dx]
                for j in range(th):
                    c = 'w'
                    if j == th - 1:
                        c = 'k'
                    elif j == th - 2 or (dx in (3, 7, 10) and j >= 1):
                        c = 'L'
                    if dx == wide - 1 and j == 0 and th > 1:
                        c = 'L'
                    self.px(x, top + j, c)
                self.px(x, top + th, 'n') if self.get(x, top + th)[:3] == C['L'] else None

    def shape(self, x, y, insets, fill):
        w = fill.w
        mask = set()
        for j, ins in enumerate(insets):
            for i in range(ins, w - ins):
                mask.add((i, j))
        for (i, j) in mask:
            edge = any((i + dx, j + dy) not in mask for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            self.px(x + i, y + j, '#' if edge else fill(i, j))

    def cheeks(self, y0=33, y1=36, w=6, x0=18):
        for y in range(y0, y1 + 1):
            for x in range(x0, x0 + w):
                edge = (y in (y0, y1)) and (x in (x0, x0 + w - 1))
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
        # всё, что нарисовано в слое лица ниже 56 строки, обрезается
        for y in range(OY + H0, 72):
            for x in range(96):
                self.face.putpixel((x, y), T)
        sm = outlined(self.bg, (OX, OY, OX + W0, OY + H0))
        sm.alpha_composite(self.face)
        sm.alpha_composite(outlined(self.ic, (OX, OY, OX + W0, OY + H0)))
        small = sm.crop((OX, OY, OX + W0, OY + H0))
        both = self.ic.copy(); both.alpha_composite(self.fx)
        big = outlined(self.bg); big.alpha_composite(self.face); big.alpha_composite(outlined(both))
        return small, big


I = 'i'
EYE = ['...#####WW', '.#######WW', '##########', '.########.']
ARC_UP = ['....####....', '..########..', '.####..####.', '###......###', '##........##']
ARC_DN = ['##......##', '###....###', '.########.', '..######..']
DROP = ['..b..', '..b..', '.bbb.', '.bWb.', 'bbWbb', 'bbbbb', 'bbbBb', '.BBB.']
DROP_S = ['.b.', '.b.', 'bWb', 'bbb', '.B.']
SPARK = ['....yy....', '....yy....', '....yy....', '...yWWy...', 'yyyWWWWyyy', 'yyyWWWWyyy', '...yWWy...', '....yy....', '....yy....', '....yy....']
SPARK_S = ['..y..', '..y..', 'yyWyy', '..y..', '..y..']
PUFF = ['..WWW....', '.WWWWWW..', 'WWWWWWWW.', 'WWWWWWWWg', '.WWWWWgg.', '..gggg...']
PUFF_S = ['.WW.', 'WWWg', '.gg.']
QMARK = ['..yyyyyy..', '.yyyyyyyy.', 'yyy....yyy', 'yy......yy', '.......yyy', '......yyy.', '....yyyy..', '....yyy...',
         '....yy....', '..........', '....yy....', '....yy....']
EXCL = ['.yyy.', 'yyyyy', 'yyyyy', 'yyyyy', '.yyy.', '.yyy.', '.yyy.', '..y..', '.....', '.yyy.', '.yyy.']
STAR = ['.....#.....', '....#y#....', '....#y#....', '#####y#####', '#yyyyWyyyy#', '.#yyyWWyy#.', '..#yyyyy#..',
        '.#yyy#yyy#.', '.#yy#.#yy#.', '.###...###.']
HEART = ['..rrr...rrr..', '.rrrrr.rrrrr.', 'rrWrrrrrrrrrr', 'rWrrrr#rrrrrr', 'rrrrr#rrrrrrr', 'rrrrrr#rrrrrr', '.rrrr#rrrrrr.',
         '..rrrr#rrrr..', '...rrrrrrr...', '....rrrrr....', '.....rrr.....', '......r......']
FINGER = ['..mmmm..........',
          '.mssssm.........',
          '.mssSsm.........',
          '.mssSsm.........',
          '.mssssm.........',
          '.mssssm.........',
          '.mssssm.........',
          '.mssssm.........',
          '.mssssmmmmmmmm..',
          '.mssssmssmssmsm.',
          '.mssssmssmssmssm',
          '.mssssdssdssdssm',
          '.msssssssssssssm',
          '.mmmmmmmmmsssssm',
          'msssssssssmssssm',
          'msssssssssmssssm',
          '.mmmmmmmmmsssssm',
          '.msssssssssssssm',
          '..mssssssssssssm',
          '..msssssssssssm.',
          '...mssssssssssm.',
          '...mssssssssssm.',
          '...mssssssssssm.',
          '...mssssssssssm.',
          '...mssssssssssm.',
          '...mssssssssssm.']
HAND = ['...........mmmm.',
        '..........mssssm',
        '..........mssSsm',
        '..........mssssm',
        '..........mssssm',
        '..........mssssm',
        '....mmmmmmmssssm',
        '...mssmssmsssssm',
        '...mssmssmsssssm',
        '...mssdssdsssssm',
        '.mmmsssssssssssm',
        'mssssssssssssssm',
        'msssssssssssssm.',
        '.mmmmssssssssm..',
        '.....msssssssm..',
        '.....msssssssm..',
        '.....msssssssm..',
        '.....msssssssm..',
        '.....msssssssm..',
        '.....msssssssm..',
        '.....msssssssm..',
        '.....msssssssm..',
        '.....msssssssm..',
        '.....msssssssm..',
        '.....msssssssm..',
        '.....msssssssm..']


def eyes(f, rows, y, xl=26, xr=44):
    f.spr(rows, xl, y); f.spr(rows, xr, y)


def open_eye(f, x, y, w=10, h=5, pupil=(3, 1, 4, 3), lid=0, glint=True):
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


class Fill:
    """Заливка открытого рта: сверху зубы, внизу язык."""
    def __init__(self, w, h, teeth=2, tongue=3, gaps=True):
        self.w, self.h, self.teeth, self.tongue, self.gaps = w, h, teeth, tongue, gaps

    def __call__(self, i, j):
        w, h = self.w, self.h
        if j <= self.teeth:
            return 'k' if (self.gaps and i % 5 == 2 and j < self.teeth) else 'W'
        cx = (w - 1) / 2.0
        if self.tongue and j >= h - 1 - self.tongue and abs(i - cx) <= w * 0.28 + (j - (h - 1 - self.tongue)) * 0.5 - 0.5:
            return 'r'
        return 'H'


def lip(f, x0, x1, y):
    f.rect(x0, y, x1, y, 'P')


def m_closed(f, y=45, x0=35, x1=44):
    f.rect(x0, y, x1, y + 1, '#'); lip(f, x0 + 1, x1 - 1, y + 2)


def m_smile(f, x=30, y=43, w=20, teeth=True):
    """Улыбка под усами: дуга с зубами."""
    class M:
        pass
    m = M(); m.w = w
    fill = (lambda i, j: 'W') if teeth else (lambda i, j: 'H')
    fl = type('F', (), {'w': w, '__call__': lambda self, i, j: fill(i, j)})()
    f.shape(x, y, [0, 0, 1, 2, 4], fl)
    lip(f, x + 6, x + w - 7, y + 5)


def m_frown(f, y=45, x0=33, x1=46):
    f.rect(x0 + 2, y, x1 - 2, y + 1, '#'); f.rect(x0, y + 1, x0 + 1, y + 2, '#'); f.rect(x1 - 1, y + 1, x1, y + 2, '#')
    lip(f, x0 + 3, x1 - 3, y + 2)


def base_face(f, brows=True, eye=True, y_eye=27):
    f.wrinkles(y=y_eye)
    f.nose()
    f.folds()


# ---------- эмоции ----------
def norm():  # спокоен: брови ровные, глаза-щёлочки, усы ровно, рот прикрыт усами
    f = Face(); base_face(f)
    f.brow(21, 22, 36, 22)
    eyes(f, EYE, 27); f.bags()
    m_closed(f); f.mus()
    return f


def joy():  # улыбка в бороду: кончики усов вверх, зубы дугой, щёки приподняты, румянец
    f = Face(); base_face(f)
    f.brow(21, 21, 28, 20); f.brow(28, 20, 36, 20)
    eyes(f, EYE, 26)
    f.mline(26, 31, 28, 32); f.rect(28, 32, 33, 32, 'd'); f.rect(46, 32, 51, 32, 'd')
    f.cheeks(33, 36, 6)
    m_smile(f, 29, 42, 22); f.mus(-4, -4, 37)
    return f


def smeh():  # хохочет: глаза дугами, рот открыт во всю бороду, слёзы смеха
    f = Face(); f.wrinkles(feet=False); f.nose(30)
    f.brow(21, 19, 28, 17); f.brow(28, 17, 36, 18)
    f.pair(ARC_UP, 24, 24)
    f.cheeks(31, 35, 6)
    f.shape(27, 41, [2, 1, 0, 0, 0, 0, 1, 1, 2, 4, 6, 9], Fill(26, 12, teeth=3, tongue=4))
    f.mus(-5, -5, 36)
    f.spr(DROP_S, 17, 25); f.spr(DROP_S, 60, 25)
    f.spr(DROP_S, 2, 20, fx=I); f.spr(DROP_S, 75, 20, fx=I)
    return f


def smirk():  # хитрый прищур: одна бровь вверх, глаза прищурены и смотрят искоса, ус поднят с одной стороны
    f = Face(); base_face(f)
    f.brow(21, 24, 36, 24, 'L')
    f.brow(21, 20, 28, 18, 'R'); f.brow(28, 18, 36, 20, 'R')
    for xl in (26, 44):
        open_eye(f, xl, 28, 10, 4, (5, 1, 4, 2), glint=False)
        f.rect(xl + 1, 27, xl + 8, 27, 'd'); f.rect(xl + 1, 32, xl + 8, 32, 'd')
    f.rect(34, 46, 43, 47, '#'); f.rect(44, 45, 46, 46, '#'); f.rect(47, 44, 48, 45, '#'); f.rect(49, 43, 50, 44, '#')
    lip(f, 36, 43, 48)
    f.mus(1, -5, 38)
    f.line(57, 34, 57, 38, 'd')
    return f


def podmig():  # подмигивает: один глаз закрыт дугой, второй открыт, бровь над ним поднята, усы улыбаются, искра
    f = Face(); base_face(f)
    f.brow(21, 23, 36, 24, 'L')
    f.brow(21, 19, 28, 17, 'R'); f.brow(28, 17, 36, 18, 'R')
    f.spr(['..######..', '.########.', '###....###', '#........#'], 26, 28)
    f.px(23, 30, 'd'); f.px(24, 29, 'd'); f.px(23, 27, 'd')
    open_eye(f, 44, 24, 10, 7, (3, 1, 4, 4))
    f.cheeks(33, 36, 6)
    m_smile(f, 29, 42, 22); f.mus(-4, -4, 37)
    f.spr(SPARK_S, 14, 22, fx=I)
    return f


def stern():  # строгость: брови сведены вниз, глаза открыты и смотрят в упор, усы углами вниз
    f = Face(); f.wrinkles(y=28); f.nose(); f.folds()
    f.brow(20, 22, 37, 26)
    f.line(38, 22, 38, 27, 'm'); f.line(41, 22, 41, 27, 'm')
    open_eye(f, 26, 28, 10, 4, (3, 1, 4, 2)); open_eye(f, 44, 28, 10, 4, (3, 1, 4, 2))
    f.bags(33)
    m_frown(f, 46); f.mus(4, 4, 38)
    return f


def vorchit():  # ворчит: брови низко, тяжёлые веки, взгляд вбок, усы обвисли, рот набок, пар из носа
    f = Face(); f.wrinkles(y=28); f.nose(); f.folds()
    f.brow(20, 22, 37, 25)
    f.line(38, 23, 38, 27, 'm'); f.line(41, 23, 41, 27, 'm')
    open_eye(f, 26, 26, 10, 7, (6, 3, 4, 3), lid=2, glint=False); open_eye(f, 44, 26, 10, 7, (6, 3, 4, 3), lid=2, glint=False)
    for i, dy in enumerate([1, 1, 0, 0, 0, 1, 1, 1, 0, -1, -1, -2]):
        f.px(34 + i, 46 + dy, '#'); f.px(34 + i, 47 + dy, '#')
    f.mus(4, 5, 38)
    f.bags(34)
    f.spr(PUFF, 72, 33, fx=I); f.spr(PUFF, -1, 33, fx=I, flip=True)
    f.spr(PUFF_S, 82, 29, fx=True); f.spr(PUFF_S, -6, 29, fx=True, flip=True)
    return f


def udivlenie():  # удивление: брови под самые волосы, круглые глаза, рот «о» под усами, восклицательный
    f = Face(); f.nose(32); f.wrinkles(forehead=False, y=26)
    f.brow(21, 19, 28, 17); f.brow(28, 17, 36, 18)
    open_eye(f, 26, 24, 10, 8, (3, 2, 4, 4)); open_eye(f, 44, 24, 10, 8, (3, 2, 4, 4))
    f.shape(35, 43, [3, 1, 0, 0, 0, 0, 0, 1, 3], Fill(10, 9, teeth=-1, tongue=2))
    f.mus(2, 2, 38)
    f.spr(EXCL, 73, 4, fx=I)
    f.spr(EXCL[1:8] + ['.....', '.yyy.'], 81, -2, fx=True)
    return f


def gordost():  # гордость: глаза прикрыты довольными дугами, брови мягко подняты, спокойная улыбка, блеск
    f = Face(); base_face(f)
    f.brow(21, 21, 28, 19); f.brow(28, 19, 36, 20)
    eyes(f, ARC_DN, 27)
    f.rect(27, 25, 34, 25, 'd'); f.rect(45, 25, 52, 25, 'd')
    f.spr(['##................##', '.##..............##.', '..################..', '....############....'], 30, 44)
    lip(f, 35, 44, 48)
    f.mus(-3, -3, 37)
    f.spr(SPARK, 70, 8, fx=I)
    return f


def vostorg():  # восторг: глаза-звёзды, рот открыт во всю бороду, искры
    f = Face(); f.wrinkles(feet=False); f.nose(30)
    f.brow(21, 19, 28, 17); f.brow(28, 17, 36, 18)
    f.spr(STAR, 25, 23); f.spr(STAR, 44, 23)
    f.cheeks(32, 35, 6)
    f.shape(26, 41, [2, 1, 0, 0, 0, 0, 1, 1, 2, 4, 6, 9], Fill(28, 12, teeth=3, tongue=4))
    f.mus(-5, -5, 36)
    f.spr(SPARK, 72, 4, fx=I); f.spr(SPARK_S, 1, 8, fx=I); f.spr(SPARK_S, 2, 34, fx=I); f.spr(SPARK_S, 74, 30, fx=I)
    f.spr(SPARK, -6, 44, fx=True); f.spr(SPARK_S, 82, 46, fx=True); f.spr(SPARK_S, -5, -5, fx=True)
    return f


def umilenie():  # умиление: брови домиком, влажные блестящие глаза, слеза, тёплая улыбка, румянец
    f = Face(); base_face(f)
    f.brow(21, 24, 35, 19)
    for xl in (26, 44):
        open_eye(f, xl, 25, 10, 7, (2, 1, 6, 5), glint=False)
        f.rect(xl + 6, 26, xl + 7, 27, 'W'); f.px(xl + 3, 29, 'W')
        f.rect(xl + 2, 32, xl + 7, 32, 'b')
    f.spr(DROP_S, 49, 33)
    f.cheeks(34, 37, 6)
    f.spr(['##................##', '.##..............##.', '..################..', '....############....'], 30, 44)
    lip(f, 35, 44, 48)
    f.mus(-3, -3, 37)
    return f


def zadumalsya():  # задумался: одна бровь вверх, взгляд вверх и вбок, рука гладит бороду
    f = Face(); base_face(f)
    f.brow(21, 20, 28, 18, 'L'); f.brow(28, 18, 36, 19, 'L')
    f.brow(21, 23, 36, 24, 'R')
    open_eye(f, 26, 24, 10, 7, (5, 1, 4, 3)); open_eye(f, 44, 26, 10, 6, (5, 1, 4, 3))
    f.rect(34, 45, 41, 46, '#'); f.px(33, 46, '#')
    f.mus(1, 1, 38)
    f.spr(HAND, 44, 37, fx=I)
    return f


def ispug():  # «сердце у деда одно»: огромные глаза, синева на лбу, рот дрожит, пот, сердце
    f = Face(); f.nose(32)
    f.brow(20, 23, 34, 17)
    open_eye(f, 25, 23, 11, 8, (4, 3, 3, 3), glint=False); open_eye(f, 44, 23, 11, 8, (4, 3, 3, 3), glint=False)
    for x in range(19, 61):
        n = (3, 4, 2, 4, 3, 2, 4)[(x // 2) % 7] if x % 4 < 2 else 1
        for y in range(15, 16 + n):
            if f.get(x, y)[:3] in (C['s'], C['d']):
                f.px(x, y, 'v')
    f.shape(31, 43, [4, 2, 0, 0, 0, 1, 3], Fill(18, 7, teeth=2, tongue=0))
    f.mus(4, 4, 38)
    f.spr(DROP, 73, 16, fx=I); f.spr(DROP_S, 3, 24, fx=I)
    f.spr(HEART, 66, 40, fx=I)
    return f


def krik():  # командует с лавки: брови резко к носу, глаза в упор, рот открыт широко, усы вразлёт, «громкость»
    f = Face(); f.nose(30); f.wrinkles(feet=False)
    f.brow(20, 19, 37, 25)
    f.line(38, 21, 38, 26, 'm'); f.line(41, 21, 41, 26, 'm')
    open_eye(f, 26, 27, 10, 4, (3, 1, 4, 2)); open_eye(f, 44, 27, 10, 4, (3, 1, 4, 2))
    f.cheeks(32, 36, 6)
    f.shape(27, 41, [3, 1, 0, 0, 0, 0, 0, 0, 0, 1, 2, 4, 7], Fill(26, 13, teeth=3, tongue=4))
    f.mus(1, 1, 36)
    for (x0, y0, x1, y1) in ((73, 36, 78, 33), (74, 41, 80, 41), (73, 46, 78, 49)):
        f.line(x0, y0, x1, y1, 'y', 2, fx=I)
    for (x0, y0, x1, y1) in ((6, 36, 1, 33), (5, 41, -1, 41), (6, 46, 1, 49)):
        f.line(x0, y0, x1, y1, 'y', 2, fx=I)
    return f


def net():  # строгое «нет»: глаза закрыты, брови вниз, рот чертой, палец вверх
    f = Face(); f.wrinkles(y=28); f.nose(); f.folds()
    f.brow(20, 22, 37, 25)
    f.line(38, 23, 38, 27, 'm'); f.line(41, 23, 41, 27, 'm')
    f.mline(26, 29, 35, 30, '#', 2)
    f.bags(34)
    f.rect(34, 46, 45, 47, '#'); lip(f, 36, 43, 48)
    f.mus(3, 3, 38)
    f.spr(FINGER, 59, 26, fx=I)
    return f


def sochuvstvie():  # сочувствие: брови домиком, мягкий взгляд, усы чуть вверх, мягкая улыбка
    f = Face(); base_face(f)
    f.brow(21, 25, 35, 20)
    eyes(f, EYE, 28); f.bags(33)
    f.rect(27, 26, 34, 26, 'd'); f.rect(45, 26, 52, 26, 'd')
    f.spr(['#..............#', '.##..........##.', '...##########...'], 32, 44)
    lip(f, 36, 43, 47)
    f.mus(-2, -2, 38)
    return f


def ustal():  # устал: брови домиком, глаза зажмурены, мешки, усы обвисли, выдох облачком, пот
    f = Face(); f.nose(); f.folds()
    f.line(31, 18, 48, 18)
    f.brow(21, 26, 35, 21)
    for k in range(10):
        y = 28 + (9 - k) // 3
        f.px(26 + k, y, '#'); f.px(26 + k, y + 1, '#'); f.px(53 - k, y, '#'); f.px(53 - k, y + 1, '#')
    f.bags(34); f.rect(28, 35, 33, 35, 'd'); f.rect(46, 35, 51, 35, 'd')
    f.shape(36, 44, [2, 0, 0, 0, 0, 2], Fill(8, 6, teeth=-1, tongue=0))
    f.mus(5, 5, 38)
    f.spr(DROP, 60, 18, fx=I)
    PF = ['..#####..', '.#WWWWW#.', '#WWWWWWW#', '#WWWWWWg#', '.#WWWgg#.', '..####...']
    f.spr(PF, 49, 46, fx=I); f.spr(PUFF, 63, 50, fx=I); f.spr(PUFF_S, 75, 55, fx=True)
    return f


def grust():  # грусть: брови домиком, веки опущены, взгляд вниз, усы обвисли, рот уголками вниз
    f = Face(); f.nose(); f.folds(); f.wrinkles(y=28)
    f.brow(21, 26, 35, 21)
    open_eye(f, 26, 27, 10, 6, (3, 3, 4, 2), lid=2, glint=False); open_eye(f, 44, 27, 10, 6, (3, 3, 4, 2), lid=2, glint=False)
    f.bags(34)
    m_frown(f, 46); f.mus(5, 5, 38)
    return f


def trevoga():  # тревога: брови домиком, глаза открыты, зрачки в сторону, рот зигзагом, капля
    f = Face(); f.nose(); f.wrinkles(y=27)
    f.brow(21, 24, 35, 18)
    open_eye(f, 26, 24, 10, 7, (5, 2, 4, 3)); open_eye(f, 44, 24, 10, 7, (5, 2, 4, 3))
    for i, dy in enumerate([0, -1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1]):
        f.px(33 + i, 46 + dy, '#'); f.px(33 + i, 47 + dy, '#')
    f.mus(3, 3, 38)
    f.spr(DROP, 72, 20, fx=I)
    return f


def somnenie():  # сомнение: одна бровь высоко, вторая низко, глаз под поднятой бровью шире, вопрос
    f = Face(); base_face(f)
    f.brow(21, 19, 28, 16, 'R'); f.brow(28, 16, 36, 18, 'R')
    f.brow(20, 24, 37, 25, 'L')
    open_eye(f, 26, 28, 10, 4, (3, 1, 4, 2)); f.rect(27, 33, 34, 33, 'd')
    open_eye(f, 44, 23, 10, 7, (3, 2, 4, 4)); f.rect(45, 31, 52, 31, 'd')
    for i in range(12):
        y = 46 - i // 4
        f.px(34 + i, y, '#'); f.px(34 + i, y + 1, '#')
    f.mus(2, 0, 38)
    f.spr(QMARK, 71, 2, fx=I)
    f.spr(['.yyy.', 'y...y', '...yy', '..yy.', '..y..', '.....', '..y..'], 82, -4, fx=True)
    return f


EMO = [('norm', 'обычное', norm), ('joy', 'радость', joy), ('smeh', 'смех', smeh), ('smirk', 'усмешка, прищур', smirk),
       ('podmig', 'подмигивает', podmig), ('stern', 'строгость', stern), ('vorchit', 'ворчит', vorchit),
       ('net', 'строгое «нет»', net), ('krik', 'командует', krik), ('udivlenie', 'удивление', udivlenie),
       ('ispug', 'испуг, «сердце»', ispug), ('trevoga', 'тревога', trevoga), ('somnenie', 'сомнение', somnenie),
       ('zadumalsya', 'задумался', zadumalsya), ('gordost', 'гордость', gordost), ('vostorg', 'восторг', vostorg),
       ('umilenie', 'умиление', umilenie), ('sochuvstvie', 'сочувствие', sochuvstvie), ('grust', 'грусть', grust),
       ('ustal', 'устал, вздох', ustal)]
PAIRS = [('smirk', 'podmig'), ('stern', 'vorchit'), ('stern', 'net'), ('joy', 'gordost'), ('gordost', 'umilenie'),
         ('umilenie', 'sochuvstvie'), ('udivlenie', 'ispug'), ('ispug', 'trevoga'), ('somnenie', 'zadumalsya'),
         ('grust', 'ustal'), ('smeh', 'vostorg'), ('krik', 'smeh')]
OLD = [('norm', 'обычное'), ('joy', 'радость'), ('sad', 'грусть'), ('smirk', 'усмешка'), ('stern', 'строгость'), ('wow', 'удивление')]
BG = (38, 43, 68); ICE = (192, 203, 220)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def up(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def main():
    res = {}
    for key, name, fn in EMO:
        small, big = fn().out()
        small.save(os.path.join(HERE, 'fc_grandfather_%s_hires.png' % key))
        big.save(os.path.join(HERE, 'fc_grandfather_%s_big_hires.png' % key))
        res[key] = (name, small, big)
    ft = ImageFont.truetype(FONT, 22); fh = ImageFont.truetype(FONT, 24)
    K, COLS = 4, 5
    cw, ch = 96 * K + 10, 72 * K + 36
    rows = (len(EMO) + COLS - 1) // COLS
    oldh = 33 * 6 + 80
    sh = Image.new('RGBA', (COLS * cw + 10, 46 + rows * ch + oldh), BG + (255,)); d = ImageDraw.Draw(sh)
    d.text((14, 8), 'Лица Деда, высокое разрешение (80x56), набор для роликов', font=fh, fill=(254, 231, 97))
    for i, (key, name, fn) in enumerate(EMO):
        x = 10 + (i % COLS) * cw; y = 46 + (i // COLS) * ch
        sh.alpha_composite(up(res[key][2], K), (x, y))
        d.text((x + 40, y + 72 * K), name, font=ft, fill=(255, 255, 255))
    y = 46 + rows * ch
    d.text((14, y + 4), 'Для сравнения: старые лица Деда из игры (40x33)', font=fh, fill=(254, 231, 97))
    for i, (k, name) in enumerate(OLD):
        im = Image.open(os.path.join(ASSETS, 'fc_grandfather_%s_o.png' % k)).convert('RGBA')
        x = 30 + i * 320
        sh.alpha_composite(up(im, 6), (x, y + 40))
        d.text((x + 250, y + 120), name, font=ImageFont.truetype(FONT, 14), fill=(255, 255, 255))
    sh.save(os.path.join(HERE, 'Лица Деда, набор (18.12.2026 %s).png' % STAMP))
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
    s2.save(os.path.join(HERE, 'Лица Деда, набор, мелко (18.12.2026 %s).png' % STAMP))
    K = 3; pw = 2 * 96 * K + 120; prow = 72 * K + 36
    nr = (len(PAIRS) + 2) // 3
    s3 = Image.new('RGBA', (3 * pw + 20, 46 + nr * prow), BG + (255,)); d = ImageDraw.Draw(s3)
    d.text((14, 8), 'Лица Деда: пары, которые легко спутать (справа от пары: размер на телефоне)', font=fh, fill=(254, 231, 97))
    fp = ImageFont.truetype(FONT, 18)
    for i, (a, b) in enumerate(PAIRS):
        x = 10 + (i % 3) * pw; y = 46 + (i // 3) * prow
        for j, k in enumerate((a, b)):
            s3.alpha_composite(up(res[k][2], K), (x + j * 96 * K, y))
            d.text((x + j * 96 * K + 30, y + 72 * K), res[k][0], font=fp, fill=(255, 255, 255))
            s3.alpha_composite(res[k][2], (x + 2 * 96 * K + 6, y + 10 + j * 90))
    s3.save(os.path.join(HERE, 'Лица Деда, набор, пары (18.12.2026 %s).png' % STAMP))


if __name__ == '__main__':
    main()
