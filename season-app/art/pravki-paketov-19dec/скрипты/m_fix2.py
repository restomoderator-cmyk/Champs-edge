#!/usr/bin/env python3
"""ice_k_skate_ne, кадр 2: крюк перенесён с кадра 1 (в кадре 2 клюшки не было видно)."""
from m_fix import *
fr=frames('ice_k_skate_ne'); a=fr[1].load(); b=fr[2].load()
for y in range(55,58):
    for x in range(8,17):
        if a[x+2,y][3] and not b[x,y][3]: b[x,y]=a[x+2,y]
save('ice_k_skate_ne',fr); json.dump(meta,open(A+'/match8.json','w'),ensure_ascii=False,indent=1)
print(meta['ice_k_skate_ne.png']['kryuk'][1:4])
