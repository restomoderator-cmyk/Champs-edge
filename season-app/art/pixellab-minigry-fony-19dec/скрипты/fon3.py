import sys; from pl import *
A = ASSETS
STYLE = ("Flat clean retro pixel art game background, same style as the style image: large flat colour shapes, thin dark outlines only on objects, "
 "soft simple lighting, muted dark navy palette, no dithering, no noise, no people, no characters, no text, no letters, no logos. Vertical 320x480 view. ")
BUS = ("Inside an ice hockey team coach bus at night, no people. Straight-on flat front view of the very back row of the bus: one long five-seat rear bench across the full width, facing the viewer, high seat backs with white headrest covers, seats in one flat dark red colour with one darker red shade. Above the seat backs a wide dark rear window with the night road outside and a few small distant orange and white lights. Curved dark ceiling with two small dim reading lights, a thin metal luggage rail on the left and right. In front of the bench a dark empty aisle floor with a thin yellow line, empty in the lower third. Quiet road home at night. Symmetric composition, eye-level camera. ")
J = [
 (gen, "fon/bus_b", BUS + STYLE, 320, 480, A + "bg_night.png"),
 (gen, "fon/bus_c", BUS + STYLE, 320, 480, A + "bg_corridor.png", None, False, 7),
]
par(J, 3)
