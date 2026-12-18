# -*- coding: utf-8 -*-
"""Малой в шлеме, три четверти и профиль, в нашем стиле (как лица анфас из maloy-litsa-hires-nabor-v2-18dec).
Холст 64x64, голова стоит там же, где у исходников художницы (art/designer-18dec/maloy-shlem), поэтому
файлы встают в ролик «Трюк 5 Критик» без правок кода. Шлем, ухо, ремешок и плечи берутся из исходника
(это игровой шлем, увеличенный вдвое), лицо стирается и рисуется заново: чёлка из-под шлема, брови в цвет
волос, глаза, нос и рот по тем же решениям, что в наборе анфас. Рук и пальцев нет.
Запуск: python3 make_maloy_shlem_nash_stil.py [ЧЧ-ММ] [vse]

Добавка (18.12.2026, для «Трюк 5 Критик» v5): головы с ТЕМ ЖЕ оттенком эмоции, что у художницы в v1.
У неё «удивление» и «страх» это тревога (брови домиком, глаза обычные, рот неуверенный), а не шок, и «подвёл»
с одной слезинкой, а не в два ручья. Новые файлы: trevoga, udivlenie_myagko (три четверти), trevoga (профиль),
podvel_myagko (оба вида). Без синего лба и капель. По умолчанию скрипт пишет только их и лист сравнения с
художницей; прежние 13 голов переписываются только со словом vse."""
import os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'designer-18dec', 'maloy-shlem')
ANF = os.path.join(HERE, '..', 'maloy-litsa-hires-nabor-v2-18dec')
STAMP = sys.argv[1] if len(sys.argv) > 1 else '00-00'
C = {'s': (232, 183, 150), 'd': (201, 138, 94), 'h': (76, 52, 38), 'H': (60, 28, 15), '#': (24, 20, 37),
     'W': (255, 255, 255), 'm': (138, 98, 71), 'r': (228, 59, 68), 'p': (233, 150, 132), 'P': (222, 128, 116),
     'b': (95, 205, 228), 'B': (50, 130, 200), 'v': (104, 120, 190)}
SKIN = {(205, 164, 137), (232, 183, 150), (201, 138, 94), (171, 119, 82), (236, 200, 176), (216, 155, 113)}


def base(view):
    """Исходник художницы со стёртым лицом. Возвращает картинку и маску лица."""
    im = Image.open(os.path.join(SRC, 'maloy_lico_%s_norm.png' % view)).convert('RGBA')
    px = im.load()
    for y in range(64):          # мусорные почти прозрачные точки
        for x in range(64):
            if px[x, y][3] < 128:
                px[x, y] = (0, 0, 0, 0)
    xmin, ymax = (23, 44) if view == '34' else (32, 44)
    mask = set()
    for y in range(16, ymax + 1):
        xs = [x for x in range(xmin, 56) if px[x, y][:3] in SKIN and px[x, y][3]]
        if view == 'profil' and y >= 43:
            xs = [x for x in xs if x >= 40]
        if view == '34' and y >= 43:
            xs = [x for x in xs if x >= 25]
        if xs:
            for x in range(min(xs), max(xs) + 1):
                mask.add((x, y))
    for (x, y) in mask:
        px[x, y] = C['s'] + (255,)
    for (x, y) in mask:          # тень по нижнему краю челюсти
        if y >= 36 and (x, y + 1) not in mask and (x, y + 2) not in mask:
            px[x, y] = C['d'] + (255,)
    return im, mask


