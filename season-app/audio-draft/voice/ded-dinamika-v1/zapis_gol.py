"""Дед: реплики на гол Малого (gol/) и перезапись реплик с «голова кипит» (kipit/), 18.12.2026.
Как версия 1 в динамике (zapis.py): тот же голос и модель, стабильность 0, короткая подсказка подачи, точки внутри на запятые,
без ускорения и растяжения, проверка распознаванием, тишина в начале не больше 0,3 с, конец не обрезан, до 3 попыток.
ded_ned_02 (спокойная реплика экрана недели, не из группы «в динамике») пишется как в ozvuchka.py: обычные настройки голоса.
Запуск: PRIV_GOL=<папка> PRIV_KIPIT=<папка> python3 zapis_gol.py [gol|kipit] [id ...]"""
import os, sys, json, shutil
import zapis as z
oz, vysota = z.oz, z.vysota
HERE = z.HERE
RU_DED = os.path.normpath(os.path.join(HERE, '..', 'ru', 'ded'))
LOG = os.path.join(HERE, 'zapis-gol-kipit-log.json')
CAP = 8000

GOL = [  # id, текст RU, текст EN, момент, подсказка подачи
 ('ded_goal_01', 'Есть! Вот так, Малой!', 'Yes! Attaboy, Kiddo!', 'свой гол', 'радостно, с восторгом, громко'),
 ('ded_goal_02', 'Ай, красота! Ещё давай!', 'Oh, what a beauty! Gimme another!', 'свой гол', 'радостно, с восторгом, громко'),
 ('ded_goal_03', 'Сетка до сих пор трясётся!', "That net's still shaking!", 'сильный бросок', 'с восторгом, громко, смеясь'),
 ('ded_goal_04', 'Чисто! Как по учебнику!', 'Clean! Right out of the playbook!', 'гол после приёма (финт, в касание)', 'радостно, с гордостью, громко'),
 ('ded_goal_05', 'Вот она, холодная голова!', "That's what a cool head does!", 'гол после выдоха, с холодной головой', 'радостно, с гордостью, громко'),
 ('ded_goal_06', 'Вовремя, Малой! Ох, вовремя!', 'Huge goal, Kiddo! Huge!', 'гол в важный момент', 'с восторгом, громко, с облегчением'),
 ('ded_goal_07', 'Под сирену! Ну даёт!', 'At the buzzer! Are you kidding me?!', 'гол на последних секундах', 'с восторгом, громко, изумлённо'),
 ('ded_goal_08', 'Дождался! Я же говорил!', 'There it is! Told ya!', 'гол после неудач', 'радостно, с восторгом, громко'),
 ('ded_goal_09', 'Терпел, терпел и забил!', 'Stuck with it and buried it!', 'гол после неудач', 'радостно, с гордостью, громко'),
 ('ded_goal_10', 'Мой ученик! Видали?!', "That's my guy! You all see that?!", 'гордость', 'с гордостью, радостно, громко'),
]
KIPIT_DIN = ['ded_led_hot_01', 'ded_led_hot_02', 'ded_led_r12_04', 'ded_tip_coreBtn_01', 'ded_ledalt_hot_01', 'ded_ledalt_hot_02']


def kip(s):
    return s.replace('горит', 'кипит').replace('горела', 'кипела')


def jobs(which):
    J = []
    if which in ('gol', 'all'):
        for lid, ru, en, mom, tag in GOL:
            say = ru.replace('. ', ', ').replace('?!', '!')
            J.append({'id': lid, 'text': ru, 'say_base': ru, 'say': '[%s] %s' % (tag, say), 'dir': os.path.join(HERE, 'gol'), 'priv': os.environ.get('PRIV_GOL'), 'set': z.SET, 'old': ''})
    if which in ('kipit', 'all'):
        rows = {r['id']: r for r in z.plan()}
        for lid in KIPIT_DIN:
            r = rows[lid]
            J.append({'id': lid, 'text': kip(r['text']), 'say_base': kip(r['say_base']), 'say': kip(r['say']), 'dir': os.path.join(HERE, 'kipit'),
                      'priv': os.environ.get('PRIV_KIPIT') and os.path.join(os.environ['PRIV_KIPIT'], 'ded-dinamika-v1'), 'set': z.SET, 'old': r['text']})
        man = {l['id']: l for l in json.load(open(os.path.join(HERE, '..', '..', 'manifest.json')))['lines']}
        l = man['ded_ned_02']
        J.append({'id': 'ded_ned_02', 'text': kip(l['text']), 'say_base': kip(l['say']), 'say': '[%s] %s' % (l['tag'], kip(l['say'])), 'dir': os.path.join(RU_DED, 'kipit'),
                  'priv': os.environ.get('PRIV_KIPIT') and os.path.join(os.environ['PRIV_KIPIT'], 'ru-ded'), 'set': None, 'old': l['text']})
    return J


