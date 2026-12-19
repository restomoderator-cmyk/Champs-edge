"""Малой (hero): открытый рот для пяти утверждённых эмоций и усмешка (закрытый и открытый рот). Вход: утверждённые кадры анфас.
    python3 hero_rot.py [метка]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl, lib
M = lib.ART + "pixellab-maloy-final-v2/кадры 1x/maloy_anfas_"
SRC = ["norm", "radost", "obida", "reshimost", "rasteryan", "norm", "norm"]
LINES = ["calm, he is speaking: the mouth is open, a small dark opening 4 dots wide and 2 dots tall",
         "joy, he is laughing and speaking: wide open smile, a white row of upper teeth with dark inside below",
         "hurt, he is speaking: a small open dark mouth with the corners down",
         "determined, he is speaking firmly: the mouth is open flat, showing a white row of teeth",
         "confused, he is speaking: the mouth is open as a dark rectangle 3 dots wide and 3 dots tall",
         "sly smirk: one corner of the closed mouth clearly raised, one brow raised higher than the other",
         "sly smirk, he is speaking: the mouth is open on one side with one corner raised, one brow raised higher than the other"]
if __name__ == "__main__":
    tag = sys.argv[1] if len(sys.argv) > 1 else "a"; srcs = []
    for i, s in enumerate(SRC):
        f = f"{lib.ROOT}/вход/hero_{s}_2x.png"
        if not os.path.exists(f): lib.x2(lib.op(M + s + ".png")).save(f)
        srcs.append(f)
    d = ("One teenage boy, a hockey player, front view, head and shoulders, dark brown hair, turquoise sweater.\n" + "".join(f"Image {i+1}: {x}.\n" for i, x in enumerate(LINES)) +
         "Change ONLY the mouth (in images 6 and 7 also the brows). Keep everything else dot for dot: the dark outline, haircut and hair colours, brows #6E4A34, eyes (level dark navy bars with a white glint, no slant), "
         "nose, ears, skin colours, face width, head size, jaw and chin line, neck, sweater, size and position. Do not zoom, do not crop, do not move the head. "
         "Not anime: no blush, no arc eyes, no big eye whites, no big red mouth, no round o mouth. No hands, no tears. Chunky 2x2 dots, flat colours, no text, transparent background.")
    print(len(d)); pl.pro_edit(f"ответы/hero/rot_{tag}", srcs, d, (80, 80))
