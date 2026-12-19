#!/usr/bin/env python3
"""Жители и мелочи: правки 19.12 днём. Итог: /home/user/pw/zh_out/."""
import os, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
A='/home/user/Champs-edge/season-app/art/pixellab-dvor-zhiteli-melochi-19dec/assets/'; B=A+'было-19dec/'
R='/home/user/pw/ответы/zh/'; OUT='/home/user/pw/zh_out/'; os.makedirs(OUT,exist_ok=True)
def old(n): return Image.open(B+n if os.path.exists(B+n) else A+n).convert('RGBA')
def clean(im):
    a=np.array(im.convert('RGBA')); al=a[...,3]>=128; lab,n=ndi.label(al,structure=np.ones((3,3)))
    if n>1:
        sz=ndi.sum(al,lab,range(1,n+1)); al&=np.isin(lab,[i+1 for i in range(n) if sz[i]>=6])
    # белые точки-искры по краю: почти белая точка, у которой меньше трёх соседей
    wh=al&(a[...,:3].min(axis=2)>235); nb=ndi.convolve(al.astype(int),np.ones((3,3)),mode='constant')-1
    al&=~(wh&(nb<=3))
    d=np.abs(a[...,:3].astype(int)-np.array((24,20,37))).sum(axis=2)<50; a[d&al,:3]=(24,20,37)
    a[...,3]=al*255; a[~al]=0; return Image.fromarray(a)
# 1. сосед: мужчина
N=['yd_neighbor_bag_a','yd_neighbor_bag_b','yd_neighbor_a','yd_neighbor_c']
for i,n in enumerate(N):
    im=clean(Image.open(R+'sosed_%02d.png'%i)); bb=im.getbbox(); o=old(n+'.png'); cx=(bb[0]+bb[2])//2
    c=Image.new('RGBA',o.size,(0,0,0,0)); c.paste(im,(-18,-(bb[3]-o.height)))   # низ на прежней строке
    print(n,'bbox',bb,'->',c.getbbox(),o.size); c.save(OUT+n+'.png')
# 2. шнурки
im=clean(Image.open(R+'laces_01.png')).crop((4,4,28,28)); print('laces',im.getbbox()); im.save(OUT+'it_laces.png')
# 3. термос-наклейка: пар (две струйки над крышкой), кодом
t=old('stk_thermos.png'); bb=t.getbbox(); print('thermos',bb)
c=Image.new('RGBA',(24,24),(0,0,0,0)); dy=max(0,6-bb[1]); dy=min(dy,24-bb[3]); c.paste(t,(0,dy)); cx=(bb[0]+bb[2])//2; top=bb[1]+dy
W_=(255,255,255,255); G_=(0xc0,0xcb,0xdc,255)
for (dx,y,col) in ((-1,top-2,W_),(-2,top-3,W_),(-1,top-4,G_),(-2,top-5,W_),(2,top-2,W_),(1,top-3,G_),(2,top-4,W_),(1,top-5,W_),(2,top-6,G_)):
    if 0<=y<24: c.putpixel((cx+dx,y),col)
c.save(OUT+'stk_thermos.png')
# 4. шарики: третья нитка (у жёлтого шарика)
b=old('yd_balloons.png'); a=np.array(b); H,W=a.shape[:2]
cols=[x for x in range(W) if (a[H-6:H,x,3]>0).all()]; sc=a[H-3,cols[0]].copy(); print('нитки',cols)
yel=(a[...,0]>200)&(a[...,1]>170)&(a[...,2]<120)&(a[...,3]>0); ys,xs=np.nonzero(yel); x3=int(round(xs.mean())); 
if x3 in cols or x3-1 in cols or x3+1 in cols: x3=(cols[0]+cols[-1])//2
for y in range(ys.max()+1,H):
    if a[y,x3,3]==0: a[y,x3]=sc
Image.fromarray(a).save(OUT+'yd_balloons.png')
# 5. дворник и Дед Мороз: неподвижное с первого кадра, из кадров b и c только движущаяся часть
def mix(k,fr,rects):
    a=old('yd_%s_a.png'%k).copy(); s=old('yd_%s_%s.png'%(k,fr))
    for (x0,y0,x1,y1) in rects: a.paste(s.crop((x0,y0,x1+1,y1+1)),(x0,y0))
    d=(np.array(a)!=np.array(old('yd_%s_a.png'%k))).any(axis=2).sum(); print(k,fr,'отличается от кадра a на',int(d),'точек'); a.save(OUT+'yd_%s_%s.png'%(k,fr))
mix('janitor','b',[(0,28,17,38)]); mix('janitor','c',[(17,5,37,21),(6,11,14,14)])
mix('moroz','b',[(13,40,28,46)]); mix('moroz','c',[(26,11,35,31)])
def narrow(c,maxw):
    a=np.array(c)
    while True:
        xs=np.nonzero(a[...,3].any(axis=0))[0]; w=xs.max()-xs.min()+1
        if w<=maxw: break
        best=None
        for x in range(xs.min()+1,xs.max()-1):
            if (a[:,x]==a[:,x+1]).all() and abs(x-20)>4: best=x; break
        if best is None: break
        a=np.concatenate([a[:,:best],a[:,best+1:],np.zeros((a.shape[0],1,4),dtype=np.uint8)],axis=1)
    o=Image.fromarray(a); bb=o.getbbox(); sh=20-(bb[0]+bb[2])//2; r=Image.new('RGBA',o.size,(0,0,0,0)); r.paste(o,(sh,0)); return r
# 6. болельщики аэрохоккея: уже
F=['pushka','rikoshet','shtanga','valenok','yula']; meta={}
for i,n in enumerate(F):
    for j,fr in enumerate('ab'):
        o=old('air_fan_%s_%s.png'%(n,fr)); im=clean(Image.open(R+'fans_%02d.png'%(i*2+j))); bb=im.getbbox()
        c=Image.new('RGBA',o.size,(0,0,0,0)); cx=(bb[0]+bb[2])//2; c.paste(im.crop((cx-20,58-o.height,cx+20,58)),(0,0)); c=narrow(c,30); w=c.getbbox(); meta['air_fan_%s_%s'%(n,fr)]=w[2]-w[0]; c.save(OUT+'air_fan_%s_%s.png'%(n,fr))
print('ширина болельщиков',meta); json.dump(meta,open(OUT+'air_fan_shirina.json','w'))
