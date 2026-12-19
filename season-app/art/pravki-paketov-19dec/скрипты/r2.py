#!/usr/bin/env python3
"""Детская раздевалка: вторая перерисовка верхней стены (остатки рисунков у краёв первой маски)."""
import sys; from pl import *
from PIL import ImageDraw
import numpy as np
A='/home/user/Champs-edge/season-app/art/pixellab-razdevalki-19dec/assets/'
J=[]
for lit in ('warm','cold'):
    f=A+'было-19dec/room_ded_%s.png'%lit
    a=np.array(Image.open(f if os.path.exists(f) else A+'room_ded_%s.png'%lit).convert('RGBA')); n=np.array(Image.open(ROOT+'/ответы/razd/ded_%s_00.png'%lit).convert('RGBA'))
    for (x0,y0,x1,y1) in ((85,25,140,72),(179,33,245,67)): a[y0:y1+1,x0:x1+1]=n[y0-8:y1+1-8,x0-72:x1+1-72]
    im=Image.fromarray(a).convert('RGB').crop((72,8,264,88)); m=Image.new('RGB',im.size,'black'); d=ImageDraw.Draw(m)
    for x0,y0,x1,y1 in ((136,30,150,72),(215,26,256,72)): d.rectangle([x0-72,y0-8,x1-72,y1-8],fill='white')
    im.save(ROOT+'/вход/ded2_%s_vhod.png'%lit); m.save(ROOT+'/вход/ded2_%s_maska.png'%lit)
    J.append((inpaint,'razd/ded2_'+lit,im,m,"Empty upper wall of a locker room, same pixel art style: plain dark navy wall with the soft glow of the ceiling lamp fading down, exactly like the wall around; at the bottom the same dark teal wooden wall boards with the same horizontal top edge. Nothing hangs on the wall: no paper, no pictures, no posters, no frames.",5,False))
par(J,2); print(balance())
