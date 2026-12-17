"""Режиссура трюка 4 «Одна задача на игру», версия 2 (17.12.2026, Fable).

Формат вышедшего трюка 3 «Ошибка» (sceny_oshibka_v7.py): шапка с биркой и ОДНОЙ надписью, под ней сцена
с Дедом и Малым за бортом скамейки, окно реплики, внизу борт. Героев по льду программа НЕ катает:
нет бега, бросков и падений; герои только из спрайтов художницы (assets/ch_*, fc_*, позы в профиль)
и из жестов Деда kadry-lib (палец, взмах, прищур, блокнот). Кодом рисуются предметы: табло, облачко мысли,
листок с задачей и клеткой для галочки, схема паса в блокноте, плашки.

Сквозной предмет ролика: листок с одной клеткой (одна задача). В начале у Малого в голове каша из значков,
на слове «одну» каша лопается и остаётся один листок; на проверке при 0:3 в клетке встаёт галочка;
в финале на льду над Малым одна чистая мысль с тем же листком.

Сцены по меткам слов (ключ "marks" в описании):
  mess    вопрос: Малой крупно, растерян (не испуган): каша хоккейных мыслей копится по одному значку; в шапке жёлтая 1 и «ЗАДАЧА НА ИГРУ» с кадра 0
  ans     ответ сразу: Дед крупно, палец вверх
  one     на «одну» каша лопается, остаётся один листок; на «маленькую» листок сжимается
  dream1  «Сыграть хорошо» мечтой в шапке, на «не» красный крест
  dream2  «Забить пять»: табло из мечты считает до пяти, на «тоже» крест
  wish    «Это мечта»: мечта лопается, Малой так и стоит с поднятой рукой (гэг без слов)
  job     «Задача такая»: Дед пишет в блокноте
  pass    схема в блокноте: отдал пас; open: сразу открылся, шайба возвращается
  test    «Проверка простая»: Дед с листом, листок с пустой клеткой
  score   Малой держит листок; at3: табло, на «ноль три» счёт 0:3; yes: галочка в клетке; yours: листок его
  game    высокий кадр: Малой на льду, одна мысль; head: стойка, «голова в игре»
  card    шпаргалка, потом заставка «СЕЗОН СКОРО» (outro), щелчок и кинескоп (их кладёт build_tryuk)

Подключается ключом описания "director": "sceny_zadacha".
"""
import math
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFilter
import kadry as K
import sceny_oshibka as V4
import sceny_oshibka_v7 as V7

W, H = K.W, K.H
HEAD_B, TOP, LEDGE, ICE_Y = V7.HEAD_B, V7.TOP, V7.LEDGE, V7.ICE_Y
q, clamp, ease_out, smooth, hop = V4.q, V4.clamp, V4.ease_out, V4.smooth, V4.hop
PX2, PXC, DED_X, MAL_X, HEAD_Y = V7.PX2, V7.PXC, V7.DED_X, V7.MAL_X, V7.HEAD_Y
MAL_TOP = HEAD_Y + 12 * PX2
INK = (30, 28, 40)
PAPER = (244, 240, 214)
OLIVE = (142, 150, 60)
TEAL = (54, 150, 160)
bg, near_board, put, ded, ded_lib, maloy, speaking = V7.bg, V7.near_board, V7.put, V7.ded, V7.ded_lib, V7.maloy, V7.speaking


