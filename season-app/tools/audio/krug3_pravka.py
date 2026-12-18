# -*- coding: utf-8 -*-
"""Музыка игры, круг 3, правка по отзыву владельца (18 декабря 2026). Новые файлы с окончанием -v2, старые не трогаются.
menu-8t-v2, menu-16t-v2: меню ровно как запись (hero-1, такты 1-8 и 1-16): никаких добавок и фильтров, только медленная ручка громкости и стык.
dvor-azart-v2: погоня. 148, ми минор: «галоп» боем и щётками, бегущий бас, мотив дробью вдвое быстрее, подъём по ступеням, удары-акценты.
match-organ-1-v2: то же, но 140 и плотнее: барабаны, бас восьмыми, аккорды на слабые доли, тема в рваном ритме.
match-organ-2-v2: заново. Не марш, а весёлая органная полька-кричалка в до мажоре, 132: орган зовёт, трибуны отвечают хлопками.
match-organ-3-v2: первая половина заново (рок-н-ролльные риффы и ответы вместо прямой темы), вторая как была.
match-rok-1-v2: больше рока: рифф на педали, стена аккордов в припеве, плотнее и злее гитары.
match-rok-3-v2: мелодия темы убрана: рифф, короткие ответы гитары, своя линия в связке, в финале гитары играют рифф в унисон и в терцию.
python3 krug3_pravka.py [id ...]"""
import os, sys, subprocess, numpy as np, soundfile as sf
import krug3_lib as L
L.VAULT = '/home/user/champs-edge-files/Музыка/Музыка игры, круг 3, правка (18.12.2026 15-16)'
from krug3_lib import Song, P1, P2, V1, PM, B1, TH, BR, MJ, ph, chord, fold, filt, lvl, stereo, dia, even, notch, harmo, kick, A4, E4, C5, B4, G4, F4, F5, D5, E5, Gs4
from krug3_match import drum, rock_mix, pw, claps, stomps, organ_mix, LK, RIFF
SR = L.SR; STEP = {0: 0, -2: -1, -4: -2, -5: -3}

