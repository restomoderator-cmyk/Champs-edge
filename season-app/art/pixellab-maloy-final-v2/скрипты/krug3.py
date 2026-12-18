"""Круг 3: inpaint-v3, маска только на глазах (вне маски кадр не меняется). По 3 запроса сразу."""
import sys, os, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
from krug2 import inp
IN = ("pixel art face of a Russian boy, light skin. In the masked area: only plain skin and {e}. Ordinary open child's eyes, level, horizontal, no slant, "
      "not slits, not anime, no eye whites. Chunky 2x2 pixel dots, flat colours, no outline around the eyes.")
AN = [(12, 19, 18, 21), (21, 19, 27, 21)]; T = [(18, 19, 24, 21), (26, 19, 31, 21)]; T4 = [(18, 18, 24, 21), (26, 18, 31, 21)]
J = [("k3_inp_anfas_norm_shire", "maloy_anfas_norm.png", [(12, 18, 18, 21), (21, 18, 27, 21)], "two calm open eyes, each a wide dark navy bar 5 dots wide and 2 dots tall with one white glint dot at its top right end", 11),
     ("k3_inp_anfas_obida", "maloy_anfas_obida.png", AN, "two sulking eyes with half lowered lids, looking down, each a level dark navy rectangle 2 dots tall with one white glint dot in the bottom row", 7),
     ("k3_inp_34_reshimost", "maloy_34_reshimost.png", T, "two determined open eyes looking straight ahead, each a level dark navy rectangle 2 dots tall (near eye 5 wide, far eye 4 wide) with one white glint dot at the top right", 7),
     ("k3_inp_34_rasteryan", "maloy_34_rasteryan.png", T4, "two confused eyes opened a little wider than normal, each a level dark navy rectangle 3 dots tall (near eye 4 wide, far eye 3 wide) with one white glint dot at the top right", 7),
     ("k3_inp_profil_radost", "maloy_profil_radost.png", [(23, 18, 28, 21)], "one happy open eye seen from the side, slightly narrowed by the smile, dark navy, 3 dots wide and 2 dots tall, one white glint dot", 7),
     ("k3_inp_34_obida_b", "maloy_34_obida.png", T, "two sulking eyes with half lowered lids, looking down, each a level dark navy rectangle 2 dots tall (near eye 5 wide, far eye 4 wide) with one white glint dot in the bottom row", 23)]
if __name__ == "__main__":
    print(pl.balance())
    for k in (0, 3):
        th = [threading.Thread(target=inp, args=(n, s, b, IN.format(e=e), sd)) for n, s, b, e, sd in J[k:k+3]]
        [t.start() for t in th]; [t.join() for t in th]
    print(pl.balance())
