import sys
from PIL import Image
out, z = sys.argv[1], int(sys.argv[2]); ims = [Image.open(f).convert("RGBA") for f in sys.argv[3:]]
w = sum(i.width for i in ims) * z + 8 * len(ims); h = max(i.height for i in ims) * z
s = Image.new("RGB", (w, h), (70, 70, 95)); x = 0
for i in ims:
    i = i.resize((i.width * z, i.height * z), 0); s.paste(i, (x, 0), i); x += i.width + 8
s.save(out)
