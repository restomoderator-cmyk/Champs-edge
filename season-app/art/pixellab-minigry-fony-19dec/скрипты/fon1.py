import sys; from pl import *
A = ASSETS
STYLE = ("Flat clean retro pixel art game background, same style as the style image: large flat colour shapes, thin dark outlines only on furniture, "
 "soft simple lighting, muted dark navy and warm brown palette, no dithering, no noise, no people, no characters, no text, no letters. "
 "Vertical 320x480 room view, straight-on camera at eye level, back wall in the upper half (rows 60-300), plain empty floor in the lower third.")
J = [
 (gen, "fon/home_a", "Cozy old kitchen of a grandfather at night, no people. Back wall with warm beige wallpaper. On the left a window with dark night sky and red curtains, a wooden wall clock, a framed team photograph with only tiny faceless silhouettes, a wooden shelf with jars and a small golden cup. On the right in front a small kitchen table with a white tablecloth with red checks, an enamel teapot and two tea cups. A warm ceiling lamp with orange shade above, warm yellow light pool. Wooden plank floor, empty in the lower third. Warm, quiet. " + STYLE, 320, 480, A + "bg_night.png"),
 (gen, "fon/office_a", "Ice hockey coach office at evening, no people. Back wall dark blue-grey. A big white tactics board with a hockey rink diagram, red and blue magnets and drawn arrows, centred on the wall. To the right a wooden bookshelf with coloured folders, and a window with closed blinds. On the right in front a wooden desk with a green desk lamp, papers and a coffee mug. A simple bench by the wall. Plain dark floor, empty in the lower third. Serious mood. " + STYLE, 320, 480, A + "bg_night.png"),
]
par(J, 2)
print(balance())
