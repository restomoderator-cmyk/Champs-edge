#!/usr/bin/env python3
"""Пробы стиля трейлера, круг 2: сборка кадров четырёх подходов (A, B, C, D) и аниматиков.
python3 skripty/kadry.py kadry            -> A|B|C|D/kadry1x, kadry1080 (3 кадра 16:9 + 1 вертикальный)
python3 skripty/kadry.py animatik <mp3>   -> A|B|C|D/Аниматик ... .mp4
Фоны A, B: ответы PixelLab (otv/). C: фон A + спрайты игры. D: собрано кодом из ассетов и экранов игры.
Руки с клюшкой: skripty/ruki.py (один герой на все кадры). Надписи: шрифт игры Press Start 2P, без сглаживания."""
import sys, os, math, random, subprocess, json
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ruki as R
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AS='/home/user/Champs-edge/season-app/assets/'
P=lambda *a: os.path.join(ROOT,*a)
INK=(24,20,37); NAVY=(38,43,68); SLATE=(58,68,102); STEEL=(90,105,136); MIST=(192,203,220); WH=(255,255,255)
CY=(44,232,245); TEAL=(23,167,184); TEALD=(11,95,107); YEL=(254,231,97); GOLD=(254,174,52); RED=(228,59,68); ICE=(223,233,245); ICE2=(192,203,220)
FC=ImageFont.truetype(P('shrift','press-start-2p-cyrillic-400-normal.ttf'),8)
FL=ImageFont.truetype(P('shrift','press-start-2p-latin-400-normal.ttf'),8)
def text(im,xy,t,col,size=8,center=True):
    """Шрифт игры, жёсткие точки. Кириллица и латиница лежат в разных файлах шрифта."""
    fc=FC if size==8 else ImageFont.truetype(FC.path,size); fl=FL if size==8 else ImageFont.truetype(FL.path,size)
    d=ImageDraw.Draw(im); d.fontmode='1'
    w=sum(size for _ in t); x,y=xy
    if center: x-=w//2
    for ch in t:
        d.text((x,y),ch,font=(fc if ord(ch)>127 else fl),fill=col); x+=size
def spr(name): return Image.open(AS+name+'.png').convert('RGBA')
def img(rel): return Image.open(P(rel)).convert('RGB')
def paste(im,s,xy): im.paste(s,xy,s)
# ---------- настройки подходов: всё в координатах основы 320 (для B делится на 2) ----------
CFG={
 'A':dict(s=1.0,ow=2,k1='otv/A_k1_1.png',k2='otv/A_k2_1.png',k3='otv/A_k3_2.png',k1v='otv/A_k1v_1.png',
          goal1=(160,63),goal1v=(160,292),tilt1=34,hs1=(0,0),hs3=(44,32),sign=(160,24),signcol=INK,door=(107,44,212,160),
          board=(160,9),crowd=(0,30,320,100)),
 'B':dict(s=0.5,ow=1,k1='otv/B_k1_1_03.png',k2='otv/B_k2_1_00.png',k3='otv/B_k3_2_03.png',k1v='otv/B_k1v_1.png',
          goal1=(158,70),goal1v=(160,288),tilt1=44,hs1=(0,12),hs3=(44,40),sign=(158,28),signcol=INK,door=(104,62,212,158),
          board=(162,28),crowd=(0,52,320,116)),
}
CFG['C']=dict(CFG['A']); CFG['D']=dict(s=1.0,ow=2,goal1=(160,48),goal1v=(160,78),tilt1=30,hs1=(0,0),hs3=(44,32),door=(108,44,212,156),board=(160,6),crowd=(0,24,320,88))
def base(ap,v=False):
    s=CFG[ap]['s']; return (round(320*s),round((480 if v else 180)*s))
def hands(ap,im,pose,shift=(0,0),v=False):
    c=CFG[ap]; w,h=im.size
    sh=(shift[0],shift[1]+(300 if v else 0))
    L=R.ruki(w,h,c['s'],c['ow'],pose,sh); im.paste(L,(0,0),L); return im