class Head:
    def __init__(self, view):
        self.view = view
        self.im, self.mask = base(view)
        self.px = self.im.load()
        self.hair()
        self.nose()

    def put(self, x, y, c, clip=True):
        if clip and (x, y) not in self.mask:
            return
        if 0 <= x < 64 and 0 <= y < 64:
            self.px[x, y] = C[c] + (255,)

    def stamp(self, x0, y0, rows, clip=True):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch not in '. ':
                    self.put(x0 + i, y0 + j, ch, clip)

    def hline(self, x0, x1, y, c):
        for x in range(x0, x1 + 1):
            self.put(x, y, c)

    def hair(self):
        m = self.mask
        xs16 = [x for (x, y) in m if y == 16]
        a, b = min(xs16), max(xs16)
        for x in range(a, b + 1):       # чёлка из-под козырька шлема
            self.put(x, 16, 'H'); self.put(x, 17, 'H'); self.put(x, 18, 'd')
        if self.view == '34':
            teeth = ((26, 28, 2), (31, 34, 1), (32, 33, 2), (38, 40, 1), (44, 45, 1))
            strands = ((30, 16), (31, 16), (37, 17), (38, 16), (39, 16), (46, 16), (47, 17))
            for y in range(16, 28):     # висок у ближнего уха
                self.put(23, y, 'H'); self.put(24, y, 'H' if y < 26 else 'd')
            for y in range(16, 23):
                self.put(25, y, 'H')
            self.put(25, 23, 'd'); self.put(24, 20, 'h'); self.put(24, 21, 'h')
            for y in range(28, 43):     # тень от шлема на щеке
                self.put(23, y, 'd')
            for y in range(16, 22):     # дальний висок
                self.put(51, y, 'H')
            self.put(50, 16, 'H'); self.put(50, 17, 'H'); self.put(50, 18, 'H')
        else:
            teeth = ((38, 40, 1), (39, 39, 2), (44, 46, 1), (50, 51, 1))
            strands = ((41, 16), (42, 16), (47, 17), (48, 16), (49, 16))
            for y in range(16, 28):     # висок перед ухом
                self.put(35, y, 'H'); self.put(36, y, 'H' if y < 26 else 'd')
            for y in range(16, 23):
                self.put(37, y, 'H')
            self.put(37, 23, 'd'); self.put(36, 20, 'h'); self.put(36, 21, 'h')
            for y in range(28, 44):
                self.put(32, y, 'd')
        for x0, x1, dep in teeth:
            for x in range(x0, x1 + 1):
                for k in range(dep):
                    self.put(x, 18 + k, 'H')
                self.put(x, 18 + dep, 'd')
        for (x, y) in strands:
            self.put(x, y, 'h')

    def nose(self):
        if self.view == '34':
            self.stamp(39, 31, ['..dd...', '..ddd..', '.dddd..', 'ddddddd', '.mdddm.'])
        else:
            self.stamp(49, 33, ['...dd', '.dddd', 'dmdd.'])

    # глаза: ближний (9 точек), дальний и профильный (6 точек)
    def eyes(self, kind):
        N, F = EYES[kind]
        if self.view == '34':
            F = EYES34[kind]
            self.stamp(29, 30 - len(N), N)
            self.stamp(44, 30 - len(F), F)
        else:
            self.stamp(44, 30 - len(F), F)

    def save(self, emo):
        self.im.save(os.path.join(HERE, 'maloy_lico_%s_%s.png' % (self.view, emo)))
        return self.im


EYES = {
    'norm': (['...####WW', '.######WW', '#########', '.#######.', 'dddddddd.'],
             ['..###W', '.####W', '######', '.####.', 'ddddd.']),
    'morg': (['.#######.', '#########', 'dddddddd.'], ['.####.', '######', 'ddddd.']),
    'wow': (['..#####..', '.#WWWWW#.', '#WW###WW#', '#WW###WW#', '#WW###WW#', '.#WWWWW#.', '..#####..'],
            ['.####.', '#WWWW#', '#W###W', '#W###W', '#W###W', '#WWWW#', '.####.']),
    'strah': (['..#####..', '.#WWWWW#.', '#WWW##WW#', '#WWW##WW#', '.#WWWWW#.', '..#####..'],
              ['.####.', '#WWWW#', '#WW##W', '#WW##W', '#WWWW#', '.####.']),
    'sobran': (['.ddddddd.', '.#######.', '#WW###WW#', '#WW###WW#', '.mmmmmmm.', '.ddddddd.'],
               ['.dddd.', '.####.', '#W###W', '#W###W', '.mmmm.', '.dddd.']),
    'trev': (['.#######.', '#WWW#W#W#', '#WWW###W#', '.mmmmmmm.'], ['.####.', '#W#W##', '#W####', '.mmmm.']),
    'wow2': (['.#######.', '#WW#W#WW#', '#WW###WW#', '#WW###WW#', '.#######.'], ['.####.', '#W#W##', '#W####', '#W####', '.####.']),
    'hitr': (['.ddddddd.', '.#######.', '#WWW#####', '#WWW#####', '.mmmmmmm.', '.ddddddd.'],
             ['.dddd.', '.####.', '#WW###', '#WW###', '.mmmm.', '.dddd.']),
}


