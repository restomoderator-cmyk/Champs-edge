"""Озвучка игры «Сезон»: запись реплик (ElevenLabs eleven_v3), нарезка, проверка и выравнивание громкости.

Запуск (из любой папки):
  python3 season-app/tools/audio/ozvuchka.py run [--who ded|maloy] [--prio 1,2] [--limit N] [--threads 3]
  python3 season-app/tools/audio/ozvuchka.py stat

Как работает:
- Строки берутся из season-app/audio-draft/manifest.json (его собирает manifest_build.py по коду игры).
- Короткие реплики одной сцены и одного героя записываются одним запросом (так голос ровнее), потом режутся
  по меткам слов из распознавания, только в тишине между репликами, с плавными краями 30 мс.
- Каждая готовая реплика: распознавание (все слова на месте), высота голоса против эталона, громкость
  -16 LUFS, пик не выше -1,5 dBTP, mp3 моно 64 кбит/с 44,1 кГц. Темп и паузы внутри реплики не трогаются.
- Не прошла проверку: перезапись, всего до трёх попыток. Что не вышло, помечается в манифесте.
- Ключ ElevenLabs подставляет сетевой прокси (заголовок xi-api-key: placeholder). Ключ не искать и не писать.
"""
import os, re, sys, json, time, uuid, wave, difflib, hashlib, argparse, subprocess, threading, urllib.request, urllib.error
import numpy as np
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import vysota

ROOT = os.path.normpath(os.path.join(HERE, '..', '..', 'audio-draft'))
MAN = os.path.join(ROOT, 'manifest.json')
RAW = os.path.join(ROOT, 'raw')
API = 'https://api.elevenlabs.io/v1'
VOICES = {'ded': '6qsoFrRpZ35qnJOdDpOD', 'maloy': 'g1G73EpCIdK4HUyDiLYF'}
MODEL = 'eleven_v3'
SR = 44100
LUFS = -16.0
PEAK_DB = -2.0            # до кодирования; после mp3 выходит не выше -1,5 dBTP
BUDGET = 250000           # потолок кредитов на ночь (решение владельца)
# эталон высоты (медиана, Гц, счёт vysota.f0_simple). Дед: утверждённые «Трюк Ошибка RU v5 одна запись» 116,8 и проба стиля 115,9
REF = {'ded': 116.5, 'maloy': 105.0}   # Малой: три эталонные записи дали 103, 107 и 120 Гц, см. audio-draft/etalon
BAND = {'ded': (0.88, 1.14), 'maloy': (0.87, 1.20)}       # допуск медианы реплики к эталону
BAND_SHOUT = (0.95, 1.70)                                  # крики со скамейки выше по тону, это нормально
LOCK = threading.Lock()


def _req(url, data, headers, timeout=240):
    headers = dict(headers)
    headers['xi-api-key'] = 'placeholder'
    last = None
    for k in range(4):
        try:
            r = urllib.request.Request(url, data=data, headers=headers, method='POST')
            with urllib.request.urlopen(r, timeout=timeout) as resp:
                return resp.read()
        except urllib.error.HTTPError as e:
            last = '%s %s' % (e.code, e.read()[:300].decode('utf-8', 'replace'))
            if e.code in (400, 401, 403, 422):
                break
        except Exception as e:  # сеть
            last = repr(e)
        time.sleep(4 + 6 * k)
    raise RuntimeError('ElevenLabs: ' + str(last))


def tts_pcm(text, voice, out_wav, lang='ru'):
    body = json.dumps({'text': text, 'model_id': MODEL, 'language_code': lang}).encode()
    pcm = _req('%s/text-to-speech/%s?output_format=pcm_44100' % (API, voice), body, {'Content-Type': 'application/json'})
    w = wave.open(out_wav, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm); w.close()


