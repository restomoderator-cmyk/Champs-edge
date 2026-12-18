# -*- coding: utf-8 -*-
"""Петли игры из главной темы (пробы 18 декабря 2026).
Главная тема загружена в ElevenLabs (POST /v1/music/upload), её song_id служит образцом:
каждый кусок новой записи опирается на отрезок темы (conditioning_ref).
Запуск: python3 tema_loops.py gen ID   (ID из LOOPS)   сырой файл сразу пишется в audio-draft/music-tema-18dec/raw/
Ключ не нужен: заголовок xi-api-key: placeholder, настоящий подставляет сеть."""
import os, sys, json, time, requests

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'audio-draft', 'music-tema-18dec')
RAW = os.path.join(OUT, 'raw')
API = 'https://api.elevenlabs.io/v1'
H = {'xi-api-key': 'placeholder'}
SONG = 'PfkaiO9sWw2GNpM8ggE6_upload'      # tema-final-3-bez-pauzy.mp3, загружена 18.12.2026
REF = dict(start_ms=24000, end_ms=54000)  # середина темы на полной громкости, главный мотив (образец не длиннее 30 с)
NEG = ['vocals', 'high-pitched lead', 'shrill', 'piercing', 'bright bells', 'glockenspiel', 'whistle', 'beeps', 'harsh', 'hi-hat sizzle', 'cymbal crash']
BASE = ['instrumental', 'retro video game soundtrack', 'synthwave', 'warm analog synths', 'mellow low-mid register melody', 'soft rounded tones', 'seamless loop', 'steady tempo', 'great production quality']

# id: (сила опоры на тему, стили, подпись кусков)
LOOPS = {
 'hub-v1': ('high', ['calm', 'warm', 'inviting menu music', 'soft electric piano chords', 'mellow pad', 'gentle laid-back beat', 'round soft bass', 'cozy', 'relaxed'], 'Menu theme'),
 'hub-v2': ('medium', ['calm', 'warm', 'welcoming', 'lo-fi', 'soft muted synth pluck melody', 'warm tape pad', 'slow half-time soft drums', 'felt-like mellow keys', 'friendly'], 'Menu theme'),
 'yard-v1': ('high', ['playful', 'light', 'bouncy', 'backyard pickup game with friends', 'soft marimba-like synth melody', 'pizzicato-like plucks', 'light shuffle groove with brushes', 'bouncing bass', 'cheerful'], 'Yard theme'),
 'yard-v2': ('medium', ['playful', 'easygoing', 'street yard fun', 'muted funky guitar-like synth', 'soft hand claps', 'warm round bass', 'light swing', 'mischievous', 'sunny winter day'], 'Yard theme'),
 'match_tense-v1': ('high', ['energetic', 'focused', 'driving beat', 'pulsing eighth-note bass', 'tight punchy soft drums', 'determined', 'sports match tension', 'controlled energy', 'not aggressive'], 'Match theme'),
 'match_tense-v2': ('medium', ['tense', 'urgent but controlled', 'driving', 'staccato low synth ostinato', 'tom drums', 'deep steady kick', 'suspense', 'final minute of a hockey match', 'determined'], 'Match theme'),
}

def log(kind, fid, sec):
    with open(os.path.join(RAW, 'spend-log.jsonl'), 'a') as f:
        f.write(json.dumps(dict(t=time.strftime('%Y-%m-%d %H:%M:%S'), kind=kind, id=fid, sec=sec)) + '\n')

def gen(fid, take=1, sec=48, n=3, song=None, ref=None, strength=None, styles=None):
    s0, st0, name = LOOPS[fid]; strength = strength or s0; styles = styles or st0
    d = int(sec * 1000 / n)
    chunks = [dict(text='[%s %d]' % (name, i + 1), duration_ms=d, positive_styles=styles + BASE, negative_styles=NEG,
                   context_adherence='high', conditioning_ref=dict(song_id=song or SONG, range=ref or REF), condition_strength=strength) for i in range(n)]
    body = dict(composition_plan=dict(chunks=chunks), model_id='music_v2_5')
    dst = os.path.join(RAW, '%s_take%d.mp3' % (fid, take))
    assert not os.path.exists(dst), 'не перезаписывать: ' + dst
    r = requests.post(API + '/music', params={'output_format': 'mp3_48000_192'}, headers=H, json=body, timeout=900)
    if r.status_code != 200:
        print(fid, r.status_code, r.text[:600]); return None
    open(dst, 'wb').write(r.content)
    json.dump(dict(body=body, song_id=r.headers.get('song-id')), open(dst[:-4] + '.json', 'w'), ensure_ascii=False, indent=1)
    log('music', os.path.basename(dst), sec); print('ok', dst, len(r.content), r.headers.get('song-id'))
    return dst

if __name__ == '__main__':
    if sys.argv[1] == 'gen':
        for fid in sys.argv[2:]:
            a = fid.split(':'); gen(a[0], int(a[1]) if len(a) > 1 else 1)
