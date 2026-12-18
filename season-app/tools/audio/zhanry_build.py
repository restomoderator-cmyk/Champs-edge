# -*- coding: utf-8 -*-
"""Петли по жанрам из главной темы (18 декабря 2026): та же мелодия и бас по нотам (zhanry_lib.MELODY, ROOTS), разные инструменты.
dvor-8bit: приставочный синтез на numpy (импульсные волны, треугольный бас, шумовые барабаны).
dvor-akustika: гитары, контрабас, хлопки, бонги (fluidsynth + набор FluidR3_GM).
match-organ: орган арены (свой синтез по регистрам, вращающийся динамик), топот и хлопки трибун.
match-rok: гитары с перегрузом (чистые сэмплы GM через свой усилитель), бас, барабаны.
Бесшовность по построению: 16 тактов сыграны три раза подряд, берётся средний повтор (хвосты нот и эхо переходят через стык).
Нужны: numpy, scipy, soundfile, pyloudnorm, mido, fluidsynth и /usr/share/sounds/sf2/FluidR3_GM.sf2 (apt: fluidsynth fluid-soundfont-gm).
python3 zhanry_build.py [id ...]"""
import os, sys, subprocess, numpy as np, soundfile as sf, mido
from scipy.signal import fftconvolve
import zhanry_lib as L
from zhanry_lib import SR, db, filt, MELODY, ROOTS, CHORDS, BEATS, BARS
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
rng = np.random.default_rng(1812)

def rmsn(y, d=0.0):
    r = np.sqrt((y ** 2).mean()); return y / (r + 1e-12) * db(d) * 0.1
def tri3(ev): return [(s + k * BEATS, d, n, v) for k in range(3) for (s, d, n, v) in ev]      # три повтора
def mid(y, bpm):
    """Средний повтор из трёх. Первые 15 мс плавно переходят из продолжения конца петли: стык непрерывен."""
    n = int(round(BEATS * 60.0 / bpm * SR)); x = int(0.015 * SR); w = np.linspace(0, 1, x)[:, None]
    out = y[n:2 * n].copy(); out[:x] = y[2 * n:2 * n + x] * (1 - w) + y[n:n + x] * w; return out
def stereo(m, pan=0.0): return np.stack([m * np.cos((pan + 1) * np.pi / 4), m * np.sin((pan + 1) * np.pi / 4)], axis=1) * 1.414
def reverb(y, sec, wet, lp=2500, pre=0.02):
    n = int(sec * SR); t = np.arange(n) / SR
    ir = rng.standard_normal((n, 2)) * np.exp(-6.9 * t / sec)[:, None]; ir = filt(ir, 'lp', lp); ir = filt(ir, 'hp', 200); ir /= np.sqrt((ir ** 2).sum(axis=0))
    w = np.stack([fftconvolve(y[:, c], ir[:, c])[:len(y)] for c in (0, 1)], axis=1)
    return y + np.roll(w, int(pre * SR), axis=0) * wet

