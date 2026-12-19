#!/usr/bin/env python3
"""Просмотр: vid.py итог.png масштаб файл[:ширина_кадра] ...  Ряды один под другим, фон тёмный, сетка кадров."""
import sys
from PIL import Image, ImageDraw
def sheet(out, sc, items, bg=(60,70,90)):
    rows=[]
    for it in items:
        if isinstance(it,str):
            p,_,fw=it.partition(':'); im=Image.open(p).convert('RGBA')
        else: im,fw=it,''
        fw=int(fw) if fw else 0
        r=Image.new('RGBA',im.size,bg+(255,)); r.alpha_composite(im)
        r=r.resize((im.width*sc,im.height*sc),Image.NEAREST)
        if fw:
            d=ImageDraw.Draw(r)
            for x in range(0,im.width,fw): d.line([(x*sc,0),(x*sc,r.height)],fill=(255,255,255,90))
        rows.append(r)
    W=max(r.width for r in rows); H=sum(r.height+4 for r in rows)
    o=Image.new('RGB',(W,H),(20,20,30)); y=0
    for r in rows: o.paste(r,(0,y)); y+=r.height+4
    o.save(out); print(out,o.size)
if __name__=='__main__': sheet(sys.argv[1],int(sys.argv[2]),sys.argv[3:])
