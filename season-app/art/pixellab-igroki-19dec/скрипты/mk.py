#!/usr/bin/env python3
"""Собрать запрос edit-images-v2: mk.py <имя> <база.png> <общий текст.txt|-> <поза1> <поза2> ... -> запросы/q_<имя>.json"""
import json,sys
name,base,common=sys.argv[1:4]; poses=sys.argv[4:]
C=open(common).read().strip() if common!='-' else ''
d=C+"\n"+"\n".join(f"Image {i+1}: {p}" for i,p in enumerate(poses))
assert len(d)<=2000,len(d)
seed=7
q={"method":"edit_with_text","edit_images":[{"image":{"file":base},"width":128,"height":128} for _ in poses],"image_size":{"width":128,"height":128},"description":d,"no_background":True,"seed":seed}
json.dump(q,open(f"запросы/q_{name}.json","w"),ensure_ascii=False,indent=1); print(name,len(d))
