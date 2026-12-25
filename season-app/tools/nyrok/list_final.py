# Лист итоговой проверки нырка камеры (25 декабря 2026): что исправлено (было и стало), экран боком, семь арен с вывесками.
# Запуск: python3 tools/nyrok/list_final.py <папка кадров> <куда положить png>. Кадры: tools/nyrok/final/bok.js и ONLY=w6 node divecheck.js; имена папок внутри см. ROWS
import sys, os
from PIL import Image, ImageDraw, ImageFont
S, OUT = sys.argv[1], sys.argv[2]
FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17); FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
GAP, LEFT = 8, 14
V = (0, 120, 390, 760)   # вырез вертикального кадра без пустых полей
AR = [('shkola', 'Школа'), ('ded', 'Каток Деда'), ('medved', 'Медведь'), ('stal', 'Сталь'), ('zvezda', 'Звезда'), ('gosti_a', 'Гости А'), ('gosti_b', 'Гости Б')]
W6 = 'w6/itog-bokom-'
ROWS = [
 ('1. «Буллит дня»: столб и сетка забора стояли перед камерой в первую секунду попытки. Теперь ничего не мешает целиться', 340, V, [('было, 25.12', 'shots5/day-phone-2026-12-25-0.png'), ('стало, 25.12', 's_new/day-phone-2026-12-25-0.png'), ('было, 26.12', 'shots5/day-phone-2026-12-26-0.png'), ('стало, 26.12', 's_new/day-phone-2026-12-26-0.png'), ('было, 28.12', 'shots5/day-phone-2026-12-28-0.png'), ('стало, 28.12', 's_new/day-phone-2026-12-28-0.png')]),
 ('2. Слева: страница с сервера, который не назвал кодировку. Справа: шапка ночного катка на английском', 340, None, [('было: кракозябры', 'sheet/kod-old.png'), ('стало', 'sheet/kod-new.png'), ('было: PRACTICE: RECORD', 'en/390x844-en-22-noch-nyrok.png'), ('стало: BACKYARD', 'sheet/390x844-en-22-noch-nyrok.png')]),
 ('3. Экран боком (844x390): свои режимы нырка перекрывали «ПОВЕРНИ ТЕЛЕФОН», карточки обрезались, в строке двора ничего не прочесть', 180, None, [('было: «Буллит дня»', 'bok/844x390-ru-40-day-kartochka.png'), ('было: «Холодная голова»', 'bok/844x390-ru-60-head-menu.png'), ('было: двор', 'bok/844x390-ru-20-dvor.png')]),
 ('', 180, None, [('стало: «Буллит дня», режим на паузе', W6 + '10-bullit-dnya.png'), ('стало: «Холодная голова», режим на паузе', W6 + '12-holodnaya-golova.png'), ('стало: двор без строки (вертикально она на месте)', W6 + '06-dvor.png')]),
 ('4. Экран боком: остальные новые экраны (так и было, проверено). 3 на 3 боком играется', 180, None, [('нырок в матче', W6 + '01-nyrok.png'), ('скамейка', W6 + '02-skamejka.png'), ('3 на 3, нырок', W6 + '09-3na3-nyrok.png')]),
 ('5. Семь арен с вывесками в нырке (русские и английские вывески)', 185, None, [(n, 'arc/' + k + '-ru3.png') for k, n in AR[:4]]), ('', 185, None, [(n, 'arc/' + k + '-ru3.png') for k, n in AR[4:]] + [('Каток Деда, английские', 'arc/ded-en3.png')]),
 ('', 185, None, [(n + ', из угла', 'arc/' + k + '-ru2.png') for k, n in AR[:4]]), ('', 185, None, [(n + ', из угла', 'arc/' + k + '-ru2.png') for k, n in AR[4:]] + [('Сталь, английские', 'arc/stal-en1.png')]),
]
rows = []
for t, h, box, items in ROWS:
    ims = []
    for lab, f in items:
        p = os.path.join(S, f)
        if not os.path.exists(p): print('нет кадра:', p); continue
        im = Image.open(p).convert('RGB')
        if box: k = im.width / 390; im = im.crop(tuple(int(v * k) for v in box))
        ims.append((lab, im.resize((round(im.width * h / im.height), h), Image.LANCZOS)))
    rows.append((t, h, ims))
d0 = ImageDraw.Draw(Image.new('RGB', (8, 8))); W = max([LEFT * 2 + sum(i.width + GAP for _, i in r[2]) for r in rows] + [LEFT * 2 + int(d0.textlength(r[0], font=FB)) for r in rows]); H = 50 + sum((26 if r[0] else 0) + 16 + r[1] + 14 for r in rows)
sh = Image.new('RGB', (W, H), (24, 20, 37)); d = ImageDraw.Draw(sh); y = 10; d.text((LEFT, y), 'Нырок камеры, итоговая проверка: что исправлено, экран боком, арены', font=FB, fill=(254, 231, 97)); y += 32
for t, h, ims in rows:
    if t: d.text((LEFT, y), t, font=FB, fill=(255, 255, 255)); y += 26
    x = LEFT
    for lab, im in ims:
        while d.textlength(lab, font=FS) > im.width and len(lab) > 4: lab = lab[:-1]
        d.text((x, y), lab, font=FS, fill=(255, 138, 144) if lab.startswith('было') else (99, 199, 77)); sh.paste(im, (x, y + 16)); x += im.width + GAP
    y += 16 + h + 14
sh.save(OUT, optimize=True); print(sh.size, os.path.getsize(OUT))
