"""Правки 19.12 днём для сборки «3 на 3, 8 сторон». Всё кодом, рисунок лиц: PixelLab (ответы big/ в папке правок).
- SFX: новые ленты бега и падения sw у Валенка и соседа 2 (новая стойка sw в три четверти).
- FALL: первые три кадра падения собраны из стойки той же стороны (наклон кодом): фигурка не разворачивается и лицо не меняется.
- older: лица старших ребят (big0..2) взрослее: лицо со стойки (inpaint) переносится во все кадры, где голова совпала; тон кожи во всех кадрах.
- red_fix: красные наборы: шапка Штанги со спины без светлой полоски, косы Юлы без красных точек.
- front19: то же лицо старших в прежних 19 позах; Пушка в огорчении без прищура."""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
P = "/home/user/pw/"
SFX = {("val", "sw"): "_p2", ("next1", "sw"): "_p2"}
FALL = ("fall_0", "fall_1", "fall_2"); PAD = 40
ANG = {"fall_0": 12, "fall_1": 28, "fall_2": 45}
K = (24, 20, 37)
def tilt(st, ax, ay, fr, f3, a0):
    """стойка, наклонённая вокруг ног в ту сторону, где фигурка лежит в кадре fall_3"""
    al = np.array(f3)[..., 3] > 0; ys, xs = np.nonzero(al); side = -1 if xs.mean() < a0[0] else 1   # -1: голова уходит влево
    c = Image.new("RGBA", (64 + 2 * PAD, 64 + 2 * PAD), (0, 0, 0, 0)); c.paste(st, (PAD, PAD))
    r = c.rotate(-side * ANG[fr], resample=Image.NEAREST, center=(PAD + ax, PAD + ay))
    dy = {"fall_0": 0, "fall_1": 1, "fall_2": 3}[fr]; dx = side * {"fall_0": 1, "fall_1": 2, "fall_2": 4}[fr]
    o = Image.new("RGBA", c.size, (0, 0, 0, 0)); o.paste(r, (dx, dy)); return o
# ---------- лица старших ----------
def skinmask(a):
    r, g, b = [a[..., i].astype(int) for i in range(3)]
    return (a[..., 3] > 0) & (r > 190) & (g > 120) & (g < 215) & (b > 90) & (b < 190) & (r - b > 40)
FACES = {}
def face(ch, d):
    k = (ch, d)
    if k in FACES: return FACES[k]
    FACES[k] = None; jf = P + "вход/big_%s_%s.json" % (ch, d); rf = P + "ответы/big/%s_%s_s1_00.png" % (ch, d)
    if os.path.exists(jf) and os.path.exists(rf):
        m = json.load(open(jf)); x0, y0 = m["origin"]; bx = m["box"]
        old = np.array(Image.open(P + "вход/big_%s_%s_vhod.png" % (ch, d)).convert("RGBA").resize((40, 40), Image.NEAREST))[bx[1]:bx[3] + 1, bx[0]:bx[2] + 1]
        new = np.array(Image.open(rf).convert("RGBA").resize((40, 40), Image.NEAREST))[bx[1]:bx[3] + 1, bx[0]:bx[2] + 1].copy()
        new[..., 3] = np.where(new[..., 3] >= 128, 255, 0); dk = np.abs(new[..., :3].astype(int) - np.array(K)).sum(axis=2) < 60; new[dk, :3] = K
        FACES[k] = (old, new, (x0 + bx[0], y0 + bx[1]))
    return FACES[k]
TONE = {}
def tone(ch):
    """как изменился главный тон кожи на лице анфас: тот же сдвиг во все кадры"""
    if ch not in TONE:
        f = face(ch, "s"); o, n = f[0], f[1]
        def main(a):
            m = skinmask(a); px = [tuple(p[:3]) for p in a[m]]; return np.array(max(set(px), key=px.count)).astype(float)
        TONE[ch] = main(n) / main(o)
    return TONE[ch]
def older(im, ch, d, rep, fr="stand"):
    if not ch.startswith("big"): return im
    a = np.array(im).copy(); done = None; f = face(ch, d)
    if f is not None:
        old, new, (fx, fy) = f; h, w = old.shape[:2]; best = (0, 0, 0)
        for dy in range(-16, 17):
            for dx in range(-16, 17):
                x, y = fx + dx, fy + dy
                if x < 0 or y < 0 or x + w > a.shape[1] or y + h > a.shape[0]: continue
                sc = (np.abs(a[y:y + h, x:x + w].astype(int) - old.astype(int)).sum(axis=2) < 40).mean()
                if sc > best[0]: best = (sc, x, y)
        if best[0] >= 0.72:
            sc, x, y = best; old_reg = a[y:y + h, x:x + w].copy(); a[y:y + h, x:x + w] = np.where((old_reg[..., 3:] > 0), new, old_reg); done = (x, y, w, h)
        else: rep.append("лицо старшего не перенесено %s %s %s (совпало %.2f)" % (ch, d, fr, best[0]))
    # тон кожи остальных точек (и всех кадров, где лицо не перенесено)
    m = skinmask(a)
    if done: x, y, w, h = done; m[y:y + h, x:x + w] = False
    t = tone(ch); a[m, :3] = np.clip(a[m, :3] * t, 0, 255).astype(np.uint8)
    # красные точки у глаз (были у старшего 1): красное внутри кожи -> кожа
    r, g, b = [a[..., i].astype(int) for i in range(3)]; red = (a[..., 3] > 0) & (r > 150) & (g < 90) & (b < 100)
    sk = skinmask(a); nb = ndi.convolve(sk.astype(int), np.ones((3, 3)), mode="constant")
    lab, n = ndi.label(red)
    for i in range(1, n + 1):
        mm = lab == i
        if mm.sum() <= 2 and nb[mm].min() >= 4:
            ys, xs = np.nonzero(ndi.binary_dilation(mm, iterations=1) & sk); a[mm, :3] = a[ys[0], xs[0], :3]
    return Image.fromarray(a, "RGBA")