def stt(path, lang='ru'):
    b = uuid.uuid4().hex
    parts = []
    for k, v in (('model_id', 'scribe_v2'), ('language_code', lang), ('timestamps_granularity', 'word'), ('tag_audio_events', 'false')):
        parts.append(('--%s\r\nContent-Disposition: form-data; name="%s"\r\n\r\n%s\r\n' % (b, k, v)).encode())
    data = open(path, 'rb').read()
    parts.append(('--%s\r\nContent-Disposition: form-data; name="file"; filename="a.mp3"\r\nContent-Type: application/octet-stream\r\n\r\n' % b).encode() + data + b'\r\n')
    parts.append(('--%s--\r\n' % b).encode())
    j = json.loads(_req(API + '/speech-to-text', b''.join(parts), {'Content-Type': 'multipart/form-data; boundary=' + b}))
    return [{'w': w['text'], 'start': w['start'], 'end': w['end']} for w in j.get('words', []) if w.get('type') == 'word']


def ff(*a):
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + list(a), check=True)


def read_wav(p):
    w = wave.open(p); a = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float64) / 32768.0; w.close(); return a


def write_wav(p, a):
    w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(a, -1, 1) * 32767).astype('<i2').tobytes()); w.close()


# ---------- слова ----------
NUM = {'0': 'ноль'}


def norm(w):
    return re.sub(r'[^\w]', '', w.lower().replace('ё', 'е'), flags=re.U).replace('_', '')


def words_of(text):
    """Слова текста для сверки: без пометок [в скобках], знаков и тире."""
    t = re.sub(r'\[[^\]]*\]', ' ', text)
    return [n for n in (norm(x) for x in re.split(r'[\s\-–:/]+', t)) if n]


def _loose(a, b):
    """Одинаково ли звучит: оглушение на конце, слитное написание, цифры словами распознавание пишет по-своему."""
    if a == b:
        return True
    tr = str.maketrans('бвгдзжо', 'пфктсша')
    sq = lambda w: re.sub(r'(.)\1+', r'\1', w.translate(tr))          # оглушение, безударное «о», сдвоенные буквы: «об борт» = «аборт»
    if sq(a) == sq(b):
        return True
    V = 'аеиоуыэюяй'
    if len(a) == len(b) and len(a) >= 4 and a[:-2] == b[:-2] and all(c in V for c in a[-2:] + b[-2:]):
        return True                                         # безударное окончание на слух одно: «новое» и «новая"
    if any(c.isdigit() for c in a + b):
        return True
    # распознавание иногда пишет окончание иначе; начало слова должно совпасть
    return a[:4] == b[:4] and difflib.SequenceMatcher(None, a, b).ratio() >= 0.84 and abs(len(a) - len(b)) <= 1 and len(a) >= 6


def align(expect, rec):
    """expect: список слов (норм.), rec: распознанные слова с метками. Возвращает для каждого слова expect индекс в rec или None,
    и список расхождений (текстом)."""
    got = [norm(r['w']) for r in rec]
    keep = [i for i, g in enumerate(got) if g]
    got = [got[i] for i in keep]
    sm = difflib.SequenceMatcher(None, expect, got, autojunk=False)
    m = [None] * len(expect)
    diffs = []
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == 'equal':
            for k in range(i2 - i1):
                m[i1 + k] = keep[j1 + k]
        elif op == 'replace':
            ea, gb = expect[i1:i2], got[j1:j2]
            if len(ea) == len(gb) and all(_loose(x, y) for x, y in zip(ea, gb)):
                for k in range(i2 - i1):
                    m[i1 + k] = keep[j1 + k]
            elif _loose(''.join(ea), ''.join(gb)):
                for k in range(i2 - i1):
                    m[i1 + k] = keep[min(j2 - 1, j1 + k)]
            else:
                diffs.append((i1, i2, 'в тексте «%s», в записи «%s»' % (' '.join(ea), ' '.join(gb))))
                for k in range(min(i2 - i1, j2 - j1)):      # метки всё равно нужны для нарезки
                    m[i1 + k] = keep[j1 + k]
        elif op == 'delete':
            diffs.append((i1, i2, 'пропущено «%s»' % ' '.join(expect[i1:i2])))
        elif op == 'insert':
            diffs.append((i1, i1, 'лишнее «%s»' % ' '.join(got[j1:j2])))
    return m, diffs


