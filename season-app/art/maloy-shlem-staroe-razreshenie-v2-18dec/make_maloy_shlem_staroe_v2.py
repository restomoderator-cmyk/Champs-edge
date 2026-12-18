# -*- coding: utf-8 -*-
"""Малой в шлеме, три четверти и профиль, старое игровое разрешение, версия 2 (18.12.2026).
Владелец: в ролике v5 Малой на себя не похож. Здесь лицо собрано из черт игрового лица assets/fc_hero_*_o.png
(оно вдвое крупнее, поэтому черты взяты в половину): широкое квадратное лицо, глаза узкими тёмными полосками
с белым бликом справа, прямые светлые брови цвета тени кожи сразу над глазом, маленький нос тенью, широкий
плоский рот, прямая тёмная чёлка и виски. Шлем, ухо и плечи те же, что в версии 1 (игровой шлем в родном
размере); лицо шире (16 точек вместо 13 видимых) и короче, ремешок идёт под квадратным подбородком.
Оттенок эмоций как в v5 и у художницы в v1: тревога, мягкое удивление, одна слеза. Рук нет.
Запуск: python3 make_maloy_shlem_staroe_v2.py [ЧЧ-ММ]
Файлы: maloy_lico_<вид>_<эмоция>.png (32x32), x2/ (64x64, для ролика), листы сравнения."""
import os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
SRC = os.path.join(HERE, '..', 'designer-18dec', 'maloy-shlem')
OLDV = os.path.join(HERE, '..', 'maloy-shlem-staroe-razreshenie-18dec')
STAMP = sys.argv[1] if len(sys.argv) > 1 else '00-00'
C = {'s': (232, 183, 150), 'd': (201, 138, 94), 'h': (76, 52, 38), 'H': (60, 28, 15), '#': (24, 20, 37),
     'W': (255, 255, 255), 'm': (138, 98, 71), 'r': (228, 59, 68), 'p': (233, 150, 132), 'b': (95, 205, 228),
     'K': (53, 53, 53), 'n': (171, 119, 82), 'A': (255, 255, 255), 'c': (192, 203, 220)}
# Основа лица: (первая колонка, строки с ряда 8). '.' не трогать, 'x' прозрачно.
BASE = {'34': (9, [
    '.HHHHHHhhHHHHHHHH',     # 8  чёлка под козырьком
    '.HHHHHHHHHHHHHHHH',     # 9
    '.HHsssssssssssssH',     # 10 лоб, виски
    '.HHssssssssssssss',     # 11
    '.HHssssssssssssss',     # 12 брови
    '.Hsssssssssssssss',     # 13 глаза
    '.dsssssssssssssss',     # 14
    '.sssssssssssdssss',     # 15 нос
    '.ssssssssssddssss',     # 16
    '.ssssssssssssssss',     # 17
    '.ssssssssssssssss',     # 18 рот
    '.KssssssssssssssK',     # 19
    'xxKssssssssssssKx',     # 20 квадратный подбородок
    'xxxKKKKKKKKKKKKxx',     # 21 ремешок под подбородком
    'xxxnnnnnnnnxxxxxx',     # 22 шея
]), 'profil': (16, [
    'HHHHHHHHHHH',           # 8
    'HHHHHHHHHHs',           # 9
    'HHHssssssss',           # 10
    'HHHssssssss',           # 11
    'HHssssssssx',           # 12 бровь
    'HHsssssssss'[:10] + 'x',  # 13 глаз
    'dsssssssssx',           # 14
    'sssssssssss',           # 15 нос
    'sssssssssds',           # 16
    'ssssssssssx',           # 17
    'ssssssssssx',           # 18 рот
    'ssssssssssx',           # 19
    'sssssssssxx',           # 20 подбородок
    'KKKKKKKKKxx',           # 21 ремешок
    'nnnnxxxxxxx',           # 22 шея
])}
# Места черт: (x ближнего глаза, x дальнего, x рта); ширины глаз 4 и 3 (в профиль один глаз 3).
GEO = {'34': dict(e1=15, e2=22, mx=17, tear=16), 'profil': dict(e1=None, e2=22, mx=22, tear=23)}


