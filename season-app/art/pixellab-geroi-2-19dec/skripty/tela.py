"""Круг тел: фигуры героя 40x84 из игры (точка удвоена, 80x168) -> контур и глаза в утверждённом стиле.
    python3 tela.py <герой> [имя_запроса] [seed]"""
import sys, os, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
from PIL import Image
A = "/home/user/Champs-edge/season-app/assets/"
D = pl.ROOT + "/вход/"
def x2(f):
    o = D + os.path.basename(f)[:-4] + "_2x.png"
    if not os.path.exists(o):
        a = Image.open(f).convert("RGBA"); a.resize((a.width * 2, a.height * 2), Image.NEAREST).save(o)
    return o
WHO = {
 "barbell": "a cheerful blond boy about 12, spiky yellow hair, ears visible, bright cyan hockey jersey with a white collar and a teal square on the chest, navy trousers, dark shoes",
 "dad": "a stocky man about 40, short dark brown hair with a straight fringe, dark stubble on the lower face, heavy dark eyes, cyan hockey jersey with a teal square, navy trousers",
 "anna": "a girl about 12 with long straight dark brown hair and a fringe, pink knitted hat, pink jacket, navy trousers, pink shoes",
 "prince": "a slim boy about 13 with short neat black hair, calm haughty face, dark navy hockey jersey with red stripes, navy trousers",
 "cap": "a man about 50 with grey hair and grey stubble, calm tired eyes, plain clothes",
 "king": "a strong man about 25 with black hair and a side fringe, black brows, stubble on the chin",
}
POSE = {"stand": "He stands, arms down.", "sit": "He sits (short legs), arms down.", "stand_note": "He stands and holds a notepad with both hands at the chest.",
 "sit_note": "He sits and holds a notepad with both hands at the chest.", "up": "He stands with one arm raised straight up.", "pockets": "She stands with hands in the jacket pockets.",
 "stand_2": "He stands, arms down, bright cyan hockey jersey with a teal square.", "sit_2": "He sits, arms down, cyan jersey with a teal square.", "stand_suit": "He stands in a dark green tracksuit with a whistle."}
O = ("Add a dark outline (#181425), exactly 1 chunky dot thick, around the whole outer silhouette: hair, ears, sides of the head, chin, neck, shoulders, arms, hands, torso, legs, shoes; "
     "a dark line under the chin where it meets the neck. Redraw the eyes as ordinary open eyes: each eye is a level dark navy bar 3 dots wide and 2 dots tall with one white glint dot, horizontal, no slant, no arcs.")
TAIL = ("Change ONLY the outline and the eyes. Keep everything else dot for dot: hair shape and color, brows, small nose, mouth, skin, clothes and their colors, pose, proportions, size and position on the canvas. "
        "Not anime: no blush circles, no big eye whites, no big red mouth. The outline is dark navy-black like a classic pixel art sprite outline. Do not outline nose or mouth. "
        "Chunky 2x2 dots, flat colors, no text, transparent background.")
def go(h, pose, name="t1", seed=None, extra=""):
    f = A + f"ch_{h}_{pose}.png"
    o = O
    if h == "dad": o = O.split(" Redraw the eyes")[0] + " Keep the eyes exactly as they are: big level dark bars with a white glint."
    desc = f"One character of a retro mobile hockey game, full figure, front view: {WHO[h]}. {POSE.get(pose, '')}\n" + o + " " + extra + "\n" + TAIL
    if h == "anna": desc = desc.replace("He ", "She ")
    pl.pro_edit(f"ответы/{h}_{pose}_{name}", [x2(f)], desc, (80, 168), seed=seed)
if __name__ == "__main__":
    from concurrent.futures import ThreadPoolExecutor
    h = sys.argv[1]; poses = sys.argv[2].split(","); name = sys.argv[3] if len(sys.argv) > 3 else "t1"
    if poses == ["all"]: poses = [os.path.basename(f)[4+len(h):-4] for f in sorted(glob.glob(A + f"ch_{h}_*.png"))]
    with ThreadPoolExecutor(3) as ex: list(ex.map(lambda p: go(h, p, name), poses))
    print(pl.balance())
