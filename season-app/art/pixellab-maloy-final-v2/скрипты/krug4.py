"""Круг 4: inpaint-v3. Анфас под новый спокойный глаз (полоска 5x2 из круга 3), растерянность вполоборота, радость в профиль."""
import sys, os, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
from krug2 import inp
from krug3 import IN
A4 = [(12, 18, 18, 21), (21, 18, 27, 21)]; A3 = [(12, 19, 18, 21), (21, 19, 27, 21)]; T4 = [(18, 18, 24, 21), (26, 18, 31, 21)]
RAS = "two confused eyes opened wider than normal, each a big level dark navy rectangle 3 dots tall (near eye 5 dots wide, far eye 4 dots wide), filling the masked area from top to bottom, one white glint dot at the top right"
J = [("k4_inp_anfas_radost", "maloy_anfas_radost.png", A4, "two happy open eyes, a little narrowed from below by the smile, each a wide dark navy bar 5 dots wide and 2 dots tall with one white glint dot at its top right end", 11),
     ("k4_inp_anfas_reshimost", "maloy_anfas_reshimost.png", A3, "two determined open eyes looking straight ahead, each a wide dark navy bar 5 dots wide and 2 dots tall with one white glint dot at its top right end", 11),
     ("k4_inp_anfas_rasteryan", "maloy_anfas_rasteryan.png", A4, "two confused eyes opened wider than normal, each a big dark navy rectangle 5 dots wide and 3 dots tall with one white glint dot at its top right end", 11),
     ("k4_inp_34_rasteryan", "maloy_34_rasteryan.png", T4, RAS, 11),
     ("k4_inp_34_rasteryan_b", "maloy_34_rasteryan.png", T4, RAS, 42),
     ("k4_inp_profil_radost", "maloy_profil_radost.png", [(24, 18, 28, 21)], "one happy open eye seen from the side, a little narrowed from below by the smile, dark navy, 3 dots wide and 2 dots tall, close to the right edge of the masked area, one white glint dot", 11)]
if __name__ == "__main__":
    print(pl.balance())
    for k in (0, 3):
        th = [threading.Thread(target=inp, args=(n, s, b, IN.format(e=e), sd)) for n, s, b, e, sd in J[k:k+3]]
        [t.start() for t in th]; [t.join() for t in th]
    print(pl.balance())
