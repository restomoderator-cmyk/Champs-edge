#!/usr/bin/env python3
"""Эффекты: лист кадров PixelLab -> горизонтальная лента assets/fx_<имя>.png (палитра игры, прозрачность без полутонов),
описание в assets/fx.json, gif x4 для просмотра в эффекты/."""
import sys,os,json; sys.path.insert(0,os.path.dirname(__file__))
from lib import *
OUT='assets/'
SET={ # имя в игре: (ответ PixelLab, точка опоры, фон просмотра, что это)
 'fx_goal':('fx_goal_p','центр кадра = центр ворот','ice'),
 'fx_goal_top':('fx_goal_top_p','центр кадра = точка, куда вошла шайба','ice'),
 'fx_post':('fx_post_p','центр кадра = место удара о штангу','ice'),
 'fx_board':('fx_board_p','верх кадра по центру = место удара о борт (борт сверху; для других бортов повернуть)','ice'),
 'fx_snow':('fx_snow','левый нижний угол = конёк; летит вправо (влево: отразить)','ice'),
 'fx_trail':('fx_trail','верх кадра по центру = шайба; хвост вниз (повернуть по направлению полёта)','ice'),
 'fx_trail_top':('fx_trail_top','верх кадра по центру = шайба; хвост вниз','ice'),
 'fx_camera':('fx_camera','центр кадра = вспышка на трибуне','dark'),
 'fx_confetti':('fx_confetti','низ кадра по центру = хлопушка','dark'),
 'fx_confetti_rain':('fx_confetti_rain_p','плитка 64x64, повторять по экрану','dark'),
 'fx_firework':('fx_firework_p','низ кадра по центру = запуск','dark'),
}
BG={'ice':(223,233,245),'dark':(24,20,37)}; META={}
for name,(src,anchor,bg) in SET.items():
    fr,m=frames(src); fr=[snap(f) for f in fr]; w,h=fr[0].size
    strip=Image.new('RGBA',(w*len(fr),h),(0,0,0,0))
    for i,f in enumerate(fr): strip.paste(f,(i*w,0))
    strip.save(OUT+name+'.png')
    lr=json.load(open(f'ответы/{src}.json'))['jobs'][0]['last_response']
    META[name]={'w':w,'h':h,'frames':len(fr),'fps':lr.get('fps',12),'loop':bool(lr.get('loop')),'anchor':anchor}
    g=[]
    for f in fr:
        b=Image.new('RGB',(w,h),BG[bg]); b.paste(f,(0,0),f); g.append(b.resize((w*4,h*4),0))
    g[0].save(f'эффекты/{name} x4.gif',save_all=True,append_images=g[1:],duration=int(1000/META[name]['fps']),loop=0)
    print(name,META[name])
json.dump(META,open(OUT+'fx.json','w'),ensure_ascii=False,indent=1)
