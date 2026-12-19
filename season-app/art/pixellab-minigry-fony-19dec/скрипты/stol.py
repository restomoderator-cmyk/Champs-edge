"""Стол аэрохоккея: раскладка по коду игры (a2Paint: поле, красная линия, круг, полукруги, борта 10 точек), затем перерисовка в PixelLab."""
from pl import *
from PIL import Image, ImageDraw
W, H, WALL = 320, 440, 10
im = Image.new("RGB", (W, H), "#dfe9f5"); d = ImageDraw.Draw(im)
for i in range(26): d.rectangle([(i * 71) % 300 + 10, (i * 113) % 420 + 10, (i * 71) % 300 + 10 + 14 + (i * 7) % 22, (i * 113) % 420 + 10], fill="#cfdcec")
d.rectangle([WALL, H // 2 - 1, W - WALL - 1, H // 2], fill="#e43b44")
d.ellipse([160 - 34, H // 2 - 34, 160 + 34, H // 2 + 34], outline="#8fb8e0", width=2)
d.arc([160 - 48, WALL - 48, 160 + 48, WALL + 48], 0, 180, fill="#8fb8e0", width=2); d.arc([160 - 48, H - WALL - 48, 160 + 48, H - WALL + 48], 180, 360, fill="#8fb8e0", width=2)
for r in ([0, 0, W, WALL - 1], [0, H - WALL, W, H], [0, 0, WALL - 1, H], [W - WALL, 0, W, H]): d.rectangle(r, fill="#ffffff")
for i in range(22):
    d.rectangle([i * 15 + 3, WALL - 2, i * 15 + 11, WALL - 1], fill="#c0cbdc"); d.rectangle([i * 15 + 6, H - WALL, i * 15 + 14, H - WALL + 1], fill="#c0cbdc")
    d.rectangle([WALL - 2, i * 21 + 4, WALL - 1, i * 21 + 15], fill="#c0cbdc"); d.rectangle([W - WALL, i * 21 + 9, W - WALL + 1, i * 21 + 20], fill="#c0cbdc")
p = ROOT + "/вход/air/stol_raskladka.png"; im.save(p)
DESC = ("Repaint this rough layout as a finished, beautiful pixel art air hockey table seen strictly from above, keeping every line at exactly the same position and size. The playing field is white with a very light blue tint and a regular grid of tiny pale dot holes, a red centre line, a pale blue centre circle and pale blue half circles at the top and bottom goals. The rails around the field are 10 pixels wide: worn white-grey plastic with small scratches, a thin darker inner edge and slightly rounded outer corners. Soft even light, no shadows of objects, no pucks, no mallets, no text, no logos. Polished retro pixel art for a mobile game, crisp pixels, limited palette, no dithering noise.")
par([(edit, "air/stol_a", [p], DESC, 320, 440, None, None, False), (edit, "air/stol_b", [p], DESC, 320, 440, None, 5, False)], 2)
