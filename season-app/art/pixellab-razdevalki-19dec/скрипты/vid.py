"""Просмотр: склейка ответов рядом, x2."""
import sys
from PIL import Image
out = sys.argv[1]; ims = [Image.open(f).convert('RGB') for f in sys.argv[2:]]
s = Image.new('RGB', (sum(i.width for i in ims), max(i.height for i in ims)), '#181425'); x = 0
for i in ims: s.paste(i, (x, 0)); x += i.width
k = 2 if s.width <= 640 else 1
s.resize((s.width * k, s.height * k), 0).save(out)
