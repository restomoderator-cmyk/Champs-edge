from obsh import *
from PIL import ImageDraw
exec(open(ROOT + "/скрипты/ik1.py").read().split("ref = collage")[0].split("from obsh import *")[1])   # padim, obj
def sk(size, fn):
    c = Image.new("RGBA", (size, size), (0, 0, 0, 0)); fn(ImageDraw.Draw(c)); return c
def slot(d, inner=None): d.rounded_rectangle([4, 4, 27, 27], 3, fill="#262b44", outline="#181425", width=1); d.rounded_rectangle([6, 6, 25, 25], 2, fill="#3a4466"); inner and inner(d)
def medal(col, col2):
    def f(d): d.rectangle([11, 4, 14, 13], fill="#e43b44"); d.rectangle([17, 4, 20, 13], fill="#0099db"); d.ellipse([7, 10, 24, 27], fill=col, outline="#181425"); d.ellipse([11, 14, 20, 23], fill=col2)
    return f
N1 = [("wk_cell", lambda d: slot(d)),
      ("wk_cell_match", lambda d: slot(d, lambda d: (d.ellipse([9, 13, 22, 21], fill="#181425"), d.ellipse([9, 11, 22, 18], fill="#5a6988")))),
      ("wk_cell_life", lambda d: slot(d, lambda d: (d.polygon([(9, 12), (12, 9), (16, 12), (20, 9), (23, 12), (16, 23)], fill="#e43b44")))),
      ("wk_medal_gold", medal("#fee761", "#feae34")), ("wk_medal_silver", medal("#c0cbdc", "#8b9bb4")), ("wk_medal_bronze", medal("#b86f50", "#733e39")),
      ("gest_shot", lambda d: (d.line([(22, 5), (12, 22)], fill="#b86f50", width=2), d.rectangle([5, 21, 13, 24], fill="#181425"), d.ellipse([17, 20, 25, 25], fill="#181425"), d.line([(26, 17), (28, 15)], fill="#fee761"))),
      ("gest_wow", lambda d: (d.polygon([(16, 3), (19, 10), (27, 8), (22, 15), (28, 21), (20, 21), (17, 28), (13, 21), (5, 23), (10, 16), (4, 9), (12, 10)], fill="#fee761", outline="#181425"), d.rectangle([15, 10, 17, 17], fill="#e43b44"), d.rectangle([15, 19, 17, 21], fill="#e43b44"))),
      ("gest_again", lambda d: (d.arc([6, 6, 25, 25], 200, 340, fill="#2ce8f5", width=3), d.arc([6, 6, 25, 25], 20, 160, fill="#2ce8f5", width=3), d.polygon([(23, 8), (28, 12), (22, 14)], fill="#2ce8f5"), d.polygon([(8, 23), (3, 19), (9, 17)], fill="#2ce8f5"))),
      ("gest_breathe", lambda d: (d.ellipse([5, 10, 17, 22], fill="#ffffff"), d.ellipse([12, 7, 24, 19], fill="#ffffff"), d.ellipse([16, 13, 27, 24], fill="#dfe9f5"), d.line([(8, 26), (22, 26)], fill="#2ce8f5", width=2))),
      ("gest_thanks", lambda d: (d.rectangle([5, 12, 14, 22], fill="#e43b44"), d.rectangle([17, 12, 26, 22], fill="#0099db"), d.rectangle([13, 14, 18, 19], fill="#fee761"), d.rectangle([5, 22, 14, 25], fill="#ffffff"), d.rectangle([17, 22, 26, 25], fill="#ffffff"))),
      ("day_calendar", lambda d: (d.rectangle([5, 6, 26, 27], fill="#ffffff", outline="#181425"), d.rectangle([5, 6, 26, 11], fill="#e43b44", outline="#181425"), d.rectangle([9, 3, 11, 8], fill="#181425"), d.rectangle([20, 3, 22, 8], fill="#181425"))),
      ("day_star", lambda d: (d.polygon([(16, 3), (19, 12), (28, 12), (21, 18), (24, 27), (16, 21), (8, 27), (11, 18), (4, 12), (13, 12)], fill="#fee761", outline="#181425"))),
      ("day_legend", lambda d: (d.arc([4, 5, 27, 28], 100, 260, fill="#3e8948", width=3), d.arc([4, 5, 27, 28], 280, 80, fill="#3e8948", width=3), d.polygon([(16, 9), (18, 14), (23, 14), (19, 17), (21, 22), (16, 19), (11, 22), (13, 17), (9, 14), (14, 14)], fill="#fee761"))),
      ("it_stick", lambda d: (d.line([(24, 4), (11, 24)], fill="#e4a672", width=2), d.rectangle([4, 23, 12, 26], fill="#181425"), d.rectangle([23, 3, 25, 7], fill="#181425")))]
