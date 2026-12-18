#!/usr/bin/env python3
"""Кадры 320x180 из ответов PixelLab -> 1920x1080 (nearest). Надпись «ЛЁД» на табличке кадра 2 рисуется кодом.
Запуск из папки пробы: python3 skripty/kadry.py"""
from PIL import Image
import glob, os
F={'Л':["01111","01001","01001","01001","11001"],'Е':["11111","10000","11110","10000","11111"],'Д':["01110","01010","01010","11111","10001"]}
def led(im,x0,y0,col=(240,240,230)):
    x=x0
    for ch in "ЛЁД":
        g=F['Е' if ch=='Ё' else ch]
        if ch=='Ё': im.putpixel((x+1,y0-2),col); im.putpixel((x+3,y0-2),col)
        for r,row in enumerate(g):
            for c,v in enumerate(row):
                if v=='1': im.putpixel((x+c,y0+r),col)
        x+=6
PL={'k2_pro_a':(152,27),'k2_pro_b':(152,34)}   # левый верх надписи (под табличку)
for f in sorted(glob.glob('otv/k*.png')):
    n=os.path.basename(f)[:-4]; im=Image.open(f).convert('RGB')
    im.save(f'kadry1x/{n}.png'); im.resize((1920,1080),Image.NEAREST).save(f'kadry1080/{n}.png')
    if n in PL:
        led(im,*PL[n]); im.save(f'kadry1x/{n}_led.png'); im.resize((1920,1080),Image.NEAREST).save(f'kadry1080/{n}_led.png')
