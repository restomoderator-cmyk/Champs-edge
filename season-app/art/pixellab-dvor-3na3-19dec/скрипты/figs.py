"""Фигурки 3 на 3: рисунок кода по позам -> edit-images-v2 (перерисовать, всё на местах). python3 figs.py <имя пачки> ...  (пачки в BATCH)"""
import sys, json; from pl import *
from PIL import Image
V = ROOT + "/вход/"
CW, FXC, FYC = 64, 32, 61   # холст запроса, точка ног
PIX = "Chunky retro pixel art, flat bright colours with one shade, 1px dark navy outline #181425 around figure and stick, no outline inside the face, no dithering, no text, no ground shadow. Not anime. "
FACE = "Eyes: small plain dark dots, level; no blush circles, no arc eyes, no big white eyeballs, no tongue. "
Y, Rd = "bright yellow", "red"
CH = {
 "sht": "Shtanga, a big good-natured boy: %s knit hat with a pompom, blond fringe under it, cyan jacket, %s scarf and mittens, dark trousers, black boots, wide friendly smile, wooden hockey stick with a dark blade" % (Y, Y),
 "val": "Valenok, a calm sturdy boy: %s ushanka fur hat with ear flaps, brown hair, green jacket, %s scarf and mittens, dark trousers, grey felt boots (valenki), wooden hockey stick with a dark blade" % (Y, Y),
 "push": "Pushka, a boy: %s ushanka fur hat with ear flaps, dark hair, orange jacket, %s scarf and mittens, dark navy trousers, black boots, wooden hockey stick with a dark blade" % (Y, Y),
 "rik": "Rikoshet, a sly boy: %s knit hat with a pompom, black hair, magenta-purple jacket, %s scarf and mittens, dark trousers, brown boots, wooden hockey stick with a dark blade" % (Y, Y),
 "yula": "Yula, a small quick girl: %s knit hat with a pompom, two orange-blond braids, blue jacket, %s scarf and mittens, dark trousers, white figure skates, wooden hockey stick with a dark blade" % (Y, Y),
 "next0": "a boy from the next yard: red knit hat with a pompom, dark brown hair, grey-blue jacket, red scarf and mittens, dark navy trousers, black boots, wooden hockey stick with a dark blade",
 "next1": "a boy from the next yard: red ushanka fur hat with ear flaps, black hair, brown jacket, red scarf and mittens, dark trousers, black boots, wooden hockey stick with a dark blade",
 "next2": "a cheeky boy from the next yard: red knit hat with a pompom, orange-blond hair, white jacket, red scarf and mittens, dark navy trousers, brown boots, toothy grin, wooden hockey stick with a dark blade",
 "big0": "a tall older teenage boy (about 16, taller and broader than a kid): red ushanka fur hat, black hair, dark slate-blue jacket, red scarf and mittens, black trousers, black boots, wooden hockey stick with a dark blade",
 "big1": "a tall older teenage boy (about 16, taller and broader than a kid): red knit hat with a pompom, brown hair, dark purple jacket, red scarf and mittens, dark navy trousers, black boots, cocky grin, wooden hockey stick with a dark blade",
 "big2": "a tall older teenage boy (about 16, taller and broader than a kid): red knit hat with a pompom, dark brown hair, deep blue jacket, red scarf and mittens, black trousers, brown boots, wooden hockey stick with a dark blade",
 "jan0": "a tall adult yard janitor: grey ushanka fur hat, grey hair, orange hi-vis jacket with two white stripes, dark blue scarf, brown mittens, grey-blue trousers, grey felt boots; instead of a stick he holds a street broom with orange-yellow bristles",
 "jan1": "a tall adult yard janitor: brown ushanka fur hat, black hair, orange hi-vis jacket with two white stripes, dark navy scarf, black mittens, dark navy trousers, black boots, grin; instead of a stick he holds a street broom with orange-yellow bristles",
 "jan2": "a tall adult yard janitor: dark blue knit hat with a pompom, light grey hair, orange hi-vis jacket with two white stripes, light grey scarf and mittens, grey-blue trousers, grey felt boots; instead of a stick he holds a street broom with orange-yellow bristles",
}
PO = {
 "stand": "stands calmly, stick blade on the ice at his side",
 "skate_a": "skating stride, one leg pushed out sideways, leaning",
 "glide": "gliding, feet apart, knees slightly bent",
 "skate_b": "skating stride, other leg pushed out, leaning the other way",
 "brake": "hard stop, feet sideways, knees deeply bent, leaning back",
 "windup": "slap shot wind-up, knees bent, stick raised high",
 "shot": "slap shot follow-through, body twisted, stick swung low forward",
 "pass": "passing, blade pushed out along the ice to the left",
 "recv": "receiving a pass, crouched low, feet wide, blade flat on ice",
 "poke": "poke check, deep lunge, stick reaching far to the lower left",
 "stumble": "losing balance, arms flung out, one foot up, mouth open",
 "fall": "fallen, lying flat on his side, head to the right, stick beside",
 "cheer": "celebrating, both arms up, stick overhead, open eyes, big smile",
 "sad": "upset, head lowered, open eyes, mouth corners down",
 "shove": "shoulder check, leaning hard to the right, knees bent",
 "spin": "spin move, arms spread wide to both sides, feet together",
 "belly": "sliding on the belly, body horizontal, head to the right, arms and stick stretched forward",
 "sit": "sitting on the ice, legs spread toward the viewer, arms out, surprised, stick lying beside",
 "tow": "leaning to the right, one arm stretched far right grabbing, knees bent, mouth open, no stick",
}
P16 = ["stand", "skate_a", "glide", "skate_b", "brake", "windup", "shot", "pass", "recv", "poke", "stumble", "fall", "cheer", "sad", "shove", "spin"]
P3 = ["belly", "sit", "tow"]
def src(ch, pose, cw=None):
    cw = cw or CW
    f = ch + ("_me" if ch in ("sht", "val", "push", "rik", "yula") else "") + "_" + pose
    im = Image.open(V + "figs2/" + f + ".png").convert("RGBA"); bb = im.getbbox()
    c = Image.new("RGBA", (cw, cw), (0, 0, 0, 0)); fy = cw - 3
    if pose in ("fall", "belly"): x0 = (bb[0] + bb[2]) // 2 - cw // 2; y0 = bb[3] - fy - 1   # лежит: по середине, на нижней строке
    else: x0 = 64 - cw // 2; y0 = 110 - fy
    c.paste(im.crop((x0, y0, x0 + cw, y0 + cw)), (0, 0)); return c
