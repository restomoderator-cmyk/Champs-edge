"""Правка звуков 16 и 21-ru (18.12.2026, вечер), замечания владельца:
- 16 «голова кипит»: «что-то басовое, чтоб ощущалось давление, а не бурление воды». Низкий давящий гул,
  нарастание, пульсация, без воды, свиста и писка. Основа басовая, но с плотностью 150-500 Гц, чтобы давление
  слышно было и на динамике телефона (ниже ~200 Гц телефон почти не играет).
- 21-ru мама зовёт: «звучать должно ДАААМООООЙ» (первый слог через «а», протяжно). Текст для озвучки фонетический.
Запуск: python3 sfx_v2_pravka_16_21.py gen      -> сырые варианты в varianty/syroe/ (16_pressure_v*, 21-ru_mom_call_v4+)
        python3 sfx_v2_pravka_16_21.py proc     -> обработка в varianty/obrabotka/ + замеры + распознавание мамы
        python3 sfx_v2_pravka_16_21.py final    -> выбранные на места 16-goryachaya-golova.mp3 и 21-mama-zovyot-ru.mp3
Ключ не нужен: заголовок xi-api-key: placeholder, настоящий подставляет сетевой прокси."""
import os, sys, json, time, glob, subprocess, tempfile, requests
import numpy as np
from scipy.signal import butter, sosfilt, welch
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sfx_vybor as V
import sfx_v2_obrabotka as O
from sfx_zamer import zamer

SR = V.SR
BASE, RAW, PROC = O.BASE, O.RAW, O.PROC
API = 'https://api.elevenlabs.io/v1'
H = {'xi-api-key': 'placeholder'}
NOWATER = " Deep low bass, felt as pressure, no water, no bubbles, no boiling, no hiss, no whistle, no beeps, no high-pitched tones."

P16 = [
 ("Rising low-frequency pressure drone, like pressure building inside your head and ears, deep throbbing hum that swells and pushes in, tense, short." + NOWATER, 1.4),
 ("Deep heavy bass rumble with a slow pulsing heartbeat throb, building tension and pressure, ending in a dull muffled push." + NOWATER, 1.4),
 ("Ear pressure sound, like diving deep underwater without water sounds or descending in an airplane, dense muffled low hum swelling and squeezing." + NOWATER, 1.3),
 ("Cartoon character getting angry and tense, low grumbling bass swell rising in pressure, thick dense mid-bass, ends with a soft low thump." + NOWATER, 1.3),
]

# (имя, голос, текст). Первый слог «Да», оба слога протяжно.
MOM = [
 ("matilda", "XrExE9yKIg1WjnnlVkGX", "[shouting from far away] Да-а-а-мо-о-о-ой!"),
 ("sarah",   "EXAVITQu4vr4xnSDxMaL", "[calling out loudly from far away] Дааа-мооой!"),
 ("lily",    "pFZP5JQG7iQjIQuC4Bku", "[shouting] Да-а-а-а, мо-о-о-ой!"),
 ("sarah",   "EXAVITQu4vr4xnSDxMaL", "[shouting from a window across the yard] Да-а-амо-о-о-ой!"),
 ("matilda", "XrExE9yKIg1WjnnlVkGX", "[calling her child home, loudly, from far away] Дааааа-моооой!"),
]

O.CFG['pressure'] = (45, 3000, 1.5, -40)     # бас оставляем, верх срезаем ниже

