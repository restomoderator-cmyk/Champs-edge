"""Правка 19.12 днём, вторая попытка: sw у Валенка и соседа 2. Половина кадров от стойки sw, половина от стойки w (профиль)."""
import sys; from poses import *
def J(name,chs,seed=None):
    ims=[];
    for c in chs: ims+=[stand(c,'sw')]*4+[stand(c,'w')]*4
    desc=("Redraw each tiny yard hockey figure in a clear THREE-QUARTER view facing DOWN-LEFT (half way between a front view and a left side view). The head is turned 45 degrees to the left: the face takes only the left two thirds of the head, the right third of the head is the side of the hat, the nose is a small bump on the left edge of the face, the eye on the left is near the edge of the face. The body is turned the same way: the far shoulder is half hidden, the feet point down-left. "
          "Images 1-4 and 9-12 now look too much straight at the viewer: turn them to the left. Images 5-8 and 13-16 are a pure left side view: turn them a little toward the viewer so both eyes are visible, and put the stick on the RIGHT side of the picture. "
          "KEEP: the same character, hat, hair, clothes, colours, size, height, pixel style and place of the feet. The hockey stick is on the RIGHT side of the picture, held in his left hand, blade on the ice at the lower right. Boots with flat soles, no skate blades. "+STYLE+" No background, no shadow. "
          +" ".join("Images %d-%d: %s."%(i*8+1,i*8+8,", ".join(WHO[c].split(", ")[:4])) for i,c in enumerate(chs)))
    assert len(desc)<=2000,len(desc)
    return (edit,"poses/"+name,ims,desc,64,64,None,seed,True)
par([J("swturn2",["val","next1"],9)]); print(balance())