COMMON = ("Front view, whole body, big head, short legs; same height, clothes colours and place on the canvas as the source (feet on the same row, centred). "
          "Sources are rough placeholders: draw each pose clearly and expressively. Transparent background. ")
def job(name, items, cw=None):
    cw = cw or CW
    ims = [src(c, p, cw) for c, p in items]
    chars = []; [chars.append(c) for c, p in items if c not in chars]
    if len(chars) == 1:
        body = "Every image is the SAME character: " + CH[chars[0]] + ". " + COMMON + FACE + PIX + " ".join("Image %d: %s." % (i + 1, PO[p]) for i, (c, p) in enumerate(items))
    else:
        who = " ".join("Images %s: %s." % (",".join(str(i + 1) for i, (c2, p) in enumerate(items) if c2 == c), SHORT2.get(c) or CH[c]) for c in chars)
        poses = []; [poses.append(p) for c, p in items if p not in poses]
        what = " ".join("Images %s: %s." % (",".join(str(i + 1) for i, (c, p2) in enumerate(items) if p2 == p), PO[p]) for p in poses)
        body = who + " " + COMMON + FACE + PIX + "Poses. " + what
    desc = "Redraw every tiny hockey figure as polished pixel art in one style. " + body
    assert len(desc) <= 2000, len(desc)
    os.makedirs(V + "pachki", exist_ok=True); json.dump(items, open(V + "pachki/%s.json" % name, "w"))
    return (edit, "figs/" + name, ims, desc, cw, cw, None, None, True)
SHORT2 = {"sht": "big boy, yellow pompom hat, blond fringe, cyan jacket, yellow scarf and mittens, black boots, big smile", "val": "boy, yellow ushanka fur hat, green jacket, yellow scarf and mittens, grey felt boots",
 "push": "boy, yellow ushanka fur hat, orange jacket, yellow scarf and mittens, black boots", "rik": "boy, yellow pompom hat, black hair, magenta-purple jacket, yellow scarf and mittens, brown boots",
 "yula": "small girl, yellow pompom hat, orange-blond braids, blue jacket, yellow scarf and mittens, white skates", "next0": "boy, red pompom hat, grey-blue jacket, red scarf and mittens",
 "next1": "boy, red ushanka fur hat, brown jacket, red scarf and mittens", "next2": "boy, red pompom hat, blond hair, white jacket, red scarf and mittens, grin",
 "big0": "tall teenager, red ushanka fur hat, dark slate-blue jacket, red scarf and mittens", "big1": "tall teenager, red pompom hat, dark purple jacket, red scarf and mittens, grin", "big2": "tall teenager, red pompom hat, deep blue jacket, red scarf and mittens",
 "jan0": "tall adult janitor, grey ushanka, orange hi-vis jacket with two white stripes, broom with orange bristles instead of a stick", "jan1": "tall adult janitor, brown ushanka, black hair, orange hi-vis jacket with two white stripes, broom instead of a stick, grin",
 "jan2": "tall adult janitor, dark blue pompom hat, grey hair, orange hi-vis jacket with two white stripes, broom instead of a stick"}
BATCH = {}
for c in CH: BATCH[c + "_A"] = [(c, p) for p in P16]
EX = {"extra_k1": (["sht", "val", "push", "rik", "yula"], 64), "extra_k2": (["next0", "next1", "next2"], 64), "extra_t1": (["big0", "big1", "big2"], 80), "extra_t2": (["jan0", "jan1", "jan2"], 80)}
SIZE = {}
for n, (cs, w) in EX.items(): BATCH[n] = [(c, p) for c in cs for p in P3]; SIZE[n] = w
if __name__ == "__main__":
    par([job(n + sfx, BATCH[n], SIZE.get(n)) for a in sys.argv[1:] for n, sfx in [(a.split(":")[0], a.split(":")[1] if ":" in a else "")]], 3)
    print(balance())
