# -*- coding: utf-8 -*-
"""Матчи: шесть разных композиций на мотиве и гармонии главной темы (три рок, три орган), чтобы музыка матчей не приедалась.
У каждой свой темп, тональность, ритм и форма из частей (вступление, тема, связка, сбивка на одних барабанах, финал).
match-rok-1: драйв-рок, 132, ля минор.           match-organ-1: хоккейный орган с трибунами «топ-топ-хлоп», 126, ля минор.
match-rok-2: панк-поп, 140, соль мажор и ми минор. match-organ-2: органный марш, 118, ре минор, середина в фа мажоре.
match-rok-3: тяжёлый рок вполтемпа с риффом, 124, ре минор. match-organ-3: органный буги (шаффл), 136, ми минор.
Гитары: чистые сэмплы FluidR3_GM через свой усилитель. Орган, топот и хлопки трибун: свой синтез. Барабаны: FluidR3_GM.
python3 krug3_match.py [id ...]"""
import sys, numpy as np
import krug3_lib as L
from krug3_lib import Song, P1, P2, V1, PM, B1, TH, BR, MJ, ph, sixth, chord, fold, filt, lvl, stereo, dia, even, amp, harmo, appr, crowd, kick, db
from krug3_lib import A4, E4, C5, B4, G4, F4, F5, D5, E5, Gs4

# ---------- барабаны (GM: 36 бочка, 38 малый, 42 хэт, 41/43/45 томы, 49 тарелка, 39 хлопок) ----------
H8 = [(i * .5, 42, 60 if i % 2 == 0 else 42) for i in range(8)]
BEAT = {
 'drive': [(0, 36, 112), (2, 36, 108), (2.5, 36, 92), (1, 38, 110), (3, 38, 112)] + H8,
 'chorus': [(0, 36, 114), (1.5, 36, 96), (2, 36, 110), (3.5, 36, 92), (1, 38, 114), (3, 38, 116)] + [(t, n, v + 8) for t, n, v in H8],
 'punk': [(0, 36, 112), (1.5, 36, 100), (2, 36, 108), (3.5, 36, 96), (1, 38, 112), (3, 38, 114)] + H8,
 'skate': [(i, 36, 110) for i in range(4)] + [(i + .5, 38, 104 if i % 2 else 98) for i in range(4)] + [(i, 42, 56) for i in range(4)],
 'half': [(0, 36, 116), (1.5, 36, 90), (2.75, 36, 96), (2, 38, 118)] + [(i, 42, 58) for i in range(4)] + [(3.5, 41, 84)],
 'toms': [(0, 36, 112), (2.5, 36, 100), (2, 38, 108)] + [(i * .5, 41 if i % 4 < 3 else 45, 100 if i in (0, 3, 6) else 70) for i in range(8)],
 'stadium': [(0, 36, 118), (.5, 36, 108), (2, 36, 118), (2.5, 36, 108), (1, 38, 112), (3, 38, 114)],
 'shuffle': [(0, 36, 110), (2, 36, 106), (2.5, 36, 84), (1, 38, 108), (3, 38, 112)] + [(i * .5, 42, 58 if i % 2 == 0 else 40) for i in range(8)],
 'shuffle4': [(i, 36, 108) for i in range(4)] + [(1, 38, 112), (3, 38, 114), (3.5, 38, 70)] + [(i * .5, 42, 64 if i % 2 == 0 else 46) for i in range(8)],
}
FILL = {
 'toms': [(2, 45, 100), (2.5, 45, 104), (3, 43, 108), (3.25, 38, 90), (3.5, 41, 112)],
 'snare8': [(2 + i * .5, 38, 92 + 6 * i) for i in range(4)] + [(3.75, 38, 100)],
 'roll': [(i * .25, 38, 48 + int(4.4 * i)) for i in range(16)] + [(i, 36, 100) for i in range(4)],
 'build': [(i * .5, 41, 70 + 5 * i) for i in range(8)] + [(i, 36, 104) for i in range(4)],
}
def drum(out, b, style, fill=None, crash=False, v=1.0):
    ev = list(BEAT[style]) if style else []
    if fill in ('toms', 'snare8'): ev = [e for e in ev if e[0] < 2] + FILL[fill]
    elif fill: ev = FILL[fill]
    if crash: ev.append((0, 49, 74))
    out += [(b + t, .2 if n != 49 else 1.5, n, vel * v) for t, n, vel in ev]

