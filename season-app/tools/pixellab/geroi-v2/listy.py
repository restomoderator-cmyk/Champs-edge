#!/usr/bin/env python3
"""Листы сравнения «наш игровой | референс владельца | новый PixelLab»: listy.py <season-app> <прошлые кадры PixelLab Трюк 5> <лист A владельца>"""
import os, sys, glob
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP, OLD, LISTA = sys.argv[1:4]
F = lambda n: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", n)
BG, YEL, WH = (38, 43, 68), (254, 231, 97), (230, 234, 240)
RU = {"norm": "спокойный", "morg": "моргнул", "radost": "радость", "smeh": "смех", "udivlenie": "мягкое удивление", "trevoga": "тревога", "strah": "страх",
      "podvel": "«подвёл»", "styd": "стыд", "obida": "обида", "zlost": "злость на себя", "reshimost": "решимость", "sobran": "собран", "hitrost": "хитрость",
      "ustalost": "усталость", "vostorg": "восторг", "vniz": "смотрит вниз", "oy": "ой", "ulybka": "улыбка", "strog": "строгий", "smirk": "усмешка, прищур",
      "podmig": "подмигнул", "gordost": "гордость", "grust": "грусть", "net": "«нет»", "norm_rot1": "рот 1", "norm_rot2": "рот 2", "norm_rot_o": "рот «о»",
      "strog_rot1": "строгий, рот 1", "strog_rot2": "строгий, рот 2", "smirk_rot1": "усмешка, рот 1", "smirk_rot2": "усмешка, рот 2",
      "cross": "руки скрещены", "palec1": "палец, фаза 1", "palec2": "палец, фаза 2", "opusheny": "руки опущены", "bloknot": "с блокнотом"}
class Sheet:
    def __init__(s, w): s.w = w; s.rows = []
    def title(s, t, size=26, color=YEL): s.rows.append(("t", t, size, color))
    def row(s, items, scale=5):   # items: (подпись, PIL или путь)
        ims = []
        for lab, im in items:
            if isinstance(im, str): im = Image.open(im)
            im = im.convert("RGBA")
            sc = scale if scale > 0 else 1
            ims.append((lab, im.resize((im.width * sc, im.height * sc), Image.NEAREST) if scale > 0 else im))
        s.rows.append(("r", ims))
    def save(s, path):
        h = 20; lay = []
        for r in s.rows:
            if r[0] == "t": lay.append((h, r)); h += r[2] + 16
            else:
                x = 16; y = h; rh = 0; line = []
                for lab, im in r[1]:
                    if x + im.width + 16 > s.w and line: x = 16; y += rh + 34; rh = 0
                    line.append((x, y, lab, im)); x += im.width + 14; rh = max(rh, im.height)
                lay.append((h, ("r", line))); h = y + rh + 40
        S = Image.new("RGB", (s.w, h + 10), BG); d = ImageDraw.Draw(S)
        for y0, r in lay:
            if r[0] == "t": d.text((16, y0), r[1], fill=r[3], font=F(r[2]))
            else:
                for x, y, lab, im in r[1]:
                    d.text((x, y), lab, fill=WH, font=F(13)); S.paste(im, (x, y + 20), im)
        S.save(path); print(path, S.size)
A = APP + "/assets/"
def game(body, face, fy, y0, rows=40):
    b = Image.open(A + body + ".png").convert("RGBA"); b.alpha_composite(Image.open(A + face + ".png").convert("RGBA"), (0, fy)); return b.crop((0, y0, 40, y0 + rows))
def fit(im, h):
    im = im.convert("RGBA"); return im.resize((round(im.width * h / im.height), h), Image.NEAREST)
K = ROOT + "/Малой/кадры 1x/maloy_%s_%s.png"
EM = "norm morg radost smeh udivlenie trevoga strah podvel styd obida zlost reshimost sobran hitrost ustalost vostorg vniz oy ulybka".split()
def maloy(out):
    s = Sheet(2500)
    s.title("МАЛОЙ: наш игровой | референс владельца | новый PixelLab (герои v2, 18.12.2026)", 30)
    s.title("1. Наш игровой Малой (season-app/assets, как в игре; брови здесь ещё старые, светлые)", 20, WH)
    s.row([("игра: " + e, game("ch_hero_stand_kit", f"fc_hero_{e}_o", 10, 8)) for e in ("norm", "joy", "sad", "smirk", "stern", "wow")] )
    s.title("2. Референсы владельца: лицо с обложки и удачный верхний ряд листа A (попытка 1)", 20, WH)
    ref = Image.open(APP + "/docs/serial/oblozhki/referens-lico-maloy-ot-vladelca.png").crop((90, 500, 650, 1000))
    la = Image.open(LISTA).crop((0, 0, 500, 290))
    s.row([("референс лица от владельца", fit(ref, 200)), ("лист A, попытка 1, верхний ряд", fit(la, 200))], 0)
    s.title("3. Новый PixelLab: опорные виды (вход собран из игрового спрайта; шлем игровой, надет кодом; брови цвета волос, на пару тонов светлее)", 20, WH)
    s.row([(n, K % (v, "norm")) for n, v in (("анфас", "anfas"), ("3/4", "34"), ("профиль", "profil"), ("шлем анфас", "shlemanfas"), ("шлем 3/4", "shlem34"), ("шлем профиль", "shlemprofil"))], 6)
    for t, v in (("4. В шлеме, 3/4 (ролик)", "shlem34"), ("5. В шлеме, профиль (ролик)", "shlemprofil"), ("6. Без шлема, анфас", "anfas"), ("7. Без шлема, 3/4", "34")):
        s.title(t, 20, WH)
        s.row([(RU[e], K % (v, e)) for e in EM if os.path.exists(K % (v, e))], 4)
    s.title("Для сверки: прошлый PixelLab (Трюк 5, v7), от которого уходим", 20, WH)
    s.row([(os.path.basename(p)[11:-4], p) for p in sorted(glob.glob(OLD + "/maloy_lico_*norm.png"))], 2)
    s.save(out)
