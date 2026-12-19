#!/usr/bin/env python3
"""Кнопки, рамки, плашки, бумага письма: выбранный вариант PixelLab -> 9-срез (углы как нарисованы, края и середина выровнены кодом),
состояния «нажата» и «неактивна» получены кодом из обычной (сдвиг и палитра), чтобы углы совпадали точка в точку."""
import sys,os,json; sys.path.insert(0,os.path.dirname(__file__))
from lib import *
from PIL import ImageDraw
OUT='assets/'; R={}; META={}
def put(name,im,c): im.save(OUT+name+'.png'); R[name]=(im,c); l,t,r,b=(c,c,c,c) if isinstance(c,int) else c; META[name]={'w':im.width,'h':im.height,'slice':[t,r,b,l]}
def down(im,sh,swap=None):
    """Нажатая: рисунок без нижней тени, сдвинут вниз на высоту тени; верхний блик и нижняя тень меняются местами."""
    W,H=im.size; body=im.crop((0,0,W,H-sh)); 
    if swap: body=remap(body,swap)
    o=Image.new('RGBA',(W,H),(0,0,0,0)); o.paste(body,(0,sh)); return o
# золотая кнопка
b=nine(snap(var('ui_btn1',0)),(8,8,8,10),8); put('ui_btn',b,(8,8,8,10))
put('ui_btn_down',down(b,3,{'#fee761':'#b86f50','#b86f50':'#fee761','#ead4aa':'#feae34'}),(8,8,8,10))
put('ui_btn_off',remap(b,{'#feae34':'#3a4466','#fee761':'#5a6988','#b86f50':'#262b44','#ead4aa':'#8b9bb4'}),(8,8,8,10))
# вторая кнопка (тёмная с белой рамкой)
b2=nine(snap(var('ui_btn2',1)),10,8); put('ui_btn2',b2,10)
put('ui_btn2_down',remap(b2,{'#ffffff':'#fee761','#262b44':'#181425'}),10)
put('ui_btn2_off',remap(b2,{'#ffffff':'#5a6988','#c0cbdc':'#5a6988','#dfe9f5':'#5a6988'}),10)
# панель меню и горячая панель
p=nine(snap(var('ui_panel',0)),10,8); put('ui_panel',p,10)
put('ui_panel_hot',remap(p,{'#5a6988':'#fee761','#3a4466':'#feae34','#8b9bb4':'#fee761','#c0cbdc':'#fee761','#dfe9f5':'#fee761','#ffffff':'#fee761'}),10)
# плашка реплики (белая и жёлтая)
d=nine(snap(var('ui_dialog',0)),(6,6,6,8),8); put('ui_dialog',d,(6,6,6,8))
put('ui_dialog_yellow',remap(d,{'#ffffff':'#fee761','#dfe9f5':'#fee761','#c0cbdc':'#feae34'}),(6,6,6,8))
# ячейка инвентаря и квадратная кнопка/строка выбора
s=nine(snap(var('ui_slot',0)),10,12); put('ui_slot',s,10)
put('ui_slot_on',remap(s,{'#5a6988':'#feae34','#8b9bb4':'#fee761','#3a4466':'#b86f50','#c0cbdc':'#ffffff'}),10)
c=nine(snap(var('ui_chip',0)),(6,6,6,8),8); put('ui_chip',c,(6,6,6,8))
put('ui_chip_on',remap(c,{'#5a6988':'#feae34','#8b9bb4':'#fee761','#c0cbdc':'#fee761'}),(6,6,6,8))
put('ui_chip_off',remap(c,{'#5a6988':'#3a4466','#8b9bb4':'#3a4466','#c0cbdc':'#5a6988','#262b44':'#181425'}),(6,6,6,8))
# ярлык
tg=snap(var('ui_tag',0)); bb=bbox(tg); tg=tg.crop((bb[0],bb[1],bb[2]-10,bb[3]))   # без выреза справа: при растяжении он ломается
tg.paste(tg.crop((0,0,1,tg.height)).transpose(Image.FLIP_LEFT_RIGHT),(tg.width-1,0))
t=nine(tg,(4,4,4,5),6); put('ui_tag',t,(4,4,4,5))
put('ui_tag_red',remap(t,{'#fee761':'#e43b44','#feae34':'#a22633'}),(4,4,4,5))
put('ui_tag_mute',remap(t,{'#fee761':'#3a4466','#feae34':'#262b44'}),(4,4,4,5))
put('ui_tag_cyan',remap(t,{'#fee761':'#2ce8f5','#feae34':'#0099db'}),(4,4,4,5))
# бумага письма: 9-срез и целый лист
PAPER=[hx(x) for x in ('#ead4aa','#e4a672','#e8b796','#c28569','#b86f50','#733e39','#181425','#0e0c18')]
pp=nine(snap(var('ui_paper',0),PAPER),14,8); put('ui_paper',pp,14)
json.dump(META,open(OUT+'ui.json','w'),ensure_ascii=False,indent=1)
# лист: срез x6 и растянутый пример x2
names=list(R); k=5; s=Image.new('RGB',(1500,120*((len(names)+3)//4)+10),(24,20,37)); dr=ImageDraw.Draw(s)
for i,n in enumerate(names):
    im,c=R[n]; x,y=(i%4)*375,(i//4)*120; dr.text((x+4,y+2),f'{n} {im.size}',fill=(255,255,255))
    z=im.resize((im.width*3,im.height*3),0); s.paste(z,(x+4,y+16),z)
    e=stretch(im,c,110,40); z=e.resize((220,80),0); s.paste(z,(x+140,y+20),z)
s.save('/tmp/claude-0/-home-user/90686580-8605-58de-a469-08ac08035045/scratchpad/ui/ramki.png'); print(s.size,len(names))