# ---------- рок ----------
def gtr(S, part, ev, prog=27):
    return S.fs(part, ev, prog, human=(5, 4))[:, 0] if ev else np.zeros(S.total)
def rock_mix(S, lead, lead1, harm, chug, hit, bass, dr, extra=0, lead_lp=2500, r_db=-8.5, r_gain=(6, 7), lead_gain=14):
    """lead: мотив в октаву; lead1: мотив одним голосом; harm: второй голос; chug: приглушённые квинты; hit: открытые аккорды."""
    ld = gtr(S, 'solo', lead) + 0.6 * gtr(S, 'solo-niz', [(s, d, n - 12, v) for s, d, n, v in lead]) + gtr(S, 'solo-odin', lead1)
    ld = amp(ld, lead_gain, hp=180, lp=lead_lp); hm = amp(gtr(S, 'vtoroj-golos', harm), 10, hp=180, lp=2300) if harm else 0
    c1 = gtr(S, 'ritm', chug, 28); h1 = gtr(S, 'akkordy', hit)
    r1 = amp(c1 + 0.9 * h1, r_gain[0], lp=2300); r2 = amp(np.roll(c1, 500) + 0.9 * np.roll(h1, 350), r_gain[1], lp=2100)       # две дорожки ритма, слева и справа
    b_ = S.fs('bas', bass, 34, human=(4, 4)); d_ = filt(S.fs('barabany', dr, drums=True, human=(3, 4)), 'lp', 6500)
    mix = stereo(lvl(ld, 0), 0.0) + stereo(lvl(r1, r_db), -0.75) + stereo(lvl(r2, r_db), 0.75) + lvl(even(filt(b_, 'lp', 1800), S.spb * 2, 0.7, 5), -2) + lvl(d_, -0.5) + extra
    if harm: mix = mix + stereo(lvl(hm, -6), 0.3)
    return S.mid(even(filt(S.reverb(mix, 0.6, 0.07, lp=2500), 'lp', 7500), S.spb * 4))
def pw(b, r, dur, v=104): return [(b, dur, r, v), (b, dur, r + 7, v - 5), (b, dur, r + 12, v - 9)]
def claps(S, times, people=18):
    c = S.hits(times, lambda: crowd('clap', people)); return np.stack([c, np.roll(c, 300)], 1)
def stomps(S, times):
    c = S.hits(times, lambda: crowd('stomp')); return np.stack([c, np.roll(c, 400)], 1)

def rok1():
    """Драйв-рок. Вступление 4 такта (рифф и мотив вдвое быстрее, низко), куплет 8 (мотив низко, глухие восьмые), припев 8 (мотив в октаву, открытые аккорды), сбивка 4 (одни барабаны и хлопки трибун), финал-связка 8."""
    S = Song('match-rok-1', 132, 32, seed=21); prog = [(0, 'm')] * 4 + TH + TH + [(0, 'm')] * 4 + BR
    lead1 = ph(P1[:6], 0, -12, 108, gap=.04, k=.5) + ph(P1[:6], 8, -12, 108, gap=.04, k=.5) + ph(P1, 16, -12, 108, gap=.04); lead = ph(P2, 48, 0, 110, gap=.04) + ph(B1, 96, 0, 112, gap=.04)
    harm = harmo(B1, 96, prog, 0, 100, gap=.04, sel=lambda s, d: s >= 16)
    chug, hit, bass, dr, cl = [], [], [], [], []
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; r = fold(45 + o, 38); rb = fold(r - 12, 28)
        if bar < 4:                                                                          # рифф: акценты 1, 2и, 4 (в чётных тактах ещё 3и)
            acc = (0, 3, 6) if bar % 2 == 0 else (0, 3, 5, 6)
            for i in range(8):
                if i in acc: hit += pw(b + i * .5, r, .45)
                else: chug += [(b + i * .5, .3, r, 94), (b + i * .5, .3, r + 7, 88)]
            if bar >= 2: bass += [(b + i * .5, .46, rb, 104 if i in acc else 86) for i in range(8)]
            if bar < 2: dr += [(b + i, .2, 36, 104) for i in range(4)] + [(b + i * .5, .1, 42, 58 if i % 2 == 0 else 40) for i in range(8)]
            if bar == 2: drum(dr, b, None, 'build')
            if bar == 3: drum(dr, b, None, 'roll')
        elif bar < 12:                                                                       # куплет
            for i in range(8):
                if i == 0 and bar % 2 == 0: hit += pw(b, r, .45)
                else: chug += [(b + i * .5, .3, r, 96 if i % 2 == 0 else 82), (b + i * .5, .3, r + 7, 90 if i % 2 == 0 else 76)]
                bass.append((b + i * .5, .46, rb, 104 if i % 2 == 0 else 90))
            drum(dr, b, 'drive', 'toms' if bar == 11 else None, crash=bar == 4)
        elif bar < 20 or bar >= 24:                                                          # припев и финал: открытые аккорды
            hit += pw(b, r, 2.4, 108) + pw(b + 2.5, r, 1.4, 100)
            bass += [(b + i * .5, .46, rb, 106 if i % 2 == 0 else 92) for i in range(8)]
            drum(dr, b, 'chorus', 'snare8' if bar == 19 else ('toms' if bar == 31 else None), crash=bar % 2 == 0)
        else:                                                                                # сбивка: бочка-бочка-малый, трибуны хлопают
            if bar < 23: drum(dr, b, 'stadium'); cl += [(b + 1, 1), (b + 3, 1)]
            else: drum(dr, b, None, 'roll'); cl += [(b + i * .5, .6 + .05 * i) for i in range(8)]
            if bar >= 22: bass += [(b, .45, rb, 104), (b + .5, .45, rb, 96), (b + 2, .45, rb, 104), (b + 2.5, .45, rb, 96)]
    return rock_mix(S, lead, lead1, harm, chug, hit, bass, dr, extra=lvl(claps(S, cl), -7))

