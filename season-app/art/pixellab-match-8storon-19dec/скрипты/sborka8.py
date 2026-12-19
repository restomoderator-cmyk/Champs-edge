#!/usr/bin/env python3
"""Сборка «матч в 8 сторон» (19.12.2026). Запуск из рабочей папки: python3 scr/sborka8.py <папка итога> <season-app/assets>
Кодом делается только: сетка 2x->1x, палитра формы игры, удаление мусора, выбор кадров, ленты, поиск крюка,
производные наборы (hero, b, d из f; цвета вратарей). Рисунок: PixelLab (папка otv/)."""
import sys,os,json
sys.path.insert(0,os.path.dirname(__file__))
from PIL import Image
from lib import quant as quant9, half
from core import fixcyan
import kryuk
OUT=sys.argv[1]; GAME=sys.argv[2]
A=f'{OUT}/assets'; K2=f'{OUT}/kadry-2x'
for d in (A,K2): os.makedirs(d,exist_ok=True)
DIRS=['n','ne','e','se','s','sw','w','nw']
NEW=['n','ne','se','s','sw','nw']
DARK={(0x18,0x14,0x25),(0x26,0x2b,0x44)}
CY=(0x2c,0xe8,0xf5); J=(0x17,0xa7,0xb8); DJ=(0x0b,0x5f,0x6b); WH=(255,255,255); GR=(0xc0,0xcb,0xdc); SK={(0xe8,0xb7,0x96),(0xc9,0x8a,0x5e)}
def comps(im,ok):
    w,h=im.size; px=im.load(); seen=set(); out=[]
    for y in range(h):
        for x in range(w):
            if (x,y) in seen or not ok(px[x,y]): continue
            st=[(x,y)]; seen.add((x,y)); c=[]
            while st:
                a,b=st.pop(); c.append((a,b))
                for u in (a-1,a,a+1):
                    for v in (b-1,b,b+1):
                        if 0<=u<w and 0<=v<h and (u,v) not in seen and ok(px[u,v]): seen.add((u,v)); st.append((u,v))
            out.append(c)
    return sorted(out,key=len,reverse=True)
def keepmain(im):
    """оставить главную фигуру и отдельные тёмные куски клюшки от 10 точек; остальное (шлейф, снег, искры) убрать"""
    cs=comps(im,lambda p:p[3]>0); px=im.load()
    for c in cs[1:]:
        if len(c)>=10 and all(px[a,b][:3] in DARK for a,b in c): continue
        for a,b in c: px[a,b]=(0,0,0,0)
    return im
def quantp(im,pal):
    im=im.convert('RGBA'); px=im.load(); cache={}
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=px[x,y]
            if a<128: px[x,y]=(0,0,0,0); continue
            k=(r,g,b)
            if k not in cache: cache[k]=min(pal,key=lambda c:(c[0]-r)**2*2+(c[1]-g)**2*4+(c[2]-b)**2*3)
            px[x,y]=cache[k]+(255,)
    return im
LIGHT=(WH,GR,CY)
def stripe(im):
    """полоса шлема наполовину цвета свитера (как в кадрах игры вправо и влево: её игра красит под клуб). Для Штанги и героя
    находим эти точки: цвет свитера, зажатый между белым верхом шлема и шлемом или лицом"""
    px=im.load(); w,h=im.size
    def c(x,y): return px[x,y][:3] if 0<=y<h and px[x,y][3] else None
    for x in range(w):
        y=0
        while y<h:
            if c(x,y) in (J,DJ):
                y0=y
                while y<h and c(x,y) in (J,DJ): y+=1
                if y-y0<=4 and c(x,y0-1) in LIGHT and (c(x,y) in LIGHT or c(x,y) in SK):
                    for v in range(y0,y): px[x,v]=CY+(255,)
            else: y+=1
    for _ in range(2):   # края полосы у обводки
        for y in range(1,h):
            for x in range(1,w-1):
                if c(x,y) in (J,DJ) and (c(x-1,y)==CY or c(x+1,y)==CY) and (c(x,y-1) in DARK or c(x,y-1) in LIGHT) and (c(x-1,y) in DARK or c(x+1,y) in DARK or c(x-1,y) in LIGHT or c(x+1,y) in LIGHT): px[x,y]=CY+(255,)
    return im
