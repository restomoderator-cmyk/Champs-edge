import sys; sys.path.insert(0,'scr')
from lib import *
from PIL import Image
def clean(im):
    px=im.load(); W,H=im.size
    for _ in range(2):
        for y in range(H):
            for x in range(W):
                if px[x,y][3]:
                    n=sum(1 for dx in(-1,0,1) for dy in(-1,0,1) if (dx or dy) and 0<=x+dx<W and 0<=y+dy<H and px[x+dx,y+dy][3])
                    if n==0: px[x,y]=(0,0,0,0)
    return im
def to1(f):
    im=Image.open(f).convert('RGBA'); print(f,'grid_err',round(grid_err(im),3))
    return clean(quant(half(im)))
