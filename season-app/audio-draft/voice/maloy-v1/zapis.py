"""Малой, все реплики, версия 1 (18.12.2026). Решение владельца: голос Малого живее, вариант B из проб maloy-zhivee-proby-18dec.
Тот же голос и модель, что в игре (ozvuchka.py). Стабильность 0. Короткая подсказка подачи в скобках (2-4 слова) по смыслу момента.
Точки и двоеточия внутри реплики заменены на запятые, знак в конце по смыслу, слова те же. Запись не ускоряется и не растягивается.
Обработка: срез тишины по краям, -16 LUFS, mp3 64 кбит/с.
Проверка: распознавание и сверка слов, тишина в начале не больше 0,3 с, конец не обрезан, последнее слово не упирается в конец. До 3 попыток.
Запуск: PRIV=<папка в закрытом репозитории> python3 zapis.py [--razmetka]"""
import os, sys, json, shutil, wave, re, threading
from concurrent.futures import ThreadPoolExecutor
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.path.normpath(os.path.join(HERE, '..', '..', '..', 'tools', 'audio'))
sys.path.insert(0, TOOLS)
import ozvuchka as oz, vysota

PRIV = os.environ.get('PRIV')
VOICE, MODEL = oz.VOICES['maloy'], oz.MODEL
CAP = 25000
LOG = os.path.join(HERE, 'zapis-log.json')
DRAFT = os.path.join(HERE, 'chernoviki')
SET = {'stability': 0.0, 'similarity_boost': 0.75}
MAN = os.path.join(HERE, '..', '..', 'manifest.json')
OUT = os.path.join(HERE, 'manifest-maloy.json')
KEEP_CAP = {'Дед', 'Деда', 'Принц', 'Принца', 'Академии', 'Штанга', 'Штанге', 'Аня', 'Ледогорска', 'Малой', 'Малого', 'Метеором', 'Бате', 'Батя', 'Капитан'}