# ---------- меню ----------
def menu(bars):
    BAR = 4 * 60.0 / 117.0; tmp = os.path.join(L.RAW, '_hero.wav'); os.makedirs(L.RAW, exist_ok=True)
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(L.TEMA, 'hero-1.mp3'), '-ar', str(SR), tmp]); y, _ = sf.read(tmp); os.remove(tmp)
    a = int(round(0.028 * SR)); n = int(round(bars * BAR * SR)); src = y[a:a + n].copy()
    x = int(0.006 * SR); src[-x:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, x)))[:, None]      # конец за 6 мс в ноль, начало записи с нуля: щелчка нет
    # ручка громкости: слышимая громкость (взвешенная, как в LUFS) в окне двух тактов; усиление одно на все частоты и меняется плавно: тембр и пульс не трогаются
    import pyloudnorm
    for _ in range(4):
        k = np.concatenate([src[::-1], src, src[::-1]])                                          # края зеркалом, не по кругу: тихое начало и громкий конец не смешиваются
        for f in pyloudnorm.Meter(SR)._filters.values(): k = f.apply_filter(k)
        w = int(2 * BAR * SR); p = (k ** 2).mean(axis=1); c = np.cumsum(np.concatenate([[0], p]))
        e = (c[w:] - c[:-w]) / w; e = np.concatenate([np.full(w // 2, e[0]), e, np.full(len(p) - len(e) - w // 2, e[-1])])
        h = np.hanning(w); e = L.fftconvolve(e, h / h.sum(), 'same')[n:2 * n]
        src = src * (10 ** (np.clip(10 * np.log10(e.mean() / e), -3, 3) / 20.0))[:, None]
    return src

# ---------- двор, азарт ----------
def azart2():
    S = Song('dvor-azart-v2', 148, 36, seed=41); tr = -5
    CL = [(-4, 'M'), (-4, 'M'), (-2, 'M'), (-2, 'M'), (0, 'm'), (0, 'm'), (-5, 'M'), (-5, 'M')]
    prog = [(0, 'm')] * 4 + [TH[0], TH[2], TH[4], TH[6]] * 2 + CL + [(0, 'm')] * 4 + TH + [(-4, 'M'), (-2, 'M'), (-5, 'M'), (-5, 'M')]
    P2m = [(s, d, (F4 if n == F5 else n)) for s, d, n in P2]
    def trem(P, at, k=1.0, v=110):                                                           # дробь: каждая нота мотива повторяется восьмыми
        o = []
        for s, d, n in P: o += [(at + s * k + j * .5, .42, n + tr, v if j == 0 else v - 16) for j in range(max(int(round(d * k * 2)), 1))]
        return o
    gt = trem(P1, 16, .5) + trem(P2, 32, .5) + trem(P2, 96)
    for b in (4, 12): gt += [(b + 2, .45, E4 + tr, 100), (b + 2.5, .45, A4 + tr, 104), (b + 3, .45, C5 + tr, 108), (b + 3.5, .45, A4 + tr, 100)]   # вступление: короткий оклик
    hp = ph(P2m, 32, tr, 98, k=.5, gap=.08) + ph(P2m, 96, tr, 96, gap=.1)
    st, bass, pc, cl = [], [], [], []
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; r = fold(45 + tr + o, 40); c = chord(fold(57 + tr + o, 52), q); rb = fold(45 + tr + o, 33); t3 = 3 if q == 'm' else 4
        brk = 20 <= bar < 24; fin = bar >= 32; full = [c[0], c[1], c[2], c[0] + 12]
        if 12 <= bar < 20:                                                                   # подъём: гитара бежит вверх по ступеням, гармошка тянет и растёт
            base = 57 + o + 12; j = bar - 12
            run = [base, base + t3, base + 7, base + 12, base + 7, base + t3, base + 7, base + 12] if q == 'M' and o == -5 else [dia(base, k) for k in ((0, 1, 2, 3, 4, 3, 2, 1) if j % 2 == 0 else (0, 2, 4, 5, 7, 5, 4, 2))]
            gt += [(b + i * .5, .45, n + tr, 106 if i % 2 == 0 else 92) for i, n in enumerate(run)]
            hp += [(b, 3.85, base + t3 + tr, 72 + 4 * j)]
        if fin:                                                                              # финиш: общие удары-акценты, потом дробь хлопков
            ts = (0, 1.5, 3) if bar < 34 else ((0, 1, 2, 3) if bar == 34 else tuple(i * .5 for i in range(8)))
            for k, t in enumerate(ts):
                st += L.strum(b + t, [r, r + 7] + full, [(0, 'd', 100 + (2 * k if bar == 35 else 0))], dur=.4, spb=S.spb); bass.append((b + t, .45, rb, 108)); pc.append((b + t, .2, 36, 108))
                gt.append((b + t, .42, c[0] + 12, 108)); hp.append((b + t, .42, c[1] + 12, 92)); cl.append((b + t, .2, 39, 96))
            if bar == 35: cl += [(b + 2 + i * .25, .1, 39, 70 + 6 * i) for i in range(8)]
            continue
        bass += [(b + i * .5, .46, rb + ((0, 0, 3, 0, 5, 0, 3, 0) if q == 'm' else (0, 0, 4, 0, 7, 0, 4, 0))[i], 106 if i % 2 == 0 else 90) for i in range(8)]       # бегущий бас «погоня»
        if brk:
            pc += [(b + t, .2, 36, v) for t, v in ((0, 112), (.5, 100), (2, 112), (2.5, 100))]; cl += [(b + 1, .2, 39, 104), (b + 3, .2, 39, 108)]
            st += L.strum(b, full, [(1, 'd', 84), (3, 'd', 88)], dur=.2, spb=S.spb)
            if bar == 23: cl += [(b + 2 + i * .25, .1, 39, 64 + 6 * i) for i in range(8)]; pc += [(b + 3 + i * .25, .1, (61, 61, 60, 60)[i], 70 + 8 * i) for i in range(4)]
            continue
        st += [(b, .4, r, 92), (b + 2, .4, r + 7, 86)]                                        # «галоп»: раз, и-да
        for i in range(4):
            st += L.strum(b + i, full, [(0, 'd', 86 if i % 2 else 74), (.5, 'd', 56), (.75, 'u', 62)], dur=.2, spb=S.spb)
            pc += [(b + i, .2, 36, 100 if i % 2 == 0 else 90), (b + i, .1, 38, 88 if i % 2 else 58), (b + i + .5, .1, 38, 48), (b + i + .75, .1, 38, 56)]
        cl += [(b + 1, .2, 39, 92), (b + 3, .2, 39, 98)]
        if bar >= 24 and bar % 2: cl += [(b + 3.5, .2, 39, 84)]
        if bar in (18, 19): cl += [(b, .2, 39, 90), (b + 2, .2, 39, 94)]
        if bar % 4 == 3: pc += [(b + 3 + i * .25, .1, (61, 61, 60, 60)[i], 64 + 8 * i) for i in range(4)]
    gt += [(s, d, n + 12, v - 22) for s, d, n, v in gt]
    g = S.fs('gitara', gt, 25, human=(6, 6)); h = S.fs('garmoshka', hp, 22, human=(9, 4)); sg = S.fs('boj', st, 25, human=(5, 7)); bs = S.fs('bas', bass, 32, human=(5, 5))
    c_ = S.fs('hlopki', cl, drums=True, human=(8, 6)); p_ = S.fs('schetki', pc, drums=True, kit=40, human=(4, 6))
    mix = lvl(notch(filt(g, 'lp', 3500), 2960), 0) + lvl(notch(filt(h, 'lp', 2600), 2960), -4.5) + lvl(filt(sg, 'lp', 4200), -5) + lvl(even(filt(bs, 'lp', 1500), S.spb * 2, 0.7, 5), -3) + lvl(filt(c_, 'lp', 5000), -8) + lvl(filt(p_, 'lp', 5000), -4.5)
    return S.mid(even(filt(S.reverb(mix, 0.6, 0.09, lp=3000), 'lp', 7500), S.spb * 4))

# ---------- рок ----------
def rok1v2():
    S = Song('match-rok-1-v2', 132, 32, seed=21); prog = [(0, 'm')] * 4 + TH + TH + [(0, 'm')] * 4 + BR
    lead1 = ph(P1[:6], 0, -12, 108, gap=.04, k=.5) + ph(P1[:6], 8, -12, 108, gap=.04, k=.5) + ph(P1, 16, -12, 108, gap=.04); lead = ph(P2, 48, 0, 110, gap=.04) + ph(B1, 96, 0, 112, gap=.04)
    harm = harmo(B1, 96, prog, 0, 100, gap=.04)
    chug, hit, bass, dr, cl = [], [], [], [], []
    PED = (0, 0, 12, 0, 10, 0, 7, 0)                                                         # рифф на педали: тоника глухо, сверху ходят октава, седьмая ступень, квинта (по ладу)
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; r = fold(45 + o, 38); rb = fold(r - 12, 28)
        if bar < 12:                                                                         # вступление и куплет: рифф
            for i in range(8):
                if PED[i]: n = dia(r + 12, {12: 0, 10: -1 if q == 'm' else -2, 7: -3}[PED[i]]); hit += [(b + i * .5, .42, n, 104), (b + i * .5, .42, n - 12, 92)]
                elif i == 0: hit += pw(b, r, .45, 110)
                else: chug += [(b + i * .5, .3, r, 98), (b + i * .5, .3, r + 7, 92)]
            if bar >= 2: bass += [(b + i * .5, .46, rb, 106 if i % 2 == 0 else 92) for i in range(8)]
            if bar < 2: dr += [(b + i, .2, 36, 108) for i in range(4)] + [(b + i * .5, .1, 42, 58 if i % 2 == 0 else 40) for i in range(8)]
            elif bar == 2: drum(dr, b, None, 'build')
            elif bar == 3: drum(dr, b, None, 'roll')
            else: drum(dr, b, 'punk', 'toms' if bar in (7, 11) else None, crash=bar in (4, 8))
        elif bar < 20 or bar >= 24:                                                          # припев и финал: стена аккордов восьмыми
            for i in range(8): hit += pw(b + i * .5, r, .46, 106 if i in (0, 3, 6) else 92)
            bass += [(b + i * .5, .46, rb, 108 if i % 2 == 0 else 94) for i in range(8)]
            drum(dr, b, 'chorus', 'snare8' if bar in (15, 19, 27) else ('toms' if bar == 31 else None), crash=True)
        else:                                                                                # сбивка: барабаны и трибуны, гитары подкрадываются
            if bar < 23: drum(dr, b, 'stadium'); cl += [(b + 1, 1), (b + 3, 1)]
            else: drum(dr, b, None, 'roll'); cl += [(b + i * .5, .6 + .05 * i) for i in range(8)]
            if bar >= 22:
                bass += [(b + i * .5, .46, rb, 90 + 2 * i) for i in range(8)]; k = bar - 22
                chug += [(b + i * .5, .3, r, 70 + 16 * k + 2 * i) for i in range(8)] + [(b + i * .5, .3, r + 7, 64 + 16 * k + 2 * i) for i in range(8)]
    return rock_mix(S, lead, lead1, harm, chug, hit, bass, dr, extra=lvl(claps(S, cl), -7), r_db=-6.0, r_gain=(10, 11), lead_gain=17)

LICK = [[(5, .5, 64), (5.5, .5, 67), (6, 1.4, 69), (7.5, .45, 67)], [(5, .5, 72), (5.5, .5, 69), (6, .5, 67), (6.5, 1.4, 69)], [(5, .5, 69), (5.5, .5, 72), (6, .9, 74), (7, .9, 72)], [(5, .5, 67), (5.5, .5, 69), (6, .5, 72), (6.5, .5, 69), (7, .9, 67)]]   # ответы гитары (пентатоника)
BRL = [(0, 3.5, A4), (4, 3.5, B4), (8, 1.5, C5), (9.5, .5, D5), (10, 2, E5), (12, 3.5, C5), (16, 3.5, C5), (20, 3.5, D5), (24, 3.5, E5), (28, 3.5, B4)]                                # своя линия связки: долгие ноты вверх
def rok3v2():
    S = Song('match-rok-3-v2', 124, 32, seed=23); tr = -7; prog = [(0, 'm')] * 4 + TH + BR + [(0, 'm')] * 4 + TH
    lead = ph(BRL, 48, tr, 110, gap=.04); harm = harmo(BRL, 48, prog, tr, 98, gap=.04, sel=lambda s, d: s >= 16); lead1 = []
    chug, hit, bass, dr, cl, stp = [], [], [], [], [], []
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; r = fold(45 + tr + o, 38); rb = fold(r - 12, 28)
        if not 12 <= bar < 20 and bar % 2 == 0:
            for s, d, n in RIFF:
                n0 = dia(n, STEP[o]); n = n0 + tr - 12; g = n if n >= 38 else n + 12; bn = g - 12 if g - 12 >= 28 else g
                bass.append((b + s, d - .04, bn, 108 if s % 1 == 0 else 96))
                if not 20 <= bar < 22: hit += [(b + s, d - .04, g, 106 if s % 1 == 0 else 94), (b + s, d - .04, g + 12, 92)]
                if bar >= 24:                                                                # финал: соло-гитара играет рифф в унисон, потом вторая в терцию
                    lead1.append((b + s, d - .04, g + 12, 108))
                    if bar >= 28: harm.append((b + s, d - .04, dia(n0, 2) + tr, 98))
            if 4 <= bar < 12: lead1 += [(b + s, d, dia(n, STEP[o]) + tr, 108) for s, d, n in LICK[(bar - 4) // 2]]       # тема: рифф, гитара отвечает в конце каждой пары тактов
        if bar < 12: drum(dr, b, 'half', 'toms' if bar in (3, 11) else None, crash=bar in (0, 4))
        elif bar < 20:
            hit += pw(b, r, 3.8, 108); bass += [(b + i * .5, .46, rb, 104 if i % 2 == 0 else 88) for i in range(8)]
            drum(dr, b, 'toms', 'snare8' if bar == 19 else None, crash=bar % 4 == 0)
        elif bar < 24:
            dr += [(b + t, .2, 36, v) for t, v in ((0, 118), (.5, 108), (2, 118), (2.5, 108))]; cl += [(b + 1, 1), (b + 3, 1)]; stp += [(b, 1), (b + .5, .9), (b + 2, 1), (b + 2.5, .9)]
            if bar == 23: dr += [(b + 2 + i * .25, .2, 38, 60 + 7 * i) for i in range(8)]
        else: drum(dr, b, 'drive', 'toms' if bar in (27, 31) else None, crash=bar % 2 == 0)
    return rock_mix(S, lead, lead1, harm, chug, hit, bass, dr, extra=lvl(claps(S, cl), -6) + lvl(stomps(S, stp), -9), lead_lp=2300)

# ---------- орган ----------
def rit(P, at, v=100, tr=0):                                                                 # рваный ритм: долгая нота «та-а, та, та, та»
    o = []
    for s, d, n in P:
        if d >= 4: o += [(at + s, 1.4, n + tr, v), (at + s + 1.5, .42, n + tr, v - 10), (at + s + 2, .9, n + tr, v - 4), (at + s + 3, .9, n + tr, v - 6)]
        else: o.append((at + s, d - .06, n + tr, v))
    return o
def organ1v2():
    S = Song('match-organ-1-v2', 140, 32, seed=51)
    prog = [(0, 'm'), (0, 'm'), (-2, 'M'), (-2, 'M')] + TH + [(-4, 'M'), (-2, 'M'), (-5, 'M'), (-5, 'M')] + TH + [(0, 'm')] * 4 + [(0, 'm'), (-2, 'M'), (-4, 'M'), (-5, 'M')]
    lk = lambda at, st, v=100: [(at + s, d, dia(n, st), v) for s, d, n in LK]
    rh = lk(0, 0) + lk(8, -1) + rit(P1, 16) + rit(P2, 64, 104)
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
            lh += [(b + t, 0.24, n, 96 if t % 1 else 100) for t in ((.5, 1.5, 2.5, 3.5) if not last else (.5, 1.5, 2, 2.5, 3, 3.5)) for n in c]          # аккорды на слабые доли
            ped += bounce(b, r)
            if big: rh += [(64 + s, d - .06, fold(n2, n - 9), 72) for s, d, n in P2 if d >= 1.5 and int((64 + s) // 4) == bar for n2 in c[:2]]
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

def organ2v2():
    S = Song('match-organ-2-v2', 132, 32, seed=52); C_ = (3, 'M')
    prog = [C_, C_, (-2, 'M'), (-2, 'M')] + MJ + MJ + MJ + [(-4, 'M'), (-4, 'M'), (-2, 'M'), (-2, 'M')]
    CR = (0, 1, 2, 2.5, 3)                                                                   # кричалка: хлоп, хлоп, хлоп-хлоп-хлоп
    def bnc(P, at, v=100):                                                                   # весёлый подскок: долгая нота «та, та-та, таа»
        o = []
        for s, d, n in P:
            if d >= 4: o += [(at + s, .9, n, v), (at + s + 1, .42, n, v - 10), (at + s + 1.5, .42, n, v - 8), (at + s + 2, d - 2.08, n, v)]
            else: o.append((at + s, d - .08, n, v))
        return o
    lk = lambda at, st, v=100: [(at + s, d, dia(n, st), v) for s, d, n in LK]
    rh = lk(0, 2) + lk(8, -1) + bnc(PM, 16) + ph(PM, 80, 0, 104, gap=.06) + harmo(PM, 80, prog, 0, 84, gap=.06, sel=lambda s, d: d >= 1.5)
    lh, ped, dr, cl = [], [], [], []
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; r = fold(45 + o, 38); c = [fold(n, 55) for n in chord(57 + o, q)]; fifth = r + 7 if r + 7 <= 50 else r - 5; sec = 0 if bar < 4 else 1 + (bar - 4) // 8
        ped += [(b + i, .45, r if i % 2 == 0 else fifth, 100 if i % 2 == 0 else 90) for i in range(4)]                               # полька: бас на каждую долю
        dr += [(b + i, .2, 36, 104) for i in range(4)] + [(b + i + .5, .1, 38, 60) for i in range(4)]
        ans = (sec == 0 or sec == 2) and bar % 2 == 1                                        # такт ответа трибун
        if ans: cl += [(b + t, 1.1) for t in CR]; dr += [(b + t, .2, 38, 92) for t in (2, 2.5, 3)]
        else: lh += [(b + i + .5, .22, n, 84) for i in range(4) for n in c]; cl += [(b + 1, .85), (b + 3, .9)]
        if sec == 2 and bar % 2 == 0:                                                        # орган «кричит» аккордами в том же ритме
            top = sorted(fold(n, 67) for n in chord(57 + o, q))
            rh += [(b + t, .38 if t != 3 else .9, n, 104 - 8 * k) for t in CR for k, n in enumerate(top[::-1])]
        if sec == 3:
            lh += [(b + i * .5, .42, n, 78) for i, n in enumerate([c[0], c[1], c[2], c[1]] * 2)]; cl += [(b + .5, .7), (b + 2.5, .7)]
        if sec == 4:                                                                         # разгон к началу: аккорды всё выше, хлопки чаще
            k = bar - 28; top = sorted(fold(n, 62 + 3 * k) for n in chord(57 + o, q))
            rh += [(b + i * .5, .3, n, 90 + 3 * k + (6 if i % 2 == 0 else 0)) for i in range(8 if k < 3 else 4) for n in top]
            cl += [(b + i * .5, .7 + .04 * i) for i in range(8)] if k < 3 else [(b + i * .25, .5 + .04 * i) for i in range(16)]
            if k == 3: rh += [(b + 2 + i * .25, .25, 64 + i, 76 + 4 * i) for i in range(8)]; dr += [(b + 2 + i * .25, .1, 38, 70 + 6 * i) for i in range(8)]
        if bar in (11, 19, 27): dr += [(b + 3, .2, 38, 100), (b + 3.5, .2, 38, 108)]
    d_ = filt(S.fs('barabany', dr, drums=True, human=(3, 4)), 'lp', 6000)
    return organ_mix(S, rh, lh, ped, [lvl(d_, -3.5), lvl(claps(S, cl), -3.5)], reg_rh=(0.2, 0.1, 1.0, 0.9, 0.4, 0.35), hz=6.8, room=(1.2, 0.12), ped_db=-3.5)

def organ3v2():
    S = Song('match-organ-3-v2', 136, 32, swing=1 / 6.0, seed=33); tr = -5; prog = TH + TH + BR + TH[:6] + [(-5, 'M')] * 2
    def grace(P, at, v=100):
        o = []
        for s, d, n in P:
            o.append((at + s, d - .06, n + tr, v))
            if d >= 2: o.append((at + s - .09, .09, n + tr - 1, v - 18))
        return o
    end = [(s, d, (Gs4 if (n == G4 and s >= 24) else n)) for s, d, n in V1]
    rh = grace(end, 96, 104)
    LA = [(1, .46, A4), (1.5, .46, E4), (2, .46, A4), (2.5, .46, C5), (3, .9, B4)]; LB = [(1, .46, C5), (1.5, .46, B4), (2, .46, A4), (2.5, .46, G4), (3, .9, A4)]   # ответы органа: намёк на мотив, не вся тема
    lh, ped, dr = [], [], []
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; r = fold(45 + tr + o, 33); c = [fold(n, 52) for n in chord(57 + tr + o, q)]; sec = bar // 8; c0 = 57 + o; hi = chord(c0 + 12, q)
        wk = [0, 0, 3, 3, 7, 7, 10, 7] if q == 'm' else [0, 0, 4, 4, 7, 7, 9, 7]
        if bar == 31: wk = [0, 0, 4, 4, 7, 7, 10, 11]
        if sec == 1:                                                                         # стоп-тайм: оркестр бьёт первую долю, орган отвечает
            ped += [(b, .5, r, 110)]; lh += [(b, .3, n, 104) for n in c]; dr += [(b, .2, 36, 116), (b, .2, 38, 106)] + [(b + i, .1, 42, 40) for i in range(1, 4)]
            rh += [(b + s, d, dia(n, STEP[o]) + tr, 104) for s, d, n in (LA if bar % 2 == 0 else LB)]
            if bar % 2: dr += [(b + 3.5, .2, 38, 88)]; ped += [(b + 3.5, .4, r + 7, 90)]
            if bar == 15: dr += [(b + 2, .2, 38, 96), (b + 2.5, .2, 38, 100), (b + 3, .2, 45, 106), (b + 3.5, .2, 41, 112)]; ped += [(b + 2 + i * .5, .45, r + wk[4 + i], 96) for i in range(4)]
            continue
        ped += [(b + i * .5, .46, r + wk[i], 104 if i % 2 == 0 else 86) for i in range(8)]
        lh += [(b + t, .3, n, 88) for t in ((1, 3, 3.5) if sec == 3 else (1, 3)) for n in c]
        if sec == 0:                                                                         # начало: рок-н-ролльный рифф двойными нотами, потом пробежка вверх
            if bar % 2 == 0: rh += [(b + i * .5, .4, n + tr, 104 if i in (1, 4) else 90) for i in (1, 2, 3, 4, 6) for n in (hi[1], hi[2] if i in (1, 3, 6) else hi[0] + 12)]
            else: rh += [(b + i * .5, .46, dia(c0 + 12, i) + tr, 90 + 2 * i) for i in range(8)]
            drum(dr, b, 'shuffle', 'toms' if bar == 7 else None, crash=bar == 0); dr += [(b + 1, .2, 39, 76), (b + 3, .2, 39, 82)]
        elif sec == 2:
            if bar % 2 == 0 or q == 'M' and bar >= 22: rh += [(b + i * .5, .4, n + tr, 104 if i in (0, 3, 6) else 86) for i in range(8) for n in (hi[1], hi[2] if i % 4 != 3 else hi[2] + 2)]
            else: rh += [(b + i * .5, .46, dia(c0 + 24, -i) + tr, 100 - 2 * i) for i in range(8)]
            drum(dr, b, 'shuffle4', 'snare8' if bar == 23 else None, crash=bar == 16); dr += [(b + 1, .2, 39, 80), (b + 3, .2, 39, 86)]
        else:
            drum(dr, b, 'shuffle', 'toms' if bar == 31 else None, crash=bar == 24); dr += [(b + 1, .2, 39, 78), (b + 3, .2, 39, 84)]
    d_ = filt(S.fs('barabany', dr, drums=True, human=(3, 4)), 'lp', 6000); bs = even(filt(S.fs('bas', ped, 33, human=(4, 4)), 'lp', 1500), S.spb * 2, 0.7, 5)
    return organ_mix(S, rh, lh, [(s, d, n + 12, v * .8) for s, d, n, v in ped], [lvl(d_, -2.5), lvl(bs, -4)], reg_rh=(0.8, 0.5, 1.0, 0.6, 0.25, 0.2), reg_lh=(0.4, 0.3, 1.0, 0.4, 0, 0), drive=9, hz=6.9, room=(0.9, 0.10), ped_db=-12)

REC = {'menu-8t-v2': lambda: menu(8), 'menu-16t-v2': lambda: menu(16), 'dvor-azart-v2': azart2, 'match-rok-1-v2': rok1v2, 'match-rok-3-v2': rok3v2,
       'match-organ-1-v2': organ1v2, 'match-organ-2-v2': organ2v2, 'match-organ-3-v2': organ3v2}
if __name__ == '__main__':
    for fid in (sys.argv[1:] or list(REC)): L.finalize(REC[fid](), fid, lufs=-19.0 if fid.startswith('menu') else -18.0)
