#!/usr/bin/env python3
"""Шлем Малого v3. Игровой шлем берётся с рисунка художницы (season-app/art/designer-18dec/maloy-shlem, 3/4 и профиль):
слой шлема = всё, кроме лица в вырезе, шеи и формы (купол с верхней белой строкой над бирюзовой полосой, серый затылок,
два отверстия, вырез у уха с ухом, ремешок). Слой сводится к размеру НАШЕЙ игровой головы и кладётся кодом на наше лицо,
лицо в вырезе остаётся игровым точка в точку (крупное, заполняет вырез).
    python3 shlem3.py <папка художницы>"""
import sys, os
from PIL import Image
from obsh import *
ART = sys.argv[1] if len(sys.argv) > 1 else "/home/user/Champs-edge/season-app/art/designer-18dec/maloy-shlem"
V = ROOT + "/вход/"
BAR = {hx(c) for c in ("FFFFFF", "23BAC4", "1D979F", "C0CBDC", "565656", "181425", "161423", "353535", "151421")}
def sloy(view):
    """Слой шлема 64x64 с прозрачным вырезом лица. Лицо: заливка от центра выреза по всем цветам, кроме цветов шлема и ремешка."""
    im = Image.open(f"{ART}/maloy_lico_{view}_norm.png").convert("RGBA"); px = im.load(); W, H = im.size
    hole = set(); st = [(40, 20)]
    while st:
        x, y = st.pop()
        if (x, y) in hole or not (0 <= x < W and 0 <= y < H) or px[x, y][3] < 128 or px[x, y][:3] in BAR: continue
        hole.add((x, y)); st += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    out = im.copy(); o = out.load()
    skinlike = lambda p: p[0] > 150 and p[0] - p[2] > 40
    for y in range(H):
        for x in range(W):
            p = px[x, y]
            ear = 13 <= x <= 28 and 26 <= y <= 41
            if (x, y) in hole or y >= 47 or x <= 8 and skinlike(p) or (skinlike(p) and not ear): o[x, y] = (0, 0, 0, 0)
    # блики глаз и прочие одиночные точки внутри выреза: куски меньше 12 точек убираются
    seen = set()
    for y in range(H):
        for x in range(W):
            if o[x, y][3] and (x, y) not in seen:
                comp = []; st = [(x, y)]
                while st:
                    a, b = st.pop()
                    if (a, b) in seen or not (0 <= a < W and 0 <= b < H) or not o[a, b][3]: continue
                    seen.add((a, b)); comp.append((a, b)); st += [(a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1), (a + 1, b + 1), (a - 1, b - 1), (a + 1, b - 1), (a - 1, b + 1)]
                if len(comp) < 12:
                    for a, b in comp: o[a, b] = (0, 0, 0, 0)
    return out
def anfas_sloy(L34, c=38):
    """Шлем анфас: у художницы его нет. Собран из её шлема 3/4: правая (лицевая) половина от середины выреза отражена влево."""
    o = Image.new("RGBA", L34.size); q = o.load(); p = L34.load()
    for y in range(L34.height):
        for x in range(c, L34.width):
            if p[x, y][3]:
                q[x, y] = p[x, y]; q[2 * c - 1 - x, y] = p[x, y]
    return o
def ymap(y, top=12, k1=0.75, k2=0.5):
    return (y + 0.5) / k1 if y < top else 16 + (y - top + 0.5) / k2
def nadet(base, H, hair_to_skin=lambda x, y: False):
    """Шлем на нашу голову: волосы вне шлема убираются (под шлемом их не видно), лицо остаётся игровым точка в точку."""
    c = base.copy(); px = c.load(); hp = H.load()
    for y in range(c.height):
        for x in range(c.width):
            if px[x, y][:3] in (HAIR, HAIR2) and px[x, y][3] and not hp[x, y][3]:
                px[x, y] = SKIN + (255,) if hair_to_skin(x, y) else (0, 0, 0, 0)
    c.alpha_composite(H); return c
