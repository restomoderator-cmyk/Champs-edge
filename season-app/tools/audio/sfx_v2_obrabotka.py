"""Обработка и отбор перезаписанных звуков (18.12.2026, версия 2).
Запуск: python3 sfx_v2_obrabotka.py            -> все варианты в varianty/obrabotka/ + таблица замеров
        python3 sfx_v2_obrabotka.py final       -> выбранные (VYBOR) в sfx-vybor-v2-18dec/ + izmereniya-novye.json
Цепочка: срез низа (у ударов выше, чтобы энергия была слышна на телефоне), мягкий срез верха (Баттерворт 4-го порядка
около 5 кГц: нет писка и шипения), для мамы даль: узкая полоса голоса, эхо двора и хвост. Затем как в sfx_vybor.py:
тишина по краям, затухание, -16 LUFS по звучащей части, пик не выше -1 дБ, mp3 128 кбит/с моно 44,1 кГц."""
import os, sys, glob, json, subprocess, tempfile
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sfx_vybor as V
from sfx_zamer import zamer

SR = V.SR
HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.normpath(os.path.join(HERE, '..', '..', 'audio-draft', 'sfx-vybor-v2-18dec'))
RAW, PROC = os.path.join(BASE, 'varianty', 'syroe'), os.path.join(BASE, 'varianty', 'obrabotka')

# вид: (срез низа Гц, срез верха Гц, наибольшая длина с, порог начала дБ)
CFG = {
 'shot': (180, 5000, 0.45, -30), 'crowd_cheer': (200, 4500, 2.5, -40), 'crowd_gasp': (200, 4500, 1.0, -40),
 'board_hit': (220, 5000, 0.30, -30), 'ui_tap': (200, 4000, 0.12, -30), 'ui_move': (220, 4500, 0.40, -30),
 'level_up': (150, 5000, 1.3, -35), 'tick': (220, 4500, 0.18, -30), 'hot_warning': (180, 5000, 1.3, -35),
 'quiz_right': (180, 5000, 0.8, -30), 'mom_call': (300, 3800, 3.2, -40),
}

def bp(x, lo, hi, order=4):
    x = sosfilt(butter(2, lo, 'highpass', fs=SR, output='sos'), x)
    return sosfilt(butter(order, hi, 'lowpass', fs=SR, output='sos'), x)

def distance(x):
    """Мама кричит из окна через двор: голос тише, эхо от дома напротив, мягкий хвост."""
    rng = np.random.default_rng(7)
    n = int(0.9*SR); t = np.arange(n)/SR
    ir = rng.standard_normal(n) * np.exp(-t/0.22)
    ir = sosfilt(butter(2, 2200, 'lowpass', fs=SR, output='sos'), ir); ir /= np.sqrt((ir**2).sum())
    wet = fftconvolve(x, ir)[:len(x)+n]; wet = np.pad(wet, (0, len(x)+n-len(wet)))
    y = np.zeros(len(x)+n); y[:len(x)] += x
    d = int(0.19*SR); y[d:d+len(x)] += 0.28*sosfilt(butter(2, 2000, 'lowpass', fs=SR, output='sos'), x)
    y += 0.45*wet*np.sqrt((x**2).mean()/((wet**2).mean()+1e-20))
    return y

def run_one(src, kind, dst):
    lo, hi, mx, st = CFG[kind]
    x = V.load(src)
    if kind == 'mom_call':
        x = distance(bp(x, 250, 4500))
    x = bp(x, lo, hi)
    y, _, _, _ = V.process(x, st)
    if len(y)/SR > mx:                        # длина по задумке: обрезка с мягким концом, затем громкость заново
        y = y[:int(mx*SR)]; fo = int(min(0.04, mx/4)*SR); y[-fo:] *= np.linspace(1, 0, fo)**2
        y, _, _, _ = V.process(y, st)
    with tempfile.NamedTemporaryFile(suffix='.f32') as t:
        t.write(y.astype(np.float32).tobytes()); t.flush()
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i',t.name,
                        '-ar','44100','-ac','1','-c:a','libmp3lame','-b:a','128k', dst], check=True)
    z = V.load(dst); ez = V.env_db(z); pk = 20*np.log10(np.abs(z).max())
    return dict(sec=round(len(z)/SR,3), peak_db=round(pk,1), lufs_active=round(V.loud(z[ez>pk-30]),1), **zamer(V.load(dst, 44100)))

def kind_of(f):
    b = os.path.basename(f)
    return 'mom_call' if 'mom_call' in b else b.split('_v')[0].split('_',1)[1]

# выбор: номер -> (имя, исходник)
VYBOR = {
 '02': ('brosok', '02_shot_v1.mp3', 'shot'),
 '07': ('tribuny-radost', '07_crowd_cheer_v2.mp3', 'crowd_cheer'),
 '09': ('tribuny-ah', '09_crowd_gasp_v3.mp3', 'crowd_gasp'),
 '10': ('udar-o-bort', '10_board_hit_v2.mp3', 'board_hit'),
 '11': ('knopka-nazhatie', '11_ui_tap_v3.mp3', 'ui_tap'),
 '12': ('menyu-perehod', '12_ui_move_v6.mp3', 'ui_move'),
 '14': ('novyj-uroven', '14_level_up_v2.mp3', 'level_up'),
 '15': ('tik-otschyota', '15_tick_v2.mp3', 'tick'),
 '16': ('goryachaya-golova', '16_hot_warning_v2.mp3', 'hot_warning'),
 '21-ru': ('mama-zovyot-ru', '21-ru_mom_call_v3_sarah.mp3', 'mom_call'),
 '21-en': ('mama-zovyot-en', '21-en_mom_call_v3_sarah.mp3', 'mom_call'),
 '23': ('viktorina-verno', '23_quiz_right_v2.mp3', 'quiz_right'),
}

if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'final':
        rep = []
        for num, (name, src, kind) in VYBOR.items():
            d = os.path.join(BASE, f"{num.split('-')[0]}-{name}.mp3")
            r = run_one(os.path.join(RAW, src), kind, d); r.update(num=num.split('-')[0], file=os.path.basename(d), kind=kind, source=src, new=True)
            rep.append(r); print(r)
        json.dump(rep, open(os.path.join(BASE, 'varianty', 'izmereniya-novye.json'), 'w'), ensure_ascii=False, indent=1)
    else:
        os.makedirs(PROC, exist_ok=True); allr = {}
        for f in sorted(glob.glob(os.path.join(RAW, '*.mp3'))):
            r = run_one(f, kind_of(f), os.path.join(PROC, os.path.basename(f)))
            allr[os.path.basename(f)] = r
            print(f"{os.path.basename(f):34s} {r['sec']:5.2f}s hf4 {r['hf4']:4.1f} hf2 {r['hf2']:4.1f} lf250 {r['lf250']:4.1f} cen {r['centroid']:5d} pk {r['peak_db']:5.1f} L {r['lufs_active']:5.1f} sq {r['squeak']}")
        json.dump(allr, open(os.path.join(BASE, 'varianty', 'izmereniya-variantov.json'), 'w'), ensure_ascii=False, indent=1)
