# -*- coding: utf-8 -*-
"""Проверка петель по жанрам: длина, громкость, пик, доля высоких, тональный писк, стык (петля склеена дважды),
совпадение мелодии и баса с нотами темы (zhanry_lib.MELODY, ROOTS). Стык считается как в tema_check.py.
python3 zhanry_check.py [файл.mp3 темп ...]  -> audio-draft/music-zhanry-18dec/zamery.json и seam/*_seam.mp3
Мелодия: звук режется на восьмые, в полосе мелодии (до-1 .. си-2 октавы) ищется самая сильная нота без учёта октавы;
считается доля восьмых, где она совпала с нотой темы (и где нота темы в двух самых сильных). Та же мерка для самой темы дана для сравнения."""
import os, sys, json, subprocess, warnings, numpy as np, librosa, soundfile as sf, pyloudnorm
from scipy.signal import resample_poly
warnings.filterwarnings('ignore')
import zhanry_lib as L
from zhanry_build import BPM
OUT = L.OUT
def load(p, offset=0, dur=None):
    tmp = os.path.join(OUT, '_d.wav'); subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', p, '-ar', '44100', tmp]); y, sr = sf.read(tmp); os.remove(tmp)
    a = int(offset * sr); return (y[a:a + int(dur * sr)] if dur else y[a:]), sr
def score_grid():
    g = [None] * 128
    for s, d, n in L.MELODY:
        for k in range(int(round(s * 2)), int(round((s + d) * 2))): g[k] = n % 12
    return g
def notes(mono, sr, bpm, bars=16):
    """Совпадение с нотами: мелодия по восьмым, бас по тактам."""
    hop = 256; C = np.abs(librosa.cqt(mono, sr=sr, hop_length=hop, fmin=librosa.note_to_hz('E1'), n_bins=84, bins_per_octave=12))   # E1 = MIDI 28
    e8 = 30.0 / bpm; g = score_grid(); top1 = top2 = tot = 0
    for k in range(bars * 8):
        if g[k % 128] is None: continue
        a = int((k * e8 + 0.25 * e8) * sr / hop); e = int(((k + 1) * e8) * sr / hop)        # первую четверть восьмой пропускаем: там атака
        band = np.median(C[60 - 28:84 - 28, a:e], axis=1); ch = np.array([band[(pc - 0) % 12::12].sum() for pc in range(12)])   # полоса C4..B5, классы от C
        order = np.argsort(ch)[::-1]; tot += 1; top1 += order[0] == g[k % 128]; top2 += g[k % 128] in order[:2]
    bass = 0; H, _ = librosa.decompose.hpss(C, margin=2.0)                                  # ударные (бочка гудит около соль-диез) убираем
    for b in range(bars):
        a = int(b * 4 * 60.0 / bpm * sr / hop); e = int((b + 1) * 4 * 60.0 / bpm * sr / hop)
        band = H[0:48 - 28, a:e].mean(axis=1); ch = np.array([band[(pc - 4) % 12::12].sum() for pc in range(12)])            # полоса E1..B2 без ударных, первый бин E
        bass += int(np.argmax(ch) == L.ROOTS[b % 16] % 12)
    return dict(melody_top1=round(top1 / tot, 3), melody_top2=round(top2 / tot, 3), eighths=tot, bass_bars_ok='%d/%d' % (bass, bars))