def ded(out):
    D = ROOT + "/Дед/кадры 1x/ded_%s.png"; s = Sheet(2500)
    s.title("ДЕД: наш игровой | прошлый PixelLab | новый PixelLab (герои v2, 18.12.2026)", 30)
    s.title("1. Наш игровой Дед (season-app/assets)", 20, WH)
    s.row([("игра: " + b[15:], game(b, "fc_grandfather_norm_c", 0, 0, 48)) for b in ("ch_grandfather_cross", "ch_grandfather_note", "ch_grandfather_point")] +
          [("игра: " + e, game("ch_grandfather_cross", f"fc_grandfather_{e}_o", 0, 0, 40)) for e in ("norm", "joy", "sad", "smirk", "stern", "wow")])
    s.title("2. Прошлый PixelLab (Трюк 5, v7): белые глаза со зрачками, тёмные брови, гладкий купол, длинная борода", 20, WH)
    s.row([(n, OLD + f"/ded_{n}.png") for n in ("cross_norm_rot0", "cross_smirk_rot0", "palec1_strog_rot0", "note_norm_rot0")], 3)
    s.title("3. Новый PixelLab: лица (вход = игровой Дед, точка удвоена; правится только выражение; нос возвращён кодом с игрового лица)", 20, WH)
    order = "norm strog smirk podmig morg vniz radost smeh udivlenie gordost grust net norm_rot1 norm_rot2 norm_rot_o strog_rot1 strog_rot2 smirk_rot1 smirk_rot2".split()
    s.row([(RU[e], D % ("lico_" + e)) for e in order], 5)
    s.title("4. Тела по пояс", 20, WH)
    s.row([(RU[b], D % ("telo_" + b)) for b in ("cross", "palec1", "palec2", "opusheny", "bloknot")], 5)
    s.title("5. Говорящий рот: /vocal-animation, 7 положений на трёх лицах (лицо стоит, двигается только рот)", 20, WH)
    for f in ("norm", "strog", "smirk"):
        s.row([(f"{RU[f]}: {v}", ROOT + f"/Дед/рот 7 положений/кадры 1x/ded_rot_{f}_{v}.png") for v in ("rest", "closed", "small_open", "medium_open", "wide_open", "round", "teeth")], 4)
    s.title("6. Сборка тело + лицо (примеры из 95 готовых)", 20, WH)
    C = ROOT + "/Дед/сборка тело+лицо/кадры 1x/ded_%s.png"
    s.row([(n, C % n) for n in ("cross_smirk", "cross_smirk_rot2", "palec1_strog", "palec2_strog_rot1", "bloknot_vniz", "bloknot_norm_rot1", "palec1_podmig", "opusheny_smeh", "cross_gordost", "cross_net")], 5)
    s.save(out)
def anim(out):
    s = Sheet(2500); s.title("АНИМАЦИИ PixelLab (animate-with-text-v3, 8 кадров + наш первый), герои v2, 18.12.2026", 30)
    for t, n in (("Малой: поворот головы 3/4 -> профиль", "a1_maloy_povorot"), ("Малой: кивок (глаза прикрываются)", "a2_maloy_kivok"), ("Малой: кивок, вторая попытка (глаза открыты)", "a5_maloy_kivok_v2"),
                 ("Дед: кивает", "a3_ded_kivok"), ("Дед: качает головой «нет»", "a4_ded_net")):
        fs = sorted(glob.glob(ROOT + f"/анимации/кадры 1x/{n}_*.png"))
        if fs: s.title(t, 20, WH); s.row([(str(i), p) for i, p in enumerate(fs)], 5)
    s.save(out)
if __name__ == "__main__":
    L = ROOT + "/листы/"
    maloy(L + "Лист сравнения Малой, наш - референс - PixelLab v2.png"); ded(L + "Лист сравнения Дед, наш - прошлый - PixelLab v2.png"); anim(L + "Лист анимаций PixelLab v2.png")
