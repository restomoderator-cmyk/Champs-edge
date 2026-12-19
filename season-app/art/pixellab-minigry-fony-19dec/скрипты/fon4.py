import sys; from pl import *
A = ASSETS; V = ROOT + "/вход/"
STYLE = ("Flat clean retro pixel art game background in the style of the style image: large flat colour shapes, thin dark outlines only on objects, soft simple lighting, no dithering, no noise, no people, no characters, no text, no letters, no logos. ")
BUS = ("Inside an ice hockey team coach bus at night, no people. Straight-on front view of the back row: one long five-seat rear bench across the bus facing the viewer, seat backs with white headrest covers, seats in one flat dark red colour with one darker red shade. Above the seat backs a wide dark rear window with the night road and a few small distant orange and white lights. Curved dark ceiling with two small dim lights, luggage rails, dark side windows at the left and right edges. Dark aisle floor with two thin yellow lines in the lower part. ")
HOME = ("Cozy old kitchen-living room of a grandfather at night, no people. Warm beige wallpaper wall, dark ceiling. On the left a small window with night sky and red curtains; a round wall clock, a framed team photo with tiny faceless silhouettes, a shelf with jars and a small golden cup; a hanging lamp with an orange shade and warm light. Against the wall an old brown sofa with two cushions. On the right in front a small table with a white and red tablecloth, a blue enamel teapot and two cups. Wooden plank floor. Warm and quiet. ")
KEEP = "Use the layout reference exactly: keep every object at the same position and the same small size as in the layout image, the furniture is small because the room is seen from far; only repaint it clean, detailed and beautiful. "
J = [
 (gen, "fon/bus_d", BUS + KEEP + STYLE, 320, 480, A + "bg_night.png", [(V + "blok_bus.png", "layout: exact positions and sizes of all objects")]),
 (edit, "fon/bus_e", [V + "blok_bus.png"], "Repaint this rough blockout as a finished, clean, beautiful pixel art game background, keeping every shape at exactly the same position and size. " + BUS + STYLE, 320, 480, None, None, False),
 (gen, "fon/home_d", HOME + KEEP + STYLE, 320, 480, A + "bg_night.png", [(V + "blok_home.png", "layout: exact positions and sizes of all objects")]),
]
par(J, 3)
