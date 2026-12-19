#!/usr/bin/env python3
"""Старшие ребята 3 на 3: лица взрослее (15-16 лет). inpaint-v3 по маске лица на стойке каждой стороны, где лицо видно.
Вход: голова 40x40 из стойки, точка x2. Вне маски ничего не меняется."""
import sys, numpy as np; from pl import *
from PIL import ImageDraw
R3='/home/user/pw/3na3/'
def stand(ch,d):
    f=R3+'вход/fix/%s_%s.png'%(ch,d); return Image.open(f if os.path.exists(f) else R3+'ответы/rot/%s_%s.png'%(ch,d)).convert('RGBA')
def skin(a):
    r,g,b=[a[...,i].astype(int) for i in range(3)]
    return (a[...,3]>0)&(r>200)&(g>140)&(g<215)&(b>100)&(b<190)&(r-b>40)
def prep(ch,d):
    im=stand(ch,d); bb=im.getbbox(); cx=(bb[0]+bb[2])//2; x0=max(0,min(24,cx-20)); y0=max(0,bb[1]-4)
    cr=im.crop((x0,y0,x0+40,y0+40)); a=np.array(cr); sk=skin(a); sk[24:]=False   # только голова
    ys,xs=np.nonzero(sk); box=(xs.min(),ys.min(),xs.max(),ys.max())
    m=Image.new('RGB',(80,80),'black'); dr=ImageDraw.Draw(m); dr.rectangle([box[0]*2,box[1]*2,box[2]*2+1,box[3]*2+1],fill='white')
    return cr.resize((80,80),0),m,(x0,y0),box
VIEW={'s':'seen from the front','se':'three-quarter view turned to the right','sw':'three-quarter view turned to the left','e':'side profile facing right','w':'side profile facing left'}
HAIR={'big0':'black','big1':'brown','big2':'dark brown'}
def desc(ch,d):
    return ("Face of a 16-year-old teenage boy, clearly NOT a small child, "+VIEW[d]+": a longer, narrower face with a firm jaw and chin; small eyes, each eye only 1 pixel wide and 2 pixels tall, dark navy, set high and apart; a straight "+HAIR[ch]+" eyebrow 3 pixels long right above each eye, level; a small nose shadow of 1-2 darker skin pixels; a short straight closed mouth, 3 pixels, no smile, no teeth; a darker skin shade along the jaw. Calm confident look. No red pixels in the eyes. Same skin colours. Chunky retro pixel art, big square pixels on a 2x grid, flat colours, not anime, no hands.")
if __name__=='__main__':
    J=[]
    for k in sys.argv[1:]:
        ch,d,seed=k.split(':'); im,m,o,box=prep(ch,d); im.save(ROOT+'/вход/big_%s_%s_vhod.png'%(ch,d)); m.save(ROOT+'/вход/big_%s_%s_maska.png'%(ch,d))
        json.dump({'origin':o,'box':[int(v) for v in box]},open(ROOT+'/вход/big_%s_%s.json'%(ch,d),'w'))
        J.append((inpaint,'big/%s_%s_s%s'%(ch,d,seed),im,m,desc(ch,d),int(seed),True))
    par(J,3); print(balance())
