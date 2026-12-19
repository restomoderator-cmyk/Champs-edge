#!/usr/bin/env python3
"""Сборка: кадры PixelLab -> файлы под замену (assets/), ленты анимаций, кадры 2x.
Запуск из рабочей папки: python3 скрипты/sborka.py . (рядом должны лежать ответы/ и frames/)
Кодом делается только: сетка 2x->1x, палитра формы игры, удаление мусора, окно 51x54, ленты."""
import sys,os,json,glob
from PIL import Image
sys.path.insert(0,os.path.dirname(__file__))
from kadr import quant,clean,BASE,EXTRA
OUT=sys.argv[1]; A=f'{OUT}/assets'; AN=f'{OUT}/assets/anim'; K2=f'{OUT}/kadry-2x'
for d in (A,AN,K2): os.makedirs(d,exist_ok=True)
CY=(0x2c,0xe8,0xf5); J=(0x17,0xa7,0xb8); HEL=((255,255,255),(0xc0,0xcb,0xdc))
def fixcyan(im):
    """анимация иногда осветляет свитер до цвета полосы шлема: бирюзу шлема оставить только на шлеме"""
    w,h=im.size; px=im.load(); bb=im.getbbox()
    if not bb: return im
    seen=set()
    for y in range(h):
        for x in range(w):
            if px[x,y][3] and px[x,y][:3]==CY and (x,y) not in seen:
                st=[(x,y)]; seen.add((x,y)); c=[]; touch=0
                while st:
                    a,b=st.pop(); c.append((a,b))
                    for u in (a-1,a,a+1):
                        for v in (b-1,b,b+1):
                            if 0<=u<w and 0<=v<h and px[u,v][3]:
                                if px[u,v][:3]==CY:
                                    if (u,v) not in seen: seen.add((u,v)); st.append((u,v))
                                elif px[u,v][:3] in HEL: touch+=1
                cy=sum(b for a,b in c)/len(c)
                if len(c)>45 or touch<3 or cy>bb[1]+16:
                    for a,b in c: px[a,b]=J+(255,)
    return im
def load(st,src,keep=False,mirror=False):
    im=Image.open(src).convert('RGBA')
    if im.width==128: im=im.resize((64,64),Image.NEAREST)
    im=quant(im,BASE+EXTRA.get(st,[]))
    if not keep: im=clean(im)
    if st in('f','d','b'): im=fixcyan(im)
    if mirror: im=im.transpose(Image.FLIP_LEFT_RIGHT)
    return im
def fit(im,W=51,H=54,x0=7,y0=7,dx=None,dy=0):
    """окно игры WxH из кадра 64x64. dx подбирается так, чтобы ничего не обрезать (ближе к 0)"""
    def clipped(d):
        c=im.crop((x0+d,y0+dy,x0+d+W,y0+dy+H)); return sum(1 for p in im.getdata() if p[3])-sum(1 for p in c.getdata() if p[3])
    if dx is None: dx=min(range(-7,8),key=lambda d:(clipped(d),abs(d)))
    return im.crop((x0+dx,y0+dy,x0+dx+W,y0+dy+H)),dx,clipped(dx)
LOG=[]
def asset(name,im,**kw):
    c,dx,cl=fit(im,**kw); c.save(f'{A}/{name}.png'); c.resize((c.width*2,c.height*2),Image.NEAREST).save(f'{K2}/{name}.png'); LOG.append((name,dx,cl)); return c
def strip(name,frames,meta):
    w,h=frames[0].size; s=Image.new('RGBA',(w*len(frames),h),(0,0,0,0))
    for i,f in enumerate(frames): s.paste(f,(i*w,0))
    s.save(f'{AN}/{name}.png'); META[name+'.png']=dict(frames=len(frames),w=w,h=h,**meta)
    z=s.resize((s.width*2,s.height*2),Image.NEAREST); z.save(f'{K2}/{name}.png')
    fr=[]
    for f in frames:
        b=Image.new('RGBA',(w*3,h*3),(223,233,245,255)); b.alpha_composite(f.resize((w*3,h*3),Image.NEAREST)); fr.append(b.convert('P',palette=Image.ADAPTIVE))
    fr[0].save(f'{K2}/{name}.gif',save_all=True,append_images=fr[1:],duration=meta.get('ms',90),loop=0,disposal=2)
