"""Покадровая анимация для проб стиля (16.12.2026, Fable).

Зачем отдельный модуль: в kadry.py / sceny_oshibka.py герои были картинками, которые ездят по экрану.
Здесь сцена рисуется в «мире» с настоящим размером пикселя художницы, а камера выбирает окно и масштаб:
  - кадры поз меняются «на двойки» (15 раз в секунду), между позами замах, отдача, сжатие и растяжение;
  - кривые движения: back (замах назад перед рывком), overshoot (перелёт и возврат), spring (затухающая отдача);
  - камера: целый масштаб пикселя (без каши), панорама за героем, жёсткая смена плана;
  - лёд отражает героев, свет катка даёт пятна; настроение делает прожектор с пиксельным растром.
Герои только из спрайтов художницы. Недостающие кадры (опущенная голова, эмоции в профиль, шлем на глаза,
взмах руки Деда) собираются из её же пикселей в функции dorisovano() и выводятся листом sheet_dorisovano().
"""
import os, math
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw
import kadry as K

W, H, FPS = 1080, 1920, 30
PROF = os.path.join(K.ART, 'designer-15dec', 'profile')
ICEDIR = os.path.join(K.ART, 'designer-15dec', 'players')
PROF_FILES = {'stand': 'ch_hero_profile_standi with a hockey stick.png', 'squat': 'ch_hero_profile_squat stance.png',
              'throw': 'ch_hero_profile_makes a throw.png', 'pl': 'ch_hero_profile_push with the left.png',
              'pr': 'ch_hero_profile_push with the righ.png'}
# палитра художницы (снята со спрайтов)
WHITE = (255, 255, 255, 255); HGRAY = (192, 203, 220, 255); SKIN = (232, 183, 150, 255); SKIN2 = (201, 138, 94, 255)
DARK = (24, 20, 37, 255); HAIR = (60, 28, 15, 255); NAVY = (58, 68, 102, 255); NAVY2 = (38, 43, 68, 255)
CYAN = (44, 232, 245, 255); RED = (228, 59, 68, 255); YEL = (246, 214, 92, 255)
JERSEY = {(44, 232, 245), (35, 186, 196), (29, 151, 159)}
GY = 170                       # линия льда под коньками в боковом мире
NETX, HEROX, DEDX = 98, 136, 180


# ---------------------------------------------------------------- кривые
def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def seg(t, a, b):
    """0..1 на отрезке времени a..b."""
    return clamp((t - a) / (b - a)) if b > a else float(t >= b)


def smooth(x):
    x = clamp(x); return x * x * (3 - 2 * x)


def out_back(x, s=1.9):
    """Перелёт и возврат (отдача)."""
    x = clamp(x) - 1; return x * x * ((s + 1) * x + s) + 1


def in_back(x, s=1.9):
    """Замах назад перед движением."""
    x = clamp(x); return x * x * ((s + 1) * x - s)


def out_cubic(x):
    x = clamp(x); return 1 - (1 - x) ** 3


def in_cubic(x):
    x = clamp(x); return x ** 3


def spring(x, damp=6.0, freq=16.0):
    """Затухающая отдача вокруг нуля: 1 в начале, 0 в конце."""
    return math.exp(-damp * x) * math.cos(freq * x) if x >= 0 else 0.0


def twos(t, fps=15):
    """Время «на двойки»: поза держится два кадра."""
    return math.floor(t * fps + 1e-6) / fps


def lerp(a, b, k):
    return a + (b - a) * k


def squash(k):
    """k > 0 сжатие по высоте (шире и ниже), k < 0 растяжение. Возвращает (sx, sy) с сохранением объёма."""
    sy = 1 - k
    return 1 / max(sy, 0.3) ** 0.5, sy


# ---------------------------------------------------------------- спрайты
@lru_cache(maxsize=None)
def load(path):
    return Image.open(path).convert('RGBA')


def prof(name):
    return load(os.path.join(PROF, PROF_FILES[name]))


def ice(name, who='hero_forward'):
    return load(os.path.join(ICEDIR, who, name + '.png'))


def asset(name):
    return load(os.path.join(K.ASSETS, name + '.png'))


def put(dst, im, x, y, sx=1.0, sy=1.0, flip=False, alpha=1.0, anchor='bc'):
    """Поставить спрайт: (x, y) низ по центру. sx, sy сжатие и растяжение от опоры (ног)."""
    if flip:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if sx != 1.0 or sy != 1.0:
        im = im.resize((max(1, round(im.width * sx)), max(1, round(im.height * sy))), Image.NEAREST)
    if alpha < 1.0:
        im = im.copy(); im.putalpha(im.getchannel('A').point(lambda a: int(a * alpha)))
    if anchor == 'bc':
        px, py = round(x - im.width / 2), round(y - im.height)
    elif anchor == 'c':
        px, py = round(x - im.width / 2), round(y - im.height / 2)
    else:
        px, py = round(x), round(y)
    dst.alpha_composite(im, (px, py)) if _inside(dst, im, px, py) else _safe_comp(dst, im, px, py)
    return px, py


