from PIL import Image, ImageDraw, ImageFont
import sys
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f=ImageFont.truetype(F,13); fb=ImageFont.truetype(FB,14); ft=ImageFont.truetype(FB,19)
W=200; top=(0,250,780,1500)   # вырез: площадка без шапки
cells=[]
RES={'old':{'A':'ГОЛ сквозь защитника, предупреждения нет','B':'БЛОК, хотя линия его не задевает','C':'БЛОК от защитника сзади'},
     'new':{'A':'красная линия и крест, БЛОК','B':'линия чистая, ГОЛ','C':'линия чистая, ГОЛ'}}
NAME={'A':'А. Защитник на линии','B':'Б. Защитник правее линии','C':'В. Защитник сзади-сбоку'}
def cell(v,view,sc):
    im=Image.open('shots-%s/%s_%s.png'%(v,view,sc)).convert('RGB'); im=im.crop(top); h=int(im.height*W/im.width); return im.resize((W,h),Image.LANCZOS)
h0=cell('old','top','A').height
cw=W+12; ch=h0+72; X0=14; Y0=44
MH=150
sheet=Image.new('RGB',(X0*2+cw*6+24, Y0+ch*2+6+MH+16),(16,16,22)); d=ImageDraw.Draw(sheet)
d.text((X0,12),'Блок при чистой линии: было и стало (27.12.2026). Герой и палец те же, меняется только место защитника',font=ft,fill=(255,255,255))
for r,(view,vn) in enumerate((('top','сверху'),('dive','нырок'))):
    x=X0
    for v,ttl,col in (('old','БЫЛО',(228,90,90)),('new','СТАЛО',(120,210,120))):
        for sc in 'ABC':
            im=cell(v,view,sc); Y=Y0+r*ch; sheet.paste(im,(x,Y)); y=Y+im.height+4
            d.text((x,y),ttl+', '+vn,font=fb,fill=col); d.text((x,y+17),NAME[sc],font=f,fill=(255,231,97))
            t=RES[v][sc]; words=t.split(' '); line=''; yy=y+33
            for w in words:
                if d.textlength(line+' '+w,font=f)>W: d.text((x,yy),line,font=f,fill=(220,220,220)); yy+=15; line=w
                else: line=(line+' '+w).strip()
            d.text((x,yy),line,font=f,fill=(220,220,220))
            x+=cw
        x+=24
yb=Y0+ch*2+10
d.text((X0,yb),'Шайба у партнёра в выходе 2 в 1 (находка 2.8)',font=fb,fill=(255,231,97))
x=X0
for v,ttl,col,t in (('old','БЫЛО',(228,90,90),'шайба у коньков справа, клюшка слева'),('new','СТАЛО',(120,210,120),'шайба на крюке клюшки; оттуда же он бросает в касание')):
    im=Image.open('mate-%s.png'%v).convert('RGB'); h=MH-26; im=im.resize((int(im.width*h/im.height),h),Image.NEAREST); sheet.paste(im,(x,yb+22))
    d.text((x+im.width+10,yb+40),ttl,font=fb,fill=col); d.text((x+im.width+10,yb+60),t,font=f,fill=(220,220,220)); x+=cw*3+24
sheet.save(sys.argv[1]); print(sheet.size)
