"""Озвучка роликов: ElevenLabs (голос Деда), распознавание слов (scribe_v2), сборка дорожки голоса и файла времени.

Запросы идут на api.elevenlabs.io с заголовком xi-api-key: placeholder. Настоящий ключ подставляет сетевой прокси.
Ключ не спрашивать, не искать и никуда не писать.
"""
import os, re, json, hashlib, subprocess, wave, struct, urllib.request, uuid

API = 'https://api.elevenlabs.io/v1'
DED_VOICE = '6qsoFrRpZ35qnJOdDpOD'
KID_VOICE = 'g1G73EpCIdK4HUyDiLYF'
MODEL = 'eleven_v3'
SR = 48000


def clean(s):
    """Текст без пометок [в скобках] и без разделителей строк субтитров «/»."""
    s = re.sub(r'\[[^\]]*\]', ' ', s).replace(' / ', ' ').replace('/', ' ')
    return re.sub(r'\s+', ' ', s).strip()


def for_tts(s):
    return re.sub(r'\s+', ' ', s.replace(' / ', ' ').replace('/', ' ')).strip()


def words_of(s):
    return clean(s).split()


def _req(url, data, headers):
    headers = dict(headers)
    headers['xi-api-key'] = 'placeholder'
    r = urllib.request.Request(url, data=data, headers=headers, method='POST')
    with urllib.request.urlopen(r, timeout=180) as resp:
        return resp.read()


def tts(text, lang, out, voice=DED_VOICE, model=MODEL, speed=None, settings=None, seed=None):
    """model: eleven_v3 (понимает пометки [в скобках]) или eleven_multilingual_v2 (пометок не понимает, язык сам
    берёт из текста: language_code ей не передаётся). settings: остальные voice_settings (stability, style ...)."""
    req = {'text': text, 'model_id': model}
    if model != 'eleven_multilingual_v2':
        req['language_code'] = lang
    vs = dict(settings or {})
    if speed:                                          # скорость речи самой записи (voice_settings.speed, 0,7-1,2)
        vs['speed'] = speed
    if vs:
        req['voice_settings'] = vs
    if seed is not None:
        req['seed'] = seed
    body = json.dumps(req).encode()
    audio = _req('%s/text-to-speech/%s?output_format=mp3_44100_128' % (API, voice), body,
                 {'Content-Type': 'application/json', 'Accept': 'audio/mpeg'})
    with open(out, 'wb') as f:
        f.write(audio)


def stt(path, lang):
    """Распознать запись (scribe_v2), вернуть слова с метками времени."""
    b = uuid.uuid4().hex
    parts = []
    for k, v in (('model_id', 'scribe_v2'), ('language_code', lang), ('timestamps_granularity', 'word')):
        parts.append(('--%s\r\nContent-Disposition: form-data; name="%s"\r\n\r\n%s\r\n' % (b, k, v)).encode())
    with open(path, 'rb') as f:
        data = f.read()
    parts.append(('--%s\r\nContent-Disposition: form-data; name="file"; filename="a.wav"\r\n'
                  'Content-Type: application/octet-stream\r\n\r\n' % b).encode() + data + b'\r\n')
    parts.append(('--%s--\r\n' % b).encode())
    res = _req(API + '/speech-to-text', b''.join(parts), {'Content-Type': 'multipart/form-data; boundary=' + b})
    j = json.loads(res)
    return [{'w': w['text'], 'start': w['start'], 'end': w['end']} for w in j.get('words', []) if w.get('type') == 'word']


def norm(w):
    return re.sub(r'[^\w]', '', w.lower().replace('ё', 'е'))


def ff(*args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + list(args), check=True)


def read_wav(p):
    w = wave.open(p)
    n = w.getnframes()
    a = struct.unpack('<%dh' % n, w.readframes(n))
    return list(a)


