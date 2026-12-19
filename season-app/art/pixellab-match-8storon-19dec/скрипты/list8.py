#!/usr/bin/env python3
"""Листы «матч в 8 сторон»: list8.py <папка итога> <season-app/assets> <метка времени>"""
import sys,os,json
from PIL import Image,ImageDraw,ImageFont
sys.path.insert(0,os.path.dirname(__file__))
from perekras import frame as recolor
OUT,GAME,TS=sys.argv[1:4]; A=f'{OUT}/assets'; M=json.load(open(f'{A}/match8.json'))
DIRS=['n','ne','e','se','s','sw','w','nw']
RU={'n':'n: вверх (спиной)','ne':'ne','e':'e: вправо','se':'se','s':'s: вниз (лицом)','sw':'sw','w':'w: влево','nw':'nw'}
WHO={'hero':'Герой (Малой)','f':'Нападающий','d':'Защитник','b':'Штанга','k':'Мальчик (путь Деда)','g':'Вратарь'}
BG=(40,44,60); ICE=(196,208,226)
def font(s): return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
F1,F2,F3=font(26),font(14),font(11)
def fr(name,k=0):
    im=Image.open(f'{A}/{name}.png').convert('RGBA'); return im.crop((k*64,0,k*64+64,64))
def cell(sh,im,x,y,Z,mark=None):
    d=ImageDraw.Draw(sh); d.rectangle((x,y,x+64*Z-1,y+64*Z-1),fill=ICE); z=im.resize((64*Z,64*Z),Image.NEAREST); sh.paste(z,(x,y),z)
    if mark:
        for (px,py,c) in mark: d.rectangle((x+int(px*Z)-Z//2,y+int(py*Z)-Z//2,x+int(px*Z)+Z//2,y+int(py*Z)+Z//2),fill=c)
def stand(who,d): return fr(f'goalie_base_stand_{d}' if who=='g' else f'ice_{who}_stand_{d}')
# 1. все игроки в 8 сторон
Z=4; L=190; CW=64*Z+8
sh=Image.new('RGB',(L+8*CW+10,70+6*(64*Z+34)),BG); d=ImageDraw.Draw(sh)
d.text((12,10),'Матч в 8 сторон: стойка каждого игрока. Хват левый, без зеркала',font=F1,fill=(255,255,255))
for i,dd in enumerate(DIRS): d.text((L+i*CW,46),RU[dd],font=F2,fill=(254,231,97))
for j,who in enumerate(WHO):
    y=70+j*(64*Z+34); d.text((10,y+100),WHO[who],font=F2,fill=(44,232,245))
    for i,dd in enumerate(DIRS):
        im=stand(who,dd); cell(sh,im,L+i*CW,y,Z); bb=im.getbbox()
        old=(who in 'fdbk' and dd=='e') or (dd=='w' and who=='f') or (who=='g' and dd=='s')
        d.text((L+i*CW,y+64*Z+2),f'рост {bb[3]-bb[1]}'+('  (было в игре)' if old else ''),font=F3,fill=(200,210,230))
sh.save(f'{OUT}/Матч 8 сторон, все игроки ({TS}).png')
# 2. движения нападающего и крюк
MV=[('skate','катание',[0,4,8,12]),('shot','бросок',[0,2,3,5]),('pass','пас',[0,1,3]),('stop','торможение',[1,3]),('joy','радость',[1,5])]
Z=3; CW=64*Z+4; ncol=sum(len(m[2]) for m in MV)
for who in ('f','k'):
    mv=[m for m in MV if f'ice_{who}_{m[0]}_n.png' in M]; ncol=sum(len(m[2]) for m in mv)
    sh=Image.new('RGB',(150+ncol*CW+10,90+8*(64*Z+8)),BG); d=ImageDraw.Draw(sh)
    d.text((12,10),f'{WHO[who]}: движения в 8 сторон. Красная точка: место шайбы на крюке (из json)',font=F1,fill=(255,255,255))
    x=150
    for n,ru,ks in mv: d.text((x,56),ru,font=F2,fill=(254,231,97)); x+=len(ks)*CW
    for j,dd in enumerate(DIRS):
        y=84+j*(64*Z+8); d.text((10,y+80),RU[dd],font=F2,fill=(44,232,245)); x=150
        for n,ru,ks in mv:
            m=M[f'ice_{who}_{n}_{dd}.png']
            for k in ks:
                k=min(k,m['frames']-1); h=m['kryuk'][k]; mk=[(h['shayba'][0],h['shayba'][1],(228,59,68))] if h['est'] else None
                cell(sh,fr(f'ice_{who}_{n}_{dd}',k),x,y,Z,mk); x+=CW
    sh.save(f'{OUT}/Матч 8 сторон, {WHO[who].split()[0].lower()}, движения и крюк ({TS}).png')
# 3. перекраска под клубы
KITS=[('как сдано',None),('красные',((0xe4,0x3b,0x44),(0x9e,0x28,0x35),(255,255,255))),('оранжевые, тёмная полоса',((0xfe,0xae,0x34),(0xb8,0x6f,0x50),(0x26,0x2b,0x44))),('синие, жёлтая полоса',((0x3b,0x55,0xb8),(0x1b,0x2a,0x6b),(0xfe,0xe7,0x61)))]
Z=3; CW=64*Z+4
rows=[(w,k) for w in ('f','g') for k in KITS]
sh=Image.new('RGB',(230+8*CW+10,70+len(rows)*(64*Z+8)),BG); d=ImageDraw.Draw(sh)
d.text((12,10),'Перекраска под клуб (как artFrame и artTrim в игре), 8 сторон',font=F1,fill=(255,255,255))
for i,dd in enumerate(DIRS): d.text((230+i*CW,46),RU[dd],font=F2,fill=(254,231,97))
for j,(who,(kn,kit)) in enumerate(rows):
    y=70+j*(64*Z+8); d.text((10,y+80),WHO[who]+'\n'+kn,font=F3,fill=(44,232,245))
    for i,dd in enumerate(DIRS):
        im=stand(who,dd)
        if kit: im=recolor(im.copy(),*kit)
        cell(sh,im,230+i*CW,y,Z)
sh.save(f'{OUT}/Матч 8 сторон, перекраска под клубы ({TS}).png')
# 4. вратарь
Z=3
sh=Image.new('RGB',(150+9*CW+10,70+8*(64*Z+8)),BG); d=ImageDraw.Draw(sh)
d.text((12,10),'Вратарь: стойка, перемещение (4 кадра), выход из ворот (4 кадра)',font=F1,fill=(255,255,255))
for j,dd in enumerate(DIRS):
    y=70+j*(64*Z+8); d.text((10,y+80),RU[dd],font=F2,fill=(44,232,245))
    cell(sh,fr(f'goalie_base_stand_{dd}'),150,y,Z)
    for k in range(4): cell(sh,fr(f'goalie_base_move_{dd}',k),150+(1+k)*CW,y,Z); cell(sh,fr(f'goalie_{"cool" if k<2 else "hot"}_out_{dd}',k),150+(5+k)*CW,y,Z)
sh.save(f'{OUT}/Матч 8 сторон, вратарь ({TS}).png')
