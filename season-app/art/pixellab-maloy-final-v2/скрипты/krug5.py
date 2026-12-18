"""Круг 5: растерянность вполоборота, только дальний глаз (в круге 1 он вышел пёстрым). Вход: кадр после круга 1."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl
from krug2 import inp
from krug3 import IN
inp("k5_inp_34_rasteryan_dalniy", "maloy_34_rasteryan_k1.png", [(26, 18, 31, 21)], IN.format(e="one confused eye opened wide, the same shape as the boy's other eye: a solid dark navy block 3 dots wide and 3 dots tall with one white glint dot at its top right"), 11)
print(pl.balance())
