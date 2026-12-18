"""Круг 2, анфас: только глаза. В круге 1 у анфаса глаза вышли ровными блоками с белым с двух сторон.
Вход: спокойный анфас (2 копии) и лучшие ответы круга 1 (брови и рот уже годятся); девятым кадром якорь, кадр владельца
вполоборота: он показывает нужную форму глаза и должен вернуться без изменений."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
D = pl.ROOT + "/вход/"; O = pl.ROOT + "/ответы/"
srcs = [D + "maloy_anfas_v2_2x.png"] * 2 + [O + f"k1_anfas_{n}.png" for n in ("00", "02", "03", "05", "07", "14")] + [D + "maloy_34_vladelec_2x.png"]
EYE = ("redraw ONLY the two eyes: each eye becomes a narrow dark slit (#181425) 4 dots wide, 2 dots tall at the outer half and 1 dot tall toward the nose (slanted lower edge), "
       "exactly the eye shape of Image 9, with ONE white glint dot at the right end of each eye and no white anywhere else")
rows = [EYE + "; calm face, brows and mouth unchanged", "same eye change as Image 1; calm face, brows and mouth unchanged",
        "same eye change, eyes squinted by joy (1 dot tall, straight, open); keep the smile with white teeth and the brows",
        "same eye change, gaze lowered: the upper lid covers the eye, no white under or beside the pupil except the one glint; keep low brows and the pout",
        "same eye change, gaze lowered, no eye whites; keep sad brows and the pout",
        "same eye change, steady look ahead; keep the angled brows and straight mouth",
        "same eye change; keep roof-shaped brows and the open slit mouth",
        "same eye change; keep roof-shaped brows and the open slit mouth",
        "(3/4 view) the reference for the eye shape: return it unchanged"]
desc = ("One boy of 12, head close-up, front view, pixel art with a dark outline.\n" + "".join(f"Image {i+1}: {x}.\n" for i, x in enumerate(rows)) +
        "Change ONLY the eyes. Keep everything else dot for dot: 1-dot dark outline around hair, head, jaw and chin, head shape, hair, ears, nose, brows, mouth, neck, turquoise jersey. "
        "NOT anime: no eye whites, no big square eyes, no blush, no curved '^' eyes. Both eyes the same size and on the same row. "
        "Chunky 2x2 dots, flat colors, no hands, no text, transparent background.")
print(len(desc))
pl.pro_edit("ответы/k2_anfas_glaza", srcs, desc, (80, 80))
print(pl.balance())
