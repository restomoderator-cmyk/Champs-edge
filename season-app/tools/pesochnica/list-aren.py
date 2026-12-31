# -*- coding: utf-8 -*-
"""Склейка снимков list-aren.js в два листа JPEG с подписями: python3 tools/pesochnica/list-aren.py <папка со снимками> <куда>"""
import os, sys
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1:3]
N = [('shkola', 'Школьный каток'), ('ded', 'Каток Деда'), ('medved', '«Малая Медведица»'), ('stal', '«Сталевары»'), ('zvezda', '«Звезда Столицы»'), ('gosti_a', 'Чужая арена А'), ('gosti_b', 'Чужая арена Б')]
F = next(f for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf') if os.path.exists(f))
f1, f2 = ImageFont.truetype(F, 24), ImageFont.truetype(F, 22)


def sheet(rows, name, w, left, crop=1.0):
    h = int(w * 844 / 390 * crop); im = Image.new('RGB', (left + 7 * (w + 8), 44 + len(rows) * (h + 8)), '#0e0c18'); d = ImageDraw.Draw(im)
    for i, (a, t) in enumerate(N):
        d.text((left + i * (w + 8) + w / 2, 22), t, font=f1, fill='#fee761', anchor='mm')
        for j, (k, _) in enumerate(rows):
            q = Image.open(os.path.join(src, '%s_%s.png' % (a, k))).convert('RGB'); q = q.crop((0, 0, q.size[0], int(q.size[1] * crop))).resize((w, h), Image.LANCZOS); im.paste(q, (left + i * (w + 8), 44 + j * (h + 8)))
    for j, (_, t) in enumerate(rows):
        if t:
            y = 44 + j * (h + 8) + h / 2
            for n, s in enumerate(t.split('\n')):
                d.text((left / 2, y + n * 30 - 15 * t.count('\n')), s, font=f2, fill='#ffffff', anchor='mm')
    for q in range(90, 40, -3):
        im.save(os.path.join(out, name), quality=q, optimize=True)
        if os.path.getsize(os.path.join(out, name)) < 930 * 1024:
            break
    print(name, im.size, os.path.getsize(os.path.join(out, name)) // 1024, 'КБ, качество', q)


os.makedirs(out, exist_ok=True)
sheet([('v', 'В:\nгладкая'), ('pix', 'Б:\nпиксель-\nная'), ('now', 'Как\nсейчас\nв игре')], 'Семь арен, три вида.jpg', 312, 140)
sheet([('gol', '')], 'Семь арен, вид В, момент гола.jpg', 334, 0)
