#!/usr/bin/env python3
"""Сборка сдачи из ответов PixelLab. Код делает только: нарезку, сведение «радуются» к «спокойным» (где PixelLab ничего не менял, берётся точка спокойных),
«недовольны» = перекраска «радуются» тем же красным сдвигом, что у художницы (у неё crowd_boo это перекрашенный crowd_cheer), перекраску гостевых трибун в 8 наборов соперников,
тёмный контур вместо белой каймы после вырезания фона, второй кадр гирлянд."""
import os, colorsys, shutil
import numpy as np
from PIL import Image
A = "/home/user/Champs-edge/season-app/assets/"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
O = ROOT + "/ответы/"; OUT = ROOT + "/assets/"; X2 = ROOT + "/kadry-2x/"
for d in (OUT, X2):
    shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
def ld(n): return Image.open(O + n + "_00.png").convert("RGBA")
def save(im, name):
    im.save(OUT + name + ".png"); k = 2
    im.resize((im.width * k, im.height * k), 0).save(X2 + name + ".png")

# ---- «недовольны»: сдвиг художницы (подгонка по её 15 парам цветов cheer -> boo) ----
ch = np.array(Image.open(A + "crowd_cheer.png").convert("RGB")).reshape(-1, 3).astype(float)
bo = np.array(Image.open(A + "crowd_boo.png").convert("RGB")).reshape(-1, 3).astype(float)
pairs = {}
for p, q in zip(map(tuple, ch), map(tuple, bo)): pairs[p] = q
src = np.array([p for p in pairs if not (min(p) > 230 or max(p) < 50 or p == (0, 255, 255))]); dst = np.array([pairs[tuple(p)] for p in src])
M, *_ = np.linalg.lstsq(np.c_[src, np.ones(len(src))], dst, rcond=None)
def boo(im):
    a = np.array(im.convert("RGB")).astype(float); f = a.reshape(-1, 3)
    out = np.clip(np.c_[f, np.ones(len(f))] @ M, 0, 255)
    keep = (f.min(axis=1) > 225) | (f.max(axis=1) < 50)          # белые листы и тёмный фон художница не красила
    out[keep] = f[keep]
    return Image.fromarray(out.reshape(a.shape).round().astype(np.uint8)).convert("RGBA")

def reg(calm, cheer, t=40):
    c = np.array(calm.convert("RGB")).astype(int); h = np.array(cheer.convert("RGB")).astype(int)
    m = np.abs(c - h).sum(axis=2) > t
    out = np.where(m[:, :, None], h, c).astype(np.uint8)
    return Image.fromarray(out).convert("RGBA"), float(m.mean())

def kit(name):
    k = ld(name)
    top = k.crop((0, 4, 320, 12))
    side = k.crop((0, 20, 320, 28)).transpose(Image.ROTATE_90)      # лёжа -> стоя, кромка слева (как board_side)
    col = Image.new("RGBA", (8, 830))
    for y in range(0, 830, 320): col.paste(side, (0, y))
    bench = k.crop((0, 35, 236, 44)).transpose(Image.ROTATE_90)
    return top, col, bench

# ---- перекраска гостей: бирюзовый ключ -> цвета набора соперника ----
RKITS = [("#3b55b8", "#1b2a6b", "#feae34"), ("#e43b44", "#9e2835", "#ffffff"), ("#3e8948", "#265c42", "#ffffff"), ("#262b44", "#181425", "#f77622"),
         ("#b55088", "#68386c", "#fee761"), ("#8b9bb4", "#5a6988", "#e43b44"), ("#feae34", "#b86f50", "#181425"), ("#fee761", "#c28a28", "#124e89")]
def hx(s): return np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], float)
def recolor(im, j, d):
    a = np.array(im.convert("RGBA")).astype(float); rgb = a[:, :, :3]
    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
    mx = rgb.max(axis=2); mn = rgb.min(axis=2)
    teal = (mx - mn > 40) & (g > r + 25) & (b > r + 25) & (np.abs(g - b) < 70)       # бирюзовое
    v = mx / 184.0
    J, D = hx(j), hx(d)
    light = np.clip(v, 0.8, 1.12)[:, :, None] * J
    dark = np.clip(v / 0.58, 0.75, 1.1)[:, :, None] * D
    out = np.where((v >= 0.78)[:, :, None], light, dark)
    rgb2 = np.where(teal[:, :, None], np.clip(out, 0, 255), rgb)
    a[:, :, :3] = rgb2
    return Image.fromarray(a.round().astype(np.uint8), "RGBA")