def rok2():
    """Панк-поп. Вступление 4 (одна гитара, потом все), куплет 8 в мажоре (мотив отрывистыми восьмыми в октаву), припев 8 в миноре (быстрый «тум-ца»),
    стоп-тайм 4 (удар на первую долю, мотив вдвое быстрее соло), припев 8 с подголоском, выход 4."""
    S = Song('match-rok-2', 140, 36, seed=22); tr = -5
    prog = [MJ[0]] * 4 + MJ + TH + [TH[0], TH[2], TH[4], (-5, 'M')] + TH + [(-4, 'M'), (-4, 'M'), (-2, 'M'), (-2, 'M')]
    lead = []
    for s, d, n in PM: lead += [(16 + s + k * .5, .38, n + tr, 112 if k == 0 else 98) for k in range(int(round(d * 2)))]        # куплет: отрывистые восьмые
    lead += ph(P2, 48, tr, 110, gap=.04) + ph(P1, 80, tr, 112, gap=.04, k=0.5) + ph(P1, 96, tr, 112, gap=.04) + ph(B1[:6], 128, tr, 110, gap=.04, k=2.0)
    harm = harmo(P1, 96, prog, tr, 100, gap=.04, sel=lambda s, d: d >= 1.5)
    IP = PM[:5] + [(12.5, 3, G4)]; lead1 = ph(IP, 0, tr - 12, 108, gap=.04, k=.5) + ph(IP, 8, tr - 12, 108, gap=.04, k=.5)                # вступление: мотив вдвое быстрее, низко
    chug, hit, bass, dr = [], [], [], []
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; r = fold(45 + tr + o, 38); rb = fold(r - 12, 28)
        if bar < 4:
            chug += [(b + i * .5, .3, r, 96 + (6 if i % 2 == 0 else -6)) for i in range(1, 8)] + [(b + i * .5, .3, r + 7, 90) for i in range(1, 8)]; hit += pw(b, r, .45)
            if bar < 2: dr += [(b, .2, 36, 106), (b + 2, .2, 36, 100)] + [(b + i, .1, 42, 62) for i in range(4)]
            if bar >= 2: bass += [(b + i * .5, .46, rb, 100) for i in range(8)]; drum(dr, b, None, 'build' if bar == 2 else 'roll')
        elif bar < 12:                                                                       # куплет
            for i in range(8):
                if i == 0: hit += pw(b, r, .45)
                else: chug += [(b + i * .5, .3, r, 96 if i % 2 == 0 else 84), (b + i * .5, .3, r + 7, 90 if i % 2 == 0 else 78)]
            bass += [(b + i * .5, .46, rb, 104 if i % 2 == 0 else 92) for i in range(8)]
            drum(dr, b, 'punk', 'snare8' if bar == 11 else None, crash=bar % 4 == 0)
        elif 20 <= bar < 24:                                                                 # стоп-тайм
            hit += pw(b, r, 1.0, 112); bass += [(b, .9, rb, 110)]
            dr += [(b, .2, 36, 116), (b, 1.5, 49, 70), (b, .2, 38, 104)]
            if bar == 23: drum(dr, b, None, 'toms'); bass += [(b + 2 + i * .5, .46, rb, 96 + 4 * i) for i in range(4)]
        elif bar < 32:                                                                       # припевы: стена аккордов восьмыми
            for i in range(8): hit += pw(b + i * .5, r, .46, 104 if i % 2 == 0 else 92)
            bass += [(b + i * .5, .46, rb, 106 if i % 2 == 0 else 94) for i in range(8)]
            drum(dr, b, 'skate', 'toms' if bar in (19, 31) else None, crash=bar % 2 == 0)
        else:                                                                                # выход
            hit += pw(b, r, 3.8, 108); chug += [(b + i * .5, .3, r - 0, 84) for i in range(1, 8)]
            bass += [(b + i * .5, .46, rb, 104 if i % 2 == 0 else 92) for i in range(8)]
            drum(dr, b, 'punk', 'roll' if bar == 35 else None, crash=bar % 2 == 0)
    return rock_mix(S, lead, lead1, harm, chug, hit, bass, dr)

