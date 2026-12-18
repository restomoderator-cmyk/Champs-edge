# -*- coding: utf-8 -*-
"""Проверка круга 8: замеры всех файлов, для петель три повтора подряд (стык, ровность по тактам) и картинка со спектрограммой; для отбивок и пьес картинка целиком.
Для подложек под голос отдельно доля звука в полосе голоса 300-3000 Гц. Ноты партий проверяются на выход из лада и столкновения в полутон.
python3 krug8_check.py [id ...] -> zamery-krug8.json, proverka-krug8.txt, seam/*_3-povtora.mp3, kartinki/*.png"""
import os, sys, json, io, contextlib, subprocess, tempfile, warnings, numpy as np, soundfile as sf, librosa, pyloudnorm
from scipy.signal import resample_poly
warnings.filterwarnings('ignore')
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
import krug3_lib as L, krug3_check as C, krug3_noty as N, krug8 as K
dbf = lambda x: float(10 * np.log10((x ** 2).mean() + 1e-15))
def basic(p):
    y, sr = C.load(p); m = y.mean(axis=1); S = np.abs(librosa.stft(m, n_fft=4096)) ** 2; f = librosa.fft_frequencies(sr=sr, n_fft=4096); P = S.sum(axis=1); sh = lambda a, b: float(P[(f >= a) & (f < b)].sum() / P.sum())
    hi = P[f > 2500]; sm = np.convolve(hi, np.ones(41) / 41, 'same'); M = pyloudnorm.Meter(sr)
    return dict(sec=round(len(m) / float(sr), 3), kb=os.path.getsize(p) // 1024, lufs=round(float(M.integrated_loudness(y)), 2), true_peak_db=round(float(20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max())), 2),
                share_below_150=round(sh(0, 150), 3), share_150_300=round(sh(150, 300), 3), share_voice_300_3000=round(sh(300, 3000), 4), share_above_4k=round(sh(4000, 1e9), 6), share_above_8k=round(sh(8000, 1e9), 7),
                voice_band_lufs=round(float(M.integrated_loudness(L.filt(L.filt(y, 'hp', 300, 4), 'lp', 3000, 4))), 2) if len(m) > sr else None,
                tone_line_over_neighbours=round(float((hi / (sm + 1e-12)).max()), 1), tone_line_level_db=round(float(10 * np.log10(hi.max() / P.max())), 1), tone_line_hz=int(f[f > 2500][np.argmax(hi)]),
                silence_start_ms=round(1000.0 * int(np.argmax(np.abs(m) > 1e-3)) / sr, 1), end_level_db=round(dbf(m[-int(.05 * sr):]) - dbf(m), 1))
def spec(ax, m, sr, top, title, x0=0):
    Sd = librosa.amplitude_to_db(np.abs(librosa.stft(m, n_fft=4096, hop_length=512)), ref=1.0); f = librosa.fft_frequencies(sr=sr, n_fft=4096)
    ax.imshow(Sd[f <= top], origin='lower', aspect='auto', extent=[x0, x0 + len(m) / float(sr), 0, top], cmap='magma', vmin=Sd.max() - 85, vmax=Sd.max()); ax.set_title(title); ax.set_ylabel('Гц')
