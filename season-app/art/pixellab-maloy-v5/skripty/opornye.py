"""Сырой лист 1x -> два опорных кадра 40x40 в чистой палитре. Брови сведены к #6E4A34 (правило владельца)."""
import sys, os
from PIL import Image
RAW, OUT = sys.argv[1], sys.argv[2]
PAL = [(0x3C,0x1C,0x0F),(0x4C,0x34,0x26),(0xE8,0xB7,0x96),(0xC9,0x8A,0x5E),(0x18,0x14,0x25),(255,255,255),
       (0x2C,0xE8,0xF5),(0x23,0xBA,0xC4),(0x1D,0x97,0x9F),(0x18,0x6C,0x90),(0x8C,0x60,0x38)]
BROW_SRC, BROW = (0x8C,0x60,0x38), (0x6E,0x4A,0x34)
def near(p): return min(PAL, key=lambda c: sum((a-b)**2 for a, b in zip(c, p[:3])))
a = Image.open(RAW).convert("RGBA")
def cut(x0, x1, dx):
    o = Image.new("RGBA", (40, 40), (0,0,0,0))
    for y in range(40):
        for x in range(x0, x1):
            p = a.getpixel((x, y))
            if p[3]:
                c = near(p); c = BROW if c == BROW_SRC else c
                o.putpixel((x - x0 + dx, y), c + (255,))
    return o
for name, o in (("maloy_34_vladelec", cut(3, 40, 1)), ("maloy_profil_vladelec", cut(47, 79, 4))):
    for d, k in (("кадры 1x", 1), ("кадры 2x", 2)):
        os.makedirs(f"{OUT}/{d}", exist_ok=True)
        o.resize((40*k, 40*k), Image.NEAREST).save(f"{OUT}/{d}/{name}.png")
