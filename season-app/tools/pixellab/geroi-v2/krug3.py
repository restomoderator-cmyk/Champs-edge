"""Круг 3: игровой шлем. Вход: сборка кодом (наш Малой + слой игрового шлема из рисунка художницы), PixelLab только чистит."""
import pl, sys
from krug2 import KM, lst
V = pl.ROOT + "/вход/"
SH = ("The HELMET design is fixed, keep it exactly as in the input: white shell, a turquoise band running ACROSS the very top of the helmet (horizontal, not a vertical stripe), "
      "light grey back and side panel, two small dark rectangular vent holes on the front above the brim, a cutout for the ear with the skin-colored ear visible in it, "
      "a thin dark chin strap from the helmet down under the chin. No cage, no visor. A 2-pixel strip of dark-brown fringe shows under the brim. ")
KB = KM.replace("light brown straight thin eyebrows", "straight thin eyebrows of the hair color, a little lighter than the hair")
step = sys.argv[1]
if step == "shlem":
    a, p = V + "maloy_shlem_34_sborka_2x_80x80.png", V + "maloy_shlem_profil_sborka_2x_80x80.png"
    pl.pro_edit("Малой/ответы/k3_01_pro_shlem", [a, p, a], "Three rough collages of the same boy in his hockey helmet. Clean each one into finished pixel art: fix broken edges and stray pixels, make the helmet sit on the head naturally, remove hair sticking out behind the helmet.\n" + lst([
        "three-quarter view turned to the right, keep the view.",
        "strict side profile facing right, keep the view.",
        "redraw as a straight FRONT view of the same boy in the same helmet, symmetrical, both ears in the ear cutouts."]) + SH + KB, (80, 80))
if step == "profil":
    p = V + "maloy_shlem_profil_sborka_2x_88x80.png"
    pl.pro_edit("Малой/ответы/k3_02_pro_shlem_profil", [p, p], "Two copies of a rough collage of the same boy in his hockey helmet, strict side profile facing right. Clean it into finished pixel art: fix broken edges and stray pixels, make the helmet sit on the head naturally, no hair sticking out behind or below the helmet, the whole helmet with its front brim stays inside the picture. Flat skin color without noise. The eye is a narrow dark slit with one white glint pixel at its right end.\n" + SH + KB, (88, 80))
print(pl.balance())
