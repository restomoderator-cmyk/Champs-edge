# -*- coding: utf-8 -*-
"""Двор, развитие акустики (основа: dvor-akustika из круга жанров). Три петли, мотив главной темы везде, набор FluidR3_GM.
dvor-den: день, основная. 122, ля минор, 32 такта: гитара ведёт живую вариацию мотива, потом мотив у губной гармошки (середина, не выше ми второй октавы),
          гитара отвечает; связка в сексту; в конце гитара и гармошка вместе. Перебор, бой «укулеле», контрабас, хлопки, бонги.
dvor-vecher: вечер, фонари. 90, ре минор, 24 такта: нейлоновая гитара, перебор со звенящими струнами, контрабас долгими нотами, тихая фисгармония (аккорды и мотив под гитарой), щётки вместо хлопков.
dvor-azart: азарт, для мини-игр. 132, ми минор, 32 такта: «паровозик» (бас-аккорд), мотив вдвое быстрее, перекличка гитары и гармошки, сбивка «топ-топ-хлоп», связка.
python3 krug3_dvor.py [id ...]"""
import sys, numpy as np
import krug3_lib as L
from krug3_lib import even, notch, harmo, appr, Song, P1, P2, V1, B1, TH, BR, ph, sixth, chord, fold, filt, lvl, stereo, dia, F4, F5, E4, G4, A4, B4, C5
P2m = [(s, d, (F4 if n == F5 else n)) for s, d, n in P2]                                    # для гармошки: без скачка вверх
def replk(P, at, tr, v=86): return [(at + s + 2, d - 2.05, n + tr, v) for s, d, n in P if d >= 4]   # долгую ноту гитара берёт ещё раз, тише: струна затухает

