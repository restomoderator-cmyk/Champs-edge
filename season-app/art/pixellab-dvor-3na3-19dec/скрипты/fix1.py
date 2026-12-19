"""Замены неудачных кадров: глаза-дуги в радости, банка 5, ловушка с буквой."""
import sys; sys.argv = ["x", "make"]
import figs, items, json
from pl import *
S = items.make()
it = [("push", "cheer"), ("push", "sad"), ("big1", "cheer"), ("jan1", "cheer")]
ims = [figs.src(c, p) for c, p in it] + [S["rk_can_5"][0], S["rk_keeper_gear"][0]]
d = ("Redraw every image as polished pixel art in one style, same size, colours and place on the canvas as the source. Figures: front view, whole body, big head, short legs. "
     "IMPORTANT: on every face both eyes are OPEN, drawn as two small plain dark square dots; never closed, never arcs, never lines, never '>' '<' shapes. No blush. " + figs.PIX +
     "Image 1: " + figs.SHORT2["push"] + ", wooden hockey stick; celebrating a goal, both arms up, stick raised overhead, open dot eyes, wide open smiling mouth. "
     "Image 2: the same boy, upset: head lowered, mouth corners down, eyebrows tilted, open dot eyes, arms hanging, stick blade on the ice. "
     "Image 3: " + figs.SHORT2["big1"] + ", wooden hockey stick; celebrating, both arms up, stick raised overhead in one hand, open dot eyes, wide smile. "
     "Image 4: " + figs.SHORT2["jan1"] + "; celebrating, both arms up, broom raised overhead, open dot eyes, wide smile. "
     "Image 5: a very small old tin can standing upright: silver metal with a red label band in the middle, dark outline, same small size as the source. "
     "Image 6: goalie gear without a person: on the left a wooden goalie stick with a wide paddle, on the upper right a plain grey-brown leather catching glove (mitt) with no letters, no logo, no symbols.")
print(len(d)); json.dump(it + ["rk_can_5", "rk_keeper_gear"], open(ROOT + "/вход/pachki_fix1.json", "w"))
par([(edit, "figs/fix1", ims, d, 64, 64, None, None, True)], 1)
