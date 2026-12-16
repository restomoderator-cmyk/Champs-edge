"""Режиссура трюка 3 «Ошибка: урок понял, дай шайбу» (версия Fable, 16.12.2026).

Сцены этого ролика поставлены кодом, а не собраны из общих ключей JSON: одна крупная картинка на одну мысль,
смена планов (общий / крупный), всё время действие. Подключается ключом описания "director": "sceny_oshibka".
Голос, звук, субтитры, рамка, щелчок картриджа и кинескоп остаются общими (build_tryuk.py).

Раскладка кадра 1080x1920:
  12-452    шапка: бирка рубрики (y 232) и ОДНА крупная надпись (цифра, плашка, шаги)
  460-1150  сцена: трибуны, дальний борт, лёд; герои 8-14 точек на пиксель спрайта
  1150-1920 ближний борт со стороны скамейки (на нём окно реплики Деда), бутылки, клюшки, пол
Герои только из рисунков художницы (assets/ch_*, fc_*, art/designer-15dec), без перекраски. Кодом рисуются
предметы и эффекты: ворота, фонарь, шайба, облачко мысли, пузырь крика, искры, борт.

Метки времени берутся из описания: "marks": {"имя": метка или {"ru": ..., "en": ...}}.
"""
import math, random
from functools import lru_cache
from PIL import Image, ImageDraw
import kadry as K

W, H = K.W, K.H
HEAD_B = 452            # низ шапки
TOP = 460               # верх сцены
LEDGE = 1150            # верх ближнего борта
FLOOR = 1108            # линия коньков на общем плане
PROF = 'art/designer-15dec/profile/ch_hero_profile_%s.png'
P_STAND, P_SQUAT, P_THROW = PROF % 'standi with a hockey stick', PROF % 'squat stance', PROF % 'makes a throw'
P_PUSH = [PROF % 'push with the left', PROF % 'push with the righ']
BARB = 'art/designer-15dec/players/partner barbell/ice_barbell_%s.png'
PUCK = (20, 18, 26)


def q(v, g=6):
    return int(v) // g * g


def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def ease_out(k):
    k = clamp(k)
    return 1 - (1 - k) ** 3


def smooth(k):
    k = clamp(k)
    return k * k * (3 - 2 * k)


def hop(dt, dur=0.28, amp=30):
    """Подскок: вверх и обратно за dur секунд."""
    if dt < 0 or dt > dur:
        return 0
    return -int(amp * math.sin(math.pi * dt / dur))


# ---------------------------------------------------------------- фоны
@lru_cache(maxsize=8)
def _crowd_tile(mood, scale, dim):
    c = Image.open(K.os.path.join(K.ART, 'designer-15dec', 'ice', 'crowd', 'crowd_%s.png' % mood)).convert('RGB')
    c = c.resize((c.width * scale, c.height * scale), Image.NEAREST)
    c = Image.blend(Image.new('RGB', c.size, (28, 25, 52)), c, 0.30)
    if dim != 1.0:
        c = Image.eval(c, lambda v: int(v * dim))
    return c


def crowd(img, mood, t, y0, hh, scale=3, cam=0.0, dim=1.0):
    """Живые трибуны художницы: столбики зрителей подпрыгивают (cheer), топчутся (boo), качаются (calm)."""
    c = _crowd_tile(mood, scale, dim)
    sw = 16 * scale
    off0 = int(cam) % c.width
    for x in range(-sw, W + sw, sw):
        wx = x + off0
        j = wx // sw
        if mood == 'cheer':
            off = 2 * scale if (int(t * 7) + j * 3) % 3 == 0 else (scale if (int(t * 7) + j) % 2 else 0)
        elif mood == 'boo':
            off = scale if (int(t * 4) + j * 2) % 4 == 0 else 0
        else:
            off = scale if math.sin(t * 2.4 + j * 0.9) > 0.55 else 0
        tx = wx % c.width
        piece = c.crop((tx, off, min(c.width, tx + sw), off + hh))
        img.paste(piece, (x - int(cam) % sw, y0))


def far_boards(d, y, cam=0.0, h=68, dim=1.0):
    def c(col):
        return tuple(int(v * dim) for v in col)
    d.rectangle([0, y, W, y + h], fill=c((90, 106, 135)))
    d.rectangle([0, y, W, y + 12], fill=c((82, 94, 127)))
    cols = [(110, 71, 80), (54, 112, 118), (140, 120, 70)]
    x = -int(cam) % 432 - 432
    i = 0
    while x < W:
        d.rectangle([x + 36, y + 20, x + 180, y + 44], fill=c(cols[i % 3]))
        x += 216
        i += 1
    d.rectangle([0, y + h - 14, W, y + h - 6], fill=c((170, 150, 90)))
    d.rectangle([0, y + h - 6, W, y + h], fill=c((138, 109, 74)))


_SCR = None


def ice(d, y0, y1, cam=0.0, dim=1.0, speed=0.0):
    """Лёд с царапинами; царапины едут вместе с камерой, при скорости вытягиваются в полосы."""
    global _SCR
    def c(col):
        return tuple(int(v * dim) for v in col)
    d.rectangle([0, y0, W, y1], fill=c(K.ICE))
    d.rectangle([0, y0, W, y0 + 10], fill=c((188, 200, 216)))
    if _SCR is None:
        rnd = random.Random(11)
        _SCR = [(rnd.randrange(0, 2160), rnd.random(), rnd.randrange(40, 130)) for _ in range(34)]
    for sx, ky, ln in _SCR:
        x = (sx - int(cam)) % 2160 - 540
        y = q(y0 + 24 + ky * (y1 - y0 - 40))
        ln2 = ln + int(speed * 0.12)
        d.rectangle([x, y, x + ln2, y + 3], fill=c((190, 202, 219)))


