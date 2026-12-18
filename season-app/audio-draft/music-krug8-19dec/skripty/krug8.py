# -*- coding: utf-8 -*-
"""Музыка игры, круг 8 (19 декабря 2026): вся оставшаяся музыка, по два варианта.
Отбивки победы и поражения, петли слалома, квиза, аэрохоккея, грустной сцены, сцена на могиле Деда (главная тема скрипкой и квартетом: пьеса и петля),
подложки под голос Деда для баек и трюков, короткие заставки-«удары» четырёх тем.
Всё в ля миноре, на гармонии темы (бас ля-соль-фа-ми). Мелодия темы целиком только в сцене на могиле, в остальном намёк «ля-до-си».
Петли играются два круга подряд, берётся второй: хвосты нот и эха конца лежат в начале. Пьесы и отбивки: первый круг, в конце тишина под хвост.
python3 krug8.py [id ...]      черновой прогон: KRUG3_DRAFT=папка"""
import os, sys, subprocess, numpy as np, soundfile as sf, mido
import krug3_lib as L
from krug3_lib import Song, chord, fold, filt, lvl, stereo, even, appr, harmo, ph, notch, P1, P2, TH, BR, A4, E4, C5, B4, G4, F4, F5, D5, E5, D4, A3, Gs4
HERE = os.path.dirname(os.path.abspath(__file__))
L.VAULT = os.environ.get('KRUG8_VAULT') or '/home/user/champs-edge-files/Музыка/Музыка игры, круг 8 (19.12.2026 00-25)'
if not L.DRAFT: L.OUT = os.path.join(HERE, '..', '..', 'audio-draft', 'music-krug8-19dec')
L.RAW = L.OUT                                                                              # ноты партий лежат в midi/
SR = L.SR; C4, B3, G3, F3, E3, G5, Gs3, Cs5 = 60, 59, 55, 53, 52, 79, 56, 73
P16 = TH + BR                                                                              # Am Am G G F F Em Em | F G Am Am F G Em E
T16 = TH + TH[:7] + [(-5, 'M')]                                                            # Am Am G G F F Em Em | Am Am G G F F Em E
Q16 = [(0, 'm'), (-2, 'M'), (-4, 'M'), (-5, 'm')] * 2 + BR                                 # Am G F Em | Am G F Em | F G Am Am F G Em E
SEV = {0: (57, 60, 64, 67), -2: (55, 59, 62, 64), -4: (53, 57, 60, 64), -5: (52, 55, 59, 62)}   # Am7, G6, Fmaj7, Em7

def start_quiet(out, ms=50):
    """Граница файла чуть раньше первой доли (не больше 50 мс), там, где звук тише всего."""
    n = len(out); mo = np.abs(out).max(axis=1); cand = np.arange(n - int(ms / 1000.0 * SR), n - 24); sc = np.array([mo[i - 24:i + 24].mean() for i in cand]); cut = int(cand[np.argmin(sc)])
    return np.roll(out, n - cut, axis=0)
def shot(S, y, fade=0.15):
    """Пьеса или отбивка: первый круг целиком, последние мгновения плавно в ноль."""
    out = y[:S.n].copy(); k = int(fade * SR); out[-k:] *= np.linspace(1, 0, k)[:, None] ** 2
    a = np.abs(out).max(axis=1); i0 = max(int(np.argmax(a > a.max() * 0.01)) - int(0.006 * SR), 0); out = out[i0:]      # тишину перед первой нотой убрать (остаётся 6 мс)
    k = int(0.004 * SR); out[:k] *= np.linspace(0, 1, k)[:, None]; return out
def dim(S, y, b0, b1):
    """Последний аккорд тает: от доли b0 к доле b1 плавно в ноль (до эха, эхо дозвучит само)."""
    a, b = int(b0 * S.spb * SR), int(b1 * S.spb * SR); g = np.ones(len(y)); g[a:b] = np.cos(np.linspace(0, np.pi / 2, b - a)) ** 2; g[b:] = 0; return y * g[:, None]
