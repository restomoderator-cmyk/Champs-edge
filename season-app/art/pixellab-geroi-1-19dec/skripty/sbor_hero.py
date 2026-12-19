"""Малой (hero): 12 лиц игры из утверждённых кадров анфас (pixellab-maloy-final-v2) и ответа hero_rot (рот, усмешка).
Верх лица (брови, глаза) всегда с утверждённого кадра; из ответа PixelLab берётся рот (строки от 25-й), у усмешки ещё брови.
Файл игры 40x28 = строки кадра 5..32 (с линией подбородка и шеей). Две верхние строки головы (контур и первая строка волос) живут в фигуре.
    python3 sbor_hero.py [лист.png]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib, sbor_lica as sl
from PIL import Image
MAL = lib.ART + "pixellab-maloy-final-v2/кадры 1x/maloy_anfas_"
MAP = {"norm": "norm", "joy": "radost", "sad": "obida", "stern": "reshimost", "wow": "rasteryan"}
ROT = {"norm": 0, "joy": 1, "sad": 2, "stern": 3, "wow": 4, "smirk": 6}; V = 0   # вариант ответа (0 или 1)
E = [(14, 19), (23, 19)]; Y_M = 25
def resp(i): return lib.snap(lib.down(Image.open(f"{lib.ROOT}/ответы/hero/rot_a_{i + 7 * V:02d}.png")), sl.facepal("hero"))
def head_only(fr):
    """Голова и шея без плеч: строки 3..32, в строке 32 только шея."""
    h = fr.crop((0, 3, 40, 33)); p = h.load()
    for x in range(40):
        if not 16 <= x <= 27: p[x, 29] = (0, 0, 0, 0)
    return h
def build():
    sl.HAIR_ALL = sl.HAIR["hero"]; b = lib.op(MAL + "norm.png"); bp = b.load(); M = sl.inner(b, 32); out = {}
    for e in ("norm", "joy", "sad", "smirk", "stern", "wow"):
        ap = lib.op(MAL + MAP[e] + ".png") if e in MAP else None
        for k in "co":
            r = (ap or b).copy(); rp = r.load()
            if e == "smirk":
                sm = resp(5)
                for (x, y) in M:
                    if y < Y_M: rp[x, y] = sm.getpixel((x, y))
                for x0, y0 in E:                     # глаза усмешки: утверждённые, спокойные
                    for i in range(-1, 6):
                        for j in (0, 1): rp[x0 + i, y0 + j] = bp[x0 + i, y0 + j]
            lo = resp(ROT[e]) if k == "o" else (resp(5) if e == "smirk" else None)
            if lo:
                for (x, y) in M:
                    if y >= Y_M and lo.getpixel((x, y))[3]: rp[x, y] = lo.getpixel((x, y))
            out[(e, k)] = r
    return out
if __name__ == "__main__":
    out = build()
    for d in ("kadry", "assets"): os.makedirs(f"{lib.ROOT}/{d}/hero", exist_ok=True)
    rows = [[], [], [], []]
    for (e, k), fr in out.items():
        fr.save(f"{lib.ROOT}/kadry/hero/hero_{e}_{k}.png"); h = head_only(fr); f = h.crop((0, 2, 40, 30)); f.save(f"{lib.ROOT}/assets/hero/fc_hero_{e}_{k}.png")
        if (e, k) == ("norm", "c"): h.save(f"{lib.ROOT}/kadry/hero/golova.png")
        rows["co".index(k) * 2].append(lib.op(lib.A + f"fc_hero_{e}_{k}.png")); rows["co".index(k) * 2 + 1].append(fr)
    print("цветов", len(lib.palette(*out.values())))
    lib.sheet(rows, 6).save(sys.argv[1] if len(sys.argv) > 1 else f"{lib.ROOT}/kadry/hero_lica.png")
