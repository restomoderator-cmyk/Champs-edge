#!/usr/bin/env python3
"""Опорные входы из ИГРОВЫХ спрайтов (не из прошлых ответов PixelLab): фигура по пояс + игровое лицо, точка удвоена.
    python3 vhod.py <season-app/assets> <папка вход>"""
import sys, os
from PIL import Image
A, OUT = sys.argv[1:3]
def make(body, face, fy, y0, name, rows=48):
    b = Image.open(f"{A}/{body}.png").convert("RGBA")
    f = Image.open(f"{A}/{face}.png").convert("RGBA")
    if "hero" in face:   # решение владельца 18.12: брови Малого цвета волос, на пару тонов светлее (#6E4A34)
        px = f.load()
        for y in range(8, 15):
            for x in range(10, 30):
                if px[x, y][:3] == (0xC9, 0x8A, 0x5E): px[x, y] = (0x6E, 0x4A, 0x34, 255)
    b.alpha_composite(f, (0, fy))
    c = b.crop((0, y0, 40, y0 + rows))
    c.save(f"{OUT}/{name}_1x_40x{rows}.png")
    c.resize((80, rows * 2), Image.NEAREST).save(f"{OUT}/{name}_2x_80x{rows*2}.png")
make("ch_grandfather_cross", "fc_grandfather_norm_c", 0, 0, "ded_cross")
make("ch_grandfather_note", "fc_grandfather_norm_c", 0, 0, "ded_note")
make("ch_grandfather_point", "fc_grandfather_norm_c", 0, 0, "ded_point")
make("ch_grandfather_sit", "fc_grandfather_norm_c", 0, 0, "ded_sit")
make("ch_hero_stand_kit", "fc_hero_norm_c", 10, 8, "maloy_anfas")
for e in ("joy", "sad", "smirk", "stern", "wow"):
    make("ch_grandfather_cross", f"fc_grandfather_{e}_c", 0, 0, f"ded_cross_{e}")
    make("ch_hero_stand_kit", f"fc_hero_{e}_c", 10, 8, f"maloy_anfas_{e}")
