"""Выбор лучших звуков (18.12.2026): подрезка тишины, затухание, одинаковая громкость, mp3 128 кбит/с моно.
Запуск: python3 sfx_vybor.py <папка sfx> <папка вывода>
Громкость: K-взвешенная (BS.1770) по звучащей части, цель TARGET LUFS, пик не выше PEAK_MAX dBFS."""
import subprocess, sys, os, json, tempfile
import numpy as np
from scipy.signal import lfilter

TARGET = -16.0     # LUFS по звучащей части
PEAK_MAX = -1.0    # dBFS
SR = 48000
FADE_IN = 0.003    # с, только от щелчка
FADE_OUT = 0.015   # с
PRE = 0.004        # запас перед началом
POST = 0.010       # запас после конца

# (номер, имя файла, вид, вариант, порог начала дБ от пика)
CHOICE = [
 ("01","shajba-udar","puck_hit",2,-30),
 ("02","brosok","shot",3,-30),
 ("03","shtanga","post",1,-30),
 ("04","sirena-gola","goal_horn",1,-40),
 ("05","svistok","whistle",1,-30),
 ("06","tormozhenie-konkov","skate_stop",3,-30),
 ("07","tribuny-radost","crowd_cheer",2,-40),
 ("08","tribuny-nedovolstvo","crowd_boo",1,-40),
 ("09","tribuny-ah","crowd_gasp",1,-40),
 ("10","udar-o-bort","board_hit",3,-30),
 ("11","knopka-nazhatie","ui_tap",1,-30),
 ("12","menyu-perehod","ui_move",2,-30),
 ("13","naklejka","sticker",2,-30),
 ("14","novyj-uroven","level_up",1,-35),
 ("15","tik-otschyota","tick",2,-30),
 ("16","goryachaya-golova","hot_warning",1,-35),
 ("17","vydoh","exhale",1,-40),
 ("18","snezhok","snowball",3,-30),
 ("19","padenie-v-sugrob","snowbank_fall",3,-35),
 ("20","laj-sobaki","dog_bark",2,-35),
 ("21","mama-zovyot","mom_call",1,-40),
 ("22","fonar-vklyuchenie","lamp_on",2,-40),
 ("23","viktorina-verno","quiz_right",2,-30),
 ("24","viktorina-neverno","quiz_wrong",1,-30),
 ("25","shajba-slalom","slalom_puck",1,-30),
 ("26","moneta-zvezda","coin_star",1,-30),
 ("27","perehod-rolika","video_transition",1,-30),
]

def load(f, sr=SR):
    raw = subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(sr),'-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)

def kweight(x):
    # BS.1770 для 48 кГц
    b1=[1.53512485958697,-2.69169618940638,1.19839281085285]; a1=[1,-1.69065929318241,0.73248077421585]
    b2=[1.0,-2.0,1.0]; a2=[1,-1.99004745483398,0.99007225036621]
    return lfilter(b2,a2,lfilter(b1,a1,x))

def loud(x):
    y = kweight(x)
    return -0.691 + 10*np.log10(np.mean(y**2)+1e-20)

def env_db(x, w=int(0.005*SR)):
    e = np.sqrt(np.convolve(x**2, np.ones(w)/w, 'same'))
    return 20*np.log10(e+1e-12)

def process(x, start_rel):
    pk = 20*np.log10(np.abs(x).max())
    e = env_db(x)
    on = np.where(e > pk + start_rel)[0][0]
    off = np.where(e > pk - 45)[0][-1]
    a = max(0, on - int(PRE*SR)); b = min(len(x), off + int(POST*SR))
    y = x[a:b].copy()
    fi = int(FADE_IN*SR); fo = int(FADE_OUT*SR)
    y[:fi] *= np.linspace(0,1,fi)
    y[-fo:] *= np.linspace(1,0,fo)**2
    # громкость по звучащей части (выше -30 дБ от пика)
    ey = env_db(y); act = y[ey > pk - 30]
    g = TARGET - loud(act)
    peak_after = 20*np.log10(np.abs(y).max()) + g
    capped = False
    if peak_after > PEAK_MAX:
        g -= peak_after - PEAK_MAX; capped = True
    return y * 10**(g/20), a/SR, (len(x)-b)/SR, capped

def main(src, dst):
    os.makedirs(dst, exist_ok=True)
    rep = []
    for num, name, kind, v, st in CHOICE:
        f = os.path.join(src, f'sfx_{kind}_v{v}.mp3')
        x = load(f)
        y, cut_a, cut_b, capped = process(x, st)
        out = os.path.join(dst, f'{num}-{name}.mp3')
        with tempfile.NamedTemporaryFile(suffix='.f32') as t:
            t.write(y.astype(np.float32).tobytes()); t.flush()
            subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i',t.name,
                            '-ar','44100','-ac','1','-c:a','libmp3lame','-b:a','128k', out], check=True)
        z = load(out)
        ez = env_db(z); pkz = 20*np.log10(np.abs(z).max())
        rep.append(dict(num=num, file=os.path.basename(out), kind=kind, variant=v,
                        src_sec=round(len(x)/SR,3), sec=round(len(z)/SR,3), cut_start=round(cut_a,3), cut_end=round(cut_b,3),
                        lead_after=round(np.where(ez>pkz-30)[0][0]/SR,3), peak_db=round(pkz,1),
                        lufs_active=round(loud(z[ez>pkz-30]),1), peak_capped=capped))
        print(rep[-1])
    json.dump(rep, open(os.path.join(dst,'izmereniya.json'),'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
