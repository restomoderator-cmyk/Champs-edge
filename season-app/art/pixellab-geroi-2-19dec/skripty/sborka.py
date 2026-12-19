"""Сборка файлов игры из ответов PixelLab. Рисунок от PixelLab; кодом только: сетка 2x->1x, цвета к палитре игры,
снятие тёмной линии между волосами и лбом (лица без контура внутри), одна голова на все эмоции и позы, нарезка под размеры игры.
    python3 sborka.py  -> ../assets (имена и размеры как в игре), ../kadry-2x, ../проверка.json"""
import sys, os, glob, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from collections import Counter
import svod, lica
A = "/home/user/Champs-edge/season-app/assets/"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
K = (24, 20, 37)
HS = ["barbell", "dad", "anna", "prince", "cap", "king"]
HAIR = {"barbell": ["fee761", "faf1bc"], "dad": ["3c1c0f", "4d2a1c"], "anna": ["3c1c0f", "4c3426"], "prince": ["353535", "4c4b4b", "555252", "707070"],
        "cap": ["8b9bb4", "c0cbdc", "747f90"], "king": ["181818", "353535"]}
HAT = {"anna": ["ed70b7", "d05f9f"]}
SKIN = ["e8b796", "c98a5e", "c0997f", "614d3f", "e87d75"]
OFF = lica.OFF
EMOS = ["norm", "joy", "sad", "smirk", "stern", "wow"]
PICK = {}   # (герой, эмоция_рот) -> вариант 0/1; по умолчанию 0
TPICK = {}  # (герой, поза) -> вариант 0/1
if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), "vybor.json")):
    v = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "vybor.json")))
    PICK = {tuple(k.split("/")): x for k, x in v.get("lica", {}).items()}; TPICK = {tuple(k.split("/")): x for k, x in v.get("tela", {}).items()}
    IST_ = {tuple(k.split("/")): x for k, x in v.get("istochnik", {}).items()}
def hx(s): return tuple(int(s[i:i+2], 16) for i in (0, 2, 4))
def palette(h):
    c = Counter()
    for f in glob.glob(A + f"fc_{h}_*.png") + glob.glob(A + f"ch_{h}_*.png"):
        c.update(p[:3] for p in Image.open(f).convert("RGBA").get_flattened_data() if p[3] > 0)
    pal = [K, (255, 255, 255)]
    for k, v in c.most_common():
        if v >= 8 and min(abs(k[0]-q[0]) + abs(k[1]-q[1]) + abs(k[2]-q[2]) for q in pal) > 12: pal.append(k)
    return pal
def snap(im, pal):
    p = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = p[x, y]
            if not a: continue
            d, c = min((abs(r-q[0]) + abs(g-q[1]) + abs(b-q[2]), q) for q in pal)
            if d <= 45: p[x, y] = c + (255,)
    return im
IST = globals().get('IST_', {})
def frame(h, e):
    """Кадр лица 40x40 из ответа. Источник по умолчанию: наборы a и b круга l2; замены в vybor.json, раздел istochnik."""
    v = PICK.get((h, e), 0)
    if (h, e) in IST:
        pref, i, n = IST[(h, e)]
        return svod.down(f"{ROOT}/ответы/{pref}_{v*n+i:02d}.png")[0]
    for s in "ab":
        em = lica.SETS[s]
        if e in em:
            return svod.down(f"{ROOT}/ответы/{h}_lica_{s}_l2_{v*len(em)+em.index(e):02d}.png")[0]
TAGS = {}
def nb8(x, y, w, h):
    return [(x+i, y+j) for i in (-1, 0, 1) for j in (-1, 0, 1) if (i or j) and 0 <= x+i < w and 0 <= y+j < h]
def edge(p, x, y, w, h):
    """Точка на краю силуэта: рядом прозрачное или край холста сверху/с боков."""
    if x == 0 or x == w-1 or y == 0: return True
    return any(p[a, b][3] == 0 for a, b in nb8(x, y, w, h))
