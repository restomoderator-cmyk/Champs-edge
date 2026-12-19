"""Предметы: мишени «Двора на рекорд», валенок-ворота, рама, фонарь, малышня. Исходник = рисунок кода (повторён тут по rkPaint / r3Paint). python3 items.py make | send A B C"""
import sys, json, math; from pl import *
from PIL import Image, ImageDraw
V = ROOT + "/вход/items/"; os.makedirs(V, exist_ok=True)
K = "#181425"
class Pen:
    def __init__(s, w=64, h=64, ox=0, oy=0): s.im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im); s.ox, s.oy = ox, oy
    def B(s, col, x, y, w, h):
        x, y, w, h = round(x) + s.ox, round(y) + s.oy, round(w), round(h)
        if w > 0 and h > 0: s.d.rectangle((x, y, x + w - 1, y + h - 1), fill=col)
    def D(s, col, cx, cy, rx, ry):
        for dy in range(-ry, ry + 1):
            w = round(rx * math.sqrt(1 - dy * dy / ((ry + .5) ** 2)))
            if w > 0: s.B(col, cx - w, cy + dy, w * 2, 1)
def can(p, cx, cy, hw, gold):
    h = round(1.3 * hw); B = p.B
    B(K, cx - hw - 1, cy - h - 1, hw * 2 + 2, h * 2 + 2); B("#fee761" if gold else "#c0cbdc", cx - hw, cy - h, hw * 2, h * 2); B("#feae34" if gold else "#e43b44", cx - hw, cy - round(h / 2), hw * 2, h)
    B("#ffffff", cx - hw, cy - h, max(2, round(hw / 2.5)), h * 2); B("#f77622" if gold else "#8b9bb4", cx - hw, cy - h, hw * 2, 2)
def ball(p, cx, cy, r): p.D(K, cx, cy, r + 1, r + 1); p.D("#ffffff", cx, cy, r, r); p.B("#c0cbdc", cx - round(r / 2), cy + round(r / 3), r, 2)
def baba(p, bx, head):   # координаты игры, сдвиг в Pen
    B, D = p.B, p.D
    D(K, bx, 90, 12, 11); D("#ffffff", bx, 90, 11, 10); D(K, bx, 75, 9, 8); D("#ffffff", bx, 75, 8, 7); B("#dfe9f5", bx - 7, 93, 13, 2); B(K, bx - 1, 74, 2, 2); B(K, bx - 1, 79, 2, 2); B("#733e39", bx - 15, 72, 7, 1); B("#733e39", bx + 9, 70, 7, 1); B("#733e39", bx + 14, 68, 1, 3)
    if head: D(K, bx, 62, 7, 6); D("#ffffff", bx, 62, 6, 5); B(K, bx - 3, 60, 2, 2); B(K, bx + 2, 60, 2, 2); B("#f77622", bx - 1, 62, 6, 2); B(K, bx - 6, 50, 12, 8); B("#5a6988", bx - 5, 51, 10, 6); B("#8b9bb4", bx - 5, 51, 10, 1); B(K, bx - 7, 56, 14, 2)
