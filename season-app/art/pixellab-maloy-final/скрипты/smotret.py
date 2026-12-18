"""Просмотр: smotret.py <лист.png> <ракурс>:<ответ> ... (ракурс: anfas, 34, profil) Сводит ответы, печатает дыры и отличия от опорного кадра, клеит лист x12."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import svod
from PIL import Image
A = "/home/user/champs-edge-files/Рисунки (свои)/PixelLab Малой эмоции по кадрам владельца (19.12.2026 01-10)/кадры 1x/"
BASE = {"anfas": A + "maloy_anfas_v2.png", "34": A + "maloy_34_vladelec.png", "profil": A + "maloy_profil_vladelec.png"}
out, names = sys.argv[1], sys.argv[2:]
K = 12; sh = Image.new("RGBA", (len(names) * (40*K+8), 40*K+8), (58, 62, 84, 255))
for i, n in enumerate(names):
    v, n = n.split(":")
    o = svod.kadr(svod.R + "/ответы/" + n + ".png")
    d = svod.raznica(o, BASE[v])
    print(n, "дыр:", svod.dyry(o), "отличий:", len(d), "по рядам y:", sorted(set(y for _, y in d)), "x:", (min(x for x, _ in d), max(x for x, _ in d)) if d else None)
    sh.alpha_composite(o.resize((40*K, 40*K), Image.NEAREST), (i*(40*K+8)+4, 4))
sh.save(out)
