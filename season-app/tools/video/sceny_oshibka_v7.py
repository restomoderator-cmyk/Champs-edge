"""Режиссура трюка 3 «Ошибка: урок понял, дай шайбу», версия 7 (16.12.2026, Fable).

Против версии 6: на «Попросил шайбу» отдельный высокий кадр (сцена занимает и шапку): Малой в рост на льду,
позы художницы с клюшкой (стоит, присед), шайба приезжает по льду на крюк; заставка «СЕЗОН СКОРО» стоит
по центру кадра, фон приглушён ровно по всему кадру.

Против версии 5: чистые склейки без белых вспышек; одна надпись за раз (мысль Малого стоит в шапке вместо
заголовка, над спрятавшимся Малым тучка без слов, на табло только счёт); начало живее (камера едет вдоль борта,
цифра на табло перекидывается, Малой хватается за голову); после шпаргалки фирменная заставка «СЕЗОН СКОРО».

Формат трюков 1 и 2 (сверено с настоящими вышедшими роликами с Диска, а не с копией):
шапка с биркой и одной надписью, под ней сцена с Дедом и Малым, окно реплики, внизу борт скамейки.
Героев по льду программа НЕ катает: нет бега, бросков и падений. Ситуацию показывают крупные лица
с эмоциями, жесты Деда, табло, облачко мысли, схема приёма в блокноте Деда и плашки.

Раскладка кадра 1080x1920 (как в трюке 2, безопасное поле 12-72 % по высоте):
  12-568    шапка: бирка рубрики (y 232) и ОДНА надпись (цифра с заголовком, плашка, шаги 1-2-3)
  576-1104  сцена: трибуны, дальний борт, полоска льда; герои по пояс за ближним бортом, 9-13 точек на пиксель
  1104-1920 ближний борт скамейки: на нём окно реплики Деда (1172-1375), ниже клюшки, ящик с бутылками, пол
Герои только из спрайтов художницы (assets/ch_*, fc_*) и из жестов Деда kadry-lib (взмах, палец, хлопок).
Кодом рисуются предметы: табло, фонарь, шайба, облачко, пузырь крика, страница блокнота со схемой, борт.

Подключается ключом описания "director": "sceny_oshibka_v7". Метки времени: "marks" в описании.
"""
import math, os
from functools import lru_cache
from PIL import Image, ImageDraw
import kadry as K
import sceny_oshibka as V4          # общие мелочи: трибуны, облачко, пузырь, искры, шапка

W, H = K.W, K.H
HEAD_B, TOP, LEDGE = 568, 576, 1104
ICE_Y = TOP + 404                   # верх полоски льда
LIB = os.path.join(K.HERE, 'kadry-lib')
q, clamp, ease_out, smooth, hop = V4.q, V4.clamp, V4.ease_out, V4.smooth, V4.hop
PX2 = 9                             # двое в кадре
PXC = 13                            # крупно Малой
DED_X, MAL_X = 232, 772
HEAD_Y = 612                        # верх головы Деда в кадре на двоих


@lru_cache(maxsize=64)
def lib(name):
    return Image.open(os.path.join(LIB, name + '.png')).convert('RGBA')


def talk(S, t, f):
    return V4.talk(S, t, f)


def speaking(S, t):
    return any(w['start'] <= t <= w['end'] for p in S['timing']['phrases'] for w in p['words'])


# ---------------------------------------------------------------- фон и предметы
def bg(img, t, mood='calm', dim=1.0, drift=0.0):
    """Арена за спинами героев: трибуны, дальний борт с рекламой, полоска льда."""
    d = ImageDraw.Draw(img)
    V4.crowd(img, mood, t, TOP, 300, 5, drift, 0.78 * dim)
    def c(col):
        return tuple(int(v * dim) for v in col)
    d.rectangle([0, TOP + 300, W, TOP + 318], fill=c((82, 94, 127)))
    d.rectangle([0, TOP + 318, W, ICE_Y], fill=c((90, 106, 135)))
    cols = [(110, 71, 80), (54, 112, 118), (140, 120, 70)]
    x, i = -int(drift * 1.4) % 396 - 396, 0
    while x < W:
        d.rectangle([x + 54, TOP + 334, x + 306, TOP + 372], fill=c(cols[i % 3]))
        x += 396
        i += 1
    d.rectangle([0, ICE_Y - 18, W, ICE_Y - 8], fill=c((170, 150, 90)))
    d.rectangle([0, ICE_Y - 8, W, ICE_Y], fill=c((138, 109, 74)))
    d.rectangle([0, ICE_Y, W, LEDGE], fill=c(K.ICE))
    d.rectangle([0, ICE_Y, W, ICE_Y + 8], fill=c((188, 200, 216)))
    for k, (sx, ln) in enumerate(((60, 90), (330, 60), (560, 120), (850, 72), (200, 48), (700, 84))):
        y = ICE_Y + 22 + (k % 3) * 24
        d.rectangle([sx, y, sx + ln, y + 3], fill=c((190, 202, 219)))


