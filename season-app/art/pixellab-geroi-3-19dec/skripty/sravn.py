"""Лист героя: было в игре / стало (фигуры с лицами, как рисует игра) рядом с Малым и Дедом. python3 sravn.py <герой> [куда.png]"""
from obsh import *
from geroi import G
from PIL import ImageDraw, ImageFont
FNT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
S = "/tmp/claude-0/-home-user/90686580-8605-58de-a469-08ac08035045/scratchpad/g3/"
EM = ["norm_c", "norm_o", "joy_c", "joy_o", "sad_c", "sad_o", "smirk_c", "smirk_o", "stern_c", "stern_o", "wow_c", "wow_o"]
def fig(dir, hero, pose, emo, sit=False):
    g = G[hero]; b = Image.open(dir + f"ch_{hero}_{pose}.png").convert("RGBA").copy()
    if emo:
        f = Image.open(dir + f"fc_{hero}_{emo}.png").convert("RGBA"); b.alpha_composite(f, (0, g["off"][1 if sit else 0]))
    return b
def sheet(hero, out=None, sc=5):
    g = G[hero]; I = pl.ROOT + "/assets/"; W = 44 * sc; n = len(EM) + 2 + 3
    sh = Image.new("RGBA", (W * 14 + 10, (88 * sc + 22) * 2 + 60 * sc + 30), (40, 42, 54, 255)); d = ImageDraw.Draw(sh)
    for r, (dir, lab) in enumerate(((A, "было в игре"), (I, "стало"))):
        y = r * (88 * sc + 22); d.text((6, y + 4), f"{g['ru']}: {lab}", fill="white", font=FNT)
        ims = [fig(dir, hero, "stand", e) for e in EM] + [fig(dir, hero, p, "norm_c", p == "sit") for p in g["poses"] if p != "stand" and os.path.exists(dir + f"ch_{hero}_{p}.png")]
        if r == 1: ims += [fig(dir, hero, "stand", e) for e in ("norm_rot1", "norm_rot2") if os.path.exists(dir + f"fc_{hero}_{e}.png")]
        for i, im in enumerate(ims): sh.alpha_composite(im.resize((40 * sc, 84 * sc), Image.NEAREST), (i * W + 6, y + 20))
    y = 2 * (88 * sc + 22); d.text((6, y + 4), "образцы стиля: Малой, Дед; рядом голова героя в том же размере", fill="white", font=FNT)
    t = max(0, min(g["off"][0] - (40 - g["h"]) // 2 if g["off"][0] > 8 else 0, 44))
    refs = [ART + "pixellab-maloy-final-v2/кадры 1x/maloy_anfas_norm.png", ART + "pixellab-maloy-final-v2/кадры 1x/maloy_anfas_radost.png", ART + "pasporta/ded_kontur_norm.png", ART + "pasporta/ded_kontur_radost.png"]
    ims = [Image.open(f).convert("RGBA") for f in refs] + [fig(I, hero, "stand", e).crop((0, t, 40, t + 40)) for e in ("norm_c", "joy_c", "stern_c", "sad_c", "wow_o")]
    for i, im in enumerate(ims): sh.alpha_composite(im.resize((40 * sc + 40, 40 * sc + 40), Image.NEAREST), (i * (44 * sc + 40) + 6, y + 22))
    sh.save(out or S + f"list_{hero}.png")
if __name__ == "__main__": sheet(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
