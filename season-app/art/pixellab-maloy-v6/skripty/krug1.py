"""Круг 1: спокойные кадры без тёмного контура (анфас, 3/4, профиль), по 2 копии с разной формулировкой."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
D = pl.ROOT + "/вход/"
A, T, P = D + "maloy_anfas_v2_bylo_2x.png", D + "maloy_34_vladelec_bylo_2x.png", D + "maloy_profil_vladelec_bylo_2x.png"
def lst(xs): return "".join(f"Image {i+1}: {x}\n" for i, x in enumerate(xs))
V1 = "remove the dark outline around face, cheeks, jaw, chin, neck: skin has NO outline. Jaw and chin shown only by darker skin (#C98A5E) shadow on the neck"
V2 = "delete every near-black outline dot (#181425) around face, ear, jaw, chin, neck and hair. Skin edge is plain skin, chin separated from neck by skin shadow (#C98A5E), hair edge dark brown (#3C1C0F)"
V3 = V1 + ". Hair edge is dark brown (#3C1C0F), not black"
desc = ("One calm boy of 12, head close-up, lineless pixel art without outlines.\n" +
        lst([f"({v}) {x}." for x in (V2, V3) for v in ("front view", "3/4 view", "right profile")]) +
        "Change ONLY the outline. Keep everything else dot for dot: head shape and size, face width, hair, ear, nose, brown brows (#6E4A34), "
        "narrow slit eyes with one white glint, mouth, turquoise jersey, view angle. The silhouette stays the same size (do not shrink the face). "
        "The eyes stay dark. Chunky 2x2 dots, flat colors, no blush, no hands, no text, transparent background.")
print(len(desc))
pl.pro_edit("ответы/k1_neytral", [A, T, P] * 2, desc, (80, 80))
print(pl.balance())
