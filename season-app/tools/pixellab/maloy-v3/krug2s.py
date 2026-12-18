#!/usr/bin/env python3
"""Круг 2, шлем: PixelLab чистит ТОЛЬКО шлем на черновой сборке (слой художницы, сведённый кодом к нашей голове). Лицо потом всё равно кладётся кодом."""
import pl, sys
V = pl.ROOT + "/вход/"
def go(tag=""):
    desc = ("3 views of the same chunky pixel-art boy in his white hockey helmet (rough code-made assembly). Redraw ONLY the helmet pixels so the helmet looks clean and solid; "
            "the FACE inside the opening, the neck and the jersey stay PIXEL-EXACT; head size and position do not change; the face stays as big as it is and fills the helmet opening.\n"
            "The helmet design must stay: one white row on the very top, under it a turquoise band across the top, then white shell with a light-gray strip, a white brow band with two small dark vent holes, "
            "light-gray back part, a cutout with the ear, a thin dark chin strap running under the chin. No visor, no cage.\n"
            "Image 1: front view. Make the helmet symmetric, with thin white side guards covering the ears and the dark strap around the chin.\n"
            "Image 2: three-quarter view facing right. Clean the side guard and the ear in its cutout (a clear small ear), straight brow band.\n"
            "Image 3: side profile facing right. Clean the back of the helmet, the ear cutout with a clear ear, and the strap.\n"
            "Eyes stay flat dark slits 5 px wide with one white glint; never white eyeballs. Flat colors, same chunky pixel size, no new colors.")
    pl.pro_edit(f"ответы/k2_shlem{tag}", [V + f"shlem_{v}_sborka_2x_80x80.png" for v in ("anfas", "34", "profil")], desc, (80, 80))
if __name__ == "__main__":
    go(*sys.argv[1:]); print("остаток", pl.balance())
