"""Шаг 1: поворот готовой фигурки 3 на 3 в 8 сторон (create-character-pro, rotate_character). python3 rot.py val [sht ...]
Образец: кадр stand из пакета pixellab-dvor-3na3-19dec, отражённый по горизонтали (крюк у ЛЕВОЙ ноги персонажа: левый хват)."""
import sys, json; from pl import *
from PIL import Image
OLD = "/home/user/Champs-edge/season-app/art/pixellab-dvor-3na3-19dec/assets/"
KIDS = ["sht", "val", "push", "rik", "yula"]
def old(ch, pose):
    return Image.open(OLD + "r3_%s%s_%s.png" % (ch, "_me" if ch in KIDS else "", pose)).convert("RGBA")
def ref(ch, pose="stand", cw=64, mirror=True):
    im = old(ch, pose)
    if ch != "yula":
        from lezvie import deblade; im = deblade(im)
    if mirror: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    c = Image.new("RGBA", (cw, cw), (0, 0, 0, 0)); c.paste(im, (cw // 2 - im.width // 2, cw - 3 - im.height)); return c
STYLE = "Chunky retro pixel art, flat bright colours with one shade, 1px dark navy outline #181425, big head, short legs, no dithering, not anime, small plain dot eyes."
BOOT = {"sht": "black boots", "val": "grey felt boots (valenki)", "push": "black boots", "rik": "brown boots", "yula": "white figure skates"}
WHO = {
 "sht": "big good-natured boy, yellow knit hat with a pompom, blond fringe, cyan jacket, yellow scarf and mittens, dark trousers, black boots",
 "val": "calm sturdy boy, yellow ushanka fur hat with ear flaps, brown hair, green jacket, yellow scarf and mittens, dark trousers, grey felt boots (valenki)",
 "push": "boy, yellow ushanka fur hat with ear flaps, dark hair, orange jacket, yellow scarf and mittens, dark navy trousers, black boots",
 "rik": "sly boy, yellow knit hat with a pompom, black hair, magenta-purple jacket, yellow scarf and mittens, dark trousers, brown boots",
 "yula": "small quick girl, yellow knit hat with a pompom, two orange-blond braids, blue jacket, yellow scarf and mittens, dark trousers, white figure skates",
 "next0": "boy, red knit hat with a pompom, dark brown hair, grey-blue jacket, red scarf and mittens, dark navy trousers, black boots",
 "next1": "boy, red ushanka fur hat with ear flaps, black hair, brown jacket, red scarf and mittens, dark trousers, black boots",
 "next2": "cheeky boy, red knit hat with a pompom, orange-blond hair, white jacket, red scarf and mittens, dark navy trousers, brown boots",
 "big0": "tall older teenage boy, red ushanka fur hat, black hair, dark slate-blue jacket, red scarf and mittens, black trousers, black boots",
 "big1": "tall older teenage boy, red knit hat with a pompom, brown hair, dark purple jacket, red scarf and mittens, dark navy trousers, black boots",
 "big2": "tall older teenage boy, red knit hat with a pompom, dark brown hair, deep blue jacket, red scarf and mittens, black trousers, brown boots",
 "jan0": "tall adult yard janitor, grey ushanka fur hat, grey hair, orange hi-vis jacket with two white stripes, dark blue scarf, brown mittens, grey-blue trousers, grey felt boots",
 "jan1": "tall adult yard janitor, brown ushanka fur hat, black hair, orange hi-vis jacket with two white stripes, dark navy scarf, black mittens, dark navy trousers, black boots",
 "jan2": "tall adult yard janitor, dark blue knit hat with a pompom, light grey hair, orange hi-vis jacket with two white stripes, light grey scarf and mittens, grey-blue trousers, grey felt boots",
}
def tool(ch): return "a street broom with orange-yellow bristles" if ch.startswith("jan") else "a wooden hockey stick with a dark blade"
def feet(ch): return "white figure skates with blades" if ch == "yula" else "plain winter boots with flat soles, NO skate blades, he runs on the ice in boots"
def job(ch, sfx="", seed=None):
    r = ref(ch); os.makedirs(ROOT + "/вход/ref", exist_ok=True); r.save(ROOT + "/вход/ref/%s_stand_levyj.png" % ch)
    desc = ("Tiny yard hockey kid figure, the same character as the reference in every direction: " + WHO[ch] + ". Holds " + tool(ch) + ", left-handed: the shaft goes down past HIS LEFT hip and the blade rests on the ice by HIS LEFT foot in all 8 directions "
            "(seen from the back the blade is on the left of the picture, seen from the front on the right of the picture). Feet: " + feet(ch) + ". Same height and proportions as the reference.")
    body = {"description": desc, "image_size": {"width": 64, "height": 64}, "method": "rotate_character", "view": "low top-down", "reference_image": b64(r), "style_description": STYLE, "no_background": True}
    if seed is not None: body["seed"] = seed
    return (run, "rot/" + ch + sfx, "/create-character-pro", body, ["вход/ref/%s_stand_levyj.png" % ch])
if __name__ == "__main__":
    par([job(*(a.split(":") + [""])[:2]) for a in sys.argv[1:]], 3); print(balance())