# id: (настроение, подсказка подачи, знак в конце или '' = оставить как в тексте)
R = {
 'maloy_sc_1a_01': ('дерзит', 'возмущённо, с вызовом', '!'),
 'maloy_sc_1b_01': ('смущён, доволен', 'смущённо, с улыбкой', '!'),
 'maloy_sc_1b_02': ('обижен, расстроен', 'обиженно, чуть не плача', '!'),
 'maloy_sc_1b_03': ('удивлён', 'поражённо, возмущённо, громко', ''),
 'maloy_sc_2a_01': ('грустит, тревожится', 'тихо, с тоской', '.'),
 'maloy_sc_2a_02': ('упрямится', 'насупившись, упрямо', '!'),
 'maloy_sc_2a_03': ('боится, мрачно', 'мрачно, с отчаянием', '.'),
 'maloy_sc_2b_01': ('удивлён', 'удивлённо, с любопытством', ''),
 'maloy_sc_2b_02': ('радуется, смеётся', 'смеясь, весело', '!'),
 'maloy_sc_3a_01': ('удивлён, настороже', 'настороженно, удивлённо', ''),
 'maloy_sc_3a_02': ('решительно', 'твёрдо, решительно', '!'),
 'maloy_sc_3b_01': ('удивлён, обижен', 'недоверчиво, с обидой', ''),
 'maloy_sc_3b_02': ('удивлён, радуется', 'восторженно, удивлённо', ''),
 'maloy_sc_4a_01': ('возмущён', 'возмущённо, обиженно', ''),
 'maloy_sc_4b_01': ('любопытство', 'удивлённо, с интересом', ''),
 'maloy_sc_4c_01': ('досада на себя', 'с досадой, ворча', '.'),
 'maloy_sc_4c_02': ('растерян, испуган', 'растерянно, испуганно', ''),
 'maloy_sc_5a_01': ('обижен, горечь', 'с горечью, обиженно', '.'),
 'maloy_sc_5a_02': ('дерзит, огрызается', 'огрызаясь, упрямо', '!'),
 'maloy_sc_5a_03': ('грустит, вспоминает', 'грустно, мечтательно', '.'),
 'maloy_sc_5b_01': ('радуется', 'радостно смеясь, с восторгом', '!'),
 'maloy_sc_5b_02': ('обижен, разочарован', 'обиженно, с горечью', '.'),
 'maloy_sc_6a_01': ('возмущён, сбит с толку', 'возмущённо, сбиваясь', ''),
 'maloy_sc_7a_01': ('дерзит, ехидно', 'ехидно, с неприязнью', '!'),
 'maloy_sc_7b_01': ('потрясён, догадался', 'потрясённо, догадываясь', '.'),
 'maloy_sc_8a_01': ('подавлен', 'глухо, подавленно', '.'),
 'maloy_sc_8a_02': ('злится, обижен', 'зло, срываясь', '!'),
 'maloy_sc_8b_01': ('возмущён', 'возмущённо, громко', ''),
 'maloy_sc_9a_01': ('устал, грустит', 'устало, грустно', '.'),
 'maloy_sc_9b_01': ('радуется, смеётся', 'смеясь, весело', '!'),
 'maloy_sc_10a_01': ('беспокоится', 'обеспокоенно, участливо', ''),
 'maloy_sc_10c_01': ('злится', 'зло, сквозь зубы', '!'),
 'maloy_sc_10c_02': ('ошеломлён', 'ошеломлённо, читая вслух', '.'),
 'maloy_sc_10c_03': ('напирает, не верит', 'напористо, недоверчиво', '!'),
 'maloy_sc_10c_04': ('обижен, злится', 'обиженно, зло, срываясь', '!'),
 'maloy_sc_10c_05': ('обижен, с вызовом', 'обиженно, с вызовом', ''),
 'maloy_sc_12a_01': ('шутит', 'весело, с усмешкой', '!'),
 'maloy_sc_12p_01': ('волнуется перед игрой', 'нервно, сбивчиво, волнуясь', '!'),
 'maloy_sc_12p_02': ('дерзит', 'дерзко, с усмешкой', '!'),
 'maloy_sc_12b_01': ('грустит, виноват', 'тихо, виновато', '.'),
 'maloy_sc_12c_01': ('ошарашен', 'ошарашенно, испуганно', '!'),
 'maloy_sc_chain20_01': ('устал', 'устало, рассеянно', '.'),
 'maloy_sc_7k_01': ('грустит', 'тихо, грустно', '.'),
 'maloy_sc_7k_02': ('тепло, по-дружески', 'мягко, по-дружески', '.'),
 'maloy_sc_7k_03': ('поддерживает, твёрдо', 'твёрдо, ободряюще', '!'),
 'maloy_sc_7k_04': ('смущён, доволен', 'смущённо, с улыбкой', '!'),
 'maloy_sc_12k_01': ('удивлён', 'недоумённо, удивлённо', '!'),
 'maloy_sc_12k_02': ('радуется, гордится', 'довольно, с улыбкой', '!'),
 'maloy_sc_17k_01': ('смущён, оправдывается', 'смущённо, оправдываясь', '.'),
 'maloy_sc_17k_02': ('растерян', 'растерянно, тихо', ''),
 'maloy_sc_17k_03': ('любопытство, интрига', 'заинтригованно, с любопытством', '…'),
 'maloy_sc_7m_01': ('устал', 'очень устало, выдыхая', '.'),
 'maloy_sc_7m_02': ('гордится', 'гордо, с азартом', '!'),
 'maloy_sc_7m_03': ('растерян, виноват', 'растерянно, виновато', '.'),
 'maloy_sc_7m_04': ('упрямо, азарт', 'упрямо, с азартом', '!'),
 'maloy_sc_12m_01': ('увлечён', 'увлечённо, горячо', '!'),
 'maloy_sc_12m_02': ('увлечён, убеждён', 'воодушевлённо, убеждённо', '!'),
 'maloy_sc_12m_03': ('хитрит, с усмешкой', 'хитро, с усмешкой', '!'),
 'maloy_sc_17m_01': ('гордится', 'самодовольно, гордо', '!'),
 'maloy_sc_17m_02': ('обижен, недоумевает', 'обиженно, недоумённо', ''),
 'maloy_sc_17m_03': ('радуется', 'радостно, с удивлением', '!'),
 'maloy_sc_7f_01': ('храбрится', 'небрежно, отмахиваясь', '!'),
 'maloy_sc_7f_02': ('оправдывается, обижен', 'обиженно, оправдываясь', '!'),
 'maloy_sc_7f_03': ('любопытство', 'с любопытством, удивлённо', ''),
 'maloy_sc_12f_01': ('гордится, с усмешкой', 'с усмешкой, гордо', '!'),
 'maloy_sc_12f_02': ('серьёзно, горячо', 'серьёзно, горячо', '!'),
 'maloy_sc_12f_03': ('доволен собой', 'довольно, с усмешкой', '!'),
 'maloy_sc_17f_01': ('обижен, с вызовом', 'с вызовом, обиженно', '!'),
 'maloy_sc_17f_02': ('задумался', 'задумчиво, с интересом', ''),
 'maloy_sc_17f_03': ('решительно, азарт', 'решительно, с азартом', '!'),
 'maloy_sc_20k_01': ('волнуется, любопытство', 'взволнованно, с любопытством', ''),
 'maloy_sc_20k_02': ('настороже', 'настороженно, серьёзно', ''),
 'maloy_sc_20m_01': ('гордится', 'гордо, с усмешкой', '!'),
 'maloy_sc_20m_02': ('тревожится', 'встревоженно, тихо', ''),
 'maloy_sc_20m_03': ('неуверенно', 'неуверенно, тихо', '.'),
 'maloy_sc_20f_01': ('любопытство, азарт', 'с любопытством, азартно', ''),
 'maloy_sc_20f_02': ('твёрдо, уверенно', 'твёрдо, уверенно', '!'),
 'maloy_sc_20n_01': ('волнуется', 'взволнованно, нетерпеливо', ''),
 'maloy_sc_20n_02': ('растерян, испуган', 'растерянно, испуганно', ''),
 'maloy_p3_46k_01': ('испуган, виноват', 'испуганно, сбивчиво', '.'),
 'maloy_p3_46k_02': ('боится', 'испуганно, тихо', ''),
 'maloy_p3_46k_03': ('решительно, храбрится', 'решительно, храбрясь', '!'),
 'maloy_p3_46m_01': ('восхищён, досада', 'восхищённо, с досадой', '!'),
 'maloy_p3_46m_02': ('разочарован, удивлён', 'разочарованно, удивлённо', ''),
 'maloy_p3_46m_03': ('нетерпелив', 'нетерпеливо, с надеждой', ''),
 'maloy_p3_46m_04': ('сосредоточен, считает', 'сосредоточенно, старательно', '.'),
 'maloy_p3_46f_01': ('обижен, боится', 'обиженно, чуть не плача', '!'),
 'maloy_p3_46f_02': ('боится', 'испуганно, тихо', ''),
 'maloy_p3_46f_03': ('изумлён, восхищён', 'изумлённо, восхищённо', ''),
 'maloy_p3_pxHub_01': ('озорно, любопытство', 'озорно, с любопытством', ''),
 'maloy_p3_pxHub_02': ('гордится, радуется', 'гордо, радостно', '!'),
 'maloy_p3_44a_01': ('восторг', 'восторженно, не веря', '!'),
 'maloy_p3_46b_01': ('подтрунивает', 'с усмешкой, поддразнивая', '!'),
 'maloy_p3_46b_02': ('хитрит, подтрунивает', 'хитро, с улыбкой', '!'),
 'maloy_p3_46b_03': ('любопытство', 'с любопытством, осторожно', '.'),
 'maloy_p3_46b_04': ('удивлён', 'удивлённо, звонко', ''),
 'maloy_p3_46b_05': ('надеется, нетерпелив', 'с надеждой, нетерпеливо', ''),
 'maloy_p3_49a_01': ('азарт, дерзит', 'азартно, громко, нахально', '!'),
 'maloy_p3_49a_02': ('озадачен', 'озадаченно, удивлённо', ''),
 'maloy_p3_49a_03': ('хвастается', 'хвастливо, с азартом', '!'),
 'maloy_p3_53a_01': ('восторг', 'восторженно, взахлёб', '!'),
 'maloy_p3_53a_02': ('с вызовом, упрямо', 'с вызовом, упрямо', '.'),
 'maloy_p3_54a_01': ('облегчение, с усмешкой', 'с усмешкой, облегчённо', '.'),
 'maloy_p3_54a_02': ('иронизирует', 'иронично, с усмешкой', '!'),
 'maloy_p3_54a_03': ('виноват', 'виновато, тихо', '.'),
 'maloy_p3_54a_04': ('надеется', 'с надеждой, робко', ''),
 'maloy_p3_54a_05': ('оправдывается бодро', 'бодро, оправдываясь', '!'),
 'maloy_p3_54a_06': ('дерзит, упрямо', 'дерзко, упрямо', '!'),
 'maloy_p3_56b_01': ('изумлён, волнуется', 'изумлённо, взволнованно', ''),
 'maloy_p3_56b_02': ('смущён, признаётся', 'смущённо, признаваясь', '.'),
 'maloy_p3_56b_03': ('гордится, радуется', 'гордо, радостно', '!'),
 'maloy_p3_56b_04': ('азарт, любопытство', 'азартно, с любопытством', ''),
 'maloy_p3_50a_01': ('расстроен', 'расстроенно, чуть не плача', '.'),
 'maloy_p3_50a_02': ('расстроен, досада', 'расстроенно, с досадой', '.'),
 'maloy_p3_50a_03': ('недоумевает', 'недоумённо, с интересом', ''),
 'maloy_p3_52b_01': ('осторожно, участливо', 'осторожно, участливо', ''),
 'maloy_p3_52b_02': ('обижен, упрямо', 'обиженно, упрямо', '!'),
 'maloy_p3_52b_03': ('тихо, интерес', 'тихо, с интересом', ''),
 'maloy_p3_52b_04': ('подтрунивает', 'насмешливо, поддразнивая', '!'),
 'maloy_p3_52b_05': ('любопытство', 'с любопытством, живо', '.'),
 'maloy_p3_52b_06': ('упрекает, обижен', 'с упрёком, обиженно', '!'),
 'maloy_p3_52b_07': ('дерзко, любопытство', 'дерзко, с любопытством', ''),
 'maloy_p3_55a_01': ('надеется, волнуется', 'с надеждой, взволнованно', ''),
 'maloy_p3_60a_01': ('тревожится, участливо', 'тихо, встревоженно', '.'),
 'maloy_p3_60a_02': ('грустная улыбка, поддержка', 'с грустной улыбкой', ''),
 'maloy_pro_01': ('дерзит, задирается', 'нахально, с вызовом', '!'),
}