# дальний глаз в три четверти (7 точек, замкнутый контур)
EYES34 = {
    'norm': ['..####W', '.#####W', '#######', '.#####.', 'dddddd.'],
    'morg': ['.#####.', '#######', 'dddddd.'],
    'wow': ['..###..', '.#WWW#.', '#W###W#', '#W###W#', '#W###W#', '.#WWW#.', '..###..'],
    'strah': ['..###..', '.#WWW#.', '#WW##W#', '#WW##W#', '.#WWW#.', '..###..'],
    'sobran': ['.ddddd.', '.#####.', '#W###W#', '#W###W#', '.mmmmm.', '.ddddd.'],
    'trev': ['.#####.', '#W#W#W#', '#W###W#', '.mmmmm.'],
    'wow2': ['.#####.', '#W#W#W#', '#W###W#', '#W###W#', '.#####.'],
    'hitr': ['.ddddd.', '.#####.', '#WW####', '#WW####', '.mmmmm.', '.ddddd.'],
}


def tears(h, x0, y0, y1, wide=True):
    for y in range(y0, y1 + 1):
        k = (y - y0) % 3
        row = ('bWbB' if k == 0 else 'bbbB') if wide else ('bW' if k == 0 else 'bB')
        h.stamp(x0, y, [row])


def drop(h, x, y):
    h.stamp(x, y, ['.#.', '#b#', '#W#', '#b#', '.#.'], clip=False)


