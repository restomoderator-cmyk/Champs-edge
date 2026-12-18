# -*- coding: utf-8 -*-
"""Образец-мелодия из главной темы: убираем бас и барабаны, меняем темп, чтобы сервис держал мелодию, а аранжировку строил заново.
python3 tema_ref.py ИМЯ ТЕМП_BPM [полутоны]   -> audio-draft/music-tema-18dec/raw/ref-ИМЯ.mp3 (30 с)"""
import os, sys, subprocess, numpy as np, librosa, soundfile as sf
from scipy.signal import butter, sosfiltfilt
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, '..', '..', 'audio-draft', 'music-tema-18dec', 'raw')
TEMA = os.path.join(HERE, '..', '..', 'audio-draft', 'tema-glavnaya', 'tema-final-3-bez-pauzy.mp3')
BPM0 = 117.5
name, bpm = sys.argv[1], float(sys.argv[2]); semi = float(sys.argv[3]) if len(sys.argv) > 3 else 0
rate = bpm / BPM0
y, sr = librosa.load(TEMA, sr=44100, mono=True, offset=24.0, duration=30.5 * max(rate, 1) + 8)
y = sosfiltfilt(butter(6, 230, 'hp', fs=sr, output='sos'), y)      # без баса и бочки
h, p = librosa.effects.hpss(y, margin=2.0)                          # без барабанов
h = sosfiltfilt(butter(4, 5000, 'lp', fs=sr, output='sos'), h)
tmp = os.path.join(RAW, '_tmp.wav'); sf.write(tmp, h / (np.abs(h).max() + 1e-9) * 0.7, sr)
dst = os.path.join(RAW, 'ref-%s.mp3' % name); assert not os.path.exists(dst)
subprocess.check_call(['ffmpeg', '-v', 'error', '-i', tmp, '-af', 'rubberband=tempo=%.5f:pitch=%.5f' % (rate, 2 ** (semi / 12)), '-t', '30', '-b:a', '192k', dst]); os.remove(tmp)
print(dst)
