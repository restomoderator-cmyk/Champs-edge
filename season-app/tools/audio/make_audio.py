# -*- coding: utf-8 -*-
"""Пробы музыки и звуков для «Сезона»: генерация в ElevenLabs, зацикливание, выравнивание громкости, проверки, манифест.

Запуск:  python3 make_audio.py themes|loops|stings|beds|sfx|manifest [--only id1,id2] [--raw ПАПКА]
Ключ не нужен: запрос идёт с заголовком xi-api-key: placeholder, настоящий подставляет сетевой прокси.
Сырые ответы сервиса кладутся в --raw (по умолчанию /tmp/audio-raw); готовые файлы в season-app/audio-draft/.
Уже готовые файлы не перезаписываются: чтобы переделать, сначала убрать файл или дать новый id.
"""
import sys, os, json, subprocess, time, re, threading
from concurrent.futures import ThreadPoolExecutor
import numpy as np, requests
from scipy.io import wavfile
from scipy.signal import stft
import catalog as C

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', '..', 'audio-draft'))
MUS, SFXD, SEAM = os.path.join(OUT, 'music'), os.path.join(OUT, 'sfx'), os.path.join(OUT, 'music', 'seam')
META = os.path.join(OUT, 'music', 'meta')          # по одному json на файл; из них собирается манифест
RAW = '/tmp/audio-raw'
API = 'https://api.elevenlabs.io/v1'
H = {'xi-api-key': 'placeholder'}
SR = 44100
LOCK = threading.Lock()

def log_spend(kind, ident, seconds):
    with LOCK:
        with open(os.path.join(MUS, 'spend-log.jsonl'), 'a') as f:
            f.write(json.dumps(dict(t=time.strftime('%Y-%m-%d %H:%M:%S'), kind=kind, id=ident, sec=seconds)) + '\n')

def api_music(prompt, ms, dst):
    if os.path.exists(dst): return prompt
    for attempt in range(5):
        r = requests.post(API + '/music', params={'output_format': 'mp3_44100_192'}, headers=H, timeout=600,
                          json={'prompt': prompt, 'music_length_ms': int(ms), 'model_id': 'music_v1', 'force_instrumental': True})
        if r.status_code == 200:
            open(dst, 'wb').write(r.content); log_spend('music', os.path.basename(dst), ms / 1000.0); return prompt
        txt = r.text[:600]
        print('  music', r.status_code, txt, flush=True)
        if r.status_code == 400:
            try:
                sug = r.json()['detail'].get('data', {}).get('prompt_suggestion')
            except Exception: sug = None
            if sug: prompt = sug; continue
            raise RuntimeError('music refused: ' + txt)
        time.sleep(15 * (attempt + 1))
    raise RuntimeError('music failed: ' + dst)

def api_sfx(prompt, sec, dst):
    if os.path.exists(dst): return
    for attempt in range(5):
        r = requests.post(API + '/sound-generation', params={'output_format': 'mp3_44100_192'}, headers=H, timeout=300,
                          json={'text': prompt, 'duration_seconds': sec, 'prompt_influence': 0.45, 'model_id': 'eleven_text_to_sound_v2'})
        if r.status_code == 200:
            open(dst, 'wb').write(r.content); log_spend('sfx', os.path.basename(dst), sec); return
        print('  sfx', r.status_code, r.text[:400], flush=True)
        if r.status_code in (400, 422): raise RuntimeError('sfx refused: ' + r.text[:300])
        time.sleep(10 * (attempt + 1))
    raise RuntimeError('sfx failed: ' + dst)

def decode(path, ch=2):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).astype(np.float64)

def loud(path):
    """(интегральная громкость LUFS, истинный пик dBTP) по ffmpeg ebur128."""
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    tail = e[e.rfind('Summary:'):]
    i = re.search(r'I:\s+(-?[\d.]+|-inf) LUFS', tail); p = re.search(r'Peak:\s+(-?[\d.]+|-inf) dBFS', tail)
    f = lambda m: float(m.group(1)) if m and m.group(1) != '-inf' else None
    return f(i), f(p)

