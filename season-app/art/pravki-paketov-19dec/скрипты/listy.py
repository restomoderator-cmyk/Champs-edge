#!/usr/bin/env python3
"""Листы «было / стало» по правкам пакетов 19.12 днём. Итог: season-app/art/pravki-paketov-19dec/."""
import os, glob
from PIL import Image, ImageDraw, ImageFont
ART='/home/user/Champs-edge/season-app/art/'; G='/home/user/Champs-edge/season-app/assets/'; OUT=ART+'pravki-paketov-19dec/'; os.makedirs(OUT,exist_ok=True)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15); FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20)
BG=(38,43,68); CELL=(58,68,102)
def ld(pkg,name,old=False):
    a=ART+pkg+'/assets/'; f=a+'было-19dec/'+name if old else a+name
    if old and not os.path.exists(f): return None
    return Image.open(f).convert('RGBA')
def on(im,sc):
    b=Image.new('RGBA',im.size,CELL+(255,)); b.alpha_composite(im); return b.convert('RGB').resize((im.width*sc,im.height*sc),Image.NEAREST)
def sheet(path,title,items,W=2300):
    """items: (подпись, было|None, стало, масштаб)"""
    blocks=[]
    for cap,o,n,sc in items:
        ims=[('было',o),('стало',n)] if o is not None else [('стало (нового до этого не было)',n)]
        w=max(i.width*sc for _,i in ims)+90; h=26+sum(i.height*sc+6 for _,i in ims)
        b=Image.new('RGB',(w,h),BG); d=ImageDraw.Draw(b); d.text((4,3),cap,font=F,fill=(255,255,255)); y=26
        for lab,i in ims:
            d.text((4,y+2),lab.split(' ')[0],font=F,fill=(254,231,97) if lab.startswith('стало') else (192,203,220)); b.paste(on(i,sc),(86,y)); y+=i.height*sc+6
        blocks.append(b)
    rows=[]; cur=[]; cw=0
    for b in blocks:
        if cur and cw+b.width+14>W: rows.append(cur); cur=[]; cw=0
        cur.append(b); cw+=b.width+14
    if cur: rows.append(cur)
    H=50+sum(max(b.height for b in r)+14 for r in rows); Wd=max(W,max(b.width for b in blocks)+20)
    s=Image.new('RGB',(Wd,H),BG); d=ImageDraw.Draw(s); d.text((10,10),title,font=FB,fill=(255,255,255)); y=50
    for r in rows:
        x=10
        for b in r: s.paste(b,(x,y)); x+=b.width+14
        y+=max(b.height for b in r)+14
    s.save(path); print(path,s.size)
def cut(im,box): return im.crop(box) if im is not None else None
D='(19.12.2026 12-00)'
# ---------- матч ----------
P='pixellab-match-8storon-19dec'; it=[]
for n,c in (('ice_f_shot_sw','Бросок sw: крюк остаётся справа (левый хват)'),('ice_f_shot_ne','Бросок ne: крюк слева, фигура не разворачивается'),('ice_f_shot_n','Бросок n: без разворота боком'),('ice_f_pass_sw','Пас sw'),('ice_f_pass_ne','Пас ne'),
            ('ice_hero_shot_ne','Герой, бросок ne'),('ice_b_pass_ne','Штанга, пас ne'),('ice_f_stop_s','Торможение s: снег генератора убран'),('ice_f_stop_nw','Торможение nw'),('ice_f_stop_sw','Торможение sw'),('ice_f_stop_ne','Торможение ne'),
            ('ice_k_shot_ne','Мальчик, бросок ne'),('ice_k_shot_nw','Мальчик, бросок nw'),('ice_k_shot_w','Мальчик, бросок w'),('ice_k_shot_sw','Мальчик, бросок sw'),('ice_k_pass_sw','Мальчик, пас sw'),('ice_k_pass_ne','Мальчик, пас ne')):
    it.append((c+' ('+n+')',ld(P,n+'.png',True),ld(P,n+'.png'),2))
it.append(('Катание n: шлем не светлеет (ice_f_skate_n)',ld(P,'ice_f_skate_n.png',True),ld(P,'ice_f_skate_n.png'),2))
it.append(('Мальчик, катание ne: крюк в кадре 2 (ice_k_skate_ne, кадры 0-5)',cut(ld(P,'ice_k_skate_ne.png',True),(0,0,384,64)),cut(ld(P,'ice_k_skate_ne.png'),(0,0,384,64)),2))
for d_ in ('s','n','ne','sw'): it.append(('Снег торможения, сторона '+d_+' (fx_stop_snow_'+d_+')',None,ld(P,'fx_stop_snow_%s.png'%d_),3))
sheet(OUT+'Правки пакетов 1, матч 8 сторон, было и стало %s.png'%D,'Матч в 8 сторон: правки 19.12 днём',it)
# ---------- 3 на 3 ----------
P='pixellab-3na3-8storon-19dec'; it=[]
def cells(name,old,rc):
    im=ld(P,name,old)
    if im is None: return None
    o=Image.new('RGBA',(96*len(rc),80),(0,0,0,0))
    for i,(r,c) in enumerate(rc): o.paste(im.crop((c*96,r*80,c*96+96,r*80+80)),(i*96,0))
    return o
