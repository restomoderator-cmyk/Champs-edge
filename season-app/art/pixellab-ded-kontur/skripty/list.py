"""Лист: все кадры Деда с контуром. NEAREST, тёмный фон, подписи."""
import os, glob
from PIL import Image, ImageDraw, ImageFont
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G = "/home/user/Champs-edge/season-app/art/pixellab-geroi-v2/"
F = lambda n: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", n)
BG, FG, SUB = (38, 43, 56), (240, 240, 240), (170, 180, 200)
RU = {"norm": "спокойно", "radost": "радость", "strog": "строго", "smirk": "усмешка", "smeh": "смех", "grust": "грусть", "gordost": "гордость", "morg": "моргнул",
      "net": "нет", "podmig": "подмигнул", "udivlenie": "удивление", "vniz": "взгляд вниз", "norm_rot1": "спокойно, рот 1", "norm_rot2": "спокойно, рот 2", "norm_rot_o": "спокойно, «о»",
      "smirk_rot1": "усмешка, рот 1", "smirk_rot2": "усмешка, рот 2", "strog_rot1": "строго, рот 1", "strog_rot2": "строго, рот 2",
      "cross": "руки скрещены", "bloknot": "блокнот", "opusheny": "руки опущены", "palec1": "палец 1", "palec2": "палец 2"}
W = 2560; blocks = []
def title(t, sub=None):
    im = Image.new("RGB", (W, 64 if sub else 48), BG); d = ImageDraw.Draw(im); d.text((24, 8), t, font=F(26), fill=FG)
    if sub: d.text((24, 40), sub, font=F(15), fill=SUB)
    blocks.append(im)
def grid(items, m, per, lab=True):
    ims = [(Image.open(f).convert("RGBA"), t) for f, t in items]; w, h = ims[0][0].size; cw, chh = w * m + 12, h * m + (26 if lab else 8)
    rows = (len(ims) + per - 1) // per; im = Image.new("RGB", (W, rows * chh + 8), BG); d = ImageDraw.Draw(im)
    for i, (a, t) in enumerate(ims):
        x, y = 24 + (i % per) * cw, (i // per) * chh; b = a.resize((w * m, h * m), Image.NEAREST); im.paste(b, (x, y), b)
        if lab: d.text((x, y + h * m + 3), t, font=F(14), fill=SUB)
    blocks.append(im)
K = R + "/кадры 1x/ded_kontur_"
lica = sorted(glob.glob(K + "*.png")); lica = [f for f in lica if "telo" not in f]
order = ["norm", "radost", "strog", "smirk", "smeh", "gordost", "grust", "udivlenie", "podmig", "morg", "net", "vniz", "norm_rot1", "norm_rot2", "norm_rot_o", "smirk_rot1", "smirk_rot2", "strog_rot1", "strog_rot2"]
assert len(lica) == 19 == len(order)
title("Дед с контуром: все кадры (19.12.2026)", "Контур #181425 в 1 точку. Внутри контура кадры совпадают с исходным Дедом точка в точку: лицо, нос, глаза, борода, цвета не менялись.")
title("19 лиц")
grid([(K + k + ".png", RU[k]) for k in order], 6, 10)
title("Было / стало (без контура слева, с контуром справа)")
ex = []
for k in ("norm", "smeh", "udivlenie"): ex += [(G + f"ded/ded_lico_{k}.png", RU[k] + ", было"), (K + k + ".png", RU[k] + ", стало")]
grid(ex, 6, 9)
title("5 тел")
tl = ["cross", "bloknot", "opusheny", "palec1", "palec2"]
grid([(K + "telo_" + k + ".png", RU[k]) for k in tl] + [(G + "ded/ded_telo_palec1.png", "палец 1, было"), (K + "telo_palec1.png", "палец 1, стало")], 6, 9)
title("95 сборок: каждое тело с каждым лицом", "Строки: руки скрещены, блокнот, руки опущены, палец 1, палец 2. Столбцы в том же порядке, что лица выше.")
grid([(f"{R}/сборка/кадры 1x/ded_kontur_{b}_{k}.png", "") for b in tl for k in order], 3, 19, False)
title("Говорящий рот: 21 кадр (спокойно, усмешка, строго по 7 положений)")
vs = ["rest", "closed", "small_open", "medium_open", "wide_open", "round", "teeth"]
grid([(f"{R}/рот/кадры 1x/ded_kontur_rot_{f}_{v}.png", "") for f in ("norm", "smirk", "strog") for v in vs], 4, 14, False)
title("Анимации: кивок (9 кадров) и «нет» (9 кадров)")
grid([(f"{R}/anim/кадры 1x/{n}_kontur_{i}.png", "") for n in ("a3_ded_kivok", "a4_ded_net") for i in range(9)], 4, 9, False)
H = sum(b.height for b in blocks) + 24; sh = Image.new("RGB", (W, H), BG); y = 12
for b in blocks: sh.paste(b, (0, y)); y += b.height
out = R + "/Лист, Дед все кадры с контуром (19.12.2026).png"; sh.save(out); print(out, sh.size)
