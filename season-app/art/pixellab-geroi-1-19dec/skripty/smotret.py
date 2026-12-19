"""Просмотр ответа: вход (ряд 1) и ответы (ряды 2..), всё 1x крупно. python3 smotret.py <hero> <метка ответа> <kind> <out.png>"""
import sys, os, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from PIL import Image
hero, tag, kind, out = sys.argv[1:5]
EM = ["norm", "joy", "sad", "smirk", "stern", "wow"]
ins = [lib.op(f"{lib.ROOT}/вход/{hero}_{e}_{kind}{"_v2" if hero in ("hero3","hero4") else ""}_2x.png").resize((40, 40), Image.NEAREST) for e in EM]
fs = sorted(glob.glob(f"{lib.ROOT}/ответы/{hero}/{tag}_??.png")); rs = [lib.down(Image.open(f)) for f in fs]
n = len(EM); rows = [ins] + [rs[i:i + n] for i in range(0, len(rs), n)]
ref = [lib.op(lib.ART + "pixellab-maloy-final-v2/кадры 1x/maloy_anfas_norm.png"), lib.op(lib.ART + "pixellab-ded-kontur/lica-i-tela/ded_kontur_norm.png")]
rows[0] = rows[0] + ref
lib.sheet(rows, 6).save(out); print(Image.open(fs[0]).size, len(fs))