def dvor_den():
    S = Song('dvor-den', 122, 32, seed=11); prog = TH + TH + BR + TH
    gt = ph(V1, 0, 0, 108) + harmo(B1, 64, prog, 0, 98) + ph(P2, 96, 0, 112) + replk(P2, 96, 0)
    hp = ph(P2m, 32, 0, 92, gap=0.1) + ph(B1, 64, 0, 94, gap=0.1) + harmo(P2m, 96, prog, 0, 72, gap=.15, sel=lambda s, d: d >= 2)
    pick, uke, bass, clap, perc = [], [], [], [], []
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; sec = bar // 8; r = 45 + o; c = chord(57 + o, q); nx = 45 + prog[(bar + 1) % 32][0]; r1 = fold(r - 12, 28)
        if sec in (0, 3) or (sec == 1 and bar % 2 == 0):
            pat = [r, c[1], c[2], c[1], r + 7, c[1], c[2], c[1]] if sec == 0 else [r, c[2], c[0] + 12, c[2], r + 7, c[1] + 12, c[0] + 12, c[2]]
            pick += [(b + i * .5, 1.2, pat[i], 86 if i in (0, 4) else 68) for i in range(8)]
        if sec == 1 and bar % 2 == 0: gt += [(b + 1, .5, c[0], 80), (b + 1.5, .5, c[1], 84), (b + 2, .5, c[2], 88), (b + 2.5, 1.2, c[1], 80)]     # гитара отвечает гармошке
        if sec == 2: pick += [(b + i * .5, .9, n, 74 if i % 2 == 0 else 62) for i, n in enumerate([r, c[0], c[1], c[2], c[0] + 12, c[2], c[1], c[0]])]
        hi = sorted(fold(n, 60) for n in c)                                                  # «укулеле»: аккорд в высокой позиции, короткий бой
        if sec == 1: uke += L.strum(b, hi, [(1, 'd', 60), (1.5, 'u', 50), (3, 'd', 62), (3.5, 'u', 52)], spb=S.spb)
        if sec >= 2: uke += L.strum(b, hi, [(0, 'd', 58), (1, 'd', 64), (1.5, 'u', 52), (2.5, 'u', 54), (3, 'd', 64), (3.5, 'u', 52)], spb=S.spb)
        if sec == 2: bass += [(b, .9, r1, 96), (b + 1, .9, r1 + (3 if q == 'm' else 4), 82), (b + 2, .9, r1 + 7, 90), (b + 3, .9, r1 + 4 if (o, q) == (-5, 'M') else (appr(r1, fold(nx - 12, 28)) if nx != r else r1 + 7), 84)]
        else:
            bass += [(b, 1.4, r1, 96), (b + 1.5, .45, r1, 70), (b + 2, 1.4, r1 + (7 if bar % 2 else 0), 90)]
            if nx != r and sec: bass += [(b + 3.5, .45, appr(r1, fold(nx - 12, 28)), 78)]
            if bar == 31: bass += [(b + 3, .9, r1 + 3, 80)]
        clap += [(b + 1, .2, 39, 70 if sec == 0 else 80), (b + 3, .2, 39, 78 if sec == 0 else 88)]
        if sec == 2 and bar % 2: clap += [(b + 3.5, .2, 39, 74)]
        if sec == 3 and bar % 4 == 3: clap += [(b + 2.5, .2, 39, 70)]
        perc += [(b, .2, 64, 70), (b + 1.5, .2, 61, 55), (b + 2, .2, 64, 62), (b + 2.5, .2, 60, 50), (b + 3.5, .2, 61, 58)]
        if bar % 4 == 3: perc += [(b + 3 + i * .25, .1, (60, 60, 61, 61)[i], 52 + 8 * i) for i in range(4)]                       # бонги: маленькая сбивка раз в четыре такта
        if sec: perc += [(b + i * .5, .1, 82, 34 if i % 2 else 22) for i in range(8)]
    g = S.fs('gitara', gt, 25, human=(9, 6)); h = S.fs('garmoshka', hp, 22, human=(12, 4)); pk = S.fs('perebor', pick, 24, human=(8, 6)); uk = S.fs('ukulele', uke, 24, human=(6, 5))
    bs = S.fs('bas', bass, 32, human=(8, 5)); cl = S.fs('hlopki', clap, drums=True, human=(9, 6)); pc = S.fs('perkussiya', perc, drums=True, human=(7, 8))
    mix = lvl(notch(filt(g, 'lp', 3500), 2960), 0) + lvl(notch(filt(h, 'lp', 2600), 2960), -4.5) + lvl(filt(pk, 'lp', 5000), -7) + lvl(filt(uk, 'lp', 3500), -11) + lvl(even(filt(bs, 'lp', 1500), S.spb * 2, 0.7, 5), -4) + lvl(filt(cl, 'lp', 5000), -10) + lvl(filt(pc, 'lp', 5500), -11)
    return S.mid(even(filt(S.reverb(mix, 0.7, 0.10, lp=3000), 'lp', 7500), S.spb * 4))

