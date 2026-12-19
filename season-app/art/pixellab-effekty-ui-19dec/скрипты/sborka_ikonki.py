#!/usr/bin/env python3
"""Значки интерфейса, звёзды, значки показателей: выбранные варианты PixelLab -> assets/ (палитра игры, чистка, центровка)."""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from lib import *
OUT='assets/'
def biggest(im):
    """Оставить самый большой связный кусок (убрать отлетевшие точки)."""
    W,H=im.size; px=im.load(); seen=set(); best=[]
    for y in range(H):
        for x in range(W):
            if px[x,y][3] and (x,y) not in seen:
                st=[(x,y)]; seen.add((x,y)); comp=[]
                while st:
                    a,b=st.pop(); comp.append((a,b))
                    for dx in (-1,0,1):
                        for dy in (-1,0,1):
                            n=(a+dx,b+dy)
                            if 0<=n[0]<W and 0<=n[1]<H and n not in seen and px[n][3]: seen.add(n); st.append(n)
                if len(comp)>len(best): best=comp
    o=Image.new('RGBA',im.size,(0,0,0,0)); op=o.load()
    for p in best: op[p]=px[p]
    return o
def center(im,size):
    c=im.crop(bbox(im)); o=Image.new('RGBA',(size,size),(0,0,0,0)); o.paste(c,((size-c.width)//2,(size-c.height+1)//2)); return o
def keep(im,f):
    im=im.copy(); px=im.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x,y][3] and not f(px[x,y]): px[x,y]=(0,0,0,0)
    return im
def save(im,name): im.save(OUT+name+'.png'); return im
R={}
# шестерёнка, динамик
R['ic_gear']=save(center(biggest(snap(var('ic_gear',22))),24),'ic_gear')
snd=snap(var('ic_sound',63)); R['ic_sound']=save(center(snd,24),'ic_sound')
# динамик без волн + красный крест из варианта «звук выключен»
b=bbox(snd); px=snd.load()
cols=[sum(1 for y in range(24) if px[x,y][3]) for x in range(24)]
cut=next(x for x in range(b[0]+4,24) if cols[x]==0)   # первая пустая колонка между корпусом и волнами
body=snd.crop((0,0,cut,24))
xo=keep(snap(var('ic_sound_off',0)),lambda c:c[0]>150 and c[1]<90)   # красные точки креста
xo=xo.crop(bbox(xo))
off=Image.new('RGBA',(24,24),(0,0,0,0)); off.paste(body,(0,0)); off.paste(xo,(min(cut+1,24-xo.width),(24-xo.height)//2),xo)
bb=bbox(off); sh=(24-(bb[2]-bb[0]))//2-bb[0]; o2=Image.new('RGBA',(24,24),(0,0,0,0)); o2.paste(off,(sh,0),off)
# тот же сдвиг корпуса, что у включённого, чтобы значок не прыгал при переключении
R['ic_sound_off']=save(off,'ic_sound_off')
# назад: только светлая стрелка, без круглой подложки
R['ic_back']=save(center(biggest(keep(snap(var('ic_back',0)),lambda c:lum(c)>150)),24),'ic_back')
R['ic_lock']=save(center(snap(var('ic_lock',3)),24),'ic_lock')
R['ic_check']=save(center(snap(var('ic_check',1)),24),'ic_check')
R['ic_pause']=save(center(snap(var('ic_pause',1)),24),'ic_pause')
pl=center(snap(var('ic_play',0)),24); R['ic_play']=save(pl,'ic_play')
R['ic_play_w']=save(remap(pl,{'#181425':'#ffffff','#0e0c18':'#ffffff','#262b44':'#c0cbdc','#3a4466':'#c0cbdc'}),'ic_play_w')
up=center(snap(var('ic_up',0)),16); R['ic_up']=save(up,'ic_up'); dn=up.transpose(Image.FLIP_TOP_BOTTOM); R['ic_down']=save(dn,'ic_down')
for nm,src,c1,c2 in (('ic_up_hot',up,'#feae34','#f77622'),('ic_down_cool',dn,'#2ce8f5','#0099db'),('ic_up_good',up,'#63c74d','#3e8948'),('ic_down_bad',dn,'#e43b44','#a22633')):
    R[nm]=save(remap(src,{'#ffffff':c1,'#dfe9f5':c1,'#c0cbdc':c2,'#8b9bb4':c2}),nm)
# звезда: вариант с лицом; лицо стёрто кодом (тёмные точки внутри -> цвет тела), цвета по порогам яркости в золото палитры
st=var('ui_star',3); px=st.load(); W,H=st.size
for y in range(H):
    for x in range(W):
        if px[x,y][3]>127 and lum(px[x,y])<60: px[x,y]=(0xfd,0xe1,0x0a,255)
st=lmap(st,GOLD)
st=center(st,24); R['ui_star']=save(st,'ui_star')
cols=sorted({c for _,c in st.getcolors() if c[3]},key=lum)   # от тёмного к светлому
grey=['#262b44','#3a4466','#3a4466','#5a6988','#5a6988','#8b9bb4']
m={('#%02x%02x%02x'%c[:3]):grey[min(len(grey)-1,i*len(grey)//len(cols))] for i,c in enumerate(cols)}
so=remap(st,m); R['ui_star_off']=save(so,'ui_star_off')
hf=so.copy(); hf.paste(st.crop((0,0,12,24)),(0,0)); R['ui_star_half']=save(hf,'ui_star_half')
# показатели 16x16
for nm,src,i in (('st_trust','st_trust2',1),('st_room','st_room2',4),('st_form','st_form',0),('st_crowd','st_crowd',0),('st_head_hot','st_head_hot2',8),('st_head_cool','st_head_cool2',8),('st_breath','st_breath',0),('st_char','st_char',0),('gf_badge','gf_badge',58),('gf_seal','gf_seal',0)):
    LM={'gf_badge':[(140,'#b86f50'),(165,'#f77622'),(190,'#feae34'),(235,'#fee761'),(999,'#ffffff')],'gf_seal':[(45,'#733e39'),(78,'#a22633'),(110,'#e43b44'),(999,'#f6757a')]}
    RAMP={'st_room':['#124e89','#0099db','#2ce8f5','#2ce8f5','#ffffff']}
    try: R[nm]=save(center(lmap(var(src,i),LM[nm]) if nm in LM else ramp(var(src,i),RAMP[nm]) if nm in RAMP else snap(var(src,i)),16),nm)
    except Exception as e: print('нет',nm,e)
# лист
from PIL import ImageDraw
k=6; names=list(R); cols_=8; rows=(len(names)+cols_-1)//cols_
s=Image.new('RGB',(cols_*(24*k+10),rows*(24*k+18)),(38,43,68)); d=ImageDraw.Draw(s)
for i,n in enumerate(names):
    im=R[n]; z=im.resize((im.width*k,im.height*k),0); x,y=(i%cols_)*(24*k+10),(i//cols_)*(24*k+18); s.paste(z,(x,y+14),z); d.text((x+2,y+1),n,fill=(255,255,255))
s.save('/tmp/claude-0/-home-user/90686580-8605-58de-a469-08ac08035045/scratchpad/ui/ikonki.png'); print(s.size,len(names))
