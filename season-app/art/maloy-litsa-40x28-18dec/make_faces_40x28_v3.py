# -*- coding: utf-8 -*-
"""Лица Малого в игровом разрешении (40x28), версия 3: перерисованы вручную по утверждённому набору
высокого разрешения (80x56, набор v2; обида А основная, обида В отдельной эмоцией «обиженный ребёнок»; растерян А).
Не уменьшение: каждая черта поставлена по пикселям и утрирована, чтобы эмоция читалась мелко.
Основа головы: season-app/assets/fc_hero_norm_o.png (причёска и контур без изменений). Брови в цвет волос.
Запуск: python3 make_faces_40x28_v3.py [ЧЧ-ММ]
Пишет fc_hero_<эмоция>_o_v3.png (40x28), fc_hero_<эмоция>_big_v3.png (48x36, значки целиком) и два листа."""
import os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, '..', '..', 'assets')
if not os.path.isdir(ASSETS):
    ASSETS = '/home/user/Champs-edge/season-app/assets'
ART = os.path.join(HERE, '..')
HIRES = os.path.join(ART, 'maloy-litsa-hires-nabor-v2-18dec')
OBIDA = os.path.join(ART, 'maloy-litsa-obida-v3-18dec')
STAMP = sys.argv[1] if len(sys.argv) > 1 else '00-00'

C = {
    's': (232, 183, 150), 'd': (201, 138, 94), 'h': (76, 52, 38), 'H': (60, 28, 15),
    '#': (24, 20, 37), 'W': (255, 255, 255), 'm': (138, 98, 71), 'r': (228, 59, 68),
    'p': (233, 150, 132), 'P': (222, 128, 116),
    'b': (95, 205, 228), 'B': (50, 130, 200), 'y': (254, 231, 97),
    'g': (139, 155, 180), 'G': (90, 105, 136), 'v': (104, 120, 190),
}
OX, OY = 4, 4          # лицо 40x28 внутри холста 48x36
CW, CH = 48, 36
T = (0, 0, 0, 0)
BR = 'h'               # брови в цвет волос
I = 'i'                # слой значков, которые остаются и в 40x28


