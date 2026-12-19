#!/usr/bin/env python3
"""Сборка сдачи: из ответов PixelLab в assets/ (имена для игры), kadry-2x/ и листы «было в игре / стало»."""
import os, json, glob, shutil
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = ROOT + "/ответы/"; V = ROOT + "/вход/"
A = ROOT + "/assets/"; K = ROOT + "/kadry-2x/"; L = ROOT + "/листы/"
for d in (A, K, L): os.makedirs(d, exist_ok=True)
WAS = {}
def put(name, im, was=None):
    im.save(A + name + ".png"); im.resize((im.width * 2, im.height * 2), 0).save(K + name + ".png")
    if was is not None: WAS[name] = was
def op(p): return Image.open(p).convert("RGBA")
# 1. фоны сюжета
FON = {"bg_bus": ("bus_e", "bus"), "bg_office": ("office_d", "office"), "bg_home_ded": ("home_e", "home"), "bg_flat_king": ("flat_d", "flat"), "bg_rink_side": ("rink_e", "rink"), "bg_stone": ("stone_d", "stone")}
for n, (src, z) in FON.items(): put(n, op(O + "fon/%s_00.png" % src).convert("RGB"), op(V + "zaglushka_%s.png" % z))
# 2. слалом: виды. Номер вида по заданию -> день в игре
DAY = {1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 0}
LITC = {(0xfe, 0xe7, 0x61), (0xfe, 0xae, 0x34), (0xf7, 0x76, 0x22), (0xff, 0xfb, 0xe0), (0x2c, 0xe8, 0xf5), (0xe4, 0x3b, 0x44)}
for n, d in DAY.items():
    lit = Image.new("RGBA", (384, 236), (0, 0, 0, 0))
    for lay in ("far", "near"):
        im = op(O + "slalom/sl%d_%s_a_00.png" % (n, lay)); was = op(V + "slalom/sl%d_%s.png" % (d + 1, lay))
        put("sl%d_%s" % (n, lay), im, was)
        day, night = was, op(V + "slalom/n%d_%s.png" % (d + 1, lay)); dp, npx, lp = day.load(), night.load(), lit.load()
        for y in range(night.height):
            for x in range(night.width):
                c = npx[x, y]
                if c[3] and c[:3] in LITC and dp[x, y][:3] != c[:3]: lp[x, y] = c
    put("sl%d_lit" % n, lit)
