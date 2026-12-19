import sys
from PIL import Image
# see.py out.png scale file[:x,y,w,h] ...
out=sys.argv[1]; sc=int(sys.argv[2]); ims=[]
for a in sys.argv[3:]:
    if ':' in a and a.rsplit(':',1)[1][0].isdigit():
        f,c=a.rsplit(':',1); x,y,w,h=map(int,c.split(',')); im=Image.open(f).convert('RGBA').crop((x,y,x+w,y+h))
    else: im=Image.open(a).convert('RGBA')
    ims.append(im)
W=sum(i.width for i in ims)+2*len(ims); H=max(i.height for i in ims)
c=Image.new('RGBA',(W,H),(90,110,140,255)); x=0
for i in ims: c.alpha_composite(i,(x,0)); x+=i.width+2
c=c.resize((W*sc,H*sc),Image.NEAREST); c.save(out); print(c.size)