def encode(x, dst, target, mono=False, ceiling=-1.0):
    """Линейное усиление до target LUFS (не выше потолка по пику), mp3."""
    tmp = dst + '.tmp.wav'
    wavfile.write(tmp, SR, np.clip(x, -1, 1).astype(np.float32))
    I, P = loud(tmp)
    if P is None: P = 20 * np.log10(max(np.abs(x).max(), 1e-9))
    if I is None or len(x) < SR * 0.45: gain = (-3.0 - P)          # совсем короткий звук: по пику
    else: gain = min(target - I, ceiling - P)
    def enc(g):
        args = ['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'volume=%.2fdB' % g, '-ar', str(SR)]
        args += ['-ac', '1', '-b:a', '96k'] if mono else ['-ac', '2', '-b:a', '128k']
        subprocess.run(args + ['-codec:a', 'libmp3lame', dst], check=True)
    enc(gain)
    I2, P2 = loud(dst)                                                # поправка после сжатия в mp3
    if I is not None and I2 is not None and len(x) >= SR * 0.45 and abs(I2 - target) > 0.25 and gain == target - I:
        gain += target - I2; enc(gain); I2, P2 = loud(dst)
    if P2 is not None and P2 > ceiling + 0.3:                         # mp3 поднял пик выше потолка
        gain -= P2 - ceiling; enc(gain)
    os.remove(tmp)
    return gain

def checks(path, ch=2):
    """Проверки готового mp3 приборами."""
    x = decode(path, ch); m = x.mean(axis=1); n = len(m)
    I, P = loud(path)
    fr = 2048; k = n // fr
    rms = np.sqrt((m[:k * fr].reshape(k, fr) ** 2).mean(axis=1) + 1e-12) if k else np.array([0.0])
    silent = float((20 * np.log10(rms + 1e-9) < -55).mean())
    spec = np.abs(np.fft.rfft(m * np.hanning(n))) ** 2 if n < SR * 8 else None
    if spec is None:
        f, t, Z = stft(m, SR, nperseg=4096); psd = (np.abs(Z) ** 2).mean(axis=1); freqs = f
    else:
        psd = spec; freqs = np.fft.rfftfreq(n, 1 / SR)
    tot = psd.sum() + 1e-20
    d = dict(sec=round(n / SR, 2), lufs=I, peak_db=P, silent_share=round(silent, 3),
             centroid_hz=int((psd * freqs).sum() / tot), low_share=round(float(psd[freqs < 100].sum() / tot), 3),
             high_share=round(float(psd[freqs > 8000].sum() / tot), 4), clipped=int((np.abs(x) >= 0.999).sum()))
    return d, x

def trim(x, db=-50, pad=0.01):
    m = np.abs(x).max(axis=1); thr = 10 ** (db / 20) * max(m.max(), 1e-9)
    idx = np.where(m > thr)[0]
    if not len(idx): return x
    a = max(idx[0] - int(pad * SR), 0); b = min(idx[-1] + int(pad * SR), len(x))
    return x[a:b]

def trim_rms(x, db=-40, win=0.01, pad=0.012):
    """Обрезка тишины по громкости кадров 10 мс (одиночный тихий щелчок в хвосте не считается звуком)."""
    w = int(win * SR); m = x.mean(axis=1); k = len(m) // w
    if k < 3: return x
    r = np.sqrt((m[:k * w].reshape(k, w) ** 2).mean(axis=1)); thr = r.max() * 10 ** (db / 20)
    idx = np.where(r > thr)[0]
    a = max(idx[0] * w - int(pad * SR), 0); b = min((idx[-1] + 1) * w + int(pad * SR), len(x))
    return x[a:b]

def fade(x, fin=0.0, fout=0.0):
    x = x.copy(); a = int(fin * SR); b = int(fout * SR)
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None] ** 1.5
    return x