def _inside(dst, im, px, py):
    return px >= 0 and py >= 0 and px + im.width <= dst.width and py + im.height <= dst.height


def _safe_comp(dst, im, px, py):
    x0, y0 = max(0, -px), max(0, -py)
    x1, y1 = min(im.width, dst.width - px), min(im.height, dst.height - py)
    if x1 > x0 and y1 > y0:
        dst.alpha_composite(im.crop((x0, y0, x1, y1)), (px + x0, py + y0))


# ---------------------------------------------------------------- дорисованные кадры (из пикселей художницы)
def _head_dx(im):
    """Сдвиг головы по x относительно позы «стоит» (там левый край шлема в строке 22 равен 3)."""
    px = im.load()
    for x in range(im.width):
        if px[x, 22][3] and px[x, 22][:3] == (255, 255, 255):
            return x - 3
    return 0


def _split_head(im):
    """Разделить на голову (всё выше ворота, что не форма) и тело."""
    head = Image.new('RGBA', im.size); body = im.copy()
    p, hp, bp = im.load(), head.load(), body.load()
    for y in range(0, 38):
        for x in range(im.width):
            c = p[x, y]
            if c[3] and c[:3] not in JERSEY:
                hp[x, y] = c
                if y < 35:
                    bp[x, y] = (0, 0, 0, 0)
    return head, body


def _face(im, kind):
    """Эмоция в профиль: правка глаза, брови и рта на месте. kind: wow, sad, shut."""
    im = im.copy(); p = im.load(); o = _head_dx(im)

    def s(x, y, c):
        if 0 <= x + o < im.width:
            p[x + o, y] = c
    if kind == 'wow':
        for x in range(22, 26):
            s(x, 26, SKIN); s(x, 25, SKIN2)
        for y in (27, 28):
            s(22, y, WHITE); s(23, y, WHITE); s(24, y, DARK); s(25, y, DARK); s(26, y, SKIN)
        for x in (24, 25):
            s(x, 33, DARK); s(x, 34, DARK)
        s(23, 33, SKIN); s(26, 33, SKIN)
    else:
        for x in range(22, 27):
            s(x, 26, SKIN); s(x, 25, SKIN)
        s(22, 26, SKIN2); s(23, 26, SKIN2); s(24, 25, SKIN2); s(25, 25, SKIN2)
        if kind == 'sad':
            s(23, 27, SKIN); s(23, 28, WHITE)
            for x in (24, 25, 26):
                s(x, 27, SKIN2); s(x, 28, DARK)
        else:
            for x in range(23, 27):
                s(x, 27, SKIN); s(x, 28, DARK)
            s(23, 28, SKIN)
        for x in (23, 24, 25, 26):
            s(x, 33, SKIN)
        s(23, 33, SKIN2); s(24, 33, SKIN2); s(25, 33, SKIN2); s(26, 34, SKIN2)
    return im


def _head_shift(im, dx, dy):
    head, body = _split_head(im)
    out = body.copy()
    out.alpha_composite(head, (dx, dy)) if dx >= 0 and dy >= 0 else None
    return out


def _helmet_down(im, d):
    """Шлем сползает на глаза на d пикселей (гэг «не вижу шайбу»)."""
    im = im.copy(); p = im.load()
    hel = Image.new('RGBA', im.size); hp = hel.load()
    for y in range(8, 24):
        for x in range(im.width):
            if p[x, y][3] and (p[x, y][:3] in ((255, 255, 255), (192, 203, 220)) or (y < 22 and p[x, y][:3] == DARK[:3])):
                hp[x, y] = p[x, y]
                if y < 10 + d:
                    p[x, y] = (0, 0, 0, 0)
    im.alpha_composite(hel, (0, d))
    return im


def _ded_wave(k):
    """Дед отмахивается: поза point, кулак убран, рука поднята к плечу, ладонь качается (k = 0, 1, 2)."""
    src = asset('ch_grandfather_point')
    im = Image.new('RGBA', (52, 84)); im.alpha_composite(src, (12, 0)); p = im.load()
    hand = src.crop((33, 60, 40, 69)).transpose(Image.FLIP_TOP_BOTTOM)       # ладонь художницы, пальцами вверх
    for y in range(39, 50):                                                   # убрать кулак с груди
        for x in range(15, 28):
            if p[x, y][:3] in (SKIN[:3], SKIN2[:3]):
                p[x, y] = NAVY
    hx, hy = [(6, 31), (3, 28), (0, 31)][k]                                   # ладонь: у плеча, вверх, в сторону
    d = ImageDraw.Draw(im)
    d.line([(14, 49), (hx + 4, hy + 11)], fill=NAVY2, width=9)               # рукав: контур
    d.line([(14, 49), (hx + 4, hy + 11)], fill=NAVY, width=7)
    im.alpha_composite(hand, (hx, hy))
    return im