report = []
SEAM = {'medved': (0, 64), 'ded': (0, 28)}
ARENY = [("shkola", "a1_shkola_tribuny", "a2_shkola_cheer", "a2_shkola_borta"), ("zvezda", "a3_zvezda_calm2", "a4_zvezda_cheer", "a5_zvezda_borta"),
         ("medved", "a3_medved_calm", "a4_medved_cheer", "a5_medved_borta"), ("stal", "a3_stal_calm", "a4_stal_cheer", "a8_stal_borta"),
         ("ded", "a4_ded_calm", "a5_ded_cheer", "a7_ded_borta"),
         ("gosti_a", "a3_gostiA_calm", "a4_gostiA_cheer", "a5_gosti_borta"), ("gosti_b", "a3_gostiB_calm", "a4_gostiB_cheer", "a5_gosti_borta")]
SETS = {}
for key, c, h, b in ARENY:
    calm = ld(c); hraw = ld(h)
    for im in (calm, hraw):                                   # шов: у двух полос PixelLab оставил тёмный крайний столбец, берётся соседний
        rows = SEAM.get(key)
        if rows: im.paste(im.crop((318, rows[0], 319, rows[1])), (319, rows[0]))
    cheer, part = reg(calm, hraw); top, side, bench = kit(b)
    S = {"crowd_calm": calm, "crowd_cheer": cheer, "crowd_boo": boo(cheer), "board_top": top, "board_side": side, "bench_board": bench}
    SETS[key] = S; report.append(f"{key}: «радуются» отличается от «спокойных» на {part:.0%} точек")
    for n, im in S.items(): save(im, f"ar_{key}_{n}")
    if key.startswith("gosti"):
        for i, (j, d, t) in enumerate(RKITS):
            for n, im in S.items():
                if n == "crowd_boo": continue
                r = recolor(im, j, d); save(r, f"ar_{key}_k{i}_{n}")
                if n == "crowd_cheer": save(boo(r), f"ar_{key}_k{i}_crowd_boo")

# ---- плей-офф: слой поверх трибун (то, что PixelLab дорисовал поверх зала «Сталеваров») ----
base = np.array(ld("a3_stal_calm").convert("RGB")).astype(int); po = ld("a6_playoff"); p = np.array(po.convert("RGB")).astype(int)
diff = np.abs(base - p).sum(axis=2) > 60
mx = p.max(axis=2); mn = p.min(axis=2)
cloth = (p[:, :, 0] > 190) & (p[:, :, 1] > 180)                              # белая и золотая ткань
dark = mx < 85                                                              # контур, полосы, древки
m = np.zeros((64, 320), bool); m[0:9, :] = True                             # ферма со светом целиком
m[9:12, :] = diff[9:12, :] & ((mx[9:12] > 200) | dark[9:12])                # низ фонарей
fz = np.zeros((64, 320), bool)
for x in (44, 124, 204, 284): fz[12:44, x - 3:x + 27] = True
bz = np.zeros((64, 320), bool); bz[50:64, :] = True
core = cloth & diff & (fz | bz)
near = core.copy()                                                          # контур и полосы: тёмные точки вплотную к ткани
for _ in range(2):
    n = near.copy(); n[1:, :] |= near[:-1, :]; n[:-1, :] |= near[1:, :]; n[:, 1:] |= near[:, :-1]; n[:, :-1] |= near[:, 1:]
    near = core | (n & dark & (fz | bz))
pole = np.zeros((64, 320), bool)
for x in (44, 124, 204, 284): pole[12:42, x - 1:x + 2] = dark[12:42, x - 1:x + 2] & diff[12:42, x - 1:x + 2]
m |= near | pole
for _ in range(2):                                                          # одиночные точки-шум убрать
    pd = np.pad(m, 1).astype(int); nb = pd[:-2, 1:-1] + pd[2:, 1:-1] + pd[1:-1, :-2] + pd[1:-1, 2:]
    m &= (nb >= 2) | ~fz | pole
