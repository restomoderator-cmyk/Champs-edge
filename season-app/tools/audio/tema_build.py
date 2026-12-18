# -*- coding: utf-8 -*-
"""Сборка петель игры из главной темы (пробы 18 декабря 2026).
Источник: дорожки по инструментам (барабаны, бас, мелодия с аккордами) из audio-draft/music-tema-18dec/raw/stems-*/.
Берём 16 тактов темы (117 BPM, ля минор, бас A-G-F-E по два такта), меняем темп, высоту и состав, получаем настроение.
Петля бесшовная по построению: 16 тактов повторяются три раза подряд, обрабатываются целиком, вырезается средний повтор.
python3 tema_build.py [id ...]"""
import os, sys, json, subprocess, numpy as np, librosa, soundfile as sf, pyloudnorm
from scipy.signal import butter, sosfiltfilt, resample_poly
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'audio-draft', 'music-tema-18dec'); RAW = os.path.join(OUT, 'raw')
SR = 44100; BEAT = 0.5129; BARS = 16; LSRC = int(round(BARS * 4 * BEAT * SR))
SRC = {'tema': ('stems-tema-final-3', 32.885), 'take_hub2': ('stems-hub-v2_take1', 0.056), 'take_hub1': ('stems-hub-v1_take1', 0.056), 'take_match': ('stems-match_tense-v1_take2', 0.060)}
db = lambda x: 10 ** (x / 20.0)
def filt(y, kind, hz, order=4): return sosfiltfilt(butter(order, hz, kind, fs=SR, output='sos'), y, axis=0)
def gate(n, div, floor, shape):
    """Огибающая по сетке долей: div частей на долю. pluck: щипок с затуханием; pump: провал на долю и подъём к слабой."""
    t = (np.arange(n) / SR - 0.02) % (BEAT / div) / (BEAT / div)
    e = np.exp(-3.0 * t) if shape == 'pluck' else np.sin(np.pi * t / 2) ** 1.5
    att = np.clip(((np.arange(n) / SR - 0.02) % (BEAT / div)) / 0.006, 0, 1) if shape == 'pluck' else 1
    return (floor + (1 - floor) * e * att)[:, None]
def echo(y, beats, g, n=3):
    d = int(beats * BEAT * SR); w = filt(y, 'lp', 1800, 2); out = y.copy()
    for k in range(1, n + 1): out += np.roll(w, d * k, axis=0) * g ** k      # материал периодичен, поэтому сдвиг по кругу честный
    return out

# id: источник, темп, полутоны, барабаны/бас/мелодия (дБ, None = нет), особенности
REC = {
 'hub-v1': dict(src='tema', bpm=100, semi=0, drums=None, bass=-3, other=0, other_lp=3000, echo=(0.75, 0.32), note='Запись владельца. Без барабанов, медленнее (100), мягкое эхо, приглушённый верх'),
 'hub-v2': dict(src='take_hub2', bpm=106, semi=0, drums=-9, drums_lp=1500, bass=-1, other=0, other_lp=3500, echo=(0.75, 0.2), note='Новое исполнение той же мелодии. Тихие глухие барабаны, темп 106, чуть больше движения'),
 'yard-v1': dict(src='tema', bpm=122, semi=3, drums=-3, drums_hp=90, bass=-5, other=1.5, gate=(2, 0.4, 'pluck'), lp=4500, note='Запись владельца. Выше на 3 полутона, темп 122, мелодия «щипками» по восьмым (прыгучая), лёгкий бас'),
 'yard-v2': dict(src='take_hub1', bpm=120, semi=2, drums=-5, drums_hp=100, bass=-4, other=1, gate=(1, 0.45, 'pump'), echo=(0.5, 0.18), note='Новое исполнение той же мелодии. Выше на 2 полутона, темп 120, мелодия «качается» между долями, лёгкие барабаны'),
 'match_tense-v1': dict(src='tema', bpm=124, semi=0, drums=2, bass=1, other=0, note='Запись владельца. Полный состав, темп 124, барабаны и бас вперёд'),
 'match_tense-v2': dict(src='take_match', bpm=126, semi=0, drums=1, bass=1, other=0.5, gate=(4, 0.5, 'pluck'), note='Новое исполнение той же мелодии (бочка на каждую долю). Темп 126, мелодия пульсирует шестнадцатыми'),
}
def load(folder, name, start, xf=0.03):
    y, _ = librosa.load(os.path.join(RAW, folder, name + '.mp3'), sr=SR, mono=False, offset=start - 0.02, duration=LSRC / SR + 0.5)
    y = y.T; x = int(xf * SR); w = np.linspace(0, 1, x)[:, None]
    seg = y[:LSRC].copy(); seg[:x] = y[LSRC:LSRC + x] * (1 - w) + y[:x] * w     # начало петли продолжает её конец
    return seg
