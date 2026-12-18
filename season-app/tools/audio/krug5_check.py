# -*- coding: utf-8 -*-
"""Проверка круга 5: замеры и стыки, ноты органа, сходство каждой части органа с темой, меню на трёх повторах подряд.
python3 krug5_check.py -> zamery-krug5.json, raw/proverka-krug5.txt, seam/*"""
import os, json, io, contextlib, subprocess, warnings, numpy as np, soundfile as sf
warnings.filterwarnings('ignore')
import krug5 as K, krug4 as K4, krug4_check as Q, krug3_lib as L, krug3_check as C, krug3_noty as N, krug3_match as M
from krug3_lib import P1, P2
N.KEY['match-organ-1-v4'] = 9; N.BARS['match-organ-1-v4'] = 32
def menu3(out):
    """Три повтора подряд. Громкость каждой доли целиком и по четвертям доли, отдельно низ и верх; стык файла и место перехода против обычных долей; щелчок."""
    y, sr = C.load(os.path.join(out, 'menu-fon-final-v2.mp3')); n = len(y); three = np.concatenate([y, y, y]); m = three.mean(axis=1); bt = n / 24.0
    hi = L.filt(m, 'hp', 600, 4); dbf = lambda x: float(10 * np.log10((x ** 2).mean() + 1e-15))
    beats = [round(dbf(m[int(n + k * bt):int(n + (k + 1) * bt)]), 1) for k in range(24)]; hib = [round(dbf(hi[int(n + k * bt):int(n + (k + 1) * bt)]), 1) for k in range(24)]
    w = int(.046 * sr)
    def env(pos): a = int(round(pos)) - 3 * w; return np.array([dbf(m[a + i * w:a + (i + 1) * w]) for i in range(6)])
    inner = np.array([env(n + k * bt) for k in range(1, 23)]); seam = env(2 * n); med = np.median(inner, axis=0)
    d1 = np.abs(np.diff(m)); d2 = np.abs(np.diff(m, 2)); near = np.r_[d2[n - 2000:n - 4], d2[n + 2:n + 2000]]
    lo = L.filt(m, 'lp', 300, 4); ref = lo[int(n + 10 * bt):int(n + 10 * bt) + int(.12 * sr)]; on = []; pk = []                   # удар каждой доли против удара доли 11: сдвиг (мс) и сила
    for k in range(24):
        a = int(n + k * bt); cs = [float((ref * lo[a + g:a + g + len(ref)]).sum()) for g in range(-440, 441, 4)]; on.append((int(np.argmax(cs)) * 4 - 440) / float(sr) * 1000); pk.append(round(dbf(lo[a:a + len(ref)]), 1))
    kb = [float(d2[int(n + k * bt) - 3:int(n + k * bt) + 1].max()) for k in range(1, 24)]
    d = dict(samples=n, sec=round(n / float(sr), 3), beats=24, level_by_beat_db=beats, level_by_beat_min_max=[min(beats), max(beats)], above_600hz_by_beat_db=hib,
             seam_env_db=[round(float(v), 1) for v in seam], beat_lines_median_env_db=[round(float(v), 1) for v in med], seam_minus_beat_lines_db=[round(float(v), 1) for v in seam - med],
             beat_lines_spread_db=[round(float((inner - med).min()), 1), round(float((inner - med).max()), 1)],
             kick_offset_from_grid_ms=[round(v, 1) for v in on], kick_offset_spread_ms=round(max(on) - min(on), 1), kick_level_by_beat_db=pk,
             sample_jump_at_seam=round(float(d1[n - 1]), 5), sample_jump_near_max=round(float(max(d1[n - 2000:n - 1].max(), d1[n:n + 2000].max())), 5),
             kink_at_seam=round(float(d2[n - 3:n + 1].max()), 5), kink_at_beat_lines_max=round(max(kb), 5), kink_whole_file_max=round(float(np.abs(np.diff(y.mean(axis=1), 2)).max()), 5), silence_at_seam_ms=round(1000.0 * int((np.abs(three[n - 2000:n + 2000]).max(axis=1) < 1e-4).sum()) / sr, 1))
    d['ok'] = bool(min(d['seam_minus_beat_lines_db']) >= d['beat_lines_spread_db'][0] - 0.5 and max(d['seam_minus_beat_lines_db']) <= d['beat_lines_spread_db'][1] + 0.5 and d['sample_jump_at_seam'] <= d['sample_jump_near_max'] and d['kink_at_seam'] <= d['kink_whole_file_max'] * 0.5 and d['silence_at_seam_ms'] == 0 and d['kick_offset_spread_ms'] < 3 and max(pk) - min(pk) < 1 and max(beats) - min(beats) < 1.5)
    os.makedirs(os.path.join(out, 'seam'), exist_ok=True); sp = os.path.join(out, 'seam', 'menu-fon-final-v2_3-povtora.mp3'); tmp = os.path.join(out, '_s.wav'); sf.write(tmp, three, sr); subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-b:a', '128k', sp]); os.remove(tmp)
    if not L.DRAFT: L.vault(sp, 'seam')
    return d
