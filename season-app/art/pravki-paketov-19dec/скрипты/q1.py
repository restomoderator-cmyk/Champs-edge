#!/usr/bin/env python3
"""Квиз и места, правки 19.12 днём: Дед-ведущий «подсказка» (ладонь у бороды читается), снег на bg_poster и bg_service, кресла bg_stands."""
import sys; from pl import *
from PIL import ImageDraw
A='/home/user/Champs-edge/season-app/art/pixellab-kviz-mesta-ded-19dec/assets/'; G=ASSETS
J=[]; w=sys.argv[1:]
def cm(fn,box,rect,name):
    im=Image.open(A+fn).convert('RGB').crop(box); m=Image.new('RGB',im.size,'black'); ImageDraw.Draw(m).rectangle([rect[0]-box[0],rect[1]-box[1],rect[2]-box[0],rect[3]-box[1]],fill='white')
    im.save(ROOT+'/вход/%s_vhod.png'%name); m.save(ROOT+'/вход/%s_maska.png'%name); return im,m
SNOW="smooth calm snow drawn like classic flat pixel art: large flat areas of white and very pale blue with only a few big soft pale blue-grey shadow shapes, clean, NO noise, NO small speckles, NO dithering, no dark slush, no asphalt, no water. Night scene. "
if 'hint' in w:
    f=Image.open(G+'ch_grandfather_point.png').convert('RGBA'); f.alpha_composite(Image.open(G+'fc_grandfather_norm_c.png').convert('RGBA'),(0,0)); base=f.crop((0,0,40,48)).resize((80,96),0); base.save(ROOT+'/вход/ded_vhod.png')
    KEEP=("Every image is the same old hockey coach, a quiz show host. Keep exactly the same in every image: head, grey hair, grey beard, eyes, nose, dark navy outline 1 pixel, dark navy jacket with a red zip tab, same colours, same chunky pixel size, flat colours, head at the same place and same size, front view. The eyes and nose stay fully visible. Change only the arms and hands. No text. The head does not move and does not tilt. ")
    P=["thinking pose, giving a hint: his arm on the LEFT side of the picture is bent up and the hand STROKES THE BEARD: a big clear skin-coloured hand with four fingers lies on the lower left part of the grey beard under the cheek, thumb under the chin; the hand is large, at least 9 pixels wide here, clearly visible against the grey beard with a dark outline; the other arm is down along the body",
       "sly hint pose: one hand is raised to the chin, the fist with the thumb and index finger holding the tip of the grey beard under the mouth, big clear skin-coloured hand in front of the lower beard with a dark outline, elbow down; the other arm is down along the body"]
    J.append((edit,'kviz/hint',[base]*4,KEEP+" ".join("Image %d: %s."%(i+1,P[i//2]) for i in range(4)),80,96,None,5,True))
if 'poster' in w:
    im,m=cm('bg_poster.png',(0,288,320,480),(0,352,319,479),'poster')
    J.append((inpaint,'kviz/poster',im,m,"The ground in front of the brick wall is covered with SNOW instead of dark teal ground: "+SNOW+"Under the street lamp a soft round warm yellowish light spot lies on the snow. The snow joins the snow drifts at the foot of the wall.",6,False))
if 'service' in w:
    im,m=cm('bg_service.png',(0,288,320,480),(0,353,319,479),'service')
    J.append((inpaint,'kviz/service',im,m,"The ground of the back yard is covered with SNOW: "+SNOW+"In front of the door a soft warm yellowish light spot from the lamp lies on the snow, and a slightly trampled lighter path leads from the door toward the viewer. The snow joins the snow drifts at the sides.",6,False))
if 'stands' in w:
    im,m=cm('bg_stands.png',(0,64,320,256),(0,97,319,196),'stands')
    J.append((inpaint,'kviz/stands',im,m,"Empty arena stands above the front row: only THREE rows of BIG plastic stadium seats, the same kind, colours and size as the big front row of seats just below the masked area (each seat about 22 pixels wide and 22 pixels tall, with a seat back and a folded seat), rows stepping up and back one above another; the upper rows are only a little smaller than the front row, not tiny. Most seats dark blue-grey, every third seat bright blue. Dark concrete steps between the rows, dark arena behind the top row. Flat pixel art, same style and palette as around.",6,False))
par(J,3); print(balance())
