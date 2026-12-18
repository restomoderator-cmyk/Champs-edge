# -*- coding: utf-8 -*-
"""Малой в шлеме, три четверти и профиль, в старом игровом разрешении (18.12.2026, решение владельца).
Холст 32x32: шлем, ухо и плечи из исходников художницы (art/designer-18dec/maloy-shlem, там игровой шлем увеличен
вдвое, здесь он в родном размере), лицо нарисовано заново точкой того же размера, что у шлема: тёмные глаза
с бликом, брови в цвет волос, рот чертой. В ролике голова ставится увеличенной вдвое (файлы x2 64x64) в тот же
слот, и точка лица совпадает с точкой шлема и Деда.
Оттенок эмоций как у художницы в ролике v1: «страх» и «удивление» это тревога и мягкое удивление (без синего
лба и капель), «подвёл» с одной слезинкой. Рук и пальцев нет.
Запуск: python3 make_maloy_shlem_staroe.py [ЧЧ-ММ]
Файлы: maloy_lico_<вид>_<эмоция>.png (32x32), x2/maloy_lico_<вид>_<эмоция>.png (64x64, для ролика)."""
import os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'designer-18dec', 'maloy-shlem')
STAMP = sys.argv[1] if len(sys.argv) > 1 else '00-00'
C = {'s': (232, 183, 150), 'd': (201, 138, 94), 'h': (76, 52, 38), 'H': (60, 28, 15), '#': (24, 20, 37),
     'W': (255, 255, 255), 'm': (138, 98, 71), 'r': (228, 59, 68), 'p': (233, 150, 132), 'b': (95, 205, 228)}
SKIN = {(205, 164, 137), (232, 183, 150), (201, 138, 94), (171, 119, 82), (236, 200, 176), (216, 155, 113),
        (23, 22, 34), (77, 42, 28), (255, 255, 255)}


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
        x0, x1 = (12, 24) if view == '34' else (18, 26)
        self.mask = set()
        for y in range(8, 21):
            for x in range(x0, x1 + 1):
                p = im.getpixel((x, y))
                if p[3] and p[:3] in SKIN:
                    self.mask.add((x, y))
        for (x, y) in self.mask:
            im.putpixel((x, y), C['s'] + (255,))
        self.hair(); self.nose()

    def put(self, x, y, c):
        if c not in '. ' and (x, y) in self.mask:
            self.im.putpixel((x, y), C[c] + (255,))

    def row(self, x, y, s):
        for i, c in enumerate(s):
            self.put(x + i, y, c)

    def rows(self, x, y, rr):
        for j, r in enumerate(rr):
            self.row(x, y + j, r)

    def hair(self):
        if self.view == '34':
            self.row(12, 8, 'H' * 14)
            self.row(12, 9, 'HH......HH..H')
            for y in range(10, 13):
                self.put(12, y, 'H')
            self.put(12, 13, 'd')
        else:
            self.row(18, 8, 'H' * 9)
            self.row(18, 9, 'HH....H')
            for y in range(10, 13):
                self.put(18, y, 'H')
            self.put(18, 13, 'd')

    def nose(self):
        if self.view == '34':
            self.row(21, 15, 'd'); self.row(20, 16, 'ddd')
        else:
            self.row(25, 16, 'd'); self.row(24, 17, 'dd')

    def eyes(self, near, far, y=12):
        """near: ближний глаз (3 точки, только три четверти), far: дальний или профильный (2 точки)."""
        if self.view == '34':
            self.rows(16, y, near); self.rows(22, y, far)
        else:
            self.rows(23, y, far)

    def brows(self, kind):
        v = self.view == '34'
        if kind == 'flat':          # спокойные
            (self.row(15, 10, 'hhhh'), self.row(22, 10, 'hhh')) if v else self.row(22, 10, 'hhhh')
        elif kind == 'low':         # собран: прямые, низко
            (self.row(15, 11, 'hhhhh'), self.row(22, 11, 'hhh')) if v else self.row(22, 11, 'hhhh')
        elif kind == 'dom':         # домиком: внутренний конец выше
            if v:
                self.row(18, 9, 'hh'); self.row(15, 10, 'hhh'); self.row(22, 9, 'h'); self.row(23, 10, 'hh')
            else:
                self.row(24, 9, 'hh'); self.row(21, 10, 'hhh')
        elif kind == 'dom2':        # домиком круче (подвёл)
            if v:
                self.row(19, 9, 'h'); self.row(17, 10, 'hh'); self.row(15, 11, 'hh'); self.row(22, 9, 'h'); self.row(23, 10, 'h'); self.row(24, 11, 'h')
            else:
                self.row(25, 9, 'h'); self.row(23, 10, 'hh'); self.row(21, 11, 'hh')
        elif kind == 'up':          # вверх дугой
            if v:
                self.row(16, 9, 'hhh'); self.row(15, 10, 'h'); self.row(22, 9, 'hh'); self.row(24, 10, 'h')
            else:
                self.row(22, 9, 'hhh'); self.row(21, 10, 'h')
        elif kind == 'v':           # к носу вниз (решимость)
            if v:
                self.row(15, 10, 'hh'); self.row(17, 11, 'hhh'); self.row(23, 10, 'hh'); self.row(22, 11, 'h')
            else:
                self.row(21, 10, 'hh'); self.row(23, 11, 'hhh')
        elif kind == 'sly':         # хитрость: дальняя бровь вверх, ближняя низко
            self.row(15, 11, 'hhhhh'); self.row(22, 9, 'hhh')

    def mouth(self, rr, y=19, x=None):
        self.rows((17 if self.view == '34' else 21) if x is None else x, y, rr)

    def save(self, emo):
        self.im.save(os.path.join(HERE, 'maloy_lico_%s_%s.png' % (self.view, emo)))
        os.makedirs(os.path.join(HERE, 'x2'), exist_ok=True)
        self.im.resize((64, 64), Image.NEAREST).save(os.path.join(HERE, 'x2', 'maloy_lico_%s_%s.png' % (self.view, emo)))
        return self.im


