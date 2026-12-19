"""Холодный свет (edit по готовой тёплой комнате) и правки кусков (inpaint): место героя без подарков, календарь под клетки игры."""
from obshee import *
from PIL import ImageDraw
O = ROOT + "/ответы/"; V = ROOT + "/вход/"
COLD = ("Change only the light in this picture: the same locker room after a lost game, in cold light. The two ceiling lamps shine dim cold bluish-white instead of warm yellow; "
 "their light cones become faint cold blue-grey; no warm yellow or orange glow anywhere. Everything else stays exactly the same, pixel for pixel: every object, the colours of the jerseys, walls, floor, carpet and all positions. "
 "Same flat clean pixel art style. No people, no text, no letters, no digits.")
def mask(name, rects):
    m = Image.new("RGB", (320, 480), "black"); d = ImageDraw.Draw(m)
    for r in rects: d.rectangle(r, fill="white")
    m.save(V + name); return V + name
CAL = [262, 70, 313, 128]
if __name__ == "__main__":
    W = {"zvezda": O + "zvezda/z1_a_00.png", "stal": O + "stal/s1_a_00.png", "med": O + "med/m1_a_00.png", "ded": O + "ded/d1_a_00.png"}
    J = [(edit, k + "/cold_a", [W[k]], COLD, 320, 480, None, 5, False) for k in W]
    J += [
     (inpaint, "zvezda/fix_a", W["zvezda"], mask("mask_z_fix.png", [CAL, [83, 160, 121, 183], [113, 126, 121, 183]]),
      "In the area on the right wall: one wall screen in a dark frame, as big as the whole area, showing a simple calendar: a grid of 3 by 3 large white cells, cream wall around. In the area inside the left wooden stall: the empty bottom of the stall, dark polished wood back and floor, nothing inside, no skates, no puck, no stick.", 3),
     (inpaint, "stal/fix_a", W["stal"], mask("mask_s_fix.png", [[82, 157, 121, 183], [115, 128, 121, 183]]),
      "The empty bottom of the old grey-green iron locker: scratched grey-green metal back wall and floor, nothing inside, no skates, no puck, no stick.", 3),
     (inpaint, "ded/fix_a", W["ded"], mask("mask_d_fix.png", [[82, 146, 121, 183], [113, 128, 121, 183]]),
      "The empty bottom of the wooden locker: plain light brown wood back wall, nothing inside, no skates, no puck, no stick.", 3),
     (inpaint, "med/fix_a", W["med"], mask("mask_m_fix.png", [[254, 56, 316, 146]]),
      "Old plaster wall with peeling pale grey-violet paint. In the upper part a plywood board as wide as the area with a cheap paper calendar: a grid of 3 by 3 large white paper sheets. Below the board, the black iron stove pipe comes out of the stove at the bottom, goes up a little, bends to the right with an elbow and goes into the right wall.", 3),
    ]
    par(J, 3); print(balance())
