#!/usr/bin/env python3
"""Лист «варианты кадров»: 3 кадра x 3 варианта крупно + фоны игры для сравнения стиля."""
from PIL import Image, ImageDraw, ImageFont
A='/home/user/Champs-edge/season-app/assets/'
fb=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30); fs=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',22)
S=3; cw,ch=320*S,180*S; pad=24; top=90; lab=40
gw=320*2  # колонка игры: фон 320x480 в 2x = 640x960 -> показываем кусок 640x(ch)
W=pad+gw+pad+3*(cw+pad); H=top+3*(ch+lab+pad)+20
L=Image.new('RGB',(W,H),(16,18,34)); d=ImageDraw.Draw(L)
d.text((pad,24),'Трейлер «Сезон»: проба кадров PixelLab (18.12.2026). Слева фон из игры, справа варианты кадра от первого лица',font=fb,fill=(255,255,255))
rows=[('bg_street.png',(0,40,320,310),'1. Двор вечером',['k1_pro_a','k1_pro_b','k1_pf_a']),
      ('bg_corridor.png',(0,150,320,420),'2. Коридор арены, дверь на лёд',['k2_pro_a_led','k2_pro_b_led','k2_pf_a']),
      ('bg_away.png',(0,60,320,330),'3. Полный стадион',['k3_pro_a','k3_pro_b','k3_pf_a'])]
for r,(bg,box,title,ks) in enumerate(rows):
    y=top+r*(ch+lab+pad)
    g=Image.open(A+bg).convert('RGB').crop(box).resize((640,540),Image.NEAREST)
    L.paste(g,(pad,y+lab)); d.text((pad,y+6),'ИГРА: '+bg,font=fs,fill=(120,220,210))
    for i,k in enumerate(ks):
        x=pad+gw+pad+i*(cw+pad)
        L.paste(Image.open(f'kadry1x/{k}.png').resize((cw,ch),Image.NEAREST),(x,y+lab))
        tool='Pro (generate-image-v2), стиль с фона игры, 10 ген.' if '_pro_' in k else 'pixflux, палитра с фона игры, 1 ген.'
        d.text((x,y+6),(f'{title} | ' if i==0 and len(title)<20 else '')+f'{k} | {tool}',font=fs,fill=(255,215,120) if '_pro_' in k else (190,190,200))
L.save('Лист, варианты кадров трейлера (18.12.2026).png'); print(L.size)
