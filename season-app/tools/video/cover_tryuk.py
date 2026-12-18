#!/usr/bin/env python3
"""Обложка трюка по разделу 14 главного промпта (решение владельца 15.12, вечер): тёмный фон без полосы,
красная бирка «ТРЮКИ ОТ ДЕДА» с жёлтым квадратиком, первая строка жёлтая, вторая белая, буквы вытянуты по высоте,
ниже лицо Малого с эмоцией. Образец: season-app/docs/serial/oblozhki/obrazec-tryuk.jpg.

    python3 cover_tryuk.py описание.json --out ПАПКА

В описании ролика (тот же JSON, что для build_tryuk.py) ключ "cover":
    "cover": {"ru": {"l1": "ТРЯСЁТ", "l2": "ПЕРЕД ИГРОЙ?", "face": "stern", "blush": true, "sweat": true},
              "en": {"l1": "SHAKY", "l2": "BEFORE A GAME?"}}
Необязательные ключи: "thoughts": true рисует над головой облачко с кашей хоккейных мыслей (значки из sceny_zadacha.py:
табло, шайба, кубок, ворота, клюшка, вопросы), "face_top" опускает лицо, "suffix" добавляется в имя файла (варианты текста),
"strict": true держит надписи строго в зоне 6-86 % ширины (без допуска 16 px).
Пишет новые файлы с датой и временем и лист проверки обрезки сетки Instagram 3:4 (срез по 240 px сверху и снизу).
"""
import os, sys, json, argparse, datetime
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
import cover as C
import kadry as K
from cover_band_tryuki import line, SIZES
from build_tryuk import free_name

_line = line


