"""Круг 4: обида, только глаза. В круге 3 рот и брови стали сильнее, но у глаз появились белки с двух сторон.
Вход: кадры обиды круга 3 (по 2 копии на ракурс) и три якоря со спокойным лицом (форма глаза; должны вернуться без изменений)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
O = pl.ROOT + "/ответы/"; D = pl.ROOT + "/вход/"
srcs = [O + "k3_obida_00.png", O + "k3_obida_01.png", O + "k3_obida_02.png"] * 2 + [O + "k2_anfas_glaza_00.png", D + "maloy_34_vladelec_2x.png", D + "maloy_profil_vladelec_2x.png"]
A = "redraw ONLY the eyes: remove every white dot except one glint; each eye is the same narrow dark slit as in Image {a}, same place and size"
B = "redraw ONLY the eyes as in Image {a}: narrow dark slits, but 1 dot tall (half closed, gaze lowered), one white glint dot at the lower corner, no other white"
rows = [("front view", A, 7), ("3/4 view", A, 8), ("right profile", A, 9), ("front view", B, 7), ("3/4 view", B, 8), ("right profile", B, 9)]
txt = [f"({v}) {t.format(a=a)}; keep the low brows and the pouting mouth" for v, t, a in rows] + [f"({v}) calm face, reference for the eye shape: return it unchanged" for v in ("front view", "3/4 view", "right profile")]
desc = ("One boy of 12, head close-up, pixel art with a dark outline. Images 1-6: SULKING, offended.\n" + "".join(f"Image {i+1}: {x}.\n" for i, x in enumerate(txt)) +
        "Change ONLY the eyes. Keep everything else dot for dot: 1-dot dark outline around hair, head, jaw and chin, head shape, hair, ear, nose, brows, mouth, neck, jersey, view angle. "
        "NOT anime: no eye whites, no big eyes, no blush, no tears. Chunky 2x2 dots, flat colors, no hands, no text, transparent background.")
print(len(desc))
pl.pro_edit("ответы/k4_obida_glaza", srcs, desc, (80, 80))
print(pl.balance())
