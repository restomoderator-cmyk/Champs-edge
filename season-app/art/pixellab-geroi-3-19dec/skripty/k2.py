"""Круг 2: фигура целиком. Вход: новый верх (голова и плечи из круга 1) на старой фигуре. PixelLab обводит низ.
    python3 k2.py <герой> <поза> <файл нового верха 2x из ответов> [зерно]"""
from obsh import *
hero, pose, top = sys.argv[1], sys.argv[2], sys.argv[3]; seed = int(sys.argv[4]) if len(sys.argv) > 4 else 7
WHO = {"chief": "a hockey club boss, man about 40, black suit, white shirt, red tie, black trousers, black shoes",
       "president": "an elderly club president, grey hair, brown-red jacket, white shirt, dark green tie, black trousers, black shoes",
       "father": "a father about 40, brown hair, stubble, khaki-grey sweater, blue jeans, dark shoes"}
old = Image.open(A + f"ch_{hero}_{pose}.png").convert("RGBA"); t = down(pl.ROOT + "/" + top)
c = old.copy(); c.paste(t.crop((0, 0, 40, 38)), (0, 0)); f = V + f"{hero}_{pose}_sborka_2x.png"; x2(c).save(f)
d = ("One full-body game sprite, standing, facing the viewer: " + WHO[hero] + ".\n"
     "The head, neck and shoulders are already finished in our style with a dark outline: keep them dot for dot (hair, glasses, eyes, ears, face, collar). "
     "Finish the rest of the body in the same style: continue the dark outline (#181425), exactly 1 chunky dot thick, around the whole outer silhouette: both arms, hands, jacket, trousers, shoes; "
     "a thin dark line separates each arm from the torso and the two legs from each other. Hands are simple skin-coloured fists with an outline. "
     "Keep the same pose, proportions, size, position, colours and clothes. The figure must not get wider or taller than the canvas. Chunky 2x2 dots, flat colours, no text, transparent background.")
pl.pro_edit(f"ответы/k2_{hero}_{pose}_s{seed}", [f], d, (80, 168), seed=seed)
