# -*- coding: utf-8 -*-
"""Те же эмоции Деда в прежнем игровом разрешении (40x33, основа и палитра старых fc_grandfather_*_o.png).
Не уменьшение: каждая эмоция перерисована по пикселям на старой голове, чтобы встать в игру без сдвигов.
Запуск: python3 make_ded_faces_o_v3.py [ЧЧ-ММ] (после make_ded_faces_hires.py: листы берут готовые крупные лица)."""
import os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, '..', '..', 'assets')
if not os.path.isdir(ASSETS):
    ASSETS = '/home/user/Champs-edge/season-app/assets'
STAMP = sys.argv[1] if len(sys.argv) > 1 else '00-00'
C = {'s': (232, 183, 150), 'd': (201, 138, 94), 'm': (138, 98, 71), 'L': (192, 203, 220), 'k': (116, 127, 144),
     'w': (246, 247, 248), '#': (24, 20, 37), 'W': (255, 255, 255), 'r': (228, 59, 68), 'H': (60, 28, 15),
     'p': (233, 150, 132), 'b': (95, 205, 228), 'B': (50, 130, 200), 'y': (254, 231, 97), 'v': (104, 120, 190),
     'g': (139, 155, 180)}
T = (0, 0, 0, 0)


class Small:
    def __init__(self):
        src = Image.open(os.path.join(ASSETS, 'fc_grandfather_norm_o.png')).convert('RGBA')
        self.im = Image.new('RGBA', (40, 33), T)
        for y in range(33):
            for x in range(40):
                p = src.getpixel((x, y))
                if p[3] >= 128:
                    c = p[:3]
                    self.im.putpixel((x, y), (C['L'] if c == (192, 203, 219) else c) + (255,))
        for y in range(10, 19):
            for x in range(8, 32):
                self.px(x, y, 's')
        for y in range(20, 24):
            for x in range(14, 26):
                self.px(x, y, 'L')
        self.row(18, 18, 'dddd')
        self.ic = Image.new('RGBA', (40, 33), T)

    def px(self, x, y, c, ic=False):
        if c in '. ' or not (0 <= x < 40 and 0 <= y < 33):
            return
        (self.ic if ic else self.im).putpixel((x, y), C[c] + (255,))

    def row(self, y, x, s, ic=False):
        for i, c in enumerate(s):
            self.px(x + i, y, c, ic)

    def spr(self, rows, x, y, ic=False, flip=False):
        for j, r in enumerate(rows):
            self.row(y + j, x, r[::-1] if flip else r, ic)

    def pair(self, rows, y, x=11):
        """Зеркальная пара: левая часть с колонки x, правая отражена."""
        w = len(rows[0])
        self.spr(rows, x, y); self.spr(rows, 39 - x - w + 1, y, flip=True)

    def mouth(self, rows, y=20):
        self.spr(rows, 14, y)

    def out(self):
        o = self.im.copy()
        for y in range(33):
            for x in range(40):
                if self.ic.getpixel((x, y))[3] or self.im.getpixel((x, y))[3]:
                    continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    xx, yy = x + dx, y + dy
                    if 0 <= xx < 40 and 0 <= yy < 33 and self.ic.getpixel((xx, yy))[3]:
                        o.putpixel((x, y), C['#'] + (255,)); break
        o.alpha_composite(self.ic)
        return o