def build(fid):
    r = REC[fid]; folder, start = SRC[r['src']]; mix = 0
    for st in ('drums', 'bass', 'other'):
        if r.get(st) is None: continue
        y = load(folder, st, start, r.get('xf', 0.3) if st == 'other' else 0.03)   # мелодию и аккорды сшиваем плавно, удары коротко
        if st == 'drums' and r.get('drums_lp'): y = filt(y, 'lp', r['drums_lp'])
        if st == 'drums' and r.get('drums_hp'): y = filt(np.tile(y, (3, 1)), 'hp', r['drums_hp'])[LSRC:2 * LSRC]
        if st == 'other':
            if r.get('gate'): y = y * gate(len(y), *r['gate'])
            if r.get('other_lp'): y = filt(np.tile(y, (3, 1)), 'lp', r['other_lp'])[LSRC:2 * LSRC]
            if r.get('echo'): y = echo(y, *r['echo'])
        mix = mix + y * db(r[st])
    tri = np.tile(mix, (3, 1)); tri = filt(tri, 'lp', r.get('lp', 7000), 2)                   # мягкий срез высоких
    tri = tri / np.abs(tri).max() * 0.5
    tmp = os.path.join(RAW, '_t.wav'); tmp2 = os.path.join(RAW, '_t2.wav'); sf.write(tmp, tri, SR, subtype='FLOAT')
    rate = r['bpm'] / (60 / BEAT)
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'rubberband=tempo=%.6f:pitch=%.6f:pitchq=quality' % (rate, 2 ** (r['semi'] / 12)), '-c:a', 'pcm_f32le', tmp2])
    z, _ = sf.read(tmp2); os.remove(tmp); os.remove(tmp2)
    L = int(round(LSRC / rate)); a = int(round(len(z) / 3)); x = int(0.012 * SR); w = np.linspace(0, 1, x)[:, None]
    out = z[a:a + L].copy(); out[:x] = z[a + L:a + L + x] * (1 - w) + z[a:a + x] * w
    m = pyloudnorm.Meter(SR); out = out * db(-18.0 - m.integrated_loudness(out))
    tp = np.abs(resample_poly(out, 4, 1, axis=0)).max()
    if tp > db(-1.0): out = out * db(-1.0) / tp
    wav = os.path.join(RAW, fid + '.wav'); sf.write(wav, out, SR, subtype='PCM_16')
    dst = os.path.join(OUT, fid + '.mp3'); assert not os.path.exists(dst), 'не перезаписывать ' + dst
    for _ in range(2):                                                           # громкость сверяем по готовому mp3
        subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '192k', dst])
        subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', dst, tmp]); q, _ = sf.read(tmp); os.remove(tmp)
        out = out * db(-18.0 - m.integrated_loudness(q)); sf.write(wav, out, SR, subtype='PCM_16')
    os.remove(wav)
    print('ok', fid, round(L / SR, 2), 'c')
if __name__ == '__main__':
    for fid in (sys.argv[1:] or list(REC)): build(fid)