def line(t, col, size, h):
    """Как line из cover_band_tryuki, но апостроф ставится вплотную: в пиксельном шрифте он занимает целую клетку
    и «CAN'T» читается как «CAN ' T» (замечание 17.12.2026)."""
    if "'" not in t:
        return _line(t, col, size, h)
    parts, out = t.split("'"), []
    for i, part in enumerate(parts):
        if part:
            out.append(_line(part, col, size, h))
        if i < len(parts) - 1:
            a = _line("'", col, size, h)
            bb = a.getbbox()
            out.append(a.crop((bb[0], 0, bb[2], h)) if bb else a)
    gap = max(4, size // 12)
    W = sum(o.width for o in out) + gap * (len(out) - 1)
    R = Image.new('RGBA', (W, h), (0, 0, 0, 0))
    x = 0
    for o in out:
        R.alpha_composite(o, (x, 0)); x += o.width + gap
    return R


ZC = (C.SX0 + C.SX1) // 2
MAXW = C.SX1 - C.SX0


THOUGHTS = (('board', -290, -6, 2.0), ('puck', -140, 44, 1.9), ('cup', 0, -8, 2.3), ('goal', 150, 30, 1.9), ('stick', 292, -6, 2.0),
            ('q', -150, -92, 1.7), ('q', 148, -100, 1.7))


def thoughts(I, cx, cy, head):
    """Каша хоккейных мыслей над головой Малого: тёмное облачко, в нём всё сразу. Значки те же, что в ролике."""
    import sceny_zadacha as Z
    d = ImageDraw.Draw(I)
    Z.cloud_tail(d, 'dark', (cx - 250, cy + 120), head)
    K.paste_scaled(I, Z.cloud_blank(816, 276, 'dark'), cx, cy, 1.0)
    for kind, dx, dy, sc in THOUGHTS:
        K.paste_scaled(I, Z.icon_layer(kind), cx + dx, cy + dy, sc)


def bla_arrow(img, c, ft, tail):
    """Тёмное облачко критика над головой и жёлтая стрелка вверх: критика на трибуну."""
    import sceny_oshibka as V4
    rgb = img.convert('RGB')
    cx, cy = c.get('bla_at', (300, ft + 44))
    V4.cloud(rgb, c['bla'], 'dark', cx, cy, tail, c.get('bla_s', 1.3), 0, 44)
    d = ImageDraw.Draw(rgb)
    ax, ay = cx + 230, cy - 20
    for k in range(4):
        d.rectangle([ax + k * 30 - 4, ay - k * 26 - 4, ax + k * 30 + 28, ay - k * 26 + 28], fill=(0, 0, 0))
    for k in range(4):
        d.rectangle([ax + k * 30, ay - k * 26, ax + k * 30 + 20, ay - k * 26 + 20], fill=(247, 213, 29))
    hx_, hy_ = ax + 4 * 30, ay - 4 * 26
    d.polygon([(hx_ - 34, hy_ - 6), (hx_ + 44, hy_ - 44), (hx_ + 26, hy_ + 44)], fill=(247, 213, 29), outline=(0, 0, 0))
    return rgb.convert('RGBA')


def helmet_cover(c):
    """Фон обложки с Малым в шлеме (лица пакета художницы от 18.12.2026, 64x64): ключ "helmet": "34_strah".
    Над шлемом тёмное облачко критика (ключ "bla") и жёлтая стрелка вверх: критика на трибуну."""
    import sceny_kritik as KR
    import sceny_oshibka as V4
    img = Image.new('RGBA', (K.W, K.H), C.BG + (255,))
    view, emo = c['helmet'].split('_', 1)
    px = c.get('helmet_px', 14)
    ft = c.get('face_top', 930)
    C._glow(img, K.W // 2, ft + 330)
    if c.get('helmet_set') == 'shlem_19dec':                # Малой в шлеме из PixelLab (утверждён 19.12.2026): кадр 40x40
        px = c.get('helmet_px', 22)                         # с плечами, точка 22 даёт голову того же роста, что 64x64 при 14
        fig = KR.face19(view, emo)
        big = fig.resize((fig.width * px, fig.height * px), Image.NEAREST)
        ft -= 5 * px                                        # над шлемом в кадре 5 пустых строк
    else:
        big = KR.face(view, emo).resize((64 * px, 64 * px), Image.NEAREST)
    x0 = ZC - big.width // 2 + c.get('helmet_dx', 40)
    img.alpha_composite(big, (x0, ft))
    if c.get('bla'):
        ft0 = c.get('face_top', 930)
        img = bla_arrow(img, c, ft0, (x0 + 200 + (60 if c.get('helmet_set') else 0), ft0 + 150))
    return img


def make(c):
    I = helmet_cover(c) if c.get('helmet') else C.cover(c).convert('RGBA')
    if c.get('bla') and not c.get('helmet'):                # прежнее лицо Малого и облачко критика
        ft0 = c.get('face_top', 805)
        I = bla_arrow(I, c, ft0, (ZC - 120, ft0 + 60))
    if c.get('thoughts'):
        ft = c.get('face_top', 805)
        thoughts(I, ZC, c.get('thoughts_y', ft - 96), (ZC - 330, ft + 70))
    d = ImageDraw.Draw(I)
    d.fontmode = '1'
    x, T = C.SX0, 256
    tw = K.twidth('ps', 32, c['tag'])
    d.rectangle([x, T, x + tw + 112, T + 64], fill=K.RED)
    d.rectangle([x + 24, T + 18, x + 52, T + 46], fill=(247, 213, 29))
    K.text(d, 'ps', 32, x + 84, T + 17, c['tag'], K.CREAM)
    tol = 0 if c.get('strict') else 16      # strict: надпись строго в безопасной зоне 6-86 %, без допуска
    s1 = next((s for s in SIZES if K.twidth('ps', s, c['l1']) <= MAXW + tol), SIZES[-1])
    l2 = c['l2'].split(' / ')          # вторая строка может идти в две: «А / Б»
    sizes = SIZES + (56, 48, 40)
    s2 = next((s for s in sizes if all(K.twidth('ps', s, t) <= MAXW + tol for t in l2)), sizes[-1])
    a = line(c['l1'], (247, 213, 29), s1, c.get('h1', 158))
    top = c.get('top', 338)
    I.alpha_composite(a, (ZC - a.width // 2, top))
    y = top + a.height + c.get('gap', 52)
    h2 = c.get('h2', 190 if len(l2) == 1 else 112)
    for t in l2:
        b = line(t, K.CREAM, s2, h2)
        I.alpha_composite(b, (ZC - b.width // 2, y))
        y += h2 + c.get('gap2', 14)
    return I.convert('RGB')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('spec'); ap.add_argument('--out', required=True); ap.add_argument('--lang', default='ru,en')
    a = ap.parse_args()
    spec = json.load(open(a.spec, encoding='utf-8'))
    os.makedirs(a.out, exist_ok=True)
    st = datetime.datetime.now().strftime('%d.%m.%Y %H-%M')
    name = spec.get('name', 'tryuk')
    crops = []
    for lang in a.lang.split(','):
        c = dict(C.COVERS[lang]); c.update(spec['cover'][lang])
        I = make(c)
        suf = (' ' + c['suffix']) if c.get('suffix') else ''
        p = free_name(os.path.join(a.out, 'Обложка %s%s %s (%s).jpg' % (name, suf, lang.upper(), st)))
        I.save(p, quality=92)
        print(p)
        crops.append(I.crop((0, 240, 1080, 1680)).resize((540, 720)))
    S = Image.new('RGB', (560 * len(crops), 740), (40, 40, 48))
    for i, cimg in enumerate(crops):
        S.paste(cimg, (10 + i * 560, 10))
    p = free_name(os.path.join(a.out, 'Обложка %s обрезка 3x4 (%s).jpg' % (name, st)))
    S.save(p, quality=85)
    print(p)


if __name__ == '__main__':
    main()
