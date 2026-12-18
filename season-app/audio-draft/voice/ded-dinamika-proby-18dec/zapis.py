"""Пробы голоса Деда «в динамике игры» (18.12.2026). Тот же голос и модель, что в manifest.json.
Темп меняется только настройками голоса и подачей текста; запись не ускоряется и не растягивается.
Обработка как в ozvuchka.py: срез тишины по краям, -16 LUFS, mp3 64 кбит/с, проверка слов распознаванием.
Запуск: python3 zapis.py [номер ...]"""
import os, sys, json, shutil, wave
HERE = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.path.normpath(os.path.join(HERE, '..', '..', '..', 'tools', 'audio'))
sys.path.insert(0, TOOLS)
import ozvuchka as oz, vysota

PRIV = os.environ.get('PRIV')            # папка в закрытом репозитории
VOICE, MODEL = oz.VOICES['ded'], oz.MODEL
# подача: v1 = прежняя стабильность, русская подсказка «тренер у борта»;
# v2 = свободнее (стабильность 0), подсказка громче и азартнее, знаки короче (точки и двоеточия -> запятые и «!»).
# Первая версия v2 (английские теги подачи [shouting]/[urgent]) вышла медленнее нынешней, лежит в chernoviki/.
V1_TAG = '[быстро, энергично, как тренер у борта во время игры, коротко, без пауз]'
V1_SET = {'stability': 0.5, 'similarity_boost': 0.75}
V2_SET = {'stability': 0.0, 'similarity_boost': 0.75}
V2_TAG = '[азартно, громко, очень быстро, на одном дыхании, как тренер у борта в разгар матча]'
LINES = [
 (1, 'brosaj', 'ded_led_late_01', 'Бросай, не тяни!', 'Бросай, не тяни!'),
 (2, 'zabyli', 'ded_led_conceded_02', 'Забыли! Играем!', 'Забыли, играем!'),
 (3, 'vratar', 'ded_led_tired_01', 'Вратарь устал. Бросай, зайдёт.', 'Вратарь устал, бросай, зайдёт!'),
 (4, 'golova', 'ded_led_r12_04', 'Голова у тебя горит. Задержи фокус подольше, и она остынет.', 'Голова у тебя горит, задержи фокус подольше, и она остынет!'),
 (5, 'ugol', 'ded_tip_aim_01', 'Теперь угол выбираешь ты. Веди палец вбок: метка едет за ним. Белый круг: гол. Красный крест: вратарь.', 'Теперь угол выбираешь ты! Веди палец вбок, метка едет за ним! Белый круг, гол! Красный крест, вратарь!'),
 (6, 'brosok', 'ded_kviz_ok_01', 'Вот это бросок!', 'Вот это бросок!'),
 (7, 'sirena', 'ded_kviz_time_01', 'Сирена! Думал дольше, чем я шнурую.', 'Сирена! Думал дольше, чем я шнурую!'),
 (8, 'shtanga', 'ded_kviz_bad_02', 'Бывает. Штанга тоже звенит красиво.', 'Бывает, штанга тоже звенит красиво!'),
]
LOG = os.path.join(HERE, 'zapis-log.json')


def tts(text, settings, wav):
    body = json.dumps({'text': text, 'model_id': MODEL, 'language_code': 'ru', 'voice_settings': settings}).encode()
    pcm = oz._req('%s/text-to-speech/%s?output_format=pcm_44100' % (oz.API, VOICE), body, {'Content-Type': 'application/json'})
    w = wave.open(wav, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(oz.SR); w.writeframes(pcm); w.close()


def keep(path):
    """Сразу сохранить: копия в закрытый репозиторий (без перезаписи)."""
    if PRIV:
        dst = os.path.join(PRIV, os.path.basename(path))
        if not os.path.exists(dst):
            shutil.copy2(path, dst)


def main():
    log = json.load(open(LOG)) if os.path.exists(LOG) else {'chars': 0, 'takes': []}
    only = {int(a) for a in sys.argv[1:]}
    work = os.path.join(HERE, '_work'); os.makedirs(work, exist_ok=True)
    for n, short, lid, text, text2 in LINES:
        if only and n not in only:
            continue
        cur = os.path.join(HERE, '..', 'ru', 'ded', lid + '.mp3')
        now = os.path.join(HERE, '%02d-%s-sejchas.mp3' % (n, short))
        if os.path.exists(cur) and not os.path.exists(now):
            shutil.copy2(cur, now); keep(now)
        for v, say, st in (('v1', V1_TAG + ' ' + text, V1_SET), ('v2', V2_TAG + ' ' + text2, V2_SET)):
            for k in range(1, 3):
                name = '%02d-%s-%s%s.mp3' % (n, short, v, '' if k == 1 else '-popytka%d' % k)
                out = os.path.join(HERE, name)
                if os.path.exists(out):
                    break                                   # уже есть: не перезаписывать
                wav = os.path.join(work, name + '.wav')
                tts(say, st, wav)
                log['chars'] += len(say)
                y, _, _ = oz.level(oz.trim_edges(oz.read_wav(wav)))
                lu, tp = oz.final_mp3(y, wav + '.t.wav', out)
                keep(out)                                   # сохранено, дальше только проверки
                rec = oz.stt(out)
                m, diffs = oz.align(oz.words_of(text), rec)
                ok = not diffs and all(x is not None for x in m)
                vv = vysota.measure(out)
                log['takes'].append({'file': name, 'line': lid, 'say': say, 'settings': st, 'ok': ok,
                                     'heard': ' '.join(r['w'] for r in rec), 'dur': vv['dur'], 'f0': vv['f0'], 'lufs': lu, 'peak': tp})
                json.dump(log, open(LOG, 'w'), ensure_ascii=False, indent=1)
                print(name, 'ok' if ok else 'СЛОВА: ' + ' '.join(r['w'] for r in rec), '%.2f c' % vv['dur'], '%.0f Гц' % vv['f0'], flush=True)
                if ok:
                    break
    shutil.rmtree(work, ignore_errors=True)
    print('знаков всего', log['chars'])


if __name__ == '__main__':
    main()
