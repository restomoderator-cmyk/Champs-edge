#!/usr/bin/env python3
"""Сквозной герой от первого лица: детские краги в цветах формы «Сезона», клюшка, шайба. Рисуется кодом, «кубиками»,
как руки у спрайтов игры. Хват: верхняя рука на конце рукоятки (ближе к себе), нижняя ниже по рукоятке,
крюк на льду, шайба у крюка. ruki(w,h,s,ow,pose,shift) -> RGBA слой. s: масштаб от основы 320x180, ow: контур в точках."""
from PIL import Image, ImageDraw, ImageFilter
import math
INK=(24,20,37); TEAL=(23,167,184); TEALD=(11,95,107); CY=(44,232,245); WH=(255,255,255); MIST=(192,203,220)
WOOD=(201,138,94); WOODD=(138,98,71); NAVY=(38,43,68); SLATE=(58,68,102); STEEL=(90,105,136)
POSES={
 # координаты в основе 320x180. T: центр верхней краги, L: центр нижней, heel: пятка крюка, toe: носок, puck: шайба
 'vedet':  dict(T=(100,146),L=(176,116),heel=(252,84), toe=(216,72), puck=(204,87)),
 'vedet2': dict(T=(94,147), L=(160,118),heel=(230,88), toe=(194,76), puck=(182,91)),
 'zamah':  dict(T=(140,152),L=(226,110),heel=(300,52), toe=(310,16), puck=(204,87)),
 'udar':   dict(T=(104,148),L=(176,118),heel=(244,88), toe=(208,76), puck=(196,91)),
 'provod': dict(T=(84,150), L=(134,104),heel=(170,46), toe=(138,32), puck=None),
 'led':    dict(T=(100,146),L=(176,120),heel=(252,92), toe=(214,86), puck=None),
 'idet':   dict(T=(108,148),L=(186,114),heel=(258,70), toe=(228,54), puck=None),
}
def lerp(a,b,t): return (a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t)
def mix(p,q,t):
    o={k:lerp(p[k],q[k],t) for k in ('T','L','heel','toe')}
    o['puck']=None if (p['puck'] is None or q['puck'] is None) else lerp(p['puck'],q['puck'],t); return o
def quad(p,q,w0,w1):
    dx,dy=q[0]-p[0],q[1]-p[1]; Ln=math.hypot(dx,dy) or 1; nx,ny=-dy/Ln,dx/Ln
    return [(p[0]+nx*w0/2,p[1]+ny*w0/2),(q[0]+nx*w1/2,q[1]+ny*w1/2),(q[0]-nx*w1/2,q[1]-ny*w1/2),(p[0]-nx*w0/2,p[1]-ny*w0/2)]
