#!/usr/bin/env python3
"""Матч 8 сторон: новые ключевые позы удара, проводки и паса (крюк остаётся по левому хвату, фигура не разворачивается).
Образец: стойка той же стороны из пакета (вход/*_stoyka_128.png), 4 копии, словами только поза."""
import sys; from pl import *
M='/home/user/Champs-edge/season-app/art/pixellab-match-8storon-19dec/вход/'
VIEW={'n':('seen straight from behind, facing up, away from the camera','LEFT','up, away from the camera'),
 'ne':('seen from behind in three-quarter back view, facing up-right','LEFT','up, away from the camera'),
 'nw':('seen from behind in three-quarter back view, facing up-left','LEFT','up-left, away from the camera'),
 'sw':('seen from the front in three-quarter view, facing down-left','RIGHT','down, toward the camera'),
 'w':('seen from the side, facing left','LEFT','left')}
def desc(who,d):
    v,S,fw=VIEW[d]
    ch='the same small boy' if who=='k' else 'the same player'
    return (f"Keep exactly {ch}, same size and height, same chunky pixel art style with dark navy 1-pixel outline, same colours: white helmet with cyan stripe, turquoise jersey with white hem stripe, navy pants, navy gloves, one thin dark navy hockey stick with one blade. Skates stay at the same ground level. Everything stays inside the frame. Transparent background, no shadow, no snow, no sparks, no motion lines, no text. "
    f"IMPORTANT: same camera and the same body direction as the input in every image: the player is {v}. The body and the head do NOT turn to another side. He is a LEFT-handed shooter: the whole stick and its blade always stay on HIS left side, which is the {S} side of the picture. The blade is never on the other side of the picture.\n"
    f"Image 1: slap shot impact: knees bent deep, torso leaning forward, both gloves low on the stick, the blade flat on the ice on the {S} side of the picture next to his skate.\n"
    f"Image 2: slap shot follow-through: weight on the front leg, arms pushed out, the blade lifted a little above the ice, still on the {S} side of the picture, moved slightly {fw}.\n"
    f"Image 3: short pass start: knees bent, the blade flat on the ice on the {S} side of the picture, pulled a little back, close to the skates.\n"
    f"Image 4: short pass end: knees bent, arms pushed out, the blade flat on the ice on the {S} side of the picture, pushed {fw}.")
jobs=[]
for who,d,seed in [('f','sw',11),('f','sw',12),('f','ne',11),('f','ne',12),('f','n',11),('f','n',12),
                   ('k','ne',11),('k','ne',12),('k','nw',11),('k','w',11),('k','sw',11),('k','sw',12)]:
    if len(sys.argv)>1 and f'{who}_{d}_{seed}' not in sys.argv[1:]: continue
    src=M+f'{who}_{d}_stoyka_128.png'
    jobs.append((edit,f'match/key_{who}_{d}_s{seed}',[src]*4,desc(who,d),128,128,None,seed))
par(jobs,3); print(balance())
