import sys; from pl import *
from PIL import Image
V = ROOT + "/вход/"
PIX = ("Polished retro pixel art for a mobile game, crisp pixels, limited bright palette, no dithering noise, no anti-aliasing, no text. ")
def pad(names, size):
    out = []
    for n in names:
        im = Image.open(V + "slalom/spr_%s.png" % n).convert("RGBA"); c = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        c.paste(im, ((size - im.width) // 2, size - im.height - (size - im.height) // 4)); out.append(c)
    return out
G1 = ["dog_0", "dog_1", "dogb_0", "dogb_1", "sled_0", "sled_1", "sledman", "snowman", "bench", "fire_0", "fire_1", "ramp", "sign", "house_0", "house_1", "reeds"]
J = [
 (edit, "dvor/world_a", [V + "dvor_world.png"], "Repaint this rough winter courtyard as a finished, rich, beautiful pixel art game scene, keeping every building, garage, window, door, rink, pond, tree, bench, lamp and path at exactly the same position and size. A cozy Russian winter courtyard in daylight: a beige five-storey apartment block with dark switched-off windows and an entrance porch with an air hockey table inside, a ground-floor window with a TV, three garages with red, green and grey-blue doors and snow on the roofs, a small flooded ice rink with wooden boards, a round frozen pond with small flags, bare trees, a bench, two street lamps, distant grey-blue city blocks, snowdrifts, footprints. Even overcast daylight, snow white and pale blue, no night colours, no people, no animals, no text. Keep the sky fully transparent. " + PIX, 320, 480, None, None, True),
 (edit, "slalom/sl2_far_a", [V + "slalom/sl3_far.png"], "Repaint this flat silhouette as a finished, rich, beautiful pixel art distant landscape layer, keeping the same outline height and position: low snowy hills and a far row of blue-grey and green fir trees with snow, slightly hazy. Even daylight. Keep everything above the hills fully transparent, no sky, no sun, no clouds. " + PIX, 384, 230, None, None, True),
 (edit, "slalom/sl2_near_a", [V + "slalom/sl3_near.png"], "Repaint this flat silhouette as a finished, rich, beautiful pixel art foreground layer of a pond shore, keeping the same outline height and position: a row of big dark green fir trees with snow on the branches, a few small street lamps with dark switched-off glass standing on the snowy bank, a strip of white snow bank at the very bottom with a pale blue ice edge line on the last row. Even daylight. Keep everything above the trees fully transparent, no sky. " + PIX, 384, 236, None, None, True),
 (edit, "slalom/g1_a", pad(G1, 64), "Redraw every sprite as polished chunky retro pixel art in one consistent style: 1 pixel dark navy outline #181425, flat bright colours with one shade and one highlight, readable at small size. Keep in every image the same object, the same size, pose, direction and position, transparent background. Dogs are ginger with a white chest and one floppy ear. People have simple faces with small dark slit eyes, not anime. " + PIX, 64, 64, None, None, True),
]
par(J, 4)
print(balance())