def window(p, wx, wy, st):
    B = p.B
    B(K, wx - 2, wy - 2, 30, 30); B("#c0cbdc", wx - 1, wy - 1, 28, 28)
    if st == 0:
        B("#fee761", wx, wy, 26, 26); B("#feae34", wx, wy + 20, 26, 6); B("#f6ca9f", wx, wy, 6, 26); B("#f6ca9f", wx + 20, wy, 6, 26); B("#e8b796", wx + 5, wy, 1, 26); B("#e8b796", wx + 20, wy, 1, 26); B("#3e8948", wx + 11, wy + 13, 5, 7); B("#265c42", wx + 13, wy + 10, 2, 4); B("#b86f50", wx + 10, wy + 19, 7, 3); B(K, wx + 12, wy, 1, 26)
    else:
        B("#fee761", wx, wy, 26, 26); B("#0e1228", wx + 5, wy + 4, 16, 17); B("#0e1228", wx + 2, wy + 9, 22, 7); B("#0e1228", wx + 9, wy + 1, 7, 24); B("#ffffff", wx + 4, wy + 3, 2, 2); B("#ffffff", wx + 20, wy + 20, 2, 2); B("#ffffff", wx + 21, wy + 5, 1, 3)
        if st in (2, 3):
            fs = st - 2; B(K, wx + 7, wy + 9, 12, 17); B("#e8b796", wx + 8, wy + 10, 10, 9); B("#8b9bb4", wx + 8, wy + 8, 10, 3); B(K, wx + 10, wy + 13, 2, 2); B(K, wx + 14, wy + 13, 2, 2); B("#a22633", wx + 11, wy + 16, 4, 2); B("#5a6988", wx + 7, wy + 19, 12, 7); B("#e8b796", wx + 19, wy + 2 + fs * 2, 5, 5); B("#5a6988", wx + 20, wy + 7 + fs * 2, 3, 8)
        if st == 4: B("#b86f50", wx + 2, wy + 10, 22, 3); B("#b86f50", wx + 11, wy + 2, 3, 22)
    B("#ffffff", wx - 3, wy + 27, 32, 3); B("#dfe9f5", wx - 1, wy + 26, 12, 1)
def boot(p, bx, by):
    B = p.B; B(K, bx - 4, by - 11, 8, 12); B(K, bx - 4, by - 4, 11, 5); B("#8b9bb4", bx - 3, by - 10, 6, 10); B("#c0cbdc", bx - 3, by - 10, 2, 9); B("#8b9bb4", bx - 3, by - 3, 9, 3); B("#262b44", bx - 3, by, 9, 1); B("#5a6988", bx - 3, by - 10, 6, 1)
