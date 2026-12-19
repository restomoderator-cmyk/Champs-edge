"""Дед (grandfather): 12 лиц игры из утверждённых кадров с контуром (pixellab-ded-kontur), без новых генераций.
Недостающие сочетания собраны кодом из утверждённых кадров: верх лица одного кадра + рот другого (силуэт у всех кадров один).
    python3 sbor_ded.py [лист.png]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from PIL import Image
K = lib.ART + "pixellab-ded-kontur/lica-i-tela/ded_kontur_"
# (верх лица, рот)
MAP = {("norm", "c"): ("norm", "norm"), ("norm", "o"): ("norm", "norm_rot1"), ("joy", "c"): ("radost", "radost"), ("joy", "o"): ("radost", "norm_rot2"),
       ("sad", "c"): ("grust", "grust"), ("sad", "o"): ("grust", "norm_rot1"), ("smirk", "c"): ("smirk", "smirk"), ("smirk", "o"): ("smirk", "smirk_rot1"),
       ("stern", "c"): ("strog", "strog"), ("stern", "o"): ("strog", "strog_rot1"), ("wow", "c"): ("udivlenie", "norm"), ("wow", "o"): ("udivlenie", "udivlenie")}
NAVY = {(0x3a, 0x44, 0x66), (0x26, 0x2b, 0x44)}
def k(n): return lib.op(K + n + ".png")
def ymouth():
    a, b = k("norm"), k("norm_rot2"); ys = [y for y in range(40) for x in range(40) if a.getpixel((x, y)) != b.getpixel((x, y))]; return min(ys)
def build():
    ym = ymouth(); out = {}
    for key, (up, lo) in MAP.items():
        r = k(up).copy(); l = k(lo)
        if up != lo: r.paste(l.crop((0, ym, 40, 40)), (0, ym))
        out[key] = r
    return out, ym
def facefile(fr):
    q = fr.load(); S = next(y for y in range(26, 40) if sum(q[x, y][:3] in NAVY and q[x, y][3] > 0 for x in range(40)) >= 6)
    f = fr.crop((0, 0, 40, 33)); p = f.load(); neck = [x for x in range(40) if q[x, S - 3][3]]
    for y in range(S - 2, 33):
        for x in range(40):
            if x < min(neck) or x > max(neck) or y >= S: p[x, y] = (0, 0, 0, 0)
    return f, S
if __name__ == "__main__":
    out, ym = build(); print("рот со строки", ym)
    for d in ("kadry", "assets"): os.makedirs(f"{lib.ROOT}/{d}/grandfather", exist_ok=True)
    rows = [[], [], [], []]
    for (e, c), fr in out.items():
        fr.save(f"{lib.ROOT}/kadry/grandfather/grandfather_{e}_{c}.png"); f, S = facefile(fr); f.save(f"{lib.ROOT}/assets/grandfather/fc_grandfather_{e}_{c}.png")
        rows["co".index(c) * 2].append(lib.op(lib.A + f"fc_grandfather_{e}_{c}.png")); rows["co".index(c) * 2 + 1].append(fr)
    print("плечи", S); lib.sheet(rows, 6).save(sys.argv[1] if len(sys.argv) > 1 else f"{lib.ROOT}/kadry/grandfather_lica.png")
