import pl
C = pl.ASSETS + "crowd_calm.png"
KS = (" Keep exactly: the same tiny blocky spectators (square skin-colour head, square body) of the same size on the same grid of straight rows, flat colours without gradients, big square pixels, "
      "the strip tiles left to right. No text, no letters.")
pl.par([
 (pl.edit, "a3_gostiA_calm", [C],
  "Image 1: the same strip of hockey spectators, but make it the stands of a hostile away arena: every seat is taken, and the whole crowd wears one team colour: "
  "teal sweaters #17a7b8, some dark teal #0b5f6b, a few white. Between the rows grey steel rails instead of cyan dots, the background between people is dark cold concrete." + KS, 320, 64, None, 21, False),
 (pl.edit, "a3_gostiB_calm", [C],
  "Image 1: the same strip of hockey spectators, but make it a different away arena with standing terraces: fans stand shoulder to shoulder on five concrete steps, "
  "all dressed in one team colour: teal #17a7b8 and dark teal #0b5f6b, with white stripes; four big plain teal flags on poles stick up from the crowd; "
  "in front of every step a thick dark metal crush barrier. Dark background." + KS, 320, 64, None, 22, False),
 (pl.edit, "a3_medved_calm", [C],
  "Image 1: the same strip of hockey stands, but make it a poor small-town ice rink with almost empty stands: bare grey concrete steps with cracks, no seats, "
  "only nine spectators in the whole strip sitting far apart, two of them with a purple scarf #7a4bc4, the others in grey and brown coats; one dim lamp, a forgotten broom. Everything else is empty concrete." + KS, 320, 64, None, 23, False),
 (pl.edit, "a3_stal_calm", [C],
  "Image 1: the same strip of hockey spectators, but make it the stands of an old arena in a steel-workers hockey town: rows of old orange plastic seats, almost every seat is taken, "
  "the crowd wears orange #f77622 and dark orange #a8431a, some with teal #17a7b8 scarves, a few in dark work jackets; between the rows dark riveted steel beams instead of cyan dots; warm dark brown background." + KS, 320, 64, None, 24, False),
 (pl.edit, "a3_zvezda_calm2", [C],
  "Image 1: the same strip of hockey spectators, but make it the stands of a big bright modern capital arena: every seat is taken, the crowd wears only plain red and plain white sweaters "
  "(red #e43b44, dark red #9e2835, white #ffffff), no patterns on clothes; between the rows a thin white rail instead of cyan dots; the background between people is light grey, brightly lit." + KS, 320, 64, None, 25, False),
])
print(pl.balance())
