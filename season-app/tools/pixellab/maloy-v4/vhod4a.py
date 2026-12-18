#!/usr/bin/env python3
"""Круг 1 (v4): входы для встроенного поворота PixelLab. Бюст анфас = игровое лицо точка в точку, шея как в игре
(2 строки, форма начинается сразу с 28-й строки), и игровая фигура целиком ch_hero_stand_kit."""
import sys, os
from PIL import Image
from obsh import *
A = "/home/user/Champs-edge/season-app/assets"
V = ROOT + "/вход/"
def game_face(name):
    f = Image.open(f"{A}/{name}.png").convert("RGBA"); px = f.load()
    for y in range(f.height):
        for x in range(f.width):
            p = px[x, y]
            if p[3] < 128: px[x, y] = (0, 0, 0, 0)
            elif p[:3] == SHADE and 8 <= y <= 14 and 10 <= x <= 29: px[x, y] = BROW + (255,)
    return f
PLECHI = [  # форма сразу под подбородком (строки 28..39): шея остаётся игровой, 2 строки
 "....HHHHHHIIIIIHHHHHHHHHHIIIIIHHHHHH....",
 "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJHHHHH",
 "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJHHHHH",
 "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJJHH",
 "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJJJH",
 "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJJJH",
 "HHHHHHHHIHHHHHHHHHHHHHHHHHHHHHHIHHHHHHJH",
 "HHHHHHHHIHHHHHHFFFFFFFFFFHHHHHHIHHHHHHJH",
 "HHHHHHHHIHHHHHHFKKKKKKKKFHHHHHHIHHHHHHJH",
 "HHHHHHHHIHHHHHHFKKKKKKKKFHHHHHHIHHHHHHJH",
 "HHHHHHHHIHHHHHHFKKKKKKKKFHHHHHHIHHHHHHJH",
 "HHHHHHHHIHHHHHHFKKKKKKKKFHHHHHHIHHHHHHJH"]
if __name__ == "__main__":
    os.makedirs(V, exist_ok=True)
    c = Image.new("RGBA", (40, 40)); c.alpha_composite(grid(PLECHI), (0, 28)); c.alpha_composite(game_face("fc_hero_norm_c"), (0, 0))
    c.save(V + "anfas_byust_1x.png"); x2(c).save(V + "anfas_byust_2x_80x80.png"); x2(c, 4).save(V + "anfas_byust_4x_160x160.png")
    b = Image.open(A + "/ch_hero_stand_kit.png").convert("RGBA"); b = b.crop((0, 12, 40, 84))
    b.save(V + "figura_1x_40x72.png"); x2(b).save(V + "figura_2x_80x144.png")
    # фигура на квадратном поле 2x (для поворота v3 лучше квадрат)
    q = Image.new("RGBA", (144, 144)); q.alpha_composite(x2(b), (32, 0)); q.save(V + "figura_2x_144x144.png")
