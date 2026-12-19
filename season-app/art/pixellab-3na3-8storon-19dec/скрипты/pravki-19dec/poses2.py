"""Правка 19.12 днём: бросок и пас в ne и sw по взгляду; обрезанные клюшки с запасом холста. 16 кадров за запрос."""
import sys, json; import poses as PO; from poses import *
EX={"shot_ne":"back view facing up-right, hockey shot follow-through: knees bent, both hands on the %(st)s, the %(st)s stretched out toward the UPPER RIGHT of the picture, away from the viewer, %(bl)s above the ice at the upper right, higher than his feet",
    "pass_ne":"back view facing up-right, hockey pass: slightly crouched, both hands on the %(st)s, the shaft points up-right, the %(bl)s flat on the ice at the RIGHT of the picture, a little higher than his feet (farther from the viewer)",
    "shot_sw":"facing down-left, hockey shot follow-through: knees bent, both hands on the %(st)s, the %(st)s stretched out low toward the LOWER LEFT corner of the picture, %(bl)s above the ice at the lower left",
    "pass_sw":"facing down-left, hockey pass: slightly crouched, both hands on the %(st)s, the %(bl)s flat on the ice at the LOWER LEFT of the picture, ahead of his feet",
    "windup_sw":"front view facing down-left, slap shot wind-up: knees bent, both hands on the %(st)s, the %(st)s raised high behind him, %(bl)s up in the air at the upper RIGHT of the picture, fully inside the picture",
    "shot_n":"back to the viewer, shot follow-through: knees bent, both hands on the %(st)s, the %(bl)s low just above the ice, stretched out to the LEFT of the picture, fully inside the picture"}
def job2(name, items, seed=None):
    ims=[]; meta=[]
    for ch,p,d in items:
        im,sh=shifted(ch,d,10 if (ch,p) in BIG else 7); ims.append(im); meta.append([ch,p,d,sh])
    chars=[]; [chars.append(c) for c,p,d in items if c not in chars]
    who=" ".join("Images %s: %s."%(rng([i for i,it in enumerate(items) if it[0]==c]),", ".join(WHO[c].split(", ")[1:3])) for c in chars)
    poses=[]; [poses.append((p,c.startswith("jan"))) for c,p,d in items if (p,c.startswith("jan")) not in poses]
    what=" ".join("Images %s: %s."%(rng([i for i,it in enumerate(items) if it[1]==p and it[0].startswith("jan")==j]),EX[p]%({"st":"broom","bl":"broom head"} if j else {"st":"stick","bl":"blade"})) for p,j in poses)
    desc=("Redraw each tiny yard hockey figure in a new pose. "+who+" KEEP from each source: the direction the figure faces, the character, hat, clothes, colours, size, pixel style, place of the feet. The whole stick stays inside the picture. Flat boots, no skate blades (the girl: white skates). Chunky retro pixel art, 1px dark navy outline, not anime, small dot eyes. No background. Poses. "+what)
    assert len(desc)<=2000,len(desc)
    json.dump(meta,open(ROOT+"/вход/pachki8/%s.json"%name,"w"))
    return (edit,"poses/"+name,ims,desc,64,64,None,seed,True)
BIG={("next0","shot_ne"),("next1","shot_ne"),("next0","windup_sw"),("jan1","windup_sw"),("jan2","windup_sw"),("big0","shot_n")}
ALL=["sht","val","push","rik","yula","next0","next1","next2","big0","big1","big2","jan0","jan1","jan2"]
Q=[(c,p,p[-2:]) for c in ALL for p in ("shot_ne","pass_ne","shot_sw","pass_sw")]
G={"P2a":Q[0:16],"P2b":Q[16:32],"P2c":Q[32:44]+[("next0","windup_sw","sw"),("next1","windup_sw","sw"),("val","windup_sw","sw"),("big0","shot_n","n")],
   "P2d":Q[44:56]+[("jan1","windup_sw","sw"),("jan2","windup_sw","sw"),("jan1","windup_sw","sw"),("jan2","windup_sw","sw")]}
if __name__=="__main__":
    par([job2(n,G[n],3) for n in sys.argv[1:]],2); print(balance())
