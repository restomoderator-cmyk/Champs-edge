# -*- coding: utf-8 -*-
"""Проверка меню круга 6 на трёх повторах подряд: по долям сила удара, гул между ударами, верх (выше 600 Гц) и шаг каждого от доли к доле
(обрыв = большой шаг); огибающая по 10 мс; стык файла; картинка: спектрограмма трёх повторов с отмеченными стыками, огибающая, гул и верх по долям.
Для сравнения те же мерки у menu-fon-final-v2 (круг 5).   python3 krug6_check.py -> zamery-krug6.json, seam/*_3-povtora.mp3, kartinki/*.png"""
import os, json, subprocess, warnings, numpy as np, soundfile as sf, librosa
warnings.filterwarnings('ignore')
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
import krug6 as K, krug3_lib as L, krug3_check as C
K5 = os.path.join(K.HERE, '..', '..', 'audio-draft', 'music-krug5-18dec')
def look(path, nb, name, out, save=True, lead=0.5):
    y, sr = C.load(path); n = len(y); three = np.concatenate([y, y, y]); m = three.mean(axis=1); bt = n / float(nb); dbf = lambda x: float(10 * np.log10((x ** 2).mean() + 1e-15))
    lo = L.filt(m, 'lp', 300, 4); hi = L.filt(m, 'hp', 600, 4); q = lambda x, k, a, b: dbf(x[int(n + (k + lead + a) * bt):int(n + (k + lead + b) * bt)])   # доля k считается от удара
    ks = range(-2, nb + 2)                                                       # доли второго повтора и по две соседних: оба стыка внутри
    kick = [q(lo, k, 0, .25) for k in ks]; hum = [q(lo, k, .25, 1) for k in ks]; top = [q(hi, k, 0, 1) for k in ks]; step = lambda v: [round(b - a, 1) for a, b in zip(v, v[1:])]
    ref = lo[int(n + (3 + lead) * bt):int(n + (3 + lead) * bt) + int(.12 * sr)]; off = []
    for k in range(nb):
        a = int(n + (k + lead) * bt); cs = [float((ref * lo[a + g:a + g + len(ref)]).sum()) for g in range(-440, 441, 4)]; off.append((int(np.argmax(cs)) * 4 - 440) / float(sr) * 1000)
    w = int(.01 * sr); e10 = 10 * np.log10((m[:len(m) // w * w].reshape(-1, w) ** 2).mean(axis=1) + 1e-15)
    E = np.array([[q(m, k, i / 8.0, (i + 1) / 8.0) for i in range(8)] for k in range(nb)]); med = np.median(E, axis=0); dev = np.abs(E - med).max(axis=1)      # огибающая каждой доли (восьмушками доли, 64 мс) против обычной доли
    d1 = np.abs(np.diff(m)); d2 = np.abs(np.diff(m, 2))
    d = dict(sec=round(n / float(sr), 3), samples=n, beats=nb, lufs=round(__import__('pyloudnorm').Meter(sr).integrated_loudness(y), 2),
             kick_db_by_beat=[round(v, 1) for v in kick], hum_between_kicks_db_by_beat=[round(v, 1) for v in hum], above_600hz_db_by_beat=[round(v, 1) for v in top],
             kick_step_max_db=max(abs(v) for v in step(kick)), hum_step_max_db=max(abs(v) for v in step(hum)), above_600hz_step_max_db=max(abs(v) for v in step(top)),
             hum_range_db=[round(min(hum), 1), round(max(hum), 1)], kick_range_db=[round(min(kick), 1), round(max(kick), 1)], above_600hz_range_db=[round(min(top), 1), round(max(top), 1)],
             kick_offset_spread_ms=round(max(off) - min(off), 1), env64ms_deviation_from_usual_beat_db_by_beat=[round(float(v), 1) for v in dev], env64ms_worst_deviation_db=round(float(dev.max()), 1),
             sample_jump_at_seam=round(float(d1[n - 1]), 5), sample_jump_near_max=round(float(max(d1[n - 2000:n - 1].max(), d1[n:n + 2000].max())), 5),
             kink_at_seam=round(float(d2[n - 3:n + 1].max()), 5), kink_whole_file_max=round(float(np.abs(np.diff(y.mean(axis=1), 2)).max()), 5), silence_at_seam_ms=round(1000.0 * int((np.abs(three[n - 2000:n + 2000]).max(axis=1) < 1e-4).sum()) / sr, 1))
    d['ok'] = bool(d['kick_step_max_db'] <= 0.5 and d['hum_step_max_db'] <= 1.0 and d['kick_offset_spread_ms'] < 3 and d['silence_at_seam_ms'] == 0 and d['sample_jump_at_seam'] <= d['sample_jump_near_max'] and d['kink_at_seam'] <= 0.1 * d['kink_whole_file_max'])
    if save:
        os.makedirs(os.path.join(out, 'seam'), exist_ok=True); sp = os.path.join(out, 'seam', name + '_3-povtora.mp3'); tmp = os.path.join(out, '_s.wav'); sf.write(tmp, three, sr); subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-b:a', '128k', sp]); os.remove(tmp)
        if not L.DRAFT: L.vault(sp, 'seam')
    os.makedirs(os.path.join(out, 'kartinki'), exist_ok=True); T = len(m) / float(sr); fig, ax = plt.subplots(4, 1, figsize=(15, 13), sharex=True)
    S = librosa.amplitude_to_db(np.abs(librosa.stft(m, n_fft=8192, hop_length=512)), ref=1.0); f = librosa.fft_frequencies(sr=sr, n_fft=8192)
    for a_, fmax, ttl, vmin in ((ax[0], 400, 'Низ, до 400 Гц (удары и гул баса)', -75), (ax[1], 6000, 'Вся полоса до 6 кГц (верхний шум)', -110)):
        a_.imshow(S[f <= fmax], origin='lower', aspect='auto', extent=[0, T, 0, fmax], cmap='magma', vmin=vmin, vmax=S.max()); a_.set_ylabel('Гц'); a_.set_title(name + ': три повтора подряд. ' + ttl)
    ax[2].plot(np.arange(len(e10)) * .01, e10, lw=.6, color='#333'); ax[2].set_ylabel('дБ'); ax[2].set_title('Громкость окнами по 10 мс'); ax[2].set_ylim(e10.max() - 35, e10.max() + 2)
    tb = [(k + lead + .5) * bt / sr for k in range(3 * nb - 1)]; allq = lambda x, a, b: [dbf(x[int((k + lead + a) * bt):int((k + lead + b) * bt)]) for k in range(3 * nb - 1)]
    ax[3].plot(tb, allq(lo, 0, .25), 'o-', ms=3, label='удар (первая четверть доли, ниже 300 Гц)'); ax[3].plot(tb, allq(lo, .25, 1), 'o-', ms=3, label='гул между ударами (ниже 300 Гц)'); ax[3].plot(tb, np.array(allq(hi, 0, 1)) + 25, 'o-', ms=3, label='верх, выше 600 Гц (поднят на 25 дБ)')
    ax[3].set_ylabel('дБ'); ax[3].set_xlabel('секунды'); ax[3].set_title('По долям'); ax[3].legend(loc='lower right', fontsize=8); ax[3].grid(alpha=.3)
    for a_ in ax:
        for k in (1, 2): a_.axvline(k * n / float(sr), color='#19c2ff', lw=1.6, ls='--')
    ax[0].text(n / float(sr), 405, 'стык', color='#0a7fb0', ha='center', va='bottom'); ax[0].text(2 * n / float(sr), 405, 'стык', color='#0a7fb0', ha='center', va='bottom')
    fig.tight_layout(); pp = os.path.join(out, 'kartinki', name + '_3-povtora.png'); fig.savefig(pp, dpi=80); plt.close(fig)
    if not L.DRAFT: L.vault(pp, 'kartinki')
    return d
if __name__ == '__main__':
    out = L.OUT; res = {}
    for fid, (b0, nb, xb) in K.VAR.items():
        res[fid] = C.measure(os.path.join(out, fid + '.mp3'), 117, out); res[fid].pop('seam'); info = {}   # мерка стыка из krug3_check здесь не годится: граница файла не на ударе
        K.menu_long(b0, nb, xb, info=info); res[fid]['loop'] = info; res[fid]['three_repeats'] = look(os.path.join(out, fid + '.mp3'), nb, fid, out, lead=info['file_starts_beats_before_kick'])
    res['menu-fon-final-v2 (круг 5, для сравнения)'] = dict(three_repeats=look(os.path.join(K5, 'menu-fon-final-v2.mp3'), 24, 'menu-fon-final-v2-dlya-sravneniya', out, save=False, lead=0.0))
    for k, v in res.items():
        print('==', k); [print('  ', a, b) for a, b in v['three_repeats'].items()]
        if 'lufs' in v: print('   mp3:', v['lufs'], v['true_peak_db'], v['kb'], v['share_below_150'], v['share_above_4k'], v['loudness_by_2bars'])
    json.dump(res, open(os.path.join(out, 'zamery-krug6.json'), 'w'), ensure_ascii=False, indent=1)
