"""Сборка сдачи «3 на 3, 8 сторон»: чистка, точка опоры, красные наборы пятерых ребят, точка крюка, атласы и json. python3 sborka8.py
Атлас r3_<кто>_8dir.png: строки = стороны (s, se, e, ne, n, nw, w, sw), столбцы = кадры FRAMES, клетка 96x80, точка игрока (ноги) в клетке (48, 66)."""
import json, os, glob, sys, colorsys
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
from lezvie import deblade
import pravki
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = ROOT + "/ответы/"; A = ROOT + "/assets/"; os.makedirs(A, exist_ok=True)
OLD = "/home/user/Champs-edge/season-app/art/pixellab-dvor-3na3-19dec/assets/"
K = (24, 20, 37)
KIDS = ["sht", "val", "push", "rik", "yula"]; RIV = ["next0", "next1", "next2", "big0", "big1", "big2", "jan0", "jan1", "jan2"]
D8 = ["s", "se", "e", "ne", "n", "nw", "w", "sw"]
VX = {"s": (0, 1), "se": (1, 1), "e": (1, 0), "ne": (1, -1), "n": (0, -1), "nw": (-1, -1), "w": (-1, 0), "sw": (-1, 1)}
FRAMES = ["stand"] + ["run_%d" % i for i in range(8)] + ["windup", "shot", "pass"] + ["fall_%d" % i for i in range(8)]
CW, CH, AX, AY = 96, 80, 48, 66
OLDPOSES = ["stand", "skate_a", "glide", "skate_b", "brake", "windup", "shot", "pass", "recv", "poke", "stumble", "fall", "cheer", "sad", "shove", "spin", "belly", "sit", "tow"]
S8 = np.ones((3, 3))
def clean(im):
    a = np.array(im.convert("RGBA")).astype(int); al = a[..., 3] >= 128
    lab, n = ndi.label(al, structure=S8)
    if n > 1:   # мусор в стороне от фигуры: мелкие островки
        sz = ndi.sum(al, lab, range(1, n + 1)); main = lab == (1 + int(np.argmax(sz))); near = ndi.binary_dilation(main, iterations=3)
        for i in range(1, n + 1):
            m = lab == i
            if sz[i - 1] < 14 and not (m & near).any(): al &= ~m
            elif sz[i - 1] < 4: al &= ~m
    # снежные брызги от падения: мелкие почти белые пятна, вокруг которых в основном пусто
    wh = al & (a[..., :3].min(axis=2) > 185); lab, n = ndi.label(wh, structure=S8)
    for i in range(1, n + 1):
        m = lab == i
        if m.sum() > 45: continue
        ring = ndi.binary_dilation(m, structure=S8) & ~m
        if (~al[ring]).mean() >= 0.45: al &= ~m
    lab, n = ndi.label(al, structure=S8)
    if n > 1:
        sz = ndi.sum(al, lab, range(1, n + 1))
        for i in range(1, n + 1):
            if sz[i - 1] < 4: al &= ~(lab == i)
    rgb = a[..., :3]; d = np.abs(rgb - np.array(K)).sum(axis=2); rgb[(d < 60) & al] = K
    out = np.zeros(a.shape, dtype=np.uint8); out[..., :3] = rgb; out[..., 3] = al * 255; out[~al] = 0
    return Image.fromarray(out, "RGBA")
def hsv(a):
    r, g, b = [a[..., i] / 255.0 for i in range(3)]; mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b); d = mx - mn + 1e-9
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, d / (mx + 1e-9), mx
def to_red(im, ch):
    """жёлтые шапка, шарф и варежки -> красные (цвет соперника). Волосы Штанги (бледнее, только на голове) и косы Юлы (рыжее) остаются."""
    a = np.array(im).astype(int); h, s, v = hsv(a); al = a[..., 3] > 0
    lo = {"yula": 35.5, "push": 31.5, "sht": 33.0}.get(ch, 30.0)
    yel = al & (h >= lo) & (h <= 62) & (s >= 0.5) & (v > 0.55)
    if ch == "sht":
        pale = al & (h >= 36) & (h <= 62) & (s >= 0.3) & (s < 0.57) & (v > 0.85); ys, xs = np.nonzero(al); top = ys.min(); upright = (ys.max() - top) > 1.1 * (xs.max() - xs.min()) * 0.9
        rows = np.arange(a.shape[0])[:, None] > top + 20
        yel = (yel & ~pale) | (pale & rows & upright)
    g = a[..., 1]; t = np.clip((g - 130) / 95.0, 0, 1)
    for c, (l, hi) in enumerate(((162, 232), (38, 66), (51, 75))): a[..., c] = np.where(yel, l + (hi - l) * t, a[..., c])
    return Image.fromarray(a.astype(np.uint8), "RGBA")
