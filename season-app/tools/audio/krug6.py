# -*- coding: utf-8 -*-
"""Музыка игры, круг 6 (18 декабря 2026, ночь): меню. Владелец на слух: у menu-fon-final-v2 «обрыв идёт, надо получше свести».
Причина: в записи поверх одинаковых ударов медленно нарастают гул баса и верхний шум, а в v2 низ возвращался к началу за 60 мс (гул падал на 6 дБ разом).
Теперь возврат долгий, на целых долях: конец петли и запись перед её началом звучат вместе, одно плавно уходит, другое приходит (сумма весов 1: удары совпадают
и остаются той же силы, гул и шум перетекают, а где они не совпадают, веса чуть больше, чтобы громкость не проседала). Длина петли подобрана по совпадению ударов.
Граница файла стоит посередине между ударами (петля начинается с полудоли тихого гула, потом первый удар), 320 кбит/с: так сжатие mp3 не оставляет следа на стыке. Источник тот же (мастер menu-8t-v2), ничего не добавлено, сжатия нет.
menu-fon-final-v3a: 6 тактов (2,05-14,36 с записи), возврат за 4 доли (2 с).
menu-fon-final-v3b: 4 такта (4,10-12,31 с записи), возврат за 8 долей (4 с), нарастания почти не остаётся.
python3 krug6.py [id ...]      черновой прогон: KRUG3_DRAFT=папка"""
import os, sys, numpy as np, soundfile as sf
import krug3_lib as L
import krug4 as K4
HERE = os.path.dirname(os.path.abspath(__file__))
L.VAULT = os.environ.get('KRUG6_VAULT') or '/home/user/champs-edge-files/Музыка/Музыка игры, круг 6 (18.12.2026 22-54)'
if not L.DRAFT: L.OUT = os.path.join(HERE, '..', '..', 'audio-draft', 'music-krug6-18dec'); L.RAW = os.path.join(L.OUT, 'raw')
SR = L.SR; BEAT = 60.0 / 117 * SR + 112 / 24.0
VAR = {'menu-fon-final-v3a': (4, 24, 4), 'menu-fon-final-v3b': (8, 16, 8)}       # с какой доли записи (от нуля), сколько долей, за сколько долей возврат
def menu_long(b0, nb, xb, lufs=-23.5, info=None):
    fl, sr = sf.read(os.path.join(K4.K3V, 'mastera', 'menu-8t-v2.flac')); assert sr == SR
    s = int(round(b0 * BEAT)); X = int(round(xb * BEAT)); N0 = int(round(nb * BEAT)); lo = L.filt(fl.mean(axis=1), 'lp', 300, 4); assert s >= X and s + N0 + 400 <= len(fl)
    B = lo[s - X:s]; cc = {}
    for g in range(-300, 301):                                                   # длина петли: при какой конец петли лучше всего совпадает с записью перед началом
        A = lo[s + N0 + g - X:s + N0 + g]; cc[g] = float((A * B).sum() / np.sqrt((A * A).sum() * (B * B).sum()))
    g = max(cc, key=cc.get); N = N0 + g
    A = fl[s + N - X:s + N]; Bp = fl[s - X:s]; w = np.arange(X) / float(X)
    # Насколько конец петли и запись перед началом совпадают в каждом месте доли: удар совпадает почти полностью, гул между ударами нет.
    # Где совпадает, веса складываются в 1 (удар той же силы); где нет, веса чуть больше, чтобы гул в середине перехода не проседал (мощность сохраняется).
    nbins = 32; pos = (np.arange(X) % BEAT) / BEAT; bi = np.minimum((pos * nbins).astype(int), nbins - 1); am, bm = A.mean(axis=1), Bp.mean(axis=1); c = np.zeros(nbins)
    for i in range(nbins): k = bi == i; c[i] = (am[k] * bm[k]).sum() / np.sqrt((am[k] ** 2).sum() * (bm[k] ** 2).sum())
    c = np.clip(np.convolve(np.concatenate([c[-2:], c, c[:2]]), np.ones(3) / 3.0, 'same')[2:-2], 0, 1); cs = np.interp(pos * nbins, np.arange(nbins + 1) + .5, np.concatenate([c, c[:1]]), period=nbins)
    norm = np.sqrt((1 - w) ** 2 + w ** 2 + 2 * w * (1 - w) * cs)
    out = fl[s:s + N].copy(); out[N - X:] = A * ((1 - w) / norm)[:, None] + Bp * (w / norm)[:, None]
    mo = np.abs(out).max(axis=1); r0 = int(round(0.5 * BEAT)); cand = np.arange(N - r0 - int(.1 * BEAT), N - r0 + int(.1 * BEAT)); sc = np.array([mo[i - 24:i + 24].mean() for i in cand])
    cut = int(cand[np.argmin(sc)]); out = np.roll(out, N - cut, axis=0)           # и именно там, где звук проходит через ноль: mp3 начинает файл с нуля                           # граница файла посередине между ударами, в самом тихом месте: там сжатие mp3 не оставляет следа (на ударе оставляет)
    if info is not None: info.update(start_sec=round(s / float(SR), 3), end_sec=round((s + N) / float(SR), 3), samples=N, fade_sec=round(X / float(SR), 3), length_shift_samples=g, corr_end_vs_before_start=round(cc[g], 3), corr_by_position_in_beat=[round(float(v), 2) for v in c], file_starts_beats_before_kick=round((N - cut) / BEAT, 3))
    print('петля %.2f-%.2f с, возврат %.2f с, сдвиг длины %d отсч., совпадение %.3f' % (s / float(SR), (s + N) / float(SR), X / float(SR), g, cc[g]))
    return out * L.db(lufs + 19.0)
if __name__ == '__main__':
    os.makedirs(L.RAW, exist_ok=True)
    for fid in (sys.argv[1:] or list(VAR)): K4.finalize_quiet(menu_long(*VAR[fid]), fid, -23.5, kbps=320)