class Face:
    def __init__(self, nose=True, drop=0, jaw=False):
        base = Image.open(os.path.join(ASSETS, 'fc_hero_norm_o.png')).convert('RGBA')
        hair = (C['h'], C['H'])
        for y in range(28):
            for x in range(40):
                p = base.getpixel((x, y))
                base.putpixel((x, y), T if p[3] < 128 else p[:3] + (255,))
        for y in range(8, 26):
            for x in range(9, 31):
                p = base.getpixel((x, y))
                if p[3] and p[:3] not in hair:
                    base.putpixel((x, y), C['s'] + (255,))
        self.face = Image.new('RGBA', (CW, CH), T)
        self.face.paste(base, (OX, OY))
        self.fx = Image.new('RGBA', (CW, CH), T)
        self.ic = Image.new('RGBA', (CW, CH), T)
        self.bg = Image.new('RGBA', (CW, CH), T)
        self.drop = 0
        if jaw:   # челюсть вперёд: квадратный подбородок
            self.rect(8, 21, 31, 22, 's'); self.rect(9, 23, 30, 25, 's')
            self.rect(12, 26, 27, 27, 's'); self.rect(12, 27, 27, 27, 'd')
        if drop:  # голова опущена: чёлка ниже на строку
            self.rect(10, 8, 29, 8, 'H')
            self.rect(21, 7, 28, 7, 'h')
            self.drop = drop
        if nose:
            self.nose()

    def px(self, x, y, c, fx=False, shift=True):
        if c in '. ':
            return
        if shift and not fx:
            y += self.drop
        X, Y = x + OX, y + OY
        if 0 <= X < CW and 0 <= Y < CH:
            lay = self.bg if fx == 'b' else self.ic if fx == 'i' else self.fx if fx else self.face
            lay.putpixel((X, Y), C[c] + (255,))

    def spr(self, rows, x, y, fx=False, flip=False):
        for j, row in enumerate(rows):
            if flip:
                row = row[::-1]
            for i, c in enumerate(row):
                self.px(x + i, y + j, c, fx)

    def pair(self, rows, x, y):
        """Спрайт слева в x,y и зеркальный справа (ось лица между 19 и 20)."""
        w = len(rows[0])
        self.spr(rows, x, y)
        self.spr(rows, 39 - x - w + 1, y, flip=True)

    def both(self, rows, y, xl=13, xr=22):
        """Одинаковые (не зеркальные) глаза."""
        self.spr(rows, xl, y); self.spr(rows, xr, y)

    def line(self, x0, y0, x1, y1, c=BR, th=2, fx=False):
        n = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(n + 1):
            t = i / n if n else 0
            x = round(x0 + (x1 - x0) * t)
            y = round(y0 + (y1 - y0) * t)
            for k in range(th):
                self.px(x, y + k, c, fx)

    def brows(self, x0, y0, x1, y1, c=BR, th=2):
        """Бровь от внешнего конца к внутреннему, зеркально на обе стороны."""
        self.line(x0, y0, x1, y1, c, th)
        self.line(39 - x0, y0, 39 - x1, y1, c, th)

    def browL(self, x0, y0, x1, y1, c=BR, th=2):
        self.line(x0, y0, x1, y1, c, th)

    def browR(self, x0, y0, x1, y1, c=BR, th=2):
        self.line(39 - x0, y0, 39 - x1, y1, c, th)

    def rect(self, x0, y0, x1, y1, c, fx=False):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self.px(x, y, c, fx)

    def nose(self, y=19, small=False):
        self.rect(19, y, 20, y, 'd')
        if not small:
            self.rect(18, y + 1, 21, y + 1, 'd')

    def teeth(self, x0, y0, x1, y1, mid=None):
        self.rect(x0, y0, x1, y1, '#')
        for y in range(y0 + 1, y1):
            if y == mid:
                continue
            for x in range(x0 + 1, x1):
                if (x - x0) % 3:
                    self.px(x, y, 'W')

    def blush(self, x0, y0, x1, y1, hatch=True):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self.px(x, y, 'P' if hatch and (x + y) % 3 == 0 else 'p')

    def cheeks(self, y0=18, y1=19, w=3, x=9):
        self.blush(x, y0, x + w - 1, y1)
        self.blush(39 - x - w + 1, y0, 39 - x, y1)

    def out(self):
        def outlined(layer, clip=None):
            """Тёмная обводка значка там, где он вне головы (чтобы был виден на светлом льду)."""
            o = layer.copy()
            for y in range(CH):
                for x in range(CW):
                    if layer.getpixel((x, y))[3] or self.face.getpixel((x, y))[3]:
                        continue
                    if clip and not (clip[0] <= x < clip[2] and clip[1] <= y < clip[3]):
                        continue
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        xx, yy = x + dx, y + dy
                        if 0 <= xx < CW and 0 <= yy < CH and layer.getpixel((xx, yy))[3]:
                            o.putpixel((x, y), C['#'] + (255,)); break
            return o
        box = (OX, OY, OX + 40, OY + 28)
        sm = self.bg.copy(); sm.alpha_composite(self.face)
        sm.alpha_composite(outlined(self.ic, box))
        small = sm.crop(box)
        both = self.ic.copy(); both.alpha_composite(self.fx)
        big = self.bg.copy(); big.alpha_composite(self.face)
        big.alpha_composite(outlined(both))
        return small, big


DROP = ['.b.', '.b.', 'bWb', 'bbb', '.B.']
DROP_S = ['.b.', 'bWb', '.B.']
SPARK = ['..y..', '..y..', 'yyWyy', '..y..', '..y..']
SPARK_S = ['.y.', 'yWy', '.y.']
VEIN = ['rr.rr', 'r...r', '.....', 'r...r', 'rr.rr']
PUFF = ['.WWW..', 'WWWWW.', '.gggW.']
EYE = ['.###W', '#####']            # щёлочка из игры


# ---------- спокойные (как в игре, брови в цвет волос) ----------
def norm():
    f = Face()
    f.rect(12, 13, 18, 13, BR); f.rect(21, 13, 27, 13, BR)
    f.both(EYE, 15)
    f.rect(17, 22, 22, 22, 'd'); f.spr(['dWWWWd'], 17, 23); f.rect(18, 24, 21, 24, 'd')
    return f


