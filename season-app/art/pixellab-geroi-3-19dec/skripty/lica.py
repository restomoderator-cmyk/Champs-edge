"""Сборка лиц: из кадра эмоции берётся только нутро лица (прямоугольник box), остальное с готовой фигуры: голова не дрожит.
    python3 lica.py <герой> prosmotr            лист всех кадров круга 3 (после сборки), с подписями
    python3 lica.py <герой> itog                файлы fc_* по выбору из vybor.json"""
import json, glob
from obsh import *
from geroi import G
from PIL import ImageDraw
S = "/tmp/claude-0/-home-user/90686580-8605-58de-a469-08ac08035045/scratchpad/g3/"
BOX = {"chief": (10, 6, 29, 24), "president": (10, 8, 29, 24), "father": (10, 6, 29, 24), "stand": (11, 11, 28, 27), "spark": (11, 11, 28, 27), "quiet": (11, 11, 28, 27)}
def top_of(hero):
    g = G[hero]; t = g["off"][0] - (40 - g["h"]) // 2 if g["off"][0] > 8 else 0
    return max(0, min(t, 44))
def base(hero): return Image.open(pl.ROOT + f"/assets/ch_{hero}_stand.png").convert("RGBA")
ROT = {"chief": 19, "president": 19, "father": 18, "stand": 23, "spark": 23, "quiet": 23}
def face(hero, src, box=None, on=None):
    """Кадр 40x40 (база + нутро лица из ответа)."""
    from fig import clean
    b = base(hero); t = top_of(hero); b40 = on or b.crop((0, t, 40, t + 40)); e = clean(down(src), b, 3)
    x0, y0, x1, y1 = box or BOX[hero]; o = b40.copy(); po = o.load(); pe = e.load(); pb = b40.load(); n = 0
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if pb[x, y][3] and pb[x, y] != OUT and pe[x, y][3] and pe[x, y] != pb[x, y]: po[x, y] = pe[x, y]; n += 1
    return o, n
def frames(hero):
    out = []
    for k in (1, 2, 3, 4):
        f = pl.ROOT + f"/ответы/k3_{hero}_{k}.poryadok.json"
        if not os.path.exists(f): continue
        for i, e in enumerate(json.load(open(f))): out.append((f"{k}.{i}", e, pl.ROOT + f"/ответы/k3_{hero}_{k}_{i:02d}.png"))
    return out
if __name__ == "__main__":
    hero, mode = sys.argv[1], sys.argv[2]; g = G[hero]; t = top_of(hero)
    if mode == "prosmotr":
        fr = frames(hero); sc = 6; cols = 6; rows = (len(fr) + 1 + cols - 1) // cols
        sh = Image.new("RGBA", (cols * 250, rows * 262), (110, 120, 140, 255)); d = ImageDraw.Draw(sh)
        items = [("база", "norm_c", None)] + fr
        for i, (id, e, src) in enumerate(items):
            im, n = (base(hero).crop((0, t, 40, t + 40)), 0) if src is None else face(hero, src)
            sh.alpha_composite(im.resize((240, 240), Image.NEAREST), ((i % cols) * 250 + 5, (i // cols) * 262 + 18)); d.text(((i % cols) * 250 + 6, (i // cols) * 262 + 3), f"{id} {e} ({n})", fill="white")
        sh.save(S + f"lica_{hero}.png")
    if mode == "itog":
        vy = json.load(open(pl.ROOT + f"/скрипты/vybor.json"))[hero]; fr = {id: src for id, e, src in frames(hero)}
        os.makedirs(pl.ROOT + "/assets", exist_ok=True); os.makedirs(pl.ROOT + "/головы 40x40 (для роликов)", exist_ok=True)
        off = g["off"][0]
        for e, id in vy.items():
            x0, y0, x1, y1 = BOX[hero]; ry = ROT[hero]
            if isinstance(id, list):   # [верх, рот]: брови и глаза из одного кадра, рот из другого
                im = base(hero).crop((0, t, 40, t + 40))
                if id[0] != "база": im = face(hero, fr[id[0]], (x0, y0, x1, ry - 1), im)[0]
                im = face(hero, fr[id[1]], (x0, ry, x1, y1), im)[0]
            else: im = base(hero).crop((0, t, 40, t + 40)) if id == "база" else face(hero, fr[id])[0]
            name = f"fc_{hero}_{e}" if not e.startswith("rot") else f"fc_{hero}_norm_{e}"
            im.save(pl.ROOT + f"/головы 40x40 (для роликов)/{name}.png")
            # файл игры: ряды фигуры off..off+h, только голова (ниже подбородка и вне головы не нужно: остаётся как есть, под ним фигура с той же головой)
            im.crop((0, off - t, 40, off - t + g["h"])).save(pl.ROOT + f"/assets/{name}.png")
        print(hero, "лиц:", len(vy))
