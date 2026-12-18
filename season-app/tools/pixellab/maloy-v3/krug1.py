#!/usr/bin/env python3
"""Круг 1: поворот головы. а) PixelLab чистит ручную заготовку 3/4 и профиля; б) для сравнения PixelLab сам поворачивает игровой анфас."""
import pl
V = pl.ROOT + "/вход/"
STYLE = ("This is a chunky low-resolution pixel-art boy from our game. KEEP HIS PROPORTIONS EXACTLY: very big round head, wide cheeks, chin narrowing in steps, almost no neck visible, "
         "thick dark-brown cap of hair sitting low on the forehead with one lighter strand in the fringe, long narrow dark slit eyes with one white glint pixel, "
         "long thick eyebrows (lighter brown than the hair) spanning the whole eye, wide flat nose made of two stepped rows of darker skin, wide mouth line. "
         "Flat colors, no shading gradients, no outline, no new colors, same chunky pixel size, same head size and position, same turquoise hockey jersey.")
def a():
    desc = ("4 rough hand-made drafts of the same boy's head, turned to the right. Clean each draft up into finished pixel art WITHOUT changing size, silhouette or proportions; fix only awkward pixels.\n"
            "Image 1: three-quarter view facing right. Keep it almost pixel-exact; tidy the near ear (simple, small) and the jaw line on the far side.\n"
            "Image 2: three-quarter view facing right. Make the turn read a bit clearer: far eye slightly shorter than the near eye, far cheek edge rounded, nose still wide and stepped.\n"
            "Image 3: side profile facing right. Keep it almost pixel-exact; tidy the ear, the back of the hair and the nose/lips/chin contour. One eye, one eyebrow.\n"
            "Image 4: side profile facing right. Make the profile contour read clearer (small rounded nose, lips, stepped chin) but keep the big round head and the thick hair cap.\n" + STYLE)
    pl.pro_edit("ответы/k1_a_chistka", [V + "34_zagotovka_2x_80x80.png"] * 2 + [V + "profil_zagotovka_2x_80x80.png"] * 2, desc, (80, 80))
def b():
    desc = ("4 copies of the same boy (front view). Turn ONLY the head; do not redesign him.\n"
            "Image 1: head turned to a three-quarter view facing right. Both eyes visible, the near ear visible, the far ear hidden.\n"
            "Image 2: head turned to a three-quarter view facing right, slightly stronger turn.\n"
            "Image 3: side profile facing right. One eye, one eyebrow, ear in the middle of the head, hair covering the back of the head.\n"
            "Image 4: side profile facing right.\n" + STYLE)
    pl.pro_edit("ответы/k1_b_povorot", [V + "anfas_opora_2x_80x80.png"] * 4, desc, (80, 80))
if __name__ == "__main__":
    import sys
    for f in sys.argv[1:]: globals()[f]()
    print("остаток", pl.balance())