def sc(ap,x): return round(x*CFG[ap]['s'])
# ---------- сцена 1: двор ----------
def d_dvor(v=False):
    y=74 if v else 74+CFG['D']['tilt1']
    im=img('stil/c-rekord.png').crop((0,y,320,y+(480 if v else 180)))
    if v: im.paste(im.crop((40,376,128,448)),(110,376))   # убран спрайт героя из мини-игры: в кадре его руки
    return im
def dvor(ap,pose='vedet',v=False,shift=(0,0),puck_fly=None,netflash=False,snow_t=None,bg=None):
    c=CFG[ap]
    if bg is not None: im=bg.copy()
    elif ap=='D': im=d_dvor(v)
    else:
        im=img(c['k1v'] if v else c['k1']).copy()
        if not v:   # камера чуть вниз: фон сдвинут вверх, внизу продолжается лёд
            t=round(c['tilt1']*c['s']); n=Image.new('RGB',im.size,im.getpixel((4,im.height-2))); n.paste(im,(0,-t)); im=n
    if ap=='C':   # герои игры: Дед и приятель у борта
        paste(im,spr('ch_grandfather_point'),(10,(250 if v else 0)+36)); paste(im,spr('ch_kid_stand'),(270,(250 if v else 0)+30))
    g=c['goal1v'] if v else c['goal1']
    if netflash:
        d=ImageDraw.Draw(im); gx,gy=sc(ap,g[0]),sc(ap,g[1]); r=sc(ap,22)
        d.rectangle((gx-r,gy-r*2//3,gx+r,gy+r*2//3),fill=WH)
    if snow_t is not None:
        rnd=random.Random(5); d=ImageDraw.Draw(im); w,h=im.size; k=1 if c['s']==1 else 1
        for i in range(26 if not v else 60):
            x=rnd.randrange(w); y0=rnd.randrange(h); sp=rnd.choice((10,14,20))*c['s']
            y=int(y0+snow_t*sp)%h; d.rectangle((x,y,x+k-1+(i%3==0),y+k-1+(i%3==0)),fill=WH)
    if puck_fly is not None:   # шайба летит в ворота: (доля пути)
        a=(204,87+(300 if v else 0)+c['hs1'][1]); u=puck_fly; x=a[0]+(g[0]-a[0])*u; y=a[1]+(g[1]-a[1])*u-18*math.sin(math.pi*u)*0.3
        k=1.0-0.6*u; d=ImageDraw.Draw(im)
        d.ellipse((sc(ap,x-10*k)-c['ow'],sc(ap,y-4.5*k)-c['ow'],sc(ap,x+10*k)+c['ow'],sc(ap,y+4.5*k)+c['ow']),fill=INK)
    hands(ap,im,pose,(shift[0]+c['hs1'][0],shift[1]+c['hs1'][1]),v)
    return im
# ---------- сцена 2: коридор, дверь «ЛЁД» ----------
def mini_led(w,h):
    """Что видно за дверью: свет, трибуны, лёд (из ассетов игры)."""
    m=Image.new('RGB',(w,h),WH); d=ImageDraw.Draw(m)
    cr=spr('crowd_cheer'); 
    d.rectangle((0,0,w,h//5),fill=INK); m.paste(cr.crop((40,0,40+w,min(64,h//2))),(0,h//5),cr.crop((40,0,40+w,min(64,h//2))))
    y=h//5+min(64,h//2); d.rectangle((0,y,w,y+5),fill=WH); d.rectangle((0,y+6,w,y+7),fill=GOLD); d.rectangle((0,y+8,w,h),fill=ICE)
    d.rectangle((0,y+22,w,y+23),fill=RED)
    return m
def d_koridor():
    im=Image.new('RGB',(320,180),NAVY); d=ImageDraw.Draw(im)
    d.rectangle((0,0,320,13),fill=INK)                                   # потолок
    for x in (60,224): d.rectangle((x,10,x+36,13),fill=WH); d.rectangle((x-2,14,x+38,15),fill=STEEL)
    d.rectangle((0,104,320,150),fill=SLATE); d.rectangle((0,104,320,106),fill=STEEL)   # панель стены
    d.rectangle((0,150,320,180),fill=INK); d.rectangle((0,150,320,152),fill=(11,95,107))   # пол
    for x in range(8,320,22):                                            # жёлтая разметка, как в раздевалке
        if not 96<x<216: d.rectangle((x,164,x+10,166),fill=GOLD)
    d.rectangle((100,36,220,156),fill=INK)                               # рама двери
    d.rectangle((104,40,216,156),fill=STEEL)
    sg=spr('room_sign_ru'); paste(im,sg,(160-63,14))                     # табличка из игры «ВЫХОД НА ЛЁД»
    for i,x in enumerate(range(106,214,9)):                              # огни над дверью, как у выхода в раздевалке
        d.rectangle((x,38,x+3,41),fill=[CY,RED,GOLD,WH][i%4])
    return im
def leaf(w,h,right):
    L=Image.new('RGB',(w,h),SLATE); d=ImageDraw.Draw(L)
    d.rectangle((0,0,w-1,h-1),outline=INK,width=2); d.rectangle((8,10,w-9,h//2-6),fill=NAVY,outline=INK,width=2)
    d.rectangle((8,h//2+4,w-9,h-12),fill=NAVY,outline=INK,width=2)
    x=4 if right else w-8; d.rectangle((x,h//2-8,x+3,h//2+6),fill=MIST)
    return L
def koridor(ap,o=0.0,shift=(0,0),ded=True,bg=None):
    c=CFG[ap]; s=c['s']
    if bg is not None:
        im=bg.copy(); hands(ap,im,'idet',(shift[0]+34,shift[1]+26)); return im
    if ap=='D': im=d_koridor()
    else: im=img(c['k2']).copy()
    x0,y0,x1,y1=[round(q*s) for q in c['door']]; mid=(x0+x1)//2; hw=mid-x0
    if ap=='D':
        ll=leaf(hw,y1-y0,False); rl=leaf(x1-mid,y1-y0,True)
    else:
        ll=im.crop((x0,y0,mid,y1)); rl=im.crop((mid,y0,x1,y1))
    dd=round(o*hw*0.92)
    if dd>0 or ap=='D':
        m=mini_led(x1-x0,y1-y0) if s==1 else mini_led((x1-x0)*2,(y1-y0)*2).resize((x1-x0,y1-y0),Image.NEAREST)
        im.paste(m,(x0,y0))
        im.paste(ll.crop((dd,0,hw,y1-y0)),(x0,y0)); im.paste(rl.crop((0,0,(x1-mid)-dd,y1-y0)),(mid+dd,y0))
        d=ImageDraw.Draw(im)
        if dd==0: d.rectangle((mid-1,y0,mid,y1-1),fill=CY)
        else:      # свет на пол: жёсткая трапеция
            fw=min(dd,hw); d.polygon([(mid-fw,y1),(mid+fw,y1),(mid+fw+round(14*s),im.height),(mid-fw-round(14*s),im.height)],fill=(172,239,244))
    if ap!='D': text(im,(round(c['sign'][0]*s),round(c['sign'][1]*s)),'ЛЁД',c['signcol'])
    if ap in 'CD':
        paste(im,spr('ch_grandfather_point'),(44,84)); paste(im,spr('ch_cap_stand'),(270,84))
    hands(ap,im,'idet',(shift[0]+34,shift[1]+26))
    return im
# ---------- сцена 3: стадион ----------
def d_stadion(cheer=True,score='0:0'):
    im=Image.new('RGB',(320,180),ICE); d=ImageDraw.Draw(im)
    d.rectangle((0,0,320,24),fill=INK)
    for x in list(range(10,120,18))+list(range(206,316,18)): d.rectangle((x,8,x+5,12),fill=WH)
    cr=spr('crowd_cheer' if cheer else 'crowd_calm'); paste(im,cr,(0,24))
    d.rectangle((0,88,320,99),fill=WH); d.rectangle((0,88,320,89),fill=INK); d.rectangle((0,100,320,102),fill=GOLD); d.rectangle((0,103,320,104),fill=INK)
    sb=spr('sp_board')                                                   # реклама на борту из игры
    for x in (8,192): paste(im,sb,(x,90))
    d.rectangle((0,116,320,117),fill=RED)                                # линия ворот
    for cx in (66,254):                                                  # круги вбрасывания
        d.ellipse((cx-34,128,cx+34,148),outline=RED,width=2); d.rectangle((cx-3,137,cx+3,139),fill=RED)
    d.rectangle((0,160,320,162),fill=(25,115,184))                       # синяя линия
    gx,gy=160,104                                                        # ворота: рама, сетка
    d.rectangle((gx-20,gy-14,gx+20,gy+14),fill=INK); d.rectangle((gx-18,gy-12,gx+18,gy+13),fill=RED); d.rectangle((gx-15,gy-9,gx+15,gy+13),fill=WH)
    for x in range(gx-15,gx+16,4): d.line((x,gy-9,x,gy+13),fill=MIST)
    for y in range(gy-9,gy+14,4): d.line((gx-15,y,gx+15,y),fill=MIST)
    d.rectangle((124,2,196,22),fill=NAVY,outline=STEEL,width=2)          # табло
    return im
def stadion(ap,shift=(0,0),bounce=0,flash=(),score='0:0',cheer=True,bg=None):
    c=CFG[ap]; s=c['s']
    if bg is not None:
        im=bg.copy(); ImageDraw.Draw(im).rectangle((66,8,96,19),fill=INK)   # табло перерисовано кодом
    elif ap=='D': im=d_stadion(cheer)
    else:
        im=img(c['k3']).copy()
        if bounce:   # трибуны подпрыгивают на точку
            x0,y0,x1,y1=[round(q*s) for q in c['crowd']]; reg=im.crop((x0,y0,x1,y1)); im.paste(reg,(x0,y0-1))
    bx,by=round(c['board'][0]*s),round(c['board'][1]*s)
    if s==1: text(im,(bx,by+2),score,YEL)
    else: text(im,(bx,by-4),score,YEL)
    if ap in 'CD':
        paste(im,spr('ice_f_stand'),(22,106)); paste(im,spr('ice_d_stand'),(84,98))
    d=ImageDraw.Draw(im); x0,y0,x1,y1=[round(q*s) for q in c['crowd']]
    for (fx,fy) in flash:   # вспышки фотоаппаратов: жёсткие крестики
        x=x0+int(fx*(x1-x0)); y=y0+int(fy*(y1-y0)); k=1 if s<1 else 2
        d.rectangle((x-k*2,y,x+k*2+k-1,y+k-1),fill=WH); d.rectangle((x,y-k*2,x+k-1,y+k*2+k-1),fill=WH)
    hands(ap,im,'led',(shift[0]+c['hs3'][0],shift[1]+c['hs3'][1]))
    return im
def title(ap):
    w,h=base(ap); im=Image.new('RGB',(w,h),INK)
    if w==320:
        text(im,(160,58),'СЕЗОН',YEL,size=32); text(im,(160,112),'ТВОЯ СМЕНА СЛЕДУЮЩАЯ,',WH); text(im,(160,126),'ГОТОВ?',CY)
    else:
        text(im,(80,24),'СЕЗОН',YEL,size=16); text(im,(80,50),'ТВОЯ СМЕНА',WH); text(im,(80,60),'СЛЕДУЮЩАЯ,',WH); text(im,(80,72),'ГОТОВ?',CY)
    return im
def up(im,W,H): return im.resize((W,H),Image.NEAREST)
def kadry():
    for ap in 'ABCD':
        os.makedirs(P(ap,'kadry1x'),exist_ok=True); os.makedirs(P(ap,'kadry1080'),exist_ok=True)
        fr={'k1_dvor':dvor(ap,snow_t=0.0),'k2_koridor':koridor(ap,0.0),'k3_stadion':stadion(ap,flash=[(.2,.3),(.7,.6)]),'k1v_dvor_vert':dvor(ap,v=True,snow_t=0.0),
            'k2b_dver_otkryta':koridor(ap,0.8),'k1b_zamah':dvor(ap,'zamah',snow_t=0.3)}
        for n,im in fr.items():
            im.save(P(ap,'kadry1x',n+'.png'))
            if im.height>im.width: up(im,960,1440).save(P(ap,'kadry1080',n+'_960x1440.png'))
            else: up(im,1920,1080).save(P(ap,'kadry1080',n+'.png'))
        print(ap,'ok')
# ---------- аниматик ----------
FPS=24; BEAT=60/144; START=20.0
def animatik(mp3):
    for ap in (sys.argv[3] if len(sys.argv)>3 else 'ABCD'):
        out=P(ap,f'Аниматик, подход {ap} (18.12.2026).mp4'); W,H=1920,1080
        p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-',
           '-ss',str(START),'-i',mp3,'-shortest','-af','afade=t=in:d=0.05,afade=t=out:st=7.0:d=0.5',
           '-c:v','libx264','-crf','16','-preset','slow','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k',out],stdin=subprocess.PIPE)
        rnd=random.Random(3)
        PL={n:[Image.open(P('otv',f'B_anim_{n}_{i:02d}.png')).convert('RGB') for i in range(9)] for n in ('dver','stadion','dvor')} if ap=='B' and os.path.exists(P('otv','B_anim_dver_08.png')) else None
        def bob(k,a=2): return (0,round(a*math.sin(k*0.9)))
        def S_vedet(k,n,t):   # ведение: шайба у крюка, клюшка влево-вправо
            pose=R.mix(R.POSES['vedet'],R.POSES['vedet2'],0.5+0.5*math.sin(k*1.1)); return dvor(ap,pose,snow_t=t,shift=bob(k,1),bg=PL and PL['dvor'][k%8+1])
        def S_shot(k,n,t):    # замах, удар, шайба в ворота
            if k<3: return dvor(ap,R.mix(R.POSES['vedet'],R.POSES['zamah'],(k+1)/3),snow_t=t)
            if k==3: return dvor(ap,'udar',snow_t=t)
            u=min(1,(k-3)/3); hit=(k-3)>=3
            return dvor(ap,'provod',snow_t=t,puck_fly=None if hit else u,netflash=(k-3)==3,shift=(rnd.choice((-2,2)),rnd.choice((-1,1))) if 3<=(k-3)<=4 else (0,0))
        def S_kor(k,n,t): return koridor(ap,0.0,shift=(0,[0,-2,-3,-2,0,2,3,2][k%8]))
        def S_door(k,n,t): return koridor(ap,min(1,(k+1)/max(n-2,1))**1.5,shift=(0,[0,-2,-3,-2,0,2,3,2][k%8]),bg=PL and PL['dver'][min(8,round(k*8/max(n-1,1)))])
        def S_stad(k,n,t):
            fl=[(rnd.random(),rnd.random()) for _ in range(rnd.choice((0,1,2,3)))]
            return stadion(ap,shift=bob(k,1),bounce=(k//2)%2,flash=fl,cheer=(k//2)%2==0,bg=PL and PL['stadion'][k%8+1])
        def S_stad2(k,n,t):
            fl=[(rnd.random(),rnd.random()) for _ in range(3)]
            return stadion(ap,shift=bob(k,1),bounce=(k//2)%2,flash=fl,score='1:0' if k>=2 else '0:0',cheer=(k//2)%2==0,bg=PL and PL['stadion'][(k+4)%8+1])
        def S_title(k,n,t): return title(ap)
        shots=[(S_vedet,1),(S_kor,1),(S_vedet,1),(S_kor,1),(S_shot,2),(S_door,2),(S_stad,2.5),(S_vedet,.5),(S_kor,.5),(S_stad2,2),(S_title,3.5)]
        t0=0; white=Image.new('RGB',(W,H),WH); ANIM=2   # анимация «на двойках»: 12 рисунков в секунду
        for si,(fn,b) in enumerate(shots):
            f0=round(t0*FPS); f1=round((t0+b*BEAT)*FPS); n=(f1-f0+ANIM-1)//ANIM; cur=None
            for f in range(f1-f0):
                if f%ANIM==0: cur=up(fn(f//ANIM,n,(f0+f)/FPS),W,H)
                fr=cur
                if f==0 and si in (6,9,10): fr=Image.blend(cur,white,0.8)    # вспышка на главных склейках
                p.stdin.write(fr.tobytes())
            t0+=b*BEAT
        p.stdin.close(); p.wait(); print(ap,'сек',round(t0,2),out)
if __name__=='__main__':
    if sys.argv[1]=='kadry': kadry()
    else: animatik(sys.argv[2])
