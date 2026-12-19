"""Круг 6: Трибуна, брови слились с глазами (чёрное на чёрном). inpaint: бровь тёмно-коричневая, ряд кожи, глаз."""
import threading
from obsh import *
from inp import inp
from lica import top_of
t = top_of("stand"); b = Image.open(pl.ROOT + "/assets/ch_stand_stand.png").convert("RGBA").crop((0, t, 40, t + 40))
D = ("pixel art face of a boy about 8 with black hair, light skin. In each masked area, from top to bottom: a calm straight eyebrow, dark brown (#5a4038), 5 dots wide and 1 dot thick; "
     "then one full row of plain skin; then one calm open eye: a dark navy bar 4 dots wide and 2 dots tall with one white glint dot at its top right end. The eyebrow never touches the eye. "
     "Both sides identical, level, horizontal, no slant, no eye whites, no eyelashes. Not anime. Chunky 2x2 pixel dots, flat colours.")
J = [(f"k6_stand_brovi_s{s}", s) for s in (7, 42)]
th = [threading.Thread(target=inp, args=(n, b, [(14, 16, 18, 19), (21, 16, 25, 19)], D, s)) for n, s in J]; [x.start() for x in th]; [x.join() for x in th]
