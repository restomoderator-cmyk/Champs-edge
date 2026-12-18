"""Сборка кадра: утверждённый кадр 40x40 + точки PixelLab ТОЛЬКО внутри прямоугольников глаз. Вне их кадр не трогается (проверяется)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import svod
from PIL import Image
R = svod.R
STAR = os.path.dirname(R) + "/PixelLab Малой утверждённый, с контуром без аниме (19.12.2026 01-41)/кадры 1x/"
BOX = {"anfas": [(12, 18, 18, 21), (21, 18, 27, 21)], "34": [(18, 18, 24, 21), (26, 18, 31, 21)], "profil": [(23, 18, 28, 21)]}
def kadr(view, emo, otvet):
    b = Image.open(f"{STAR}maloy_{view}_{emo}.png").convert("RGBA")
    if not otvet: return b, 0
    o = svod.kadr(f"{R}/ответы/{otvet}.png"); r = b.copy(); n = 0
    for x0, y0, x1, y1 in BOX[view]:
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                p = o.getpixel((x, y))
                if p != b.getpixel((x, y)): r.putpixel((x, y), p); n += 1
    vne = [(x, y) for y in range(40) for x in range(40) if r.getpixel((x, y)) != b.getpixel((x, y)) and not any(x0 <= x <= x1 and y0 <= y <= y1 for x0, y0, x1, y1 in BOX[view])]
    assert not vne, vne
    return r, n
if __name__ == "__main__":   # просмотр: sborka.py лист.png view:emo:otvet ...
    Z = 8; a = sys.argv[2:]; W = Image.new("RGB", (len(a) * 40 * Z, 40 * Z), (40, 40, 50))
    for i, s in enumerate(a):
        v, e, o = s.split(":"); k, n = kadr(v, e, o); print(s, n)
        bg = Image.new("RGBA", (40, 40), (40, 40, 50, 255)); bg.alpha_composite(k)
        W.paste(bg.convert("RGB").resize((40 * Z, 40 * Z), Image.NEAREST), (i * 40 * Z, 0))
    W.save(sys.argv[1])