def synth_pressure(dst, seed=3):
    """Собранный вручную вариант: низкий гул 55 Гц с обертонами, нарастание, пульсация 6 Гц, давящий «вжим» в конце."""
    sr = SR; n = int(1.35*sr); t = np.arange(n)/sr
    f0 = 52 + 10*(t/t[-1])**1.5                            # высота чуть ползёт вверх: давление растёт
    ph = 2*np.pi*np.cumsum(f0)/sr
    x = sum(a*np.sin(k*ph) for k, a in [(1,1.0),(2,0.55),(3,0.4),(4,0.28),(5,0.2),(6,0.14),(8,0.08)])
    rng = np.random.default_rng(seed)
    nz = sosfilt(butter(2, [90, 420], 'bandpass', fs=sr, output='sos'), rng.standard_normal(n))
    x = x + 0.35*nz/np.abs(nz).max()
    puls = 0.75 + 0.25*np.sin(2*np.pi*(4 + 3*t/t[-1])*t)      # пульсация ускоряется
    env = np.minimum(1, (t/1.0)**1.6) * puls
    env *= np.where(t > 1.2, np.cos(np.clip((t-1.2)/0.15, 0, 1)*np.pi/2)**2, 1)
    x = np.tanh(1.8*x*env)                                   # насыщение: обертоны 150-500 Гц
    with tempfile.NamedTemporaryFile(suffix='.f32') as tf:
        tf.write((0.8*x/np.abs(x).max()).astype(np.float32).tobytes()); tf.flush()
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i',tf.name,'-c:a','libmp3lame','-b:a','192k',dst], check=True)

def sfx(prompt, sec, dst):
    if os.path.exists(dst): return
    for a in range(4):
        r = requests.post(API + '/sound-generation', params={'output_format': 'mp3_44100_192'}, headers=H, timeout=300,
                          json={'text': prompt, 'duration_seconds': sec, 'prompt_influence': 0.6, 'model_id': 'eleven_text_to_sound_v2'})
        if r.status_code == 200: open(dst, 'wb').write(r.content); return
        print('sfx', r.status_code, r.text[:300], flush=True); time.sleep(8*(a+1))
    raise RuntimeError(dst)

def tts(voice, text, dst):
    if os.path.exists(dst): return
    for a in range(4):
        r = requests.post(f'{API}/text-to-speech/{voice}', params={'output_format': 'mp3_44100_192'}, headers=H, timeout=300,
                          json={'text': text, 'model_id': 'eleven_v3', 'language_code': 'ru'})
        if r.status_code == 200: open(dst, 'wb').write(r.content); return
        print('tts', r.status_code, r.text[:300], flush=True); time.sleep(8*(a+1))
    raise RuntimeError(dst)

def stt(f):
    with open(f, 'rb') as fh:
        r = requests.post(API + '/speech-to-text', headers=H, timeout=300, files={'file': (os.path.basename(f), fh, 'audio/mpeg')},
                          data={'model_id': 'scribe_v1', 'language_code': 'ru'})
    return r.json().get('text', '') if r.status_code == 200 else f'ошибка {r.status_code}'

def enrich(src, dst, mix=1.6):
    """Телефон почти не играет ниже ~200 Гц: из баса делаем обертоны (насыщение и выпрямление), полоса 120-600 Гц,
    и подмешиваем к исходнику. Давление остаётся басовым на наушниках и слышно как плотный гул на телефоне."""
    x = V.load(src); r = np.sqrt((x**2).mean()) + 1e-12
    low = sosfilt(butter(4, 160, 'lowpass', fs=SR, output='sos'), x) / r
    h = np.tanh(2.5*low) + 0.6*(np.abs(np.tanh(1.5*low)) - np.abs(np.tanh(1.5*low)).mean())
    h = sosfilt(butter(2, [120, 600], 'bandpass', fs=SR, output='sos'), h)
    h = sosfilt(butter(4, 900, 'lowpass', fs=SR, output='sos'), h)
    x = sosfilt(butter(2, 35, 'highpass', fs=SR, output='sos'), x)
    y = x/r + mix*h*np.sqrt((low**2).mean()/((h**2).mean()+1e-20))
    with tempfile.NamedTemporaryFile(suffix='.f32') as tf:
        tf.write((0.8*y/np.abs(y).max()).astype(np.float32).tobytes()); tf.flush()
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i',tf.name,'-c:a','pcm_f32le',dst], check=True)

def run(src, kind, dst):
    if kind != 'pressure': return O.run_one(src, kind, dst)
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        enrich(src, t.name); return O.run_one(t.name, kind, dst)