def joy():  # брови дугой вверх, глаза-улыбки, румянец, широкая белозубая улыбка уголками вверх
    f = Face()
    f.pair([c.replace('#', BR) for c in ['.#####', '#.....']], 12, 11)
    f.both(EYE, 14)
    f.rect(13, 17, 17, 17, 'd'); f.rect(22, 17, 26, 17, 'd')
    f.cheeks(18, 19, 3)
    f.spr(['#............#',
           '.#WWWWWWWWWW#.',
           '..#WWWWWWWW#..',
           '...########...'], 13, 21)
    return f


def sad():  # брови домиком, глаза закрыты дугой вниз, рот уголками вниз
    f = Face()
    f.brows(11, 13, 17, 10)
    f.pair(['#...#', '.###.'], 13, 15)
    f.rect(17, 22, 22, 22, '#'); f.px(16, 23, '#'); f.px(23, 23, '#')
    f.px(15, 24, '#'); f.px(24, 24, '#')
    f.rect(18, 24, 21, 24, 'd')
    return f


def smirk():  # улыбка одним углом, взгляд прямой
    f = Face()
    f.rect(12, 13, 18, 13, BR); f.rect(21, 12, 27, 12, BR)
    f.both(EYE, 15)
    f.rect(15, 23, 22, 23, '#'); f.rect(23, 22, 24, 22, '#'); f.px(25, 21, '#')
    f.rect(18, 22, 22, 22, 'W')
    f.rect(17, 24, 21, 24, 'd'); f.px(26, 20, 'd')
    return f


def stern():  # брови низко на глазах, складка, рот уголками вниз
    f = Face(nose=False)
    f.nose(18)
    f.brows(11, 12, 18, 13)
    f.rect(19, 11, 19, 13, 'd'); f.rect(20, 11, 20, 13, 'd'); f.px(20, 11, 's'); f.px(19, 13, 's')
    f.both(['####W', '.###.'], 15)
    f.rect(16, 22, 23, 22, '#'); f.px(15, 23, '#'); f.px(24, 23, '#')
    f.rect(17, 24, 22, 24, 'd')
    return f


# ---------- новые ----------
def udivlenie():  # брови под чёлку, круглые глаза, рот «о», восклицательный
    f = Face()
    f.pair([c.replace('#', BR) for c in ['.####.', '##..##']], 12, 9)
    f.pair(['..##..', '.#WW#.', '#W##W#', '#W##W#', '.#WW#.', '..##..'], 12, 12)
    f.spr(['.####.', '#HHHH#', '#HHHH#', '#HrrH#', '.####.'], 17, 21)
    f.spr(['yy', 'yy', 'yy', 'yy', '..', 'yy'], 35, 1, fx=I)
    f.spr(['yy', 'yy', 'yy', '..', 'yy'], 39, -3, fx=True)
    return f


def strah():  # огромные глаза с точками-зрачками, синева на лбу, рот открыт уголками вниз, пот
    f = Face()
    for x in range(10, 30):
        f.px(x, 8, 'v')
    for x in (10, 13, 15, 19, 20, 24, 26, 29):
        f.px(x, 9, 'v')
    f.brows(11, 11, 17, 9)
    f.pair(['.#####.', '#WWWWW#', '#WW#WW#', '#WWWWW#', '.#####.'], 11, 13)
    f.spr(['..######..',
           '.#WWWWWW#.',
           '#HHHHHHHH#',
           '##########'], 15, 21)
    f.spr(DROP, 32, 11, fx=I); f.spr(DROP_S, 4, 13, fx=I)
    return f


def mandrazh():  # брови домиком, распахнутые глаза, оскал в два ряда зубов, красные щёки, капли
    f = Face(nose=False)
    f.nose(18, small=True)
    f.brows(11, 12, 17, 10)
    f.pair(['.#####.', '#WW#WW#', '#WW#WW#', '.#####.'], 11, 13)
    f.cheeks(18, 19, 3)
    f.teeth(12, 20, 27, 24, mid=22)
    f.px(12, 20, 's'); f.px(27, 20, 's'); f.px(12, 24, 's'); f.px(27, 24, 's')
    f.spr(DROP, 31, 7, fx=I); f.spr(DROP_S, 34, 14, fx=I); f.spr(DROP_S, 3, 10, fx=I)
    return f