def to_wav(src, dst, tempo=1.0, trim=True, ss=None, to=None):
    """mp3/wav -> wav 48 кГц моно, темп, срез тишины по краям (-45 дБ)."""
    af = []
    if tempo != 1.0:
        af.append('atempo=%.4f' % tempo)
    if trim:
        af += ['silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02',
               'areverse', 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05', 'areverse']
    args = []
    if ss is not None:
        args += ['-ss', str(ss)]
    if to is not None:
        args += ['-to', str(to)]
    args += ['-i', src, '-ac', '1', '-ar', str(SR)]
    if af:
        args += ['-af', ','.join(af)]
    ff(*(args + [dst]))
    return wav_len(dst)


def wav_len(p):
    w = wave.open(p)
    return w.getnframes() / w.getframerate()


def estimate_words(words, dur):
    """Метки слов без распознавания: по длине слов (запасной путь, для черновика)."""
    L = [len(norm(w)) + 2 for w in words]
    tot = sum(L)
    t, out = 0.0, []
    for w, l in zip(words, L):
        d = dur * l / tot
        out.append({'w': w, 'start': round(t, 3), 'end': round(t + d * 0.85, 3)})
        t += d
    return out


def _devoice(w):
    """Оглушение на конце слова (как слышит распознавание): «на лёд» = «налёт», «под пас» = «подпас»."""
    return w.translate(str.maketrans('бвгдзж', 'пфктсш'))


def _merge_rec(a, rec):
    """Склеить и разрезать то, что распознавание пишет иначе, чем сценарий, при том же звуке:
    два слова сценария одним словом («налет» = «на лёд»), "you are" = "you're". Пустые знаки выкинуть."""
    rec = [r for r in rec if norm(r['w'])]
    out, i, k = [], 0, 0
    while k < len(rec):
        b = norm(rec[k]['w'])
        if i + 1 < len(a) and b != a[i] and _devoice(b) == _devoice(a[i] + a[i + 1]):
            r = rec[k]
            cut = r['start'] + (r['end'] - r['start']) * len(a[i]) / max(1, len(a[i] + a[i + 1]))
            out.append({'w': a[i], 'start': r['start'], 'end': round(cut, 3)})
            out.append({'w': a[i + 1], 'start': round(cut, 3), 'end': r['end']})
            i += 2; k += 1
            continue
        if i < len(a) and k + 1 < len(rec) and b != a[i] and a[i].endswith('re') and \
                b + norm(rec[k + 1]['w']) == a[i][:-2] + 'are':
            out.append({'w': a[i], 'start': rec[k]['start'], 'end': rec[k + 1]['end']})
            i += 1; k += 2
            continue
        out.append(rec[k]); i += 1; k += 1
    return out


def match_words(script, rec, dur):
    """Сопоставить слова сценария с распознанными. Возвращает метки для слов сценария и список расхождений."""
    a = [norm(w) for w in script]
    rec = _merge_rec(a, rec)
    b = [norm(r['w']) for r in rec]
    diff = []
    if a == b:
        return [{'w': w, 'start': r['start'], 'end': r['end']} for w, r in zip(script, rec)], diff
    diff.append('сценарий: %s | запись: %s' % (' '.join(a), ' '.join(b)))
    # грубое выравнивание: одинаковые слова по порядку, остальное по длине
    out, j = [], 0
    for i, w in enumerate(script):
        k = next((k for k in range(j, min(j + 3, len(b))) if b[k] == a[i]), None)
        if k is not None:
            out.append({'w': w, 'start': rec[k]['start'], 'end': rec[k]['end']}); j = k + 1
        else:
            out.append(None)
    est = estimate_words(script, dur)
    out = [o if o else est[i] for i, o in enumerate(out)]
    return out, diff


def voice_phrase(ph, lang, cfg, work, allow_tts, allow_stt, log):
    """Готовит одну фразу: wav, длительность, слова с метками (от начала фразы)."""
    say = for_tts(ph['say'])
    script = words_of(ph['say'])
    voice = ph.get('voice', cfg.get('voice', DED_VOICE))
    h = hashlib.sha1(('%s|%s|%s|%s' % (say, lang, voice, MODEL)).encode()).hexdigest()[:10]
    vdir = os.path.join(work, 'voice')
    os.makedirs(vdir, exist_ok=True)
    raw = ph.get('file')
    if raw:
        raw = os.path.abspath(raw)
    else:
        raw = os.path.join(vdir, '%s_%s_%s.mp3' % (lang, ph['id'], h))
        if not os.path.exists(raw):
            if not allow_tts:
                raw = None
            else:
                log('  озвучка %s %s: %s' % (lang, ph['id'], say))
                tts(say, lang, raw, voice)
    wav = os.path.join(vdir, '%s_%s.wav' % (lang, ph['id']))
    if raw is None:
        dur = max(0.8, len(script) / (2.7 if lang == 'ru' else 3.5))
        ff('-f', 'lavfi', '-i', 'anullsrc=r=%d:cl=mono' % SR, '-t', '%.3f' % dur, wav)
        return {'wav': wav, 'dur': dur, 'words': estimate_words(script, dur), 'src': 'тишина (нет записи)', 'diff': []}
    tempo = ph.get('tempo', cfg.get('tempo', 1.0)) if not ph.get('file') else ph.get('tempo', 1.0)
    dur = to_wav(raw, wav, tempo=tempo, ss=ph.get('ss'), to=ph.get('to'))
    wj = wav + '.words.json'
    key = hashlib.sha1(open(wav, 'rb').read()).hexdigest()[:12]
    rec = None
    if os.path.exists(wj):
        j = json.load(open(wj))
        if j.get('key') == key:
            rec = j['words']
    if rec is None and allow_stt:
        log('  распознавание %s %s' % (lang, ph['id']))
        rec = stt(wav, lang)
        json.dump({'key': key, 'words': rec}, open(wj, 'w'), ensure_ascii=False, indent=1)
    if rec is None:
        return {'wav': wav, 'dur': dur, 'words': estimate_words(script, dur), 'src': raw, 'diff': ['не распознано']}
    words, diff = match_words(script, rec, dur)
    # поджать края по меткам слов: до первого слова 0,05 с, после последнего 0,15 с
    a = max(0.0, words[0]['start'] - 0.05)
    b = min(dur, words[-1]['end'] + 0.15)
    if a > 0.02 or dur - b > 0.05:
        tight = wav[:-4] + '_t.wav'
        ff('-i', wav, '-af', 'atrim=%.3f:%.3f,asetpts=PTS-STARTPTS' % (a, b), tight)
        words = [{'w': w['w'], 'start': round(w['start'] - a, 3), 'end': round(w['end'] - a, 3)} for w in words]
        wav, dur = tight, wav_len(tight)
    mp = ph.get('max_pause', cfg.get('max_pause'))
    if mp:
        wav, dur, words = squeeze_pauses(wav, words, mp)
    return {'wav': wav, 'dur': dur, 'words': words, 'src': raw, 'diff': diff}


def squeeze_pauses(wav, words, maxp):
    """Паузы между словами длиннее maxp укоротить до maxp (вырезается середина тишины, края с затуханием 10 мс).
    Текст и темп речи не меняются. Ключ "max_pause" у языка или фразы."""
    import numpy as np
    w = wave.open(wav)
    sr = w.getframerate()
    a = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float64)
    w.close()
    cuts = []                                  # (начало, конец) вырезаемых кусков в секундах
    for i in range(len(words) - 1):
        g0, g1 = words[i]['end'], words[i + 1]['start']
        if g1 - g0 > maxp + 0.02:
            mid = (g0 + g1) / 2
            cuts.append((mid - (g1 - g0 - maxp) / 2, mid + (g1 - g0 - maxp) / 2))
    if not cuts:
        return wav, len(a) / sr, words
    parts, pos = [], 0
    fd = int(0.01 * sr)
    for c0, c1 in cuts:
        seg = a[pos:int(c0 * sr)].copy()
        if len(seg) > 2 * fd:
            seg[-fd:] *= np.linspace(1, 0, fd)
            if pos:
                seg[:fd] *= np.linspace(0, 1, fd)
        parts.append(seg)
        pos = int(c1 * sr)
    seg = a[pos:].copy()
    if len(seg) > fd:
        seg[:fd] *= np.linspace(0, 1, fd)
    parts.append(seg)
    out_a = np.concatenate(parts)
    out = wav[:-4] + '_p.wav'
    o = wave.open(out, 'wb')
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr)
    o.writeframes(np.clip(out_a, -32768, 32767).astype('<i2').tobytes())
    o.close()
    def shift(t):
        return t - sum(min(c1, t) - c0 for c0, c1 in cuts if t > c0)
    nw = [{'w': x['w'], 'start': round(shift(x['start']), 3), 'end': round(shift(x['end']), 3)} for x in words]
    return out, len(out_a) / sr, nw


