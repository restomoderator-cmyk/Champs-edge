#!/usr/bin/env python3
"""Нарезка «Малой v3». Основа каждого вида = игровое лицо (анфас точка в точку; 3/4 и профиль = ручной поворот из игровых точек).
Из ответа PixelLab берутся ТОЛЬКО брови, глаза и рот (маска лица); форма головы, волосы, уши, щёки, подбородок, нос, шея, форма
остаются с опорного кадра кодом. Шлем = слой (рисунок художницы, сведённый к нашей голове и почищенный PixelLab) поверх готового
кадра эмоции, лицо в вырезе не трогается.    python3 narezka3.py"""
import os, glob, sys
from PIL import Image
from obsh import *
A = ROOT + "/ответы/"; V = ROOT + "/вход/"
BOX = {"anfas": (9, 8, 30, 25), "34": (12, 8, 31, 25), "profil": (19, 8, 30, 25)}       # внутренняя часть лица, 1x
NOS = {"anfas": (17, 19, 22, 20), "34": (20, 19, 25, 20), "profil": (29, 20, 33, 20)}
GLAZA_KAK_V_IGRE = ("radost", "trevoga", "podvel", "obida", "zlost", "reshimost", "sobran", "hitrost", "ulybka")   # глаза не меняются: берутся с опорного кадра
BASEF = {"anfas": "igra_anfas_norm_c_1x.png", "34": "34_zagotovka_1x.png", "profil": "profil_zagotovka_1x.png"}
FACE = (SKIN, SHADE, BROW, DARK, WHITE)
VAR = {}          # (вид, эмоция): номер кандидата; заполняется после сверки с листом кандидатов (см. vybor.py)
SRC = {}          # (вид, эмоция): список кандидатов [файл.png, ...] по порядку: круг 2 вариант 0, вариант 1, круг 3 вариант 0, вариант 1
IGRA = {}         # (анфас, эмоция): игровой кадр точка в точку вместо PixelLab
def base(view): return Image.open(V + BASEF[view]).convert("RGBA")
def lico(view, raw, emo):
    b = base(view); out = b.copy(); o = out.load(); bp = b.load()
    fr = snap(half(raw), EX); p = fr.load(); x0, y0, x1, y1 = BOX[view]
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if bp[x, y][:3] not in FACE or not p[x, y][3]: continue
            c = p[x, y][:3]
            if c in (HAIR, HAIR2): c = BROW if y <= 17 else SHADE      # брови всегда цвета #6E4A34
            o[x, y] = c + (255,)
    if emo in GLAZA_KAK_V_IGRE:
        for y in range(14, 18):
            for x in range(x0, x1 + 1):
                if bp[x, y][:3] in (DARK, WHITE): o[x, y] = bp[x, y]
                elif o[x, y][:3] in (DARK, WHITE): o[x, y] = SKIN + (255,)
    nx0, ny0, nx1, ny1 = NOS[view]
    for y in range(ny0, ny1 + 1):
        for x in range(nx0, nx1 + 1):
            if bp[x, y][:3] == SHADE and o[x, y][:3] == SKIN: o[x, y] = SHADE + (255,)
    return out
EX = []
def scan():
    SRC.clear()
    for js in sorted(glob.glob(A + "k[2-9]_*.request.json")):
        stem = js[:-13]; nm = os.path.basename(stem).split("_")
        if nm[1] not in BOX: continue
        em = nm[-1].split("-")
        for i, e in enumerate(em): SRC.setdefault((nm[1], e), []).extend(f"{stem}_{i + k * len(em):02d}.png" for k in (0, 1))
def shlem_sloy(view):
    return Image.open(V + f"shlem_sloy_{view}_gotov_1x.png").convert("RGBA")
def v_shleme(fr, view):
    from shlem3 import nadet
    L = shlem_sloy(view); b = base(view); bp = b.load(); c = nadet(fr, L); px = c.load(); fp = fr.load()
    for x in range(40):      # поднятые брови видны поверх нижней кромки козырька
        if fp[x, 11][:3] == BROW and bp[x, 11][:3] == SKIN: px[x, 11] = fp[x, 11]
    return c
def save(im, name):
    for k, d in ((1, "кадры 1x"), (2, "кадры 2x")):
        os.makedirs(f"{ROOT}/{d}", exist_ok=True); (im if k == 1 else x2(im)).save(f"{ROOT}/{d}/{name}.png")
def all_frames(helmet=True):
    scan(); res = {}
    for view in BOX:
        res[(view, "norm")] = base(view)
        for (v, e), cand in sorted(SRC.items()):
            if v != view: continue
            if (v, e) in IGRA: res[(v, e)] = Image.open(V + IGRA[(v, e)]).convert("RGBA"); continue
            res[(v, e)] = lico(v, Image.open(cand[VAR.get((v, e), 0)]), e)
    if helmet:
        for (v, e), fr in list(res.items()): res[("shlem" + v, e)] = v_shleme(fr, v)
    return res
try:
    from vybor import VYBOR, IGRA_VYBOR; VAR.update(VYBOR); IGRA.update(IGRA_VYBOR)
except ImportError: pass
if __name__ == "__main__":
    r = all_frames(os.path.exists(V + "shlem_sloy_anfas_gotov_1x.png"))
    for (v, e), fr in r.items(): save(fr, f"maloy_{v}_{e}")
    print(len(r), "кадров; доп. цвета:", ["%02X%02X%02X" % c for c in EX])