def feats(m, hop=512):
    f, t, Z = stft(m, SR, nperseg=2048, noverlap=2048 - hop, boundary=None)
    S = np.abs(Z)
    edges = np.unique(np.round(np.geomspace(2, S.shape[0] - 1, 49)).astype(int))
    B = np.stack([S[edges[i]:edges[i + 1]].sum(axis=0) for i in range(len(edges) - 1)])
    L = np.log1p(30 * B)
    on = np.maximum(np.diff(L, axis=1, prepend=L[:, :1]), 0).sum(axis=0)
    return L, on, hop

def tempo(on, fps, bpm):
    """Точный период доли (в кадрах) рядом с заявленным темпом: гребёнка по автокорреляции огибающей атак."""
    o = on - on.mean(); n = len(o)
    ac = np.correlate(o, o, 'full')[n - 1:]; ac = ac / (ac[0] + 1e-9)
    p0 = 60.0 / bpm * fps; best = (-9, p0)
    for p in np.arange(p0 * 0.9, p0 * 1.1, p0 * 0.0004):
        ks = np.arange(1, int(min(n * 0.6, 20 * fps) / p)); lags = ks * p
        v = np.interp(lags, np.arange(n), ac).mean()
        if v > best[0]: best = (float(v), float(p))
    return best[1], best[0]

def find_loop(x, bpm=None, slow=False, lmin=22.0, lmax=38.0, smin=2.5, tail=1.5):
    """Ищет в треке две самые похожие точки на расстоянии lmin..lmax секунд, по возможности на целое число тактов."""
    m = x.mean(axis=1); L, on, hop = feats(m)
    F = L - L.mean(axis=0, keepdims=True); F /= (np.linalg.norm(F, axis=0, keepdims=True) + 1e-9)
    n = F.shape[1]; fps = SR / hop; w = int(0.6 * fps)
    onn = on / (np.percentile(on, 98) + 1e-9)
    per, strength = tempo(on, fps, bpm) if bpm else (None, 0)
    bar = per * 4 if per and strength > 0.08 and not slow else None
    best = (-9, 0, 0, 0)
    s0 = int(smin * fps)
    for lag in range(int(lmin * fps), int(lmax * fps)):
        s1 = n - lag - int(tail * fps)
        if s1 <= s0 + 1: break
        bonus = 0.03 * (lag / fps - lmin) / (lmax - lmin)                   # чуть лучше длинная петля
        if bar:
            k = lag / bar; off = abs(k - round(k)) * bar
            if off > 1.5: continue                                           # только целые такты
            if round(k) % 4 == 0: bonus += 0.03
            elif round(k) % 2 == 0: bonus += 0.015
        d = (F[:, :n - lag] * F[:, lag:]).sum(axis=0)
        cs = np.concatenate([[0], np.cumsum(d)])
        idx = np.arange(s0, s1)
        sm = (cs[np.minimum(idx + w, n - lag)] - cs[idx - w]) / (2 * w)      # средняя похожесть вокруг точки
        score = sm + 0.03 * np.minimum(onn[idx], 1.0) + bonus
        j = int(np.argmax(score))
        if score[j] > best[0]: best = (float(score[j]), int(idx[j]), lag, float(sm[j]))
    _, sf, lag, sim = best
    s = sf * hop; Ls = lag * hop
    seg = int(0.25 * SR); a = m[s - seg:s + seg]
    bestc, bestd = -9, 0
    for dlt in range(-hop, hop + 1, 4):                                       # точная подгонка длины по форме волны
        b = m[s + Ls + dlt - seg:s + Ls + dlt + seg]
        if len(b) != len(a): continue
        c = float((a * b).sum() / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))
        if c > bestc: bestc, bestd = c, dlt
    Ls += bestd
    beat = per * hop / SR if per else None
    info = dict(similarity=round(sim, 3), wave_corr=round(bestc, 3))
    if beat:
        nb = Ls / SR / beat
        info.update(bpm_found=round(60 / beat, 2), tempo_strength=round(strength, 3), beats=round(nb, 2), bars=round(nb / 4, 2), beat_off=round(abs(nb - round(nb)), 3))
    return s, Ls, info

