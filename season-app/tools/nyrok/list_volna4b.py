# Лист «было и стало» по пунктам волны 4Б нырка камеры (25 декабря 2026): «Буллит дня», «Играй за Штангу», режим мастера.
# Кадры «стало» снимает проверка:   DIR=<сборка волны 4Б> ONLY=w4b node divecheck.js <папка кадров>
# Кадры «было» (двор волны 4А):     DIR=<сборка волны 4А> OUT=<папка кадров> node tools/nyrok/volna4b/bylo.js
# Новых режимов до волны не было совсем, поэтому «было» есть только у двора и у прицела в матче.
# Запуск: python3 tools/nyrok/list_volna4b.py <папка кадров> <куда положить png>
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageChops
S, OUT = sys.argv[1], sys.argv[2]
FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
TH, GAP, LEFT, PAD = 320, 8, 14, 10
def trim(im):   # тёмные поля страницы вокруг игры обрезаются
    bg = Image.new('RGB', im.size, im.getpixel((2, 2))); box = ImageChops.difference(im, bg).point(lambda v: 255 if v > 28 else 0).getbbox(); return im.crop(box) if box else im
def s(n, t='стало', key='phone'): return (t, os.path.join(S, 'volna4b-' + key + '-' + n + '.png'))
ROWS = [
 ('0. Двор: в строке под двором было одна кнопка, стало три (высота строки та же)', [s('00-dvor-bylo', 'было: 390x844'), s('01-dvor', 'стало: 390x844'), s('00-dvor-bylo', 'было: 360x640', 'small'), s('01-dvor', 'стало: 360x640', 'small'), s('00-dvor-bylo', 'было: 1280x800', 'desk'), s('01-dvor', 'стало: 1280x800', 'desk'), s('01-dvor', 'стало: английский, 360x640', 'en')]),
 ('1. «Буллит дня»: карточка дня, выход один на один от первого лица, результат, до завтра только тренировка', [s('02-den-kartochka', 'карточка дня'), s('03-den-pricel', 'прицел'), s('04-den-brosok', 'бросок'), s('05-den-rezultat', 'результат'), s('06-den-posle-trenirovki', 'после тренировки'), s('07-dvor-posle', 'двор: итог на кнопке')]),
 ('1. «Буллит дня» на других экранах и по-английски', [s('02-den-kartochka', '360x640', 'small'), s('03-den-pricel', '360x640', 'small'), s('05-den-rezultat', '360x640', 'small'), s('03-den-pricel', '1280x800', 'desk'), s('05-den-rezultat', '1280x800', 'desk'), s('02-den-kartochka', 'английский', 'en'), s('03-den-led', 'английский', 'en'), s('04-den-rezultat', 'английский', 'en')]),
 ('2. «Играй за Штангу»: 10 бросков глазами Штанги, цель попасть в стойку ворот; реплики, пауза, конец серии', [s('08-shtanga-kartochka', 'карточка'), s('09-shtanga-pricel', 'прицел'), s('10-shtanga-replika', 'реплика'), s('11-pauza', 'пауза'), s('12-shtanga-konec', 'конец серии'), s('13-bez-sloya', 'если слой нырка пропал')]),
 ('2. «Играй за Штангу» на других экранах и по-английски', [s('08-shtanga-kartochka', '360x640', 'small'), s('09-shtanga-pricel', '360x640', 'small'), s('12-shtanga-konec', '360x640', 'small'), s('09-shtanga-pricel', '1280x800', 'desk'), s('12-shtanga-konec', '1280x800', 'desk'), s('05-shtanga-kartochka', 'английский', 'en'), s('06-shtanga-replika', 'английский', 'en'), s('07-shtanga-konec', 'английский', 'en')]),
 ('3. Режим мастера: строка в настройках; в матче на прицеле нет луча и подписей, метка в воротах остаётся', [s('14-nastrojki', 'настройки'), s('15-match-obychnyj', 'было (и без режима)'), s('16-match-master', 'стало: режим мастера'), s('15-match-obychnyj', 'было: 360x640', 'small'), s('16-match-master', 'стало: 360x640', 'small'), s('15-match-obychnyj', 'было: 1280x800', 'desk'), s('16-match-master', 'стало: 1280x800', 'desk')]),
]
rows = []
for title, items in ROWS:
    ims = []
    for lab, path in items:
        if not os.path.exists(path): print('нет кадра:', path); continue
        im = trim(Image.open(path).convert('RGB')); im = im.resize((max(1, round(im.width * TH / im.height)), TH), Image.LANCZOS); ims.append((lab, im))
    rows.append((title, ims))
_d = ImageDraw.Draw(Image.new('RGB', (8, 8)))
W = max(LEFT * 2 + sum(im.width + GAP for _, im in ims) for _, ims in rows); W = max([W] + [LEFT * 2 + int(_d.textlength(t, font=FB)) for t, _ in rows])
Hh = PAD + sum(26 + 16 + TH + 14 for _ in rows) + 40
sheet = Image.new('RGB', (W, Hh), (24, 20, 37)); d = ImageDraw.Draw(sheet); y = PAD
d.text((LEFT, y), 'Нырок камеры, волна 4Б: было и стало. Экран 390x844, где не подписано иначе', font=FB, fill=(254, 231, 97)); y += 32
for title, ims in rows:
    d.text((LEFT, y), title, font=FB, fill=(255, 255, 255)); y += 26; x = LEFT
    for lab, im in ims:
        old = lab.startswith('было'); d.text((x, y), lab, font=FS, fill=(255, 138, 144) if old else (99, 199, 77)); sheet.paste(im, (x, y + 16)); d.rectangle([x - 1, y + 15, x + im.width, y + 16 + TH], outline=(90, 60, 70) if old else (58, 68, 102)); x += im.width + GAP
    y += 16 + TH + 14
sheet = sheet.crop((0, 0, W, y + 4)); sheet.save(OUT, optimize=True); print(OUT, sheet.size)