# брови (левая, колонки 11..18; правая зеркально)
B_FLAT = ['.LLLLLL.', 'kkkkkkk.']
B_UP = ['.LLLLLL.', 'kkkkkkk.']
B_DOM = ['......Lk', '...LLLkk', 'LLLkkk..', 'kkk.....']       # домиком: внутренний конец выше
B_V = ['kkkk....', '..kkkkk.', '.....kkk']          # к носу вниз
B_LOW = ['.......k', '.LLLLLLk', 'kkkkkkkk']                     # низко, со складкой
E_SLIT = ['######', '#####W']
E_ARCUP = ['.####.', '#....#']
E_ARCDN = ['#....#', '.####.']
E_LINE = ['######']
E_ROUND = ['.####.', '#WWWW#', '#W##W#', '.####.']
E_SIDE = ['######', '#WW###']
E_HALF = ['dddddd', '######', '#W##W#']
E_STAR = ['..y...', 'yyyyy.', '.yyy..', 'y...y.']
E_THIN = ['#####W']
E_WET = ['.####.', '##W###', '#####W', '.####.']
M_NORM = ['...kkkkkk...', '..k######k..', '...WWWWWW...', '...kkkkkk...']
M_JOY = ['k..........k', '.##########.', '..kWWWWWWk..', '...kkkkkk...']
M_SMEH = ['.##########.', '.#WWWWWWWW#.', '.#HHrrrrHH#.', '..#HrrrrH#..', '...######...']
M_SMIRK = ['.........##.', '..#######...', '...kWWWWk...', '....kkkk....']
M_FROWN = ['..kkkkkkkk..', '..k######k..', '.k#......#k.', '.k........k.']
M_SAD = ['..kkkkkkkk..', '...######...', '..#......#..', '.k........k.']
M_O = ['....kkkk....', '...k####k...', '...#HHHH#...', '...#HrrH#...', '....####....']
M_KRIK = ['.k########k.', '.#WWWWWWWW#.', '.#HHHHHHHH#.', '.#HHrrrrHH#.', '..########..']
M_LINE = ['...kkkkkk...', '..########..', '...kkkkkk...', '............']
M_ZIG = ['...kkkkkk...', '..##..##..#.', '....##..##..', '............']
M_WAVE = ['..kkkkkkkk..', '.k##...###..', '....###...k.', '............']
M_SOFT = ['............', '..#......#..', '...######...', '....kkkk....']
M_SO = ['...kkkkkk...', '.k..#HH#..k.', '.k..####..k.', '............']
M_SKEW = ['...kkkkkk...', '.......###..', '...####.....', '............']
DROP = ['.b', 'bb', 'bB']
SPARK = ['.y.', 'yWy', '.y.']
QM = ['yyy', '..y', '.y.', '...', '.y.']
EX = ['y', 'y', 'y', '.', 'y']
HEART = ['r.r', 'rrr', '.r.']
PUFF = ['WW.', 'WWg']


def blush(f):
    f.row(16, 9, 'pp'); f.row(17, 9, 'pp'); f.row(16, 29, 'pp'); f.row(17, 29, 'pp')


def eyes(f, rows, y=12):
    f.spr(rows, 12, y); f.spr(rows, 22, y)


def norm():
    f = Small(); f.pair(B_FLAT, 10); eyes(f, E_SLIT); f.mouth(M_NORM); return f


def joy():
    f = Small(); f.pair(B_FLAT, 9); eyes(f, E_SLIT, 11); f.row(14, 12, 'dddddd'); f.row(14, 22, 'dddddd')
    blush(f); f.mouth(M_JOY); return f


def smeh():
    f = Small(); f.pair(B_UP, 9); eyes(f, E_ARCUP, 12); blush(f); f.mouth(M_SMEH, 19)
    f.spr(DROP, 9, 12); f.spr(DROP, 29, 12, flip=True); return f


def smirk():
    f = Small(); f.spr(B_FLAT, 11, 11); f.spr(B_UP, 21, 9, flip=True)
    eyes(f, E_SIDE, 13); f.mouth(M_SMIRK); return f


def podmig():
    f = Small(); f.spr(B_FLAT, 11, 11); f.spr(B_UP, 21, 9, flip=True)
    f.spr(E_ARCUP, 12, 13); f.spr(E_ROUND, 22, 11); blush(f); f.mouth(M_JOY)
    f.spr(SPARK, 1, 9, ic=True); return f


def stern():
    f = Small(); f.pair(B_LOW, 11); eyes(f, E_SLIT, 14); f.mouth(M_FROWN); return f


def vorchit():
    f = Small(); f.pair(B_LOW, 11); eyes(f, E_SIDE, 14); f.mouth(M_WAVE)
    f.spr(PUFF, 37, 16, ic=True); f.spr(PUFF, 0, 16, ic=True, flip=True); return f


def net():
    f = Small(); f.pair(B_LOW, 11); eyes(f, E_LINE, 15)
    f.mouth(['...kkkkkk...', '..########..', '.##......##.', '............'])
    f.spr(['.rrr.', 'rrWWr', 'rWrWr', 'rWWrr', '.rrr.'], 34, 1, ic=True)
    return f


def krik():
    f = Small(); f.pair(B_V, 10); eyes(f, E_THIN, 14); f.row(13, 18, 'm'); f.row(13, 21, 'm'); blush(f); f.mouth(M_KRIK, 19)
    for (x, y) in ((37, 19), (38, 19), (37, 21), (38, 21), (39, 21), (37, 23), (38, 23)):
        f.px(x, y, 'y', True); f.px(39 - x, y, 'y', True)
    return f


