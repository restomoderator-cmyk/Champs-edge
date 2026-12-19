"""Пушка, огорчение (r3_push_*_sad): прищур убран, глаза обычные 2x2, как в стойке. Одна слеза остаётся. Кодом."""
import sys
from PIL import Image
def patch(im):
    px=im.load(); x0=im.width//2-12
    skin=px[x0+10,12]; dark=(0x18,0x14,0x25,255); tear=(0xb9,0xbe,0xcd,255)
    for y in (9,10,11):
        for c in list(range(6,10))+list(range(14,18)): px[x0+c,y]=skin
    for c in (9,14): px[x0+c,8]=px[x0+8,8]
    for y in (10,11):
        for c in (7,8,15,16): px[x0+c,y]=dark
    px[x0+16,12]=tear

