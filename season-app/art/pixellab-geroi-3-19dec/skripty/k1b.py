"""Круг 1 для остальных: голова и плечи по образцу (утверждённый Малой анфас), 3 копии. python3 k1b.py <герой>... (по 3 сразу)"""
import threading
from obsh import *
from geroi import G
from lica import top_of
def go(hero, seed=11):
    g = G[hero]; t = top_of(hero); src = bust(hero, top=t)
    r = ref(ART + "pixellab-maloy-final-v2/кадры 1x/maloy_anfas_norm.png", "ref_maloy_anfas")
    d = (f"Redraw this game sprite ({g['who']}) in the style of the reference: add a dark outline (#181425) exactly 1 chunky dot thick around the whole outer silhouette "
         "(hair, sides of the head, ears, jaw, chin line, neck, shoulders, clothes). Eyes: ordinary open eyes, level, horizontal, no slant: each a dark navy bar 2 dots tall with one white glint dot, both eyes identical, looking at the viewer. "
         "Short calm straight eyebrows of the hair colour above the eyes. Small ears visible at the sides, a small nose, a natural short calm mouth. Not anime: no blush circles, no big eye whites, no arc eyes, no big red mouth. "
         f"Keep the character recognisable: the same age, the same hairstyle and hair colour, the same clothes and colours, same head size, same position, facing the viewer. Keep: {g['keep']}. "
         "Chunky 2x2 dots, flat colours, no text, no hands, transparent background.")
    pl.pro_edit(f"ответы/k1_{hero}_ref", [src] * 3, d, (80, 80), ref=r, seed=seed)
hs = sys.argv[1:]
for k in range(0, len(hs), 3):
    t = [threading.Thread(target=go, args=(h,)) for h in hs[k:k+3]]; [x.start() for x in t]; [x.join() for x in t]