def dvor_vecher():
    S = Song('dvor-vecher', 90, 24, seed=12); tr = -7; prog = TH + TH + BR
    gt = ph(P1, 0, tr, 100) + replk(P1, 0, tr, 78) + ph(P2, 32, tr, 104) + replk(P2, 32, tr, 80) + ph(B1, 64, tr, 100)
    gt += [(s, d, n + 12, v - 26) for s, d, n, v in gt]                                      # тихая октава сверху: мотив не тонет в переборе
    g2 = harmo(P2, 32, prog, tr, 70, sel=lambda s, d: d <= 2.5) + harmo(B1, 64, prog, tr, 68, sel=lambda s, d: d >= 1.5)   # второй голос секстой ниже
    arp, bass, pad, perc = [], [], [], []
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; sec = bar // 8; r = 45 + tr + o; c = chord(57 + tr + o, q); r1 = fold(r - 12, 28); nx = fold(45 + tr + prog[(bar + 1) % 24][0] - 12, 28)
        pat = [r, c[2], c[0] + 12, c[1] + 12, c[2] + 12, c[1] + 12, c[0] + 12, c[2]] if sec < 2 else [r, c[1], c[2], c[0] + 12, c[1] + 12, c[0] + 12, c[2], c[1]]
        if sec == 1 and bar % 2: pat = [r, c[0] + 12, c[2], c[1] + 12, c[0] + 12, c[2] + 12, c[1] + 12, c[0] + 12]
        arp += [(b + i * .5, min(2.2, 4.05 - i * .5), pat[i], (72 if i in (0, 4) else 58) - (6 if sec == 0 else 0)) for i in range(8)]                   # перебор, струны звенят
        bass += [(b, 2.8, r1, 84), (b + 3, .9, r1 + 4 if (o, q) == (-5, 'M') else (r1 + 7 if nx == r1 else appr(r1, nx, tr)), 66)]
        if sec: pad += [(b, 3.95, n, 70) for n in c]
        perc += [(b + i * .5, .1, 82, 26 if i % 2 else 16) for i in range(8)] + [(b, .2, 64, 44), (b + 2.5, .2, 63, 36)]
        if sec: perc += [(b + 1, .2, 37, 34), (b + 3, .2, 37, 38)]
    g = S.fs('gitara', gt, 24, human=(16, 6)); gg = S.fs('gitara2', g2, 24, human=(16, 5)); ar = S.fs('perebor', arp, 25, human=(12, 7)); bs = S.fs('bas', bass, 32, human=(12, 4))
    pc = S.fs('schetki', perc, drums=True, kit=40, human=(10, 5))
    S.note('fisgarmoniya', pad); pd = S.organ(pad, (0, 0, 1.0, 0.25, 0, 0), cut=1500, att=0.35)
    ml = ph(P1, 0, tr, 100, gap=.1) + ph(P2, 32, tr, 100, gap=.1) + ph(B1, 64, tr, 100, gap=.1); S.note('fisgarmoniya-motiv', ml)
    mp = S.organ(ml, (0, 0, 1.0, 0.3, 0.1, 0), cut=2500, att=0.09)                            # фисгармония тихо тянет мотив под гитарой: долгие ноты не гаснут
    mix = lvl(notch(filt(g, 'lp', 3200), 2637), 0) + lvl(filt(gg, 'lp', 2800), -9) + lvl(filt(ar, 'lp', 3600), -11) + lvl(even(filt(bs, 'lp', 1200), S.spb * 2, 0.7, 5), -6.5) + lvl(filt(pc, 'lp', 4500), -15) + stereo(lvl(filt(pd, 'lp', 1400), -15), 0) + stereo(lvl(filt(mp, 'lp', 2000), -9.5), 0.15)
    return S.mid(even(filt(S.reverb(mix, 1.3, 0.16, lp=2600, pre=0.03), 'lp', 6500), S.spb * 4))