RIFF = [(0, 1, 57), (1, .5, 52), (1.5, .5, 57), (2, .75, 60), (2.75, .75, 57), (3.5, .5, 55), (4, 1, 57), (5, .5, 52), (5.5, .5, 57), (6, .5, 60), (6.5, .5, 62), (7, .5, 60), (7.5, .5, 57)]   # рифф из ходов мотива (ля-ми-ля-до-си-соль)
def rok3():
    """Тяжёлый рок вполтемпа. Рифф 4 такта, тема 8 (мотив над риффом), связка 8 (томы, аккорды вверх), сбивка 4 (бас с риффом, бочка-бочка-хлоп, трибуны), тема 8 в полный темп с подголоском."""
    S = Song('match-rok-3', 124, 32, seed=23); tr = -7; prog = [(0, 'm')] * 4 + TH + BR + [(0, 'm')] * 4 + TH; step = {0: 0, -2: -1, -4: -2, -5: -3}
    lead = ph(P1, 16, tr, 110, gap=.04) + ph(B1, 48, tr, 110, gap=.04) + ph(P2, 96, tr, 112, gap=.04)
    harm = harmo(P2, 96, prog, tr, 100, gap=.04, sel=lambda s, d: d >= 1.5)
    chug, hit, bass, dr, cl, stp = [], [], [], [], [], []
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; r = fold(45 + tr + o, 38); rb = fold(r - 12, 28)
        if not 12 <= bar < 20 and bar % 2 == 0:                                              # рифф на два такта, сдвигается по ступеням вслед за аккордом
            for s, d, n in RIFF:
                n = dia(n, step[o]) + tr - 12; g = n if n >= 38 else n + 12; bn = g - 12 if g - 12 >= 28 else g
                bass.append((b + s, d - .04, bn, 108 if s % 1 == 0 else 96))
                if not 20 <= bar < 22: hit += [(b + s, d - .04, g, 106 if s % 1 == 0 else 94), (b + s, d - .04, g + 12, 92)]
        if bar < 12: drum(dr, b, 'half', 'toms' if bar in (3, 11) else None, crash=bar in (0, 4))
        elif bar < 20:                                                                       # связка
            hit += pw(b, r, 3.8, 108); bass += [(b + i * .5, .46, rb, 104 if i % 2 == 0 else 88) for i in range(8)]
            drum(dr, b, 'toms', 'snare8' if bar == 19 else None, crash=bar % 4 == 0)
        elif bar < 24:                                                                       # сбивка
            dr += [(b + t, .2, 36, v) for t, v in ((0, 118), (.5, 108), (2, 118), (2.5, 108))]; cl += [(b + 1, 1), (b + 3, 1)]; stp += [(b, 1), (b + .5, .9), (b + 2, 1), (b + 2.5, .9)]
            if bar == 23: dr += [(b + 2 + i * .25, .2, 38, 60 + 7 * i) for i in range(8)]
        else: drum(dr, b, 'drive', 'toms' if bar == 31 else None, crash=bar % 2 == 0)
    return rock_mix(S, lead, [], harm, chug, hit, bass, dr, extra=lvl(claps(S, cl), -6) + lvl(stomps(S, stp), -9), lead_lp=2300)

