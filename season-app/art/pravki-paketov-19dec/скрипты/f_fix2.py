#!/usr/bin/env python3
"""Финты: защитник для планшета спинорамы лентой (только картинка, в код не встроено). 9 кадров 64x64, лицом к зрителю."""
import json
from PIL import Image
from m_lib import *
R='/home/user/pw/ответы/finty/'; OUT='/home/user/pw/finty_out/'
sk=Image.open(PK+'/assets/ice_d_skate_s.png').convert('RGBA'); fr=[sk.crop((i*64,0,i*64+64,64)) for i in (0,4,8,12)]
for i in range(4):
    f=P(R+'def_key_%02d.png'%i); bb=f.getbbox(); c=Image.new('RGBA',(64,64),(0,0,0,0)); c.paste(f,(0,61-bb[3])); fr.append(c)
fr.append(fr[6])
s=Image.new('RGBA',(64*9,64),(0,0,0,0))
for i,f in enumerate(fr): s.paste(f,(i*64,0))
s.save(OUT+'ice_d_spin_def.png')
json.dump({"lenta":"ice_d_spin_def.png","w":64,"h":64,"frames":9,"opora":[32,61],"kadry":{"0-3":"катит на зрителя (цикл, из ice_d_skate_s кадры 0, 4, 8, 12)","4":"выпад клюшкой","5":"промахнулся, теряет равновесие","6":"оглядывается","7":"развернулся спиной, смотрит вслед","8":"оглядывается (как 6)"},
 "gde":"планшет финтов, спинорама (fx4-next.js, dkPaint, ветка spin): вместо poseFig защитника. u<0.3 кадры 0-3 по кругу, 0.36..0.45 кадр 4, 0.45..0.6 кадр 5, дальше 6, 7, 8. Цвета формы бирюзовые ключевые: красить как остальных (artFrame). В код не встроено."},open(OUT+'ice_d_spin_def.json','w'),ensure_ascii=False,indent=1)