def lamp(img, x, y, t, on=True, big=1.0):
    """Красный фонарь за воротами: мигает, лучи вращаются."""
    d = ImageDraw.Draw(img)
    s = int(6 * big)
    d.rectangle([x - 3 * s, y, x + 3 * s, y + 2 * s], fill=(52, 48, 66))
    blink = on and int(t / 0.16) % 2 == 0
    col = (255, 70, 70) if blink else ((150, 34, 40) if on else (96, 40, 48))
    d.rectangle([x - 2 * s, y - 4 * s, x + 2 * s, y], fill=col)
    d.rectangle([x - s, y - 3 * s, x, y - 2 * s], fill=(255, 190, 180) if blink else col)
    if on:
        ph = int(t / 0.08) % 4
        for k in range(4):
            a = math.pi * (k / 2.0) + ph * math.pi / 8
            for r in (5, 7, 9):
                px, py = x + math.cos(a) * r * s, y - 2 * s + math.sin(a) * r * s * 0.8
                d.rectangle([q(px, s) - s // 2, q(py, s) - s // 2, q(px, s) + s // 2, q(py, s) + s // 2], fill=(255, 96, 90))


def red_wash(img, t, x_src, y0, y1, power=0.34):
    """Красный отсвет фонаря на фоне (до героев): ступеньками от источника, пульсирует."""
    k = power * (0.55 + 0.45 * (1 if int(t / 0.16) % 2 == 0 else 0.35))
    ov = Image.new('RGB', (W, y1 - y0), (228, 59, 68))
    m = Image.new('L', (W, 1), 0)
    px = m.load()
    for x in range(W):
        dd = abs(x - x_src) / 900.0
        px[x, 0] = int(255 * k * max(0.0, 1 - q(dd * 12, 1) / 12.0))
    m = m.resize((W, y1 - y0), Image.NEAREST)
    img.paste(ov, (0, y0), m)


def goal(img, x, y, w, h, shake=0, puck_in=True, dim=1.0):
    """Ворота (предмет, рисуются кодом): красная рама, сетка, шайба в сетке. (x, y) левый низ рамы."""
    d = ImageDraw.Draw(img)
    def c(col):
        return tuple(int(v * dim) for v in col)
    g = 6
    x += shake
    top = y - h
    d.rectangle([x + 3 * g, top - 3 * g, x + w - 3 * g, top], fill=c((206, 214, 226)))            # верх сетки
    d.rectangle([x, top, x + w, y], fill=c((222, 228, 238)))
    for gx in range(x + 2 * g, x + w, 4 * g):
        d.rectangle([gx + (shake // 2), top, gx + (shake // 2) + g - 2, y], fill=c((176, 188, 206)))
    for gy in range(top + 2 * g, y, 4 * g):
        d.rectangle([x, gy, x + w, gy + g - 2], fill=c((176, 188, 206)))
    red = c((214, 52, 60))
    d.rectangle([x - g, top - g, x + w + g, top + g], fill=red)
    d.rectangle([x - g, top - g, x + g, y], fill=red)
    d.rectangle([x + w - g, top - g, x + w + g, y], fill=red)
    d.rectangle([x - 2 * g, y, x + w + 2 * g, y + g], fill=c((176, 190, 208)))                      # тень на льду
    if puck_in:
        d.rectangle([x + w // 2 - 18, y - 16, x + w // 2 + 18, y - 2], fill=PUCK)


def near_board(img, dim=1.0):
    """Ближний борт со стороны скамейки: нижняя часть кадра. На нём висит окно реплики."""
    d = ImageDraw.Draw(img)
    def c(col):
        return tuple(int(v * dim) for v in col)
    d.rectangle([0, LEDGE, W, LEDGE + 20], fill=c((196, 206, 222)))
    d.rectangle([0, LEDGE + 20, W, LEDGE + 28], fill=c((82, 94, 127)))
    d.rectangle([0, LEDGE + 28, W, 1724], fill=c((47, 53, 85)))
    for x in (0, 360, 720, 1074):                                   # стыки щитов
        d.rectangle([x, LEDGE + 28, x + 5, 1724], fill=c((62, 74, 96)))
    for x, col in ((90, (110, 71, 80)), (438, (54, 112, 118)), (786, (140, 120, 70))):
        d.rectangle([x, 1424, x + 204, 1466], fill=c(col))
    d.rectangle([0, 1724, W, 1754], fill=c((170, 150, 90)))          # отбойная полоса
    d.rectangle([0, 1754, W, 1762], fill=c((138, 109, 74)))
    d.rectangle([0, 1762, W, H], fill=c((33, 29, 49)))               # пол скамейки
    for k in range(3):
        d.rectangle([0, 1790 + k * 44, W, 1793 + k * 44], fill=c((38, 34, 56)))
    # клюшки у борта и ящик с бутылками: нижняя треть не пустует
    for sx in (156, 222, 288):
        for k in range(22):
            d.rectangle([sx + k * 3, 1500 + k * 12, sx + k * 3 + 8, 1500 + k * 12 + 12], fill=c((176, 104, 70)))
        d.rectangle([sx + 60, 1756, sx + 120, 1768], fill=c((30, 28, 40)))
        d.rectangle([sx - 2, 1500, sx + 10, 1524], fill=c((230, 230, 240)))
    d.rectangle([560, 1640, 842, 1756], fill=c((54, 51, 66)))
    d.rectangle([560, 1640, 842, 1654], fill=c((90, 103, 129)))
    for k in range(4):
        x = 590 + k * 60
        d.rectangle([x, 1606, x + 24, 1640], fill=c((60, 150, 160)))
        d.rectangle([x + 6, 1592, x + 18, 1606], fill=c((230, 220, 190)))


def gate(img, x0, x1, top):
    """Калитка борта у скамейки (предмет): за ней стоит Дед, за ней же прячется Малой."""
    d = ImageDraw.Draw(img)
    d.rectangle([x0, top, x1, top + 22], fill=(196, 206, 222))
    d.rectangle([x0, top + 22, x1, top + 30], fill=(82, 94, 127))
    d.rectangle([x0, top + 30, x1, LEDGE], fill=(60, 68, 104))
    d.rectangle([x0, top + 30, x0 + 8, LEDGE], fill=(82, 94, 127)); d.rectangle([x1 - 8, top + 30, x1, LEDGE], fill=(38, 43, 70))
    d.rectangle([x0 + 44, top + 84, x1 - 44, top + 138], fill=(54, 112, 118))
    d.rectangle([x0, LEDGE - 26, x1, LEDGE - 14], fill=(170, 150, 90))


def ded_gate(img, S, t, f, cx, pose='note', face='norm', px=8, top=930, dy=0):
    """Дед за калиткой: говорит, покачивается."""
    bob = 0 if (f // 12) % 2 else px // 2
    put(img, K.figure('grandfather', pose, face, talk(S, t, f)), px, cx, 474 + bob + dy, anchor='top', crop_b=top + 4)
    gate(img, cx - 180, cx + 180, top)


def bg_wide(img, t, mood='calm', cam=0.0, dim=1.0, speed=0.0):
    d = ImageDraw.Draw(img)
    crowd(img, mood, t, TOP, 172, 3, cam * 0.5, dim)
    far_boards(d, TOP + 172, cam * 0.8, 68, dim)
    ice(d, TOP + 240, LEDGE, cam, dim, speed)


def bg_close(img, t, mood='calm', drift=0.0, dim=1.0):
    """Фон крупного плана: трибуны вдвое крупнее и темнее, борт, полоска льда."""
    d = ImageDraw.Draw(img)
    crowd(img, mood, t, TOP, 380, 6, drift, 0.72 * dim)
    def c(col):
        return tuple(int(v * dim) for v in col)
    d.rectangle([0, TOP + 380, W, TOP + 404], fill=c((82, 94, 127)))
    d.rectangle([0, TOP + 404, W, TOP + 540], fill=c((90, 106, 135)))
    x = -int(drift * 1.4) % 432 - 432
    i = 0
    cols = [(110, 71, 80), (54, 112, 118), (140, 120, 70)]
    while x < W:
        d.rectangle([x + 60, TOP + 426, x + 330, TOP + 478], fill=c(cols[i % 3]))
        x += 432
        i += 1
    d.rectangle([0, TOP + 520, W, TOP + 540], fill=c((170, 150, 90)))
    d.rectangle([0, TOP + 540, W, LEDGE], fill=c(K.ICE))


# ---------------------------------------------------------------- герои и предметы
def put(img, fig, px, cx, base, flip=False, anchor='feet', crop_b=LEDGE, sqx=1.0):
    """Спрайт художницы в размере px. anchor feet: base это линия подошв; top: base это верх рисунка.
    Всё ниже crop_b срезается (герой стоит за ближним бортом). Возвращает (x0, y0, x1, y1) рисунка."""
    if flip:
        fig = fig.transpose(Image.FLIP_LEFT_RIGHT)
    bb = fig.getbbox()
    fig = fig.crop(bb)
    w, h = fig.width * px, fig.height * px
    big = fig.resize((max(1, int(w * sqx)), h), Image.NEAREST)
    x0 = int(cx - big.width / 2)
    y0 = int(base - h) if anchor == 'feet' else int(base)
    if y0 + h > crop_b:
        big = big.crop((0, 0, big.width, max(1, crop_b - y0)))
    if y0 < TOP:                                # не залезать на шапку
        big = big.crop((0, TOP - y0, big.width, big.height))
        img.paste(big, (x0, TOP), big)
    else:
        img.paste(big, (x0, y0), big)
    return x0, y0, x0 + big.width, y0 + h


def shadow(d, cx, y, w):
    d.rectangle([cx - w // 2, y, cx + w // 2, y + 6], fill=(176, 190, 208))
    d.rectangle([cx - w // 2 + 18, y + 6, cx + w // 2 - 18, y + 12], fill=(176, 190, 208))


def puck(d, x, y, s=1.0):
    w, h = int(30 * s), int(14 * s)
    d.rectangle([x - w // 2, y - h, x + w // 2, y], fill=PUCK)
    d.rectangle([x - w // 2, y - h, x + w // 2, y - h + max(2, h // 4)], fill=(58, 54, 74))


def trail(d, x, y, dx, n=4, col=(236, 242, 250)):
    """Хвост за шайбой: полоски против движения."""
    sg = -1 if dx > 0 else 1
    for k in range(1, n + 1):
        d.rectangle([min(x + sg * k * 44, x + sg * (k * 44 + 30)), y - 10 + (k % 2) * 4,
                     max(x + sg * k * 44, x + sg * (k * 44 + 30)), y - 6 + (k % 2) * 4], fill=col)


def chips(d, x, y, dt, n=9, seed=3, spread=110, col=(255, 255, 255)):
    """Ледяная крошка: квадратики разлетаются вверх и падают за 0,45 с."""
    if dt < 0 or dt > 0.45:
        return
    k = dt / 0.45
    rnd = random.Random(seed)
    for j in range(n):
        a = rnd.uniform(-1.3, 1.3)
        v = rnd.uniform(0.5, 1.0)
        px = x + math.sin(a) * spread * v * k
        py = y - math.cos(a) * spread * 0.9 * v * k + 150 * k * k
        s = 12 if k < 0.5 else 6
        d.rectangle([q(px), q(py), q(px) + s, q(py) + s], fill=col if j % 3 else (170, 196, 230))


def ring(d, cx, cy, t, col=K.YELLOW, rx=96, ry=34):
    """Пульсирующее кольцо на льду (мишень для паса, шайба ждёт)."""
    k = (t % 0.7) / 0.7
    for a in range(0, 360, 10):
        r = 1 + 0.25 * k
        px, py = cx + rx * r * math.cos(math.radians(a)), cy + ry * r * math.sin(math.radians(a))
        if (a // 10 + int(t * 10)) % 2 == 0:
            d.rectangle([q(px), q(py), q(px) + 8, q(py) + 5], fill=col)


def speed_lines(d, t, y0, y1, n=7, seed=1):
    rnd = random.Random(seed)
    for j in range(n):
        y = q(y0 + (y1 - y0) * rnd.random())
        ln = rnd.randrange(120, 300)
        x = W - (int(t * 2600) + rnd.randrange(0, 1600)) % 1600
        d.rectangle([x, y, x + ln, y + 5], fill=(240, 246, 252))


def cloud(img, label, style, cx, cy, tail=None, s=1.0, jitter=0, size=40):
    base = K._cloud_base(label, style, size)
    d = ImageDraw.Draw(img)
    fill = (62, 56, 86) if style == 'dark' else (255, 250, 236)
    line = (16, 14, 26) if style == 'dark' else (16, 19, 34)
    if tail and s > 0.35:
        tx, ty = tail
        sx, sy = cx + (tx - cx) * 0.3, cy + base.height * s * 0.40
        for k, r in ((0.35, 18), (0.75, 10)):
            px, py = sx + (tx - sx) * k, sy + (ty - sy) * k
            rr = r * min(1.0, s)
            d.rectangle([q(px - rr - 6), q(py - rr - 6), q(px + rr + 6), q(py + rr + 6)], fill=line)
            d.rectangle([q(px - rr), q(py - rr), q(px + rr), q(py + rr)], fill=fill)
    K.paste_scaled(img, base, cx + jitter, cy, s)
    return base.width * s, base.height * s


def shout(img, label, cx, cy, tail, s):
    """Пузырь крика: белый с зубцами, слово красным."""
    size = 80
    tw = K.twidth('ps', size, label)
    w, h = int(tw + 110), size + 90
    L = Image.new('RGBA', (w + 40, h + 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(L)
    pts = []
    n = 14
    for k in range(n * 2):
        a = math.pi * k / n
        r = 1.0 if k % 2 == 0 else 0.84
        pts.append((L.width / 2 + math.cos(a) * (w / 2 + 16) * r, L.height / 2 + math.sin(a) * (h / 2 + 16) * r))
    d.polygon(pts, fill=(16, 19, 34))
    pts2 = [(L.width / 2 + (x - L.width / 2) * 0.9, L.height / 2 + (y - L.height / 2) * 0.86) for x, y in pts]
    d.polygon(pts2, fill=(255, 250, 236))
    K.text(d, 'ps', size, L.width / 2 + 4, L.height / 2 - size / 2 + 4, label, K.RED, 'c')
    dd = ImageDraw.Draw(img)
    if s > 0.5:
        tx, ty = tail
        dd.polygon([(cx - 60, cy + h * 0.25), (cx - 10, cy + h * 0.38), (tx, ty)], fill=(16, 19, 34))
        dd.polygon([(cx - 48, cy + h * 0.22), (cx - 18, cy + h * 0.30), (tx + 14, ty - 8)], fill=(255, 250, 236))
    K.paste_scaled(img, L, cx, cy, s, -6)


def sound_lines(d, x, y, dt):
    """Чёрточки звука у рта (крик)."""
    if dt < 0:
        return
    k = int(dt / 0.08) % 3
    for j, (ax, ay) in enumerate(((1, -0.9), (1.2, -0.35), (1.2, 0.2))):
        r0 = 30 + k * 12
        d.line([(x + ax * r0, y + ay * r0), (x + ax * (r0 + 46), y + ay * (r0 + 46))], fill=K.YELLOW, width=10)


def sparks(d, cx, cy, dt, r=150, n=6, dur=0.5):
    if dt < 0 or dt > dur:
        return
    k = dt / dur
    for j in range(n):
        a = 2 * math.pi * j / n + 0.4
        rr = r * (0.55 + 0.6 * k)
        K.sparkle(d, int(cx + math.cos(a) * rr), int(cy + math.sin(a) * rr * 0.7), 6, K.YELLOW if j % 2 else K.WHITE)


def flash(img, dt, dur=0.14, power=0.6, col=(255, 255, 255), y0=TOP, y1=LEDGE):
    if dt < 0 or dt >= dur:
        return
    k = power * (1 - dt / dur)
    reg = img.crop((0, y0, W, y1))
    img.paste(Image.blend(reg, Image.new('RGB', reg.size, col), k), (0, y0))


def stick_front(d, x, y, px):
    """Клюшка рядом с Малым на общем плане анфас (предмет): черенок по диагонали, крюк на льду."""
    shaft = (176, 104, 70)
    for k in range(16):
        d.rectangle([x + k * px, y - (16 - k) * 2 * px, x + k * px + px + 2, y - (15 - k) * 2 * px], fill=shaft)
    d.rectangle([x + 16 * px, y - px - 3, x + 22 * px, y], fill=(30, 28, 40))
    d.rectangle([x + 18 * px, y - px - 3, x + 20 * px, y], fill=(230, 230, 240))


# ---------------------------------------------------------------- шапка
def header(img, S, t, f):
    """Одна надпись за раз: цифра с заголовком, плашка с красным словом, шаги 1-2-3."""
    TX, T, lang = S['TX'], S['T'], S['lang']
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, HEAD_B], fill=K.BG)
    d.rectangle([0, HEAD_B, W, TOP], fill=K.SEP)
    final = t >= T['card']
    K.draw_tag(d, S['L']['tag_final'] if final else S['L']['tag'], blink_on=(f // 15) % 2 == 0)
    if t < T['answer'] or final:
        t0 = T['card'] if final else 0.0
        _head_num(img, TX['head'], t, t0, first=not final)
    elif t < T['three']:
        _head_plate(img, TX, t, T)
    else:
        _head_steps(img, TX, t, T)


def _head_num(img, hd, t, t0, first):
    ls = hd['lines']
    sz = 48
    nsz = 136
    nw = K.twidth('ps', nsz, hd['num'])
    lw = max(K.twidth('ps', sz, l) for l in ls)
    tot = nw + 34 + lw
    L = Image.new('RGBA', (int(tot) + 24, 160), (0, 0, 0, 0))
    d = ImageDraw.Draw(L)
    dt = t - t0
    beat = 0 if first and dt < 0.3 else (0.12 > ((dt - 0.3) % 1.1))
    n2 = nsz + (12 if (first and dt < 0.1) or beat else 0)       # цифра бьётся; на первых кадрах крупнее
    K.text(d, 'ps', n2, nw / 2, (150 - n2) // 2, hd['num'], K.YELLOW, 'c', (K.BLACK, 10))
    for i, l in enumerate(ls):
        K.text(d, 'ps', sz, nw + 34, 14 + i * 70, l, K.CREAM, 'l', (K.BLACK, 6))
    s = 1.0 if first else min(1.08, K.spring(dt, 10, 16))
    K.paste_scaled(img, L, K.ZC + 6, 372, s)


def _head_plate(img, TX, t, T):
    d = ImageDraw.Draw(img)
    s = min(1.06, K.spring(t - T['answer'], 11, 16))
    L = Image.new('RGBA', (W, 70), (0, 0, 0, 0))
    K.text(ImageDraw.Draw(L), 'ps', 48, W / 2, 6, TX['best'], K.CREAM, 'c', (K.BLACK, 6))
    K.paste_scaled(img, L, K.ZC, 326, s)
    dt = t - T['fix']
    if dt >= 0:                                 # красное слово встаёт ударом, как печать
        word = TX['fix']
        sz = 72
        while K.twidth('ps', sz, word) > 800:
            sz -= 8
        tw = K.twidth('ps', sz, word)
        L2 = Image.new('RGBA', (int(tw) + 80, sz + 44), (0, 0, 0, 0))
        d2 = ImageDraw.Draw(L2)
        d2.rectangle([8, 8, L2.width - 1, L2.height - 1], fill=K.BLACK)
        d2.rectangle([0, 0, L2.width - 9, L2.height - 9], fill=K.PLATE)
        d2.rectangle([0, 0, L2.width - 9, L2.height - 9], outline=K.RED, width=6)
        K.text(d2, 'ps', sz, (L2.width - 8) / 2, 20, word, K.RED if dt > 0.07 else K.WHITE, 'c')
        sc = 1.0 + 0.55 * max(0.0, 1 - dt / 0.12)
        sc = min(sc, 860.0 / L2.width)
        K.paste_scaled(img, L2, K.ZC, 402, sc)
        sparks(d, K.ZC, 402, dt, 330, 6, 0.4)


def _head_steps(img, TX, t, T):
    """Три квадрата с цифрами; загораются по счёту Деда. Рядом название текущего шага."""
    d = ImageDraw.Draw(img)
    lit_at = [T['s1'], T['s2'], T['s3']]
    labels = [TX['c1'], TX['c2'], TX['c3']]
    cur = -1
    for i, a in enumerate(lit_at):
        if t >= a:
            cur = i
    show_label = cur >= 0 and t < T['hid']
    k = smooth((t - T['s1']) / 0.25) if t < T['hid'] else 1 - smooth((t - T['hid']) / 0.25)
    sq, gap = 112, 22
    roww = 3 * sq + 2 * gap
    x_c = K.ZC - roww / 2                      # ряд по центру, пока нет подписи
    x_l = K.SX0 + 4
    x0 = x_c + (x_l - x_c) * k
    for i in range(3):
        lit = t >= lit_at[i]
        a = t - T['three'] - i * 0.14
        if a < 0:
            continue
        s = min(1.1, K.spring(a, 11, 18))
        if lit:
            s *= K.bump(t - lit_at[i], 0.3, 0.2)
        L = Image.new('RGBA', (sq + 12, sq + 12), (0, 0, 0, 0))
        dd = ImageDraw.Draw(L)
        dd.rectangle([10, 10, sq + 10, sq + 10], fill=K.BLACK)
        if lit:
            fl = t - lit_at[i] < 0.1
            dd.rectangle([0, 0, sq, sq], fill=K.WHITE if fl else K.YELLOW)
            K.text(dd, 'ps', 64, sq / 2 + 3, 26, str(i + 1), K.INK, 'c')
            if i == cur and show_label and int(t / 0.3) % 2 == 0:
                dd.rectangle([0, 0, sq, sq], outline=K.WHITE, width=6)
        else:
            dd.rectangle([0, 0, sq, sq], fill=K.PLATE)
            dd.rectangle([0, 0, sq, sq], outline=(98, 106, 140), width=6)
            K.text(dd, 'ps', 64, sq / 2 + 3, 26, str(i + 1), (98, 106, 140), 'c')
        cx = x0 + i * (sq + gap) + sq / 2
        K.paste_scaled(img, L, cx + 6, 372, s)
        if lit:
            sparks(d, cx, 366, t - lit_at[i], 110, 6, 0.4)
    if show_label and k > 0.6 and labels[cur].strip():
        lab = labels[cur]
        maxw = K.SX1 - (x_l + roww + 30)
        sz = 44
        ls = K.wrap('ps', sz, lab, maxw)
        if len(ls) > 1 and K.twidth('ps', 36, lab) <= maxw:      # короткая подпись: лучше одной строкой помельче
            sz, ls = 36, [lab]
        elif len(ls) > 2 or max(K.twidth('ps', sz, l) for l in ls) > maxw:
            sz = 36
            ls = K.wrap('ps', sz, lab, maxw)
        lh = sz + 18
        L = Image.new('RGBA', (int(maxw) + 20, lh * len(ls) + 12), (0, 0, 0, 0))
        dd = ImageDraw.Draw(L)
        for j, l in enumerate(ls):
            K.text(dd, 'ps', sz, 0, j * lh, l, K.CREAM, 'l', (K.BLACK, 6))
        s = min(1.06, K.spring(t - lit_at[cur], 12, 16))
        K.paste_scaled(img, L, x_l + roww + 30 + L.width / 2, 372, s)


# ---------------------------------------------------------------- сцены
def talk(S, t, f):
    for p in S['timing']['phrases']:
        for w in p['words']:
            if w['start'] <= t <= w['end']:
                return (f // 4) % 2 == 0
    return False


def sc_goal(img, S, t, f):
    """0 с. Привёз гол: шайба влетает в свои ворота, фонарь, Малой сник. Дед у борта."""
    T = S['T']
    bg_wide(img, t, 'boo')
    red_wash(img, t, 860, TOP, LEDGE, 0.30 if t > 0.2 else 0.0)
    d = ImageDraw.Draw(img)
    lamp(img, 846, 626, t, on=t > 0.2, big=1.5)
    sh = 0
    if 0.2 <= t < 0.6:
        sh = int(10 * math.sin((t - 0.2) * 60) * (1 - (t - 0.2) / 0.4))
    goal(img, 740, 1030, 300, 232, shake=sh, puck_in=t >= 0.2)
    if t < 0.2:                                  # шайба летит в ворота
        k = t / 0.2
        px, py = -40 + (890 + 40) * k, 1084 - 60 * k
        trail(d, int(px), int(py), 1, 5)
        puck(d, int(px), int(py), 1.2)
    flash(img, t - 0.2, 0.16, 0.55, (255, 120, 120))
    d = ImageDraw.Draw(img)
    px = 7
    # Дед слева, говорит
    ded_gate(img, S, t, f, 176, 'note', 'norm')
    d = ImageDraw.Draw(img)
    # Малой: вздрогнул, потом сник
    face = 'wow' if t < 0.55 else 'sad'
    dy = hop(t - 0.2, 0.25, 26) + (px * 2 if t > 0.55 else 0) + (px if t > 0.55 and (f // 3) % 2 else 0)
    dx = (px // 2 if (f // 2) % 2 else -(px // 2)) if t > 0.55 else 0
    px = 8
    shadow(d, 520, FLOOR - 4, 250)
    put(img, K.figure('hero', 'stand_kit', face, t < 0.55), px, 520 + dx, FLOOR + dy)
    stick_front(ImageDraw.Draw(img), 620, FLOOR + 2, 7)


def _maloy_close(img, t, f, face, dy=0, tremble=False, mouth=False):
    px = 14
    dx = (px // 2 if (f // 2) % 2 else -(px // 2)) if tremble else 0
    bob = 0 if (f // 14) % 2 else px // 2
    return put(img, K.figure('hero', 'stand_kit', face, mouth), px, 330 + dx, 616 + dy + bob, anchor='top')


CLOUD_C = (716, 640)


def sc_think(img, S, t, f):
    """Крупно: Малой и тёмная мысль «Я всех подвёл»."""
    T, TX = S['T'], S['TX']
    bg_close(img, t, 'boo', drift=t * 14)
    red_wash(img, t, 1080, TOP, LEDGE, 0.36)
    dt0 = t - T['think']
    _maloy_close(img, t, f, 'sad', dy=int(28 * (1 - ease_out(dt0 / 0.18))) + 14, tremble=True)
    d = ImageDraw.Draw(img)
    # капля пота у виска
    kd = (t * 1.3) % 1.0
    dx, dyy = 536, 700 + int(kd * 90)
    d.rectangle([dx, dyy, dx + 14, dyy + 14], fill=(150, 214, 255)); d.rectangle([dx, dyy - 10, dx + 8, dyy], fill=(150, 214, 255))
    dc = t - T['cloud']
    if dc >= 0:
        s = min(1.12, K.spring(dc, 9, 15))
        jit = 6 if (f // 3) % 2 else -6
        cloud(img, TX['bad'], 'dark', CLOUD_C[0], CLOUD_C[1] + int(8 * math.sin(t * 5)), (500, 640), s, jit, 40)


def sc_hide(img, S, t, f):
    """Общий план: шайба едет к Малому, он разворачивается и уезжает от неё. Облачко едет за ним."""
    T, TX = S['T'], S['TX']
    dt = t - T['hide']
    cam = 40 - 200 * smooth(dt / 1.6)
    bg_wide(img, t, 'calm', cam)
    ded_gate(img, S, t, f, 10 - cam, 'note', 'norm')
    d = ImageDraw.Draw(img)
    # шайба приезжает справа и остаётся одна
    pxk = ease_out(dt / 0.7)
    pk = 1260 - 510 * pxk - cam
    if dt < 0.6:
        trail(d, int(pk), 1098, -1, 3)
    puck(d, int(pk), 1100, 1.3)
    if dt > 0.9:
        ring(d, int(pk), 1096, t, K.YELLOW, 84, 28)
    # Малой
    px = 8
    turn = 0.22
    if dt < turn:
        fig, flip, x = K.sprite(P_STAND), False, 650 - cam
        sq = max(0.2, 1 - dt / turn * 0.8) if dt > turn - 0.1 else 1.0
    else:
        k = clamp((dt - turn) / 1.45)
        x = 650 - 250 * (k * k * 0.4 + k * 0.6) - cam
        fig = K.sprite(P_PUSH[int((dt - turn) / 0.2) % 2])
        flip = True
        sq = min(1.0, 0.3 + (dt - turn) / 0.08)
    shadow(d, int(x), FLOOR - 4, 250)
    put(img, fig, px, x, FLOOR, flip=flip, sqx=sq)
    if dt >= turn:                               # крошка из-под конька на каждом толчке
        ph = (dt - turn) % 0.2
        chips(d, int(x) + 120, FLOOR - 10, ph * 1.6, 5, seed=int((dt - turn) / 0.2), spread=70)
    cloud(img, TX['bad'], 'dark', x + 196, 524, None, 0.62, 4 if (f // 3) % 2 else -4, 40)


def sc_joke(img, S, t, f):
    """Дед крупно, с улыбкой: «Бывает с лучшими из нас». Тёмное облачко у Малого сдувается."""
    T, TX = S['T'], S['TX']
    dt = t - T['joke']
    bg_close(img, t, 'calm', drift=40 + t * 10)
    px = 11
    top = 606
    # Дед: въезжает снизу с подскоком, кивает в такт
    dy = int(90 * (1 - min(1.0, K.spring(dt, 9, 15)))) + (0 if (f // 8) % 2 else px // 2)
    face = 'joy' if dt < 0.5 or (S['T']['shrink'] <= t) else 'smirk'
    put(img, K.figure('grandfather', 'paper', face, talk(S, t, f)), px, 262, top + dy, anchor='top')
    # Малой справа: поднимает глаза
    ds = t - T['shrink']
    mface = 'sad' if ds < 0.1 else 'norm'
    my = top + 10 * px + hop(ds - 0.05, 0.25, 24) + (px // 2 if (f // 14) % 2 else 0)
    put(img, K.figure('hero', 'stand_kit', mface, False), px, 742, my, anchor='top')
    d = ImageDraw.Draw(img)
    for j, (sx, sy) in enumerate(((84, 560), (452, 640), (70, 760))):        # искорки у Деда: шутит
        if (f // 6 + j) % 3 == 0:
            K.sparkle(d, sx, sy, 6, K.YELLOW)
    # облачко: дрожит, на слове «лучшими» сдувается
    if ds < 0:
        cloud(img, TX['bad'], 'dark', 742, 576, (742, 700), 0.78, 5 if (f // 3) % 2 else -5, 40)
    else:
        s = 0.78 - 0.40 * min(1.0, K.spring(ds, 8, 14))
        cloud(img, TX['bad'], 'dark', 742 + int(30 * min(1, ds / 0.4)), 576 - int(46 * min(1, ds / 0.4)), None, s, 3 if (f // 3) % 2 else -3, 40)
        d = ImageDraw.Draw(img)
        if ds < 0.4:                             # пшик: воздух вышел
            k = ds / 0.4
            for j in range(5):
                a = -0.3 + j * 0.5
                r = 90 + 130 * k
                d.rectangle([q(742 + math.cos(a) * r), q(600 + math.sin(a) * r * 0.6), q(742 + math.cos(a) * r) + 12, q(600 + math.sin(a) * r * 0.6) + 12], fill=(210, 214, 230))


def sc_answer(img, S, t, f):
    """Шайба ждёт на льду. Малой спиной к ней; на слове «исправить» разворачивается и едет к шайбе."""
    T, TX = S['T'], S['TX']
    dt = t - T['answer']
    cam = -330 + 170 * smooth(dt / 1.4)        # камера ведёт от Деда к шайбе: ответ вон там
    bg_wide(img, t, 'calm', cam)
    dfx0 = t - T['fix']
    ded_gate(img, S, t, f, 10 - cam, 'point', 'norm' if dfx0 < 0 else 'smirk', dy=hop(dt - 0.05, 0.25, 26) + hop(dfx0, 0.25, 26))
    d = ImageDraw.Draw(img)
    pk = 750 - cam
    ring(d, int(pk), 1096, t, K.YELLOW, 92, 30)
    puck(d, int(pk), 1100, 1.3)
    dfx = t - T['fix']
    sparks(d, int(pk), 1070, dfx, 130, 6, 0.45)
    px = 8
    dtn = t - T['turn']
    d3 = t - T['three']
    x = 400 - cam
    if dtn < 0:
        fig, flip, sq = K.sprite(P_SQUAT), True, 1.0
        x += (3 if (f // 4) % 2 else -3)
    elif d3 < 0:
        fig, flip = K.sprite(P_STAND), False
        sq = clamp(abs(dtn - 0.06) / 0.08, 0.2, 1.0) if dtn < 0.14 else 1.0
        flip = dtn < 0.06
    else:
        x = 560 + 110 * smooth(d3 / 0.9)
        fig, flip, sq = K.sprite(P_PUSH[int(d3 / 0.22) % 2]), False, 1.0
        chips(d, int(x) - 110, FLOOR - 10, (d3 % 0.22) * 1.6, 5, seed=int(d3 / 0.22), spread=70)
    y = FLOOR + hop(dtn - 0.1, 0.26, 34)
    shadow(d, int(x), FLOOR - 4, 250)
    put(img, fig, px, x, y, flip=flip, sqx=sq)
    # облачко тёмное: пока спиной, висит; после разворота трескается и дрожит сильнее
    jit = (8 if (f // 2) % 2 else -8) if dtn >= 0 else (4 if (f // 3) % 2 else -4)
    cloud(img, TX['bad'], 'dark', x + 196, 524, None, 0.62, jit, 40)
    if dfx >= 0:
        flash(img, dfx, 0.12, 0.35)


def sc_lesson(img, S, t, f):
    """Раз. Крупно: тёмное облачко лопается, на его месте светлое «Урок понял». Лицо собралось."""
    T, TX = S['T'], S['TX']
    bg_close(img, t, 'calm', drift=80 + t * 14)
    dl = t - T['lesson']
    face = 'sad' if dl < 0 else 'smirk'
    _maloy_close(img, t, f, face, dy=hop(dl, 0.3, 40) + (14 if dl < 0 else 0), tremble=dl < 0)
    d = ImageDraw.Draw(img)
    if dl < 0:
        jit = 10 if (f // 2) % 2 else -10
        cloud(img, TX['bad'], 'dark', CLOUD_C[0], CLOUD_C[1], (500, 640), 1.0 + 0.04 * math.sin(t * 30), jit, 40)
    else:
        if dl < 0.4:
            K.burst(d, CLOUD_C[0], CLOUD_C[1], dl / 0.4, col=(62, 56, 86), col2=(150, 140, 180), n=16, r0=60, r1=330)
        s = min(1.14, K.spring(dl - 0.06, 9, 15))
        cloud(img, TX['good'], 'light', CLOUD_C[0], CLOUD_C[1] + int(6 * math.sin(t * 4)), (500, 640), s, 0, 40)
        d = ImageDraw.Draw(img)
        sparks(d, CLOUD_C[0], CLOUD_C[1], dl - 0.1, 230, 8, 0.6)
        if dl > 0.7:
            for j, (sx, sy) in enumerate(((560, 520), (900, 560), (880, 770))):
                if (f // 5 + j) % 3 == 0:
                    K.sparkle(d, sx, sy, 6, K.YELLOW)
        flash(img, dl, 0.12, 0.5)


def sc_blade(img, S, t, f):
    """Два. Крюк с размаху ложится на лёд, крошка летит; пунктир паса бежит к крюку."""
    T = S['T']
    dt = t - T['s2']
    db = t - T['blade']
    dln = t - T['lane']
    bg_wide(img, t, 'calm', 40)
    d = ImageDraw.Draw(img)
    px = 9
    cx, base = 390, FLOOR + 14
    bx, by = cx + 20 * px - 22, base - 8          # носок крюка
    if db < 0:
        fig = K.sprite(P_STAND)
        y = base - 4 * px + (0 if (f // 6) % 2 else px // 2)
        x = cx - 30 + int(30 * ease_out(dt / 0.25))
    else:
        fig = K.sprite(P_SQUAT)
        k = clamp(db / 0.07)
        y = base - int(5 * px * (1 - k)) + (int(px * 0.7) if 0.07 <= db < 0.14 else 0)
        x = cx
        ring(d, bx - 30, by + 2, t, K.YELLOW, 130, 40)
    if dln >= 0:                                 # дорожка паса: пунктир бежит справа к крюку
        off = int(t * 520) % 72
        x_from = W + 40
        for xx in range(int(bx) + 150 + 72 - off, x_from, 72):
            d.rectangle([xx, by - 14, xx + 40, by - 4], fill=K.YELLOW)
        d.polygon([(bx + 86, by - 9), (bx + 150, by - 44), (bx + 150, by + 26)], fill=K.YELLOW)
    shadow(d, cx, base - 4, 280)
    put(img, fig, px, x, y)
    d = ImageDraw.Draw(img)
    chips(d, int(bx) - 20, int(by) - 6, db - 0.05, 12, seed=4, spread=170)
    flash(img, db - 0.05, 0.1, 0.4)


def sc_call(img, S, t, f):
    """Три. Малой кричит «Дай!», партнёр отдаёт, шайба прилетает точно в крюк."""
    T, TX = S['T'], S['TX']
    ds = t - T['shout']
    cam = 40
    bg_wide(img, t, 'calm', cam)
    d = ImageDraw.Draw(img)
    px = 8
    mx = 236
    bx, by = mx + 20 * px - 18, FLOOR - 8
    # партнёр дальше, справа, лицом к Малому
    ppx = 6
    pcx, pfl = 800, 1010
    pass_at, fly = 0.08, 0.22
    psp = 'feet_together' if ds < pass_at else 'pass'
    shadow(d, pcx, pfl - 4, 200)
    put(img, K.sprite(BARB % psp), ppx, pcx, pfl + hop(ds - 0.04, 0.2, 18), flip=True)
    d = ImageDraw.Draw(img)
    sx, sy = pcx - 150, pfl - 2                  # шайба на крюке партнёра
    if ds < pass_at:
        puck(d, sx, sy, 1.1)
    elif ds < pass_at + fly:
        k = (ds - pass_at) / fly
        x, y = sx + (bx - sx) * k, sy + (by - sy) * k
        trail(d, int(x), int(y), -1, 4)
        puck(d, int(x), int(y), 1.3)
    else:
        puck(d, bx - 6, by + 2, 1.3)
    ring(d, bx - 30, by, t, K.YELLOW, 120, 36) if ds < pass_at + fly else None
    dr = ds - pass_at - fly
    y = FLOOR + hop(ds, 0.2, 22) + hop(dr, 0.25, 30)
    shadow(d, mx, FLOOR - 4, 250)
    put(img, K.sprite(P_SQUAT), px, mx, y)
    d = ImageDraw.Draw(img)
    chips(d, bx - 10, by - 6, dr, 12, seed=8, spread=160)
    if dr >= 0:
        K.burst(d, bx, by - 10, clamp(dr / 0.35), n=12, r0=30, r1=190) if dr < 0.35 else None
        sparks(d, bx, by - 40, dr, 150, 6, 0.5)
    if ds >= 0:
        mouth = (mx + 150, 600)
        sound_lines(d, mouth[0], mouth[1], ds)
        s = min(1.16, K.spring(ds, 9, 17))
        shout(img, TX['call'], 640, 560, (mouth[0] - 6, mouth[1] + 10), s)
    flash(img, dr, 0.12, 0.5)
    if 0 <= ds < 0.24:                           # кадр вздрагивает на крике
        dx = int(14 * math.sin(ds * 70) * (1 - ds / 0.24))
        reg = img.crop((0, TOP, W, LEDGE))
        img.paste(reg, (dx, TOP))


def sc_hid(img, S, t, f):
    """Спрятался, и ошибка осталась: Малой за бортом, видна одна макушка, шайба в сетке, фонарь горит."""
    T, TX = S['T'], S['TX']
    dt = t - T['hid']
    bg_wide(img, t, 'boo', -60)
    red_wash(img, t, 800, TOP, LEDGE, 0.34)
    lamp(img, 800, 612, t, on=True)
    goal(img, 612, 1040, 376, 270, shake=0, puck_in=True)
    d = ImageDraw.Draw(img)
    ring(d, 800, 1030, t, K.RED, 110, 30)
    # Малой прячется за калиткой борта: выглянул и нырнул
    px = 8
    top_b = 900
    eyes, hair = 17 * px, 5 * px                  # насколько голова над бортом: глаза видны / одна макушка
    if dt < 0.5:
        show = eyes
    elif dt < 0.62:
        show = eyes - (eyes - hair) * ((dt - 0.5) / 0.12)
    elif dt < 1.15:
        show = hair + (px if (f // 4) % 2 else 0)
    else:
        show = hair + (eyes - hair) * smooth((dt - 1.15) / 0.2)
    fig = K.figure('hero', 'stand_kit', 'sad', False)
    put(img, fig, px, 262, top_b - int(show), anchor='top', crop_b=top_b + 4)
    gate(img, 40, 486, top_b)
    cloud(img, TX['bad'], 'dark', 262, 610 + int(8 * math.sin(t * 5)), None, 0.8, 5 if (f // 3) % 2 else -5, 40)


def sc_fix(img, S, t, f):
    """Попросил шайбу, и уже исправляешь игру: Малой с шайбой летит вперёд и бросает. Трибуны оживают."""
    T = S['T']
    dt = t - T['ask']
    dsh = t - T['shot']
    dcard = t - T['card']
    dim = 1.0 if dcard < 0 else 1.0 - 0.45 * smooth(dcard / 0.3)
    v = 1500.0
    if dsh < 0:
        cam = 300 + dt * v
        speed = v
    else:
        slow = 1.1
        k = clamp(dsh / slow)
        cam = 300 + (T['shot'] - T['ask']) * v + v * slow * (k - k * k / 2)
        speed = v * (1 - k)
    mood = 'calm' if dsh < 0.1 else 'cheer'
    bg_wide(img, t, mood, cam, dim, speed)
    d = ImageDraw.Draw(img)
    if speed > 300 and dim == 1.0:
        speed_lines(d, t, TOP + 260, LEDGE - 60, 7, 2)
    px = 8
    x = 250 + 210 * smooth(dt / 1.2)
    if dsh < 0:
        fig = K.sprite(P_PUSH[int(dt / 0.16) % 2])
        y = FLOOR
        chips(d, int(x) - 120, FLOOR - 10, (dt % 0.16) * 2.0, 6, seed=int(dt / 0.16), spread=90)
    else:
        fig = K.sprite(P_THROW) if dsh < 0.5 else K.sprite(P_STAND)
        y = FLOOR + hop(dsh - 0.5, 0.28, 30)
        if dsh < 0.28:                           # бросок: шайба уходит вправо
            k = dsh / 0.28
            pxx = x + 214 + (W + 200 - x - 214) * k
            trail(d, int(pxx), FLOOR - 30 - int(60 * k), 1, 6, (255, 244, 160))
            puck(d, int(pxx), FLOOR - 26 - int(60 * k), 1.4)
        chips(d, int(x) + 150, FLOOR - 10, dsh, 12, seed=6, spread=170)
    if dim == 1.0:
        shadow(d, int(x), FLOOR - 4, 250)
    if dcard < 0:                                # под шпаргалкой остаётся приглушённый лёд, герои встают над карточкой
        put(img, fig, px, x, y)
        if dsh < 0:
            puck(ImageDraw.Draw(img), int(x) + 214, FLOOR + 2, 1.3)
    flash(img, dsh, 0.12, 0.55, (255, 250, 220))


def card(img, S, t, f):
    """Шпаргалка: карточка выезжает из-за борта, строки по очереди. Дед и Малой выглядывают над ней."""
    T, TX = S['T'], S['TX']
    dt = t - T['card']
    k = min(1.04, K.spring(dt, 9, 13))
    x0, x1 = K.SX0, K.SX1
    y0, y1 = 688, 1112
    dy = int((1 - k) * 480)
    px = 6
    # Дед и Малой над карточкой
    top = 470 + dy
    put(img, K.figure('grandfather', 'note', 'joy', talk(S, t, f)), px, 250, top + (0 if (f // 10) % 2 else 3), anchor='top', crop_b=y0 + dy + 6)
    put(img, K.figure('hero', 'stand_kit', 'joy', False), px, 700, top + 10 * px + hop((dt - 0.5) % 1.2, 0.3, 16), anchor='top', crop_b=y0 + dy + 6)
    w, h = x1 - x0, y1 - y0
    cardL = Image.new('RGBA', (w + 12, h + 12), (0, 0, 0, 0))
    d = ImageDraw.Draw(cardL)
    d.rectangle([10, 10, w + 10, h + 10], fill=(0, 0, 0, 210))
    d.rectangle([0, 0, w, h], fill=K.FRAME + (255,))
    d.rectangle([8, 8, w - 8, h - 8], fill=K.BG + (255,))
    rows = [TX['s1'], TX['s2'], TX['s3']]
    ry = 20
    rh = 102
    for i, row in enumerate(rows):
        a = dt - 0.2 - i * 0.18
        if a >= 0:
            sx = int((1 - min(1.0, K.spring(a, 12, 16))) * -140)
            s = 76
            bx = 30 + sx
            d.rectangle([bx, ry + 8, bx + s, ry + 8 + s], fill=K.WHITE if a < 0.08 else K.YELLOW)
            K.text(d, 'ps', 44, bx + s / 2 + 2, ry + 26, str(i + 1), K.INK, 'c')
            sz = 34
            ls = row.split(' / ') if ' / ' in row else K.wrap('ps', sz, row, w - 30 - s - 26 - 26)[:2]
            ty = ry + 8 + s // 2 - (len(ls) * (sz + 12) - 12) // 2
            for j, l in enumerate(ls):
                K.text(d, 'ps', sz, bx + s + 26, ty + j * (sz + 12), l, K.CREAM)
        ry += rh
    a = dt - 0.2 - 3 * 0.18
    img.paste(cardL, (x0, y0 + dy), cardL)
    if a >= 0:
        save = TX['save']
        sz = 34
        while sz > 20 and K.twidth('ps', sz, save) > w - 120:
            sz -= 2
        sw = int(K.twidth('ps', sz, save)) + 64
        lay = Image.new('RGBA', (sw + 4, 84), (0, 0, 0, 0))
        ld = ImageDraw.Draw(lay)
        on = int(dt / 0.35) % 2 == 0
        ld.rectangle([0, 0, sw, 80], fill=K.RED)
        ld.rectangle([0, 0, sw, 80], outline=K.YELLOW if on else K.WHITE, width=6)
        K.text(ld, 'ps', sz, sw / 2, 40 - sz / 2 + 2, save, K.WHITE, 'c')
        sc = min(1.08, K.spring(a, 10, 16)) * (1.0 + 0.04 * math.sin(dt * 9))
        sc = min(sc, (w - 30) / float(lay.width))
        K.paste_scaled(img, lay, (x0 + x1) / 2, y0 + dy + h - 58, sc)


SHOTS = [('goal', 0.0, sc_goal), ('think', None, sc_think), ('hide', None, sc_hide), ('joke', None, sc_joke),
         ('answer', None, sc_answer), ('s1', None, sc_lesson), ('s2', None, sc_blade), ('s3', None, sc_call),
         ('hid', None, sc_hid), ('ask', None, sc_fix)]


def marks(spec, lang, clock):
    return {k: clock.at(v, lang) for k, v in spec['marks'].items()}


def frame(spec, lang, L, clock, timing, t, f):
    """Кадр без субтитров, рамки и кинескопа (их кладёт build_tryuk). Возвращает (картинка, это_финал)."""
    T = marks(spec, lang, clock)
    T['goal'] = 0.0
    S = {'T': T, 'TX': spec['text'][lang], 'lang': lang, 'L': L, 'timing': timing}
    img = Image.new('RGB', (W, H), K.BG)
    cur = SHOTS[0]
    for sh in SHOTS:
        if T[sh[0]] <= t + 1e-6:
            cur = sh
    cur[2](img, S, t, f)
    ct = t - T[cur[0]]
    if cur[0] != 'goal' and ct < 2.0 / 30:        # смена плана: короткая вспышка
        flash(img, 0.0, 1.0, 0.5 if ct < 1.0 / 30 else 0.22)
    final = t >= T['card']
    near_board(img, 0.8 if final else 1.0)
    if final:
        card(img, S, t, f)
    header(img, S, t, f)
    return img, final
