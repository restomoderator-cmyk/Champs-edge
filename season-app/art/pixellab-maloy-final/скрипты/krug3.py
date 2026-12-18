"""Круг 3: обида сильнее, на трёх ракурсах. В кругах 1-2 обида близка к спокойному лицу.
Вход: лучшие кадры обиды (анфас из круга 2, вполоборота и профиль из круга 1), по 2 копии с разной формулировкой.
Плюс растерянность в профиль (в круге 1 рот вышел чёрным пятном и с прозрачной точкой у глаза): 3 копии кадра владельца."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
O = pl.ROOT + "/ответы/"
S = {"front view": O + "k2_anfas_glaza_03.png", "3/4 view": O + "k1_34_02.png", "right profile": O + "k1_profil_03.png"}
W = ["stronger sulk: brows 1 dot lower, right on top of the eyes, inner ends pulled together; clear pout: a 4-dot row of darker skin (#C98A5E) pushed out under a short dark mouth line with both corners turned down",
     "stronger pout: dark (#181425) mouth line 3 dots wide, corners dropped 1 dot down, thick lower lip under it; heavy low brows touching the eyes; eyes 1 dot tall, gaze down and to the side"]
P = pl.ROOT + "/вход/maloy_profil_vladelec_2x.png"
RP = ["CONFUSED: brow raised with the inner end up; eye stays the same dark slit with its white glint; lips parted: a thin dark slit 2 dots wide, 1 dot tall, set 1 dot inside the face edge, skin-colored lips around it",
      "LOST, puzzled: sad raised brow; eye unchanged; mouth slightly open as a 1-dot-tall dark notch 2 dots wide, lower lip of darker skin under it; the face outline in front of the mouth stays closed",
      "CONFUSED: brow like half a roof (front end up); eye unchanged; small open mouth: 2 dark dots in a row, not a big black blob"]
TAIL = ("Change ONLY brows, eyes and mouth. Keep the rest dot for dot: 1-dot dark outline around hair, head, jaw, chin; head shape, hair, ear, nose, neck, jersey, view angle. No holes or transparent dots in the face. "
        "NOT anime: no blush, no tears, no eye whites, no big eyes. Eyes: narrow dark slits with one white glint. Brows brown (#6E4A34). Chunky 2x2 dots, flat colors, no hands, no text, transparent background.")
def go(name, rows, srcs):
    desc = "One boy of 12, head close-up, pixel art with a dark outline.\n" + "".join(f"Image {i+1}: {x}.\n" for i, x in enumerate(rows)) + TAIL
    print(name, len(desc)); pl.pro_edit("ответы/" + name, srcs, desc, (80, 80))
import threading
ts = [threading.Thread(target=go, args=("k3_obida", [f"({v}) SULKING, deeply offended: {w}" for w in W for v in S], [S[v] for _ in W for v in S])),
      threading.Thread(target=go, args=("k3_rasteryan_profil", [f"(right profile) {r}" for r in RP], [P] * 3))]
[t.start() for t in ts]; [t.join() for t in ts]
print(pl.balance())
