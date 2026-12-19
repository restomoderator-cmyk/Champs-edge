#!/usr/bin/env python3
"""Лист всех лент анимаций: lenty.py <assets/anim> <итог.png>"""
import sys,json,os
from PIL import Image,ImageDraw,ImageFont
src,out=sys.argv[1:3]; M=json.load(open(src+'/anim.json')); Z=2
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13) if os.path.exists('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') else ImageFont.load_default()
names=sorted(M); W=max(M[n]['frames']*M[n]['w'] for n in names)*Z+20; ys=[]; y=50
for n in names: ys.append(y); y+=M[n]['h']*Z+26
sh=Image.new('RGB',(W,y),(40,44,60)); d=ImageDraw.Draw(sh); d.text((10,12),'Анимации PixelLab для игры: ленты кадров, точка x2 (лёд подложен для просмотра)',font=F,fill=(255,255,255))
for n,y in zip(names,ys):
    im=Image.open(f'{src}/{n}').convert('RGBA'); z=im.resize((im.width*Z,im.height*Z),Image.NEAREST); d.rectangle((10,y,10+z.width-1,y+z.height-1),fill=(196,208,226)); sh.paste(z,(10,y),z)
    d.text((10,y+z.height+3),f"{n}: {M[n]['frames']} кадров {M[n]['w']}x{M[n]['h']}. {M[n]['note']}",font=F,fill=(254,231,97))
sh.save(out)