# ---------- звук ----------
def _kfilter(x):
    """K-взвешивание по BS.1770 для 44,1 кГц."""
    from scipy.signal import lfilter
    fs = SR
    f0, G, Q = 1681.974450955533, 3.999843853973347, 0.7071752369554196
    K = np.tan(np.pi * f0 / fs); Vh = 10 ** (G / 20); Vb = Vh ** 0.4996667741545416
    a0 = 1 + K / Q + K * K
    b = [(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0]
    a = [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]
    y = lfilter(b, a, x)
    f0, Q = 38.13547087602444, 0.5003270373238773
    K = np.tan(np.pi * f0 / fs)
    a0 = 1 + K / Q + K * K
    return lfilter([1, -2, 1], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0], y)


def lufs(x):
    y = _kfilter(x)
    n, h = int(0.4 * SR), int(0.1 * SR)
    if len(y) < n:
        ms = float(np.mean(y * y)) or 1e-12
        return -0.691 + 10 * np.log10(ms)
    bl = np.array([np.mean(y[i:i + n] ** 2) for i in range(0, len(y) - n + 1, h)])
    l = -0.691 + 10 * np.log10(bl + 1e-12)
    bl = bl[l > -70]
    if not len(bl):
        return -70.0
    rel = -0.691 + 10 * np.log10(bl.mean()) - 10
    bl2 = bl[(-0.691 + 10 * np.log10(bl)) > rel]
    return float(-0.691 + 10 * np.log10((bl2 if len(bl2) else bl).mean()))


def true_peak_db(x):
    from scipy.signal import resample_poly
    if not len(x):
        return -99.0
    return float(20 * np.log10(max(1e-9, np.abs(resample_poly(x, 4, 1)).max())))


def rms_env(x, hop):
    n = len(x) // hop
    return np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(axis=1) + 1e-12)


def trim_edges(x, lead=0.03, tail=0.09, db=-42.0):
    """Срезать только тишину по краям (ниже db от пика), оставить короткий запас; края с плавным переходом 30 мс."""
    hop = int(0.005 * SR)
    env = rms_env(x, hop)
    if not len(env):
        return x
    thr = env.max() * 10 ** (db / 20)
    idx = np.where(env > thr)[0]
    if not len(idx):
        return x
    a = max(0, int(idx[0] * hop - lead * SR)); b = min(len(x), int((idx[-1] + 1) * hop + tail * SR))
    y = x[a:b].copy()
    f = int(0.03 * SR)
    if len(y) > 2 * f:
        fi = min(f, int(lead * SR) or 1)
        y[:fi] *= np.linspace(0, 1, fi); y[-f:] *= np.linspace(1, 0, f)
    return y


def quiet_cut(x, t0, t1):
    """Точка разреза между репликами: самое тихое место в промежутке [t0, t1]. Возвращает (время, уровень дБ к пику)."""
    hop = int(0.005 * SR)
    a, b = int(t0 * SR), int(t1 * SR)
    seg = x[a:b]
    if len(seg) < 4 * hop:
        return (t0 + t1) / 2, 0.0
    env = rms_env(seg, hop)
    k = np.convolve(env, np.ones(5) / 5, mode='same')
    i = int(np.argmin(k))
    pk = np.abs(x).max() or 1.0
    return t0 + (i + 0.5) * hop / SR, float(20 * np.log10(k[i] / pk + 1e-9))


def level(x):
    """Громкость -16 LUFS; если пик выходит за предел, мягкий ограничитель (tanh на верхушках), потом запас по пику."""
    l = lufs(x)
    g = 10 ** ((LUFS - l) / 20) if l > -60 else 1.0
    y = x * g
    lim = 10 ** (PEAK_DB / 20)
    pk = np.abs(y).max()
    if pk > lim:
        knee = lim * 0.7                                   # до колена звук не меняется
        over = np.abs(y) > knee
        y2 = y.copy()
        y2[over] = np.sign(y[over]) * (knee + (lim - knee) * np.tanh((np.abs(y[over]) - knee) / (lim - knee)))
        y = y2
    tp = true_peak_db(y)
    if tp > PEAK_DB:
        y = y * 10 ** ((PEAK_DB - tp) / 20)
    return y, round(lufs(y), 1), round(true_peak_db(y), 1)


def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype='<i2').astype(np.float64) / 32768.0