# ---------- красные наборы ----------
def hsv(a):
    r, g, b = [a[..., i] / 255.0 for i in range(3)]; mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b); dd = mx - mn + 1e-9
    h = np.where(mx == r, ((g - b) / dd) % 6, np.where(mx == g, (b - r) / dd + 2, (r - g) / dd + 4)) * 60
    return h, dd / (mx + 1e-9), mx
def red_fix(red, yel, ch, d):
    if d not in ("n", "ne", "nw") or ch not in ("sht", "yula"): return red
    a = np.array(red).astype(int); y0 = np.array(yel).astype(int); al = a[..., 3] > 0; h, s, v = hsv(y0)
    if not al.any(): return red
    ys, xs = np.nonzero(al)
    if (ys.max() - ys.min()) < 1.0 * (xs.max() - xs.min()): return red   # лежит
    top = ys.min(); rows = np.arange(a.shape[0])[:, None]
    if ch == "sht":   # светлая полоска под шапкой со спины (принималась за чёлку): в цвет шапки
        pale = al & (h >= 36) & (h <= 62) & (s >= 0.25) & (s < 0.6) & (v > 0.8) & (rows <= top + 22)
        g = y0[..., 1]; t = np.clip((g - 130) / 95.0, 0, 1)
        for c, (l, hi) in enumerate(((162, 232), (38, 66), (51, 75))): a[..., c] = np.where(pale, l + (hi - l) * t, a[..., c])
    if ch == "yula":   # косы: ниже шапки возле рыжего ничего не красить
        braid = al & (h >= 16) & (h < 35.5) & (s > 0.5) & (v > 0.6); near = ndi.binary_dilation(braid, iterations=2) & (rows > top + 11)
        ch_ = (np.abs(a[..., :3] - y0[..., :3]).sum(axis=2) > 0) & near
        a[ch_] = y0[ch_]
        # жёлтые блики кос -> рыжий кос
        bl = ch_ & (h >= 35.5)
        if braid.any():
            col = y0[braid][:, :3]; main = np.median(col, axis=0); a[bl, :3] = main
    return Image.fromarray(a.astype(np.uint8), "RGBA")
# ---------- прежние 19 поз ----------
def front19(im, name, p, rep):
    ch = name.split("_")[0]
    if ch == "push" and p == "sad":
        import push_sad; im = im.copy(); px = im.load(); push_sad.patch(im); return im
    if ch.startswith("big"):
        c = Image.new("RGBA", (im.width + 40, im.height + 40), (0, 0, 0, 0)); c.paste(im, (20, 20))
        o = older(c, ch, "f19" if face(ch, "f19") else "s", rep, "прежняя " + p); return o.crop((20, 20, 20 + im.width, 20 + im.height))
    return im

# ---------- клюшка, срезанная краем холста 64: продолжить на 2 точки по её наклону ----------
EXT = {("next0", "windup", "sw"), ("big0", "shot", "n")}
def extend(im, n=2):
    a = np.array(im); H, W = a.shape[:2]; o = np.zeros((H + 8, W + 8, 4), dtype=np.uint8); o[4:4 + H, 4:4 + W] = a
    def line(get, put, size):
        e0 = np.nonzero(get(0)[..., 3] > 0)[0]; e3 = np.nonzero(get(3)[..., 3] > 0)[0]
        if not len(e0) or len(e0) > 5: return
        near = e3[np.abs(e3 - e0.mean()) < 8]; step = (e0.mean() - near.mean()) / 3.0 if len(near) else 0
        for k in range(1, n + 1):
            for i in e0:
                j = int(round(i + step * k))
                if 0 <= j < size: put(k, j, get(0)[i])
    def setp(y, x, v): o[y, x] = v
    line(lambda k: a[k], lambda k, j, v: setp(4 - k, 4 + j, v), W)                 # верх
    line(lambda k: a[H - 1 - k], lambda k, j, v: setp(4 + H - 1 + k, 4 + j, v), W)   # низ
    line(lambda k: a[:, k], lambda k, j, v: setp(4 + j, 4 - k, v), H)               # лево
    line(lambda k: a[:, W - 1 - k], lambda k, j, v: setp(4 + j, 4 + W - 1 + k, v), H)   # право
    return Image.fromarray(o, "RGBA")
