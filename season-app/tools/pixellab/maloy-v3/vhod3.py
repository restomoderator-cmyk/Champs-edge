#!/usr/bin/env python3
"""Опорные входы «Малой v3». Анфас = игровое лицо fc_hero_norm точка в точку (только брови перекрашены в #6E4A34).
3/4 и профиль: ГРУБАЯ РУЧНАЯ ЗАГОТОВКА поворота из тех же игровых точек (та же шапка волос, щёки, ступенчатый подбородок,
глаза-полоски, толстые брови); PixelLab её только чистит.  python3 vhod3.py <season-app/assets>"""
import sys, os
from PIL import Image
from obsh import *
A = sys.argv[1] if len(sys.argv) > 1 else "/home/user/Champs-edge/season-app/assets"
V = ROOT + "/вход/"
def game_face(name):
    f = Image.open(f"{A}/{name}.png").convert("RGBA"); px = f.load()
    for y in range(f.height):
        for x in range(f.width):
            p = px[x, y]
            if p[3] < 128: px[x, y] = (0, 0, 0, 0)          # в игровом файле слева есть почти прозрачные точки-мусор
            elif p[:3] == SHADE and 8 <= y <= 14 and 10 <= x <= 29: px[x, y] = BROW + (255,)   # брови: решение владельца
    return f
PLECHI = [  # шея и плечи в бирюзовой форме, строки 28..39 кадра 40x40
 "...............CCCCCCCCCC...............",
 "...............DDDDDDDDDD...............",
 "....HHHHHHIIIIIHHHHHHHHHHIIIIIHHHHHH....",
 "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJHHHHH",
 "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJHHHHH",
 "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJJHH",
 "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJJJH",
 "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJJJH",
 "HHHHHHHHIHHHHHHHHHHHHHHHHHHHHHHIHHHHHHJH",
 "HHHHHHHHIHHHHHHFFFFFFFFFFHHHHHHIHHHHHHJH",
 "HHHHHHHHIHHHHHHFKKKKKKKKFHHHHHHIHHHHHHJH",
 "HHHHHHHHIHHHHHHFKKKKKKKKFHHHHHHIHHHHHHJH"]
G34 = [
 ".............AAAAAAAAAAAAAA.............",
 "..........AAAABBBBBBBBBAAAAAA...........",
 ".........AABBBBBBBBBBBBBBBBBAA..........",
 "........AABBBBBBBBBBBBBBBBBBBAAA........",
 "........ABBBBBBBBBBBBBBBBBBBBBAA........",
 ".......ABBBBBBBBBBBBBAAABBBBBBAAA.......",
 ".......ABBBBBBBBBBBBBAAAAAAAAAABA.......",
 ".......ABBBBBBBBBBBBBBBBBBBBBBABA.......",
 ".......ABBBBCCCCCCCCCCCCCCCCCCCBA.......",
 ".......ABBBBCCCCCCCCCCCCCCCCCCCBA.......",
 ".......ABBBBCCCCCCCCCCCCCCCCCCCBA.......",
 ".......ABBBBCCCCCCCCCCCCCCCCCCCBA.......",
 ".......ABBBBCCCCCCCCCCCCCCCCCCCBA.......",
 ".......ABBBCCCWWWWWWWCCWWWWWWCCA........",
 ".......ABBBCCCCCCCCCCCCCCCCCCCCA........",
 ".......ABBCDCCCCEEEFCCCCCEEFCCCC........",
 ".......ABBCDCCCEEEEECCCCEEEECCCC........",
 ".......ABCCDCCCCCCCCCCCCCCCCCCCC........",
 ".......ABCCDCCCCCCCCCCCCCCCCCCCC........",
 "........BCCDCCCCCCCCCCDDCCCCCCCC........",
 "........BDDCCCCCCCCCCDDDDCCCCCCC........",
 "........CCCCCCCCCCCCCCCCCCCCCCCC........",
 ".........CCCCCCCCCCDDDDDDCCCCCCC........",
 "..........CCCCCCCCCCCCCCCCCCCCC.........",
 "...........CCCCCCCCCCCCCCCCCCCC.........",
 "............CCCCCCCCCCCCCCCCCC..........",
 "...............CCCCCCCCCC...............",
 "...............CCCCCCCCCC..............."]
