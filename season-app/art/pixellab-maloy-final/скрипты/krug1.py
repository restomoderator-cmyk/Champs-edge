"""Круг 1: эмоции без «аниме» прямо на кадрах владельца с контуром. Три запроса сразу (по ракурсу), в каждом 8 копий
опорного кадра: 4 эмоции по 2 формулировки. (Девятый кадр анфаса не влез в 2000 знаков, вынесен в круг 2.)"""
import sys, os, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
D = pl.ROOT + "/вход/"
SRC = {"anfas": D + "maloy_anfas_v2_2x.png", "34": D + "maloy_34_vladelec_2x.png", "profil": D + "maloy_profil_vladelec_2x.png"}
VID = {"anfas": "front view", "34": "3/4 view", "profil": "right profile"}
def lst(xs): return "".join(f"Image {i+1}: {x}\n" for i, x in enumerate(xs))
E = [
 "JOY: wide open smile, one white row of teeth, mouth corners up, cheeks lifted; eyes squinted to 1 dot tall but OPEN and straight; brows raised",
 "HAPPY: big grin with white teeth clearly visible, corners pulled up; eyes narrow dark slits, straight (not arcs); brows a bit up",
 "SULKING, deeply offended: brows low, flat, pulled together, pressed down onto the eyes; eyes look down and to the side; lower lip pushed far out in a clear pout, mouth corners down",
 "HURT child pouting: brows lowered and drawn together; gaze dropped down and away; big protruding lower lip (2 dots of darker skin under a short downturned mouth line)",
 "DETERMINATION: brows pulled together and slanted down to the nose; eyes dark slits looking straight ahead; lips pressed in a firm straight line",
 "RESOLVE, ready to fight: brows angled down toward the nose, jaw set, closed mouth as a straight horizontal line, eyes steady slits",
 "CONFUSED, lost: brows like a roof, inner ends raised high, outer ends down; mouth slightly open as a flat dark slit 3 dots wide, 1 dot tall",
 "PUZZLED, at a loss: sad roof-shaped brows (inner ends up), small open mouth as a thin dark horizontal slit, not round, not a moustache",
]
N = "CALM, neutral, mouth unchanged: only reshape the eyes into narrow dark slits with a slanted lower edge like in a 3/4 view, one white glint dot on the same side of each eye, no white on the other side"
def desc(v):
    rows = [f"({VID[v]}) {e}." for e in E]
    return ("One boy of 12, head close-up, pixel art with a dark outline.\n" + lst(rows) +
        "Change ONLY brows, eyes and mouth. Keep everything else dot for dot: the 1-dot dark outline (#181425) around hair, head, jaw and chin, "
        "head shape, hair, ear, nose, neck, turquoise jersey, view angle. The face stays solid: no holes, no transparent dots inside. "
        "Western retro pixel art, NOT anime: no blush, no pink cheeks, no big eyes, no eye whites, no curved '^' eyes, no tears, no sparkles. "
        "Eyes are narrow dark slits with one white glint. Brows brown (#6E4A34). Chunky 2x2 dots, flat colors, no hands, no text, transparent background.")
def go(v):
    d = desc(v); print(v, len(d))
    pl.pro_edit("ответы/k1_" + v, [SRC[v]] * 8, d, (80, 80))
ts = [threading.Thread(target=go, args=(v,)) for v in (sys.argv[1:] or SRC)]
[t.start() for t in ts]; [t.join() for t in ts]
print(pl.balance())