def make():
    S = {}   # имя -> (картинка, описание, место в игре: точка холста = точка игры)
    for hw in (8, 7, 6, 5):
        for g in (0, 1):
            p = Pen(); can(p, 32, 32, hw, g); S["rk_can%s_%d" % ("_gold" if g else "", hw)] = (p.im, ("a shiny golden tin can with an orange band, sparkling" if g else "an old tin can with a red label band, standing upright"), "центр (32,32) = центр мишени, полуширина %d" % hw)
    for r in (7, 6, 5, 4): p = Pen(); ball(p, 32, 32, r); S["rk_snow_%d" % r] = (p.im, "a round white snowball", "центр (32,32), радиус %d" % r)
    p = Pen(); B = p.B; il = 16; B(K, 29, 20, 7, 7); B("#8be9fd", 30, 20, 5, 6); B(K, 30, 26, 5, 7); B("#8be9fd", 31, 26, 3, 6); B(K, 31, 32, 3, 5); B("#ffffff", 32, 32, 1, 4); B("#ffffff", 30, 20, 1, 5)
    S["rk_icicle"] = (p.im, "a long pale-blue icicle hanging down, pointed at the bottom, with a white glint", "верх сосульки (32,20) = точка (RKICE.x, 45)")
    p = Pen(); boot(p, 30, 40); S["r3_boot"] = (p.im, "a grey felt winter boot (Russian valenok) standing upright on the ice, toe pointing right, used as a goal post", "точка (30,40) = (bx,by) в boot()")
    p = Pen(); B = p.B; B(K, 26, 28, 12, 9); B("#5a6988", 27, 29, 10, 7); B("#8b9bb4", 27, 29, 2, 7); S["rk_bucket"] = (p.im, "a small grey metal bucket lying on the snow upside down", "центр (32,32): упавшее ведро бабы")
    p = Pen(); p.D(K, 32, 32, 7, 6); p.D("#ffffff", 32, 32, 6, 5); p.B("#f77622", 34, 32, 5, 2); S["rk_babahead"] = (p.im, "the fallen head of a snowman lying on the snow: a snowball with two coal eyes and an orange carrot nose pointing right", "центр (32,32): упавшая голова бабы")
    for h in (1, 0): p = Pen(64, 64, 32 - 262, 62 - 102); baba(p, 262, h); S["rk_baba" + ("" if h else "_nohead")] = (p.im, "a snowman of big snowballs with twig arms" + (", coal eyes, a carrot nose and a grey bucket as a hat" if h else "; only the two lower snowballs, the head is knocked off"), "точка (32,62) = (RKBABA.x, 102): низ бабы")
    names = ["rk_win", "rk_win_broken", "rk_win_man_a", "rk_win_man_b", "rk_win_planks"]
    wd = ["a cosy lit window of a wooden house: warm yellow light, cream curtains on both sides, a green plant in a pot on the sill, snow on the ledge", "the same window with a big jagged hole in the broken glass, dark inside, snow on the ledge",
          "the broken window with an angry old neighbour in a grey cap looking out and shaking his fist", "the broken window with the angry old neighbour, fist raised a little lower", "the broken window boarded up with two crossed wooden planks, snow on the ledge"]
    for st in range(5): p = Pen(64, 64, 32 - 34, 32 - 53); window(p, 34 - 13, 53 - 13, st); S[names[st]] = (p.im, wd[st], "центр (32,32) = (RKWIN.x, RKWIN.y)")
    for g in (0, 1):
        p = Pen(64, 64, 32 - 64, 6 - 210); B = p.B; B(K, 62, 240, 4, 30); B("#733e39", 63, 240, 2, 29); B(K, 40, 212, 48, 30); B("#feae34" if g else "#b86f50", 41, 213, 46, 28); B("#f77622" if g else "#733e39", 41, 238, 46, 3); B("#fee761" if g else "#e4a672", 41, 213, 46, 1); B("#ffffff", 40, 210, 20, 2); B("#ffffff", 70, 211, 14, 1)
        S["rk_board" + ("_gold" if g else "")] = (p.im, "an empty %s sign board on a wooden post stuck in the snow, a little snow on top, no text" % ("golden-orange painted" if g else "plain brown wooden plank"), "точка (32,6) = (64,210): дощечка рекорда, цифры пишет игра")
    p = Pen(); B = p.B; gx, gy = 22, 50; B(K, gx + 10, gy - 36, 11, 12); B("#c0cbdc", gx + 11, gy - 35, 9, 10); B(K, gx + 14, gy - 33, 4, 5); B("#8b9bb4", gx + 15, gy - 32, 2, 3)
    B(K, gx - 17, gy - 25, 4, 22); B("#b86f50", gx - 16, gy - 24, 2, 20); B(K, gx - 17, gy - 6, 20, 5); B("#b86f50", gx - 16, gy - 5, 18, 3)
    S["rk_keeper_gear"] = (p.im, "goalie gear floating without a person: on the left a wooden goalie stick with a wide paddle blade lying along the ice, on the upper right a grey leather catching glove", "точка (22,50) = (gx, RKGY): клюшка и ловушка вратаря двора, рисовать поверх фигурки")
    fd = ["a small kid in a green knit hat with a pompom, grey jacket, green scarf and mittens", "a small girl in a pink ushanka hat, blond braids, dark blue jacket, white scarf and mittens", "a small kid in a cyan knit hat with a pompom, black hair, brown jacket, cyan scarf and mittens, grin"]
    for n in range(3):
        for up in (0, 1):
            im = Image.open(ROOT + "/вход/figs/fan%d_%s.png" % (n, "up" if up else "stand")).convert("RGBA"); c = Image.new("RGBA", (64, 64), (0, 0, 0, 0)); c.paste(im, (8, 14))
            S["r3_fan%d_%s" % (n, "up" if up else "stand")] = (c, fd[n] + ", front view, whole body, " + ("both arms raised up cheering, mouth open" if up else "standing and watching") + "; small plain dark dot eyes, no blush", "точка (32,60) = ноги (R3FANX[n], 97)")
    for n, i in S.items(): i[0].save(V + n + ".png")
    # рама ворот и фонарь: холст 160x112
    p = Pen(160, 112, 80 - 160, 104 - 104 + 4); B = p.B; NL, NR, BAR, GY = 92, 228, 52, 104
    B("#131b33", NL, BAR + 4, NR - NL, GY - BAR - 4)
    for i in range(NL + 8, NR, 8): B("#3a4466", i, BAR + 4, 1, GY - BAR - 4)
    for i in range(BAR + 12, GY, 8): B("#3a4466", NL, i, NR - NL, 1)
    B("#9e2835", NL - 4, BAR, 4, GY - BAR); B("#9e2835", NR, BAR, 4, GY - BAR); B("#e43b44", NL - 4, BAR, NR - NL + 8, 4); B("#f6757a", NL - 4, BAR, NR - NL + 8, 1); B("#e8eef8", NL + 40, BAR - 2, 24, 2); B("#e8eef8", NR - 30, BAR - 2, 16, 2)
    p.im.save(V + "rk_goal.png")
    for on in (1, 0):
        p = Pen(160, 112, 80 - 290, 4); B = p.B; B(K, 302, 0, 5, 106); B("#3a4466", 303, 0, 2, 104); B(K, 286, 44, 20, 4); B("#3a4466", 287, 45, 18, 2); B(K, 282, 47, 12, 7); B("#fee761" if on else "#5a6988", 283, 49, 10, 4)
        if on: B("#ffffff", 285, 50, 6, 2)
        p.im.save(V + "rk_lamp_%s.png" % ("on" if on else "off"))
    json.dump({n: i[1:] for n, i in S.items()}, open(V + "items.json", "w"), ensure_ascii=False, indent=1); return S