def make_loop(x, slow, bpm=None):
    s, Ls, info = find_loop(x, bpm, slow)
    xf = int((1.2 if slow else (0.45 if info['similarity'] < 0.92 else 0.12)) * SR); xf = min(xf, s)
    body = x[s:s + Ls].copy()
    pre = x[s - xf:s]                          # то, что звучало перед началом петли
    t = np.linspace(0, 1, xf)[:, None]
    if info['wave_corr'] > 0.5: fi, fo = t, 1 - t          # похожий материал: линейный переход
    else: fi, fo = np.sin(t * np.pi / 2), np.cos(t * np.pi / 2)
    body[-xf:] = body[-xf:] * fo + pre * fi
    rr = lambda a: 20 * np.log10(np.sqrt((a ** 2).mean()) + 1e-9)
    info['blend_level_db'] = round(float(rr(x[max(s - SR, 0):s]) - rr(x[s + Ls - SR:s + Ls])), 1)
    info.update(loop_start_sec=round(float(s) / SR, 3), loop_sec=round(Ls / SR, 3), crossfade_ms=int(xf * 1000 / SR))
    return body, info

def seam_check(x, info, slow):
    """Стык конец→начало у готового mp3: щелчок (скачок отсчёта против обычных), совпала ли длина, целое ли число долей, похожи ли склеенные куски."""
    m = x.mean(axis=1)
    jump = abs(m[0] - m[-1]); typ = np.percentile(np.abs(np.diff(m)), 99.9) + 1e-9
    pad = len(m) / SR - info['loop_sec']
    d = dict(click_ratio=round(float(jump / typ), 2), mp3_extra_ms=round(pad * 1000, 1))
    ok = jump < 3 * typ and abs(info['blend_level_db']) < 3 and abs(pad) < 0.005 and info['similarity'] >= 0.9
    if not slow and 'beat_off' in info: ok = ok and info['beat_off'] < 0.1
    d['ok'] = bool(ok)
    return d

def save_meta(fid, d):
    os.makedirs(META, exist_ok=True)
    json.dump(d, open(os.path.join(META, fid + '.json'), 'w'), ensure_ascii=False, indent=1)

def onsets(m):
    L, on, hop = feats(m); thr = np.percentile(on, 90)
    return [i * hop for i in range(1, len(on) - 1) if on[i] > thr and on[i] >= on[i - 1] and on[i] >= on[i + 1]]

def do_theme(t):
    dst = os.path.join(MUS, t['id'] + '.mp3')
    if os.path.exists(dst): return
    raw = os.path.join(RAW, t['id'] + '.mp3'); used = api_music(t['prompt'], t['sec'] * 1000, raw)
    x = fade(trim(decode(raw)), 0.005, 0.25)
    encode(x, dst, -18.0); ck, _ = checks(dst)
    save_meta(t['id'], dict(id=t['id'], file='music/' + t['id'] + '.mp3', group='theme', group_name='Главная тема', kind='theme', variant=t['var'], name=t['name'], use=t['use'], prompt=used, source='ElevenLabs Music (music_v1)', check=ck))
    m = x.mean(axis=1); ons = onsets(m)
    # отбивка 1: начало темы; отбивка 2: финальная фраза
    a = x[:int(2.8 * SR)]
    cand = [o for o in ons if len(m) - 4.6 * SR < o < len(m) - 2.4 * SR]
    b0 = cand[0] if cand else len(m) - int(3.2 * SR)
    tailseg = trim(x[max(b0 - 220, 0):], db=-30)[:int(3.2 * SR)]
    for n, seg, fo in (('sting1', a, 0.6), ('sting2', tailseg, 0.35)):
        sid = t['id'] + '_' + n; sd = os.path.join(MUS, sid + '.mp3')
        encode(fade(seg, 0.004, fo), sd, -16.0); ck, _ = checks(sd)
        save_meta(sid, dict(id=sid, file='music/' + sid + '.mp3', group='theme', group_name='Главная тема', kind='logo', variant=t['var'], name=t['name'] + (', звуковой логотип из начала' if n == 'sting1' else ', звуковой логотип из финала'),
                            use='Звуковой логотип 2–3 с: вырезан из той же темы', prompt='(вырезано из ' + t['id'] + ')', source='вырезка', check=ck))
    print('theme', t['id'], flush=True)

