"""Лист для просмотра: python3 smotret.py out.png масштаб колонок файл..."""
import sys, warnings; warnings.simplefilter("ignore")
from PIL import Image
out, sc, cols = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs = sys.argv[4:]
ims = [Image.open(f).convert("RGBA") for f in fs]; ims = [i.resize((i.width * sc, i.height * sc), Image.NEAREST) for i in ims]
w = max(i.width for i in ims) + 8; h = max(i.height for i in ims) + 8; rows = (len(ims) + cols - 1) // cols
sh = Image.new("RGBA", (w * cols, h * rows), (40, 40, 50, 255))
for k, i in enumerate(ims): sh.alpha_composite(i, ((k % cols) * w + 4, (k // cols) * h + 4))
sh.save(out)