def patch(im, ch, fr, d):
    """точечные правки цвета кодом: у ушанок соседа 2 и старшего 1 при падении появлялась белая подкладка; у Валенка в двух кадрах чужой цвет варежки и ботинок"""
    a = np.array(im).astype(int); al = a[..., 3] > 0; h, s, v = hsv(a)
    if ch in ("next1", "big0"):
        m = al & (v > 0.8) & (s < 0.32)
        for c, x in enumerate((218, 56, 66)): a[..., c] = np.where(m, x, a[..., c])
    if ch == "val" and d == "sw" and fr in ("shot", "pass"):
        m = al & ((h < 12) | (h > 340)) & (s > 0.5) & (v > 0.5)
        for c, x in enumerate((247, 194, 62)): a[..., c] = np.where(m, x, a[..., c])
        rows = np.arange(a.shape[0])[:, None] > np.nonzero(al.any(axis=1))[0].max() - 7
        m = al & rows & (h > 8) & (h < 34) & (s > 0.3) & (v > 0.3) & (v < 0.8)
        for c, x in enumerate((136, 146, 157)): a[..., c] = np.where(m, x, a[..., c])
    return Image.fromarray(a.astype(np.uint8), "RGBA")
def anchor(im):
    """точка игрока в стойке: середина головы по x, низ ног по y"""
    al = np.array(im)[..., 3] > 0; ys, xs = np.nonzero(al); top = ys.min(); hx = np.nonzero(al[top:top + 10].any(axis=0))[0]; ax = int(round((hx.min() + hx.max()) / 2.0))
    col = al[:, max(0, ax - 7):ax + 8]; ay = int(np.nonzero(col.any(axis=1))[0].max()); return ax, ay
def cell(im, ax, ay, warn=None):
    c = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); c.alpha_composite(im, (AX - ax, AY - ay))   # вылезшее за клетку обрезается
    al = np.array(im)[..., 3] > 0
    if warn is not None and im.size == (64, 64) and (al[0].any() or al[-1].any() or al[:, 0].any() or al[:, -1].any()): warn.append("край холста 64")
    return c
def hook(im, broom, lying=False):
    """точка крюка (середина крюка или щётки метлы), в точках клетки. Клюшка = самая длинная тонкая часть фигуры (тоньше 5 точек), крюк = её дальний от корпуса конец. None, если клюшка не найдена"""
    a = np.array(im).astype(int); al = a[..., 3] > 0; h, s, v = hsv(a)
    if not al.any(): return None
    if broom:   # щётка метлы: жёлто-оранжевое пятно (жилет краснее)
        br = al & (h >= 29) & (h < 52) & (s > 0.55) & (v > 0.75); lab, n = ndi.label(br, structure=S8)
        if n:
            sz = ndi.sum(br, lab, range(1, n + 1)); i = int(np.argmax(sz))
            if sz[i] >= 6: y2, x2 = np.nonzero(lab == i + 1); return (int(round(x2.mean())), int(round(y2.mean())))
    thick = ndi.binary_opening(al, structure=np.ones((5, 5))); thin = al & ~ndi.binary_dilation(thick, iterations=1)
    if not thick.any(): return None
    cy, cx = ndi.center_of_mass(thick); lab, n = ndi.label(thin, structure=S8); best = None
    for i in range(1, n + 1):
        m = lab == i
        if m.sum() < 8: continue
        yy, xx = np.nonzero(m); pts = np.stack([xx, yy], 1).astype(float); c = pts.mean(0); u, sv, vt = np.linalg.svd(pts - c); pr = (pts - c) @ vt[0]; ln = pr.max() - pr.min()
        sc = ln + 0.5 * np.abs(xx - cx).max()
        if ln >= 9 and (best is None or sc > best[0]): best = (sc, m)
    if best is None: return None
    m = best[1]; yy, xx = np.nonzero(m); dd = np.hypot(xx - cx, yy - cy); k = int(np.argmax(dd)); far = (xx[k], yy[k])
    Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]]; nf = np.hypot(X - far[0], Y - far[1])
    if broom:
        br = al & (h > 25) & (h < 50) & (s > 0.55) & (v > 0.75) & (nf < 11)
        if br.sum() >= 6: y2, x2 = np.nonzero(br); return (int(round(x2.mean())), int(round(y2.mean())))
        return (int(far[0]), int(far[1]))
    tip = m & (nf < 6); y2, x2 = np.nonzero(tip); return (int(round(x2.mean())), int(round(y2.mean())))
