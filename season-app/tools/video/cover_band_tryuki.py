import sys,os
sys.dont_write_bytecode=True
from PIL import Image, ImageDraw
import cover as C
from kadry import text, twidth, hx, INK, CREAM, WHITE, W
ZC=(C.SX0+C.SX1)//2; MAXW=C.SX1-C.SX0
SIZES=(176,160,144,128,112,96,88,80,72,64)
def line(t,col,s,h):
    w=int(twidth('ps',s,t))+24; L=Image.new('RGBA',(w,s+24),(0,0,0,0)); d=ImageDraw.Draw(L); d.fontmode='1'
    text(d,'ps',s,w//2,4,t,col,'c',((0,0,0),8))
    return L.resize((w,h),Image.NEAREST)
TAGY=256
BANDB=760
def band(c,top=340,bot=744,gap=26):
    I=C.cover(c).convert('RGBA'); d=ImageDraw.Draw(I); d.fontmode='1'
    tagw=twidth('ps',32,c['tag'])+56+48; x=C.SX0
    d.rectangle([0,190,W,BANDB],fill=hx('#e43b44')); d.rectangle([0,BANDB,W,BANDB+12],fill=hx('#7a1f27'))
    T=TAGY; d.rectangle([x,T,x+tagw,T+64],fill=INK); d.rectangle([x+24,T+16,x+55,T+47],fill=hx('#f7d51d')); text(d,'ps',32,x+80,T+17,c['tag'],CREAM)
    s1=next(s for s in SIZES if twidth('ps',s,c['l1'])<=MAXW+16); s2=next(s for s in SIZES if twidth('ps',s,c['l2'])<=MAXW+16)
    avail=bot-top-gap; h1=int(avail*0.42); h2=avail-h1
    a=line(c['l1'],WHITE,s1,h1); b=line(c['l2'],hx('#f7d51d'),s2,h2)
    I.alpha_composite(a,(ZC-a.width//2,top)); I.alpha_composite(b,(ZC-b.width//2,top+h1+gap))
    print(c['l1'],s1,a.size,c['l2'],s2,b.size); return I.convert('RGB')
if __name__=='__main__':
    cfg={'ru':dict(C.COVERS['ru'],l1='2 ШАГА',l2='УВЕРЕННОСТИ'),'en':dict(C.COVERS['en'],l1='2 STEPS TO',l2='CONFIDENCE')}
    out=[]
    for lang,c in cfg.items():
        I=band(c); out.append(I)
        I.save('../cover-tryuk-uverennost-%s.jpg'%lang,quality=92); I.save('../cover-tryuk-uverennost-%s-small.jpg'%lang,quality=82)
    S=Image.new('RGB',(1100,980));S.paste(out[0].resize((540,960)),(0,10));S.paste(out[1].resize((540,960)),(560,10));S.save('../covers-band.png')
