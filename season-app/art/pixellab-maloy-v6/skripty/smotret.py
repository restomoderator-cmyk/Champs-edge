"""Контактный лист ответа для просмотра: smotret.py <имя ответа> [сколько] -> scratch png (x6, NEAREST)."""
import sys, os, glob
from PIL import Image, ImageDraw
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
name = sys.argv[1]; out = sys.argv[2]; n = int(sys.argv[3]) if len(sys.argv) > 3 else 8
fs = sorted(glob.glob(f"{R}/ответы/{name}_??.png"))[:n]
Z = 6; cols = 4
w, h = Image.open(fs[0]).size
im = Image.new("RGBA", (cols * (w * Z + 8), ((len(fs) + cols - 1) // cols) * (h * Z + 8)), (90, 95, 120, 255))
d = ImageDraw.Draw(im)
for i, f in enumerate(fs):
    a = Image.open(f).convert("RGBA").resize((w * Z, h * Z), Image.NEAREST)
    x, y = (i % cols) * (w * Z + 8), (i // cols) * (h * Z + 8)
    im.alpha_composite(a, (x, y)); d.text((x + 4, y + 4), str(i), fill=(255, 255, 0))
im.save(out)
