import json,sys
who=sys.argv[1]; subjs={'f':"a left-handed ice hockey player in a turquoise jersey, white helmet and navy gloves holding one dark hockey stick with both hands",'k':"a small child ice hockey player in a turquoise jersey, white helmet and navy gloves holding one dark hockey stick with both hands"}
subj=subjs[who]
D=json.load(open('zap/dirs.json')); D2=json.load(open('zap/dirs2.json'))
for d,(dn,face,go,bl) in D.items():
    s=D2['side'][d].lower(); f=D2['fwd'][d]
    base={"seed":8,"no_background":True,"direction":dn,"view":"side","subject_description":subj}
    ip=f"hockey ready stance {face}, knees bent, both gloves on the stick, blade on the ice {bl}"
    def w(n,first,desc,fc,last=None,ipose=ip):
        q=dict(base,first_frame={"file":f"frames/{who}_{d}_{first}.png"},description=desc,frame_count=fc,initial_pose=ipose)
        if last: q["last_frame"]={"file":f"frames/{who}_{d}_{last}.png"}
        json.dump(q,open(f'zap/q_{who}_{d}_{n}.json','w'),indent=1)
    w('zam','stoyka',f"slap shot wind-up: he twists the torso and raises the single hockey stick high in the air on the {s} side of the picture, blade up above the shoulder, both gloves stay on the stick, the head keeps looking {f}, he keeps {face}",4,'zamah')
    w('udar','zamah',f"slap shot: the single hockey stick swings down from above in one arc on the {s} side, the blade strikes the ice near the skates and follows through forward {f}, both gloves stay on the stick, he keeps {face}",4,'brosok',f"slap shot wind-up {face}, stick raised high on the {s} side of the picture")
    w('pas','stoyka',f"short forehand pass: he sweeps the blade along the ice forward {f} with a quick push, bending the knees, the blade stays on the ice, both gloves stay on the stick, he keeps {face}",4,'pas')
    w('stop','stoyka',f"hockey stop: gliding {go} he brakes hard, turns both skates sideways, leans back with knees bent deep, the skate edges dig into the ice, both gloves stay on the stick, the blade stays on the ice, he keeps {face}",8)
    w('rad_a','stoyka',"goal celebration: he straightens up and throws both arms up above the head, lifting the hockey stick high in the air, happy",4,'up')
    w('rad','up',"goal celebration loop: arms stay raised above the head with the hockey stick held high, he bounces with joy: a small jump up and landing, pumping the arms, ends in the starting pose",8,'up',f"standing upright {face}, both arms raised above the head, hockey stick held high in the air")
