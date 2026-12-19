# Крупные вырезки героя на льду по снимкам snimki.js: python3 zoom.py <папка снимков> <лист.png> [папка «было»]
import sys, json
from PIL import Image, ImageDraw
D = sys.argv[1]; OUT = sys.argv[2]; B = sys.argv[3] if len(sys.argv) > 3 else None
m = json.load(open(D + '/meta.json'))['meta']
ice = [q for q in m if q['w'] == 'ice' and q.get('still') and q['still'].get('tf')]
runs = []
for q in ice:
    key = (q['k'], q['X'])
    if key not in runs: runs.append(key)
CW, CH, Z = 120, 110, 2
rows = []
for key in runs:
    qs = [q for q in ice if (q['k'], q['X']) == key]
    rows.append((key, qs))
cols = max(len(qs) for _, qs in rows)
nr = len(rows) * (2 if B else 1)
sheet = Image.new('RGB', (110 + cols * CW * Z, nr * (CH * Z + 4)), (14, 12, 24)); d = ImageDraw.Draw(sheet)
r = 0
for key, qs in rows:
    for src, lab in ([(B, 'было'), (D, 'стало')] if B else [(D, 'стало')]):
        d.text((6, r * (CH * Z + 4) + 10), '%s x=%d' % key, fill=(44, 232, 245)); d.text((6, r * (CH * Z + 4) + 26), lab, fill=(254, 231, 97))
        for i, q in enumerate(qs):
            st = q['still']; a, b, c, dd, e, f = st['tf']; cw, ch, bx, by, bw, bh = st['cv']
            # точка героя (ноги) и шайбы в координатах экрана
            hx, hy = st['px'], st['py'] + 27
            X = a * hx + c * hy + e; Y = b * hx + dd * hy + f; sx = bw / cw
            X = bx + X * sx; Y = by + Y * sx
            try: im = Image.open('%s/ice-%s-%d-%d.png' % (src, key[0], key[1], q['i'])).convert('RGB')
            except Exception: continue
            cr = im.crop((int(X - CW * 0.55), int(Y - CH * 0.8), int(X - CW * 0.55) + CW, int(Y - CH * 0.8) + CH)).resize((CW * Z, CH * Z), Image.NEAREST)
            sheet.paste(cr, (110 + i * CW * Z, r * (CH * Z + 4)))
            d.text((110 + i * CW * Z + 4, r * (CH * Z + 4) + CH * Z - 14), 'u=%.2f %s' % (q['u'], st.get('fr', '')), fill=(255, 255, 255))
        r += 1
sheet.save(OUT)
