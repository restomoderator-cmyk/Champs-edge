import pl
V = pl.ROOT + "/вход/"
KEEP = (" Keep exactly: the same top-down camera, the same image size and layout, the light blue ice with its red and blue lines, goal and blue crease unchanged, "
        "the same chunky flat pixel-art style with big square pixels, tiny blocky spectators (square head, square body) of the same size sitting in straight rows, dark navy background between rows. No text, no letters, no logos.")
pl.par([
 (pl.edit, "a1_shkola_scena", [V + "scena_calm.png"],
  "Image 1: the same hockey rink seen from above, but turn it into a small old school ice rink. The stands at the top are low: only the three lowest rows of old wooden benches (brown planks), "
  "few spectators, about one seat in three is taken, the rest are empty wooden benches; the upper part above the benches is a dark old wall with a few small dim lamps. "
  "The boards around the ice are old painted wood: off-white planks with scuffs and a faded teal kick strip instead of yellow." + KEEP, 320, 200, None, 11, False),
 (pl.edit, "a1_shkola_tribuny", [pl.ASSETS + "crowd_calm.png"],
  "Image 1: the same strip of hockey spectators, but make it the stands of a small old school ice rink: only the three lowest rows remain, they are old brown wooden benches, "
  "about one seat in three is taken by a spectator, the other seats are empty wooden bench; the upper half of the strip is a dark old wall with a few small dim lamps. "
  "Keep exactly: the same tiny blocky spectators (square head, square body) of the same size on the same grid, flat colours, big square pixels, dark navy background, the strip tiles left to right. No text.", 320, 64, None, 11, False),
])
print(pl.balance())