i1 = []
for n, f in N1: c = sk(32, f); c.save(V + "pad_" + n + ".png"); i1.append(c)
ref = Image.open(V + "_obrazec_znachki.png")
HEAD = "Redraw every rough small sketch as a finished pixel art icon in exactly the style of the reference image (puck, lock, star, gear, medal, bench, dog): same thick dark outline, same shading. Keep in every image about the same size and position, centred. Bold, readable at tiny size. "
D1 = HEAD + ("1: an empty square slot of a weekly tracker: dark blue-grey inset cell, nothing inside. 2: the same square cell with a black hockey puck inside. 3: the same square cell with a red heart inside. "
 "4, 5, 6: a round medal on a red and blue ribbon: 4 gold, 5 silver, 6 bronze, each with a small star embossed. 7: gesture 'good shot': a hockey stick hitting a black puck with a small yellow impact spark. "
 "8: gesture 'wow': a yellow comic starburst with a red exclamation mark. 9: gesture 'once more': two cyan circular arrows chasing each other. 10: gesture 'breathe out': a white puff of breath cloud with cyan wind lines. "
 "11: gesture 'thanks for the game': a red hockey glove and a blue hockey glove bumping fists with a yellow spark. 12: a tear-off wall calendar: red top strip with two rings, blank white page, no digits. "
 "13: a big golden five-pointed star. 14: a golden star inside a green laurel wreath. 15: a wooden hockey stick with black tape on the blade and the knob, diagonal. ") + PIX
# правки слабых значков первой пачки
i3 = [padim(obj("thermos"), 32, 4), padim(obj("r3_next"), 32, 4)] + [padim(Image.open(V + "gift_" + n + ".png").convert("RGBA").resize((24, 24), Image.NEAREST), 32, 4) for n in ("gloves", "laces")]
D3 = HEAD + ("1: a green thermos flask with a silver screw cup on top and white steam curls rising, dark green bands. 2: a tiny street hockey goal: two wooden hockey sticks stuck upright in white snow with a yellow rope crossbar between them, and a black puck lying on the snow in front. "
 "3: one pair of big yellow hockey gloves with black cuffs, fingers up, chunky padded fingers. 4: a pair of white skate laces coiled in a neat bundle with a bow and orange plastic tips. ") + PIX
# крупные: знаки лиг, кубок, афиша, баул, судья, блины, дворник с лопатой
def shield(col, col2, inner):
    def f(d): d.polygon([(14, 12), (50, 12), (50, 36), (32, 54), (14, 36)], fill=col, outline="#181425"); d.polygon([(18, 16), (46, 16), (46, 34), (32, 48), (18, 34)], fill=col2); inner(d)
    return f