def assemble(spec_lang, work, lang, allow_tts=True, allow_stt=True, log=print):
    """Склеить фразы в дорожку голоса. Паузы между фразами: gap (по умолчанию 0,12 с; вместе с поджатыми краями около 0,3 с).
    Возвращает файл времени: начало и конец каждой фразы и слова."""
    cfg = spec_lang
    t = cfg.get('lead', 0.05)          # первое слово не позже 0,15 с
    pieces, timing = [], {'lang': lang, 'phrases': []}
    for ph in cfg['phrases']:
        v = voice_phrase(ph, lang, cfg, work, allow_tts, allow_stt, log)
        start = t
        timing['phrases'].append({
            'id': ph['id'], 'start': round(start, 3), 'end': round(start + v['dur'], 3), 'src': v['src'],
            'diff': v['diff'],
            'words': [{'w': w['w'], 'start': round(start + w['start'], 3), 'end': round(start + w['end'], 3)} for w in v['words']]})
        pieces.append((start, v['wav']))
        t = start + v['dur'] + ph.get('gap', cfg.get('gap', 0.12))
    timing['voice_end'] = timing['phrases'][-1]['end']
    # дорожка голоса: каждая фраза со своей задержкой
    out = os.path.join(work, 'voice_%s.wav' % lang)
    args = []
    for st, w in pieces:
        args += ['-i', w]
    fl = ';'.join('[%d]adelay=%d:all=1[a%d]' % (i, int(st * 1000), i) for i, (st, _) in enumerate(pieces))
    fl += ';' + ''.join('[a%d]' % i for i in range(len(pieces))) + 'amix=inputs=%d:normalize=0:duration=longest[o]' % len(pieces)
    ff(*(args + ['-filter_complex', fl, '-map', '[o]', '-ar', str(SR), '-ac', '1', out]))
    timing['voice_wav'] = out
    json.dump(timing, open(os.path.join(work, 'timing_%s.json' % lang), 'w'), ensure_ascii=False, indent=1)
    return timing


