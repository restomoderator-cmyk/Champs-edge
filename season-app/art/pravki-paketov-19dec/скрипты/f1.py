#!/usr/bin/env python3
"""Финты: лакросс влево. Ключевые позы от стойки влево (in/f_stoyka_l.png), герой остаётся в приседе, рост как в ленте вправо."""
import sys; from pl import *
F='/home/user/Champs-edge/season-app/art/pixellab-finty-19dec/'
st=Image.open(F+'in/f_stoyka_l.png').convert('RGBA').resize((128,128),0); st.save(ROOT+'/вход/lac_stoyka_l_128.png')
KEEP=("Keep exactly the same player in every image: same size, same chunky pixel art style with dark navy 1-pixel outline, same colours: white helmet with cyan stripe, turquoise jersey with white hem stripe, navy pants, navy gloves, one thin dark navy hockey stick with one blade. Side view facing LEFT, the stick on the near side of his body. IMPORTANT: in every image he stays in the same deep crouch as in the input: knees bent, back leaning forward, the helmet stays at exactly the same height as in the input, he never stands up straight. Skates at the same ground level. Both gloves on the stick. Everything inside the frame. Transparent background, no shadow, no puck, no motion lines, no text.\n")
P=["he crouches a little deeper, the blade flat on the ice in front of him on the left",
   "the blade turned flat like a spoon, lying on the ice in front of him on the left, the shaft low, almost horizontal",
   "the stick lifted: the shaft horizontal at knee height pointing left, the blade flat like a tray at knee height in front of him",
   "the stick lifted higher: the shaft horizontal at waist height pointing left, the blade flat like a tray at waist height in front of him",
   "the stick held horizontal at chest height pointing left, arms pushed forward, the blade flat like a tray at chest height in front of him",
   "the stick held horizontal at shoulder height pointing left, the blade flat like a tray at shoulder height in front of his face",
   "the stick raised: the shaft goes from his hands at the chest up-left at 45 degrees, the blade above his head height in front of him on the left",
   "the stick almost vertical in front of him, hands at the chest, the blade high above the helmet on the left side"]
jobs=[(edit,'finty/lacL_key%d'%k,[st]*4,KEEP+"\n".join("Image %d: %s."%(i+1,p) for i,p in enumerate(P[k*4:k*4+4])),128,128,None,21+k,True) for k in (0,1)]
par(jobs,2); print(balance())
