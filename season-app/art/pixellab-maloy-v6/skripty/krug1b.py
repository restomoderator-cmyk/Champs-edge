"""Круг 1б: анфас. Убрать полосу тени по челюсти (читалась как щетина) и белок с двух сторон глаза: глаз-щёлочка с одним бликом.
Вход: анфас круга 1 (сведённый, 2x) x4 и 3/4 круга 1 как образец глаз."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
D = pl.ROOT + "/вход/"
A, T = D + "k1_anfas_2x.png", D + "k1_34_2x.png"
def lst(xs): return "".join(f"Image {i+1}: {x}\n" for i, x in enumerate(xs))
J = "remove the darker skin band along the cheeks and jaw sides (it looks like beard stubble): cheeks and jaw are plain light skin (#E8B796) up to the edge. Keep the darker skin (#C98A5E) only on the neck under the chin"
E1 = "Eyes: narrow dark slits like in the 3/4 image, each with exactly ONE white glint dot, no white on the other side"
E2 = "Eyes: each eye is a dark slit 3 dots wide and 1 dot tall with a single white dot at its outer end; skin on the inner side"
desc = ("One calm boy of 12, head close-up, front view, lineless pixel art without outlines. A clean smooth child face, no stubble.\n" +
        lst([J + ". " + E1 + ".", J + ". " + E2 + ".", J + ". Eyes unchanged.", J + ". " + E1 + ". Chin 1 dot shorter and rounder, childlike.",
             "keep unchanged (3/4 view, the eye style sample)."]) +
        "Change ONLY what is asked. Keep everything else dot for dot: head shape and size, face width, hair, ears, nose, brown brows (#6E4A34), mouth, "
        "turquoise jersey. No outline, no blush, chunky 2x2 dots, flat colors, no hands, no text, transparent background.")
print(len(desc))
pl.pro_edit("ответы/k1b_anfas", [A] * 4 + [T], desc, (80, 80))
print(pl.balance())
