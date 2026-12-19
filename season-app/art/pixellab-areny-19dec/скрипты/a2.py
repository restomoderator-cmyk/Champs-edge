import pl
V = pl.ROOT + "/вход/"; O = pl.ROOT + "/ответы/"
KS = (" Keep exactly: the same tiny blocky spectators (square head, square body) of the same size on the same grid of straight rows, flat colours, big square pixels, "
      "dark navy background between people, the strip tiles left to right. No text, no letters.")
pl.par([
 (pl.edit, "a2_shkola_cheer", [O + "a1_shkola_tribuny_00.png"],
  "Image 1: the same stands with the same spectators on the same seats, nothing moves, but now the spectators cheer a goal: every spectator raises both arms straight up above the head "
  "(thin arms in the colour of their sweater), three of them hold up a small white paper sheet above the head. Benches, wall and lamps stay exactly as they are. Flat colours, big square pixels. No text.", 320, 64, None, 12, False),
 (pl.edit, "a2_zvezda_calm", [pl.ASSETS + "crowd_calm.png"],
  "Image 1: the same strip of hockey spectators, but make it the stands of a big bright modern capital arena: every seat is taken, the crowd wears only red and white "
  "(red sweaters #e43b44, dark red #9e2835, white), many red-and-white scarves; between the rows bright white rails instead of cyan dots; the background between people is light grey concrete, well lit." + KS, 320, 64, None, 12, False),
 (pl.edit, "a2_shkola_borta", [V + "borta_kit.png"],
  "Image 1: three horizontal strips of ice rink boards seen from above on a dark background: top strip and middle strip are white rink boards with a yellow edge, bottom strip is a brown bench board. "
  "Redraw them as the boards of a small old school rink: old wooden planks painted off-white, visible plank joints every 16 pixels, scuffs and chipped paint, the yellow edge becomes a faded teal edge; "
  "the bench board is old dark wood with plank joints. Keep exactly: the same three strips at the same positions with the same thickness and length, dark background, flat colours, big square pixels. No text.", 320, 48, None, 12, False),
])
print(pl.balance())
