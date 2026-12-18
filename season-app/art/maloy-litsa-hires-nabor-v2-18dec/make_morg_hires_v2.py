# -*- coding: utf-8 -*-
"""Моргание Малого для роликов: fc_hero_morg_hires_v2.png (80x56) и fc_hero_morg_big_hires_v2.png (96x72).
Это лицо norm из набора v2 с закрытыми глазами: глаза закрашены кожей, веки чертой в 2 точки,
тень под глазом остаётся. Запуск: python3 make_morg_hires_v2.py (готовые файлы не перезаписывает)."""
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SKIN, INK = (232, 183, 150, 255), (24, 20, 37, 255)
EYES = ((26, 35), (44, 53))          # x глаз в лице 80x56 (левый, правый), строки 30-33


def morg(src, dst, ox, oy):
    if os.path.exists(dst):
        print('уже есть', dst)
        return
    im = Image.open(src).convert('RGBA')
    for x0, x1 in EYES:
        for y in range(30, 34):
            for x in range(x0 - 1, x1 + 2):
                if im.getpixel((x + ox, y + oy)) in (INK, (255, 255, 255, 255)):
                    im.putpixel((x + ox, y + oy), SKIN)
        for x in range(x0, x1 + 1):
            im.putpixel((x + ox, 32 + oy), INK)
            im.putpixel((x + ox, 33 + oy), INK)
        im.putpixel((x0 + ox, 32 + oy), SKIN)                 # концы века скруглены
        im.putpixel((x1 + ox, 32 + oy), SKIN)
    im.save(dst)
    print(dst)


morg(os.path.join(HERE, 'fc_hero_norm_hires_v2.png'), os.path.join(HERE, 'fc_hero_morg_hires_v2.png'), 0, 0)
morg(os.path.join(HERE, 'fc_hero_norm_big_hires_v2.png'), os.path.join(HERE, 'fc_hero_morg_big_hires_v2.png'), 8, 8)
