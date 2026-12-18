"""Малой живее: пробы (18.12.2026). Замечание владельца: «малой какой-то без эмоций». Решение: тот же голос, живее, как у Деда.
Тот же голос Малого и та же модель, что в игре (ozvuchka.py). Прежняя запись: настройки голоса по умолчанию + подсказка из manifest.json.
Вариант A: живая подача по смыслу, стабильность 0,3. Вариант B: стабильность 0, эмоция ярче.
Как у Деда (ded-dinamika-v1): короткая подсказка в скобках, точки и двоеточия внутри заменены на запятые и «!», слова те же.
Запись не ускоряется и не растягивается. Обработка: срез тишины по краям, -16 LUFS, mp3 64 кбит/с.
Проверка: распознавание и сверка слов, тишина в начале не больше 0,3 с, конец не обрезан. До 3 попыток.
Запуск: PRIV=<папка в закрытом репозитории> python3 zapis.py"""
import os, sys, json, shutil, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.path.normpath(os.path.join(HERE, '..', '..', '..', 'tools', 'audio'))
sys.path.insert(0, TOOLS)
import ozvuchka as oz, vysota

PRIV = os.environ.get('PRIV')
VOICE, MODEL = oz.VOICES['maloy'], oz.MODEL
CAP = 10000
LOG = os.path.join(HERE, 'zapis-log.json')
DRAFT = os.path.join(HERE, 'chernoviki')
SET = {'a': {'stability': 0.3, 'similarity_boost': 0.75}, 'b': {'stability': 0.0, 'similarity_boost': 0.75}}

# (номер, кратко, id, настроение, текст для записи, подсказка A, подсказка B)
P = [
 (1, 'ponravilos', 'maloy_sc_5b_01', 'радуется', 'Я сегодня просто играл, странное чувство, мне понравилось!',
  'радостно, с улыбкой', 'радостно смеясь, с восторгом'),
 (2, 'princ', 'maloy_sc_12p_01', 'волнуется перед игрой', 'Принц смотрит мимо меня, значит, будет жёстко!',
  'взволнованно, быстро', 'нервно, сбивчиво, волнуясь'),
 (3, 'iz-za-menya', 'maloy_sc_1b_02', 'расстроен, обижен', 'Это всё из-за меня, можно не утешать!',
  'обиженно, с досадой', 'обиженно, чуть не плача'),
 (4, 'dorastet', 'maloy_pro_01', 'дерзит, задирается', 'Ладно, посмотрим, кто тут не дорастёт!',
  'дерзко, с усмешкой', 'нахально, с вызовом'),
 (5, 'chehly', 'maloy_sc_1b_03', 'удивлён', 'В чехлах? Серьёзно?',
  'поражённо, звонко', 'поражённо, возмущённо, громко'),
 (6, 'lampa', 'maloy_sc_7m_01', 'устал', 'Тренировка кончилась час назад, я бросаю, свет на катке гаснет по одной лампе.',
  'устало, негромко', 'очень устало, выдыхая'),
 (7, 'prosba', 'maloy_sc_10c_04', 'с Дедом в сюжете (узнал правду)', 'Значит, меня взяли по вашей просьбе, а не потому, что я гожусь!',
  'с горечью, с вызовом', 'обиженно, зло, срываясь'),
 (8, 's-centra', 'maloy_p3_49a_01', 'во время игры (перед броском)', 'Я с центра попаду!',
  'азартно, уверенно', 'азартно, громко, нахально'),
]