def near_board(img, dim=1.0):
    """Ближний борт скамейки: герои стоят за ним по пояс, на нём окно реплики."""
    d = ImageDraw.Draw(img)
    def c(col):
        return tuple(int(v * dim) for v in col)
    d.rectangle([0, LEDGE, W, LEDGE + 20], fill=c((196, 206, 222)))
    d.rectangle([0, LEDGE + 20, W, LEDGE + 28], fill=c((82, 94, 127)))
    d.rectangle([0, LEDGE + 28, W, 1724], fill=c((47, 53, 85)))
    for x in (0, 360, 720, 1074):
        d.rectangle([x, LEDGE + 28, x + 5, 1724], fill=c((62, 74, 96)))
    for x, col in ((90, (110, 71, 80)), (438, (54, 112, 118)), (786, (140, 120, 70))):
        d.rectangle([x, 1424, x + 204, 1466], fill=c(col))
    d.rectangle([0, 1724, W, 1754], fill=c((170, 150, 90)))
    d.rectangle([0, 1754, W, 1762], fill=c((138, 109, 74)))
    d.rectangle([0, 1762, W, H], fill=c((33, 29, 49)))
    for k in range(3):
        d.rectangle([0, 1790 + k * 44, W, 1793 + k * 44], fill=c((38, 34, 56)))
    for sx in (156, 222, 288):                                       # клюшки у борта
        for k in range(22):
            d.rectangle([sx + k * 3, 1500 + k * 12, sx + k * 3 + 8, 1500 + k * 12 + 12], fill=c((176, 104, 70)))
        d.rectangle([sx + 60, 1756, sx + 120, 1768], fill=c((30, 28, 40)))
        d.rectangle([sx - 2, 1500, sx + 10, 1524], fill=c((230, 230, 240)))
    d.rectangle([560, 1640, 842, 1756], fill=c((54, 51, 66)))        # ящик с бутылками
    d.rectangle([560, 1640, 842, 1654], fill=c((90, 103, 129)))
    for k in range(4):
        x = 590 + k * 60
        d.rectangle([x, 1606, x + 24, 1640], fill=c((60, 150, 160)))
        d.rectangle([x + 6, 1592, x + 18, 1606], fill=c((230, 220, 190)))


def put(img, fig, px, cx, top, flip=False, crop_b=LEDGE + 2):
    """Спрайт в размере px, верх рисунка в top. Ниже crop_b срезается (герой за бортом). Возвращает рамку."""
    if flip:
        fig = fig.transpose(Image.FLIP_LEFT_RIGHT)
    fig = fig.crop(fig.getbbox())
    big = fig.resize((fig.width * px, fig.height * px), Image.NEAREST)
    x0, y0 = int(cx - big.width / 2), int(top)
    if y0 >= crop_b:
        return x0, y0, x0 + big.width, y0
    if y0 + big.height > crop_b:
        big = big.crop((0, 0, big.width, crop_b - y0))
    if y0 < TOP:
        big = big.crop((0, TOP - y0, big.width, big.height))
        y0 = TOP
    img.paste(big, (x0, y0), big)
    return x0, y0, x0 + big.width, y0 + big.height