def pr(cap,name,rc,sc=2): it.append((cap,cells(name,True,rc),cells(name,False,rc),sc))
for b in ('big0','big1','big2'): pr('Старшие ребята, %s: лица взрослее (стойка s, se, e, w, sw; бег, замах, бросок)'%b,'r3_%s_8dir.png'%b,[(0,0),(1,0),(2,0),(6,0),(7,0),(0,2),(0,9),(1,10),(7,11)],3)
pr('Валенок, sw: поворот в три четверти (стойка, бег, замах, бросок, пас, падение)','r3_val_me_8dir.png',[(7,c) for c in (0,1,3,9,10,11,12,13,14,15)])
pr('Сосед 2 (next1), sw','r3_next1_8dir.png',[(7,c) for c in (0,1,3,9,10,11,12,13,14,15)])
pr('Бросок и пас ne по взгляду: Штанга, Пушка, сосед 1, старший 1, дворник 2','r3_sht_me_8dir.png',[(3,10),(3,11)]); 
for n in ('push_me','next0','big0','jan1'): pr(n+', ne: бросок, пас','r3_%s_8dir.png'%n,[(3,10),(3,11)])
for n in ('sht_me','rik_me','next2'): pr(n+', sw: бросок, пас','r3_%s_8dir.png'%n,[(7,10),(7,11)])
pr('Падение: первые три кадра из стойки, без разворота (Рикошет, стороны e и n)','r3_rik_me_8dir.png',[(2,c) for c in (0,12,13,14,15)]+[(4,c) for c in (0,12,13,14,15)])
pr('Обрезанные клюшки: сосед 1 sw замах, ne бросок','r3_next0_8dir.png',[(7,9),(3,10)]); pr('сосед 2 ne бросок','r3_next1_8dir.png',[(3,10)]); pr('старший 1 n бросок','r3_big0_8dir.png',[(4,10)]); pr('дворники 2 и 3 sw замах','r3_jan1_8dir.png',[(7,9)]); pr('','r3_jan2_8dir.png',[(7,9)])
pr('Красные: шапка Штанги со спины','r3_sht_riv_8dir.png',[(3,0),(4,0),(5,0)],3); pr('Красные: косы Юлы со спины','r3_yula_riv_8dir.png',[(3,0),(4,0),(5,0)],3)
it.append(('Пушка, огорчение: глаза обычные',ld(P,'r3_push_me_sad.png',True),ld(P,'r3_push_me_sad.png'),4))
for b in ('big0','big1','big2'): it.append(('Прежние 19 поз лицом, '+b,ld(P,'r3_%s_strip.png'%b,True),ld(P,'r3_%s_strip.png'%b),2))
sheet(OUT+'Правки пакетов 2, 3 на 3 в 8 сторон, было и стало %s.png'%D,'3 на 3 в 8 сторон: правки 19.12 днём',it,W=2700)
# ---------- раздевалки ----------
P='pixellab-razdevalki-19dec'; it=[]
for n,c,box in (('room_med_warm.png','«Медведица»: ножка печки вне заплатки главного экрана, ступени света без зелени',(0,100,320,360)),('room_stal_warm.png','«Сталевары»: лавка углом слева, стойка клюшек её не закрывает',(0,140,320,300)),
                ('room_ded_warm.png','Детская: рисунки ниже 64 рядов (справа под календарём), полочка под доской',(0,0,320,200)),('room_up_cold.png','«Звезда Столицы», холодный свет: золото возвращено',(0,0,320,300)),
                ('bg_away2.png','Вторая чужая: решётка и часы на месте окна',(0,40,320,260)),('room_farewell.png','«Прощание»: полный контур, цветы мельче',(0,0,80,64))):
    it.append((c+' ('+n+')',cut(ld(P,n,True),box),cut(ld(P,n),box),5 if 'farewell' in n else 2))
sheet(OUT+'Правки пакетов 3, раздевалки, было и стало %s.png'%D,'Раздевалки: правки 19.12 днём',it,W=2100)
# ---------- арены ----------
P='pixellab-areny-19dec'; it=[]
for n,c in (('ar_medved_crowd_calm.png','«Медведица»: зрители как у художницы, без ног'),('ar_medved_crowd_cheer.png','«Медведица», радуются'),('ar_shkola_crowd_calm.png','Школьный каток'),('ar_shkola_crowd_cheer.png','Школьный каток, радуются'),
            ('ar_gosti_b_crowd_calm.png','Чужая арена Б: флаги читаются'),('ar_gosti_b_k3_crowd_calm.png','Чужая арена Б, тёмный набор 3'),('ar_gosti_b_k1_crowd_cheer.png','Чужая арена Б, набор 1, радуются'),('po_over.png','Слой плей-офф: чужие точки убраны, древки целые')):
    it.append((c+' ('+n+')',ld(P,n,True),ld(P,n),3))