def index():
    idx = {}
    order = sorted(glob.glob(ROOT + "/вход/pachki8/*.json"), key=lambda f: (os.path.basename(f)[:2] in ("W2", "W3"), os.path.basename(f)))
    for f in order:
        n = os.path.basename(f)[:-5]
        if n.startswith("fix"): continue
        for i, (c, p, d, sh) in enumerate(json.load(open(f))):
            if p.endswith("fix"): continue
            idx[(c, p.split("_")[0], d)] = ("poses/%s_%02d.png" % (n, i), sh)
    pk = json.load(open(ROOT + "/вход/pick8.json"))
    for k, (n, i) in pk.items():
        c, p, d = k.split("_"); m = json.load(open(ROOT + "/вход/pachki8/%s.json" % n))[i]; idx[(c, p, d)] = ("poses/%s_%02d.png" % (n, i), m[3])
    return idx
def stand_src(ch, d):
    f = ROOT + "/вход/fix/%s_%s.png" % (ch, d); return f if os.path.exists(f) else O + "rot/%s_%s.png" % (ch, d)
def main():
    idx = index(); rep = []; meta = {"_": "атлас r3_<кто>_8dir.png: строка = сторона (dirs), столбец = кадр (frames), клетка cell, точка игрока (ноги) в клетке anchor. Рисовать: drawImage(атлас, col*96, row*80, 96, 80, sx-48, sy-66, 96, 80). hook: место крюка от точки игрока [dx, dy], dy вверх отрицательный; null: клюшка в кадре не найдена",
            "cell": [CW, CH], "anchor": [AX, AY], "dirs": D8, "frames": FRAMES, "game_pose": {"stand": "stand", "skate_a": "run_1", "glide": "run_3", "skate_b": "run_5", "windup": "windup", "shot": "shot", "pass": "pass", "fall": "fall_7"}, "chars": {}}
    for ch in KIDS + RIV:
        for tm in (["me", "riv"] if ch in KIDS else [""]):
            name = ch + ("_" + tm if tm else ""); at = Image.new("RGBA", (CW * len(FRAMES), CH * 8), (0, 0, 0, 0)); hooks = {}; boxes = {}
            for r, d in enumerate(D8):
                st = Image.open(stand_src(ch, d)).convert("RGBA"); ax, ay = anchor(clean(st)); hooks[d] = {}; boxes[d] = {}
                for c, fr in enumerate(FRAMES):
                    w = []
                    if fr == "stand": src, sh = stand_src(ch, d), [0, 0]
                    elif fr.startswith("run") or fr.startswith("fall"):
                        mv, i = fr.split("_"); sf = pravki.SFX.get((ch, d), ""); src, sh = O + "anim/%s_%s_%s%s_%02d.png" % (ch, mv, d, sf, int(i) + 1), [0, 0]
                        a0 = anchor(clean(Image.open(O + "anim/%s_%s_%s%s_00.png" % (ch, mv, d, sf)).convert("RGBA")))   # кадр 0 движения = исходная стойка: по ней точка опоры этого движения
                    else:
                        if (ch, fr, d) not in idx: rep.append("НЕТ %s %s %s" % (ch, d, fr)); continue
                        src, sh = idx[(ch, fr, d)]; src = O + src
                    if not os.path.exists(src): rep.append("НЕТ файла %s %s %s" % (ch, d, fr)); continue
                    im = patch(clean(Image.open(src).convert("RGBA")), ch, fr, d); bx, by = (a0 if "_" in fr else (ax, ay))
                    if fr in pravki.FALL:
                        f3 = clean(Image.open(O + "anim/%s_fall_%s%s_04.png" % (ch, d, sf)).convert("RGBA"))
                        im = pravki.tilt(pravki.older(clean(st), ch, d, rep), ax, ay, fr, f3, a0); bx, by = pravki.PAD + ax, pravki.PAD + ay; sh = [0, 0]
                    else: im = pravki.older(im, ch, d, rep, fr)
                    if (ch, fr, d) in pravki.EXT: im = pravki.extend(im); bx += 4; by += 4
                    if ch != "yula" and not ch.startswith("jan"): im = deblade(im)
                    if tm == "riv": im = pravki.red_fix(to_red(im, ch), im, ch, d)
                    cl = cell(im, bx + sh[0], by + sh[1], w); at.alpha_composite(cl, (c * CW, r * CH))
                    hk = hook(cl, ch.startswith("jan")); hooks[d][fr] = None if hk is None else [hk[0] - AX, hk[1] - AY]; bb = cl.getbbox(); boxes[d][fr] = list(bb) if bb else None
                    if tm != "riv":
                        if hk is None and not fr.startswith("fall"): rep.append("крюк не найден %s %s %s" % (ch, d, fr))
                        for x in w: rep.append("%s %s %s %s" % (x, ch, d, fr))
            approx = []
            for d in D8:   # крюк не найден (клюшка закрыта корпусом): взять с соседнего кадра этой стороны, иначе точку у ног
                last = None
                for fr in FRAMES:
                    if fr not in hooks[d]: continue
                    if fr.startswith("fall"):
                        if hooks[d][fr] is None: approx.append(d + " " + fr)
                        continue
                    if hooks[d][fr] is None:
                        hooks[d][fr] = list(last) if last else [-3 * VX[d][0], 1]; approx.append(d + " " + fr)
                    elif fr == "stand" or fr.startswith("run"): last = hooks[d][fr]
            at.save(A + "r3_%s_8dir.png" % name); meta["chars"][name] = {"atlas": "r3_%s_8dir.png" % name, "hook": hooks, "hook_approx": approx, "bbox": boxes}
    # старые 19 поз лицом к зрителю: отражены (крюк у левой ноги персонажа), лезвия убраны
    old = json.load(open(OLD + "r3_figs.json")); om = {"_": "прежние 19 поз лицом к зрителю, отражены по горизонтали (левый хват: крюк справа на экране), лезвия под валенками убраны. Кадр: ноги на нижней строке, середина по x = точка игрока, как раньше", "poses": OLDPOSES, "chars": {}}
    for name, info in old["chars"].items():
        ch = name.split("_")[0]; cw, chh = info["cell"]; stp = Image.new("RGBA", (cw * len(OLDPOSES), chh), (0, 0, 0, 0)); sizes = {}
        for n, p in enumerate(OLDPOSES):
            im = Image.open(OLD + "r3_%s_%s.png" % (name, p)).convert("RGBA")
            if ch != "yula" and not ch.startswith("jan"):
                w0 = im.width; im = deblade(im, loose=ch); bb = im.getbbox(); im = im.crop((0, bb[1], w0, bb[3]))   # ноги снова на нижней строке
            im = im.transpose(Image.FLIP_LEFT_RIGHT); im = pravki.front19(im, name, p, rep); im.save(A + "r3_%s_%s.png" % (name, p)); stp.paste(im, (n * cw + (cw - im.width) // 2, chh - im.height)); sizes[p] = list(im.size)
        stp.save(A + "r3_%s_strip.png" % name); om["chars"][name] = {"strip": "r3_%s_strip.png" % name, "cell": [cw, chh], "anchor": info["anchor"], "sizes": sizes}
    om["hook"] = {"_": "примерно, [x от середины, y от нижней строки]; x отражён относительно прежнего пакета", "stand": [14, -1], "skate_a": [13, -1], "glide": [14, -1], "skate_b": [14, -1], "brake": [10, -2], "pass": [23, -2], "recv": [10, 0], "poke": [26, 0], "shot": [-10, -5], "windup": [23, -36], "cheer": [14, -54]}
    meta["front19"] = om
    json.dump(meta, open(A + "r3_figs8.json", "w"), ensure_ascii=False, indent=1)
    print("\n".join(rep)); print("замечаний:", len(rep))
if __name__ == "__main__": main()
