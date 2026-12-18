# -*- coding: utf-8 -*-
"""Музыка игры, круг 5 (18 декабря 2026, поздний вечер): по отзыву владельца на круг 4 (audio-draft/music-krug4-18dec/krug4.md).
menu-fon-final-v2: петля только из бита, с 1-й по 13-ю секунду записи (доли 3-26, 6 тактов, 12,3 с). Конец записи с нарастающим звуком не входит.
                   Источник тот же (мастер menu-8t-v2), ничего не добавлено, сжатия нет, громкость -23,5 LUFS.
match-organ-1-v4:  тема убрана и из середины-финала (такты 17-24): вместо неё вторая кричалка полным органом. Остальное как в v3.
python3 krug5.py [id ...]      черновой прогон: KRUG3_DRAFT=папка"""
import os, sys, numpy as np, soundfile as sf
import krug3_lib as L
import krug4 as K4
from krug3_lib import Song, TH, chord, fold, filt, lvl, dia, A4, E4, C5, B4, G4, F4, F5, D5, E5, Gs4
from krug3_match import drum, claps, stomps, organ_mix, LK
HERE = os.path.dirname(os.path.abspath(__file__))
L.VAULT = os.environ.get('KRUG5_VAULT') or '/home/user/champs-edge-files/Музыка/Музыка игры, круг 5 (18.12.2026 22-47)'
if not L.DRAFT: L.OUT = os.path.join(HERE, '..', '..', 'audio-draft', 'music-krug5-18dec'); L.RAW = os.path.join(L.OUT, 'raw')
SR = L.SR

# ---------- орган 1, v4 ----------
# Вторая кричалка (такты 17-24, полный орган): нечётный такт зов со скачком на квинту вверх, чётный ответ пробежкой вниз. По аккордам темы Am Am G G F F Em Em.
RA = ((0, .45), (.5, .45), (1, .9), (2, .45), (2.5, .45), (3, .9)); RB = ((0, .45), (.5, .45), (1, .45), (1.5, .45), (2, .9), (3, .9))
O2N = [(A4, A4, E5, C5, E5, A4), (E5, D5, C5, B4, C5, A4), (G4, G4, D5, B4, D5, G4), (D5, C5, B4, A4, B4, G4),
       (A4, A4, F5, C5, F5, A4), (F5, E5, D5, C5, D5, C5), (G4, G4, E5, B4, E5, G4), (E5, D5, B4, G4, B4, E4)]