# ---------------------------------------------------------------- предметы
@lru_cache(maxsize=8)
def cloud_blank(w, h, style):
    """Пустое облачко мысли (без слов): внутрь кладутся значки или листок."""
    g = 6
    gw, gh = w // g + 4, h // g + 4
    m = Image.new('L', (gw, gh), 0)
    md = ImageDraw.Draw(m)
    cx0, cy0, cx1, cy1 = 2, 4, gw - 3, gh - 5
    md.rounded_rectangle([cx0 + 2, cy0 + 3, cx1 - 2, cy1 - 3], radius=5, fill=255)
    n = max(3, (cx1 - cx0) // 9)
    for k in range(n):
        x = cx0 + 4 + k * (cx1 - cx0 - 8) / max(1, n - 1)
        r = 5 if k % 2 else 6
        md.ellipse([x - r, cy0, x + r, cy0 + 2 * r], fill=255)
        md.ellipse([x - r + 2, cy1 - 2 * r + 2, x + r - 2, cy1], fill=255)
    md.ellipse([cx0, (cy0 + cy1) / 2 - 6, cx0 + 12, (cy0 + cy1) / 2 + 6], fill=255)
    md.ellipse([cx1 - 12, (cy0 + cy1) / 2 - 6, cx1, (cy0 + cy1) / 2 + 6], fill=255)
    outer = m.filter(ImageFilter.MaxFilter(3))
    fill, line = ((62, 56, 86), (16, 14, 26)) if style == 'dark' else ((255, 250, 236), (16, 19, 34))
    big_o = outer.resize((gw * g, gh * g), Image.NEAREST)
    big_m = m.resize((gw * g, gh * g), Image.NEAREST)
    L = Image.new('RGBA', big_o.size, line + (0,))
    L.putalpha(big_o)
    L.paste(Image.new('RGBA', big_o.size, fill + (255,)), (0, 0), big_m)
    return L


def cloud_tail(d, style, a, b):
    """Хвостик облачка: три квадрата от облачка a к голове b."""
    fill, line = ((62, 56, 86), (16, 14, 26)) if style == 'dark' else ((255, 250, 236), (16, 19, 34))
    for k, r in ((0.3, 17), (0.62, 12), (0.9, 7)):
        px, py = a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k
        d.rectangle([q(px - r - 6), q(py - r - 6), q(px + r + 6), q(py + r + 6)], fill=line)
        d.rectangle([q(px - r), q(py - r), q(px + r), q(py + r)], fill=fill)


def icon(d, kind, x, y):
    """Значок в каше мыслей (предмет кодом, около 60 точек)."""
    x, y = q(x, 2), q(y, 2)
    if kind == 'q':
        K.text(d, 'ps', 60, x, y - 30, '?', K.YELLOW, 'c')
    elif kind == 'puck':
        d.rectangle([x - 30, y - 12, x + 30, y + 14], fill=(12, 10, 18))
        d.rectangle([x - 30, y - 12, x + 30, y - 4], fill=(120, 116, 140))
    elif kind == 'stick':
        for k in range(10):                                  # черенок ступеньками, наискось
            d.rectangle([x + 22 - k * 5, y - 36 + k * 6, x + 31 - k * 5, y - 30 + k * 6], fill=(214, 164, 96))
        d.rectangle([x + 22, y - 36, x + 31, y - 28], fill=(250, 246, 232))          # обмотка сверху
        d.rectangle([x - 36, y + 22, x - 14, y + 32], fill=(40, 36, 54))             # крюк
        d.rectangle([x - 36, y + 22, x - 28, y + 32], fill=(250, 246, 232))
    elif kind == 'board':
        d.rectangle([x - 36, y - 24, x + 36, y + 24], fill=(98, 106, 140))
        d.rectangle([x - 30, y - 18, x + 30, y + 18], fill=(14, 14, 24))
        d.rectangle([x - 22, y - 10, x - 8, y + 10], fill=K.YELLOW)
        d.rectangle([x + 8, y - 10, x + 22, y + 10], fill=K.RED)
    elif kind == 'cup':
        d.rectangle([x - 22, y - 30, x + 22, y - 2], fill=K.YELLOW)
        d.rectangle([x - 34, y - 26, x - 22, y - 12], fill=(200, 180, 60)); d.rectangle([x + 22, y - 26, x + 34, y - 12], fill=(200, 180, 60))
        d.rectangle([x - 6, y - 2, x + 6, y + 14], fill=(200, 180, 60))
        d.rectangle([x - 20, y + 14, x + 20, y + 26], fill=K.YELLOW)
    elif kind == 'goal':
        d.rectangle([x - 34, y - 26, x + 34, y + 26], fill=K.RED)
        d.rectangle([x - 26, y - 18, x + 26, y + 26], fill=(230, 232, 240))
        for k in range(-18, 26, 12):
            d.rectangle([x + k, y - 18, x + k + 2, y + 26], fill=(150, 156, 176))
        for k in range(-8, 26, 12):
            d.rectangle([x - 26, y + k, x + 26, y + k + 2], fill=(150, 156, 176))


@lru_cache(maxsize=16)
def icon_layer(kind):
    """Значок на своём слое с чёрной обводкой: читается на тёмном облачке и в мелком размере."""
    L = Image.new('RGBA', (120, 120), (0, 0, 0, 0))
    icon(ImageDraw.Draw(L), kind, 60, 60)
    edge = L.getchannel('A').filter(ImageFilter.MaxFilter(9))
    out = Image.new('RGBA', L.size, (0, 0, 0, 0))
    out.paste(Image.new('RGBA', L.size, (10, 8, 18, 255)), (0, 0), edge)
    out.alpha_composite(L)
    return out


# Каша мыслей «хочу всё сразу»: (значок, место в облачке в долях его полуразмера, размер). Только хоккей:
# шайба, клюшка, ворота, табло, кубок и вопросы. Восклицательных знаков, пота и дрожи нет: это не страх.
MESS = (('puck', -0.46, 0.52, 1.5), ('stick', 0.50, 0.44, 1.5), ('goal', 0.46, -0.44, 1.45), ('board', -0.46, -0.44, 1.45),
        ('cup', 0.0, 0.06, 1.6), ('q', 0.0, -0.74, 1.5), ('q', 0.84, 0.0, 1.35), ('q', -0.84, 0.06, 1.35))
MESS_STEP = 0.2                 # новая мысль каждые 0,2 с: значки встают по одному и копятся
MESS_W, MESS_H = 460, 392


def mess_born(i):
    return -0.2 if i == 0 else (i - 1) * MESS_STEP + 0.04       # шайба в голове уже с кадра 0


def mess_cloud(img, t, cx, cy, s=1.0, tail=None, age=None):
    """Каша в голове: тёмное облачко, в нём по одному встают и копятся хоккейные значки, облачко растёт.
    age: секунд с начала каши (None: все значки уже на месте). Без дрожи: значки только плавно покачиваются."""
    w, h = MESS_W, MESS_H
    base = cloud_blank(w, h, 'dark')
    d = ImageDraw.Draw(img)
    if tail and s > 0.4:
        cloud_tail(d, 'dark', (cx - w * s * 0.3, cy + h * s * 0.42), tail)
    K.paste_scaled(img, base, cx, cy, s)
    for i, (kind, ax, ay, sz) in enumerate(MESS):
        a = 9.0 if age is None else age - mess_born(i)
        if a < 0:
            continue
        pop = min(1.12, K.spring(a, 9, 15))
        x = cx + ax * w * 0.45 * s + 5 * s * math.sin(t * 2.2 + i * 1.9)
        y = cy + ay * h * 0.40 * s + 5 * s * math.sin(t * 1.7 + i * 2.6)
        K.paste_scaled(img, icon_layer(kind), q(x, 2), q(y, 2), sz * s * pop)


def mess_look(age):
    """Куда Малой переводит взгляд: голова плавно поворачивается к новой мысли (сдвиг спрайта, без тряски)."""
    n = 0
    for i in range(len(MESS)):
        if age >= mess_born(i):
            n = i
    k = smooth((age - mess_born(n)) / 0.16) if n else 1.0
    def at(i):
        return (10.0 * MESS[i][1], 8.0 * MESS[i][2])
    a, b = at(max(0, n - 1)), at(n)
    return q(a[0] + (b[0] - a[0]) * k, 1), q(a[1] + (b[1] - a[1]) * k, 1)


@lru_cache(maxsize=8)
def ticket_layer(kind, check, hot=False):
    """Листок из блокнота Деда с одной клеткой: одна задача. kind: blank (строчки) или plan (схемка паса)."""
    w, h = 330, 226
    L = Image.new('RGBA', (w + 12, h + 12), (0, 0, 0, 0))
    d = ImageDraw.Draw(L)
    d.rectangle([10, 10, w + 10, h + 10], fill=(0, 0, 0, 255))
    d.rectangle([0, 0, w, h], fill=OLIVE)
    d.rectangle([10, 10, w - 10, h - 10], fill=PAPER)
    d.rectangle([30, 52, 152, 174], fill=INK)                        # клетка
    d.rectangle([42, 64, 140, 162], fill=(255, 252, 240))
    if kind == 'blank':
        for y, ln in ((70, 120), (106, 96), (142, 110)):
            d.rectangle([180, y, 180 + ln, y + 12], fill=(190, 190, 172))
    else:                                                             # схемка: я, пас, открылся
        d.line([(206, 150), (286, 150)], fill=(120, 120, 130), width=6)
        d.ellipse([272, 132, 308, 168], fill=TEAL, outline=INK, width=5)
        d.line([(200, 132), (236, 76)], fill=INK, width=8)
        d.polygon([(236, 56), (252, 88), (220, 84)], fill=INK)
        d.ellipse([178, 130, 218, 170], fill=K.YELLOW, outline=INK, width=5)
    if hot:                                                           # клетка под вопросом: красная рамка
        d.rectangle([20, 42, 162, 184], outline=K.RED, width=8)
    if check:
        tick(d, 30, 52, 122)
    return L


def tick(d, x, y, sz, col=K.GREEN):
    """Галочка в клетке x, y, sz (вылезает за клетку вверх: видна издалека)."""
    k = sz / 122.0
    pts = [(x + 22 * k, y + 62 * k), (x + 52 * k, y + 96 * k), (x + 128 * k, y - 8 * k)]
    d.line([(pts[0][0] + 6, pts[0][1] + 6), (pts[1][0] + 6, pts[1][1] + 6), (pts[2][0] + 6, pts[2][1] + 6)], fill=K.BLACK, width=int(24 * k))
    d.line(pts, fill=col, width=int(24 * k))


def tablo(img, t, cx, top, w, h, home='0', away='0', lamp_on=False, flip_dt=None, away0='0', dream=False):
    """Табло арены (предмет): висит на тросах, над ним фонарь. flip_dt: секунд с момента, когда цифра гостей
    перекинулась с away0 на away. dream: табло из мечты (хозяева жёлтым пульсом, фонарь жёлтый)."""
    d = ImageDraw.Draw(img)
    x0, x1 = int(cx - w / 2), int(cx + w / 2)
    u = max(4, q(w / 40, 2))
    for x in (x0 + 5 * u, x1 - 6 * u):
        d.rectangle([x, TOP, x + u, top], fill=(40, 40, 56))
    lw = 3 * u
    blink = lamp_on and int(t / 0.16) % 2 == 0
    if dream:
        col = (255, 236, 120) if blink else (170, 150, 70)
    else:
        col = (255, 70, 70) if blink else ((150, 34, 40) if lamp_on else (86, 44, 52))
    d.rectangle([cx - lw, top - 3 * u, cx + lw, top], fill=(52, 48, 66))
    d.rectangle([cx - lw + u, top - 7 * u, cx + lw - u, top - 3 * u], fill=col)
    if blink:
        for a in range(0, 360, 45):
            r = 11 * u
            px, py = cx + math.cos(math.radians(a)) * r, top - 5 * u + math.sin(math.radians(a)) * r * 0.7
            d.rectangle([q(px, u) - u // 2, q(py, u) - u // 2, q(px, u) + u // 2, q(py, u) + u // 2],
                        fill=(255, 236, 120) if dream else (255, 96, 90))
    d.rectangle([x0 + u, top + u, x1 + u, top + h + u], fill=K.BLACK)
    d.rectangle([x0, top, x1, top + h], fill=(98, 106, 140))
    d.rectangle([x0 + u, top + u, x1 - u, top + h - u], fill=(14, 14, 24))
    ds = q(h * 0.52, 2)
    dy = top + (h - ds) // 2 + u
    hs = ds + (q(ds * 0.16, 2) if (dream and int(t / 0.15) % 2 == 0) else 0)
    K.text(d, 'ps', hs, x0 + w * 0.27, dy - (hs - ds) // 2, home, K.YELLOW, 'c')
    K.text(d, 'ps', int(ds * 0.7), cx + 2, dy + ds * 0.15, ':', (150, 160, 190), 'c')
    flipped = flip_dt is None or flip_dt >= 0
    fl = flip_dt is not None and 0 <= flip_dt < 0.12
    n = away if flipped else away0
    acol = K.WHITE if fl else (K.RED if (flipped and n != '0') else K.YELLOW)
    pulse = flipped and n != '0' and not dream and int(t / 0.3) % 2 == 0
    sz = ds + (q(ds * 0.16, 2) if (fl or pulse) else 0)
    roll = -int((1 - flip_dt / 0.14) * ds * 0.5) if (flip_dt is not None and 0 <= flip_dt < 0.14) else 0
    K.text(d, 'ps', sz, x0 + w * 0.73, dy - (sz - ds) // 2 + roll, n, acol, 'c')


def tint(img, col, k, y0=TOP, y1=LEDGE):
    reg = img.crop((0, y0, W, y1))
    img.paste(Image.blend(reg, Image.new('RGB', reg.size, col), k), (0, y0))


# ---------------------------------------------------------------- шапка
def plate(img, s, dt, cy=404):
    """Одна короткая плашка в шапке: тёмная подложка, светлые буквы, *красное слово*. Встаёт ударом, как печать."""
    if dt < 0:
        return
    lines = s.split(' / ')
    sz = 64
    while sz > 28 and max(K.twidth('ps', sz, l.replace('*', '')) for l in lines) > 760:
        sz -= 4
    lh = sz + 22
    tw = max(K.twidth('ps', sz, l.replace('*', '')) for l in lines)
    L = Image.new('RGBA', (int(tw) + 92, lh * len(lines) + 46), (0, 0, 0, 0))
    d = ImageDraw.Draw(L)
    d.rectangle([8, 8, L.width - 1, L.height - 1], fill=K.BLACK)
    d.rectangle([0, 0, L.width - 9, L.height - 9], fill=K.PLATE)
    d.rectangle([0, 0, L.width - 9, L.height - 9], outline=K.FRAME, width=6)
    for i, l in enumerate(lines):
        x = (L.width - 8) / 2 - K.twidth('ps', sz, l.replace('*', '')) / 2
        for j, part in enumerate(l.split('*')):
            if part:
                col = (K.RED if dt > 0.07 else K.WHITE) if j % 2 else K.CREAM
                K.text(d, 'ps', sz, x, 26 + i * lh, part, col)
                x += K.twidth('ps', sz, part)
    sc = 1.0 + 0.4 * max(0.0, 1 - dt / 0.12)
    sc = min(sc, 850.0 / L.width)
    K.paste_scaled(img, L, K.ZC, cy, sc)
    V4.sparks(ImageDraw.Draw(img), K.ZC, cy, dt, 380, 6, 0.4)


def cross(img, dt, cx=K.ZC, cy=428, w=560, h=190):
    """Мечта зачёркнута: красный крест ударом поверх облачка."""
    if dt < 0:
        return
    k = ease_out(dt / 0.1)
    d = ImageDraw.Draw(img)
    for (ax, ay, bx, by), kk in (((-1, -1, 1, 1), k), ((1, -1, -1, 1), ease_out((dt - 0.08) / 0.1))):
        if kk <= 0:
            continue
        a = (cx + ax * w / 2, cy + ay * h / 2)
        b = (a[0] + (cx + bx * w / 2 - a[0]) * kk, a[1] + (cy + by * h / 2 - a[1]) * kk)
        d.line([(a[0] + 8, a[1] + 8), (b[0] + 8, b[1] + 8)], fill=K.BLACK, width=22)
        d.line([a, b], fill=K.RED, width=22)


def head_task(img, S, t, f):
    """В шапке сама задача листком с клеткой: на «Да?» в клетке встаёт галочка (счёт на табло при этом 0:3)."""
    T, TX = S['T'], S['TX']
    dt = t - T['score']
    lines = TX['task'].split(' / ')
    sz = 44
    while sz > 26 and max(K.twidth('ps', sz, l) for l in lines) > 560:
        sz -= 2
    w, h = 800, 206
    L = Image.new('RGBA', (w + 12, h + 50), (0, 0, 0, 0))
    d = ImageDraw.Draw(L)
    oy = 38
    d.rectangle([10, oy + 10, w + 10, oy + h + 10], fill=(0, 0, 0, 255))
    d.rectangle([0, oy, w, oy + h], fill=OLIVE)
    d.rectangle([10, oy + 10, w - 10, oy + h - 10], fill=PAPER)
    d.rectangle([34, oy + 42, 156, oy + 164], fill=INK)
    d.rectangle([46, oy + 54, 144, oy + 152], fill=(255, 252, 240))
    lh = sz + 20
    ty = oy + h / 2 - (lh * len(lines) - 20) / 2
    for i, l in enumerate(lines):
        K.text(d, 'ps', sz, 196, int(ty + i * lh), l, INK)
    dy_ = t - T['yes']
    if dy_ >= 0:
        tick(d, 34, oy + 42, 122, K.WHITE if dy_ < 0.07 else K.GREEN)
    s = min(1.06, K.spring(dt, 10, 16))
    if dy_ >= 0:
        s *= K.bump(dy_, 0.3, 0.12)
    K.paste_scaled(img, L, K.ZC + 6, 398, s)
    if dy_ >= 0:
        V4.sparks(ImageDraw.Draw(img), 200, 400, dy_, 150, 8, 0.5)


def header(img, S, t, f):
    """Одна надпись за раз: с кадра 0 жёлтая 1 и «ЗАДАЧА НА ИГРУ»; мечты облачком, плашка шага, задача с клеткой."""
    TX, T = S['TX'], S['T']
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, HEAD_B], fill=K.BG)
    d.rectangle([0, HEAD_B, W, TOP], fill=K.SEP)
    final = t >= T['card']
    K.draw_tag(d, S['L']['tag_final'] if final else S['L']['tag'], blink_on=(f // 15) % 2 == 0)
    if final:
        V7._v4head(img, V4._head_num, TX['head'], t, T['card'], False)
    elif t < T['dream1']:
        V7._v4head(img, V4._head_num, TX['head'], t, 0.0, True)
        V4.sparks(ImageDraw.Draw(img), 250, 420, t - T['one'], 130, 6, 0.4)       # цифра 1 искрит на слове «одну»
    elif t < T['dream2']:
        V7.head_cloud(img, S, t, f, TX['d1'], 'light', T['dream1'], tail_to=(700, 700), size=56)
        cross(img, t - T['no1'])
    elif t < T['wish']:
        V7.head_cloud(img, S, t, f, TX['d2'], 'light', T['dream2'], tail_to=(800, 700), size=56)
        cross(img, t - T['no2'])
    elif t < T['job']:
        dw = t - T['wish']
        if dw < 0.3:
            K.burst(ImageDraw.Draw(img), K.ZC, 428, dw / 0.3, n=12, r0=30, r1=170)
        plate(img, TX['wish'], dw - 0.1)
    elif t < T['pass']:
        V7._v4head(img, V4._head_num, TX['head'], t, T['job'], False)
    elif t < T['open']:
        plate(img, TX['pl_pass'], t - T['pass'])
    elif t < T['test']:
        plate(img, TX['pl_open'], t - T['open'])
    elif t < T['score']:
        plate(img, TX['pl_test'], t - T['test'])
    elif t < T['yours']:
        head_task(img, S, t, f)
    elif t < T['game']:
        plate(img, TX['pl_yours'], t - T['yours'])
    else:
        game_tall(img, S, t, f)
        near_board(img)


# ---------------------------------------------------------------- сцены
def sc_mess(img, S, t, f):
    """Не можешь настроиться на игру? Малой крупно перед игрой, в голове каша: хочет всё сразу. Он растерян,
    не испуган: стоит ровно, брови вверх, взгляд ходит от мысли к мысли. Значки встают по одному, облачко растёт.
    Камера едет вдоль борта."""
    bg(img, t, 'calm', drift=30 + t * 46)
    dx, dy = mess_look(t)
    n = sum(1 for i in range(len(MESS)) if t >= mess_born(i))
    maloy(img, t, f, 'stand_kit', 'wow', mouth=n >= 8, cx=300 + dx, px=PXC, top=626 + 13, dy=dy)
    grow = sum(min(1.0, K.spring(t - mess_born(i), 9, 14)) for i in range(len(MESS)) if t >= mess_born(i)) / len(MESS)
    mess_cloud(img, t, 742, 800, 0.66 + 0.36 * grow, tail=(470, 730), age=t)


def sc_answer(img, S, t, f):
    """Поставь себе... Ответ сразу: Дед крупно, палец вверх. Малой с кашей в голове смотрит на него из-за борта."""
    T = S['T']
    dt = t - T['ans']
    bg(img, t, 'calm', drift=dt * 14)
    maloy(img, t, f, 'stand_kit', 'wow', cx=812 - int(8 * smooth(dt / 0.3)), top=MAL_TOP + 62)
    mess_cloud(img, t, 800, 700, 0.5, tail=(812, 812))
    ded_lib(img, S, t, f, ['ded_palec_1', 'ded_palec_2'], fps=5, cx=340, px=11, top=606 + int(22 * (1 - ease_out(dt / 0.16))))


def sc_one(img, S, t, f):
    """...одну маленькую задачу! Каша лопается, в голове остаётся один листок с одной клеткой.
    На «маленькую» листок сжимается: задача маленькая."""
    T = S['T']
    dt = t - T['one']
    bg(img, t, 'calm', drift=dt * 20)
    maloy(img, t, f, 'stand_kit', 'wow' if dt < 1.2 else 'norm', cx=300, px=PXC, top=626 + 13, dy=hop(dt, 0.26, 36))
    d = ImageDraw.Draw(img)
    cx, cy = 742, 800
    if dt < 0.3:
        K.burst(d, cx, cy, dt / 0.3, col=(62, 56, 86), col2=(140, 130, 170), n=16, r0=40, r1=250)
    a = dt - 0.08
    if a > 0:
        s = min(1.1, K.spring(a, 9, 15))
        cloud_tail(d, 'light', (cx - 120, cy + 130), (470, 720))
        K.paste_scaled(img, cloud_blank(396, 312, 'light'), cx, cy + int(5 * math.sin(t * 4)), s)
        ds = t - T['small']
        ts = 0.92 if ds < 0 else 0.92 - 0.3 * min(1.12, K.spring(ds, 9, 16))
        K.paste_scaled(img, ticket_layer('blank', False), cx + 4, cy + int(5 * math.sin(t * 4)), ts * min(1.0, s))
        V4.sparks(ImageDraw.Draw(img), cx, cy, a, 250, 8, 0.5)
        V4.sparks(ImageDraw.Draw(img), cx, cy, ds, 170, 6, 0.4)


def sc_dream1(img, S, t, f):
    """«Сыграть хорошо» это не задача. Малой размечтался (мечта облачком в шапке), Дед отмахивается: крест."""
    T = S['T']
    dt, dn = t - T['dream1'], t - T['no1']
    bg(img, t, 'calm', drift=dt * 10)
    if dn < 0:
        ded(img, S, t, f, 'cross', 'norm')
        maloy(img, t, f, 'up', 'joy', dy=hop(dt, 0.26, 30) - 9)
        V4.sparks(ImageDraw.Draw(img), MAL_X - 40, 700, dt - 0.1, 150, 6, 0.5)
    else:
        ded_lib(img, S, t, f, ['ded_mahnul_1', 'ded_mahnul_2', 'ded_mahnul_3', 'ded_mahnul_2'], fps=8, always=dn < 0.6)
        maloy(img, t, f, 'stand_kit', 'sad', dy=int(PX2 * 2 * smooth(dn / 0.3)))


def sc_dream2(img, S, t, f):
    """«Забить пять» тоже. Мечта на всю сцену: табло считает голы до пяти, трибуны прыгают, Малой с рукой вверх."""
    T = S['T']
    dt, dn = t - T['dream2'], t - T['no2']
    bg(img, t, 'cheer', drift=dt * 30)
    tint(img, (150, 120, 230), 0.30)
    n = min(5, 1 + int(max(0.0, dt) / 0.17))
    tablo(img, t, 330, 664, 440, 270, home=str(n), away='0', lamp_on=True, dream=True)
    d = ImageDraw.Draw(img)
    for k in range(7):                                     # блёстки мечты
        a = t * 1.7 + k * 0.9
        if int(t * 6 + k) % 3:
            K.sparkle(d, int(120 + (k * 149) % 860), int(620 + 150 * (0.5 + 0.5 * math.sin(a)) + (k % 3) * 90), 6,
                      K.WHITE if k % 2 else K.YELLOW)
    maloy(img, t, f, 'up', 'joy', cx=800, dy=hop((dt % 0.34), 0.3, 26) - 9 if dn < 0 else -9)


def sc_wish(img, S, t, f):
    """Это мечта. Мечта лопнула: табло пустое, трибуны притихли, а Малой так и стоит с поднятой рукой.
    Дед смотрит на него с прищуром (гэг без слов), рука медленно опускается."""
    T = S['T']
    dt = t - T['wish']
    bg(img, t, 'calm')
    tablo(img, t, 505, 640, 232, 150)
    d = ImageDraw.Draw(img)
    if dt < 0.3:
        K.burst(d, 330, 800, dt / 0.3, col=(200, 180, 250), col2=K.YELLOW, n=16, r0=40, r1=300)
    put(img, V7.lib('ded_prishur'), PX2, DED_X, HEAD_Y + (0 if (f // 12) % 2 else PX2 // 2))
    if dt < 0.62:
        maloy(img, t, f, 'up', 'wow', cx=800, dy=-9)
    else:
        maloy(img, t, f, 'stand_kit', 'sad', cx=800, dy=hop(dt - 0.62, 0.2, -14))


def sc_job(img, S, t, f):
    """Задача такая: Дед крупно, пишет в блокноте. Малой тянется посмотреть."""
    T = S['T']
    dt = t - T['job']
    bg(img, t, 'calm', drift=dt * 12)
    lean = int(48 * smooth(dt / 0.5))
    maloy(img, t, f, 'stand_kit', 'norm', cx=824 - lean, top=MAL_TOP + 40)
    if (f // 5) % 2:
        ded(img, S, t, f, 'note', 'norm', cx=340, px=11, top=606)
    else:
        put(img, V7.lib('ded_bloknot_pishet'), 11, 340, 606 + (0 if (f // 12) % 2 else 5))


def _dot(d, x, y, r, col):
    d.ellipse([x - r - 6, y - r - 6, x + r + 6, y + r + 6], fill=INK)
    d.ellipse([x - r, y - r, x + r, y + r], fill=col)


def _dash(d, a, b, k, col=(96, 100, 120), w=8, dash=26, gap=16):
    ln = math.hypot(b[0] - a[0], b[1] - a[1])
    ux, uy = (b[0] - a[0]) / ln, (b[1] - a[1]) / ln
    p = 0.0
    while p < ln * k:
        e = min(p + dash, ln * k)
        d.line([(a[0] + ux * p, a[1] + uy * p), (a[0] + ux * e, a[1] + uy * e)], fill=col, width=w)
        p += dash + gap


def sc_scheme(img, S, t, f):
    """Отдал пас, сразу открылся. Страница блокнота Деда, вид сверху: я (жёлтый) отдаю пас партнёру,
    сразу ухожу от соперника (красный крестик) на свободный лёд, шайба возвращается ко мне."""
    T = S['T']
    bg(img, t, 'calm')
    if speaking(S, t) or (f // 9) % 2:
        ded(img, S, t, f, 'note', 'norm', cx=208)
    else:
        put(img, V7.lib('ded_bloknot_pishet'), PX2, 208, HEAD_Y + (0 if (f // 12) % 2 else PX2 // 2))
    x0, y0, x1, y1 = 420, 628, 922, 1076
    d = V7._page(img, x0, y0, x1, y1)
    d.rectangle([x0 + 12, y0 + 40, x1 - 12, y1 - 12], fill=(232, 240, 246))           # лёд на странице
    d.rectangle([x0 + 12, y0 + 248, x1 - 12, y0 + 260], fill=(120, 170, 214))         # синяя линия
    A0, A1, B, OP = (x0 + 112, y0 + 356), (x0 + 318, y0 + 132), (x0 + 400, y0 + 352), (x0 + 124, y0 + 196)
    dp, do = t - T['pass'], t - T['open']
    for sx, sy in ((-1, -1), (1, -1)):                                               # соперник: красный крестик
        d.line([(OP[0] + sx * 30 + 5, OP[1] + sy * 30 + 5), (OP[0] - sx * 30 + 5, OP[1] - sy * 30 + 5)], fill=INK, width=18)
    for sx, sy in ((-1, -1), (1, -1)):
        d.line([(OP[0] + sx * 30, OP[1] + sy * 30), (OP[0] - sx * 30, OP[1] - sy * 30)], fill=K.RED, width=18)
    km = ease_out(do / 0.42) if do >= 0 else 0.0
    me = (A0[0] + (A1[0] - A0[0]) * km, A0[1] + (A1[1] - A0[1]) * km)
    if dp >= 0:                                                                       # пас партнёру
        _dash(d, (A0[0] + 44, A0[1]), (B[0] - 46, B[1]), clamp(dp / 0.28))
    if do >= 0:                                                                       # путь на свободный лёд
        d.ellipse([A0[0] - 32, A0[1] - 32, A0[0] + 32, A0[1] + 32], outline=(150, 150, 140), width=6)
        if km > 0.15:
            d.line([(A0[0] + 26, A0[1] - 30), (me[0] - 22, me[1] + 26)], fill=INK, width=12)
        if do > 0.42 and (int(t / 0.3) % 2 == 0 or do < 0.9):
            d.ellipse([A1[0] - 58, A1[1] - 58, A1[0] + 58, A1[1] + 58], outline=K.RED, width=8)
    bb = 1.0 + (0.18 if 0.38 <= dp < 0.5 else 0)
    _dot(d, B[0], B[1], int(34 * bb), TEAL)
    _dot(d, int(me[0]), int(me[1]), 34 + (4 if 0 <= do < 0.42 else 0), K.YELLOW)
    back = do - 0.5                                                                   # шайба обратно: открыт
    if back >= 0:
        _dash(d, (B[0] - 30, B[1] - 40), (A1[0] + 30, A1[1] + 38), clamp(back / 0.25))
    if dp >= 0:
        if back >= 0:
            kb = ease_out((back - 0.05) / 0.35)
            px_, py_ = B[0] - 30 + (A1[0] + 46 - (B[0] - 30)) * kb, B[1] - 46 + (A1[1] + 30 - (B[1] - 46)) * kb
        else:
            kp = ease_out((dp - 0.06) / 0.36)
            px_, py_ = A0[0] + 50 + (B[0] - 56 - A0[0] - 50) * kp, A0[1] - 2
        d.rectangle([px_ - 20, py_ - 12, px_ + 20, py_ + 12], fill=(12, 10, 18))
        d.rectangle([px_ - 20, py_ - 12, px_ + 20, py_ - 6], fill=(90, 86, 110))
        if back >= 0.4 and int(t / 0.25) % 2 == 0:
            K.sparkle(d, int(A1[0] - 70), int(A1[1] - 50), 6, K.RED)


def sc_test(img, S, t, f):
    """Проверка простая: Дед крупно с листом состава, Малой подался к нему: слушает."""
    T = S['T']
    dt = t - T['test']
    bg(img, t, 'calm', drift=dt * 10)
    lean = int(40 * smooth(dt / 0.4))
    maloy(img, t, f, 'stand_kit', 'norm' if dt < 0.9 else 'stern', cx=830 - lean, top=MAL_TOP + 30)
    ded(img, S, t, f, 'paper', 'norm', cx=340, px=11, top=606 + int(20 * (1 - ease_out(dt / 0.16))))


def sc_hold(img, S, t, f):
    """...её можно выполнить... Малой держит свой листок (поза художницы с листом). Рядом тот же листок крупно:
    клетка пустая, под вопросом."""
    T = S['T']
    dt = t - T['score']
    bg(img, t, 'calm', drift=dt * 26)
    put(img, K.figure('hero', 'stand_kit_note', 'norm', False), PX2, 250, 630 + (0 if (f // 14) % 2 else 4) + hop(dt, 0.24, 24))
    s = min(1.08, K.spring(dt - 0.06, 9, 15)) * 1.25
    ang = 4 * math.sin(t * 3) * max(0.0, 1 - dt / 1.2) - 3
    K.paste_scaled(img, ticket_layer('plan', False, int(t / 0.3) % 2 == 0), 700, 840, s, ang)


def sc_tablo(img, S, t, f):
    """...даже при счёте ноль три? Табло арены: на словах «ноль три» цифра гостей перекидывается на 3, фонарь,
    трибуны гудят. Малой вздрогнул."""
    T = S['T']
    dz = t - T['zero3']
    bg(img, t, 'boo' if dz >= 0 else 'calm', drift=(t - T['at3']) * 16)
    if dz >= 0:
        V4.red_wash(img, t, 350, TOP, LEDGE, 0.30)
    sh = int(8 * math.sin(dz * 70) * max(0.0, 1 - dz / 0.3)) if dz >= 0 else 0
    tablo(img, t, 350 + sh, 668, 500, 300, away='3', lamp_on=dz >= 0, flip_dt=dz)
    if dz < 0:
        maloy(img, t, f, 'stand_kit', 'norm', cx=838)
    else:
        maloy(img, t, f, 'stand_kit', 'wow' if dz < 0.4 else 'sad', cx=838, dy=hop(dz, 0.26, 40), tremble=dz > 0.4)


def sc_yes(img, S, t, f):
    """Да? Малой крупно кивает: задача выполнена и при 0:3. Табло за спиной всё те же 0:3, в шапке галочка."""
    T = S['T']
    dt = t - T['yes']
    bg(img, t, 'boo', dim=0.9)
    V4.red_wash(img, t, 760, TOP, LEDGE, 0.26)
    tablo(img, t, 760, 652, 330, 200, away='3', lamp_on=True)
    maloy(img, t, f, 'stand_kit', 'stern', cx=300, px=PXC, top=626 + 13, dy=-hop(dt, 0.3, 30))
    V4.sparks(ImageDraw.Draw(img), 300, 800, dt, 300, 8, 0.45)


def sc_yours(img, S, t, f):
    """Значит, она твоя. Дед показывает на Малого, у Малого в руках листок с галочкой."""
    T = S['T']
    dt = t - T['yours']
    bg(img, t, 'calm', drift=dt * 10)
    ded(img, S, t, f, 'point', 'smirk', top=HEAD_Y + hop(dt, 0.24, 18))
    dy = hop(dt - 0.1, 0.26, 30)
    bob = 0 if (f // 14) % 2 else 4
    x0, y0, x1, y1 = put(img, K.figure('hero', 'stand_kit_note', 'smirk', False), PX2, MAL_X, 630 + bob + dy)
    d = ImageDraw.Draw(img)
    tick(d, x0 + 12 * PX2 + 6, y0 + 33 * PX2, 100)          # галочка на его листке
    V4.sparks(d, MAL_X, 960, dt - 0.1, 230, 8, 0.5)


TALL = V7.TALL


def sc_game(img, S, t, f):
    """Обычный кадр под высоким: его целиком закрывает game_tall (рисуется после шапки)."""
    bg(img, t, 'calm')


def game_tall(img, S, t, f):
    """Одна задача, и голова в игре с первой смены. Высокий кадр: Малой в рост на льду (позы художницы с клюшкой).
    Над ним одна чистая мысль: листок с галочкой. На «голова в игре» мысль влетает в голову, Малой встаёт в стойку,
    трибуны оживают, встаёт плашка."""
    T, TX = S['T'], S['TX']
    dt, dh = t - T['game'], t - T['head']
    V7.arena_tall(img, t, 'cheer' if dh >= 0 else 'calm', drift=dt * 16)
    squat = dh >= 0.12
    dy = hop(dh - 0.12, 0.26, 22) if dh >= 0.12 else 0
    V7.hero_ice(img, V7.P_SQUAT if squat else V7.P_STAND, dy=dy)
    d = ImageDraw.Draw(img)
    head = (330, 470)
    if dh < 0.22:                                          # одна мысль вместо каши
        k = ease_out(dh / 0.22) if dh >= 0 else 0.0
        s = min(1.08, K.spring(dt, 9, 15)) * (1 - 0.8 * k)
        cx, cy = 700 + (head[0] - 700) * k, 520 + (head[1] - 520) * k + int(6 * math.sin(t * 4))
        if dh < 0:
            cloud_tail(d, 'light', (600, 620), (430, 560))
        K.paste_scaled(img, cloud_blank(396, 312, 'light'), cx, cy, s)
        K.paste_scaled(img, ticket_layer('plan', True), cx + 4, cy, 0.9 * s)
    else:
        V4.sparks(d, head[0], head[1] + 40, dh - 0.22, 260, 9, 0.5)
        V4.chips(d, 300, V7.FEET - 6, dh - 0.14, 12, 5, 150)
        a = dh - 0.24
        lines = TX['pl_game'].split(' / ')
        maxw, sz = 424, 60
        while sz > 26 and max(K.twidth('ps', sz, l) for l in lines) > maxw - 44:
            sz -= 2
        lh = sz + 22
        pw, ph = maxw, lh * len(lines) + 34
        Lr = Image.new('RGBA', (pw + 12, ph + 12), (0, 0, 0, 0))
        dd = ImageDraw.Draw(Lr)
        dd.rectangle([10, 10, pw + 10, ph + 10], fill=K.BLACK)
        dd.rectangle([0, 0, pw, ph], fill=K.WHITE if a < 0.08 else K.YELLOW)
        for j, l in enumerate(lines):
            K.text(dd, 'ps', sz, pw / 2 + 2, 24 + j * lh, l, K.INK, 'c')
        K.paste_scaled(img, Lr, 714, 516, min(1.08, K.spring(a, 10, 16)))


SHOTS = [('mess', sc_mess), ('ans', sc_answer), ('one', sc_one), ('dream1', sc_dream1), ('dream2', sc_dream2),
         ('wish', sc_wish), ('job', sc_job), ('pass', sc_scheme), ('test', sc_test), ('score', sc_hold),
         ('at3', sc_tablo), ('yes', sc_yes), ('yours', sc_yours), ('game', sc_game), ('card', V7.card)]


def marks(spec, lang, clock):
    T = {k: clock.at(v, lang) for k, v in spec['marks'].items()}
    T['mess'] = 0.0
    return T


def frame(spec, lang, L, clock, timing, t, f):
    """Кадр без субтитров, рамки и кинескопа (их кладёт build_tryuk). Возвращает (картинка, это_финал).
    Склейки чистые, без вспышек. На заставке возвращает 'outro': окно реплики не рисуется."""
    T = marks(spec, lang, clock)
    T['outro'] = timing.get('outro_at', 1e9)
    S = {'T': T, 'TX': spec['text'][lang], 'lang': lang, 'L': L, 'timing': timing}
    img = Image.new('RGB', (W, H), K.BG)
    if t >= T['outro']:
        V7.outro(img, S, t, f)
        return img, 'outro'
    cur = SHOTS[0]
    for sh in SHOTS:
        if T[sh[0]] <= t + 1e-6:
            cur = sh
    cur[1](img, S, t, f)
    final = t >= T['card']
    near_board(img, 0.84 if final else 1.0)
    header(img, S, t, f)
    return img, final