# ---------- fluidsynth ----------
def fs(name, bpm, events, program, drums=False, bank=0):
    """events: (начало в долях, длина в долях, нота, сила 1-127), три повтора уже внутри. Возвращает стерео."""
    os.makedirs(os.path.join(L.RAW, 'midi'), exist_ok=True)
    mp = os.path.join(L.RAW, 'midi', name + '.mid'); wp = os.path.join(L.RAW, '_fs.wav')
    m = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); m.tracks.append(tr); ch = 9 if drums else 0
    tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(bpm), time=0))
    if not drums: tr.append(mido.Message('program_change', channel=ch, program=program, time=0))
    msgs = []
    for s, d, n, v in events:
        msgs.append((int(round(s * 480)), 1, n, int(v))); msgs.append((int(round((s + d) * 480)) - 1, 0, n, 0))
    msgs.append((int((3 * BEATS + 8) * 480), 0, 0, 0)); msgs.sort(); t = 0
    for tick, on, n, v in msgs:
        tr.append(mido.Message('note_on' if on else 'note_off', channel=ch, note=n, velocity=v, time=tick - t)); t = tick
    m.save(mp)
    subprocess.check_call(['fluidsynth', '-ni', '-q', '-g', '0.6', '-R', '0', '-C', '0', '-r', str(SR), '-F', wp, SF2, mp], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    y, _ = sf.read(wp); os.remove(wp)
    need = int(3 * BEATS * 60.0 / bpm * SR) + SR
    if len(y) < need: y = np.concatenate([y, np.zeros((need - len(y), 2))])
    return y

# ---------- свой синтез ----------
def tone(bpm, events, harm, att=0.004, dec=0.0, sus=1.0, rel=0.03, vib=(0, 0, 0), cut=6000, glide=None):
    """Сумма гармоник (без наложения частот). harm(n) -> амплитуда n-й гармоники. vib = (Гц, центы, задержка с). Три повтора внутри events."""
    spb = 60.0 / bpm; out = np.zeros(int(3 * BEATS * spb * SR) + SR)
    for s, d, n, v in events:
        f = 440.0 * 2 ** ((n - 69) / 12.0); N = int((d * spb + rel) * SR); t = np.arange(N) / SR
        ph = 2 * np.pi * f * t
        if vib[1]: ph = ph + 2 * np.pi * f * (2 ** (vib[1] / 1200.0) - 1) * np.clip((t - vib[2]) / 0.25, 0, 1) * -np.cos(2 * np.pi * vib[0] * t) / (2 * np.pi * vib[0])
        w = np.zeros(N); k = 1
        while k * f < cut:
            a = harm(k)
            if a: w += a * np.sin(k * ph)
            k += 1
        env = np.minimum(t / att, 1.0) * (sus + (1 - sus) * np.exp(-t / dec) if dec else 1.0) * np.clip((d * spb + rel - t) / rel, 0, 1)
        a0 = int(s * spb * SR); out[a0:a0 + N] += w * env * v / 100.0
    return out
pulse = lambda duty: (lambda k: 2 / (k * np.pi) * np.sin(k * np.pi * duty))
triw = lambda k: (1.0 / k ** 1.6) * (1 if k % 4 == 1 else -1) if k % 2 else 0.0          # «ступенчатый» треугольник приставки: нечётные гармоники чуть сильнее чистого
def hits(bpm, times, make):
    spb = 60.0 / bpm; n = int(round(BEATS * spb * SR)); one = np.zeros(n)          # один круг, хвосты заворачиваются в начало: повторы одинаковые
    for b, v in times:
        w = make() * v; idx = (int(b * spb * SR) + np.arange(len(w))) % n; np.add.at(one, idx, w)
    return np.concatenate([one, one, one, one[:SR + 8]])[:int(3 * BEATS * spb * SR) + SR]
def kick(f0=150, f1=48, sec=0.14):
    t = np.arange(int(sec * SR)) / SR; f = f1 + (f0 - f1) * np.exp(-t / 0.025); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (sec / 3.5))
def noise(sec, lo, hi, tau):
    t = np.arange(int(sec * SR)) / SR; w = rng.standard_normal(len(t) + 2000); w = filt(filt(w, 'lp', hi), 'hp', lo)[1000:1000 + len(t)]
    return w / np.abs(w).max() * np.exp(-t / tau) * np.minimum(t / 0.001, 1)
def crowd(kind, people=14, spread=0.022):
    """Трибуны: много людей хлопают или топают чуть вразнобой."""
    n = int(0.3 * SR); out = np.zeros(n)
    for _ in range(people):
        o = int(abs(rng.normal(0, spread)) * SR)
        w = noise(0.09, 600 * rng.uniform(.8, 1.3), 3200 * rng.uniform(.8, 1.2), 0.018) if kind == 'clap' else (kick(110 * rng.uniform(.8, 1.2), 55, 0.12) + 0.5 * noise(0.12, 80, 700, 0.03))
        out[o:o + len(w)] += w[:n - o] * rng.uniform(.5, 1)
    return out / people ** 0.5

