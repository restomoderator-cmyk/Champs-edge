# -*- coding: utf-8 -*-
"""Лист сравнения трёх версий ролика в одних и тех же секундах: python3 sravn3.py v1.mp4 v5.mp4 v6.mp4 лист.jpg ЗАГОЛОВОК"""
import sys, subprocess, io
from PIL import Image, ImageDraw, ImageFont
vids, out, title = sys.argv[1:4], sys.argv[4], sys.argv[5]
TT = [0.5, 2.0, 6.0, 9.0, 9.8, 12.0, 14.5, 16.5, 17.2, 18.5, 20.0, 20.2, 22.5, 24.9, 25.2]
CW, CH, PER = 540, 300, 2
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
def fr(v, t):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', v, '-frames:v', '1', '-vf', 'crop=1080:600:0:575,scale=%d:%d:flags=neighbor' % (CW, CH), '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout
    return Image.open(io.BytesIO(b)).convert('RGB')
tw = 3 * CW + 16; th = CH + 34
rows = (len(TT) + PER - 1) // PER
sh = Image.new('RGB', (PER * tw + 30, rows * th + 44), (24, 20, 37))
d = ImageDraw.Draw(sh)
d.text((10, 8), title, font=f, fill=(254, 231, 97))
for i, t in enumerate(TT):
    x0 = 10 + (i % PER) * (tw + 10); y0 = 40 + (i // PER) * th
    d.text((x0, y0), '%.1f с' % t, font=f, fill=(255, 255, 255))
    for k, v in enumerate(vids):
        sh.paste(fr(v, t), (x0 + k * (CW + 8), y0 + 28))
sh.save(out, quality=90)
print(out, sh.size)
