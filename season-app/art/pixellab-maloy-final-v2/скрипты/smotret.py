"""Просмотр ответов: python3 smotret.py <префикс ответа> <куда.png> [входные кадры...]. Верхний ряд входы, ниже ответы, точка x8 (от 1x)."""
import sys, glob, os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pref, out, ins = sys.argv[1], sys.argv[2], sys.argv[3:]
fs = sorted(glob.glob(ROOT + "/ответы/" + pref + "_[0-9][0-9].png"))
S = 8; n = max(len(ins), (len(fs) + 1) // 2)
def tile(f):
    im = Image.open(f).convert("RGBA"); print(os.path.basename(f), im.size)
    im = im.resize((40, 40), Image.NEAREST)
    b = Image.new("RGBA", (40, 40), (40, 40, 50, 255)); b.alpha_composite(im)
    return b.convert("RGB").resize((40 * S, 40 * S), Image.NEAREST)
W = Image.new("RGB", (n * 40 * S, 3 * 40 * S), (40, 40, 50))
for i, f in enumerate(ins): W.paste(tile(ROOT + "/вход/" + f), (i * 40 * S, 0))
for i, f in enumerate(fs): W.paste(tile(f), ((i % n) * 40 * S, (1 + i // n) * 40 * S))
W.save(out)
