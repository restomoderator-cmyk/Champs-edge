# Лист «было и стало»: python3 list_finty_pokaz.py <кадры было> <кадры стало> <лист.png>
import sys, json
from PIL import Image, ImageDraw, ImageFont
B, A, OUT = sys.argv[1:4]; F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
W, H, G = 195, 422, 6; INK, CY, YE, WH = (14, 12, 24), (44, 232, 245), (254, 231, 97), (255, 255, 255)
M = {B: json.load(open(B + '/meta.json'))['meta'], A: json.load(open(A + '/meta.json'))['meta']}
FR = [0, 24, 48, 60, 84, 108, 132, 144, 156, 168]; rows = []
for k, nm in [('spin', 'Спинорама'), ('fake', 'Ложный замах')]:
    r = []
    for d, lab in [(B, 'было'), (A, 'стало')]:
        for i in range(3): r.append((f'{d}/{k}-{i}.png', f'{lab}, {["вылет", "полёт", "у ворот"][i]}', YE if d == A else WH))
        r.append((f'{d}/{k}-2.png', lab + ', у ворот крупно', YE if d == A else WH, 1))
    rows.append((nm + ': шайба летит в ворота', r))
for k, nm in [('top', 'сверху'), ('dive', 'от первого лица')]:
    for d, lab in [(B, 'было'), (A, 'стало')]:
        m = M[d][k + '-point']; t = f'Показ на партнёра, гол {nm}, {lab}: празднование {m["end"]:.2f} с' + (f', камера поднялась на {m["up"]:.2f} с' if k == 'dive' else '')
        rows.append((t, [(f'{d}/{k}-point-{f:03d}.png', f'{f / 60:.1f} с', YE if d == A else WH) for f in FR]))
TW = 10 + 10 * (W + G); sh = Image.new('RGB', (TW, 10 + len(rows) * (H + 62)), INK); dr = ImageDraw.Draw(sh); y = 10
for t, r in rows:
    dr.text((10, y), t, font=F(20), fill=CY); y += 30
    for i, c in enumerate(r):
        im = Image.open(c[0]).convert('RGB'); x = 10 + i * (W + G)
        if len(c) > 3: im = im.crop((98, 130, 293, 552))
        else: im = im.resize((W, H), Image.LANCZOS)
        sh.paste(im, (x, y + 18)); dr.text((x, y), c[1], font=F(13), fill=c[2])
    y += H + 32
sh.save(OUT, optimize=True); print(sh.size)
