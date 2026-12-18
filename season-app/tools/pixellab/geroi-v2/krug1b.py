"""Круг 1б: pixen с коротким запросом (лимит 500 знаков) и Pro с 4 кадрами в одном запросе."""
import pl
V = pl.ROOT + "/вход/"
KD = " Keep everything else pixel-exact: messy grey hair with white lock, wide flat face, narrow dark slit eyes with white glint, light grey brows, short beard, sweater, arms. No white eyeballs, no pupils."
KM = " Keep the face pixel-exact: wide square face, narrow dark slit eyes with one white glint, light brown thin brows, tiny nose, flat mouth. No white eyeballs, no pupils, no outline."
pl.pixen("Дед/ответы/k1_07_pixen_podmig", V + "ded_cross_2x_80x96.png", "Change only: he winks, the eye on the right side of the picture is closed as a short dark line; tiny smile." + KD)
pl.pixen("Малой/ответы/k1_08_pixen_shlem", V + "maloy_anfas_2x_80x96.png", "Put a plain white kids hockey helmet with one turquoise stripe on his head, no cage, no visor; a strip of dark fringe shows under the helmet edge." + KM)
D4 = ("Four copies of the same old hockey coach. Change ONLY the facial expression, a different one in each image:\n"
      "Image 1: strict, stern: brows lowered and angled down to the nose, mouth a short firm straight line.\n"
      "Image 2: sly squint with a smirk: eyes narrowed even more, one corner of the mouth lifted.\n"
      "Image 3: he looks down: eyelids lowered, dark slits moved 1-2 pixels lower, glints gone, calm mouth.\n"
      "Image 4: laughing: eyes closed as happy upward arcs, mouth wide open with white teeth row.\n"
      "Keep everything else pixel-exact in all four: messy grey hair cap with white lock, wide flat rectangular face, light grey eyebrows, short grey beard, navy sweater with red tag, crossed arms. Eyes are narrow dark slits with a tiny white glint: never white eyeballs, never round pupils. Same chunky pixel size, flat colors.")
pl.pro_edit("Дед/ответы/k1_09_pro_4lica", [V + "ded_cross_2x_80x96.png"] * 4, D4, (80, 96))
print(pl.balance())
