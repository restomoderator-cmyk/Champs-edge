#!/usr/bin/env python3
"""Финты: лента лакросса влево заново (герой остаётся в приседе, рост как в ленте вправо). Итог: /home/user/pw/finty_out/."""
import os, json, shutil, subprocess
from PIL import Image
from m_lib import *
F='/home/user/Champs-edge/season-app/art/pixellab-finty-19dec/'; R='/home/user/pw/ответы/finty/'; OUT='/home/user/pw/finty_out/'; os.makedirs(OUT,exist_ok=True)
oldp=F+'assets/было-19dec/ice_hero_lacrosse_l.png'
old=Image.open(oldp if os.path.exists(oldp) else F+'assets/ice_hero_lacrosse_l.png').convert('RGBA'); st=old.crop((0,0,64,64)); sb=st.getbbox()
def K(k,i):
    f=P(R+'lacL_key%d_%02d.png'%(k,i)); bb=f.getbbox(); c=Image.new('RGBA',(64,64),(0,0,0,0)); c.paste(f,(0,61-bb[3])); return c
fr=[st]+[K(0,i) for i in range(4)]+[K(1,i) for i in range(4)]
# по горизонтали: шлем на том же месте, что в стойке ленты
HC=((255,255,255),(0xc0,0xcb,0xdc),(0x2c,0xe8,0xf5))
def hx(f):
    px=f.load(); t=min(y for y in range(64) for x in range(64) if px[x,y][3] and px[x,y][:3] in HC and sum(1 for u in range(64) if px[u,y][3] and px[u,y][:3] in HC)>=5)
    xs=[x for y in range(t,t+8) for x in range(64) if px[x,y][3] and px[x,y][:3] in HC]; return (min(xs)+max(xs))//2
h0=hx(st); out=[]
for f in fr:
    d=h0-hx(f); c=Image.new('RGBA',(64,64),(0,0,0,0)); c.paste(f,(d,0)); out.append(c)
s=Image.new('RGBA',(64*9,64),(0,0,0,0))
for i,f in enumerate(out): s.paste(f,(i*64,0))
s.save(OUT+'ice_hero_lacrosse_l.png')
r=Image.open(F+'assets/ice_hero_lacrosse.png').convert('RGBA')
print('верх шлема вправо:',[r.crop((i*64,0,i*64+64,64)).getbbox()[1] for i in range(9)]); 
def top(f):
    px=f.load(); return min(y for y in range(64) for x in range(64) if px[x,y][3] and px[x,y][:3] in HC and sum(1 for u in range(64) if px[u,y][3] and px[u,y][:3] in HC)>=5)
print('верх шлема влево, было:',[top(old.crop((i*64,0,i*64+64,64))) for i in range(9)]); print('верх шлема влево, стало:',[top(f) for f in out]); print('вправо:',[top(r.crop((i*64,0,i*64+64,64))) for i in range(9)])
subprocess.run(['python3','/home/user/Champs-edge/season-app/tools/finty/kryuk.py',OUT+'ice_hero_lacrosse_l.png'])
j=json.load(open(OUT+'ice_hero_lacrosse_l.kryuk.json')); oj=json.load(open(F+'assets/ice_hero_lacrosse_l.kryuk.json'))
for k in ('ax','ay','dir'): j[k]=oj.get(k,j.get(k))
json.dump(j,open(OUT+'ice_hero_lacrosse_l.kryuk.json','w'),ensure_ascii=False,indent=1)
