"""Эмоции героя от опорного кадра: N копий опорного кадра, в каждой строке своя правка лица.
    python3 emo.py <hero> <A|B> [метка]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl, lib, lica
from PIL import Image
BAZA = {"hero2": "ответы/hero2/lica_c_b_00.png", "hero3": "ответы/hero3/baza_a_00.png", "hero4": "ответы/hero4/baza_a_00.png", "kid": "ответы/kid/baza_a_00.png"}
EYE = ["####o", "#####"]
def baza(hero):
    """Опорный кадр 40x40, чистая палитра. У kid глаза 3x2 заменены глазами 5x2 с опорного кадра hero3 (те же столбцы)."""
    im = lib.clean(hero, Image.open(f"{lib.ROOT}/{BAZA[hero]}"))
    if hero == "kid":
        p = im.load(); skin = p[12, 16]
        for y in (14, 15):
            for x0 in (14, 23):
                for i, ch in enumerate(EYE[y - 14]): p[x0 + i, y] = lib.INK if ch == "#" else (255, 255, 255, 255)
    return im
E_C = {
 "norm": "calm friendly face: brows level and relaxed, mouth a short straight closed line",
 "joy": "joy: wide smile showing a white row of teeth, cheeks lifted, brows raised",
 "sad": "sad and hurt: inner ends of the brows raised high, mouth corners clearly down, lower lip pushed out, the white glint moves to the bottom row of each eye (looking down)",
 "smirk": "sly smirk: one corner of the closed mouth clearly raised, one brow raised higher than the other",
 "stern": "stern and determined: brows drawn low together to the nose, touching the top of the eyes, mouth straight and tight",
 "wow": "surprised: brows raised high, each eye becomes 3 dots tall (dark navy block with one white glint dot, no eye whites around it), mouth slightly open as a small flat dark slit",
}
E_O = {
 "norm": "calm face, speaking: mouth open, a small dark opening 4 dots wide and 2 dots tall",
 "joy": "joy, laughing and speaking: wide open smile, a white row of upper teeth with dark inside below, brows raised",
 "sad": "sad and hurt, speaking: inner ends of the brows raised high, small open dark mouth with corners down",
 "smirk": "sly smirk, speaking: mouth open on one side with one corner raised, one brow raised higher than the other",
 "stern": "stern, speaking angrily: brows drawn low together to the nose, mouth open flat showing a white row of teeth",
 "wow": "surprised, speaking: brows raised high, each eye becomes 3 dots tall (dark navy block with one white glint dot, no eye whites around it), mouth open as a dark rectangle 3 dots wide and 3 dots tall",
}
ST1 = "angry frown: thick brows slanted steeply down toward the nose in a clear V, inner ends touch the eyes, mouth a straight tight line"
ST2 = "angry frown, speaking: thick brows slanted steeply down toward the nose in a clear V, mouth open flat and wide showing a white row of clenched teeth"
WO = "very surprised, speaking: brows raised high up to the hair, each eye a dark navy block 4 dots wide 3 dots tall with one white glint (no eye whites), mouth open as a dark rectangle 3 dots wide 3 dots tall"
E_C["stern1"] = ST1; E_C["stern2"] = ST1; E_O["stern1"] = ST2; E_O["stern2"] = ST2; E_O["wow1"] = WO; E_O["wow2"] = WO
SET = {"C": [("stern1", "c"), ("stern2", "c"), ("stern1", "o"), ("stern2", "o"), ("wow1", "o"), ("wow2", "o")],"A": [("joy", "c"), ("sad", "c"), ("smirk", "c"), ("stern", "c"), ("wow", "c"), ("norm", "o")],
       "B": [("joy", "o"), ("sad", "o"), ("smirk", "o"), ("stern", "o"), ("wow", "o"), ("norm", "c")]}
if __name__ == "__main__":
    hero, part = sys.argv[1], sys.argv[2]; tag = sys.argv[3] if len(sys.argv) > 3 else "a"
    f = f"{lib.ROOT}/вход/{hero}_baza_2x.png"
    if not os.path.exists(f): lib.x2(baza(hero)).save(f)
    lines = [(E_C if k == "c" else E_O)[e] for e, k in SET[part]]
    d = (lica.WHO[hero] + ". The same face in six expressions.\n" + "".join(f"Image {i+1}: {x}.\n" for i, x in enumerate(lines)) +
         "Change ONLY brows and mouth (and eyes only where the line says so). The expression is exaggerated so it reads on a small phone screen, like an emoji, but no shock. "
         "Keep everything else dot for dot: the dark outline, haircut and hair colours, eyes (level dark navy bars 5 dots wide and 2 dots tall with a white glint at the top right end, no slant), nose, ears, skin colours, "
         "face width, head size, jaw and chin line, neck, clothes, size and position. Do not zoom, do not crop, do not move the head. "
         "Not anime: no blush, no arc eyes, no big eye whites, no big red mouth, no round o mouth. No hands, no tears. Chunky 2x2 dots, flat colours, no text, transparent background.")
    print(len(d)); pl.pro_edit(f"ответы/{hero}/emo_{part}_{tag}", [f] * 6, d, (80, 80))
