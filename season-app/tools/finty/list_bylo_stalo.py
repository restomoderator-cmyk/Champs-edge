# Лист «было / стало» по снимкам snimki.js: python3 list_bylo_stalo.py <было> <стало> <лист.png> <подпись>
# Сверху планшет финтов (по 9 моментов каждого финта), ниже финты на льду крупно (вырезка вокруг героя).
import sys, json, os
from PIL import Image, ImageDraw, ImageFont
B, A, OUT, CAP = sys.argv[1:5]
def font(n):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']:
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()
F1, F2, F3 = font(30), font(20), font(15)
INK, CY, YE, WH = (14, 12, 24), (44, 232, 245), (254, 231, 97), (255, 255, 255)
NAMES = {'lac': 'Лакросс', 'spin': 'Спинорама', 'fake': 'Ложный замах'}
ma = json.load(open(A + '/meta.json'))['meta']
blocks = []
# планшет
PW, PH = 240, 255
for k in ['lac', 'spin', 'fake']:
    for src, lab in [(B, 'было (код)'), (A, 'стало (PixelLab)')]:
        row = []
        for i in range(9):
            f = '%s/pad-%s-%d.png' % (src, k, i)
            row.append(Image.open(f).convert('RGB').resize((PW, PH), Image.NEAREST) if os.path.exists(f) else None)
        blocks.append(('Планшет: ' + NAMES[k], lab, row, PW, PH))
# лёд
CW, CH, Z = 120, 110, 2
ice = [q for q in ma if q['w'] == 'ice' and q.get('still') and q['still'].get('tf')]
runs = []
for q in ice:
    if (q['k'], q['X']) not in runs: runs.append((q['k'], q['X']))
for key in runs:
    qs = [q for q in ice if (q['k'], q['X']) == key]
    side = 'слева от ворот' if key[1] < 160 else 'справа от ворот' if key[1] > 160 else 'по центру'
    for src, lab in [(B, 'было (код)'), (A, 'стало (PixelLab)')]:
        row = []
        for q in qs:
            st = q['still']; a, b, c, d, e, f = st['tf']; cw, ch, bx, by, bw, bh = st['cv']; sx = bw / cw
            hx, hy = st['px'], st['py'] + 27; X = bx + (a * hx + c * hy + e) * sx; Y = by + (b * hx + d * hy + f) * sx
            fn = '%s/ice-%s-%d-%d.png' % (src, key[0], key[1], q['i'])
            if not os.path.exists(fn): row.append(None); continue
            im = Image.open(fn).convert('RGB'); x0, y0 = int(X - CW * 0.55), int(Y - CH * 0.8)
            row.append(im.crop((x0, y0, x0 + CW, y0 + CH)).resize((CW * Z, CH * Z), Image.NEAREST))
        blocks.append(('Лёд: %s\n%s' % (NAMES[key[0]], side), lab, row, CW * Z, CH * Z))
LW = 230; W = LW + 9 * max(PW, CW * Z) + 20
Hh = 70 + sum(b[4] + 8 for b in blocks) + 30
sh = Image.new('RGB', (W, Hh), INK); dr = ImageDraw.Draw(sh)
dr.text((16, 16), CAP, font=F1, fill=CY)
y = 70
for name, lab, row, w, h in blocks:
    dr.multiline_text((10, y + 10), name, font=F3, fill=CY, spacing=4); dr.text((10, y + 56), lab, font=F2, fill=YE if 'стало' in lab else WH)
    for i, im in enumerate(row):
        if im: sh.paste(im, (LW + i * (w + 2), y))
    y += h + 8
sh.save(OUT); print(OUT, sh.size)