class Head:
    def __init__(self, view):
        self.view = view
        big = Image.open(os.path.join(SRC, 'maloy_lico_%s_norm.png' % view)).convert('RGBA')
        im = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
        for y in range(32):
            for x in range(32):
                p = big.getpixel((2 * x + 1, 2 * y + 1))
                if p[3] >= 128:
                    im.putpixel((x, y), p[:3] + (255,))
        self.im = im
        x0, rr = BASE[view]
        self.rows(x0, 8, rr)
        self.g = GEO[view]

    def put(self, x, y, c):
        if c == 'x':
            self.im.putpixel((x, y), (0, 0, 0, 0))
        elif c not in '. ':
            self.im.putpixel((x, y), C[c] + (255,))

    def row(self, x, y, s):
        for i, c in enumerate(s):
            self.put(x + i, y, c)

    def rows(self, x, y, rr):
        for j, r in enumerate(rr):
            self.row(x, y + j, r)

    def eyes(self, near=('###W',), far=('##W',), y=13):
        if self.view == '34':
            self.rows(self.g['e1'], y, near)
        self.rows(self.g['e2'], y, far)

    def brows(self, kind):
        v = self.view == '34'
        R = self.row
        if kind == 'flat':          # спокойные: прямые, сразу над глазом
            (R(14, 12, 'ddddd'), R(21, 12, 'dddd')) if v else R(21, 12, 'dddd')
        elif kind == 'tick':        # собран, прищур: прямые с чёрточкой вверх у переносицы (как в игре и на референсе)
            (R(14, 12, 'ddddd'), R(18, 11, 'd'), R(21, 12, 'dddd'), R(21, 11, 'd')) if v else (R(21, 12, 'dddd'), R(24, 11, 'd'))
        elif kind == 'dom':         # домиком: внутренний конец выше
            if v:
                R(17, 11, 'dd'); R(14, 12, 'ddd'); R(21, 11, 'dd'); R(23, 12, 'dd')
            else:
                R(23, 11, 'dd'); R(20, 12, 'ddd')
        elif kind == 'dom2':        # домиком круче (подвёл)
            if v:
                R(18, 10, 'd'); R(16, 11, 'dd'); R(14, 12, 'dd'); R(21, 10, 'd'); R(22, 11, 'd'); R(23, 12, 'dd')
            else:
                R(24, 10, 'd'); R(22, 11, 'dd'); R(20, 12, 'dd')
        elif kind == 'up':          # подняты (удивление, радость)
            (R(14, 11, 'ddddd'), R(21, 11, 'dddd')) if v else R(21, 11, 'dddd')
        elif kind == 'v':           # к носу вниз (решимость)
            if v:
                R(14, 11, 'dd'); R(16, 12, 'ddd'); R(23, 11, 'dd'); R(21, 12, 'dd')
            else:
                R(20, 11, 'dd'); R(22, 12, 'ddd')
        elif kind == 'sly':         # хитрость: дальняя бровь вверх, ближняя на глазу
            R(14, 12, 'ddddd'); R(18, 11, 'd'); R(21, 11, 'dddd')

    def mouth(self, rr, y=18, x=None):
        self.rows(self.g['mx'] if x is None else x, y, rr)

    def save(self, emo):
        self.im.save(os.path.join(HERE, 'maloy_lico_%s_%s.png' % (self.view, emo)))
        os.makedirs(os.path.join(HERE, 'x2'), exist_ok=True)
        self.im.resize((64, 64), Image.NEAREST).save(os.path.join(HERE, 'x2', 'maloy_lico_%s_%s.png' % (self.view, emo)))
        return self.im


def make(view, emo):
    h = Head(view)
    v = view == '34'
    if emo == 'norm':               # спокоен: как в игре, плоский рот с намёком улыбки
        h.brows('flat'); h.eyes()
        h.mouth(['dddddd']) if v else h.mouth(['.ddd'])
    elif emo == 'morg':
        h.brows('flat'); h.eyes(('mmmm',), ('mmm',))
        h.mouth(['dddddd']) if v else h.mouth(['.ddd'])
    elif emo == 'udivlenie':        # мягкое удивление: брови вверх, глаза чуть выше, рот маленьким «о» (игровое wow)
        h.brows('up'); h.eyes()
        h.mouth(['..dd..', '.d##d.', '..dd..'], 17) if v else h.mouth(['..dd', '.d##', '..dd'], 17)
    elif emo == 'strah':            # тревога: брови домиком, рот волной
        h.brows('dom'); h.eyes()
        h.mouth(['.####.', 'm....m']) if v else h.mouth(['.###', 'm...'])
    elif emo == 'podvel':           # подвёл: брови домиком, одна слеза, уголки рта вниз (игровое sad)
        h.brows('dom2'); h.eyes()
        h.rows(h.g['tear'], 14, ['b', 'b'])
        h.mouth(['.mmmm.', 'm....m']) if v else h.mouth(['.mmm', 'm...'])
    elif emo == 'hitrost':          # хитрость: игровая ухмылка набок с зубами, бровь вверх
        h.brows('sly'); h.eyes()
        h.mouth(['.....d', 'ddddd.', '.WWW..'], 17)
    elif emo == 'sobran':           # собран: игровое stern
        h.brows('tick'); h.eyes()
        h.mouth(['mmmmmm'])
    elif emo == 'reshimost':        # решимость: бровь к носу, рот сжат
        h.brows('v'); h.eyes()
        h.mouth(['mmmmmm']) if v else h.mouth(['.mmm'])
    elif emo == 'radost':           # радость: игровое joy, широкая улыбка с зубами
        h.brows('up'); h.eyes()
        if v:
            h.rows(12, 15, ['pp', 'pp']); h.mouth(['d......d', '.dWWWWd.', '..dddd..'], 17, 16)
        else:
            h.rows(19, 15, ['pp', 'pp']); h.mouth(['d...', '.WWW', '.ddd'], 17)
    return h.save(emo)