# ---------- Двор: 8-бит ----------
def dvor_8bit():
    bpm = 124
    mel = tri3([(s, d - 0.08, n, 100) for s, d, n in MELODY])
    lead = tone(bpm, mel, pulse(0.25), dec=0.25, sus=0.72, vib=(5.5, 14, 0.3), cut=5200)
    lead = filt(lead, 'lp', 2700)                                                         # мягкий фильтр: квадрат без писка
    spb = 60.0 / bpm; lead = lead + 0.28 * np.roll(lead, int(0.75 * spb * SR))            # приставочное эхо через 3/16
    arp = []                                                                              # второй голос: прыгучие аккордовые ноты по восьмым
    for bar, r in enumerate(ROOTS):
        c = CHORDS[r]; pat = [c[0], c[2], c[1], c[2], c[0] + 12, c[2], c[1], c[2]]
        arp += [(bar * 4 + i * 0.5, 0.22, pat[i], 100 if i % 2 == 0 else 80) for i in range(8)]
    arp = filt(tone(bpm, tri3(arp), pulse(0.125), dec=0.08, sus=0.3, cut=4500), 'lp', 2200)
    bass = []                                                                             # бас темы: та же нота, прыжок через октаву по восьмым
    for bar, r in enumerate(ROOTS):
        for i in range(8):
            n = r + (12 if i % 2 else 0)
            if bar % 8 == 7 and i >= 6: n = r + (7 if i == 6 else 10)                     # проходящие ноты перед новым кругом
            bass.append((bar * 4 + i * 0.5, 0.42, n, 100))
    bass = tone(bpm, tri3(bass), triw, cut=3000)
    kt, st, ht = [], [], []
    for bar in range(BARS):
        b = bar * 4; kt += [(b, 1), (b + 1.5, .8), (b + 2, 1)]; st += [(b + 1, 1), (b + 3, 1)]; ht += [(b + i * .5, .6 if i % 2 else .35) for i in range(8)]
        if bar % 8 == 7: st += [(b + 3.5, .8), (b + 3.75, .9)]
    dr = hits(bpm, kt, lambda: kick(160, 55, 0.12)) * 1.0 + hits(bpm, st, lambda: noise(0.11, 300, 4200, 0.03)) * 0.55 + hits(bpm, ht, lambda: noise(0.03, 1500, 4800, 0.008)) * 0.22
    mix = stereo(rmsn(lead, 0), 0.05) + stereo(rmsn(arp, -10), -0.3) + stereo(rmsn(bass, -3.5), 0) + stereo(rmsn(dr, -5.5), 0.1)
    return mid(filt(mix, 'lp', 5200), bpm), bpm

# ---------- Двор: акустика ----------
def dvor_akustika():
    bpm = 120
    mel = [(s, d, n, 112 if d >= 2 else 102) for s, d, n in MELODY]
    mel += [(s + 2, d - 2, n, 84) for s, d, n in MELODY if d >= 4]                          # долгую ноту гитара берёт ещё раз на третью долю, тише: струна затухает, а мотив должен держаться
    mel = tri3(mel)
    g_mel = fs('akustika-melodiya', bpm, mel, 25)                                         # стальные струны, мелодия
    pick, uke, bass, clap, perc = [], [], [], [], []
    for bar, r in enumerate(ROOTS):
        c = CHORDS[r]; b = bar * 4
        pat = [r, c[1], c[2], c[1], r + 7, c[1], c[2], c[1]]                              # перебор: большой палец бас, пальцы аккорд
        pick += [(b + i * .5, 1.2, pat[i], (88 if i in (0, 4) else 70) + int(rng.integers(-5, 6))) for i in range(8)]
        for i, t in enumerate((1.5, 3.5)):                                                # укулеле-подобный лёгкий удар по аккорду на слабую долю
            uke += [(b + t + j * 0.012, 0.3, n, 52) for j, n in enumerate(c)]
        bass += [(b, 1.4, r - 12, 96), (b + 1.5, .45, r - 12, 70), (b + 2, 1.4, r - 12 + (7 if bar % 2 else 0), 90)]
        if bar % 8 == 7: bass += [(b + 3.5, .45, r - 12 + 3, 80)]
        clap += [(b + 1, .2, 39, 80), (b + 3, .2, 39, 88)]
        perc += [(b, .2, 64, 70), (b + 1.5, .2, 61, 55), (b + 2, .2, 64, 62), (b + 2.5, .2, 60, 50), (b + 3.5, .2, 61, 58)]   # конга и бонги
        perc += [(b + i * .5, .1, 82, 34 if i % 2 else 22) for i in range(8)]             # шейкер, тихо
    g_pick = fs('akustika-perebor', bpm, tri3(pick), 24); g_uke = fs('akustika-ukulele', bpm, tri3(uke), 24)
    b_ = fs('akustika-bas', bpm, tri3(bass), 32); cl = fs('akustika-hlopki', bpm, tri3(clap), 0, drums=True); pc = fs('akustika-perkussiya', bpm, tri3(perc), 0, drums=True)
    n = min(map(len, (g_mel, g_pick, g_uke, b_, cl, pc))); cut = lambda y: y[:n]
    mix = rmsn(filt(cut(g_mel), 'lp', 3500), 0) + rmsn(filt(cut(g_pick), 'lp', 5000), -7) + rmsn(filt(cut(g_uke), 'lp', 3500), -13) + rmsn(filt(cut(b_), 'lp', 1500), -4) + rmsn(filt(cut(cl), 'lp', 5000), -10) + rmsn(filt(cut(pc), 'lp', 5500), -11)
    mix = reverb(mix, 0.7, 0.10, lp=3000)
    return mid(filt(mix, 'lp', 7500), bpm), bpm

