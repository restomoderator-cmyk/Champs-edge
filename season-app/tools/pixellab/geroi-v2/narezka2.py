#!/usr/bin/env python3
"""Нарезка ответов PixelLab «герои v2» в кадры. Рисунок PixelLab не перерисовывается:
- точка удвоена (ответ лежит ровно на сетке 2x2), кадр сводится к 1x без потерь и сохраняется в 1x и 2x;
- цвета сводятся к палитре игры; брови Малого цвета волос, на пару тонов светлее (#6E4A34, решение владельца 18.12.2026);
- Дед: голова из кадра эмоции кладётся на тело из кадра позы (один и тот же опорный рисунок, шов точный).
    python3 narezka2.py        (пути от папки набора; выбор варианта ответа в таблицах ниже)"""
import os, sys, glob
from collections import Counter
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
BROW = hx('6E4A34')
PAL_M = [hx(c) for c in ('E8B796', 'C98A5E', '4C3426', '3C1C0F', '181425', 'FFFFFF', 'C0CBDC', '2CE8F5', '22B8C8', 'A8F0F5', '1E96A0', '6E4A34', '262B44')]
PAL_D = [hx(c) for c in ('3A4466', 'C0CBDC', 'E8B796', '262B44', '181425', '747F90', 'C98A5E', 'F6F7F8', 'FFFFFF', 'E43B44', '30385A')]
def dist(a, b): return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5
def half(im):
    im = im.convert("RGBA"); o = Image.new("RGBA", (im.width // 2, im.height // 2)); p = im.load(); q = o.load()
    for y in range(o.height):
        for x in range(o.width):
            q[x, y] = Counter(p[2 * x + i, 2 * y + j] for i in (0, 1) for j in (0, 1)).most_common(1)[0][0]
    return o
def snap(im, pal, extra, thr=30):
    """Ближайший цвет палитры игры, если он ближе thr; прочие цвета (слеза, румянец, зубы, блокнот) собираются в общие группы extra."""
    px = im.load(); mp = {}
    cnt = Counter(p[:3] for p in im.get_flattened_data() if p[3] >= 128)
    for c, _ in cnt.most_common():
        best = min(pal, key=lambda p: dist(c, p))
        if dist(c, best) <= thr: mp[c] = best; continue
        e = min(extra, key=lambda p: dist(c, p)) if extra else None
        if e is None or dist(c, e) > 24: extra.append(c); e = c
        mp[c] = e
    for y in range(im.height):
        for x in range(im.width):
            p = px[x, y]
            px[x, y] = mp[p[:3]] + (255,) if p[3] >= 128 else (0, 0, 0, 0)
    return im
def save(im, sub, name):
    for k, d in ((1, "кадры 1x"), (2, "кадры 2x")):
        os.makedirs(f"{ROOT}/{sub}/{d}", exist_ok=True)
        (im if k == 1 else im.resize((im.width * 2, im.height * 2), Image.NEAREST)).save(f"{ROOT}/{sub}/{d}/{name}.png")

SKIN, SHADE = hx('E8B796'), hx('C98A5E')
def nos(fr, norm, box):
    """Нос (тень кожи) возвращается кодом с опорного кадра: Pro при правке эмоций иногда его стирает (замечание владельца 18.12).
    Точки носа опорного кадра ставятся там, где в кадре эмоции осталась голая кожа."""
    p, q = fr.load(), norm.load(); n = 0
    for y in range(box[1], box[3]):
        for x in range(box[0], box[2]):
            if q[x, y][:3] == SHADE and p[x, y][:3] == SKIN: p[x, y] = SHADE + (255,); n += 1
    return n
GLAZA_ANFAS = ("radost", "trevoga", "obida", "zlost", "reshimost", "sobran", "hitrost", "ulybka")
def glaza(fr, norm):
    """Анфас без шлема: в эмоциях, где глаза не меняются, Pro всё равно рисует их крупнее и квадратнее. Глаза-щёлочки
    (2 строки, блик справа) берутся с опорного игрового кадра; брови, рот и всё остальное остаются от PixelLab."""
    p, q = fr.load(), norm.load(); DARK, WH = hx('181425'), (255, 255, 255)
    for y in range(15, 22):
        for x in range(11, 30):
            eye = q[x, y][:3] in (DARK, WH)
            if eye: p[x, y] = q[x, y]
            elif p[x, y][:3] in (DARK, WH): p[x, y] = SKIN + (255,)
def tolko_lico(fr, norm):
    """Из кадра эмоции берётся только лицо (кожа, глаза, брови, рот опорного кадра и одна точка вокруг);
    шлем, волосы, шея и форма остаются с опорного кадра, чтобы голова не дрожала между эмоциями и не было случайных точек."""
    q = norm.load(); W, H = norm.size
    face = {(x, y) for y in range(H) for x in range(W) if q[x, y][3] and q[x, y][:3] in (SKIN, SHADE, hx('181425'), BROW)}
    # шея и ниже не лицо: всё ниже подбородка (строка, где кожа резко сужается) убирается
    rows = {}
    for x, y in face: rows.setdefault(y, []).append(x)
    ys = sorted(rows); chin = ys[-1]
    for y in ys:
        if y > ys[0] + 8 and len(rows[y]) < 0.62 * max(len(rows[k]) for k in ys if k < y): chin = y - 1; break
    face = {(x, y) for x, y in face if y <= chin}
    grow = {(x + i, y + j) for x, y in face for i in (-1, 0, 1) for j in (-1, 0, 1)}
    out = norm.copy(); o = out.load(); p = fr.load()
    for x, y in grow:
        if 0 <= x < W and 0 <= y < H and p[x, y][3]: o[x, y] = p[x, y]
    return out
NOS_M = {"anfas": (17, 20, 23, 23), "anfasv1": (17, 20, 23, 23)}   # 1x; в 3/4 и профиле нос объёмный, Pro его не трогает (проверка в конце)

# ---------- Малой ----------
# вариант ответа: запрос отдаёт 2 варианта каждой эмоции (0 и 1); здесь выбран лучший по сверке с листом
VAR_M = {}   # (вид, эмоция): 1  -> взять второй вариант
BASE_M = {"anfas": "../../вход/maloy_anfas_2x_80x80.png", "34": "../../вход/maloy_34_opora_80x80.png",
          "shlem34": "k3_01_pro_shlem_00.png", "shlemprofil": "k3_02_pro_shlem_profil_00.png", "shlemanfas": "k3_01_pro_shlem_02.png",
          "profil": "k2_04_pro_vidy_03.png"}
def maloy(var=VAR_M):
    ex = []; res = {}
    A = f"{ROOT}/Малой/ответы/"
    def put(view, emo, path):
        im = Image.open(path).convert("RGBA")
        if im.height > 80: im = im.crop((0, 0, im.width, 80))
        fr = snap(half(im), PAL_M, ex)
        if emo != "norm": fr = tolko_lico(fr, res[(view, "norm")] if (view, "norm") in res else res[("anfas", "norm")])
        if view == "anfas" and emo in GLAZA_ANFAS: glaza(fr, res[("anfas", "norm")])
        if view in NOS_M and emo != "norm": nos(fr, res[("anfas", "norm")], NOS_M[view])
        res[(view, emo)] = fr; save(fr, "Малой", f"maloy_{view}_{emo}")
    for view, b in BASE_M.items(): put(view, "norm", A + b)
    for js in sorted(glob.glob(A + "k4_*.request.json")):
        stem = js[:-len(".request.json")]; nm = os.path.basename(stem).split("_")
        view = {"anfas": "anfasv1", "anfasv2": "anfas"}.get(nm[1], nm[1]); emos = nm[-1].split("-"); n = len(emos)
        for i, e in enumerate(emos):
            if (view, e) in res and "povtor" not in stem and "k5" not in stem: pass
            v = var.get((view, e), 0)
            p = f"{stem}_{i + v * n:02d}.png"
            if os.path.exists(p): put(view, e, p)
    return res

# ---------- Дед ----------
FACES_D = {  # эмоция: (ответ, номер кадра)
 "norm": ("../../вход/ded_cross_2x_80x80", None), "strog": ("k2_01_pro_9lic", 0), "smirk": ("k2_01_pro_9lic", 1), "podmig": ("k2_01_pro_9lic", 2),
 "morg": ("k2_01_pro_9lic", 3), "vniz": ("k2_01_pro_9lic", 4), "radost": ("k2_01_pro_9lic", 5), "smeh": ("k2_01_pro_9lic", 6),
 "udivlenie": ("k2_01_pro_9lic", 7), "gordost": ("k2_01_pro_9lic", 8), "grust": ("k2_02_pro_9lic_b", 0), "net": ("k2_02_pro_9lic_b", 1),
 "norm_rot1": ("k2_02_pro_9lic_b", 2), "norm_rot2": ("k2_02_pro_9lic_b", 3), "norm_rot_o": ("k2_02_pro_9lic_b", 4),
 "strog_rot1": ("k2_02_pro_9lic_b", 5), "strog_rot2": ("k2_02_pro_9lic_b", 6), "smirk_rot1": ("k2_02_pro_9lic_b", 7), "smirk_rot2": ("k2_02_pro_9lic_b", 8)}
BODIES_D = {"cross": ("../../вход/ded_cross_2x_80x96", None), "palec1": ("k2_03_pro_tela", 0), "palec2": ("k2_03_pro_tela", 1),
            "opusheny": ("k2_03_pro_tela", 2), "bloknot": ("k2_03_pro_tela", 3)}
HEAD = (0, 0, 40, 29)   # 1x: голова с бородой до воротника; ниже идёт тело
def ded(faces=FACES_D, bodies=BODIES_D):
    ex = []; A = f"{ROOT}/Дед/ответы/"
    L = lambda s, i: snap(half(Image.open(A + s + ("" if i is None else f"_{i:02d}") + ".png")), PAL_D, ex)
    F = {k: L(*v) for k, v in faces.items()}
    for k, im in F.items():
        if k != "norm": nos(im, F["norm"], (18, 18, 22, 19))
    B = {k: L(*v) for k, v in bodies.items()}
    for im in B.values(): nos(im, F["norm"], (18, 18, 22, 19))
    for k, im in F.items(): save(im, "Дед", f"ded_lico_{k}")
    for k, im in B.items(): save(im, "Дед", f"ded_telo_{k}")
    n = 0
    for b, bi in B.items():
        for f, fi in F.items():
            fr = bi.copy(); head = fi.crop(HEAD)
            # кисть у шеи (жест) не затирается: точки головы кладутся только туда, где на кадре эмоции и на опорном лице что-то изменилось
            base = F["norm"].crop(HEAD); hp, bp, fp = head.load(), base.load(), fr.load()
            for y in range(HEAD[3]):
                for x in range(40):
                    if hp[x, y] != bp[x, y]: fp[x, y] = hp[x, y]
            save(fr, "Дед/сборка тело+лицо", f"ded_{b}_{f}"); n += 1
    return F, B, n
# ---------- рот Деда (vocal-animation) и анимации ----------
def vocal():
    """7 положений рта на трёх лицах (спокойное, строгое, усмешка). Берётся только низ лица (усы, рот, борода), верх с опорного."""
    ex = []; A = f"{ROOT}/Дед/ответы/"; n = 0
    norm = snap(half(Image.open(f"{ROOT}/вход/ded_cross_2x_80x80.png")), PAL_D, ex)
    for face, stem, base in (("norm", "k5_vocal_pixminimax_b", "../../вход/ded_cross_2x_80x80"), ("strog", "k6_vocal_strog", "k2_01_pro_9lic_00"), ("smirk", "k6_vocal_smirk", "k2_01_pro_9lic_01")):
        if not os.path.exists(A + stem + "_rest.png"): continue
        b = snap(half(Image.open(A + base + ".png")), PAL_D, ex); nos(b, norm, (18, 18, 22, 19))
        for v in ("rest", "closed", "small_open", "medium_open", "wide_open", "round", "teeth"):
            fr = snap(half(Image.open(f"{A}{stem}_{v}.png")), PAL_D, ex)
            out = b.copy(); out.paste(fr.crop((8, 19, 32, 30)), (8, 19))
            save(out, "Дед/рот 7 положений", f"ded_rot_{face}_{v}"); n += 1
    return n
def anim():
    """Анимации animate-with-text-v3: 9 кадров (первый = наш вход). Только сетка 2x -> 1x и палитра."""
    n = 0
    for js in sorted(glob.glob(f"{ROOT}/анимации/ответы/*.request.json")):
        stem = js[:-len(".request.json")]; name = os.path.basename(stem); ex = []
        pal = PAL_D if "ded" in name else PAL_M
        for i, p in enumerate(sorted(glob.glob(stem + "_*.png"))):
            save(snap(half(Image.open(p)), pal, ex), "анимации", f"{name}_{i}"); n += 1
    return n
if __name__ == "__main__":
    print(vocal(), "кадров рта;", anim(), "кадров анимации")
    m = maloy(); F, B, n = ded()
    print(len(m), "кадров Малого;", len(F), "лиц Деда,", len(B), "тел,", n, "сборок")
