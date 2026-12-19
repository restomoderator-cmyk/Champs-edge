#!/usr/bin/env python3
"""Лист «было в игре / стало»: list.py <assets игры> <наши assets> <итог.png> <заголовок> <имя1> <имя2> ...  (имя без .png; имя со * = новый файл, которого в игре нет)"""
import sys,os
from PIL import Image,ImageDraw,ImageFont
old,new,out,title=sys.argv[1:5]; names=sys.argv[5:]
Z=4; CW=64*Z+12; BG=(40,44,60)
def font(s):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'):
        if os.path.exists(p): return ImageFont.truetype(p,s)
    return ImageFont.load_default()
F1,F2=font(26),font(13)
cols=min(len(names),7); rows=(len(names)+cols-1)//cols; RH=2*(56*Z)+64
sh=Image.new('RGB',(cols*CW+150,60+rows*RH),BG); d=ImageDraw.Draw(sh); d.text((12,12),title,font=F1,fill=(255,255,255))
def put(p,x,y):
    if not os.path.exists(p): d.text((x+20,y+90),'нет файла',font=F2,fill=(150,160,190)); return
    im=Image.open(p).convert('RGBA'); z=im.resize((im.width*Z,im.height*Z),Image.NEAREST); d.rectangle((x,y,x+z.width-1,y+z.height-1),fill=(196,208,226)); sh.paste(z,(x,y),z)
for k,n in enumerate(names):
    nn=n.rstrip('*'); x=150+(k%cols)*CW; y=60+(k//cols)*RH
    if k%cols==0: d.text((10,y+90),'БЫЛО\nв игре',font=F2,fill=(254,231,97)); d.text((10,y+56*Z+110),'СТАЛО\nPixelLab',font=F2,fill=(44,232,245))
    put(f'{old}/{nn}.png',x,y); put(f'{new}/{nn}.png',x,y+56*Z+16)
    d.text((x,y+2*56*Z+22),nn+('  (новый)' if n.endswith('*') else ''),font=F2,fill=(255,255,255))
sh.save(out)
