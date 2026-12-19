"""Герой слалома (со спины, зимняя одежда как в коде slHero) и мальчик на льду пути Деда."""
import sys; from pl import *
A = ASSETS; V = ROOT + "/вход/"
def sl(n): return Image.open(V + "slalom_kod_%s.png" % n).convert("RGBA").crop((28, 52, 100, 156))
SL = ("Repaint these rough sprites as finished clean pixel art, the same boy in every image, seen from behind (back view), ice skating away from the viewer. Keep in every image the same pose, the same position, the same size and the same colours of every part as in the rough sprite. "
      "He is a boy of 8: short dark brown hair on the back of his head, red knitted winter hat with white stripes, a wide white ribbed cuff and a white pompom, red scarf with white stripes around the neck with one end hanging on the back, dark navy winter jacket with a hood lying on the back, red mittens with white cuffs, dark navy trousers, black ice skates with steel blades, a wooden hockey stick in his right hand with the blade on the ice at the right. "
      "Style: chunky retro mobile game pixel art, dark navy outline #181425 1 pixel thick around the whole figure and between the parts, flat bright colours with one shade, a few simple folds and knit lines, no dithering, not anime, no text, no shadow on the ground, transparent background. "
      "Image 1: gliding on both skates. Image 2: a skating step, the weight on the left skate. Image 3: the same boy WITHOUT the hat: bare head from behind with short dark brown hair, no hat anywhere, no sparkles. Image 4: his left arm is raised high and he waves his red mitten.")
def slalom(): edit("geroi/slalom_a", [sl("stand"), sl("step_a"), sl("hat"), sl("wave")], SL, 72, 104)
def x2(n): return Image.open(A + n).convert("RGBA").resize((102, 108), 0)
KID = ("Every image is an ice hockey player in side view facing right, from a retro mobile game. Redraw him as a SMALL CHILD of 7 years in the same pose: clearly shorter, about three quarters of the original height, with a bigger helmet and head relative to the body, short legs, short arms, a short child's hockey stick, a jersey that is a bit too big for him. "
       "Keep exactly: the same pose and action in each image, the same teal jersey colours #17a7b8 and #0b5f6b, white helmet, dark gloves, dark shorts, teal socks, black skates, left-handed grip, dark navy outline 1 pixel, same chunky pixel size, flat colours, facing right. The skates stay on the bottom row of the image, the figure stays horizontally at the same place. No text, no number, transparent background. "
       "Image 1: standing ready. Image 2: skating stride. Image 3: the other skating stride. Image 4: shooting the puck, the stick swung forward.")
def kid(): edit("geroi/kid_a", [x2("ice_f_stand.png"), x2("ice_f_pl.png"), x2("ice_f_pr.png"), x2("ice_f_shot.png")], KID, 102, 108)
if __name__ == "__main__":
    par([({"slalom": slalom, "kid": kid}[k],) for k in sys.argv[1:]], 3)
