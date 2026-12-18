#!/usr/bin/env python3
"""Лист сравнения: list.py <выход.png> <масштаб> <колонок> [подпись=]файл ...  (увеличение nearest, подписи сверху)"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
def sheet(out, scale, cols, items, bg=(38, 43, 68)):
    try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
    except Exception: font = ImageFont.load_default()
    ims = []
    for it in items:
        lab, f = it.split("=", 1) if "=" in it else (os.path.basename(it)[:-4], it)
        im = Image.open(f).convert("RGBA")
        s = scale if im.width <= 200 else max(1, round(scale * 96 / im.width))
        ims.append((lab, im.resize((im.width * s, im.height * s), Image.NEAREST)))
    w = max(i.width for _, i in ims) + 12; h = max(i.height for _, i in ims) + 34
    rows = (len(ims) + cols - 1) // cols
    S = Image.new("RGB", (w * cols, h * rows), bg); d = ImageDraw.Draw(S)
    for n, (lab, i) in enumerate(ims):
        x, y = (n % cols) * w, (n // cols) * h
        d.text((x + 6, y + 6), lab, fill=(254, 231, 97), font=font)
        S.paste(i, (x + 6, y + 30), i)
    S.save(out)
if __name__ == "__main__":
    sheet(sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:])