def sparks(im):
    """искры и снег у льда (бросок, торможение): светлые пятна ниже пояса, которые не касаются формы и не лезвия коньков"""
    px=im.load(); hl=helmet(im)
    for c in comps(im,lambda p:p[3]>0 and p[:3] in LIGHT):
        if c[0] in hl: continue
        touch=any(px[u,v][3] and px[u,v][:3] in (J,DJ) for a,b in c for u,v in ((a-1,b),(a+1,b),(a,b-1),(a,b+1)) if 0<=u<64 and 0<=v<64)
        xs=[a for a,b in c]; blade=min(b for a,b in c)>=58 and max(xs)-min(xs)<=12 and any(px[a,b-1][3] and px[a,b-1][:3] in DARK for a,b in c)
        if not touch and not blade:
            for a,b in c: px[a,b]=(0,0,0,0)
    return im
def P(src,sp=False):
    im=Image.open(src).convert('RGBA')
    if im.width==128: im=half(im)
    im=fixcyan(keepmain(quant9(im)))
    if sp: im=keepmain(sparks(im))
    hl=helmet(im); px=im.load()   # бирюза полосы бывает только на шлеме: остальное это след анимации
    for c in comps(im,lambda p:p[3]>0 and p[:3]==CY):
        if c[0] not in hl:
            for a,b in c: px[a,b]=(0,0,0,0)
    for c in comps(im,lambda p:p[3]>0 and p[:3] in (J,DJ)):   # цвет формы у самого льда: след анимации
        if min(b for a,b in c)>=57:
            for a,b in c: px[a,b]=(0,0,0,0)
    return keepmain(im)
def S(name,idx): return [P(f'otv/{name}_{i:02d}.png','udar' in name or 'stop' in name) for i in idx]
def cut(fn,n=None,w=64):
    im=Image.open(f'{GAME}/{fn}.png').convert('RGBA'); n=n or im.width//w
    return [im.crop((i*w,0,i*w+w,im.height)) for i in range(n)]
# ---------- производные наборы ----------
def helmet(im):
    cs=comps(im,lambda p:p[3]>0 and p[:3] in (WH,GR,CY))
    if not cs: return set()
    h=set(cs[0]); x0=min(a for a,b in h); x1=max(a for a,b in h); y0=min(b for a,b in h); y1=max(b for a,b in h)
    for c in cs[1:]:   # куски того же шлема, разделённые обводкой
        if len(c)>=3 and all(x0-1<=a<=x1+1 and y0-6<=b<=y1+6 for a,b in c): h|=set(c)
    return h
def variant(im,who):
    """hero: каштановая чёлка Малого под шлемом. b (Штанга): красная полоса шлема, жёлтые волосы. d: без изменений."""
    if who in ('f','d'): return im
    st=stripe(im.copy()); h=helmet(st); im=st if who=='b' else im.copy(); px=im.load()
    if not h: return im
    hair=(0x4c,0x34,0x26) if who=='hero' else (0xfe,0xe7,0x61)
    if who=='b':
        for (x,y) in h:
            if px[x,y][:3]==CY: px[x,y]=(0xe4,0x3b,0x44,255)
    for (x,y) in list(h):
        for dy in (1,2):
            if y+dy<im.height and px[x,y+dy][3] and px[x,y+dy][:3] in SK and (dy==1 or px[x,y+1][:3] in DARK): px[x,y+dy]=hair+(255,)
    return im
def shot(z,u):
    """бросок из двух заходов PixelLab: стойка, полузамах, замах, два кадра удара, проводка. Из трёх средних кадров удара
    берутся два самых чистых: без белого шлейфа и без слипшейся тёмной массы"""
    def cnt(f,cols=None): return sum(1 for p in f.getdata() if p[3] and (cols is None or p[:3] in cols))
    b=cnt(z[0]); bw=cnt(z[0],(WH,))
    sc=sorted((abs(cnt(u[i])-b)+3*max(0,cnt(u[i],(WH,))-bw),i) for i in (1,2,3))
    a,c=sorted((sc[0][1],sc[1][1]))
    return [z[0],z[2],z[4],u[a],u[c],u[4]]
META={}
def hook(frames):
    st=Image.new('RGBA',(64*len(frames),64),(0,0,0,0))
    for i,f in enumerate(frames): st.paste(f,(i*64,0))
    out=[]
    for k in range(len(frames)):
        try: a=kryuk.analyze(st,k)
        except Exception as e: a={'ok':False,'why':'клюшка не видна'}
        if not a['ok']: out.append({'k':k,'est':False}); continue
        up=not a['ice']
        out.append({'k':k,'est':True,'kryuk':a['hook'],'konec':a['tip'],'shayba':[a['hook'][0],(a['top']-3) if up else (a['bot']-2)],'na_ldu':a['ice']})
    return out
