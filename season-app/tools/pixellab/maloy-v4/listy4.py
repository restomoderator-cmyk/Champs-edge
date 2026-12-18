#!/usr/bin/env python3
"""Листы v4: ключевые кадры x10 для сверки по 14 пунктам, главный лист «игра | референс владельца | v3 | v4», все эмоции.
    python3 listy4.py <метка круга>"""
import sys, os
from PIL import Image, ImageDraw
from obsh import *
SA = "/home/user/Champs-edge/season-app/"; K = ROOT + "/кадры 1x/"; V3 = SA + "art/pixellab-maloy-v3/kadry-1x/"
EM = ["norm", "morg", "radost", "smeh", "udivlenie", "trevoga", "strah", "podvel", "styd", "obida", "zlost", "reshimost", "sobran", "hitrost", "ustalost", "vostorg", "vniz", "oy", "ulybka"]
RU = dict(norm="спокоен", morg="моргает", radost="радость", smeh="смех", udivlenie="удивление", trevoga="тревога", strah="страх", podvel="подвёл", styd="стыд", obida="обида",
          zlost="злость", reshimost="решимость", sobran="собран", hitrost="хитрость", ustalost="усталость", vostorg="восторг", vniz="вниз", oy="ой", ulybka="улыбка")
VIEWS = [("anfas", "анфас"), ("34", "3/4"), ("profil", "профиль"), ("shlemanfas", "шлем анфас"), ("shlem34", "шлем 3/4"), ("shlemprofil", "шлем профиль")]
VR = dict(VIEWS)
KEY = [[("anfas", "norm"), ("34", "norm"), ("profil", "norm"), ("shlemanfas", "norm"), ("shlem34", "norm"), ("shlemprofil", "norm")],
       [("anfas", "udivlenie"), ("34", "udivlenie"), ("profil", "udivlenie"), ("anfas", "strah"), ("34", "strah"), ("profil", "strah")],
       [("anfas", "vostorg"), ("34", "vostorg"), ("shlemprofil", "vostorg"), ("anfas", "styd"), ("34", "styd"), ("profil", "styd")],
       [("anfas", "podvel"), ("34", "podvel"), ("profil", "podvel"), ("anfas", "trevoga"), ("34", "trevoga"), ("profil", "trevoga")],
       [("anfas", "obida"), ("34", "obida"), ("profil", "obida"), ("shlemanfas", "strah"), ("shlem34", "udivlenie"), ("shlemprofil", "podvel")]]
def crop(im, h=34): return im.crop((0, 0, im.width, h))
def key(tag, src=K, name="klyuch", k=10):
    r = [[(f"{VR[v]}: {RU[e]}", crop(Image.open(f"{src}maloy_{v}_{e}.png"), 40)) for v, e in row] for row in KEY]
    return sheet(r, f"{ROOT}/листы/{name}_x{k}_{tag}.png", k=k, title=f"Малой {'v3' if src != K else 'v4'}, {tag}: ключевые кадры, одна точка = {k} точек экрана")
def sravn(tag, k=8):
    game = Image.open(SA + "assets/fc_hero_norm_c.png").convert("RGBA"); body = Image.open(SA + "assets/ch_hero_stand_kit.png").convert("RGBA").crop((0, 15, 40, 55))
    ref = Image.open(SA + "docs/serial/oblozhki/referens-lico-maloy-ot-vladelca.png").convert("RGBA").crop((40, 500, 680, 1140)).resize((320, 320), Image.NEAREST)
    art = {v: Image.open(f"{SA}art/designer-18dec/maloy-shlem/maloy_lico_{v}_norm.png").convert("RGBA").crop((0, 0, 64, 64)).resize((320, 320), Image.NEAREST) for v in ("34", "profil")}
    ice = Image.open(SA + "assets/ice_f_stand.png").convert("RGBA").crop((0, 0, 32, 32)).resize((320, 320), Image.NEAREST)
    rows = []
    for v, ru in VIEWS:
        if v == "anfas": a, b = ("игра: лицо fc_hero_norm", game), ("референс владельца", ("raw", ref))
        elif v in ("34", "profil"): a, b = ("игра: фигура ch_hero_stand_kit", body), ("референс владельца", ("raw", ref))
        elif v == "shlemanfas": a, b = ("игра: шлем на льду (ice_f_stand)", ("raw", ice)), ("референс владельца", ("raw", ref))
        else: a, b = ("игра: шлем на льду (ice_f_stand)", ("raw", ice)), ("шлем художницы", ("raw", art[v[5:]]))
        rows.append([a, b, (f"v3: {ru}", Image.open(f"{V3}maloy_{v}_norm.png")), (f"v4: {ru}", Image.open(f"{K}maloy_{v}_norm.png"))])
    cw, ch = 40 * k + 24, 40 * k + 34
    s = Image.new("RGBA", (4 * cw + 8, len(rows) * ch + 40), (38, 43, 68, 255)); d = ImageDraw.Draw(s)
    d.text((8, 8), f"Малой v4, {tag}: игра | референс владельца | v3 | v4 (одна точка = {k} точек экрана)", fill=(254, 231, 97), font=font(18))
    for j, r in enumerate(rows):
        for i, (cap, im) in enumerate(r):
            d.text((i * cw + 8, 40 + j * ch), cap, fill=(254, 231, 97), font=font(14))
            s.alpha_composite(im[1] if isinstance(im, tuple) else x2(im.convert("RGBA"), k), (i * cw + 8, 40 + j * ch + 22))
    out = f"{ROOT}/листы/sravnenie_{tag}.png"; s.save(out); return out
def emocii(tag):
    outs = []
    for part, vs in (("bez-shlema", VIEWS[:3]), ("shlem", VIEWS[3:])):
        rows = []
        for v, ru in vs:
            fr = [(f"{ru}: {RU[e]}", crop(Image.open(f"{K}maloy_{v}_{e}.png"), 30)) for e in EM]
            rows += [fr[:10], fr[10:]]
        outs.append(sheet(rows, f"{ROOT}/листы/emocii_{part}_{tag}.png", k=5, title=f"Малой v4, {tag}: эмоции, {part}"))
    return outs
if __name__ == "__main__":
    tag = sys.argv[1] if len(sys.argv) > 1 else "krug"
    print(key(tag)); print(sravn(tag)); print(emocii(tag))
    if "v3" in sys.argv: print(key("ishodnik", V3, "v3_klyuch"))