def make(view, emo):
    h = Head(view)
    v34 = view == '34'
    if emo in ('norm', 'morg'):
        h.eyes(emo)
        if v34:
            h.stamp(28, 21, ['..hhhhhhhh', 'hhhhhhhhhh', 'hh........'])
            h.stamp(44, 21, ['hhhhhh..', 'hhhhhhhh', '......hh'])
            h.stamp(38, 37, ['ddddddddd', '.mmmmmmm.', '..WWWWW..', '..WWWWW..', '..ddddd..'])
        else:
            h.stamp(42, 21, ['..hhhhhhhh', 'hhhhhhhhhh', 'hh........'])
            h.stamp(45, 37, ['d......', '.mmmmmm', '..WWWWW', '..dddd.'])
    elif emo == 'udivlenie':
        h.eyes('wow')
        h.stamp(28, 19, ['...hhhhhh.', '.hhhhhhhhh', 'hhh.....hh'])
        h.stamp(44, 19, ['.hhhhh..', 'hhhhhhh.', 'h....hhh'])
        h.stamp(39, 36, ['..###..', '.#HHH#.', '#HHHHH#', '#HHHHH#', '#HrrrH#', '.#rrr#.', '..###..'])
    elif emo == 'strah':
        if v34:
            for x in range(26, 50):         # синий лоб
                h.put(x, 18, 'v')
                if h.px[x, 19][:3] != C['H']:
                    h.put(x, 19, 'v')
                if x % 4 < 2 and h.px[x, 20][:3] == C['s']:
                    h.put(x, 20, 'v')
            h.eyes('strah')
            h.stamp(27, 20, ['.......hhh', '....hhhhhh', '..hhhhhh..', 'hhhh......'])
            h.stamp(44, 20, ['hhh....', 'hhhhh..', '..hhhhh', '....hhh'])
            h.stamp(37, 37, ['...#####...', '.##WWWWW##.', '#WWWWWWWWW#', '#HHHHHHHHH#', '#HHHHHHHHH#', '.#########.'])
            drop(h, 26, 32); drop(h, 57, 19); drop(h, 59, 28)
        else:
            for x in range(38, 54):
                h.put(x, 18, 'v')
                if h.px[x, 19][:3] != C['H']:
                    h.put(x, 19, 'v')
                if x % 4 < 2 and h.px[x, 20][:3] == C['s']:
                    h.put(x, 20, 'v')
            h.eyes('strah')
            h.stamp(41, 20, ['......hhhh', '...hhhhhhh', '.hhhhhh...', 'hhh.......'])
            h.stamp(46, 37, ['.#####', '#WWWWW', '#WWWWW', '#HHHH.', '.###..'])
            drop(h, 38, 30); drop(h, 58, 18); drop(h, 60, 27)
    elif emo == 'podvel':
        h.eyes('norm')
        if v34:
            h.stamp(27, 19, ['.......hhh', '....hhhhhh', '..hhhhhhh.', 'hhhhhh....', 'hhh.......'])
            h.stamp(44, 19, ['hhh....', 'hhhhh..', '.hhhhhh', '...hhhh', '.....hh'])
            tears(h, 31, 30, 43); tears(h, 46, 30, 43, wide=False)
            h.stamp(37, 38, ['..#######..', '##.WWdWW.##', '#..WWdWW..#', '...mmmmm...'])
            pass
        else:
            h.stamp(41, 19, ['......hhhh', '...hhhhhhh', '.hhhhhhh..', 'hhhhh.....', 'hh........'])
            for y in range(30, 45):
                h.stamp(45, y, ['bWB' if (y - 30) % 3 == 0 else 'bbB'])
            h.stamp(48, 38, ['.###', '#WWW', '#.mm'])
            h.stamp(58, 30, ['.b', 'bW', 'bb'], clip=False); h.stamp(55, 40, ['.b', 'bW', 'bb'], clip=False)
    elif emo == 'hitrost':
        h.eyes('hitr')
        h.stamp(28, 19, ['..hhhhhhh.', 'hhhhhhhhhh', 'hh......hh'])
        h.stamp(44, 22, ['hhhhhhh.', 'hhhhhhhh'])
        h.stamp(35, 37, ['.............##', '.............##', '............###', '..........####.', '..##########...', '.########......', '...ddddd.......'])
    elif emo == 'sobran':
        h.eyes('sobran')
        h.stamp(27, 20, ['hhhh.......', 'hhhhhhhhhh.', '...hhhhhhhh'])
        h.stamp(43, 20, ['....hhhh', '.hhhhhhh', 'hhhhh...'])
        h.stamp(36, 40, ['d#########d', 'd#########d', '...........', '....ddddd..'])
    elif emo == 'reshimost':
        h.eyes('norm')
        h.stamp(41, 19, ['hhh.......', 'hhhhhh....', '..hhhhhhh.', '....hhhhhh', '.......hhh'])
        h.stamp(45, 39, ['.######', '##.....', '..dddd.'])
    elif emo == 'radost':
        h.eyes('norm')
        h.stamp(42, 19, ['..hhhhhhhh', 'hhhhhhhhhh', 'hh........'])
        h.stamp(37, 32, ['.ppP.', 'ppPpp', 'pPppp', '.ppp.'])
        h.stamp(42, 35, ['m.........', 'mm........', '.mm.......', '..mmmmmmmm', '...WWWWWWW', '...WWWWWW.', '....mmmmm.'])
        h.stamp(43, 30, ['d......d'])
    elif emo == 'trevoga':                  # тревога: брови домиком, глаза обычные с бликом, рот волной
        h.eyes('trev')
        if v34:
            h.stamp(27, 20, ['.......hhh', '....hhhhhh', '..hhhhhh..', 'hhhh......'])
            h.stamp(44, 20, ['hhh....', 'hhhhh..', '..hhhhh', '....hhh'])
            h.stamp(37, 38, ['..###...###', '##...###...', '...ddddd...'])
        else:
            h.stamp(41, 20, ['......hhhh', '...hhhhhhh', '.hhhhhh...', 'hhh.......'])
            h.stamp(45, 38, ['..##..#', '##..##.', '..ddd..'])
    elif emo == 'udivlenie_myagko':         # мягкое удивление: брови вверх, глаза чуть шире, рот маленьким «о»
        h.eyes('wow2')
        h.stamp(27, 19, ['.......hhh', '....hhhhhh', '..hhhhhh..', 'hhhh......'])
        h.stamp(44, 19, ['hhh....', 'hhhhh..', '..hhhhh', '....hhh'])
        h.stamp(39, 37, ['.#####.', '#HHHHH#', '#HrrrH#', '.#####.', '..ddd..'])
    elif emo == 'podvel_myagko':            # подвёл, как у художницы: брови домиком, по слезинке, рот дрожит
        h.eyes('norm')
        if v34:
            h.stamp(27, 19, ['.......hhh', '....hhhhhh', '..hhhhhhh.', 'hhhhhh....', 'hhh.......'])
            h.stamp(44, 19, ['hhh....', 'hhhhh..', '.hhhhhh', '...hhhh', '.....hh'])
            h.stamp(32, 30, ['bW', 'bb', 'bB', '.B']); h.stamp(47, 30, ['bW', 'bB', '.B'])
            h.stamp(37, 38, ['..#######..', '##.WWdWW.##', '#..WWdWW..#', '...mmmmm...'])
        else:
            h.stamp(41, 19, ['......hhhh', '...hhhhhhh', '.hhhhhhh..', 'hhhhh.....', 'hh........'])
            h.stamp(46, 30, ['bW', 'bb', 'bB', '.B'])
            h.stamp(48, 38, ['.###', '#WWW', '#.mm'])
    return h.save(emo)


SET = [('34', e) for e in ('norm', 'morg', 'udivlenie', 'strah', 'podvel', 'hitrost', 'sobran')] + \
      [('profil', e) for e in ('norm', 'morg', 'reshimost', 'strah', 'podvel', 'radost')]
