"""Сборка сдачи: из ответов PixelLab в assets/ (1 точка = 1 точка игры), kadry-2x/, yd.json (точки опоры), листы «было / стало»."""
from obsh import *
from sheet import sheet, font
from PIL import ImageDraw
import glob, shutil
A = ROOT + "/assets/"; K2 = ROOT + "/kadry-2x/"; L = ROOT + "/листы/"
for d in (A, K2):
    shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
def R(name, i): return Image.open(sorted(glob.glob(O + name + "_[0-9][0-9].png"))[i])
META = {}
def put(name, im, ax=None, ay=None, note=None):
    im.save(A + name + ".png"); im.resize((im.width * 2, im.height * 2), Image.NEAREST).save(K2 + name + ".png")
    META[name] = {"w": im.width, "h": im.height}
    if ax is not None: META[name].update({"ax": ax, "ay": ay})
    if note: META[name]["note"] = note
    return im
# ---------- 1. жители и гости двора ----------
# (имя кадра кода, ответ, номер, холст, dy, окно кода x0 y0, линия ног Y, x опоры)
ZH = {
 "janitor": [("a", "ik/n2_a", 10), ("b", "ik/n2_a", 11), ("c", "ik/n2_a", 12)], "neighbor": [("bag_a", "zh/zh1_a", 3), ("bag_b", "zh/zh1_a", 4), ("a", "zh/zh1_a", 5), ("c", "zh/zh1_a", 6)],
 "moroz": [("a", "zh/zh1_a", 7), ("b", "zh/zh1_a", 8), ("c", "zh/zh1_a", 9)], "truck": [("", "zh/zh1_a", 10)], "horse": [("a", "zh/zh1_a", 11), ("b", "zh/zh1_a", 12)], "tree": [("", "zh/zh1_a", 13)],
 "cat": [("a", "zh/zh2_a", 0), ("b", "zh/zh2_a", 1)], "crow": [("sit", "zh/zh2_a", 2), ("fly_a", "zh/zh2_a", 3), ("fly_b", "zh/zh2_a", 4)], "snegir": [("sit", "zh/zh2_a", 5), ("fly_a", "zh/zh2_a", 6), ("fly_b", "zh/zh2_a", 7)],
 "ezh": [("a", "zh/zh2_a", 8), ("b", "zh/zh2_a", 9), ("curl", "zh/zh2_a", 10)], "blini": [("", "ik/n2_a", 9)], "cake": [("", "zh/zh1_a", 14)] }
BOX = {"janitor": (76, 256, 48, 48, 304, 100), "truck": (68, 268, 64, 36, 300, 100), "cat": (84, 126, 32, 24, 146, 100), "crow": (84, 180, 32, 24, 200, 100), "neighbor": (76, 252, 48, 48, 300, 100), "tree": (76, 246, 48, 56, 300, 100),
       "snegir": (88, 184, 24, 20, 200, 100), "ezh": (84, 348, 32, 20, 364, 100), "horse": (58, 266, 68, 36, 300, 100), "moroz": (72, 250, 48, 56, 302, 100), "blini": (80, 262, 40, 40, 300, 100), "cake": (205, 282, 48, 48, 327, 221)}
SMALL = ("cat", "crow", "snegir", "ezh")
BYLO = {}; STALO = {}
for who, frs in ZH.items():
    x0, y0, w, h, Y, X = BOX[who]; size, dy = (32, 5) if who in SMALL else (64, 6)
    ox, oy = (size - w) // 2, size - h - dy; ax, ay = X - x0 + ox, Y - y0 + oy
    ims = [clean(R(n, i)) for _, n, i in frs]
    bb = [im.getbbox() for im in ims]; u = (min(b[0] for b in bb), min(b[1] for b in bb), max(b[2] for b in bb), max(b[3] for b in bb))
    for (fr, n, i), im in zip(frs, ims):
        name = "yd_" + who + ("_" + fr if fr else ""); c = im.crop(u); STALO[name] = c
        codef = {"janitor": "janitor_" + fr, "neighbor": "neighbor_" + fr, "moroz": "moroz_" + fr, "truck": "truck", "horse": "horse_" + fr, "tree": "tree", "cat": "cat_" + fr, "crow": "crow_" + fr, "snegir": "snegir_" + fr, "ezh": "ezh_" + fr, "blini": "blini", "cake": "cake"}[who]
        b = Image.open(V + codef + ".png").convert("RGBA"); BYLO[name] = b.crop(b.getbbox())
        if who not in ("tree", "cake", "cat", "crow"): put(name, c, ax - u[0], ay - u[1])
        else: STALO[name] = (c, ax - u[0], ay - u[1])