def o1(ev, off=0.12): return [(s + off, d, n, v) for s, d, n, v in ev]                     # отбивки начинаются чуть позже нуля: живой сдвиг не выкинет первую ноту
def mel(P, v=100, at=0, tr=0, gap=0.05): return [(at + s, max(d - gap, 0.1), n + tr, v) for s, d, n in P]
def fsx(S, part, ev, program, human=None, lo=74, hi=120, peak=0.4, mod=0):
    """Смычковые с дыханием: на каждой долгой ноте громкость (CC11) плавно растёт и спадает, вибрато (CC1) входит не сразу."""
    if human: ev = S.human(ev, *human)
    os.makedirs(os.path.join(L.RAW, 'midi'), exist_ok=True); mp = os.path.join(L.RAW, 'midi', '%s-%s.mid' % (S.name, part)); wp = os.path.join(L.RAW, '_fs_%s.wav' % S.name)
    m = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); m.tracks.append(tr)
    tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(S.bpm), time=0)); tr.append(mido.Message('program_change', channel=0, program=program, time=0)); msgs = []
    for st, d, n, v in S.rep(ev):
        t0 = int(round(st * 480)); t1 = int(round((st + d) * 480)) - 1; msgs.append((t0, 2, 'on', int(n), int(np.clip(v, 1, 127)))); msgs.append((t1, 0, 'off', int(n), 0))
        if d >= 0.9:
            k = max(4, int(d * 8))
            for i in range(k):
                x = i / float(k - 1); val = lo + (hi - lo) * (0.35 + 0.65 * x / peak) if x < peak else hi - (hi - lo) * 0.7 * (x - peak) / (1 - peak)
                msgs.append((t0 + int(x * (t1 - t0 - 2)), 1, 'cc', 11, int(val)))
                if mod and d >= 1.5: msgs.append((t0 + int(x * (t1 - t0 - 2)), 1, 'cc', 1, int(mod * np.clip((x - 0.15) / 0.3, 0, 1))))
        else: msgs.append((t0, 1, 'cc', 11, int(lo + (hi - lo) * 0.7)))
    msgs.append((int((2 * S.beats + 12) * 480), 0, 'off', 0, 0)); msgs.sort(key=lambda x: (x[0], x[1])); t = 0
    for tick, _, kind, a, b in msgs:
        tick = max(tick, t)
        tr.append(mido.Message('control_change', channel=0, control=a, value=b, time=tick - t) if kind == 'cc' else mido.Message('note_on' if kind == 'on' else 'note_off', channel=0, note=a, velocity=b, time=tick - t)); t = tick
    m.save(mp)
    subprocess.check_call(['fluidsynth', '-ni', '-q', '-g', '0.6', '-R', '0', '-C', '0', '-r', str(SR), '-F', wp, L.SF2, mp], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    y, _ = sf.read(wp); os.remove(wp)
    if len(y) < S.total: y = np.concatenate([y, np.zeros((S.total - len(y), 2))])
    return y[:S.total]
def hits(S, times, make):
    k = S.hits(times, make); return np.concatenate([k, np.zeros(max(S.total - len(k), 0))])       # короткая отбивка: добить до полной длины
def softkick(S, times, f0=115, f1=46, sec=0.24, lp=1800):
    k = hits(S, times, lambda: L.kick(f0, f1, sec)); return filt(np.stack([k, k], 1), 'lp', lp)
def brush(S, times, lo=350, hi=1600, tau=0.05):
    k = S.hits(times, lambda: L.noise(0.2, lo, hi, tau)); return np.stack([k, k], 1)

# =============== 1. ПОБЕДА (отбивки) ===============
# Мотив темы в до мажоре («до-соль-до-ми-ре», те же ходы, что «ля-ми-ля-до-си»), дальше подъём ре-фа-соль на аккордах G, F, C.
WIN = [(0, .75, C5), (.75, .25, G4), (1, .5, C5), (1.5, .5, E5), (2, 1, D5), (3, 1, F5), (4, 3, G5)]
def pobeda_a():
    """Орган арены, медь, литавры, хлопок трибун."""
    S = Song('pobeda-a', 132, 2, seed=101); tp = o1(mel(WIN, 108, gap=.04)); br = o1([(2, .95, 59, 96), (2, .95, 62, 96), (3, .95, 60, 98), (3, .95, 65, 98), (4, 3, 60, 104), (4, 3, 64, 104), (4, 3, 67, 104)])
    og = o1([(0, 1.9, 48, 90), (0, 1.9, 55, 84), (0, 1.9, 60, 84), (2, .95, 43, 92), (2, .95, 55, 86), (2, .95, 59, 86), (3, .95, 41, 94), (3, .95, 53, 88), (3, .95, 57, 88), (4, 3, 36, 100), (4, 3, 48, 96), (4, 3, 55, 92), (4, 3, 64, 92), (4, 3, 72, 88)])
    tm = o1([(3.5, .2, 43, 80), (3.75, .2, 43, 92), (4, 2, 36, 112), (2, .5, 43, 90)])
    t_ = filt(S.fs('truba', tp, 56, human=(5, 4)), 'lp', 3200); b_ = filt(S.fs('med', br, 61, human=(6, 4)), 'lp', 2800); S.note('organ', og)
    o_ = S.leslie(S.organ(og, (.5, .2, 1, .6, .25, .15), cut=3200), 6.2); m_ = filt(S.fs('litavry', tm, 47, human=(4, 4)), 'lp', 1500)
    c_ = S.hits([(4.12, 1.0), (2.12, .5), (3.12, .6)], lambda: L.crowd('clap', 18)); c_ = filt(np.stack([c_, c_], 1), 'lp', 3000)
    mix = lvl(t_, 0) + lvl(b_, -3) + lvl(o_, -3) + lvl(m_, -5) + lvl(c_, -9)
    return shot(S, filt(S.reverb(mix, 1.3, 0.16, lp=2600), 'lp', 5500))
def pobeda_b():
    """Рок: гитары с перегрузом, бас, барабаны. Та же мелодия у соло-гитары."""
    S = Song('pobeda-b', 138, 2, seed=102); ld = o1(mel(WIN, 110, gap=.04)); pw = lambda t, r, d, v: [(t, d, r, v), (t, d, r + 7, v - 4), (t, d, r + 12, v - 6)]
    rg = o1(pw(0, 48, .7, 104) + pw(.75, 48, .2, 92) + pw(1, 48, .45, 100) + pw(1.5, 48, .45, 100) + pw(2, 43, .95, 106) + pw(3, 41, .95, 108) + pw(4, 48, 3, 112))
    bs = o1([(0, .7, 36, 104), (1, .45, 36, 98), (1.5, .45, 36, 98), (2, .95, 31, 104), (3, .95, 29, 106), (4, 3, 36, 110)])
    dr = o1([(0, .2, 36, 110), (1, .2, 38, 100), (1.5, .2, 36, 100), (2, .2, 36, 108), (2.5, .2, 38, 96), (3, .2, 45, 100), (3.25, .2, 45, 100), (3.5, .2, 43, 104), (3.75, .2, 41, 108), (4, .3, 36, 118), (4, .3, 38, 104), (4, 2, 49, 70)])
    amp = lambda y, g, lp=3000: np.stack([L.amp(y[:, 0], g, lp=lp), L.amp(y[:, 1], g, lp=lp)], 1)
    l_ = amp(S.fs('solo', ld, 27, human=(5, 4)), 12, 2300); r_ = amp(S.fs('ritm', rg, 27, human=(6, 4)), 9, 2200); b_ = filt(S.fs('bas', bs, 34, human=(4, 4)), 'lp', 1200); d_ = filt(S.fs('barabany', dr, drums=True, human=(4, 4)), 'lp', 4200)
    mix = lvl(l_, -1) + lvl(r_, -2.5) + lvl(b_, -3) + lvl(d_, -3)
    return shot(S, filt(S.reverb(mix, 1.0, 0.12, lp=2400), 'lp', 5500))

# =============== 2. ПОРАЖЕНИЕ (отбивки) ===============
def porazh_a():
    """Нейлоновая гитара и тихие струнные: «до-си-ля» вниз, потом шаг вверх на светлый до мажор."""
    S = Song('porazhenie-a', 116, 2, seed=103)
    gt = o1([(0, .95, C5, 92), (1, .95, B4, 86), (2, 1.4, A4, 90), (3.5, .45, G4, 78), (4, 3.2, C5, 88), (0, 1.9, 45, 80), (.02, 1.9, 57, 66), (.04, 1.9, 64, 62), (2, 1.9, 41, 80), (2.02, 1.9, 60, 64), (4, 3.2, 48, 82), (4.03, 3.2, 55, 68), (4.06, 3.2, 64, 68), (4.5, 2.6, 67, 60)])
    sg = o1([(0, 1.95, 57, 70), (0, 1.95, 60, 70), (2, 1.95, 53, 70), (2, 1.95, 57, 70), (4, 3, 52, 74), (4, 3, 55, 74), (4, 3, 60, 72)])
    g_ = filt(S.fs('gitara', gt, 24, human=(8, 4)), 'lp', 3200); s_ = filt(fsx(S, 'strunnye', sg, 48, lo=60, hi=100), 'lp', 2200)
    return shot(S, filt(S.reverb(lvl(g_, 0) + lvl(s_, -8), 1.6, 0.22, lp=2400), 'lp', 5000))
def porazh_b():
    """Электропиано и губная гармошка: «ля-соль-ми» вниз, потом вверх на до с открытой ноной (вопрос, а не точка)."""
    S = Song('porazhenie-b', 112, 2, seed=104)
    hm = o1([(0, 1.4, A4, 84), (1.5, .45, G4, 76), (2, 1.9, E4, 82), (4, 3, G4, 80)])
    ep = o1([(0, 1.9, 45, 78), (.02, 1.9, 57, 70), (.04, 1.9, 60, 68), (.06, 1.9, 64, 66), (2, 1.9, 41, 78), (2.02, 1.9, 57, 68), (2.04, 1.9, 60, 66), (2.06, 1.9, 64, 62), (4, 3.2, 48, 80), (4.03, 3.2, 55, 70), (4.06, 3.2, 62, 68), (4.09, 3.2, 64, 68), (5, 2.2, 72, 60)])
    h_ = notch(filt(S.fs('garmoshka', hm, 22, human=(8, 3)), 'lp', 2400), 2960); e_ = filt(S.fs('elektropiano', ep, 4, human=(6, 4)), 'lp', 2600)
    return shot(S, filt(S.reverb(lvl(e_, 0) + lvl(h_, -5), 1.5, 0.2, lp=2400), 'lp', 4500))

# =============== 3. СЛАЛОМ (петли) ===============
SL_A1 = [(0, .5, A4), (.5, .5, C5), (1, 1, B4), (2, .5, A4), (2.5, .5, E4), (3, 1, A4), (4, .5, C5), (4.5, .5, E5), (5, .5, D5), (5.5, .5, C5), (6, 2, A4),
         (8, .5, B4), (8.5, .5, D5), (9, 1, B4), (10, .5, G4), (10.5, .5, D4), (11, 1, G4), (12, .5, B4), (12.5, .5, D5), (13, .5, C5), (13.5, .5, B4), (14, 2, G4),
         (16, .5, A4), (16.5, .5, C5), (17, 1, A4), (18, .5, F4), (18.5, .5, C5), (19, 1, A4), (20, .5, C5), (20.5, .5, D5), (21, .5, C5), (21.5, .5, A4), (22, 2, F4),
         (24, .5, G4), (24.5, .5, B4), (25, 1, G4), (26, .5, E4), (26.5, .5, G4), (27, 1, B4), (28, .5, E5), (28.5, .5, D5), (29, .5, B4), (29.5, .5, G4), (30, 1.5, E4)]
SL_A2 = [(32, 1.5, C5), (33.5, .5, A4), (34, 2, C5), (36, 1.5, D5), (37.5, .5, B4), (38, 2, D5), (40, 1, E5), (41, .5, D5), (41.5, .5, C5), (42, .5, B4), (42.5, 1.5, A4),
         (44, .5, A4), (44.5, .5, C5), (45, 1, B4), (46, 2, A4), (48, 1.5, C5), (49.5, .5, A4), (50, 1, F4), (51, 1, A4), (52, 1.5, D5), (53.5, .5, B4), (54, 1, G4), (55, 1, B4),
         (56, 1, E5), (57, 1, D5), (58, 1, B4), (59, 1, G4), (60, 1, Gs4), (61, 1, B4), (62, 1.5, E4)]
def slalom_a():
    """«Паровозик», 150: гитара ведёт, во второй половине губная гармошка. Родня «двор день»."""
    S = Song('slalom-a', 150, 16, seed=81); prog = P16; gt = mel(SL_A1, 106); hp = mel(SL_A2, 92, gap=.08); pick, uke, bass, clap, perc = [], [], [], [], []
    gt += harmo(SL_A2, 0, prog, 0, 76, sel=lambda s, d: d >= 1)                             # гитара подпевает гармошке на долгих нотах
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; r = 45 + o; c = chord(57 + o, q); r1 = fold(r - 12, 28); nx = fold(45 + prog[(bar + 1) % 16][0] - 12, 28); hi = sorted(fold(n, 60) for n in c)
        pat = [r, c[1], c[2], c[1], r + 7, c[1], c[2], c[1]]
        pick += [(b + i * .5, .9, pat[i], 84 if i in (0, 4) else 64) for i in range(8)]
        uke += L.strum(b, hi, [(1, 'd', 64), (1.5, 'u', 50), (3, 'd', 66), (3.5, 'u', 52)], spb=S.spb)
        bass += [(b, .9, r1, 98), (b + 2, .9, r1 + 7 if r1 + 7 <= 40 else r1 - 5, 90)]
        if nx != r1: bass += [(b + 3, .45, r1 + 7, 76), (b + 3.5, .45, nx - 1, 80)] if (o, q) == (-5, 'M') else [(b + 3, .45, r1 + (4 if q == 'M' else 3), 76), (b + 3.5, .45, appr(r1, nx), 80)]
        clap += [(b + 1, .2, 39, 76), (b + 3, .2, 39, 84)]
        if bar % 4 == 3: clap += [(b + 3.5, .2, 39, 70)]
        perc += [(b, .2, 64, 66), (b + 1.5, .2, 61, 54), (b + 2, .2, 64, 60), (b + 2.5, .2, 60, 50), (b + 3.5, .2, 61, 56)] + [(b + i * .5, .1, 82, 34 if i % 2 else 22) for i in range(8)]
        if bar % 4 == 3: perc += [(b + 3 + i * .25, .1, (60, 60, 61, 61)[i], 52 + 8 * i) for i in range(4)]
    g = S.fs('gitara', gt, 25, human=(7, 6)); h = S.fs('garmoshka', hp, 22, human=(9, 4)); pk = S.fs('perebor', pick, 24, human=(6, 6)); uk = S.fs('ukulele', uke, 24, human=(5, 5))
    bs = S.fs('bas', bass, 32, human=(6, 5)); cl = S.fs('hlopki', clap, drums=True, human=(7, 6)); pc = S.fs('perkussiya', perc, drums=True, human=(6, 8))
    mix = lvl(notch(filt(g, 'lp', 3500), 2960), 0) + lvl(notch(filt(h, 'lp', 2600), 2960), -4) + lvl(filt(pk, 'lp', 4500), -6) + lvl(filt(uk, 'lp', 3500), -10) + lvl(even(filt(bs, 'lp', 1500), S.spb * 2, 0.7, 5), -3.5) + lvl(filt(cl, 'lp', 4500), -9) + lvl(filt(pc, 'lp', 5000), -10)
    return S.mid(even(filt(S.reverb(mix, 0.7, 0.10, lp=3000), 'lp', 7000), S.spb * 4, 0.8, 3))
SL_B = [(0, 1, A4), (1, .5, C5), (1.5, 1.5, B4), (3, .5, A4), (3.5, .5, G4), (4, 1, A4), (5, .5, E4), (5.5, .5, A4), (6, 2, C5),
        (8, 1, B4), (9, .5, D5), (9.5, 1.5, B4), (11, .5, G4), (11.5, .5, A4), (12, 1, B4), (13, .5, G4), (13.5, .5, B4), (14, 2, D5),
        (16, 1, C5), (17, .5, A4), (17.5, 1.5, C5), (19, .5, D5), (19.5, .5, C5), (20, 1, A4), (21, .5, F4), (21.5, .5, A4), (22, 2, C5),
        (24, 1, B4), (25, .5, G4), (25.5, 1.5, B4), (27, .5, A4), (27.5, .5, G4), (28, 1.5, E4), (29.5, .5, G4), (30, 1.5, B4)]
SL_B2 = [(s, d, n) for s, d, n in SL_B if s < 28] + [(28, 1, Gs4), (29, 1, B4), (30, 1.5, E4)]      # второй круг кончается на ми мажоре
def slalom_b():
    """Дворовый шаффл, 138: аккордеон ведёт, гитара отвечает, бас «раз-два», бонги."""
    S = Song('slalom-b', 138, 16, swing=1 / 6.0, seed=82); prog = T16
    ac = mel(SL_B, 96, gap=.08) + harmo(SL_B2, 32, prog, 0, 70, gap=.1, sel=lambda s, d: d >= 1); gt = mel(SL_B2, 108, at=32); chop, bass, perc, clap = [], [], [], []
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; r = 45 + o; c = chord(57 + o, q); r1 = fold(r - 12, 28); nx = fold(45 + prog[(bar + 1) % 16][0] - 12, 28); hi = sorted(fold(n, 57) for n in c)
        chop += [(b + t + j * .008, .22, n, v - 3 * j) for t, v in ((.5, 62), (1.5, 70), (2.5, 62), (3.5, 70)) for j, n in enumerate(hi)]       # гитара на слабую долю
        bass += [(b, .9, r1, 98), (b + 1, .9, r1 + 12, 78), (b + 2, .9, r1 + 7 if r1 + 7 <= 40 else r1 - 5, 92), (b + 3, .9, r1 + 12 if nx == r1 else (nx + 11 if (o, q) == (-5, 'M') else appr(r1 + 12, nx + 12)), 80)]
        perc += [(b, .2, 64, 68), (b + 1, .2, 61, 56), (b + 1.5, .2, 61, 46), (b + 2, .2, 64, 62), (b + 3, .2, 60, 54), (b + 3.5, .2, 61, 50)] + [(b + i * .5, .1, 82, 32 if i % 2 == 0 else 20) for i in range(8)]
        clap += [(b + 1, .2, 39, 70), (b + 3, .2, 39, 80)]
        if bar % 4 == 3: perc += [(b + 2.5, .2, 60, 58), (b + 3, .2, 61, 64), (b + 3.5, .2, 64, 70)]
    a = S.fs('akkordeon', ac, 21, human=(9, 4)); g = S.fs('gitara', gt, 25, human=(8, 6)); ch = S.fs('gitara-ritm', chop, 24, human=(6, 5)); bs = S.fs('bas', bass, 32, human=(6, 5))
    pc = S.fs('perkussiya', perc, drums=True, human=(6, 8)); cl = S.fs('hlopki', clap, drums=True, human=(8, 6))
    mix = lvl(filt(a, 'lp', 2600), -1.5) + lvl(notch(filt(g, 'lp', 3500), 2960), -1) + lvl(filt(ch, 'lp', 3500), -7) + lvl(even(filt(bs, 'lp', 1400), S.spb * 2, 0.7, 5), -3) + lvl(filt(pc, 'lp', 5000), -9) + lvl(filt(cl, 'lp', 4500), -10)
    return S.mid(even(filt(S.reverb(mix, 0.7, 0.10, lp=3000), 'lp', 6500), S.spb * 4, 0.8, 3))

# =============== 4. КВИЗ (петли) ===============
KV_A = [(6, 1, A4), (7, 1.4, C5), (8.5, 3, B4), (22, 1, C5), (23, 1, A4), (24, 3, G4), (38, 1, E5), (39, 1, D5), (40, 3, C5), (46, 1, A4), (47, 1, B4), (48, 2.5, C5), (54, 1, B4), (55, 1, D5), (56, 2.5, B4), (60, 2, Gs4)]
def kviz_a():
    """«Часики», 96: маримба перебирает аккорд, контрабас, деревянный «тик-так», вибрафон редкими нотами."""
    S = Song('kviz-a', 96, 16, seed=83); mr, bass, tick = [], [], []
    for bar, (o, q) in enumerate(P16):
        b = bar * 4; r = 57 + o; c = chord(r, q); r1 = fold(45 + o, 33)
        pat = [r - 12, r - 5, c[1], r - 5, r, r - 5, c[1], r - 5]
        mr += [(b + i * .5, .6, pat[i], 76 if i in (0, 4) else 58) for i in range(8)]
        bass += [(b, 1.4, r1, 88), (b + 2.5, .9, r1 + 7 if r1 + 7 <= 47 else r1 - 5, 72)]
        tick += [(b + i, .1, 77 if i % 2 == 0 else 76, 44 if i % 2 == 0 else 36) for i in range(4)]
    m_ = filt(S.fs('marimba', mr, 12, human=(6, 5)), 'lp', 2600); b_ = even(filt(S.fs('bas', bass, 32, human=(6, 4)), 'lp', 1200), S.spb * 2, 0.6, 4)
    t_ = filt(S.fs('tik-tak', tick, drums=True, human=(4, 4)), 'lp', 2400); v_ = filt(S.fs('vibrafon', mel(KV_A, 74), 11, human=(9, 5)), 'lp', 2200)
    mix = lvl(m_, 0) + lvl(b_, -3) + lvl(t_, -13) + lvl(v_, -7)
    return S.mid(even(filt(S.reverb(mix, 1.0, 0.10, lp=2200, pre=0.03), 'lp', 4500), S.spb * 4, 0.85, 3))
KV_B = [(4, 3, E4), (8, 2, D4), (10, 1.5, B3), (20, 3, C4), (24, 3.5, B3), (36, 3, E4), (40, 2, D4), (42, 1.8, G4), (52, 3, A4), (56, 2, G4), (60, 2.5, E4)]
def kviz_b():
    """Лёгкая босса, 88: нейлоновая гитара мягкими аккордами, контрабас, щётка, кларнет внизу редкими долгими нотами."""
    S = Song('kviz-b', 88, 16, seed=84); gt, bass, sh, rim = [], [], [], []
    for bar, (o, q) in enumerate(T16):
        b = bar * 4; ch = list(SEV[o]) if q == 'm' or o != -5 else [52, 56, 59, 62]; r1 = fold(45 + o, 33)
        for t, v in (((0, 64), (1.5, 56), (3, 58)) if bar % 2 == 0 else ((.5, 58), (2, 62), (3.5, 54))): gt += [(b + t + j * .014, min(1.2, 3.9 - t), n, v - 2 * j) for j, n in enumerate(ch)]
        bass += [(b, 1.4, r1, 86), (b + 1.5, .45, r1, 64), (b + 2, 1.4, r1 + 7 if r1 + 7 <= 47 else r1 - 5, 78)]
        sh += [(b + i * .5, 0.5 if i % 2 else 0.8) for i in range(8)]
        rim += [(b + t, .2, 37, 46) for t in ((0, 1.5, 3) if bar % 2 == 0 else (1, 2.5))]
    g_ = filt(S.fs('gitara', gt, 24, human=(9, 5)), 'lp', 2800); b_ = even(filt(S.fs('bas', bass, 32, human=(7, 4)), 'lp', 1200), S.spb * 2, 0.6, 4)
    c_ = filt(fsx(S, 'klarnet', mel(KV_B, 84, gap=.1), 71, human=(10, 3), lo=70, hi=108), 'lp', 1800); s_ = brush(S, sh, 500, 2200, 0.03); r_ = filt(S.fs('obodok', rim, drums=True, human=(5, 4)), 'lp', 2800)
    mix = lvl(g_, 0) + lvl(b_, -3) + lvl(c_, -6) + lvl(s_, -17) + lvl(r_, -13)
    return S.mid(even(filt(S.reverb(mix, 1.1, 0.11, lp=2200, pre=0.03), 'lp', 4200), S.spb * 4, 0.85, 3))

# =============== 5. АЭРОХОККЕЙ (петли) ===============
AE_A = [(32, .75, C5), (32.75, .75, A4), (33.5, .5, C5), (34, 1, D5), (35, 1, C5), (36, .75, D5), (36.75, .75, B4), (37.5, .5, D5), (38, 1, E5), (39, 1, D5),
        (40, .5, E5), (40.5, .5, E5), (41, .5, D5), (41.5, .5, C5), (42, 1, A4), (43, 1, C5), (44, .5, A4), (44.5, .5, C5), (45, 1.5, B4),
        (48, .75, C5), (48.75, .75, A4), (49.5, .5, C5), (50, 1, F5), (51, 1, D5), (52, .75, D5), (52.75, .75, B4), (53.5, .5, D5), (54, 1, G5), (55, 1, D5),
        (56, 1, E5), (57, 1, B4), (58, 1, G4), (59, 1, B4), (60, .5, Gs4), (60.5, .5, B4), (61, 1, E5)]
AE_A0 = [(2.5, .5, A4), (3, .5, C5), (3.5, .5, B4), (10.5, .5, A4), (11, .5, C5), (11.5, .5, A4), (18.5, .5, A4), (19, .5, C5), (19.5, .5, B4), (26.5, .5, C5), (27, .5, D5), (27.5, .5, C5)]   # первая половина: короткие реплики
def aero_a():
    """Аркада, 132: ровная бочка, синтезаторный бас октавами, быстрый перебор, мягкий «квадрат» ведёт во второй половине. Верх срезан."""
    S = Song('aerohokkej-a', 132, 16, seed=85); prog = Q16; kk, bass, arp, clap, tom = [], [], [], [], []
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; r1 = fold(33 + o, 28); c = chord(57 + o, q); seq = [c[0], c[1], c[2], c[0] + 12, c[2], c[1]]
        kk += [(b + i, 1.0 if i % 2 == 0 else .9) for i in range(4)]
        bass += [(b + i * .5, .4, r1 + (12 if i % 2 else 0), 100 if i % 2 == 0 else 84) for i in range(8)]
        arp += [(b + i * .25, .22, seq[i % 6], 70 if i % 4 == 0 else 54) for i in range(16)]
        clap += [(b + 1, .2, 39, 76), (b + 3, .2, 39, 84)]
        if bar % 2: clap += [(b + 3.75, .2, 39, 60)]
        if bar % 8 == 7: tom += [(b + 2 + i * .5, .2, (47, 45, 43, 41)[i], 84 + 6 * i) for i in range(4)]
    k_ = softkick(S, kk, 130, 50, 0.2, 2200); b_ = filt(S.fs('bas', bass, 38, human=(3, 4)), 'lp', 1400); a_ = filt(S.fs('perebor', arp, 80, human=(2, 4)), 'lp', 1900)
    l_ = filt(S.fs('solo', mel(AE_A, 100, gap=.06) + mel(AE_A0, 86, gap=.06), 80, human=(4, 3)), 'lp', 2400, 4); c_ = filt(S.fs('hlopok', clap, drums=True, human=(4, 5)), 'lp', 3800); t_ = filt(S.fs('tomy', tom, drums=True, human=(4, 4)), 'lp', 2500)
    mix = lvl(k_, -1) + lvl(even(b_, S.spb * 2, 0.6, 4), -2) + lvl(a_, -9) + lvl(l_, -3.5) + lvl(c_, -9) + lvl(t_, -6)
    return S.mid(even(filt(S.reverb(mix, 0.8, 0.09, lp=2400), 'lp', 5000), S.spb * 4, 0.85, 3))
AE_B = [(6, 1, A4), (7, 1.4, C5), (8.5, 2.5, B4), (14, .5, D5), (14.5, 1, B4), (22, .5, C5), (22.5, .5, A4), (23, .9, F4), (30, .5, E4), (30.5, .5, G4), (31, .9, B4),
        (38, .5, E5), (38.5, .5, D5), (39, .9, C5), (46, .5, B4), (46.5, .5, D5), (47, .9, B4), (54, .5, A4), (54.5, .5, C5), (55, .9, A4), (60, .5, Gs4), (60.5, .5, B4), (61, 1.4, E5)]
def aero_b():
    """Фанк, 120: слэп-бас с синкопами, клавинет рубит аккорды, орган отвечает короткими фразами, барабаны."""
    S = Song('aerohokkej-b', 120, 16, seed=86); prog = T16; dr, bass, clv = [], [], []
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; r = fold(33 + o, 28); c = [fold(n, 55) for n in chord(57 + o, q)]; t7 = 10
        bass += [(b, .45, r, 108), (b + .75, .2, r, 84), (b + 1.5, .4, r + 12, 96), (b + 2, .45, r, 104), (b + 2.75, .2, r + t7, 84), (b + 3, .4, r + 12, 96)]
        bass += [(b + 3.5, .4, r + 7, 88)] if bar % 2 == 0 else [(b + 3.5, .2, r + 12, 84), (b + 3.75, .2, r + (11 if (o, q) == (-5, 'M') else t7), 80)]
        clv += [(b + t, .16, n, v) for t, v in ((.5, 78), (1.25, 66), (1.75, 74), (2.5, 78), (3.25, 70)) for n in c]
        dr += [(b, .2, 36, 108), (b + 1, .2, 38, 92), (b + 2.5, .2, 36, 96), (b + 3, .2, 38, 96)] + [(b + i * .5, .1, 42, 44 if i % 2 == 0 else 30) for i in range(8)]
        if bar % 2: dr += [(b + 1.75, .2, 36, 84), (b + 3.75, .2, 38, 58)]
        if bar % 8 == 7: dr += [(b + 3.25, .2, 38, 70), (b + 3.5, .2, 45, 86), (b + 3.75, .2, 43, 92)]
    S.note('organ', mel(AE_B, 96))
    d_ = filt(S.fs('barabany', dr, drums=True, human=(5, 5)), 'lp', 4200); b_ = even(filt(S.fs('bas', bass, 36, human=(4, 4)), 'lp', 1800), S.spb * 2, 0.6, 4); c_ = filt(S.fs('klavinet', clv, 7, human=(4, 5)), 'lp', 2600)
    o_ = S.leslie(S.organ(mel(AE_B, 96), (.3, .15, 1, .5, .2, 0), cut=3000, human=(6, 4)), 5.5)
    mix = lvl(d_, -2) + lvl(b_, -1) + lvl(c_, -8) + lvl(o_, -5)
    return S.mid(even(filt(S.reverb(mix, 0.8, 0.09, lp=2400), 'lp', 5200), S.spb * 4, 0.85, 3))

# =============== 6. ГРУСТНАЯ СЦЕНА (петли) ===============
GR_A = [(2, 1.5, E5), (3.5, .5, D5), (4, 3, C5), (10, 1.5, D5), (11.5, .5, C5), (12, 3, B4), (18, 1.5, C5), (19.5, .5, B4), (20, 3, A4), (26, 1, G4), (27, 1, A4), (28, 3, B4),
        (34, 1, A4), (35, 1, C5), (36, 3, B4), (42, 1, C5), (43, 1, D5), (44, 3.5, E5), (50, 1, D5), (51, 1, C5), (52, 3, B4), (58, 1, G4), (59, 1, A4), (60, 3, B4)]
def grust_a():
    """Пианино и тихие струнные, 72: левая рука перебирает аккорд, правая редкими фразами вниз."""
    S = Song('grust-a', 72, 16, seed=87); lh, pad = [], []
    for bar, (o, q) in enumerate(P16):
        b = bar * 4; r = 45 + o; c = chord(57 + o, q)
        lh += [(b, 3.9, r, 70), (b + 1, 2.9, r + 7, 56), (b + 2, 1.9, c[1], 58), (b + 3, .9, r + 7, 50)]
        pad += [(b, 3.95, n, 64) for n in (c[0], c[2], c[1] + 12)]
    p_ = filt(S.fs('pianino', lh + mel(GR_A, 80), 0, human=(14, 5)), 'lp', 2400); s_ = filt(fsx(S, 'strunnye', pad, 48, lo=64, hi=96, peak=.5), 'lp', 1800)
    mix = lvl(p_, 0) + lvl(s_, -11)
    return S.mid(even(filt(S.reverb(mix, 2.0, 0.22, lp=2200, pre=0.03), 'lp', 4200), S.spb * 4, 0.8, 3))
G12 = TH + [(-4, 'M'), (-2, 'M'), (-5, 'm'), (-5, 'M')]                                    # Am Am G G F F Em Em F G Em E
GR_B = [(4, 2.9, E4), (7, .9, D4), (8, 3.9, B3), (12, 2.9, D4), (15, .9, B3), (16, 3.9, C4), (20, 2.9, A3), (23, .9, C4), (24, 3.9, B3), (28, 3.5, E3),
        (32, 2.9, C4), (35, .9, A3), (36, 2.9, D4), (39, .9, B3), (40, 3.9, B3), (44, 3.5, Gs3)]
def grust_b():
    """Нейлоновая гитара и виолончель, 66: тихий перебор, виолончель поёт внизу долгими нотами."""
    S = Song('grust-b', 66, 12, seed=88); arp = []
    for bar, (o, q) in enumerate(G12):
        b = bar * 4; r = 45 + o; c = chord(57 + o, q); pat = [r, c[0], c[1], c[2], c[0] + 12, c[2], c[1], c[0]]
        arp += [(b + i * .5, min(2.4, 4.05 - i * .5), pat[i], 66 if i in (0, 4) else 52) for i in range(8)]
    g_ = filt(S.fs('gitara', arp, 24, human=(13, 6)), 'lp', 2600); c_ = filt(fsx(S, 'violonchel', mel(GR_B, 92), 42, human=(14, 3), lo=62, hi=112, mod=24), 'lp', 2200)
    mix = lvl(g_, 0) + lvl(c_, -3.5)
    return S.mid(even(filt(S.reverb(mix, 2.0, 0.2, lp=2200, pre=0.03), 'lp', 4200), S.spb * 4, 0.8, 3))

# =============== 7. СЦЕНА НА МОГИЛЕ ДЕДА: главная тема скрипкой ===============
# Пьеса, 72 удара, 20 тактов: такт вступления, круг темы 1 (8 тактов), круг темы 2 (8), ля минор и светлый ля мажор в конце, такт тишины под эхо.
MOG_PROG = [(0, 'm')] + TH + TH + [(0, 'm'), (0, 'M'), (0, 'M')]
MOG_END = [(68, 4, A4), (72, 5, A4)]
def _mog_tema(loop):
    if loop: return [(s, d, n) for s, d, n in P1] + [(s + 32, d, n) for s, d, n in P2]
    return [(s + 4, d, n) for s, d, n in P1] + [(s + 36, d, n) for s, d, n in P2] + MOG_END
def _violin(y): return filt(notch(y, 2960, depth=.5), 'lp', 4200)
def mogila_skripka(loop=False):
    """Соло-скрипка. Под ней очень тихие струнные долгими нотами (чтобы скрипка не висела в пустоте)."""
    S = Song(('petlya-' if loop else '') + 'mogila-skripka', 72, 16 if loop else 20, seed=91); prog = TH + TH if loop else MOG_PROG; T = _mog_tema(loop); pad = []
    off = 0 if loop else .12
    for bar, (o, q) in enumerate(prog[:16 if loop else 19]):
        b = bar * 4 + off; c = chord(57 + o, q); d = 5.5 if (not loop and bar == 18) else 3.95      # последний такт: ля мажор, держится дольше
        pad += [(b, d, 45 + o, 66), (b, d, c[0], 60), (b, d, c[2], 58), (b, d, c[1] + (12 if c[1] + 12 <= 69 else 0), 56)]
    v_ = _violin(fsx(S, 'skripka', mel(T, 100, at=off), 40, human=(16, 3), lo=66, hi=122, peak=.45, mod=30)); p_ = filt(fsx(S, 'strunnye', pad, 48, lo=58, hi=92, peak=.5), 'lp', 1500)
    mix = lvl(v_, 0) + lvl(p_, -12); mix = mix if loop else dim(S, mix, 74, 78.2); y = filt(S.reverb(mix, 2.4, 0.26, lp=2600, pre=0.04), 'lp', 5000)
    return S.mid(even(y, S.spb * 4, 0.6, 3)) if loop else shot(S, y, .6)
def mogila_kvartet(loop=False):
    """Струнный квартет: первая скрипка ведёт тему, вторая вступает во втором круге секстой ниже, альт идёт половинными нотами, виолончель держит бас ля-соль-фа-ми."""
    S = Song(('petlya-' if loop else '') + 'mogila-kvartet', 72, 16 if loop else 20, seed=92); prog = TH + TH if loop else MOG_PROG; T = _mog_tema(loop); off = 0 if loop else .12; a0 = 0 if loop else 4
    v2 = harmo(P2, a0 + 32, prog, 0, 84, gap=.06, sel=lambda s, d: d >= 1) + harmo(P1, a0, prog, 0, 70, gap=.06, sel=lambda s, d: d >= 2.5); al, vc = [], []
    for bar, (o, q) in enumerate(prog):
        b = bar * 4; c = chord(57 + o, q); r = 45 + o; nb = prog[(bar + 1) % len(prog)][0]
        if not loop and bar >= 19: break
        if not loop and bar == 18:
            al += [(b, 7.6, 61, 78), (b, 7.6, 64, 70)]; vc += [(b, 7.6, 45, 84)]; v2 += [(b, 7.6, 57, 72)]; continue
        if not loop and bar == 17: al += [(b, 3.9, 60, 76)]; vc += [(b, 2.9, 45, 82), (b + 3, .9, 40, 70)]; v2 += [(b, 3.9, 64, 70)]; continue
        al += [(b, 1.95, c[1], 74), (b + 2, 1.95, c[2] if bar % 2 == 0 else c[0], 70)]
        if bar % 2 == 0 or nb == o: vc += [(b, 3.95, r, 84)]
        else: vc += [(b, 2.95, r, 84), (b + 3, .95, appr(r, 45 + nb), 72)]
    def clip(e):
        st, d, n, v = e; nb_ = int(st // 4) + 1
        if nb_ < len(prog) and st + d > nb_ * 4 + .1 and prog[nb_] != prog[nb_ - 1] and d < 7: d = nb_ * 4 - st - .06
        return (st, d, n, v)
    v2 = [clip(e) for e in v2]; v2 = [e for e in v2 if e[1] >= .4]
    sh = lambda ev: [(s + off, d, n, v) for s, d, n, v in ev]
    a_ = _violin(fsx(S, 'skripka-1', mel(T, 100, at=off), 40, human=(16, 3), lo=66, hi=122, peak=.45, mod=28)); b_ = _violin(fsx(S, 'skripka-2', sh(v2), 40, human=(18, 3), lo=62, hi=108, peak=.5, mod=18))
    c_ = filt(fsx(S, 'alt', sh(al), 41, human=(18, 3), lo=62, hi=104, peak=.5, mod=12), 'lp', 3000); d_ = filt(fsx(S, 'violonchel', sh(vc), 42, human=(16, 3), lo=64, hi=108, peak=.4, mod=14), 'lp', 2200)
    mix = stereo(lvl(a_, 0).mean(axis=1), -.3) + stereo(lvl(b_, -6).mean(axis=1), -.1) + stereo(lvl(c_, -7).mean(axis=1), .15) + stereo(lvl(d_, -4.5).mean(axis=1), .3)
    mix = mix if loop else dim(S, mix, 74, 78.2); y = filt(S.reverb(mix, 2.2, 0.24, lp=2600, pre=0.04), 'lp', 5000)
    return S.mid(even(y, S.spb * 4, 0.6, 3)) if loop else shot(S, y, .6)

# =============== 8. ПОДЛОЖКИ ПОД ГОЛОС ДЕДА (петли): всё ниже полосы голоса ===============
def bed_bajki_a():
    """Байки A, 84: контрабас шагает половинными, тёплый низкий гул аккорда, еле слышная щётка."""
    S = Song('bed-bajki-a', 84, 16, seed=93); bass, pad, sh = [], [], []
    for bar, (o, q) in enumerate(P16):
        b = bar * 4; r = fold(45 + o, 40); nx = fold(45 + P16[(bar + 1) % 16][0], 40); c = chord(45 + o, q)
        bass += [(b, 1.9, r, 90), (b + 2, 1.4, r + 7 if r + 7 <= 52 else r - 5, 78)]
        if nx != r: bass += [(b + 3.5, .45, appr(r, nx), 68)]
        pad += [(b, 3.98, n, 80) for n in (c[0], c[2], c[0] + 12)]
        sh += [(b + 1, .6), (b + 3, .7)]
    b_ = even(filt(S.fs('bas', bass, 32, human=(8, 4)), 'lp', 420, 4), S.spb * 2, 0.7, 5); S.note('gul', pad)
    p_ = stereo(S.tone(pad, lambda k: (1.0, .4, .15)[k - 1] if k <= 3 else 0, att=.25, rel=.4, cut=320), 0); s_ = brush(S, sh, 350, 900, .06)
    mix = lvl(b_, 0) + lvl(p_, -6) + lvl(s_, -22)
    return S.mid(even(filt(S.reverb(mix, 1.2, 0.08, lp=600), 'lp', 2500), S.spb * 4, 0.85, 3))
def bed_bajki_b():
    """Байки B, 72: нейлоновая гитара перебирает низкие струны, контрабас долгими нотами."""
    S = Song('bed-bajki-b', 72, 16, seed=94); arp, bass = [], []
    for bar, (o, q) in enumerate(T16):
        b = bar * 4; r = fold(45 + o, 40); c = [fold(n, 45) for n in chord(45 + o, q)]; pat = [r, c[0], c[1], c[2], c[1], c[0]] if bar % 2 == 0 else [r, c[1], c[2], c[1], c[0], c[1]]
        arp += [(b + (0, 1, 1.5, 2, 3, 3.5)[i], min(1.8, 3.95 - (0, 1, 1.5, 2, 3, 3.5)[i]), pat[i], 74 if i == 0 else 58) for i in range(6)]
        bass += [(b, 3.9, fold(33 + o, 28) + 12, 80)]
    g_ = filt(S.fs('gitara', arp, 24, human=(12, 5)), 'lp', 380, 4); b_ = filt(S.fs('bas', bass, 32, human=(8, 3)), 'lp', 300, 4)
    mix = lvl(g_, 0) + lvl(even(b_, S.spb * 2, 0.7, 5), -3)
    return S.mid(even(filt(S.reverb(mix, 1.4, 0.10, lp=600), 'lp', 2500), S.spb * 4, 0.85, 3))
def bed_tryuki_a():
    """Трюки A, 117 (темп темы): мягкая бочка на каждую долю, бас толкается восьмыми с октавой, низкий том раз в четыре такта."""
    S = Song('bed-tryuki-a', 117, 16, seed=95); kk, sub, tom = [], [], []
    for bar, (o, q) in enumerate(P16):
        b = bar * 4; r = fold(33 + o, 28) + 12
        kk += [(b + i, 1.0 if i % 2 == 0 else .88) for i in range(4)]
        sub += [(b + i * .5 + .5, .36, r + (12 if i == 3 else (7 if i == 5 else 0)), 100 if i % 2 else 86) for i in range(7)] + [(b + .0, .3, r, 70)]
        if bar % 4 == 3: tom += [(b + 3, .2, 43, 80), (b + 3.5, .2, 41, 88)]
    k_ = softkick(S, kk, 110, 46, 0.22, 600); s_ = S.tone(sub, lambda k: (1.0, .5, .25, .1)[k - 1] if k <= 4 else 0, att=.012, rel=.08, cut=420, human=(3, 4)); S.note('bas', sub)
    t_ = filt(S.fs('tom', tom, drums=True, human=(4, 4)), 'lp', 400, 4)
    mix = lvl(k_, 0) + stereo(lvl(s_, -2), 0) + lvl(t_, -8)
    return S.mid(even(filt(S.reverb(mix, 0.8, 0.06, lp=600), 'lp', 2500), S.spb * 4, 0.85, 3))
def bed_tryuki_b():
    """Трюки B, 126: бас-гитара риффом с октавой, бочка с синкопой, приглушённая гитара рубит низ."""
    S = Song('bed-tryuki-b', 126, 16, seed=96); kk, bass, mute = [], [], []
    for bar, (o, q) in enumerate(Q16):
        b = bar * 4; r = fold(33 + o, 28) + 12
        kk += [(b, 1.0), (b + 1.5, .8), (b + 2, .95), (b + 3.5, .7 if bar % 2 else 0.0)]
        bass += [(b, .45, r, 104), (b + .5, .4, r, 84), (b + 1, .4, r + 12, 92), (b + 1.5, .4, r, 88), (b + 2, .45, r, 100), (b + 2.5, .4, r + 7, 86), (b + 3, .4, r + 12, 92), (b + 3.5, .4, r + (10 if bar % 2 else 7), 84)]
        mute += [(b + i * .5, .2, r + 12, 70 if i % 2 == 0 else 56) for i in range(8)] + [(b + i * .5, .2, r + 19, 62 if i % 2 == 0 else 50) for i in range(8)]
    k_ = softkick(S, [x for x in kk if x[1]], 115, 48, 0.2, 600); b_ = even(filt(S.fs('bas', bass, 33, human=(4, 4)), 'lp', 400, 4), S.spb * 2, 0.6, 4); m_ = filt(S.fs('gitara', mute, 28, human=(4, 5)), 'lp', 450, 4)
    mix = lvl(k_, -1) + lvl(b_, 0) + lvl(m_, -8)
    return S.mid(even(filt(S.reverb(mix, 0.8, 0.06, lp=600), 'lp', 2500), S.spb * 4, 0.85, 3))

# =============== 9. ЗАСТАВКИ-«УДАРЫ» ЧЕТЫРЁХ ТЕМ: «ля-до-си» и удар на ля ===============
UD = [(0, .45, A4), (.5, .45, C5), (1, .45, B4), (1.5, 1.6, A4)]
def udar_konsol():
    S = Song('udar-konsol', 132, 1, seed=111); ld = o1(mel(UD, 104, gap=.03)); bs = o1([(0, .45, 45, 96), (.5, .45, 45, 90), (1, .45, 43, 96), (1.5, 1.5, 33, 108), (1.5, 1.5, 45, 100)]); ar = o1([(1.5 + i * .125, .12, (57, 64, 69, 76)[i % 4], 70 - 5 * i) for i in range(6)])
    l_ = filt(S.fs('solo', ld, 80, human=(2, 3)), 'lp', 2600, 4); b_ = filt(S.fs('bas', bs, 38, human=(2, 3)), 'lp', 1400); a_ = filt(S.fs('perebor', ar, 80), 'lp', 2000); k_ = softkick(S, [(1.62, 1.0), (.12, .6)], 130, 50, .2, 2000)
    return shot(S, filt(S.reverb(lvl(l_, 0) + lvl(b_, -2) + lvl(a_, -9) + lvl(k_, -3), 0.6, 0.1, lp=2400), 'lp', 5000), .3)
def udar_arena():
    S = Song('udar-arena', 132, 1, seed=112); og = o1(mel(UD, 104, gap=.03) + [(0, .45, 57, 90), (.5, .45, 60, 90), (1, .45, 56, 92), (1, .45, 52, 92), (1.5, 1.6, 45, 104), (1.5, 1.6, 57, 98), (1.5, 1.6, 64, 96), (1.5, 1.6, 73, 90)]); S.note('organ', og)
    o_ = S.leslie(S.organ(og, (.5, .2, 1, .6, .25, .15), cut=3200), 6.2); c_ = hits(S, [(1.62, 1.0)], lambda: L.crowd('clap', 18)) + hits(S, [(1.62, .8)], lambda: L.crowd('stomp', 12)); c_ = filt(np.stack([c_, c_], 1), 'lp', 3000)
    return shot(S, filt(S.reverb(lvl(o_, 0) + lvl(c_, -7), 1.0, 0.16, lp=2600), 'lp', 5200), .3)
def udar_dvor():
    S = Song('udar-dvor', 132, 1, seed=113); gt = o1(mel(UD, 108, gap=.03) + [(1.5 + j * .012, 1.6, n, 96 - 3 * j) for j, n in enumerate((45, 52, 57, 60, 64))]); hp = o1([(1.5, 1.4, E5, 84), (1, .45, Gs4, 76)])
    pc = o1([(0, .2, 61, 60), (.5, .2, 61, 64), (1, .2, 60, 70), (1.5, .2, 39, 90), (1.5, .2, 64, 80)])
    g_ = notch(filt(S.fs('gitara', gt, 25, human=(5, 4)), 'lp', 3500), 2960); h_ = notch(filt(S.fs('garmoshka', hp, 22, human=(5, 3)), 'lp', 2600), 2960); p_ = filt(S.fs('perkussiya', pc, drums=True, human=(4, 4)), 'lp', 4500)
    return shot(S, filt(S.reverb(lvl(g_, 0) + lvl(h_, -6) + lvl(p_, -8), 0.7, 0.12, lp=3000), 'lp', 6000), .3)
def udar_rok():
    S = Song('udar-rok', 132, 1, seed=114); pw = lambda t, r, d, v: [(t, d, r, v), (t, d, r + 7, v - 4), (t, d, r + 12, v - 6)]
    rg = o1(pw(0, 45, .42, 100) + pw(.5, 48, .42, 100) + pw(1, 47, .42, 104) + pw(1.5, 45, 1.6, 112)); ld = o1(mel(UD, 108, gap=.03)); bs = o1([(0, .42, 33, 100), (.5, .42, 36, 100), (1, .42, 35, 104), (1.5, 1.6, 33, 112)])
    dr = o1([(0, .2, 36, 104), (.5, .2, 38, 96), (1, .2, 45, 100), (1.25, .2, 43, 104), (1.5, .3, 36, 118), (1.5, .3, 38, 100)])
    amp = lambda y, g, lp=3000: np.stack([L.amp(y[:, 0], g, lp=lp), L.amp(y[:, 1], g, lp=lp)], 1)
    r_ = amp(S.fs('ritm', rg, 27, human=(4, 4)), 9, 2200); l_ = amp(S.fs('solo', ld, 27, human=(4, 3)), 12, 2300); b_ = filt(S.fs('bas', bs, 34, human=(3, 3)), 'lp', 1200); d_ = filt(S.fs('barabany', dr, drums=True, human=(3, 4)), 'lp', 4200)
    return shot(S, filt(S.reverb(lvl(r_, -1.5) + lvl(l_, -2) + lvl(b_, -3) + lvl(d_, -3), 0.8, 0.1, lp=2400), 'lp', 5500), .3)

# id: (рецепт, петля?, громкость LUFS, темп, тактов, слот в игре)
REC = {
 'pobeda-a': (pobeda_a, 0, -16, 132, 2, 'music_win (sting_win)'), 'pobeda-b': (pobeda_b, 0, -16, 138, 2, 'music_win (sting_win)'),
 'porazhenie-a': (porazh_a, 0, -18, 116, 2, 'music_loss (sting_lose)'), 'porazhenie-b': (porazh_b, 0, -18, 112, 2, 'music_loss (sting_lose)'),
 'slalom-a': (slalom_a, 1, -18, 150, 16, 'music_slalom (loop_slalom)'), 'slalom-b': (slalom_b, 1, -18, 138, 16, 'music_slalom (loop_slalom)'),
 'kviz-a': (kviz_a, 1, -20, 96, 16, 'music_quiz (loop_quiz)'), 'kviz-b': (kviz_b, 1, -20, 88, 16, 'music_quiz (loop_quiz)'),
 'aerohokkej-a': (aero_a, 1, -18, 132, 16, 'music_air (loop_airhockey)'), 'aerohokkej-b': (aero_b, 1, -18, 120, 16, 'music_air (loop_airhockey)'),
 'grust-a': (grust_a, 1, -22, 72, 16, 'music_sad (loop_sad)'), 'grust-b': (grust_b, 1, -22, 66, 12, 'music_sad (loop_sad)'),
 'mogila-skripka': (mogila_skripka, 0, -20, 72, 20, 'сцена 60d «Камень»'), 'mogila-kvartet': (mogila_kvartet, 0, -20, 72, 20, 'сцена 60d «Камень»'),
 'petlya-mogila-skripka': (lambda: mogila_skripka(True), 1, -20, 72, 16, 'сцена 60d «Камень», петля'), 'petlya-mogila-kvartet': (lambda: mogila_kvartet(True), 1, -20, 72, 16, 'сцена 60d «Камень», петля'),
 'bed-bajki-a': (bed_bajki_a, 1, -25, 84, 16, 'bed_tales'), 'bed-bajki-b': (bed_bajki_b, 1, -25, 72, 16, 'bed_tales'),
 'bed-tryuki-a': (bed_tryuki_a, 1, -25, 117, 16, 'bed_tricks'), 'bed-tryuki-b': (bed_tryuki_b, 1, -25, 126, 16, 'bed_tricks'),
 'udar-konsol': (udar_konsol, 0, -16, 132, 1, 'theme_a_console_sting'), 'udar-arena': (udar_arena, 0, -16, 132, 1, 'theme_b_arena_sting'),
 'udar-dvor': (udar_dvor, 0, -16, 132, 1, 'theme_c_yard_sting'), 'udar-rok': (udar_rok, 0, -16, 132, 1, 'theme_d_rock_sting')}
if __name__ == '__main__':
    os.makedirs(L.OUT, exist_ok=True)
    for fid in (sys.argv[1:] or list(REC)):
        f, loop, lufs = REC[fid][:3]; out = f()
        if loop: out = start_quiet(out)
        L.finalize(out, fid, lufs=lufs)