def speak(say, end):
    """Точки и двоеточия внутри реплики в запятые, следующее слово с маленькой буквы (кроме имён), знак в конце по смыслу."""
    t = say.replace('«', '').replace('»', '').strip()
    if t.endswith('...') or t.endswith('…'):
        body, tail = t.rstrip('.…'), t[len(t.rstrip('.…')):]
    else:
        body, tail = t[:-1], t[-1]
    def low(m):
        w = m.group(2)
        return ', ' + (w if w in KEEP_CAP else w[0].lower() + w[1:])
    body = re.sub(r'([.:]) +(\w+)', low, body)
    if end and tail == '.':
        tail = end
    return body + tail


def lines():
    man = [l for l in json.load(open(MAN))['lines'] if l['who'] == 'maloy']
    out = []
    for l in man:
        mood, tag, end = R[l['id']]
        say = l['say'].replace('голова горит', 'голова кипит')
        out.append({'id': l['id'], 'text': l['text'].replace('голова горит', 'голова кипит'), 'say_words': say, 'where': l['where'],
                    'mood': mood, 'tag': tag, 'speak': speak(say, end)})
    return out


def razmetka(L):
    md = ['# Малой, все реплики, версия 1: разметка (18.12.2026)', '',
          'Вариант B из проб: тот же голос и модель, стабильность 0, короткая подсказка в скобках, точки и двоеточия внутри заменены на запятые, слова те же.',
          'Настроение определено по сцене (реплики соседей и пометки эмоций в коде сцен). «Голова горит» в репликах Малого нет.', '',
          '| № | id | Текст | Сцена | Настроение | Подсказка | Что отправлено на запись |', '|---|---|---|---|---|---|---|']
    for i, l in enumerate(L, 1):
        md.append('| %d | %s | %s | %s | %s | [%s] | %s |' % (i, l['id'], l['text'], l['where'].split(':')[0], l['mood'], l['tag'], l['speak']))
    open(os.path.join(HERE, 'razmetka.md'), 'w').write('\n'.join(md) + '\n')


