"""Круг 8: человек из Академии (стоит спиной, одна поза, лица нет). Исходник художницы: art/designer-block2/ch_academy_stand.png (в игре пока не стоит)."""
from obsh import *
from fig import clean
src0 = ART + "designer-block2/ch_academy_stand.png"; f = V + "academy_stand_2x.png"; x2(Image.open(src0).convert("RGBA")).save(f)
d = ("One full-body game sprite seen from behind (back view): a man, a scout from a hockey academy, short brown hair, dark green jacket with a round olive-yellow emblem on the back, brown trousers, brown shoes.\n"
     "Redraw in our style: add a dark outline (#181425), exactly 1 chunky dot thick, around the whole outer silhouette: hair, head, neck, shoulders, both arms, hands, jacket, trousers, shoes; "
     "a thin dark line separates each arm from the torso and the two legs from each other. Small skin-coloured ears at the sides of the head. Hands are simple skin-coloured fists with an outline. "
     "Hair: flat brown with a few darker strands, no noise. Keep the back view (no face), the same pose, proportions, size, position, colours, clothes and the round emblem. "
     "The figure must not get wider or taller. Chunky 2x2 dots, flat colours, no text, transparent background.")
pl.pro_edit("ответы/k8_academy_stand", [f], d, (80, 168), seed=7)
o = clean(down(pl.ROOT + "/ответы/k8_academy_stand_00.png"), Image.open(src0)); o.save(pl.ROOT + "/assets/ch_academy_stand.png"); print(o.getbbox(), len(o.getcolors(999)))