it.append(('Образец размера: трибуны художницы (crowd_calm.png)',None,Image.open(G+'crowd_calm.png').convert('RGBA'),3))
def lay(im): return im.crop((0,0,8,700)).transpose(Image.ROTATE_90) if im is not None else None
it.append(('Борт «Медведицы» (положен набок, первые 700 точек): кромка снаружи, ржавчина без одинакового повтора',lay(ld(P,'ar_medved_board_side.png',True)),lay(ld(P,'ar_medved_board_side.png')),3))
for i in (1,2,3): it.append(('Шарф %d (9x6)'%i,ld(P,'grow_scarf_%d.png'%i,True),ld(P,'grow_scarf_%d.png'%i),12))
it.append(('Конфетти: 8 бумажек 4x4, лист 32x32',ld(P,'fest_confetti.png',True),ld(P,'fest_confetti.png'),8))
sheet(OUT+'Правки пакетов 4, арены, было и стало %s.png'%D,'Арены: правки 19.12 днём',it,W=2100)
# ---------- жители ----------
P='pixellab-dvor-zhiteli-melochi-19dec'; it=[]
def rowf(names,old):
    ims=[ld(P,n,old) for n in names]
    if any(i is None for i in ims): return None
    H=max(i.height for i in ims); o=Image.new('RGBA',(sum(i.width+3 for i in ims),H),(0,0,0,0)); x=0
    for i in ims: o.paste(i,(x,H-i.height)); x+=i.width+3
    return o
def rr(cap,names,sc=5): it.append((cap,rowf(names,True),rowf(names,False),sc))
rr('Сосед в тапках: явно мужчина',['yd_neighbor_bag_a.png','yd_neighbor_bag_b.png','yd_neighbor_a.png','yd_neighbor_c.png'])
rr('Дворник: кадры b и c совпадают с a, кроме ног, руки и рта',['yd_janitor_b.png','yd_janitor_c.png']); rr('Дед Мороз: то же',['yd_moroz_b.png','yd_moroz_c.png'])
rr('Шнурки',['it_laces.png'],6); rr('Термос с паром',['stk_thermos.png'],6); rr('Шарики: три нитки',['yd_balloons.png'],5); rr('Наклейка «Малышня сильнее»: глаза обычные',['stk_r3_big.png'],6)
rr('Болельщики аэрохоккея: уже (22-31 точка)',['air_fan_%s_%s.png'%(n,f) for n in ('pushka','rikoshet','shtanga','valenok','yula') for f in 'ab'],4)
fr=Image.new('RGBA',(4*32,30),(0,0,0,0))
for i,k in enumerate(('own','next','big','jan')): fr.paste(Image.open(ART+P+'/kadry-2x/stk30_r3_%s.png'%k).convert('RGBA').resize((30,30),Image.NEAREST),(i*32,0))
it.append(('Наклейки «3 на 3» в рамке игры (белый квадрат 30x30)',None,fr,5))
sheet(OUT+'Правки пакетов 5, жители и мелочи, было и стало %s.png'%D,'Жители, гости и мелочи: правки 19.12 днём',it,W=2100)
# ---------- квиз ----------
P='pixellab-kviz-mesta-ded-19dec'; it=[]
hs=sorted(os.path.basename(f) for f in glob.glob(ART+P+'/assets/ch_grandfather_host*.png'))
rr_=lambda cap,names,sc=4: it.append((cap,rowf(names,True),rowf(names,False),sc))
rr_('Дед-ведущий: шов на 48-й строке убран; «подсказка» (4-й): рука гладит бороду',hs)
for n,c,box in (('bg_poster.png','bg_poster: под ногами снег',(0,240,320,480)),('bg_service.png','bg_service: снег как у художницы',(0,240,320,480)),('bg_stands.png','bg_stands: кресла задних рядов крупнее',(0,60,320,260))):
    it.append((c,cut(ld(P,n,True),box),cut(ld(P,n),box),2))
for v in 'co': it.append(('kid, грустное (fc_kid_sad_%s): без складок на лбу'%v,Image.open(G+'fc_kid_sad_%s.png'%v).convert('RGBA'),ld(P,'fc_kid_sad_%s.png'%v),6))
it.append(('Мальчик, радость (ice_k_up): лицо светлое',ld(P,'ice_k_up.png',True),ld(P,'ice_k_up.png'),5))
sheet(OUT+'Правки пакетов 6, квиз и места, было и стало %s.png'%D,'Квиз, места сцен, мальчик: правки 19.12 днём',it,W=2100)
# ---------- финты ----------
P='pixellab-finty-19dec'; it=[('Лакросс влево: герой остаётся в приседе (ice_hero_lacrosse_l)',ld(P,'ice_hero_lacrosse_l.png',True),ld(P,'ice_hero_lacrosse_l.png'),3),('Образец роста: лакросс вправо (ice_hero_lacrosse)',None,ld(P,'ice_hero_lacrosse.png'),3),
    ('Защитник для планшета спинорамы (ice_d_spin_def), только картинка',None,ld(P,'ice_d_spin_def.png'),3)]
sheet(OUT+'Правки пакетов 7, финты, было и стало %s.png'%D,'Финты: правки 19.12 днём',it,W=1900)
