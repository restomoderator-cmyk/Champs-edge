"""Лист для просмотра: sheet(пути или (подпись, Image), файл, масштаб, столбцов)."""
import sys, os
from PIL import Image, ImageDraw, ImageFont
def font(sz=11):
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",):
        if os.path.exists(f): return ImageFont.truetype(f, sz)
    return ImageFont.load_default()
def sheet(items, out, k=4, cols=8, bg=(38, 43, 68), cell=None, lab=True):
    ims = []
    for it in items:
        if isinstance(it, str): ims.append((os.path.basename(it)[:-4], Image.open(it).convert("RGBA")))
        else: ims.append(it)
    cw = cell or max(i.width for _, i in ims); ch = max(i.height for _, i in ims); F = font(10)
    rows = (len(ims) + cols - 1) // cols; W = cols * (cw * k + 8) + 8; H = rows * (ch * k + (16 if lab else 4) + 4) + 8
    S = Image.new("RGB", (W, H), bg); d = ImageDraw.Draw(S)
    for n, (name, im) in enumerate(ims):
        x = 8 + (n % cols) * (cw * k + 8); y = 8 + (n // cols) * (ch * k + (16 if lab else 4) + 4)
        d.rectangle([x - 1, y - 1, x + cw * k, y + ch * k], outline=(58, 68, 102))
        b = im.resize((im.width * k, im.height * k), Image.NEAREST); S.paste(b, (x, y), b)
        if lab: d.text((x, y + ch * k + 2), name[:int(cw * k / 6)], fill=(192, 203, 220), font=F)
    S.save(out); return S
if __name__ == "__main__":
    a = sys.argv; sheet(a[4:], a[1], int(a[2]), int(a[3]))
