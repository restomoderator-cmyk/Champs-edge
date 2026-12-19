#!/usr/bin/env python3
"""Арены: правки 19.12 днём. Итог: /home/user/pw/areny_out/. Рисунок трибун: PixelLab (ответы/areny). Кодом: сведение, перекраска, флаги с слоя плей-офф, зеркало борта, шарфы и конфетти (9x6 и 4x4 точки)."""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
PK='/home/user/Champs-edge/season-app/art/pixellab-areny-19dec/'; A=PK+'assets/'; B=A+'было-19dec/'
src_=open(PK+'скрипты/sborka.py').read()
a0=src_.index('# ---- «недовольны»'); a1=src_.index('report = []')
G={'np':np,'Image':Image,'A':'/home/user/Champs-edge/season-app/assets/'}; exec(src_[a0:a1],G)
boo,reg,recolor,RKITS=G['boo'],G['reg'],G['recolor'],G['RKITS']
O='/home/user/pw/ответы/areny/'; OUT='/home/user/pw/areny_out/'; os.makedirs(OUT,exist_ok=True)
def old(n): return Image.open(B+n if os.path.exists(B+n) else A+n).convert('RGBA')
def ld(n): return Image.open(O+n+'_00.png').convert('RGBA')
def save(im,n): im.save(OUT+n+'.png')
# 1. зрители «Медведицы» и школьного катка: размер как у художницы, без ног
for key in ('medved','shkola'):
    calm=ld(key+'_calm'); h=ld(key+'_cheer')
    if key=='medved':
        for im in (calm,h): im.paste(im.crop((318,0,319,64)),(319,0))
    cheer,part=reg(calm,h); print(key,'радуются отличается на %.0f%%'%(part*100))
    save(calm,'ar_%s_crowd_calm'%key); save(cheer,'ar_%s_crowd_cheer'%key); save(boo(cheer),'ar_%s_crowd_boo'%key)
# 2. чужая арена Б: новые трибуны, флаги (с утверждённого слоя плей-офф, в бирюзовом ключе), тёмный набор 3 светлее фона
pf=np.array(old('po_flags.png')); fl=[]
for x in (44,124,204,284):
    reg_=pf[10:46,x-4:x+28].copy(); m=reg_[...,3]>0; lab,n=ndi.label(m,structure=np.ones((3,3)))
    if n:
        sz=ndi.sum(m,lab,range(1,n+1)); reg_[lab!=(1+int(np.argmax(sz)))]=0
    f=Image.fromarray(reg_); f=f.crop(f.getbbox()); fl.append(f)
def teal_flag(f):
    a=np.array(f).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]; al=a[...,3]>0
    white=al&(r>200)&(g>200)&(b>200); yel=al&(r>200)&(g>180)&(b<170); grey=al&~white&~yel&(a[...,:3].max(axis=2)>90)
    a[white,:3]=(0x17,0xa7,0xb8); a[grey,:3]=(0x0b,0x5f,0x6b); a[yel,:3]=(255,255,255); return Image.fromarray(a.astype(np.uint8))
flag=teal_flag(fl[0]); print('флаг',flag.size)
def flags(im,dy=0):
    im=im.copy()
    for i,x in enumerate((20,84,148,212,276)):
        f=flag if i%2==0 else teal_flag(fl[1])
        for y in range(4+dy+f.height-2,26): im.putpixel((x,y),(0x18,0x14,0x25,255))   # древко до рук
        im.alpha_composite(f,(x,3+dy+(i%2)))
    return im
calm=flags(ld('gostiB_calm')); cheer,part=reg(ld('gostiB_calm'),ld('gostiB_cheer')); cheer=flags(cheer,-1)
S={'crowd_calm':calm,'crowd_cheer':cheer,'crowd_boo':boo(cheer)}
for n,im in S.items(): save(im,'ar_gosti_b_'+n)
for i,(j,d,t) in enumerate(RKITS):
    if i==3: j,d='#4a5680','#2e3554'   # тёмный набор: светлее фона трибун (#181425), иначе сливается
    for n in ('crowd_calm','crowd_cheer'):
        r=recolor(S[n],j,d); save(r,'ar_gosti_b_k%d_%s'%(i,n))
        if n=='crowd_cheer': save(boo(r),'ar_gosti_b_k%d_crowd_boo'%i)
