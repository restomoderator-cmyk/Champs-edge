#!/usr/bin/env python3
"""Итоговый лист «было в игре / стало» и папка kadry-2x."""
import sys,os,glob,json; sys.path.insert(0,os.path.dirname(__file__))
from lib import *
from PIL import ImageDraw,ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
for p in glob.glob('assets/*.png'):
    im=Image.open(p); im.resize((im.width*2,im.height*2),0).save('kadry-2x/'+os.path.basename(p))
W=2360; S=Image.new('RGB',(W,4300),(24,20,37)); d=ImageDraw.Draw(S); y=20
def title(t):
    global y; d.text((20,y),t,font=F,fill=(254,231,97)); y+=36
def pairs(names,h=560):
    global y; x=20
    for n in names:
        for t in ('было','стало'):
            im=Image.open(f'снимки/{n} {t}.png'); im=im.resize((round(im.width*h/im.height),h)); S.paste(im,(x,y+20)); d.text((x,y),f'{n[2:]}: {"было в игре" if t=="было" else "стало (примерка)"}',font=f,fill=(255,255,255)); x+=im.width+8
        x+=14
    y+=h+34
title('Интерфейс: было в игре / стало (новые картинки надеты на игру стилями, код игры не менялся)')
pairs(['1 главный','2 настройки','3 шкафчик','6 таблица']); pairs(['4 подарок','5 письмо','7 сцена','3б шкафчик ниже'])
title('Эффекты на льду: было (квадратики и полоска кодом) / стало (примерка лент на снимке: гол, девятка, штанга, борт, след, снег, золотая шайба)')
a=Image.open('снимки/было, лёд с эффектами кодом.png').convert('RGB').crop((0,380,780,1380)); b=Image.open('снимки/стало, лёд с новыми эффектами (примерка).png').convert('RGB').crop((0,380,780,1380))
S.paste(a.resize((546,700)),(20,y)); S.paste(b.resize((546,700)),(580,y))
# ленты эффектов x2
M=json.load(open('assets/fx.json')); x0=1150; yy=y
for n,m in M.items():
    im=Image.open(f'assets/{n}.png'); dark=n in ('fx_camera','fx_confetti','fx_confetti_rain','fx_firework'); k=2 if m['w']*m['frames']*2<=1180 else 1
    bg=Image.new('RGB',(im.width*k,im.height*k),(24,20,37) if dark else (223,233,245)); z=im.resize(bg.size,0); bg.paste(z,(0,0),z)
    d.text((x0,yy),f'{n}.png: {m["frames"]} кадров {m["w"]}x{m["h"]}, {m["fps"]} к/с{", по кругу" if m["loop"] else ""}',font=f,fill=(255,255,255)); S.paste(bg,(x0,yy+18)); yy+=bg.height+24
y=max(y+720,yy+10)
title('Новые картинки интерфейса (x4): значки, звёзды, показатели, подарок')
x=20; rowh=0
for p in sorted(glob.glob('assets/*.png')):
    n=os.path.basename(p)[:-4]
    if n.startswith('fx_') or (n.startswith('ui_') and 'star' not in n): continue
    im=Image.open(p).convert('RGBA'); k=4 if im.width<=48 else 2
    if n=='puck_gold_shine': k=4
    z=im.resize((im.width*k,im.height*k),0)
    if x+max(z.width,110)+10>W: x=20; y+=rowh+26; rowh=0
    bgc=(223,233,245) if n.startswith('puck') else (38,43,68); S.paste(Image.new('RGB',z.size,bgc),(x,y+16)); S.paste(z,(x,y+16),z); d.text((x,y),n,font=f,fill=(192,203,220)); x+=max(z.width,len(n)*9)+14; rowh=max(rowh,z.height)
y+=rowh+40
title('Кнопки, рамки, плашки: 9-срез (x4) и пример растяжения')
UI=json.load(open('assets/ui.json')); x=20; rowh=0
for n,m in UI.items():
    im=Image.open(f'assets/{n}.png'); t,r,b,l=m['slice']; e=stretch(im,(l,t,r,b),84,34)
    z=im.resize((im.width*4,im.height*4),0); z2=e.resize((168,68),0); w=z.width+z2.width+26
    if x+w>W: x=20; y+=rowh+26; rowh=0
    S.paste(z,(x,y+16),z); S.paste(z2,(x+z.width+8,y+16),z2); d.text((x,y),f'{n} срез {t} {r} {b} {l}',font=f,fill=(192,203,220)); x+=max(w,len(n)*9+110); rowh=max(rowh,z.height)
y+=rowh+30
S=S.crop((0,0,W,y)); S.save('PixelLab эффекты и интерфейс, лист (19.12.2026).png'); print(S.size)
