"""Просмотр: python3 see.py out.png scale cols файл1 файл2 ...  (тёмный фон, NEAREST)"""
import sys; from PIL import Image
out, sc, cols = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs = sys.argv[4:]
ims = [Image.open(f).convert("RGBA") for f in fs]; w = max(i.width for i in ims); h = max(i.height for i in ims)
rows = (len(ims) + cols - 1) // cols; S = Image.new("RGBA", (cols * (w + 2), rows * (h + 2)), (58, 68, 102, 255))
for n, im in enumerate(ims):
    bg = Image.new("RGBA", (w, h), (139, 155, 180, 255)); bg.alpha_composite(im, ((w - im.width) // 2, h - im.height)); S.paste(bg, ((n % cols) * (w + 2) + 1, (n // cols) * (h + 2) + 1))
S.resize((S.width * sc, S.height * sc), Image.NEAREST).save(out)