# 3. борт «Медведицы»: цветная кромка слева (снаружи, как у художницы и остальных); ржавчина без повтора через 320
bs=old('ar_medved_board_side.png').transpose(Image.FLIP_LEFT_RIGHT); t=bs.crop((0,0,8,320)); col=Image.new('RGBA',(8,830))
tiles=[t,t.transpose(Image.FLIP_TOP_BOTTOM),None]
a=np.array(t)   # третья плитка: без пятен ржавчины и фанеры (рыжие и коричневые точки -> цвет борта в этом столбце)
r,g,b=[a[...,i].astype(int) for i in range(3)]; rust=(r-b>35)&(r>g)
for x in range(8):
    okc=a[~rust[:,x],x]
    if len(okc): a[rust[:,x],x]=np.median(okc,axis=0)
tiles[2]=Image.fromarray(a)
for k,y in enumerate(range(0,830,320)): col.paste(tiles[k%3] if k<2 else tiles[2],(0,y))
save(col,'ar_medved_board_side')
# 4. слой плей-офф: чужие точки у флагов убраны, древки целые
def po_clean(name):
    a=np.array(old(name)); m=a[...,3]>0; z=np.zeros_like(m); z[12:47]=True
    lab,n=ndi.label(m&z,structure=np.ones((3,3))); sz=ndi.sum(m&z,lab,range(1,n+1)); kill=0
    for i in range(1,n+1):
        if sz[i-1]<60: a[(lab==i)]=0; kill+=1
    for x in (44,124,204,284):   # древко: одна тёмная линия от флага вниз
        col=np.nonzero(a[12:47,x-4:x+28,3].any(axis=1))[0]
        if len(col):
            xs=np.nonzero(a[12+col.min():12+col.max()+1,x-4:x+28,3].any(axis=0))[0]; px=x-4+xs.min()
            for y in range(12+col.min(),45): 
                if not a[y,px,3]: a[y,px]=(0x18,0x14,0x25,255)
    r_,g_,b_=[a[...,i].astype(int) for i in range(3)]; orange=(a[...,3]>0)&(r_>200)&(g_>70)&(g_<175)&(b_<90); orange[14:]=False; a[orange]=0
    print(name,'убрано островков',kill,'рыжих точек',int(orange.sum())); save(Image.fromarray(a),name[:-4])
po_clean('po_flags.png'); po_clean('po_over.png')
# 5. шарфы 9x6: полотно с провисом, полосы поперёк, бахрома на концах
def scarf(c1,c2,fr):
    K=(0x18,0x14,0x25,255); T=(0,0,0,0); P={'a':c1+(255,),'b':c2+(255,),'k':K,'.':T,'f':fr+(255,)}
    rows=['.kkkkkkk.','faababaaf','.aababaa.','faababaaf','.aababaa.','.kkkkkkk.']
    im=Image.new('RGBA',(9,6)); 
    for y,r in enumerate(rows):
        for x,ch in enumerate(r): im.putpixel((x,y),P[ch])
    return im
save(scarf((0xe4,0x3b,0x44),(255,255,255),(0xe4,0x3b,0x44)),'grow_scarf_1'); save(scarf((0x17,0xa7,0xb8),(255,255,255),(0x17,0xa7,0xb8)),'grow_scarf_2'); save(scarf((0xf7,0x76,0x22),(0x26,0x2b,0x44),(0xf7,0x76,0x22)),'grow_scarf_3')
# 6. конфетти 32x32: 8 бумажек 4x4 в клетках 8x8 (верхние два ряда), нижние два ряда: те же бумажки в повороте
COL=[(0xfe,0xe7,0x61),(0xe4,0x3b,0x44),(0x2c,0xe8,0xf5),(0x63,0xc7,0x4d),(0xf7,0x76,0x22),(0xe0,0x3c,0x8a),(255,255,255),(0x3b,0x55,0xb8)]
SH=['aaab/aaab/aaab/aabb','.a../.a../aab./aaa.','..../aaaa/aaab/....','aaab/aaab/aaaa/aaaa','.a../aa../aab./aaab','..../aaab/aaaa/....','aab./aaab/aaab/.aab','.a../.ab./aab./aaab']
cf=Image.new('RGBA',(32,32))
for i,(c,s) in enumerate(zip(COL,SH)):
    p=Image.new('RGBA',(4,4)); sh=tuple(int(v*0.72) for v in c) if c!=(255,255,255) else (0xc0,0xcb,0xdc)
    for y,r in enumerate(s.split('/')):
        for x,ch in enumerate(r):
            if ch!='.': p.putpixel((x,y),(c if ch=='a' else sh)+(255,))
    cf.paste(p,((i%4)*8+2,(i//4)*8+2)); cf.paste(p.transpose(Image.ROTATE_90),((i%4)*8+2,16+(i//4)*8+2))
save(cf,'fest_confetti')
