"""Проверки сдачи: размеры как в игре, контур, палитра формы (перекраска под клуб), голова сидячей = голове стоячей, лицо ложится на фигуру."""
import json, glob, colorsys
from obsh import *
from geroi import G
I = pl.ROOT + "/assets/"; rep = {}; bad = 0
def teal(c):
    h, l, s = colorsys.rgb_to_hls(c[0] / 255, c[1] / 255, c[2] / 255); return 160 <= h * 360 <= 202 and s > 0.25
for f in sorted(glob.glob(I + "*.png")):
    n = os.path.basename(f); a = Image.open(f).convert("RGBA"); r = {"размер": a.size}
    old = A + n
    if os.path.exists(old):
        o = Image.open(old).convert("RGBA"); r["как в игре"] = o.size == a.size
        if o.size != a.size: bad += 1
        r["точек формы (перекраска) было/стало"] = [sum(1 for c in o.getdata() if c[3] and teal(c)), sum(1 for c in a.getdata() if c[3] and teal(c))]
    else: r["новый файл"] = True
    r["полупрозрачных"] = sum(1 for c in a.getdata() if 0 < c[3] < 255); r["цветов"] = len(a.getcolors(9999)) - 1
    r["точек контура #181425"] = sum(1 for c in a.getdata() if c == OUT)
    rep[n] = r
for h, g in G.items():
    st = Image.open(I + f"ch_{h}_stand.png").convert("RGBA")
    for e in glob.glob(I + f"fc_{h}_*.png"):
        fc = Image.open(e).convert("RGBA"); body = st.crop((0, g["off"][0], 40, g["off"][0] + g["h"]))
        # силуэт лица = силуэту головы на фигуре (лицо не вылезает за голову и не оставляет дыр)
        d = sum(1 for p, q in zip(fc.getdata(), body.getdata()) if (p[3] > 0) != (q[3] > 0)); rep[os.path.basename(e)]["силуэт отличается от фигуры, точек"] = d; bad += d > 0
    if "sit" in g["poses"]:
        si = Image.open(I + f"ch_{h}_sit.png").convert("RGBA"); dy = g["off"][1] - g["off"][0]; y0, y1 = g["off"][0], g["off"][0] + g["h"] - 1
        d = sum(1 for y in range(y0, y1) for x in range(40) if st.getpixel((x, y)) != si.getpixel((x, y + dy))); rep[f"ch_{h}_sit.png"]["голова отличается от стоячей, точек"] = d; bad += d > 0
missing = [os.path.basename(f) for h in G for f in glob.glob(A + f"fc_{h}_*.png") + glob.glob(A + f"ch_{h}_*.png") if not os.path.exists(I + os.path.basename(f))]
json.dump({"нет замены для": missing, "файлы": rep}, open(pl.ROOT + "/проверка.json", "w"), ensure_ascii=False, indent=1)
print("файлов:", len(rep), "нет замены для:", missing, "ошибок:", bad)
for n, r in rep.items():
    if n.startswith("ch_"): print(n, r)
