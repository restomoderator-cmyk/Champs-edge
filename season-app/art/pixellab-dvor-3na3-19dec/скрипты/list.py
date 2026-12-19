"""Листы «было / стало» и проверка в сцене. python3 list.py"""
import os, json
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = ROOT + "/assets/"; V = ROOT + "/вход/"; L = ROOT + "/листы/"; os.makedirs(L, exist_ok=True)
ST = "(19.12.2026 10-25)"
def font(sz):
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"):
        if os.path.exists(f): return ImageFont.truetype(f, sz)
    return ImageFont.load_default()
F, Fs = font(18), font(12)
def rgba(p): return Image.open(p).convert("RGBA")
def put(bg, im, x, y): bg.alpha_composite(im, (int(x), int(y)))
def feet(bg, im, x, y): put(bg, im, x - im.width // 2, y + 1 - im.height)
POS = [("sht_me", "pass", 110, 330), ("yula_me", "skate_a", 215, 300), ("val_riv", "stand", 160, 130), ("push_riv", "windup", 95, 200), ("rik_riv", "poke", 225, 215), ("next0", "skate_b", 60, 420), ("next1", "shot", 130, 440), ("next2", "cheer", 200, 430),
       ("big0", "brake", 270, 400), ("big1", "stumble", 60, 270), ("jan0", "pass", 265, 150), ("jan1", "fall", 150, 255), ("jan2", "sad", 250, 255)]
def scene_new():
    bg = rgba(A + "yard_rink.png"); put(bg, rgba(A + "yard_rink_light.png"), 0, 0); b = rgba(A + "r3_boot.png")
    for gy in (100, 478):
        for gx in (160 - 46, 160 + 46): put(bg, b, gx - 30, gy - 40)
    for n, x in enumerate((44, 76, 250)): feet(bg, rgba(A + "r3_fan%d_%s.png" % (n, "up" if n == 1 else "stand")), x, 97)
    for c, p, x, y in sorted(POS, key=lambda t: t[3]): feet(bg, rgba(A + "r3_%s_%s.png" % (c, p)), x, y)
    return bg
def scene_old():
    bg = rgba(V + "r3_back_kod.png"); put(bg, rgba(V + "r3_light_kod.png"), 0, 0); import items; items.V = V + "items/"
    for gy in (100, 478):
        for gx in (160 - 46, 160 + 46): p = items.Pen(); items.boot(p, 30, 40); put(bg, p.im, gx - 30, gy - 40)
    for n, x in enumerate((44, 76, 250)): put(bg, rgba(V + "figs/fan%d_%s.png" % (n, "up" if n == 1 else "stand")), x - 24, 97 - 46)
    for c, p, x, y in sorted(POS, key=lambda t: t[3]): put(bg, rgba(V + "figs/%s_%s.png" % (c, p)), x - 64, y - 96)
    return bg
def rk_new():
    bg = rgba(A + "rk_yard.png"); put(bg, rgba(A + "rk_yard_light.png"), 0, 0); put(bg, rgba(A + "rk_win.png"), 34 - 32, 53 - 32); put(bg, rgba(A + "rk_icicle.png"), 68 - 32, 45 - 20); put(bg, rgba(A + "rk_lamp_on.png"), 266, -4)
    put(bg, rgba(A + "rk_goal_net.png"), 80, 48); put(bg, rgba(A + "rk_can_8.png"), 106 - 32, 93 - 32 - 0); put(bg, rgba(A + "rk_can_gold_7.png"), 214 - 32, 94 - 32); put(bg, rgba(A + "rk_snow_7.png"), 150 - 32, 45 - 32); put(bg, rgba(A + "rk_can_6.png"), 190 - 32, 44 - 32)
    put(bg, rgba(A + "rk_baba.png"), 262 - 32, 102 - 62); put(bg, rgba(A + "rk_board.png"), 64 - 32, 210 - 6)
    feet(bg, rgba(A + "r3_val_me_stand.png"), 160, 103); put(bg, rgba(A + "rk_keeper_gear.png"), 160 - 22, 104 - 50); put(bg, rgba(A + "rk_goal_frame.png"), 80, 48)
    return bg
def rk_old():
    import items; bg = rgba(V + "rk_back_kod.png"); put(bg, rgba(V + "rk_light_kod.png"), 0, 0); I = V + "items/"
    put(bg, rgba(I + "rk_win.png"), 34 - 32, 53 - 32); put(bg, rgba(I + "rk_icicle.png"), 68 - 32, 45 - 20); put(bg, rgba(I + "rk_lamp_on.png").crop((56, 0, 120, 112)), 266, -4); put(bg, rgba(I + "rk_goal_160x64.png"), 80, 48)
    put(bg, rgba(I + "rk_can_8.png"), 106 - 32, 93 - 32); put(bg, rgba(I + "rk_can_gold_7.png"), 214 - 32, 94 - 32); put(bg, rgba(I + "rk_snow_7.png"), 150 - 32, 45 - 32); put(bg, rgba(I + "rk_can_6.png"), 190 - 32, 44 - 32); put(bg, rgba(I + "rk_baba.png"), 262 - 32, 102 - 62); put(bg, rgba(I + "rk_board.png"), 64 - 32, 210 - 6)
    return bg
def duel_new():
    bg = rgba(A + "duel_rink.png").crop((0, 0, 320, 404)); put(bg, rgba(A + "duel_shooter_aim.png"), 160 - 27, 374 - 59); d = ImageDraw.Draw(bg); d.rectangle((167, 324, 171, 327), fill="#181425"); return bg
def duel_old():
    bg = rgba(V + "duel_rink_kod.png").crop((0, 0, 320, 404)); d = ImageDraw.Draw(bg)
    def B(c, x, y, w, h): d.rectangle((x, y, x + w - 1, y + h - 1), fill=c)
    sy = 338; sc = "#e43b44"
    B('#181425', 150, sy + 22, 8, 12); B('#262b44', 151, sy + 23, 6, 9); B('#181425', 162, sy + 22, 8, 12); B('#262b44', 163, sy + 23, 6, 9); B('#c0cbdc', 149, sy + 33, 10, 2); B('#c0cbdc', 161, sy + 33, 10, 2)
    B('#181425', 147, sy + 7, 26, 17); B(sc, 148, sy + 8, 24, 15); B('#f4f4f4', 148, sy + 19, 24, 2); B('#f4f4f4', 156, sy + 10, 3, 7); B('#f4f4f4', 161, sy + 10, 3, 7)
    B('#181425', 153, sy - 3, 14, 11); B('#f4f4f4', 154, sy - 2, 12, 9); B(sc, 154, sy + 1, 12, 2); B('#181425', 171, sy + 9, 7, 7); B(sc, 172, sy + 10, 5, 5); B('#b86f50', 176, sy - 6, 2, 18); B('#b86f50', 166, sy - 9, 12, 3); B('#181425', 166, sy - 10, 12, 1); B('#181425', 167, 324, 5, 4)
    return bg
def pair(title, old, new, out, k=2, extra=None):
    w = old.width * k; h = old.height * k; S = Image.new("RGB", (w * 2 + 60, h + 90 + (extra.height + 20 if extra else 0)), (24, 20, 37)); d = ImageDraw.Draw(S)
    d.text((20, 12), title, font=F, fill="#fee761"); d.text((20, 44), "было в игре (рисунок кодом)", font=Fs, fill="#c0cbdc"); d.text((w + 40, 44), "стало (PixelLab)", font=Fs, fill="#2ce8f5")
    S.paste(old.convert("RGB").resize((w, h), Image.NEAREST), (20, 66)); S.paste(new.convert("RGB").resize((w, h), Image.NEAREST), (w + 40, 66))
    if extra: S.paste(extra, (20, h + 86))
    S.save(L + out)
NAMES = {"sht": "Штанга", "val": "Валенок", "push": "Пушка", "rik": "Рикошет", "yula": "Юла", "next0": "Соседний двор 1", "next1": "Соседний двор 2", "next2": "Соседний двор 3", "big0": "Старшие 1", "big1": "Старшие 2", "big2": "Старшие 3", "jan0": "Дворник 1", "jan1": "Дворник 2", "jan2": "Дворник 3"}
def figs_sheet():
    meta = json.load(open(A + "r3_figs.json")); P = meta["poses"]; k = 2; cell = 80; rows = []
    for c in NAMES:
        for tm in (["_me", "_riv"] if c in ("sht", "val", "push", "rik", "yula") else [""]): rows.append((c, tm))
    S = Image.new("RGB", (170 + len(P) * cell * k, 40 + len(rows) * (cell * k * 2 // 2 + 6) + 200), (24, 20, 37)); d = ImageDraw.Draw(S); d.text((16, 8), "Двор 3 на 3: фигурки по позам. Верхняя строка каждой пары: было (код), нижняя: стало (PixelLab)", font=F, fill="#fee761")
    y = 40
    for n, p in enumerate(P): d.text((170 + n * cell * k + 30, y), p, font=Fs, fill="#c0cbdc")
    y += 20; rh = 70 * k
    S2 = Image.new("RGB", (S.width, 60 + len(rows) * (rh + 6) + 20), (24, 20, 37)); S2.paste(S.crop((0, 0, S.width, 60)), (0, 0)); d = ImageDraw.Draw(S2)
    for c, tm in rows:
        d.text((10, y + 30), NAMES[c], font=Fs, fill="#ffffff"); d.text((10, y + 48), {"_me": "своя команда (жёлтые)", "_riv": "соперник (красные)", "": "соперник"}[tm], font=Fs, fill="#8b9bb4"); d.text((10, y + 66), "r3_%s%s_*" % (c, tm), font=Fs, fill="#2ce8f5")
        for n, p in enumerate(P):
            ice = Image.new("RGBA", (cell, 70), (75, 82, 112, 255)); feet(ice, rgba(A + "r3_%s%s_%s.png" % (c, tm, p)), cell // 2, 66)
            S2.paste(ice.convert("RGB").resize((cell * k - 4, 70 * k), Image.NEAREST), (170 + n * cell * k, y))
        y += rh + 6
    S2.save(L + "Двор 3 на 3, все фигурки и позы %s.png" % ST)
def items_sheet():
    it = json.load(open(A + "items.json")); names = [n for n in it if not n.startswith("rk_lamp") and n != "rk_goal"]; k = 3; cols = 11; rows = (len(names) + cols - 1) // cols
    S = Image.new("RGB", (20 + cols * (64 * k + 8), 50 + rows * (2 * 64 * k + 44)), (24, 20, 37)); d = ImageDraw.Draw(S); d.text((16, 10), "Мишени «Двора на рекорд», валенок-ворота, малышня: сверху было (код), снизу стало (PixelLab)", font=F, fill="#fee761")
    for i, n in enumerate(names):
        x = 20 + (i % cols) * (64 * k + 8); y = 50 + (i // cols) * (2 * 64 * k + 44)
        for j, src in enumerate((V + "items/" + n + ".png", A + n + ".png")):
            c = Image.new("RGBA", (64, 64), (75, 82, 112, 255)); im = rgba(src); put(c, im, (64 - im.width) // 2, 64 - im.height if n.startswith("r3_fan") else (64 - im.height) // 2); S.paste(c.convert("RGB").resize((64 * k, 64 * k), Image.NEAREST), (x, y + j * (64 * k + 2)))
        d.text((x, y + 2 * 64 * k + 6), n, font=Fs, fill="#2ce8f5")
    S.save(L + "Двор на рекорд, мишени и предметы, было и стало %s.png" % ST)
if __name__ == "__main__":
    new = scene_new(); new.save(L + "proba_3na3_1x.png"); pair("Двор 3 на 3: каток за гаражами, валенки, фигурки (проба в сцене, игра не менялась)", scene_old(), new, "Двор 3 на 3, было и стало %s.png" % ST)
    pair("«Двор на рекорд»: двор, рама, мишени, баба, окно, фонарь (проба в сцене)", rk_old(), rk_new(), "Двор на рекорд, было и стало %s.png" % ST)
    st = rgba(A + "duel_shooter_strip.png"); st2 = rgba(A + "duel_shooter_l_strip.png"); e = Image.new("RGBA", (512, 128), (223, 233, 245, 255)); e.alpha_composite(st, (0, 0)); e.alpha_composite(st2, (0, 64))
    pair("Буллиты: бросающий со спины и половина льда. Внизу кадры: клюшка справа (как в коде) и слева (левый хват)", duel_old(), duel_new(), "Буллиты, было и стало %s.png" % ST, 2, e.convert("RGB").resize((1024, 256), Image.NEAREST))
    figs_sheet(); items_sheet()
