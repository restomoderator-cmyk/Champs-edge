"""Итог: выбранные ответы -> кадры 1x/2x (цвета эмоции ограничены: в решимости нет румянца и красного и т.п.) и лист сравнения.
Кадр целиком от генератора, кодом только сетка 2x->1x и палитра (брови сведены к #6E4A34)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import svod
from PIL import Image, ImageDraw, ImageFont
R = svod.R
RUM, ROT, YAZ, SLEZA = (0xF0,0xA4,0x98), (0x68,0x20,0x20), (0xA0,0x28,0x38), (0x8C,0xD8,0xF8)
ZAPRET = {"radost": [SLEZA], "obida": [ROT, YAZ, SLEZA], "reshimost": [RUM, ROT, YAZ, SLEZA], "rasteryan": [RUM, ROT, YAZ, SLEZA]}
SEL = {"radost": ["k2_radost_00", "k2_radost_04", "k3_pravki_06"], "obida": ["k2_ostalnye_00", "k2_ostalnye_01", "k2_ostalnye_02"],
       "reshimost": ["k2_ostalnye_03", "k2_ostalnye_04", "k3_pravki_08"], "rasteryan": ["k4_rasteryan_06", "k4_rasteryan_07", "k4_rasteryan_08"]}
VID = ["anfas", "34", "profil"]
RU = {"radost": "Радость", "obida": "Обида («надулся»)", "reshimost": "Решимость", "rasteryan": "Растерянность"}
full = list(svod.PAL)
frames = {}
for e, fs in SEL.items():
    svod.PAL[:] = [c for c in full if c not in ZAPRET[e]]
    for v, f in zip(VID, fs):
        o = svod.brovi(svod.svesti(f"{R}/ответы/{f}.png")); frames[(e, v)] = o
        svod.save(f"maloy_{v}_{e}", o)
svod.PAL[:] = full
def op(n): return Image.open(f"{R}/кадры 1x/{n}.png").convert("RGBA")
if "list" in sys.argv:
    F = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"; FN = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    f1, f2, f3 = ImageFont.truetype(F, 26), ImageFont.truetype(F, 18), ImageFont.truetype(FN, 15)
    Z = 8; C = 40 * Z; G = 16; L = 230
    W = L + 5 * (C + G) + G; H = 90 + (C + 60) + 40 + 4 * (C + 34) + 20
    im = Image.new("RGB", (W, H), (30, 33, 52)); d = ImageDraw.Draw(im)
    d.text((16, 12), "Малой: эмоции по кадрам владельца (PixelLab, 19.12.2026)", font=f1, fill=(255, 220, 70))
    d.text((16, 48), "Кадры 40x40, одна точка спрайта = 8 точек листа. Эмоции нарисованы PixelLab, кодом только сетка, палитра и цвет бровей #6E4A34.", font=f3, fill=(220, 220, 230))
    def cell(a, x, y, cap, sub=""):
        d.rectangle((x, y, x + C - 1, y + C - 1), fill=(70, 75, 100))
        im.paste(a.resize((C, C), Image.NEAREST), (x, y), a.resize((C, C), Image.NEAREST))
        d.text((x, y + C + 4), cap, font=f2, fill=(255, 255, 255))
        if sub: d.text((x, y + C + 26), sub, font=f3, fill=(190, 195, 210))
    y = 90
    d.text((16, y + 130), "Опорные\n(спокойное\nлицо)", font=f2, fill=(60, 230, 245))
    top = [("maloy_34_vladelec", "Вполоборота", "кадр владельца, очищен"), ("maloy_profil_vladelec", "Профиль", "кадр владельца, очищен"),
           ("maloy_anfas_v2", "Анфас, новый (основной)", "maloy_anfas_v2"), ("maloy_anfas_v4", "Анфас, вариант", "maloy_anfas_v4, лицо уже"),
           ("maloy_anfas_v3", "Анфас, вариант", "maloy_anfas_v3")]
    for i, (n, cap, sub) in enumerate(top): cell(op(n), L + i * (C + G), y, cap, sub)
    y += C + 60
    for i, t in enumerate(["Анфас", "Вполоборота", "Профиль"]): d.text((L + i * (C + G), y + 8), t, font=f2, fill=(60, 230, 245))
    y += 40
    for r, e in enumerate(SEL):
        d.text((16, y + r * (C + 34) + 140), RU[e], font=f2, fill=(60, 230, 245))
        for i, v in enumerate(VID): cell(frames[(e, v)], L + i * (C + G), y + r * (C + 34), f"maloy_{v}_{e}")
    out = f"{R}/Лист сравнения, Малой эмоции по кадрам владельца (19.12.2026 01-10).png"
    if os.path.exists(out): out = out[:-4] + " v2.png"
    im.save(out); print(out, im.size)
