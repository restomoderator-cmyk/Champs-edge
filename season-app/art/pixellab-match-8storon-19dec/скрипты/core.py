import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from lib import *
from mk import clean
from PIL import Image
CY=(0x2c,0xe8,0xf5); J=(0x17,0xa7,0xb8); HEL=((255,255,255),(0xc0,0xcb,0xdc))
def fixcyan(im):
    w,h=im.size; px=im.load(); bb=im.getbbox()
    if not bb: return im
    seen=set()
    for y in range(h):
        for x in range(w):
            if px[x,y][3] and px[x,y][:3]==CY and (x,y) not in seen:
                st=[(x,y)]; seen.add((x,y)); c=[]; touch=0
                while st:
                    a,b=st.pop(); c.append((a,b))
                    for u in (a-1,a,a+1):
                        for v in (b-1,b,b+1):
                            if 0<=u<w and 0<=v<h and px[u,v][3]:
                                if px[u,v][:3]==CY:
                                    if (u,v) not in seen: seen.add((u,v)); st.append((u,v))
                                elif px[u,v][:3] in HEL: touch+=1
                cy=sum(b for a,b in c)/len(c)
                if len(c)>45 or touch<3 or cy>bb[1]+16:
                    for a,b in c: px[a,b]=J+(255,)
    return im
def proc(src):
    im=Image.open(src).convert('RGBA')
    if im.width==128: im=half(im)
    return fixcyan(clean(quant(im)))
def seq(name,idx): return [proc(f'otv/{name}_{i:02d}.png') for i in idx]
def sheet(rows,out,sc=3,bg=(90,110,140,255)):
    W=max(len(r) for r in rows)*66; H=len(rows)*66
    c=Image.new('RGBA',(W,H),bg)
    for j,r in enumerate(rows):
        for i,f in enumerate(r): c.alpha_composite(f,(i*66,j*66))
    c.resize((W*sc,H*sc),Image.NEAREST).save(out)
