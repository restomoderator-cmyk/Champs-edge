"""Фоны: каток 3 на 3, двор на рекорд, площадка буллитов. python3 bg.py r3:a rk:a ..."""
import sys; from pl import *
V = ROOT + "/вход/"
PIX = "Polished retro pixel art for a mobile game, crisp pixels, clean flat shapes with soft shading, cosy winter night palette, no dithering noise, no text, no letters, no people. "
D = {
 "r3": ("r3_back_kod.png", "Redraw this night winter courtyard ice rink behind the garages as polished pixel art. Keep every object exactly at the same place and the same size as in the source: at the top a strip of dark night sky with stars; three apartment blocks with snow on the roofs and some warm yellow lit windows; under them a row of six brick and metal garages with double doors and thick snow caps; a wide white snowbank below the garages; a large rectangular dark blue-grey ice rink with light skate scratches, a dashed centre line with a circle, faint arcs at the top and bottom ends; lumpy snowbanks along the left, right and bottom edges of the ice; one tall street lamp post at the top right with its arm pointing left. The ice keeps the same dark blue-grey colour and stays clean and empty: no goals, no players, no puck. "),
 "rk": ("rk_back_kod.png", "Redraw this night winter courtyard behind the garages as polished pixel art. Keep every object exactly at the same place and the same size as in the source: at the top a strip of dark night sky with stars; three apartment blocks with snow on the roofs and some warm yellow lit windows; on the left an old wooden plank house wall with a snowy roof and a chimney; a row of five brick and metal garages with double doors and thick snow caps; a white snow strip under the garages; below it a big dark blue-grey ice surface filling the rest of the picture, with light skate scratches, a thin goal line across the top and a faint circle in the middle; small snow heaps along the left and right edges. The ice keeps the same dark blue-grey colour and stays clean and empty: no goal, no players, no puck, no lamp post. "),
}
if __name__ == "__main__":
    J = []
    for a in sys.argv[1:]:
        k, sfx = a.split(":"); src, d = D[k]; im = Image.open(V + src)
        J.append((edit, "bg/%s_%s" % (k, sfx), [V + src], d + PIX, im.width, im.height, None, None, False))
    par(J, 2); print(balance())
