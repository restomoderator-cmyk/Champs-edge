"""Общий лист: все герои, было в игре / стало (фигура с каждым лицом, как рисует игра), сидячие позы, рот, человек из Академии."""
from obsh import *
from geroi import G
from sravn import fig, EM, FNT
from PIL import ImageDraw
I = pl.ROOT + "/assets/"; sc = 3; W = 43 * sc; RH = 84 * sc + 24; hs = list(G)
sh = Image.new("RGBA", (W * 19 + 12, RH * 2 * len(hs) + RH + 40), (40, 42, 54, 255)); d = ImageDraw.Draw(sh)
LAB = ["спокойно", "говорит", "радость", "говорит", "грусть", "говорит", "усмешка", "говорит", "строго", "говорит", "удивление", "говорит"]
for k, h in enumerate(hs):
    g = G[h]
    for r, (dir, lab) in enumerate(((A, "было в игре"), (I, "стало"))):
        y = (2 * k + r) * RH; d.text((6, y + 3), f"{g['ru']} ({h}): {lab}", fill="#fee761" if r else "white", font=FNT)
        ims = [(fig(dir, h, "stand", e), LAB[i]) for i, e in enumerate(EM)] + [(fig(dir, h, p, "norm_c", True), "сидит") for p in g["poses"] if p != "stand"]
        if r: ims += [(fig(dir, h, "stand", e), "рот " + e[-1]) for e in ("norm_rot1", "norm_rot2")]
        for i, (im, t) in enumerate(ims):
            sh.alpha_composite(im.resize((40 * sc, 84 * sc), Image.NEAREST), (i * W + 6, y + 22))
            if r == 0 or i >= 12: d.text((i * W + 8, y + 22), t, fill="#8b9bb4", font=FNT)
y = 2 * len(hs) * RH; d.text((6, y + 3), "Человек из Академии (ch_academy_stand, спиной): было у художницы / стало. И все новые герои рядом с Малым и Дедом (образцы стиля)", fill="white", font=FNT)
sh.alpha_composite(Image.open(ART + "designer-block2/ch_academy_stand.png").convert("RGBA").resize((40 * sc, 84 * sc), Image.NEAREST), (6, y + 22))
sh.alpha_composite(Image.open(I + "ch_academy_stand.png").convert("RGBA").resize((40 * sc, 84 * sc), Image.NEAREST), (W + 6, y + 22))
x = 3 * W
for f in (ART + "pixellab-maloy-final-v2/кадры 1x/maloy_anfas_norm.png", ART + "pasporta/ded_kontur_norm.png"):
    sh.alpha_composite(Image.open(f).convert("RGBA").resize((40 * sc * 2, 40 * sc * 2), Image.NEAREST), (x, y + 22)); x += 40 * sc * 2 + 6
from lica import top_of
for h in hs:
    t = top_of(h); sh.alpha_composite(Image.open(I + f"ch_{h}_stand.png").convert("RGBA").crop((0, t, 40, t + 40)).resize((40 * sc * 2, 40 * sc * 2), Image.NEAREST), (x, y + 22)); x += 40 * sc * 2 + 6
out = pl.ROOT + "/Герои 3, было в игре и стало (19.12.2026).png"; sh.save(out); sh.save("/tmp/claude-0/-home-user/90686580-8605-58de-a469-08ac08035045/scratchpad/g3/list_all.png")
