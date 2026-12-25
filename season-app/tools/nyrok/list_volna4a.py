# Лист «было и стало» по пунктам волны 4А «Двор» нырка камеры (25 декабря 2026).
# Все кадры снимает проверка:   DIR=<сборка волны 4А> ONLY=w4a node divecheck.js <папка кадров>
# Кадры «было» берутся из той же сборки с выключенным нырком: двор и 3 на 3 в ней такие же, как до волны (ночного катка до волны в игре не было совсем).
# Запуск: python3 tools/nyrok/list_volna4a.py <папка кадров> <куда положить png>
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageChops
S, OUT = sys.argv[1], sys.argv[2]
FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
TH, GAP, LEFT, PAD = 320, 8, 14, 10
def trim(im):   # тёмные поля страницы вокруг игры обрезаются
    bg = Image.new('RGB', im.size, im.getpixel((2, 2))); box = ImageChops.difference(im, bg).point(lambda v: 255 if v > 28 else 0).getbbox(); return im.crop(box) if box else im
def s(n, t='стало', key='phone'): return (t, os.path.join(S, 'volna4a-' + key + '-' + n + '.png'))
ROWS = [
 ('1. Двор: под кнопками новая строка «НОЧНОЙ КАТОК» (если нырок выключен, двор как был)', [s('09-dvor-bez-nyrka', 'было'), s('01-dvor', 'стало: 390x844'), s('01-dvor', 'стало: 360x640', 'small'), s('01-dvor', 'стало: 1280x800', 'desk'), s('10-dvor-en', 'стало: английский')]),
 ('1. Ночной каток: один за гаражами, без счёта. На прицеле вид из головы, вокруг ночной двор', [s('02-sverhu', 'вид сверху'), s('03-pricel', 'прицел'), s('04-golova-kipit', 'голова кипит'), s('05-brosok', 'бросок'), s('03-pricel', '360x640', 'small'), s('03-pricel', '1280x800', 'desk')]),
 ('1. Ночной каток: выход из паузы возвращает во двор; в конце прежний экран «ТИХО», кнопка «ВО ДВОР»', [s('06-pauza', 'пауза'), s('07-snova-dvor', 'после выхода'), s('08-tiho', 'конец катка'), s('08-tiho', '360x640', 'small')]),
 ('2. 3 на 3 во дворе: на прицеле камера ныряет в голову того, кого ведёшь (если нырок выключен, как было)', [s('18-3na3-bez-nyrka', 'было: прицел'), s('12-3na3-pricel', 'стало: прицел'), s('13-3na3-kipit', 'голова кипит'), s('14-3na3-brosok', 'бросок'), s('15-3na3-partner', 'ведёшь партнёра')]),
 ('2. 3 на 3: другие экраны; шайбу забрали или пауза: камера сама наверх; возврат в сохранённый матч', [s('12-3na3-pricel', '360x640', 'small'), s('12-3na3-pricel', '1280x800', 'desk'), s('11-3na3-sverhu', 'до прицела'), s('15b-3na3-sobaka', 'собака унесла шайбу'), s('16-3na3-pauza', 'пауза'), s('17-3na3-snova', 'повторный вход')]),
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
d.text((LEFT, y), 'Нырок камеры, волна 4А «Двор»: было и стало. Экран 390x844, где не подписано иначе', font=FB, fill=(254, 231, 97)); y += 32
for title, ims in rows:
    d.text((LEFT, y), title, font=FB, fill=(255, 255, 255)); y += 26; x = LEFT
    for lab, im in ims:
        old = lab.startswith('было'); d.text((x, y), lab, font=FS, fill=(255, 138, 144) if old else (99, 199, 77)); sheet.paste(im, (x, y + 16)); d.rectangle([x - 1, y + 15, x + im.width, y + 16 + TH], outline=(90, 60, 70) if old else (58, 68, 102)); x += im.width + GAP
    y += 16 + TH + 14
sheet = sheet.crop((0, 0, W, y + 4)); sheet.save(OUT, optimize=True); print(OUT, sheet.size)