# кот: два кадра и уши из-за вывески
for fr in ("a", "b"):
    c, ax, ay = STALO["yd_cat_" + fr]; put("yd_cat_" + fr, c, ax, ay); STALO["yd_cat_" + fr] = c
c = STALO["yd_cat_a"]; m = META["yd_cat_a"]; px = c.load(); top = [x for x in range(c.width) if px[x, 0][3] or px[x, 1][3]]
ears = c.crop((min(top) - 1, 0, max(top) + 2, 4)); put("yd_cat_hide", ears, m["ax"] - (min(top) - 1), m["ay"], "уши из-за вывески: рисовать в той же точке, что кота")
# ворона: сидит с варежкой (как в коде), варежка отдельно (падает)
for fr in ("sit", "fly_a", "fly_b"):
    c, ax, ay = STALO["yd_crow_" + fr]; put("yd_crow_" + fr, c, ax, ay); STALO["yd_crow_" + fr] = c
c = STALO["yd_crow_sit"]; px = c.load(); red = [(x, y) for y in range(c.height) for x in range(c.width) if px[x, y][:3] in ((0xe4, 0x3b, 0x44), (0xa2, 0x26, 0x33), (0x9e, 0x28, 0x35))]
if red:
    b = (min(x for x, y in red) - 1, min(y for x, y in red) - 1, max(x for x, y in red) + 2, max(y for x, y in red) + 2); mit = c.crop(b); q = mit.load()
    for y in range(mit.height):
        for x in range(mit.width):
            if q[x, y][3] and q[x, y][:3] not in ((0xe4, 0x3b, 0x44), (0xa2, 0x26, 0x33), (0x9e, 0x28, 0x35), (0xff, 0xff, 0xff)): q[x, y] = (0, 0, 0, 0)
    put("yd_crow_mitten", clean(mit), mit.width // 2, mit.height, "варежка падает: низ по центру")
# ёлка: огни. Лампочки = красные, жёлтые, голубые, розовые точки между звездой и подарками
c, ax, ay = STALO["yd_tree"]; STALO["yd_tree"] = c; px = c.load(); W, H = c.size
BUL = {(0xe4, 0x3b, 0x44), (0xfe, 0xe7, 0x61), (0x2c, 0xe8, 0xf5), (0xf6, 0x75, 0x7a), (0xfe, 0xae, 0x34), (0x00, 0x99, 0xdb)}
seen = set(); comps = []
for y in range(9, H - 10):
    for x in range(W):
        if (x, y) in seen or not px[x, y][3] or px[x, y][:3] not in BUL: continue
        st = [(x, y)]; seen.add((x, y)); comp = []
        while st:
            cx, cy = st.pop(); comp.append((cx, cy))
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = cx + dx, cy + dy
                if 0 <= nx < W and 9 <= ny < H - 10 and (nx, ny) not in seen and px[nx, ny][3] and px[nx, ny][:3] in BUL: seen.add((nx, ny)); st.append((nx, ny))
        comps.append(comp)
comps.sort(key=lambda q: (q[0][1], q[0][0]))
def tree(off):
    t = c.copy(); q = t.load()
    for i, comp in enumerate(comps):
        if off(i):
            for x, y in comp: q[x, y] = (0x26, 0x5c, 0x42, 255)
    return t
put("yd_tree_a", c, ax, ay, "все огни горят"); put("yd_tree_b", tree(lambda i: i % 2 == 0), ax, ay, "горит половина огней"); put("yd_tree_c", tree(lambda i: i % 2 == 1), ax, ay, "горит другая половина"); put("yd_tree_off", tree(lambda i: True), ax, ay, "огни погашены")
STALO["yd_tree_b"] = Image.open(A + "yd_tree_b.png"); STALO["yd_tree_a"] = STALO.pop("yd_tree"); BYLO["yd_tree_a"] = BYLO.pop("yd_tree")
lamp = Image.new("RGBA", c.size, (0, 0, 0, 0)); q = lamp.load()
for comp in comps:
    for x, y in comp: q[x, y] = px[x, y]
put("yd_tree_lit", lamp, ax, ay, "только огни: рисовать поверх ночной тени (glow)")
json.dump({"bulbs": len(comps)}, open(V + "tree_lamps.json", "w"))
# торт и шарики: делим по пустому столбцу
c, ax, ay = STALO.pop("yd_cake"); px = c.load(); cols = [any(px[x, y][3] for y in range(c.height)) for x in range(c.width)]
gap = [x for x in range(1, c.width - 1) if not cols[x] and cols[x - 1]][0]
cake = c.crop((0, 0, gap, c.height)); cake = cake.crop((0, cake.getbbox()[1], gap, cake.getbbox()[3])); bal = c.crop((gap, 0, c.width, c.height)); bb = bal.getbbox(); bal = bal.crop(bb)
cb = c.crop((0, 0, gap, c.height)).getbbox()
put("yd_cake", cake, ax, ay - cb[1], "точка опоры: код рисует торт в 221,327"); put("yd_balloons", bal, ax - gap - bb[0], ay - bb[1], "та же точка опоры, что у торта")
STALO["yd_cake"] = c; 
# ---------- салют ----------
# Свой запрос салюта (ответы/fx/salut) вышел редким и мелким. Берём утверждённый салют из пакета эффектов (fx_firework, тоже PixelLab):
# кадры с 4-го (без ракеты: во дворе салют вспыхивает сразу в небе), пять цветов двора перекраской по яркости.
sal = [UI + "fx_firework.png"]
if sal:
    im = Image.open(sal[0]).convert("RGBA"); frs = [im.crop((i * 64, 0, i * 64 + 64, 64)) for i in range(3, im.width // 64)]
    COL = {"red": ("#e43b44", "#a22633"), "yellow": ("#fee761", "#feae34"), "cyan": ("#2ce8f5", "#0099db"), "pink": ("#f6757a", "#b55088"), "green": ("#63c74d", "#3e8948")}
    def hx3(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
    for cn, (c1, c2) in COL.items():
        st = Image.new("RGBA", (64 * len(frs), 64), (0, 0, 0, 0))
        for i, f in enumerate(frs):
            f = f.copy(); q = f.load()
            for y in range(f.height):
                for x in range(f.width):
                    r, g, b, a = q[x, y]
                    if a < 128: q[x, y] = (0, 0, 0, 0); continue
                    l = 0.3 * r + 0.59 * g + 0.11 * b; q[x, y] = ((255, 255, 255) if l > 235 else hx3(c1) if l > 200 else hx3(c2)) + (255,)
            st.paste(f, (i * 64, 0))
        put("yd_salut_" + cn, st, None, None, "лента %d кадров 64x64, центр кадра = центр взрыва, 12 кадров в секунду" % len(frs))
# ---------- 2. наклейки ----------
S1 = ["valenok", "puck", "lamp", "dog", "snowman", "stick", "skates", "mitten", "can", "thermos", "whistle", "sled", "snegir", "ezh", "horse"]
S2 = ["moroz", "air_shtanga", "air_valenok", "air_pushka", "air_rikoshet", "air_yula", "air_boss", "air_super", "r3_own", "r3_next", "r3_big", "r3_jan"]
def icon(im, size=24):
    im = clean(im, "dark"); b = im.getbbox(); im = im.crop(b)
    if im.width > size: d = im.width - size; im = im.crop((d // 2, 0, d // 2 + size, im.height))
    if im.height > size: d = im.height - size; im = im.crop((0, d - d // 2, im.width, d - d // 2 + size))
    c = Image.new("RGBA", (size, size), (0, 0, 0, 0)); c.paste(im, ((size - im.width) // 2, (size - im.height + 1) // 2)); return c
def RR(d, col, x, y, w, h, r):
    import math
    for i in range(h):
        dd = r - i if i < r else i - (h - r - 1) if i >= h - r else 0; n = round(r - math.sqrt(r * r - dd * dd)) if dd else 0; d.rectangle([x + n, y + i, x + w - n - 1, y + i], fill=col)
def frame(obj, bg, rare):
    c = Image.new("RGBA", (30, 30), (0, 0, 0, 0)); d = ImageDraw.Draw(c); RR(d, "#181425", 0, 0, 30, 30, 4); RR(d, "#feae34" if rare else "#fffbe0", 1, 1, 28, 28, 3); RR(d, bg, 3, 3, 24, 24, 2); c.alpha_composite(obj, (3, 3))
    if rare: d.rectangle([5, 4, 5, 6], fill="#fffbe0"); d.rectangle([4, 5, 6, 5], fill="#fffbe0")
    return c
SM = {m[0]: m for m in json.load(open(V + "stick_meta.json")) + json.load(open(V + "stick_meta_air.json"))}
for k, v in json.load(open(V + "r3meta.json")).items(): SM[v["id"]] = [v["id"], v["name"], v["bg"], False]
src = {n: ("ik/s1_a", i) for i, n in enumerate(S1)}; src.update({n: ("ik/s2_a", i) for i, n in enumerate(S2)}); src["thermos"] = ("ik/n3_a", 0); src["r3_next"] = ("ik/n3_a", 1)
SB = []; SS = []
for n in S1 + S2:
    o = icon(R(*src[n])); put("stk_" + n, o); m = SM[n]; f = frame(o, m[2], m[3]); f.resize((60, 60), Image.NEAREST).save(K2 + "stk30_" + n + ".png")
    SB.append((n, Image.open(V + "stk_" + n + ".png").convert("RGBA"))); SS.append((n, f))
# наклейки «Матча дня»: листок календаря PixelLab, цифра кодом (цифры и есть смысл)
DIG = {"1": ["010", "110", "010", "010", "111"], "3": ["111", "001", "011", "001", "111"], "7": ["111", "001", "010", "010", "010"], "4": ["101", "101", "111", "001", "001"], "0": ["111", "101", "101", "101", "111"]}
cal = icon(R("ik/n1_a", 11)); cb = cal.getbbox()
YDDAY = {"day_first": ("#3e8948", "1"), "day_row3": ("#0099db", "3"), "day_row7": ("#68386c", "7"), "day_row14": ("#b55088", "14"), "day_row30": ("#f77622", "30"), "day_legend": ("#124e89", "L"), "day_star": ("#feae34", "*")}
for k, (bg, t) in YDDAY.items():
    if t == "L": o = icon(R("ik/n1_a", 13))
    elif t == "*": o = icon(R("ik/n1_a", 12))
    else:
        o = cal.copy(); d = ImageDraw.Draw(o); s = 2; w = len(t) * 3 * s + (len(t) - 1) * s; x0 = (cb[0] + cb[2] - w) // 2 + 0; y0 = cb[3] - 14
        for ci, ch in enumerate(t):
            for yy, row in enumerate(DIG[ch]):
                for xx, v in enumerate(row):
                    if v == "1": d.rectangle([x0 + ci * 4 * s + xx * s, y0 + yy * s, x0 + ci * 4 * s + xx * s + s - 1, y0 + yy * s + s - 1], fill=bg)
    put("stk_" + k, o); f = frame(o, bg, False); f.resize((60, 60), Image.NEAREST).save(K2 + "stk30_" + k + ".png"); SS.append((k, f))
    b = Image.new("RGBA", (30, 30), (0x18, 0x14, 0x25, 255)); d = ImageDraw.Draw(b); d.rectangle([1, 1, 28, 28], fill="#fffbe0"); d.rectangle([3, 3, 26, 26], fill=bg); d.rectangle([6, 8, 23, 10], fill="#ffffff"); d.rectangle([9, 6, 10, 9], fill="#181425"); d.rectangle([19, 6, 20, 9], fill="#181425"); d.text((15 - 3 * len(t), 13), t, fill="#ffffff", font=font(9)); SB.append((k, b))
# ---------- 3. подарки, бонусы, неделя, жесты, предметы ----------
GF = ["skates", "tape", "stick", "helmet", "gloves", "laces", "wax", "board", "thermos", "whistle", "wrist", "mittens"]
GB = []; GS = []
for i, n in enumerate(GF):
    o = icon(R("ik/n3_a", 2) if n == "gloves" else R("ik/n3_a", 3) if n == "laces" else R("ik/gift_a", i)); put("it_" + n, o); GS.append((n, o)); GB.append((n, Image.open(V + "gift_" + n + ".png").convert("RGBA")))
for i, k in enumerate(("two", "big", "gate")):
    o = icon(R("ik/s2_a", 12 + i)); put("air_bon_" + k, o); GS.append(("бонус " + k, o)); GB.append(("бонус " + k, Image.open(V + "bon_" + k + ".png")))
NEW = []
N1 = ["wk_cell", "wk_cell_match", "wk_cell_life", "wk_medal_gold", "wk_medal_silver", "wk_medal_bronze", "gest_0_shot", "gest_1_wow", "gest_2_again", "gest_3_breathe", "gest_4_thanks", None, None, None, "it_stick_big"]
for i, n in enumerate(N1):
    if n: o = icon(R("ik/n1_a", i), 28); put(n, o); NEW.append((n, o))
def big(name, i, size=None):
    im = clean(R("ik/n2_a", i)); im = im.crop(im.getbbox()); put(name, im); NEW.append((name, im)); return im
for i, n in enumerate(("lg_0_city", "lg_1_region", "lg_2_top", "lg_3_cup")): big(n, i)
cup = big("cup", 4); big("it_poster", 5); big("it_baul", 6)
ra, rb = clean(R("ik/n2_a", 7)), clean(R("ik/n2_a", 8)); u = (min(ra.getbbox()[0], rb.getbbox()[0]), min(ra.getbbox()[1], rb.getbbox()[1]), max(ra.getbbox()[2], rb.getbbox()[2]), max(ra.getbbox()[3], rb.getbbox()[3]))
for n, im in (("ref_a", ra), ("ref_b", rb)): im = im.crop(u); put(n, im, 32 - u[0], im.height); NEW.append((n, im))
# ---------- 4. болельщики ----------
FN = ["shtanga", "valenok", "pushka", "rikoshet", "yula"]; FB = []; FS = []
for i, n in enumerate(FN):
    a, b = clean(R("ik/fan_a", i * 2)), clean(R("ik/fan_a", i * 2 + 1)); top = min(a.getbbox()[1], b.getbbox()[1])
    for fr, im, up in (("a", a, ""), ("b", b, "_up")):
        im = im.crop((4, top, 44, 48)); put("air_fan_%s_%s" % (n, fr), im, 20, im.height, "по пояс; низ картинки на край стола"); FS.append((n + " " + fr, im)); c0 = Image.open(V + "fan_" + n + up + ".png").convert("RGBA"); FB.append((n + " " + fr, c0.crop(c0.getbbox())))
json.dump(META, open(A + "yd.json", "w"), ensure_ascii=False, indent=1)
# ---------- листы «было / стало» ----------
BG = (24, 20, 37)
def pairs(title, bylo, stalo, out, k, cols, w=None):
    F = font(13); F2 = font(10); cw = w or max(max(a.width for _, a in bylo), max(b.width for _, b in stalo)); ch = max(max(a.height for _, a in bylo), max(b.height for _, b in stalo))
    rows = (len(stalo) + cols - 1) // cols; cellw = cw * k * 2 + 22; cellh = ch * k + 34; S = Image.new("RGB", (cols * cellw + 12, rows * cellh + 44), BG); d = ImageDraw.Draw(S)
    d.text((10, 8), title + "   слева было в игре (рисунок кодом), справа стало (PixelLab)", fill=(254, 231, 97), font=F)
    for i, (n, st) in enumerate(stalo):
        x = 10 + (i % cols) * cellw; y = 36 + (i // cols) * cellh; d.rectangle([x - 2, y - 2, x + cellw - 10, y + cellh - 8], fill=(58, 68, 102))
        by = bylo[i][1] if i < len(bylo) and bylo[i] else None
        for j, im in enumerate((by, st)):
            if im is None: continue
            b = im.resize((im.width * k, im.height * k), Image.NEAREST); S.paste(b, (x + j * (cw * k + 8) + (cw * k - b.width) // 2, y + ch * k - b.height), b)
        d.text((x, y + ch * k + 4), n, fill=(192, 203, 220), font=F2)
    S.save(L + out)
zn = [n for n in ["yd_janitor_a", "yd_janitor_b", "yd_janitor_c", "yd_truck", "yd_cat_a", "yd_cat_b", "yd_crow_sit", "yd_crow_fly_a", "yd_crow_fly_b", "yd_neighbor_bag_a", "yd_neighbor_bag_b", "yd_neighbor_a", "yd_neighbor_c", "yd_tree_a", "yd_snegir_sit", "yd_snegir_fly_a", "yd_snegir_fly_b", "yd_ezh_a", "yd_ezh_b", "yd_ezh_curl", "yd_horse_a", "yd_horse_b", "yd_moroz_a", "yd_moroz_b", "yd_moroz_c", "yd_blini", "yd_cake"]]
pairs("1. Жители и гости двора.", [(n, BYLO[n]) for n in zn], [(n[3:], STALO[n] if not isinstance(STALO[n], tuple) else STALO[n][0]) for n in zn], "1 Жители и гости двора, было и стало.png", 3, 5)
pairs("2. Альбом: 34 наклейки.", SB, SS, "2 Наклейки альбома, было и стало.png", 3, 9)
pairs("3. Шкафчик: 12 подарков. Аэрохоккей: 3 значка бонусов.", GB, GS, "3 Подарки и бонусы, было и стало.png", 4, 8, 24)
pairs("4. Аэрохоккей: болельщики по пояс (a стоит, b руки вверх).", FB, FS, "4 Болельщики аэрохоккея, было и стало.png", 3, 5)
# кубок кодом (было)
kb = Image.new("RGBA", (34, 30), (0, 0, 0, 0)); d = ImageDraw.Draw(kb); Kc = "#181425"; cx, cy = 17, 20
for col, x, y, w, h in ((Kc, -11, -15, 22, 14), ("#fee761", -9, -13, 18, 10), ("#feae34", -9, -6, 18, 3), ("#ffffff", -7, -12, 3, 6), (Kc, -15, -13, 4, 8), ("#fee761", -14, -12, 2, 6), (Kc, 11, -13, 4, 8), ("#fee761", 12, -12, 2, 6), (Kc, -4, -1, 8, 6), ("#feae34", -2, -1, 4, 5), (Kc, -9, 4, 18, 6), ("#c0cbdc", -7, 5, 14, 3)):
    d.rectangle([cx + x, cy + y, cx + x + w - 1, cy + y + h - 1], fill=col)
kb.save(V + "cup_kod.png")
S = sheet(NEW, L + "_new.png", 4, 9, BG); W5 = max(S.width, 400); T = Image.new("RGB", (W5, S.height + 36 + 150), BG); d = ImageDraw.Draw(T)
d.text((10, 8), "5. Новое, в игре рисунков не было: «Неделя», жесты «С другом», знаки лиг, кубок, афиша, баул, клюшка, судья", fill=(254, 231, 97), font=font(13)); T.paste(S, (0, 30))
d.text((10, S.height + 36), "Кубок: было кодом (увеличен в игре в 1,9 раза) и стало", fill=(192, 203, 220), font=font(11)); b = kb.resize((34 * 4, 30 * 4), Image.NEAREST); T.paste(b, (10, S.height + 54), b); b = cup.resize((cup.width * 2, cup.height * 2), Image.NEAREST); T.paste(b, (170, S.height + 54), b)
T.save(L + "5 Новые значки и предметы.png"); os.remove(L + "_new.png")
print(len(META), "файлов")
