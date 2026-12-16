"""Высота и тембр голоса записи: медиана основного тона (Гц) и спектральный центр (Гц).
Нужны, чтобы ловить «уплывший» голос eleven_v3 (старше или моложе эталона). Только numpy и ffmpeg.
Запуск: python3 vysota.py файл1.mp3 [файл2 ...]"""
import subprocess, sys
import numpy as np

SR = 16000


def load(path, sr=SR):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype='<i2').astype(np.float32) / 32768.0


def f0_track(x, sr=SR, fmin=60.0, fmax=350.0, win=0.04, hop=0.01):
    """Основной тон по кадрам: нормированная автокорреляция, только уверенно звонкие кадры."""
    n, h = int(win * sr), int(hop * sr)
    lo, hi = int(sr / fmax), int(sr / fmin)
    if len(x) < n + hi:
        return np.array([])
    # сглаживание до ~1 кГц: форманты и шипящие не сбивают период
    kk = np.ones(8, dtype=np.float32) / 8
    x = np.convolve(x, kk, mode='same')
    peak = np.max(np.abs(x)) or 1.0
    w = np.hanning(n)
    out = []
    for s in range(0, len(x) - n - hi, h):
        fr = x[s:s + n]
        if np.sqrt(np.mean(fr * fr)) < 0.03 * peak:
            continue
        fr = (fr - fr.mean()) * w
        sp = np.fft.rfft(fr, 2 * n)
        ac = np.fft.irfft(sp * np.conj(sp))[:hi + 1]
        if ac[0] <= 0:
            continue
        ac = ac / ac[0]
        seg = ac[lo:hi + 1]
        top = float(seg.max())
        if top < 0.5:
            continue
        # первый (самый короткий по периоду) местный пик не ниже 0,9 от главного: защита от ошибок на октаву
        k = lo + int(np.argmax(seg))
        for j in range(1, len(seg) - 1):
            if seg[j] >= 0.9 * top and seg[j] >= seg[j - 1] and seg[j] >= seg[j + 1]:
                k = lo + j
                break
        if 0 < k < hi:
            a, b, c = ac[k - 1], ac[k], ac[k + 1]
            d = a - 2 * b + c
            k = k + (0.5 * (a - c) / d if d else 0)
        out.append(sr / k)
    return np.array(out)


def f0_simple(x, sr=SR):
    """Тот же счёт, что был в сверке голоса роликов 16 декабря (самый сильный пик автокорреляции, 60-300 Гц).
    По нему записаны цифры в промпте роликов: утверждённый Дед около 110-118 Гц."""
    n = int(sr * 0.04)
    lo, hi = int(sr / 300), int(sr / 60)
    out = []
    for i in range(0, len(x) - n, int(sr * 0.02)):
        fr = x[i:i + n]
        if np.sqrt((fr ** 2).mean()) < 0.03:
            continue
        fr = fr - fr.mean()
        sp = np.fft.rfft(fr, 2 * n)
        c = np.fft.irfft(sp * np.conj(sp))[:n]
        k = lo + int(np.argmax(c[lo:hi]))
        if c[k] > 0.5 * c[0]:
            out.append(sr / k)
    return np.array(out)


def centroid(x, sr=SR):
    """Спектральный центр по звонким громким кадрам (грубая мера тембра: ниже = глуше и старше)."""
    n = 1024
    peak = np.max(np.abs(x)) or 1.0
    cs = []
    fq = np.fft.rfftfreq(n, 1 / sr)
    for s in range(0, len(x) - n, n // 2):
        fr = x[s:s + n]
        if np.sqrt(np.mean(fr * fr)) < 0.05 * peak:
            continue
        m = np.abs(np.fft.rfft(fr * np.hanning(n)))
        if m.sum() > 0:
            cs.append(float((m * fq).sum() / m.sum()))
    return float(np.median(cs)) if cs else 0.0


def measure(path):
    """f0: медиана высоты (счёт как в сверке роликов), f0_q25 и f0_q75: разброс, n: сколько звонких кадров,
    centroid: спектральный центр, dur: длина в секундах."""
    x = load(path)
    f = f0_simple(x)
    r = {'f0': 0.0, 'f0_q25': 0.0, 'f0_q75': 0.0, 'n': int(len(f)), 'centroid': round(centroid(x)), 'dur': round(len(x) / SR, 2)}
    if len(f) >= 3:
        r.update(f0=round(float(np.median(f)), 1), f0_q25=round(float(np.percentile(f, 25)), 1), f0_q75=round(float(np.percentile(f, 75)), 1))
    return r


if __name__ == '__main__':
    for p in sys.argv[1:]:
        print(measure(p), p)
