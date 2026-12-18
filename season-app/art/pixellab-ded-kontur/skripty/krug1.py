"""Круг 1: контур на телах Деда (4 позы), на 7 разных формах рта и на 16 кадрах анимаций (кивок, «нет»).
Лицам PixelLab не нужен: силуэт всех 19 лиц одинаков, контур берётся с утверждённого ded_kontur_norm (см. svod.py).
    python3 krug1.py tela | rot | anim1 | anim2 | anim3 | anim4"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
from PIL import Image
G = "/home/user/Champs-edge/season-app/art/pixellab-geroi-v2/"
D = pl.ROOT + "/вход/"
def x2(src, name):
    f = D + name + "_2x.png"
    if not os.path.exists(f):
        a = Image.open(G + src).convert("RGBA"); a.resize((a.width * 2, a.height * 2), Image.NEAREST).save(f)
    return f
def lst(xs): return "".join(f"Image {i+1}: {x}\n" for i, x in enumerate(xs))
O = "add a dark outline (#181425), exactly 1 chunky dot thick, around the whole outer silhouette: grey hair, sides of the head, beard, neck, shoulders"
TAIL = ("Change ONLY the outline. Keep everything inside dot for dot: grey hair with white highlight, grey brows, narrow slit eyes with a white glint, "
        "the small nose (short tan dash above the moustache, it MUST stay), moustache, mouth, grey beard, skin, colors, expression, pose, size and position. "
        "No ears. Do not outline eyes, nose or mouth. The outline is the same dark navy-black as the eyes, like a classic pixel art sprite outline. "
        "Chunky 2x2 dots, flat colors, no text, transparent background.")
w = sys.argv[1]
if w == "tela":
    B = O + ", arms, hands and jacket; also a dark line under the beard where it meets the neck"
    srcs = [x2(f"ded/ded_telo_{n}.png", f"telo_{n}") for n in ("bloknot", "opusheny", "palec1", "palec2")]
    desc = ("One old hockey coach with grey hair and grey beard, waist up, navy track jacket with a red zipper.\n" + lst([
        B + ". He holds an open olive-green notebook with both hands: outline the notebook and the hands too.",
        B + ". Both arms hang down along the body: outline each arm so it reads apart from the torso.",
        B + ". One hand is raised next to the neck with the index finger up: outline that hand and finger.",
        B + ". One hand is raised next to the neck with the index finger up: outline that hand and finger."]) + TAIL)
    print(len(desc)); pl.pro_edit("ответы/k1_tela", srcs, desc, (80, 96))
if w == "rot":
    names = ("norm_medium_open", "norm_round", "smirk_medium_open", "smirk_round", "smirk_wide_open", "strog_round", "strog_wide_open")
    srcs = [x2(f"ded-rot/ded_rot_{n}.png", f"rot_{n}") for n in names]
    desc = ("One old hockey coach with grey hair and grey beard, head and shoulders, navy track jacket. He is talking, the mouth is open differently in each image.\n" +
            lst(["add the outline."] * 7) + "The outline: " + O + "; also a dark line along the bottom edge of the beard where it meets the neck.\n" + TAIL.replace("no text", "no hands, no text"))
    print(len(desc)); pl.pro_edit("ответы/k1_rot", srcs, desc, (80, 80))
if w.startswith("anim"):
    fr = [("a3_ded_kivok", i) for i in range(1, 9)] + [("a4_ded_net", i) for i in range(1, 9)]
    k = int(w[4:]) - 1; part = fr[k * 4:k * 4 + 4]
    srcs = [x2(f"anim/{n}_{i}.png", f"{n}_{i}") for n, i in part]
    B = O + ", crossed arms and hands; also a dark line under the beard where it meets the neck"
    desc = ("One old hockey coach with grey hair and grey beard, waist up, navy track jacket, arms crossed on the chest. Four frames of one head movement.\n" +
            lst([B + "."] * 4) + TAIL.replace("pose, size", "head tilt, crossed arms, jacket, red zipper, size"))
    print(len(desc)); pl.pro_edit(f"ответы/k1_{w}", srcs, desc, (80, 96))
print(pl.balance())
