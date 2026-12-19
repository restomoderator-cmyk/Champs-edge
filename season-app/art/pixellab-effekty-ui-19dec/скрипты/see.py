#!/usr/bin/env python3
"""see.py <имя> [масштаб] [фон: ice|dark|navy] [первые N] : лист вариантов ответа (ответы/<имя>_NN.png) или лента эффекта (ответы/<имя>__*.png + .json)."""
import sys,glob,json,os
from PIL import Image,ImageDraw
name=sys.argv[1]; k=int(sys.argv[2]) if len(sys.argv)>2 else 4; bgn=sys.argv[3] if len(sys.argv)>3 else 'navy'; N=int(sys.argv[4]) if len(sys.argv)>4 else 999
BG={'ice':(223,233,245),'dark':(24,20,37),'navy':(38,43,68)}[bgn]
out='/tmp/claude-0/-home-user/90686580-8605-58de-a469-08ac08035045/scratchpad/ui/see_'+name+'.png'
fs=sorted(glob.glob(f'ответы/{name}_[0-9][0-9]*.png'))
def frames(name):
    j=[f for f in glob.glob(f'ответы/{name}__*.json')][0]; m=json.load(open(j)); im=Image.open(j[:-5]+'.png').convert('RGBA')
    fr=m['frames']; fr=list(fr.values()) if isinstance(fr,dict) else fr
    return [im.crop((f['frame']['x'],f['frame']['y'],f['frame']['x']+f['frame']['w'],f['frame']['y']+f['frame']['h'])) for f in fr],m
if fs:
    if len(fs)>16: fs=fs[:len(fs)//2]   # вторая половина: те же картинки после квантования
    fs=fs[:N]
    ims=[Image.open(f).convert('RGBA') for f in fs]
else:
    ims,m=frames(name); print(len(ims),'кадров',ims[0].size)
w,h=ims[0].size; cols=min(len(ims),max(1,1500//(w*k+4))); rows=(len(ims)+cols-1)//cols
s=Image.new('RGB',(cols*(w*k+4),rows*(h*k+14)),BG); d=ImageDraw.Draw(s)
for i,im in enumerate(ims):
    x,y=(i%cols)*(w*k+4),(i//cols)*(h*k+14); s.paste(im.resize((w*k,h*k),0),(x,y+12),im.resize((w*k,h*k),0)); d.text((x+2,y),str(i),fill=(255,80,80))
s.save(out); print(out,s.size,len(ims))