def cut_pauses(src, dst, words, limit, after=None, quiet_db=-46.0, guard=0.045, fade=0.03):
    """Укоротить паузы между словами до limit секунд (после слов из after до своего значения). Режется только
    чистая тишина внутри паузы: самый длинный тихий участок (ниже quiet_db от пика записи), с отступом guard от его
    краёв, так что слова и вдохи у краёв слов не задеты. Стык с плавным переходом fade. Запись остаётся одной.
    Возвращает слова с новыми метками и список вырезов [(начало, сколько вырезано, уровень на стыке в дБ)]."""
    import numpy as np
    w = wave.open(src)
    sr = w.getframerate()
    x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64)
    w.close()
    peak = np.abs(x).max() or 1.0
    hop = int(sr * 0.005)
    env = np.array([np.sqrt((x[i:i + hop] ** 2).mean()) for i in range(0, len(x) - hop, hop)]) / peak
    thr = 10 ** (quiet_db / 20.0)
    after = after or {}
    plan = []
    for i in range(len(words) - 1):
        g0, g1 = words[i]['end'], words[i + 1]['start']
        lim = after.get(i, limit)
        if g1 - g0 <= lim + 0.02:
            continue
        f0, f1 = int(g0 * sr / hop), min(len(env), int(g1 * sr / hop))
        best, run = None, None
        for f in range(f0, f1 + 1):                    # самый длинный тихий участок паузы
            q = f < f1 and env[f] < thr
            if q and run is None:
                run = f
            if not q and run is not None:
                if best is None or f - run > best[1] - best[0]:
                    best = (run, f)
                run = None
        if best is None:
            continue
        s0, s1 = best[0] * hop / sr + guard, best[1] * hop / sr - guard
        take_out = min((g1 - g0) - lim, (s1 - s0) - fade - 0.02)
        if take_out < 0.03:
            continue
        mid = (s0 + s1) / 2
        plan.append((i, mid - take_out / 2, take_out))
    out, pos, cuts = [], 0, []
    nf = int(fade * sr)
    for i, c0, ln in plan:
        a, b = int(c0 * sr), int((c0 + ln) * sr)
        head = x[pos:a].copy()
        tail = x[b - nf:b]
        k = np.linspace(0.0, 1.0, nf)
        head[-nf:] = head[-nf:] * (1 - k) + tail * k   # плавный переход в тишине; вырезано ровно ln секунд
        out.append(head)
        pos = b
        lvl = 20 * np.log10(max(1e-6, np.abs(head[-nf:]).max() / peak))
        cuts.append([round(c0, 3), round(ln, 3), round(float(lvl), 1)])
    out.append(x[pos:])
    y = np.concatenate(out).astype(np.int16)
    o = wave.open(dst, 'wb')
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr)
    o.writeframes(y.tobytes())
    o.close()
    res, shift, pi = [], 0.0, 0
    for i, wd in enumerate(words):
        res.append(dict(wd, start=wd['start'] - shift, end=wd['end'] - shift))
        while pi < len(plan) and plan[pi][0] == i:
            shift += plan[pi][2]
            pi += 1
    return res, cuts


