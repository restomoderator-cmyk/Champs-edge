"""Кадры роликов «Трюки от Деда» / «Байки Деда»: шрифты, палитра, фоны, герои, плашки, субтитры.

Восстановлено 15.12.2026 по вышедшему трюку 2 («2 шага уверенности»): размеры и цвета сняты с его кадров.
Кадр 1080x1920. Сцена рисуется пикселем 6 точек (логическая сетка 180x320), надписи поверх в полном размере.
Героев брать только из спрайтов художницы (season-app/assets, season-app/art). Чужие спрайты не перекрашивать.
"""
import os, math, random
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.normpath(os.path.join(HERE, '..', '..'))          # season-app
ROOT = os.path.normpath(os.path.join(APP, '..'))                  # корень репозитория
FONTS = os.path.join(ROOT, 'fonts')
ASSETS = os.path.join(APP, 'assets')
ART = os.path.join(APP, 'art')

W, H = 1080, 1920
PX = 6                      # размер пикселя сцены
SX0, SX1 = 65, 929          # безопасное поле по ширине: 6-86%
ZC = (SX0 + SX1) // 2       # центр безопасного поля (x = 497)
SY0, SY1 = 230, 1382        # безопасное поле по высоте: 12-72%


def hx(s, a=None):
    s = s.lstrip('#')
    c = tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
    return c + (a,) if a is not None else c


# Палитра (снята с кадров трюка 2)
BG = (23, 20, 37)           # тёмный фон шапки и окна реплики
BORDER = (58, 38, 50)       # рамка кадра 12 px
SEP = (58, 37, 49)          # полоса между шапкой и сценой
INK = (15, 19, 34)          # почти чёрный
CREAM = (244, 244, 224)     # светлый текст (заголовок, сказанные слова)
TAN = (232, 211, 170)       # текст плашки
TAGTXT = (233, 211, 193)    # текст бирки
TAGBG = (60, 37, 48)        # подложка бирки
PLATE = (37, 42, 68)        # подложка плашки и квадратов
PLATE_DIM = (30, 33, 54)
GRAY = (81, 78, 95)         # ещё не сказанные слова
RED = hx('#e43b44')
YELLOW = (246, 232, 92)     # бирка «ДЕД», адрес, финальная фраза
NOTE = (225, 210, 165)      # маленькая строка под финальной фразой
GREEN = (60, 136, 72)
FRAME = (228, 207, 155)     # рамка окна реплики
WHITE = (255, 248, 230)
BLACK = (0, 0, 0)
ICE = (204, 215, 228)

# ---------------------------------------------------------------- шрифты
# Шрифты репозитория (fontsource) разбиты на кириллицу и латиницу: для каждой буквы берётся свой файл.
FONT_FILES = {
    'ps': ('press-start-2p-cyrillic-400-normal.woff2', 'press-start-2p-latin-400-normal.woff2'),
    'hj': ('handjet-cyrillic-500-normal.woff2', 'handjet-latin-500-normal.woff2'),
}


def _is_cyr(ch):
    o = ord(ch)
    return 0x0400 <= o <= 0x04FF or o == 0x2116 or o == 0x0301


@lru_cache(maxsize=256)
def font(name, size, cyr):
    f = FONT_FILES[name][0 if cyr else 1]
    return ImageFont.truetype(os.path.join(FONTS, f), size)


def _runs(s):
    """Разбить строку на куски одного шрифта (кириллица / остальное)."""
    out = []
    for ch in s:
        c = _is_cyr(ch)
        if out and out[-1][0] == c:
            out[-1][1] += ch
        else:
            out.append([c, ch])
    return out


def twidth(name, size, s):
    return sum(font(name, size, c).getlength(t) for c, t in _runs(s))


def text(d, name, size, x, y, s, col, anchor='l', shadow=None):
    """Текст по верхнему краю y. anchor: l, c, r. shadow: (цвет, сдвиг) рисуется вправо-вниз."""
    w = twidth(name, size, s)
    if anchor == 'c':
        x = x - w / 2
    elif anchor == 'r':
        x = x - w
    x = int(round(x))
    if shadow:
        sc, so = shadow
        _draw(d, name, size, x + so, y + so, s, sc)
    _draw(d, name, size, x, y, s, col)
    return w


def _draw(d, name, size, x, y, s, col):
    cx = x
    for c, t in _runs(s):
        f = font(name, size, c)
        d.text((cx, y), t, font=f, fill=col)
        cx += f.getlength(t)


