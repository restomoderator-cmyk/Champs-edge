"""Сборка сдачи: чистка, контур #181425, обрезка (ноги на нижней строке, середина по x), красная команда для пятерых ребят, ленты и json. python3 sborka.py"""
import json, os, glob
from PIL import Image
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = ROOT + "/ответы/"; A = ROOT + "/assets/"; os.makedirs(A, exist_ok=True)
K = (24, 20, 37)
KIDS = ["sht", "val", "push", "rik", "yula"]; RIV = ["next0", "next1", "next2", "big0", "big1", "big2", "jan0", "jan1", "jan2"]
POSES = ["stand", "skate_a", "glide", "skate_b", "brake", "windup", "shot", "pass", "recv", "poke", "stumble", "fall", "cheer", "sad", "shove", "spin", "belly", "sit", "tow"]
PICK = json.load(open(ROOT + "/вход/pick.json")) if os.path.exists(ROOT + "/вход/pick.json") else {}   # замены кадров: "sht_cheer": "figs/fix1_03.png"
def clean(im, white_ok=False, outline=True):
    a = np.array(im.convert("RGBA")).astype(int); al = a[..., 3] >= 128
    for _ in range(2):   # белая кайма от вырезания фона
        if white_ok: break
        pad = np.pad(al, 1); nb = (~pad[:-2, 1:-1]) | (~pad[2:, 1:-1]) | (~pad[1:-1, :-2]) | (~pad[1:-1, 2:])
        wh = al & nb & (a[..., :3].min(axis=2) > 228); al &= ~wh
    # одиночные точки
    pad = np.pad(al, 1); cnt = pad[:-2, 1:-1].astype(int) + pad[2:, 1:-1] + pad[1:-1, :-2] + pad[1:-1, 2:]; al &= cnt > 0
    rgb = a[..., :3]
    d = np.abs(rgb - np.array(K)).sum(axis=2); rgb[(d < 70) & al] = K   # тёмные оттенки контура в один цвет
    if outline:
        pad = np.pad(al, 1); edge = al & ((~pad[:-2, 1:-1]) | (~pad[2:, 1:-1]) | (~pad[1:-1, :-2]) | (~pad[1:-1, 2:])); rgb[edge] = K
    out = np.zeros(a.shape, dtype=np.uint8); out[..., :3] = rgb; out[..., 3] = al * 255; out[~al] = 0
    return Image.fromarray(out, "RGBA")
def crop_feet(im):
    """ноги на нижней строке, середина холста остаётся серединой"""
    bb = im.getbbox(); cx = im.width // 2; hw = max(cx - bb[0], bb[2] - cx)
    return im.crop((cx - hw, bb[1], cx + hw, bb[3]))
def to_red(im, masks):
    """жёлтые шапка, шарф, варежки -> красные. masks: (где в рисунке кода цвет команды, где волосы): точка красится, если она жёлтая и ближе к цвету команды, чем к волосам"""
    from scipy.ndimage import distance_transform_edt as edt
    team, hair = masks; dT = edt(~team); dH = edt(~hair) if hair.any() else np.full(team.shape, 99.0)
    a = np.array(im).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    yel = (a[..., 3] > 0) & (r > 170) & (g > 120) & (b < 0.45 * r) & (g > 0.6 * r) & (dT <= 3.5) & (dT <= dH)
    t = np.clip((g - 150) / 75.0, 0, 1)
    nr = (162 + (232 - 162) * t); ng = (38 + (66 - 38) * t); nb = (51 + (75 - 51) * t)
    for ch, n in ((0, nr), (1, ng), (2, nb)): a[..., ch] = np.where(yel, n, a[..., ch])
    return Image.fromarray(a.astype(np.uint8), "RGBA")
