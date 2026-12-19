import sys, os, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib, emo
from PIL import Image
hero, out = sys.argv[1], sys.argv[2]; tags = sys.argv[3:] or ["emo_A_a", "emo_B_a"]
rows = [[emo.baza(hero), lib.op(lib.ART + "pixellab-maloy-final-v2/кадры 1x/maloy_anfas_norm.png"), lib.op(lib.ART + "pixellab-ded-kontur/lica-i-tela/ded_kontur_norm.png")]]
for t in tags:
    rs = [lib.clean(hero, Image.open(f)) for f in sorted(glob.glob(f"{lib.ROOT}/ответы/{hero}/{t}_??.png"))]
    rows += [r for r in (rs[:6], rs[6:]) if r]
lib.sheet(rows, 6).save(out)
