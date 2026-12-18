"""Круг 4: растерянность, правка рта. Вход: лучшие кадры растерянности круга 3 (сведённые, 2x), по 3 копии на ракурс.
Рот вышел «губками» (читается как поцелуй): нужен маленький открытый рот «о»."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
D = pl.ROOT + "/вход/круг 4/"
A, T, P = D + "rasteryan_anfas_2x.png", D + "rasteryan_34_2x.png", D + "rasteryan_profil_2x.png"
def lst(xs): return "".join(f"Image {i+1}: {x}\n" for i, x in enumerate(xs))
M1 = "replace the mouth with a small OPEN round mouth 'o': dark hole (#181425), 2 dots wide and 2 dots tall. No red lips"
M2 = "replace the mouth with a small open oval mouth 'o' of surprise: dark inside (#181425) 2 dots wide, 3 dots tall. No red, no lipstick"
M3 = M1 + "; brows a bit higher and more slanted (worried), remove the dark shadow above the eyes"
desc = ("One confused, lost boy, head close-up.\n" + lst([M1 + ".", M1 + ".", M1 + ", at the front edge of the face under the nose.",
        M2 + ".", M2 + ".", M2 + ", at the front edge of the face.", M3 + ".", M3 + ".", M3 + "."]) +
        "Change ONLY what is asked. Keep everything else dot for dot: head shape, dark outline, hair, ear, nose, eyes looking to the side, jaw, chin, neck, turquoise jersey, view angle. "
        "Chunky 2x2 dots, flat colors, no hands, no text, transparent background.")
print(len(desc))
pl.pro_edit("ответы/k4_rasteryan", [A, T, P] * 3, desc, (80, 80))
print(pl.balance())
