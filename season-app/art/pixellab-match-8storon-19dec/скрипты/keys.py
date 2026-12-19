import sys; sys.path.insert(0,'scr')
from mk import *
import json
# keys.py who dir : otv/{who}_{d}_key_0i -> frames/{who}_{d}_{name}.png (тот же сдвиг, что у стойки)
def run(who,d,names=('zamah','brosok','pas','up')):
    raw=Image.open(f'frames/{who}_{d}_stoyka_raw.png'); st=Image.open(f'frames/{who}_{d}_stoyka.png')
    dx=st.getbbox()[0]-raw.getbbox()[0]; dy=st.getbbox()[3]-raw.getbbox()[3]
    for i,n in enumerate(names):
        im=to1(f'otv/{who}_{d}_key_{i:02d}.png'); bb=im.getbbox()
        c=Image.new('RGBA',(64,64),(0,0,0,0)); ddy=61-bb[3]  # коньки на ту же строку
        ddx=dx
        if bb[0]+ddx<0: ddx=-bb[0]
        if bb[2]+ddx>64: ddx=64-bb[2]
        c.paste(im,(ddx,ddy)); c.save(f'frames/{who}_{d}_{n}.png'); print(who,d,n,c.getbbox())
if __name__=='__main__':
    for d in sys.argv[2:]: run(sys.argv[1],d)