@lru_cache(maxsize=None)
def dorisovano():
    """Все дорисованные кадры: имя -> (картинка, из какого спрайта, что сделано)."""
    st, sq = prof('stand'), prof('squat')
    d = {}
    d['stand_wow'] = (_face(st, 'wow'), PROF_FILES['stand'], 'глаз шире, бровь выше, рот открыт')
    d['stand_sad'] = (_head_shift(_face(st, 'sad'), 1, 2), PROF_FILES['stand'], 'голова ниже на 2 пикселя, бровь домиком, веко, уголок рта вниз')
    d['stand_down'] = (_head_shift(_face(st, 'shut'), 2, 4), PROF_FILES['stand'], 'голова опущена на 4 пикселя, глаз закрыт')
    d['squat_wow'] = (_face(sq, 'wow'), PROF_FILES['squat'], 'глаз шире, бровь выше, рот открыт')
    d['squat_down'] = (_head_shift(_face(sq, 'shut'), 1, 3), PROF_FILES['squat'], 'голова опущена на 3 пикселя, глаз закрыт')
    d['squat_sad'] = (_face(sq, 'sad'), PROF_FILES['squat'], 'бровь домиком, веко, уголок рта вниз')
    d['squat_helm1'] = (_helmet_down(_face(sq, 'sad'), 3), PROF_FILES['squat'], 'шлем сполз на 3 пикселя')
    d['squat_helm2'] = (_helmet_down(_face(sq, 'shut'), 6), PROF_FILES['squat'], 'шлем сполз на 6 пикселей, закрыл глаза')
    d['throw_wow'] = (_face(prof('throw'), 'wow'), PROF_FILES['throw'], 'глаз шире, бровь выше, рот открыт')
    for k, txt in enumerate(('рука поднята к плечу, ладонь её же (перевёрнута)', 'ладонь вверх (замах)', 'ладонь в сторону (отмашка)')):
        d['ded_wave%d' % k] = (_ded_wave(k), 'ch_grandfather_point.png', txt)
    return d


def dor(name):
    return dorisovano()[name][0]


def hero(name):
    """Кадр Малого в профиль: готовый спрайт художницы или дорисованный."""
    return prof(name) if name in PROF_FILES else dor(name)


def ded(pose='cross', face='norm', mouth=False, wave=None):
    """Дед: поза художницы (или дорисованный взмах) + её лицо с эмоцией, рот открыт или закрыт."""
    if wave is not None:
        base = dor('ded_wave%d' % wave).copy(); ox = 12
    else:
        base = asset('ch_grandfather_' + pose).copy(); ox = 0
    base.alpha_composite(asset('fc_grandfather_%s_%s' % (face, 'o' if mouth else 'c')), (ox, 0))
    return base


