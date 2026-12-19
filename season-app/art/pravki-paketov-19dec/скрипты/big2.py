#!/usr/bin/env python3
"""Старшие 2 и 3, прежние 19 поз лицом: лицо утреннего пакета не совпадает с поворотом s, отдельный inpaint по утренней стойке."""
import sys; from big1 import *
OLD='/home/user/Champs-edge/season-app/art/pixellab-dvor-3na3-19dec/assets/'
J=[]
for ch in ('big1','big2'):
    im=Image.open(OLD+'r3_%s_stand.png'%ch).convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT)
    c=Image.new('RGBA',(40,40),(0,0,0,0)); x0=im.width//2-20; c.paste(im,(-x0,2)); a=np.array(c); sk=skin(a); sk[26:]=False
    ys,xs=np.nonzero(sk); box=(xs.min(),ys.min(),xs.max(),ys.max())
    m=Image.new('RGB',(80,80),'black'); ImageDraw.Draw(m).rectangle([box[0]*2,box[1]*2,box[2]*2+1,box[3]*2+1],fill='white')
    v=c.resize((80,80),0); v.save(ROOT+'/вход/big_%s_f19_vhod.png'%ch); m.save(ROOT+'/вход/big_%s_f19_maska.png'%ch)
    json.dump({'origin':[0,0],'box':[int(t) for t in box]},open(ROOT+'/вход/big_%s_f19.json'%ch,'w'))
    J.append((inpaint,'big/%s_f19_s1'%ch,v,m,desc(ch,'s'),1,True))
par(J,2); print(balance())
