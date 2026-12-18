"""Круг 1: анфас по кадрам владельца. Pro edit-images-v2, edit_with_text, 8 кадров 80x80.
1-2 якоря (кадры владельца как есть), 3-5 поворот 3/4 в анфас, 6-8 игровой анфас в виде кадров владельца."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
T = pl.ROOT + "/кадры 2x/maloy_34_vladelec.png"; P = pl.ROOT + "/кадры 2x/maloy_profil_vladelec.png"; G = pl.ROOT + "/вход/maloy_igra_anfas_2x.png"
def lst(xs): return "".join(f"Image {i+1}: {x}\n" for i, x in enumerate(xs))
FRONT = "turn the head to the FRONT view (facing the viewer), symmetric, both small ears at the sides, two level eyes well apart, nose in the middle"
RESTYLE = "redraw this front-view head in the style of Image 1: dark outline around head, ears, jaw and neck; chin with a dark line; hair and jersey colors of Image 1; keep the face width"
COMMON = ("All images: the same boy of 12, one head in three views. Face slightly elongated, flat cheeks, not chubby. Dark 1-dot outline (#181425) around the whole head, "
          "visible jaw and chin with a dark line, neck with a shadow, turquoise jersey collar. Dark-brown hair cap with a lighter fringe streak. Eyes are dark slits 5 dots wide "
          "with one white glint dot. STRAIGHT horizontal brown eyebrows (#6E4A34). Calm face, short flat mouth. Head size as in Image 1, chunky 2x2 dots, flat colors, "
          "no hands, no text, transparent background.")
pl.pro_edit("ответы/k1_anfas", [T, P, T, T, T, G, G, G],
    "One boy, head close-up, three views.\n" + lst(["keep unchanged (3/4 view reference).", "keep unchanged (right profile reference).",
        FRONT + ".", FRONT + "; jaw narrow, chin clearly outlined.", FRONT + "; face as wide as the hair cap, short neck.",
        RESTYLE + ".", RESTYLE + "; straight brows, eyes a little smaller.", RESTYLE + "; chin a little longer."]) + COMMON, (80, 80))
print(pl.balance())
