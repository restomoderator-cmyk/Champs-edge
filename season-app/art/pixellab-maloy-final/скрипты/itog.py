"""Итог: выбранные ответы -> кадры 1x/2x и два листа («Малой утверждённый»; «Малой и Дед вместе, оба с контуром»).
Кадр целиком от генератора. Кодом только: сетка 2x->1x, палитра без румянца и красного, брови #6E4A34.
Спокойные кадры вполоборота и в профиль это кадры владельца без изменений.
itog.py <папка art/pixellab-geroi-v2/ded> <папка «Дед с контуром»/кадры 1x>"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import svod
from PIL import Image, ImageDraw, ImageFont
R = svod.R; DED, DK = sys.argv[1], sys.argv[2]; T = "19.12.2026 01-41"
SEL = {"norm": ["ответы/k2_anfas_glaza_00", "вход/maloy_34_vladelec_2x", "вход/maloy_profil_vladelec_2x"],
       "radost": ["ответы/k2_anfas_glaza_02", "ответы/k1_34_01", "ответы/k1_profil_01"],
       "obida": ["ответы/k4_obida_glaza_03", "ответы/k4_obida_glaza_04", "ответы/k4_obida_glaza_02"],
       "reshimost": ["ответы/k2_anfas_glaza_05", "ответы/k1_34_05", "ответы/k1_profil_05"],
       "rasteryan": ["ответы/k2_anfas_glaza_06", "ответы/k1_34_07", "ответы/k1_profil_06"]}
VID = ["anfas", "34", "profil"]; VRU = ["Анфас", "Вполоборота", "Профиль"]
RU = {"norm": "Спокойно", "radost": "Радость", "obida": "Обида", "reshimost": "Решимость", "rasteryan": "Растерянность"}
BASE = [R + "/вход/maloy_anfas_v2_2x.png", R + "/вход/maloy_34_vladelec_2x.png", R + "/вход/maloy_profil_vladelec_2x.png"]
INK = (0x18, 0x14, 0x25); fr = {}
for e, fs in SEL.items():
    for i, (v, f) in enumerate(zip(VID, fs)):
        o = svod.kadr(f"{R}/{f}.png"); fr[(e, v)] = o
        b = svod.svesti(BASE[i]); df = [(x, y) for y in range(40) for x in range(40) if o.getpixel((x, y)) != b.getpixel((x, y))]
        kont = sum(1 for (x, y) in df if b.getpixel((x, y))[:3] == INK and b.getpixel((x, y))[3] and not (14 <= y <= 30))
        sil = sum(1 for (x, y) in df if (o.getpixel((x, y))[3] > 0) != (b.getpixel((x, y))[3] > 0))
        print(f"maloy_{v}_{e}: отличий от кадра владельца {len(df)}, из них силуэт {sil}, контур вне лица {kont}, дыр {len(svod.dyry(o))}")
        svod.save(f"maloy_{v}_{e}", o)
svod.save("maloy_anfas_norm_glaza_kak_ran", svod.svesti(BASE[0]))   # прежний анфас (глаза блоками), для сравнения
F = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"; FN = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
f1, f2, f3 = ImageFont.truetype(F, 24), ImageFont.truetype(F, 17), ImageFont.truetype(FN, 15)
BG, CELL, CY, WH, YE = (30, 33, 52), (68, 72, 98), (130, 225, 235), (235, 235, 240), (255, 210, 70)
Z = 7
def big(a): return a.resize((a.width * Z, a.height * Z), Image.NEAREST)
def op(p): return Image.open(p).convert("RGBA")
def cell(im, d, a, x, y, cap=""):
    b = big(a); d.rectangle((x, y, x + b.width - 1, y + b.height - 1), fill=CELL); im.paste(b, (x, y), b)
    if cap: d.text((x, y + b.height + 4), cap, font=f3, fill=WH)
# Лист 1: 5 эмоций x 3 ракурса
C = 40 * Z; G = 16; L = 200
W = L + 3 * (C + G) + G; H = 120 + 5 * (C + G) + 10
im = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(im)
d.text((16, 12), "Малой утверждённый: с контуром, без «аниме» (PixelLab, 19.12.2026)", font=f1, fill=YE)
d.text((16, 46), "Кадры 40x40, точка спрайта = 7 точек листа. Контур как на кадрах владельца,", font=f3, fill=WH)
d.text((16, 66), "глаза-щёлочки с одним бликом, без румян, без глаз-дуг, без больших белков.", font=f3, fill=WH)
for i in range(3): d.text((L + i * (C + G) + 4, 96), VRU[i], font=f2, fill=CY)
for r, e in enumerate(RU):
    y = 120 + r * (C + G); d.text((16, y + 130), RU[e], font=f2, fill=CY)
    for i, v in enumerate(VID): cell(im, d, fr[(e, v)], L + i * (C + G), y)
out1 = f"{R}/Малой утверждённый, лист ({T}).png"
if not os.path.exists(out1): im.save(out1)
print(out1, im.size)
# Лист 2: Малой и Дед вместе
W = 1300; TOP = 400; H = 70 + TOP + 40 + 5 * (C + 50) + 20
im = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(im)
d.text((30, 20), "Малой и Дед вместе, оба с контуром (PixelLab, 19.12.2026)", font=f1, fill=YE)
d.rectangle((30, 70, W - 30, 70 + TOP), fill=CELL); d.text((45, 80), "Вместе: Малой вполоборота смотрит на Деда", font=f3, fill=CY)
m = big(fr[("norm", "34")]); dd = big(op(f"{DK}/ded_kontur_cross_smirk.png")); base = 70 + TOP - 10
im.paste(m, (360, base - m.height), m); im.paste(dd, (670, base - dd.height), dd)
y = 70 + TOP + 40
for r, (cap, e, de, note) in enumerate([("Спокойно", "norm", f"{DK}/ded_kontur_norm.png", ""), ("Радость", "radost", f"{DK}/ded_kontur_radost.png", ""),
        ("Решимость / строго", "reshimost", f"{DK}/ded_kontur_strog.png", ""),
        ("Обида / грусть", "obida", f"{DED}/ded_lico_grust.png", "Дед без контура, кадра с контуром ещё нет"),
        ("Растерянность / удивление", "rasteryan", f"{DED}/ded_lico_udivlenie.png", "Дед без контура, кадра с контуром ещё нет")]):
    yy = y + r * (C + 50); d.text((30, yy + 130), cap, font=f2, fill=CY)
    cell(im, d, fr[(e, "anfas")], 420, yy); cell(im, d, op(de), 760, yy, note)
out2 = f"{R}/Малой и Дед вместе, оба с контуром ({T}).png"
if not os.path.exists(out2): im.save(out2)
print(out2, im.size)
