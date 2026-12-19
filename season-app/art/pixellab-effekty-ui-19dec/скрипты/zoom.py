#!/usr/bin/env python3
"""zoom.py <масштаб> имя:1,2,3 имя:4,5 ... : крупно выбранные варианты."""
import sys; sys.path.insert(0,'скрипты')
from lib import *
from PIL import ImageDraw
k=int(sys.argv[1]); rows=[]
for a in sys.argv[2:]:
    n,ids=a.split(':'); rows.append((n,[int(i) for i in ids.split(',')]))
ims=[[(n,i,var(n,i)) for i in ids] for n,ids in rows]
W=max(sum(im.width*k+6 for _,_,im in r) for r in ims); H=sum(max(im.height for _,_,im in r)*k+14 for r in ims)
s=Image.new('RGB',(W,H),(38,43,68)); d=ImageDraw.Draw(s); y=0
for r in ims:
    x=0
    for n,i,im in r:
        z=im.resize((im.width*k,im.height*k),0); s.paste(z,(x,y+12),z); d.text((x+2,y),f'{n} {i}',fill=(255,90,90)); x+=im.width*k+6
    y+=max(im.height for _,_,im in r)*k+14
s.save('/tmp/claude-0/-home-user/90686580-8605-58de-a469-08ac08035045/scratchpad/ui/zoom.png'); print(s.size)
