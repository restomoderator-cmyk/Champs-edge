"""Мальчик на льду, круг 3: ответы кругов 2 и 3 (102x108, сетка неровная) сведены кодом к 51x54 и перерисованы PixelLab начисто уже в размере игры."""
import sys; from pl import *
V = ROOT + "/вход/"; O = ROOT + "/ответы/geroi/"
SRC = ["kid_b_00", "kid_b_01", "kid_b_02", "kid_b_03", "kid_c_00", "kid_c_01", "kid_c_02", "kid_c_03"]
def small(n):
    im = Image.open(O + n + ".png").convert("RGBA").resize((51, 54), Image.BOX); px = im.load()
    for y in range(54):
        for x in range(51): px[x, y] = px[x, y][:3] + (255,) if px[x, y][3] >= 110 else (0, 0, 0, 0)
    return im
D = ("These small sprites are blurry after scaling. Redraw each one as clean crisp pixel art at exactly this size, same pose, same position, same proportions: a small child ice hockey player, 7 years old, side view facing right: big white helmet with a teal stripe #2ce8f5, simple face with one dark eye, teal jersey #17a7b8 with darker #0b5f6b shade and white stripes, dark navy gloves and shorts, teal socks, black skates with light steel blades, a short hockey stick drawn as a solid continuous dark line with a blade. "
     "A dark navy outline #181425 exactly 1 pixel thick around the whole figure, flat colours, no blur, no semi-transparent pixels, no dithering, no stray pixels, not anime, no text. Transparent background. Do not change the size of the figure.")
if __name__ == "__main__":
    ins = [small(n) for n in SRC]
    for n, im in zip(SRC, ins): im.save(V + "kid1x_" + n + ".png")
    edit("geroi/kid_d", ins, D, 51, 54)
