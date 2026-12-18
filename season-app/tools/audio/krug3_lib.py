# -*- coding: utf-8 -*-
"""Музыка игры, круг 3 (18 декабря 2026): общее для петель меню, двора и матчей.
Ноты главной темы, движок (доли -> звук: fluidsynth с набором FluidR3_GM и свой синтез органа, трибун, усилителя),
запись готового mp3 и копия в закрытое хранилище. Правило: сначала сохранить, потом показывать; готовое не перезаписывать.
Черновой прогон: KRUG3_DRAFT=папка (туда можно писать поверх)."""
import os, shutil, subprocess, numpy as np, soundfile as sf, pyloudnorm, mido
from scipy.signal import butter, sosfiltfilt, resample_poly, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__))
DRAFT = os.environ.get('KRUG3_DRAFT')
OUT = DRAFT or os.path.join(HERE, '..', '..', 'audio-draft', 'music-krug3-18dec'); RAW = os.path.join(OUT, 'raw')
TEMA = os.path.join(HERE, '..', '..', 'audio-draft', 'tema-glavnaya')
VAULT = os.environ.get('KRUG3_VAULT') or '/home/user/champs-edge-files/Музыка/Музыка игры, круг 3 (18.12.2026 14-25)'
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
SR = 44100
db = lambda x: 10 ** (x / 20.0)
def filt(y, kind, hz, order=2): return sosfiltfilt(butter(order, hz, kind, fs=SR, output='sos'), y, axis=0)

# ---- Ноты главной темы в ля миноре (сняты с записи владельца, см. ../music-zhanry-18dec/noty.md). (начало в долях, длина, нота MIDI) ----
A4, E4, C5, B4, G4, F4, F5, D5, E5, D4, A3, Gs4 = 69, 64, 72, 71, 67, 65, 77, 74, 76, 62, 57, 68
P1 = [(0, 4, A4), (4, 2, E4), (6, 1, A4), (7, 1.5, C5), (8.5, 4, B4), (12.5, 2.5, G4),
      (16, 4, A4), (20, 2, F4), (22, 1, A4), (23, 1.5, C5), (24.5, 2.5, B4), (27, 1.5, A4), (28.5, 1.5, G4), (30, 2, B4)]           # круг 1: Am Am G G F F Em Em
P2 = [(0, 4, A4), (4, 2, E4), (6, 1, A4), (7, 1.5, C5), (8.5, 4, B4), (12.5, 3, G4),
      (16, 4, A4), (20, 2, F5), (22, 1, A4), (23, 1.5, C5), (24.5, 1.5, B4), (26, 2, D5), (28, 2, E4), (30, 2, G4)]                 # круг 2
# Живая вариация круга 1: долгие ноты обыграны соседними, перед вторым предложением затакт
V1 = [(0, 1.5, A4), (1.5, .5, C5), (2, 1, B4), (3, 1, A4), (4, 2, E4), (6, 1, A4), (7, 1.5, C5), (8.5, 1.5, B4), (10, 1, D5), (11, 1.5, B4), (12.5, 2.5, G4), (15, .5, E4), (15.5, .5, G4),
      (16, 1.5, A4), (17.5, .5, C5), (18, 1, A4), (19, 1, G4), (20, 2, F4), (22, 1, A4), (23, 1.5, C5), (24.5, 2.5, B4), (27, 1.5, A4), (28.5, 1.5, G4), (30, 2, B4)]
# Мотив в мажоре (параллельный до мажор: те же ходы на терцию выше). Аккорды C C G G F F G G
PM = [(0, 4, C5), (4, 2, G4), (6, 1, C5), (7, 1.5, E5), (8.5, 4, D5), (12.5, 2.5, B4),
      (16, 4, C5), (20, 2, A4), (22, 1, C5), (23, 1.5, F5), (24.5, 2.5, D5), (27, 1.5, C5), (28.5, 1.5, B4), (30, 2, D5)]