ANFAS = {'radost': 'joy'}
RU = {'norm': 'спокоен', 'morg': 'моргание', 'udivlenie': 'удивление', 'strah': 'страх', 'podvel': 'подвёл',
      'hitrost': 'хитрость', 'sobran': 'собран', 'reshimost': 'решимость', 'radost': 'радость'}


def sheet(ims):
    Z = 6
    cw, chh = 64 * Z * 2 + 80 * 5 + 64 * 2 + 60, 64 * Z + 44
    cols = 2
    rows = (len(SET) + 1) // 2
    sh = Image.new('RGBA', (cw * cols + 20, chh * rows + 70), (58, 68, 102, 255))
    d = ImageDraw.Draw(sh)
    try:
        f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
    except Exception:
        f = ImageFont.load_default()
    d.text((16, 10), 'Малой в шлеме, 3/4 и профиль, наш стиль (18.12.2026 %s). В каждой клетке: художница, наша голова, анфас той же эмоции, размер x2' % STAMP, font=f, fill=(255, 255, 255))
    for i, (view, emo) in enumerate(SET):
        x0 = 10 + (i % cols) * cw; y0 = 50 + (i // cols) * chh
        d.text((x0 + 4, y0), '%s, %s' % ('три четверти' if view == '34' else 'профиль', RU[emo]), font=f, fill=(254, 231, 97))
        y = y0 + 28
        d.rectangle([x0, y, x0 + cw - 16, y + 64 * Z], fill=(90, 110, 130))
        a = Image.open(os.path.join(SRC, 'maloy_lico_%s_%s.png' % (view, emo))).convert('RGBA')
        sh.alpha_composite(a.resize((64 * Z, 64 * Z), Image.NEAREST), (x0, y))
        sh.alpha_composite(ims[i].resize((64 * Z, 64 * Z), Image.NEAREST), (x0 + 64 * Z, y))
        an = Image.open(os.path.join(ANF, 'fc_hero_%s_hires_v2.png' % ANFAS.get(emo, emo))).convert('RGBA')
        sh.alpha_composite(an.resize((80 * 5, 56 * 5), Image.NEAREST), (x0 + 64 * Z * 2 + 10, y + 50))
        sh.alpha_composite(ims[i].resize((128, 128), Image.NEAREST), (x0 + 64 * Z * 2 + 420, y + 120))
    sh.save(os.path.join(HERE, 'Малой в шлеме 3-4 и профиль, наш стиль (18.12.2026 %s).png' % STAMP))


SET2 = [('34', 'udivlenie_myagko', 'udivlenie'), ('34', 'trevoga', 'strah'), ('34', 'podvel_myagko', 'podvel'),
        ('profil', 'trevoga', 'strah'), ('profil', 'podvel_myagko', 'podvel')]


def sheet2():
    """Лист: художница (v1), прежняя наша голова (v4), новая с тем же оттенком (v5)."""
    Z = 6
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
    sh = Image.new('RGBA', (3 * 64 * Z + 30, len(SET2) * (64 * Z + 34) + 44), (58, 68, 102, 255))
    d = ImageDraw.Draw(sh)
    d.text((12, 10), 'Слева художница (v1), в середине прежняя наша (v4), справа новая (v5)', font=f, fill=(255, 255, 255))
    for i, (view, emo, was) in enumerate(SET2):
        y = 44 + i * (64 * Z + 34)
        d.rectangle([8, y + 26, sh.width - 8, y + 26 + 64 * Z], fill=(90, 110, 130))
        d.text((12, y), '%s: %s вместо %s' % ('три четверти' if view == '34' else 'профиль', emo, was), font=f, fill=(254, 231, 97))
        ims = [Image.open(os.path.join(SRC, 'maloy_lico_%s_%s.png' % (view, was))).convert('RGBA'),
               Image.open(os.path.join(HERE, 'maloy_lico_%s_%s.png' % (view, was))).convert('RGBA'), make(view, emo)]
        for k, im in enumerate(ims):
            sh.alpha_composite(im.resize((64 * Z, 64 * Z), Image.NEAREST), (10 + k * 64 * Z, y + 26))
    sh.save(os.path.join(HERE, 'Малой в шлеме, тот же оттенок, что у художницы (18.12.2026 %s).png' % STAMP))


if __name__ == '__main__':
    if 'vse' in sys.argv:
        sheet([make(v, e) for v, e in SET])
    sheet2()
