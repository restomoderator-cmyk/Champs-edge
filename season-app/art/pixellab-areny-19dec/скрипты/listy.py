#!/usr/bin/env python3
"""Листы «было в игре / стало»: верх длинного льда собран так же, как его рисует игра (art-next.js: crowd, spIce, bench)."""
import os
from PIL import Image, ImageDraw, ImageFont
A = "/home/user/Champs-edge/season-app/assets/"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
N = ROOT + "/assets/"; OUTD = ROOT + "/листы/"; os.makedirs(OUTD, exist_ok=True)
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15); F2 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12)
def L(p): return Image.open(p).convert("RGBA")
def scene(key=None, mood="calm", over=None, h=600, fest=False):
    """мир: y=-62 -> строка 0"""
    im = Image.new("RGBA", (320, h), "#dfe9f5"); rk = L(A + "rink_long.png")
    im.paste(rk.crop((8, 2, 312, 2 + h - 64)), (8, 64))
    g = lambda n: L(N + f"ar_{key}_{n}.png") if key else None
    bd = g("board_side") if key else L(A + "board_side.png"); bd = bd.crop((0, 0, 8, h - 34))
    im.paste(bd, (0, 34)); im.paste(bd.transpose(Image.FLIP_LEFT_RIGHT), (312, 34))
    sb = L(A + "sp_board.png")                                   # место под рекламу: там же, где его ставит игра (y=190, 440)
    for y in (190, 440):
        for x, rot in ((4, Image.ROTATE_270), (316, Image.ROTATE_90)):
            if x == 4 and 400 < y < 770: continue
            r = sb.transpose(rot); im.alpha_composite(r, (x - 4, 62 + y - 60))
    si = L(A + "sp_ice.png")
    if 62 + 560 < h: pass
    bb = g("bench_board") if key else L(A + "bench_board.png")
    if 62 + 466 < h: im.alpha_composite(bb.crop((0, 0, 9, min(236, h - 528))), (0, 528))
    im.paste(Image.new("RGBA", (320, 70), "#0e0c18"), (0, 0))
    cr = g("crowd_" + mood) if key else L(A + f"crowd_{mood}.png"); im.alpha_composite(cr, (0, 0))
    if over: im.alpha_composite(L(N + over + ".png"), (0, 0))
    if key: im.alpha_composite(g("board_top"), (0, 62))
    else:
        d = ImageDraw.Draw(im); d.rectangle((0, 62, 319, 63), fill="#c0cbdc"); d.rectangle((0, 64, 319, 67), fill="#ffffff"); d.rectangle((0, 68, 319, 69), fill="#fee761")
    if fest:
        im.alpha_composite(L(N + "fest_garland_a.png"), (0, 0)); im.alpha_composite(L(N + "fest_flags.png"), (0, 46))
        for y in range(80, h, 120): im.alpha_composite(L(N + "fest_board_a.png"), (0, y)); im.alpha_composite(L(N + "fest_board_a.png").transpose(Image.FLIP_LEFT_RIGHT), (312, y))
        im.alpha_composite(L(N + "fest_goal.png"), (110, 62 + 40)); im.alpha_composite(L(N + "fest_tree.png"), (270, 4))
        for x in (30, 90, 200): im.alpha_composite(L(N + "fest_lantern_on.png"), (x, 20))
    return im