# ---------- Матч: орган арены ----------
def organ(bpm, ev, bars_, cut=4200, click=0.0):
    """Орган с регистрами (16', 5 1/3', 8', 4', 2 2/3', 2'): чистые тоны в отношениях 0.5, 1.5, 1, 2, 3, 4 к ноте."""
    ratios = (0.5, 1.5, 1, 2, 3, 4); out = 0
    for r, a in zip(ratios, bars_):
        if a: out = out + a * tone(bpm, [(s, d, n + 12 * np.log2(r), v) for s, d, n, v in ev], lambda k: 1.0 if k == 1 else (0.06 if k == 2 else 0), att=0.006, rel=0.02, cut=cut)
    return out
def leslie(m, hz, depth=0.2, ms=0.25):
    """Вращающийся динамик: громкость и высота слегка плывут, в стерео в противофазе."""
    n = len(m); t = np.arange(n) / SR; out = []
    for ph in (0, np.pi):
        dly = (ms / 1000.0) * SR * (1 + np.sin(2 * np.pi * hz * t + ph)); idx = np.clip(np.arange(n) - dly, 0, n - 1)
        out.append(np.interp(idx, np.arange(n), m) * (1 - depth / 2 + depth / 2 * np.sin(2 * np.pi * hz * t + ph + 1.2)))
    return np.stack(out, axis=1)
def match_organ():
    bpm = 124
    mel = tri3([(s, d - 0.06, n, 100) for s, d, n in MELODY])
    rh = organ(bpm, mel, (0.5, 0.25, 1.0, 0.7, 0.25, 0.2))                                # правая рука: мотив, полный регистр
    rh = rh + 0.5 * organ(bpm, [(s, d, n - 12, v) for s, d, n, v in mel], (0, 0, 1.0, 0.4, 0, 0))   # и октавой ниже, плотнее
    stab, ped, st, cl, kk = [], [], [], [], []
    for bar, r in enumerate(ROOTS):
        c = CHORDS[r]; b = bar * 4
        last = bar % 8 == 7
        for t in ((1, 3) if not last else (1, 2, 2.5, 3, 3.5)):                           # левая рука: короткие аккорды вместе с хлопком трибун
            stab += [(b + t, 0.28, n, 100) for n in c]
        ped += [(b, .45, r - 12, 100), (b + .5, .4, r - 12, 85), (b + 2, .45, r - 12, 100), (b + 2.5, .4, r - 12, 85)]      # педаль: ход баса темы в ритме «топ-топ»
        st += [(b, 1), (b + .5, .9), (b + 2, 1), (b + 2.5, .9)]                            # топ-топ-ХЛОП
        cl += [(b + 1, 1), (b + 3, 1)] + ([(b + 2, .8), (b + 2.5, .85), (b + 3.5, .95)] if last else [])
        kk += [(b, 1), (b + .5, .8), (b + 2, 1), (b + 2.5, .8)]
    lh = organ(bpm, tri3(stab), (0, 0.3, 1.0, 0.6, 0.2, 0))
    pd = organ(bpm, tri3(ped), (0, 0, 1.0, 0.5, 0.25, 0.1), cut=1500)
    org = leslie(np.tanh((rmsn(rh, 0) + rmsn(lh, -5)) * 6) / 6, hz=round(6.6 * BEATS * 60.0 / bpm) / (BEATS * 60.0 / bpm))   # целое число оборотов за петлю                             # лёгкий ламповый нажим
    stomp = hits(bpm, st, lambda: crowd('stomp')); clap = hits(bpm, cl, lambda: crowd('clap', 18)); kd = hits(bpm, kk, lambda: kick(140, 50, 0.16))
    n = min(len(org), len(stomp))
    mix = rmsn(org[:n], 0) + stereo(rmsn(pd[:n], -4), 0) + stereo(rmsn(kd[:n], -5), 0) + rmsn(np.stack([stomp[:n], np.roll(stomp[:n], 400)], 1), -7) + rmsn(np.stack([clap[:n], np.roll(clap[:n], 300)], 1), -3)
    mix = reverb(mix, 1.5, 0.14, lp=2800, pre=0.035)                                      # гулкая арена
    return mid(filt(mix, 'lp', 6000), bpm), bpm