HAIR = {"sht": (254, 231, 97), "yula": (254, 174, 52)}
def team_mask(ch, pose, size, src_xy):
    me = np.array(Image.open(ROOT + "/вход/figs2/%s_me_%s.png" % (ch, pose)).convert("RGBA")).astype(int); rv = np.array(Image.open(ROOT + "/вход/figs2/%s_riv_%s.png" % (ch, pose)).convert("RGBA")).astype(int)
    m = np.abs(me - rv).sum(axis=2) > 0
    h = (np.abs(rv[..., :3] - np.array(HAIR[ch])).sum(axis=2) < 12) & (rv[..., 3] > 0) if ch in HAIR else np.zeros(m.shape, bool)
    x0, y0 = src_xy; return m[y0:y0 + size, x0:x0 + size], h[y0:y0 + size, x0:x0 + size]
def src_xy(ch, pose, cw):
    im = Image.open(ROOT + "/вход/figs2/%s%s_%s.png" % (ch, "_me" if ch in KIDS else "", pose)); bb = im.getbbox(); fy = cw - 3
    return ((bb[0] + bb[2]) // 2 - cw // 2, bb[3] - fy - 1) if pose in ("fall", "belly") else (64 - cw // 2, 110 - fy)
def frames():
    idx = {}
    for f in glob.glob(ROOT + "/вход/pachki/*.json"):
        n = os.path.basename(f)[:-5]
        if n == "test": continue
        for i, (c, p) in enumerate(json.load(open(f))):
            if not n.endswith("_A") or (c + "_A") == n or n[:-1].endswith("_A"): idx[(c, p)] = "figs/%s_%02d.png" % (n, i)
    idx.update({("sht", p): "figs/sht_A2_%02d.png" % i for i, p in enumerate(POSES[:16])})
    for k, v in PICK.items(): c, p = k.split("_", 1); idx[(c, p)] = v
    return idx
def main():
    idx = frames(); meta = {"_": "кадр: ноги на нижней строке, середина по x = точка игрока; рисовать как r3Fig: drawImage(fr, sx - round(w/2), sy + 1 - h)", "poses": POSES, "chars": {}}
    for ch in KIDS + RIV:
        teams = ["me", "riv"] if ch in KIDS else [""]
        for tm in teams:
            name = ch + ("_" + tm if tm else ""); fr = {}
            for p in POSES:
                raw = Image.open(O + idx[(ch, p)]).convert("RGBA"); cw = raw.width
                if ch == "sht" and "A2" in idx[(ch, p)]:   # куртка Штанги в этой пачке ушла в синий: вернуть бирюзу, как у yk_sht
                    a = np.array(raw).astype(int); m = (a[..., 3] > 0) & (a[..., 2] > 150) & (a[..., 0] < 90) & (a[..., 2] - a[..., 1] > 15)
                    a[..., 0] = np.where(m, a[..., 0] + 25, a[..., 0]); a[..., 1] = np.where(m, a[..., 1] + 19, a[..., 1]); a[..., 2] = np.where(m, a[..., 2] - np.maximum(0, a[..., 2] - 200) // 4, a[..., 2]); raw = Image.fromarray(a.astype(np.uint8), "RGBA")
                if tm == "riv": raw = to_red(raw, team_mask(ch, p, cw, src_xy(ch, p, cw)))
                im = crop_feet(clean(raw, white_ok=(ch in ("yula", "next2"))))
                im.save(A + "r3_%s_%s.png" % (name, p)); fr[p] = im
            cw = max(i.width for i in fr.values()); chh = max(i.height for i in fr.values()); cw += cw % 2
            st = Image.new("RGBA", (cw * len(POSES), chh), (0, 0, 0, 0))
            for n, p in enumerate(POSES): st.paste(fr[p], (n * cw + (cw - fr[p].width) // 2, chh - fr[p].height))
            st.save(A + "r3_%s_strip.png" % name)
            meta["chars"][name] = {"strip": "r3_%s_strip.png" % name, "cell": [cw, chh], "anchor": [cw // 2, chh - 1], "sizes": {p: list(fr[p].size) for p in POSES}}
    json.dump(meta, open(A + "r3_figs.json", "w"), ensure_ascii=False, indent=1)
def lowres(im):   # ответ 2x -> 1x
    return im.resize((im.width // 2, im.height // 2), Image.NEAREST)
def hue_swap(im, main, dark, lite):
    a = np.array(im).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (a[..., 3] > 0) & (g > r + 30) & (b > r + 30)
    v = (g + b) / 2.0; t = np.clip((v - 95) / (175 - 95), 0, 1); u = np.clip((v - 175) / 60, 0, 1)
    for ch in range(3):
        n = dark[ch] + (main[ch] - dark[ch]) * t; n = n + (lite[ch] - main[ch]) * u; a[..., ch] = np.where(m, n, a[..., ch])
    return Image.fromarray(a.astype(np.uint8), "RGBA")
def items():
    V = ROOT + "/вход/items/"; meta = json.load(open(V + "items.json")); out = {}
    src = {}
    for k in "ABF":
        for i, n in enumerate(json.load(open(V + "pachka_%s.json" % k))): src[n] = "items/%s_%02d.png" % (k, i)
    src["rk_can_5"] = "figs/fix1_04.png"; src["rk_keeper_gear"] = "figs/fix1_05.png"
    for n, f in src.items():
        fan = n.startswith("r3_fan"); im = clean(Image.open(O + f), white_ok=True, outline=fan)
        if fan: im = crop_feet(im)
        im.save(A + n + ".png"); out[n] = {"size": list(im.size), "place": "ноги на нижней строке, середина по x: (R3FANX[n], 97)" if fan else meta[n][1], "what": meta[n][0]}
    g = clean(Image.open(O + "items/C_goal_00.png"), white_ok=True, outline=False); g.save(A + "rk_goal.png"); ga = np.array(g).astype(int); red = (ga[..., 3] > 0) & (ga[..., 0] > 150) & (ga[..., 1] < 120)
    cols = np.nonzero(red.sum(axis=0) > g.height * 0.4)[0]; rws = np.nonzero(red.sum(axis=1) > g.width * 0.4)[0]; fm = np.zeros(red.shape, bool)
    lc = cols[cols < 80]; rc = cols[cols >= 80]; fm[:, max(0, lc.min() - 1):lc.max() + 2] = True; fm[:, rc.min() - 1:rc.max() + 2] = True; fm[:rws.max() + 2, :] = True
    fr = ga.copy(); fr[~fm] = 0; nt = ga.copy(); nt[fm] = 0; Image.fromarray(fr.astype(np.uint8), "RGBA").save(A + "rk_goal_frame.png"); Image.fromarray(nt.astype(np.uint8), "RGBA").save(A + "rk_goal_net.png")
    out["rk_goal"] = {"size": list(g.size), "place": "рисовать в (80, 48): рама 88..232 x 52..104, как в rkPaint. rk_goal_net (сетка) рисовать до нижних мишеней и вратаря, rk_goal_frame (стойки, перекладина, снег) после них; rk_goal это оба слоя вместе"}
    l = clean(Image.open(O + "items/C_lamp_00.png"), white_ok=True, outline=False); l.save(A + "rk_lamp_on.png")
    a = np.array(l).astype(int); m = (a[..., 3] > 0) & (a[..., 0] > 200) & (a[..., 1] > 170) & (a[..., 2] < 200) ; a[m] = [90, 105, 136, 255]; m2 = (a[..., 3] > 0) & (a[..., :3].min(axis=2) > 235) & (np.arange(a.shape[0])[:, None] > 40) & (np.arange(a.shape[0])[:, None] < 62); a[m2] = [139, 155, 180, 255]
    Image.fromarray(a.astype(np.uint8), "RGBA").save(A + "rk_lamp_off.png"); out["rk_lamp_on"] = out["rk_lamp_off"] = {"size": list(l.size), "place": "рисовать в (266, -4): столб 302..306, плафон 282..294 x 47..54, как в rkPaint"}
    json.dump(out, open(A + "items.json", "w"), ensure_ascii=False, indent=1)
def light(name, lx, ly, cx, cy, rad, y0, W=320, H=500):
    """слой света фонаря: тот же радиальный свет, что в коде, но ступенями (4 тона), без плавного перехода"""
    yy, xx = np.mgrid[0:H, 0:W]
    # приближение радиального градиента кода: от точки у плафона к пятну на льду
    d = np.hypot(xx - cx, yy - cy) / rad; al = np.where(d < 0.5, 0.5 - 0.7 * d, np.maximum(0, 0.15 - 0.3 * (d - 0.5))); al[yy < y0] = 0
    st = np.round(al * 32) / 32.0; out = np.zeros((H, W, 4), np.uint8); out[..., 0] = 254; out[..., 1] = 231; out[..., 2] = 97; out[..., 3] = (st * 255).astype(np.uint8)
    Image.fromarray(out, "RGBA").save(A + name)
def bgs():
    Image.open(O + "bg/r3_a_00.png").convert("RGB").save(A + "yard_rink.png"); Image.open(O + "bg/rk_a_00.png").convert("RGB").save(A + "rk_yard.png"); Image.open(O + "bg/duel_b_00.png").convert("RGB").save(A + "duel_rink.png")
    light("yard_rink_light.png", 285, 40, 250, 150, 300, 30); light("rk_yard_light.png", 288, 56, 250, 170, 270, 40)
def duel():
    names = ["ready", "skate_a", "skate_b", "aim", "windup", "shot", "joy", "sad"]; fr = []
    for i, n in enumerate(names):
        im = lowres(Image.open(O + "duel/sh_%s_%02d.png" % ("AB"[i // 4], i % 4)).convert("RGBA")); a = np.array(im)
        pale = (a[..., 3] > 0) & (a[..., :3].min(axis=2) > 170) & (np.arange(64)[:, None] >= 57); a[pale] = 0   # бледный блик под коньками
        im = clean(Image.fromarray(a, "RGBA"), white_ok=True, outline=False); fr.append(im)
    info = {"_": "бросающий со спины, холст 64x64. Набор без буквы: клюшка СПРАВА (как ждёт код, это зеркало); набор _l: клюшка слева (левый хват, как нарисовано). anchor: точка между коньками", "frames": names, "cell": [64, 64], "sets": {}}
    for sfx, flip in (("", True), ("_l", False)):
        fs = [f.transpose(Image.FLIP_LEFT_RIGHT) if flip else f for f in fr]
        for tint, cols in (("", None), ("_red", ((228, 59, 68), (158, 40, 53), (246, 117, 122))), ("_blue", ((59, 85, 184), (38, 58, 133), (110, 140, 230)))):
            if sfx and tint: continue
            st = Image.new("RGBA", (64 * 8, 64), (0, 0, 0, 0))
            for i, f in enumerate(fs):
                g = hue_swap(f, *cols) if cols else f; g.save(A + "duel_shooter%s%s_%s.png" % (sfx, tint, names[i])); st.paste(g, (i * 64, 0))
            st.save(A + "duel_shooter%s%s_strip.png" % (sfx, tint))
        a = np.array(fs[0]); ys, xs = np.nonzero(a[:12, :, 3]); cx = int(round(xs.mean())); hooks = {}
        for i, f in enumerate(fs):
            b = np.array(f)[..., 3] > 0; rows = np.nonzero(b.any(axis=1))[0]; bot = rows.max(); xs2 = np.nonzero(b[bot - 3:bot + 1].any(axis=0))[0]
            hooks[names[i]] = [int(xs2.max() if flip else xs2.min()), int(bot)]
        info["sets"]["duel_shooter" + sfx] = {"anchor": [cx, 59], "blade_tip_low": hooks}
    fs[0].transpose(Image.FLIP_LEFT_RIGHT).save(A + "duel_shooter.png")
    json.dump(info, open(A + "duel_shooter.json", "w"), ensure_ascii=False, indent=1); print(json.dumps(info["sets"]))
if __name__ == "__main__": main(); items(); bgs(); duel()
