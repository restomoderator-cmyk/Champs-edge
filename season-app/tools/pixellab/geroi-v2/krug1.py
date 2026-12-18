"""Круг 1: сравнение способов на одной позе (вход: игровые спрайты, точка удвоена)."""
import pl
V = pl.ROOT + "/вход/"
DED = ("Keep this old hockey coach exactly as drawn: messy grey hair cap with a white lock at top right, wide flat rectangular face, "
       "eyes are narrow dark slits with a tiny white glint under light grey eyebrows, short grey beard, navy sweater with red tag, crossed arms. "
       "Do NOT draw white eyeballs or round pupils, do NOT darken the eyebrows, do NOT lengthen the beard, do NOT smooth the hair. ")
MAL = ("Keep this boy exactly: wide square face, eyes are narrow dark horizontal slits with one white glint pixel at the outer corner, "
       "light brown straight thin eyebrows low over the eyes, nose is 2-3 shade pixels, flat mouth, short dark-brown fringe, turquoise hockey jersey. "
       "Do NOT draw white eyeballs, round pupils or big square eyes. Same chunky pixel size, flat colors, no outline. ")
pl.pixen("Дед/ответы/k1_01_pixen_podmig", V + "ded_cross_2x_80x96.png", "Change only one thing: he winks, his right eye (on the right side of the picture) is closed as a short dark line, the other eye stays as is, tiny smile. " + DED)
pl.pro_edit("Дед/ответы/k1_02_pro_podmig", [V + "ded_cross_2x_80x96.png"], "Change only one thing: he winks, his right eye (on the right side of the picture) is closed as a short dark line, the other eye stays as is, tiny smile. " + DED, (80, 96))
pl.pixen("Малой/ответы/k1_03_pixen_34", V + "maloy_anfas_2x_80x96.png", "Turn his head and shoulders to a three-quarter view looking to the right. " + MAL)
pl.pro_edit("Малой/ответы/k1_04_pro_34", [V + "maloy_anfas_2x_80x96.png"], "Turn his head and shoulders to a three-quarter view looking to the right. " + MAL, (80, 96))
pl.pixen("Малой/ответы/k1_05_pixen_shlem", V + "maloy_anfas_2x_80x96.png", "Put a simple white kids hockey helmet with one turquoise stripe over the top on his head, no cage, no visor; 2 pixel rows of the dark fringe stay visible under the helmet edge, eyebrows and eyes fully visible. Do not change the face. " + MAL)
pl.pro_edit("Малой/ответы/k1_06_pro_shlem", [V + "maloy_anfas_2x_80x96.png"], "Put a simple white kids hockey helmet with one turquoise stripe over the top on his head, no cage, no visor; a strip of the dark fringe stays visible under the helmet edge, eyebrows and eyes fully visible. Do not change the face. " + MAL, (80, 96))
print(pl.balance())