SET = [('34', e) for e in ('norm', 'morg', 'udivlenie', 'strah', 'podvel', 'hitrost', 'sobran')] + \
      [('profil', e) for e in ('norm', 'morg', 'reshimost', 'strah', 'podvel', 'radost')]
RU = {'norm': 'спокоен', 'morg': 'моргание', 'udivlenie': 'удивление', 'strah': 'тревога', 'podvel': 'подвёл',
      'hitrost': 'хитрость', 'sobran': 'собран', 'reshimost': 'решимость', 'radost': 'радость'}
GAME = {'norm': 'norm', 'morg': 'norm', 'udivlenie': 'wow', 'strah': 'wow', 'podvel': 'sad', 'hitrost': 'smirk',
        'sobran': 'stern', 'reshimost': 'stern', 'radost': 'joy'}


def sheet(ims):
    """Лист: референс владельца | игровое лицо | новая три четверти | новая профиль | старая v5, по эмоциям."""
    Z = 8
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
    ref = Image.open(os.path.join(ROOT, 'docs', 'serial', 'oblozhki', 'referens-lico-maloy-ot-vladelca.png')).convert('RGBA')
    ref = ref.crop((int(ref.width * .07), int(ref.height * .38), int(ref.width * .93), int(ref.height * .76)))
    ref = ref.resize((32 * Z, int(ref.height * 32 * Z / ref.width)), Image.NEAREST)
    emos = ['norm', 'morg', 'udivlenie', 'strah', 'podvel', 'hitrost', 'sobran', 'reshimost', 'radost']
    cw, ch = 32 * Z + 14, 32 * Z + 34
    sh = Image.new('RGBA', (cw * 6 + 20, ch * len(emos) + 76), (58, 68, 102, 255))
    d = ImageDraw.Draw(sh)
    d.text((12, 8), 'Малой в шлеме, старое разрешение 32x32, версия 2 (18.12.2026 %s)' % STAMP, font=f, fill=(255, 255, 255))
    for i, t in enumerate(['референс владельца', 'лицо из игры', 'новая, три четверти', 'новая, профиль', 'v5, три четверти', 'v5, профиль']):
        d.text((14 + i * cw, 44), t, font=f, fill=(254, 231, 97))
    byn = {(v, e): im for (v, e), im in zip(SET, ims)}
    for j, e in enumerate(emos):
        y0 = 76 + j * ch
        d.text((14, y0), RU[e], font=f, fill=(255, 255, 255))
        cells = [ref, Image.open(os.path.join(ROOT, 'assets', 'fc_hero_%s_o.png' % GAME[e])).convert('RGBA').resize((40 * 6, 28 * 6), Image.NEAREST)]
        for v in ('34', 'profil'):
            cells.append(byn[(v, e)].resize((32 * Z, 32 * Z), Image.NEAREST) if (v, e) in byn else None)
        for v in ('34', 'profil'):
            p = os.path.join(OLDV, 'maloy_lico_%s_%s.png' % (v, e))
            cells.append(Image.open(p).convert('RGBA').resize((32 * Z, 32 * Z), Image.NEAREST) if os.path.exists(p) else None)
        for i, c in enumerate(cells):
            x0 = 10 + i * cw
            d.rectangle([x0, y0 + 24, x0 + 32 * Z, y0 + 24 + 32 * Z], fill=(90, 110, 130))
            if c is not None:
                sh.alpha_composite(c, (x0 + (32 * Z - c.width) // 2, y0 + 24 + (32 * Z - c.height) // 2))
    p = os.path.join(HERE, 'Малой в шлеме v2, сравнение с игрой и v5 (18.12.2026 %s).png' % STAMP)
    sh.convert('RGB').save(p)
    return p


if __name__ == '__main__':
    print(sheet([make(v, e) for v, e in SET]))
