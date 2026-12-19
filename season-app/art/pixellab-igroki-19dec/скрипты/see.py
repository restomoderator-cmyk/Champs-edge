#!/usr/bin/env python3
"""see.py <итог.png> <масштаб> <файлы...>: лист для просмотра, жёлтая рамка = окно игры 51x54 (для кадров 64x64 и 128x128)"""
import sys,os
from PIL import Image,ImageDraw
out,S=sys.argv[1],int(sys.argv[2]); fs=sys.argv[3:]
ims=[Image.open(f).convert('RGBA') for f in fs]
cw=max(i.width for i in ims)*S+6; ch=max(i.height for i in ims)*S+14; cols=min(len(ims),max(1,1900//cw)); rows=(len(ims)+cols-1)//cols
sh=Image.new('RGB',(cols*cw,rows*ch),(90,100,130)); d=ImageDraw.Draw(sh)
for k,(f,im) in enumerate(zip(fs,ims)):
    x=(k%cols)*cw; y=(k//cols)*ch; z=im.resize((im.width*S,im.height*S),Image.NEAREST); sh.paste(z,(x,y),z)
    m=im.width//64 if im.width in(64,128) else 0
    if m: d.rectangle((x+7*m*S,y+7*m*S,x+58*m*S-1,y+61*m*S-1),outline=(255,255,0))
    d.text((x+2,y+im.height*S+1),os.path.basename(f)[:-4]+' '+str(im.getbbox()),fill=(255,255,255))
sh.save(out)