def bez_linii(im, orig, hair, stat):
    """Тёмная линия между волосами и кожей внутри головы (лица без контура внутри): вернуть цвет исходного спрайта (волосы или кожа)."""
    p = im.load(); o = orig.load(); w, h = im.size; fix = {}
    inner = [(x, y) for y in range(h) for x in range(w) if p[x, y][3] and p[x, y][:3] == K and not edge(p, x, y, w, h)]
    eyes = [y for x, y in inner if any(0 <= a < w and p[a, y][:3] == (255, 255, 255) and p[a, y][3] for a in (x-1, x+1))]
    top = min(eyes) if eyes else 0
    def col(x, y):
        oc = o[x, y]
        if oc[3] and oc[:3] in hair + SK: return oc
        below = p[x, y+1][:3] if y+1 < h else None
        return (below if below in SK else hair[0]) + (255,)
    for x, y in inner:
        oc = o[x, y]; n4 = [(x-1, y), (x+1, y), (x, y-1), (x, y+1)]
        nearhair = any(0 <= a < w and 0 <= b < h and p[a, b][:3] in hair for a, b in n4)
        if nearhair and (y < top or (oc[3] and sum(oc[:3]) >= 150 and oc[:3] in hair + SK)): fix[(x, y)] = col(x, y)
    grow = True
    while grow:
        grow = False
        for x, y in inner:
            if (x, y) not in fix and y < top - 1 and any(q in fix for q in nb8(x, y, w, h)): fix[(x, y)] = col(x, y); grow = True
    for (x, y), oc in fix.items(): p[x, y] = oc
    stat["снято_точек_линии_у_волос"] = stat.get("снято_точек_линии_у_волос", 0) + len(fix)
    return im
