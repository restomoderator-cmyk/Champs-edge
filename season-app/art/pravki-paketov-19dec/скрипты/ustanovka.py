#!/usr/bin/env python3
"""Положить исправленные файлы в пакет под теми же именами; прежние версии в assets/было-19dec/. kadry-2x обновляется (x2).
ustanovka.py <пакет> <файл> [файл ...]   или   install(pkg, [файлы])"""
import os, sys, shutil, filecmp
from PIL import Image
ART='/home/user/Champs-edge/season-app/art/'
LOG=[]
def install(pkg, files, sub='assets'):
    A=ART+pkg+'/'+sub+'/'; O=A+'было-19dec/'; K=ART+pkg+'/kadry-2x/'; n=0
    for f in files:
        b=os.path.basename(f); dst=A+b
        if os.path.exists(dst):
            if filecmp.cmp(f,dst,shallow=False): continue
            os.makedirs(O,exist_ok=True)
            if not os.path.exists(O+b): shutil.copy(dst,O+b)
        shutil.copy(f,dst); n+=1; LOG.append(b)
        if b.endswith('.png') and os.path.isdir(K):
            im=Image.open(dst); im.resize((im.width*2,im.height*2),Image.NEAREST).save(K+b)
    print(pkg,'обновлено файлов:',n); return n
if __name__=='__main__': install(sys.argv[1],sys.argv[2:])
