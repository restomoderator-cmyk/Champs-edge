import pl
O = pl.ROOT + "/ответы/"; V = pl.ROOT + "/вход/"
def kit(what):
    return ("Image 1: three horizontal strips of ice rink boards seen from above on a dark background: top strip and middle strip are white rink boards with a yellow edge, bottom strip is a brown bench board. "
            "Redraw them as " + what + " Keep exactly: the same three strips at the same positions with the same thickness and length, dark background, flat colours, big square pixels. No text, no letters.")
jobs = [
 (pl.edit, "a5_ded_cheer", [O + "a4_ded_calm_00.png"],
  "Image 1: the same stands with the same people on the same places, nothing moves, but now they cheer a goal: every adult and every child raises both arms straight up above the head "
  "(thin arms in the colour of their sweater), three adults hold up a small white paper sheet. Benches, wall, lamps, drawings and flags stay exactly as they are. Flat colours, big square pixels. No text.", 320, 64, None, 41, False),
 (pl.edit, "a5_zvezda_borta", [V + "borta_kit.png"], kit("the boards of a big modern capital arena: clean bright white plastic boards, the yellow edge becomes a bright red edge #e43b44, a thin light-grey glass post mark every 20 pixels, a thin red line along the middle; the bench board is red padded with a white edge."), 320, 48, None, 42, False),
 (pl.edit, "a5_medved_borta", [V + "borta_kit.png"], kit("the boards of a poor small-town rink: worn grey-white boards with rust stains, black puck marks and two plywood patches, the yellow edge becomes a faded purple edge #7a4bc4; the bench board is a bare grey unpainted plank."), 320, 48, None, 43, False),
 (pl.edit, "a5_stal_borta", [V + "borta_kit.png"], kit("the boards of an old arena in a steel-workers town: off-white boards with black puck marks, a riveted steel plate joint every 32 pixels, the yellow edge becomes an orange edge #f77622; the bench board is dark steel with an orange stripe along it."), 320, 48, None, 44, False),
 (pl.edit, "a5_gosti_borta", [V + "borta_kit.png"], kit("the boards of a hostile away arena: cold light-grey boards with black puck marks, the yellow edge becomes a teal edge #17a7b8 with a dark teal #0b5f6b line next to it; the bench board is dark teal #0b5f6b with a teal #17a7b8 edge."), 320, 48, None, 45, False),
 (pl.edit, "a5_playoff", [O + "a3_stal_calm_00.png"],
  "Image 1: the same full stands with the same spectators on the same seats, nothing moves, but it is the night of the playoff final. Add on top of the crowd: "
  "along the very top a dark lighting truss with a row of eight bright white spotlights; along the very bottom edge a row of long cloth banners hung on the front rail, white and gold #fee761 cloth with dark stripes, no letters; "
  "five big waving flags on poles above the heads, white with a gold stripe; several tiny white camera flashes in the crowd. "
  "Spectators, seats and beams stay exactly as they are. Flat colours, big square pixels. No text, no letters.", 320, 64, None, 46, False),
]
pl.par(jobs)
