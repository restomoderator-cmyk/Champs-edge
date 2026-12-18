#!/usr/bin/env python3
"""Общий лист: экран игры | A | B | C | D по каждому кадру, крупно (точка x3, у B x6)."""
import os,sys
from PIL import Image, ImageDraw, ImageFont
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P=lambda *a: os.path.join(ROOT,*a)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30); Fs=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',24)
CW,CH=960,540; GW=640; G=16; TOP=110; LAB=44
names={'A':'A. Как фоны игры (PixelLab, плоско, точка 320)','B':'B. Как спрайты игры (PixelLab, контур, точка 160)','C':'C. Гибрид: фон A + герои игры','D':'D. Собрано из самой игры (код)'}
rows=[('1. Двор: детские руки на клюшке, шайба у крюка','k1_dvor',('stil/c-rekord.png',(54,74,267,254))),
      ('2. Коридор, дверь «ЛЁД»','k2_koridor',('stil/n-hub.png',(54,150,267,330))),
      ('3. Выход на полный стадион','k3_stadion',('stil/n-r3.png',(54,60,267,240))),
      ('4. Движение в кадре: замах (в аниматике ещё дверь и бросок)','k1b_zamah',('stil/n-rekord.png',(54,240,267,420)))]
VH=1440
W=GW+4*(CW+G)+G*2; H=TOP+len(rows)*(CH+LAB+G)+LAB+VH+G*2
S=Image.new('RGB',(W,H),(24,20,37)); d=ImageDraw.Draw(S)
d.text((G,14),'Трейлер «Сезон»: пробы стиля, круг 2 (18.12.2026). Слева настоящий экран игры в том же увеличении, справа четыре подхода',font=F,fill=(255,255,255))
d.text((G+GW+G,62),' | '.join(names[a] for a in 'ABCD'),font=Fs,fill=(254,231,97))
y=TOP
for title,n,(gf,box) in rows:
    d.text((G,y+6),title,font=Fs,fill=(44,232,245)); y+=LAB
    g=Image.open(P(gf)).convert('RGB').crop(box).resize((GW-1,CH),Image.NEAREST); S.paste(g,(G,y))
    for i,ap in enumerate('ABCD'):
        im=Image.open(P(ap,'kadry1x',n+'.png')).convert('RGB').resize((CW,CH),Image.NEAREST); S.paste(im,(G+GW+G+i*(CW+G),y))
        d.rectangle((G+GW+G+i*(CW+G),y,G+GW+G+i*(CW+G)+38,y+38),fill=(24,20,37)); d.text((G+GW+G+i*(CW+G)+8,y+2),ap,font=F,fill=(254,231,97))
    d.rectangle((G,y,G+84,y+38),fill=(24,20,37)); d.text((G+6,y+2),'ИГРА',font=Fs,fill=(255,255,255))
    y+=CH+G
d.text((G,y+6),'5. Вертикальный кадр для сцен внутри игры (экран игры 320x480, у B основа 160x240). Слева экран игры',font=Fs,fill=(44,232,245)); y+=LAB
g=Image.open(P('stil/n-rekord.png')).convert('RGB').crop((54,74,267,554)).resize((GW-1,VH),Image.NEAREST); S.paste(g,(G,y))
for i,ap in enumerate('ABCD'):
    im=Image.open(P(ap,'kadry1x','k1v_dvor_vert.png')).convert('RGB').resize((960,1440),Image.NEAREST); S.paste(im,(G+GW+G+i*(CW+G),y))
    d.rectangle((G+GW+G+i*(CW+G),y,G+GW+G+i*(CW+G)+38,y+38),fill=(24,20,37)); d.text((G+GW+G+i*(CW+G)+8,y+2),ap,font=F,fill=(254,231,97))
S.save(P('Лист, пробы стиля круг 2 (18.12.2026).png')); print(S.size)
S.resize((W//2,H//2),Image.LANCZOS).save(P('list','Лист, уменьшенный.jpg'),quality=85)
