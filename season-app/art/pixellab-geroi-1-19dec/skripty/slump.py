"""Малой «поник» (ch_hero_slump + ch_hero_slump_top): верх фигуры с новой головой и руками на голове уходит в PixelLab,
он опускает голову и взгляд и обводит руки. python3 slump.py [метка]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl, lib, telo
from PIL import Image
Y0 = 5
def vhod():
    b = lib.op(lib.A + "ch_hero_slump.png"); o = telo.off("hero", "slump"); old = lib.op(lib.A + "fc_hero_norm_c.png"); p = b.load(); q = old.load()
    for y in range(old.height):
        for x in range(40):
            if q[x, y][3]: p[x, y + o] = (0, 0, 0, 0)
    hd = lib.op(f"{lib.ROOT}/kadry/hero/hero_sad_c.png")
    import sbor_hero; b.alpha_composite(sbor_hero.head_only(hd), (0, o - 2))
    t = lib.op(lib.A + "ch_hero_slump_top.png"); tp = t.load()
    for y in range(84):
        for x in range(40):
            if tp[x, y][3] == 255 and not 12 <= x <= 28: p[x, y] = tp[x, y]
    return b
if __name__ == "__main__":
    tag = sys.argv[1] if len(sys.argv) > 1 else "a"
    f = f"{lib.ROOT}/вход/hero_slump_verh_2x.png"; lib.x2(vhod().crop((0, Y0, 40, Y0 + 40))).save(f)
    line = ("he is upset and has dropped his head: the hair fringe hangs lower over the forehead, the eyes are lowered and look down (level dark navy bars, the white glint in the bottom row), "
            "inner ends of the brows raised, small mouth with the corners down. Both hands lie on top of the head, fingers up. Add a dark outline (#181425), exactly 1 chunky dot thick, around the hands and the sleeves, also where they lie over the head.")
    d = ("One teenage boy, a hockey player, front view, waist up, dark brown hair, turquoise hockey sweater, both arms raised with the hands on the head.\n" + "".join(f"Image {i+1}: {line}\n" for i in range(3)) +
         "Keep everything else dot for dot: the dark outline of the head, haircut and hair colours, brows #6E4A34, nose, ears, skin colours, head size and face width, arms, hands, sweater, size and position. "
         "Do not zoom, do not crop, do not move the figure. Not anime: no blush, no arc eyes, no big eye whites, no tears. Chunky 2x2 dots, flat colours, no text, transparent background.")
    print(len(d)); pl.pro_edit(f"ответы/hero/slump_{tag}", [f] * 3, d, (80, 80))
