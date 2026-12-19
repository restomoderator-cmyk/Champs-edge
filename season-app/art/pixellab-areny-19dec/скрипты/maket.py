#!/usr/bin/env python3
"""Грубые раскладки кодом (размер и место каждого предмета) для запросов: PixelLab перерисовывает их, ничего не двигая."""
import os, math
from PIL import Image, ImageDraw
A = "/home/user/Champs-edge/season-app/assets/"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = ROOT + "/вход/"; O = ROOT + "/ответы/"
BULB = ["#fee761", "#e43b44", "#2ce8f5", "#63c74d"]

def rastet():
    """Арена растёт: баннер 160x22 (8,4), растяжка 120x18 (8,32), шарфы 9x6 x3 (140/152/164, 38)"""
    im = Image.new("RGBA", (184, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle((8, 4, 167, 25), fill="#fee761", outline="#181425"); d.rectangle((10, 6, 165, 7), fill="#feae34"); d.rectangle((10, 22, 165, 23), fill="#feae34")
    d.rectangle((8, 32, 127, 49), fill="#ffffff", outline="#181425"); d.rectangle((10, 34, 125, 35), fill="#e43b44"); d.rectangle((10, 46, 125, 47), fill="#e43b44")
    for i, (c1, c2) in enumerate((("#e43b44", "#ffffff"), ("#17a7b8", "#ffffff"), ("#f77622", "#181425"))):
        x = 140 + 12 * i; d.rectangle((x, 38, x + 8, 43), fill=c1, outline="#181425")
        for k in (2, 5): d.rectangle((x + k, 39, x + k, 42), fill=c2)
    im.save(V + "maket_rastet.png"); return im

def fest():
    """Праздник: гирлянда 320x20 (0,0); флажки 320x16 (0,24); гирлянда ворот 100x12 (0,44); гирлянда борта лёжа 120x8 (0,60);
    конфетти 32x32 (0,72); ёлка 40x64 (110,44); фонарик 16x24 (160,44); фонарик горит (184,44); знак льда 80x44 (212,44)"""
    im = Image.new("RGBA", (320, 112), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for x in range(320):  # дуги по 80
        y = 2 + int(round(10 * math.sin(math.pi * (x % 80) / 80))); d.point((x, y), fill="#3a4466")
    for i, x in enumerate(range(5, 320, 10)):
        y = 3 + int(round(10 * math.sin(math.pi * (x % 80) / 80))); d.rectangle((x - 2, y, x + 1, y + 4), fill=BULB[i % 4], outline="#181425")
    d.line((0, 25, 319, 25), fill="#3a4466")
    for x in range(0, 320, 16): d.polygon([(x + 2, 26), (x + 13, 26), (x + 7, 38)], fill="#e43b44", outline="#181425")
    d.line((0, 46, 99, 46), fill="#3a4466")
    for i, x in enumerate(range(5, 100, 10)): d.rectangle((x - 2, 47, x + 1, 51), fill=BULB[i % 4], outline="#181425")
    d.line((0, 63, 119, 63), fill="#3a4466")
    for i, x in enumerate(range(7, 120, 15)): d.rectangle((x - 2, 61, x + 1, 65), fill=BULB[i % 4], outline="#181425")
    cols = ["#fee761", "#e43b44", "#2ce8f5", "#63c74d", "#f77622", "#b55088", "#ffffff", "#3b55b8"]
    for i in range(8):
        cx, cy = (i % 4) * 8, 72 + (i // 4) * 8
        if i % 3 == 0: d.rectangle((cx + 2, cy + 2, cx + 5, cy + 5), fill=cols[i])
        elif i % 3 == 1: d.polygon([(cx + 2, cy + 5), (cx + 5, cy + 5), (cx + 3, cy + 2)], fill=cols[i])
        else: d.rectangle((cx + 2, cy + 3, cx + 5, cy + 4), fill=cols[i])
    # ёлка
    for k, (w, y) in enumerate(((10, 52), (18, 64), (26, 78), (34, 92))): d.polygon([(130, y - 10), (130 - w // 2, y + 6), (130 + w // 2, y + 6)], fill="#3e8948", outline="#181425")
    d.rectangle((127, 98, 132, 106), fill="#8a6247", outline="#181425"); d.rectangle((128, 44, 131, 47), fill="#fee761")
    for i, (x, y) in enumerate(((126, 60), (134, 70), (122, 76), (136, 84), (128, 90), (118, 94), (140, 96))): d.rectangle((x, y, x + 2, y + 2), fill=BULB[i % 4])
    # фонарики
    for x, c in ((160, "#8b9bb4"), (184, "#fee761")):
        d.line((x + 8, 44, x + 8, 49), fill="#3a4466"); d.rectangle((x + 3, 50, x + 12, 64), fill=c, outline="#181425"); d.rectangle((x + 5, 65, x + 10, 66), fill="#181425")
    # знак льда
    cx, cy = 252, 66
    for a in range(6):
        t = math.pi * a / 3; d.line((cx, cy, cx + 20 * math.cos(t), cy + 20 * math.sin(t)), fill="#2ce8f5", width=3)
    d.ellipse((cx - 7, cy - 5, cx + 7, cy + 5), fill="#181425")
    im.save(V + "maket_fest.png"); return im

def duel():
    """Буллиты 320x440: линия ворот на 60-й точке. Лёд, ворота, зона вратаря, борт: куски rink_long и board_side художницы."""
    rk = Image.open(A + "rink_long.png").convert("RGBA")
    im = Image.new("RGBA", (320, 440), "#dfe9f5")
    im.paste(rk.crop((0, 18, 320, 218)), (0, 0))               # ворота: линия ворот 78 -> 60
    ice = rk.crop((8, 150, 312, 180))
    for y in range(160, 440, 30): im.paste(ice, (8, y))        # чистый лёд ниже зоны
    circ = rk.crop((108, 508, 212, 612))                        # центральный круг художницы
    px = circ.load()
    for y in range(104):
        for x in range(104):
            r, g, b, a = px[x, y]
            if abs(r - 0xe4) < 30 and g < 110 and (x - 52) ** 2 + (y - 52) ** 2 > 40 ** 2 * 0 and abs(y - 52) < 2: px[x, y] = (0xdf, 0xe9, 0xf5, 255)  # убрать красную линию через круг
    im.paste(circ, (108, 198))
    d = ImageDraw.Draw(im)
    d.rectangle((158, 378, 161, 381), fill="#e43b44")          # точка бросающего
    bd = Image.open(A + "board_side.png").convert("RGBA").crop((0, 0, 8, 440))
    im.paste(bd, (0, 0)); im.paste(bd.transpose(Image.FLIP_LEFT_RIGHT), (312, 0))
    for c, y, hh in (("#c0cbdc", 0, 2), ("#ffffff", 2, 4), ("#fee761", 6, 2)): d.rectangle((0, y, 319, y + hh - 1), fill=c)
    im.save(V + "maket_duel.png"); return im

def playoff():
    """Плей-офф: поверх трибун «Сталеваров» грубо: ферма со светом сверху (ряды 0-9), баннеры на перилах снизу (52-63), 4 флага"""
    im = Image.open(O + "a3_stal_calm_00.png").convert("RGBA"); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 319, 8), fill="#262b44"); d.line((0, 4, 319, 4), fill="#5a6988")
    for x in range(20, 320, 40): d.rectangle((x - 4, 3, x + 3, 9), fill="#ffffff", outline="#181425")
    for i, x in enumerate(range(0, 320, 80)):
        d.rectangle((x + 4, 52, x + 75, 63), fill="#ffffff" if i % 2 == 0 else "#fee761", outline="#181425"); d.rectangle((x + 8, 55, x + 71, 56), fill="#181425"); d.rectangle((x + 8, 59, x + 71, 60), fill="#181425")
    for x in (44, 124, 204, 284):
        d.line((x, 14, x, 40), fill="#181425"); d.polygon([(x + 1, 14), (x + 22, 17), (x + 20, 28), (x + 1, 26)], fill="#ffffff", outline="#181425"); d.line((x + 2, 20, x + 20, 22), fill="#fee761", width=2)
    im.save(V + "maket_playoff.png"); return im

if __name__ == "__main__":
    for f in (rastet, fest, duel, playoff):
        im = f(); k = 4 if im.width < 200 else 2
        im.resize((im.width * k, im.height * k), 0).save(V + "maket_" + f.__name__ + "_x.png")