def sheet(name, cells, k=2, h=600, cols=4):
    w = 320 * k + 16; hh = h * k + 54; rows = (len(cells) + cols - 1) // cols
    sh = Image.new("RGB", (cols * w + 16, rows * hh + 16), "#181425"); d = ImageDraw.Draw(sh)
    for i, (t1, t2, im) in enumerate(cells):
        x = 16 + (i % cols) * w; y = 12 + (i // cols) * hh
        d.text((x, y), t1, font=F, fill="#fee761"); d.text((x, y + 20), t2, font=F2, fill="#c0cbdc")
        sh.paste(im.convert("RGB").resize((im.width * k, im.height * k), 0), (x, y + 42))
    sh.save(OUTD + name + ".png"); print(name, sh.size)

if __name__ == "__main__":
    H = 330
    sheet("1-areny-bylo-stalo", [
        ("БЫЛО В ИГРЕ", "одна арена на все 60 матчей", scene(None, h=H)),
        ("СТАЛО: школьный каток", "«Северный Ветер», дома, матчи 1–20", scene("shkola", h=H)),
        ("СТАЛО: чужая арена А", "выезды пути 1, цвет соперника (здесь набор 0)", scene("gosti_a_k0", h=H)),
        ("СТАЛО: чужая арена Б", "выезды, стоячие трибуны (здесь набор 2)", scene("gosti_b_k2", h=H)),
        ("СТАЛО: «Звезда Столицы»", "путь 2, дома", scene("zvezda", h=H)),
        ("СТАЛО: «Малая Медведица»", "путь 2, матчи 33–38", scene("medved", h=H)),
        ("СТАЛО: «Сталевары»", "путь 3, дома", scene("stal", h=H)),
        ("СТАЛО: детский каток пути Деда", "каток пути 1 много лет спустя", scene("ded", h=H)),
    ], k=2, h=H)
    sheet("2-nastroeniya", [(f"{t}: {m}", "", scene(k, mo, h=110)) for k, t in (("shkola", "школьный"), ("zvezda", "Звезда"), ("medved", "Медведица"), ("stal", "Сталевары"), ("ded", "путь Деда"), ("gosti_a_k4", "чужая А, набор 4"), ("gosti_b_k6", "чужая Б, набор 6"))
                           for mo, m in (("calm", "спокойные"), ("cheer", "радуются"), ("boo", "недовольны"))] +
          [("БЫЛО: " + m, "трибуны художницы", scene(None, mo, h=110)) for mo, m in (("calm", "спокойные"), ("cheer", "радуются"), ("boo", "недовольны"))], k=2, h=110, cols=3)
    sheet("3-plejoff-prazdnik", [
        ("БЫЛО: финал, матч 60", "та же общая арена", scene(None, h=H)),
        ("СТАЛО: плей-офф у «Звезды»", "матчи 39–40: слой po_over поверх арены клуба", scene("zvezda", "cheer", "po_over", h=H)),
        ("СТАЛО: плей-офф у «Сталеваров»", "матчи 55–60", scene("stal", "calm", "po_over", h=H)),
        ("СТАЛО: «Матч дня», праздник", "украшения fest_* поверх обычной арены (примерная расстановка)", scene(None, h=H, fest=True)),
    ], k=2, h=H)
    # предметы и буллиты
    sh = Image.new("RGBA", (1500, 1400), "#181425"); d = ImageDraw.Draw(sh)
    d.text((16, 10), "БЫЛО: буллиты, лёд кодом", font=F, fill="#fee761"); d.text((356, 10), "СТАЛО: duel_rink 320x440", font=F, fill="#fee761")
    old = Image.new("RGBA", (320, 440), "#dfe9f5"); o = ImageDraw.Draw(old); o.rectangle((0, 60, 319, 61), fill="#e43b44"); o.ellipse((116, 206, 204, 294), outline="#e43b44")
    o.rectangle((96, 36, 223, 38), fill="#9e2835"); o.rectangle((96, 36, 98, 61), fill="#9e2835"); o.rectangle((221, 36, 223, 61), fill="#9e2835"); o.rectangle((99, 39, 220, 59), fill="#b9c2d6")
    sh.paste(old, (16, 36)); sh.paste(L(N + "duel_rink.png"), (356, 36))
    d.text((700, 10), "СТАЛО: «Арена растёт» и украшения «Матча дня» (было: рисунков нет)", font=F, fill="#fee761")
    x, y, ym = 700, 40, 0
    for n in ["grow_banner", "grow_number", "grow_scarf_1", "grow_scarf_2", "grow_scarf_3", "fest_garland_a", "fest_garland_b", "fest_flags", "fest_goal", "fest_board_a", "fest_board_b", "fest_tree", "fest_lantern", "fest_lantern_on", "fest_ice", "fest_confetti", "po_truss", "po_banners", "po_flags"]:
        im = L(N + n + ".png"); k = 2 if im.width >= 300 else 4 if im.width > 60 else 6
        if n.startswith("fest_board"): im = im.transpose(Image.ROTATE_270); k = 4
        im = im.resize((im.width * k, im.height * k), 0)
        if x + im.width > 1490: x = 700; y += ym + 22; ym = 0
        d.text((x, y), n, font=F2, fill="#c0cbdc"); bg = Image.new("RGBA", im.size, "#3a4466"); bg.alpha_composite(im); sh.paste(bg, (x, y + 16)); x += max(im.width, 8 * len(n)) + 14; ym = max(ym, im.height + 16)
    sh.convert("RGB").save(OUTD + "4-bullity-predmety.png")
