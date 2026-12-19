#!/usr/bin/env python3
"""Образцы художницы для запросов: сцена верха арены (трибуны + верхний борт + лёд с боковыми бортами), как её рисует игра."""
import os
from PIL import Image
A = "/home/user/Champs-edge/season-app/assets/"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def scene(mood="calm", h=200):
    im = Image.new("RGBA", (320, h), "#dfe9f5")
    rk = Image.open(A + "rink_long.png").convert("RGBA")
    # мир: y=-62 -> строка 0
    im.paste(rk.crop((8, 2, 312, 2 + h - 64)), (8, 64))
    bd = Image.open(A + "board_side.png").convert("RGBA").crop((0, 0, 8, h - 34))
    im.paste(bd, (0, 34)); im.paste(bd.transpose(Image.FLIP_LEFT_RIGHT), (312, 34))
    im.paste(Image.new("RGBA", (320, 70), "#0e0c18"), (0, 0))
    im.paste(Image.open(A + f"crowd_{mood}.png").convert("RGBA"), (0, 0))
    for c, y, hh in (("#c0cbdc", 62, 2), ("#ffffff", 64, 6), ("#fee761", 68, 2)):
        im.paste(Image.new("RGBA", (320, hh), c), (0, y))
    return im
if __name__ == "__main__":
    for m in ("calm", "cheer", "boo"): scene(m).save(f"{ROOT}/вход/scena_{m}.png")
    scene().resize((960, 600), 0).save(f"{ROOT}/вход/scena_calm_3x.png")