META={}
R='ответы'
def seq(st,pat,idx,**kw): return [load(st,f'{R}/{pat}_{i:02d}.png',**kw) for i in idx]
def pick(kat,idx):
    return min((kat[i] for i in idx),key=lambda im:fit(im)[2])
# ---------- нападающий ----------
F=lambda n,**kw: load('box' if n=='box' else 'f',f'frames/f_{n}.png',**kw)
fkat=[load('f',f'frames/cmp/katanie/katanie_{i:02d}.png') for i in range(16)]
for n,im,kw in [('stand',F('stoyka'),dict(dx=0)),('pl',fkat[9],{}),('pr',fkat[6],{}),('shot',F('shot'),dict(dx=0)),('windup',F('zamah'),{}),('squat',F('squat'),{}),
  ('up',F('up'),{}),('five',F('five'),{}),('knee',F('knee'),{}),('ear',F('ear'),{}),('point',F('point'),{}),('jump',F('jump'),dict(dy=-1)),('lac',F('lac',keep=True),{}),
  ('spin',F('spin'),{}),('fake',F('fake'),{}),('box',F('box'),{}),('pass',F('pass'),{})]:
    asset('ice_f_'+n,im,**kw)
asset('ice_f_block',F('block'),W=64,x0=0,dx=0)
asset('ice_hero_pass',F('pass'))
# ---------- защитник ----------
D=lambda n,**kw: load('d',f'frames/d_{n}.png',**kw)
dkat=seq('d','d_kat',range(1,17))
for n,im,kw in [('stand',D('stoyka'),dict(dx=0)),('pl',pick(dkat,[8,9,0,1]),{}),('pr',pick(dkat,[5,6,12,13]),{}),('shot',D('shot'),dict(dx=0)),('windup',D('zamah'),{}),('squat',D('squat'),{}),('up',D('up'),{}),('five',D('five'),{}),('pass',D('pass'),{})]:
    asset('ice_d_'+n,im,**kw)
# ---------- Штанга ----------
B=lambda n,**kw: load('b',f'frames/b_{n}.png',**kw)
bkat=seq('b','b_kat',range(1,17))
for n,im,kw in [('stand',B('stoyka'),dict(dx=0)),('pl',pick(bkat,[8,9,0,1]),{}),('pr',pick(bkat,[5,6,12,13]),{}),('squat',B('squat'),{}),('pass',B('pass'),{}),('up',B('up'),{}),('five',B('five'),{})]:
    asset('ice_b_'+n,im,**kw)
# ---------- ленты анимаций 64x64 (точка опоры: кадр рисовать в x-7, y-7 от места кадра 51x54) ----------
AX=dict(ax=7,ay=7)
def both(name,fr,ms,note,left=None):
    strip(name+'_r',fr,dict(ms=ms,dir='right',note=note,**AX))
    if left is not None: strip(name+'_l',left,dict(ms=ms,dir='left',note=note+' Влево: отдельные кадры (не зеркало кадров вправо), хват левый.',ax=6,ay=7))
def cmp1(n,cnt): return [load('f',f'frames/cmp1/{n}/{n}_{i:02d}.png',mirror=True) for i in range(cnt)]
fst=lambda: F('stoyka')
both('ice_f_skate',fkat,70,'Катание, цикл.',cmp1('katanie',16))
both('ice_f_shot',[load('f',f'frames/cmp/brosok/brosok_{i:02d}.png') for i in range(6)],80,'Бросок: стойка, замах, удар, проводка.',cmp1('brosok',10))
both('ice_f_pass',[load('f',f'frames/cmp/pas/pas_{i:02d}.png') for i in range(4)],90,'Пас.',cmp1('pas',4))
both('ice_f_stop',[load('f',f'frames/cmp/stop/stop_{i:02d}.png') for i in range(5)],90,'Торможение. Крошка отдельно: fx_stop_snow.',cmp1('stop',5))
both('ice_f_joy',[load('f',f'frames/cmp/radost/radost_{i:02d}.png') for i in range(10)],90,'Радость: руки вверх и прыжок. Кадры 2-9 идут по кругу.',cmp1('radost',10))
for s,L,kat in (('d',D,dkat),('b',B,bkat)):
    st=L('stoyka')
    strip(f'ice_{s}_skate_r',kat,dict(ms=70,dir='right',note='Катание, цикл.',**AX))
    strip(f'ice_{s}_pass_r',[st]+seq(s,f'{s}_pas',[2,3,4]),dict(ms=90,dir='right',note='Пас.',**AX))
    strip(f'ice_{s}_stop_r',[kat[2]]+seq(s,f'{s}_stop',[2,3,4,6]),dict(ms=90,dir='right',note='Торможение.',**AX))
    strip(f'ice_{s}_joy_r',[st]+seq(s,f'{s}_radost_a',[2])+seq(s,f'{s}_radost',range(1,9)),dict(ms=90,dir='right',note='Радость. Кадры 2-9 идут по кругу.',**AX))
