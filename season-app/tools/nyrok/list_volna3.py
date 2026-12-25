# Лист «было и стало» по пунктам волны 3 «Вне броска» нырка камеры (25 декабря 2026).
# Кадры «стало» снимает проверка:   DIR=<сборка волны 3> ONLY=w3 node divecheck.js <папка стало>
# Кадры «было» (сборка волны 2Б):   DIR=<сборка 2Б> node tools/nyrok/bylo_volna3.js <папка было>
# Запуск: python3 tools/nyrok/list_volna3.py <папка было> <папка стало> <куда положить png>
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageChops
B, S, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
TH, GAP, LEFT, PAD = 300, 8, 14, 10
def trim(im):   # поля вокруг площадки (тёмная рамка страницы) обрезаются
    bg = Image.new('RGB', im.size, im.getpixel((2, 2))); box = ImageChops.difference(im, bg).point(lambda v: 255 if v > 28 else 0).getbbox(); return im.crop(box) if box else im
def b(n): return ('было', os.path.join(B, 'bylo-' + n + '.png'))
def s(n, t='стало', key='phone'): return (t, os.path.join(S, 'volna3-' + key + '-' + n + '.png'))
ROWS = [
 ('1. Скамейка между периодами: та же пауза и та же строка игры, но с лавки (борт, перчатки на коленях, тренер рядом)', [b('01-skamejka'), s('01-skamejka', 'стало: 390x844'), s('01-skamejka', 'стало: 360x640', 'small'), s('01-skamejka', 'стало: 1280x800', 'desk')]),
 ('2. Вспышки памяти: на полсекунды кадр из сюжета вверху, прицел открыт (закипела голова; промах с холодной головой)', [b('02-golova-kipit'), s('02-vspyshka-trevozhnaya', 'стало: тревожный кадр'), s('02-vspyshka-tyoplaya', 'стало: тёплый кадр')]),
 ('7. Урок первого матча в нырке: тот же текст и шаги, подсказка сжата и стоит над воротами, у метки кольцо выдоха', [b('03-urok-shag0'), s('03-urok-shag0', 'стало: шаг 1'), b('03-urok-vydoh'), s('03-urok-vydoh', 'стало: шаг 2, выдох')]),
 ('3 и 4. Экран итога: новая панель; «Что было в голове» и разбор с критиком (необязательные, наград не дают)', [b('04-itog'), s('04-itog-knopki', 'стало: кнопки'), s('05-chto-bylo-v-golove', 'новое: голова'), s('06-razbor-s-kritikom', 'новое: разбор'), s('06-bloknot-pust', 'блокнот пуст'), s('06-razbor-put2', 'путь 2: Шеф'), s('05-what-was-in-your-head-en', 'English')]),
 ('5 и 6. Повтор лучшего гола от первого лица, карточка гола, запись ролика', [s('07-povtor-pricel', 'новое: до броска'), s('08-povtor-gol', 'новое: гол'), s('09-kartochka-gola', 'новое: карточка'), s('08-povtor-gol', '360x640', 'small'), s('08-povtor-gol', '1280x800', 'desk')]),
 ('8. Пути 2 и 3 (в матчах 28 и 47 герой защитник), вратари «стена» и «часы», Принц с «Докерами»', [s('10-put2-match28-wall', 'путь 2, матч 28'), s('10-put2-match36-wall', 'путь 2, матч 36'), s('10-put3-match44-wall', 'путь 3, матч 44'), s('10-put3-match47-wall', 'путь 3, матч 47'), s('10-put1-match14-clock', 'матч 14, «часы»'), s('11-princ-dokery', 'Принц, «Докеры»')]),
 ('Настройки: две новые строки (сняты после нажатия: выключены)', [s('12-nastrojki', 'новое')]),
]
rows = []
for title, items in ROWS:
    ims = []
    for lab, path in items:
        if not os.path.exists(path): print('нет кадра:', path); continue
        im = trim(Image.open(path).convert('RGB')); im = im.resize((max(1, round(im.width * TH / im.height)), TH), Image.LANCZOS); ims.append((lab, im))
    rows.append((title, ims))
W = max(LEFT * 2 + sum(im.width + GAP for _, im in ims) for _, ims in rows); W = max(W, 1300)
Hh = PAD + sum(26 + 16 + TH + 14 for _ in rows) + 40
sheet = Image.new('RGB', (W, Hh), (24, 20, 37)); d = ImageDraw.Draw(sheet); y = PAD
d.text((LEFT, y), 'Нырок камеры, волна 3 «Вне броска»: было (сборка 2Б) и стало. Экран 390x844, где не подписано иначе', font=FB, fill=(254, 231, 97)); y += 32
for title, ims in rows:
    d.text((LEFT, y), title, font=FB, fill=(255, 255, 255)); y += 26; x = LEFT
    for lab, im in ims:
        old = lab.startswith('было'); d.text((x, y), lab, font=FS, fill=(255, 138, 144) if old else (99, 199, 77)); sheet.paste(im, (x, y + 16)); d.rectangle([x - 1, y + 15, x + im.width, y + 16 + TH], outline=(90, 60, 70) if old else (58, 68, 102)); x += im.width + GAP
    y += 16 + TH + 14
sheet = sheet.crop((0, 0, W, y + 4)); sheet.save(OUT, optimize=True); print(OUT, sheet.size)
