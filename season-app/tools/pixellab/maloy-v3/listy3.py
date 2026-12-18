#!/usr/bin/env python3
"""Листы сравнения «игра | референс владельца | v2 | v3» по каждому виду и листы эмоций. Всё крупно, без сглаживания.
    python3 listy3.py <метка круга>"""
import sys, os
from PIL import Image
from obsh import *
SA = "/home/user/Champs-edge/season-app/"
K = ROOT + "/кадры 1x/"
EM = ["norm", "morg", "radost", "smeh", "udivlenie", "trevoga", "strah", "podvel", "styd", "obida", "zlost", "reshimost", "sobran", "hitrost", "ustalost", "vostorg", "vniz", "oy", "ulybka"]
RU = dict(norm="спокоен", morg="моргает", radost="радость", smeh="смех", udivlenie="удивление", trevoga="тревога", strah="страх", podvel="подвёл", styd="стыд", obida="обида",
          zlost="злость", reshimost="решимость", sobran="собран", hitrost="хитрость", ustalost="усталость", vostorg="восторг", vniz="вниз", oy="ой", ulybka="улыбка")
VIEWS = [("anfas", "анфас"), ("34", "3/4"), ("profil", "профиль"), ("shlemanfas", "шлем анфас"), ("shlem34", "шлем 3/4"), ("shlemprofil", "шлем профиль")]
def crop(im, h=30): return im.crop((0, 0, im.width, h))
def sravn(tag):
    game = Image.open(SA + "assets/fc_hero_norm_o.png").convert("RGBA"); gamec = Image.open(SA + "assets/fc_hero_norm_c.png").convert("RGBA")
    ref = Image.open(SA + "docs/serial/oblozhki/referens-lico-maloy-ot-vladelca.png").convert("RGBA")
    k = 8; ref = ref.crop((100, 560, 620, 960)); ref = ref.resize((round(ref.width * 256 / ref.height), 256), Image.NEAREST)   # лицо с референса, та же высота клетки
    rows = []
    for v, ru in VIEWS:
        v2 = Image.open(f"{SA}art/pixellab-geroi-v2/maloy/maloy_{v}_norm.png").convert("RGBA")
        v3 = Image.open(f"{K}maloy_{v}_norm.png")
        if "shlem" in v and v != "shlemanfas":
            art = Image.open(f"{SA}art/designer-18dec/maloy-shlem/maloy_lico_{v[5:]}_norm.png").convert("RGBA").crop((4, 0, 60, 48))
            first = ("шлем художницы (её точка мельче)", ("raw", art.resize((art.width * 5, art.height * 5), Image.NEAREST)))
        else: first = ("игра: лицо (рот открыт / закрыт)" if v == "anfas" else "игра: лицо анфас", game if v == "anfas" else gamec)
        rows.append([first, ("референс владельца", ("raw", ref)) if v in ("anfas", "34", "profil") else ("игра: лицо анфас", gamec), (f"v2: {ru}", crop(v2, 32)), (f"v3: {ru}", crop(v3, 32))])
    # свой лист: клетки одной ширины, картинки в масштабе k (raw уже увеличены)
    cw, ch = 40 * k + 24, 32 * k + 34
    s = Image.new("RGBA", (4 * cw + 8, len(rows) * ch + 40), (38, 43, 68, 255)); d = ImageDraw.Draw(s)
    d.text((8, 8), f"Малой v3, {tag}: игра | референс | v2 | v3 (одна точка = {k} точек экрана)", fill=(254, 231, 97), font=font(18))
    for j, r in enumerate(rows):
        for i, (cap, im) in enumerate(r):
            d.text((i * cw + 8, 40 + j * ch), cap, fill=(254, 231, 97), font=font(14))
            big = im[1] if isinstance(im, tuple) else x2(im, k)
            s.alpha_composite(big, (i * cw + 8, 40 + j * ch + 22))
    out = f"{ROOT}/листы/sravnenie_{tag}.png"; s.save(out); return out
def emocii(tag):
    outs = []
    for part, vs in (("bez-shlema", VIEWS[:3]), ("shlem", VIEWS[3:])):
        rows = []
        for v, ru in vs:
            fr = [(f"{ru}: {RU[e]}", crop(Image.open(f"{K}maloy_{v}_{e}.png"))) for e in EM if os.path.exists(f"{K}maloy_{v}_{e}.png")]
            rows += [fr[:10], fr[10:]]
        outs.append(sheet(rows, f"{ROOT}/листы/emocii_{part}_{tag}.png", k=5, title=f"Малой v3, {tag}: эмоции, {part}"))
    return outs
if __name__ == "__main__":
    tag = sys.argv[1] if len(sys.argv) > 1 else "krug"
    print(sravn(tag)); print(emocii(tag))
