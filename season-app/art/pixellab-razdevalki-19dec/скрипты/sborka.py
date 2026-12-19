"""Сборка сдачи раздевалок (19.12.2026). Рисунки PixelLab, здесь только сборка: выбор ответа, перенос кусков между ответами, перекраска света тоннеля в цвет клуба так, как это делает игра, вырезка слоёв, замер точек опоры."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from igra import *
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = ROOT + "/ответы/"; OUT = ROOT + "/assets/"; os.makedirs(OUT, exist_ok=True)
def L(p): return Image.open(O + p).convert("RGB")
LOCK = (79, 73, 123, 185)  # место героя: как room_locker_empty.png в игре (44 на 112, ставится в 79,73)
META = {}
def diffmask(a, b, t=24): return np.abs(np.array(a).astype(int) - np.array(b).astype(int)).sum(2) > t
def jersey(im, test):
    """точки опоры свитеров в четырёх местах: середина груди"""
    a = np.array(im); out = []
    for x0, x1 in ((80, 122), (124, 166), (168, 210), (212, 256)):
        ys, xs = np.where(np.apply_along_axis(lambda c: test(*hsl(*[int(v) for v in c])), 2, a[80:170, x0:x1]))
        out.append([int(x0 + (xs.min() + xs.max() + 1) // 2), int(80 + ys.min()), int(80 + ys.max())])
    return out
def nine(src, box, dst, b=4):
    """рамку экрана растянуть до нужного размера: углы и края как есть, середина заливкой"""
    s = src.crop(box); w, h = s.size; W, H = dst[2] - dst[0], dst[3] - dst[1]; o = Image.new("RGB", (W, H), s.getpixel((b + 1, b + 1)))
    for sx, dx, ww in ((0, 0, b), (w - b, W - b, b)):
        for sy, dy, hh in ((0, 0, b), (h - b, H - b, b)): o.paste(s.crop((sx, sy, sx + ww, sy + hh)), (dx, dy))
        o.paste(s.crop((sx, b, sx + b, b + 1)).resize((b, H - 2 * b), 0), (dx, b))
    for sy, dy in ((0, 0), (h - b, H - b)): o.paste(s.crop((b, sy, b + 1, sy + b)).resize((W - 2 * b, b), 0), (b, dy))
    return o
def room(tint, folder, warm, test, cold_rows=None, cal=None, screen=None, calpatch=None, lock_fix=True):
    w = L(f"{folder}/{warm}"); c = L(f"{folder}/cold_a_00.png"); fix = L(f"{folder}/fix_a_00.png") if os.path.exists(O + f"{folder}/fix_a_00.png") else None
    if cold_rows:  # холодный свет только в верхней части, ниже тёплый рисунок без изменений
        c2 = w.copy(); c2.paste(c.crop((0, 0, 320, cold_rows)), (0, 0)); c = c2
    if calpatch:  # кусок стены с календарём из правки
        for im in (w, c): im.paste(fix.crop(calpatch), calpatch[:2])
    if screen:  # экран календаря растянут под девять клеток игры
        box, dst = screen
        for im in (w, c): im.paste(fix.crop((262, 70, 314, 129)) if im is w else im.crop((262, 70, 314, 129)), (262, 70))
        for im in (w, c): im.paste(nine(fix, box, dst), dst[:2])
    lw = w.crop(LOCK); lc = c.crop(LOCK)
    if lock_fix:  # место героя без подарков: изменённые правкой точки
        base = L(f"{folder}/{warm}"); m = diffmask(fix.crop(LOCK), base.crop(LOCK), 12); fa = np.array(fix.crop(LOCK))
        for im in (lw, lc):
            a = np.array(im); a[m] = fa[m]; im.paste(Image.fromarray(a))
    key = tint or "ded"
    if tint and tint != "stal":  # у «Сталеваров» бирюзовый второй цвет клуба, свет тоннеля остаётся бирюзовым
        # свет тоннеля внизу: бирюзовый у художницы, игра красит его в цвет клуба; красим так же
        w = recolor(w, tint, box=(0, 292, 320, 480), wide=tint == "med"); c = recolor(c, tint, box=(0, 292, 320, 480), wide=tint == "med")
    w.save(OUT + f"room_{key}_warm.png"); c.save(OUT + f"room_{key}_cold.png"); lw.save(OUT + f"room_{key}_locker_empty.png"); lc.save(OUT + f"room_{key}_locker_empty_cold.png")
    j = jersey(w, test)
    META[key] = {"files": [f"room_{key}_warm.png", f"room_{key}_cold.png"], "locker_empty": [f"room_{key}_locker_empty.png", f"room_{key}_locker_empty_cold.png"], "locker_xy": [79, 73],
                 "jersey_center_x_top_bottom": j, "number_xy": [j[0][0] + 0.5, j[0][1] + 8], "sponsor_x": [q[0] - 5 for q in j[1:]], "sponsor_y": j[1][1] + 8,
                 "calendar_xy": cal or [267, 76], "bench_seat_y": 184, "recolor": False}
room("up", "zvezda", "z1_a_00.png", lambda h, s, l: (h < 12 or h > 345) and s > 0.5 and 0.35 < l < 0.7, cal=[271, 76], screen=((276, 83, 312, 114), (267, 71, 317, 127)))
room("stal", "stal", "s1_a_00.png", lambda h, s, l: 14 < h < 32 and s > 0.7 and l > 0.45)
room("med", "med", "m1_a_00.png", lambda h, s, l: 250 < h < 275 and s > 0.35, cal=[268, 69], calpatch=(254, 61, 316, 146), lock_fix=False)
room("", "ded", "d1_a_00.png", lambda h, s, l: 178 < h < 192 and s > 0.6 and l > 0.5, cold_rows=130)
# чужая раздевалка 2: свитера остаются бирюзовыми, игра красит их в цвет клуба героя (как bg_away.png). Остальное из-под перекраски убрано
a = L("away2/a1_a_00.png"); tm = teal_mask(a); p = np.array(a); ys, xs = np.where(tm); n = 0
for y, x in zip(ys, xs):
    if not (150 <= y <= 185 and 50 <= x <= 265):
        h, s, l = hsl(*[int(v) for v in p[y, x]]); p[y, x] = rgb(h, 0.24, l); n += 1
Image.fromarray(p).save(OUT + "bg_away2.png"); META["away2"] = {"file": "bg_away2.png", "camera_as": "ACAM.away", "recolor": "kitTint(key), как bg_away.png", "teal_px_jerseys": int(len(ys) - n), "teal_px_removed": n}
L("akad/k2_a_00.png").save(OUT + "bg_academy.png"); META["academy"] = {"file": "bg_academy.png", "camera_as": "ACAM.away", "recolor": False}
# прощание
f = Image.open(O + "farewell/f1_a_00.png").convert("RGBA"); f.save(OUT + "room_farewell.png")
r = Image.new("RGBA", f.size, (0, 0, 0, 0)); fp = f.load(); rp = r.load()
for y in range(f.height):
    for x in range(f.width):
        c = fp[x, y]
        if c[3] and x + y >= (266 - 216) + (184 - 128) - 2 and 46 <= x <= 63 and y >= 40 and sum(c[:3]) < 200: rp[x, y] = c
r.save(OUT + "room_farewell_ribbon.png")
META["farewell"] = {"files": ["room_farewell.png", "room_farewell_ribbon.png"], "size": [80, 64], "draw_xy": [216, 128], "face_xy": [254, 152], "candle_flame_xy": [288, 170]}
json.dump(META, open(OUT + "rooms.json", "w"), ensure_ascii=False, indent=1); print(json.dumps(META, ensure_ascii=False, indent=1))