def helmcx(f):
    bb=f.getbbox(); px=f.load(); xs=[x for y in range(bb[1],bb[1]+8) for x in range(64) if px[x,y][3] and px[x,y][:3] in (WH,GR,CY)]
    return round((min(xs)+max(xs)+1)/2) if xs else 32
OP={}
def strip(name,frames,ms,d,note,who,hk=True,gif=True):
    w,h=frames[0].size; s=Image.new('RGBA',(w*len(frames),h),(0,0,0,0))
    for i,f in enumerate(frames): s.paste(f,(i*w,0))
    s.save(f'{A}/{name}.png'); s.resize((s.width*2,s.height*2),Image.NEAREST).save(f'{K2}/{name}.png')
    bb=[f.getbbox() for f in frames]
    m=dict(frames=len(frames),w=w,h=h,ms=ms,dir=d,who=who,note=note,opora=OP.get((who,d),[32,61]),rost=bb[0][3]-bb[0][1])
    if d=='e': m.update(ax=7,ay=7)
    if d=='w': m.update(ax=6,ay=7)
    if hk: m['kryuk']=hook(frames)
    META[name+'.png']=m
    if gif:
        fr=[]
        for f in frames:
            b=Image.new('RGBA',(w*3,h*3),(223,233,245,255)); b.alpha_composite(f.resize((w*3,h*3),Image.NEAREST)); fr.append(b.convert('P',palette=Image.ADAPTIVE))
        fr[0].save(f'{K2}/{name}.gif',save_all=True,append_images=fr[1:],duration=ms,loop=0,disposal=2)
NOTE={'skate':'Катание, цикл.','shot':'Бросок: стойка, замах, удар, проводка.','pass':'Пас.','stop':'Торможение (снег отдельно: fx_stop_snow).','joy':'Радость: руки вверх. Кадры 2-9 идут по кругу.'}
MS={'skate':70,'shot':80,'pass':90,'stop':90,'joy':90}
# ---------- нападающий: 6 новых сторон из PixelLab, e и w из игры ----------
F={}
for d in NEW:
    kat='f_ne_kat2' if d=='ne' else f'f_{d}_kat'
    ra,rl=('f_sw_rad_a2','f_sw_rad2') if d=='sw' else (f'f_{d}_rad_a',f'f_{d}_rad')
    z=S(f'f_{d}_zam',range(5)); u=S(f'f_{d}_udar',range(5)); p=S(f'f_{d}_pas',range(5)); st=S(f'f_{d}_stop',range(9)); a=S(ra,range(5)); r=S(rl,range(9))
    F[d]={'skate':S(kat,range(16)),'shot':shot(z,u),'pass':[p[0],p[1],p[4],p[4]] if d=='sw' else [p[0],p[1],p[2],p[4]],'stop':[st[1],st[3],st[4],st[6],st[8]],'joy':[a[0],a[2]]+r[1:9]}
F['e']={'skate':cut('ice_f_skate_r'),'shot':cut('ice_f_shot_r'),'pass':cut('ice_f_pass_r'),'stop':cut('ice_f_stop_r'),'joy':cut('ice_f_joy_r')}
F['w']={'skate':cut('ice_f_skate_l'),'shot':cut('ice_f_shot_l'),'pass':cut('ice_f_pass_l'),'stop':cut('ice_f_stop_l'),'joy':cut('ice_f_joy_l')}
OWN={'d':{'skate':'ice_d_skate_r','shot':'ice_d_shot_r','pass':'ice_d_pass_r','stop':'ice_d_stop_r','joy':'ice_d_joy_r'},'b':{'skate':'ice_b_skate_r','pass':'ice_b_pass_r','stop':'ice_b_stop_r','joy':'ice_b_joy_r'}}
for who in ('f','hero','d','b'):
    for d in DIRS:
        OP[(who,d)]=[helmcx(F[d]['skate'][0]),61]
        for mv in ('skate','shot','pass','stop','joy'):
            own=d=='e' and OWN.get(who,{}).get(mv)
            fr=cut(own) if own else [variant(f,who) for f in F[d][mv]]
            src='кадры игры (ночной пакет)' if d in 'ew' and (who=='f' or own) else ('кадры нападающего игры, детали головы кодом' if d in 'ew' else ('PixelLab' if who=='f' else 'кадры нападающего PixelLab'+('' if who=='d' else ', детали головы кодом')))
            strip(f'ice_{who}_{mv}_{d}',fr,MS[mv],d,NOTE[mv]+' Источник: '+src+'.',who)
        strip(f'ice_{who}_stand_{d}',[cut(OWN[who]['skate'])[0] if d=='e' and who in OWN else variant(F[d]['skate'][0],who)],0,d,'Стойка (первый кадр катания).',who,gif=False)
