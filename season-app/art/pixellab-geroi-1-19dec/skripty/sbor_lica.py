"""Сборка лиц героя: силуэт, контур, волосы, шея с опорного кадра; из кадра эмоции только лицо внутри контура.
Глаза: во всех эмоциях, кроме удивления, глаза опорного кадра (5x2, блик справа сверху; в грусти блик в нижнем ряду).
Выход: кадры 40x40 (kadry) и файлы игры fc_<hero>_<emo>_<c|o>.png (тот же холст, что в игре; строка 0 = верхний контур).
    python3 sbor_lica.py <hero>"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib, emo
from PIL import Image
INK = lib.INK; WH = (255, 255, 255, 255)
# выбор: (эмоция, рот) -> (метка ответа, номер картинки)
PICK = {
 "hero2": {("joy","c"):("emo_A_a",0),("sad","c"):("emo_A_a",1),("smirk","c"):("emo_A_a",2),("stern","c"):("emo_A_a",3),("wow","c"):("emo_A_a",4),("norm","o"):("emo_A_a",5),
           ("joy","o"):("emo_B_a",0),("sad","o"):("emo_B_a",1),("smirk","o"):("emo_B_a",2),("stern","o"):("emo_B_a",3),("wow","o"):("emo_B_a",4)},
 "hero3": {("joy","c"):("emo_A_a",0),("sad","c"):("emo_A_a",1),("smirk","c"):("emo_A_a",2),("stern","c"):("emo_C_a",0),("wow","c"):("emo_A_a",4),("norm","o"):("emo_A_a",5),
           ("joy","o"):("emo_B_a",0),("sad","o"):("emo_B_a",1),("smirk","o"):("emo_B_a",2),("stern","o"):("emo_C_a",2),("wow","o"):("emo_C_a",4)},
 "hero4": {("joy","c"):("emo_A_a",0),("sad","c"):("emo_A_a",1),("smirk","c"):("emo_A_a",2),("stern","c"):("emo_C_a",0),("wow","c"):("emo_A_a",4),("norm","o"):("emo_A_a",5),
           ("joy","o"):("emo_B_a",0),("sad","o"):("emo_B_a",1),("smirk","o"):("emo_B_a",2),("stern","o"):("emo_C_a",2),("wow","o"):("emo_C_a",4)},
 "kid":   {("joy","c"):("emo_A_a",0),("sad","c"):("emo_A_a",1),("smirk","c"):("emo_A_a",2),("stern","c"):("emo_A_a",3),("wow","c"):("emo_A_a",4),("norm","o"):("emo_A_a",5),
           ("joy","o"):("emo_B_a",0),("sad","o"):("emo_B_a",1),("smirk","o"):("emo_B_a",2),("stern","o"):("emo_B_a",3),("wow","o"):("emo_B_a",4),("norm","c"):("emo_B_a",5)},
}
HAIR = {"hero2": {(0x3c,0x1c,0x0f),(0x4c,0x34,0x26)}, "hero3": {(0x3c,0x1c,0x0f),(0x4c,0x34,0x26)}, "hero": {(0x3c,0x1c,0x0f),(0x4c,0x34,0x26)},
        "hero4": {(0xc0,0xcb,0xdc),(0x8b,0x9b,0xb4),(0x74,0x7f,0x90),(0x5f,0x68,0x76)}, "kid": {(0xfe,0xae,0x34)}}
CLOTH = lambda c: (c[2] > c[0] + 20)   # бирюза и тёмно-синяя куртка: синего заметно больше красного
def facepal(hero):
    """Палитра лица: без цветов одежды и без красного."""
    return [c for c in lib.pal(hero) if c == INK[:3] or c == (255, 255, 255) or not (CLOTH(c) or c == (0xe4, 0x3b, 0x44))] + [(0xc0, 0xcb, 0xdc)] * (hero == "hero4")
def shoulders(b):
    """Строка, где начинается одежда."""
    p = b.load()
    for y in range(12, b.height):
        if any(p[x, y][3] and p[x, y][:3] != INK[:3] and CLOTH(p[x, y]) and p[x, y][:3] not in HAIR_ALL for x in range(40)): return y
def eyes(b):
    """Прямоугольники глаз опорного кадра: [(x0, y0)], каждый 5x2."""
    p = b.load(); out = []
    for y in range(8, 26):
        for x in range(8, 30):
            if all(p[x + i, y][:3] == INK[:3] for i in range(4)) and p[x + 4, y][:3] == (255, 255, 255) and all(p[x + i, y + 1][:3] == INK[:3] for i in range(5)): out.append((x, y))
    assert len(out) == 2, out; return out
def inner(b, S):
    """Лицо внутри контура: непрозрачные точки выше плеч, не волосы, не у края силуэта."""
    p = b.load(); M = set()
    for y in range(1, S - 1):
        for x in range(1, 39):
            if not p[x, y][3] or p[x, y][:3] in HAIR_ALL: continue
            if any(not p[x + dx, y + dy][3] for dx in (-1, 0, 1) for dy in (-1, 0, 1)): continue
            M.add((x, y))
    return M
def build(hero):
    global HAIR_ALL
    HAIR_ALL = HAIR[hero]
    b = emo.baza(hero); S = shoulders(b); M = inner(b, S); E = eyes(b); FP = facepal(hero); bp = b.load()
    # шея: ниже подбородка лицо не трогаем. Подбородок = нижняя строка контура челюсти (самая широкая тёмная линия под ртом)
    from collections import Counter
    SKIN = Counter(bp[x, y] for x, y in M).most_common(1)[0][0]
    out = {}
    raw = {}
    for (e, k), (tag, i) in PICK[hero].items():
        raw[(e, k)] = lib.snap(lib.down(Image.open(f"{lib.ROOT}/ответы/{hero}/{tag}_{i:02d}.png")), FP)
    UP_O = {("hero3", "wow"), ("hero4", "wow"), ("kid", "wow")}   # где верх лица (брови, глаза) берётся из кадра с открытым ртом
    y_m = E[0][1] + 5                                              # с этой строки начинается рот
    def fix_eyes(rp, e):
        if e == "wow": return
        for x0, y0 in E:
            for i in range(-1, 6):
                for j in (0, 1):
                    if rp[x0 + i, y0 + j][:3] in (INK[:3], (255, 255, 255)): rp[x0 + i, y0 + j] = bp[x0 + i, y0 + j]
            for i in range(-3, 8):
                for j in range(-2, 4):
                    if (x0 + i, y0 + j) in M and rp[x0 + i, y0 + j][:3] == (255, 255, 255): rp[x0 + i, y0 + j] = SKIN
            for i in range(5):
                for j in (0, 1): rp[x0 + i, y0 + j] = bp[x0 + i, y0 + j]
            if e == "sad": rp[x0 + 4, y0] = INK; rp[x0 + 4, y0 + 1] = WH
    for e in ("norm", "joy", "sad", "smirk", "stern", "wow"):
        up = raw.get((e, "o" if (hero, e) in UP_O else "c"))
        for k in "co":
            r = b.copy(); rp = r.load(); lo = raw.get((e, k))
            for (x, y) in M:
                src = lo if y >= y_m else up
                if src is not None and src.getpixel((x, y))[3]: rp[x, y] = src.getpixel((x, y))
            fix_eyes(rp, e); out[(e, k)] = r
    return b, out, S
def facefile(hero, fr, S):
    """Файл игры: строки кадра с 2-й (верхний контур), высота как в игре; плечи и их контур убраны."""
    H = lib.op(lib.A + f"fc_{hero}_norm_c.png").height
    f = fr.crop((0, 2, 40, 2 + H)); p = f.load(); q = fr.load()
    neck = [x for x in range(40) if q[x, S - 3][3]]   # столбцы шеи с её контуром
    for y in range(H):
        fy = y + 2
        if fy >= S - 2:
            for x in range(40):
                if x < min(neck) or x > max(neck) or fy >= S: p[x, y] = (0, 0, 0, 0)
    return f
if __name__ == "__main__":
    hero = sys.argv[1]; b, out, S = build(hero)
    for d in ("kadry", "assets"): os.makedirs(f"{lib.ROOT}/{d}/{hero}", exist_ok=True)
    row1, row2, was1, was2 = [], [], [], []
    for (e, k), fr in out.items():
        fr.save(f"{lib.ROOT}/kadry/{hero}/{hero}_{e}_{k}.png"); ff = facefile(hero, fr, S); ff.save(f"{lib.ROOT}/assets/{hero}/fc_{hero}_{e}_{k}.png")
        (row1 if k == "c" else row2).append(fr); (was1 if k == "c" else was2).append(lib.op(lib.A + f"fc_{hero}_{e}_{k}.png"))
    print(hero, "плечи с", S, "цветов", len(lib.palette(*out.values())))
    files = [lib.op(f"{lib.ROOT}/assets/{hero}/fc_{hero}_{e}_c.png") for e in ("norm", "joy", "sad", "smirk", "stern", "wow")]
    lib.sheet([was1, row1, was2, row2, files], 6).save(sys.argv[2] if len(sys.argv) > 2 else f"{lib.ROOT}/kadry/{hero}_lica.png")
