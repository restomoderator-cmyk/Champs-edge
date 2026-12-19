import pl
O = pl.ROOT + "/ответы/"; V = pl.ROOT + "/вход/"
def cheer(what):
    return ("Image 1: the same stands with the same spectators on the same places, nothing moves, but now the spectators cheer a goal: every spectator raises both arms straight up above the head "
            "(thin arms in the colour of their sweater), " + what + " Seats, rails and background stay exactly as they are. Flat colours, big square pixels. No text.")
jobs = [
 (pl.edit, "a4_gostiA_cheer", [O + "a3_gostiA_calm_00.png"], cheer("six of them hold up a small white paper sheet above the head."), 320, 64, None, 31, False),
 (pl.edit, "a4_gostiB_cheer", [O + "a3_gostiB_calm_00.png"], cheer("six of them hold a teal scarf stretched between the raised hands."), 320, 64, None, 32, False),
 (pl.edit, "a4_medved_cheer", [O + "a3_medved_calm_00.png"], cheer("one of them holds up a purple scarf."), 320, 64, None, 33, False),
 (pl.edit, "a4_stal_cheer", [O + "a3_stal_calm_00.png"], cheer("six of them hold an orange scarf stretched between the raised hands."), 320, 64, None, 34, False),
 (pl.edit, "a4_zvezda_cheer", [O + "a3_zvezda_calm2_00.png"], cheer("eight of them hold a red-and-white scarf stretched between the raised hands."), 320, 64, None, 35, False),
 (pl.edit, "a4_ded_calm", [O + "a1_shkola_tribuny_00.png"],
  "Image 1: the same small school rink stands, the same wall and the same three rows of benches at the same places, but many years later after a careful repair: "
  "the wooden benches are freshly painted teal #17a7b8, the lamps are new and bright white, on the wall hang three small children's drawings and a string of small triangular paper flags; "
  "the spectators are parents and grandparents with small children sitting next to them, about half of the seats are taken. "
  "Keep exactly: the same tiny blocky people (square head, square body) of the same size, flat colours, big square pixels, the strip tiles left to right. No text.", 320, 64, None, 36, False),
]
pl.par(jobs)