# Связка (новая мелодия из ячейки мотива «ля-до-си»). Аккорды F G Am Am F G Em E
B1 = [(0, 1.5, C5), (1.5, .5, A4), (2, 2, C5), (4, 1.5, D5), (5.5, .5, B4), (6, 2, D5), (8, 1, E5), (9, 1, D5), (10, 1, C5), (11, 1.5, B4), (12.5, 3.5, A4),
      (16, 1.5, C5), (17.5, .5, A4), (18, 2, C5), (20, 1.5, D5), (21.5, .5, B4), (22, 2, D5), (24, 1.5, E5), (25.5, 1.5, D5), (27, 1, B4), (28, 2, B4), (30, 2, Gs4)]
TH = [(0, 'm')] * 2 + [(-2, 'M')] * 2 + [(-4, 'M')] * 2 + [(-5, 'm')] * 2            # Am Am G G F F Em Em (полутоны от тоники, лад аккорда)
BR = [(-4, 'M'), (-2, 'M'), (0, 'm'), (0, 'm'), (-4, 'M'), (-2, 'M'), (-5, 'm'), (-5, 'M')]   # F G Am Am F G Em E
MJ = [(3, 'M')] * 2 + [(-2, 'M')] * 2 + [(-4, 'M')] * 2 + [(-2, 'M')] * 2             # C C G G F F G G
SC = [0, 2, 3, 5, 7, 8, 10]
def dia(n, steps, tonic=69):
    """Сдвиг ноты по ступеням натурального минора (для второго голоса в терцию или сексту)."""
    rel = (n - tonic) % 12; o = (n - tonic) // 12
    if rel not in SC: return n + (3 if steps > 0 else -3)
    j = SC.index(rel) + steps; return tonic + 12 * (o + j // 7) + SC[j % 7]
def ph(P, at=0, tr=0, vel=100, gap=0.05, k=1.0): return [(at + s * k, max(d * k - gap, 0.1), n + tr, vel) for s, d, n in P]
def sixth(P): return [(s, d, dia(n, 2) - 12) for s, d, n in P]                         # второй голос секстой ниже
def harmo(P, at, prog, tr=0, vel=90, gap=0.05, sel=None, pref=8):
    """Второй голос под мелодией: ближайшая к сексте нота аккорда этого такта (на 3-9 полутонов ниже). Если такой нет, секста по ладу."""
    o = []
    for s, d, n in P:
        if sel and not sel(s, d): continue
        r, q = prog[int((at + s) // 4) % len(prog)]; pcs = {(9 + r) % 12, (9 + r + (3 if q == 'm' else 4)) % 12, (9 + r + 7) % 12}
        c = [m for m in range(n - 9, n - 2) if m % 12 in pcs]; m = min(c, key=lambda m: abs(n - m - pref)) if c else dia(n, 2) - 12
        o.append((at + s, max(d - gap, 0.1), m + tr, vel))
    return o
def appr(cur, nxt, tr=0):
    """Проходящая нота баса: соседняя по ладу ступень перед следующей тоникой, со стороны текущей."""
    return dia(nxt - tr, -1 if cur < nxt else 1) + tr
def chord(root, q): return (root, root + (3 if q == 'm' else 4), root + 7)
def fold(n, lo): return lo + (n - lo) % 12                                             # нота в октаву от lo

class Song:
    def __init__(s, name, bpm, bars, swing=0.0, seed=1, tr=0):
        s.name, s.bpm, s.bars, s.beats, s.swing, s.tr = name, bpm, bars, bars * 4, swing, tr
        s.spb = 60.0 / bpm; s.n = int(round(s.beats * s.spb * SR)); s.total = 2 * s.n + 2 * SR; s.rng = np.random.default_rng(seed)
    def sw(s, t):
        """Шаффл: слабая восьмая сдвигается к триольной."""
        if not s.swing: return t
        b = np.floor(t); f = t - b; k = 0.5 + s.swing
        return b + (f / 0.5 * k if f < 0.5 else k + (f - 0.5) / 0.5 * (1 - k))
    def human(s, ev, ms=10, dv=6):
        """Живой исполнитель: начало ноты гуляет на несколько мс, сила на несколько единиц. Один раз на петлю: повторы одинаковые."""
        return [(st + s.rng.normal(0, ms / 1000.0) / s.spb, d, n, int(np.clip(v + s.rng.normal(0, dv), 1, 127))) for st, d, n, v in ev]
    def rep(s, ev):
        """Два повтора петли и начало третьего (хвосты нот и эхо переходят через стык). Здесь же шаффл."""
        o = []
        for st, d, n, v in ev:
            a = s.sw(st); e = s.sw(st + d)
            for k in (0, 1, 2):
                x = a + k * s.beats
                if 0 <= x <= 2 * s.beats + 7: o.append((x, max(e - a, 0.05), n, v))
        return o
    def mid(s, y):
        """Второй повтор. Первые 15 мс плавно переходят из продолжения конца петли: стык непрерывен."""
        n = s.n; x = int(0.015 * SR); w = np.linspace(0, 1, x)[:, None]
        out = y[n:2 * n].copy(); out[:x] = y[2 * n:2 * n + x] * (1 - w) + y[n:n + x] * w; return out
    # ---------- fluidsynth ----------
    def fs(s, part, ev, program=0, drums=False, kit=0, human=None):
        """ev: (начало в долях, длина, нота, сила 1-127). Возвращает стерео. Ноты партии сохраняются в raw/midi."""
        if not ev: return np.zeros((s.total, 2))
        if human: ev = s.human(ev, *human)
        os.makedirs(os.path.join(RAW, 'midi'), exist_ok=True)
        mp = os.path.join(RAW, 'midi', '%s-%s.mid' % (s.name, part)); wp = os.path.join(RAW, '_fs_%s.wav' % s.name)
        m = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); m.tracks.append(tr); ch = 9 if drums else 0
        tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(s.bpm), time=0))
        tr.append(mido.Message('program_change', channel=ch, program=kit if drums else program, time=0))
        msgs = []
        for st, d, n, v in s.rep(ev):
            msgs.append((int(round(st * 480)), 1, int(n), int(np.clip(v, 1, 127)))); msgs.append((int(round((st + d) * 480)) - 1, 0, int(n), 0))
        msgs.append((int((2 * s.beats + 12) * 480), 0, 0, 0)); msgs.sort(); t = 0
        for tick, on, n, v in msgs:
            tr.append(mido.Message('note_on' if on else 'note_off', channel=ch, note=n, velocity=v, time=tick - t)); t = tick
        m.save(mp)
        subprocess.check_call(['fluidsynth', '-ni', '-q', '-g', '0.6', '-R', '0', '-C', '0', '-r', str(SR), '-F', wp, SF2, mp], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        y, _ = sf.read(wp); os.remove(wp)
        if len(y) < s.total: y = np.concatenate([y, np.zeros((s.total - len(y), 2))])
        return y[:s.total]
    # ---------- свой синтез ----------
    def tone(s, ev, harm, att=0.004, dec=0.0, sus=1.0, rel=0.03, vib=(0, 0, 0), cut=6000, human=None):
        """Сумма гармоник (без наложения частот). harm(k) -> амплитуда k-й гармоники. vib = (Гц, центы, задержка с)."""
        out = np.zeros(s.total + SR)
        if human: ev = s.human(ev, *human)
        for st, d, n, v in s.rep(ev):
            f = 440.0 * 2 ** ((n - 69) / 12.0); N = int((d * s.spb + rel) * SR); t = np.arange(N) / SR; p = 2 * np.pi * f * t
            if vib[1]: p = p + 2 * np.pi * f * (2 ** (vib[1] / 1200.0) - 1) * np.clip((t - vib[2]) / 0.25, 0, 1) * -np.cos(2 * np.pi * vib[0] * t) / (2 * np.pi * vib[0])
            w = np.zeros(N); k = 1
            while k * f < cut:
                a = harm(k)
                if a: w += a * np.sin(k * p)
                k += 1
            env = np.minimum(t / att, 1.0) * (sus + (1 - sus) * np.exp(-t / dec) if dec else 1.0) * np.clip((d * s.spb + rel - t) / rel, 0, 1)
            a0 = int(st * s.spb * SR)
            if a0 + N <= len(out): out[a0:a0 + N] += w * env * v / 100.0
        return out[:s.total]
    def note(s, part, ev):
        """Ноты партии своего синтеза тоже кладём в raw/midi (один круг), чтобы всё можно было проверить и переиграть."""
        os.makedirs(os.path.join(RAW, 'midi'), exist_ok=True); m = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); m.tracks.append(tr)
        tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(s.bpm), time=0)); msgs = []
        for st, d, n, v in ev:
            if st >= 0: msgs.append((int(round(st * 480)), 1, int(n), int(np.clip(v, 1, 127)))); msgs.append((int(round((st + d) * 480)) - 1, 0, int(n), 0))
        msgs.sort(); t = 0
        for tick, on, n, v in msgs:
            tr.append(mido.Message('note_on' if on else 'note_off', channel=0, note=n, velocity=v, time=tick - t)); t = tick
        m.save(os.path.join(RAW, 'midi', '%s-%s.mid' % (s.name, part)))
    def organ(s, ev, bars_, cut=4200, human=None, att=0.006):
        """Орган с регистрами (16', 5 1/3', 8', 4', 2 2/3', 2'): чистые тоны в отношениях 0.5, 1.5, 1, 2, 3, 4 к ноте."""
        if human: ev = s.human(ev, *human)
        out = 0
        for r, a in zip((0.5, 1.5, 1, 2, 3, 4), bars_):
            if a: out = out + a * s.tone([(st, d, n + 12 * np.log2(r), v) for st, d, n, v in ev], lambda k: 1.0 if k == 1 else (0.06 if k == 2 else 0), att=att, rel=0.02, cut=cut)
        return out
    def hits(s, times, make):
        """Удары своего синтеза: один круг, хвосты заворачиваются в начало."""
        one = np.zeros(s.n)
        for b, v in times:
            w = make() * v; idx = (int(s.sw(b) * s.spb * SR) + np.arange(len(w))) % s.n; np.add.at(one, idx, w)
        return np.concatenate([one, one, one])[:s.total]
    def leslie(s, m, hz, depth=0.2, ms=0.25):
        """Вращающийся динамик: громкость и высота слегка плывут, в стерео в противофазе. Целое число оборотов за петлю."""
        T = s.n / SR; hz = round(hz * T) / T; n = len(m); t = np.arange(n) / SR; out = []
        for p in (0, np.pi):
            dly = (ms / 1000.0) * SR * (1 + np.sin(2 * np.pi * hz * t + p)); idx = np.clip(np.arange(n) - dly, 0, n - 1)
            out.append(np.interp(idx, np.arange(n), m) * (1 - depth / 2 + depth / 2 * np.sin(2 * np.pi * hz * t + p + 1.2)))
        return np.stack(out, axis=1)
    def reverb(s, y, sec, wet, lp=2500, pre=0.02):
        n = int(sec * SR); t = np.arange(n) / SR; rng = np.random.default_rng(7)
        ir = rng.standard_normal((n, 2)) * np.exp(-6.9 * t / sec)[:, None]; ir = filt(ir, 'lp', lp); ir = filt(ir, 'hp', 200); ir /= np.sqrt((ir ** 2).sum(axis=0))
        w = np.stack([fftconvolve(y[:, c], ir[:, c])[:len(y)] for c in (0, 1)], axis=1)
        return y + np.roll(w, int(pre * SR), axis=0) * wet

