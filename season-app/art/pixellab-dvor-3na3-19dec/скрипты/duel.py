"""Бросающий в буллитах: образец = вид со спины утверждённого нападающего PixelLab (персонаж d20b719a, поворот north). python3 duel.py A B"""
import sys; from pl import *
V = ROOT + "/вход/hero/"
im = Image.open(V + "rot_north.png").convert("RGBA"); c = Image.new("RGBA", (64, 64), (0, 0, 0, 0)); c.paste(im, (6, 3)); c = c.resize((128, 128), Image.NEAREST); c.save(V + "north_128.png")
COMMON = ("Keep exactly the same character, same size, same chunky pixel art style with dark navy 1-pixel outline, same colours: white helmet with cyan stripe, turquoise jersey with white hem stripe, navy pants, navy gloves, white socks with a turquoise stripe, one dark navy hockey stick with one blade. "
          "View from BEHIND: we see his back and the back of the helmet, no face; he looks away from us up the ice toward a far goal. Skates stay at the same ground level. Everything stays inside the frame. Transparent background, no shadow, no text, no numbers on the back. "
          "He is a LEFT-handed shooter: the stick and its blade are on the LEFT side of the picture.\n")
SETS = {"A": ["ready stance before a penalty shot: knees a little bent, both gloves on the stick, blade flat on the ice in front of him on the left.",
              "skating stride away from us: left leg pushed back and out, right knee bent, body leaning forward, both gloves on the stick, blade on the ice on the left.",
              "skating stride away from us with the other leg: right leg pushed back and out, left knee bent, body leaning forward, blade on the ice on the left.",
              "low focused aiming crouch: knees bent deep, torso leaning forward, head low, blade flat on the ice on the left, ready to shoot."],
        "B": ["wrist shot wind-up: the stick pulled back toward us on the left side, blade lifted off the ice behind his left skate, shoulders turned, knees bent.",
              "wrist shot release: weight on the front leg, the stick swept forward away from us, blade pointing up the ice on the left, arms extended.",
              "celebrating a goal, seen from behind: both arms raised high, the stick held up in the left hand above the helmet, body stretched tall.",
              "missed, seen from behind: head hanging down, shoulders dropped, the stick lowered with the blade resting on the ice on the left."]}
if __name__ == "__main__":
    par([(edit, "duel/sh_%s" % (a if ":" not in a else a.replace(":", "")), [V + "north_128.png"] * 4, COMMON + "\n".join("Image %d: %s" % (i + 1, t) for i, t in enumerate(SETS[a.split(":")[0]])), 128, 128, None, None, True) for a in sys.argv[1:]], 2)
    print(balance())