def pic_shot(fid, out):
    y, sr = C.load(os.path.join(out, fid + '.mp3')); m = y.mean(axis=1); fig, ax = plt.subplots(2, 1, figsize=(14, 8)); spec(ax[0], m, sr, 8000, fid + ': спектрограмма до 8 кГц')
    w = int(.01 * sr); e = 10 * np.log10((m[:len(m) // w * w].reshape(-1, w) ** 2).mean(axis=1) + 1e-15); ax[1].plot(np.arange(len(e)) * .01, e, lw=.7, color='#333'); ax[1].set_xlim(0, len(m) / float(sr)); ax[1].set_ylim(e.max() - 50, e.max() + 2); ax[1].set_title('Громкость окнами по 10 мс'); ax[1].set_ylabel('дБ'); ax[1].set_xlabel('секунды')
    os.makedirs(os.path.join(out, 'kartinki'), exist_ok=True); pp = os.path.join(out, 'kartinki', fid + '.png'); fig.tight_layout(); fig.savefig(pp, dpi=80); plt.close(fig)
def three(fid, out, bpm, nb):
    y, sr = C.load(os.path.join(out, fid + '.mp3')); n = len(y); t3 = np.concatenate([y, y, y]); m = t3.mean(axis=1); bar = n / float(nb); M = pyloudnorm.Meter(sr)
    two = 2 * bar / sr >= 0.45                                                               # громкость по тактам (окно не короче 0,4 с)
    bars = [round(float(M.integrated_loudness(t3[int(n + k * bar):int(n + (k + 1) * bar)])), 1) for k in range(-1, nb + 1)]; lo = L.filt(m, 'lp', 150, 4); mid = L.filt(L.filt(m, 'hp', 150, 4), 'lp', 2000, 4); hi = L.filt(m, 'hp', 2000, 4)
    st = lambda v: round(max(abs(b - a) for a, b in zip(v, v[1:])), 1); w = int(.05 * sr)
    def env(pos): a = int(round(pos)) - 6 * w; return np.array([dbf(m[a + i * w:a + (i + 1) * w]) for i in range(12)])
    inner = np.array([env(n + k * bar) for k in range(2, nb, 2)]); seam = env(2 * n); med = np.median(inner, axis=0)
    d1 = np.abs(np.diff(m)); d2 = np.abs(np.diff(m, 2)); S = np.abs(librosa.stft(m, n_fft=2048, hop_length=256)); fl = np.sqrt((np.maximum(np.diff(S, axis=1), 0) ** 2).sum(axis=0)); at = lambda p: float(fl[int(p / 256) - 8:int(p / 256) + 9].max())
    d = dict(samples=n, expected_samples=int(round(nb * 4 * 60.0 / bpm * sr)), loudness_by_bar_db=bars, loudness_by_bar_range_db=[min(bars), max(bars)], loudness_step_bar_to_bar_max_db=st(bars),
             seam_minus_usual_db=[round(float(v), 1) for v in seam - med], usual_spread_db=[round(float((inner - med).min()), 1), round(float((inner - med).max()), 1)],
             onset_strength_at_seam=round(at(2 * n), 2), onset_strength_at_bar_lines_min_median_max=[round(float(f(np.array([at(n + k * bar) for k in range(1, nb)]))), 2) for f in (np.min, np.median, np.max)],
             sample_jump_at_seam=round(float(d1[n - 1]), 5), sample_jump_near_max=round(float(max(d1[n - 2000:n - 1].max(), d1[n:n + 2000].max())), 5),
             kink_at_seam=round(float(d2[n - 3:n + 1].max()), 5), kink_whole_file_max=round(float(np.abs(np.diff(y.mean(axis=1), 2)).max()), 5), silence_at_seam_ms=round(1000.0 * int((np.abs(t3[n - 2000:n + 2000]).max(axis=1) < 1e-5).sum()) / sr, 1))
    d['ok'] = bool(d['samples'] == d['expected_samples'] and d['silence_at_seam_ms'] == 0 and d['sample_jump_at_seam'] <= d['sample_jump_near_max'] and d['kink_at_seam'] <= max(d['kink_whole_file_max'], 0.002)
                   and d['onset_strength_at_seam'] <= d['onset_strength_at_bar_lines_min_median_max'][2] * 1.25)      # стык не резче самой резкой тактовой черты внутри (запас 25%)
    os.makedirs(os.path.join(out, 'seam'), exist_ok=True); sp = os.path.join(out, 'seam', fid + '_3-povtora.mp3'); tmp = os.path.join(out, '_s.wav'); sf.write(tmp, t3, sr); subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-b:a', '96k' if n / sr > 45 else '128k', sp]); os.remove(tmp)
    os.makedirs(os.path.join(out, 'kartinki'), exist_ok=True); T = len(m) / float(sr); fig, ax = plt.subplots(4, 1, figsize=(16, 14)); spec(ax[0], m, sr, 5000, fid + ': три повтора подряд, спектрограмма до 5 кГц')
    z0 = n / float(sr) - 2.5; spec(ax[1], m[int(z0 * sr):int((z0 + 5) * sr)], sr, 2500, 'Первый стык крупно: 2,5 с до и 2,5 с после (хвосты нот и эха идут через стык без разрыва)', z0)
    w10 = int(.01 * sr); e10 = 10 * np.log10((m[:len(m) // w10 * w10].reshape(-1, w10) ** 2).mean(axis=1) + 1e-15); ax[2].plot(np.arange(len(e10)) * .01, e10, lw=.5, color='#333'); ax[2].set_xlim(0, T); ax[2].set_ylim(e10.max() - 40, e10.max() + 2); ax[2].set_title('Громкость окнами по 10 мс'); ax[2].set_ylabel('дБ')
    tb = [(k + .5) * bar / sr for k in range(3 * nb)]; ab = lambda x: [dbf(x[int(k * bar):int((k + 1) * bar)]) for k in range(3 * nb)]
    for x, lab in ((m, 'весь звук'), (lo, 'ниже 150 Гц'), (mid, '150-2000 Гц'), (hi, 'выше 2000 Гц')): ax[3].plot(tb, ab(x), 'o-', ms=3, label=lab)
    ax[3].set_xlim(0, T); ax[3].set_title('Громкость по тактам'); ax[3].set_ylabel('дБ'); ax[3].set_xlabel('секунды'); ax[3].legend(loc='lower right', fontsize=8, ncol=4); ax[3].grid(alpha=.3)
    for i, a_ in enumerate(ax):
        for k in ((1,) if i == 1 else (1, 2)): a_.axvline(k * n / float(sr), color='#19c2ff', lw=1.6, ls='--')
    fig.tight_layout(); fig.savefig(os.path.join(out, 'kartinki', fid + '_3-povtora.png'), dpi=70); plt.close(fig)
    return d
def noty(out, ids):
    """Ноты: вне лада и столкновения в полутон между партиями (проверка krug3_noty по папке midi)."""
    buf = io.StringIO(); tmp = tempfile.mkdtemp(); os.makedirs(os.path.join(tmp, 'raw')); os.symlink(os.path.abspath(os.path.join(out, 'midi')), os.path.join(tmp, 'raw', 'midi'))
    with contextlib.redirect_stdout(buf):
        for fid in ids:
            N.KEY[fid] = 0 if fid.startswith('pobeda') else 9; N.BARS[fid] = K.REC[fid][4]; N.check(tmp, fid)
    return buf.getvalue()
if __name__ == '__main__':
    out = L.OUT; ids = sys.argv[1:] or list(K.REC); jp = os.path.join(out, 'zamery-krug8.json'); res = json.load(open(jp)) if os.path.exists(jp) and sys.argv[1:] else {}
    for fid in ids:
        f, loop, lufs, bpm, nb, slot = K.REC[fid]; d = basic(os.path.join(out, fid + '.mp3')); d.update(bpm=bpm, bars=nb, slot=slot, loop=bool(loop), target_lufs=lufs)
        if loop: d['three_repeats'] = three(fid, out, bpm, nb)
        else: pic_shot(fid, out)
        res[fid] = d; t = d.get('three_repeats', {})
        print('%-22s %6.2f c %4d КБ  %6.2f LUFS пик %5.1f | <150: %2d%% 150-300: %2d%% голос 300-3000: %5.1f%% (%s LUFS) >4к: %.4f%% >8к: %.5f%% | линия %s на %d Гц %s дБ | %s' % (fid, d['sec'], d['kb'], d['lufs'], d['true_peak_db'], d['share_below_150'] * 100, d['share_150_300'] * 100, d['share_voice_300_3000'] * 100, d['voice_band_lufs'], d['share_above_4k'] * 100, d['share_above_8k'] * 100, d['tone_line_over_neighbours'], d['tone_line_hz'], d['tone_line_level_db'],
              ('стык %s, по тактам %s шаг %s, стык-обычное %s при %s, удар %s/%s' % ('ок' if t['ok'] else 'ПРОВЕРИТЬ', t['loudness_by_bar_range_db'], t['loudness_step_bar_to_bar_max_db'], [min(t['seam_minus_usual_db']), max(t['seam_minus_usual_db'])], t['usual_spread_db'], t['onset_strength_at_seam'], t['onset_strength_at_bar_lines_min_median_max'][2])) if loop else 'начало %s мс, конец %s дБ' % (d['silence_start_ms'], d['end_level_db'])), flush=True)
    json.dump(res, open(jp, 'w'), ensure_ascii=False, indent=1); txt = noty(out, ids); open(os.path.join(out, 'proverka-krug8.txt'), 'w').write(txt); print(txt)
