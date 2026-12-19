"""Мальчик на льду, круг 2: фигура 0,8 роста взрослого. Вход: кадры круга 1 (большая голова), уменьшенные кодом, PixelLab перерисовывает начисто."""
import sys; from pl import *
A = ASSETS; V = ROOT + "/вход/"; O = ROOT + "/ответы/geroi/"
def small(im, k=0.8):
    im = im.convert("RGBA"); b = im.getbbox(); c = im.crop(b); w, h = round(c.width * k / 2) * 2, round(c.height * k / 2) * 2
    c = c.resize((w, h), 0); out = Image.new("RGBA", im.size, (0, 0, 0, 0)); cx = (b[0] + b[2]) // 2
    out.alpha_composite(c, (max(0, min(im.width - w, cx - w // 2)), b[3] - h)); return out
D = ("These sprites were roughly scaled down and their pixels became uneven. Redraw each one cleanly on a regular chunky pixel grid (every pixel block 2x2), keeping exactly the same small size, the same position, the same pose and the same colours: a small child ice hockey player, 7 years old, side view facing right, big white helmet with a teal stripe, teal jersey #17a7b8 with darker #0b5f6b parts and white stripes, dark gloves, dark shorts, teal socks, black skates with steel blades, a short hockey stick held with a left-handed grip, blade on the ice. Dark navy outline #181425 1 pixel block thick, flat colours, clean simple face with one dark eye, not anime. Do not make the figure bigger. No text, no number, transparent background. ")
def a():
    ins = [small(Image.open(O + "kid_a_%02d.png" % i)) for i in range(4)]
    for i, im in enumerate(ins): im.save(V + "kid_mal_%d.png" % i)
    edit("geroi/kid_b", ins, D + "Image 1: standing ready. Image 2: skating stride. Image 3: the other skating stride. Image 4: shooting the puck.", 102, 108)
def b():
    st = Image.open(O + "kid_b_00.png").convert("RGBA")
    K = ("Every image is the same small child ice hockey player, 7 years old, side view facing right. Keep exactly the same in every image: the same small size, big white helmet with a teal stripe, face, teal jersey, dark gloves, dark shorts, teal socks, black skates on the bottom row, short hockey stick, left-handed grip, dark navy outline, chunky 2x2 pixel blocks, flat colours. Change only the pose. No text, transparent background. ")
    edit("geroi/kid_c", [st] * 4, K + "Image 1: he celebrates a goal: both arms raised up, the stick held up in one hand above the head, happy. Image 2: wind-up before a shot: the stick swung far back and up behind him, body leaning forward. Image 3: low stance, knees deeply bent, stick blade on the ice in front, ready to shoot. Image 4: passing the puck: the stick pushed forward low along the ice.", 102, 108)
if __name__ == "__main__": {"a": a, "b": b}[sys.argv[1]]()