def udivlenie():
    f = Small(); f.pair(B_UP, 8); eyes(f, E_ROUND, 11); f.mouth(M_O)
    f.spr(EX, 37, 2, ic=True); return f


def ispug():
    f = Small(); f.pair(B_DOM, 9); eyes(f, ['.####.', '#WWWW#', '#WW#W#', '#WWWW#', '.####.'], 12)
    for x in range(10, 30):
        if f.im.getpixel((x, 8))[:3] == C['s']:
            f.px(x, 8, 'v')
            if x % 3 == 0:
                f.px(x, 9, 'v')
    f.mouth(['..kkkkkkkk..', '.k########k.', '.#WWWWWWWW#.', '..########..'])
    f.spr(DROP, 37, 9, ic=True); f.spr(['rr.rr', 'rrrrr', '.rrr.', '..r..'], 31, 26, ic=True); return f


def trevoga():
    f = Small(); f.pair(B_DOM, 9); eyes(f, ['.####.', '#WW###', '#WW###', '.####.'], 13); f.mouth(M_ZIG)
    f.spr(DROP, 37, 10, ic=True); return f


def somnenie():
    f = Small(); f.spr(B_LOW[1:], 11, 12); f.spr(B_UP, 21, 8, flip=True)
    f.spr(E_THIN, 12, 14); f.spr(E_ROUND, 22, 11); f.mouth(M_SKEW)
    f.spr(QM, 36, 1, ic=True); return f


def zadumalsya():
    f = Small(); f.spr(B_UP, 11, 8); f.spr(B_FLAT, 21, 10, flip=True)
    f.spr(['.####.', '###WW#', '###WW#', '.####.'], 12, 11); f.spr(['######', '###WW#'], 22, 13)
    f.mouth(['...kkkkkk...', '.......###..', '....###.....', '............'])
    f.spr(['WWWWWWW', 'W#W#W#W', 'WWWWWWW'], 32, 1, ic=True); f.px(36, 6, 'W', True)
    return f


def gordost():
    f = Small(); f.pair(B_UP, 9); eyes(f, E_ARCDN, 12); f.mouth(M_SOFT)
    f.spr(SPARK, 36, 3, ic=True); return f


def vostorg():
    f = Small(); f.pair(B_UP, 8)
    ST = ['...#...', '..#y#..', '###y###', '#yyyyy#', '.#yyy#.', '#y###y#', '.#...#.']
    f.spr(ST, 11, 10); f.spr(ST, 22, 10); blush(f); f.mouth(M_SMEH, 19)
    f.spr(SPARK, 36, 2, ic=True); f.spr(SPARK, 1, 5, ic=True); f.px(37, 13, 'y', True); f.px(2, 15, 'y', True); return f


def umilenie():
    f = Small(); f.pair(B_DOM, 8); eyes(f, E_WET, 12); blush(f); f.mouth(M_SOFT)
    f.row(16, 24, 'b'); f.row(17, 24, 'b'); f.row(16, 13, 'b'); return f


def sochuvstvie():
    f = Small(); f.pair(B_DOM, 9); eyes(f, E_SLIT, 13); f.mouth(M_SOFT); return f


def grust():
    f = Small(); f.pair(B_DOM, 9); eyes(f, E_HALF, 13); f.mouth(M_SAD); return f