def band(f, lo, hi):
    x = V.load(f, 44100); w = 441; e = np.sqrt(np.convolve(x**2, np.ones(w)/w, 'same')); a = x[e > e.max()*0.01]
    fr, p = welch(a, 44100, nperseg=8192); return round(100*p[(fr >= lo) & (fr < hi)].sum()/p.sum(), 1)

def files16(d): return sorted(glob.glob(os.path.join(d, '16_pressure_v*.mp3')))
def files21(d):
    if os.environ.get('ONLY16'): return []
    return sorted(f for f in glob.glob(os.path.join(d, '21-ru_mom_call_v*.mp3')) if int(f.split('_v')[1][0]) >= 4)

def gen():
    meta = {}; jobs = []
    for i, (p, s) in enumerate(P16, 1):
        f = os.path.join(RAW, f'16_pressure_v{i}.mp3'); meta[os.path.basename(f)] = dict(prompt=p, sec=s)
        jobs.append(lambda p=p, s=s, f=f: sfx(p, s, f))
    f5 = os.path.join(RAW, '16_pressure_v5_sintez.mp3'); meta[os.path.basename(f5)] = dict(synth='гул 52-62 Гц с обертонами, пульсация, насыщение')
    synth_pressure(f5)
    for i, (name, vid, text) in enumerate(MOM, 4):
        f = os.path.join(RAW, f'21-ru_mom_call_v{i}_{name}.mp3'); meta[os.path.basename(f)] = dict(voice=name, text=text, lang='ru')
        jobs.append(lambda vid=vid, text=text, f=f: tts(vid, text, f))
    with ThreadPoolExecutor(4) as ex: list(ex.map(lambda j: j(), jobs))
    json.dump(meta, open(os.path.join(RAW, 'zaprosy-pravka-16-21.json'), 'w'), ensure_ascii=False, indent=1)

def proc():
    res = {}
    for f in files16(RAW) + files21(RAW):
        kind = 'pressure' if '16_' in f else 'mom_call'
        d = os.path.join(PROC, os.path.basename(f)); r = run(f, kind, d)
        r['band_lt150'] = band(d, 20, 150); r['band_150_500'] = band(d, 150, 500); r['band_gt1k'] = band(d, 1000, 20000)
        if kind == 'mom_call' and os.environ.get('STT', '1') == '1': r['stt_raw'] = stt(f); r['stt_obrabotka'] = stt(d)
        res[os.path.basename(f)] = r
        print(os.path.basename(f), json.dumps({k: r[k] for k in r if k not in ('hi_peak_hz','hi_peak_prom_db','hi_peak_lvl_db')}, ensure_ascii=False), flush=True)
    json.dump(res, open(os.path.join(BASE, 'varianty', 'izmereniya-pravka-16-21.json'), 'w'), ensure_ascii=False, indent=1)

VYBOR = {'16': ('goryachaya-golova', None, 'pressure'), '21-ru': ('mama-zovyot-ru', None, 'mom_call')}

def final(src16, src21):
    out = []
    for num, src in (('16', src16), ('21-ru', src21)):
        name, _, kind = VYBOR[num]
        d = os.path.join(BASE, f"{num.split('-')[0]}-{name}.mp3")
        r = run(os.path.join(RAW, src), kind, d); r.update(num=num, file=os.path.basename(d), kind=kind, source=src)
        r['band_lt150'] = band(d, 20, 150); r['band_150_500'] = band(d, 150, 500); r['band_gt1k'] = band(d, 1000, 20000)
        out.append(r); print(json.dumps(r, ensure_ascii=False))
    return out

if __name__ == '__main__':
    a = sys.argv[1] if len(sys.argv) > 1 else ''
    if a == 'gen': gen()
    elif a == 'proc': proc()
    elif a == 'final': json.dump(final(sys.argv[2], sys.argv[3]), open(os.path.join(BASE, 'varianty', 'izmereniya-pravka-16-21-itog.json'), 'w'), ensure_ascii=False, indent=1)
