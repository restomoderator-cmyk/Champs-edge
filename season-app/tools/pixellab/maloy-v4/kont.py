#!/usr/bin/env python3
"""Лист-контакт: все картинки ответа в ряд крупно.  python3 kont.py <выход.png> <масштаб> <файлы...>"""
import sys
from PIL import Image, ImageDraw
from obsh import font
def kont(out, k, files, cols=8, cap=None):
    ims = [Image.open(f).convert("RGBA") for f in files]
    w = max(i.width for i in ims) * k + 8; h = max(i.height for i in ims) * k + 26
    s = Image.new("RGBA", (min(cols, len(ims)) * w, ((len(ims) + cols - 1) // cols) * h), (38, 43, 68, 255)); d = ImageDraw.Draw(s)
    for n, i in enumerate(ims):
        d.text(((n % cols) * w + 4, (n // cols) * h + 2), (cap[n] if cap else files[n].split("/")[-1][:-4])[-34:], fill=(254, 231, 97), font=font(12))
        s.alpha_composite(i.resize((i.width * k, i.height * k), Image.NEAREST), ((n % cols) * w + 4, (n // cols) * h + 20))
    s.save(out); return out
if __name__ == "__main__": print(kont(sys.argv[1], int(sys.argv[2]), sys.argv[3:]))