E_NORM = (['##W', '###'], ['#W', '##'])
E_MORG = (['...', '###'], ['..', '##'])
E_WORRY = (['W##', 'W##'], ['W#', 'W#'])                # тревога: глаза обычного размера, видны белки, взгляд чуть вбок
E_WIDE = (['###', 'W##', 'W##'], ['##', 'W#', 'W#'])    # мягкое удивление: чуть шире, под веком
E_SLY = (['ddd', 'W##'], ['dd', 'W#'])                  # прищур, взгляд вбок


def make(view, emo):
    h = Head(view)
    v = view == '34'
    if emo in ('norm', 'morg'):
        h.brows('flat'); h.eyes(*(E_NORM if emo == 'norm' else E_MORG))
        h.mouth(['.mmmmm.'] if v else ['..mmm'])
    elif emo == 'udivlenie':        # брови вверх, глаза чуть шире, рот маленьким «о»
        h.brows('up'); h.eyes(*E_WIDE, y=11)
        h.mouth(['..###..', '..#r#..', '..###..'], 18) if v else h.mouth(['..###', '..#r#', '..##.'], 18)
    elif emo == 'strah':            # тревога: брови домиком, рот волной
        h.brows('dom'); h.eyes(*E_WORRY)
        h.mouth(['.##..##', '#..##..']) if v else h.mouth(['.#.##', '..#..'])
    elif emo == 'podvel':           # подвёл: брови домиком, слезинка, уголки рта вниз
        h.brows('dom2'); h.eyes(*E_NORM)
        if v:
            h.rows(17, 14, ['b', 'b']); h.put(23, 14, 'b')
            h.mouth(['.#####.', '#.....#'])
        else:
            h.rows(23, 14, ['b', 'b'])
            h.mouth(['..###', '.#...'])
    elif emo == 'hitrost':          # хитрость: прищур, бровь вверх, усмешка набок
        h.brows('sly'); h.eyes(*E_SLY)
        h.mouth(['......#', '.....#.', '#####..'], 17)
    elif emo == 'sobran':           # собран: брови низко, рот чертой
        h.brows('low'); h.eyes(*E_NORM)
        h.mouth(['.#####.'])
    elif emo == 'reshimost':        # решимость: бровь к носу, рот сжат
        h.brows('v'); h.eyes(*E_NORM)
        h.mouth(['.#####.', '#......']) if v else h.mouth(['..###', '.#...'])
    elif emo == 'radost':           # радость: глаз дугой, улыбка с зубами, румянец
        h.brows('flat')
        h.eyes(['.#.', '#.#'], ['#.', '.#'])
        if v:
            h.rows(13, 15, ['pp', 'pp']); h.mouth(['#.....#', '.#WWW#.', '..###..'], 18)
        else:
            h.rows(20, 15, ['pp', 'pp']); h.mouth(['#....', '.#WWW', '..###'], 18)
    return h.save(emo)


SET = [('34', e) for e in ('norm', 'morg', 'udivlenie', 'strah', 'podvel', 'hitrost', 'sobran')] + \
      [('profil', e) for e in ('norm', 'morg', 'reshimost', 'strah', 'podvel', 'radost')]
RU = {'norm': 'спокоен', 'morg': 'моргание', 'udivlenie': 'удивление', 'strah': 'тревога', 'podvel': 'подвёл',
      'hitrost': 'хитрость', 'sobran': 'собран', 'reshimost': 'решимость', 'radost': 'радость'}


def sheet(ims):
    Z = 10
    cw, ch = 2 * 32 * Z + 90, 32 * Z + 30
    cols = 3
    rows = (len(SET) + cols - 1) // cols
    sh = Image.new('RGBA', (cw * cols + 20, ch * rows + 50), (58, 68, 102, 255))
    d = ImageDraw.Draw(sh)
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
    d.text((12, 10), 'Малой в шлеме, старое игровое разрешение 32x32 (18.12.2026 %s). Слева художница (v1), справа новая, рядом размер в ролике' % STAMP, font=f, fill=(255, 255, 255))
    for i, (view, emo) in enumerate(SET):
        x0 = 10 + (i % cols) * cw; y0 = 44 + (i // cols) * ch
        d.rectangle([x0, y0 + 24, x0 + cw - 10, y0 + 24 + 32 * Z], fill=(90, 110, 130))
        d.text((x0 + 4, y0), '%s, %s' % ('три четверти' if view == '34' else 'профиль', RU[emo]), font=f, fill=(254, 231, 97))
        a = Image.open(os.path.join(SRC, 'maloy_lico_%s_%s.png' % (view, emo))).convert('RGBA')
        sh.alpha_composite(a.resize((32 * Z, 32 * Z), Image.NEAREST), (x0, y0 + 24))
        sh.alpha_composite(ims[i].resize((32 * Z, 32 * Z), Image.NEAREST), (x0 + 32 * Z, y0 + 24))
        sh.alpha_composite(ims[i].resize((64, 64), Image.NEAREST), (x0 + 64 * Z + 8, y0 + 120))
    sh.save(os.path.join(HERE, 'Малой в шлеме, старое разрешение 32x32 (18.12.2026 %s).png' % STAMP))


if __name__ == '__main__':
    sheet([make(v, e) for v, e in SET])