def scoreboard(img, S, t, cx, top, w, h, away=1, lamp_on=False, flip_dt=None, hot=False):
    """Табло арены (предмет): висит на тросах, счёт 0:1 не в нашу пользу, над ним красный фонарь.
    flip_dt: секунд с момента, когда цифра гостей перекинулась (вспышка)."""
    d = ImageDraw.Draw(img)
    x0, x1 = int(cx - w / 2), int(cx + w / 2)
    u = max(4, q(w / 40, 2))
    for x in (x0 + 5 * u, x1 - 6 * u):
        d.rectangle([x, TOP, x + u, top], fill=(40, 40, 56))
    lw = 3 * u                                                        # фонарь
    blink = lamp_on and int(t / 0.16) % 2 == 0
    col = (255, 70, 70) if blink else ((150, 34, 40) if lamp_on else (86, 44, 52))
    d.rectangle([cx - lw, top - 3 * u, cx + lw, top], fill=(52, 48, 66))
    d.rectangle([cx - lw + u, top - 7 * u, cx + lw - u, top - 3 * u], fill=col)
    if blink:
        d.rectangle([cx - lw + 2 * u, top - 6 * u, cx - lw + 3 * u, top - 5 * u], fill=(255, 200, 190))
        for a in range(0, 360, 45):
            r = 11 * u
            px, py = cx + math.cos(math.radians(a)) * r, top - 5 * u + math.sin(math.radians(a)) * r * 0.7
            d.rectangle([q(px, u) - u // 2, q(py, u) - u // 2, q(px, u) + u // 2, q(py, u) + u // 2], fill=(255, 96, 90))
    d.rectangle([x0 + u, top + u, x1 + u, top + h + u], fill=K.BLACK)
    d.rectangle([x0, top, x1, top + h], fill=(98, 106, 140))
    d.rectangle([x0 + u, top + u, x1 - u, top + h - u], fill=(14, 14, 24))
    ds = q(h * 0.52, 2)
    dy = top + (h - ds) // 2 + u
    K.text(d, 'ps', ds, x0 + w * 0.27, dy, '0', K.YELLOW, 'c')
    K.text(d, 'ps', int(ds * 0.7), cx + 2, dy + ds * 0.15, ':', (150, 160, 190), 'c')
    fl = flip_dt is not None and 0 <= flip_dt < 0.12
    pulse = hot and int(t / 0.3) % 2 == 0
    acol = K.WHITE if fl else (K.RED if (flip_dt is None or flip_dt >= 0) else K.YELLOW)
    n = str(away) if (flip_dt is None or flip_dt >= 0) else '0'
    sz = ds + (q(ds * 0.16, 2) if (fl or pulse) else 0)
    roll = 0
    if flip_dt is not None and 0 <= flip_dt < 0.14:      # цифра перекидывается сверху
        roll = -int((1 - flip_dt / 0.14) * ds * 0.5)
    K.text(d, 'ps', sz, x0 + w * 0.73, dy - (sz - ds) // 2 + roll, n, acol, 'c')


def puck(d, x, y, s=1.0):
    V4.puck(d, x, y, s)


def sweat(d, x, y, t):
    kd = (t * 1.3) % 1.0
    yy = y + int(kd * 90)
    d.rectangle([x, yy, x + 14, yy + 14], fill=(150, 214, 255))
    d.rectangle([x, yy - 10, x + 8, yy], fill=(150, 214, 255))


def ded(img, S, t, f, pose, face='norm', cx=DED_X, px=PX2, top=HEAD_Y, mouth=None):
    bob = 0 if (f // 12) % 2 else px // 2
    m = talk(S, t, f) if mouth is None else mouth
    return put(img, K.figure('grandfather', pose, face, m), px, cx, top + bob)


def ded_lib(img, S, t, f, frames, fps=6, cx=DED_X, px=PX2, top=HEAD_Y, always=False):
    """Жест Деда из kadry-lib: кадры идут, пока он говорит (или всегда); в паузе первый кадр."""
    i = int(t * fps) % len(frames) if (always or speaking(S, t)) else 0
    bob = 0 if (f // 12) % 2 else px // 2
    return put(img, lib(frames[i]), px, cx, top + bob)


def maloy(img, t, f, pose, face, mouth=False, cx=MAL_X, px=PX2, top=None, tremble=False, dy=0):
    if top is None:
        top = HEAD_Y + 12 * px                    # Малой ниже Деда: один масштаб, Дед взрослый
    dx = (px // 2 if (f // 2) % 2 else -(px // 2)) if tremble else 0
    bob = 0 if (f // 14) % 2 else px // 2
    return put(img, K.figure('hero', pose, face, mouth), px, cx + dx, top + bob + dy)


def maloy_close(img, t, f, face, mouth=False, tremble=False, dy=0):
    return maloy(img, t, f, 'stand_kit', face, mouth, cx=300, px=PXC, top=626, tremble=tremble, dy=dy)


HID_TOP = LEDGE - 62            # спрятался: над бортом только руки на голове и макушка


# ---------------------------------------------------------------- шапка
def _v4head(img, fn, *a):
    tmp = Image.new('RGB', (W, 520), K.BG)
    fn(tmp, *a)
    img.paste(tmp.crop((0, 284, W, 476)), (0, 338))


def _head_text(img, lines, t0, t, tilt=0.0, col=K.CREAM, size=56, sway=False):
    sz = size
    while sz > 32 and max(K.twidth('ps', sz, l) for l in lines) > K.SX1 - K.SX0 - 20:
        sz -= 4
    lh = sz + 24
    L = Image.new('RGBA', (W, lh * len(lines) + 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(L)
    for i, l in enumerate(lines):
        K.text(d, 'ps', sz, W / 2, 16 + i * lh, l, col, 'c', (K.BLACK, 6))
    s = min(1.08, K.spring(t - t0, 10, 16))
    ang = tilt + (1.5 * math.sin((t - t0) * 6) if sway else 0)
    K.paste_scaled(img, L, K.ZC, 432, s, ang)


def _steps(img, S, t, f):
    """Квадраты 1-2-3. Название шага пишется рядом, только если в сцене этих слов нет (одна надпись за раз)."""
    TX, T, lang = S['TX'], S['T'], S['lang']
    tx = dict(TX)
    tx['c1'] = ' '
    if TX['call'] != '!':
        tx['c3'] = ' '
    _v4head(img, V4._head_steps, tx, t, T)
    if T['s1'] <= t < T['s2']:                    # на шаге 1 рядом с квадратами мысль Малого
        if t < T['lesson']:
            head_cloud(img, S, t, f, TX['bad'], 'dark', T['s1'] + 0.2, cx=712, tail_to=(560, 640), size=52, maxw=420)
        else:
            dl = t - T['lesson']
            if dl < 0.3:
                K.burst(ImageDraw.Draw(img), 712, 428, dl / 0.3, col=(62, 56, 86), col2=(140, 130, 170), n=12, r0=30, r1=150)
            head_cloud(img, S, t, f, TX['good'], 'light', T['lesson'] + 0.06, cx=712, tail_to=(560, 640), size=52, maxw=420)


def header(img, S, t, f):
    TX, T = S['TX'], S['T']
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, HEAD_B], fill=K.BG)
    d.rectangle([0, HEAD_B, W, TOP], fill=K.SEP)
    final = t >= T['card']
    K.draw_tag(d, S['L']['tag_final'] if final else S['L']['tag'], blink_on=(f // 15) % 2 == 0)
    if final:
        _v4head(img, V4._head_num, TX['head'], t, T['card'], False)
    elif t < T['cloud']:
        _v4head(img, V4._head_num, TX['head'], t, 0.0, True)
    elif t < T['hide']:
        head_cloud(img, S, t, f, TX['bad'], 'dark', T['cloud'], tail_to=(560, 640))
    elif t < T['joke']:
        _head_text(img, TX['hiding'].split(' / '), T['hide'] + 0.5, t)
    elif t < T['answer']:
        _head_text(img, TX['joke'].split(' / '), T['joke'], t, tilt=-3.0, col=K.WHITE, sway=True)
    elif t < T['three']:
        _v4head(img, V4._head_plate, TX, t, T)
    elif t < T['ask']:
        _steps(img, S, t, f)
    else:
        fix_tall(img, S, t, f)
        near_board(img)


def outro(img, S, t, f):
    """Фирменная заставка «СЕЗОН СКОРО» / "SEASON'S COMING": арена во весь кадр приглушена ровно, надпись крупно
    и точно по центру кадра (x = 540, y = 960), под ней адрес канала. Потом щелчок и кинескоп."""
    T, TX = S['T'], S['TX']
    dt = t - T['outro']
    d = ImageDraw.Draw(img)
    for y in range(12, H, 700):                           # трибуны ровно во весь кадр
        V4.crowd(img, 'cheer', t, y, min(700, H - y), 12, dt * 20 + y, 0.78)
    dark = Image.new('RGB', img.size, (10, 9, 20))
    img.paste(Image.blend(img, dark, 0.6 * clamp(0.6 + dt / 0.2)))
    d = ImageDraw.Draw(img)
    K.draw_tag(d, S['L']['tag_final'], blink_on=(f // 15) % 2 == 0)
    cx = W // 2
    o1, o2 = TX['o1'], TX['o2']
    sz = 152
    while K.twidth('ps', sz, o1) > 800:
        sz -= 4
    ps, hs = 88, 44
    h1, h2, h3, g1, g2 = sz, ps + 64, hs + 44, 56, 64        # высоты трёх строк и зазоры
    y0 = (H - (h1 + g1 + h2 + g2 + h3)) // 2                 # блок стоит по центру кадра по вертикали
    L1 = Image.new('RGBA', (int(K.twidth('ps', sz, o1)) + 40, sz + 40), (0, 0, 0, 0))
    K.text(ImageDraw.Draw(L1), 'ps', sz, L1.width / 2, 12, o1, K.CREAM, 'c', (K.BLACK, 12))
    K.paste_scaled(img, L1, cx + 6, y0 + h1 // 2 + 6, min(1.08, K.spring(dt, 9, 15)))
    a = dt - 0.14
    if a >= 0:                                           # жёлтая плашка, как в трюке 1
        pw = int(K.twidth('ps', ps, o2)) + 96
        L2 = Image.new('RGBA', (pw + 12, ps + 76), (0, 0, 0, 0))
        d2 = ImageDraw.Draw(L2)
        d2.rectangle([12, 12, pw + 11, ps + 75], fill=K.BLACK)
        d2.rectangle([0, 0, pw - 1, ps + 63], fill=K.WHITE if a < 0.08 else K.YELLOW)
        K.text(d2, 'ps', ps, pw / 2 + 4, 34, o2, K.INK, 'c')
        cy2 = y0 + h1 + g1 + h2 // 2
        K.paste_scaled(img, L2, cx + 6, cy2 + 6, min(1.1, K.spring(a, 10, 16)))
        V4.sparks(ImageDraw.Draw(img), cx, cy2 - 80, a, 470, 10, 0.55)
    b = dt - 0.3
    if b >= 0:                                           # адрес канала
        hd = S['L']['handle']
        hw = int(K.twidth('ps', hs, hd)) + 64
        L3 = Image.new('RGBA', (hw, hs + 44), (0, 0, 0, 0))
        d3 = ImageDraw.Draw(L3)
        d3.rectangle([0, 0, hw - 1, hs + 43], fill=K.INK)
        d3.rectangle([0, 0, hw - 1, hs + 43], outline=K.FRAME, width=4)
        K.text(d3, 'ps', hs, hw / 2 + 2, 24, hd, K.YELLOW, 'c')
        K.paste_scaled(img, L3, cx, y0 + h1 + g1 + h2 + g2 + h3 // 2, min(1.06, K.spring(b, 10, 16)))


# ---------------------------------------------------------------- сцены
def sc_goal(img, S, t, f):
    """Привёз гол: на табло 0:1, фонарь, Малой вздрогнул, схватился за голову и сник. Дед рядом, с листом состава.
    Камера всё время едет вдоль борта (фон плывёт за героями)."""
    g = 0.2
    T = S['T']
    bg(img, t, 'boo', drift=30 + t * 42)
    if t >= g:
        V4.red_wash(img, t, 505, TOP, LEDGE, 0.24 + 0.10 * abs(math.sin(t * 5)))
    sh = int(8 * math.sin((t - g) * 70) * max(0.0, 1 - (t - g) / 0.35)) if t >= g else 0
    scoreboard(img, S, t, 505 + sh, 636, 232, 150, lamp_on=t >= g, flip_dt=t - g, hot=t > 1.0)
    V4.flash(img, t - g, 0.16, 0.45, (255, 110, 110), TOP, LEDGE)
    lean = PX2 if t >= T['look'] else 0                   # Дед поворачивается к Малому, когда говорит «и думаешь»
    ded(img, S, t, f, 'paper', 'stern', cx=DED_X + lean, top=HEAD_Y + (PX2 if t >= T['look'] else 0))
    if t < g:
        maloy(img, t, f, 'stand_kit', 'wow', True)
    elif t < 0.62:                                        # вздрогнул
        maloy(img, t, f, 'stand_kit', 'wow', True, dy=hop(t - g, 0.3, 54))
    elif t < T['look']:                                   # схватился за голову
        maloy(img, t, f, 'slump', 'sad', tremble=True, dy=hop(t - 0.62, 0.2, 18))
    else:                                                 # руки упали, сник
        maloy(img, t, f, 'stand_kit', 'sad', tremble=True, dy=PX2 * 2 + int(PX2 * 2 * smooth((t - T['look']) / 0.5)))
        sweat(ImageDraw.Draw(img), MAL_X + 150, 760, t)


def head_cloud(img, S, t, f, label, style, t0, cx=None, tail_to=(360, 640), size=64, maxw=None):
    """Мысль Малого стоит в шапке вместо заголовка: одна надпись за раз. Хвостик спускается к его голове."""
    dc = t - t0
    if dc < 0:
        return
    cx = K.ZC if cx is None else cx
    base = K._cloud_base(label, style, size)
    lim = min((maxw or K.SX1 - K.SX0 - 10) / base.width, 250.0 / base.height, 1.0)
    s = min(1.1, K.spring(dc, 9, 15)) * lim
    cy = 428 + int(5 * math.sin(t * 4))
    d = ImageDraw.Draw(img)
    fill = (62, 56, 86) if style == 'dark' else (255, 250, 236)
    line = (16, 14, 26) if style == 'dark' else (16, 19, 34)
    if s > 0.4:
        for k, r in ((0.55, 16), (0.8, 11), (1.0, 7)):
            px, py = cx + (tail_to[0] - cx) * k, cy + base.height * s * 0.4 + (tail_to[1] - cy - base.height * s * 0.4) * k
            d.rectangle([q(px - r - 6), q(py - r - 6), q(px + r + 6), q(py + r + 6)], fill=line)
            d.rectangle([q(px - r), q(py - r), q(px + r), q(py + r)], fill=fill)
    jit = (4 if (f // 3) % 2 else -4) if style == 'dark' else 0
    K.paste_scaled(img, base, cx + jit, cy, s)


def sc_think(img, S, t, f):
    """Крупно Малой: стыд. Тёмная мысль «Я всех подвёл» встаёт в шапке (рисуется в header)."""
    T = S['T']
    bg(img, t, 'boo', drift=(t - T['think']) * 30)
    V4.red_wash(img, t, 1080, TOP, LEDGE, 0.34)
    dt = t - T['think']
    maloy(img, t, f, 'stand_kit', 'sad', cx=520, px=PXC, top=626, tremble=True, dy=int(26 * (1 - ease_out(dt / 0.18))))
    d = ImageDraw.Draw(img)
    sweat(d, 724, 730, t)


def _hidden(img, t, f, cx=MAL_X, cloud_s=0.85, TX=None, peek=0):
    """Малой спрятался за борт: руки на голове, макушка. Над ним маленькая тёмная тучка."""
    top = HID_TOP - peek
    maloy(img, t, f, 'slump', 'sad', cx=cx, top=top, tremble=peek == 0)
    if TX is not None and cloud_s > 0.05:
        V4.cloud(img, TX['dots'], 'dark', cx - 10, top - 200 + int(6 * math.sin(t * 5)), (cx, top - 20), cloud_s,
                 4 if (f // 3) % 2 else -4, 40)


def sc_hide(img, S, t, f):
    """И прячешься от шайбы: шайба едет мимо по льду, Малой сползает за борт. Дед смотрит на это."""
    T, TX = S['T'], S['TX']
    dt = t - T['hide']
    bg(img, t, 'calm')
    d = ImageDraw.Draw(img)
    k = clamp(dt / 1.5)
    px_ = -60 + 760 * ease_out(k)                       # шайба выкатывается и останавливается: ждёт
    V4.trail(d, int(px_), ICE_Y + 52, 1 if k < 0.8 else 0, 4)
    puck(d, int(px_), ICE_Y + 52, 1.4)
    ded(img, S, t, f, 'paper', 'norm')
    ks = smooth((dt - 0.15) / 0.55)
    top0 = HEAD_Y + 12 * PX2
    top = top0 + (HID_TOP - top0) * ks
    maloy(img, t, f, 'slump', 'sad', top=top, tremble=ks >= 1)
    if ks >= 1:
        s = min(0.9, 0.85 * K.spring(dt - 0.7, 9, 15))
        V4.cloud(img, TX['dots'], 'dark', MAL_X - 10, HID_TOP - 200 + int(6 * math.sin(t * 5)), (MAL_X, HID_TOP - 20), s,
                 4 if (f // 3) % 2 else -4, 40)


def sc_joke(img, S, t, f):
    """Бывает с лучшими из нас: Дед крупно, улыбается и отмахивается. Малой выглядывает из-за борта, тучка съёжилась."""
    T, TX = S['T'], S['TX']
    dt = t - T['joke']
    bg(img, t, 'calm', drift=dt * 10)
    d = ImageDraw.Draw(img)
    puck(d, 700, ICE_Y + 52, 1.4)
    pk = int(118 * ease_out((dt - 0.45) / 0.3))
    top = HID_TOP - pk
    maloy(img, t, f, 'slump', 'wow' if pk > 60 else 'sad', cx=800, top=top)
    s = 0.85 - 0.5 * smooth((dt - 0.5) / 0.6)
    V4.cloud(img, TX['dots'], 'dark', 800, top - 150 + int(6 * math.sin(t * 6)), (800, top - 10), s, 4 if (f // 2) % 2 else -4, 40)
    ded_lib(img, S, t, f, ['ded_mahnul_1', 'ded_mahnul_2', 'ded_mahnul_3', 'ded_mahnul_2'], fps=7, cx=352, px=11, top=606)


def sc_answer(img, S, t, f):
    """Лучший ответ на ошибку: захотеть её исправить. Дед поднял палец, Малой вылез и нахмурился по-боевому."""
    T = S['T']
    dt = t - T['answer']
    bg(img, t, 'calm')
    d = ImageDraw.Draw(img)
    puck(d, 700 - 190 * 0, ICE_Y + 52, 1.4)
    ded_lib(img, S, t, f, ['ded_palec_1', 'ded_palec_2'], fps=5)
    top0 = HEAD_Y + 12 * PX2
    k = min(1.0, K.spring(dt, 9, 13)) if dt < 0.6 else 1.0
    fixed = t >= T['fix']
    top = HID_TOP - 118 + (top0 - (HID_TOP - 118)) * k
    pose = 'slump' if dt < 0.22 else 'stand_kit'
    face = 'stern' if fixed else 'sad'
    maloy(img, t, f, pose, face, top=top if pose == 'stand_kit' else HID_TOP - 118, dy=hop(t - T['fix'], 0.28, 30))
    V4.sparks(ImageDraw.Draw(img), MAL_X, 800, t - T['fix'], 200, 6, 0.45)


def sc_lesson(img, S, t, f):
    """Раз: скажи себе «Урок понял». Тёмная мысль в шапке лопается, на её месте светлая. Малой говорит это сам себе."""
    T = S['T']
    bg(img, t, 'calm', drift=(t - T['s1']) * 24)
    dl = t - T['lesson']
    said = False
    if dl >= 0:
        for w in S['timing']['phrases'][4]['words']:
            if w['start'] >= T['lesson'] - 0.01 and w['start'] <= t <= w['end'] and w['start'] < T['s2'] - 0.3:
                said = (f // 4) % 2 == 0
    maloy(img, t, f, 'stand_kit', 'stern' if dl >= 0 else 'sad', said, cx=520, px=PXC, top=626, dy=hop(dl, 0.28, 30))
    V4.sparks(ImageDraw.Draw(img), 520, 800, dl - 0.05, 330, 8, 0.5)


def _page(img, x0, y0, x1, y1):
    """Страница блокнота Деда (предмет): на ней схема приёма."""
    d = ImageDraw.Draw(img)
    d.rectangle([x0 + 10, y0 + 10, x1 + 10, y1 + 10], fill=K.BLACK)
    d.rectangle([x0, y0, x1, y1], fill=(142, 150, 60))
    d.rectangle([x0 + 12, y0 + 12, x1 - 12, y1 - 12], fill=(244, 240, 214))
    for x in range(x0 + 48, x1 - 30, 60):                           # пружина блокнота
        d.rectangle([x, y0 - 12, x + 12, y0 + 30], fill=(96, 100, 120))
        d.rectangle([x + 3, y0 - 12, x + 9, y0 + 24], fill=(200, 206, 220))
    for y in range(y0 + 96, y1 - 30, 66):
        d.rectangle([x0 + 30, y, x1 - 30, y + 3], fill=(214, 214, 196))
    return d


def sc_blade(img, S, t, f):
    """Два: крюк на лёд, под пас. Дед рисует схему в блокноте: клюшка опускается на лёд, в крюк приходит пас."""
    T = S['T']
    bg(img, t, 'calm')
    if speaking(S, t) or (f // 9) % 2:            # Дед чертит в блокноте, поглядывает и говорит
        ded(img, S, t, f, 'note', 'norm', cx=208)
    else:
        put(img, lib('ded_bloknot_pishet'), PX2, 208, HEAD_Y + (0 if (f // 12) % 2 else PX2 // 2))
    x0, y0, x1, y1 = 420, 628, 922, 1076
    d = _page(img, x0, y0, x1, y1)
    icey = y1 - 96
    d.rectangle([x0 + 30, icey, x1 - 30, icey + 8], fill=(120, 170, 214))            # линия льда
    for k in range(5):
        d.rectangle([x0 + 60 + k * 84, icey + 22, x0 + 96 + k * 84, icey + 26], fill=(170, 200, 226))
    db = t - T['blade']
    lift = int(96 * (1 - ease_out(db / 0.16))) if db >= 0 else 96
    lift += -hop(db - 0.16, 0.14, 10) if db >= 0.16 else 0
    bx, by = x0 + 250, icey - lift                                    # пятка крюка
    ink, tape = (30, 28, 40), (150, 150, 168)
    for k in range(27):                                               # черенок по диагонали вправо вверх
        d.rectangle([bx + 60 + k * 6, by - 28 - k * 12, bx + 60 + k * 6 + 16, by - 16 - k * 12], fill=(176, 104, 70))
    d.rectangle([bx - 108, by - 36, bx + 84, by], fill=ink)            # крюк лежит на льду
    d.rectangle([bx - 108, by - 36, bx + 84, by - 30], fill=(70, 66, 90))
    d.rectangle([bx - 66, by - 30, bx - 48, by], fill=tape); d.rectangle([bx - 18, by - 30, bx, by], fill=tape)
    if 0 <= db:
        V4.chips(d, bx - 10, icey - 4, db - 0.16, 8, 4, 90, (150, 190, 226))
        if int(t / 0.3) % 2 == 0 or db < 0.5:                          # мишень: сюда пас
            for a, b in (((bx - 132, by - 60), (bx - 96, by - 60)), ((bx - 132, by - 60), (bx - 132, by - 24)),
                         ((bx + 72, by - 60), (bx + 108, by - 60)), ((bx + 108, by - 60), (bx + 108, by - 24)),
                         ((bx - 132, by + 14), (bx - 132, by + 30)), ((bx + 108, by + 14), (bx + 108, by + 30))):
                d.line([a, b], fill=K.RED, width=8)
    dp = t - T['pass']
    if dp >= 0:                                                       # пас: пунктир и шайба в крюк
        sx, sy, ex, ey = x0 + 44, icey - 18, bx - 134, icey - 18
        n = 5
        for k in range(n):
            xa = sx + (ex - sx) * k / n
            if xa < sx + (ex - sx) * clamp(dp / 0.35) - 4:
                d.rectangle([xa, sy + 4, xa + 24, sy + 10], fill=(96, 100, 120))
        kp = clamp(((dp - 0.1) % 1.1) / 0.5)
        pxx = sx + (ex - sx + 6) * ease_out(kp)
        d.rectangle([pxx - 20, sy - 6, pxx + 20, sy + 14], fill=ink)
        d.rectangle([pxx - 20, sy - 6, pxx + 20, sy - 2], fill=(70, 66, 90))
        if kp >= 1 and ((dp - 0.1) % 1.1) < 0.7:
            K.sparkle(d, int(ex - 8), int(sy - 40), 6, K.RED)


def sc_call(img, S, t, f):
    """Три: крикни «Дай!». Малой крупно, набрал воздуха и кричит; пузырь крика."""
    T, TX, lang = S['T'], S['TX'], S['lang']
    bg(img, t, 'calm', drift=(t - T['s3']) * 12)
    ds = t - T['shout']
    yell = 0 <= ds < T['shout_len']
    face = 'stern' if ds < T['shout_len'] else 'smirk'
    dy = (int(10 * smooth((t - T['s3']) / 0.6)) if ds < 0 else hop(ds, 0.22, 34))
    maloy_close(img, t, f, face, mouth=yell, dy=dy)
    d = ImageDraw.Draw(img)
    if ds >= 0:
        s = min(1.12, K.spring(ds, 9, 16))
        V4.shout(img, TX['call'], 720, 760, (520, 842), s)
        if yell:
            V4.sound_lines(ImageDraw.Draw(img), 474, 850, ds)


def sc_hid(img, S, t, f):
    """Спрятался, и ошибка осталась: Малой опять за бортом, на табло всё те же 0:1, фонарь горит."""
    T, TX = S['T'], S['TX']
    dt = t - T['hid']
    bg(img, t, 'boo', dim=0.86)
    V4.red_wash(img, t, 300, TOP, LEDGE, 0.36)
    scoreboard(img, S, t, 316, 664, 440, 270, lamp_on=True, hot=t >= T['stays'])
    _hidden(img, t, f, cx=800, TX=TX, cloud_s=min(0.9, 0.85 * K.spring(dt, 9, 15)))


TALL = 300                     # верх высокого кадра (под ярлыком рубрики)
P_STAND = 'art/designer-15dec/profile/ch_hero_profile_standi with a hockey stick.png'
P_SQUAT = 'art/designer-15dec/profile/ch_hero_profile_squat stance.png'
PXH = 10                       # Малой в рост: 74 строки рисунка = 740 точек, 38,5 % высоты кадра
FEET = 1076                    # линия коньков на льду
HERO_X0 = 120                  # левый край рисунка в позе «стоит с клюшкой»


def arena_tall(img, t, mood, drift=0.0, dim=1.0, y0=TALL):
    """Арена сбоку во весь высокий кадр: трибуны, дальний борт с рекламой, лёд."""
    d = ImageDraw.Draw(img)
    def c(col):
        return tuple(int(v * dim) for v in col)
    by = 800                                             # верх дальнего борта
    V4.crowd(img, mood, t, y0, by - y0, 9, drift, 0.78 * dim)
    d.rectangle([0, by, W, by + 16], fill=c((82, 94, 127)))
    d.rectangle([0, by + 16, W, 930], fill=c((90, 106, 135)))
    cols = [(110, 71, 80), (54, 112, 118), (140, 120, 70)]
    x, i = -int(drift * 1.4) % 432 - 432, 0
    while x < W:
        d.rectangle([x + 60, by + 40, x + 340, by + 92], fill=c(cols[i % 3]))
        x += 432
        i += 1
    d.rectangle([0, 912, W, 922], fill=c((170, 150, 90)))
    d.rectangle([0, 922, W, 930], fill=c((138, 109, 74)))
    d.rectangle([0, 930, W, LEDGE], fill=c(K.ICE))
    d.rectangle([0, 930, W, 938], fill=c((188, 200, 216)))
    for k, (sx, ln) in enumerate(((60, 110), (360, 70), (600, 150), (880, 90), (220, 60), (740, 100), (480, 80))):
        y = 956 + (k % 4) * 34
        d.rectangle([sx, y, sx + ln, y + 4], fill=c((190, 202, 219)))
    d.rectangle([0, y0 - 8, W, y0], fill=K.SEP)


def hero_ice(img, pose, x0=HERO_X0, dy=0):
    """Малой в рост на льду, поза художницы с клюшкой. Возвращает точку на крюке (середина, лёд)."""
    fig = K.sprite(pose)
    bb = fig.getbbox()
    fig = fig.crop((0, bb[1], 40, bb[3]))                 # по холсту художницы: позы стоят на одном месте
    big = fig.resize((fig.width * PXH, fig.height * PXH), Image.NEAREST)
    xl = x0
    xr = x0 + 40 * PXH
    d = ImageDraw.Draw(img)
    d.rectangle([xl + 30, FEET - 6 + 0, xr - 10, FEET + 10], fill=(176, 190, 208))      # тень на льду
    img.paste(big, (xl, FEET - big.height + dy), big)
    return xr - 5 * PXH, FEET


def sc_fix(img, S, t, f):
    """Обычный кадр под высоким: его целиком закрывает fix_tall (рисуется после шапки)."""
    bg(img, t, 'calm')


def fix_tall(img, S, t, f):
    """Попросил шайбу, и уже исправляешь игру. Высокий кадр: Малой в рост на льду, крюк на льду, шайба приезжает
    по льду точно на крюк, он принимает её в приседе, трибуны оживают."""
    T, TX = S['T'], S['TX']
    dt = t - T['ask']
    hit = 0.72                                            # шайба легла на крюк
    got = dt >= hit
    arena_tall(img, t, 'cheer' if got else 'calm', drift=dt * 14)
    d = ImageDraw.Draw(img)
    squat = got and dt < hit + 0.55 or (t >= T['plate'] and t < T['plate'] + 0.16)
    dy = 0
    if got and dt < hit + 0.3:
        dy = 0
    elif t >= T['plate']:
        dy = hop(t - T['plate'] - 0.16, 0.3, 26)
    bx, by_ = hero_ice(img, P_SQUAT if squat else P_STAND, dy=dy)
    d = ImageDraw.Draw(img)
    k = clamp((dt - 0.12) / (hit - 0.12))
    px_ = (W + 80) + (bx + 20 - (W + 80)) * ease_out(k)
    if not got:
        V4.trail(d, int(px_), by_ + 2, -1, 6)
        for j in range(3):                                # брызги льда за шайбой
            sx = int(px_) + 50 + j * 34 + (f % 2) * 8
            d.rectangle([sx, by_ - 18 - j * 8, sx + 8, by_ - 10 - j * 8], fill=K.WHITE)
        puck(d, int(px_), by_ + 2, 2.2)
    else:
        puck(d, bx + 20, by_ + 2 + dy, 2.2)
    V4.chips(ImageDraw.Draw(img), bx + 30, by_ - 6, dt - hit, 12, 5, 150)
    V4.sparks(ImageDraw.Draw(img), bx + 20, by_ - 30, dt - hit, 120, 7, 0.4)
    V4.sparks(ImageDraw.Draw(img), 330, 620, t - T['plate'] - 0.16, 330, 9, 0.5)
    a = t - T['plate']
    if a >= 0:                                            # плашка справа от Малого
        lines = TX['fixing'].split(' / ')
        maxw = 424
        sz = 60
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


def card(img, S, t, f):
    """Шпаргалка: Дед показывает карточку с тремя шагами. «Сохрани к игре»."""
    T, TX = S['T'], S['TX']
    dt = t - T['card']
    bg(img, t, 'calm', dim=0.8)
    ded_lib(img, S, t, f, ['ded_palec_2', 'ded_palec_1'], fps=4, cx=176, px=8, top=640)
    x0, x1, y0, y1 = 350, 930, 604, 1090
    k = min(1.04, K.spring(dt, 9, 13))
    dx = int((1 - k) * 700)
    w, h = x1 - x0, y1 - y0
    C = Image.new('RGBA', (w + 12, h + 12), (0, 0, 0, 0))
    d = ImageDraw.Draw(C)
    d.rectangle([10, 10, w + 10, h + 10], fill=(0, 0, 0, 255))
    d.rectangle([0, 0, w, h], fill=K.FRAME + (255,))
    d.rectangle([8, 8, w - 8, h - 8], fill=K.BG + (255,))
    rows = [TX['s1'], TX['s2'], TX['s3']]
    ry, rh, sq = 14, (112 if len(TX['save'].split(' / ')) > 1 else 118), 78
    for i, row in enumerate(rows):
        a = dt - 0.12 - i * 0.12
        if a >= 0:
            sx = int((1 - min(1.0, K.spring(a, 12, 16))) * 140)
            bx = 26 + sx
            d.rectangle([bx, ry + 14, bx + sq, ry + 14 + sq], fill=K.WHITE if a < 0.08 else K.YELLOW)
            K.text(d, 'ps', 44, bx + sq / 2 + 2, ry + 32, str(i + 1), K.INK, 'c')
            ls = row.split(' / ')
            sz = 30
            while sz > 20 and max(K.twidth('ps', sz, l) for l in ls) > w - bx - sq - 22 - 24:
                sz -= 2
            ty = ry + 14 + sq // 2 - (len(ls) * (sz + 12) - 12) // 2
            for j, l in enumerate(ls):
                K.text(d, 'ps', sz, bx + sq + 22, ty + j * (sz + 12), l, K.CREAM)
        ry += rh
    img.paste(C, (x0 + dx, y0), C)
    a = dt - 0.12 - 3 * 0.12
    if a >= 0:
        ls = TX['save'].split(' / ')
        sz = 30
        while sz > 18 and max(K.twidth('ps', sz, l) for l in ls) > w - 110:
            sz -= 2
        sw = int(max(K.twidth('ps', sz, l) for l in ls)) + 56
        bh = 44 + len(ls) * (sz + 10) - 10
        lay = Image.new('RGBA', (sw + 4, bh + 4), (0, 0, 0, 0))
        ld = ImageDraw.Draw(lay)
        on = int(dt / 0.35) % 2 == 0
        ld.rectangle([0, 0, sw, bh], fill=K.RED)
        ld.rectangle([0, 0, sw, bh], outline=K.YELLOW if on else K.WHITE, width=6)
        for j, l in enumerate(ls):
            K.text(ld, 'ps', sz, sw / 2, 24 + j * (sz + 10), l, K.WHITE, 'c')
        sc = min(1.08, K.spring(a, 10, 16)) * (1.0 + 0.03 * math.sin(dt * 9))
        sc = min(sc, (w - 24) / float(lay.width))
        K.paste_scaled(img, lay, (x0 + x1) / 2, y1 - 20 - lay.height / 2, sc)


SHOTS = [('goal', sc_goal), ('think', sc_think), ('hide', sc_hide), ('joke', sc_joke), ('answer', sc_answer),
         ('s1', sc_lesson), ('s2', sc_blade), ('s3', sc_call), ('hid', sc_hid), ('ask', sc_fix), ('card', card)]


def marks(spec, lang, clock):
    T = {k: clock.at(v, lang) for k, v in spec['marks'].items()}
    T['goal'] = 0.0
    return T


def frame(spec, lang, L, clock, timing, t, f):
    """Кадр без субтитров, рамки и кинескопа (их кладёт build_tryuk). Возвращает (картинка, это_финал).
    Склейки чистые, без вспышек. На заставке возвращает 'outro': окно реплики не рисуется."""
    T = marks(spec, lang, clock)
    T['outro'] = timing.get('outro_at', 1e9)
    S = {'T': T, 'TX': spec['text'][lang], 'lang': lang, 'L': L, 'timing': timing}
    img = Image.new('RGB', (W, H), K.BG)
    if t >= T['outro']:
        outro(img, S, t, f)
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
