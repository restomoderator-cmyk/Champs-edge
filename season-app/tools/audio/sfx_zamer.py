"""Замер резкости звука (18.12.2026): доля энергии выше 2 и 4 кГц, ниже 250 Гц, центр тяжести спектра,
тональный писк выше 2,5 кГц (узкий пик спектра над соседями). Запуск: python3 sfx_zamer.py файлы..."""
import sys, json, subprocess
import numpy as np
from scipy.signal import welch, medfilt

SR = 44100

def load(f, sr=SR):
    raw = subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(sr),'-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)

def zamer(x, sr=SR):
    # только звучащая часть (выше -40 дБ от пика по огибающей 10 мс)
    w = int(0.01*sr); e = np.sqrt(np.convolve(x**2, np.ones(w)/w, 'same'))
    act = x[e > e.max()*10**(-40/20)]
    if len(act) < 2048: act = np.pad(act, (0, 2048-len(act)))
    fr, p = welch(act, sr, nperseg=2048)
    tot = p.sum() + 1e-30
    hf4 = p[fr > 4000].sum()/tot; hf2 = p[fr > 2000].sum()/tot; lf = p[fr < 250].sum()/tot
    cen = (fr*p).sum()/tot
    db = 10*np.log10(p + 1e-30)
    base = medfilt(db, 31)
    m = fr > 2500
    prom = db - base
    i = np.argmax(np.where(m, prom, -999))
    # писк: узкий пик > 12 дБ над соседями и не тише -30 дБ от самого громкого места спектра
    lvl = db[i] - db.max()
    squeak = bool(prom[i] > 12 and lvl > -30)
    return dict(hf4=round(hf4*100,1), hf2=round(hf2*100,1), lf250=round(lf*100,1), centroid=int(cen),
                hi_peak_hz=int(fr[i]), hi_peak_prom_db=round(float(prom[i]),1), hi_peak_lvl_db=round(float(lvl),1), squeak=squeak)

if __name__ == '__main__':
    for f in sys.argv[1:]:
        print(f.split('/')[-1], json.dumps(zamer(load(f))))
