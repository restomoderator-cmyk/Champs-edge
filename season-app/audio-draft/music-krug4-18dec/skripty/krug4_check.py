# -*- coding: utf-8 -*-
"""Проверка круга 4: замеры и стыки (как krug3_check), ноты (как krug3_noty), сходство с главной темой по нотам и по готовому звуку,
стык меню на трёх повторах подряд.   python3 krug4_check.py -> zamery-krug4.json, raw/proverka-krug4.txt, seam/*"""
import os, sys, json, io, contextlib, subprocess, warnings, numpy as np, librosa, soundfile as sf
warnings.filterwarnings('ignore')
import krug4 as K, krug3_lib as L, krug3_check as C, krug3_noty as N, krug3_pravka as PR, krug3_match as M
from krug3_lib import P1, P2, PM, B1
BPM = {'match-organ-1-v3': 140, 'match-rok-1-v3': 144, 'menu-fon-final': 117, 'dvor-den-final': 148, 'dvor-vecher-final': 122}
N.KEY.update({'match-organ-1-v3': 9, 'match-rok-1-v3': 9}); N.BARS.update({'match-organ-1-v3': 32, 'match-rok-1-v3': 32})
K3 = K.K3
def iv(P):
    n = [p[2] for p in P]; n = [x for i, x in enumerate(n) if i == 0 or x != n[i - 1]]; return [b - a for a, b in zip(n, n[1:])]
def lcs(a, b):
    """Самый длинный общий кусок двух мелодий: сколько нот подряд идут теми же шагами (в любой тональности, повторы ноты не в счёт)."""
    a, b = iv(a), iv(b); best = 0; T = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a)):
        for j in range(len(b)):
            if a[i] == b[j]: T[i + 1][j + 1] = T[i][j] + 1; best = max(best, T[i + 1][j + 1])
    return best + 1
def grid(P, beats):
    g = [None] * int(beats * 2)
    for s, d, n in P:
        for k in range(int(round(s * 2)), min(int(round((s + d) * 2)), len(g))): g[k] = n % 12
    return g
def same(a, b, beats=32):
    """Доля восьмых, где в том же месте звучит та же нота, что в теме."""
    ga, gb = grid(a, beats), grid(b, beats); return round(sum(x is not None and x == y for x, y in zip(ga, gb)) / float(len(ga)), 2)
def motiv(path, bpm, secs, tr=0):
    """Как krug3_motiv: в готовом звуке по восьмым ищется самая сильная нота и сверяется с нотой темы."""
    y, sr = C.load(path); mono = y.mean(axis=1); hop = 256; spb = 60.0 / bpm
    Cq = np.abs(librosa.cqt(mono, sr=sr, hop_length=hop, fmin=librosa.note_to_hz('E1'), n_bins=84, bins_per_octave=12)); t1 = t2 = tot = 0
    for at, P, k in secs:
        for s, d, n in P:
            for j in range(int(round(d * k * 2))):
                a = (at + s * k + j * .5 + .15) * spb; e = (at + s * k + j * .5 + .5) * spb
                band = np.median(Cq[55 - 28:84 - 28, int(a * sr / hop):int(e * sr / hop)], axis=1); ch = np.zeros(12)
                for i, v in enumerate(band): ch[(55 + i) % 12] += v
                o = np.argsort(ch)[::-1]; pc = (n + tr) % 12; tot += 1; t1 += o[0] == pc; t2 += pc in o[:2]
    return dict(top1=round(float(t1) / tot, 2), top2=round(float(t2) / tot, 2), eighths=tot)