strip('ice_d_shot_r',[D('stoyka'),D('zamah')]+seq('d','d_i_udar',[5,7,10])+[D('brosok')],dict(ms=80,dir='right',note='Щелчок защитника: стойка, замах, удар, проводка.',**AX))
# финты и празднования героя (вправо; празднования игра сама отражает зеркально)
def an(name,fr,ms,note): strip(name,fr,dict(ms=ms,dir='right',note=note,**AX))
P=lambda pat,idx: seq('f',pat,idx)
an('ice_hero_spinorama',[fst()]+P('fa_spin1',[1,2,3])+[F('spin')]+P('fa_spin2',[1,2,3])+[fst()],80,'Спинорама: разворот вокруг себя.')
an('ice_hero_pump_fake',[fst()]+P('fa_fake1',[1,2,3])+[F('fake'),F('fake')]+P('fa_fake2',[1,2,3])+[fst()],80,'Ложный замах: замах, остановка клюшки, возврат.')
an('ice_hero_lacrosse',[fst()]+P('fa_lac1',[1,2,3])+[F('lac')]+P('fa_lac2',[1,2,3,4]),90,'Лакросс: шайба на крюк, крюк к плечу, выше плеча.')
an('ice_hero_cele_knee',[fst()]+P('fa_knee1',[2,3])+P('fa_knee',range(0,8)),90,'Празднование: проезд на колене с кулаком. Кадры 3-10 по кругу.')
an('ice_hero_cele_ear',[fst()]+P('fa_ear1',[2,3,4])+P('fa_ear',[1,2,4,6,7,8]),100,'Празднование: ладонь к уху.')
an('ice_hero_cele_point',[fst()]+P('fa_point1',[2,3])+P('fa_point',range(0,8)),100,'Празднование: показывает на партнёра.')
an('ice_hero_cele_jump',[fst()]+P('fa_tuck1',[2,3,4])+P('fa_tuck2',[1,2,3,4]),90,'Празднование: прыжок, ноги поджаты, приземление с руками вверх.')
an('ice_hero_cele_glass',P('fa_back',range(0,8)),100,'Празднование: у стекла спиной к зрителю, руки вверх. Цикл.')
an('ice_hero_five',[fst()]+P('fa_five1',[1,2,3,4]),90,'Пятюня скамейке: рука назад (влево).')
json.dump(META,open(f'{AN}/anim.json','w'),ensure_ascii=False,indent=1)
for n,dx,cl in LOG: print(f'{n}\tdx={dx}\tобрезано точек={cl}')
# ---------- вратарь: вид спереди, холст 62x52 (как goalie_cool.png в коде игры) ----------
GP=BASE+[(0x8b,0x9b,0xb4),(0x3a,0x44,0x66),(0x5a,0x69,0x88),(0xe4,0x3b,0x44),(0xfe,0xe7,0x61)]
def gload(src,keep=False):
    im=Image.open(src).convert('RGBA').resize((64,64),Image.NEAREST); im=quant(im,GP); return im if keep else clean(im)
def gfit(im):
    bb=im.getbbox(); y0=max(0,min(12,bb[3]-52)); c=im.crop((1,y0,63,y0+52)); return c
