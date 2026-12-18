# -*- coding: utf-8 -*-
"""Музыка игры, круг 7 (18 декабря 2026, ночь): новая музыка меню и раздевалки с нуля, две на выбор. Запись темы (menu-8t-v2) больше не режется.
Обе сразу задуманы петлёй: 16 тактов, гармония темы (бас ля-соль-фа-ми по два такта, в последнем такте ми мажор для возврата), ровная фактура без нарастаний,
от мотива только намёк «ля-до-си» (3 ноты), мелодии темы нет. Играются два круга подряд, берётся второй: хвосты нот и эха конца лежат в начале.
menu-nov-a: «спокойный бит», 117. Мягкий удар на каждую долю, бас толкается между ударами, тёплая подложка, редкие ноты электропиано.
menu-nov-b: «тёплый лоу-фай», 104, лёгкий шаффл. Ленивый бит, бас-гитара, электропиано септаккордами, вибрафон изредка. Всё срезано сверху.
python3 krug7.py [id ...]      черновой прогон: KRUG3_DRAFT=папка"""
import os, sys, numpy as np
import krug3_lib as L
from krug3_lib import Song, chord, fold, filt, lvl, stereo, even, appr, A4, E4, C5, B4, G4, F4, D5, E5, Gs4
HERE = os.path.dirname(os.path.abspath(__file__))
L.VAULT = os.environ.get('KRUG7_VAULT') or '/home/user/champs-edge-files/Музыка/Музыка игры, круг 7 (18.12.2026 23-13)'
if not L.DRAFT: L.OUT = os.path.join(HERE, '..', '..', 'audio-draft', 'music-krug7-18dec'); L.RAW = os.path.join(L.OUT, 'raw')
SR = L.SR; A3, C4, D4, G3, F3, E3, B3 = 57, 60, 62, 55, 53, 52, 59
PROG = [(0, 'm'), (0, 'm'), (-2, 'M'), (-2, 'M'), (-4, 'M'), (-4, 'M'), (-5, 'm'), (-5, 'm')] * 2; PROG[15] = (-5, 'M')      # Am Am G G F F Em Em | ... Em E

def start_quiet(out, ms=50):
    """Граница файла чуть раньше первой доли (не больше 50 мс), там, где звук тише всего: mp3 начинает файл с нуля, и на громком месте остаётся след."""
    n = len(out); mo = np.abs(out).max(axis=1); cand = np.arange(n - int(ms / 1000.0 * SR), n - 24); sc = np.array([mo[i - 24:i + 24].mean() for i in cand]); cut = int(cand[np.argmin(sc)])
    return np.roll(out, n - cut, axis=0), (n - cut) / float(SR) * 1000

# ---------- A: спокойный бит ----------
HINT_A = [(38, 1, A4), (39, 1.4, C5), (40.5, 3, B4), (46, 1.5, E5), (48, 3.4, C5), (54, 1, A4), (55, 2.6, G4), (57, 1.4, E4), (60, 1.9, Gs4)]      # вторая половина: «ля-до-си», дальше своё, редкими нотами
ECHO_A = [(6, 1.5, E4), (8, 3, D4), (22, 1.5, C4), (24, 3, B3)]                                                                  # первая половина: две тихие переклички
def menu_a():
    S = Song('menu-nov-a', 117, 16, seed=71); kk, sub, pad, keys, rim = [], [], [], [], []
    for bar, (o, q) in enumerate(PROG):
        b = bar * 4; r = fold(33 + o, 28); c = chord(57 + o, q)                                # бас: ля1 (55 Гц), соль1, фа1, ми1
        kk += [(b + i, 1.0 if i % 2 == 0 else 0.88) for i in range(4)]
        sub += [(b + i + .5, .42, r, 100 if i % 2 == 0 else 88) for i in range(4)]             # бас между ударами
        if bar >= 14: pad += [(b, 3.9, n, 78 if bar == 14 else 58) for n in (c[0], c[1], c[2], c[0] + 12)]            # в конце Em и E по такту
        elif bar % 2 == 0: pad += [(b, 7.9, n, 70) for n in (c[0], c[1], c[2], c[0] + 12)]    # аккорд держится два такта
        keys += [(b + 1.5, .9, c[1] + 12, 56), (b + 1.5, .9, c[2], 50), (b + 3, .8, c[0] + 12, 52)]   # электропиано: два мягких тычка на такт
        rim += [(b + 1, .2, 37, 54), (b + 3, .2, 37, 60)]
        if bar % 2: rim += [(b + 2.75, .2, 64, 44)]
    keys += [(s, d, n, 72) for s, d, n in HINT_A] + [(s, d, n, 58) for s, d, n in ECHO_A]
    k_ = S.hits(kk, lambda: L.kick(115, 46, 0.24)); k_ = filt(np.stack([k_, k_], 1), 'lp', 1800)
    s_ = S.tone(sub, lambda k: (1.0, 0.45, 0.22, 0.08)[k - 1] if k <= 4 else 0, att=0.02, rel=0.1, cut=400, human=(3, 4)); S.note('bas', sub)
    p_ = filt(S.fs('podlozhka', pad, 89), 'lp', 1800); e_ = filt(S.fs('elektropiano', keys, 4, human=(8, 5)), 'lp', 2600); r_ = filt(S.fs('perkussiya', rim, drums=True, human=(5, 5)), 'lp', 3200)
    mix = lvl(k_, 0) + stereo(lvl(s_, -4), 0) + lvl(p_, -6) + lvl(e_, -4.5) + lvl(r_, -12)
    return S.mid(even(filt(S.reverb(mix, 1.4, 0.10, lp=2200, pre=0.03), 'lp', 5000), S.spb * 4, 0.85, 3))