def do_loop(item, vi, tries=1):
    key, name, use, slow, prompts = item
    fid = 'loop_%s_v%d' % (key, vi + 1); dst = os.path.join(MUS, fid + '.mp3'); mp = os.path.join(META, fid + '.json')
    old = json.load(open(mp)) if os.path.exists(mp) and os.path.exists(dst) else None
    if old and (tries <= 1 or old['loop']['seam']['ok']) and 'blend_level_db' in old['loop']: return
    prompt = prompts[vi] + C.LOOP + C.NOVOC
    bpm = int(re.search(r'(\d+) BPM', prompt).group(1))
    best = None
    for n in range(1, tries + 1):
        raw = os.path.join(RAW, fid + ('' if n == 1 else '_r%d' % n) + '.mp3')
        used = api_music(prompt, 46000 if n == 1 else 60000, raw)
        x = decode(raw)
        body, info = make_loop(x, slow, bpm); info['take'] = n
        q = lambda i: i['similarity'] - 0.03 * max(0.0, abs(i['blend_level_db']) - 2.0)
        if best is None or q(info) > q(best[1]): best = (body, info, used)
        if info['similarity'] >= 0.93 and abs(info['blend_level_db']) < 3: break
    body, info, used = best
    for f in (dst, os.path.join(SEAM, fid + '_seam.mp3')):
        if os.path.exists(f): os.remove(f)
    encode(body, dst, -18.0); ck, y = checks(dst); info['seam'] = seam_check(y, info, slow)
    sp = np.concatenate([y[-4 * SR:], y[:4 * SR]])
    encode(sp, os.path.join(SEAM, fid + '_seam.mp3'), -18.0)
    save_meta(fid, dict(id=fid, file='music/' + fid + '.mp3', seam_file='music/seam/' + fid + '_seam.mp3', group='loop_' + key, group_name=name, kind='loop', variant=vi + 1, name=name, use=use, prompt=used, source='ElevenLabs Music (music_v1)', loop=info, check=ck))
    print('loop', fid, info, flush=True)

def do_plain(prefix, item, vi, target=-18.0):
    key, name, use, sec, prompts = item
    fid = '%s_%s_v%d' % (prefix, key, vi + 1); dst = os.path.join(MUS, fid + '.mp3')
    if os.path.exists(dst): return
    raw = os.path.join(RAW, fid + '.mp3'); used = api_music(prompts[vi] + C.NOVOC, sec * 1000, raw)
    x = trim(decode(raw))
    x = fade(x, 0.004, 1.5 if prefix == 'bed' else 0.15)
    encode(x, dst, target); ck, _ = checks(dst)
    save_meta(fid, dict(id=fid, file='music/' + fid + '.mp3', group=prefix + '_' + key, group_name=name, kind=prefix, variant=vi + 1, name=name, use=use, prompt=used, source='ElevenLabs Music (music_v1)', check=ck))
    print(prefix, fid, flush=True)

