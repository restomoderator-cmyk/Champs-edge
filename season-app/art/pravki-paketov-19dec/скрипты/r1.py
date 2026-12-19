#!/usr/bin/env python3
"""Раздевалки, правки 19.12 днём: запросы PixelLab. Образец = сама комната (кусок), перерисовка только внутри маски."""
import sys; from pl import *
from PIL import ImageDraw
A='/home/user/Champs-edge/season-app/art/pixellab-razdevalki-19dec/assets/'
def crop_mask(fn,box,rects,name):
    im=Image.open(A+fn).convert('RGB').crop(box); m=Image.new('RGB',im.size,'black'); d=ImageDraw.Draw(m)
    for x0,y0,x1,y1 in rects: d.rectangle([x0-box[0],y0-box[1],x1-box[0],y1-box[1]],fill='white')
    im.save(ROOT+'/вход/%s_vhod.png'%name); m.save(ROOT+'/вход/%s_maska.png'%name); return im,m
J=[]
want=sys.argv[1:]
if 'stal' in want:
    for lit in ('warm','cold'):
        im,m=crop_mask('room_stal_%s.png'%lit,(64,152,320,280),[(68,183,108,262),(274,176,319,262)],'stal_'+lit)
        J.append((inpaint,'razd/stal_'+lit,im,m,"Locker room, same pixel art style, same wood colours and dark outlines as around. LEFT masked area: the long wooden bench turns the corner here: a short side bench of the same brown wood is attached to the left end of the long bench and runs toward the viewer along the left side, seen in perspective, plank seat, two wooden legs, standing on the wooden plank floor; above the floor line the same green wall. RIGHT masked area: NO bench here: only the same green wall above the floor line and the same wooden plank floor with long horizontal boards below it, empty floor, nothing standing on it.",4,False))
if 'ded' in want:
    for lit in ('warm','cold'):
        im,m=crop_mask('room_ded_%s.png'%lit,(72,8,264,88),[(85,25,140,72),(179,33,245,67)],'ded_'+lit)
        J.append((inpaint,'razd/ded_'+lit,im,m,"Empty upper wall of a locker room, same pixel art style: plain dark navy wall with the soft glow of the ceiling lamp fading down, exactly like the wall around; at the bottom the same dark teal wooden wall boards with the same horizontal top edge. Nothing hangs on the wall: no paper, no pictures, no posters, no frames.",4,False))
if 'far' in want:
    im=Image.open(A+'room_farewell.png').convert('RGBA'); big=im.resize((160,128),0)
    J.append((edit,'razd/farewell',[big],"Keep the wooden photo frame with the cream paper and the black mourning ribbon exactly as they are, same place, same size, same colours. Change only the flowers and the candle. Flowers: two small red carnations lying on their sides to the left of the frame, flower heads small (each head about 10 pixels wide in this picture), thin green stems, each flower and stem with a complete dark navy outline #181425 all around, no white dots, no sparkles. Candle to the right of the frame: a short white candle with a small orange-yellow flame, with a complete dark navy outline #181425 all around the candle. Chunky pixel art on a 2x pixel grid, flat colours. Transparent background, no shadow, no text.",160,128,None,3,True))
par(J,3); print(balance())
