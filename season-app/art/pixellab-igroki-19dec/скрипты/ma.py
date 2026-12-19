#!/usr/bin/env python3
"""Собрать запрос анимации. ma.py pix <имя> <первый> <последний|-> <кадров> <описание> [subject] | ma.py int <имя> <первый> <последний> <действие>"""
import json,sys
SUBJ={'f':"a left-handed ice hockey player in a turquoise jersey, white helmet and navy gloves holding one dark hockey stick with both hands, the stick on the far side of his body",
'r':"an ice hockey player in a turquoise jersey, white helmet and navy gloves holding one dark hockey stick with both hands"}
POSE="hockey ready stance facing right, knees bent, both gloves on the stick, the stick on the far side of the body behind the legs, blade on the ice in front"
k,name,a,b=sys.argv[1:5]
if k=='pix':
    n=int(sys.argv[5]); d=sys.argv[6]; subj=SUBJ.get(sys.argv[7] if len(sys.argv)>7 else 'f'); pose=sys.argv[8] if len(sys.argv)>8 else POSE
    q={"first_frame":{"file":a},"description":d,"frame_count":n,"seed":8,"no_background":True,"direction":"east","view":"side","subject_description":subj,"initial_pose":pose}
    if b!='-': q["last_frame"]={"file":b}
else:
    q={"start_image":{"image":{"file":a},"size":{"width":64,"height":64}},"end_image":{"image":{"file":b},"size":{"width":64,"height":64}},"action":sys.argv[5],"image_size":{"width":64,"height":64},"no_background":True,"seed":5}
json.dump(q,open(f"запросы/q_{name}.json","w"),ensure_ascii=False,indent=1)
