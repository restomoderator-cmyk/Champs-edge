"""Говорящий рот: из 7 кадров vocal-animation берётся только рот (строки рта внутри контура), остальное со спокойного лица.
Выход: novye/<hero>/fc_<hero>_norm_rot_<положение>.png (холст как у лица игры) и kadry/<hero>/<hero>_rot_<положение>.png (40x40).
    python3 sbor_rot.py [лист.png]"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib, emo, sbor_lica as sl, sbor_hero as sh
from PIL import Image
ORDER = ["rest", "closed", "small_open", "medium_open", "wide_open", "round", "teeth"]
def geom(hero):
    sl.HAIR_ALL = sl.HAIR[hero]
    if hero == "hero":
        b = lib.op(sh.MAL + "norm.png"); return b, sl.inner(b, 32), sh.Y_M, None
    b = lib.op(f"{lib.ROOT}/kadry/{hero}/{hero}_norm_c.png"); S = sl.shoulders(b); return b, sl.inner(b, S), sl.eyes(emo.baza(hero))[0][1] + 5, S
rows = []
for hero in ("hero", "hero2", "hero3", "hero4", "kid"):
    b, M, ym, S = geom(hero); names = list(json.load(open(f"{lib.ROOT}/ответы/{hero}/rot7.json"))["visemes"].keys()); FP = sl.facepal(hero); row = []
    os.makedirs(f"{lib.ROOT}/novye/{hero}", exist_ok=True)
    for v in ORDER:
        src = lib.snap(lib.down(Image.open(f"{lib.ROOT}/ответы/{hero}/rot7_{names.index(v):02d}.png")), FP); r = b.copy(); n = 0
        for (x, y) in M:
            if y >= ym and src.getpixel((x, y))[3] and src.getpixel((x, y)) != r.getpixel((x, y)): r.putpixel((x, y), src.getpixel((x, y))); n += 1
        r.save(f"{lib.ROOT}/kadry/{hero}/{hero}_rot_{v}.png")
        f = sh.head_only(r).crop((0, 2, 40, 30)) if hero == "hero" else sl.facefile(hero, r, S)
        f.save(f"{lib.ROOT}/novye/{hero}/fc_{hero}_norm_rot_{v}.png"); row.append(r); print(hero, v, "точек рта", n)
    rows.append(row)
lib.sheet(rows, 5).save(sys.argv[1] if len(sys.argv) > 1 else f"{lib.ROOT}/kadry/rot.png")
