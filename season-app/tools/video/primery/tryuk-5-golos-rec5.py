"""Трюк 5 «Критик», текст v4: голос Деда, одна запись на весь абзац (eleven_v3, одна пометка в начале).
Запуск: python3 rec5.py ru|en seed [speed]   Сырьё сразу кладётся в «Все записи (сырьё)», потом замеры.
Без atempo. Паузы длиннее 0,6 с укорачиваются до 0,45 с только в чистой тишине (golos.cut_pauses).
В подрезанной версии после последнего слова оставляется 0,3 с: конец записи плавно гасится (20 мс) и добивается тишиной."""
import json, sys, os, re, difflib, subprocess, datetime, zoneinfo
sys.dont_write_bytecode = True
sys.path.insert(0, '/home/user/Champs-edge/season-app/tools/video')
sys.path.insert(0, '/home/user/Champs-edge/season-app/tools/audio')
import golos as G, vysota as V
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, '..', 'Все записи (сырьё)')
DOC = '/home/user/Champs-edge/season-app/docs/serial/tryuk-5-golvi-18dec.md'
doc = open(DOC, encoding='utf-8').read()
TEXT = {'ru': re.search(r'\*\*Одной записью v4:\*\* (.+)', doc).group(1).strip(),
        'en': re.search(r'\*\*One take v4:\*\* (.+)', doc).group(1).strip()}
lang, seed = sys.argv[1], int(sys.argv[2])
speed = float(sys.argv[3]) if len(sys.argv) > 3 else 1.1
STAB = os.environ.get('STAB')                           # voice_settings.stability для v3: 0.0 живее, 0.5 обычная, 1.0 ровная
tag = '%s-s%d-x%s%s' % (lang, seed, speed, '-st' + STAB if STAB else '')
work = os.path.join(sys.argv[4] if len(sys.argv) > 4 else '/tmp', tag); os.makedirs(work, exist_ok=True)
stamp = datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Moscow')).strftime('%d.%m.%Y %H-%M')
have = [f for f in os.listdir(RAW) if ('%s seed %d скорость %s%s,' % (lang.upper(), seed, speed, ' stability ' + STAB if STAB else '')) in f]
if have:
    raw = os.path.join(RAW, have[0])
else:
    tmp = os.path.join(work, 'raw.mp3')
    G.tts(TEXT[lang], lang, tmp, speed=speed, seed=seed, settings={'stability': float(STAB)} if STAB else None)
    raw = os.path.join(RAW, 'Голос Деда Трюк 5 %s seed %d скорость %s%s, как записано (%s).mp3' % (lang.upper(), seed, speed, ' stability ' + STAB if STAB else '', stamp))
    subprocess.run(['cp', tmp, raw], check=True)          # сначала сохранить
wav = os.path.join(work, 'full.wav'); G.ff('-i', raw, '-ar', str(G.SR), '-ac', '1', wav)
wj = os.path.join(HERE, 'слова %s.json' % tag)
if os.path.exists(wj): rec = json.load(open(wj))
else:
    rec = G.stt(wav, lang); json.dump(rec, open(wj, 'w'), ensure_ascii=False, indent=1)
rec = [r for r in rec if G.norm(r['w'])]
want = [w for w in (G.norm(x) for x in G.clean(TEXT[lang]).split()) if w]
got = [G.norm(r['w']) for r in rec]
sm = difflib.SequenceMatcher(None, want, got)
diff = [(want[i:j], got[c:d]) for op, i, j, c, d in sm.get_opcodes() if op != 'equal']
gaps = sorted(((round(rec[i + 1]['start'] - rec[i]['end'], 2), rec[i]['w'], i) for i in range(len(rec) - 1)), reverse=True)
longs = {i: 0.45 for g, w, i in gaps if g > 0.6}
cuts, ws, pw = [], rec, None
if longs:
    pw = os.path.join(work, 'full_p.wav')
    ws, cuts = G.cut_pauses(wav, pw, rec, 99.0, longs, fade=0.03)
    if not cuts: pw = None
import numpy as np, wave
src = pw or wav                                         # хвост: 0,3 с после последнего слова
wf = wave.open(src); sr = wf.getframerate(); a = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float64); wf.close()
env = np.abs(a); thr = env.max() * 0.02                 # конец звука: последний отсчёт громче -34 дБ от пика
last = int(np.nonzero(env > thr)[0][-1]) / sr
end_db = round(20 * np.log10((np.sqrt(np.mean(a[-int(0.03 * sr):] ** 2)) + 1) / env.max()), 1)   # громкость последних 30 мс
tail_real = round(len(a) / sr - last, 3)
n = int(0.02 * sr); a[-n:] *= np.linspace(1, 0, n)
a = np.concatenate([a, np.zeros(max(0, int((0.3 - tail_real) * sr)))])
tw = os.path.join(work, 'full_t.wav'); wf = wave.open(tw, 'wb'); wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(sr); wf.writeframes(a.astype(np.int16).tobytes()); wf.close()
pm = os.path.join(work, 'p.mp3')
G.ff('-i', tw, '-c:a', 'libmp3lame', '-b:a', '128k', pm)
m = V.measure(raw)
x = V.load(raw); pk = float(np.abs(x).max())
r = {'tag': tag, 'raw': raw, 'cut_mp3': pm, 'end_db': end_db, 'tail_real': tail_real, 'len_raw': m['dur'],
     'len_speech': round(rec[-1]['end'] - rec[0]['start'], 2), 'lead': round(rec[0]['start'], 2),
     'tail': round(m['dur'] - rec[-1]['end'], 2),
     'len_cut': round(len(a) / sr, 2), 'cut_total': round(sum(c[1] for c in cuts), 2),
     'cuts': cuts, 'gaps_top': gaps[:6], 'f0': m['f0'], 'q25': m['f0_q25'], 'q75': m['f0_q75'], 'centroid': m['centroid'],
     'peak': round(pk, 2), 'wps': round(len(rec) / (rec[-1]['end'] - rec[0]['start']), 2),
     'stt': diff or 'совпало', 'heard': ' '.join(r_['w'] for r_ in rec)}
json.dump(r, open(os.path.join(HERE, 'замер %s.json' % tag), 'w'), ensure_ascii=False, indent=1)
print(json.dumps(r, ensure_ascii=False))
