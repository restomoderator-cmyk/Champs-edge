# -*- coding: utf-8 -*-
"""Общее для петель по жанрам (18 декабря 2026): ноты темы, запись готового mp3, копия в закрытое хранилище.
Правило: сначала сохранить, потом показывать. Ничего не перезаписывать."""
import os, shutil, subprocess, numpy as np, soundfile as sf, pyloudnorm
from scipy.signal import butter, sosfiltfilt, resample_poly
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'audio-draft', 'music-zhanry-18dec'); RAW = os.path.join(OUT, 'raw')
TEMA = os.path.join(HERE, '..', '..', 'audio-draft', 'tema-glavnaya')
VAULT = '/home/user/champs-edge-files/Музыка/Петли игры, жанры (18.12.2026 13-39)'
SR = 44100
db = lambda x: 10 ** (x / 20.0)
def filt(y, kind, hz, order=2): return sosfiltfilt(butter(order, hz, kind, fs=SR, output='sos'), y, axis=0)

# ---- Ноты главной темы (сняты с записи владельца, такты 17-32 файла, см. audio-draft/music-zhanry-18dec/noty.md) ----
# 16 тактов 4/4, два круга по 8. Доли считаются с нуля: такт*4 + доля. (начало в долях, длина в долях, нота MIDI)
A4, E4, C5, B4, G4, F4, F5, D5 = 69, 64, 72, 71, 67, 65, 77, 74
MELODY = [
 (0, 4, A4), (4, 2, E4), (6, 1, A4), (7, 1.5, C5), (8.5, 4, B4), (12.5, 2.5, G4),              # круг 1: Am Am G G
 (16, 4, A4), (20, 2, F4), (22, 1, A4), (23, 1.5, C5), (24.5, 2.5, B4), (27, 1.5, A4), (28.5, 1.5, G4), (30, 2, B4),   # F F Em Em
 (32, 4, A4), (36, 2, E4), (38, 1, A4), (39, 1.5, C5), (40.5, 4, B4), (44.5, 3, G4),             # круг 2
 (48, 4, A4), (52, 2, F5), (54, 1, A4), (55, 1.5, C5), (56.5, 1.5, B4), (58, 2, D5), (60, 2, E4), (62, 2, G4)]
ROOTS = [45, 45, 43, 43, 41, 41, 40, 40] * 2                    # бас по тактам: A G F E, по два такта (A2 G2 F2 E2; в теме октавой ниже)
CHORDS = {45: (57, 60, 64), 43: (55, 59, 62), 41: (53, 57, 60), 40: (52, 55, 59)}   # Am, G, F, Em (трезвучия от A3, G3, F3, E3)
BARS = 16; BEATS = BARS * 4

def finalize(out, fid, kbps=192, lufs=-18.0):
    """out: стерео float, ровно одна петля. Громкость -18 LUFS (сверка по готовому mp3), пик не выше -1 дБ, mp3. Сразу копия в хранилище."""
    dst = os.path.join(OUT, fid + '.mp3'); assert not os.path.exists(dst), 'не перезаписывать ' + dst
    m = pyloudnorm.Meter(SR); out = out * db(lufs - m.integrated_loudness(out))
    wav = os.path.join(RAW, '_' + fid + '.wav'); tmp = os.path.join(RAW, '_' + fid + '_d.wav')
    for i in range(3):
        tp = np.abs(resample_poly(out, 4, 1, axis=0)).max()
        if tp > db(-1.3): out = np.tanh(out / 0.8) * 0.8; tp = np.abs(resample_poly(out, 4, 1, axis=0)).max()      # редкие пики ударов мягко скругляются
        if tp > db(-1.3): out = out * db(-1.3) / tp
        sf.write(wav, out, SR, subtype='PCM_16')
        subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '%dk' % kbps, dst])
        subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', dst, tmp]); q, _ = sf.read(tmp); os.remove(tmp)
        out = out * db(lufs - m.integrated_loudness(q))
    os.remove(wav); vault(dst)
    print('ok', fid, round(len(out) / SR, 3), 'c', os.path.getsize(dst) // 1024, 'КБ')
def vault(path, sub=''):
    d = os.path.join(VAULT, sub); os.makedirs(d, exist_ok=True); t = os.path.join(d, os.path.basename(path))
    if not os.path.exists(t): shutil.copy2(path, t)
