# -*- coding: utf-8 -*-
"""Проверка петель круга 3: длина, громкость, пик, доли по полосам (ниже 150 Гц, 150-2000 Гц для динамика телефона, выше 4 кГц),
тональный писк выше 2,5 кГц, ровность громкости по тактам, стык (петля склеена дважды, мерки как в zhanry_check.py).
python3 krug3_check.py [папка]  -> zamery.json и seam/*_seam.mp3 (6 с до стыка и 6 с после)"""
import os, sys, json, subprocess, warnings, numpy as np, librosa, soundfile as sf, pyloudnorm
from scipy.signal import resample_poly
warnings.filterwarnings('ignore')
import krug3_lib as L
BPM = {'menu-final': 117, 'menu-zapas': 117, 'dvor-den': 122, 'dvor-vecher': 90, 'dvor-azart': 132,
       'match-rok-1': 132, 'match-rok-2': 140, 'match-rok-3': 124, 'match-organ-1': 126, 'match-organ-2': 118, 'match-organ-3': 136,
       'menu-8t-v2': 117, 'menu-16t-v2': 117, 'dvor-azart-v2': 148, 'match-rok-1-v2': 132, 'match-rok-3-v2': 124, 'match-organ-1-v2': 140, 'match-organ-2-v2': 132, 'match-organ-3-v2': 136}
def load(p):
    tmp = p + '_d.wav'; subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', p, '-ar', '44100', tmp]); y, sr = sf.read(tmp); os.remove(tmp); return y, sr
def measure(p, bpm, out=None):
    y, sr = load(p); mono = y.mean(axis=1); n = len(mono); bar = 4 * 60.0 / bpm; bars = int(round(n / sr / bar))
    S = np.abs(librosa.stft(mono, n_fft=4096)) ** 2; f = librosa.fft_frequencies(sr=sr, n_fft=4096); P = S.sum(axis=1)
    hi = P[f > 2500]; sm = np.convolve(hi, np.ones(41) / 41, 'same'); m = pyloudnorm.Meter(sr)
    sh = lambda lo, hi_: float(P[(f >= lo) & (f < hi_)].sum() / P.sum())
    two_s = np.concatenate([y, y]); bl = []; bm = []
    for b in range(0, bars - 1, 2):                                                        # громкость по парам тактов (окно не короче 3 с)
        a = int(b * bar * sr); seg = two_s[a:a + int(2 * bar * sr)]; bl.append(m.integrated_loudness(seg) if len(seg) > 0.5 * sr else 0)
        Q = (np.abs(librosa.stft(seg.mean(axis=1), n_fft=4096)) ** 2).sum(axis=1); bm.append(10 * np.log10(Q[(f >= 150) & (f < 2000)].sum() / len(seg) + 1e-12))
    d = dict(sec=round(n / sr, 3), bpm=bpm, bars=bars, bars_sec=round(bars * bar, 3), kb=os.path.getsize(p) // 1024, lufs=round(m.integrated_loudness(y), 2),
             true_peak_db=round(float(20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max())), 2),
             share_below_150=round(sh(0, 150), 3), share_150_2000=round(sh(150, 2000), 3), share_150_600=round(sh(150, 600), 3), share_above_4k=round(sh(4000, 1e9), 5), share_above_8k=round(sh(8000, 1e9), 6),
             phone_band_lufs=None, centroid_hz=int((P * f).sum() / P.sum()),
             loudness_by_2bars=[round(float(v), 1) for v in bl], loudness_by_2bars_min_max=[round(min(bl), 1), round(max(bl), 1)], phone_band_by_2bars_spread_db=round(max(bm) - min(bm), 1),
             tone_line_over_neighbours=round(float((hi / (sm + 1e-12)).max()), 1), tone_line_level_db=round(float(10 * np.log10(hi.max() / P.max())), 1), tone_line_hz=int(f[f > 2500][np.argmax(hi)]))
    ph = L.filt(L.filt(y, 'hp', 300, 4), 'lp', 5000, 4); d['phone_band_lufs'] = round(m.integrated_loudness(ph), 2)      # как это примерно слышно на динамике телефона (ниже 300 Гц он не играет)
    two = np.concatenate([mono, mono]); hop = 256; flux = librosa.onset.onset_strength(y=two, sr=sr, hop_length=hop)
    def at(t): i = int(t * sr / hop); return float(flux[max(i - 8, 0):i + 9].max())
    def step(t): i = int(t * sr); a = two[i - int(.15 * sr):i]; b = two[i:i + int(.15 * sr)]; return float(abs(10 * np.log10((b ** 2).mean() / (a ** 2).mean())))
    T = n / sr; inner = [T - k * bar for k in range(1, bars)]
    s = dict(flux_at_seam=round(at(T), 2), flux_at_bar_lines_median=round(float(np.median([at(t) for t in inner])), 2), flux_at_bar_lines_max=round(max(at(t) for t in inner), 2),
             level_step_db=round(step(T), 2), level_step_bar_lines_max_db=round(max(step(t) for t in inner), 2),
             sample_jump=round(float(abs(two[n] - two[n - 1])), 5), sample_jump_typical_max=round(float(np.abs(np.diff(mono)).max()), 5))
    s['ok'] = bool(s['flux_at_seam'] <= s['flux_at_bar_lines_max'] * 1.25 and s['level_step_db'] <= s['level_step_bar_lines_max_db'] + 1 and s['sample_jump'] <= s['sample_jump_typical_max'])
    d['seam'] = s
    if out:
        fid = os.path.basename(p)[:-4]; os.makedirs(os.path.join(out, 'seam'), exist_ok=True); sp = os.path.join(out, 'seam', fid + '_seam.mp3')
        if not os.path.exists(sp) or L.DRAFT:
            tmp = os.path.join(out, '_s.wav'); sf.write(tmp, np.concatenate([y[-6 * sr:], y[:6 * sr]]), sr); subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-b:a', '128k', sp]); os.remove(tmp)
            if not L.DRAFT: L.vault(sp, 'seam')
    return d
if __name__ == '__main__':
    out = (sys.argv[1] if len(sys.argv) > 1 else '') or L.OUT; res = {}
    for fid in (sys.argv[2:] or BPM):
        p = os.path.join(out, fid + '.mp3')
        if not os.path.exists(p): continue
        res[fid] = measure(p, BPM[fid], out); print(fid, json.dumps(res[fid], ensure_ascii=False), flush=True)
    if len(sys.argv) <= 2: json.dump(res, open(os.path.join(out, 'zamery.json'), 'w'), ensure_ascii=False, indent=1)
    elif sys.argv[2].endswith('-v2') and not L.DRAFT: json.dump(res, open(os.path.join(out, 'zamery-v2.json'), 'w'), ensure_ascii=False, indent=1)