def tts(text, wav, st):
    body = json.dumps({'text': text, 'model_id': MODEL, 'language_code': 'ru', 'voice_settings': st}).encode()
    pcm = oz._req('%s/text-to-speech/%s?output_format=pcm_44100' % (oz.API, VOICE), body, {'Content-Type': 'application/json'})
    w = wave.open(wav, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(oz.SR); w.writeframes(pcm); w.close()


def keep(path, sub=''):
    if PRIV:
        d = os.path.join(PRIV, sub); os.makedirs(d, exist_ok=True)
        dst = os.path.join(d, os.path.basename(path))
        if not os.path.exists(dst):
            shutil.copy2(path, dst)


def raw_tail_db(wav):
    x = oz.read_wav(wav)
    env = oz.rms_env(x, int(0.005 * oz.SR))
    return float(20 * np.log10(env[-8:].mean() / env.max() + 1e-9))


def lead_of(mp3):
    x = oz.decode(mp3); hop = int(0.005 * oz.SR)
    env = oz.rms_env(x, hop); idx = np.where(env > env.max() * 10 ** (-40 / 20))[0]
    return (idx[0] * hop / oz.SR if len(idx) else 99), len(x) / oz.SR


def main():
    log = json.load(open(LOG)) if os.path.exists(LOG) else {'chars': 0, 'takes': []}
    man = {l['id']: l for l in json.load(open(os.path.join(HERE, '..', '..', 'manifest.json')))['lines']}
    work = os.path.join(HERE, '_work'); os.makedirs(work, exist_ok=True)
    for n, kr, lid, mood, text, ta, tb in P:
        base = '%02d-%s' % (n, kr)
        cur = os.path.join(HERE, base + '-sejchas.mp3')
        if not os.path.exists(cur):
            shutil.copy2(os.path.join(HERE, '..', 'ru', 'maloy', lid + '.mp3'), cur); keep(cur)
        for v, tag in (('a', ta), ('b', tb)):
            final = os.path.join(HERE, '%s-%s.mp3' % (base, v))
            if os.path.exists(final):
                continue
            say = '[%s] %s' % (tag, text)
            for k in range(1, 4):
                if log['chars'] + len(say) > CAP:
                    print('стоп: потолок знаков'); return
                log['chars'] += len(say)
                m = 1
                while os.path.exists(os.path.join(DRAFT, '%s-%s-popytka%d.mp3' % (base, v, m))):
                    m += 1
                tmp = os.path.join(work, '%s-%s-popytka%d.mp3' % (base, v, m)); wav = tmp + '.wav'
                try:
                    tts(say, wav, SET[v])
                except Exception as e:
                    print(base, v, 'ошибка', e); json.dump(log, open(LOG, 'w'), ensure_ascii=False, indent=1); continue
                tdb = raw_tail_db(wav)
                y, _, _ = oz.level(oz.trim_edges(oz.read_wav(wav)))
                lu, tp = oz.final_mp3(y, wav + '.t.wav', tmp)
                rec = oz.stt(tmp)
                mm, diffs = oz.align(oz.words_of(man[lid]['say']), rec)
                notes = [d[2] for d in diffs] + (['не все слова распознаны'] if any(x is None for x in mm) and not diffs else [])
                lead, dur = lead_of(tmp)
                if lead > 0.3: notes.append('тишина в начале %.2f с' % lead)
                if tdb > -15: notes.append('конец громкий (%.0f дБ), похоже обрезан' % tdb)
                if rec and rec[-1]['end'] > dur - 0.04: notes.append('последнее слово упирается в конец')
                ok = not notes
                if ok:
                    shutil.move(tmp, final); keep(final); fname = os.path.basename(final)
                else:
                    os.makedirs(DRAFT, exist_ok=True); dst = os.path.join(DRAFT, os.path.basename(tmp))
                    shutil.move(tmp, dst); keep(dst, 'chernoviki'); fname = 'chernoviki/' + os.path.basename(tmp)
                heard = ' '.join(x['w'] for x in rec)
                vv = vysota.measure(os.path.join(HERE, fname))
                log['takes'].append({'file': fname, 'line': lid, 'variant': v, 'say': say, 'settings': SET[v], 'ok': ok, 'notes': notes,
                                     'heard': heard, 'dur': vv['dur'], 'f0': vv['f0'], 'lufs': lu, 'lead': round(lead, 3), 'tail_db': round(tdb, 1)})
                json.dump(log, open(LOG, 'w'), ensure_ascii=False, indent=1)
                print(fname, 'ok' if ok else 'НЕТ: ' + '; '.join(notes) + ' | ' + heard, '%.2f c' % vv['dur'], flush=True)
                if ok:
                    break
    shutil.rmtree(work, ignore_errors=True)
    print('знаков всего', log['chars'])


if __name__ == '__main__':
    main()
