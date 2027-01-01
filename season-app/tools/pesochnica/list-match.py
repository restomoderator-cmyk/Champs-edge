#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Листы «Семь арен в матче» и «Гол в матче» из снимков телефона 390x844: python3 tools/pesochnica/list-match.py <папка снимков> <куда> <дата время>"""
import os, sys
from PIL import Image, ImageDraw, ImageFont
SRC, DST, WHEN = sys.argv[1:4]
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)


def sheet(items, title, name, cols, w=390):
    ims = [(t, Image.open(os.path.join(SRC, f + '.png')).convert('RGB')) for f, t in items]
    h = ims[0][1].height * w // ims[0][1].width; rows = -(-len(ims) // cols)
    S = Image.new('RGB', (cols * (w + 10) + 10, 50 + rows * (h + 34)), '#0b0a14'); d = ImageDraw.Draw(S); d.text((10, 12), title + ', ' + WHEN, font=F(22), fill='#fee761')
    for i, (t, im) in enumerate(ims):
        x, y = 10 + i % cols * (w + 10), 48 + i // cols * (h + 34); d.text((x, y), t, font=F(16), fill='#ffffff'); S.paste(im.resize((w, h), Image.LANCZOS), (x, y + 24))
    S.save(os.path.join(DST, name + ' (' + WHEN + ').jpg'), quality=90); print(name, S.size)


sheet([('m-shkola', 'Школьный каток, матч 1'), ('m-ded', 'Каток Деда, турнир Деда'), ('m-medved', '«Малая Медведица», матч 33'), ('m-stal', '«Сталевары», матч 41'), ('m-zvezda', '«Звезда Столицы», матч 20'), ('m-gosti_a', 'Чужая арена А, матч 4'), ('m-gosti_b', 'Чужая арена Б, матч 3')], 'Семь арен в матче, вид В', 'Лист 1. Семь арен в матче', 4)
sheet([('g-zvezda-0', '«Звезда», 0,1 с после гола'), ('g-zvezda-4', '0,35 с: пик вспышки'), ('g-zvezda-9', '0,7 с'), ('g-medved-0', '«Медведица», 0,1 с'), ('g-medved-4', '0,35 с: пик вспышки'), ('g-medved-9', '0,7 с')], 'Гол в матче, вид В', 'Лист 2. Гол в матче', 3)
