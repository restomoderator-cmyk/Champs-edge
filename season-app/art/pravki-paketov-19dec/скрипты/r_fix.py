#!/usr/bin/env python3
"""Раздевалки: правки 19.12 днём. Кодом: перенос, перекраска, вставка ответов PixelLab по маске. Итог: /home/user/pw/razd_out/"""
import os, sys, colorsys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
A='/home/user/Champs-edge/season-app/art/pixellab-razdevalki-19dec/assets/'
B=A+'было-19dec/'; R='/home/user/pw/ответы/razd/'; OUT='/home/user/pw/razd_out/'; os.makedirs(OUT,exist_ok=True)
def src(fn): return Image.open(B+fn if os.path.exists(B+fn) else A+fn).convert('RGBA')
def hsv(a):
    r,g,b=[a[...,i]/255.0 for i in range(3)]; mx=np.maximum(np.maximum(r,g),b); mn=np.minimum(np.minimum(r,g),b); d=mx-mn+1e-9
    h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60
    return h,d/(mx+1e-9),mx
# ---------- 1-2. Малая Медведица: ножка печки вне заплатки главного экрана; ступени света без зелени ----------
def med(lit):
    im=src('room_med_%s.png'%lit); a=np.array(im)
    # заплатка hubArt кладёт кусок лавки в x 228..281, y 186..247. Правая ножка печки (x 281..290, y 183..191) сдвинута на 1 точку вправо
    leg=a[183:193,281:292].copy(); a[183:193,282:293]=leg; a[183:193,281]=a[183:193,280]
    h,s,v=hsv(a.astype(float)); rows=np.arange(480)[:,None]>=262
    g=rows&(a[...,1].astype(int)>a[...,0].astype(int)+5)&(a[...,1].astype(int)>=a[...,2].astype(int))&(s<0.35)&(v>0.35)
    for y,x in zip(*np.nonzero(g)):
        r_,g_,b_=colorsys.hsv_to_rgb(268/360.0,max(0.06,s[y,x]*0.9),v[y,x]*0.97); a[y,x,:3]=(int(r_*255),int(g_*255),int(b_*255))
    print('med',lit,'зелёных точек света перекрашено',int(g.sum()))
    Image.fromarray(a).save(OUT+'room_med_%s.png'%lit)
# ---------- 5. Звезда Столицы, холодный свет: золото возвращено с тёплого рисунка ----------
def up_cold():
    w=np.array(src('room_up_warm.png')).astype(float); c=np.array(src('room_up_cold.png')).astype(float)
    h,s,v=hsv(w); gold=(h>=28)&(h<=58)&(s>0.38)&(v>0.45); gold[292:]=False; gold[:22]=False   # лампы и свет тоннеля не трогаем
    gold=ndi.binary_opening(gold,structure=np.ones((1,1)))
    o=c.copy(); o[gold,:3]=np.clip(w[gold,:3]*np.array([0.93,0.96,1.0]),0,255)
    print('up cold: золотых точек',int(gold.sum())); Image.fromarray(o.astype(np.uint8)).save(OUT+'room_up_cold.png')
    # место героя без подарков: тот же кусок
    le=np.array(src('room_up_locker_empty_cold.png')).astype(float); lw=np.array(src('room_up_locker_empty.png')).astype(float)
    h,s,v=hsv(lw); g=(h>=28)&(h<=58)&(s>0.38)&(v>0.45); le[g,:3]=np.clip(lw[g,:3]*np.array([0.93,0.96,1.0]),0,255); Image.fromarray(le.astype(np.uint8)).save(OUT+'room_up_locker_empty_cold.png')
# ---------- 6. Вторая чужая: решётка и часы на месте окна ----------
def cut(a,box,bright):
    x0,y0,x1,y1=box; reg=a[y0:y1,x0:x1].copy(); m=reg[...,:3].max(axis=2)>bright; m=ndi.binary_fill_holes(ndi.binary_closing(m,iterations=1)); m=ndi.binary_dilation(m,iterations=1)
    reg[...,3]=m*255; return Image.fromarray(reg)
def away2():
    im=src('bg_away2.png'); a=np.array(im)
    gr=cut(a,(229,79,272,108),62); cl=cut(a,(278,78,308,108),62)
    # окно закрыто плиткой: кусок стены на 6 плиток левее (x-88), верх с рядов ниже на 2 плитки
    W=(274,125,313,187); x0,y0,x1,y1=W; sh=88
    a[148:y1,x0:x1]=a[148:y1,x0-sh:x1-sh]; a[y0:148,x0:x1]=a[y0+29:148+29,x0-sh:x1-sh]
    # прежнее место решётки и часов: тёмная стена с того же ряда левее
    for bx in ((229,79,272,108),(278,78,308,108)):
        X0,Y0,X1,Y1=bx; a[Y0:Y1,X0:X1]=a[Y0:Y1,X0-60:X1-60] if bx[0]<270 else a[Y0:Y1,X0-112:X1-112]
    o=Image.fromarray(a); o.alpha_composite(gr,(272,126)); o.alpha_composite(cl,(279,156)); o.save(OUT+'bg_away2.png')