def kub(d): d.rectangle([20, 12, 44, 34], fill="#fee761", outline="#181425"); d.rectangle([13, 15, 19, 27], outline="#fee761", width=2); d.rectangle([45, 15, 51, 27], outline="#fee761", width=2); d.rectangle([28, 34, 36, 44], fill="#feae34"); d.rectangle([20, 44, 44, 52], fill="#c0cbdc", outline="#181425"); d.rectangle([23, 15, 26, 26], fill="#ffffff")
def poster(d): d.rectangle([14, 8, 50, 56], fill="#fffbe0", outline="#181425"); d.rectangle([17, 11, 47, 20], fill="#e43b44"); d.ellipse([20, 26, 30, 38], fill="#0099db"); d.ellipse([34, 26, 44, 38], fill="#e43b44"); d.rectangle([20, 44, 44, 46], fill="#5a6988"); d.rectangle([24, 49, 40, 51], fill="#5a6988")
def baul(d): d.rounded_rectangle([8, 28, 56, 52], 5, fill="#124e89", outline="#181425"); d.rectangle([8, 36, 56, 39], fill="#fee761"); d.arc([22, 16, 42, 36], 180, 360, fill="#181425", width=2); d.line([(44, 30), (58, 8)], fill="#b86f50", width=2)
N2 = [("lg_city", shield("#5a6988", "#8b9bb4", lambda d: (d.rectangle([22, 24, 28, 36], fill="#262b44"), d.rectangle([29, 20, 35, 36], fill="#262b44"), d.rectangle([36, 26, 42, 36], fill="#262b44")))),
      ("lg_region", shield("#265c42", "#3e8948", lambda d: (d.polygon([(26, 36), (32, 20), (38, 36)], fill="#ffffff"), d.polygon([(20, 38), (25, 28), (30, 38)], fill="#dfe9f5")))),
      ("lg_top", shield("#a22633", "#e43b44", lambda d: d.polygon([(32, 18), (35, 27), (44, 27), (37, 32), (40, 41), (32, 36), (24, 41), (27, 32), (20, 27), (29, 27)], fill="#fee761"))),
      ("lg_cup", shield("#68386c", "#b55088", lambda d: (d.rectangle([25, 20, 39, 32], fill="#fee761"), d.rectangle([30, 32, 34, 38], fill="#feae34"), d.rectangle([26, 38, 38, 41], fill="#fee761")))),
      ("cup", kub), ("it_poster", poster), ("it_baul", baul)]
i2 = []
for n, f in N2: c = sk(64, f); c.save(V + "pad_" + n + ".png"); i2.append(c)
for n in ("neighbor_a", "neighbor_c", "blini", "janitor_a", "janitor_b", "janitor_c"): i2.append(pad(n, 64)[0])
ref2 = collage([YK + "yk_val_a.png", YK + "yk_push_c.png", YK + "sl_snowman.png", UI + "puck_big.png", UI + "ui_star.png", YK + "sl_badge_coins30.png", UI + "ic_lock.png"], 232, 64); ref2.save(V + "_obrazec_smes.png")
D2 = ("Redraw every rough sketch as finished pixel art in exactly the style of the reference image (courtyard kids, snowman, puck, star, medal, lock): same dark outline, same shading. Keep in every image the same size and position. "
 "Images 1-4: hockey league emblems, heraldic shields with a metal rim, no letters. 1 city league: steel grey-blue shield with a dark city skyline of three houses and two crossed hockey sticks. 2 regional league: green shield with white snowy fir trees and a puck. 3 top league: red shield with a big gold star and gold rim. 4 cup: purple shield with a golden trophy cup and gold laurel. "
 "5: a big shiny golden trophy cup with two handles, white glint, on a silver base. 6: a paper hockey match poster pinned on a wall: red header band, two round team badges facing each other (blue and red), grey lines instead of text, no letters. 7: a big dark blue hockey equipment bag with a yellow stripe and handles, a hockey stick lying across it. "
 "8-9: the same ice hockey referee: black and white vertical striped shirt with orange armbands, black trousers, black helmet, skates; 8 stands with arms down, 9 raises one arm and blows a whistle. "
 "10: a pancake stall: wooden table with a red and white cloth, a tall stack of golden pancakes on a plate, a brass samovar. "
 "11-13: the same yard janitor, older man with grey hair in a brown fur ushanka, grey-blue coat, orange safety vest with two stripes, holding a wide flat snow shovel with a rectangular steel blade (not a broom, not a mop) pushing a little heap of white snow; 11 stands, 12 mid-step, 13 talks with one arm raised. " + PIX)
print(len(D1), len(D3), len(D2))
par([(edit, "ik/n1_a", i1, D1, 32, 32, ref, None, True), (edit, "ik/n3_a", i3, D3, 32, 32, ref, None, True), (edit, "ik/n2_a", i2, D2, 64, 64, ref2, None, True)], 3)
