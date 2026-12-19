"""Четыре лица: вход (фигура + лицо, верх 40x40, точка x2), маски и запросы inpaint-v3."""
import sys; from pl import *
import numpy as np
A = ASSETS; V = ROOT + "/вход/"
def head(fig, face, y0=0):
    f = Image.open(A + fig).convert("RGBA")
    if face: fc = Image.open(A + face).convert("RGBA"); f.alpha_composite(fc, (0, 0))
    return f.crop((0, y0, 40, y0 + 40)).resize((80, 80), 0)
def mask(rects):
    m = Image.new("RGB", (80, 80), "black"); d = ImageDraw.Draw(m)
    for x0, y0, x1, y1 in rects: d.rectangle([x0 * 2, y0 * 2, x1 * 2 + 1, y1 * 2 + 1], fill="white")
    return m
from PIL import ImageDraw
COMMON = " Chunky retro pixel art, big square pixels, flat colours, same skin colours as around, no outline inside the face, not anime, no hands."
T = {
 "hero3_stern": ("ch_hero3_stand.png", "fc_hero3_stern_c.png", 0, [(11, 10, 28, 14)],
   "Eyebrows of a stern, focused adult man: two THIN straight dark brown eyebrows, each only 1 pixel thick and 5 pixels long, level, lowered close to the eyes, with only the inner ends 1 pixel lower. Plain skin between and above them. Not thick, not heavy, not angry."),
 "kid_stern": ("ch_kid_stand.png", "fc_kid_stern_c.png", 0, [(13, 9, 26, 11), (14, 17, 25, 20)],
   "A kind 8-year-old boy who is just serious and attentive, not angry: short thin light brown eyebrows, almost level, 1 pixel thick, slightly lowered, no frown wrinkles, plain skin. Small straight calm closed mouth, a short thin line with level corners, no frown."),
 "hero4_wow_c": ("ch_hero4_stand.png", "fc_hero4_wow_c.png", 0, [(12, 20, 27, 27)],
   "Mouth of a surprised grey-haired old man: a small slightly open mouth, a dark level horizontal shape 4 pixels wide and 2 pixels tall, centered under the nose, corners level, not turned down, not a frown, not a round o. Plain skin around, no wrinkles, clean chin."),
 "hero4_wow_o": ("ch_hero4_stand.png", "fc_hero4_wow_o.png", 0, [(12, 20, 27, 27)],
   "Mouth of a surprised grey-haired old man who speaks: an open mouth, a dark level horizontal rounded rectangle 6 pixels wide and 3 pixels tall, centered under the nose, corners level, not turned down, not a frown, not a round o. Plain skin around, no wrinkles, clean chin."),
 "stand_emblema": ("ch_stand_stand.png", None, 24, [(13, 20, 26, 34)],
   "Chest of a boy's bright cyan hockey jersey #2ce8f5 with a club emblem in the middle of the chest: a dark teal square #1d979f, 8 pixels wide and 8 pixels tall, with a complete white frame 1 pixel thick on all four sides (top, bottom, left, right). The emblem sits 3 pixels below the collar and does not touch it. Above it a small round neckline with a thin darker cyan collar. Around the emblem plain flat bright cyan jersey."),
 "stand_sit_emblema": ("ch_stand_sit.png", None, 24, [(13, 23, 26, 37)],
   "Chest of a boy's bright cyan hockey jersey #2ce8f5 with a club emblem in the middle of the chest: a dark teal square #1d979f, 8 pixels wide and 8 pixels tall, with a complete white frame 1 pixel thick on all four sides (top, bottom, left, right). The emblem sits 3 pixels below the collar and does not touch it. Above it a small round neckline with a thin darker cyan collar. Around the emblem plain flat bright cyan jersey."),
 "dad_ushi": ("ch_dad_stand.png", "fc_dad_norm_c.png", 0, [(3, 12, 7, 18), (32, 12, 36, 18)],
   "The sides of a man's head at eye level with small neat human ears: on each side one small ear, only 2 pixels wide and 4 pixels tall, skin colour #e8b796 with one darker pixel #c98a5e inside, with a dark navy outline #181425 1 pixel thick around it, attached to the head. Above the ear dark brown hair, below the ear the cheek with the dark outline of the head going straight down. Transparent empty background outside the head."),
 "prince_ushi": ("ch_prince_stand.png", "fc_prince_norm_c.png", 0, [(6, 13, 11, 18), (29, 13, 34, 18)],
   "The sides of a young man's head at eye level with small neat human ears: on each side one small ear, 2 pixels wide and 4 pixels tall, skin colour #e8b796 with one darker pixel #c98a5e inside, with a dark navy outline #181425 1 pixel thick around it, attached to the head, no holes, no gaps. Next to the ear plain skin of the cheek. Above the ear dark grey hair. Transparent empty background outside the head."),
 "king_veko": ("ch_king_stand.png", "fc_king_norm_c.png", 0, [(11, 13, 30, 15)],
   "Two ordinary open level eyes of a confident adult man, symmetrical, no slant: each eye is a dark navy horizontal bar 5 pixels wide and 2 pixels tall with one white glint pixel at its top, both eyes at exactly the same height, straight horizontal upper lid, no slanted eyelid line, no eyeliner. Plain skin #e8b796 between and around the eyes."),
}
def emblem():
    f = Image.open(A + "ch_stand_stand.png").convert("RGBA"); a = np.array(f)
    ys, xs = np.where((a[:, :, 0] == 0x1d) & (a[:, :, 1] == 0x97)); print("эмблема", xs.min(), xs.max(), ys.min(), ys.max())
    return (xs.min(), xs.max(), ys.min(), ys.max())
if __name__ == "__main__":
    J = []
    for k in sys.argv[1:]:
        seed = None
        if ":" in k: k, seed = k.split(":"); seed = int(seed)
        fig, face, y0, rects, desc = T[k]
        im = head(fig, face, y0); m = mask(rects); im.save(V + k + "_vhod.png"); m.save(V + k + "_maska.png")
        J.append((inpaint, "lica/" + k + ("_s%d" % seed if seed else ""), im, m, desc + COMMON, seed, True))
    par(J, 3)
