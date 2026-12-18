"""Итог: кадры 1x/2x и два листа. Кадр = утверждённый кадр (19.12 01-41) + глаза от PixelLab внутри прямоугольников глаз (sborka.py).
itog.py <папка art/pixellab-geroi-v2/ded> <папка «Дед с контуром»/кадры 1x>"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import svod, sborka
from PIL import Image, ImageDraw, ImageFont
R = svod.R; DED, DK = sys.argv[1], sys.argv[2]; T = "19.12.2026 02-00"
SEL = {"norm": ["k3_inp_anfas_norm_shire_00", "", ""],
       "radost": ["k4_inp_anfas_radost_00", "k2_inp_34_radost_00", "k4_inp_profil_radost_00"],
       "obida": ["k3_inp_anfas_obida_00", "k3_inp_34_obida_b_00", "k1_profil_06"],
       "reshimost": ["k4_inp_anfas_reshimost_00", "k3_inp_34_reshimost_00", ""],
       "rasteryan": ["k1_anfas_10", "k5_inp_34_rasteryan_dalniy_00", "k1_profil_08"]}
VID = ["anfas", "34", "profil"]; VRU = ["Анфас", "Вполоборота", "Профиль"]
RU = {"norm": "Спокойно", "radost": "Радость", "obida": "Обида", "reshimost": "Решимость", "rasteryan": "Растерянность"}
fr, old, cnt = {}, {}, {}
for e, fs in SEL.items():
    for v, f in zip(VID, fs):
        o, n = sborka.kadr(v, e, f); fr[(e, v)] = o; cnt[(e, v)] = n
        old[(e, v)] = Image.open(f"{sborka.STAR}maloy_{v}_{e}.png").convert("RGBA")
        cols = sorted(set("%02X%02X%02X" % p[:3] for p in o.getdata() if p[3]))
        print(f"maloy_{v}_{e}: изменено точек {n} (все внутри прямоугольников глаз), дыр {len(svod.dyry(o))}, цветов {len(cols)}")
        svod.save(f"maloy_{v}_{e}", o)
F = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"; FN = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
f1, f2, f3 = ImageFont.truetype(F, 24), ImageFont.truetype(F, 17), ImageFont.truetype(FN, 15)
BG, CELL, CY, WH, YE = (30, 33, 52), (68, 72, 98), (130, 225, 235), (235, 235, 240), (255, 210, 70)
Z = 7
def big(a): return a.resize((a.width * Z, a.height * Z), Image.NEAREST)
def op(p): return Image.open(p).convert("RGBA")
def cell(im, d, a, x, y, cap=""):
    b = big(a); d.rectangle((x, y, x + b.width - 1, y + b.height - 1), fill=CELL); im.paste(b, (x, y), b)
    if cap: d.text((x, y + b.height + 4), cap, font=f3, fill=WH)
# Лист 1: было / стало
C = 40 * Z; G = 28; L = 190; PW = 2 * C + 6
W = L + 3 * (PW + G); H = 130 + 5 * (C + 44)
im = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(im)
d.text((16, 12), "Малой, глаза исправлены: было / стало (PixelLab, 19.12.2026)", font=f1, fill=YE)
d.text((16, 46), "Кадры 40x40, точка спрайта = 7 точек листа. Менялись только глаза: обычные открытые, ровные, без скоса.", font=f3, fill=WH)
d.text((16, 66), "Контур, волосы, брови, нос, рот, свитер точка в точку как в утверждённом наборе. Слева в паре было, справа стало.", font=f3, fill=WH)
for i in range(3): d.text((L + i * (PW + G) + 4, 98), VRU[i] + ": было / стало", font=f2, fill=CY)
for r, e in enumerate(RU):
    y = 126 + r * (C + 44); d.text((16, y + 130), RU[e], font=f2, fill=CY)
    for i, v in enumerate(VID):
        x = L + i * (PW + G); n = cnt[(e, v)]
        cell(im, d, old[(e, v)], x, y); cell(im, d, fr[(e, v)], x + C + 6, y, f"изменено точек: {n}" if n else "без изменений (глаза уже ровные)")
out1 = f"{R}/Малой, глаза было и стало ({T}).png"
if not os.path.exists(out1): im.save(out1)
print(out1, im.size)
# Лист 2: Малой и Дед вместе
W = 1300; TOP = 400; H = 70 + TOP + 40 + 5 * (C + 50) + 20
im = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(im)
d.text((30, 20), "Малой и Дед вместе, оба с контуром. Глаза Малого исправлены (PixelLab, 19.12.2026)", font=f1, fill=YE)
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
