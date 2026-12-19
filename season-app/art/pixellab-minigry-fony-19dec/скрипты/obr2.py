import sys, json; from pl import *
from PIL import Image
V = ROOT + "/вход/"
PIX = ("Polished retro pixel art for a mobile game, crisp pixels, limited bright palette, no dithering noise, no anti-aliasing, no text. ")
LAYER = "Even overcast daylight, snow is white and pale blue. Keep everything above the landscape fully transparent: no sky, no sun, no clouds. "
FAR = "Repaint this flat silhouette as a finished, rich, beautiful pixel art distant landscape layer, keeping the same outline, height and position of every shape: "
NEAR = "Repaint this flat silhouette as a finished, rich, beautiful pixel art foreground layer of a frozen pond shore, keeping every object at exactly the same position and size, including the small street lamps with dark switched-off glass on the bank, the white snow bank strip at the very bottom and the pale blue ice edge line on the last rows: "
# номер вида по заданию -> номер дня в игре (0 = воскресенье)
VIEWS = {
 1: (1, "two mountain ridges: a far high grey-blue rocky ridge with white snow caps and a nearer lower darker ridge, a saddle between the peaks right of centre.", "low dark green hills and small fir trees with snow along the bank."),
 2: (2, "low snowy hills and a far row of blue-grey and green fir trees with snow, slightly hazy.", "a row of big dark green fir trees with snow on the branches."),
 3: (3, "pale snowy hills with small distant blue-green fir trees.", "a village: seven or eight small wooden houses in a row with snow on dark roofs, brick chimneys, dark switched-off windows, a white water tower or small church as the high point, a wooden fence and small fir trees between the houses."),
 4: (4, "open tundra: very low gentle pale blue-grey hills, lots of empty space.", "flat snowy tundra bank with a few tiny fir trees, small reeds and one small hut with a chimney on the right."),
 5: (5, "pale blue-grey silhouettes of distant city tower blocks and a tall thin TV tower.", "a row of dark navy city apartment blocks with rows of small dark switched-off windows, a brick factory chimney, an embankment with street lamps."),
 6: (6, "a forest and hills seen through a snowstorm: very pale grey-blue soft shapes of fir trees, few details, colours #8795a8 and #b3bccb.", "big grey-blue fir trees covered with snow, seen through a blizzard, muted grey-blue tones."),
 7: (0, "distant gentle hills on an open horizon in muted violet-grey.", "an open flat bank: a lonely bare tree on the left, an old wooden windmill on the right, small dark fir silhouettes and dry reeds."),
}
def pad(names, size):
    out = []; meta = {}
    for n in names:
        im = Image.open(V + "slalom/spr_%s.png" % n).convert("RGBA"); c = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        ox, oy = (size - im.width) // 2, (size - im.height) // 2; c.paste(im, (ox, oy)); out.append(c); meta[n] = [ox, oy, im.width, im.height]
    return out, meta
SPR = "Redraw every sprite as polished chunky retro pixel art in one consistent style: 1 pixel dark navy outline #181425, flat bright colours with one shade and one highlight, readable at small size. Keep in every image the same object, the same size, pose, direction and position, transparent background. People have simple faces with small dark slit eyes, not anime. "
GROUPS = {
 "g2": (64, ["flagR", "flagB", "broom_0", "broom_1", "badge_coins30", "badge_sled3", "badge_clean900", "badge_trick3", "badge_combo25", "badge_jump12", "badge_escape1", "badge_dist2000", "badge0"], "Flags on poles, a street cleaner in an orange vest with a broom (two frames), and round golden medals on red-blue ribbons with a small icon each. "),
 "g3": (80, ["branch", "pile", "drift", "fisher", "fir"], "A fallen tree branch with green needles and snow, a soft snow pile, a tall snowdrift with a red-white striped pole and red flag, an ice fisherman in a green coat sitting on a box with a fishing rod, a fir tree with snow on the branches. "),
 "g4": (128, ["hole", "lamp_0", "lamp_1"], "An ice hole with dark blue water and broken white ice edge marked by two red-white striped poles with red flags; a tall street lamp switched off (dark glass); the same street lamp switched on (warm yellow glass, no rays). "),
 "g5": (32, ["coin_0", "coin_1", "coin_2", "coin_3", "puck", "puckG", "puck0", "jumpmark", "fish", "fishup", "ball", "pw_thermos", "pw_boost", "pw_magnet", "pw_shield"], "Tiny game icons: a golden puck coin spinning (four frames: flat, three quarter, edge, three quarter), a black hockey puck with a white stripe, a golden puck, a grey empty puck outline, a green up arrow, a small grey fish, a fish jumping up, a snowball, and four round power-up badges (yellow lightning, red magnet, blue shield, green thermos). "),
}
J = [(edit, "dvor/world_b", [V + "dvor_world_magenta.png"], "Repaint this rough winter courtyard as a finished, rich, beautiful pixel art game scene, keeping every building, garage, window, door, rink, pond, tree, bench, lamp and path at exactly the same position and size. A cozy Russian winter courtyard in daylight: a beige five-storey apartment block with dark switched-off windows and an entrance porch with an air hockey table inside, a ground-floor window with a TV, three garages with red, green and grey-blue doors and snow on the roofs, a small flooded ice rink with wooden boards, a round frozen pond with small flags, bare trees, a bench, two street lamps, distant grey-blue city blocks, white snow on the ground with snowdrifts and footprints. Even overcast daylight, snow white and pale blue, no people, no animals, no text. The sky area stays one flat solid magenta colour #ff00ff exactly as in the input. " + PIX, 320, 480, None, None, False)]
meta_all = {}
for n, (d, far, near) in VIEWS.items():
    if n != 2: J.append((edit, "slalom/sl%d_far_a" % n, [V + "slalom/sl%d_far.png" % (d + 1)], FAR + far + " " + LAYER + PIX, 384, 230, None, None, True))
    if n != 2: J.append((edit, "slalom/sl%d_near_a" % n, [V + "slalom/sl%d_near.png" % (d + 1)], NEAR + near + " " + LAYER + PIX, 384, 236, None, None, True))
for g, (size, names, what) in GROUPS.items():
    ims, meta = pad(names, size); meta_all[g] = {"size": size, "names": names, "pos": meta}
    J.append((edit, "slalom/%s_a" % g, ims, SPR + what + PIX, size, size, None, None, True))
json.dump(meta_all, open(ROOT + "/вход/slalom_gruppy.json", "w"), ensure_ascii=False, indent=1)
par(J, 3)
print(balance())
