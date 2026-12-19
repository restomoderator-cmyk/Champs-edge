import sys, json; from pl import *
from PIL import Image
V = ROOT + "/вход/"; O = ROOT + "/ответы/"
PIX = "Polished chunky retro pixel art, crisp pixels, flat bright colours with one shade, 1 pixel dark navy outline #181425 around the figure, no outline inside the face, no dithering, no text, not anime. "
J = []
# лица Штанги и Валенка: радость и удивление вышли с глазами-дугами. Правим от готового спокойного лица: глаза не трогать
for r, who in (("shtanga", "big boy with spiky blond hair, cyan jacket, white scarf"), ("valenok", "boy in a grey ushanka hat, green jacket, orange scarf")):
    base = O + "air/face_%s_a_03.png" % r   # norm
    J.append((edit, "air/face_%s_fix" % r, [base, base], "The same bust portrait of a " + who + " in both images. Keep the head, hat, hair, clothes, size, position and above all the EYES exactly unchanged: the eyes stay small straight dark horizontal slits with a tiny white glint, open, not curved, not closed. Change only eyebrows and mouth. Image 1: happy, wide open smile showing white teeth, eyebrows raised. Image 2: surprised, eyebrows raised high, small round open mouth. " + PIX, 48, 48, None, None, True))
# Штанга во дворе, кадры c и d: глаза-дуги. От готового кадра a: только рука
b = O + "dvor/kids1_a_00.png"
J.append((edit, "dvor/sht_cd_fix", [b, b], "The same tiny boy in both images: spiky blond hair, cyan jacket, white scarf, red mittens. Keep the figure, face, eyes (small dark slits, open), size and position exactly unchanged. Change only this: Image 1: his right arm is raised straight up waving, mouth open. Image 2: his right arm is raised up and slightly to the side waving, mouth open. " + PIX, 48, 48, None, None, True))
par(J, 3)