PIX = "Polished chunky retro pixel art for a mobile game, crisp pixels, flat colours with one shade and one highlight, 1 pixel dark navy outline #181425 around every object, no dithering, no text, no ground shadow. Transparent background. "
A = ["rk_can_8", "rk_can_7", "rk_can_6", "rk_can_5", "rk_can_gold_8", "rk_can_gold_7", "rk_can_gold_6", "rk_can_gold_5", "rk_snow_7", "rk_snow_6", "rk_snow_5", "rk_snow_4", "rk_icicle", "r3_boot", "rk_bucket", "rk_babahead"]
Bn = ["rk_baba", "rk_baba_nohead", "rk_win", "rk_win_broken", "rk_win_man_a", "rk_win_man_b", "rk_win_planks", "rk_board", "rk_board_gold", "rk_keeper_gear"]
Fn = ["r3_fan0_stand", "r3_fan0_up", "r3_fan1_stand", "r3_fan1_up", "r3_fan2_stand", "r3_fan2_up"]
if __name__ == "__main__":
    S = make()
    J = []
    for a in sys.argv[2:]:
        k, sfx = (a.split(":") + [""])[:2]
        if k in ("A", "B", "F"):
            names = {"A": A, "B": Bn, "F": Fn}[k]
            d = "Redraw every small winter courtyard object as polished pixel art in one consistent style, keeping in every image the same object, the same size and the same position on the canvas as in the source. " + PIX + " ".join("Image %d: %s." % (i + 1, S[n][1]) for i, n in enumerate(names))
            print(k, len(d)); json.dump(names, open(V + "pachka_%s.json" % k, "w"))
            J.append((edit, "items/%s%s" % (k, sfx), [S[n][0] for n in names], d, 64, 64, None, None, True))
        if k == "C":
            d = ("Redraw both objects as polished pixel art keeping the same size and the same position on the canvas. Image 1: an old street hockey goal seen from the front: red metal posts and crossbar, slightly worn, a dark net with a visible mesh behind, two patches of snow on the crossbar. "
                 "Image 2: a tall dark metal street lamp post with an arm to the left and a glowing warm yellow lamp hanging from it. " + PIX)
            J.append((edit, "items/C" + sfx, [V + "rk_goal.png", V + "rk_lamp_on.png"], d, 160, 112, None, None, True))
    if sys.argv[1] == "send": par(J, 2); print(balance())