def assemble_one(spec_lang, work, lang, allow_tts=True, allow_stt=True, log=print):
    """Голос ОДНОЙ записью на весь текст (ключ языка "one_take": true; решение владельца 16.12.2026).
    Фразы не режутся и не склеиваются, паузы не сжимаются: срезается только тишина до первого слова и после
    последнего. Вторая попытка записи: "take": 2 (первая остаётся в папке voice). Готовая запись: "file".
    Файл времени того же вида, что у assemble: фразы и слова по распознаванию всей записи."""
    cfg = spec_lang
    phs = cfg['phrases']
    say = ' '.join(for_tts(p.get('tts', p['say'])) for p in phs)       # 'tts': текст для голоса (пометки, знаки), слова те же
    script = [w for p in phs for w in words_of(p['say'])]
    take = cfg.get('take', 1)
    speed = cfg.get('speed')
    h = hashlib.sha1(('%s|%s|%s|%s|%s%s' % (say, lang, DED_VOICE, MODEL, take, '|speed%s' % speed if speed else '')).encode()).hexdigest()[:10]
    vdir = os.path.join(work, 'voice')
    os.makedirs(vdir, exist_ok=True)
    raw = cfg.get('file') and os.path.abspath(cfg['file'])
    if not raw:
        raw = os.path.join(vdir, '%s_one_take%d_%s.mp3' % (lang, take, h))
        if not os.path.exists(raw):
            if not allow_tts:
                raise SystemExit('нет записи голоса %s, а озвучка выключена' % raw)
            log('  озвучка %s одной записью (попытка %d): %s' % (lang, take, say))
            tts(say, lang, raw, speed=speed)
    tempo = cfg.get('tempo', 1.0)                      # темп без смены высоты голоса (atempo), паузы короче в ту же меру
    # слова распознаются по записи в родном темпе (так точнее), потом метки сдвигаются и делятся на темп
    base = os.path.join(vdir, '%s_one_take%d_full.wav' % (lang, take))
    ff('-i', raw, '-ar', str(SR), '-ac', '1', base)
    wj = base + '.words.json'
    key = hashlib.sha1(open(base, 'rb').read()).hexdigest()[:12]
    rec = None
    if cfg.get('words'):                               # готовые метки слов для готовой записи ("file"): [{w, start, end}]
        rec = json.load(open(os.path.abspath(cfg['words']), encoding='utf-8'))
    if rec is None and os.path.exists(wj):
        j = json.load(open(wj))
        if j.get('key') == key:
            rec = j['words']
    if rec is None:
        if not allow_stt:
            raise SystemExit('запись не распознана, а распознавание выключено')
        log('  распознавание %s' % lang)
        rec = stt(base, lang)
        json.dump({'key': key, 'words': rec}, open(wj, 'w'), ensure_ascii=False, indent=1)
    words, diff = match_words(script, rec, wav_len(base))
    src, cuts = base, []
    if cfg.get('pauses'):                              # длинные паузы укорачиваются только в чистой тишине
        src = os.path.join(vdir, '%s_one_take%d_full_p.wav' % (lang, take))
        ends = []                                      # после каких слов пауза может быть длиннее (конец фразы)
        n = 0
        for p in phs:
            n += len(words_of(p['say']))
            ends.append((n - 1, p.get('pause_after')))
        words, cuts = cut_pauses(base, src, words, cfg['pauses'], dict(e for e in ends if e[1]),
                                   quiet_db=cfg.get('pause_db', -46.0))
    full = os.path.join(vdir, '%s_one_take%d_full%s%s.wav' % (lang, take, '_p' if cfg.get('pauses') else '',
                                                             '' if tempo == 1.0 else '_x%d' % round(tempo * 100)))
    af = (['-af', 'atempo=%.4f' % tempo] if tempo != 1.0 else [])
    if full != src:
        ff(*(['-i', src] + af + ['-ar', str(SR), '-ac', '1', full]))
    dur = wav_len(full)
    if tempo != 1.0:
        words = [dict(w, start=w['start'] / tempo, end=w['end'] / tempo) for w in words]
    lead = cfg.get('lead', 0.08)                       # первое слово ролика не позже 0,15 с
    a = max(0.0, words[0]['start'] - lead)
    b = min(dur, words[-1]['end'] + cfg.get('tail', 0.35))
    out = os.path.join(work, 'voice_%s.wav' % lang)
    ff('-i', full, '-af', 'atrim=%.3f:%.3f,asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st=%.3f:d=0.08' % (
        a, b, b - a - 0.08), out)
    timing = {'lang': lang, 'phrases': [], 'one_take': True, 'tempo': tempo, 'pause_cuts': cuts, 'src': raw, 'cut': [round(a, 3), round(b, 3)]}
    i = 0
    for p in phs:
        n = len(words_of(p['say']))
        ws = [{'w': w['w'], 'start': round(w['start'] - a, 3), 'end': round(w['end'] - a, 3)} for w in words[i:i + n]]
        timing['phrases'].append({'id': p['id'], 'start': ws[0]['start'], 'end': ws[-1]['end'], 'src': raw,
                                  'diff': diff if i == 0 else [], 'words': ws})
        i += n
    timing['voice_end'] = timing['phrases'][-1]['end']
    timing['voice_wav'] = out
    json.dump(timing, open(os.path.join(work, 'timing_%s.json' % lang), 'w'), ensure_ascii=False, indent=1)
    return timing
