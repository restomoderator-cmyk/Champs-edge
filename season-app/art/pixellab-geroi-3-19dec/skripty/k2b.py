"""Круг 2 для остальных: фигура целиком. Вход: новый верх (голова и плечи) на старой фигуре, PixelLab обводит остальное.
    python3 k2b.py герой:поза:файл_верха[:зерно] ...   (по 3 сразу)"""
import threading
from obsh import *
from geroi import G
from lica import top_of
LOW = {"chief": "black trousers, black shoes", "president": "black trousers, black shoes", "father": "blue jeans, dark shoes",
       "stand": "dark blue trousers, dark shoes", "spark": "dark blue trousers, dark shoes", "quiet": "dark blue trousers, dark shoes"}
def go(spec):
    p = spec.split(":"); hero, pose, top = p[:3]; seed = int(p[3]) if len(p) > 3 else 7; g = G[hero]
    old = Image.open(A + f"ch_{hero}_{pose}.png").convert("RGBA"); t = down(pl.ROOT + "/" + top); tt = top_of(hero)
    sit = pose != "stand"; dy = g["off"][1] - g["off"][0] if sit else 0
    n = (g["off"][0] - tt) + g["h"] + (3 if g["off"][0] > 8 else 12)
    c = old.copy(); c.paste((0, 0, 0, 0), (0, tt + dy, 40, tt + dy + n)); c.alpha_composite(t.crop((0, 0, 40, n)), (0, tt + dy))
    f = V + f"{hero}_{pose}_sborka_2x.png"; x2(c).save(f)
    kid = "jersey" in g["who"]
    d = (f"One full-body game sprite, {'sitting on a bench (short legs)' if sit else 'standing'}, facing the viewer: {g['who']}, {LOW[hero]}.\n"
         "The head, neck and shoulders are already finished in our style with a dark outline: keep them dot for dot (hair, eyes, brows, ears, face). "
         "Finish the rest of the body in the same style: continue the dark outline (#181425), exactly 1 chunky dot thick, around the whole outer silhouette: both arms, hands, clothes, trousers, shoes; "
         "a thin dark line separates each arm from the torso and the two legs from each other. Hands are simple skin-coloured fists with an outline. "
         + ("Keep the jersey exactly the same bright turquoise with its lighter highlight and the teal square emblem with a white frame on the chest. " if kid else "")
         + "Keep the same pose, proportions, size, position, colours and clothes. The figure must not get wider or taller. Chunky 2x2 dots, flat colours, no text, transparent background.")
    pl.pro_edit(f"ответы/k2_{hero}_{pose}_s{seed}", [f], d, (80, 168), seed=seed)
hs = sys.argv[1:]
for k in range(0, len(hs), 3):
    t = [threading.Thread(target=go, args=(h,)) for h in hs[k:k+3]]; [x.start() for x in t]; [x.join() for x in t]
