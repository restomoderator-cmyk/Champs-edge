#!/usr/bin/env python3
"""Малой v4: сборка кадров.
Анфас   = игровое лицо fc_hero_norm_c точка в точку (брови #6E4A34, уши чуть выступают), шея игровая (2 строки).
3/4     = ответ встроенного поворота PixelLab (generate-8-rotations-v3, юго-восток, зерно 22), сведённый к точке игры, с правками кодом.
Профиль = сетка по образцу ответов PixelLab (восток, зёрна 33 и 66): лоб, короткий нос, губы, подбородок, ухо посередине головы.
Эмоции  = кодом, словарь взят из игровых лиц (fc_hero_joy/sad/smirk/stern/wow): глаза остаются полосками, брови цельные.
Шлем    = слой кодом: полоса поперёк, чёлка из-под козырька, ухо в вырезе, тонкий серый ремешок.
    python3 maloy4.py            -> кадры 1x, кадры 2x"""
import os, sys
from PIL import Image
from obsh import *
from vhod4a import game_face, PLECHI
for k, v in dict(M="8A6247", R="E43B44", P="E5A790", Q="8FD3FF").items(): RGB[k] = hx(v)
V = ROOT + "/вход/"; OTV = ROOT + "/ответы/"
def rows(spec, w=40):
    """spec: {строка: [(x0, x1, буква), ...]} -> картинка; поздние отрезки перекрывают ранние."""
    im = Image.new("RGBA", (w, 40)); px = im.load()
    for y, segs in spec.items():
        for x0, x1, ch in segs:
            for x in range(x0, x1 + 1): px[x, y] = (0, 0, 0, 0) if ch == "." else RGB[ch] + (255,)
    return im
def put(im, pts):
    px = im.load()
    for x, y, ch in pts: px[x, y] = (0, 0, 0, 0) if ch == "." else RGB[ch] + (255,)
    return im
# ---------- опорные кадры ----------
def base_anfas():
    c = Image.new("RGBA", (40, 40)); c.alpha_composite(grid(PLECHI), (0, 28)); c.alpha_composite(game_face("fc_hero_norm_c"), (0, 0))
    # п.14: уши. В игре ухо = столбик кожи с тенью; делаем маленькое ухо, выступающее на точку: край кожа, внутри тень
    pts = []
    for xo, xi, xf in ((6, 7, 8), (33, 32, 31)):
        pts += [(xo, y, "C") for y in (16, 17, 18)] + [(xi, 15, "C"), (xi, 19, "C")] + [(xi, y, "D") for y in (16, 17, 18)] + [(xf, y, "C") for y in range(15, 20)]
    return put(c, pts)
def base_34():
    r = snap(half(Image.open(OTV + "k2_rot3_pole_s22_01.png")), thr=40).crop((8, 8, 48, 48)); px = r.load()
    for y in range(40):                      # цвета вне палитры игры (переходные) -> кожа/тень
        for x in range(40):
            if px[x, y][3] and px[x, y][:3] not in PAL: px[x, y] = SKIN + (255,)
    pts = [(x, 13, "C") for x in range(14, 32)] + [(x, 15, "C") for x in range(20, 32)] + [(x, 16, "C") for x in range(20, 32)]
    pts += [(x, 13, "W") for x in range(19, 26)] + [(x, 13, "W") for x in range(28, 32)]          # ближняя бровь 7, дальняя 4
    pts += [(22, 15, "E"), (23, 15, "E"), (24, 15, "E"), (25, 15, "F")] + [(x, 16, "E") for x in range(21, 26)]   # ближний глаз 5x2 как в игре
    pts += [(29, 15, "E"), (30, 15, "F")] + [(x, 16, "E") for x in range(28, 31)]                # дальний глаз уже: 3
    pts += [(32, y, "D") for y in (15, 16, 17)]                                                   # край дальней щеки
    pts += [(x, 22, "C") for x in range(22, 31)] + [(x, 22, "D") for x in range(24, 29)]        # рот 5, смещён к дальнему краю
    pts += [(13, 17, "C"), (13, 18, "C"), (13, 19, "C"), (12, 16, "C")]                            # ухо у края лица, без пряди между ухом и щекой
    pts += [(x, y, "C") for x in (17, 18) for y in (26, 27)]                                      # тень на шее уже
    return put(r, pts)
