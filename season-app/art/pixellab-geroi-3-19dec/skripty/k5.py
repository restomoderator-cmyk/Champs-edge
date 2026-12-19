"""Круг 5: глаза Отца, Трибуны, Тихого (белки с двух сторон, взгляд к носу) -> ровная тёмная полоска с бликом, как у Малого. inpaint по маске."""
import threading
from obsh import *
from inp import inp
from lica import top_of
J = {"father": ([(11, 13, 17, 15), (22, 13, 28, 15)], "a man about 40", "5 dots wide", 7),
     "stand": ([(14, 18, 18, 19), (21, 18, 25, 19)], "a boy about 8", "4 dots wide", 7),
     "quiet": ([(14, 18, 18, 19), (21, 18, 25, 19)], "a boy about 8", "4 dots wide", 7)}
def go(h, seed=None):
    boxes, who, w, s = J[h]; s = seed or s; t = top_of(h)
    b = Image.open(pl.ROOT + f"/assets/ch_{h}_stand.png").convert("RGBA").crop((0, t, 40, t + 40))
    D = (f"pixel art face of {who}, light skin. In the masked areas: only plain skin and one calm open eye in each: a dark navy bar {w} and 2 dots tall with one white glint dot at its top right end. "
         "Both eyes identical, looking straight at the viewer, level, horizontal, no slant, no eye whites, no eyelashes. Not anime. Chunky 2x2 pixel dots, flat colours, no outline around the eyes.")
    inp(f"k5_{h}_glaza_s{s}", b, boxes, D, s)
a = sys.argv[1:]
if a: go(a[0], int(a[1]))
else:
    t = [threading.Thread(target=go, args=(h,)) for h in J]; [x.start() for x in t]; [x.join() for x in t]
