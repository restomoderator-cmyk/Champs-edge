# -*- coding: utf-8 -*-
"""Узнаётся ли мотив в готовом звуке: в частях, где тема идёт по нотам, звук режется на восьмые,
в полосе мелодии ищется самая сильная нота (без учёта октавы) и сверяется с нотой темы. Мерка как в zhanry_check.py.
python3 krug3_motiv.py -> raw/motiv.json (доля восьмых, где нота темы самая сильная / в двух самых сильных)"""
import os, json, warnings, numpy as np, librosa
warnings.filterwarnings('ignore')
import krug3_lib as L, krug3_check as C
from krug3_lib import P1, P2, V1, PM, B1
# петля: (темп, сдвиг тональности, шаффл, [(начало в долях, фраза, растяжение)])
SEC = {'dvor-den': (122, 0, 0, [(0, V1, 1), (32, P2, 1), (96, P2, 1)]), 'dvor-vecher': (90, -7, 0, [(0, P1, 1), (32, P2, 1)]), 'dvor-azart': (132, -5, 0, [(16, P1, .5), (32, P2, .5), (48, P2, 1)]),
       'match-rok-1': (132, 0, 0, [(16, P1, 1), (48, P2, 1)]), 'match-rok-2': (140, -5, 0, [(16, PM, 1), (48, P2, 1), (96, P1, 1)]), 'match-rok-3': (124, -7, 0, [(16, P1, 1), (96, P2, 1)]),
       'match-organ-1': (126, 0, 0, [(16, P1, 1), (64, P2, 1)]), 'match-organ-2': (118, -7, 0, [(16, P1, 1), (48, P2, 1), (80, PM, 1)]), 'match-organ-3': (136, -5, 1 / 6.0, [(0, P1, 1), (32, P2, 1)])}
res = {}
import sys
for fid, (bpm, tr, swing, secs) in SEC.items():
    if sys.argv[1:] and fid not in sys.argv[1:]: continue
    y, sr = C.load(os.path.join(L.OUT, fid + '.mp3')); mono = y.mean(axis=1); hop = 256; spb = 60.0 / bpm
    Cq = np.abs(librosa.cqt(mono, sr=sr, hop_length=hop, fmin=librosa.note_to_hz('E1'), n_bins=84, bins_per_octave=12)); t1 = t2 = tot = 0
    for at, P, k in secs:
        for s, d, n in P:
            for j in range(int(round(d * k * 2))):
                a = (at + s * k + j * .5 + .15) * spb; e = (at + s * k + j * .5 + .5) * spb
                if swing and j * .5 % 1 == .5: a += swing * spb
                band = np.median(Cq[55 - 28:84 - 28, int(a * sr / hop):int(e * sr / hop)], axis=1); ch = np.zeros(12)
                for i, v in enumerate(band): ch[(55 + i) % 12] += v
                o = np.argsort(ch)[::-1]; pc = (n + tr) % 12; tot += 1; t1 += o[0] == pc; t2 += pc in o[:2]
    res[fid] = dict(top1=round(float(t1) / tot, 2), top2=round(t2 / tot, 2), eighths=tot); print(fid, res[fid])
if not sys.argv[1:]: json.dump(res, open(os.path.join(L.RAW, 'motiv.json'), 'w'), ensure_ascii=False, indent=1)
