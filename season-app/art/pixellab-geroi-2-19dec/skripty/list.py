"""Листы: по герою «было в игре / стало» (лица на фигуре, как показывает игра, и все позы), общий лист рядом с Малым и Дедом, листы образцов для паспортов."""
import os, glob, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = "/home/user/Champs-edge/season-app/assets/"; N = ROOT + "/assets/"; P = "/home/user/Champs-edge/season-app/art/pasporta/"
OFF = {"anna": 6}; BG = (38, 43, 68)
RU = {"barbell": "Штанга", "dad": "Батя", "anna": "Аня", "prince": "Принц", "cap": "Кэп", "king": "Король"}
EM = {"norm": "спокойно", "joy": "радость", "sad": "грусть", "smirk": "усмешка", "stern": "строго", "wow": "удивление"}
names = [f"{e}_{m}" for e in EM for m in "co"]
def font(s):
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(f): return ImageFont.truetype(f, s)
    return ImageFont.load_default()
def comp(D, h, pose, n):
    b = Image.open(D + f"ch_{h}_{pose}.png").convert("RGBA")
    f = D + f"fc_{h}_{n}.png"
    if os.path.exists(f): b.alpha_composite(Image.open(f).convert("RGBA"), (0, OFF.get(h, 0)))
    return b
def put(W, im, x, y, S):
    j = im.resize((im.width * S, im.height * S), Image.NEAREST); W.paste(j, (x, y), j)
def hero(h, S=5):
    poses = [os.path.basename(f)[4+len(h):-4] for f in sorted(glob.glob(A + f"ch_{h}_*.png"))]
    cw = 42 * S; W = Image.new("RGB", (13 * cw + 20, 60 + 2 * (44 * S + 30) + 30 + 2 * (84 * S + 30) + 20), BG); d = ImageDraw.Draw(W); f1 = font(26); f2 = font(15)
    d.text((10, 10), f"{RU[h]}: было в игре / стало (PixelLab, стиль Малого и Деда)", font=f1, fill=(255, 255, 255)); y = 60
    for lab, D in (("Было в игре", A), ("Стало", N)):
        d.text((10, y), lab + ": лица (рот закрыт / открыт)" + ("; последнее справа: новый кадр, рот приоткрыт" if D == N else ""), font=f2, fill=(254, 231, 97)); y += 24
        for i, n in enumerate(names + (["norm_m"] if D == N else [])):
            put(W, comp(D, h, "stand", n).crop((0, 0, 40, 44)), 10 + i * cw, y, S)
        y += 44 * S + 6
    for i, n in enumerate(names + ["norm_m"]):
        e, m = n.split("_"); d.text((10 + i * cw, y), EM[e] + {"c": "", "o": ", рот", "m": ", рот 1"}[m], font=font(12), fill=(192, 203, 220))
    y += 30
    for lab, D in (("Было в игре: фигуры", A), ("Стало: фигуры (с лицом «спокойно» и «радость, рот открыт»)", N)):
        d.text((10, y), lab, font=f2, fill=(254, 231, 97)); y += 24; x = 10
        for p in poses:
            put(W, Image.open(D + f"ch_{h}_{p}.png").convert("RGBA"), x, y, S); x += cw
            if D == N: put(W, comp(D, h, p, "joy_o"), x, y, S); x += cw
        y += 84 * S + 6
    W.save(f"{ROOT}/Лист {RU[h]}, было и стало (19.12.2026).png")
def vmeste(S=6):
    hs = list(RU); cw = 44 * S
    W = Image.new("RGB", (8 * cw + 20, 60 + 2 * (40 * S + 40) + 84 * S + 60), BG); d = ImageDraw.Draw(W); f2 = font(16)
    d.text((10, 10), "Шесть героев рядом с утверждёнными Малым и Дедом (точка одна и та же)", font=font(26), fill=(255, 255, 255))
    ref = [("Дед", P + "ded_kontur_norm.png", P + "ded_kontur_radost.png"), ("Малой", "/home/user/Champs-edge/season-app/art/pixellab-maloy-final-v2/кадры 1x/maloy_anfas_norm.png", "/home/user/Champs-edge/season-app/art/pixellab-maloy-final-v2/кадры 1x/maloy_anfas_radost.png")]
    for r, e in enumerate(("norm_c", "joy_c")):
        y = 60 + r * (40 * S + 40)
        for i, (nm, a, b) in enumerate(ref):
            put(W, Image.open((a, b)[r]).convert("RGBA"), 10 + i * cw, y, S); d.text((10 + i * cw, y + 40 * S + 4), nm + " (образец)", font=f2, fill=(254, 231, 97))
        for i, h in enumerate(hs):
            put(W, comp(N, h, "stand", e).crop((0, 0, 40, 40)), 10 + (i + 2) * cw, y, S); d.text((10 + (i + 2) * cw, y + 40 * S + 4), RU[h], font=f2, fill=(192, 203, 220))
    y = 60 + 2 * (40 * S + 40)
    for i, h in enumerate(hs): put(W, comp(N, h, "stand", "norm_c"), 10 + (i + 2) * cw, y, S)
    W.save(f"{ROOT}/Лист, шесть героев рядом с Малым и Дедом (19.12.2026).png")
def pasport(h, S=8):
    out = ROOT + "/pasporta/"; os.makedirs(out, exist_ok=True)
    fr = [("norm_c", "спокойно"), ("joy_c", "радость"), ("stern_c", "строго"), ("norm_m", "рот 1"), ("norm_o", "рот 2")]
    W = Image.new("RGB", (len(fr) * 42 * S + 44 * S + 20, 84 * S + 70), BG); d = ImageDraw.Draw(W)
    d.text((10, 8), f"Паспорт героя: {RU[h]}. Образцы", font=font(24), fill=(255, 255, 255))
    for i, (n, lab) in enumerate(fr):
        im = comp(N, h, "stand", n).crop((0, 0, 40, 40)); im.save(f"{out}{h}_kontur_{n}.png")
        put(W, im, 10 + i * 42 * S, 50, S); d.text((10 + i * 42 * S, 50 + 40 * S + 6), lab, font=font(16), fill=(192, 203, 220))
    b = comp(N, h, "stand", "norm_c"); b.save(f"{out}{h}_kontur_figura.png"); put(W, b, 10 + len(fr) * 42 * S, 50, S)
    W.save(f"{out}Паспорт {RU[h]}, образцы.png")
if __name__ == "__main__":
    for h in RU: hero(h); pasport(h)
    vmeste()
