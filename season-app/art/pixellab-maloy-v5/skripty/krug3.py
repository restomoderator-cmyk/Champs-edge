"""Круг 3: переделка слабых кадров. Растерянность (рот вышел коричневым пятном, на лбу лишние точки) по 2 на ракурс,
радость в профиль (рот был дырой в фон) 2 шт., решимость в профиль 1 шт. (сильнее)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
D = pl.ROOT + "/кадры 2x/"
A, T, P = D + "maloy_anfas_v2.png", D + "maloy_34_vladelec.png", D + "maloy_profil_vladelec.png"
VID = {A: "front view", T: "3/4 view", P: "right profile"}
def lst(xs): return "".join(f"Image {i+1}: {x}\n" for i, x in enumerate(xs))
RAS = ("CONFUSED and lost: eyebrows slanted like a roof (inner ends raised high, outer ends low), eyes wide open with white, pupils looking to the side, "
       "mouth is a small open round 'o': a tiny dark hole (#181425) 2 dots wide. Clean smooth forehead, no wrinkles, no marks between the brows")
RAD = ("JOY: wide open happy smile, the open mouth is filled with a white row of teeth above a dark red inside (no holes, mouth is opaque), "
       "eye squeezed into a happy upward arc, brow raised, pink blush on the cheek")
RES = ("DETERMINATION: thick brow pulled low and angled sharply down to the nose, eye narrowed and looking straight ahead, lips pressed into a firm line, chin pushed slightly forward")
COMMON = ("Change ONLY the facial expression (brows, eyes, mouth). Keep everything else dot for dot: head shape and size, dark outline, hair, ear, nose, jaw, chin line, "
          "neck, turquoise jersey, view angle. Exaggerated and readable like an emoji, the same boy of 12. Brows stay brown (#6E4A34). "
          "Chunky 2x2 dots, flat colors, no hands, no fingers, no text, no extra details, transparent background.")
pairs = [(A, RAS), (T, RAS), (P, RAS), (A, RAS), (T, RAS), (P, RAS), (P, RAD), (P, RAD), (P, RES)]
NAME = {RAS: "CONFUSED", RAD: "JOY", RES: "DETERMINATION"}
desc = ("One boy, head close-up.\n" + lst([f"({VID[s]}) {NAME[e]}." for s, e in pairs])
        + "".join(e + ".\n" for e in (RAS, RAD, RES)) + COMMON)
print(len(desc))
pl.pro_edit("ответы/k3_pravki", [s for s, _ in pairs], desc, (80, 80))
print(pl.balance())
