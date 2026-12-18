# -*- coding: utf-8 -*-
"""Меню и раздевалка: петля из вступления главной темы (hero-1.mp3, такты 1-8, это проба menu-v1, которую выбрал владелец).
Что сделано поверх записи:
1) тёплые гармоники баса в полосе 200-1300 Гц (мягкое насыщение низа записи): на динамике телефона сам бас 40-100 Гц не слышен, слышны его гармоники;
2) ровная громкость: низ (до 150 Гц) и середина выравниваются по отдельности, медленно (окно в одну долю, ход усиления не больше 4 дБ), пульс восьмых не трогается;
3) стык: как в menu-v1 (запись начинается с нуля, конец за 6 мс сходит в ноль), все фильтры считаются по кругу (петля склеена три раза, берётся середина).
menu-final: 16 тактов (32,82 с), гармоники медленно «дышат» по тембру (один вдох на 16 тактов), чтобы короткая петля не приедалась.
menu-zapas: 8 тактов (16,41 с), как menu-v1, гармоник меньше и без движения.
python3 krug3_menu.py"""
import os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
import krug3_lib as L
SR = L.SR; BAR = 4 * 60.0 / 117.0; START = 0.028
def circ(f, y):
    n = len(y); return f(np.concatenate([y, y, y]))[n:2 * n]
def band(y, lo, hi):
    if lo: y = L.filt(y, 'hp', lo, 4)
    if hi: y = L.filt(y, 'lp', hi, 4)
    return y
def flat(y, beat, lim=4.0):
    """Ровная громкость: мощность в окне одной доли, усиление плавное и не больше lim дБ."""
    n = len(y); w = int(beat * SR); p = (y ** 2).mean(axis=1); p3 = np.concatenate([p, p, p])
    c = np.cumsum(np.concatenate([[0], p3])); e = (c[w:] - c[:-w]) / w; e = np.concatenate([np.full(w // 2, e[0]), e, np.full(len(p3) - len(e) - w // 2, e[-1])])
    h = np.hanning(2 * w); e = np.convolve(e, h / h.sum(), 'same')[n:2 * n]
    g = np.clip(10 * np.log10(e.mean() / e), -lim, lim); return y * (10 ** (g / 20.0))[:, None]
def build(bars, phone_db, breathe, drive):
    tmp = os.path.join(L.RAW, '_hero.wav'); os.makedirs(L.RAW, exist_ok=True)
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(L.TEMA, 'hero-1.mp3'), '-ar', str(SR), tmp]); y, _ = sf.read(tmp); os.remove(tmp)
    a = int(round(START * SR)); n8 = int(round(8 * BAR * SR)); src = y[a:a + n8].copy()
    x = int(0.006 * SR); src[-x:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, x)))[:, None]              # конец за 6 мс сходит в ноль, начало записи стартует с нуля: щелчка нет (как в menu-v1)
    if bars == 16: src = np.concatenate([src, src])
    n = len(src); mono = src.mean(axis=1)
    low = circ(lambda v: band(v, 0, 200), mono); low = low / np.abs(low).max()
    sh = np.tanh(drive * low + 0.4) - np.tanh(0.4)                                                        # несимметричное насыщение: чётные и нечётные гармоники баса
    if breathe:                                                                                              # тембр гармоник дышит: смесь тёмной и светлой полосы, один вдох на петлю
        dark = circ(lambda v: band(v, 200, 600), sh); light = circ(lambda v: band(v, 250, 1300), sh)
        k = (0.5 - 0.5 * np.cos(2 * np.pi * np.arange(n) / n)); h = dark * (1 - 0.5 * k) + light * (0.5 + 0.5 * k)
    else: h = circ(lambda v: band(v, 200, 600), sh) + 0.7 * circ(lambda v: band(v, 250, 1300), sh)
    lo = circ(lambda v: band(v, 0, 150), src); up = src - lo
    def rel(g):                                                                                              # насколько полоса динамика телефона (300-5000 Гц) тише всего звука, дБ
        m = (up + g * h[:, None]); return 10 * np.log10((circ(lambda v: band(v, 300, 5000), m) ** 2).sum() / ((lo + m) ** 2).sum())
    g0, g1 = 0.0, 20.0
    for _ in range(30):
        g = (g0 + g1) / 2
        if rel(g) < phone_db: g0 = g
        else: g1 = g
    up = up + g * h[:, None]
    out = flat(lo, 60.0 / 117.0) + flat(up, 60.0 / 117.0)
    return out
if __name__ == '__main__':
    L.finalize(build(16, -8.0, True, 6.0), 'menu-final', lufs=-19.0)
    L.finalize(build(8, -12.0, False, 4.0), 'menu-zapas', lufs=-19.0)
