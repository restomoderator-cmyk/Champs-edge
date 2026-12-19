"""Круг 1: проба Шефа. А: правка по тексту, 3 копии. Б: правка по образцу (Малой утверждённый)."""
import threading
from obsh import *
src = bust("chief")
STYLE = ("Redraw this game sprite in our approved style: add a dark outline (#181425) exactly 1 chunky dot thick around the whole outer silhouette "
         "(hair, sides of the head, ears, jaw, chin line, neck, shoulders, jacket). Eyes: ordinary open eyes, level, horizontal, no slant, dark pupil with one white glint dot, behind the glasses. "
         "Small ears visible at the sides, a small nose, natural short mouth. Not anime: no blush circles, no big eye whites, no arc eyes, no big red mouth. ")
KEEP = ("Keep him recognisable dot for dot where possible: the same man about 40, the same black hair with the grey spiky tuft on top, the same black rectangular glasses, "
        "light skin, black suit, white shirt, red tie, same head size, same position, facing the viewer. Chunky 2x2 dots, flat colours, no text, no hands, transparent background.")
def a():
    d = "One man, head and shoulders: a hockey club boss in a black suit, white shirt and red tie, black hair, black rectangular glasses.\n" + lst([STYLE + "Calm neutral face."] * 3) + KEEP
    print(len(d)); pl.pro_edit("ответы/k1_chief_text", [src] * 3, d, (80, 80), seed=11)
def b():
    r = ref(ART + "pixellab-maloy-final-v2/кадры 1x/maloy_anfas_norm.png", "ref_maloy_anfas")
    d = STYLE + KEEP
    pl.pro_edit("ответы/k1_chief_ref", [src] * 3, d, (80, 80), ref=r, seed=11)
t = [threading.Thread(target=f) for f in (a, b)]; [x.start() for x in t]; [x.join() for x in t]
print(pl.balance())
