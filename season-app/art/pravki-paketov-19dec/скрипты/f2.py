#!/usr/bin/env python3
"""Финты: защитник для планшета спинорамы (только картинка). Образец: стойка защитника PixelLab лицом к зрителю (пакет матча, сторона s)."""
import sys; from pl import *
src='/home/user/Champs-edge/season-app/art/pixellab-match-8storon-19dec/вход/f_s_stoyka_128.png'
D=("Keep exactly the same hockey player in every image: same size and height, same chunky pixel art style with dark navy 1-pixel outline, same colours: white helmet with cyan stripe, turquoise jersey with white hem stripe, navy pants, navy gloves, one thin dark navy hockey stick with one blade. He is a defender seen from the front, facing the viewer. Skates at the same ground level. Everything inside the frame. Transparent background, no shadow, no puck, no snow, no motion lines, no text, no question marks. Left-handed: the blade is on the RIGHT side of the picture.\n"
"Image 1: poke check: he lunges forward toward the viewer, knees bent deep, one arm stretched out, the stick thrust far forward and down, the blade flat on the ice in front of him at the lower right.\n"
"Image 2: he missed: off balance, the whole body leaning far to the right side of the picture, one skate lifted off the ice, arms out, the stick swinging in the air on the right.\n"
"Image 3: beaten: he stands half-turned, the head and shoulders turned to the left side of the picture looking back over his shoulder, puzzled, the stick down on the ice on the right.\n"
"Image 4: beaten: he has turned his back three-quarters to the viewer, looking away up-left after the attacker, the stick down on the ice.")
par([(edit,'finty/def_key',[src]*4,D,128,128,None,31,True)]); print(balance())
