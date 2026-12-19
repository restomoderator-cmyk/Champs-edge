#!/usr/bin/env python3
"""Проверка перекраски: повторяет artFrame и artTrim из art-next.js. perekras.py <итог.png> <файлы 51x54...>"""
import sys
from PIL import Image
J=(0x17,0xa7,0xb8); D=(0x0b,0x5f,0x6b); WHT=(255,255,255)
def trim(im):
    w,h=im.size; px=im.load(); seen=set(); out=set()
    col=lambda x,y: px[x,y][:3] if px[x,y][3] else None
    for y in range(h):
        for x in range(w):
            if (x,y) in seen or col(x,y)!=WHT: continue
            st=[(x,y)]; seen.add((x,y)); comp=[]; fl=[0,0,0,0]; y0=h; y1=0
            while st:
                a,b=st.pop(); comp.append((a,b)); y0=min(y0,b); y1=max(y1,b)
                for k,(dx,dy) in enumerate(((0,-1),(0,1),(-1,0),(1,0))):
                    u,v=a+dx,b+dy
                    if u<0 or v<0 or u>=w or v>=h: continue
                    c=col(u,v)
                    if c==WHT:
                        if (u,v) not in seen: seen.add((u,v)); st.append((u,v))
                    elif c in (J,D): fl[k]+=1
            if (fl[0] and fl[1]) or (fl[2] and fl[3]) or ((fl[0] or fl[1]) and y0>=17 and y1<=43 and len(comp)>=20): out.update(comp)
    return out
def frame(im,j,d,t):
    im=im.convert('RGBA'); tr=trim(im) if t!=WHT else set(); px=im.load()
    for y in range(im.height):
        for x in range(im.width):
            p=px[x,y]
            if not p[3]: continue
            o=j if p[:3]==J else d if p[:3]==D else t if (x,y) in tr else None
            if o: px[x,y]=o+(255,)
    return im
if __name__=='__main__':
    KITS=[((0xe4,0x3b,0x44),(0x9e,0x28,0x35),WHT),((0xfe,0xae,0x34),(0xb8,0x6f,0x50),(0x26,0x2b,0x44)),((0x3b,0x55,0xb8),(0x1b,0x2a,0x6b),(0xfe,0xe7,0x61)),((0x63,0xc7,0x4d),(0x26,0x5c,0x42),WHT)]
    fs=sys.argv[2:]; Z=3; sh=Image.new('RGB',(len(fs)*54*Z,(len(KITS)+1)*56*Z),(196,208,226))
    for i,f in enumerate(fs):
        im=Image.open(f).convert('RGBA')
        for k,kit in enumerate([None]+KITS):
            c=im if kit is None else frame(im.copy(),*kit); z=c.resize((c.width*Z,c.height*Z),Image.NEAREST); sh.paste(z,(i*54*Z,k*56*Z),z)
    sh.save(sys.argv[1])
