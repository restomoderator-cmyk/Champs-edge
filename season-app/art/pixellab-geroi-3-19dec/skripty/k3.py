"""Круг 3: эмоции и рот. Вход: голова и плечи готовой фигуры (40x40, точка удвоена), 9 и 8 копий, в каждой своя эмоция.
    python3 k3.py <герой> <файл готовой фигуры 1x> [зерно]"""
import threading
from obsh import *
from geroi import G, EMO
hero, fig = sys.argv[1], sys.argv[2]; seed = int(sys.argv[3]) if len(sys.argv) > 3 else 5
g = G[hero]; top = g["off"][0] - (40 - g["h"]) // 2 if g["off"][0] > 8 else 0
top = max(0, min(top, 44))
src = V + f"{hero}_baza_2x.png"; x2(Image.open(fig).convert("RGBA").crop((0, top, 40, top + 40))).save(src)
HEAD = f"One character, head and shoulders, the same in every image: {g['who']}.\nChange ONLY the facial expression (brows, eyes, mouth). Expressions are exaggerated to read on a phone, like emoji, but no shock.\n"
TAIL = (f"Keep dot for dot: dark outline, head shape, {g['keep']}, skin, neck, clothes, size, position. Eyes stay ordinary and level: no slant, dark pupil with a white glint. "
        "Not anime: no blush, no arc eyes, no big eye whites, no big red mouth, no round o mouth. No hands, no tears. Chunky 2x2 dots, flat colours, no text, transparent background.")
R = [["joy_c", "sad_c", "smirk_c", "stern_c", "wow_c", "norm_o", "rot1", "rot2", "joy_o"], ["sad_o", "smirk_o", "stern_o", "wow_o", "joy_c", "sad_c", "stern_c", "wow_c", "smirk_c"]]
def go(k):
    d = HEAD + lst([EMO[e] + "." for e in R[k]]) + TAIL
    assert len(d) <= 2000, len(d)
    json.dump(R[k], open(pl.ROOT + f"/ответы/k3_{hero}_{k+1}.poryadok.json", "w"))
    pl.pro_edit(f"ответы/k3_{hero}_{k+1}", [src] * 9, d, (80, 80), seed=seed + k)
import json
t = [threading.Thread(target=go, args=(k,)) for k in (0, 1)]; [x.start() for x in t]; [x.join() for x in t]
