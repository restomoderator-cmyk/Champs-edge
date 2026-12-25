# Лист «было и стало» по пунктам волны 5 нырка камеры (25 декабря 2026): вещи, вывески на бортах, «Холодная голова», доделки Blender.
# Кадры «было» (сборка волны 4Б), в папку BYLO:
#   DIR=<сборка 4Б> OUT=BYLO M=3 TAG=a node tools/nyrok/volna5/kadr.js;  ... M=1 TAG=a;  ... M=1 ARENA=ded TAG=ded;  ... M=3 HANDS=1 CORE=1 TAG=b;  DIR=<сборка 4Б> OUT=BYLO node tools/nyrok/volna5/dvor.js
# Кадры «стало» (сборка волны 5), в папку STALO:
#   DIR=<сборка 5> ONLY=w5 SHOTS=1 node divecheck.js STALO     (кадры volna5-*.png)
#   DIR=<сборка 5> OUT=STALO M=3 GEAR=s4,g4 TAG=g node tools/nyrok/volna5/kadr.js;  ... M=3 HANDS=1 GEAR=s2,g2 TAG=gb;  ... M=7 TAG=a
#   DIR=<сборка 5> OUT=STALO VIEWS=phone LANGS=ru node tools/nyrok/volna5/look.js     (кадры phone-ru-NN-*.png)
# Запуск: python3 tools/nyrok/list_volna5.py BYLO STALO <куда положить png>
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageChops
B, S, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
TH, GAP, LEFT, PAD = 320, 8, 14, 10
def trim(im):   # тёмные поля страницы вокруг игры обрезаются
    bg = Image.new('RGB', im.size, im.getpixel((2, 2))); box = ImageChops.difference(im, bg).point(lambda v: 255 if v > 28 else 0).getbbox(); return im.crop(box) if box else im
def b(n, t='было'): return (t, os.path.join(B, n + '.png'))
def s(n, t='стало'): return (t, os.path.join(S, n + '.png'))
ROWS = [
 ('1. Вещи: клюшки и краги видны в нырке (только внешний вид). Выбор в настройках, экран с примеркой', [b('a-phone-m3', 'было: руки А'), s('g-phone-m3', 'стало: «Звонкая»'), s('volna5-veshi-ruki-a', '«Клубная», белые'), s('gb-phone-m3', 'руки Б, кожаные'), s('phone-ru-24-nastroyki', 'настройки'), s('volna5-phone-ru-veshi', 'экран вещей'), s('phone-ru-26-veshi-zakryto', 'закрытая: условие'), s('volna5-small-en-veshi', '360x640, английский'), s('volna5-desk-ru-veshi', '1280x800')]),
 ('2. Вывески на бортах арен: те же места, что у рекламы в виде сверху, и торец за воротами. Содержимое в одной таблице DVADS', [b('a-phone-m3', 'было: без надписей'), s('volna5-vyveski-ru', 'стало'), s('volna5-vyveski-en', 'английский'), s('a-phone-m7', 'Школа')]),
 ('3. «Холодная голова»: три упражнения от первого лица со двора (30-40 секунд каждое, без наград)', [b('dvor-phone', 'было: двор'), s('volna5-phone-ru-dvor', 'стало: 4 кнопки'), b('dvor-small', 'было: 360x640'), s('volna5-small-ru-dvor', 'стало: 360x640'), s('volna5-phone-ru-golova-menu', 'карточка'), s('volna5-phone-ru-dyshim', '«Дышим»'), s('volna5-phone-ru-reset', '«Перезагрузка»'), s('phone-ru-15-reset-zdes', 'своё слово'), s('volna5-phone-ru-kritik', '«Критик»'), s('phone-ru-20-kritik-uleteli', 'мысли улетели'), s('volna5-small-en-golova-menu', '360x640, английский'), s('volna5-desk-en-kritik', '1280x800, английский')]),
 ('4. Доделки Blender: руки Б не лежат под кнопкой «Характер»; на Школе и катке Деда верх кадра светлее, гирлянда и вымпелы', [b('b-phone-m3', 'было: руки Б'), s('volna5-ruki-b-phone', 'стало: руки Б'), b('a-phone-m1', 'было: Школа'), s('volna5-verh-shkola', 'стало: Школа'), b('ded-phone-m1', 'было: каток Деда'), s('volna5-verh-ded', 'стало: каток Деда')]),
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
d.text((LEFT, y), 'Нырок камеры, волна 5: было и стало. Экран 390x844, где не подписано иначе', font=FB, fill=(254, 231, 97)); y += 32
for title, ims in rows:
    d.text((LEFT, y), title, font=FB, fill=(255, 255, 255)); y += 26; x = LEFT
    for lab, im in ims:
        old = lab.startswith('было'); d.text((x, y), lab, font=FS, fill=(255, 138, 144) if old else (99, 199, 77)); sheet.paste(im, (x, y + 16)); d.rectangle([x - 1, y + 15, x + im.width, y + 16 + TH], outline=(90, 60, 70) if old else (58, 68, 102)); x += im.width + GAP
    y += 16 + TH + 14
sheet = sheet.crop((0, 0, W, y + 4)); sheet.save(OUT, optimize=True); print(OUT, sheet.size)
