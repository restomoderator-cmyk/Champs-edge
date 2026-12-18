"""Круг 2. Анфас: глаза шире (4 точки). Вполоборота: ровно 2 ряда, без белков (в круге 1 вышли в 3 ряда с белым по бокам).
Плюс проба inpaint-v3 с маской только на глазах (3 кадра) для сравнения способов."""
import sys, os, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
from PIL import Image, ImageDraw
D = pl.ROOT + "/вход/"
TAIL = ("Change ONLY the eyes. Ordinary open European child's eyes: level, horizontal, NOT slanted, NOT tilted up to the temples, NOT narrow slits, NOT almond shaped. "
        "NOT anime: not big, NO eye whites at the sides, no arc eyes. The only white is one glint dot per eye. Keep everything else dot for dot: 1-dot dark outline, head shape, hair, ear, nose, brows, mouth, neck, jersey, view angle. "
        "Chunky 2x2 dots, flat colors, same palette, no hands, no text, transparent background.")
def edit(name, view, vname, emos, rows, anchors):
    srcs = [D + f"maloy_{view}_{e}.png" for e in emos] + [D + a for a, _ in anchors]
    rows = [f"({vname}) redraw ONLY the eyes. " + r for r in rows] + [t for _, t in anchors]
    desc = ("One Russian boy of 12, light European face, head close-up, pixel art with a dark outline.\n" + "".join(f"Image {i+1}: {x}.\n" for i, x in enumerate(rows)) + TAIL)
    print(name, len(desc), flush=True)
    pl.pro_edit("ответы/" + name, srcs, desc, (80, 80))
R4 = "each eye is a solid dark navy rectangle exactly 4 dots wide and 2 dots tall (same width as the old eye), level, flat top and bottom, with one white glint dot in its top right corner"
ANF = [f"calm: {R4}",
       "joy: each eye 4 dots wide: top row 4 dark dots with a white glint dot, bottom row only the 2 middle dots dark (lower lid raised by the smile), level",
       "sulking: each eye a level dark rectangle 4 dots wide and 2 dots tall, one flat lid line of skin-shadow colour right above it, gaze down: one white glint dot in the bottom row, no other white",
       f"determined: {R4}, looking straight ahead",
       "confused: each eye a solid dark navy rectangle 4 dots wide and 3 dots tall (opened wider than normal), level, one white glint dot in its top right corner"]
N5 = "the near eye is a solid dark navy rectangle 5 dots wide and exactly 2 dots tall, the far eye 4 dots wide and exactly 2 dots tall, same places as in Image 5"
T34 = [f"joy: {N5}, but the bottom row of each eye is 1 dot shorter at each end (lower lid raised by the smile); one white glint dot at the top right of each eye",
       f"sulking: {N5}; one flat lid line of skin-shadow colour right above each eye, gaze down: one white glint dot in the bottom row of each eye",
       f"determined: {N5}; one white glint dot at the top right of each eye, looking straight ahead",
       "confused: eyes opened wider than normal: the near eye a dark navy rectangle 5 dots wide and 3 dots tall, the far eye 4 wide and 3 tall, level; one white glint dot at the top right of each eye"]
def inp(name, src, boxes, desc, seed):
    """boxes в точках 1x (x0,y0,x1,y1 включительно); маска 80x80: белое перерисовать."""
    m = Image.new("RGB", (80, 80), (0, 0, 0)); d = ImageDraw.Draw(m)
    for x0, y0, x1, y1 in boxes: d.rectangle((2*x0, 2*y0, 2*x1+1, 2*y1+1), fill=(255, 255, 255))
    mf = D + name + "_maska.png"; m.save(mf)
    body = {"description": desc, "inpainting_image": {"image": pl.img(D + src), "size": {"width": 80, "height": 80}},
            "mask_image": {"image": pl.img(mf), "size": {"width": 80, "height": 80}}, "seed": seed}
    pl.run("ответы/" + name, "/inpaint-v3", body, files=[D + src, mf])
IN = "pixel art face of a Russian boy, light skin. In the masked area: only plain skin and {e}. Ordinary European child's eyes, level, not slanted, not slits, not anime, no eye whites. Chunky 2x2 pixel dots, flat colours, no outline around the eyes."
J = [(edit, ("k2_anfas", "anfas", "front view", ["norm", "radost", "obida", "reshimost", "rasteryan"], ANF, [])),
     (edit, ("k2_34", "34", "3/4 view", ["radost", "obida", "reshimost", "rasteryan"], T34, [("maloy_34_norm.png", "calm face, reference for the place and size of the eyes: return it unchanged")])),
     (inp, ("k2_inp_anfas_norm", "maloy_anfas_norm.png", [(12, 18, 17, 21), (21, 18, 26, 21)], IN.format(e="two small open calm eyes, each a dark navy rectangle 4 dots wide and 2 dots tall with one white glint dot at the top right"), 7)),
     (inp, ("k2_inp_34_obida", "maloy_34_obida.png", [(18, 19, 24, 21), (26, 19, 31, 21)], IN.format(e="two small sulking half-lidded eyes looking down, each a level dark navy rectangle 2 dots tall (near eye 5 wide, far eye 4 wide) with one white glint dot in the bottom row"), 7)),
     (inp, ("k2_inp_34_radost", "maloy_34_radost.png", [(18, 18, 24, 21), (26, 18, 31, 21)], IN.format(e="two small happy open eyes, slightly narrowed from below by the smile, each dark navy, 2 dots tall (near eye 5 wide, far eye 4 wide), one white glint dot on top"), 7))]
if __name__ == "__main__":
    print(pl.balance())
    th = [threading.Thread(target=f, args=a) for f, a in J[:3]]
    [t.start() for t in th]; [t.join() for t in th]
    th = [threading.Thread(target=f, args=a) for f, a in J[3:]]
    [t.start() for t in th]; [t.join() for t in th]
    print(pl.balance())
