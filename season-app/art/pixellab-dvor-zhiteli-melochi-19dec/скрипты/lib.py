"""Общее для сборки: палитра игры (Endesga 32 + тени), привязка цветов, порог прозрачности, 9-срез."""
from PIL import Image
import json,glob
E32="be4a2f d77643 ead4aa e4a672 b86f50 733e39 3e2731 a22633 e43b44 f77622 feae34 fee761 63c74d 3e8948 265c42 193c3e 124e89 0099db 2ce8f5 ffffff c0cbdc 8b9bb4 5a6988 3a4466 262b44 181425 ff0044 68386c b55088 f6757a e8b796 c28569 dfe9f5 0e0c18 9e2835".split()
PAL=[tuple(int(h[i:i+2],16) for i in (0,2,4)) for h in E32]
def hx(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))
def near(c,pal=PAL):
    return min(pal,key=lambda p:(p[0]-c[0])**2*3+(p[1]-c[1])**2*4+(p[2]-c[2])**2*2)
def snap(im,pal=PAL,thr=128):
    """Каждая точка: цвет из палитры, прозрачность 0 или 255."""
    im=im.convert('RGBA'); px=im.load(); cache={}
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=px[x,y]
            if a<thr: px[x,y]=(0,0,0,0); continue
            k=(r,g,b)
            if k not in cache: cache[k]=near(k,pal)
            px[x,y]=cache[k]+(255,)
    return im
def bbox(im): return im.split()[3].point(lambda v:255 if v>=128 else 0).getbbox()
def var(name,i): return Image.open(sorted(glob.glob(f'ответы/{name}_[0-9][0-9].png'))[i]).convert('RGBA')
def remap(im,m):
    """Замена цветов по словарю {hex: hex}."""
    m={hx(a):hx(b) for a,b in m.items()}; im=im.copy(); px=im.load()
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=px[x,y]
            if a and (r,g,b) in m: px[x,y]=m[(r,g,b)]+(a,)
    return im
def mode(vals):
    d={}
    for v in vals: d[v]=d.get(v,0)+1
    return max(d,key=d.get)
def nine(im,c,m=8,cb=None):
    """9-срез из рисунка PixelLab: углы c (или (слева,сверху,справа,снизу)) берём как есть, края: самый частый цвет вдоль края
    (строка/столбец из средней части), середина: самый частый цвет. Итог: (l+m+r) x (t+m+b)."""
    im=im.crop(bbox(im)); W,H=im.size; l,t,r,b=(c,c,c,c) if isinstance(c,int) else c; px=im.load()
    out=Image.new('RGBA',(l+m+r,t+m+b),(0,0,0,0)); o=out.load()
    for y in range(H):
        for x in range(W):
            ox=x if x<l else (l+m+(x-(W-r)) if x>=W-r else None); oy=y if y<t else (t+m+(y-(H-b)) if y>=H-b else None)
            if ox is not None and oy is not None: o[ox,oy]=px[x,y]
    x0,x1=l+(W-l-r)//4,W-r-(W-l-r)//4; y0,y1=t+(H-t-b)//4,H-b-(H-t-b)//4
    for y in list(range(t))+list(range(H-b,H)):
        col=mode([px[x,y] for x in range(x0,x1)]); oy=y if y<t else t+m+(y-(H-b))
        for x in range(l,l+m): o[x,oy]=col
    for x in list(range(l))+list(range(W-r,W)):
        col=mode([px[x,y] for y in range(y0,y1)]); ox=x if x<l else l+m+(x-(W-r))
        for y in range(t,t+m): o[ox,y]=col
    mid=mode([px[x,y] for x in range(x0,x1) for y in range(y0,y1)])
    for x in range(l,l+m):
        for y in range(t,t+m): o[x,y]=mid
    return out
def stretch(n9,c,w,h):
    """Растянуть 9-срез до w x h (проверка, как сделает игра)."""
    l,t,r,b=(c,c,c,c) if isinstance(c,int) else c; W,H=n9.size; out=Image.new('RGBA',(w,h),(0,0,0,0))
    xs=[(0,l,0,l),(l,W-r,l,w-r),(W-r,W,w-r,w)]; ys=[(0,t,0,t),(t,H-b,t,h-b),(H-b,H,h-b,h)]
    for sx0,sx1,dx0,dx1 in xs:
        for sy0,sy1,dy0,dy1 in ys:
            if dx1>dx0 and dy1>dy0: out.paste(n9.crop((sx0,sy0,sx1,sy1)).resize((dx1-dx0,dy1-dy0),0),(dx0,dy0))
    return out
def frames(name):
    j=glob.glob(f'ответы/{name}__*.json')[0]; m=json.load(open(j)); im=Image.open(j[:-5]+'.png').convert('RGBA')
    fr=m['frames']; fr=list(fr.values()) if isinstance(fr,dict) else fr
    return [im.crop((f['frame']['x'],f['frame']['y'],f['frame']['x']+f['frame']['w'],f['frame']['y']+f['frame']['h'])) for f in fr],m
def lum(c): return 0.3*c[0]+0.59*c[1]+0.11*c[2]
def ramp(im,cols,thr=128):
    """Перекраска по яркости в ряд цветов палитры (от тёмного к светлому): сохраняет светотень рисунка, когда привязка к ближайшему цвету её съедает.
    Границы ступеней: равные доли по числу точек."""
    im=im.convert('RGBA'); px=im.load(); ls=sorted(lum(px[x,y]) for y in range(im.height) for x in range(im.width) if px[x,y][3]>=thr)
    n=len(cols); cuts=[ls[min(len(ls)-1,len(ls)*i//n)] for i in range(1,n)]; cols=[hx(c) for c in cols]
    for y in range(im.height):
        for x in range(im.width):
            p=px[x,y]
            if p[3]<thr: px[x,y]=(0,0,0,0); continue
            l=lum(p); i=sum(1 for c in cuts if l>=c); px[x,y]=cols[min(i,n-1)]+(255,)
    return im
def lmap(im,steps,thr=128):
    """Перекраска по порогам яркости: steps=[(порог, цвет), ..., (999, цвет)] от тёмного к светлому. Для золота и сургуча:
    ближайший цвет палитры уводит насыщенный жёлтый PixelLab в оранжевый, пороги сохраняют рисунок."""
    im=im.convert('RGBA'); px=im.load(); steps=[(t,hx(c)) for t,c in steps]
    for y in range(im.height):
        for x in range(im.width):
            p=px[x,y]
            if p[3]<thr: px[x,y]=(0,0,0,0); continue
            l=lum(p); px[x,y]=next(c for t,c in steps if l<t)+(255,)
    return im
GOLD=[(150,'#f77622'),(200,'#feae34'),(225,'#fee761'),(999,'#ffffff')]