def box(x0,y0,x1,y1): return [(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
class Layer:
    def __init__(s,w,h,sc,ow): s.w,s.h,s.sc,s.ow=w,h,sc,ow; s.out=Image.new('RGBA',(w,h),(0,0,0,0))
    def part(s,shapes):
        """Одна часть: все фигуры одним силуэтом, вокруг тёмный контур толщиной ow."""
        fill=Image.new('RGBA',(s.w,s.h),(0,0,0,0)); d=ImageDraw.Draw(fill)
        for kind,pts,col in shapes:
            pts=[(round(x*s.sc),round(y*s.sc)) for x,y in pts]
            if kind=='poly': d.polygon(pts,fill=col+(255,))
            else: d.ellipse(pts[0]+pts[1],fill=col+(255,))
        a=fill.split()[3]
        if s.ow: s.out.paste(Image.new('RGBA',(s.w,s.h),INK+(255,)),(0,0),a.filter(ImageFilter.MaxFilter(2*s.ow+1)))
        s.out.paste(fill,(0,0),a)
def glove(L,c,w,h,arm_dx,thumb):
    """Крага-кубик, вид сверху на тыльную сторону: ряд пальцев дальше от себя, манжета и рукав к себе.
    arm_dx: куда уходит рукав внизу кадра; thumb: -1 палец слева, +1 справа."""
    cx,cy=c; x0,x1=cx-w/2,cx+w/2; y0,y1=cy-h/2,cy+h/2
    # рукав: от манжеты к нижнему краю
    sy=y1+9; L.part([('poly',[(x0+1,sy),(x1-1,sy),(x1+6+arm_dx,sy+70),(x0-6+arm_dx,sy+70)],CY),
                     ('poly',[(x0+1+arm_dx*0.12,sy+9),(x1-1+arm_dx*0.12,sy+9),(x1+arm_dx*0.2,sy+15),(x0+arm_dx*0.2,sy+15)],WH)])
    # манжета
    L.part([('poly',box(x0-2,y1-1,x1+2,y1+10),WH),('poly',box(x0-2,y1+6,x1+2,y1+10),MIST)])
    # большой палец
    tx=x0-7 if thumb<0 else x1-3
    L.part([('poly',box(tx,cy-4,tx+10,cy+11),TEAL),('poly',box(tx,cy+7,tx+10,cy+11),TEALD)])
    # кисть
    fh=round(h*0.40); fw=w/4
    sh=[('poly',box(x0,y0,x1,y1),TEAL),('poly',box(x0,y0,x1,y0+fh),CY),('poly',box(x0,y1-5,x1,y1),TEALD),
        ('poly',box(x0,y0+fh,x1,y0+fh+2),TEALD)]
    for i in (1,2,3): sh.append(('poly',box(x0+fw*i-1,y0,x0+fw*i+1,y0+fh),TEALD))
    q=round(w*0.14); sh+= [('poly',box(cx-q-2,y0+fh+5,cx+q+2,y1-8),WH),('poly',box(cx-q,y0+fh+7,cx+q,y1-10),TEALD)]   # квадрат, как на форме
    c=3   # срезанные углы: мягче, детская крага
    sh[0]=('poly',[(x0+c,y0),(x1-c,y0),(x1,y0+c),(x1,y1-c),(x1-c,y1),(x0+c,y1),(x0,y1-c),(x0,y0+c)],TEAL)
    sh[1]=('poly',[(x0+c,y0),(x1-c,y0),(x1,y0+c),(x1,y0+fh),(x0,y0+fh),(x0,y0+c)],CY)
    sh[2]=('poly',[(x0,y1-5),(x1,y1-5),(x1,y1-c),(x1-c,y1),(x0+c,y1),(x0,y1-c)],TEALD)
    L.part(sh)
def ruki(w=320,h=180,s=1.0,ow=2,pose='vedet',shift=(0,0)):
    p=POSES[pose] if isinstance(pose,str) else pose
    sx,sy=shift; M=lambda q:(q[0]+sx,q[1]+sy)
    T,Lo,heel,toe=M(p['T']),M(p['L']),M(p['heel']),M(p['toe'])
    Ly=Layer(w,h,s,ow)
    if p['puck'] is not None:
        px,py=M(p['puck']); Ly.part([('ell',[(px-12,py-6),(px+12,py+6)],INK),('ell',[(px-10,py-6),(px+9,py-1)],STEEL)])
    butt=lerp(Lo,T,1.5)
    # рукоятка: ломаная через обе руки, к себе толще
    Ly.part([('poly',quad(butt,T,12,12),WOOD),('poly',quad(T,Lo,12,10),WOOD),('poly',quad(Lo,heel,10,7),WOOD),
             ('poly',quad((Lo[0]+1,Lo[1]+3),(heel[0]+1,heel[1]+2),2,2),WOODD),('poly',quad(butt,lerp(butt,T,0.3),12,12),WH)])
    # крюк с лентой
    Ly.part([('poly',quad(heel,toe,12,10),NAVY),('poly',quad(lerp(heel,toe,.2),lerp(heel,toe,.4),12,11),STEEL),('poly',quad(lerp(heel,toe,.6),lerp(heel,toe,.8),11,10),STEEL)])
    glove(Ly,Lo,44,38,40,-1)
    glove(Ly,T,54,44,-30,+1)
    return Ly.out
if __name__=='__main__':
    import sys
    W=Image.new('RGB',(320*3+20,180*2+10),(200,212,226))
    for i,ps in enumerate(['vedet','zamah','udar','provod','idet']):
        im=ruki(pose=ps); W.paste(im,((i%3)*330,(i//3)*190),im)
    im=ruki(160,90,0.5,1).resize((320,180),0); W.paste(im,(660,190),im)
    W.resize((W.width*2,W.height*2),0).save(sys.argv[1] if len(sys.argv)>1 else 'ruki_test.png')
