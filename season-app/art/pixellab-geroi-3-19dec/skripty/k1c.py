"""Круг 1, повтор для Отца и Тихого (по образцу Малого они превратились в Малого): правка по тексту, без образца; Тихий ещё и по образцу нового Трибуны."""
import threading
from obsh import *
from geroi import G
from lica import top_of
def d(hero):
    g = G[hero]
    return ("add a dark outline (#181425) exactly 1 chunky dot thick around the whole outer silhouette (hair, sides of the head, ears, jaw, chin line, neck, shoulders, clothes). "
         "Eyes: ordinary open eyes, level, horizontal, no slant: each a dark navy bar 2 dots tall with one white glint dot, both eyes identical, looking at the viewer. "
         "Short calm straight eyebrows of the hair colour above the eyes. Small skin-coloured ears visible at the sides, a small nose, a natural short calm mouth. Not anime: no blush, no big eye whites, no arc eyes. ",
         f"Keep the character dot for dot where possible: {g['who']}. The same hairstyle and hair colour, the same clothes and clothes colours, same head size and position, facing the viewer. Keep: {g['keep']}. "
         "Chunky 2x2 dots, flat colours, no text, no hands, transparent background.")
def text(hero):
    a, b = d(hero); src = bust(hero, top=top_of(hero))
    pl.pro_edit(f"ответы/k1_{hero}_text", [src] * 3, f"One character, head and shoulders: {G[hero]['who']}.\n" + lst(["redraw in our style, calm neutral face."] * 3) + "Our style: " + a + b, (80, 80), seed=11)
def refk(hero):
    a, b = d(hero); src = bust(hero, top=top_of(hero))
    pl.pro_edit(f"ответы/k1_{hero}_ref2", [src] * 3, "Redraw this sprite in the style of the reference, but do NOT copy the reference's hair colour or hairstyle: " + a + b, (80, 80), ref=pl.ROOT + "/ответы/k1_stand_ref_00.png", seed=11)
t = [threading.Thread(target=f, args=(h,)) for f, h in ((text, "father"), (text, "quiet"))]; [x.start() for x in t]; [x.join() for x in t]
