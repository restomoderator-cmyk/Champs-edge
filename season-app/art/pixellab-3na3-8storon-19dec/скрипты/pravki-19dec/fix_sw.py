"""Правка 19.12 днём: стойка sw у Валенка и соседей 1, 2 почти анфас -> явный поворот в три четверти влево-вниз."""
import sys; from poses import *
def J(name,chs,seed=None):
    ims=[stand(c,'sw') for c in chs for _ in range(4)]
    desc=("Redraw each tiny yard hockey figure turned more to the LEFT. Now it looks almost straight at the viewer; make it a clear three-quarter view facing DOWN-LEFT: the head, the face and the whole body are rotated toward the lower left corner, the face is shifted to the left part of the head, the nose points down-left, we see more of the side of the hat on the right, the far shoulder is partly hidden, both feet point down-left. "
          "KEEP: the same character, hat, hair, clothes, colours, size, height, pixel style and place of the feet. Keep the hockey stick where it is: on the RIGHT side of the picture, held in his left hand, blade on the ice at the lower right. Boots with flat soles, no skate blades. "+STYLE+" No background, no shadow. "
          +" ".join("Images %d-%d: %s."%(i*4+1,i*4+4,", ".join(WHO[c].split(", ")[:4])) for i,c in enumerate(chs)))
    return (edit,"poses/"+name,ims,desc,64,64,None,seed,True)
par([J("swturn1",["val","next0","next1"],5)]); print(balance())