# ---------- 3. Сталевары: лавка углом слева (PixelLab по маске), справа пол; стойка клюшек с прежнего рисунка ----------
def stal(lit,var=0):
    im=src('room_stal_%s.png'%lit); a=np.array(im); n=np.array(Image.open(R+'stal_%s_%02d.png'%(lit,var)).convert('RGBA'))
    bx=(64,152)
    for (x0,y0,x1,y1) in ((68,183,108,262),(274,176,319,262)):
        a2=a.copy(); a2[y0:y1+1,x0:x1+1]=n[y0-bx[1]:y1+1-bx[1],x0-bx[0]:x1+1-bx[0]]
        if x0>200:   # стойка клюшек: маска по комнате «Медведицы» (та же стойка на ровном сером полу), точки берём со своего прежнего рисунка
            md=np.array(Image.open(B+'room_med_warm.png' if os.path.exists(B+'room_med_warm.png') else A+'room_med_warm.png').convert('RGB')).astype(int)
            reg=md[186:247,276:320]; fl=np.median(reg.reshape(-1,3),axis=0); rk=(np.abs(reg-fl).sum(axis=2)>45)
            rk=ndi.binary_dilation(rk,iterations=0) if False else rk
            ys,xs=np.nonzero(rk); a2[186+ys,276+xs]=a[186+ys,276+xs]
        a=a2
    Image.fromarray(a).save(OUT+'room_stal_%s.png'%lit)
# ---------- 4. Детская: рисунки ниже 64 рядов ----------
DRAW={'sun':(89,25,119,60),'hockey':(118,36,145,71),'map':(183,32,219,64),'cup':(223,32,251,69)}
PLACE={'sun':(261,127),'cup':(290,125),'hockey':(262,152),'map':(284,155)}
def ded(lit,var=0):
    im=src('room_ded_%s.png'%lit); a=np.array(im); orig=a.copy(); n=np.array(Image.open(R+'ded_%s_%02d.png'%(lit,var)).convert('RGBA'))
    bx=(72,8)
    for (x0,y0,x1,y1) in ((85,25,140,72),(179,33,245,67)): a[y0:y1+1,x0:x1+1]=n[y0-bx[1]:y1+1-bx[1],x0-bx[0]:x1+1-bx[0]]
    n2=np.array(Image.open(R+'ded2_%s_%02d.png'%(lit,var)).convert('RGBA'))
    for (x0,y0,x1,y1) in ((136,30,150,72),(215,26,256,72)): a[y0:y1+1,x0:x1+1]=n2[y0-bx[1]:y1+1-bx[1],x0-bx[0]:x1+1-bx[0]]
    # вырезать рисунки с прежнего файла
    cuts={}
    for k,(x0,y0,x1,y1) in DRAW.items():
        reg=orig[y0:y1,x0:x1].copy(); hh,ss,vv=hsv(reg.astype(float)); m=vv>0.66; m=ndi.binary_fill_holes(ndi.binary_closing(m,iterations=1)); lab,nn=ndi.label(m)
        if nn==0: continue
        sz=ndi.sum(m,lab,range(1,nn+1)); m=lab==(1+int(np.argmax(sz)))
        if m.sum()<200: continue
        reg[...,3]=m*255; cuts[k]=Image.fromarray(reg).crop(Image.fromarray((m*255).astype(np.uint8)).getbbox())
    # правая стена под календарём: полочка со свистком переезжает под доску слева, стена доращивается вниз по столбцам
    shelf=orig[140:168,262:312].copy(); wall=a[128:139,258:319].copy()
    for y in range(139,185): a[y,258:319]=wall[(y-128)%11]
    hh,ss,vv=hsv(shelf.astype(float)); tw=np.median(orig[130:138,262:312].reshape(-1,4),axis=0)[:3]; sm=np.abs(shelf[...,:3].astype(int)-tw).sum(axis=2)>60; sm=ndi.binary_dilation(ndi.binary_closing(sm,iterations=1),iterations=0)
    shelf[...,3]=sm*255
    o=Image.fromarray(a); o.alpha_composite(Image.fromarray(shelf),(14,157))
    for k in ('sun','cup','hockey','map'):
        if k in cuts: o.alpha_composite(cuts[k],PLACE[k])
    print('ded',lit,'рисунков перенесено',list(cuts)); o.save(OUT+'room_ded_%s.png'%lit)
if __name__=='__main__':
    for w in sys.argv[1:]:
        if w=='med': med('warm'); med('cold')
        if w=='up': up_cold()
        if w=='away2': away2()
        if w=='stal': stal('warm'); stal('cold')
        if w=='ded': ded('warm'); ded('cold')