HEAT={'cool':((0x3b,0x55,0xb8),(0x1b,0x2a,0x6b),(0xf4,0xf4,0xf4),(0x2c,0xe8,0xf5)),'warm':((0xb8,0x6f,0x50),(0x73,0x3e,0x39),(0xfe,0xae,0x34),(0xfe,0xe7,0x61)),'hot':((0x9e,0x28,0x35),(0x5a,0x14,0x22),(0xf6,0x75,0x7a),(0xe4,0x3b,0x44))}
def heat(im,k):
    """цвета головы: свитер и маска, как в запасном рисунке вратаря из кода (синий, рыжий, красный)"""
    j,d,m,s=HEAT[k]; im=im.copy(); px=im.load(); w,h=im.size
    top=min((y for y in range(h) for x in range(w) if px[x,y][3] and px[x,y][:3]==J),default=h)
    for y in range(h):
        for x in range(w):
            p=px[x,y]
            if not p[3]: continue
            c=p[:3]
            if c==J: px[x,y]=j+(255,)
            elif c==(0x0b,0x5f,0x6b): px[x,y]=d+(255,)
            elif c==CY: px[x,y]=s+(255,)
            elif c==(255,255,255) and y<top+1 and k!='cool': px[x,y]=m+(255,)
    return im
GPOSE={'':'gA_00','glove':'gA_01','pad':'gA_02','butterfly':'gA_03','joy':'gB_00','lost':'gB_01','shuffle':'gB_02'}
for pose,src in GPOSE.items():
    g=gfit(gload(f'{R}/{src}.png',keep=(pose=='glove')))
    for k in HEAT:
        n=f'goalie_{k}'+('_'+pose if pose else ''); heat(g,k).save(f'{A}/{n}.png'); heat(g,k).resize((124,104),Image.NEAREST).save(f'{K2}/{n}.png')
    n='goalie_base'+('_'+pose if pose else ''); g.save(f'{A}/{n}.png'); g.resize((124,104),Image.NEAREST).save(f'{K2}/{n}.png')
for n,src in (('ice_goalie_own','gB_03'),('goalie_ch_rookie','gC_00'),('goalie_ch_hothead','gC_01'),('goalie_ch_wall','gC_02'),('goalie_ch_agitator','gC_03')):
    g=gfit(gload(f'{R}/{src}.png')); g.save(f'{A}/{n}.png'); g.resize((124,104),Image.NEAREST).save(f'{K2}/{n}.png')
# ---------- шайба 10x6 ----------
p=Image.open(f'{R}/puck.png').convert('RGBA'); p=p.crop(p.getbbox()); p.save(f'{A}/puck_big.png'); p.resize((p.width*4,p.height*4),Image.NEAREST).save(f'{K2}/puck_big_x4.png')
# 10x6 слишком мало для генератора: силуэт берём с рисунка PixelLab (сжатие), цвета раскладываем кодом, как у шайбы из кода игры
m=p.resize((10,6),Image.BOX); q=Image.new('RGBA',(10,6),(0,0,0,0)); mp=m.load(); qp=q.load()
on=lambda x,y: 0<=x<10 and 0<=y<6 and mp[x,y][3]>100
for y in range(6):
    for x in range(10):
        if not on(x,y): continue
        edge=not(on(x-1,y) and on(x+1,y) and on(x,y-1) and on(x,y+1))
        qp[x,y]=((0x18,0x14,0x25) if edge else (0x5a,0x69,0x88) if y==1 and 2<=x<=4 else (0x3a,0x44,0x66) if y<=2 else (0x26,0x2b,0x44))+(255,)
q.save(f'{A}/puck.png'); q.resize((80,48),Image.NEAREST).save(f'{K2}/puck_x8.png')
# снежная крошка торможения: 6 кадров 40x24 (эффект vfx из сравнения), лента
s=Image.open(f'{R}/sneg__sezon-napad-sneg.png').convert('RGBA'); fr=[s.crop((x,y,x+40,y+24)) for y in (0,24) for x in (0,40,80)]
strip('fx_stop_snow_r',fr,dict(ms=90,dir='right',note='Снежная крошка торможения вправо: класть левым верхним углом в (x кадра 64x64 + 40, y кадра + 40), начиная со 2-го кадра ice_*_stop_r. Влево: fx_stop_snow_l.',ax=0,ay=0))
strip('fx_stop_snow_l',[f.transpose(Image.FLIP_LEFT_RIGHT) for f in fr],dict(ms=90,dir='left',note='Зеркало fx_stop_snow_r: класть в (x кадра 64x64 - 16, y кадра + 40).',ax=0,ay=0))
json.dump(META,open(f'{AN}/anim.json','w'),ensure_ascii=False,indent=1)
