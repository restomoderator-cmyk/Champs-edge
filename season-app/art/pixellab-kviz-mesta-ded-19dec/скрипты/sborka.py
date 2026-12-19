"""Сборка сдачи: лица (перенос точек PixelLab внутри маски), мальчик на льду, герой слалома, квиз, фоны.
Кодом: сетка 2x -> 1x, палитра, перенос точек из ответа внутри маски, обрезка. Ничего не дорисовано."""
import glob, json, shutil
from lib import *
import lica1
LOG = {}
ALT = ROOT + "/assets-na-vybor/"; os.makedirs(ALT, exist_ok=True)
# ---------- лица ----------
def patch(key, var, targets, rects=None, out=OUT, y0=None):
    fig, face, yy, R, _ = lica1.T[key]; y0 = yy if y0 is None else y0; R = rects or R
    src = down2(Image.open(OT + "lica/%s_%02d.png" % (key, var))); orig = down2(Image.open(ROOT + "/вход/" + key + "_vhod.png")); s = src.load(); o = orig.load()
    for t in targets:
        im = Image.open(A + t + ".png").convert("RGBA"); p = im.load(); n = 0; skip = 0
        for x0, ya, x1, yb in R:
            for y in range(ya, yb + 1):
                for x in range(x0, x1 + 1):
                    ty = y + y0
                    if ty >= im.height: continue
                    if s[x, y] == o[x, y]: continue
                    if p[x, ty] != o[x, y]: skip += 1; continue     # в этом файле тут другое (другая эмоция): не трогаем
                    p[x, ty] = s[x, y]; n += 1
        im.save(out + t + ".png"); im.resize((im.width * 2, im.height * 2), 0).save(K2 + t + ".png"); LOG[t] = {"изменено точек": n, "пропущено (в файле иначе)": skip, "ответ": "%s_%02d" % (key, var)}
def lica():
    patch("hero3_stern", 0, ["fc_hero3_stern_c", "fc_hero3_stern_o"])
    patch("kid_stern", 0, ["fc_kid_stern_c"]); patch("kid_stern", 0, ["fc_kid_stern_o"], rects=[(13, 9, 26, 11)])
    patch("hero4_wow_c", 0, ["fc_hero4_wow_c"]); patch("hero4_wow_o", 1, ["fc_hero4_wow_o"])
    patch("stand_emblema", 0, ["ch_stand_stand"])
    pr = [os.path.basename(f)[:-4] for f in sorted(glob.glob(A + "fc_prince_*.png") + glob.glob(A + "ch_prince_*.png"))]
    patch("prince_ushi", 0, pr)
    kg = [os.path.basename(f)[:-4] for f in sorted(glob.glob(A + "fc_king_*.png") + glob.glob(A + "ch_king_*.png"))]
    patch("king_veko", 0, kg, out=ALT)
    dd = [os.path.basename(f)[:-4] for f in sorted(glob.glob(A + "fc_dad_*.png") + glob.glob(A + "ch_dad_*.png"))]
    patch("dad_ushi", 0, dd, out=ALT)
# ---------- мальчик на льду ----------
BASE = [(0x18, 0x14, 0x25), (0x26, 0x2b, 0x44), (0x17, 0xa7, 0xb8), (0x0b, 0x5f, 0x6b), (0x2c, 0xe8, 0xf5), (0xff, 0xff, 0xff), (0xc0, 0xcb, 0xdc), (0xe8, 0xb7, 0x96), (0xc9, 0x8a, 0x5e)]
def kid():
    pal = sorted(set(BASE) | set(palette(A + "ice_f_stand.png")))
    M = {"ice_k_stand": "kid_d_00", "ice_k_pl": "kid_d_01", "ice_k_pr": "kid_d_02", "ice_k_shot": "kid_d_03", "ice_k_up": "kid_d_04", "ice_k_windup": "kid_d_05", "ice_k_squat": "kid_d_06", "ice_k_pass": "kid_d_07"}
    for n, src in M.items():
        im = clean(quant(Image.open(OT + "geroi/" + src + ".png"), pal)); b = im.getbbox()
        if b[3] < 54:   # коньки на нижнюю строку
            sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); sh.alpha_composite(im, (0, 54 - b[3])); im = sh
        save(n, im); LOG[n] = {"ответ": src, "рамка фигуры": im.getbbox()}