def tts(j, wav):
    if j['set'] is None:
        return oz.tts_pcm(j['say'], z.VOICE, wav)
    return z.tts(j['say'], wav)


def keep(path, priv, sub=''):
    if priv:
        d = os.path.join(priv, sub); os.makedirs(d, exist_ok=True)
        dst = os.path.join(d, os.path.basename(path))
        if not os.path.exists(dst):
            shutil.copy2(path, dst)


def one(j, log):
    os.makedirs(j['dir'], exist_ok=True)
    final = os.path.join(j['dir'], j['id'] + '.mp3')
    if os.path.exists(final):
        return
    draft = os.path.join(j['dir'], 'chernoviki'); work = os.path.join(j['dir'], '_work'); os.makedirs(work, exist_ok=True)
    for k in range(1, 4):
        if log['chars'] + len(j['say']) > CAP:
            print(j['id'], 'стоп: потолок знаков'); return
        log['chars'] += len(j['say'])
        n = 1
        while os.path.exists(os.path.join(draft, '%s-popytka%d.mp3' % (j['id'], n))):
            n += 1
        name = '%s-popytka%d.mp3' % (j['id'], n); tmp = os.path.join(work, name); wav = tmp + '.wav'
        try:
            tts(j, wav)
        except Exception as e:
            print(j['id'], 'ошибка записи', e); json.dump(log, open(LOG, 'w'), ensure_ascii=False, indent=1); continue
        raw_db = z.raw_tail_db(wav)
        y, _, _ = oz.level(oz.trim_edges(oz.read_wav(wav)))
        lu, tp = oz.final_mp3(y, wav + '.t.wav', tmp)
        rec = oz.stt(tmp)
        m, diffs = oz.align(oz.words_of(j['say_base']), rec)
        notes = [d[2] for d in diffs] + (['не все слова распознаны'] if any(v is None for v in m) and not diffs else [])
        lead, tail_db, en = z.edges(tmp, rec, raw_db)
        notes += en
        vv = vysota.measure(tmp)
        ok = not notes
        if ok:
            shutil.move(tmp, final); keep(final, j['priv']); fname = j['id'] + '.mp3'
        else:
            os.makedirs(draft, exist_ok=True)
            dst = os.path.join(draft, name); shutil.move(tmp, dst); keep(dst, j['priv'], 'chernoviki'); fname = 'chernoviki/' + name
        heard = ' '.join(x['w'] for x in rec)
        log['takes'].append({'dir': os.path.relpath(j['dir'], HERE), 'file': fname, 'line': j['id'], 'text': j['text'], 'say': j['say'], 'ok': ok, 'notes': notes, 'heard': heard,
                             'dur': vv['dur'], 'f0': vv['f0'], 'lufs': lu, 'peak': tp, 'lead': lead, 'tail_db': tail_db})
        json.dump(log, open(LOG, 'w'), ensure_ascii=False, indent=1)
        print(fname, 'ok' if ok else 'НЕТ: ' + '; '.join(notes) + ' | ' + heard, '%.2f c' % vv['dur'], flush=True)
        if ok:
            break
    shutil.rmtree(work, ignore_errors=True)


def main():
    a = [x for x in sys.argv[1:]]
    which = a[0] if a and a[0] in ('gol', 'kipit') else 'all'
    ids = [x for x in a if x not in ('gol', 'kipit')]
    log = json.load(open(LOG)) if os.path.exists(LOG) else {'chars': 0, 'takes': []}
    for j in jobs(which):
        if not ids or j['id'] in ids:
            one(j, log)
    json.dump(log, open(LOG, 'w'), ensure_ascii=False, indent=1)
    print('знаков всего', log['chars'])


if __name__ == '__main__':
    main()
