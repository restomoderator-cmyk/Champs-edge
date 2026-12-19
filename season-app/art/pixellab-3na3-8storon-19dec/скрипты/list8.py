"""Листы: python3 list8.py <метка времени>. 1) каждый набор в 8 сторон (стойка); 2) по группам: все кадры каждой стороны, красная точка = найденный крюк; 3) валенки: было и стало."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = ROOT + "/assets/"; L = ROOT + "/листы/"; os.makedirs(L, exist_ok=True)
M = json.load(open(A + "r3_figs8.json")); D8 = M["dirs"]; FR = M["frames"]; CW, CH = M["cell"]; AX, AY = M["anchor"]
BG, ICE, INK = (24, 20, 37, 255), (139, 155, 180, 255), (255, 255, 255, 255)
def font(sz):
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"):
        if os.path.exists(f): return ImageFont.truetype(f, sz)
    return ImageFont.load_default()
RU = {"sht": "Штанга", "val": "Валенок", "push": "Пушка", "rik": "Рикошет", "yula": "Юла", "next": "Сосед", "big": "Старший", "jan": "Дворник"}
def ru(n):
    b = n.split("_")[0]; k = b.rstrip("012"); s = RU[k] + (" " + str(int(b[-1]) + 1) if b[-1].isdigit() else "")
    return s + (", жёлтые" if n.endswith("_me") else ", красные" if n.endswith("_riv") else "")
DRU = {"s": "лицом (s)", "se": "se", "e": "вправо (e)", "ne": "ne", "n": "спиной (n)", "nw": "nw", "w": "влево (w)", "sw": "sw"}
def frame(at, r, c): return at.crop((c * CW, r * CH, c * CW + CW, r * CH + CH))
def sheet1(stamp):
    names = list(M["chars"]); sc = 2; lw = 250; hh = 30; S = Image.new("RGBA", (lw + 8 * CW * sc, hh + len(names) * CH * sc), BG); dr = ImageDraw.Draw(S); f = font(15)
    for j, d in enumerate(D8): dr.text((lw + j * CW * sc + 40, 7), DRU[d], fill=INK, font=f)
    for i, n in enumerate(names):
        at = Image.open(A + M["chars"][n]["atlas"]); dr.text((8, hh + i * CH * sc + 70), ru(n), fill=INK, font=f)
        for j in range(8):
            t = Image.new("RGBA", (CW, CH), ICE); t.alpha_composite(frame(at, j, 0)); S.paste(t.resize((CW * sc - 2, CH * sc - 2), Image.NEAREST), (lw + j * CW * sc, hh + i * CH * sc))
    S.save(L + "3 на 3, каждый набор в 8 сторон (%s).png" % stamp)
def sheet2(stamp, names, title, sc=2, dot=True):
    cols = [0, 1, 3, 5, 7, 9, 10, 11, 13, 15, 19]; cap = ["стойка", "бег 1", "бег 3", "бег 5", "бег 7", "замах", "бросок", "пас", "падение 2", "падение 4", "лежит"]
    lw = 90; hh = 26; rows = len(names) * 8; S = Image.new("RGBA", (lw + len(cols) * CW * sc, hh + rows * CH * sc + len(names) * 4), BG); dr = ImageDraw.Draw(S); f = font(13)
    for j, c in enumerate(cap): dr.text((lw + j * CW * sc + 30, 6), c, fill=INK, font=f)
    y = hh
    for n in names:
        at = Image.open(A + M["chars"][n]["atlas"])
        for r, d in enumerate(D8):
            dr.text((4, y + 60), ru(n).split(",")[0], fill=INK, font=f); dr.text((4, y + 80), DRU[d], fill=INK, font=f)
            for j, c in enumerate(cols):
                t = Image.new("RGBA", (CW, CH), ICE); t.alpha_composite(frame(at, r, c)); t = t.resize((CW * sc - 2, CH * sc - 2), Image.NEAREST); S.paste(t, (lw + j * CW * sc, y))
                hk = M["chars"][n]["hook"][d].get(FR[c])
                if dot and hk: x0 = lw + j * CW * sc + (AX + hk[0]) * sc; y0 = y + (AY + hk[1]) * sc; dr.rectangle((x0 - 1, y0 - 1, x0 + 2, y0 + 2), fill=(255, 0, 60, 255))
            y += CH * sc
        y += 4
    S.save(L + "%s (%s).png" % (title, stamp))
def sheet3(stamp):
    OLD = "/home/user/Champs-edge/season-app/art/pixellab-dvor-3na3-19dec/assets/"; names = ["sht_me", "next1", "next2", "big1"]; poses = ["stand", "skate_a", "shot", "pass", "cheer"]; sc = 4
    S = Image.new("RGBA", (len(poses) * 2 * 66 * sc, 24 + len(names) * 62 * sc), BG); dr = ImageDraw.Draw(S); f = font(14)
    for j, p in enumerate(poses): dr.text((j * 2 * 66 * sc + 8, 4), "%s: было в игре / стало (валенки без лезвий, левый хват)" % p, fill=INK, font=font(11))
    for i, n in enumerate(names):
        for j, p in enumerate(poses):
            for k, src in enumerate((OLD, A)):
                im = Image.open(src + "r3_%s_%s.png" % (n, p)).convert("RGBA"); t = Image.new("RGBA", (66, 62), ICE); t.alpha_composite(im, (33 - im.width // 2, 61 - im.height))
                S.paste(t.resize((66 * sc - 2, 62 * sc - 2), Image.NEAREST), ((j * 2 + k) * 66 * sc, 24 + i * 62 * sc))
    S.save(L + "3 на 3, валенки без лезвий, было и стало (%s).png" % stamp)
if __name__ == "__main__":
    stamp = sys.argv[1]; sheet1(stamp)
    G = [("Свои ребята, жёлтые", ["sht_me", "val_me", "push_me", "rik_me", "yula_me"]), ("Свои ребята, красные", ["sht_riv", "val_riv", "push_riv", "rik_riv", "yula_riv"]), ("Соседний двор", ["next0", "next1", "next2"]), ("Старшие ребята", ["big0", "big1", "big2"]), ("Дворники", ["jan0", "jan1", "jan2"])]
    for t, ns in G: sheet2(stamp, ns, "3 на 3, 8 сторон, движения. " + t)
    sheet3(stamp)
