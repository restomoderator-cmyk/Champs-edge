"""Круг лиц: лица героя из игры (точка удвоена) -> контур, глаза и утрированные эмоции в утверждённом стиле.
    python3 lica.py <герой> a|b [имя]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
from PIL import Image
from tela import A, x2
WHO = {
 "barbell": ("a cheerful blond boy about 12 with spiky yellow hair and visible ears", "He"),
 "dad": ("a stocky man about 40, short dark brown hair with a straight fringe, darker stubble band on the lower face, rounded chin", "He"),
 "anna": ("a girl about 12 with long straight dark brown hair, a fringe and a pink knitted hat", "She"),
 "prince": ("a slim boy about 13 with short neat dark grey-black hair, calm haughty face", "He"),
 "cap": ("a man about 50 with grey hair, grey brows and grey stubble band on the lower face", "He"),
 "king": ("a strong man about 25 with black hair and a side fringe, black brows, darker stubble band on the lower face", "He"),
}
EMO = {
 "norm_c": "calm face, mouth closed",
 "joy_c": "big joy: wide closed-lip smile showing a white row of teeth, slight squint, brows up",
 "sad_c": "clear sadness: inner ends of brows raised, mouth corners turned down, eyes look down",
 "smirk_c": "sly smirk: one mouth corner pulled up, one brow raised higher than the other",
 "stern_c": "stern: brows low and drawn together to the nose, straight tight mouth",
 "wow_c": "surprise: brows high, eyes 1 dot taller than usual, mouth closed small",
 "norm_o": "calm face, talking: mouth open, a dark flat slot 2 dots tall",
 "joy_o": "big joy, laughing: wide open smiling mouth with a white row of upper teeth, slight squint, brows up",
 "wow_o": "surprise: brows high, eyes 1 dot taller than usual, mouth open as a dark even slot (not a round o)",
 "sad_o": "clear sadness, talking: inner ends of brows raised, open mouth with corners turned down, eyes look down",
 "smirk_o": "sly smirk, talking: mouth open on one side, one corner pulled up, one brow raised higher",
 "stern_o": "stern, talking: brows low and drawn together to the nose, mouth open as a dark flat slot showing teeth",
 "norm_m": "calm face, talking: mouth just slightly open, a dark flat slot 1 dot tall",
}
EMO2 = {
 "wow_c": "surprise: brows raised high; eyes open wider: the same level dark navy bars but 3 dots tall, each with one white glint dot (not black blobs, not round); mouth closed, small",
 "wow_o": "surprise, talking: brows raised high; eyes open wider: the same level dark navy bars but 3 dots tall, each with one white glint dot (not black blobs, not round); mouth open as a small dark flat slot",
 "smirk_o": "sly smirk, talking: small open mouth, one corner pulled up, one brow raised higher than the other; no big black mouth",
 "stern_o": "stern, talking: brows low and drawn together to the nose, small open mouth as a flat dark slot; no fangs",
}
SETS = {"d": ["wow_c", "wow_o"], "e": ["smirk_o", "stern_o"], "a": ["norm_c", "joy_c", "sad_c", "smirk_c", "stern_c", "wow_c", "norm_o", "joy_o", "wow_o"], "b": ["sad_o", "smirk_o", "stern_o", "norm_m"]}
SRC = {"norm_m": "norm_o"}
OFF = {"anna": 6}
def vhod(h, e):
    """Кадр как в игре: фигура стоя + лицо эмоции поверх, верх 40x40, точка удвоена."""
    o = pl.ROOT + f"/вход/top_{h}_{e}_2x.png"
    if not os.path.exists(o):
        b = Image.open(A + f"ch_{h}_stand.png").convert("RGBA"); f = Image.open(A + f"fc_{h}_{SRC.get(e, e)}.png").convert("RGBA")
        b.alpha_composite(f, (0, OFF.get(h, 0))); b.crop((0, 0, 40, 40)).resize((80, 80), Image.NEAREST).save(o)
    return o
def go(h, s, name="l2", seed=None):
    who, he = WHO[h]; em = SETS[s]
    srcs = [vhod(h, e) for e in em]
    eyes = ("Keep the eyes as big level dark bars with a white glint." if h == "dad" else
            "Redraw the eyes as ordinary open eyes: each eye a level dark navy bar 3 dots wide and 2 dots tall with one white glint dot, horizontal, no slant, no arcs.")
    desc = (f"Head and shoulders of one character of a retro mobile hockey game, front view: {who}. Same person in every image, only the expression differs.\n" +
            "".join(f"Image {i+1}: {(EMO2 if s in 'de' else EMO)[e]}.\n" for i, e in enumerate(em)) +
            "In every image: add a dark outline (#181425), exactly 1 chunky dot thick, around the whole outer silhouette: hair, ears, sides of the head, chin, neck, shoulders; a dark line under the chin where it meets the neck. "
            + eyes + " Make the expression a bit stronger so it reads on a small phone screen, like emoji, but no shock. "
            "Keep everything else dot for dot: hair shape and color, no line between hair and forehead, head shape, ears, small nose, skin, clothes, size and position. "
            "Not anime: no blush circles, no arc eyes, no big eye whites, no big red mouth, no round o mouth. No hands, no tears. Do not outline eyes, nose or mouth. "
            "Chunky 2x2 dots, flat colors, no text, transparent background.")
    print(len(desc))
    pl.pro_edit(f"ответы/{h}_lica_{s}_{name}", srcs, desc, (80, 80), seed=seed)
if __name__ == "__main__":
    from concurrent.futures import ThreadPoolExecutor
    jobs = [a.split(":") for a in sys.argv[1:]]
    with ThreadPoolExecutor(3) as ex: list(ex.map(lambda j: go(*j), jobs))
    print(pl.balance())
