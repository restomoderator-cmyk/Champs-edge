# Лист «табло, пятюни, плашка «ИХ ГОЛОВА»: было и стало» (29 декабря 2026). Запуск: python3 list_melochi.py <табло было> <табло стало> <кадры было> <кадры стало> <png>
import sys, glob
from PIL import Image, ImageDraw, ImageFont
B0, B1, A, B, OUT = sys.argv[1:6]
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
im = Image.new('RGB', (1180, 1330), '#181425'); d = ImageDraw.Draw(im)
def t(x, y, s, c='#fee761'): d.text((x, y), s, font=F(13), fill=c)
t(8, 6, 'ТАБЛО, ширина 375: БЫЛО'); t(400, 6, 'СТАЛО'); t(790, 6, 'СТАЛО, английский')
for k in range(16):
    for x, p in ((8, B0 + '/375-ru-%02d.png'), (400, B1 + '/375-ru-%02d.png'), (790, B1 + '/375-en-%02d.png')):
        try: c = Image.open(p % k).convert('RGB')
        except FileNotFoundError: continue
        c = c.resize((375, round(c.height * 375 / c.width)), Image.LANCZOS); im.paste(c.crop((0, 0, 375, min(c.height, 40))), (x, 26 + k * 42))
y = 710
t(8, y, 'ПЯТЮНИ: БЫЛО'); t(600, y, 'ПЯТЮНИ: СТАЛО')
for i, k in enumerate((17, 19, 21)):
    im.paste(Image.open(A + '/five-ru-%02d.png' % k).convert('RGB').crop((0, 520, 190, 780)), (8 + i * 194, y + 20)); im.paste(Image.open(B + '/five-ru-%02d.png' % k).convert('RGB').crop((0, 520, 190, 780)), (600 + i * 194, y + 20))
y = 1000
t(8, y, '«ИХ ГОЛОВА», матчи 19, 22, 60: БЫЛО'); t(600, y, 'СТАЛО'); t(988, y, 'английский, 55')
for i, k in enumerate((19, 22, 60)):
    for x, D in ((8, A), (600, B)):
        im.paste(Image.open('%s/mir-ru-%d-top.png' % (D, k)).convert('RGB').crop((0, 200, 390, 800)).resize((190, 292), Image.LANCZOS), (x + i * 194, y + 20))
im.paste(Image.open(B + "/mir-en-55-top.png").convert('RGB').crop((0, 200, 390, 800)).resize((190, 292), Image.LANCZOS), (988, y + 20))
im.save(OUT, optimize=True)