def ustal():
    f = Small(); f.pair(B_DOM, 9)
    f.spr(['###...', '...###'], 12, 13); f.spr(['###...', '...###'], 22, 13, flip=True)
    f.row(16, 12, 'dddddd'); f.row(16, 22, 'dddddd'); f.mouth(M_SO)
    f.spr(DROP, 37, 9, ic=True); f.spr(PUFF, 36, 22, ic=True); return f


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
V2 = ('zadumalsya', 'net', 'vostorg')
BG = (38, 43, 68); ICE = (192, 203, 220)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def up(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def main():
    res = {}
    for key, name, fn in EMO:
        im = fn().out()
        v = '_v2' if key in V2 else ''      # версия 2: без рук, звёзды восторга; старые файлы не трогаем
        im.save(os.path.join(HERE, 'fc_grandfather_%s_o_v3%s.png' % (key, v)))
        res[key] = (name, im)
    fh = ImageFont.truetype(FONT, 22); ft = ImageFont.truetype(FONT, 15); fs = ImageFont.truetype(FONT, 11)
    # лист 1: крупно (x7), 5 в ряд, плюс старые лица
    K, COLS = 7, 5
    cw, ch = 40 * K + 20, 33 * K + 30
    sh = Image.new('RGBA', (COLS * cw + 10, 44 + 4 * ch + 33 * 5 + 60), BG + (255,)); d = ImageDraw.Draw(sh)
    d.text((12, 8), 'Лица Деда в игровом разрешении 40x33 (версия 3), увеличено', font=fh, fill=(254, 231, 97))
    for i, (key, name, fn) in enumerate(EMO):
        x = 10 + (i % COLS) * cw; y = 44 + (i // COLS) * ch
        sh.alpha_composite(up(res[key][1], K), (x, y)); d.text((x + 30, y + 33 * K + 4), name, font=ft, fill=(255, 255, 255))
    y = 44 + 4 * ch
    d.text((12, y), 'Для сравнения: старые лица Деда из игры', font=fh, fill=(254, 231, 97))
    for i, k in enumerate(('norm', 'joy', 'sad', 'smirk', 'stern', 'wow')):
        sh.alpha_composite(up(Image.open(os.path.join(ASSETS, 'fc_grandfather_%s_o.png' % k)).convert('RGBA'), 5), (20 + i * 230, y + 34))
    sh.save(os.path.join(HERE, 'Лица Деда 40x33 v2, набор (18.12.2026 %s).png' % STAMP))
    # лист 2: мелко, 40x33 рядом с высоким разрешением, тёмный и светлый фон
    cw = 150; COLS = 10; rowh = 72 + 18
    s2 = Image.new('RGBA', (20 + COLS * cw, 2 * (24 + 2 * rowh) + 8), BG + (255,)); d = ImageDraw.Draw(s2)
    y = 2
    for title, bg in (('Игровой размер 40x33 (слева, как в игре) рядом с высоким разрешением (справа), тёмный фон', BG),
                      ('То же на светлом льду', ICE)):
        if bg != BG:
            d.rectangle((0, y, s2.width, y + 24 + 2 * rowh), fill=bg)
        tc = (254, 231, 97) if bg == BG else (24, 20, 37)
        d.text((10, y + 2), title, font=ImageFont.truetype(FONT, 13), fill=tc)
        for i, (key, name, fn) in enumerate(EMO):
            x = 10 + (i % COLS) * cw; yy = y + 22 + (i // COLS) * rowh
            s2.alpha_composite(res[key][1], (x, yy + 20))
            big = os.path.join(HERE, 'fc_grandfather_%s_big_hires%s.png' % (key, '_v2' if key in ('zadumalsya', 'net') else ''))
            if os.path.exists(big):
                s2.alpha_composite(Image.open(big).convert('RGBA'), (x + 44, yy))
            d.text((x + 4, yy + 72), name[:17], font=fs, fill=(255, 255, 255) if bg == BG else (24, 20, 37))
        y += 24 + 2 * rowh
    s2.save(os.path.join(HERE, 'Лица Деда 40x33 v2 рядом с высоким разрешением, мелко (18.12.2026 %s).png' % STAMP))
    # лист 3: пары
    K = 5; pw = 2 * 40 * K + 110; prow = 33 * K + 30
    nr = (len(PAIRS) + 3) // 4
    s3 = Image.new('RGBA', (4 * pw + 20, 44 + nr * prow), BG + (255,)); d = ImageDraw.Draw(s3)
    d.text((12, 8), 'Лица Деда 40x33: пары, которые легко спутать (справа: настоящий размер)', font=fh, fill=(254, 231, 97))
    for i, (a, b) in enumerate(PAIRS):
        x = 10 + (i % 4) * pw; y = 44 + (i // 4) * prow
        for j, k in enumerate((a, b)):
            s3.alpha_composite(up(res[k][1], K), (x + j * 40 * K, y))
            d.text((x + j * 40 * K + 10, y + 33 * K + 2), res[k][0], font=ft, fill=(255, 255, 255))
            s3.alpha_composite(res[k][1], (x + 2 * 40 * K + 6, y + 10 + j * 50))
    s3.save(os.path.join(HERE, 'Лица Деда 40x33 v2, пары (18.12.2026 %s).png' % STAMP))


if __name__ == '__main__':
    main()
