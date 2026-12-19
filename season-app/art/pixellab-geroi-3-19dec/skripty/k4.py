"""Круг 4: глаза Шефа (смотрели к носу) и спокойные брови над очками, inpaint по маске."""
import threading
from obsh import *
from inp import inp
b = Image.open(pl.ROOT + "/assets/ch_chief_stand.png").convert("RGBA").crop((0, 0, 40, 40))
D = ("pixel art face of a man about 40 in black rectangular glasses, light skin. In the masked areas: inside each lens plain skin and one calm open eye: "
     "a dark navy bar 4 dots wide and 2 dots tall with one white glint dot at its top right end, both eyes identical, looking straight at the viewer, level, horizontal, no slant, no eye whites. "
     "Above the glasses on the forehead: two short calm straight black eyebrows, each 5 dots wide and 1 dot thick, level. Not anime. Chunky 2x2 pixel dots, flat colours.")
J = [(f"k4_chief_glaza_s{s}", s) for s in (11, 42, 7)]
t = [threading.Thread(target=inp, args=(n, b, [(13, 12, 17, 15), (22, 12, 26, 15), (12, 8, 27, 9)], D, s)) for n, s in J]; [x.start() for x in t]; [x.join() for x in t]
