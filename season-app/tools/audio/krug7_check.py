# -*- coding: utf-8 -*-
"""Проверка круга 7 (новая музыка меню): замеры, ровность по тактам, ноты, сходство с темой, три повтора подряд и картинка со спектрограммой и стыками.
python3 krug7_check.py -> zamery-krug7.json, raw/proverka-krug7.txt, seam/*_3-povtora.mp3, kartinki/*.png"""
import os, json, io, contextlib, subprocess, warnings, numpy as np, soundfile as sf, librosa, pyloudnorm
warnings.filterwarnings('ignore')
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
import krug7 as K, krug4_check as Q, krug3_lib as L, krug3_check as C, krug3_noty as N
from krug3_lib import P1, P2
import importlib; importlib.reload(K)      # krug4 при импорте ставит свои папки, вернуть папки круга 7
BPM = {'menu-nov-a': 117, 'menu-nov-b': 104}
for f in BPM: N.KEY[f] = 9; N.BARS[f] = 16
def three(fid, out):
    y, sr = C.load(os.path.join(out, fid + '.mp3')); n = len(y); t3 = np.concatenate([y, y, y]); m = t3.mean(axis=1); bar = n / 16.0; dbf = lambda x: float(10 * np.log10((x ** 2).mean() + 1e-15)); M = pyloudnorm.Meter(sr)
    bars = [round(float(M.integrated_loudness(t3[int(n + k * bar):int(n + (k + 1) * bar)])), 1) for k in range(-1, 17)]; lo = L.filt(m, 'lp', 150, 4); mid = L.filt(L.filt(m, 'hp', 150, 4), 'lp', 2000, 4); hi = L.filt(m, 'hp', 2000, 4)
    band = lambda x: [round(dbf(x[int(n + k * bar):int(n + (k + 1) * bar)]), 1) for k in range(-1, 17)]; bl, bm, bh = band(lo), band(mid), band(hi); st = lambda v: round(max(abs(b - a) for a, b in zip(v, v[1:])), 1)
    w = int(.05 * sr)                                                              # хвосты через стык: 6 окон по 50 мс до и после каждой границы такта
    def env(pos): a = int(round(pos)) - 6 * w; return np.array([dbf(m[a + i * w:a + (i + 1) * w]) for i in range(12)])
    inner = np.array([env(n + k * bar) for k in (2, 4, 6, 8, 10, 12, 14)]); seam = env(2 * n); med = np.median(inner, axis=0)       # сравнение с границами пар тактов (смена аккорда)
    d1 = np.abs(np.diff(m)); d2 = np.abs(np.diff(m, 2)); S = np.abs(librosa.stft(m, n_fft=2048, hop_length=256)); fl = np.sqrt((np.maximum(np.diff(S, axis=1), 0) ** 2).sum(axis=0)); at = lambda p: float(fl[int(p / 256) - 8:int(p / 256) + 9].max())
    d = dict(sec=round(n / float(sr), 3), samples=n, expected_samples=int(round(16 * 4 * 60.0 / BPM[fid] * sr)), loudness_by_bar_db=bars, loudness_by_bar_range_db=[min(bars), max(bars)], loudness_step_bar_to_bar_max_db=st(bars),
             below_150hz_by_bar_range_db=[min(bl), max(bl)], band_150_2000_by_bar_range_db=[min(bm), max(bm)], above_2000hz_by_bar_range_db=[min(bh), max(bh)], band_steps_max_db=dict(low=st(bl), mid=st(bm), high=st(bh)),
             seam_env50ms_db=[round(float(v), 1) for v in seam], chord_change_lines_median_env50ms_db=[round(float(v), 1) for v in med], seam_minus_usual_db=[round(float(v), 1) for v in seam - med],
             usual_spread_db=[round(float((inner - med).min()), 1), round(float((inner - med).max()), 1)],
             onset_strength_at_seam=round(at(2 * n), 2), onset_strength_at_bar_lines_min_median_max=[round(float(f(np.array([at(n + k * bar) for k in range(1, 16)]))), 2) for f in (np.min, np.median, np.max)],
             sample_jump_at_seam=round(float(d1[n - 1]), 5), sample_jump_near_max=round(float(max(d1[n - 2000:n - 1].max(), d1[n:n + 2000].max())), 5),
             kink_at_seam=round(float(d2[n - 3:n + 1].max()), 5), kink_whole_file_max=round(float(np.abs(np.diff(y.mean(axis=1), 2)).max()), 5), silence_at_seam_ms=round(1000.0 * int((np.abs(t3[n - 2000:n + 2000]).max(axis=1) < 1e-5).sum()) / sr, 1))
    d['ok'] = bool(d['samples'] == d['expected_samples'] and d['silence_at_seam_ms'] == 0 and d['sample_jump_at_seam'] <= d['sample_jump_near_max'] and d['kink_at_seam'] <= 0.5 * d['kink_whole_file_max']
                   and d['onset_strength_at_seam'] <= d['onset_strength_at_bar_lines_min_median_max'][2] * 1.1 and min(d['seam_minus_usual_db']) >= d['usual_spread_db'][0] - 1 and max(d['seam_minus_usual_db']) <= d['usual_spread_db'][1] + 1 and d['loudness_step_bar_to_bar_max_db'] <= 1.5)
    os.makedirs(os.path.join(out, 'seam'), exist_ok=True); sp = os.path.join(out, 'seam', fid + '_3-povtora.mp3'); tmp = os.path.join(out, '_s.wav'); sf.write(tmp, t3, sr); subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-b:a', '128k', sp]); os.remove(tmp)
    os.makedirs(os.path.join(out, 'kartinki'), exist_ok=True); T = len(m) / float(sr); fig, ax = plt.subplots(4, 1, figsize=(16, 14))
    Sd = librosa.amplitude_to_db(np.abs(librosa.stft(m, n_fft=4096, hop_length=512)), ref=1.0); f = librosa.fft_frequencies(sr=sr, n_fft=4096)
    ax[0].imshow(Sd[f <= 5000], origin='lower', aspect='auto', extent=[0, T, 0, 5000], cmap='magma', vmin=Sd.max() - 85, vmax=Sd.max()); ax[0].set_title(fid + ': три повтора подряд, спектрограмма до 5 кГц'); ax[0].set_ylabel('Гц')
    z0, z1 = n / float(sr) - 2.5, n / float(sr) + 2.5; i0, i1 = int(z0 * sr / 512), int(z1 * sr / 512)
    ax[1].imshow(Sd[f <= 2500][:, i0:i1], origin='lower', aspect='auto', extent=[z0, z1, 0, 2500], cmap='magma', vmin=Sd.max() - 85, vmax=Sd.max()); ax[1].set_title('Первый стык крупно: 2,5 с до и 2,5 с после (хвосты нот и эха должны идти через стык без разрыва)'); ax[1].set_ylabel('Гц')
    w10 = int(.01 * sr); e10 = 10 * np.log10((m[:len(m) // w10 * w10].reshape(-1, w10) ** 2).mean(axis=1) + 1e-15); ax[2].plot(np.arange(len(e10)) * .01, e10, lw=.5, color='#333'); ax[2].set_xlim(0, T); ax[2].set_ylim(e10.max() - 40, e10.max() + 2); ax[2].set_title('Громкость окнами по 10 мс'); ax[2].set_ylabel('дБ')
    tb = [(k + .5) * bar / sr for k in range(48)]; ab = lambda x: [dbf(x[int(k * bar):int((k + 1) * bar)]) for k in range(48)]
    for x, lab in ((m, 'весь звук'), (lo, 'ниже 150 Гц'), (mid, '150-2000 Гц'), (hi, 'выше 2000 Гц')): ax[3].plot(tb, ab(x), 'o-', ms=3, label=lab)
    ax[3].set_xlim(0, T); ax[3].set_title('Громкость по тактам (ровная фактура: линии без подъёмов и ступенек)'); ax[3].set_ylabel('дБ'); ax[3].set_xlabel('секунды'); ax[3].legend(loc='lower right', fontsize=8, ncol=4); ax[3].grid(alpha=.3)
    for i, a_ in enumerate(ax):
        for k in ((1,) if i == 1 else (1, 2)): a_.axvline(k * n / float(sr), color='#19c2ff', lw=1.6, ls='--')
    fig.tight_layout(); pp = os.path.join(out, 'kartinki', fid + '_3-povtora.png'); fig.savefig(pp, dpi=80); plt.close(fig)
    if not L.DRAFT: L.vault(sp, 'seam'); L.vault(pp, 'kartinki')
    return d
if __name__ == '__main__':
    out = L.OUT; res = {}
    for fid, bpm in BPM.items():
        res[fid] = C.measure(os.path.join(out, fid + '.mp3'), bpm, out); res[fid]['three_repeats'] = three(fid, out)
        v = res[fid]; print('==', fid, v['sec'], v['kb'], v['lufs'], v['true_peak_db'], v['share_below_150'], v['share_150_2000'], v['share_above_4k'], v['share_above_8k'], v['phone_band_lufs'], v['tone_line_over_neighbours'], v['tone_line_level_db'], v['tone_line_hz']); print('   пары тактов', v['loudness_by_2bars']); print('   стык krug3', v['seam']); [print('  ', a, b) for a, b in v['three_repeats'].items()]
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        for fid in BPM: N.check(out, fid)
        print('\n== сходство с главной темой по нотам (общий кусок: нот подряд теми же шагами; доля восьмых с той же нотой на том же месте, в первой и второй половине петли)')
        for k, m in (('A, электропиано (намёк и переклички)', sorted(K.HINT_A + K.ECHO_A)), ('B, вибрафон', sorted(K.VIB))):
            h2 = [(s - 32, d, n) for s, d, n in m if s >= 32]
            print('  %s: общий кусок %d нот (круг 1), %d (круг 2); та же нота на том же месте: первая половина %s и %s, вторая %s и %s' % (k, Q.lcs(m, P1), Q.lcs(m, P2), Q.same(m, P1), Q.same(m, P2), Q.same(h2, P1), Q.same(h2, P2)))
        print('\n== ноты темы в готовом звуке (доля восьмых, где нота темы самая сильная / среди двух самых сильных; случайный уровень на тех же аккордах около 25-35%)')
        sim = {fid: Q.motiv(os.path.join(out, fid + '.mp3'), bpm, [(0, P1, 1), (32, P2, 1)]) for fid, bpm in BPM.items()}
        for k, v in sim.items(): print('  %s: %s' % (k, v))
    print(buf.getvalue()); res['theme_in_sound'] = sim
    os.makedirs(L.RAW, exist_ok=True); open(os.path.join(L.RAW, 'proverka-krug7.txt'), 'w').write(buf.getvalue()); json.dump(res, open(os.path.join(out, 'zamery-krug7.json'), 'w'), ensure_ascii=False, indent=1)