# 3. слалом: спрайты
G = json.load(open(V + "slalom_gruppy.json"))
G1 = ["dog_0", "dog_1", "dogb_0", "dogb_1", "sled_0", "sled_1", "sledman", "snowman", "bench", "fire_0", "fire_1", "ramp", "sign", "house_0", "house_1", "reeds"]
pos1 = {}
for nm in G1:
    w, h = Image.open(V + "slalom/spr_%s.png" % nm).size; pos1[nm] = [(64 - w) // 2, 64 - h - (64 - h) // 4, w, h]
G["g1"] = {"size": 64, "names": G1, "pos": pos1}
for g, q in G.items():
    for i, nm in enumerate(q["names"]):
        ox, oy, w, h = q["pos"][nm]; im = op(O + "slalom/%s_a_%02d.png" % (g, i)); bb = im.getbbox()
        # холст как у спрайта игры; если рисунок вылез за него на 1-2 точки (контур), холст расширяется симметрично
        m = 0
        if bb: m = max(0, ox - bb[0], oy - bb[1], bb[2] - (ox + w), bb[3] - (oy + h))
        m = min(m, ox, oy, q["size"] - ox - w, q["size"] - oy - h)
        put("sl_" + nm, im.crop((ox - m, oy - m, ox + w + m, oy + h + m)), op(V + "slalom/spr_%s.png" % nm))
# 4. герой слалома
put("sl_hero_glide", op(O + "slalom/geroy_baza_b_00.png"))
for grp in ("skate_a_skate_b_left", "jump_a_jump_b_jump_c", "fall_a_fall_b_fall_c"):
    ns = [grp[i:i + len(x)] for i, x in []] if False else None
for grp, ns in (("skate_a_skate_b_left", ["skate_a", "skate_b", "left"]), ("jump_a_jump_b_jump_c", ["jump_a", "jump_b", "jump_c"]), ("fall_a_fall_b_fall_c", ["fall_a", "fall_b", "fall_c"])):
    for i, nm in enumerate(ns): put("sl_hero_" + nm, op(O + "slalom/geroy_%s_%02d.png" % (grp, i)))
# 5. двор: задний план (небо прозрачное: маджента -> прозрачно), ребята, собака
w = op(O + "dvor/world_b_00.png"); px = w.load(); src = op(V + "dvor_world.png"); sp = src.load()
for y in range(w.height):
    for x in range(w.width):
        r, g, b, a = px[x, y]
        if r > 200 and b > 200 and g < 110: px[x, y] = (0, 0, 0, 0)
put("yard_back", w, src)
def feet(im):
    bb = im.getbbox(); return im.crop((0, 0, im.width, bb[3])) if bb else im
for part in ("kids1", "kids2", "kids3"):
    for i, nm in enumerate(json.load(open(V + "dvor/%s.json" % part))): put(nm, feet(op(O + "dvor/%s_a_%02d.png" % (part, i))), op(V + "dvor/%s.png" % nm))
put("yk_sht_c", feet(op(O + "dvor/sht_cd_fix_00.png")), op(V + "dvor/yk_sht_c.png")); put("yk_sht_d", feet(op(O + "dvor/sht_cd_fix_01.png")), op(V + "dvor/yk_sht_d.png"))
# 6. аэрохоккей
put("air_table", op(O + "air/stol_a_00.png").convert("RGB"), op(V + "air/stol_raskladka.png"))
for r in ("shtanga", "valenok", "pushka", "rikoshet", "yula", "shlagbaum"):
    for i, nm in enumerate(json.load(open(V + "air/face_%s.json" % r))): put("air_" + nm, op(O + "air/face_%s_a_%02d.png" % (r, i)), op(V + "air/%s.png" % nm))
for r in ("shtanga", "valenok"):
    put("air_face_%s_joy" % r, op(O + "air/face_%s_fix_00.png" % r), op(V + "air/face_%s_joy.png" % r)); put("air_face_%s_wow" % r, op(O + "air/face_%s_fix_01.png" % r), op(V + "air/face_%s_wow.png" % r))
for i in (0, 1): put("air_keeper_%s" % ("red", "blue")[i], op(O + "air/keepers_a_%02d.png" % i).crop((2, 12, 62, 52)), op(V + "air/keeper_%d.png" % i))
# ---------- листы ----------
try: F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20); Fs = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
except Exception: F = Fs = ImageFont.load_default()
def sheet(title, names, out, scale=2, cols=8, cell=None, bg="#3a4466"):
    ims = [(n, WAS.get(n), op(A + n + ".png")) for n in names]
    cw = cell or max(max(i[2].width, i[1].width if i[1] else 0) for i in ims) * scale + 12; ch = max(max(i[2].height, i[1].height if i[1] else 0) for i in ims) * scale
    rows = (len(ims) + cols - 1) // cols; rh = ch * 2 + 60
    s = Image.new("RGB", (max(cols * cw + 190, 900), 60 + rows * rh), "#1e1f2e"); d = ImageDraw.Draw(s); d.text((20, 16), title, fill="#fee761", font=F)
    for i, (n, was, now) in enumerate(ims):
        x = 170 + (i % cols) * cw; y = 60 + (i // cols) * rh
        if i % cols == 0: d.text((14, y + ch // 2 - 8), "было в игре", fill="#c0cbdc", font=Fs); d.text((14, y + ch + 14 + ch // 2 - 8), "стало (PixelLab)", fill="#2ce8f5", font=Fs)
        d.rectangle([x, y, x + cw - 8, y + ch], fill=bg); d.rectangle([x, y + ch + 14, x + cw - 8, y + 2 * ch + 14], fill=bg)
        if was: q = was.resize((was.width * scale, was.height * scale), 0); s.paste(q, (x, y), q)
        q = now.resize((now.width * scale, now.height * scale), 0); s.paste(q, (x, y + ch + 14), q)
        d.text((x, y + 2 * ch + 18), n, fill="#8b9bb4", font=Fs)
    s.save(L + out); print(out, s.size)
sheet("Шесть недостающих фонов сюжета (320x480): заглушка кодом и рисунок PixelLab", list(FON), "1 Фоны сюжета, было и стало.png", 1, 6)
sheet("Слалом: виды пруда, дальний и ближний слой (384x230)", ["sl%d_%s" % (n, l) for n in range(1, 8) for l in ("far", "near")], "2 Слалом, виды пруда.png", 1, 4)
sheet("Слалом: помехи, предметы, значки", ["sl_" + n for g in ("g3", "g4", "g1", "g2", "g5") for n in G[g]["names"]], "3 Слалом, спрайты.png", 2, 9, 150, "#8fb8e0")
sheet("Слалом: герой со спины, 10 кадров 64x96 (новые, в игре герой рисуется кодом)", ["sl_hero_" + n for n in ("glide", "skate_a", "skate_b", "left", "jump_a", "jump_b", "jump_c", "fall_a", "fall_b", "fall_c")], "4 Слалом, герой со спины.png", 2, 10, 140, "#8fb8e0")
sheet("Двор: задний план (небо прозрачное, его рисует игра)", ["yard_back"], "5 Двор, задний план.png", 2, 1, None, "#5aa0d8")
sheet("Двор: ребята (4 кадра) и собака", sorted(n for n in WAS if n.startswith("yk_")), "6 Двор, ребята и собака.png", 3, 9, 150, "#dfe9f5")
sheet("Аэрохоккей: лица соперников (8 эмоций), вратари", sorted(n for n in WAS if n.startswith("air_face")) + ["air_keeper_red", "air_keeper_blue"], "7 Аэрохоккей, лица и вратари.png", 2, 8, 130, "#8fb8e0")
sheet("Аэрохоккей: стол (320x440)", ["air_table"], "8 Аэрохоккей, стол.png", 1, 1)
print("файлов в assets:", len(os.listdir(A)))
