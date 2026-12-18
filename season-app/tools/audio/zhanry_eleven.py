# -*- coding: utf-8 -*-
"""Запасные исполнения в ElevenLabs: сервис переигрывает нашу петлю, собранную по нотам (образец, conditioning_ref),
в «живом» звуке того же жанра. Мелодию потом сверяем замером (zhanry_check.py файл темп).
python3 zhanry_eleven.py upload ID | gen ID [дубль]     ID: dvor-akustika, match-rok, match-organ
Ключ не нужен: заголовок xi-api-key: placeholder, настоящий подставляет сеть. Каждый ответ сразу пишется в raw/ и в закрытое хранилище."""
import os, sys, json, time, subprocess, requests
import zhanry_lib as L
API = 'https://api.elevenlabs.io/v1'; H = {'xi-api-key': 'placeholder'}
NEG = ['vocals', 'singing', 'high-pitched lead', 'shrill', 'piercing', 'bright bells', 'glockenspiel', 'whistle', 'beeps', 'harsh', 'hi-hat sizzle', 'synthesizer', 'synthwave']
BASE = ['instrumental', 'A minor', 'steady tempo', 'seamless loop', 'great production quality', 'warm mix without harsh highs']
ST = {
 'dvor-akustika': (120, ['acoustic', 'fingerpicked nylon acoustic guitar', 'ukulele', 'hand claps on two and four', 'light hand percussion, bongos, shaker', 'warm upright bass', 'playful', 'sunny backyard', 'organic live recording']),
 'match-rok': (128, ['energetic rock', 'overdriven electric guitar lead melody', 'palm-muted power chords', 'live rock drum kit', 'electric bass', 'sports arena anthem', 'driving', 'moderate distortion, not screeching']),
 'match-organ': (124, ['hockey arena organ', 'Hammond organ playing the melody', 'stadium crowd stomping and clapping rhythm', 'kick drum', 'energetic', 'ice hockey game', 'live arena ambience']),
}
def log(kind, fid, sec):
    with open(os.path.join(L.RAW, 'spend-log.jsonl'), 'a') as f: f.write(json.dumps(dict(t=time.strftime('%Y-%m-%d %H:%M:%S'), kind=kind, id=fid, sec=sec), ensure_ascii=False) + '\n')
def upload(fid):
    src = os.path.join(L.OUT, fid + '.mp3'); ref = os.path.join(L.RAW, 'ref-%s.mp3' % fid); js = os.path.join(L.RAW, 'upload-%s.json' % fid)
    assert not os.path.exists(js), js
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', src, '-t', '29.9', '-b:a', '192k', ref])
    r = requests.post(API + '/music/upload', headers=H, files={'file': (os.path.basename(ref), open(ref, 'rb'), 'audio/mpeg')}, timeout=600)
    print(r.status_code, r.text[:300]); r.raise_for_status(); open(js, 'w').write(r.text); log('upload', os.path.basename(ref), 30); L.vault(ref, 'raw'); L.vault(js, 'raw')
def gen(fid, take=1, sec=48, n=3, strength='high'):
    bpm, styles = ST[fid]; song = json.load(open(os.path.join(L.RAW, 'upload-%s.json' % fid)))['song_id']; d = int(sec * 1000 / n)
    chunks = [dict(text='[Theme %d]' % (i + 1), duration_ms=d, positive_styles=styles + ['%d BPM' % bpm] + BASE, negative_styles=NEG, context_adherence='high',
                   conditioning_ref=dict(song_id=song, range=dict(start_ms=0, end_ms=29900)), condition_strength=strength) for i in range(n)]
    body = dict(composition_plan=dict(chunks=chunks), model_id='music_v2_5')
    dst = os.path.join(L.RAW, 'eleven-%s_take%d.mp3' % (fid, take)); assert not os.path.exists(dst), 'не перезаписывать: ' + dst
    r = requests.post(API + '/music', params={'output_format': 'mp3_48000_192'}, headers=H, json=body, timeout=900)
    if r.status_code != 200: print(fid, r.status_code, r.text[:600]); return
    open(dst, 'wb').write(r.content); json.dump(dict(body=body, song_id=r.headers.get('song-id')), open(dst[:-4] + '.json', 'w'), ensure_ascii=False, indent=1)
    log('music', os.path.basename(dst), sec); L.vault(dst, 'raw'); L.vault(dst[:-4] + '.json', 'raw'); print('ok', dst, len(r.content))
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'upload': upload(a[1])
    elif a[0] == 'gen': gen(a[1], int(a[2]) if len(a) > 2 else 1, strength=a[3] if len(a) > 3 else 'high')
