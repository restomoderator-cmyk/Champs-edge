# -*- coding: utf-8 -*-
"""Проверка петель из главной темы: длина, громкость, пик, доля высоких, тональный писк, стык петли (петля склеена дважды).
python3 tema_check.py   -> audio-draft/music-tema-18dec/zamery.json и seam/*_seam.mp3 (6 с до стыка и 6 с после)"""
import os, json, subprocess, warnings, numpy as np, librosa, soundfile as sf, pyloudnorm
from scipy.signal import resample_poly
warnings.filterwarnings('ignore')
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '..', 'audio-draft', 'music-tema-18dec')
import tema_build as B
res = {}
for fid in B.REC:
    p = os.path.join(OUT, fid + '.mp3'); tmp = os.path.join(OUT, '_d.wav')
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', p, tmp]); y, sr = sf.read(tmp); os.remove(tmp)
    mono = y.mean(axis=1); n = len(mono); bpm = B.REC[fid]['bpm']; bar = 4 * 60.0 / bpm
    S = np.abs(librosa.stft(mono, n_fft=4096)) ** 2; f = librosa.fft_frequencies(sr=sr, n_fft=4096); P = S.sum(axis=1)
    hi = P[f > 2500]; sm = np.convolve(hi, np.ones(41) / 41, 'same')            # узкая линия над соседями = писк
    d = dict(sec=round(n / sr, 3), bars_16_sec=round(16 * bar, 3), lufs=round(pyloudnorm.Meter(sr).integrated_loudness(y), 2),
             true_peak_db=round(float(20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max())), 2),
             share_above_4k=round(float(P[f > 4000].sum() / P.sum()), 5), share_above_8k=round(float(P[f > 8000].sum() / P.sum()), 6),
             centroid_hz=int((P * f).sum() / P.sum()), tone_line_over_neighbours=round(float((hi / (sm + 1e-12)).max()), 1),
             tone_line_level_db=round(float(10 * np.log10(hi.max() / P.max())), 1))
    # стык: петля дважды подряд; сравниваем стык с 15 обычными границами тактов внутри
    two = np.concatenate([mono, mono]); hop = 256
    flux = librosa.onset.onset_strength(y=two, sr=sr, hop_length=hop)
    def at(t): i = int(t * sr / hop); return float(flux[max(i - 8, 0):i + 9].max())
    def step(t):                                                                    # разница громкости 150 мс до и после
        i = int(t * sr); a = two[i - int(.15 * sr):i]; b = two[i:i + int(.15 * sr)]; return float(abs(10 * np.log10((b ** 2).mean() / (a ** 2).mean())))
    def jump(t): i = int(t * sr); return float(abs(two[i] - two[i - 1]))
    T = n / sr; inner = [T - k * bar for k in range(1, 16)]
    # похожесть: 2 с после стыка против 2 с после такой же точки цикла (8 тактов раньше)
    def mel(t): i = int(t * sr); return librosa.power_to_db(librosa.feature.melspectrogram(y=two[i:i + 2 * sr], sr=sr, n_mels=48)).ravel()
    d['seam'] = dict(flux_at_seam=round(at(T), 2), flux_at_same_place_mid_loop=round(at(T - 8 * bar), 2), flux_at_bar_lines_median=round(float(np.median([at(t) for t in inner])), 2), flux_at_bar_lines_max=round(max(at(t) for t in inner), 2),
                     level_step_db=round(step(T), 2), level_step_bar_lines_max_db=round(max(step(t) for t in inner), 2),
                     sample_jump=round(jump(T), 5), sample_jump_typical_max=round(float(np.abs(np.diff(mono)).max()), 5),
                     after_seam_vs_mid_cycle_corr=round(float(np.corrcoef(mel(T), mel(T - 8 * bar))[0, 1]), 3))
    d['seam']['ok'] = bool(d['seam']['flux_at_seam'] <= max(d['seam']['flux_at_bar_lines_max'], d['seam']['flux_at_same_place_mid_loop']) * 1.25 and d['seam']['level_step_db'] <= d['seam']['level_step_bar_lines_max_db'] + 1 and d['seam']['sample_jump'] <= d['seam']['sample_jump_typical_max'])
    d['recipe'] = B.REC[fid]; res[fid] = d
    os.makedirs(os.path.join(OUT, 'seam'), exist_ok=True); sp = os.path.join(OUT, 'seam', fid + '_seam.mp3')
    if not os.path.exists(sp):
        sf.write(tmp, np.concatenate([y[-6 * sr:], y[:6 * sr]]), sr); subprocess.check_call(['ffmpeg', '-v', 'error', '-i', tmp, '-b:a', '128k', sp]); os.remove(tmp)
    print(fid, {k: v for k, v in d.items() if k != 'recipe'})
json.dump(res, open(os.path.join(OUT, 'zamery.json'), 'w'), ensure_ascii=False, indent=1)
