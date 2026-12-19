# Лист для глаз: кадры лент x4, тонкие тёмные точки (клюшка) красным, найденный крюк жёлтым крестом.
import sys, json
from PIL import Image, ImageDraw
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import kryuk
out = sys.argv[1]; paths = sys.argv[2:]; S = 4
rows = []
for p in paths:
    im, n = kryuk.frames(p); rows.append((p, im, n))
W = max(n for _, _, n in rows) * 64 * S; Hh = len(rows) * 64 * S
sheet = Image.new('RGBA', (W, Hh), (200, 220, 235, 255)); d = ImageDraw.Draw(sheet)
for r, (p, im, n) in enumerate(rows):
    hj = json.load(open(p[:-4] + '.kryuk.json')) if len(sys.argv) and __import__('os').path.exists(p[:-4] + '.kryuk.json') else None
    for k in range(n):
        fr = im.crop((k * 64, 0, k * 64 + 64, 64)).resize((64 * S, 64 * S), Image.NEAREST); sheet.alpha_composite(fr, (k * 64 * S, r * 64 * S))
        a = kryuk.analyze(im, k)
        h = (hj['frames'][k]['puck'] if hj else a.get('hook')) if (hj or a['ok']) else None
        if h:
            x = k * 64 * S + h[0] * S + S / 2; y = r * 64 * S + h[1] * S + S / 2
            d.line((x - 10, y, x + 10, y), fill=(255, 220, 0, 255), width=2); d.line((x, y - 10, x, y + 10), fill=(255, 220, 0, 255), width=2)
        d.text((k * 64 * S + 4, r * 64 * S + 2), str(k), fill=(0, 0, 0, 255))
sheet.save(out)
