# Лист «было и стало» по пунктам волны 2Б нырка камеры (25 декабря 2026).
# Кадры снимает проверка: «стало»  DIR=<сборка 2Б> ONLY=w2b node divecheck.js <папка стало>
#                         «было»   BEFORE=1 DIR=<сборка 2А> ONLY=w2b W2VIEWS=phone node divecheck.js <папка было>
# Запуск: python3 tools/nyrok/list_volna2b.py <папка было> <папка стало> <куда положить png>
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageChops
B, S, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
TH, GAP, LEFT, PAD = 300, 8, 14, 10
def trim(im):   # поля вокруг площадки (тёмная рамка страницы) обрезаются
    bg = Image.new('RGB', im.size, im.getpixel((2, 2))); box = ImageChops.difference(im, bg).point(lambda v: 255 if v > 28 else 0).getbbox(); return im.crop(box) if box else im
def b(n): return ('было', os.path.join(B, 'volna2b-phone-' + n + '-bylo.png'))
def s(n, t='стало'): return (t, os.path.join(S, 'volna2b-phone-' + n + '.png'))
ROWS = [
 ('6. Выход на лёд в начале матча (1,15 с, касание пропускает, раз за матч)', [b('01-vyhod-na-lyod-a'), s('01-vyhod-na-lyod-a', 'стало: тоннель'), s('01-vyhod-na-lyod-b', 'стало: вышел на лёд')]),
 ('11. «Стоп, дышим» из вида сверху: было на тёмном экране, стало от первого лица (правила и времена те же)', [b('02-stop-dyshim-sverhu-red-nachalo'), s('02-stop-dyshim-sverhu-red-nachalo', 'стало: красная голова'), s('02-stop-dyshim-sverhu-red-vydoh', 'стало: выдох'), b('02-stop-dyshim-sverhu-stop-nachalo'), s('02-stop-dyshim-sverhu-stop-vydoh', 'стало: два поражения')]),
 ('5. Гол: шайба в сетке и сетка видны 0,75 с до вставки празднования (часы вставки те же)', [b('03-gol-1-shajba-v-setke'), s('03-gol-1-shajba-v-setke', 'стало: шайба влетела'), s('03-gol-2-setka', 'стало: сетка'), s('03-gol-3-pered-vstavkoj', 'стало: перед вставкой'), s('03-gol-4-vstavka', 'стало: вставка, как раньше'), s('03-gol-s-sirenoj', 'новое: гол с сиреной')]),
 ('4. Дальний бросок: ворота плавно ближе, не больше чем в полтора раза', [b('04-dalnij-brosok-daleko'), s('04-dalnij-brosok-daleko', 'стало: издали'), s('04-dalnij-brosok-daleko-kipit', 'издали, голова кипит'), s('04-dalnij-brosok-blizko', 'вблизи без приближения')]),
 ('1. Пас: нырка нет, короткий взгляд на партнёра (сверху кадр чуть наезжает, из нырка камера поворачивается)', [b('05-pas-sverhu-vzglyad'), s('05-pas-sverhu-vzglyad', 'стало: сверху'), b('05-pas-iz-nyrka-vzglyad'), s('05-pas-iz-nyrka-vzglyad', 'стало: из нырка')]),
 ('2 и 10. Бросок в касание: нырок до приёма паса; окно броска (навык «Приём») жёлтой полоской', [b('06-v-kasanie-2-shajba-idyot'), s('06-v-kasanie-2-shajba-idyot', 'стало: шайба идёт'), b('06-v-kasanie-3-prinyal'), s('06-v-kasanie-3-prinyal', 'стало: принял')]),
 ('7, 8, 9. Вратарь и игроки лицом к камере, выход 2 в 0, характер вратаря, Принц', [b('07-igroki-licom-k-kamere'), s('07-igroki-licom-k-kamere', 'стало: игроки'), s('07-vyhod-2-v-0-zakryt-ya', 'новое: 2 в 0, закрыт я'), s('08-vratar-agit', 'новое: провокатор'), s('08-vratar-hot', 'новое: горячий'), s('09-princ-podmigivaet', 'новое: Принц')]),
 ('12. Надписи игры в нырке встают под ворота, подложка полупрозрачная', [b('10-nadpis-a-tribuny'), s('10-nadpis-a-tribuny'), b('10-nadpis-b-bullit'), s('10-nadpis-b-bullit'), b('10-nadpis-c-daleko'), s('10-nadpis-c-daleko')]),
 ('12. Школа и каток Деда: стены и крыша светлее, людей у борта втрое больше; критик крупнее и светлее', [b('11-arena-shkola'), s('11-arena-shkola'), b('11-arena-ded'), s('11-arena-ded'), b('11-kritik-phone'), s('11-kritik-phone')]),
 ('12. Руки Б и кнопки: правая и левая раскладка (не исправлено: краги стоят там же, где нижний ряд кнопок)', [b('11-ruki-b-pravaya-raskladka'), s('11-ruki-b-pravaya-raskladka', 'сейчас: правая'), b('11-ruki-b-levaya-raskladka'), s('11-ruki-b-levaya-raskladka', 'сейчас: левая')]),
 ('3. Финт: сверху (как в игре) и проба от первого лица. Проба хуже, выключена', [s('12-fint-sverhu-3', 'сверху'), s('12-fint-sverhu-6', 'сверху'), s('12-fint-sverhu-8', 'сверху'), s('12-fint-ot-pervogo-lica-3', 'проба'), s('12-fint-ot-pervogo-lica-6', 'проба'), s('12-fint-ot-pervogo-lica-8', 'проба')]),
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
d.text((LEFT, y), 'Нырок камеры, волна 2Б «Моменты»: было (сборка 2А) и стало. Экран 390x844', font=FB, fill=(254, 231, 97)); y += 32
for title, ims in rows:
    d.text((LEFT, y), title, font=FB, fill=(255, 255, 255)); y += 26; x = LEFT
    for lab, im in ims:
        old = lab.startswith('было'); d.text((x, y), lab, font=FS, fill=(255, 138, 144) if old else (99, 199, 77)); sheet.paste(im, (x, y + 16)); d.rectangle([x - 1, y + 15, x + im.width, y + 16 + TH], outline=(90, 60, 70) if old else (58, 68, 102)); x += im.width + GAP
    y += 16 + TH + 14
sheet = sheet.crop((0, 0, W, y + 4)); sheet.save(OUT, optimize=True); print(OUT, sheet.size)
