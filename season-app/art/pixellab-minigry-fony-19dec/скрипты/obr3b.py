import sys, json; from pl import *
from PIL import Image
V = ROOT + "/вход/"
PIX = "Polished chunky retro pixel art, crisp pixels, flat bright colours with one shade, 1 pixel dark navy outline #181425 around the figure, no outline inside the face, no dithering, no text, not anime. "
FACE = "Eyes: small plain dark horizontal slits with one tiny white glint, level, open. NO pink blush circles, NO arc-shaped happy eyes, NO big white eyeballs, NO big red mouth, NO tongue. Emotion shown clearly by eyebrows and mouth. "
def load(names, sub):
    return [Image.open(V + sub + n + ".png").convert("RGBA") for n in names]
KIDS = {"sht": "big good-natured boy, spiky blond hair, no hat, cyan jacket, white scarf, red mittens, wide smile", "val": "boy in grey ushanka hat, green jacket, orange scarf, grey felt boots, hockey stick at his side", "push": "boy in dark blue ushanka hat, orange jacket, yellow scarf, hockey stick at his side", "rik": "boy in dark knit pompom hat, magenta-purple jacket, cyan scarf", "yula": "small girl in white knit pompom hat, blond braids, blue jacket, yellow scarf, white skates"}
POSE = {"a": "standing calmly", "b": "standing, head one pixel higher", "c": "right arm raised waving, mouth open", "d": "right arm raised waving slightly aside, mouth open"}
J = []
ids = list(KIDS)
for part, sel in (("kids1", ids[:2]), ("kids2", ids[2:4]), ("kids3", ids[4:])):
    names = ["yk_%s_%s" % (k, f) for k in sel for f in "abcd"]
    lines = ["Image %d: %s; %s." % (i + 1, KIDS[n.split("_")[1]], POSE[n.split("_")[2]]) for i, n in enumerate(names)]
    if part == "kids3":
        for n, l in zip(["yk_dog_sit", "yk_dog_wag_a", "yk_dog_run_a", "yk_dog_run_b", "yk_dog_back"], ["sitting, side view facing right", "sitting, tail wagging", "running right, legs together", "running right, legs stretched", "sitting with its back to us"]):
            lines.append("Image %d: ginger yard dog with white chest, one floppy ear, red collar, %s." % (len(names) + 1, l)); names.append(n)
    J.append((edit, "dvor/%s_a" % part, load(names, "dvor/"), "Redraw every tiny winter courtyard figure as polished pixel art in one consistent style. Keep in every image the same character, size, pose, clothes colours and position, feet on the same row, transparent background. Kids face the viewer. " + FACE + PIX + " ".join(lines), 48, 48, None, None, True))
    json.dump(names, open(V + "dvor/%s.json" % part, "w"))
EMO = {"norm": "calm", "joy": "happy, open smile with teeth, brows up", "sad": "sad, mouth down, tilted brows, one small tear", "mad": "angry, brows down, clenched mouth", "hot": "nervous, worried brows, one sweat drop, tight mouth", "sig": "determined, straight low brows, firm mouth", "tease": "teasing, one brow up, sly one-sided smirk, one eye winking", "wow": "surprised, brows high, small open mouth"}
RIV = {"shtanga": "big boy, spiky blond hair, no hat, cyan jacket, white scarf", "valenok": "boy in grey ushanka hat, green jacket, orange scarf", "pushka": "boy in dark blue ushanka hat, orange jacket, yellow scarf", "rikoshet": "boy in dark knit pompom hat, purple jacket, cyan scarf", "yula": "small girl in white knit pompom hat, blond braids, blue jacket, yellow scarf", "shlagbaum": "big older boy, spiky orange hair, dark jacket, red-white striped scarf"}
for r in RIV:
    names = ["face_%s_%s" % (r, e) for e in EMO]
    lines = ["Image %d: %s." % (i + 1, EMO[n.split("_")[2]]) for i, n in enumerate(names)]
    J.append((edit, "air/face_%s_a" % r, load(names, "air/"), "Redraw every bust portrait (head and shoulders, facing the viewer) as polished pixel art in one consistent style. The same character in all images: " + RIV[r] + ". Keep hat, hair, clothes colours, size and position, transparent background. " + FACE + PIX + " ".join(lines), 48, 48, None, None, True))
    json.dump(names, open(V + "air/face_%s.json" % r, "w"))
par(J, 3)
print(balance())