def tts(text, wav):
    body = json.dumps({'text': text, 'model_id': MODEL, 'language_code': 'ru', 'voice_settings': SET}).encode()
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


LOCK = threading.Lock()


def save(log):
    json.dump(log, open(LOG, 'w'), ensure_ascii=False, indent=1)


def one(l, log, work):
    final = os.path.join(HERE, l['id'] + '.mp3')
    if os.path.exists(final):
        return
    say = '[%s] %s' % (l['tag'], l['speak'])
    for k in range(1, 4):
        with LOCK:
            if log['chars'] + len(say) > CAP:
                print('стоп: потолок знаков', l['id']); return
            log['chars'] += len(say)
            m = 1
            while os.path.exists(os.path.join(DRAFT, '%s-popytka%d.mp3' % (l['id'], m))) or any(t['line'] == l['id'] and t['try'] == m for t in log['takes']):
                m += 1
            log['takes'].append({'line': l['id'], 'try': m, 'pending': True})
        tmp = os.path.join(work, '%s-popytka%d.mp3' % (l['id'], m)); wav = tmp + '.wav'
        try:
            tts(say, wav)
        except Exception as e:
            print(l['id'], 'ошибка', e, flush=True)
            with LOCK:
                log['takes'] = [t for t in log['takes'] if not (t['line'] == l['id'] and t['try'] == m)]; save(log)
            continue
        tdb = raw_tail_db(wav)
        y, _, _ = oz.level(oz.trim_edges(oz.read_wav(wav)))
        lu, tp = oz.final_mp3(y, wav + '.t.wav', tmp)
        rec = oz.stt(tmp)
        mm, diffs = oz.align(oz.words_of(l['say_words']), rec)
        notes = [d[2] for d in diffs] + (['не все слова распознаны'] if any(x is None for x in mm) and not diffs else [])
        lead, dur = lead_of(tmp)
        if lead > 0.3: notes.append('тишина в начале %.2f с' % lead)
        if tdb > -15: notes.append('конец громкий (%.0f дБ), похоже обрезан' % tdb)
        if rec and rec[-1]['end'] > dur - 0.04: notes.append('последнее слово упирается в конец')
        if not rec: notes.append('ничего не распознано')
        ok = not notes
        if ok:
            shutil.move(tmp, final); keep(final); fname = os.path.basename(final)
        else:
            os.makedirs(DRAFT, exist_ok=True); dst = os.path.join(DRAFT, os.path.basename(tmp))
            shutil.move(tmp, dst); keep(dst, 'chernoviki'); fname = 'chernoviki/' + os.path.basename(tmp)
        heard = ' '.join(x['w'] for x in rec)
        vv = vysota.measure(os.path.join(HERE, fname))
        with LOCK:
            log['takes'] = [t for t in log['takes'] if not (t['line'] == l['id'] and t['try'] == m)]
            log['takes'].append({'file': fname, 'line': l['id'], 'try': m, 'say': say, 'settings': SET, 'ok': ok, 'notes': notes,
                                 'heard': heard, 'dur': vv['dur'], 'f0': vv['f0'], 'lufs': lu, 'lead': round(lead, 3), 'tail_db': round(tdb, 1)})
            save(log)
        print(fname, 'ok' if ok else 'НЕТ: ' + '; '.join(notes) + ' | ' + heard, '%.2f c' % vv['dur'], flush=True)
        if ok:
            return


