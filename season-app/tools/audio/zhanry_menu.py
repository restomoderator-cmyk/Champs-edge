# -*- coding: utf-8 -*-
"""Меню: вступление главной темы, замкнутое в петлю. Звук не меняется (только общая громкость и стык).
Источник hero-1.mp3: у него вступление сразу на полной громкости (у tema-final-2/3 первые 16 с нарастают из тишины на 10 дБ,
в петле это давало бы провал при каждом повторе). Темп ровно 117,000: такт 2,051282 с.
menu-v1: такты 1-8 (16,41 с), бас с раскрывающимся фильтром. menu-v2: такты 1-16 (32,82 с), всё вступление до входа мелодии.
python3 zhanry_menu.py"""
import os, subprocess, numpy as np, soundfile as sf
import zhanry_lib as L
BAR = 4 * 60.0 / 117.0; START = 0.028          # звук в файле начинается с 0,030 с; до этого тишина
tmp = os.path.join(L.RAW, '_hero.wav')
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(L.TEMA, 'hero-1.mp3'), '-ar', str(L.SR), tmp]); y, sr = sf.read(tmp); os.remove(tmp)
for fid, bars in (('menu-v1', 8), ('menu-v2', 16)):
    a = int(round(START * sr)); n = int(round(bars * BAR * sr)); out = y[a:a + n].copy()
    x = int(0.006 * sr); out[-x:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, x)))[:, None]   # конец за 6 мс сходит в ноль: начало петли стартует с нуля, щелчка нет
    L.finalize(out, fid)
