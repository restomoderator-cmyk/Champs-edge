# Лист «трибуны: было и стало» (29 декабря 2026). Запуск: python3 list_tribuny.py <кадры прежней сборки> <кадры новой> <куда положить png>
# Кадры снимает areny.js из этой же папки: a-<арена>-calm|cheer|boo.png и a-<арена>-dive.png.
import sys
from PIL import Image, ImageDraw, ImageFont
A, B, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
HOME = [('shkola', 'Школа, «Северный Ветер»'), ('ded', 'Каток Деда'), ('medved', '«Малая Медведица»'), ('stal', '«Сталевары»'), ('zvezda', '«Звезда Столицы»')]
GUEST = [('gosti_%s_k%d' % (a, k), 'Чужая арена %s, набор %d' % ('А' if a == 'a' else 'Б', k)) for a in 'ab' for k in range(8)]
TOP, DIVE = (0, 204, 390, 300), (0, 204, 390, 420)
CW, DW, RH, LH = 260, 180, 104, 18


def sheet(rows, path, moods):
    heads = ['БЫЛО: спокойно'] + ['СТАЛО: ' + {'calm': 'спокойно', 'cheer': 'радуются', 'boo': 'чужой гул'}[m] for m in moods] + ['ОТ ПЕРВОГО ЛИЦА']
    W = (CW + 6) * (len(moods) + 1) + DW + 6
    im = Image.new('RGB', (W, 26 + (RH + LH) * len(rows)), '#181425'); d = ImageDraw.Draw(im)
    for i, h in enumerate(heads):
        d.text((6 + i * (CW + 6), 6), h, font=F(12), fill='#fee761')
    for r, (n, t) in enumerate(rows):
        y = 26 + r * (RH + LH); d.text((6, y + 1), t, font=F(11), fill='#c0cbdc')
        def put(path_, box, x, w):
            c = Image.open(path_).convert('RGB').crop(box); im.paste(c.resize((w, round(c.height * w / c.width)), Image.LANCZOS).crop((0, 0, w, RH)), (x, y + LH - 2))
        put('%s/a-%s-calm.png' % (A, n), (0, 204, 390, 360), 0, CW)
        for i, m in enumerate(moods):
            put('%s/a-%s-%s.png' % (B, n, m), (0, 204, 390, 360), (i + 1) * (CW + 6), CW)
        put('%s/a-%s-dive.png' % (B, n), (0, 230, 390, 455), (len(moods) + 1) * (CW + 6), DW)
    im.save(path, optimize=True)


sheet(HOME, OUT + '/tribuny-doma-bylo-stalo.png', ['calm', 'cheer', 'boo'])
sheet(GUEST, OUT + '/tribuny-chuzhie-bylo-stalo.png', ['calm', 'boo'])