# ---------- B: тёплый лоу-фай ----------
SEV = {0: (57, 60, 64, 67), -2: (55, 59, 62, 64), -4: (53, 57, 60, 64), -5: (52, 55, 59, 62)}                                    # Am7, G6, Fmaj7, Em7
VIB = [(6, .9, A4), (7, 1.4, C5), (8.5, 2.5, B4), (12, .9, E4), (13, .9, G4), (14, 1.9, D5),                                     # «ля-до-си» один раз, дальше своё
       (22.5, .9, C5), (23.5, .9, A4), (24.5, 2.5, G4), (29, .9, E4), (30, 1.9, G4),
       (38, .9, E5), (39, .9, D5), (40, 2.9, B4), (45, .9, G4), (46, 1.9, B4), (49, .9, A4), (50, .9, C5), (51, 2.5, E5), (56, 1.9, B4), (60, 1.4, Gs4), (61.5, 1.9, E4), (1, .9, E4), (2, 1.9, C5), (33, .9, E4), (34, 1.9, G4)]
def menu_b():
    S = Song('menu-nov-b', 104, 16, swing=1 / 6.0, seed=72); dr, bass, keys = [], [], []
    for bar, (o, q) in enumerate(PROG):
        b = bar * 4; r = fold(33 + o, 28) + 12; nx = fold(33 + PROG[(bar + 1) % 16][0], 28) + 12; ch = list(SEV[o]) if q == 'm' or o != -5 else [52, 56, 59, 62]     # в последнем такте E7
        dr += [(b, .2, 36, 100), (b + 2.5, .2, 36, 88), (b + 1, .2, 37, 62), (b + 3, .2, 37, 68), (b + 1, .2, 38, 34), (b + 3, .2, 38, 38)] + [(b + i * .5, .1, 42, 30 if i % 2 == 0 else 20) for i in range(8)]
        if bar % 2: dr += [(b + 3.5, .2, 36, 70)]
        bass += [(b, 1.4, r, 96), (b + 2.5, .9, r + (7 if bar % 2 == 0 else 12), 80)]
        if bar % 2: bass += [(b + 3.5, .45, appr(r, nx if nx != r else r + 12), 74)]
        kv = 12 if bar % 8 == 0 else (-8 if bar == 15 else 0)                                   # первый такт круга чуть плотнее, последний чуть мягче: громкость по тактам ровная
        keys += [(b + j * .012, 1.9, n, 62 + kv - 2 * j) for j, n in enumerate(ch)] + [(b + 2.5 + j * .012, 1.3, n, 54 + kv - 2 * j) for j, n in enumerate(ch[1:])]
    d_ = filt(S.fs('barabany', dr, drums=True, human=(7, 5)), 'lp', 3200); b_ = even(filt(S.fs('bas', bass, 33, human=(6, 4)), 'lp', 1200), S.spb * 2, 0.6, 4)
    e_ = filt(S.fs('elektropiano', keys, 4, human=(9, 5)), 'lp', 2400); v_ = filt(S.fs('vibrafon', [(s, d, n, 74) for s, d, n in VIB], 11, human=(10, 5)), 'lp', 2200)
    mix = lvl(d_, -3) + lvl(b_, -2) + lvl(e_, -4.5) + lvl(v_, -8.5)
    return S.mid(even(filt(S.reverb(mix, 1.1, 0.10, lp=2000, pre=0.03), 'lp', 3800, 4), S.spb * 4, 0.85, 3))

REC = {'menu-nov-a': menu_a, 'menu-nov-b': menu_b}
if __name__ == '__main__':
    os.makedirs(L.RAW, exist_ok=True)
    for fid in (sys.argv[1:] or list(REC)):
        out, ms = start_quiet(REC[fid]()); print(fid, 'файл начинается за %.1f мс до первой доли' % ms); L.finalize(out, fid, lufs=-23.5)
