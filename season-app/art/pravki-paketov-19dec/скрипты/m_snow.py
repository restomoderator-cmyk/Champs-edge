#!/usr/bin/env python3
"""Снег торможения в 8 сторон: из утверждённых лент игры fx_stop_snow_r/_l (кодом: копия, отражение, наложение)."""
import json
from PIL import Image
G='/home/user/Champs-edge/season-app/assets/'; PK='/home/user/Champs-edge/season-app/art/pixellab-match-8storon-19dec'
r=Image.open(G+'fx_stop_snow_r.png').convert('RGBA'); l=Image.open(G+'fx_stop_snow_l.png').convert('RGBA')
def flipv(im):
    o=Image.new('RGBA',im.size,(0,0,0,0))
    for i in range(6): o.paste(im.crop((i*40,0,i*40+40,24)).transpose(Image.FLIP_TOP_BOTTOM),(i*40,0))
    return o
both=Image.new('RGBA',r.size,(0,0,0,0))
for i in range(6):
    a=r.crop((i*40,0,i*40+40,24)); b=l.crop((i*40,0,i*40+40,24)); c=Image.new('RGBA',(40,24),(0,0,0,0))
    c.alpha_composite(b,(-6,0)); c.alpha_composite(a,(6,0)); both.paste(c,(i*40,0))
S={'e':(r,[11,-21]),'w':(l,[-51,-21]),'se':(r,[6,-15]),'sw':(l,[-46,-15]),'ne':(flipv(r),[6,-32]),'nw':(flipv(l),[-46,-32]),'s':(both,[-20,-10]),'n':(flipv(both),[-20,-34])}
meta={}
for d,(im,off) in S.items():
    im.save(f'{PK}/assets/fx_stop_snow_{d}.png'); im.resize((480,48),Image.NEAREST).save(f'{PK}/kadry-2x/fx_stop_snow_{d}.png')
    meta[f'fx_stop_snow_{d}.png']={'frames':6,'w':40,'h':24,'dir':d,'sdvig_ot_opory':off,'note':'левый верхний угол кадра снега = точка опоры игрока + сдвиг; кадр снега = кадр торможения - 1'}
json.dump(meta,open(f'{PK}/assets/fx_stop_snow8.json','w'),ensure_ascii=False,indent=1)
# крюк мальчика ice_k_skate_ne: кадр без найденного крюка берёт точку соседнего
m=json.load(open(f'{PK}/assets/match8.json')); k=m['ice_k_skate_ne.png']['kryuk']
for i,e in enumerate(k):
    if not e.get('est'):
        n=k[i-1] if k[i-1].get('est') else k[i+1]; k[i]=dict(n,k=i,iz_soseda=True); print('крюк кадра',i,'с соседнего')
json.dump(m,open(f'{PK}/assets/match8.json','w'),ensure_ascii=False,indent=1)