def measure(p, bpm, melody=True):
    y, sr = load(p); mono = y.mean(axis=1); n = len(mono); bar = 4 * 60.0 / bpm; bars = int(round(n / sr / bar))
    S = np.abs(librosa.stft(mono, n_fft=4096)) ** 2; f = librosa.fft_frequencies(sr=sr, n_fft=4096); P = S.sum(axis=1)
    hi = P[f > 2500]; sm = np.convolve(hi, np.ones(41) / 41, 'same')
    d = dict(sec=round(n / sr, 3), bpm=bpm, bars=bars, bars_sec=round(bars * bar, 3), kb=os.path.getsize(p) // 1024, lufs=round(pyloudnorm.Meter(sr).integrated_loudness(y), 2),
             true_peak_db=round(float(20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max())), 2),
             share_above_4k=round(float(P[f > 4000].sum() / P.sum()), 5), share_above_8k=round(float(P[f > 8000].sum() / P.sum()), 6),
             share_below_150=round(float(P[f < 150].sum() / P.sum()), 3), centroid_hz=int((P * f).sum() / P.sum()),
             tone_line_over_neighbours=round(float((hi / (sm + 1e-12)).max()), 1), tone_line_level_db=round(float(10 * np.log10(hi.max() / P.max())), 1),
             tone_line_hz=int(f[f > 2500][np.argmax(hi)]))
    two = np.concatenate([mono, mono]); hop = 256; flux = librosa.onset.onset_strength(y=two, sr=sr, hop_length=hop)
    def at(t): i = int(t * sr / hop); return float(flux[max(i - 8, 0):i + 9].max())
    def step(t): i = int(t * sr); a = two[i - int(.15 * sr):i]; b = two[i:i + int(.15 * sr)]; return float(abs(10 * np.log10((b ** 2).mean() / (a ** 2).mean())))
    T = n / sr; inner = [T - k * bar for k in range(1, bars)]; half = bars // 2 * bar
    def mel(t): i = int(t * sr); return librosa.power_to_db(librosa.feature.melspectrogram(y=two[i:i + 2 * sr], sr=sr, n_mels=48)).ravel()
    s = dict(flux_at_seam=round(at(T), 2), flux_at_same_place_mid_loop=round(at(T - half), 2), flux_at_bar_lines_median=round(float(np.median([at(t) for t in inner])), 2), flux_at_bar_lines_max=round(max(at(t) for t in inner), 2),
             level_step_db=round(step(T), 2), level_step_bar_lines_max_db=round(max(step(t) for t in inner), 2),
             sample_jump=round(float(abs(two[n] - two[n - 1])), 5), sample_jump_typical_max=round(float(np.abs(np.diff(mono)).max()), 5),
             after_seam_vs_mid_cycle_corr=round(float(np.corrcoef(mel(T), mel(T - half))[0, 1]), 3))
    s['ok'] = bool(s['flux_at_seam'] <= max(s['flux_at_bar_lines_max'], s['flux_at_same_place_mid_loop']) * 1.25 and s['level_step_db'] <= s['level_step_bar_lines_max_db'] + 1 and s['sample_jump'] <= s['sample_jump_typical_max'])
    d['seam'] = s
    if melody: d['notes'] = notes(mono, sr, bpm)
    fid = os.path.basename(p)[:-4]; os.makedirs(os.path.join(OUT, 'seam'), exist_ok=True); sp = os.path.join(OUT, 'seam', fid + '_seam.mp3')
    if not os.path.exists(sp) and os.path.dirname(os.path.abspath(p)) == os.path.abspath(OUT):
        tmp = os.path.join(OUT, '_s.wav'); sf.write(tmp, np.concatenate([y[-6 * sr:], y[:6 * sr]]), sr); subprocess.check_call(['ffmpeg', '-v', 'error', '-i', tmp, '-b:a', '128k', sp]); os.remove(tmp); L.vault(sp, 'seam')
    return d
if __name__ == '__main__':
    if len(sys.argv) > 1:
        for p, bpm in zip(sys.argv[1::2], sys.argv[2::2]): print(os.path.basename(p), json.dumps(measure(p, float(bpm)), ensure_ascii=False))
        sys.exit()
    res = {}
    y, sr = load(os.path.join(L.TEMA, 'tema-final-3-bez-pauzy.mp3'), 0.028 + 16 * 4 * 60 / 117.0, 16 * 4 * 60 / 117.0)
    res['_tema_takty_17_32'] = dict(notes=notes(y.mean(axis=1), sr, 117.0), note='сама главная тема той же меркой, для сравнения'); print('tema', res['_tema_takty_17_32'])
    for fid in ('menu-v1', 'menu-v2', 'dvor-8bit', 'dvor-akustika', 'match-organ', 'match-rok'):
        res[fid] = measure(os.path.join(OUT, fid + '.mp3'), BPM[fid], melody=not fid.startswith('menu')); print(fid, json.dumps(res[fid], ensure_ascii=False))
    json.dump(res, open(os.path.join(OUT, 'zamery.json'), 'w'), ensure_ascii=False, indent=1)