def sheet_dorisovano(path):
    items = list(dorisovano().items())
    sc, cw, ch, cols = 5, 520, 510, 4
    rows = (len(items) + cols - 1) // cols
    S = Image.new('RGB', (cw * cols, ch * rows + 90), (40, 48, 74)); d = ImageDraw.Draw(S)
    K.text(d, 'hj', 52, 20, 14, 'Дорисованные кадры: слева спрайт художницы, справа кадр из её пикселей (без перекраски)', K.CREAM)
    for i, (name, (im, src, what)) in enumerate(items):
        x, y = (i % cols) * cw, (i // cols) * ch + 90
        d.rectangle([x + 6, y + 6, x + cw - 6, y + ch - 6], fill=(96, 116, 150))
        base = load(os.path.join(PROF, src)) if src in PROF_FILES.values() else asset(src[:-4])
        for j, s in enumerate((base, im)):
            big = s.resize((s.width * sc, s.height * sc), Image.NEAREST)
            S.paste(big, (x + 16 + j * 245, y + 18), big)
        lines = K.wrap('hj', 28, name + ': ' + what, cw - 28)[:2]
        d.rectangle([x + 6, y + ch - 62, x + cw - 6, y + ch - 6], fill=(28, 32, 52))
        K.text(d, 'hj', 28, x + 14, y + ch - 62, lines[0], K.CREAM)
        if len(lines) > 1:
            K.text(d, 'hj', 28, x + 14, y + ch - 36, lines[1], K.CREAM)
        K.text(d, 'hj', 26, x + 14, y + 10, 'из: ' + src[:44], (20, 24, 40))
    S.save(path)


# ---------------------------------------------------------------- свет и растр
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0


def shade(img, mask_fn, col, levels=4):
    """Наложить цвет col по карте силы 0..1 пиксельным растром (без плавных полупрозрачных пятен)."""
    a = np.asarray(img.convert('RGBA')).copy()
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    k = np.clip(mask_fn(xx, yy), 0, 1)
    q = np.floor(k * levels + BAYER[yy % 4, xx % 4]) / levels
    q = np.clip(q, 0, 1)[..., None]
    a[..., :3] = (a[..., :3] * (1 - q) + np.array(col[:3]) * q).astype(np.uint8)
    return Image.fromarray(a, 'RGBA')


def spotlight(img, cx, cy, r, dark=0.6, col=(14, 16, 34)):
    """Прожектор настроения: круг света на герое, вокруг три ровные ступени темноты (без растра по лицам)."""
    a = np.asarray(img.convert('RGBA')).copy()
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    dist = np.hypot(xx - cx, (yy - cy) * 0.8)
    k = (np.clip(np.ceil((dist - r) / (r * 0.28)), 0, 3) / 3.0 * dark)[..., None]
    a[..., :3] = (a[..., :3] * (1 - k) + np.array(col[:3]) * k).astype(np.uint8)
    return Image.fromarray(a, 'RGBA')


def tint(im, col, k):
    """Подкрасить спрайт светом (красная лампа на шлеме): только на время кадра, спрайт не меняется."""
    a = np.asarray(im).astype(np.float32).copy()
    a[..., :3] = a[..., :3] * (1 - k) + np.array(col[:3], np.float32) * k
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


# ---------------------------------------------------------------- боковой мир (лёд у своих ворот)
SW, SH = 340, 280
ICE1, ICE2, ICE3 = (226, 236, 248), (206, 220, 240), (184, 202, 230)


@lru_cache(maxsize=32)
def side_bg(lamp=0, crowd=0, mood='calm'):
    """Фон сбоку: трибуны, стекло, скамейка, борт, лёд с пятнами света. lamp: красный фонарь за воротами (0..2)."""
    im = Image.new('RGBA', (SW, SH), (18, 20, 38, 255)); d = ImageDraw.Draw(im)
    top = GY - 45                                           # верх борта
    # крыша и лампы катка
    for x in range(14, SW, 44):
        d.rectangle([x, 20, x + 13, 22], fill=(236, 244, 255)); d.rectangle([x + 2, 23, x + 11, 23], fill=(150, 180, 220))
    # трибуны (спрайт художницы, приглушён)
    tile = asset('crowd_' + mood)
    arr = np.asarray(tile).astype(np.float32); arr[..., :3] = arr[..., :3] * 0.42 + np.array([16, 22, 44]) * 0.58
    tile = Image.fromarray(arr.astype(np.uint8), 'RGBA')
    for x in range(-((crowd * 2) % 4), SW, 320):
        im.alpha_composite(tile, (x, top - 64 - 6)) if x >= 0 else im.alpha_composite(tile.crop((-x, 0, 320, 64)), (0, top - 70))
    d.rectangle([0, top - 6, SW, top], fill=(30, 36, 60))
    # стекло над бортом
    im = shade(im, lambda x, y: ((y > top - 44) & (y < top)) * 0.18 + ((y > top - 44) & (y < top) & ((x + y) % 37 < 3)) * 0.2, (170, 200, 235), 8)
    d = ImageDraw.Draw(im)
    for x in range(8, SW, 46):
        d.rectangle([x, top - 44, x + 1, top], fill=(120, 140, 176))
    d.rectangle([0, top - 45, SW, top - 44], fill=(150, 170, 204))
    # скамейка: проём без стекла, задняя стенка, полка с бутылками
    bx0, bx1 = DEDX - 34, DEDX + 46
    d.rectangle([bx0, top - 62, bx1, top], fill=(112, 136, 176)); d.rectangle([bx0, top - 62, bx1, top - 58], fill=(70, 90, 130))
    d.rectangle([bx0, top - 34, bx1, top - 32], fill=(88, 110, 150))
    for x in range(bx0 + 5, bx1 - 4, 22):
        d.rectangle([x, top - 57, x + 1, top - 35], fill=(96, 120, 160))
    for i, x in enumerate(range(bx1 - 24, bx1 - 4, 6)):
        d.rectangle([x, top - 40, x + 2, top - 35], fill=(44, 200, 214) if i % 2 == 0 else (240, 244, 250)); d.point((x + 1, top - 41), fill=DARK)
    # борт
    d.rectangle([0, top, SW, top + 1], fill=RED[:3]); d.rectangle([0, top + 2, SW, GY - 23], fill=(238, 242, 250))
    d.rectangle([0, GY - 26, SW, GY - 23], fill=YEL[:3]); d.rectangle([0, GY - 22, SW, GY - 22], fill=(150, 170, 204))
    sp = asset('sp_board')
    im.alpha_composite(sp.crop((0, 0, 120, 6)), (8, top + 6)); im.alpha_composite(sp.crop((0, 0, 120, 6)), (DEDX + 58, top + 6))
    d.rectangle([bx0, top + 2, bx0, GY - 27], fill=(170, 186, 214)); d.rectangle([bx1, top + 2, bx1, GY - 27], fill=(170, 186, 214))
    # лёд: три полосы, пятна света, царапины
    d.rectangle([0, GY - 21, SW, SH], fill=ICE1)
    im = shade(im, lambda x, y: (y > GY - 21) * np.clip((y - GY - 10) / 90.0, 0, 1) * 0.9, ICE3, 6)
    im = shade(im, lambda x, y: (y > GY - 21) * np.clip(1 - np.hypot((x - HEROX) / 70.0, (y - GY - 6) / 16.0), 0, 1) * 0.8, (244, 250, 255), 4)
    d = ImageDraw.Draw(im)
    for i in range(26):
        x = (i * 71) % SW; y = GY - 12 + (i * 37) % 100; L = 6 + (i * 13) % 18
        d.line([(x, y), (x + L, y - 1 if i % 3 else y)], fill=(240, 246, 254) if i % 2 else (190, 206, 232))
    # линия ворот и площадка вратаря
    d.polygon([(NETX - 1, GY - 21), (NETX + 1, GY - 21), (NETX - 8, SH), (NETX - 12, SH)], fill=(228, 59, 68))
    d.polygon([(NETX + 1, GY - 14), (NETX + 30, GY - 12), (NETX + 34, GY + 14), (NETX - 3, GY + 18)], fill=(150, 196, 240))
    d.line([(NETX + 1, GY - 14), (NETX + 30, GY - 12), (NETX + 34, GY + 14), (NETX - 3, GY + 18)], fill=(228, 59, 68))
    # фонарь за воротами (над стеклом)
    lx, ly = NETX - 26, top - 52
    d.rectangle([lx, ly + 6, lx + 1, top - 45], fill=(120, 140, 176))
    d.rectangle([lx - 3, ly, lx + 4, ly + 6], fill=(120, 30, 40) if not lamp else (255, 70, 70))
    if lamp:
        d.rectangle([lx - 2, ly + 1, lx + 1, ly + 3], fill=(255, 200, 180))
        r = 26 if lamp == 1 else 40
        im = shade(im, lambda x, y: np.clip(1 - np.hypot(x - lx, y - ly - 3) / r, 0, 1) * 0.7, (255, 60, 60), 4)
        im = shade(im, lambda x, y: (y > GY - 21) * np.clip(1 - np.hypot((x - NETX) / 60.0, (y - GY) / 30.0), 0, 1) * (0.22 if lamp == 1 else 0.36), (255, 90, 100), 4)
    return im


def net(dst, bulge=0.0, front=True, back=True):
    """Ворота сбоку (рисунок кодом, реквизит). bulge: сетка выгибается назад от шайбы."""
    d = ImageDraw.Draw(dst)
    x, yb, yt = NETX, GY + 8, GY - 38
    bk = x - 24 - round(7 * bulge)
    if back:
        poly = [(x - 6, yt - 5), (bk + 9, yt + 1), (bk, GY - 14), (bk + 1, GY - 5), (x - 6, GY - 7), (x, yb), (x, yt)]
        d.polygon(poly, fill=(232, 240, 250, 215))
        for i in range(3, 36, 3):                              # сетка: стойки с прогибом и поперечины
            xa = x - i; xb = xa - round(4 * bulge * math.sin(i / 36 * math.pi))
            ya = yt - 4 + i // 5; yz = yb - 3 - i // 3
            d.line([(xa, ya), (xb, (ya + yz) // 2), (xa, yz)], fill=(150, 176, 212, 255))
        for j in range(yt + 3, yb - 2, 4):
            d.line([(bk + 2, j - 2 if j > GY - 14 else j + 2), (x - 1, j)], fill=(150, 176, 212, 255))
        d.line([(x - 6, yt - 5), (bk + 9, yt + 1), (bk, GY - 14), (bk + 1, GY - 5), (x - 6, GY - 7)], fill=(196, 44, 56, 255), width=2)
        d.line([(x - 6, yt - 5), (x - 6, GY - 7)], fill=(196, 44, 56, 255), width=2)             # дальняя штанга
        d.line([(x - 6, GY - 7), (x, yb)], fill=(196, 44, 56, 255), width=1)
    if front:
        d.line([(x - 6, yt - 5), (x, yt)], fill=RED, width=3)                                      # перекладина
        d.rectangle([x - 1, yt, x + 1, yb], fill=RED); d.rectangle([x + 1, yt + 1, x + 1, yb - 1], fill=(255, 140, 140, 255))


def puck(dst, x, y, stretch=0):
    d = ImageDraw.Draw(dst)
    x, y = round(x), round(y)
    d.rectangle([x - 2 - stretch, y - 2, x + 2 + stretch, y], fill=DARK); d.rectangle([x - 1 - stretch, y - 2, x + 1, y - 2], fill=(70, 70, 96, 255))


def finish_side(bg, act, refl=0.24, shadows=()):
    """Собрать мир: фон, отражение героев во льду, тени, герои."""
    w = bg.copy(); d = ImageDraw.Draw(w)
    r = act.crop((0, GY - 96, SW, GY + 8)).transpose(Image.FLIP_TOP_BOTTOM)
    a = np.asarray(r).copy(); a[..., 3] = (a[..., 3] * refl).astype(np.uint8); a[1::2, :, 3] = (a[1::2, :, 3] * 0.45).astype(np.uint8)
    a[..., :3] = (a[..., :3] * 0.8 + np.array([190, 210, 240]) * 0.2).astype(np.uint8)
    w.alpha_composite(Image.fromarray(a, 'RGBA'), (0, GY - 6))
    for sx, sw in shadows:
        d.ellipse([sx - sw, GY - 2, sx + sw, GY + 2], fill=(150, 172, 210, 255))
    w.alpha_composite(act)
    return w


def foreground(w, k=1.0):
    """Ближний борт внизу кадра: клюшки и бутылки на полке (низ кадра не пустой)."""
    d = ImageDraw.Draw(w); y = GY + 66
    d.rectangle([0, y, SW, SH], fill=(26, 30, 52)); d.rectangle([0, y, SW, y + 1], fill=RED[:3]); d.rectangle([0, y + 2, SW, y + 4], fill=(60, 70, 104))
    for x in range(20, SW, 58):
        d.rectangle([x, y - 7, x + 2, y - 1], fill=(44, 200, 214)); d.rectangle([x, y - 9, x + 2, y - 8], fill=(240, 244, 250))
        d.rectangle([x + 6, y - 7, x + 8, y - 1], fill=(240, 244, 250)); d.rectangle([x + 6, y - 9, x + 8, y - 8], fill=(44, 200, 214))
        d.line([(x + 26, y - 22), (x + 20, y - 1)], fill=(170, 110, 70), width=2); d.line([(x + 31, y - 20), (x + 27, y - 1)], fill=(140, 90, 60), width=2)


def view(world, cx, cy, s, pad=(18, 20, 38, 255)):
    """Камера: окно мира с центром (cx, cy) в масштабе s (целое число точек на пиксель) -> кадр 1080x1920."""
    ww, wh = math.ceil(W / s), math.ceil(H / s)
    x0, y0 = round(cx - ww / 2), round(cy - wh / 2)
    win = Image.new('RGBA', (ww, wh), pad)
    _safe_comp(win, world, -x0, -y0)
    big = win.resize((ww * s, wh * s), Image.NEAREST)
    ox, oy = (ww * s - W) // 2, (wh * s - H) // 2
    return big.crop((ox, oy, ox + W, oy + H)).convert('RGB')


def to_screen(wx, wy, cx, cy, s):
    """Где точка мира окажется в кадре."""
    return round((wx - cx) * s + W / 2), round((wy - cy) * s + H / 2)


# ---------------------------------------------------------------- мысль Малого картинкой: туча с глазами
PUFFS = [(0, 0, 13), (-13, 3, 9), (13, 3, 10), (-6, -7, 9), (7, -8, 10), (-20, 6, 6), (21, 6, 6), (0, 7, 11)]
EYES = [(-3, -2), (9, -5), (-13, 2), (4, 5), (17, 4), (-8, -8), (-19, 6), (11, 9)]


def eyes_cloud(dst, cx, cy, grow=1.0, n_eyes=0, t=0.0, look=(0, 1), scale=1.0, pixel=False, press=0.0):
    """Туча «все смотрят на меня»: клубы надуваются по одному с перелётом, глаза открываются парами.
    grow 0..1 рост; n_eyes сколько пар глаз открыто; look куда смотрят; press сплющивание снизу."""
    lay = Image.new('RGBA', dst.size); d = ImageDraw.Draw(lay)
    n = len(PUFFS)
    for layer, (col, dr) in enumerate((((24, 20, 37, 255), 1), ((48, 54, 86, 255), 0))):
        for i, (px, py, r) in enumerate(PUFFS):
            k = out_back(clamp(grow * n - i * 0.8) / 1.0) if grow < 1 else 1.0
            rr = (r * scale * k + dr)
            if k <= 0.05:
                continue
            x, y = cx + px * scale, cy + py * scale * (1 - press * 0.4)
            if pixel:
                d.rectangle([x - rr, y - rr * 0.8, x + rr, y + rr * 0.8], fill=col)
            else:
                d.ellipse([x - rr, y - rr * (0.85 - press * 0.2), x + rr, y + rr * (0.85 - press * 0.2)], fill=col)
    for i, (px, py, r) in enumerate(PUFFS[:5]):                # блик сверху
        if grow >= 1 or grow * n - i * 0.8 > 0.8:
            x, y = cx + px * scale, cy + py * scale * (1 - press * 0.4)
            d.arc([x - r * scale + 2, y - r * scale * 0.8 + 1, x + r * scale - 2, y + r * scale * 0.6], 200, 320, fill=(86, 96, 140, 255))
    for i, (ex, ey) in enumerate(EYES[:n_eyes]):
        x, y = round(cx + ex * scale), round(cy + ey * scale * (1 - press * 0.4))
        blink = ((t * 1.3 + i * 0.37) % 1.9) < 0.1
        if blink:
            d.rectangle([x - 2, y, x + 3, y], fill=(200, 210, 230, 255))
        else:
            for dx in (-2, 2):
                d.rectangle([x + dx - 1, y - 1, x + dx, y], fill=(250, 252, 255, 255))
                d.point((x + dx - (0 if look[0] > 0 else 1), y if look[1] > 0 else y - 1), fill=(228, 59, 68, 255))
    dst.alpha_composite(lay)


def poof(dst, cx, cy, k, n=7, r=20, col=(86, 96, 140, 255)):
    """Туча лопается: клубочки разлетаются и тают (k 0..1)."""
    d = ImageDraw.Draw(dst)
    for i in range(n):
        a = i * 2 * math.pi / n + 0.4
        rr = r * out_cubic(k); s = max(0, 4 * (1 - k))
        x, y = cx + math.cos(a) * rr, cy + math.sin(a) * rr * 0.7 - 4 * k
        if s >= 0.6:
            d.ellipse([x - s, y - s, x + s, y + s], fill=col)


def ice_spray(dst, x, y, k, dirx=1, n=9):
    """Ледяная крошка из-под конька при торможении (k 0..1)."""
    d = ImageDraw.Draw(dst)
    for i in range(n):
        vx = dirx * (6 + (i * 7) % 11); vy = -(4 + (i * 5) % 9)
        px = x + vx * k; py = y + vy * k + 14 * k * k
        if k < 0.85 or i % 2:
            d.point((round(px), round(py)), fill=(255, 255, 255, 255))
            if i % 3 == 0 and k < 0.6:
                d.point((round(px) + 1, round(py)), fill=(200, 220, 245, 255))


def sweat(dst, x, y, k):
    d = ImageDraw.Draw(dst); yy = round(y + 7 * k)
    d.rectangle([x, yy, x + 1, yy + 2], fill=(150, 220, 250, 255)); d.point((x, yy - 1), fill=(150, 220, 250, 255)); d.point((x, yy + 1), fill=(240, 250, 255, 255))


# ---------------------------------------------------------------- надписи поверх кадра (полный размер)
def title3(img, t, lines=('ДЕЙСТВИЯ', 'ПОСЛЕ ОШИБКИ'), y=250, out=None):
    """С кадра 0: жёлтая цифра 3 и две строки. out: время, когда уезжает вверх."""
    dy = 0
    if out is not None and t > out:
        dy = -int(520 * in_back(seg(t, out, out + 0.3), 1.2))
    if dy < -500:
        return
    d = ImageDraw.Draw(img); y = y + dy
    pop = 1.0 + 0.16 * spring(t / 0.5, 5, 14) if t < 0.5 else 1.0
    d.rectangle([54, y - 22, 942, y + 206], fill=(23, 20, 37)); d.rectangle([54, y - 22, 942, y - 15], fill=K.YELLOW); d.rectangle([54, y + 199, 942, y + 206], fill=(58, 38, 50))
    size = int(168 * pop)
    K.text(d, 'ps', size, 84 - (size - 168) // 2, y + 10 - (size - 168) // 2, '3', K.YELLOW, shadow=((0, 0, 0), 8))
    K.text(d, 'ps', 54, 280, y + 26, lines[0], K.CREAM, shadow=((0, 0, 0), 5))
    K.text(d, 'ps', 46, 280, y + 112, lines[1], K.CREAM, shadow=((0, 0, 0), 5))


SUB_Y = (1262, 1372)


def subtitle(img, lines, t, speaker='ДЕД'):
    """Субтитры одной строкой в поле 58-72%: слово светлеет на своём первом звуке. lines: [[(слово, start, end), ...], ...]"""
    cur = None
    for i, ln in enumerate(lines):
        nxt = lines[i + 1][0][1] if i + 1 < len(lines) else 1e9
        if ln[0][1] - 0.08 <= t < max(nxt - 0.08, ln[-1][2] + 0.25) and t < ln[-1][2] + 1.0:
            cur = ln
    if not cur:
        return
    d = ImageDraw.Draw(img)
    size = 80
    full = ' '.join(w for w, _, _ in cur)
    tw = K.twidth('hj', size, full)
    x0 = K.ZC - tw / 2
    d.rectangle([x0 - 30, SUB_Y[0], x0 + tw + 30, SUB_Y[1]], fill=(23, 20, 37)); d.rectangle([x0 - 30, SUB_Y[0], x0 + tw + 30, SUB_Y[1]], outline=K.FRAME, width=4)
    d.rectangle([x0 - 30, SUB_Y[0] - 40, x0 + 62, SUB_Y[0]], fill=K.YELLOW); K.text(d, 'ps', 22, x0 - 16, SUB_Y[0] - 31, speaker, (23, 20, 37))
    x = x0
    for w, s, e in cur:
        K.text(d, 'hj', size, x, SUB_Y[0] + 8, w, K.CREAM if t >= s - 0.02 else K.GRAY)
        x += K.twidth('hj', size, w + ' ')


def plate(img, s, y, t, t0, size=44, tilt=False):
    """Одна короткая плашка: выезжает с отдачей. *слово* красное."""
    k = seg(t, t0, t0 + 0.22)
    if k <= 0:
        return
    parts = s.split('*'); plain = ''.join(parts)
    tw = K.twidth('ps', size, plain)
    lay = Image.new('RGBA', (int(tw) + 72, size + 52)); d = ImageDraw.Draw(lay)
    d.rectangle([0, 0, lay.width - 1, lay.height - 1], fill=(37, 42, 68, 255)); d.rectangle([0, 0, lay.width - 1, lay.height - 1], outline=(23, 20, 37, 255), width=6)
    d.rectangle([6, 6, lay.width - 7, 11], fill=(70, 80, 120, 255))
    x = 36
    for i, p in enumerate(parts):
        K.text(d, 'ps', size, x, 28, p, K.RED if i % 2 else K.TAN, shadow=((0, 0, 0), 4)); x += K.twidth('ps', size, p)
    sc = 0.6 + 0.4 * out_back(k, 2.4)
    lay = lay.resize((max(2, int(lay.width * sc)), max(2, int(lay.height * sc))), Image.NEAREST)
    if tilt:
        lay = lay.rotate(-3, expand=True, resample=Image.NEAREST)
    img.paste(lay, (int(K.ZC - lay.width / 2), int(y + (size + 52) / 2 - lay.height / 2)), lay)


def talking(words, t):
    """Рот открыт, пока идёт слово (смена 8 раз в секунду)."""
    for w, s, e in words:
        if s <= t < e:
            return ((t - s) * 8) % 1.0 < 0.62
    return False


def ded_board(world, im, x, dy=0, sy=1.0):
    """Дед за бортом у скамейки: виден по грудь, опирается на борт. Рисуется в фон (во льду не отражается)."""
    top = GY - 45
    crop = im.crop((0, 0, im.width, 53))
    put(world, crop, x, top + 4 + dy, sy=sy)
    d = ImageDraw.Draw(world)
    d.rectangle([x - 30, top, x + 30, top + 1], fill=RED[:3]); d.rectangle([x - 30, top + 2, x + 30, top + 7], fill=(238, 242, 250))


# ---------------------------------------------------------------- мир сверху (каток художницы, спрайты игры)
TW, TH, RY = 320, 900, 60
GLINE, NTOP = RY + 79, RY + 47               # линия ворот и верх ворот на катке художницы


@lru_cache(maxsize=8)
def top_bg(lamp=0, crowd=0):
    im = Image.new('RGBA', (TW, TH), (18, 20, 38, 255)); d = ImageDraw.Draw(im)
    tile = asset('crowd_calm')
    arr = np.asarray(tile).astype(np.float32); arr[..., :3] = arr[..., :3] * 0.5 + np.array([16, 22, 44]) * 0.5
    im.alpha_composite(Image.fromarray(arr.astype(np.uint8), 'RGBA').crop((crowd * 2, 20, 320, 64)), (0, 0))
    d.rectangle([0, 44, TW, 45], fill=RED[:3]); d.rectangle([0, 46, TW, 56], fill=(238, 242, 250)); d.rectangle([0, 57, TW, 59], fill=YEL[:3])
    im.alpha_composite(asset('sp_board').crop((0, 0, 120, 6)), (100, 48))
    im.alpha_composite(asset('rink_long'), (0, RY))
    ICE = (223, 233, 245)                         # вместо синего блока художницы: вратарская площадь, как на настоящем катке
    d.rectangle([104, RY + 80, 216, RY + 138], fill=ICE)
    d.chord([160 - 60, GLINE - 46, 160 + 60, GLINE + 46], 0, 180, fill=RED[:3])
    d.chord([160 - 58, GLINE - 44, 160 + 58, GLINE + 44], 0, 180, fill=(163, 212, 249))
    d.rectangle([4, GLINE - 1, TW - 5, GLINE], fill=RED[:3])
    d.rectangle([156, NTOP - 9, 163, NTOP - 4], fill=(255, 70, 70) if lamp else (120, 30, 40))
    if lamp:
        im = shade(im, lambda x, y: np.clip(1 - np.hypot((x - 160) / 80.0, (y - NTOP - 20) / 50.0), 0, 1) * (0.5 if lamp == 2 else 0.3), (255, 80, 90), 4)
    return im


def net_top(world):
    """Вернуть ворота поверх героя (он за воротами)."""
    world.alpha_composite(asset('rink_long').crop((104, 44, 216, 80)), (104, RY + 44))


def puck_top(dst, x, y):
    d = ImageDraw.Draw(dst); x, y = round(x), round(y)
    d.rectangle([x - 2, y - 1, x + 1, y], fill=DARK); d.rectangle([x - 1, y + 1, x, y + 1], fill=(120, 140, 180, 255))


def shadow_top(dst, x, y, w=14):
    ImageDraw.Draw(dst).ellipse([x - w, y - 3, x + w, y + 2], fill=(176, 194, 226, 255))


def view_top(world, cx, wtop, s):
    hh = math.ceil(H / s)
    return view(world, cx, wtop + hh / 2, s)
