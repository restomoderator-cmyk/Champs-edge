"""Круг 4: обида, второй заход. В круге 2 обида вышла с косыми бровями и похожа на решимость.
Нужно: брови ровные и низкие, губа надута, взгляд в сторону и вниз. Вход: спокойные кадры, 3 ракурса x 2 формулировки."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
D = pl.ROOT + "/кадры 2x/"
A, T, P = D + "maloy_anfas_norm.png", D + "maloy_34_norm.png", D + "maloy_profil_norm.png"
def lst(xs): return "".join(f"Image {i+1}: {x}\n" for i, x in enumerate(xs))
O1 = "HURT, sulking child: brows flat and horizontal, lowered right onto the eyes (NOT slanted, not angry); eyes stay dark slits, 1 dot tall, looking down; small mouth with corners down and the lower lip pushed out (pout)"
O2 = "OFFENDED and sad, about to cry but holding it: inner brow ends slightly raised, outer ends down (sad brows); eyes stay narrow dark slits looking down and away; small pouting mouth, lower lip pushed forward, corners down"
desc = ("One boy of 12, head close-up, lineless pixel art.\n" +
        lst([f"({v}) {o}." for o in (O1, O2) for v in ("front view", "3/4 view", "right profile")]) +
        "Change ONLY brows, eyes and mouth. Keep everything else dot for dot: head shape and size, hair, ear, nose, jaw, chin, neck, turquoise jersey, view angle. "
        "Realistic western retro pixel art, NOT anime: no blush, no pink cheeks, no big eyes, no eye whites, no tears, no wrinkle between the brows. "
        "No outline around the face. Brows brown (#6E4A34). Chunky 2x2 dots, flat colors, no hands, no text, transparent background.")
print(len(desc))
pl.pro_edit("ответы/k4_obida", [A, T, P] * 2, desc, (80, 80))
print(pl.balance())