def do_sfx(item, vi):
    key, name, use, variants = item
    prompt, sec = variants[vi]
    fid = 'sfx_%s_v%d' % (key, vi + 1); dst = os.path.join(SFXD, fid + '.mp3')
    if os.path.exists(dst): return
    raw = os.path.join(RAW, fid + '.mp3'); api_sfx(prompt, sec, raw)
    x = trim_rms(trim(decode(raw, 1), db=-42, pad=0.008))
    x = fade(x, 0.003, min(0.06, len(x) / SR / 4))
    encode(x, dst, -14.0, mono=True); ck, _ = checks(dst, 1)
    save_meta(fid, dict(id=fid, file='sfx/' + fid + '.mp3', group='sfx_' + key, group_name=name, kind='sfx', variant=vi + 1, name=name, use=use, prompt=prompt, source='ElevenLabs Sound Effects (eleven_text_to_sound_v2)', check=ck))
    print('sfx', fid, ck['sec'], flush=True)

def manifest():
    items = [json.load(open(os.path.join(META, f))) for f in sorted(os.listdir(META)) if f.endswith('.json')]
    order = {'theme': 0, 'logo': 0, 'loop': 1, 'sting': 2, 'bed': 3, 'sfx': 4, 'chip': 5}
    items = [i for i in items if os.path.exists(os.path.join(OUT, i['file']))]
    gord = ['theme'] + ['loop_' + x[0] for x in C.LOOPS] + ['sting_' + x[0] for x in C.STINGS] + ['bed_' + x[0] for x in C.BEDS] + ['sfx_' + x[0] for x in C.SFX]
    items.sort(key=lambda i: (order.get(i['kind'], 9), gord.index(i['group']) if i['group'] in gord else 99, i['id']))
    for i in items: i['length_sec'] = i['check']['sec']
    man = dict(title='Сезон: пробы музыки и звуков', made='2026-12-17', note='Громкость: музыка −18 LUFS, звуки около −14 LUFS (совсем короткие по пику −3 дБ). Проверено приборами, на слух выбирает владелец.', count=len(items), items=items)
    json.dump(man, open(os.path.join(MUS, 'manifest.json'), 'w'), ensure_ascii=False, indent=1)
    open(os.path.join(MUS, 'manifest.js'), 'w').write('window.MANIFEST = ' + json.dumps(man, ensure_ascii=False) + ';\n')
    print('manifest', len(items))

def run(jobs, workers=3):
    errs = []
    def wrap(j):
        try: j[0](*j[1:])
        except Exception as e:
            errs.append((str(j[1:])[:80], str(e)[:300])); print('ERR', str(j[1:])[:80], e, flush=True)
    with ThreadPoolExecutor(workers) as ex: list(ex.map(wrap, jobs))
    with open(os.path.join(MUS, 'errors.log'), 'a') as f:
        for e in errs: f.write(time.strftime('%H:%M:%S ') + json.dumps(e, ensure_ascii=False) + '\n')

if __name__ == '__main__':
    a = sys.argv[1:]; what = a[0]
    only = a[a.index('--only') + 1].split(',') if '--only' in a else None
    if '--raw' in a: RAW = a[a.index('--raw') + 1]
    for d in (MUS, SFXD, SEAM, META, RAW): os.makedirs(d, exist_ok=True)
    ok = lambda k: only is None or k in only
    if what == 'themes': run([(do_theme, t) for t in C.THEMES if ok(t['id'])])
    elif what == 'loops': run([(do_loop, it, v, 3 if '--retry' in a else 1) for it in C.LOOPS if ok(it[0]) for v in range(len(it[4]))], 2)
    elif what == 'stings': run([(do_plain, 'sting', it, v, -16.0) for it in C.STINGS if ok(it[0]) for v in range(len(it[4]))])
    elif what == 'beds': run([(do_plain, 'bed', it, v, -18.0) for it in C.BEDS if ok(it[0]) for v in range(len(it[4]))])
    elif what == 'sfx': run([(do_sfx, it, v) for it in C.SFX if ok(it[0]) for v in range(len(it[3]))], 4)
    manifest()