def menu_seam(out):
    """Три повтора подряд: громкость окнами по 46 мс (три до стыка, три после) на двух стыках против тех же мест на границах тактов внутри петли; щелчок: скачок отсчёта и излом на стыке против соседних мест."""
    def look(path):
        y, sr = C.load(path); n = len(y); three = np.concatenate([y, y, y]); bar = 4 * 60.0 / 117 * sr; w = int(.046 * sr); m = three.mean(axis=1)
        def env(pos):
            a = int(round(pos)) - 3 * w; x = (three[a:a + 6 * w] ** 2).mean(axis=1).reshape(6, w).mean(axis=1); return 10 * np.log10(x + 1e-12)
        inner = np.array([env(n + k * bar) for k in range(1, 8)]); seams = np.array([env(n), env(2 * n)]); med = np.median(inner, axis=0)
        d1 = np.abs(np.diff(m)); d2 = np.abs(np.diff(m, 2)); near = np.r_[d2[n - 2000:n - 4], d2[n + 2:n + 2000]]
        return y, sr, three, dict(samples=n, expected=int(round(8 * bar)), seam1_env_db=[round(float(v), 1) for v in seams[0]], seam2_env_db=[round(float(v), 1) for v in seams[1]],
                    bar_lines_median_env_db=[round(float(v), 1) for v in med], bar_lines_min_env_db=[round(float(v), 1) for v in inner.min(axis=0)], bar_lines_max_env_db=[round(float(v), 1) for v in inner.max(axis=0)],
                    seam_minus_bar_lines_median_db=[round(float(v), 1) for v in (seams[0] - med)],
                    sample_jump_at_seam=round(float(d1[n - 1]), 5), sample_jump_near_max=round(float(max(d1[n - 2000:n - 1].max(), d1[n:n + 2000].max())), 5),
                    kink_at_seam=round(float(d2[n - 3:n + 1].max()), 5), kink_near_max=round(float(near.max()), 5), silence_at_seam_ms=round(1000.0 * int((np.abs(three[n - 2000:n + 2000]).max(axis=1) < 1e-4).sum()) / sr, 1))
    y, sr, three, d = look(os.path.join(out, 'menu-fon-final.mp3')); d['menu_8t_v2_for_comparison'] = look(os.path.join(K3, 'menu-8t-v2.mp3'))[3]
    d['ok'] = bool(d['samples'] == d['expected'] and min(d['seam_minus_bar_lines_median_db']) > -2 and max(d['seam_minus_bar_lines_median_db']) < 2 and d['sample_jump_at_seam'] <= d['sample_jump_near_max'] and d['kink_at_seam'] <= d['kink_near_max'] and d['silence_at_seam_ms'] == 0)
    os.makedirs(os.path.join(out, 'seam'), exist_ok=True); sp = os.path.join(out, 'seam', 'menu-fon-final_3-povtora.mp3'); tmp = os.path.join(out, '_s.wav'); sf.write(tmp, three, sr); subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-b:a', '128k', sp]); os.remove(tmp)
    if not L.DRAFT: L.vault(sp, 'seam')
    return d
if __name__ == '__main__':
    out = L.OUT; res = {}
    for fid, bpm in BPM.items(): res[fid] = C.measure(os.path.join(out, fid + '.mp3'), bpm, out); print(fid, json.dumps(res[fid], ensure_ascii=False), flush=True)
    res['menu-fon-final']['seam_3_repeats'] = menu_seam(out); print(json.dumps(res['menu-fon-final']['seam_3_repeats'], ensure_ascii=False))
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        for fid in ('match-organ-1-v3', 'match-rok-1-v3'): N.check(out, fid)
        print('\n== сходство с главной темой по нотам (общий кусок: нот подряд теми же шагами; доля восьмых с той же нотой на том же месте)')
        mel = {'орган-1 v3, начало (такты 5-12)': K.ONEW, 'орган-1 v2, начало (такты 5-12), для сравнения': P1, 'орган-1, заводилка': M.LK,
               'рок-1 v3, запев': K.HK1 + [(16 + s, d, n) for s, d, n in K.HK2], 'рок-1 v3, припев': K.CHL, 'рок-1 v3, рифф баса': [(i * .5, .5, 33 + x) for i, x in enumerate(K.IR[0] + K.IR[1])], 'рок-1 v2, куплет, для сравнения': P1}
        for k, m in mel.items(): print('  %s: общий кусок с темой %d нот (круг 1), %d (круг 2); та же нота на том же месте: %s и %s' % (k, lcs(m, P1), lcs(m, P2), same(m, P1), same(m, P2)))
        print('\n== рок-1 v3 против соседей (общий кусок, нот подряд)')
        nb = {'рок-2 (мотив в мажоре)': PM, 'рок-3 v2, рифф': M.RIFF, 'рок-3 v2, линия связки': PR.BRL, 'связка B1 (была в рок-1 v2)': B1}
        for k, m in list(mel.items())[3:6]:
            print('  %s: ' % k + '; '.join('%s %d' % (kk, lcs(m, mm)) for kk, mm in nb.items()))
        print('\n== ноты темы в готовом звуке (доля восьмых, где нота темы самая сильная / среди двух самых сильных)')
        sim = {'орган-1 v3, такты 5-12': motiv(os.path.join(out, 'match-organ-1-v3.mp3'), 140, [(16, P1, 1)]), 'орган-1 v2, такты 5-12': motiv(os.path.join(K3, 'match-organ-1-v2.mp3'), 140, [(16, P1, 1)]),
               'орган-1 v3, такты 17-24 (тема оставлена)': motiv(os.path.join(out, 'match-organ-1-v3.mp3'), 140, [(64, P2, 1)]),
               'рок-1 v3, запев и финал': motiv(os.path.join(out, 'match-rok-1-v3.mp3'), 144, [(16, P1, 1), (96, P2, 1)]), 'рок-1 v3, припев': motiv(os.path.join(out, 'match-rok-1-v3.mp3'), 144, [(48, P2, 1)]),
               'рок-1 v2, куплет и припев': motiv(os.path.join(K3, 'match-rok-1-v2.mp3'), 132, [(16, P1, 1), (48, P2, 1)])}
        for k, v in sim.items(): print('  %s: %s' % (k, v))
    print(buf.getvalue()); res['theme_in_sound'] = sim
    open(os.path.join(L.RAW, 'proverka-krug4.txt'), 'w').write(buf.getvalue()); json.dump(res, open(os.path.join(out, 'zamery-krug4.json'), 'w'), ensure_ascii=False, indent=1)
