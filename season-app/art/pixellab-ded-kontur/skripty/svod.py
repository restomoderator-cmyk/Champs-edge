"""Сведение: из ответа PixelLab берётся ТОЛЬКО контур (новые тёмные точки #181425 и срезанные точки кромки).
Всё остальное в кадре остаётся от исходного Деда точка в точку, поэтому лицо, нос, глаза, борода, цвета не меняются вообще.
- 19 лиц: силуэт у всех одинаков, контур снят с утверждённого ded_kontur_norm (проба 19.12 01-33) и перенесён на все.
- 21 кадр рта: то же, но низ бороды (строки 25-29) у 13 кадров другой; там контур от PixelLab (k1_rot), по одному ответу на форму.
- 5 тел: голова (строки 0-25) как у лиц, ниже контур от PixelLab (k1_tela; cross из пробы, k1_cross_02).
- 95 сборок: исходная сборка + контур её тела (сборка и была кодом: тело + отличия лица).
- анимации кивок и «нет»: кадр 0 = тело cross; кадры 1-8 контур от PixelLab (k1_anim1..4).
Из двух вариантов ответа берётся тот, где контур замкнут лучше. Печатает проверку по каждому кадру."""
import os, sys, glob, json
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G = "/home/user/Champs-edge/season-app/art/pixellab-geroi-v2/"
PROBA = "/home/user/champs-edge-files/Рисунки (свои)/PixelLab Дед с контуром, проба (19.12.2026 01-33)/"
DK = (0x18, 0x14, 0x25); TAN = (0xC9, 0x8A, 0x5E)
PAL = [(0xC0,0xCB,0xDC),(0xE8,0xB7,0x96),(0x3A,0x44,0x66),(0x74,0x7F,0x90),(0x26,0x2B,0x44),DK,(0xF6,0xF7,0xF8),TAN,(0xE4,0x3B,0x44),(255,255,255),(0xCB,0x9C,0x7C),(0x30,0x38,0x5A),(0x7A,0x8A,0x3A)]
def near(p): return min(PAL, key=lambda c: sum((a-b)**2 for a, b in zip(c, p[:3])))
def svesti(f):
    a = Image.open(f).convert("RGBA"); w, h = a.size; o = Image.new("RGBA", (w//2, h//2), (0,0,0,0))
    for y in range(h//2):
        for x in range(w//2):
            ps = [a.getpixel((2*x+i, 2*y+j)) for i in (0,1) for j in (0,1)]
            if sum(p[3] > 127 for p in ps) >= 2:
                ps = [near(p) for p in ps if p[3] > 127]; o.putpixel((x, y), max(set(ps), key=ps.count) + (255,))
    return o
def op(im, x, y): return 0 <= x < im.width and 0 <= y < im.height and im.getpixel((x, y))[3] > 0
def kontur(s, p, y0=0, y1=999, strogo=26):
    """Отличия-контур кадра p от исходника s: {(x,y): цвет}. Выше строки strogo тёмная точка берётся только у кромки силуэта
    (внутри головы ничего не трогаем); ниже берутся и внутренние линии (под бородой, руки, куртка). Возвращает и число отброшенных отличий."""
    d = {}; otbr = 0
    for y in range(max(0, y0), min(s.height, y1)):
        for x in range(s.width):
            a, b = s.getpixel((x, y)), p.getpixel((x, y))
            if a == b: continue
            nb8 = [(x+i, y+j) for i in (-1,0,1) for j in (-1,0,1) if i or j]
            nb4 = [(x+1,y),(x-1,y),(x,y+1),(x,y-1)]
            kromka = a[3] and any(0 <= u < s.width and 0 <= v < s.height and not op(s, u, v) for u, v in nb4)
            if b[3] and b[:3] == DK:
                if not a[3]:
                    if any(op(s, u, v) for u, v in nb8): d[(x, y)] = DK + (255,)
                    else: otbr += 1
                elif y >= strogo or kromka or any(0 <= u < s.width and 0 <= v < s.height and not op(s, u, v) for u, v in nb8): d[(x, y)] = DK + (255,)
                else: otbr += 1
            elif a[3] and not b[3] and kromka: d[(x, y)] = (0, 0, 0, 0)
            else: otbr += 1
    return d, otbr
def nalozhit(s, d):
    o = s.copy()
    for (x, y), c in d.items(): o.putpixel((x, y), c)
    return o
def dyry(o):
    """Сколько точек кромки силуэта остались не тёмными (край холста не считается)."""
    n = 0
    for y in range(o.height):
        for x in range(o.width):
            q = o.getpixel((x, y))
            if q[3] and q[:3] != DK and any(0 <= u < o.width and 0 <= v < o.height and not op(o, u, v) for u, v in ((x+1,y),(x-1,y),(x,y+1),(x,y-1))): n += 1
    return n
def zakryt(s, d):
    """Точки кромки, которые PixelLab оставил без контура, красятся в цвет контура (правило кромки, край холста не считается)."""
    o = nalozhit(s, d); n = 0; d = dict(d)
    for y in range(o.height):
        for x in range(o.width):
            q = o.getpixel((x, y))
            if q[3] and q[:3] != DK and any(0 <= u < o.width and 0 <= v < o.height and not op(o, u, v) for u, v in ((x+1,y),(x-1,y),(x,y+1),(x,y-1))): d[(x, y)] = DK + (255,); n += 1
    return d, n
def nos(o, dy=0): return sum(o.getpixel((x, 18))[:3] == TAN for x in range(18, 22))
def luchshiy(s, stems, **kw):
    best = None
    for st in stems:
        d, otbr = kontur(s, svesti(f"{R}/ответы/{st}.png") if not st.startswith("/") else svesti(st), **kw)
        o = nalozhit(s, d); k = (dyry(o), otbr)
        if best is None or k < best[0]: best = (k, st, d)
    return best
def save(o, sub, name, x2=True):
    for d, m in ((sub, 1),) + (((sub + " 2x", 2),) if x2 else ()):
        os.makedirs(f"{R}/{d}", exist_ok=True); f = f"{R}/{d}/{name}.png"
        o.resize((o.width*m, o.height*m), Image.NEAREST).save(f)
LOG = []
def log(name, s, o, d, src, otbr=0, dop=0):
    vnutri = sum(1 for (x, y), c in d.items() if s.getpixel((x, y))[3] and c[3])   # старые точки, ушедшие под контур
    proch = sum(1 for y in range(s.height) for x in range(s.width) if s.getpixel((x, y)) != o.getpixel((x, y)) and (x, y) not in d)
    LOG.append(dict(кадр=name, контур_из=src, точек_контура=len(d), старых_точек_под_контуром=vnutri, прочих_изменений=proch,
                    дыр_в_контуре=dyry(o), отброшено_правок_PixelLab=otbr, дорисовано_кодом_по_кромке=dop))
def main():
    L = lambda f: Image.open(G + f).convert("RGBA")
    N = L("ded/ded_lico_norm.png"); KN = Image.open(PROBA + "кадры 1x/ded_kontur_norm.png").convert("RGBA")
    DN = {(x, y): KN.getpixel((x, y)) for y in range(40) for x in range(40) if N.getpixel((x, y)) != KN.getpixel((x, y))}
    assert all(c[:3] == DK or c[3] == 0 for c in DN.values())
    # лица
    for f in sorted(glob.glob(G + "ded/ded_lico_*.png")):
        s = Image.open(f).convert("RGBA"); k = os.path.basename(f)[9:-4]
        assert s.getchannel("A").tobytes() == N.getchannel("A").tobytes(), k
        o = nalozhit(s, DN); save(o, "кадры 1x", f"ded_kontur_{k}", False); save(o, "кадры 2x", f"ded_kontur_{k}", False) if 0 else None
        o.resize((80, 80), Image.NEAREST).save(f"{R}/кадры 2x/ded_kontur_{k}.png"); log(f"ded_kontur_{k}", s, o, DN, "ded_kontur_norm (проба)")
        assert nos(o) == 4, k
    # рот
    ROT = {"norm_medium_open": 0, "norm_round": 1, "smirk_medium_open": 2, "smirk_round": 3, "smirk_wide_open": 4, "strog_round": 5, "strog_wide_open": 6}
    GR = {}
    for f in sorted(glob.glob(G + "ded-rot/*.png")):
        s = Image.open(f).convert("RGBA"); GR.setdefault(s.crop((0, 24, 40, 31)).tobytes(), []).append(f)
    for key, fs in GR.items():
        s0 = Image.open(fs[0]).convert("RGBA")
        if all(s0.getpixel(m) == N.getpixel(m) for m in DN): d, src = DN, "ded_kontur_norm (проба)"
        else:
            rep = [os.path.basename(f)[8:-4] for f in fs if os.path.basename(f)[8:-4] in ROT]
            best = None
            for f in fs:   # форма низа у группы одна: пробуем ответы всех представителей группы
                for r in rep:
                    i = ROT[r]
                    for v in (i, i + 7):
                        s = Image.open(f).convert("RGBA")
                        dd, otbr = kontur(s, svesti(f"{R}/ответы/k1_rot_{v:02d}.png"), 27, 30, strogo=27)
                        Z = lambda m: 13 <= m[0] <= 26 and 27 <= m[1] <= 29   # зона под бородой: только здесь контур от PixelLab
                        d2 = {m: c for m, c in DN.items() if not Z(m)}; d2.update({m: c for m, c in dd.items() if Z(m) and c[3]})
                        k = (dyry(nalozhit(s, d2)), -len([1 for m in d2 if Z(m)]))
                        if best is None or k < best[0]: best = (k, f"k1_rot_{v:02d}", d2)
                break
            d, src = best[2], best[1]
        for f in fs:
            s = Image.open(f).convert("RGBA"); k = os.path.basename(f)[8:-4]
            dd, dop = zakryt(s, d)
            o = nalozhit(s, dd); save(o, "рот/кадры 1x", f"ded_kontur_rot_{k}", False)
            os.makedirs(f"{R}/рот/кадры 2x", exist_ok=True); o.resize((80, 80), Image.NEAREST).save(f"{R}/рот/кадры 2x/ded_kontur_rot_{k}.png")
            log(f"ded_kontur_rot_{k}", s, o, dd, src, 0, dop); assert nos(o) == 4, k
    # тела
    TELA = {"cross": [PROBA + "ответы/k1_cross_02.png", PROBA + "ответы/k1_cross_03.png", PROBA + "ответы/k1_cross_00.png", PROBA + "ответы/k1_cross_01.png"],
            "bloknot": ["k1_tela_00", "k1_tela_04"], "opusheny": ["k1_tela_01", "k1_tela_05"], "palec1": ["k1_tela_02", "k1_tela_06"], "palec2": ["k1_tela_03", "k1_tela_07"]}
    DT = {}
    for k, stems in TELA.items():
        s = L(f"ded/ded_telo_{k}.png")
        best = None
        for st in stems:
            dd, otbr = kontur(s, svesti(st if st.startswith("/") else f"{R}/ответы/{st}.png"), 26)
            # голова и шея (строки 0-29) как у лиц; там, где у тела рядом с шеей кисть (кадр отличается от лица), контур от PixelLab
            kist = {(x + i, y + j) for y in range(20, 30) for x in range(40) if s.getpixel((x, y)) != N.getpixel((x, y)) for i in (-1, 0, 1) for j in (-1, 0, 1)}
            d = {m: c for m, c in DN.items() if m[1] < 30 and m not in kist}
            d.update({m: c for m, c in dd.items() if m[1] >= 30 or m in kist})
            d, dop = zakryt(s, d)
            kk = (dyry(nalozhit(s, d)), otbr)
            if best is None or kk < best[0]: best = (kk, os.path.basename(st), d, otbr, dop)
        DT[k] = best[2]; o = nalozhit(s, best[2])
        save(o, "кадры 1x", f"ded_kontur_telo_{k}", False); o.resize((80, 96), Image.NEAREST).save(f"{R}/кадры 2x/ded_kontur_telo_{k}.png")
        log(f"ded_kontur_telo_{k}", s, o, best[2], best[1], best[3], best[4]); assert nos(o) == 4, k
    # сборки
    for f in sorted(glob.glob(G + "ded-sborka/*.png")):
        nm = os.path.basename(f)[4:-4]; b = next(k for k in DT if nm.startswith(k + "_")); s = Image.open(f).convert("RGBA")
        o = nalozhit(s, DT[b]); save(o, "сборка/кадры 1x", f"ded_kontur_{nm}", False)
        os.makedirs(f"{R}/сборка/кадры 2x", exist_ok=True); o.resize((80, 96), Image.NEAREST).save(f"{R}/сборка/кадры 2x/ded_kontur_{nm}.png")
        log(f"ded_kontur_{nm}", s, o, DT[b], "тело " + b); assert nos(o) == 4, nm
    # анимации
    fr = [("a3_ded_kivok", i) for i in range(1, 9)] + [("a4_ded_net", i) for i in range(1, 9)]
    for n in ("a3_ded_kivok", "a4_ded_net"):
        s = L(f"anim/{n}_0.png"); o = nalozhit(s, DT["cross"]); save(o, "anim/кадры 1x", f"{n}_kontur_0", False); log(f"{n}_kontur_0", s, o, DT["cross"], "тело cross")
    for j, (n, i) in enumerate(fr):
        s = L(f"anim/{n}_{i}.png"); q, c = divmod(j, 4)
        stems = [f"k1_anim{q+1}_{c:02d}", f"k1_anim{q+1}_{c+4:02d}"]
        if (n, i) == ("a3_ded_kivok", 5): stems = [f"k2_kivok56_{v:02d}" for v in (0, 1, 4, 5)]
        if (n, i) == ("a3_ded_kivok", 6): stems = [f"k2_kivok56_{v:02d}" for v in (2, 3, 6, 7)]
        (kk, st, d) = luchshiy(s, stems, strogo=27); d, dop = zakryt(s, d)
        o = nalozhit(s, d); save(o, "anim/кадры 1x", f"{n}_kontur_{i}", False); log(f"{n}_kontur_{i}", s, o, d, st, kk[1], dop)
    os.makedirs(f"{R}/anim/кадры 2x", exist_ok=True)
    for f in glob.glob(f"{R}/anim/кадры 1x/*.png"):
        a = Image.open(f); a.resize((80, 96), Image.NEAREST).save(f.replace("кадры 1x", "кадры 2x"))
    json.dump(LOG, open(f"{R}/проверка.json", "w"), ensure_ascii=False, indent=0)
    for r in LOG:
        if "сборка" in r["контур_из"] or r["контур_из"].startswith("тело ") and "_kontur_0" not in r["кадр"]: continue
        print(r["кадр"], r["контур_из"], "контур", r["точек_контура"], "под контуром", r["старых_точек_под_контуром"], "прочих", r["прочих_изменений"], "дыр", r["дыр_в_контуре"], "кодом", r["дорисовано_кодом_по_кромке"], "отброшено", r["отброшено_правок_PixelLab"])
    print(len(LOG), "кадров; прочих изменений всего:", sum(r["прочих_изменений"] for r in LOG))
main()