def base_profil():
    S = {0: [(13, 26, "A")], 1: [(10, 28, "A"), (13, 24, "B")], 2: [(9, 29, "A"), (11, 27, "B")], 3: [(8, 30, "A"), (10, 28, "B")],
         4: [(8, 30, "A"), (9, 29, "B")], 5: [(7, 31, "A"), (8, 29, "B"), (23, 25, "A")], 6: [(7, 31, "A"), (8, 22, "B")], 7: [(7, 31, "A"), (8, 30, "B")],
         8: [(7, 7, "A"), (8, 19, "B"), (20, 29, "C")], 9: [(7, 7, "A"), (8, 18, "B"), (19, 30, "C")], 10: [(7, 7, "A"), (8, 17, "B"), (18, 30, "C")],
         11: [(7, 7, "A"), (8, 17, "B"), (18, 30, "C")], 12: [(7, 7, "A"), (8, 16, "B"), (17, 30, "C")],
         13: [(7, 7, "A"), (8, 16, "B"), (17, 30, "C"), (24, 29, "W")], 14: [(7, 7, "A"), (8, 16, "B"), (17, 29, "C")],
         15: [(7, 7, "A"), (8, 15, "B"), (16, 19, "C"), (20, 20, "D"), (21, 29, "C"), (26, 27, "E"), (28, 28, "F")],
         16: [(7, 7, "A"), (8, 15, "B"), (16, 16, "C"), (17, 18, "D"), (19, 19, "C"), (20, 20, "D"), (21, 29, "C"), (25, 28, "E")],
         17: [(7, 7, "A"), (8, 15, "B"), (16, 16, "C"), (17, 17, "D"), (18, 19, "C"), (20, 20, "D"), (21, 30, "C")],
         18: [(8, 8, "A"), (9, 15, "B"), (16, 17, "C"), (18, 18, "D"), (19, 19, "C"), (20, 20, "D"), (21, 31, "C")],
         19: [(8, 8, "A"), (9, 16, "B"), (17, 32, "C")],
         20: [(9, 9, "A"), (10, 14, "B"), (15, 29, "C"), (30, 31, "D")],
         21: [(10, 13, "B"), (14, 30, "C")], 22: [(14, 31, "C"), (27, 31, "D")],
         23: [(14, 29, "C")], 24: [(14, 30, "C")], 25: [(15, 29, "C")],
         26: [(14, 16, "C"), (17, 26, "D")], 27: [(14, 23, "C")],
         28: [(12, 25, "H"), (14, 23, "I")], 29: [(10, 27, "H")], 30: [(9, 28, "H"), (21, 24, "J")], 31: [(8, 29, "H"), (22, 26, "J")]}
    for y in range(32, 40): S[y] = [(8, 29, "H")] + ([(14, 14, "I"), (24, 24, "I")] if y >= 33 else [])
    return rows(S)
BASE = {"anfas": base_anfas, "34": base_34, "profil": base_profil}
# ---------- черты лица ----------
# глаза: (x0, ширина); брови: (x0, ширина, сторона носа); рот: середина; у профиля рот прижат к переднему краю лица
CFG = {"anfas": dict(eyes=[(13, 5), (22, 5)], brows=[(12, 7, "R"), (21, 7, "L")], mouth=("c", 20), blush=[(11, 15), (24, 28)], tear=15, sweat=10),
       "34": dict(eyes=[(21, 5), (28, 3)], brows=[(19, 7, "R"), (28, 4, "L")], mouth=("c", 27), blush=[(16, 20), (29, 31)], tear=22, sweat=16),
       "profil": dict(eyes=[(25, 4)], brows=[(24, 6, "R")], mouth=("r", 30), blush=[(21, 25)], tear=26, sweat=22)}
BROW = {"norm": [(0,)] * 7, "up1": [(-1,)] * 7, "up2": [(-2,)] * 7, "low": [(1,)] * 7,
        "sad": [(0,), (0,), (0,), (0,), (0, -1), (-1,), (-1,)],
        "sad2": [(0,), (0,), (0, -1), (-1,), (-1, -2), (-2,), (-2,)],
        "strah": [(-1,), (-1,), (-1,), (-1, -2), (-2,), (-2, -3), (-3,)],
        "angry": [(-1,), (-1,), (-1, 0), (0,), (0, 1), (1,), (1,)],
        "firm": [(0,), (0,), (0,), (0,), (0, 1), (1,), (1,)],
        "tired": [(1,), (1,), (1, 0), (0,), (0,), (0,), (0,)],
        "pout": [(0,), (0,), (0,), (0, 1), (1,), (1,), (1,)]}