GPR = [
 ".............AAAAAAAAAAAAAA.............",
 "..........AAAABBBBBBBBBAAAAAA...........",
 ".........AABBBBBBBBBBBBBBBBBAA..........",
 "........AABBBBBBBBBBBBBBBBBBBAAA........",
 "........ABBBBBBBBBBBBBBBBBBBBBAA........",
 ".......ABBBBBBBBBBBBBBBAAABBBBAAA.......",
 ".......ABBBBBBBBBBBBBBBAAAAAAAAAA.......",
 ".......ABBBBBBBBBBBBBBBBBBBBBBBAA.......",
 ".......ABBBBBBBBBBBCCCCCCCCCCCCA........",
 ".......ABBBBBBBBBBBCCCCCCCCCCCC.........",
 ".......ABBBBBBBBBBCCCCCCCCCCCCC.........",
 ".......ABBBBBBBBBBCCCCCCCCCCCCC.........",
 ".......ABBBBBBBBBBCCCCCCCCCCCCC.........",
 ".......ABBBBBBBBBBCCCCCWWWWWWWC.........",
 ".......ABBBBBBBBBBBCCCCCCCCCCCC.........",
 ".......ABBBBBBBDCCBCCCCCCEEEFCC.........",
 ".......ABBBBBBDCCCDCCCCCEEEEECC.........",
 ".......ABBBBBBDCDCDCCCCCCCCCCCC.........",
 "........ABBBBBDCDCDCCCCCCCCCCCCC........",
 "........ABBBBBDCCCDCCCCCCCCCCCCCC.......",
 ".........ABBBBBDDDCCCCCCCCCCCCDDD.......",
 ".........ABBBBCCCCCCCCCCCCCCCCC.........",
 "..........ABBCCCCCCCCCCCCDDDDDC.........",
 "...........CCCCCCCCCCCCCCCCCCC..........",
 "............CCCCCCCCCCCCCCCCCC..........",
 ".............CCCCCCCCCCCCCCCC...........",
 ".............CCCCCCCCCC.................",
 ".............CCCCCCCCCC................."]
PLECHI_PR = [
 ".............CCCCCCCCCC.................",
 ".............DDDDDDDDDD.................",
 "...........HHHHHHHHHHHHI................",
 "..........HHHHHHHHHHHHHHH...............",
 ".........HHHHHHHHHHHHHHHHH..............",
 "........HHHHHHHHHHHHHHHHHHH.............",
 "........HHHHHHHHHHHHHHHHHHHH............",
 ".......HHHHHHHHHHHHHHHHHHHHH............",
 ".......HHHHHHHHHHHHHIHHHHHHHH...........",
 ".......HHHHHHHHHHHHHIHHHHFFFF...........",
 ".......HHHHHHHHHHHHHIHHHHFKKK...........",
 ".......HHHHHHHHHHHHHIHHHHFKKK..........."]
def frame(face, plechi=PLECHI):
    c = Image.new("RGBA", (40, 40)); c.alpha_composite(grid(plechi), (0, 28)); c.alpha_composite(face, (0, 0)); return c
if __name__ == "__main__":
    os.makedirs(V, exist_ok=True)
    for e in ("norm", "joy", "sad", "smirk", "stern", "wow"):
        for s in "co":
            fr = frame(game_face(f"fc_hero_{e}_{s}")); fr.save(f"{V}igra_anfas_{e}_{s}_1x.png")
            if e == "norm" and s == "c": x2(fr).save(V + "anfas_opora_2x_80x80.png")
    for n, g, pl in (("34", G34, PLECHI), ("profil", GPR, PLECHI_PR)):
        fr = frame(grid(g), pl); fr.save(f"{V}{n}_zagotovka_1x.png"); x2(fr).save(f"{V}{n}_zagotovka_2x_80x80.png")
