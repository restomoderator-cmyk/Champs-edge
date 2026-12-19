"""Общие функции: сетка 2x -> 1x, палитра формы игры, якорь по конькам."""
from PIL import Image
PAL=[(0x18,0x14,0x25),(0x26,0x2b,0x44),(0x17,0xa7,0xb8),(0x0b,0x5f,0x6b),(0x2c,0xe8,0xf5),(0xff,0xff,0xff),(0xc0,0xcb,0xdc),(0xe8,0xb7,0x96),(0xc9,0x8a,0x5e)]
def near(p):
    return min(PAL,key=lambda c:(c[0]-p[0])**2*2+(c[1]-p[1])**2*4+(c[2]-p[2])**2*3)
def quant(im,thr=128):
    """каждую точку к ближайшему цвету палитры игры; полупрозрачное по порогу"""
    im=im.convert('RGBA'); px=im.load(); cache={}
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=px[x,y]
            if a<thr: px[x,y]=(0,0,0,0); continue
            k=(r,g,b)
            if k not in cache: cache[k]=near(k)
            px[x,y]=cache[k]+(255,)
    return im
def grid_err(im):
    """доля блоков 2x2, где точки разные (0 = ровно на сетке 2x)"""
    im=im.convert('RGBA'); px=im.load(); bad=n=0
    for y in range(0,im.height-1,2):
        for x in range(0,im.width-1,2):
            s={px[x,y],px[x+1,y],px[x,y+1],px[x+1,y+1]}
            if any(p[3] for p in s):
                n+=1; bad+=len(s)>1
    return bad/max(n,1)
def half(im):
    return im.convert('RGBA').resize((im.width//2,im.height//2),Image.NEAREST)