def fit(L, sx, ox, ymap, W=40, H=40):
    """Слой художницы -> наш размер: по ширине в sx раз, по высоте кусочно (ymap: наша строка -> строка рисунка)."""
    o = Image.new("RGBA", (W, H)); q = o.load(); p = L.load()
    for y in range(H):
        sy = ymap(y)
        if sy is None or not 0 <= sy < L.height: continue
        for x in range(W):
            s = int((x - ox + 0.5) / sx)
            if 0 <= s < L.width: q[x, y] = p[s, int(sy)]
    return o
FIT = {"anfas": (0.83, -12), "34": (0.72, -5), "profil": (0.72, -5)}
BASE = {"anfas": "igra_anfas_norm_c_1x.png", "34": "34_zagotovka_1x.png", "profil": "profil_zagotovka_1x.png"}
def sloi():
    L34 = sloy("34"); LP = sloy("profil"); LA = anfas_sloy(L34)
    return {"anfas": LA, "34": L34, "profil": LP}
def sborka():
    """Черновая сборка кодом: слой художницы, сведённый к нашей голове, на игровом лице."""
    out = {}
    for v, L in sloi().items():
        L.save(f"{V}shlem_sloy_{v}_64.png")
        h = fit(L, *FIT[v], ymap); h.save(f"{V}shlem_sloy_{v}_nash_1x.png")
        c = nadet(Image.open(V + BASE[v]), h); c.save(f"{V}shlem_{v}_sborka_1x.png"); x2(c).save(f"{V}shlem_{v}_sborka_2x_80x80.png"); out[v] = c
    return out
if __name__ == "__main__": sborka()
GOTOV = {"anfas": "k2_shlem_03", "34": "k2_shlem_04", "profil": "k2_shlem_05"}   # ответ PixelLab (чистка шлема), выбранный вариант
def _pts(spec): return [(x, y) for y, a, b in spec for x in range(a, b + 1)]
# детали шлема художницы, которые сгладились при сведении и чистке: отверстия в две строки и тёмный вырез у виска (строка, от, до)
PRAVKI = {"anfas": _pts([(8, 13, 14), (8, 24, 25), (7, 6, 8), (8, 6, 7), (9, 6, 6), (7, 30, 32), (8, 31, 32), (9, 32, 32)]),
          "34": _pts([(8, 20, 21), (8, 26, 27), (8, 9, 11), (9, 10, 11), (10, 11, 11)]),
          "profil": _pts([(8, 27, 29), (8, 12, 18), (9, 15, 18), (10, 17, 18)])}
def gotov(src=GOTOV):
    """Готовый слой шлема 1x из ответа PixelLab: всё, что отличается от опорного кадра без шлема (лицо в вырезе совпало точка в точку
    и в слой не попадает). Кодом возвращается верхняя белая строка над бирюзовой полосой (PixelLab её убрал, у художницы она есть)."""
    for v, name in src.items():
        r = snap(half(Image.open(f"{ROOT}/ответы/{name}.png"))); b = Image.open(V + BASE[v]).convert("RGBA")
        L = Image.new("RGBA", (40, 40)); lp = L.load(); rp = r.load(); bp = b.load()
        for y in range(27):
            for x in range(40):
                if rp[x, y][3] and rp[x, y] != bp[x, y]: lp[x, y] = rp[x, y]
        turq = [x for x in range(40) if lp[x, 1][3]]
        for x in range(min(turq) + 1, max(turq)): lp[x, 0] = WHITE + (255,)
        for x, y in PRAVKI[v]: lp[x, y] = DARK + (255,)
        if v == "anfas":      # шлем сел на точку левее лица: слева из-под него торчала тень уха, справа нет; выравнивается
            for y in range(13, 20): lp[8, y] = SKIN + (255,)
        L.save(f"{V}shlem_sloy_{v}_gotov_1x.png")
if __name__ == "__main__" and os.path.exists(f"{ROOT}/ответы/k2_shlem_03.png"): gotov()