_rng = np.random.default_rng(1812)
def lvl(y, d=0.0):
    """Громкость партии по звучащим местам (паузы не считаются): партия, которая играет только в одной части, не раздувается."""
    e = (y ** 2).reshape(len(y), -1).mean(axis=1); fr = e[:len(e) // 2205 * 2205].reshape(-1, 2205).mean(axis=1)
    if fr.max() <= 0: return y
    r = np.sqrt(fr[fr > fr.max() * 1e-3].mean()); return y / r * db(d) * 0.1
def even(y, win, ratio=0.5, lim=3.0):
    """Мягкое выравнивание громкости (как рука на ручке громкости): мощность в окне win секунд, отклонение от средней убирается на долю ratio, ход не больше lim дБ."""
    w = int(win * SR); p = (y ** 2).reshape(len(y), -1).mean(axis=1); c = np.cumsum(np.concatenate([[0], p]))
    e = (c[w:] - c[:-w]) / w; e = np.concatenate([np.full(w // 2, e[0]), e, np.full(len(p) - len(e) - w // 2, e[-1])]); h = np.hanning(w); e = np.maximum(fftconvolve(e, h / h.sum(), 'same'), 0) + 1e-12
    ed = 10 * np.log10(e); g = np.clip(-(ed - np.median(ed)) * ratio, -lim, lim); g = 10 ** (g / 20.0)
    return y * (g[:, None] if y.ndim == 2 else g)
def notch(y, hz, q=5.0, depth=0.7):
    """Узкая выемка: убирает звон сэмпла на одной частоте."""
    from scipy.signal import iirnotch, filtfilt
    b, a = iirnotch(hz, q, fs=SR); return y - depth * (y - filtfilt(b, a, y, axis=0))
def stereo(m, pan=0.0): return np.stack([m * np.cos((pan + 1) * np.pi / 4), m * np.sin((pan + 1) * np.pi / 4)], axis=1) * 1.414
def kick(f0=150, f1=48, sec=0.14):
    t = np.arange(int(sec * SR)) / SR; f = f1 + (f0 - f1) * np.exp(-t / 0.025); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (sec / 3.5))
def noise(sec, lo, hi, tau):
    t = np.arange(int(sec * SR)) / SR; w = _rng.standard_normal(len(t) + 2000); w = filt(filt(w, 'lp', hi), 'hp', lo)[1000:1000 + len(t)]
    return w / np.abs(w).max() * np.exp(-t / tau) * np.minimum(t / 0.001, 1)
def crowd(kind, people=14, spread=0.022):
    """Трибуны: много людей хлопают или топают чуть вразнобой."""
    n = int(0.3 * SR); out = np.zeros(n)
    for _ in range(people):
        o = int(abs(_rng.normal(0, spread)) * SR)
        w = noise(0.09, 600 * _rng.uniform(.8, 1.3), 3200 * _rng.uniform(.8, 1.2), 0.018) if kind == 'clap' else (kick(110 * _rng.uniform(.8, 1.2), 55, 0.12) + 0.5 * noise(0.12, 80, 700, 0.03))
        out[o:o + len(w)] += w[:n - o] * _rng.uniform(.5, 1)
    return out / people ** 0.5
def amp(y, gain, hp=110, lp=3300):
    """Гитарный усилитель: срез низа, перегруз, «кабинет» (срез верха, без визга)."""
    y = filt(y, 'hp', hp); y = y / (np.abs(y).max() + 1e-9); y = np.tanh(y * gain); y = np.tanh(y * 1.5 + 0.1 * y ** 2)
    return filt(filt(y, 'lp', lp, 4), 'hp', 90)
def strum(b, notes, pat, dur=0.4, spb=0.5):
    """Бой по струнам: вниз (d) от нижней струны к верхней, вверх (u) от верхней, три струны; между струнами 11 мс."""
    o = []
    for t, way, v in pat:
        ns = list(notes) if way == 'd' else list(notes)[::-1][:3]
        o += [(b + t + j * 0.011 / spb, dur, n, v - 3 * j) for j, n in enumerate(ns)]
    return o

def finalize(out, fid, lufs=-18.0, max_kb=940):
    """out: стерео, ровно одна петля. Громкость по готовому mp3, пик не выше -1 дБ. Битрейт наибольший, при котором файл не больше 950 КБ.
    Мастер без сжатия (flac) идёт в закрытое хранилище, mp3 в папку пробы и в хранилище."""
    os.makedirs(RAW, exist_ok=True); dst = os.path.join(OUT, fid + '.mp3'); assert DRAFT or not os.path.exists(dst), 'не перезаписывать ' + dst
    sec = len(out) / SR; kbps = next(k for k in (192, 160, 128, 112, 96, 80) if sec * k / 8.0 + 2 <= max_kb)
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
    if not DRAFT:
        fl = os.path.join(RAW, fid + '.flac'); subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', wav, fl]); vault(fl, 'mastera'); os.remove(fl); vault(dst)
    os.remove(wav)
    print('ok', fid, round(sec, 3), 'c', kbps, 'кбит/с', os.path.getsize(dst) // 1024, 'КБ', flush=True)
def vault(path, sub=''):
    d = os.path.join(VAULT, sub); os.makedirs(d, exist_ok=True); t = os.path.join(d, os.path.basename(path))
    if not os.path.exists(t): shutil.copy2(path, t)