def build_out(L, log):
    res = []
    for l in L:
        ok = [t for t in log['takes'] if t['line'] == l['id'] and t.get('ok')]
        t = ok[-1] if ok else None
        res.append({'id': l['id'], 'text': l['text'], 'mood': l['mood'], 'tag': l['tag'], 'sent': '[%s] %s' % (l['tag'], l['speak']),
                    'file': ('voice/maloy-v1/' + t['file']) if t else None, 'dur': t['dur'] if t else None,
                    'try': t['try'] if t else None, 'status': 'ok' if t else 'не вышло'})
    json.dump({'what': 'Малой, все реплики, версия 1 (18.12.2026): вариант B, стабильность 0, подсказка подачи по смыслу. В игру не встроено.',
               'voice': VOICE, 'settings': SET, 'chars': log['chars'], 'lines': res}, open(OUT, 'w'), ensure_ascii=False, indent=1)
    keep(OUT)


def main():
    L = lines()
    assert len(L) == len(R), (len(L), len(R))
    razmetka(L); keep(os.path.join(HERE, 'razmetka.md'))
    if '--razmetka' in sys.argv:
        return
    log = json.load(open(LOG)) if os.path.exists(LOG) else {'chars': 0, 'takes': []}
    log['takes'] = [t for t in log['takes'] if not t.get('pending')]
    work = os.path.join(HERE, '_work'); os.makedirs(work, exist_ok=True)
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(lambda l: one(l, log, work), L))
    shutil.rmtree(work, ignore_errors=True)
    build_out(L, log); keep(LOG); keep(__file__)
    print('знаков всего', log['chars'])


if __name__ == '__main__':
    main()
