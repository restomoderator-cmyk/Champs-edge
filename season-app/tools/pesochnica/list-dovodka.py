#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Листы доводки вида В (1 января 2027): python3 tools/pesochnica/list-dovodka.py <кадр пробы «В с героями».png> <папка снимков до> <папка снимков после> <куда> <подпись даты>
Снимки делает snimki.js. Лист 1: «Звезда Столицы», кадр пробы, песочница до и после, крупно лёд и трибуны. Лист 2: семь арен в виде В. Лист 3: семь арен в момент гола."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
et, do, po, out, stamp = sys.argv[1:6]
AR = [('shkola', 'Школьный каток'), ('ded', 'Каток Деда'), ('medved', '«Малая Медведица»'), ('stal', '«Сталевары»'), ('zvezda', '«Звезда Столицы»'), ('gosti_a', 'Чужая арена А'), ('gosti_b', 'Чужая арена Б')]
BG, Y, Wt = (11, 10, 20), (254, 231, 97), (255, 255, 255)
def font(n):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf'):
        if os.path.exists(p): return ImageFont.truetype(p, n)
    return ImageFont.load_default()
def fit(im, h): return im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
def save(im, name):
    p = os.path.join(out, name)
    for q in (88, 84, 80, 75, 70, 64):
        im.save(p, 'JPEG', quality=q, optimize=True)
        if os.path.getsize(p) < 940000: break
    print(name, im.size, os.path.getsize(p) // 1024, 'КБ')
def row(ims, titles, h, title):
    ims = [fit(i, h) for i in ims]; W = sum(i.width for i in ims) + 8 * (len(ims) + 1)
    o = Image.new('RGB', (W, h + 86), BG); d = ImageDraw.Draw(o); d.text((10, 8), title, fill=Y, font=font(24)); x = 8
    for i, t in zip(ims, titles):
        d.text((x + 2, 46), t, fill=Wt, font=font(17)); o.paste(i, (x, 76)); x += i.width + 8
    return o
os.makedirs(out, exist_ok=True)
E = Image.open(et).convert('RGB'); B = Image.open(os.path.join(do, 'zvezda_v_proba.png')).convert('RGB'); A = Image.open(os.path.join(po, 'zvezda_v_proba.png')).convert('RGB')
top = row([E, B, A], ['Кадр пробы «В с героями» (Blender, не на ходу)', 'Песочница до доводки', 'Песочница после доводки (на ходу)'], 980, 'Вид В, «Звезда Столицы»: было и стало, ' + stamp)
ew, eh = E.size; aw, ah = A.size
cr = lambda im, box: im.crop(tuple(round(v) for v in box))
# одинаковые по смыслу вырезки: у кадра пробы кадр шире, берётся средняя часть той же ширины обзора
ex0 = ew / 2 - eh * aw / ah / 2; ek = eh / ah
ice = [cr(E, (ex0, 0.40 * eh, ex0 + aw * ek, 0.62 * eh)), cr(B, (0, 0.40 * ah, aw, 0.62 * ah)), cr(A, (0, 0.40 * ah, aw, 0.62 * ah))]
trib = [cr(E, (ex0, 0.15 * eh, ex0 + aw * ek, 0.37 * eh)), cr(B, (0, 0.15 * ah, aw, 0.37 * ah)), cr(A, (0, 0.15 * ah, aw, 0.37 * ah))]
r2 = row(ice, ['Лёд крупно: проба', 'до', 'после'], 370, 'Лёд и отражение'); r3 = row(trib, ['Трибуны крупно: проба', 'до', 'после'], 370, 'Трибуны и зрители')
W = max(top.width, r2.width, r3.width); o = Image.new('RGB', (W, top.height + r2.height + r3.height), BG); y = 0
for r in (top, r2, r3): o.paste(r, (0, y)); y += r.height
if o.width > 2400: o = fit(o, round(o.height * 2400 / o.width))
save(o, 'Лист 1. Звезда Столицы, было и стало (%s).jpg' % stamp)
for n, suf, title in ((2, '_v_game.png', 'Семь арен, вид В после доводки, '), (3, '_v_game_gol.png', 'Семь арен, вид В, гол своих, ')):
    o = row([Image.open(os.path.join(po, a + suf)).convert('RGB') for a, _ in AR], [t for _, t in AR], 720, title + stamp)
    if o.width > 2400: o = fit(o, round(o.height * 2400 / o.width))
    save(o, 'Лист %d. %s(%s).jpg' % (n, 'Семь арен, вид В ' if n == 2 else 'Семь арен, гол своих ', stamp))
