"""Круг 2: повтор кадров кивка 5 и 6 (в круге 1 PixelLab сдвинул в них руки и голову, контур лёг мимо). По 2 копии каждого."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
D = pl.ROOT + "/вход/"
def lst(xs): return "".join(f"Image {i+1}: {x}\n" for i, x in enumerate(xs))
B = ("add a dark outline (#181425), exactly 1 chunky dot thick, around the whole outer silhouette: grey hair, sides of the head, beard, neck, shoulders, crossed arms and hands; "
     "also a dark line under the beard where it meets the neck. Do not move anything.")
desc = ("One old hockey coach with grey hair and grey beard, waist up, navy track jacket, arms crossed on the chest, head slightly lowered.\n" + lst([B] * 4) +
        "Change ONLY the outline. Keep every dot inside exactly where it is: grey hair with white highlight, grey brows, narrow slit eyes, the small nose (short tan dash above the moustache, it MUST stay), "
        "moustache, mouth, grey beard, skin, colors, head tilt, crossed arms, hands, jacket, red zipper, size and position. No ears. Do not outline eyes, nose or mouth. "
        "Chunky 2x2 dots, flat colors, no text, transparent background.")
print(len(desc))
pl.pro_edit("ответы/k2_kivok56", [D + "a3_ded_kivok_5_2x.png"] * 2 + [D + "a3_ded_kivok_6_2x.png"] * 2, desc, (80, 96))
print(pl.balance())