# ---------- Матч: рок ----------
def amp(y, gain, hp=110, lp=3300):
    """Гитарный усилитель: срез низа, перегруз, «кабинет» (срез верха, без визга)."""
    y = filt(y, 'hp', hp); y = y / (np.abs(y).max() + 1e-9); y = np.tanh(y * gain); y = np.tanh(y * 1.5 + 0.1 * y ** 2)
    return filt(filt(y, 'lp', lp, 4), 'hp', 90)
def match_rok():
    bpm = 128
    mel = tri3([(s, d - 0.04, n, 110) for s, d, n in MELODY])
    lead = fs('rok-solo', bpm, mel, 27)[:, 0] + 0.6 * fs('rok-solo-niz', bpm, [(s, d, n - 12, v) for s, d, n, v in mel], 27)[:, 0]    # чистая электрогитара, мотив в октаву
    lead = amp(lead, 14, hp=180, lp=2500)
    chug, hit, bass, dr = [], [], [], []
    for bar, r in enumerate(ROOTS):
        b = bar * 4; last = bar % 8 == 7
        for i in range(8):                                                               # ритм-гитара: приглушённые квинты по восьмым (пульс баса темы)
            if i in (0, 3, 6) and not last: hit += [(b + i * .5, .45, r, 105), (b + i * .5, .45, r + 7, 100), (b + i * .5, .45, r + 12, 96)]
            else: chug += [(b + i * .5, .3, r, 96 if i % 2 == 0 else 84), (b + i * .5, .3, r + 7, 90 if i % 2 == 0 else 78)]
            bass.append((b + i * .5, .46, r - 12, 104 if i % 2 == 0 else 90))
        dr += [(b, .2, 36, 112), (b + 2, .2, 36, 108), (b + 2.5, .2, 36, 92), (b + 1, .2, 38, 110), (b + 3, .2, 38, 112)]
        dr += [(b + i * .5, .1, 42, 62 if i % 2 == 0 else 44) for i in range(8)]
        if bar % 8 == 0: dr += [(b, 1, 49, 70)]
        if last: dr += [(b + 2, .2, 45, 100), (b + 2.5, .2, 45, 104), (b + 3, .2, 43, 108), (b + 3.5, .2, 41, 112), (b + 3.25, .2, 38, 90)]
    c1 = fs('rok-ritm', bpm, tri3(chug), 28)[:, 0]; h1 = fs('rok-akkordy', bpm, tri3(hit), 27)[:, 0]
    n = min(len(c1), len(h1), len(lead)); r1 = amp(c1[:n] + 0.9 * h1[:n], 6, lp=2300)
    r2 = amp(np.roll(c1[:n], 500) * 1.0 + 0.9 * np.roll(h1[:n], 350), 7, lp=2100)          # вторая дорожка ритма (в другом ухе, чуть иначе)
    b_ = fs('rok-bas', bpm, tri3(bass), 34)[:n]; d_ = fs('rok-barabany', bpm, tri3(dr), 0, drums=True)[:n]
    d_ = filt(d_, 'lp', 7000)
    mix = stereo(rmsn(lead[:n], 0), 0.0) + stereo(rmsn(r1, -8.5), -0.75) + stereo(rmsn(r2, -8.5), 0.75) + rmsn(filt(b_, 'lp', 1800), -2) + rmsn(d_, -0.5)
    mix = reverb(mix, 0.6, 0.07, lp=2500)
    return mid(filt(mix, 'lp', 7500), bpm), bpm

REC = {'dvor-8bit': dvor_8bit, 'dvor-akustika': dvor_akustika, 'match-organ': match_organ, 'match-rok': match_rok}
BPM = {'dvor-8bit': 124, 'dvor-akustika': 120, 'match-organ': 124, 'match-rok': 128, 'menu-v1': 117, 'menu-v2': 117}
if __name__ == '__main__':
    for fid in (sys.argv[1:] or list(REC)):
        suffix = ''
        if ':' in fid: fid, suffix = fid.split(':')
        out, bpm = REC[fid](); L.finalize(out, fid + suffix)