# ---------- орган ----------
def organ_mix(S, rh, lh, ped, parts, reg_rh=(0.5, 0.25, 1.0, 0.7, 0.25, 0.2), reg_lh=(0, 0.3, 1.0, 0.6, 0.2, 0), reg_p=(0, 0, 1.0, 0.5, 0.25, 0.1), drive=6, hz=6.6, room=(1.5, 0.14), ped_db=-4):
    """rh: мелодия (правая рука, с октавой вниз), lh: аккорды, ped: бас. parts: готовые стерео-дорожки (трибуны, барабаны)."""
    S.note('organ-pravaya', rh); S.note('organ-levaya', lh); S.note('organ-pedal', ped)
    r = S.organ(rh, reg_rh) + 0.5 * S.organ([(s, d, n - 12, v) for s, d, n, v in rh], (0, 0, 1.0, 0.4, 0, 0)); l = S.organ(lh, reg_lh) if lh else 0
    org = S.leslie(np.tanh((lvl(r, 0) + (lvl(l, -5) if lh else 0)) * drive) / drive, hz)
    mix = lvl(org, 0) + stereo(lvl(S.organ(ped, reg_p, cut=1500), ped_db), 0) + sum(parts)
    return S.mid(even(filt(S.reverb(mix, room[0], room[1], lp=2800, pre=0.035), 'lp', 6000), S.spb * 4))