def eye(kind, x0, w, nose="R"):
    """Глаз-полоска. Возвращает точки (x, y, буква). Обычный: сверху тёмное и блик справа, снизу тёмная полоска во всю ширину."""
    full = lambda y, ch="E": [(x, y, ch) for x in range(x0, x0 + w)]
    top = lambda y: [(x, y, "E") for x in range(x0 + 1, x0 + w - 1)]
    if kind == "norm": return top(15) + [(x0 + w - 1, 15, "F")] + full(16)
    if kind == "closed": return full(16)
    if kind == "happy": return top(15) + [(x0, 16, "E"), (x0 + w - 1, 16, "E")] if w > 3 else [(x0 + 1, 15, "E"), (x0, 16, "E"), (x0 + 2, 16, "E")]
    if kind == "tall": return full(15)[:-1] + [(x0 + w - 1, 15, "F")] + full(16)                        # та же полоска, верхняя строка во всю ширину
    if kind == "tall2": return full(15)[:-2] + [(x0 + w - 2, 15, "F"), (x0 + w - 1, 15, "F")] + full(16)   # восторг: два блика
    if kind == "half": return full(15, "D") + full(16)                                                  # веко
    if kind == "down": return full(16, "D") + full(17)
    if kind == "oy":
        a = [(x, 15, "E") for x in range(x0, x0 + (w + 1) // 2)] + [(x, 16, "E") for x in range(x0 + w // 2, x0 + w)]
        return a if nose == "R" else [(2 * x0 + w - 1 - x, y, c) for x, y, c in a]
    raise KeyError(kind)
def brow(kind, x0, w, nose, y0=13, ymin=8):
    sh = BROW[kind]; pts = []
    for t in range(w):
        i = t + (7 - w)                               # короткая бровь = внутренняя часть длинной
        x = x0 + t if nose == "R" else x0 + w - 1 - t
        for dy in sh[i]: pts.append((x, max(ymin, y0 + dy), "W"))
    return pts
MOUTH = {  # (сдвиг первой строки от строки рта 22, строки узора)
 "norm": (0, ["DDDDDD"]), "ulybka": (0, ["D        D", " DDDDDDDD "]),
 "radost": (-1, ["D        D", " DDDDDDDD ", " DDFFFFDD ", "  DDDDDD  "]),
 "smeh": (-1, ["D        D", " DFFFFFFD ", " DEEEEEED ", " DEERREED ", "  DDDDDD  "]),
 "o": (0, [" DDDD ", "DEEEED", "DERRED", " DDDD "]),
 "oskal": (-1, [" DDDDDD ", "DFGFFGFD", "DFGFFGFD", "DDDDDDDD"]),
 "volna": (0, ["  DD  ", "DD  DD"]), "grust": (0, [" DDDD ", "D    D"]), "mal": (0, ["DDDD"]),
 "guby": (0, ["  DD  ", " DDDD ", "D    D"]), "zuby": (-1, ["DDDDDDDD", "DFGFFGFD", "DDDDDDDD"]),
 "tverd": (-1, ["      D", "DDDDDD "]), "szhat": (0, ["DDDDDD", "MMMMMM"]), "uhm": (-1, ["       DD", "DDDDDDDD "]),
 "vyalo": (0, ["DDDD", "DMMD", " DD "]), "vostorg": (-1, ["D        D", " DFFFFFFD ", " DEERREED ", "  DDDDDD  "]),
 "oy": (-1, [" DDDDDD", "DFGFGFD", "DDDDDD "])}
#        брови (ближняя, дальняя)   глаза     рот       добавки
EMO = {"norm": ("norm", "norm", "norm", "norm", ()), "morg": ("norm", "norm", "closed", "norm", ()),
       "radost": ("up1", "up1", "norm", "radost", ()), "smeh": ("up1", "up1", "happy", "smeh", ()),
       "udivlenie": ("up2", "up2", "tall", "o", ()), "trevoga": ("sad", "sad", "norm", "volna", ()),
       "strah": ("strah", "strah", "tall", "oskal", ()), "podvel": ("sad2", "sad2", "half", "grust", ("tear",)),
       "styd": ("sad", "sad", "down", "mal", ("blush",)), "obida": ("pout", "pout", "norm", "guby", ("blush",)),
       "zlost": ("angry", "angry", "norm", "zuby", ()), "reshimost": ("firm", "firm", "norm", "tverd", ()),
       "sobran": ("low", "low", "norm", "szhat", ()), "hitrost": ("up2", "low", "norm", "uhm", ()),
       "ustalost": ("tired", "tired", "half", "vyalo", ("sweat",)), "vostorg": ("up2", "up2", "tall2", "vostorg", ()),
       "vniz": ("norm", "norm", "down", "norm", ()), "oy": ("angry", "angry", "oy", "oy", ()), "ulybka": ("norm", "norm", "norm", "ulybka", ())}
FACE = None
def frame(view, emo, helmet=False):
    b = BASE[view]().copy(); px = b.load(); cfg = CFG[view]; bn, bf, ek, mk, extra = EMO[emo]
    face = lambda x, y: 0 <= x < 40 and px[x, y][3] and px[x, y][:3] in (SKIN, SHADE, BROW_C, DARK, WHITE)
    xs = [x for x in range(40) if px[x, 22][3] and px[x, 22][:3] in (SKIN, SHADE)]; fl, fr = min(xs), max(xs)
    # стереть опорные брови, глаза, рот
    for y in range(9, 26):
        for x in range(fl + 1, 34):
            c = px[x, y][:3]
            if not px[x, y][3]: continue
            if c in (BROW_C, DARK, WHITE) or (c == SHADE and y >= 21 and view != "profil") or (c == SHADE and y == 22 and x < 32): px[x, y] = SKIN + (255,)
    pts = []
    for i, (x0, w, nose) in enumerate(cfg["brows"]):
        kind = bn if i == 0 else bf
        if view == "anfas" and emo == "hitrost": kind = bf if i == 0 else bn       # в анфас поднята правая на экране бровь
        pts += brow(kind, x0, w, nose, ymin=11 if helmet else 8)
    for i, (x0, w) in enumerate(cfg["eyes"]): pts += eye(ek, x0, w, cfg["brows"][i][2])
    dy, pat = MOUTH[mk]; mode, mx = cfg["mouth"]
    if mode == "r": pat = [p[:(len(p) + 1) // 2 + (1 if len(pat) > 1 else 0)] for p in pat]      # профиль: ближняя половина рта
    for j, p in enumerate(pat):
        x0 = mx - len(p) // 2 if mode == "c" else None
        y = 22 + dy + j
        if mode == "r":
            fx = max(x for x in range(40) if px[x, y][3] and px[x, y][:3] in (SKIN, SHADE)); x0 = fx - len(p) + 1
        for i, ch in enumerate(p):
            if ch != " ": pts.append((x0 + i, y, ch))
    if "blush" in extra:                              # п.11: мягкая штриховка, а не наклейка
        for a, c in cfg["blush"]:
            pts += [(x, 18, "P") for x in range(a, c + 1)] + [(x, 19, "P") for x in range(a + (c - a > 2), c + 1 - (c - a > 2))]
    if "tear" in extra:                               # п.12: дорожка от глаза по щеке, внизу капля
        xe = cfg["tear"]; pts += [(xe, y, "Q") for y in range(17, 22)] + [(xe + 1, 20, "Q"), (xe + 1, 21, "Q")]
    if "sweat" in extra and not helmet:
        xe = cfg["sweat"]; pts += [(xe, y, "Q") for y in range(8, 12)] + [(xe + 1, 10, "Q"), (xe + 1, 11, "Q")]
    for x, y, ch in pts:
        if face(x, y): px[x, y] = RGB[ch] + (255,)
    return shlem(b, view) if helmet else b
BROW_C = RGB["W"]
# ---------- шлем ----------
def shlem_sloy(view):
    if view == "anfas":
        S = {0: [(12, 27, "F")], 1: [(9, 30, "F")], 2: [(7, 32, "F")], 3: [(6, 33, "F")], 4: [(5, 34, "T")], 5: [(5, 34, "T")], 6: [(5, 34, "U")],
             7: [(5, 34, "F"), (13, 14, "E"), (25, 26, "E")], 8: [(5, 34, "F"), (13, 14, "E"), (25, 26, "E")],
             9: [(5, 34, "F"), (9, 30, "G")], 10: [(5, 34, "F"), (9, 30, "B"), (19, 21, "A"), (26, 29, "A")]}
        for y in range(11, 15): S[y] = [(5, 7, "F"), (8, 8, "G"), (9, 9, "C"), (30, 30, "C"), (31, 31, "G"), (32, 34, "F")]
        S[15] = [(5, 7, "F"), (8, 8, "G"), (31, 31, "G"), (32, 34, "F")]
        for y in (16, 17, 18): S[y] = [(5, 5, "F"), (34, 34, "F")]
        S[19] = [(5, 7, "F"), (32, 34, "F")]; S[20] = [(6, 7, "F"), (32, 33, "F")]
        L = rows(S)
        return put(L, [(8 + i, 21 + i, "S") for i in range(5)] + [(31 - i, 21 + i, "S") for i in range(5)] + [(x, 26, "S") for x in range(13, 27)])
    if view == "34":
        S = {0: [(12, 28, "F")], 1: [(9, 31, "F")], 2: [(7, 33, "F")], 3: [(6, 34, "F")], 4: [(5, 34, "T")], 5: [(5, 34, "T")], 6: [(5, 34, "U")],
             7: [(5, 34, "F"), (5, 7, "G"), (19, 20, "E"), (28, 29, "E")], 8: [(5, 34, "F"), (5, 7, "G"), (19, 20, "E"), (28, 29, "E")],
             9: [(5, 34, "F"), (5, 7, "G"), (15, 31, "G")], 10: [(5, 34, "F"), (5, 7, "G"), (15, 31, "B"), (22, 24, "A"), (28, 30, "A")]}
        for y in range(11, 15): S[y] = [(5, 13, "F"), (5, 7, "G"), (14, 14, "G"), (15, 15, "C"), (32, 32, "G"), (33, 34, "F")]
        S[15] = [(5, 13, "F"), (5, 7, "G"), (14, 14, "G"), (33, 34, "F")]
        for y in (16, 17, 18, 19): S[y] = [(5 + (y > 17), 9, "F"), (5 + (y > 17), 7, "G")]
        S[16] += [(33, 33, "F")]
        S[20] = [(7, 12, "F"), (7, 8, "G")]; S[21] = [(8, 11, "F")]
        L = rows(S)
        return put(L, [(12 + i, 21 + i, "S") for i in range(5)] + [(x, 26, "S") for x in range(17, 27)] + [(27 + i, 25 - i, "S") for i in range(4)])
    S = {0: [(11, 27, "F")], 1: [(8, 30, "F")], 2: [(6, 31, "F")], 3: [(5, 32, "F")], 4: [(5, 32, "T")], 5: [(5, 32, "T")], 6: [(5, 32, "U")],
         7: [(5, 32, "F"), (5, 8, "G"), (19, 20, "E"), (26, 27, "E")], 8: [(5, 32, "F"), (5, 8, "G"), (19, 20, "E"), (26, 27, "E")],
         9: [(5, 32, "F"), (5, 8, "G"), (19, 32, "G")], 10: [(5, 18, "F"), (5, 8, "G"), (19, 31, "B"), (24, 26, "A")]}
    for y in range(11, 15): S[y] = [(5, 16, "F"), (5, 8, "G"), (17, 17, "G")]
    for y in range(15, 20): S[y] = [(5 + (y > 17), 15, "F"), (5 + (y > 17), 8, "G")]
    S[20] = [(7, 17, "F"), (7, 9, "G")]; S[21] = [(8, 16, "F")]; S[22] = [(10, 14, "F")]
    L = rows(S)
    return put(L, [(17 + i, 21 + i, "S") for i in range(5)] + [(x, 26, "S") for x in range(22, 28)])
def shlem(fr, view):
    """Шлем на голову: волосы вне слоя убираются, лицо остаётся как есть."""
    L = shlem_sloy(view); c = fr.copy(); px = c.load(); lp = L.load()
    for y in range(28):
        for x in range(40):
            if px[x, y][3] and px[x, y][:3] in (HAIR, HAIR2) and not lp[x, y][3]: px[x, y] = (0, 0, 0, 0)
    c.alpha_composite(L); return c
VIEWS = ["anfas", "34", "profil"]
def all_frames():
    res = {}
    for v in VIEWS:
        for e in EMO:
            res[(v, e)] = frame(v, e); res[("shlem" + v, e)] = frame(v, e, True)
    return res
if __name__ == "__main__":
    r = all_frames()
    for (v, e), im in r.items():
        for k, d in ((1, "кадры 1x"), (2, "кадры 2x")):
            os.makedirs(f"{ROOT}/{d}", exist_ok=True); (im if k == 1 else x2(im)).save(f"{ROOT}/{d}/maloy_{v}_{e}.png")
    for v in VIEWS:
        BASE[v]().save(f"{V}opora_{v}_1x.png"); shlem_sloy(v).save(f"{V}shlem_sloy_{v}_1x.png")
    print(len(r), "кадров")
