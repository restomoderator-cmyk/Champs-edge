"""Говорящий рот: 7 положений рта на спокойном лице героя (vocal-animation, pixminimax). python3 rot.py <hero>"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl, lib
hero = sys.argv[1]
f = f"{lib.ROOT}/вход/{hero}_rot_portret_2x.png"; lib.x2(lib.op(f"{lib.ROOT}/kadry/{hero}/{hero}_norm_c.png")).save(f)
pl.run(f"ответы/{hero}/rot7", "/vocal-animation", {"portrait": pl.img(f), "mood": "neutral", "viseme_count": 7, "engine": "pixminimax", "no_background": True, "seed": 11}, files=[f], poll="/vocal-animation/")
