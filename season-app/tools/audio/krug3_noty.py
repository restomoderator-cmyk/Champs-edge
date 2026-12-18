# -*- coding: utf-8 -*-
"""Проверка нот без прослушивания: по партиям из raw/midi (один круг) ищет ноты вне лада и столкновения в полутон между партиями.
python3 krug3_noty.py [папка] -> список по каждой петле (такт: что столкнулось)"""
import os, sys, glob, mido, collections
import krug3_lib as L
KEY = {'dvor-den': 9, 'dvor-vecher': 2, 'dvor-azart': 4, 'match-rok-1': 9, 'match-rok-2': 4, 'match-rok-3': 2, 'match-organ-1': 9, 'match-organ-2': 2, 'match-organ-3': 4,
       'dvor-azart-v2': 4, 'match-rok-1-v2': 9, 'match-rok-3-v2': 2, 'match-organ-1-v2': 9, 'match-organ-2-v2': 9, 'match-organ-3-v2': 4}
BARS = {'dvor-den': 32, 'dvor-vecher': 24, 'dvor-azart': 32, 'match-rok-1': 32, 'match-rok-2': 36, 'match-rok-3': 32, 'match-organ-1': 32, 'match-organ-2': 32, 'match-organ-3': 32,
        'dvor-azart-v2': 36, 'match-rok-1-v2': 32, 'match-rok-3-v2': 32, 'match-organ-1-v2': 32, 'match-organ-2-v2': 32, 'match-organ-3-v2': 32}
NM = 'до до# ре ре# ми фа фа# соль соль# ля ля# си'.split()
def notes(p, beats):
    o = []; t = 0; on = {}
    for m in mido.MidiFile(p).tracks[0]:
        t += m.time
        if m.type not in ('note_on', 'note_off') or m.channel == 9: continue
        if m.type == 'note_on' and m.velocity > 0: on[m.note] = t
        elif m.note in on:
            a = on.pop(m.note) / 480.0
            if a < beats and t / 480.0 - a >= 0.2: o.append((a, min(t / 480.0, beats), m.note))
    return o
def check(out, fid):
    beats = BARS[fid] * 4; parts = {}
    for p in sorted(glob.glob(os.path.join(out, 'raw', 'midi', fid + '-*.mid'))):
        n = notes(p, beats)
        if n: parts[os.path.basename(p)[len(fid) + 1:-4]] = n
    scale = {(KEY[fid] + k) % 12 for k in (0, 2, 3, 5, 7, 8, 10)}; outk = collections.Counter(); clash = collections.Counter()
    grid = collections.defaultdict(list)
    for name, ns in parts.items():
        for a, e, n in ns:
            if n % 12 not in scale: outk[(int(a // 4) + 1, name, NM[n % 12])] += 1
            for k in range(int(round(a * 4)), max(int(round(e * 4)), int(round(a * 4)) + 1)): grid[k].append((name, n))
    for k, v in grid.items():
        for i in range(len(v)):
            for j in range(i + 1, len(v)):
                if (v[i][1] - v[j][1]) % 12 in (1, 11) and v[i][0] != v[j][0]: clash[(k // 16 + 1, v[i][0] + ' ' + NM[v[i][1] % 12], v[j][0] + ' ' + NM[v[j][1] % 12])] += 1
    print('==', fid, 'партии:', ', '.join('%s %d' % (k, len(v)) for k, v in parts.items()))
    print('  вне лада:', '; '.join('т.%d %s %s x%d' % (k + (c,)) for k, c in sorted(outk.items())) or 'нет')
    print('  полутон между партиями (такт, шестнадцатых):', '; '.join('т.%d %s / %s x%d' % (k + (c,)) for k, c in sorted(clash.items())) or 'нет')
if __name__ == '__main__':
    out = (sys.argv[1] if len(sys.argv) > 1 else '') or L.OUT
    for fid in (sys.argv[2:] or KEY): check(out, fid)