def dvor_azart():
    S = Song('dvor-azart', 132, 32, seed=13); tr = -5
    prog = [(0, 'm')] * 4 + [TH[0], TH[2], TH[4], TH[6]] * 2 + TH + [(0, 'm'), (0, 'm'), (-2, 'M'), (-5, 'M')] + BR
    def trem(P, at):                                                                         # долгие ноты дробятся: «та-а, та, та, та»
        o = []
        for s, d, n in P:
            if d >= 4: o += [(at + s, 1.4, n + tr, 110), (at + s + 1.5, .45, n + tr, 92), (at + s + 2, .9, n + tr, 104), (at + s + 3, .9, n + tr, 98)]
            else: o.append((at + s, d - .05, n + tr, 108))
        return o
    gt = ph(P1, 16, tr, 110, k=0.5) + trem(P2, 48) + ph(B1, 96, tr, 110)
    gt += [(s, d, n + 12, v - 22) for s, d, n, v in gt]                                      # октава сверху, тише: звонче, но без высоких
    hp = ph(P2m, 32, tr, 96, k=0.5, gap=0.08) + harmo(P2m, 48, prog, tr, 76, gap=.15, sel=lambda s, d: d >= 2)
    hp += [(92 + s, d, n + tr, 92) for s, d, n in [(0, .5, E4), (.5, .5, G4), (1, .5, A4), (1.5, .5, B4), (2, .5, A4), (2.5, .5, B4), (3, .9, B4)]]   # затакт гармошки к связке
    hp += harmo(B1, 96, prog, tr, 86, gap=.1)
    hp += [(s, .9, n + tr, 80) for s, n in ((3, E4), (7, G4), (11, E4), (14, A4), (15, C5))]   # вступление: гармошка коротко окликает
    st, bass, clap, perc = [], [], [], []
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; r = fold(45 + tr + o, 40); c = chord(fold(57 + tr + o, 52), q); r1 = fold(r - 12, 28); brk = 20 <= bar < 24
        full = [r, r + 7, c[0] + 0, c[1], c[2], c[0] + 12]
        if brk: st += L.strum(b, full, [(0, 'd', 96), (2.5, 'u', 70)], dur=.5, spb=S.spb)
        else:                                                                                # «паровозик»: бас-струна, чик-чик
            st += [(b, .45, r, 90), (b + 2, .45, r + 7 if bar % 2 == 0 else r, 84)] + L.strum(b, full[2:], [(1, 'd', 80), (1.5, 'u', 62), (3, 'd', 82), (3.5, 'u', 64)], dur=.28, spb=S.spb)
            if bar >= 12: st += L.strum(b, full[2:], [(.5, 'u', 48), (2.5, 'u', 50)], dur=.2, spb=S.spb)
        nx = fold(fold(45 + tr + prog[(bar + 1) % 32][0], 40) - 12, 28)
        bass += [(b, .9, r1, 100), (b + 2, .9, r1 + 7 if r1 < 34 else r1 - 5, 92)] + ([(b + 3.5, .45, appr(r1, nx, tr), 84)] if nx != r1 else [])
        if brk or bar < 2:
            perc += [(b, .2, 36, 100), (b + .5, .2, 36, 88), (b + 2, .2, 36, 100), (b + 2.5, .2, 36, 88)]; clap += [(b + 1, .2, 39, 96), (b + 3, .2, 39, 100)]     # топ-топ-хлоп
            if bar == 23: clap += [(b + 2 + i * .25, .1, 39, 60 + 8 * i) for i in range(8)]
        else:
            perc += [(b + i, .2, 36, 84 if i % 2 == 0 else 70) for i in range(4)]
            clap += [(b + 1, .2, 39, 84), (b + 3, .2, 39, 90)] + ([(b + 3.5, .2, 39, 76)] if bar % 2 else [])
            perc += [(b + t, .15, n, v) for t, n, v in ((0, 61, 70), (.75, 60, 50), (1, 60, 62), (1.5, 60, 48), (2, 61, 66), (2.5, 60, 50), (2.75, 60, 46), (3, 60, 60), (3.5, 61, 54))]
            perc += [(b + i * .5, .1, 82, 36 if i % 2 else 24) for i in range(8)]
        if bar % 8 == 3 and not brk: perc += [(b + 3 + i * .25, .1, (61, 61, 60, 60)[i], 60 + 8 * i) for i in range(4)]
    g = S.fs('gitara', gt, 25, human=(8, 6)); h = S.fs('garmoshka', hp, 22, human=(10, 4)); sg = S.fs('boj', st, 25, human=(6, 7)); bs = S.fs('bas', bass, 32, human=(7, 5))
    cl = S.fs('hlopki', clap, drums=True, human=(9, 6)); pc = S.fs('perkussiya', perc, drums=True, human=(6, 8))
    mix = lvl(notch(filt(g, 'lp', 3500), 2960), 0) + lvl(notch(filt(h, 'lp', 2600), 2960), -4) + lvl(filt(sg, 'lp', 4200), -5.5) + lvl(even(filt(bs, 'lp', 1500), S.spb * 2, 0.7, 5), -3.5) + lvl(filt(cl, 'lp', 5000), -8.5) + lvl(filt(pc, 'lp', 5000), -7)
    return S.mid(even(filt(S.reverb(mix, 0.6, 0.09, lp=3000), 'lp', 7500), S.spb * 4))

REC = {'dvor-den': dvor_den, 'dvor-vecher': dvor_vecher, 'dvor-azart': dvor_azart}
if __name__ == '__main__':
    for fid in (sys.argv[1:] or list(REC)): L.finalize(REC[fid](), fid)