O2 = [(4 * i + s, d, n) for i, ns in enumerate(O2N) for (s, d), n in zip(RA if i % 2 == 0 else RB, ns)]
def organ1v4():
    S = Song('match-organ-1-v4', 140, 32, seed=51)
    prog = [(0, 'm'), (0, 'm'), (-2, 'M'), (-2, 'M')] + TH + [(-4, 'M'), (-2, 'M'), (-5, 'M'), (-5, 'M')] + TH + [(0, 'm')] * 4 + [(0, 'm'), (-2, 'M'), (-4, 'M'), (-5, 'M')]
    lk = lambda at, st, v=100: [(at + s, d, dia(n, st), v) for s, d, n in LK]
    rh = lk(0, 0) + lk(8, -1) + [(16 + s, d, n, 102 if s % 4 in (0, 1.5) else 94) for s, d, n in K4.ONEW] + [(64 + s, d, n, 106 if d > .5 else 98) for s, d, n in O2]
    rh += [(60 + s, d, n, 104) for s, d, n in [(0, .45, E4), (.5, .45, Gs4), (1, .45, B4), (1.5, .45, D5), (2, 1.9, E5)]]
    rh += [(110 + i * .25, .25, 61 + i, 70 + 4 * i) for i in range(8)]
    rh += lk(112, 0, 104) + lk(116, -1, 104) + lk(120, -2, 104) + [(124 + s, d, n, 106) for s, d, n in [(0, .4, E4), (.5, .4, E4), (1, .4, E4), (1.5, .9, Gs4), (2.5, .4, B4), (3, .9, Gs4)]]
    lh, ped, st, cl, dr = [], [], [], [], []
    bounce = lambda b, r: [(b + i * .5, .42, r - 12 + (12 if i % 2 else 0), 100 if i % 2 == 0 else 82) for i in range(8)]
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; r = 45 + o; c = chord(57 + o, q)
        if bar < 4:
            ped += bounce(b, r); dr += [(b + i, .2, 36, 110) for i in range(4)] + [(b + i + .5, .1, 42, 56) for i in range(4)]
            if bar % 2 == 0: lh += [(b + t, .3, n, 96) for t in (0, 1.5, 3) for n in c]
            else: cl += [(b + t, v) for t, v in ((0, .9), (1, .9), (2, 1), (2.5, .9), (3, 1))]; dr += [(b + 1, .2, 38, 96), (b + 3, .2, 38, 100)]
            if bar == 3: dr += [(b + 3 + i * .25, .2, 38, 80 + 8 * i) for i in range(4)]
        elif bar < 12 or 16 <= bar < 24:
            big = bar >= 16; last = bar in (11, 23)
            lh += [(b + t, 0.24, n, 96 if t % 1 else 100) for t in ((.5, 1.5, 2.5, 3.5) if not last else (.5, 1.5, 2, 2.5, 3, 3.5)) for n in c]
            ped += bounce(b, r)
            if big: rh += [(64 + s, d - .06, fold(n2, n - 9), 72) for s, d, n in O2 if d > .5 and int((64 + s) // 4) == bar for n2 in c[:2]]      # полный орган: под долгими нотами тоны аккорда
            drum(dr, b, 'chorus' if big else 'punk', 'snare8' if bar in (7, 19) else ('toms' if last else None), crash=bar % 2 == 0 if big else bar % 4 == 0)
            st += [(b, 1), (b + .5, .9), (b + 2, 1), (b + 2.5, .9)]; cl += [(b + 1, 1), (b + 3, 1)] + ([(b + 2.5, .8), (b + 3.5, .9)] if big and bar % 2 else [])
        elif bar < 16:
            k = bar - 12
            if k < 3: lh += [(b + i * .5, .3, n + (12 if k == 2 else 0), 84 + 4 * k + (6 if i % 2 == 0 else 0)) for i in range(8) for n in c]
            else: lh += [(b, .4, n, 100) for n in c] + [(b + 2, 1.9, n, 104) for n in c]
            ped += [(b + i * .5, .42, r - 12, 96) for i in range(8)]; drum(dr, b, None, 'build' if k < 3 else 'roll')
            cl += [(b + i, .8) for i in range(4)] if k == 0 else ([(b + i * .5, .75 + .03 * i) for i in range(8)] if k < 3 else [(b + i * .25, .5 + .035 * i) for i in range(16)])
        elif bar < 28:
            st += [(b, 1.5), (b + .5, 1.4), (b + 2, 1.5), (b + 2.5, 1.4)]; cl += [(b + 1, 1.5), (b + 3, 1.5)]; dr += [(b + t, .2, 36, 114) for t in (0, .5, 2, 2.5)]
            if bar >= 26: ped += bounce(b, r); cl += [(b + 1.5, 1.1), (b + 3.5, 1.2)]
            if bar == 27: dr += [(b + 2 + i * .25, .2, 38, 64 + 7 * i) for i in range(8)]
        else:
            lh += [(b + t, .3, n, 98) for t in (0, 1.5, 3) for n in c]; ped += bounce(b, r)
            drum(dr, b, 'chorus', 'toms' if bar == 31 else None, crash=True); cl += [(b + 1, 1), (b + 3, 1)]; st += [(b, 1), (b + 2, 1)]
    d_ = filt(S.fs('barabany', dr, drums=True, human=(3, 4)), 'lp', 6500)
    return organ_mix(S, rh, lh, ped, [lvl(d_, -2), lvl(stomps(S, st), -9), lvl(claps(S, cl), -4)], ped_db=-3.5, room=(1.2, 0.12))

# ---------- меню: только бит ----------
BEAT = 60.0 / 117 * SR + 112 / 24.0          # доля записи в отсчётах: запись идёт чуть медленнее 117 (за 24 доли набегает 112 отсчётов, 2,5 мс), замерено по ударам
B0, NB = 2, 24                               # петля: с доли 3 (1,03 с) 24 доли = 6 тактов, до 13,33 с
def menu_bit(lufs=-23.5):
    """Петля = доли 3-26 мастера menu-8t-v2. В записи бит одинаков на каждой доле, а поверх медленно нарастают гул баса и верхний звук, к концу он и мешал.
    Чтобы на стыке нарастание не обрывалось, конец петли возвращается к состоянию начала: последние 0,6 доли взяты из записи прямо перед началом петли (доля 2),
    переход к ним: низ (ниже 300 Гц) за 60 мс в самом тихом месте между ударами, верх (выше 300 Гц) плавно за 1,25 доли. Сам стык файла после этого обычное продолжение записи."""
    fl, sr = sf.read(os.path.join(K4.K3V, 'mastera', 'menu-8t-v2.flac')); assert sr == SR
    s = int(round(B0 * BEAT)); N = int(round(NB * BEAT)); body = fl[s:s + N].copy(); pre = fl[s - N:s] if s >= N else np.concatenate([np.zeros((N - s, 2)), fl[:s]])   # pre[t]: запись перед началом петли, приложенная к концу
    t = np.arange(N); ramp = lambda a, b: np.clip((t - a) / float(b - a), 0, 1); cs = lambda x: (0.5 - 0.5 * np.cos(np.pi * x))[:, None]
    c = N - 0.62 * BEAT; wl = cs(ramp(c - 0.03 * SR, c + 0.03 * SR)); wh = cs(ramp(N - 1.75 * BEAT, N - 0.5 * BEAT))
    lo = lambda y: filt(y, 'lp', 300, 4)
    pad = np.concatenate([fl[s - int(2 * BEAT):s], body, fl[s + N:s + N + SR]]); k = int(2 * BEAT); bl = lo(pad)[k:k + N]; bh = body - bl      # фильтр считается с запасом по краям
    padp = np.concatenate([np.zeros((SR, 2)), pre, fl[s:s + SR]]); pl = lo(padp)[SR:SR + N]; ph_ = pre - pl
    out = bl * (1 - wl) + pl * wl + bh * (1 - wh) + ph_ * wh
    return out * L.db(lufs + 19.0)

REC = {'match-organ-1-v4': organ1v4}
if __name__ == '__main__':
    os.makedirs(L.RAW, exist_ok=True)
    for fid in (sys.argv[1:] or list(REC) + ['menu-fon-final-v2']):
        if fid == 'menu-fon-final-v2': K4.finalize_quiet(menu_bit(), fid, -23.5)
        else: L.finalize(REC[fid](), fid, lufs=-18.0)