SK = [hx(s) for s in SKIN]
def build(h):
    pal = palette(h); hair = [hx(s) for s in HAIR[h]]; hat = [hx(s) for s in HAT.get(h, [])]; headcol = set(hair + hat + SK + [(255, 255, 255)])
    off = OFF.get(h, 0); stat = {}; out = {}
    def orig_top(e):
        return snap(Image.open(lica.vhod(h, e)).convert("RGBA").resize((40, 40), Image.NEAREST), pal)
    fr = {}
    names = [f"{e}_{m}" for e in EMOS for m in "co"] + ["norm_m"]
    for n in names:
        im = snap(frame(h, n), pal)
        if h != "king": im = bez_linii(im, orig_top(n), hair, stat)
        fr[n] = im
    base = fr["norm_c"]; bp = base.load()
    # область головы в кадре: цвета головы и тёмные точки рядом с ними
    def head_mask(im):
        p = im.load(); S = set()
        for y in range(40):
            for x in range(40):
                if p[x, y][3] and p[x, y][:3] != K and p[x, y][:3] not in clothes: S.add((x, y))
        H = set(S)
        for y in range(40):
            for x in range(40):
                if p[x, y][3] and (x, y) not in S and p[x, y][:3] not in clothes and any(q in S for q in nb8(x, y, 40, 40)): H.add((x, y))
        return H
    clothes = set()
    for f in glob.glob(A + f"ch_{h}_*.png"):
        clothes |= {p[:3] for p in Image.open(f).convert("RGBA").get_flattened_data() if p[3] > 0}
    def cols(f): return {p[:3] for p in snap(Image.open(f).convert("RGBA"), pal).get_flattened_data() if p[3] > 0}
    clothes = set()
    for f in glob.glob(A + f"ch_{h}_*.png"): clothes |= cols(f)
    for f in glob.glob(A + f"fc_{h}_*.png"): clothes -= cols(f)
    clothes -= headcol; clothes.discard(K)
    H = head_mask(base)
    # зона лица: где в исходных лицах игры не волосы (объединение по 12 лицам), без кромки
    F = set()
    for f in glob.glob(A + f"fc_{h}_*.png"):
        o = Image.open(f).convert("RGBA"); q = o.load()
        for y in range(o.height):
            for x in range(40):
                if q[x, y][3] and q[x, y][:3] not in hair + hat and y + off < 40: F.add((x, y + off))
    def deep(x, y):   # не ближе 3 точек к краю головы по бокам и сверху
        return all((x+i, y+j) in H for i in range(-3, 4) for j in range(-2, 1))
    sk = {}
    for x, y in H:
        if bp[x, y][:3] in SK: sk.setdefault(y, []).append(x)
    wmax = max(len(v) for v in sk.values()); chin = max(y for y, v in sk.items() if len(v) >= 0.6 * wmax)
    ey = [(x, y) for x, y in H if bp[x, y][:3] == K and not edge(bp, x, y, 40, 40) and any(bp[a, y][:3] == (255, 255, 255) for a in (x-1, x+1))]
    ex0 = min(x for x, y in ey) - 3; ex1 = max(x for x, y in ey) + 3; ey0 = min(y for x, y in ey) - 4
    F = {(x, y) for x, y in F if (x, y) in H and deep(x, y) and y <= chin - 1 and ex0 <= x <= ex1 and y >= ey0 and bp[x, y][:3] not in hair + hat}
    stat["зона_лица"] = [ex0, ey0, ex1, chin - 1]
    # шею не трогаем: ниже линии подбородка лицо не меняется (строка последней точки кожи лица: берём по ширине)
    fh = Image.open(A + f"fc_{h}_norm_c.png").height
    faces = {}
    for n in names:
        im = base.copy(); p = im.load(); q = fr[n].load(); d = 0
        for x, y in F:
            c = q[x, y]
            if c[3] and c[:3] not in hat + hair and c != p[x, y] and (y >= ey0 + 4 or c[:3] in SK or c[:3] == K or (h in ('cap',) and c[:3] in hair)): p[x, y] = c; d += 1
        # вне зоны лица кадр эмоции отличался от основы на столько точек (для справки)
        faces[n] = im
        fc = Image.new("RGBA", (40, fh), (0, 0, 0, 0)); fp = fc.load()
        for x, y in H:
            if 0 <= y - off < fh: fp[x, y - off] = p[x, y]
        out[f"fc_{h}_{n}.png"] = fc
        stat[n] = d
    # тела
    for f in sorted(glob.glob(A + f"ch_{h}_*.png")):
        pose = os.path.basename(f)[4+len(h):-4]; v = TPICK.get((h, pose), 0)
        b = snap(svod.down(f"{ROOT}/ответы/{h}_{pose}_{TTAG.get((h, pose), 't1')}_0{v}.png")[0], pal); p = b.load()
        om = Image.open(A + f"fc_{h}_norm_c.png").convert("RGBA").load()
        zone = set()
        for y in range(fh):
            for x in range(40):
                if om[x, y][3]:
                    for i in range(-2, 3):
                        for j in range(-2, 3):
                            if 0 <= x+i < 40 and 0 <= y+off+j < 84: zone.add((x+i, y+off+j))
        er = 0; hx0 = min(x for x, y in H); hx1 = max(x for x, y in H)
        if pose == "up": zone = {(x, y) for x, y in zone if hx0 - 1 <= x <= hx1 + 1}
        for x, y in zone:
            if y < 40 and p[x, y][3] and p[x, y][:3] not in clothes and (x, y) not in H:
                p[x, y] = (0, 0, 0, 0); er += 1
        for x, y in H: p[x, y] = bp[x, y]
        # дырки после стирания: где в кадре лица контур, вернуть контур
        for x, y in zone:
            if y < 40 and p[x, y][3] == 0 and bp[x, y][3] and bp[x, y][:3] == K: p[x, y] = K + (255,)
        out[os.path.basename(f)] = b; stat["тело_" + pose + "_стёрто"] = er
    return out, stat, faces
TTAG = {}
if __name__ == "__main__":
    os.makedirs(ROOT + "/assets", exist_ok=True); os.makedirs(ROOT + "/kadry-2x", exist_ok=True); allst = {}
    for h in (sys.argv[1:] or HS):
        out, st, _ = build(h); allst[h] = st
        for n, im in out.items():
            o = Image.open(A + n) if os.path.exists(A + n) else None
            assert o is None or o.size == im.size, n
            im.save(f"{ROOT}/assets/{n}"); im.resize((im.width*2, im.height*2), Image.NEAREST).save(f"{ROOT}/kadry-2x/{n}")
        print(h, len(out), json.dumps(st, ensure_ascii=False))
    json.dump(allst, open(ROOT + "/проверка.json", "w"), ensure_ascii=False, indent=1)