# ---------- мальчик (путь Деда) ----------
for d in DIRS:
    z=S(f'k_{d}_zam',range(5)); u=S(f'k_{d}_udar',range(5)); p=S(f'k_{d}_pas',range(5)); sk=S(f'k_{d}_kat',range(16))
    OP[('k',d)]=[helmcx(sk[0]),61]
    strip(f'ice_k_skate_{d}',sk,70,d,NOTE['skate'],'k'); strip(f'ice_k_shot_{d}',shot(z,u),80,d,NOTE['shot'],'k'); strip(f'ice_k_pass_{d}',[p[0],p[1],p[2],p[4]],90,d,NOTE['pass'],'k')
    strip(f'ice_k_stand_{d}',[sk[0]],0,d,'Стойка.','k',gif=False)
# ---------- вратарь ----------
BASE=[(0x18,0x14,0x25),(0x26,0x2b,0x44),J,DJ,CY,WH,GR,(0xe8,0xb7,0x96),(0xc9,0x8a,0x5e)]
GP=BASE+[(0x8b,0x9b,0xb4),(0x3a,0x44,0x66),(0x5a,0x69,0x88)]
HEAT={'cool':((0x3b,0x55,0xb8),(0x1b,0x2a,0x6b),(0xf4,0xf4,0xf4),(0x2c,0xe8,0xf5)),'warm':((0xb8,0x6f,0x50),(0x73,0x3e,0x39),(0xfe,0xae,0x34),(0xfe,0xe7,0x61)),'hot':((0x9e,0x28,0x35),(0x5a,0x14,0x22),(0xf6,0x75,0x7a),(0xe4,0x3b,0x44))}
def heat(im,k):
    j,dd,m,s=HEAT[k]; im=im.copy(); px=im.load(); w,h=im.size
    top=min((y for y in range(h) for x in range(w) if px[x,y][3] and px[x,y][:3]==J),default=h)
    for y in range(h):
        for x in range(w):
            p=px[x,y]
            if not p[3]: continue
            c=p[:3]
            if c==J: px[x,y]=j+(255,)
            elif c==DJ: px[x,y]=dd+(255,)
            elif c==CY: px[x,y]=s+(255,)
            elif c==WH and y<top+1 and k!='cool': px[x,y]=m+(255,)
    return im
def G(src):
    im=Image.open(src).convert('RGBA')
    if im.width==128: im=half(im)
    im=keepmain(quantp(im,GP)); bb=im.getbbox(); c=Image.new('RGBA',(64,64),(0,0,0,0)); c.paste(im,(0,61-bb[3])); return c
for d in DIRS:
    sx='2' if d=='sw' else ''; sh=[G(f'otv/g_{d}_shag{sx}_{i:02d}.png') for i in range(5)]; vy=[G(f'otv/g_{d}_vyhod{sx}_{i:02d}.png') for i in range(5)]
    OP[('g',d)]=[helmcx(sh[0]),61]
    for k in ('base','cool','warm','hot'):
        fx=(lambda f:f) if k=='base' else (lambda f,k=k:heat(f,k))
        strip(f'goalie_{k}_stand_{d}',[fx(sh[0])],0,d,'Вратарь, стойка.','g',hk=False,gif=False)
        strip(f'goalie_{k}_move_{d}',[fx(f) for f in sh[1:5]],110,d,'Вратарь, перемещение в воротах (шаг вбок), цикл.','g',hk=False,gif=(k=='base'))
        strip(f'goalie_{k}_out_{d}',[fx(f) for f in vy[1:5]],110,d,'Вратарь, выход из ворот (накат вперёд), цикл.','g',hk=False,gif=(k=='base'))
json.dump(META,open(f'{A}/match8.json','w'),ensure_ascii=False,indent=1)
print(len(META),'лент')
