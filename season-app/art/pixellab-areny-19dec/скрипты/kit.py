#!/usr/bin/env python3
"""Лист бортов художницы для запроса: верхний борт (как рисует код), боковой борт и борт скамейки, повёрнутые лёжа."""
import os
from PIL import Image
A = "/home/user/Champs-edge/season-app/assets/"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def kit():
    im = Image.new("RGBA", (320, 48), "#0e0c18")
    for c, y, hh in (("#c0cbdc", 4, 2), ("#ffffff", 6, 4), ("#fee761", 10, 2)): im.paste(Image.new("RGBA", (320, hh), c), (0, y))
    bd = Image.open(A + "board_side.png").convert("RGBA").crop((0, 0, 8, 320)).transpose(Image.ROTATE_270)  # жёлтая кромка (сторона льда) вниз
    im.paste(bd, (0, 20))
    bb = Image.open(A + "bench_board.png").convert("RGBA").transpose(Image.ROTATE_270)
    im.paste(bb, (0, 35))
    return im
if __name__ == "__main__":
    k = kit(); k.save(ROOT + "/вход/borta_kit.png"); k.resize((1280, 192), 0).save(ROOT + "/вход/borta_kit_4x.png")
