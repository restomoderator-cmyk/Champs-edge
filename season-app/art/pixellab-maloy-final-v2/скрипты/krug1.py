"""Круг 1: только глаза. Три запроса сразу (анфас, вполоборота, профиль). Якоря: голова Малого из игры и спокойные кадры владельца."""
import sys, os, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
D = pl.ROOT + "/вход/"
EYE = ("a plain open child's eye: a solid dark navy rectangle {w} dots wide and 2 dots tall, perfectly horizontal, flat level top and bottom edges, "
       "both rows the same width, one white glint dot in the upper corner")
EMO = {
 "norm": "calm: {eye}",
 "radost": "joy: eyes open, a little narrowed from below by the smile (lower lid raised: the bottom row is 1 dot shorter at each end), level, glint dot on top",
 "obida": "sulking: upper lids half lowered (a flat lid line in skin-shadow colour on top, the dark eye 1 dot tall under it), gaze down, glint in the lower corner, level",
 "reshimost": "determined: {eye}, eyes open and looking straight ahead under the low brows",
 "rasteryan": "confused: eyes opened wider than normal, 3 dots tall instead of 2, {eye2}",
}
TAIL = ("Change ONLY the eyes. Eyes must be ordinary open European child's eyes: level, horizontal, NOT slanted, NOT tilted up to the temples, NOT narrow slits, NOT almond shaped. "
        "NOT anime: not big, no large eye whites, no arc eyes. Keep everything else dot for dot: 1-dot dark outline, head shape, hair, ear, nose, brows, mouth, neck, jersey, view angle. "
        "Chunky 2x2 dots, flat colors, same palette, no hands, no text, transparent background.")
def req(view, vname, w, anchors, tag=""):
    emos = ["norm", "radost", "obida", "reshimost", "rasteryan"] if view == "anfas" else ["radost", "obida", "reshimost", "rasteryan"]
    eye = EYE.format(w=w); eye2 = "dark navy rectangle, level, one white glint dot in the upper corner"
    srcs = [D + f"maloy_{view}_{e}.png" for e in emos] + [D + a for a, _ in anchors]
    rows = [f"({vname}) redraw ONLY the eyes. " + EMO[e].format(eye=eye, eye2=eye2) for e in emos] + [t for _, t in anchors]
    desc = ("One Russian boy of 12, light European face, head close-up, pixel art with a dark outline.\n" + "".join(f"Image {i+1}: {x}.\n" for i, x in enumerate(rows)) + TAIL)
    print(view, len(desc), flush=True)
    pl.pro_edit(f"ответы/k1_{view}{tag}", srcs, desc, (80, 80))
J = [("anfas", "front view", 4, [("igra_golova_2x.png", "the same boy in our game, reference for the eye shape (level dark rectangles 2 dots tall with a white glint): return it unchanged")]),
     ("34", "3/4 view", 4, [("maloy_34_norm.png", "calm face, reference for the eye shape and size: return it unchanged")]),
     ("profil", "right profile", 3, [("maloy_profil_norm.png", "calm face, reference for the eye shape and size (3 dots wide, 2 dots tall): return it unchanged")])]
if __name__ == "__main__":
    print(pl.balance())
    th = [threading.Thread(target=req, args=j) for j in J]
    [t.start() for t in th]; [t.join() for t in th]
    print(pl.balance())