def wrap(name, size, s, maxw):
    words = s.split()
    lines, cur = [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if cur and twidth(name, size, t) > maxw:
            lines.append(cur)
            cur = w
        else:
            cur = t
    if cur:
        lines.append(cur)
    return lines


# ---------------------------------------------------------------- спрайты
SEARCH = [ASSETS, os.path.join(ART, 'designer-block2'), os.path.join(ART, 'designer-15dec', 'sit'),
          os.path.join(ART, 'designer-15dec', 'profile')]


@lru_cache(maxsize=256)
def sprite(name):
    """Спрайт художницы по имени файла (без .png) или по пути от season-app."""
    cands = [os.path.join(APP, name)] if ('/' in name) else [os.path.join(p, name + '.png') for p in SEARCH]
    for p in cands:
        if os.path.exists(p):
            return Image.open(p).convert('RGBA')
    raise FileNotFoundError('нет спрайта ' + name)


def face_off(who, pose):
    """Где у позы начинается лицо (строка спрайта), как artOff в scenes-next.js."""
    if who == 'hero':
        return 15 if pose == 'stand' else 10 if pose.startswith('stand_kit') else 9
    return {'anna': 6, 'hero2': 4, 'father': 2}.get(who, 0)


def figure(who, pose, face=None, mouth_open=False):
    """Фигура 40x84: поза + лицо с эмоцией (рот открыт или закрыт)."""
    base = sprite('ch_%s_%s' % (who, pose)).copy()
    if face:
        try:
            f = sprite('fc_%s_%s_%s' % (who, face, 'o' if mouth_open else 'c'))
            base.alpha_composite(f, (0, face_off(who, pose)))
        except FileNotFoundError:
            pass
    if pose == 'slump':
        try:
            base.alpha_composite(sprite('ch_%s_slump_top' % who), (0, 0))
        except FileNotFoundError:
            pass
    return base


def skater(team=(43, 228, 240), dark=(20, 140, 160), helmet=(232, 214, 170), stripe=(255, 245, 210)):
    """Условный игрок (партнёр или соперник) без лица и эмблемы, рисуется кодом в размере 40x84,
    как в трюке 2. Это не герой: героев брать только у художницы."""
    im = Image.new('RGBA', (40, 84), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    skin = (205, 150, 100)
    d.rectangle([10, 14, 30, 34], fill=helmet)              # шлем
    d.rectangle([10, 22, 30, 23], fill=dark)
    d.rectangle([12, 26, 28, 38], fill=skin)                # лицо
    d.rectangle([15, 30, 17, 30], fill=(60, 30, 20)); d.rectangle([23, 30, 25, 30], fill=(60, 30, 20))
    d.rectangle([17, 35, 23, 35], fill=(150, 90, 60))
    d.rectangle([4, 38, 36, 62], fill=team)                 # свитер
    d.rectangle([33, 40, 36, 62], fill=dark)
    d.rectangle([4, 49, 36, 50], fill=stripe)
    d.rectangle([4, 59, 36, 59], fill=stripe)
    d.rectangle([4, 62, 12, 66], fill=(40, 36, 50)); d.rectangle([28, 62, 36, 66], fill=(40, 36, 50))  # краги
    d.rectangle([10, 62, 30, 72], fill=(30, 32, 52))        # шорты
    d.rectangle([12, 72, 18, 78], fill=(30, 32, 52)); d.rectangle([22, 72, 28, 78], fill=(30, 32, 52))
    d.rectangle([12, 74, 18, 75], fill=team); d.rectangle([22, 74, 28, 75], fill=team)
    d.rectangle([10, 79, 19, 83], fill=(22, 18, 30)); d.rectangle([21, 79, 30, 83], fill=(22, 18, 30))
    d.rectangle([12, 81, 13, 81], fill=(230, 230, 240)); d.rectangle([24, 81, 25, 81], fill=(230, 230, 240))
    return im


EXTRAS = {
    'partner': lambda: skater(),
    'opponent': lambda: skater(team=(92, 52, 92), dark=(64, 36, 64), helmet=(52, 44, 56), stripe=(222, 200, 150)),
}

# ---------------------------------------------------------------- фоны сцены (полный размер, кэш)
SCENE_TOP = 576


@lru_cache(maxsize=8)
def crowd_strip(mood='calm'):
    """Трибуны художницы (crowd_calm / crowd_cheer), приглушённые: они фон, а не событие."""
    c = Image.open(os.path.join(ART, 'designer-15dec', 'ice', 'crowd', 'crowd_%s.png' % mood)).convert('RGB')
    c = c.resize((c.width * 3, c.height * 3), Image.NEAREST)
    navy = Image.new('RGB', c.size, (28, 25, 52))
    c = Image.blend(navy, c, 0.24)
    return c


def _crowd(img, y0=SCENE_TOP, mood='calm'):
    c = crowd_strip(mood)
    for x in range(0, W, c.width):
        img.paste(c, (x, y0))


def _boards(img, d, y=750, glass=True):
    d.rectangle([0, y, W, y + 12], fill=(82, 94, 127))
    cols = [(110, 71, 80), (54, 112, 118), (140, 120, 70), (110, 71, 80), (54, 112, 118)]
    x = 36
    i = 0
    while x < W:
        d.rectangle([x, y + 12, x + 96, y + 30], fill=cols[i % len(cols)])
        x += 144
        i += 1
    d.rectangle([0, y + 42, W, y + 48], fill=(138, 109, 74))


@lru_cache(maxsize=16)
def background(scene, dim=1.0, crowd='calm'):
    img = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(img)
    if scene == 'bench':
        _crowd(img, mood=crowd)
        d.rectangle([0, 750, W, 798], fill=(90, 106, 135))
        _boards(img, d)
        d.rectangle([0, 798, W, 894], fill=(180, 193, 212))          # лёд за бортом
        for k in range(6):
            yy = 812 + k * 14
            d.rectangle([60 + k * 130, yy, 120 + k * 130, yy + 2], fill=(162, 177, 195))
        d.rectangle([0, 894, W, 900], fill=(62, 74, 96))
        d.rectangle([0, 900, W, 1008], fill=(47, 53, 85))            # борт со стороны скамейки
        d.rectangle([36, 954, 966, 978], fill=(122, 82, 46))          # скамейка
        d.rectangle([36, 978, 966, 984], fill=(96, 66, 49))
        for x in (84, 900):
            d.rectangle([x, 984, x + 30, 1020], fill=(80, 55, 40))
        for x in (36, 990):                                            # бутылки на борту
            d.rectangle([x, 846, x + 12, 882], fill=(60, 150, 160)); d.rectangle([x + 3, 836, x + 9, 846], fill=(230, 220, 190))
        d.rectangle([0, 1008, W, H], fill=(33, 29, 49))               # пол
        for k in range(10):
            yy = 1030 + k * 90
            d.rectangle([0, yy, W, yy + 3], fill=(38, 34, 56))
        # ящик с бутылками и коньки внизу: нижняя треть не пустует
        d.rectangle([120, 1572, 378, 1674], fill=(54, 51, 66)); d.rectangle([120, 1572, 378, 1584], fill=(90, 103, 129))
        for k in range(4):
            x = 144 + k * 54
            d.rectangle([x, 1546, x + 18, 1572], fill=(60, 150, 160)); d.rectangle([x + 6, 1534, x + 12, 1546], fill=(230, 220, 190))
        d.rectangle([462, 1700, 900, 1706], fill=(134, 91, 83)); d.rectangle([462, 1736, 900, 1742], fill=(134, 91, 83))
        d.rectangle([420, 1692, 940, 1696], fill=(52, 60, 90)); d.rectangle([900, 1720, 940, 1730], fill=(52, 60, 90))
    elif scene in ('ice', 'ice_blue'):
        _crowd(img, mood=crowd)
        d.rectangle([0, 750, W, 798], fill=(90, 106, 135))
        _boards(img, d)
        d.rectangle([0, 798, W, 1830], fill=ICE)
        rnd = random.Random(7)
        for k in range(40):                                            # царапины на льду
            x = rnd.randrange(0, W - 120); yy = rnd.randrange(820, 1800) // 6 * 6
            d.rectangle([x, yy, x + rnd.randrange(36, 120), yy + 2], fill=(192, 204, 220))
        # круг вбрасывания
        cx, cy, rx, ry = 362, 1596, 300, 150
        for a in range(0, 360, 2):
            px = int(cx + rx * math.cos(math.radians(a))) // 6 * 6
            py = int(cy + ry * math.sin(math.radians(a))) // 6 * 6
            d.rectangle([px, py, px + 5, py + 5], fill=(214, 168, 178))
        d.rectangle([348, 1584, 372, 1608], fill=(214, 150, 160))
        if scene == 'ice_blue':
            d.rectangle([768, 798, 786, 1830], fill=(168, 189, 224))
        d.rectangle([0, 1824, W, 1830], fill=(170, 150, 90))
        d.rectangle([0, 1830, W, H], fill=(171, 183, 205))
    else:
        raise ValueError('неизвестная сцена ' + scene)
    if dim != 1.0:
        img = Image.eval(img, lambda v: int(v * dim))
    return img


# ---------------------------------------------------------------- шапка: бирка, заголовок, плашка, квадраты
TAG_Y = 232


def draw_tag(d, label, blink_on=True, x=66, y=TAG_Y):
    w = twidth('ps', 24, label)
    d.rectangle([x, y, x + 66 + w + 26, y + 56], fill=TAGBG)
    if blink_on:
        d.rectangle([x + 22, y + 16, x + 46, y + 40], fill=RED)
    text(d, 'ps', 24, x + 66, y + 16, label, TAGTXT)


TITLE_SIZES = (64, 56, 48, 40, 32)


def balanced(name, size, s, maxw):
    """Перенос заголовка: одна строка, если влезает, иначе две строки примерно равной длины."""
    if twidth(name, size, s) <= maxw:
        return [s]
    w = s.split()
    best = None
    for k in range(1, len(w)):
        a, b = ' '.join(w[:k]), ' '.join(w[k:])
        m = max(twidth(name, size, a), twidth(name, size, b))
        if best is None or m < best[0]:
            best = (m, [a, b])
    return best[1] if best else [s]


def fit_title(s, maxw=SX1 - SX0, maxlines=2):
    if ' / ' in s:                      # строки заданы вручную: «А / Б / В»
        ls = s.split(' / ')
        for sz in TITLE_SIZES:
            if all(twidth('ps', sz, l) <= maxw for l in ls):
                return sz, ls
        return TITLE_SIZES[-1], ls
    for sz in TITLE_SIZES:
        ls = balanced('ps', sz, s, maxw)
        if len(ls) <= maxlines and all(twidth('ps', sz, l) <= maxw for l in ls):
            return sz, ls
    return TITLE_SIZES[-1], wrap('ps', TITLE_SIZES[-1], s, maxw)


def title_h(s):
    sz, ls = fit_title(s)
    return len(ls) * (sz + 16) + 16


def draw_title(d, s, y):
    sz, ls = fit_title(s)
    lh = sz + 16
    for i, l in enumerate(ls):
        text(d, 'ps', sz, ZC, y + i * lh, l, CREAM, 'c', (BLACK, 8 if sz >= 48 else 6))
    return y + len(ls) * lh + 16


def draw_plate(d, s, y, size=40):
    """Плашка: тёмная подложка, одно слово в *звёздочках* красное."""
    parts = []
    for i, p in enumerate(s.split('*')):
        if p:
            parts.append((p, RED if i % 2 else TAN))
    plain = ''.join(p for p, _ in parts)
    w = twidth('ps', size, plain)
    x0 = int(ZC - w / 2) - 32
    x1 = int(ZC + w / 2) + 32
    d.rectangle([x0 + 8, y + 8, x1 + 8, y + 81 + 8], fill=BLACK)
    d.rectangle([x0, y, x1, y + 81], fill=PLATE)
    x = x0 + 32
    for p, c in parts:
        text(d, 'ps', size, x, y + 21, p, c)
        x += twidth('ps', size, p)
    return y + 81 + 20


def _check(d, x, y, on):
    if on:
        d.rectangle([x, y, x + 90, y + 88], fill=GREEN)
        pts = [(x + 18, y + 44), (x + 36, y + 62), (x + 72, y + 26)]
        for k in range(len(pts) - 1):
            d.line([pts[k], pts[k + 1]], fill=WHITE, width=14)
    else:
        d.rectangle([x, y, x + 90, y + 88], fill=INK)
        d.rectangle([x + 6, y + 6, x + 84, y + 82], outline=(200, 196, 190), width=6)


def draw_checks(d, labels, state, y):
    """state: для каждого квадрата (focus, done). Два квадрата в ряд по ширине безопасного поля."""
    n = len(labels)
    gap = 23
    bw = (SX1 - SX0 - gap * (n - 1)) // n
    if n >= 3:
        return _checks_compact(d, labels, state, y, bw, gap)
    for i, lab in enumerate(labels):
        focus, done = state[i]
        x0 = SX0 + i * (bw + gap)
        x1 = x0 + bw
        active = focus or done
        d.rectangle([x0, y, x1, y + 144], fill=PLATE if active else PLATE_DIM)
        if focus:
            d.rectangle([x0, y, x1, y + 144], outline=YELLOW, width=8)
        _check(d, x0 + 27, y + 28, done)
        ls = wrap('ps', 32, lab, bw - 117 - 16)
        cx = (x0 + 117 + x1) / 2
        ty = y + 72 - len(ls) * 24 + 4
        for k, l in enumerate(ls):
            text(d, 'ps', 32, cx, ty + k * 48, l, CREAM if active else GRAY, 'c')
    return y + 144 + 16


def _checks_compact(d, labels, state, y, bw, gap):
    """Три и больше квадратов в ряд (трюк 3): маленькая галочка сверху, подпись в две строки под ней."""
    for i, lab in enumerate(labels):
        focus, done = state[i]
        x0 = SX0 + i * (bw + gap)
        x1 = x0 + bw
        active = focus or done
        d.rectangle([x0, y, x1, y + 144], fill=PLATE if active else PLATE_DIM)
        if focus:
            d.rectangle([x0, y, x1, y + 144], outline=YELLOW, width=8)
        cx = (x0 + x1) // 2
        bx, by, s = cx - 24, y + 14, 48
        if done:
            d.rectangle([bx, by, bx + s, by + s], fill=GREEN)
            d.line([(bx + 10, by + 24), (bx + 20, by + 34), (bx + 38, by + 14)], fill=WHITE, width=8)
        else:
            d.rectangle([bx, by, bx + s, by + s], outline=(200, 196, 190), width=5)
        ls = wrap('ps', 24, lab, bw - 24)[:2]
        ty = y + 76 if len(ls) == 2 else y + 92
        for k, l in enumerate(ls):
            text(d, 'ps', 24, cx, ty + k * 32, l, CREAM if active else GRAY, 'c')
    return y + 144 + 16


# ---------------------------------------------------------------- окно реплики
BOX = (66, 1172, 922, 1375)


def draw_subtitle(d, speaker, words, nspoken, final=False, note=None, handle=None):
    """words: слова строки субтитра; nspoken: сколько уже сказано (остальные серые)."""
    x0, y0, x1, y1 = BOX
    d.rectangle([x0 + 8, y0 + 8, x1 + 8, y1 + 8], fill=BLACK)
    d.rectangle([x0, y0, x1, y1], fill=FRAME)
    d.rectangle([x0 + 8, y0 + 8, x1 - 8, y1 - 8], fill=BG)
    lw = twidth('ps', 24, speaker)
    d.rectangle([x0, y0 - 50, x0 + lw + 52, y0], fill=YELLOW)
    text(d, 'ps', 24, x0 + 26, y0 - 36, speaker, (41, 22, 0))
    if handle:
        hw = twidth('ps', 24, handle)
        d.rectangle([x1 - hw - 48, y0 - 48, x1, y0], fill=INK)
        text(d, 'ps', 24, x1 - 24, y0 - 34, handle, YELLOW, 'r')
    if not words:
        return
    size, lh = 72, 78
    maxw = x1 - x0 - 80
    lines, cur, cw = [], [], 0
    sp = twidth('hj', size, ' ')
    for i, w in enumerate(words):
        ww = twidth('hj', size, w)
        if cur and cw + sp + ww > maxw:
            lines.append(cur); cur, cw = [], 0
        cur.append(i); cw += (sp if cw else 0) + ww
    if cur:
        lines.append(cur)
    lines = lines[:2]
    nh = len(lines) * lh + (50 if note else 0)
    ty = (y0 + y1) // 2 - nh // 2 - 8
    on = YELLOW if final else CREAM
    for li, ln in enumerate(lines):
        x = x0 + 50
        for i in ln:
            text(d, 'hj', size, x, ty + li * lh, words[i], on if i < nspoken else GRAY)
            x += twidth('hj', size, words[i]) + sp
    if note:
        text(d, 'hj', 48, x0 + 50, ty + len(lines) * lh + 2, note, NOTE)


# ---------------------------------------------------------------- мелочи сцены
def sparkle(d, x, y, s=6, col=YELLOW):
    """Искра «+» из четырёх пикселей с пустым центром."""
    d.rectangle([x - s // 2, y - 2 * s, x + s // 2, y - s], fill=col)
    d.rectangle([x - s // 2, y + s, x + s // 2, y + 2 * s], fill=col)
    d.rectangle([x - 2 * s, y - s // 2, x - s, y + s // 2], fill=col)
    d.rectangle([x + s, y - s // 2, x + 2 * s, y + s // 2], fill=col)


def stick(d, x, y, kind='diag'):
    """Клюшка: diag (в руке, крюк на льду справа), up (стоит вертикально)."""
    shaft = (176, 104, 70)
    if kind == 'up':
        d.rectangle([x, y, x + 9, y + 330], fill=shaft)
        d.rectangle([x - 18, y + 330, x + 9, y + 340], fill=(230, 230, 240))
    else:
        for k in range(14):
            d.rectangle([x + k * 9, y + k * 12, x + k * 9 + 8, y + k * 12 + 8], fill=shaft if k < 12 else (30, 28, 40))
        d.rectangle([x + 108, y + 160, x + 150, y + 168], fill=(30, 28, 40))
        d.rectangle([x + 120, y + 160, x + 132, y + 168], fill=(230, 230, 240))


def puck(d, x, y, trail=0):
    if trail:
        for k in range(1, 4):
            d.rectangle([x - trail * k - 24, y + 6, x - trail * k, y + 8], fill=(150, 150, 170))
    d.rectangle([x, y, x + 24, y + 12], fill=(20, 18, 26))


def crt_off(img, k):
    """Выключение кинескопа (как «кассета доиграла»): k от 0 до 1."""
    out = Image.new('RGB', (W, H), BLACK)
    if k < 0.6:
        h = max(6, int(H * (1 - k / 0.6) ** 1.6))
        sm = img.resize((W, h), Image.BILINEAR)
        out.paste(sm, (0, (H - h) // 2))
    elif k < 1:
        w = max(8, int(W * (1 - (k - 0.6) / 0.4) ** 1.3))
        d = ImageDraw.Draw(out)
        d.rectangle([(W - w) // 2, H // 2 - 3, (W + w) // 2, H // 2 + 3], fill=(240, 240, 250))
    return out


# ---------------------------------------------------------------- эффекты трюка 3 (рисуются кодом, не герои)
def board_front(d, x0, x1, top, bottom=None):
    """Борт перед фигурой (Дед за бортом): поручень, рекламные плашки, низ."""
    bottom = bottom if bottom is not None else top + 220
    d.rectangle([x0, top, x1, top + 18], fill=(196, 206, 222))
    d.rectangle([x0, top + 18, x1, top + 24], fill=(82, 94, 127))
    d.rectangle([x0, top + 24, x1, bottom], fill=(47, 53, 85))
    cols = [(110, 71, 80), (54, 112, 118), (140, 120, 70)]
    x, i = x0 + 24, 0
    while x + 90 < x1:
        d.rectangle([x, top + 54, x + 90, top + 78], fill=cols[i % 3])
        x += 132; i += 1
    d.rectangle([x0, top + 24, x0 + 5, bottom], fill=(62, 74, 96))
    d.rectangle([x1 - 5, top + 24, x1, bottom], fill=(62, 74, 96))


def red_glow(img, k, y0=798, y1=1172, side='left'):
    """Красный отсвет фонаря на льду: полосы, сильнее у края, где ворота (ворот в кадре нет)."""
    lay = Image.new('RGB', (W, y1 - y0), (228, 40, 52))
    mask = Image.new('L', (W, y1 - y0), 0)
    md = ImageDraw.Draw(mask)
    for j in range(18):
        x = j * 60
        a = int(k * 150 * (1 - j / 18.0) ** 1.4) if side == 'left' else int(k * 150 * (j / 18.0) ** 1.4)
        md.rectangle([x, 0, x + 59, y1 - y0], fill=a)
    crop = img.crop((0, y0, W, y1))
    crop.paste(lay, (0, 0), mask)
    img.paste(crop, (0, y0))


def dashed(d, a, b, col=YELLOW, dash=24, gapl=18, w=6):
    (x0, y0), (x1, y1) = a, b
    L = math.hypot(x1 - x0, y1 - y0)
    if L < 1:
        return
    ux, uy = (x1 - x0) / L, (y1 - y0) / L
    t = 0.0
    while t < L:
        e = min(L, t + dash)
        d.line([(x0 + ux * t, y0 + uy * t), (x0 + ux * e, y0 + uy * e)], fill=col, width=w)
        t += dash + gapl


def arrow(d, a, b, col=YELLOW, w=8):
    dashed(d, a, b, col, 30, 20, w)
    (x0, y0), (x1, y1) = a, b
    L = math.hypot(x1 - x0, y1 - y0) or 1
    ux, uy = (x1 - x0) / L, (y1 - y0) / L
    px, py = -uy, ux
    h = 42
    d.polygon([(x1 + ux * 12, y1 + uy * 12), (x1 - ux * h + px * h * 0.6, y1 - uy * h + py * h * 0.6),
               (x1 - ux * h - px * h * 0.6, y1 - uy * h - py * h * 0.6)], fill=col)


def crack(d, x, y, k, length=300):
    """Трещинка по льду: k от 0 до 1 растёт, от 1 до 2 затягивается."""
    rnd = random.Random(3)
    pts = [(x, y)]
    for j in range(12):
        px, py = pts[-1]
        pts.append((px + length / 12.0, py + rnd.choice((-12, -6, 0, 6, 12))))
    if k <= 1:
        n = int(12 * k)
        seg = pts[:n + 1]
    else:
        n = int(12 * (2 - k))
        seg = pts[12 - n:] if n > 0 else []
    for j in range(len(seg) - 1):
        d.line([seg[j], seg[j + 1]], fill=(80, 100, 130), width=6)
        d.line([(seg[j][0], seg[j][1] + 6), (seg[j + 1][0], seg[j + 1][1] + 6)], fill=(240, 246, 252), width=3)


def bubble(d, x, y, label, tail_to, size=48):
    """Пузырь крика: белая подложка, чёрный контур, хвостик к голове, буквы Press Start."""
    w = twidth('ps', size, label) + 60
    h = size + 48
    x0, y0 = int(x - w / 2), int(y)
    d.rectangle([x0 + 8, y0 + 8, x0 + w + 8, y0 + h + 8], fill=BLACK)
    d.rectangle([x0, y0, x0 + w, y0 + h], fill=INK)
    d.rectangle([x0 + 6, y0 + 6, x0 + w - 6, y0 + h - 6], fill=WHITE)
    tx, ty = tail_to
    d.polygon([(x0 + w // 2 - 30, y0 + h - 6), (x0 + w // 2 + 6, y0 + h - 6), (tx, ty)], fill=WHITE, outline=INK)
    d.rectangle([x0 + w // 2 - 28, y0 + h - 8, x0 + w // 2 + 4, y0 + h - 4], fill=WHITE)
    text(d, 'ps', size, x0 + w / 2, y0 + 26, label, RED, 'c')


def shout_lines(d, x, y, col=YELLOW):
    """Звуковые чёрточки у рта (рот в профиль не меняется: открытого рта у художницы нет)."""
    for dy, ln in ((-30, 36), (0, 48), (30, 36)):
        d.rectangle([x, y + dy, x + ln, y + dy + 6], fill=col)


def outline_flash(d, box, on=True, col=YELLOW, w=6):
    if on:
        x0, y0, x1, y1 = box
        d.rectangle([x0 - w * 2, y0 - w * 2, x1 + w * 2, y1 + w * 2], outline=col, width=w)


def chips(d, x, y, k, n=10):
    """Ледяные крошки разлетаются от точки: k от 0 до 1."""
    rnd = random.Random(11)
    for j in range(n):
        a = math.radians(rnd.uniform(200, 340))
        r = 30 + 160 * k * rnd.uniform(0.6, 1.0)
        px, py = x + r * math.cos(a), y + r * math.sin(a) + 120 * k * k
        s = 12 if j % 3 else 6
        d.rectangle([px, py, px + s, py + s], fill=(250, 252, 255) if j % 2 else (190, 210, 235))


def note_mark(d, x, y, s=6):
    """Значок в блокноте Деда: маленькая галочка тушью поверх страницы."""
    for j, (dx, dy) in enumerate(((0, 2), (1, 3), (2, 4), (3, 3), (4, 2), (5, 1), (6, 0))):
        d.rectangle([x + dx * s, y + dy * s, x + dx * s + s - 1, y + dy * s + s - 1], fill=INK)
