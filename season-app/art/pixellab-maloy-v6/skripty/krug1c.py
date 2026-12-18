"""Круг 1в: анфас, только глаза. В круге 1б глаза вышли тонкой чертой с белком с двух сторон.
Нужны как на кадрах владельца: тёмная щёлочка с одним бликом. Вход: анфас 1б x4 и 3/4 как образец."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
D = pl.ROOT + "/вход/"
A, T = D + "k1b_anfas_2x.png", D + "k1_34_2x.png"
def lst(xs): return "".join(f"Image {i+1}: {x}\n" for i, x in enumerate(xs))
E1 = "redraw both eyes: each eye is a solid dark (#181425) slit 4 dots wide and 2 dots tall, with exactly one white glint dot in its upper outer corner. No other white, no eye whites, no lighter eyelid band"
E2 = "redraw both eyes as narrow dark (#181425) slits 4 dots wide, 1 dot tall at the ends and 2 dots tall in the middle, one white glint dot at the outer end of each. No eye whites"
E3 = "redraw both eyes exactly like the eyes in the last image (3/4 view): thick dark slits with one small white glint, mirrored so the glints are on the outer sides"
desc = ("One calm boy of 12, head close-up, front view, lineless pixel art without outlines.\n" +
        lst([E1 + ".", E2 + ".", E3 + ".", E1 + ". Eyes relaxed and friendly, not sleepy.", "keep unchanged (3/4 view, the eye style sample)."]) +
        "Change ONLY the eyes. Keep everything else dot for dot: head shape, face width, hair, ears, nose, brown brows (#6E4A34), mouth, clean jaw without shadow band, "
        "neck shadow, turquoise jersey. No outline, no blush, chunky 2x2 dots, flat colors, no hands, no text, transparent background.")
print(len(desc))
pl.pro_edit("ответы/k1c_glaza", [A] * 4 + [T], desc, (80, 80))
print(pl.balance())
