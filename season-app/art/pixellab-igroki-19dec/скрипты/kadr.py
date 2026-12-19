#!/usr/bin/env python3
"""Ответ PixelLab (128x128, сетка 2x) или кадр 64x64 -> чистый кадр 1x 64x64 в палитре формы игры.
kadr.py <набор f|d|b|g> <вход.png> <выход.png> [keep]   (keep: не удалять отдельные островки, например шайбу)"""
import sys
from PIL import Image
BASE=[(0x18,0x14,0x25),(0x26,0x2b,0x44),(0x17,0xa7,0xb8),(0x0b,0x5f,0x6b),(0x2c,0xe8,0xf5),(0xff,0xff,0xff),(0xc0,0xcb,0xdc),(0xe8,0xb7,0x96),(0xc9,0x8a,0x5e)]
EXTRA={'f':[], 'd':[], 'b':[(0xe4,0x3b,0x44),(0xfe,0xe7,0x61)], 'box':[(0x73,0x3e,0x39),(0x3e,0x27,0x31)]}
def quant(im,pal,thr=128):
    im=im.convert('RGBA'); px=im.load(); cache={}
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=px[x,y]
            if a<thr: px[x,y]=(0,0,0,0); continue
            k=(r,g,b)
            if k not in cache: cache[k]=min(pal,key=lambda c:(c[0]-r)**2*2+(c[1]-g)**2*4+(c[2]-b)**2*3)
            px[x,y]=cache[k]+(255,)
    return im
def clean(im):
    """убрать всё, кроме главной фигуры (точки-мусор, шайба)"""
    w,h=im.size; px=im.load(); seen=set(); comps=[]
    for y in range(h):
        for x in range(w):
            if px[x,y][3] and (x,y) not in seen:
                st=[(x,y)]; seen.add((x,y)); c=[]
                while st:
                    a,b=st.pop(); c.append((a,b))
                    for u in (a-1,a,a+1):
                        for v in (b-1,b,b+1):
                            if 0<=u<w and 0<=v<h and px[u,v][3] and (u,v) not in seen: seen.add((u,v)); st.append((u,v))
                comps.append(c)
    if comps:
        big=max(len(c) for c in comps)
        for c in comps:
            if len(c)<big:
                for a,b in c: px[a,b]=(0,0,0,0)
    return im
def kadr(st,src,keep=False):
    im=Image.open(src).convert('RGBA')
    if im.width==128: im=im.resize((64,64),Image.NEAREST)
    im=quant(im,BASE+EXTRA.get(st,[]))
    return im if keep else clean(im)
if __name__=='__main__':
    st,a,b=sys.argv[1:4]; kadr(st,a,len(sys.argv)>4).save(b)
