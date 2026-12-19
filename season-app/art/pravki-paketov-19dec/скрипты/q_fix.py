#!/usr/bin/env python3
"""Квиз, места, мальчик: правки 19.12 днём. Итог: /home/user/pw/kviz_out/."""
import os, sys
import numpy as np
from PIL import Image
PK='/home/user/Champs-edge/season-app/art/pixellab-kviz-mesta-ded-19dec/'; A=PK+'assets/'; B=A+'было-19dec/'; G='/home/user/Champs-edge/season-app/assets/'
R='/home/user/pw/ответы/kviz/'; OUT='/home/user/pw/kviz_out/'; os.makedirs(OUT,exist_ok=True)
def old(n): return Image.open(B+n if os.path.exists(B+n) else A+n).convert('RGBA')
K=(0x18,0x14,0x25,255); JK=(0x3a,0x44,0x66,255); DK=(0x26,0x2b,0x44); S1=(0xe8,0xb7,0x96); S2=(0xc9,0x8a,0x5e)
# 1. фоны: вставка ответа по маске
for n,box,rect in (('poster',(0,288),(0,352,319,479)),('service',(0,288),(0,353,319,479)),('stands',(0,64),(0,97,319,196))):
    im=old('bg_%s.png'%n); r=Image.open(R+'%s_00.png'%n).convert('RGBA'); x0,y0,x1,y1=rect
    im.paste(r.crop((x0-box[0],y0-box[1],x1+1-box[0],y1+1-box[1])),(x0,y0)); im.save(OUT+'bg_%s.png'%n)
# 2. Дед-ведущий: подсказка заново (рука гладит бороду), шов на 48-й строке убран у всех поз
def pal_quant(im,pal):
    a=np.array(im.convert('RGBA')); al=a[...,3]>=128; px=a[...,:3].astype(int); P=np.array(pal)
    d=((px[:,:,None,:]-P[None,None,:,:])**2).sum(axis=3); a[...,:3]=P[d.argmin(axis=2)]; a[...,3]=al*255; a[~al]=0; return Image.fromarray(a)
def palette(*fs):
    s=set()
    for f in fs:
        for p in Image.open(f).convert('RGBA').getdata():
            if p[3]: s.add(p[:3])
    return sorted(s)
PAL=palette(*[G+'ch_grandfather_%s.png'%p for p in ('point','cross','paper','note')])
point=Image.open(G+'ch_grandfather_point.png').convert('RGBA')
top=pal_quant(Image.open(R+'hint_00.png').convert('RGBA').resize((40,48),Image.NEAREST),PAL)
hint=Image.new('RGBA',(40,84),(0,0,0,0)); o=hint.load(); t=top.load(); b=point.load()
for y in range(48):
    for x in range(40):
        if y<27:
            if b[x,y][3]: o[x,y]=b[x,y]
            elif t[x,y][3] and (x>=33 or x<=6): o[x,y]=t[x,y]
        else: o[x,y]=t[x,y]
# ладонь поверх бороды: кожа из ответа и её тёмный контур
for y in range(18,27):
    for x in range(6,34):
        if t[x,y][3] and t[x,y][:3] in (S1,S2): o[x,y]=t[x,y]
for y in range(18,27):
    for x in range(6,34):
        if t[x,y][3] and t[x,y][:3]==K[:3] and any(o[x+dx,y+dy][:3] in (S1,S2) and t[x+dx,y+dy][:3] in (S1,S2) for dx,dy in ((1,0),(-1,0),(0,1),(0,-1))): o[x,y]=t[x,y]
hint.alpha_composite(point.crop((0,48,40,84)),(0,48)); hint.save(OUT+'ch_grandfather_host_hint.png')
def seam(im):
    """тёмная полоса-клин на рядах 48..53 досталась от прежних поз (локоть, тень скрещённых рук): закрашена цветом куртки, контур по краям восстановлен"""
    im=im.copy(); px=im.load()
    for y in range(48,54):
        xs=[x for x in range(40) if px[x,y][3]]
        for x in xs:
            if px[x,y][:3]==DK or (px[x,y][:3]==K[:3] and xs[0]<x<xs[-1] and y<53): px[x,y]=JK
        px[xs[0],y]=K; px[xs[-1],y]=K
    # ряд 52/53: где фигура сужается, нижний край уступа обвести
    for y in range(48,54):
        for x in range(40):
            if px[x,y][3] and y+1<84 and not px[x,y+1][3]: px[x,y]=K
    return im
import glob
for f in sorted(glob.glob(A+'ch_grandfather_host*.png')):
    n=os.path.basename(f); im=hint if n.endswith('_hint.png') else old(n); seam(im).save(OUT+n)
# 3. грустное лицо kid: без складок на лбу, брови в одну строку с приподнятым внутренним концом (мягко, как строгое)
for v in ('c','o'):
    im=Image.open(G+'fc_kid_sad_%s.png'%v).convert('RGBA'); px=im.load(); sk=S1+(255,); br=S2+(255,)
    for y in (9,10,11):
        for x in range(10,38):
            if px[x,y][:3]==S2: px[x,y]=sk
    for x in (13,14,15): px[x,10]=br
    px[16,9]=br
    for x in (24,25,26): px[x,10]=br
    px[23,9]=br
    im.save(OUT+'fc_kid_sad_%s.png'%v)
# 4. мальчик, радость (ice_k_up): лицо светлое, как в стойке; глаза и небольшой рот остаются
im=old('ice_k_up.png'); px=im.load()
for y in range(20,27):
    for x in range(18,25):
        c=px[x,y][:3]
        if c==S2: px[x,y]=S1+(255,)
for (x,y) in ((18,22),(20,22)):   # глаза: 2 точки высотой
    px[x,y]=K
for (x,y) in ((18,21),(20,21)): px[x,y]=K
for x in (18,19,20,21,22,23,24):
    if px[x,26][:3]==DK: px[x,26]=S1+(255,)
im.save(OUT+'ice_k_up.png')
