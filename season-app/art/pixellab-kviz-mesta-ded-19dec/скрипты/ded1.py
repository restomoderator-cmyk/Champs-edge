"""Дед-ведущий квиза: 5 поз от утверждённого Деда игры (ch_grandfather_point + спокойное лицо), верх 40x48, точка x2."""
import sys; from pl import *
A = ASSETS; V = ROOT + "/вход/"
f = Image.open(A + "ch_grandfather_point.png").convert("RGBA"); f.alpha_composite(Image.open(A + "fc_grandfather_norm_c.png").convert("RGBA"), (0, 0))
base = f.crop((0, 0, 40, 48)).resize((80, 96), 0); base.save(V + "ded_vhod.png")
KEEP = ("Every image is the same old hockey coach, a quiz show host. Keep exactly the same in every image: head, grey hair, grey beard, face, eyes, nose, dark navy outline 1 pixel, dark navy jacket with a red zip tab, same colours, same chunky pixel size, flat colours, head at the same place and same size, front view. The face stays fully visible: no hand in front of the face. Change only the arms and hands. Hands are skin coloured fists or palms with simple fingers. No text. ")
P = {
 "host": "both arms bent, both hands rest in front at the waist level on a desk edge, palms down, calm host stance",
 "yes": "his left arm at the picture's right side is raised up with a clenched fist above the shoulder next to the head, a victory fist pump, the other arm is down along the body",
 "no": "one arm raised to shoulder height at the side with an open palm facing the viewer, a stop gesture, the other hand on the hip",
 "tell": "one arm raised at the side with the index finger pointing straight up next to the head, telling an interesting fact, the other arm down along the body",
 "hint": "leaning a little, one open palm raised beside his cheek at the side of the head like whispering a secret to the side, the hand is next to the face and does not cover it, the other arm down along the body",
 "yes2": "one arm bent in front of the chest showing a big thumbs up, the other arm down along the body",
 "no2": "both arms spread out to the sides with open palms up, a shrug: no, wrong",
 "host2": "both arms slightly apart and forward, both fists rest at the waist level on a desk edge",
 "tell_b": "one arm bent, the hand held in front of the shoulder below the chin level with the index finger pointing straight up, telling an interesting fact, the other arm down along the body",
 "hint_b": "one hand cupped at the side of his beard at neck level, palm vertical, as if whispering a secret, the other arm down along the body",
 "hint_c": "one arm bent, the hand in front of the chest with the index finger pointing sideways at something, a sly hint, the other hand on the hip",
 "yes_b": "one arm bent with a clenched fist raised in front of the shoulder below the chin level, a happy fist pump, the other arm down along the body",
}
KEEP = KEEP + "The head does not move and does not tilt. Both hands stay below the chin level and fully inside the picture, not at the edge. "
def go(name, keys):
    d = KEEP + " ".join("Image %d: %s." % (i + 1, P[k]) for i, k in enumerate(keys))
    edit("ded/" + name, [base] * len(keys), d, 80, 96)
if __name__ == "__main__":
    go("pozy_c", ["tell_b", "hint_b", "hint_c", "yes_b"])