def final_mp3(y, tmpw, mp3):
    """Готовый файл: по 15 мс тишины с краёв (кодек не щёлкает), mp3, проверка пика уже по готовому mp3.
    Кодек на 64 кбит/с поднимает пики: если вышло выше -1,5 dBTP, убавить и закодировать снова."""
    pad = np.zeros(int(0.015 * SR))
    g = 1.0
    for _ in range(4):
        write_wav(tmpw, np.concatenate([pad, y * g, pad]))
        to_mp3(tmpw, mp3)
        z = decode(mp3)
        tp = true_peak_db(z)
        if tp <= -1.55:
            break
        g *= 10 ** ((-1.9 - tp) / 20)
    return round(lufs(z), 1), round(tp, 1)


def to_mp3(wav, mp3, br='64k'):
    ff('-i', wav, '-ac', '1', '-ar', str(SR), '-c:a', 'libmp3lame', '-b:a', br, '-write_xing', '1', '-id3v2_version', '0', mp3)


# ---------- манифест ----------
def load_man():
    return json.load(open(MAN, encoding='utf-8'))


def save_man(m):
    with LOCK:
        tmp = MAN + '.tmp'
        json.dump(m, open(tmp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        os.replace(tmp, MAN)


def spent(m):
    return m['meta'].get('credits', 0)


def say_text(l):
    return ('[%s] ' % l['tag'] if l.get('tag') else '') + l['say']


def band_of(l):
    ref = REF[l['who']]
    if not ref:
        return None
    lo, hi = BAND_SHOUT if l.get('shout') else BAND[l['who']]
    return ref * lo, ref * hi


def check_final(l, mp3):
    """Проверка готового файла: распознавание и высота. Возвращает (ok, заметки, мерки)."""
    notes = []
    rec = stt(mp3)
    exp = words_of(l['say'])
    m, diffs = align(exp, rec)
    heard = ' '.join(r['w'] for r in rec)
    if diffs or any(v is None for v in m):
        notes.append('слова: ' + ('; '.join(d[2] for d in diffs) or 'не все слова распознаны'))
    v = vysota.measure(mp3)
    b = band_of(l)
    if b and v['n'] >= 6 and not (b[0] <= v['f0'] <= b[1]):
        notes.append('высота %.0f Гц вне допуска %.0f-%.0f' % (v['f0'], b[0], b[1]))
    return not notes, notes, v, heard


def record_group(man, lines, attempt, work):
    """Одна запись на группу реплик. Возвращает список строк, которые не прошли."""
    who = lines[0]['who']
    text = '\n\n'.join(say_text(l) for l in lines)
    gid = lines[0]['id'] + ('+%d' % (len(lines) - 1) if len(lines) > 1 else '')
    stamp = '%s_a%d_%s' % (lines[0]['id'], attempt, hashlib.sha1(text.encode()).hexdigest()[:6])
    wav = os.path.join(work, stamp + '.wav')
    with LOCK:
        if spent(man) + len(text) > BUDGET:
            raise SystemExit('потолок кредитов')
        man['meta']['credits'] = spent(man) + len(text)
        man['meta']['requests'] = man['meta'].get('requests', 0) + 1
    tts_pcm(text, VOICES[who], wav)
    rawdir = os.path.join(RAW, who); os.makedirs(rawdir, exist_ok=True)
    raw_mp3 = os.path.join(rawdir, stamp + '.mp3')
    to_mp3(wav, raw_mp3)
    x = read_wav(wav)
    rec = stt(raw_mp3)
    exp, owner = [], []
    for i, l in enumerate(lines):
        ws = words_of(l['say'])
        exp += ws; owner += [i] * len(ws)
    m, diffs = align(exp, rec)
    bad = {}                                               # только беды нарезки; слова проверяются по готовому файлу
    # границы реплик по словам
    spans = []
    for i, l in enumerate(lines):
        idx = [m[k] for k in range(len(exp)) if owner[k] == i and m[k] is not None]
        spans.append((rec[min(idx)]['start'], rec[max(idx)]['end']) if idx else None)
    dur = len(x) / SR
    cuts = [0.0]
    for i in range(len(lines) - 1):
        a, b = spans[i], spans[i + 1]
        if a is None or b is None:
            cuts.append(None); continue
        gap = b[0] - a[1]
        t, db = quiet_cut(x, a[1], b[0]) if gap > 0.04 else ((a[1] + b[0]) / 2, 0.0)
        if gap < 0.15 or db > -32:
            bad.setdefault(i, []).append('нет чистой тишины до следующей реплики (%.2f с, %.0f дБ)' % (gap, db))
            bad.setdefault(i + 1, []).append('нет чистой тишины после предыдущей реплики')
        cuts.append(t)
    cuts.append(dur)
    failed = []
    for i, l in enumerate(lines):
        l['attempts'] = l.get('attempts_before', 0) + attempt
        l.setdefault('takes', []).append(os.path.relpath(raw_mp3, ROOT))
        if spans[i] is None or cuts[i] is None or cuts[i + 1] is None:
            l['note'] = 'попытка %d: реплика не найдена в записи' % attempt
            failed.append(l); continue
        piece = trim_edges(x[int(cuts[i] * SR):int(cuts[i + 1] * SR)])
        y, lu, tp = level(piece)
        tmpw = os.path.join(work, l['id'] + '.wav')
        cand = os.path.join(work, l['id'] + '_a%d.mp3' % attempt); lu, tp = final_mp3(y, tmpw, cand)
        ok, notes, v, heard = check_final(l, cand)
        notes = bad.get(i, []) + notes
        ok = ok and not bad.get(i)
        l.setdefault('log', []).append('попытка %d (%s): %s; высота %.0f Гц; услышано: %s' % (attempt, 'одна' if len(lines) == 1 else 'в группе из %d' % len(lines), '; '.join(notes) or 'прошла', v['f0'], heard))
        wbad = sum(1 for q in notes if not q.startswith('высота'))
        dev = abs(v['f0'] / REF[l['who']] - 1) if REF[l['who']] and v['f0'] else 0.0
        score = (0 if ok else 1, wbad, round(dev, 3))      # лучшая попытка: слова на месте, потом ближе к эталону по высоте
        if 'best' not in l or score < tuple(l['best']):
            dst = os.path.join(ROOT, l['file']); os.makedirs(os.path.dirname(dst), exist_ok=True)
            os.replace(cand, dst)
            l['best'] = list(score)
            l.update(f0=v['f0'], f0_n=v['n'], centroid=v['centroid'], dur=v['dur'], lufs=lu, peak=tp, heard=heard, take=os.path.relpath(raw_mp3, ROOT))
            if REF[l['who']]:
                l['f0_dev'] = round((v['f0'] / REF[l['who']] - 1) * 100, 1) if v['f0'] else None
            l['note'] = '; '.join(notes)
        if ok:
            l['status'] = 'ok' if attempt == 1 and len(l['takes']) == 1 else 'перезаписано'
        else:
            l['status'] = 'не вышло'
            failed.append(l)
        for p in (tmpw, cand):
            if os.path.exists(p):
                os.remove(p)
    os.remove(wav)
    print('  %s попытка %d: %d реплик, не прошло %d' % (gid, attempt, len(lines), len(failed)), flush=True)
    return failed


def do_group(man, lines, work):
    try:
        failed = record_group(man, lines, 1, work)
        if failed:
            failed = record_group(man, failed, 2, work)            # не прошедшие ещё раз одной записью
        for l in list(failed):                                     # третья попытка: каждая отдельно
            record_group(man, [l], 3, work)
    except SystemExit:
        raise
    except Exception as e:
        for l in lines:
            if l.get('status') in (None, 'нет'):
                l['note'] = 'ошибка: %s' % str(e)[:200]
        print('  ОШИБКА группы', lines[0]['id'], str(e)[:300], flush=True)
    save_man(man)


def groups_of(lines):
    by = {}
    for l in lines:
        by.setdefault(l['group'], []).append(l)
    return list(by.values())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('cmd', choices=['run', 'stat', 'recheck', 'fixpeaks'])
    ap.add_argument('--retry', action='store_true', help='ещё круг попыток для не вышедших: лучшая прежняя запись остаётся, если новые не лучше')
    ap.add_argument('--who'); ap.add_argument('--prio'); ap.add_argument('--limit', type=int); ap.add_argument('--threads', type=int, default=3)
    ap.add_argument('--ids'); ap.add_argument('--work', default=os.path.join(__import__('tempfile').gettempdir(), 'ozvuchka-work')); ap.add_argument('--redo', action='store_true')
    a = ap.parse_args()
    man = load_man()
    L = man['lines']
    if a.cmd == 'stat':
        from collections import Counter
        c = Counter((l['who'], l.get('status', 'нет')) for l in L)
        for k in sorted(c):
            print(k, c[k])
        print('кредитов:', spent(man), 'запросов:', man['meta'].get('requests', 0))
        return
    if a.cmd == 'fixpeaks':                                # готовые файлы: пик по самому mp3; кто выше -1,5 dBTP, убавить
        os.makedirs(a.work, exist_ok=True); n = 0
        for l in L:
            p = os.path.join(ROOT, l['file'])
            if l.get('status', 'нет') == 'нет' or not os.path.exists(p):
                continue
            z = decode(p); tp = true_peak_db(z)
            if tp > -1.5:
                tmp = os.path.join(a.work, 'fix.mp3')
                l['lufs'], l['peak'] = final_mp3(z, os.path.join(a.work, 'fix.wav'), tmp); os.replace(tmp, p); n += 1
            else:
                l['lufs'], l['peak'] = round(lufs(z), 1), round(tp, 1)
        save_man(man); print('поправлено пиков:', n)
        return
    if a.cmd == 'recheck':                                 # пересчитать статусы по сохранённым меркам (без запросов)
        n = 0
        for l in L:
            if l.get('status', 'нет') == 'нет' or 'heard' not in l:
                continue
            notes = []
            mm, diffs = align(words_of(l['say']), [{'w': w} for w in l['heard'].split()])
            if diffs or any(v is None for v in mm):
                notes.append('слова: ' + ('; '.join(d[2] for d in diffs) or 'не все слова распознаны'))
            b = band_of(l)
            if b and l.get('f0_n', 9) >= 6 and l.get('f0') and not (b[0] <= l['f0'] <= b[1]):
                notes.append('высота %.0f Гц вне допуска %.0f-%.0f' % (l['f0'], b[0], b[1]))
            cut = [q for q in l.get('note', '').split('; ') if q.startswith('нет чистой тишины')]
            notes = cut + notes
            st = 'не вышло' if notes else ('ok' if l.get('attempts', 1) == 1 else 'перезаписано')
            if REF[l['who']] and l.get('f0'):
                l['f0_dev'] = round((l['f0'] / REF[l['who']] - 1) * 100, 1)
            if st != l['status'] or '; '.join(notes) != l.get('note', ''):
                n += 1
            l['status'] = st; l['note'] = '; '.join(notes)
            wbad = sum(1 for q in notes if not q.startswith('высота'))
            l['best'] = [0 if not notes else 1, wbad, round(abs(l.get('f0_dev') or 0) / 100, 3)]
        save_man(man); print('пересчитано, изменилось:', n)
        return
    os.makedirs(a.work, exist_ok=True)
    todo = [l for l in L if l.get('record', True) and (a.redo or l.get('status', 'нет') == 'нет' or (a.retry and l.get('status') == 'не вышло'))]
    if a.who: todo = [l for l in todo if l['who'] == a.who]
    if a.prio: todo = [l for l in todo if str(l['priority']) in a.prio.split(',')]
    if a.ids: todo = [l for l in todo if l['id'] in a.ids.split(',')]
    if a.redo:
        for l in todo:
            for k in ('best', 'status', 'note', 'log', 'takes'): l.pop(k, None)
            l['status'] = 'нет'
    if a.retry:
        for l in todo:
            l['attempts_before'] = l.get('attempts', 0)
    gs = groups_of(todo)
    if a.limit: gs = gs[:a.limit]
    print('групп:', len(gs), 'реплик:', sum(len(g) for g in gs), flush=True)
    with ThreadPoolExecutor(a.threads) as ex:
        list(ex.map(lambda g: do_group(man, g, a.work), gs))
    save_man(man)
    print('готово. кредитов всего:', spent(man))


if __name__ == '__main__':
    main()