def styd():  # голова опущена, румянец через всё лицо, глаза вниз, маленький сжатый рот
    f = Face(nose=False, drop=1)
    f.brows(11, 12, 17, 10)
    f.both(['ddddd', '#####', '.###W'], 13)
    f.blush(9, 17, 30, 19)
    f.rect(19, 17, 20, 17, 'd'); f.rect(18, 18, 21, 18, 'd')
    f.rect(18, 22, 21, 22, '#'); f.px(17, 23, '#'); f.px(22, 23, '#')
    f.rect(18, 24, 21, 24, 'd')
    f.spr(DROP, 32, 9, fx=I)
    return f


def rain(f):
    pts = []
    for j, y in enumerate(range(-4, 32, 6)):
        for x in range(-4 + (j % 2) * 4, 46, 8):
            pts.append((x + (j * 3) % 2, y + (x // 8) % 2))
    for x, y in pts:
        f.px(x + 1, y, 'b', fx='b'); f.px(x, y + 1, 'b', fx='b'); f.px(x, y + 2, 'B', fx='b')


def podvel(fon=False):  # брови домиком, ручьи слёз, закушенная губа; дождь за головой отдельным вариантом
    f = Face()
    f.brows(10, 13, 17, 9)
    f.both(['#####', '.###.'], 15)
    for y in range(17, 26):
        f.px(13, y, 'b'); f.px(14, y, 'W' if y % 2 else 'b')
        f.px(26, y, 'b'); f.px(25, y, 'W' if y % 2 else 'b')
    f.px(12, 17, 'b'); f.px(27, 17, 'b')
    f.spr(['bb', 'BB'], 13, 26); f.spr(['bb', 'BB'], 25, 26)
    f.rect(17, 22, 22, 22, '#'); f.px(16, 23, '#'); f.px(23, 23, '#')
    f.rect(18, 23, 21, 23, 'W'); f.rect(17, 24, 22, 24, 'd')
    if fon:
        rain(f)
    return f


def podvel_fon():
    return podvel(True)


def zlost():  # брови галочкой, глаза «><», стиснутые зубы, красные щёки, жилка
    f = Face(nose=False)
    f.nose(19, small=True)
    f.brows(10, 9, 18, 13)
    f.rect(19, 11, 19, 12, 'd'); f.rect(20, 12, 20, 13, 'd')
    f.pair(['##...', '.##..', '..###', '.##..', '##...'], 12, 13)
    f.cheeks(18, 19, 2, x=9)
    f.teeth(12, 21, 27, 24)
    f.spr(VEIN, 30, 1, fx=I)
    return f


def rasteryan():  # одна бровь высоко, другая низко, глаза вверх-вбок, рот наклонной чертой, вопрос, капля
    f = Face()
    f.spr([c.replace('#', BR) for c in ['.######', '#######', '#......']], 11, 9)
    f.rect(22, 12, 28, 13, BR)
    f.both(['.####.', '#WW###', '#WWWW#', '.####.'], 14, 12, 22)
    f.line(15, 24, 24, 21, '#', 1); f.px(14, 24, '#'); f.px(25, 21, '#')
    f.spr(DROP, 32, 12, fx=I)
    f.spr(['.yyyy.', 'yy..yy', '....yy', '...yy.', '..yy..', '......', '..yy..'], 33, 1, fx=I)
    f.spr(['.yy.', 'y..y', '..y.', '....', '..y.'], 39, -3, fx=True)
    return f


def obida():  # вариант А «надулся»: надутые щёки, брови сведены, веки наполовину, взгляд в сторону, рот набок
    f = Face()
    f.rect(8, 17, 8, 22, 's'); f.rect(31, 17, 31, 22, 's')
    f.rect(7, 18, 7, 22, 's'); f.rect(32, 18, 32, 22, 's')
    f.rect(6, 19, 6, 21, 's'); f.rect(33, 19, 33, 21, 's')
    for x in (6, 33):
        f.px(x, 22, 'd')
    f.rect(7, 23, 8, 23, 'd'); f.rect(31, 23, 32, 23, 'd')
    f.px(9, 24, 'd'); f.px(30, 24, 'd')
    f.browL(11, 11, 18, 13); f.browR(11, 10, 18, 13)
    f.both(['#####', 'WW###'], 14)
    f.rect(13, 16, 17, 16, 'd'); f.rect(22, 16, 26, 16, 'd')
    f.blush(8, 18, 11, 21); f.blush(28, 18, 31, 21)
    f.rect(16, 22, 21, 23, '#'); f.rect(21, 23, 23, 24, '#'); f.px(16, 23, 's'); f.px(17, 23, 's'); f.px(18, 23, 's')
    return f


def obida_rebenok():  # вариант В «обиженный ребёнок»: огромные мокрые глаза, брови домиком, слеза, дрожащая губа
    f = Face()
    f.brows(11, 11, 16, 9)
    f.both(['.####.', '#WW###', '#W####', '####W#', '.bbbb.'], 12, 12, 22)
    f.blush(9, 19, 11, 21, hatch=False); f.blush(28, 19, 30, 21, hatch=False)
    f.spr(DROP_S, 11, 17)
    f.spr(['.#..#.', '#.##.#'], 17, 22)
    f.rect(18, 24, 21, 24, 'd')
    return f


def ustalost():  # брови домиком, глаза зажмурены косо, мешки, рот открыт, выдох, пот
    f = Face()
    f.brows(11, 13, 17, 10)
    f.pair(['..###', '###..'], 13, 15)
    f.rect(13, 18, 16, 18, 'm'); f.rect(23, 18, 26, 18, 'm')
    f.spr(['.####.', '#HHHH#', '#rrrr#', '##..##'], 17, 21)
    f.spr(DROP, 26, 6, fx=I); f.spr(DROP_S, 33, 12, fx=I)
    f.spr(PUFF, 30, 22, fx=I); f.px(37, 25, 'W', fx=I)
    return f


def sobran():  # ровные плотные брови, взгляд в упор, рот твёрдой линией, блик
    f = Face()
    f.brows(11, 12, 18, 12); f.px(18, 13, 's'); f.px(21, 13, 's')
    f.both(['W###W', '.###.'], 15)
    f.rect(13, 17, 17, 17, 'd'); f.rect(22, 17, 26, 17, 'd')
    f.rect(15, 23, 24, 23, '#')
    f.rect(17, 24, 22, 24, 'd')
    f.spr(SPARK_S, 34, 12, fx=I)
    return f


def reshimost():  # брови к носу, взгляд в упор, челюсть вперёд, твёрдая улыбка одним углом, искра
    f = Face(jaw=True)
    f.brows(11, 10, 18, 13)
    f.both(EYE, 15)
    f.rect(14, 23, 22, 23, '#'); f.px(23, 22, '#'); f.px(24, 22, '#'); f.px(25, 21, '#'); f.px(26, 20, '#')
    f.rect(15, 25, 22, 25, 'd')
    f.spr(SPARK, 34, 6, fx=I)
    return f


def hitrost():  # одна бровь поднята, прищур и взгляд искоса, ухмылка одним углом, искорка
    f = Face()
    f.spr([c.replace('#', BR) for c in ['.######', '##.....']], 11, 10)
    f.rect(22, 13, 28, 14, BR)
    f.spr(['#####', 'WW###'], 13, 13)
    f.spr(['WW###'], 22, 15)
    f.rect(22, 16, 26, 16, 'd')
    for i, y in enumerate([23, 23, 23, 23, 23, 23, 23, 23, 23, 22, 21, 20]):
        f.px(14 + i, y, '#'); f.px(14 + i, y + 1, '#' if i >= 8 else '.')
    f.px(27, 19, 'd'); f.px(27, 18, 'd')
    f.rect(16, 25, 21, 25, 'd')
    f.spr(SPARK, 34, 16, fx=I)
    return f


def smeh():  # глаза-дуги, слёзы смеха, огромный открытый рот с зубами и языком
    f = Face(nose=False)
    f.pair([c.replace('#', BR) for c in ['.#####', '#.....']], 12, 9)
    f.pair(['.####.', '##..##', '#....#'], 12, 12)
    f.nose(17, small=True)
    f.spr(['################',
           '#WWWWWWWWWWWWWW#',
           '.#HHHHHHHHHHHH#.',
           '.#HHHrrrrrrHHH#.',
           '..#HrrrrrrrrH#..',
           '...##########...'], 12, 19)
    f.cheeks(17, 18, 2, x=9)
    f.spr(DROP_S, 9, 14); f.spr(DROP_S, 28, 14)
    f.spr(DROP_S, 3, 10, fx=I); f.spr(DROP_S, 34, 10, fx=I)
    return f


STAR = ['...#...', '..#y#..', '###y###', '#yyyyy#', '.#yyy#.', '.#y#y#.', '.##.##.']


def vostorg():  # глаза-звёзды, рот во всю ширину, румянец, искры
    f = Face(nose=False)
    f.spr(STAR, 11, 9); f.spr(STAR, 22, 9)
    f.nose(17, small=True)
    f.cheeks(17, 18, 2, x=9)
    f.spr(['##################',
           '#WWWWWWWWWWWWWWWW#',
           '#HHHHHHHHHHHHHHHH#',
           '.#HHHHrrrrrrHHHH#.',
           '..##rrrrrrrrrr##..',
           '....##########....'], 11, 19)
    f.spr(SPARK, 34, 1, fx=I); f.spr(SPARK_S, 2, 3, fx=I); f.spr(SPARK_S, 1, 15, fx=I); f.spr(SPARK_S, 35, 13, fx=I)
    f.spr(SPARK, -3, 22, fx=True); f.spr(SPARK_S, 40, 22, fx=True); f.spr(SPARK_S, -3, -3, fx=True)
    return f


H2 = lambda n: os.path.join(HIRES, 'fc_hero_%s_big_hires_v2.png' % n)
EMO = [
    ('norm', 'обычное', norm, H2('norm')), ('joy', 'радость', joy, H2('joy')), ('sad', 'грусть', sad, H2('sad')),
    ('smirk', 'усмешка', smirk, H2('smirk')), ('stern', 'серьёзное', stern, H2('stern')),
    ('udivlenie', 'удивление', udivlenie, H2('udivlenie')), ('strah', 'страх', strah, H2('strah')),
    ('mandrazh', 'мандраж', mandrazh, H2('mandrazh')), ('styd', 'стыд', styd, H2('styd')),
    ('podvel', '«подвёл всех»', podvel, H2('podvel')),
    ('podvel_fon', '«подвёл всех», дождь', podvel_fon, os.path.join(HIRES, 'fc_hero_podvel_fon_hires_v2.png')),
    ('zlost', 'злость на себя', zlost, H2('zlost')), ('rasteryan', 'растерян', rasteryan, H2('rasteryan')),
    ('obida', 'обида (надулся)', obida, os.path.join(OBIDA, 'fc_hero_obidaA_big_hires_v3.png')),
    ('obida_rebenok', 'обиженный ребёнок', obida_rebenok, os.path.join(OBIDA, 'fc_hero_obidaC_big_hires_v3.png')),
    ('ustalost', 'усталость', ustalost, H2('ustalost')), ('sobran', 'собран', sobran, H2('sobran')),
    ('reshimost', 'решимость', reshimost, H2('reshimost')), ('hitrost', 'хитрость', hitrost, H2('hitrost')),
    ('smeh', 'смех', smeh, H2('smeh')), ('vostorg', 'восторг', vostorg, H2('vostorg')),
]
PAIRS = [('Грусть / обида / ребёнок / «подвёл» / стыд / усталость', ['sad', 'obida', 'obida_rebenok', 'podvel', 'styd', 'ustalost']),
         ('Страх / мандраж / растерян / удивление', ['strah', 'mandrazh', 'rasteryan', 'udivlenie']),
         ('Злость / решимость / серьёзное / собран', ['zlost', 'reshimost', 'stern', 'sobran']),
         ('Радость / восторг / смех / усмешка / хитрость', ['joy', 'vostorg', 'smeh', 'smirk', 'hitrost'])]
BG = (38, 43, 68)
ICE = (192, 203, 220)
YEL = (254, 231, 97)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def up(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def main():
    res = {}
    order = []
    for key, name, fn, hp in EMO:
        small, big = fn().out()
        small.save(os.path.join(HERE, 'fc_hero_%s_o_v3.png' % key))
        big.save(os.path.join(HERE, 'fc_hero_%s_big_v3.png' % key))
        res[key] = (name, small, big, Image.open(hp).convert('RGBA'))
        order.append(key)

    # лист 1: крупно x6, слева 40x28 (холст 48x36), справа высокое разрешение (96x72, x3)
    K, COLS = 6, 3
    cw, chh = 48 * K * 2 + 30, 36 * K + 34
    rows = (len(order) + COLS - 1) // COLS
    W = COLS * cw + 10
    sh = Image.new('RGBA', (W, 48 + rows * chh), BG + (255,))
    d = ImageDraw.Draw(sh)
    ft = ImageFont.truetype(FONT, 20); fh = ImageFont.truetype(FONT, 24)
    d.text((14, 10), 'Лица Малого 40x28 (слева, x6) рядом с высоким разрешением (справа)', font=fh, fill=YEL)
    for i, key in enumerate(order):
        name, small, big, hi = res[key]
        x = 10 + (i % COLS) * cw; y = 48 + (i // COLS) * chh
        sh.alpha_composite(up(big, K), (x, y))
        sh.alpha_composite(up(hi, 3), (x + 48 * K + 6, y))
        d.text((x + 30, y + 36 * K + 2), name, font=ft, fill=(255, 255, 255))
    sh.save(os.path.join(HERE, 'Лица Малого 40x28, набор (18.12.2026 %s).png' % STAMP))

    # лист 2: мелко (x1 и x2) на тёмном и светлом, и путающиеся пары x4
    fs = ImageFont.truetype(FONT, 10); fm = ImageFont.truetype(FONT, 14)
    PER = 11
    blocks = []
    for k in (2, 1):
        for bg, bn in ((BG, 'тёмный фон'), (ICE, 'светлый фон (лёд)')):
            blocks.append(('40x28, x%d, %s' % (k, bn), k, bg, [(res[q][0], res[q][1]) for q in order]))
    blocks.append(('Со значками целиком (48x36), x2', 2, BG, [(res[q][0], res[q][2]) for q in order]))
    cwm = 48 * 2 + 12
    W = 10 + PER * cwm
    def bh(k, n):
        return 24 + ((n + PER - 1) // PER) * (36 * k + 18)
    H = sum(bh(b[1], len(b[3])) for b in blocks) + 10 + len(PAIRS) * (28 * 4 + 44)
    s2 = Image.new('RGBA', (W, H), BG + (255,))
    d = ImageDraw.Draw(s2)
    y = 6
    for title, k, bg, items in blocks:
        d.text((10, y), title, font=fm, fill=YEL)
        y += 22
        nr = (len(items) + PER - 1) // PER
        rh = 36 * k + 18
        if bg != BG:
            d.rectangle((0, y - 2, W, y + nr * rh - 2), fill=bg)
        for i, (name, im) in enumerate(items):
            x = 10 + (i % PER) * cwm; yy = y + (i // PER) * rh
            s = up(im, k)
            s2.alpha_composite(s, (x + (96 - s.width) // 2, yy + (36 * k - s.height) // 2))
            d.text((x + 2, yy + 36 * k + 1), name[:17], font=fs, fill=(255, 255, 255) if bg == BG else (24, 20, 37))
        y += nr * rh + 2
    for title, keys in PAIRS:
        d.text((10, y), 'Пары: ' + title, font=fm, fill=YEL)
        y += 22
        for i, q in enumerate(keys):
            s2.alpha_composite(up(res[q][1], 4), (10 + i * 170, y))
            d.text((10 + i * 170 + 20, y + 28 * 4), res[q][0][:22], font=fs, fill=(255, 255, 255))
        y += 28 * 4 + 22
    s2.save(os.path.join(HERE, 'Лица Малого 40x28, набор, мелко (18.12.2026 %s).png' % STAMP))


if __name__ == '__main__':
    main()
