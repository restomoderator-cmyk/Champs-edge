"""Лист снимков экранов подарка первому составу: python3 tools/gift_sheet.py папка_снимков выход.jpg [имена без .png через запятую]"""
import sys, os
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]
names = sys.argv[3].split(',') if len(sys.argv) > 3 else sorted(f[:-4] for f in os.listdir(src) if f.endswith('.png'))
cols = int(os.environ.get('COLS', 6)); W, H = 260, 563
rows = (len(names) + cols - 1) // cols; sheet = Image.new('RGB', (cols * (W + 8) + 8, rows * (H + 26) + 8), '#181425'); d = ImageDraw.Draw(sheet)
for i, n in enumerate(names):
    im = Image.open(os.path.join(src, n + '.png')).convert('RGB'); im.thumbnail((W, H))
    x = 8 + (i % cols) * (W + 8); y = 8 + (i // cols) * (H + 26); sheet.paste(im, (x, y + 16)); d.text((x, y + 2), n.replace('gift-', ''), fill='#fee761')
q = 88
while True:
    sheet.save(out, quality=q)
    if os.path.getsize(out) < 950000 or q <= 40: break
    q -= 8
print(out, os.path.getsize(out), 'качество', q)
