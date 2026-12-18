"""Круг 3, правки: радость в профиль (в круге 2 рот вышел дырой в лице), решимость (рот прямой, чтобы не путалась с обидой),
растерянность (рот вышел тёмным пятном, как усы: нужна тонкая щель). Вход: спокойный профиль и лучшие кадры круга 2 (сведённые, 2x)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
P = pl.ROOT + "/кадры 2x/maloy_profil_norm.png"
D = pl.ROOT + "/вход/круг 3/"
def lst(xs): return "".join(f"Image {i+1}: {x}\n" for i, x in enumerate(xs))
J1 = "(right profile) JOY: smiling mouth seen from the side: mouth corner pulled up toward the cheek, a small white teeth row 3 dots wide, brow raised, eye stays a dark slit, open. The face silhouette stays solid: no hole, no transparent dots in the face, no blue"
J2 = "(right profile) JOY: closed-lip happy smile, the mouth line curves up to the cheek, cheek lifted, brow raised, eye stays an open dark slit. No hole in the face"
RS = "change only the mouth: a firm straight horizontal closed line, corners NOT turned down (determined, not angry, not sad)"
RA = "change only the mouth: replace the big dark blob with a slightly open mouth: a thin dark slit 3 dots wide and exactly 1 dot tall, lower lip as one row of darker skin (#C98A5E) under it. It must not look like a moustache"
desc = ("One boy of 12, head close-up, lineless pixel art.\n" +
        lst([J1 + ".", J2 + ".", "(front) " + RS + ".", "(3/4) " + RS + ".", "(profile) " + RS + ".", "(front) " + RA + ".", "(3/4) " + RA + ".", "(profile) " + RA + ", at the front edge of the face."]) +
        "Change ONLY what is asked. Keep everything else dot for dot: head shape, hair, ear, nose, brows, eyes, jaw, chin, neck, turquoise jersey, view angle. "
        "Not anime: no blush, no big eyes, no curved '^' eyes. No outline around the face. Chunky 2x2 dots, flat colors, no hands, no text, transparent background.")
print(len(desc))
pl.pro_edit("ответы/k3_pravki", [P, P] + [D + f"{e}_{v}_2x.png" for e in ("reshimost", "rasteryan") for v in ("anfas", "34", "profil")], desc, (80, 80))
print(pl.balance())
