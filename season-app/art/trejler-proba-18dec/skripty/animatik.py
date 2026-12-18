#!/usr/bin/env python3
"""Черновой аниматик 7,5 с: склейки по долям трека (144 уд/мин), наезд, тряска, вспышки. Кадры -> ffmpeg.
python3 skripty/animatik.py <трек.mp3> <выход.mp4>"""
import sys, subprocess, random, math
from PIL import Image, ImageDraw, ImageFont
mp3,out=sys.argv[1:3]
FPS=30; BEAT=60/144; START=20.0   # припев трека с 12-го такта
W,H=1920,1080; LW,LH=320,180
shots=[('k1_pro_a',2),('k1_pro_b',1),('k1_pf_a',1),('k2_pro_b_led',1.5),('k2_pro_a_led',1.5),('k2_pf_a',1),
       ('k3_pro_b',1),('k3_pro_a',2),('k3_pf_a',1),('k1_pro_a',.5),('k2_pro_a_led',.5),('k3_pro_b',.5),('k3_pro_a',.5),('TITLE',4)]
random.seed(7)
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14)
T=Image.new('RGB',(LW,LH),(0,0,0)); d=ImageDraw.Draw(T)
for i,s in enumerate(['ТВОЯ СМЕНА СЛЕДУЮЩАЯ,','ГОТОВ?']):
    w=d.textlength(s,font=f); d.text(((LW-w)//2,66+i*26),s,font=f,fill=(255,255,255))
T=T.point(lambda v:255 if v>110 else 0)
src={n:Image.open(f'kadry1x/{n}.png').convert('RGB') for n,_ in shots if n!='TITLE'}; src['TITLE']=T
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-',
   '-ss',str(START),'-i',mp3,'-shortest','-af','afade=t=in:d=0.05,afade=t=out:st=7.0:d=0.5',
   '-c:v','libx264','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k',out],stdin=subprocess.PIPE)
t0=0; white=Image.new('RGB',(W,H),(255,255,255))
for si,(n,b) in enumerate(shots):
    dur=b*BEAT; f0=round(t0*FPS); f1=round((t0+dur)*FPS); nf=f1-f0
    for k in range(nf):
        u=k/max(nf-1,1); im=src[n]
        if n=='TITLE':
            fr=im.resize((W,H),Image.NEAREST)
        else:
            z=1.04+0.10*u if si%2==0 else 1.14-0.08*u        # наезд / отъезд
            amp=3*math.exp(-k/4)+0.6                          # тряска: сильная на склейке, потом лёгкая
            cx=LW/2+random.uniform(-amp,amp); cy=LH/2+random.uniform(-amp,amp)*0.6
            w,h=LW/z,LH/z; x=min(max(cx-w/2,0),LW-w); y=min(max(cy-h/2,0),LH-h)
            # дробный сдвиг: сначала 6x nearest, потом кроп по точкам экрана (точка остаётся резкой)
            big=im.resize((W,H),Image.NEAREST); S=W/LW
            fr=big.crop((round(x*S),round(y*S),round((x+w)*S),round((y+h)*S))).resize((W,H),Image.NEAREST)
        if k<2 and si>0: fr=Image.blend(fr,white,0.75 if k==0 else 0.3)   # вспышка на склейке
        p.stdin.write(fr.tobytes())
    t0+=dur
p.stdin.close(); p.wait(); print('сек',t0)
