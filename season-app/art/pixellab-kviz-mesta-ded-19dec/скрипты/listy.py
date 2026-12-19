from lib import *
import glob
OLD = "/home/user/Champs-edge/season-app/art/assets-do-pixellab-19dec/"
def L(p): return Image.open(p).convert("RGBA")
def head(fig, face, src=A, y0=0):
    f = L((src if os.path.exists(src + fig + ".png") else A) + fig + ".png")
    if face: f.alpha_composite(L((src if os.path.exists(src + face + ".png") else A) + face + ".png"), (0, 0))
    return f.crop((0, y0, 40, y0 + 40))
def lica():
    rows = []
    for cap, fig, faces in (("hero3, строгое: брови были толстые", "ch_hero3_stand", ["fc_hero3_stern_c", "fc_hero3_stern_o"]), ("kid, строгое: стало мягче (лицо kid в игре ставится ниже, тут без сдвига)", "ch_kid_stand", ["fc_kid_stern_c", "fc_kid_stern_o"]),
                           ("hero4, удивление: рот был дугой вниз", "ch_hero4_stand", ["fc_hero4_wow_c", "fc_hero4_wow_o"]), ("Принц: уши (были дырки у ушей)", "ch_prince_stand", ["fc_prince_norm_c", "fc_prince_smirk_c"]),
                           ):
        it = []
        for f in faces:
            a = Image.new("RGBA", (40, 36)); a.alpha_composite(L(A + f + ".png")); b = Image.new("RGBA", (40, 36)); b.alpha_composite(L(OUT + f + ".png"))
            it += [("было " + f[3:], a), ("стало", b)]
        rows.append((cap, it))
    rows.append(("Трибуна: эмблема (не было белой рамки сверху)", [("было stand", L(A + "ch_stand_stand.png")), ("стало", L(OUT + "ch_stand_stand.png")), ("sit: рамка уже целая, не менялось", L(A + "ch_stand_sit.png"))]))
    AL = ROOT + "/assets-na-vybor/"
    it = []
    for f in ["fc_king_norm_c", "fc_king_stern_c", "fc_king_smirk_c", "fc_king_joy_c", "fc_king_wow_c", "fc_king_sad_c"]:
        a = Image.new("RGBA", (40, 36)); a.alpha_composite(L(A + f + ".png")); b = Image.new("RGBA", (40, 36)); b.alpha_composite(L(AL + f + ".png")); it += [("было " + f[3:], a), ("стало", b)]
    rows.append(("Король: веки с наклоном. Глаза стали ровные, но характер ушёл: в assets не положено (папка assets-na-vybor)", it))
    rows.append(("Батя: уши. Разница мала, в assets не положено (папка assets-na-vybor)", [("было", head("ch_dad_stand", "fc_dad_norm_c")), ("стало", head("ch_dad_stand", "fc_dad_norm_c", AL))]))
    sheet(ROOT + "/листы/Лица, было и стало (19.12.2026).png", "Лица: было в игре / стало", rows, z=5)
def geroi():
    rows = [("было: мальчик на льду едет взрослой фигурой", [(n, L(A + "ice_f_%s.png" % n)) for n in ("stand", "pl", "pr", "windup", "shot", "up", "squat", "pass")]),
            ("стало: детская фигура ice_k_* (51x54, коньки на нижней строке)", [(n, L(OUT + "ice_k_%s.png" % n)) for n in ("stand", "pl", "pr", "windup", "shot", "up", "squat", "pass")]),
            ("было: герой слалома из кода", [(n, L(ROOT + "/вход/slalom_kod_%s.png" % n).crop((28, 52, 100, 156))) for n in ("stand", "step_a", "hat", "wave")]),
            ("стало: sl_hero_* (72x104) и шапка отдельно", [(n, L(OUT + "sl_hero_%s.png" % n)) for n in ("stand", "step", "nohat", "wave", "hat")])]
    sheet(ROOT + "/листы/Мальчик на льду и герой слалома, было и стало (19.12.2026).png", "Мальчик на льду (путь Деда) и герой слалома", rows, z=4)
