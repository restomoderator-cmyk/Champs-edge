#!/usr/bin/env python3
"""Правки пакета «матч 8 сторон» (19.12 днём). Новые позы: ответы/match/key_*. Остальное кодом."""
import os,json,shutil,sys
from PIL import Image
from m_lib import *
A=PK+'/assets'; K2=PK+'/kadry-2x'; OLD=A+'/было-19dec'; os.makedirs(OLD,exist_ok=True)
R='/home/user/pw/ответы/match/'
meta=json.load(open(A+'/match8.json'))
def frames(name):
    src=OLD+'/'+name+'.png'
    if not os.path.exists(src): src=A+'/'+name+'.png'
    im=Image.open(src).convert('RGBA'); return [im.crop((i*64,0,i*64+64,64)) for i in range(im.width//64)]
def save(name,fr,gif=True):
    if not os.path.exists(OLD+'/'+name+'.png'): shutil.copy(A+'/'+name+'.png',OLD+'/'+name+'.png')
    s=Image.new('RGBA',(64*len(fr),64),(0,0,0,0))
    for i,f in enumerate(fr): s.paste(f,(i*64,0))
    s.save(A+'/'+name+'.png'); s.resize((s.width*2,128),Image.NEAREST).save(K2+'/'+name+'.png')
    m=meta[name+'.png']; m['frames']=len(fr)
    if 'kryuk' in m: m['kryuk']=hook(fr)
    m['pravka']='19.12 днём'
    if gif and len(fr)>1:
        g=[]
        for f in fr:
            b=Image.new('RGBA',(192,192),(223,233,245,255)); b.alpha_composite(f.resize((192,192),Image.NEAREST)); g.append(b.convert('P',palette=Image.ADAPTIVE))
        g[0].save(K2+'/'+name+'.gif',save_all=True,append_images=g[1:],duration=m['ms'],loop=0,disposal=2)
def key(who,d,i,var=0):
    f=P(R+f'key_{who}_{d}_s11_{var*4+i:02d}.png'); 
    bb=f.getbbox(); c=Image.new('RGBA',(64,64),(0,0,0,0)); c.paste(f,(0,61-bb[3])); return c
def allsets(mv,d,fr):
    for who in ('f','hero','d','b'): save(f'ice_{who}_{mv}_{d}',[variant(f,who) for f in fr])
    if mv=='skate':
        for who in ('f','hero','d','b'): save(f'ice_{who}_stand_{d}',[variant(fr[0],who)],gif=False)
VAR=json.load(open('/home/user/pw/вход/match_var.json')) if os.path.exists('/home/user/pw/вход/match_var.json') else {}
def K(who,d,i): return key(who,d,i,VAR.get(f'{who}_{d}',0))
# 1. бросок и пас: крюк по левому хвату, фигура не разворачивается
for d in ('sw','ne','n'):
    o=frames(f'ice_f_shot_{d}'); allsets('shot',d,[o[0],o[1],o[2],K('f',d,0),K('f',d,1),K('f',d,3)])
    if d!='n':
        o=frames(f'ice_f_pass_{d}'); allsets('pass',d,[o[0],K('f',d,2),K('f',d,3),K('f',d,3)])
# мальчик
for d,first in (('ne',[0,2,2]),('nw',[0,2,2]),('w',[0,1,2]),('sw',[0,1,2])):
    o=frames(f'ice_k_shot_{d}'); save(f'ice_k_shot_{d}',[o[i] for i in first]+[K('k',d,0),K('k',d,1),K('k',d,3)])
    if d in ('sw','ne'):
        o=frames(f'ice_k_pass_{d}'); save(f'ice_k_pass_{d}',[o[0],K('k',d,2),K('k',d,3),K('k',d,3)])
# 2. катание n: шлем не светлеет (серый низ, как в стойке), шея одного цвета
def helm_n(f):
    f=f.copy(); px=f.load(); h=helmet(f)
    if not h: return f
    y0=min(b for a,b in h); xs=[a for a,b in h]; x0,x1=min(xs),max(xs)
    for (x,y) in h:
        r=y-y0; c=px[x,y][:3]
        if r>=5 or (r==4 and (x<=x0+1 or x>=x1-1)):
            px[x,y]=GR+(255,)
    y1=max(b for a,b in h)
    for y in range(y1-3,y1+4):
        for x in range(64):
            if px[x,y][3] and px[x,y][:3]==(0xe8,0xb7,0x96): px[x,y]=(0xc9,0x8a,0x5e,255)
    return f
allsets('skate','n',[helm_n(f) for f in frames('ice_f_skate_n')])
# 3. торможение: снег генератора убран, снег отдельными лентами fx_stop_snow_<сторона>
def wipe(f,rects,only=None):
    px=f.load()
    for x0,y0,x1,y1 in rects:
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                if px[x,y][3] and (only is None or px[x,y][:3] in only): px[x,y]=(0,0,0,0)
def pal(f):
    px=f.load()
    ok=set(DARK)|{CY,J,DJ,WH,GR}|SK
    for y in range(64):
        for x in range(64):
            if px[x,y][3] and px[x,y][:3] not in ok: px[x,y]=(0x18,0x14,0x25,255)
STOP={'ne':{1:[((40,58,50,60),None)]},
 's':{1:[((0,48,13,60),None),((13,60,14,60),None),((56,48,63,60),None),((55,55,55,55),None),((53,53,54,54),None)]},
 'sw':{1:[((0,52,14,60),None),((15,60,16,60),None)]},
 'nw':{1:[((43,54,63,60),(WH,))],2:[((50,59,58,60),(WH,))]},
 'se':{1:[((40,58,42,59),(WH,GR))]},'n':{}}
for d,fx in STOP.items():
    fr=frames(f'ice_f_stop_{d}')
    for i,rs in fx.items():
        for r,only in rs: wipe(fr[i],[r],only)
    for f in fr: pal(f)
    allsets('stop',d,[keepmain(f) for f in fr])
json.dump(meta,open(A+'/match8.json','w'),ensure_ascii=False,indent=1)

