#!/usr/bin/env python3
"""Подарок первому составу: золотая и обычная шайба (крупная и 10x6 для матча, лента блика), лист письма, конверт."""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from lib import *
OUT='assets/'
def lm(im,steps): return lmap(im,steps)
G=[(60,'#181425'),(140,'#b86f50'),(165,'#f77622'),(195,'#feae34'),(235,'#fee761'),(999,'#ffffff')]
gold=lm(var('puck_gold1',4),G); reg=snap(var('puck1',10))
def big(im,w=44,h=28):
    c=im.crop(bbox(im)); o=Image.new('RGBA',(w,h),(0,0,0,0)); o.paste(c,((w-c.width)//2,(h-c.height)//2)); return o
big(gold).save(OUT+'puck_gold_big.png'); big(reg).save(OUT+'puck_big.png')
# шайба матча 10x6: рисунок PixelLab мельчим кодом. Тело шайбы (без искр) сжимается до 8x4 внутри контура 10x6
def small(im,top,side,lo,hi=None):
    o=Image.new('RGBA',(10,6),(0,0,0,0)); p=o.load(); OUTL=hx('#181425')+(255,)
    for x in range(10):
        for y in range(6):
            if (x in (0,9) and y in (0,5)): continue
            p[x,y]=OUTL
    for x in range(1,9):
        p[x,1]=hx(hi or top)+(255,) if 2<=x<=7 else hx(top)+(255,); p[x,2]=hx(top)+(255,); p[x,3]=hx(side)+(255,); p[x,4]=hx(lo)+(255,)
    p[1,1]=OUTL; p[8,1]=OUTL; p[1,4]=OUTL; p[8,4]=OUTL
    return o
# цвета берём из крупного рисунка: верх, бок, низ
sg=small(gold,'#fee761','#feae34','#b86f50'); sr=small(reg,'#3a4466','#262b44','#181425','#5a6988')
sr.save(OUT+'puck.png'); sg.save(OUT+'puck_gold.png')
# лента блика золотой шайбы: 9 кадров 10x6, белая точка 2x1 бежит по верху (как сейчас в коде: кадр = floor(T*5)%9, блик на кадрах 0-5)
strip=Image.new('RGBA',(90,6),(0,0,0,0))
for k in range(9):
    f=sg.copy(); p=f.load()
    if k<6:
        for dx in (0,1):
            x=2+k+dx
            if 2<=x<=7: p[x,1]=(255,255,255,255)
    if k in (6,7): p[8,0]=hx('#fee761')+(255,)   # искра у края
    strip.paste(f,(k*10,0))
strip.save(OUT+'puck_gold_shine.png')
# письмо: целый лист (рваные края) и конверт
PAPER=[hx(x) for x in ('#ead4aa','#e4a672','#e8b796','#c28569','#b86f50','#733e39','#181425')]
l=snap(var('ui_paper',2),PAPER); l=l.crop(bbox(l)); l.save(OUT+'gf_letter.png'); print('письмо',l.size)
e=snap(var('ui_envelope',3),PAPER+[hx('#e43b44'),hx('#a22633'),hx('#f6757a')]); e=e.crop(bbox(e)); e.save(OUT+'gf_envelope.png'); print('конверт',e.size)
k=8; s=Image.new('RGB',(1300,300),(223,233,245)); x=4
for n in ('puck','puck_gold','puck_gold_shine','puck_big','puck_gold_big'):
    im=Image.open(OUT+n+'.png'); z=im.resize((im.width*k,im.height*k),0); s.paste(z,(x,4 if 'big' not in n else 70),z); x+=z.width+10 if 'big' in n else 0; 
    if n=='puck': x=100
    if n=='puck_gold': x=200
    if n=='puck_gold_shine': x=4
for n in ('gf_letter','gf_envelope'):
    im=Image.open(OUT+n+'.png'); z=im.resize((im.width*2,im.height*2),0); s.paste(z,(x,20),z); x+=z.width+10
s.save('/tmp/claude-0/-home-user/90686580-8605-58de-a469-08ac08035045/scratchpad/ui/podarok.png')