def kviz():
    W = 183
    def maket(pose, cheer, on):
        m = Image.new("RGBA", (W, 24 + 80 + 64), "#181425"); d = ImageDraw.Draw(m)
        # табло 9-срезом: углы и края рамки 12 точек
        b = L(OUT + ("quiz_board_on.png" if on else "quiz_board.png")); e = 12; bw, bh = W, 64
        for (sx, sw, dx, dw) in ((0, e, 0, e), (e, b.width - 2 * e, e, bw - 2 * e), (b.width - e, e, bw - e, e)):
            for (sy, sh, dy, dh) in ((0, e, 0, e), (e, b.height - 2 * e, e, bh - 2 * e), (b.height - e, e, bh - e, e)):
                m.alpha_composite(b.crop((sx, sy, sx + sw, sy + sh)).resize((dw, dh), 0), (dx, dy))
        y = 64
        for i in range(0, W, 20): d.rectangle([i, y, i + 2, y + 1], fill="#fee761" if cheer else "#8b9bb4")
        d.rectangle([0, y + 2, W, y + 21], fill="#1d2440"); d.rectangle([0, y + 22, W, y + 22], fill="#feae34"); d.rectangle([0, y + 23, W, y + 23], fill="#262b44")
        for i, k in enumerate(("sht", "val", "push", "rik", "yula")):
            m.alpha_composite(L(OUT + "quiz_kid_%s_%s.png" % (k, ("b", "c")[i % 2] if cheer else "a")), (2 + i * 24, y - 2))
        y += 24; m.alpha_composite(L(OUT + "quiz_studio.png").crop((0, 0, W, 80)), (0, y))
        m.alpha_composite(L(OUT + "ch_grandfather_%s.png" % pose).crop((0, 0, 40, 76)), (10, y + 4)); m.alpha_composite(L(OUT + "quiz_desk.png"), (0, y + 52))
        return m
    old = Image.open("/home/user/Champs-edge/season-app/quiz-1-vopros-ru.png").convert("RGBA").crop((24, 150, 756, 950)).resize((366, 400), Image.BOX)
    rows = [("было: студия, табло, пульт и зал кодом (снимок игры)", [("", old)]),
            ("стало (макет в точках игры: табло 9-срезом, зал 24, студия 80, Дед за пультом)", [(p, maket(p, c, o).resize((W * 2, 336), 0)) for p, c, o in (("host", 0, 0), ("host_tell", 0, 0), ("host_yes", 1, 1), ("host_no", 0, 0), ("host_hint", 0, 0))]),
            ("зрители: ребята двора по пояс, 3 кадра (спокойно, машет, машет 2)", [(os.path.basename(f)[9:-4], L(f).resize((56, 48), 0)) for f in sorted(glob.glob(OUT + "quiz_kid_*.png"))]),
            ("табло выключено / горит, пульт, студия для малых экранов", [("quiz_board", L(OUT + "quiz_board.png").resize((256, 120), 0)), ("quiz_board_on", L(OUT + "quiz_board_on.png").resize((256, 120), 0)), ("quiz_desk", L(OUT + "quiz_desk.png").resize((120, 56), 0)), ("quiz_studio_low", L(OUT + "quiz_studio_low.png").resize((400, 128), 0))])]
    sheet(ROOT + "/листы/Квиз, было и стало (19.12.2026).png", "Квиз: студия, табло, пульт, Дед-ведущий, зрители", rows, z=1)
    import sborka_ded
    face = L(A + "fc_grandfather_norm_c.png")
    sheet(ROOT + "/листы/Дед-ведущий, позы (19.12.2026).png", "Дед-ведущий квиза", [("было: позы Деда в игре", [(p, L(A + "ch_grandfather_%s.png" % p)) for p in ("point", "cross", "note", "paper")]),
        ("стало: 5 поз ведущего и 4 запасные", [(n, L(OUT + "ch_grandfather_" + n + ".png")) for n in sborka_ded.P])], z=5)
def mesta():
    P = ROOT + "/проба/"
    def sc(d, k): return Image.open(P + d + "/sc-" + k + ".png").convert("RGB").resize((320, 480), 0)
    rows = [("было в игре: «Трибуна» 30b, «Служебный вход» 40c и 60c, «Один шанс» 11a", [(k, sc("do", k)) for k in ("30b", "40c", "60c", "11a")]),
            ("стало (пробная копия игры, игра не менялась)", [(k, sc("posle", k)) for k in ("30b", "40c", "60c", "11a", "11a-1")]),
            ("файлы целиком 320x480: bg_stands, bg_service, bg_poster, bg_rink_kids (скамейка у льда, путь Деда); рядом образцы стиля bg_rink_side и bg_street", [(n, Image.open((OUT if n in ("bg_stands", "bg_service", "bg_poster", "bg_rink_kids") else A) + n + ".png")) for n in ("bg_stands", "bg_service", "bg_poster", "bg_rink_kids", "bg_rink_side", "bg_street")])]
    sheet(ROOT + "/листы/Места сцен, было и стало (19.12.2026).png", "Места сцен: трибуна, служебный вход, стена с афишей, скамейка у льда", rows, z=1)
if __name__ == "__main__": lica(); geroi(); kviz(); mesta()