# ---------- герой слалома ----------
def slalom():
    M = {"sl_hero_stand": 0, "sl_hero_step": 1, "sl_hero_nohat": 2, "sl_hero_wave": 3}; fr = {}
    for n, i in M.items():
        im = Image.open(OT + "geroi/slalom_a_%02d.png" % i).convert("RGBA"); px = im.load()
        for y in range(im.height):
            for x in range(im.width): px[x, y] = px[x, y][:3] + (255,) if px[x, y][3] >= 128 else (0, 0, 0, 0)
        fr[n] = clean(im); save(n, fr[n])
    # шапка отдельно (трюк «шапка слетела»): верх кадра stand до низа отворота
    st = fr["sl_hero_stand"]; px = st.load(); top = st.getbbox()[1]
    def hair(y): return sum(1 for x in range(st.width) if px[x, y][3] and 40 < px[x, y][0] < 120 and px[x, y][1] < 75 and px[x, y][0] > px[x, y][2] + 15) >= 6
    y = top
    while y < 70 and not hair(y + 1): y += 1
    hat = st.crop((0, top, st.width, y + 1)); hb = hat.getbbox(); hat = hat.crop(hb); save("sl_hero_hat", hat); LOG["sl_hero_hat"] = {"место в кадре 72x104": [hb[0], top + hb[1]], "размер": hat.size}
# ---------- квиз ----------
def kviz():
    save("quiz_studio", Image.open(OT + "kviz/studio_c_00.png").convert("RGB")); save("quiz_studio_low", Image.open(OT + "kviz/studio_b_00.png").convert("RGB"))
    save("quiz_board", Image.open(OT + "kviz/board_c_00.png").convert("RGBA")); save("quiz_board_on", Image.open(OT + "kviz/board_c_01.png").convert("RGBA"))
    d = Image.open(OT + "kviz/desk_a_00.png").convert("RGBA"); d.save(K2 + "quiz_desk_ishodnik_120x56.png"); save("quiz_desk", clean(down2(d)))
    # зрители: ребята двора по пояс, вырезка из утверждённых кадров двора (yk_*), 28x22
    for k in ("sht", "val", "push", "rik", "yula"):
        ims = {f: Image.open(A + "yk_%s_%s.png" % (k, f)).convert("RGBA") for f in "acd"}; b = ims["a"].getbbox(); top = min(ims[f].getbbox()[1] for f in "acd"); cx = (b[0] + b[2]) // 2
        cut = b[1] + int((b[3] - b[1]) * 0.56)
        for f, nm in (("a", "a"), ("c", "b"), ("d", "c")):
            c = ims[f].crop((cx - 14, cut - 24, cx + 14, cut)); save("quiz_kid_%s_%s" % (k, nm), c)
def fony():
    for n, src in (("bg_stands", "stands_a_00"), ("bg_service", "service_a_00"), ("bg_poster", "poster_a_00"), ("bg_rink_kids", "bench_a_00")):
        im = Image.open(OT + "fon/" + src + ".png").convert("RGB"); im.save(OUT + n + ".png")
if __name__ == "__main__":
    lica(); kid(); slalom(); kviz(); fony()
    import sborka_ded
    for n, (src, low) in sborka_ded.P.items(): save("ch_grandfather_" + n, sborka_ded.build(src, low)); LOG["ch_grandfather_" + n] = {"ответ": src, "низ фигуры от": low}
    json.dump(LOG, open(ROOT + "/проверка.json", "w"), ensure_ascii=False, indent=1)
    for k, v in LOG.items(): print(k, v)
    print(len(os.listdir(OUT)), "файлов")