LK = [(0, .4, A4), (.5, .4, A4), (1, .4, A4), (1.5, .9, C5), (2.5, .4, B4), (3, .9, A4)]                                # «заводилка» органиста из нот мотива
def organ1():
    """Хоккейный орган и трибуны. Заводилка 4 (орган зовёт, трибуны отвечают хлопками), тема 8 («топ-топ-хлоп»), разгон 4 (аккорды вверх, хлопки чаще),
    тема 8 полным органом, сбивка 4 (одни трибуны), заводилка 4 со всеми."""
    S = Song('match-organ-1', 126, 32, seed=31)
    prog = [(0, 'm'), (0, 'm'), (-2, 'M'), (-2, 'M')] + TH + [(-4, 'M'), (-2, 'M'), (-5, 'M'), (-5, 'M')] + TH + [(0, 'm')] * 4 + [(0, 'm'), (-2, 'M'), (-4, 'M'), (-5, 'M')]
    lk = lambda at, st, v=100: [(at + s, d, dia(n, st), v) for s, d, n in LK]
    rh = lk(0, 0) + lk(8, -1) + ph(P1, 16, 0, 100, gap=.06) + ph(P2, 64, 0, 104, gap=.06)
    rh += [(60 + s, d, n, 104) for s, d, n in [(0, .45, E4), (.5, .45, Gs4), (1, .45, B4), (1.5, .45, D5), (2, 1.9, E5)]]
    rh += [(110 + i * .25, .25, 61 + i, 70 + 4 * i) for i in range(8)]                        # скольжение по клавишам вверх перед возвратом
    rh += lk(112, 0, 104) + lk(116, -1, 104) + lk(120, -2, 104) + [(124 + s, d, n, 106) for s, d, n in [(0, .4, E4), (.5, .4, E4), (1, .4, E4), (1.5, .9, Gs4), (2.5, .4, B4), (3, .9, Gs4)]]
    lh, ped, st, cl, kk = [], [], [], [], []
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; r = 45 + o; c = chord(57 + o, q)
        if bar < 4:
            if bar % 2 == 0: lh += [(b, .3, n, 96) for n in c]; ped += [(b, .45, r - 12, 100), (b + 1.5, .45, r - 12, 90), (b + 3, .45, r - 12, 96)]; kk += [(b, 1)]
            else: cl += [(b + t, v) for t, v in ((0, .9), (1, .9), (2, 1), (2.5, .9), (3, 1))]; st += [(b, .8), (b + 2, .8)]
        elif bar < 12 or 16 <= bar < 24:                                                     # тема
            big = bar >= 16; last = bar in (11, 23)
            for t in ((1, 3) if not last else (1, 2, 2.5, 3, 3.5)): lh += [(b + t, 0.28, n, 100) for n in c]
            if big:
                ped += [(b + i * .5, .42, r - 12 + (12 if i % 2 else 0), 100 if i % 2 == 0 else 80) for i in range(8)]; kk += [(b + i, 1 if i % 2 == 0 else .8) for i in range(4)]
                rh += [(64 + s, d - .06, fold(n2, n - 9), 72) for s, d, n in P2 if d >= 1.5 and int((64 + s) // 4) == bar for n2 in chord(57 + prog[int((64 + s) // 4)][0], prog[int((64 + s) // 4)][1])[:2]]   # аккорд под мелодией
            else: ped += [(b, .45, r - 12, 100), (b + .5, .4, r - 12, 85), (b + 2, .45, r - 12, 100), (b + 2.5, .4, r - 12, 85)]; kk += [(b, 1), (b + .5, .8), (b + 2, 1), (b + 2.5, .8)]
            st += [(b, 1), (b + .5, .9), (b + 2, 1), (b + 2.5, .9)]; cl += [(b + 1, 1), (b + 3, 1)] + ([(b + 2, .8), (b + 2.5, .85), (b + 3.5, .95)] if last else [])
        elif bar < 16:                                                                       # разгон
            k = bar - 12
            if k < 3: lh += [(b + i * .5, .3, n + (12 if k == 2 else 0), 84 + 4 * k + (6 if i % 2 == 0 else 0)) for i in range(8) for n in c]
            else: lh += [(b, .4, n, 100) for n in c] + [(b + 2, 1.9, n, 104) for n in c]
            ped += [(b + i * .5, .42, r - 12, 96) for i in range(8)]; kk += [(b + i, 1) for i in range(4)]
            cl += [(b + i, .8) for i in range(4)] if k == 0 else ([(b + i * .5, .75 + .03 * i) for i in range(8)] if k < 3 else [(b + i * .25, .5 + .035 * i) for i in range(16)])
        elif bar < 28:                                                                       # сбивка: одни трибуны
            st += [(b, 1.5), (b + .5, 1.4), (b + 2, 1.5), (b + 2.5, 1.4)]; cl += [(b + 1, 1.5), (b + 3, 1.5)]; kk += [(b, 1), (b + 2, 1)]
            if bar >= 26: kk += [(b, 1), (b + .5, .8), (b + 2, 1), (b + 2.5, .8)]; ped += [(b, .45, r - 12, 96), (b + .5, .4, r - 12, 84), (b + 2, .45, r - 12, 96), (b + 2.5, .4, r - 12, 84)]
            if bar == 27: cl += [(b + 2.5, 1), (b + 3.5, 1.1)]
        else:                                                                                # заводилка со всеми
            lh += [(b + t, .3, n, 98) for t in (0, 1.5, 3) for n in c]; ped += [(b, .45, r - 12, 100), (b + 1.5, .45, r - 12, 92), (b + 3, .45, r - 12, 98)]
            kk += [(b, 1), (b + 2, 1)]; cl += [(b + 1, 1), (b + 3, 1)]; st += [(b, 1), (b + 2, 1)]
    kd = S.hits(kk, lambda: kick(140, 50, 0.16))
    return organ_mix(S, rh, lh, ped, [stereo(lvl(kd, -5), 0), lvl(stomps(S, st), -7), lvl(claps(S, cl), -3)])

def organ2():
    """Органный марш. Вступление 4 (барабаны одни, потом фанфара), тема 8 (ум-па, маршевый ритм), тема 8 в два голоса с пробежками, трио 8 в мажоре (флейты, тихо), возврат 4 (фанфара и дробь)."""
    S = Song('match-organ-2', 118, 32, seed=32); tr = -7
    prog = [(0, 'm'), (0, 'm'), (-5, 'M'), (-5, 'M')] + TH + TH + MJ + [(-2, 'M'), (-2, 'M'), (-5, 'M'), (-5, 'M')]
    FAN = [(0, .7, E4), (.75, .2, E4), (1, .9, E4), (2, .7, Gs4), (2.75, .2, Gs4), (3, .9, Gs4), (4, .7, B4), (4.75, .2, B4), (5, .45, B4), (5.5, .45, Gs4), (6, 1.9, E5)]
    SEQ = [(0, 1, G4), (1, .5, B4), (1.5, .5, A4), (2, 1, B4), (3, .5, D5), (3.5, .5, C5), (4, 1, D5), (5, .5, G4), (5.5, .5, B4), (6, 1.9, D5)]
    def mar(P, at, v=100):                                                                   # маршевый ритм: долгая нота «та-а, та, таа»
        o = []
        for s, d, n in P:
            if d >= 4: o += [(at + s, 1.4, n + tr, v), (at + s + 1.5, .42, n + tr, v - 10), (at + s + 2, d - 2.08, n + tr, v)]
            else: o.append((at + s, d - .08, n + tr, v))
        return o
    blk = lambda F, at, ch_: [(at + s, d, n + tr, 102) for s, d, n in F] + [(at + s, d, fold(m, n - 9) + tr, 80) for s, d, n in F if d >= .4 for m in ch_]
    rh = blk(FAN, 8, (64, 68)) + mar(P1, 16) + mar(P2, 48, 104) + harmo(P2, 48, prog, tr, 84, gap=.08, sel=lambda s, d: d >= 1.5)
    trio = ph(PM, 80, tr, 92, gap=.02) + harmo(PM, 80, prog, tr, 74, gap=.02, sel=lambda s, d: d >= 1.5)
    rh += blk(SEQ, 112, (59, 62)) + blk(FAN, 120, (64, 68))
    lh, ped, dr = [], [], []
    SN = [[(0, 92), (1, 72), (2, 88), (2.5, 66), (3, 76), (3.75, 46), (3.875, 52)], [(0, 92), (1, 72), (2, 88), (2.25, 56), (2.5, 62), (2.75, 60), (3, 80), (3.75, 46), (3.875, 52)]]
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; r = fold(45 + tr + o, 33); c = [fold(n, 52) for n in chord(57 + tr + o, q)]; sec = 0 if bar < 4 else 1 + (bar - 4) // 8; fifth = r + 7 if r + 7 <= 43 else r - 5
        if sec == 3:                                                                         # трио: тихо
            ped += [(b, 1.8, r, 86), (b + 2, 1.8, fifth, 80)]; lh += [(b + t, .8, n, 70) for t in (1, 3) for n in c]
            dr += [(b, .2, 36, 78), (b + 2, .2, 36, 72), (b + 1, .2, 37, 56), (b + 3, .2, 37, 60)] + ([(b + 3.5, .2, 37, 50)] if bar % 2 else [])
            continue
        if bar >= 2:
            ped += [(b, .9, r, 100), (b + 2, .9, fifth, 92)]; lh += [(b + t, .38, n, 92) for t in (1, 3) for n in c]
            if sec == 2 and bar % 2 == 0: lh += [(b + 2 + i * .5, .45, dia(57 + o, i) + tr, 84) for i in range(4)]                 # пробежка тенора между фразами
            if sec == 2 and bar % 2 == 1: ped += [(b + 3.5, .42, appr(r, fold(45 + tr + prog[(bar + 1) % 32][0], 33), tr), 84)] if prog[(bar + 1) % 32][0] != o else []
        if bar >= 28:                                                                        # возврат: дробь нарастает
            dr += [(b + i * .25, .1, 38, 44 + (bar - 28) * 14 + int(1.2 * i)) for i in range(16 if bar < 31 else 9)] + [(b, .2, 36, 104), (b + 2, .2, 36, 100)]
            if bar == 31: dr += [(b + 3, .2, 38, 112), (b + 3, .2, 36, 110)]
        else:
            v = 1.3 if bar < 2 else 1.0
            dr += [(b + t, .1, 38, vel * v) for t, vel in SN[bar % 2]] + [(b, .2, 36, 108), (b + 2, .2, 36, 100)]
    d_ = filt(S.fs('barabany', dr, drums=True, human=(3, 4)), 'lp', 6000); tri = S.organ(trio, (0, 0, 1.0, 0.45, 0, 0.0)); S.note('organ-trio', trio)
    tri = S.leslie(tri, 0.8, depth=0.12)
    return organ_mix(S, rh, lh, ped, [lvl(d_, -3.5), lvl(tri, -3.5)], reg_rh=(0.3, 0.1, 1.0, 1.0, 0.35, 0.3), reg_p=(0.6, 0, 1.0, 0.4, 0.1, 0), hz=5.6, room=(1.8, 0.16), ped_db=-3)

def organ3():
    """Органный буги, шаффл. Тема 8 (бас «буги-вуги», форшлаги), стоп-тайм 8 (оркестр бьёт первую долю, орган ведёт мотив один, с триольками),
    соло 8 (рок-н-ролльные двойные ноты и пробежки), тема 8 (живая вариация), в конце поворот на доминанту."""
    S = Song('match-organ-3', 136, 32, swing=1 / 6.0, seed=33); tr = -5; prog = TH + TH + BR + TH[:6] + [(-5, 'M')] * 2
    def grace(P, at, v=100):
        o = []
        for s, d, n in P:
            o.append((at + s, d - .06, n + tr, v))
            if d >= 2: o.append((at + s - .09, .09, n + tr - 1, v - 18))                     # форшлаг: соскальзывание с соседней клавиши
        return o
    def trip(P, at, v=102):                                                                  # долгая нота: держим, потом триолька с верхней соседней
        o = []
        for s, d, n in P:
            if d >= 4: o += [(at + s, 1.9, n + tr, v), (at + s + 2, .22, n + tr, v - 8), (at + s + 2.25, .22, dia(n, 1) + tr, v - 8), (at + s + 2.5, .45, n + tr, v - 4), (at + s + 3, d - 3.08, n + tr, v)]
            else: o.append((at + s, d - .06, n + tr, v))
        return o
    end = [(s, d, (Gs4 if (n == G4 and s >= 24) else n)) for s, d, n in V1]
    rh = grace(P1, 0) + trip(P2, 32) + grace(end, 96, 104)
    lh, ped, dr = [], [], []
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; r = fold(45 + tr + o, 33); c = [fold(n, 52) for n in chord(57 + tr + o, q)]; sec = bar // 8; c0 = 57 + o
        wk = [0, 0, 3, 3, 7, 7, 10, 7] if q == 'm' else [0, 0, 4, 4, 7, 7, 9, 7]
        if bar == 31: wk = [0, 0, 4, 4, 7, 7, 10, 11]
        if sec == 1:                                                                         # стоп-тайм
            ped += [(b, .5, r, 110)]; lh += [(b, .3, n, 104) for n in c]; dr += [(b, .2, 36, 116), (b, .2, 38, 106)] + [(b + i, .1, 42, 40) for i in range(1, 4)]
            if bar % 2: dr += [(b + 3.5, .2, 38, 88)]; ped += [(b + 3.5, .4, r + 7, 90)]
            if bar == 15: dr += [(b + 2, .2, 38, 96), (b + 2.5, .2, 38, 100), (b + 3, .2, 45, 106), (b + 3.5, .2, 41, 112)]; ped += [(b + 2 + i * .5, .45, r + wk[4 + i], 96) for i in range(4)]
            continue
        ped += [(b + i * .5, .46, r + wk[i], 104 if i % 2 == 0 else 86) for i in range(8)]
        lh += [(b + t, .3, n, 88) for t in ((1, 3, 3.5) if sec != 2 else (1, 3)) for n in c]
        if sec == 2:                                                                         # соло
            if bar % 2 == 0 or q == 'M' and bar >= 22: rh += [(b + i * .5, .4, n + tr, 104 if i in (0, 3, 6) else 86) for i in range(8) for n in (chord(c0 + 12, q)[1], chord(c0 + 12, q)[2] if i % 4 != 3 else chord(c0 + 12, q)[2] + 2)]
            else: rh += [(b + i * .5, .46, dia(c0 + 24, -i) + tr, 100 - 2 * i) for i in range(8)]
            drum(dr, b, 'shuffle4', 'snare8' if bar == 23 else None, crash=bar == 16); dr += [(b + 1, .2, 39, 80), (b + 3, .2, 39, 86)]
        else:
            drum(dr, b, 'shuffle', 'toms' if bar in (7, 31) else None, crash=bar in (0, 24))
            if sec == 3: dr += [(b + 1, .2, 39, 78), (b + 3, .2, 39, 84)]
    d_ = filt(S.fs('barabany', dr, drums=True, human=(3, 4)), 'lp', 6000); bs = even(filt(S.fs('bas', ped, 33, human=(4, 4)), 'lp', 1500), S.spb * 2, 0.7, 5)
    return organ_mix(S, rh, lh, [(s, d, n + 12, v * .8) for s, d, n, v in ped], [lvl(d_, -2.5), lvl(bs, -4)], reg_rh=(0.8, 0.5, 1.0, 0.6, 0.25, 0.2), reg_lh=(0.4, 0.3, 1.0, 0.4, 0, 0), drive=9, hz=6.9, room=(0.9, 0.10), ped_db=-12)

REC = {'match-rok-1': rok1, 'match-rok-2': rok2, 'match-rok-3': rok3, 'match-organ-1': organ1, 'match-organ-2': organ2, 'match-organ-3': organ3}
if __name__ == '__main__':
    for fid in (sys.argv[1:] or list(REC)): L.finalize(REC[fid](), fid)