if __name__ == '__main__':
    out = L.OUT; res = {}
    for fid, bpm in (('match-organ-1-v4', 140), ('menu-fon-final-v2', 117)): res[fid] = C.measure(os.path.join(out, fid + '.mp3'), bpm, out); print(fid, json.dumps(res[fid], ensure_ascii=False), flush=True)
    res['menu-fon-final-v2']['three_repeats'] = menu3(out); print(json.dumps(res['menu-fon-final-v2']['three_repeats'], ensure_ascii=False))
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        N.check(out, 'match-organ-1-v4')
        print('\n== орган-1 v4, каждая часть против главной темы (общий кусок: нот подряд теми же шагами; доля восьмых с той же нотой на том же месте)')
        lk = lambda st: [(s, d, L.dia(n, st)) for s, d, n in M.LK]
        mel = {'такты 1-4, заводилка': lk(0) + [(8 + s, d, n) for s, d, n in lk(-1)], 'такты 5-12, первая кричалка': K4.ONEW, 'такты 17-24, вторая кричалка (новая)': K.O2,
               'такты 29-32, заводилка': lk(0) + [(4 + s, d, n) for s, d, n in lk(-1)] + [(8 + s, d, n) for s, d, n in lk(-2)], 'для сравнения v3, такты 17-24 (тема)': P2}
        for k, m in mel.items(): print('  %s: общий кусок %d нот (круг 1), %d (круг 2); та же нота на том же месте: %s и %s' % (k, Q.lcs(m, P1), Q.lcs(m, P2), Q.same(m, P1), Q.same(m, P2)))
        print('  вторая кричалка против первой: общий кусок %d нот' % Q.lcs(K.O2, K4.ONEW))
        print('  такты 13-16 (разгон) и 25-28 (сбивка): мелодии нет, аккорды и трибуны')
        print('\n== ноты темы в готовом звуке (доля восьмых, где нота темы самая сильная / среди двух самых сильных)')
        p4 = os.path.join(out, 'match-organ-1-v4.mp3'); p3 = os.path.join(K4.K3, '..', 'music-krug4-18dec', 'match-organ-1-v3.mp3')
        sim = {'v4, такты 5-12': Q.motiv(p4, 140, [(16, P1, 1)]), 'v4, такты 17-24': Q.motiv(p4, 140, [(64, P2, 1)]), 'v3, такты 17-24 (было)': Q.motiv(p3, 140, [(64, P2, 1)]),
               'v4, такты 1-4 и 29-32': Q.motiv(p4, 140, [(0, P1[:6], 1), (112, P1[:6], 1)])}
        for k, v in sim.items(): print('  %s: %s' % (k, v))
    print(buf.getvalue()); res['theme_in_sound'] = sim
    open(os.path.join(L.RAW, 'proverka-krug5.txt'), 'w').write(buf.getvalue()); json.dump(res, open(os.path.join(out, 'zamery-krug5.json'), 'w'), ensure_ascii=False, indent=1)
