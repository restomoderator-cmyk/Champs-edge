from pl import *
A = ASSETS
D = ("Back view of a teenage boy ice skating away from the viewer on a frozen pond, full body, seen from behind, we see the back of his head. Winter clothes: red knit hat with a pompom and one white stripe (flat red #e43b44, shade #9e2835), short dark brown hair under the hat, teal scarf #17a7b8 with ends on the back, dark navy hooded winter jacket (#3a4466, shade #262b44), red mittens, warm dark trousers, black ice skates with steel blades, a wooden hockey stick (#b86f50) held in the right hand, blade with white tape down on the ice. Gliding on both skates, knees slightly bent, head upright. "
     "Chunky retro mobile game pixel art, 1 pixel dark navy outline #181425, flat bright colours with one shade, no dithering, not anime, no text. Figure fills the 64x96 frame, centred, skates near the bottom edge.")
par([(gen, "slalom/geroy_baza_a", D, 64, 96, None, [(A + "ch_hero_stand.png", "the same boy seen from the front: proportions, pixel size and style")], True, 3),
     (gen, "slalom/geroy_baza_b", D, 64, 96, A + "ch_hero_stand.png", None, True, 11)], 2)
