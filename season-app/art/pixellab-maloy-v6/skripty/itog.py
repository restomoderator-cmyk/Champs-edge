"""Итог: выбранные ответы -> кадры 1x/2x и два листа (сравнение; Малой и Дед вместе).
Кадр целиком от генератора. Кодом: сетка 2x->1x, палитра без румянца и красного, брови #6E4A34, перекраска остатков тёмной обводки.
itog.py <папка art/pixellab-geroi-v2> <папка кадров 1x прошлого круга>"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import svod, svod2
from PIL import Image, ImageDraw, ImageFont
R = svod.R; DED, OLD = sys.argv[1], sys.argv[2]
Z4 = [(0xF0,0xA4,0x98), (0x68,0x20,0x20), (0xA0,0x28,0x38), (0x8C,0xD8,0xF8)]
SEL = {"norm": ["k1c_glaza_05", "k1_neytral_01", "k1_neytral_11"],
       "radost": ["k2_radost_obida_06", "k2_radost_obida_07", "k3_pravki_01"],
       "obida": ["k4_obida_06", "k4_obida_07", "k4_obida_08"],
       "reshimost": ["k3_pravki_02", "k3_pravki_03", "k3_pravki_04"],
       "rasteryan": ["k3_pravki_05", "k3_pravki_06", "k3_pravki_07"]}
VID = ["anfas", "34", "profil"]; VRU = ["Анфас", "Вполоборота", "Профиль"]
RU = {"radost": "Радость", "obida": "Обида", "reshimost": "Решимость", "rasteryan": "Растерянность"}
fr = {}
for e, fs in SEL.items():
    for v, f in zip(VID, fs):
        o, n = svod2.kadr(f"{R}/ответы/{f}.png", Z4); fr[(e, v)] = o
        ink = sum(1 for p in o.getdata() if p[3] and p[:3] == svod2.INK)
        print(f"maloy_{v}_{e}: перекрашено точек обводки {n}, тёмных точек (глаза, рот) {ink}")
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
# Лист 1: сравнение
C = 40 * Z; G = 14; L = 190
W = L + 6 * (C + G) + G; H = 100 + (C + 70) + 4 * (C + 30) + 30
im = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(im)
d.text((16, 12), "Малой без контура и без «аниме» (PixelLab, 19.12.2026)", font=f1, fill=YE)
d.text((16, 46), "Кадры 40x40, точка спрайта = 7 точек листа. Убраны: тёмная обводка, румянец, глаза-дуги, большие белки, рот «о».", font=f3, fill=WH)
y = 100; d.text((16, y + 120), "Спокойно:\nбыло / стало", font=f2, fill=CY)
old = ["maloy_anfas_v2", "maloy_34_vladelec", "maloy_profil_vladelec"]
for i, v in enumerate(VID):
    cell(im, d, op(f"{OLD}/{old[i]}.png"), L + (2 * i) * (C + G), y, f"{VRU[i]}, было")
    cell(im, d, fr[("norm", v)], L + (2 * i + 1) * (C + G), y, f"{VRU[i]}, стало")
y += C + 70
for r, e in enumerate(RU):
    d.text((16, y + r * (C + 30) + 130), RU[e], font=f2, fill=CY)
    for i, v in enumerate(VID):
        cell(im, d, op(f"{OLD}/maloy_{v}_{e}.png"), L + (2 * i) * (C + G), y + r * (C + 30))
        cell(im, d, fr[(e, v)], L + (2 * i + 1) * (C + G), y + r * (C + 30))
    if r == 0:
        for i in range(3):
            d.text((L + (2 * i) * (C + G) + 4, y + 4), "было", font=f3, fill=WH); d.text((L + (2 * i + 1) * (C + G) + 4, y + 4), "стало", font=f3, fill=WH)
out1 = f"{R}/Лист сравнения, Малой без контура и без аниме (19.12.2026 01-40).png"
if not os.path.exists(out1): im.save(out1)
print(out1, im.size)
# Лист 2: Малой и Дед вместе
W = 1300; TOP = 400; H = 70 + TOP + 40 + 5 * (C + 50) + 20
im = Image.new("RGB", (W, H), BG); d = ImageDraw.Draw(im)
d.text((30, 20), "Малой и Дед (PixelLab, 19.12.2026): Малой без контура, как Дед", font=f1, fill=YE)
d.rectangle((30, 70, W - 30, 70 + TOP), fill=CELL); d.text((45, 80), "Вместе: Малой вполоборота смотрит на Деда", font=f3, fill=CY)
m = big(fr[("norm", "34")]); dd = big(op(f"{DED}/ded-sborka/ded_cross_smirk.png")); base = 70 + TOP - 10
im.paste(m, (360, base - m.height), m); im.paste(dd, (670, base - dd.height), dd)
y = 70 + TOP + 40
for r, (cap, e, de) in enumerate([("Спокойно", "norm", "norm"), ("Радость", "radost", "radost"), ("Решимость / строго", "reshimost", "strog"),
                                  ("Обида / грусть", "obida", "grust"), ("Растерянность / удивление", "rasteryan", "udivlenie")]):
    yy = y + r * (C + 50); d.text((30, yy + 130), cap, font=f2, fill=CY)
    cell(im, d, fr[(e, "anfas")], 420, yy); cell(im, d, op(f"{DED}/ded/ded_lico_{de}.png"), 760, yy)
out2 = f"{R}/Малой и Дед вместе, без контура (19.12.2026 01-40).png"
if not os.path.exists(out2): im.save(out2)
print(out2, im.size)