for x in range(0, 320, 80): m[52:64, x + 4:x + 76] = True                  # полотна баннеров целиком
m[9:12, :] &= True
ov = np.array(po); ov[:, :, 3] = np.where(m, 255, 0)
ov = Image.fromarray(ov, "RGBA"); save(ov, "po_over")
save(Image.fromarray(np.array(ov)[:12].copy(), "RGBA"), "po_truss")       # 320x12: только ферма со светом
b2 = np.array(ov).copy(); b2[:48, :, 3] = 0; save(Image.fromarray(b2[48:], "RGBA"), "po_banners")   # 320x16: только баннеры на перилах
f2 = np.array(ov).copy(); f2[:10, :, 3] = 0; f2[46:, :, 3] = 0; save(Image.fromarray(f2, "RGBA"), "po_flags")  # 320x64: только флаги
report.append(f"po_over: {m.mean():.0%} точек слоя непрозрачны")

# ---- вырезанные предметы: белая кайма -> тёмный контур ----
def fringe(im, on=True):
    a = np.array(im); al = a[:, :, 3] > 0
    if not on: return im
    pad = np.pad(al, 1); near = ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:])   # сосед прозрачен или край
    white = (a[:, :, :3].min(axis=2) > 215) & al & near
    a[white] = (0x18, 0x14, 0x25, 255)
    return Image.fromarray(a, "RGBA")
def box(im, x0, y0, x1, y1, w, h, dx=0, dy=0):
    out = Image.new("RGBA", (w, h)); out.alpha_composite(im.crop((x0, y0, x1, y1)), (dx, dy)); return out
def dim(im, which):
    """лампочки через одну гаснут: which 0 горят чётные, 1 нечётные. Лампочка = пятно насыщенного цвета."""
    a = np.array(im).astype(float); rgb = a[:, :, :3]; sat = (rgb.max(axis=2) - rgb.min(axis=2) > 90) & (a[:, :, 3] > 0)
    horiz = im.width >= im.height
    line = sat.any(axis=0) if horiz else sat.any(axis=1)
    runs = []; s = None
    for i, v in enumerate(list(line) + [False]):
        if v and s is None: s = i
        if not v and s is not None: runs.append((s, i)); s = None
    for k, (s, e) in enumerate(runs):
        if k % 2 == which: continue
        sl = (slice(None), slice(s, e)) if horiz else (slice(s, e), slice(None))
        blk = rgb[sl]; msk = sat[sl]
        grey = np.array([0x3a, 0x44, 0x66], float)
        blk[msk] = blk[msk] * 0.3 + grey * 0.7
    a[:, :, :3] = rgb
    return Image.fromarray(a.round().astype(np.uint8), "RGBA"), len(runs)

fe = fringe(ld("a6_fest"))
g = box(fe, 0, 0, 320, 20, 320, 20)
ga, n1 = dim(g, 1); gb, _ = dim(g, 0); save(ga, "fest_garland_a"); save(gb, "fest_garland_b"); report.append(f"гирлянда: лампочек {n1}")
fl = box(fe, 0, 24, 320, 40, 320, 16); save(fl, "fest_flags")
bg_ = box(fe, 0, 59, 120, 67, 120, 8).transpose(Image.ROTATE_90)
ba, n2 = dim(bg_, 1); bb, _ = dim(bg_, 0); save(ba, "fest_board_a"); save(bb, "fest_board_b"); report.append(f"гирлянда борта: лампочек {n2}")
save(box(fe, 0, 44, 100, 56, 100, 12), "fest_goal")
tr = np.array(box(fe, 106, 42, 146, 106, 40, 64)); tr[14:30, 0:19, 3] = 0   # конец соседней гирлянды, попавший в рамку
save(Image.fromarray(tr, "RGBA"), "fest_tree")
save(box(fe, 160, 46, 176, 70, 16, 24), "fest_lantern"); save(box(fe, 184, 46, 200, 70, 16, 24), "fest_lantern_on")
save(box(fe, 212, 44, 292, 88, 80, 44), "fest_ice")
save(box(ld("a6_fest"), 0, 72, 32, 88, 32, 16), "fest_confetti")

ra = fringe(ld("a6_rastet"))
save(box(ra, 8, 4, 168, 26, 160, 22), "grow_banner"); save(box(ra, 8, 32, 128, 50, 120, 18), "grow_number")
for i, (x0, x1) in enumerate(((138, 150), (150, 162), (162, 175))):
    c = ra.crop((x0, 34, x1, 48)); bb_ = c.getbbox(); c = c.crop(bb_); save(c, f"grow_scarf_{i + 1}"); report.append(f"grow_scarf_{i + 1}: {c.size}")
du = ld("a6_duel"); save(du, "duel_rink")
open(ROOT + "/сборка-отчёт.txt", "w").write("\n".join(report) + "\n"); print("\n".join(report)); print(len(os.listdir(OUT)), "файлов")
