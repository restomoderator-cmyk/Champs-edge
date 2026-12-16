"""Своя фоновая музыка для коротких роликов: 8-битная петля (ля минор, 120 ударов в минуту).

В трюке 2 под голосом шла тихая 8-битная подложка: бас ля (110 Гц) и арпеджио ми-ля-до (330, 440, 523 Гц)
восьмыми. Здесь та же подложка собирается кодом, чужой музыки нет. Когда появится утверждённый трек сериала,
его можно подать ключом --music файл.
"""
import math, wave, struct
import numpy as np

SR = 48000
NOTE = {'A2': 110.0, 'F2': 87.31, 'C3': 130.81, 'G2': 98.0, 'E2': 82.41,
        'A3': 220.0, 'C4': 261.63, 'E4': 329.63, 'F4': 349.23, 'G4': 392.0, 'A4': 440.0, 'B4': 493.88,
        'C5': 523.25, 'D5': 587.33, 'E5': 659.25}
# аккорд на такт (2 с): бас и три ноты арпеджио
PROG = [('A2', ['E4', 'A4', 'C5']), ('F2', ['F4', 'A4', 'C5']), ('C3', ['E4', 'G4', 'C5']), ('G2', ['D5', 'G4', 'B4'])]


def square(f, n, duty=0.25):
    t = np.arange(n) / SR
    return np.where((t * f) % 1.0 < duty, 1.0, -1.0)


def triangle(f, n):
    t = np.arange(n) / SR
    return 2 * np.abs(2 * ((t * f) % 1.0) - 1) - 1


def env(n, a=0.005, r=0.08):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na)
    if nr < n:
        e[-nr:] = np.linspace(1, 0, nr)
    return e


def bed(seconds, bpm=120, seed=3):
    step = 60.0 / bpm / 2                     # восьмая
    n = int(seconds * SR) + SR
    out = np.zeros(n)
    rnd = np.random.default_rng(seed)
    nsteps = int(seconds / step) + 2
    for k in range(nsteps):
        bar = (k // 8) % len(PROG)
        bass, arp = PROG[bar]
        s = int(k * step * SR)
        L = int(step * SR)
        if s + L > n:
            break
        # арпеджио: квадрат 25%, тихо
        f = NOTE[arp[k % 3 if k % 8 < 6 else (k + 1) % 3]]
        out[s:s + L] += 0.16 * square(f, L) * env(L, 0.003, 0.09)
        # бас: треугольник на каждую четверть
        if k % 2 == 0:
            L2 = int(step * 2 * SR)
            if s + L2 <= n:
                out[s:s + L2] += 0.30 * triangle(NOTE[bass], L2) * env(L2, 0.004, 0.12)
        # хэт на слабую долю
        if k % 2 == 1:
            Lh = int(0.03 * SR)
            out[s:s + Lh] += 0.05 * rnd.uniform(-1, 1, Lh) * np.linspace(1, 0, Lh)
    # мягкий срез верхов, чтобы не резало под голосом
    a = 0.35
    for i in range(1, n):
        out[i] = out[i - 1] + a * (out[i] - out[i - 1])
    out = out[:int(seconds * SR)]
    fade = int(0.25 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)
    return out


def write(path, seconds, **kw):
    x = bed(seconds, **kw)
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.7
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())
    return path


def crowd(path, seconds, seed=5):
    """Гул трибун кодом (трюк 3, после гола): низкий шум, волнами, плавно входит и уходит. Чужих записей нет."""
    n = int(seconds * SR)
    rnd = np.random.default_rng(seed)
    x = rnd.standard_normal(n)
    y = np.zeros(n)
    for a in (0.04, 0.04):                     # два прохода срезают верхи: остаётся гул
        acc = 0.0
        for i in range(n):
            acc += a * (x[i] - acc)
            y[i] = acc
        x = y.copy()
    t = np.arange(n) / SR
    wave_ = 0.75 + 0.25 * np.sin(2 * np.pi * 0.7 * t) + 0.1 * np.sin(2 * np.pi * 1.9 * t)
    e = np.ones(n)
    fi, fo = int(0.05 * SR), int(min(0.8, seconds / 2) * SR)
    e[:fi] = np.linspace(0, 1, fi); e[-fo:] = np.linspace(1, 0, fo)
    x = x * wave_ * e
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.7
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())
    return path


HITS = ('thud', 'slap', 'pop', 'swish')


def hit(path, kind='thud', seed=9):
    """Короткий звук события кодом: thud (шайба в сетку, приём паса), slap (крюк о лёд, бросок),
    pop (облачко лопнуло), swish (шайба пошла). Чужих записей нет."""
    rnd = np.random.default_rng(seed)
    if kind == 'thud':
        n = int(0.22 * SR); t = np.arange(n) / SR
        x = np.sin(2 * np.pi * (110 - 140 * t) * t) * np.exp(-t * 26) + 0.5 * rnd.standard_normal(n) * np.exp(-t * 90)
    elif kind == 'slap':
        n = int(0.12 * SR); t = np.arange(n) / SR
        x = rnd.standard_normal(n) * np.exp(-t * 70) + 0.6 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 40)
    elif kind == 'pop':
        n = int(0.16 * SR); t = np.arange(n) / SR
        x = np.sign(np.sin(2 * np.pi * (420 + 2600 * t) * t)) * np.exp(-t * 22) * 0.6
    else:
        n = int(0.3 * SR); t = np.arange(n) / SR
        x = rnd.standard_normal(n) * np.sin(np.pi * t / 0.3) ** 2 * 0.5
        x = np.convolve(x, np.ones(6) / 6, mode='same')
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.7
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())
    return path


if __name__ == '__main__':
    import sys
    write(sys.argv[1] if len(sys.argv) > 1 else 'bed.wav', float(sys.argv[2]) if len(sys.argv) > 2 else 24)
