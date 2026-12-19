import sys, json; from pl import *
from PIL import Image
V = ROOT + "/вход/"
PIX = "Polished chunky retro pixel art for a mobile game, crisp pixels, flat bright colours with one shade and one highlight, 1 pixel dark navy outline #181425 around the whole figure, no outline lines inside the face, no dithering, no anti-aliasing, no text. Not anime. "
FACE = "Faces in our house style: eyes are small plain dark horizontal slits with one tiny white glint, level and open, the same size on both sides; NO pink blush circles on the cheeks, NO arc-shaped happy eyes, NO big white eyeballs, NO big red mouth, NO tongue. Emotion is shown clearly with eyebrows and mouth shape, readable on a phone. "
def load(names, sub, pad=None):
    ims = []
    for n in names:
        im = Image.open(V + sub + n + ".png").convert("RGBA")
        if pad:
            c = Image.new("RGBA", pad, (0, 0, 0, 0)); c.paste(im, ((pad[0] - im.width) // 2, (pad[1] - im.height) // 2)); im = c
        ims.append(im)
    return ims
KIDS = {"sht": "Shtanga: a big good-natured boy with spiky blond hair and no hat, cyan jacket, white scarf, red mittens, wide smile", "val": "Valenok: a boy in a grey ushanka fur hat, green jacket, orange scarf, grey felt boots, holding a hockey stick", "push": "Pushka: a boy in a dark blue ushanka hat, orange jacket, yellow scarf, holding a hockey stick", "rik": "Rikoshet: a boy in a dark knit hat with a pompom, magenta-purple jacket, cyan scarf", "yula": "Yula: a small girl in a white knit hat with a pompom, blond braids, blue jacket, yellow scarf, white skates"}
J = []
ids = list(KIDS)
for part, sel in (("kids1", ids[:4]), ("kids2", ids[4:])):
    names = ["yk_%s_%s" % (k, f) for k in sel for f in "abcd"]; lines = []
    for i, n in enumerate(names):
        k, f = n.split("_")[1], n.split("_")[2]
        lines.append("Image %d: %s; %s." % (i + 1, KIDS[k], {"a": "standing calmly", "b": "standing, head one pixel higher (breathing)", "c": "right arm raised up waving, mouth open talking", "d": "right arm raised up waving a bit to the side, mouth open"}[f]))
    extra = []
    if part == "kids2":
        dn = ["yk_dog_sit", "yk_dog_wag_a", "yk_dog_run_a", "yk_dog_run_b", "yk_dog_back"]
        dl = ["sitting, side view facing right", "sitting, tail wagging, tongue out", "running to the right, legs together", "running to the right, legs stretched", "sitting with its back to us, offended"]
        for n, l in zip(dn, dl): lines.append("Image %d: a yard dog, ginger with a white chest, one floppy ear, red collar, %s." % (len(names) + 1, l)); names.append(n)
    ims = load(names, "dvor/")
    J.append((edit, "dvor/%s_a" % part, ims, "Redraw every tiny winter courtyard figure as polished pixel art in one consistent style, keeping in every image the same character, the same size, pose, clothes colours and position on the canvas, feet on the same row, transparent background. Kids in winter clothes, facing the viewer. " + FACE + PIX + " ".join(lines), 48, 48, None, None, True))
    json.dump(names, open(V + "dvor/%s.json" % part, "w"))
EMO = {"norm": "calm, neutral", "joy": "happy: open smile showing teeth, eyebrows up, eyes stay as slits", "sad": "sad: mouth corners down, eyebrows tilted, one single small tear", "mad": "angry: frowning eyebrows down, clenched mouth", "hot": "nervous, hot head: worried eyebrows, one sweat drop on the temple, tight mouth", "sig": "determined: lowered straight eyebrows, firm mouth", "tease": "teasing: one eyebrow up, sly one-sided smirk, one eye winking", "wow": "surprised: eyebrows high, small open mouth, eyes a little wider but still small"}
RIV = {"shtanga": "big boy with spiky blond hair, no hat, cyan jacket, white scarf", "valenok": "boy in a grey ushanka fur hat, green jacket, orange scarf", "pushka": "boy in a dark blue ushanka hat, orange jacket, yellow scarf", "rikoshet": "boy in a dark knit hat with a pompom, purple jacket, cyan scarf", "yula": "small girl in a white knit hat with a pompom, blond braids, blue jacket, yellow scarf", "shlagbaum": "big older boy with spiky orange hair, dark jacket, red-and-white striped scarf"}
rids = list(RIV)
for a in range(0, 6, 2):
    names = ["face_%s_%s" % (r, e) for r in rids[a:a + 2] for e in EMO]
    lines = ["Image %d: %s; %s." % (i + 1, RIV[n.split("_")[1]], EMO[n.split("_")[2]]) for i, n in enumerate(names)]
    J.append((edit, "air/faces%d_a" % (a // 2 + 1), load(names, "air/"), "Redraw every bust portrait (head and shoulders, facing the viewer) as polished pixel art in one consistent style, keeping the same character, hat, hair, clothes colours, the same size and position on the canvas, transparent background. " + FACE + PIX + " ".join(lines), 48, 48, None, None, True))
    json.dump(names, open(V + "air/faces%d.json" % (a // 2 + 1), "w"))
J.append((edit, "air/keepers_a", load(["keeper_0", "keeper_1"], "air/", (64, 64)), "Redraw both sprites as polished pixel art keeping the same size, pose and position: a tiny table-hockey goalie figure seen from the front in a wide stance with big leg pads, blocker, catching glove and stick, white mask. Image 1: red jersey. Image 2: blue jersey. Transparent background. " + PIX, 64, 64, None, None, True))
par(J, 3)
print(balance())
