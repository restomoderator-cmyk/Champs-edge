"""Дед «в динамике игры», версия 1 (18.12.2026): все 99 реплик группы (а) из ../ded-gruppy-18dec.md.
Основа: вариант 2 проб (тот же голос и модель, стабильность 0, знаки короче), но подсказка подачи по смыслу момента
(уточнение владельца: пропустили: подбадривает; подсказка: наставнически, командный тон; забили: радость и восторг).
Запись не ускоряется и не растягивается. Обработка как в ozvuchka.py: срез тишины по краям, -16 LUFS, mp3 64 кбит/с.
Проверка каждой записи: распознавание и сверка слов, тишина в начале не больше 0,3 с, конец не обрезан. До 3 попыток.
Запуск: PRIV=<папка в закрытом репозитории> python3 zapis.py [--razmetka] [id ...]"""
import os, sys, json, re, shutil, wave, threading
from concurrent.futures import ThreadPoolExecutor
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.path.normpath(os.path.join(HERE, '..', '..', '..', 'tools', 'audio'))
sys.path.insert(0, TOOLS)
import ozvuchka as oz, vysota

PRIV = os.environ.get('PRIV')
VOICE, MODEL = oz.VOICES['ded'], oz.MODEL
SET = {'stability': 0.0, 'similarity_boost': 0.75}          # как вариант 2
CAP = 40000                                                  # потолок знаков на эту работу
LOG = os.path.join(HERE, 'zapis-log.json')
MAN = os.path.join(HERE, 'manifest-dinamika.json')
DRAFT = os.path.join(HERE, 'chernoviki')
LK = threading.Lock()

# ---------- типы момента и подача ----------
# Подсказки короткие: длинные (с «как тренер у борта отдаёт команду...») Дед начинал читать вслух, см. zapis-log.json.
T = {
 'propustili': ('пропустили / неудача', 'подбадривающе, тепло, громко, быстро, на одном дыхании'),
 'podskazka': ('подсказка / команда', 'наставнически, командным тоном, чётко, уверенно, громко, быстро'),
 'zabili': ('забили / удача', 'радостно, с восторгом, громко, быстро, на одном дыхании'),
 'ataka': ('крик в атаке', 'азартно, громко, очень быстро, на одном дыхании, подгоняет, как тренер у борта в разгар матча'),
 'kviz_mimo': ('квиз: неверно / время вышло', 'с юмором, подбадривающе, бодро, быстро'),
 'kviz_verno': ('квиз: верно', 'радостно, с восторгом, громко, быстро, на одном дыхании'),
 'kviz_vopros': ('квиз: вопрос (ближе к подсказке)', 'наставнически, с хитринкой, чётко, быстро'),
 'golos': ('голос в голове (ближе к подсказке)', 'наставнически, тепло, негромко, в темпе'),
}
SOFT = ', чуть сдержаннее'
ATAKA_SOFT = 'азартно, громко, быстро, подгоняет, чуть сдержаннее'                       # запасные спокойные варианты криков

# id -> (тип, пометка). Пометка «неочевидно» = тип выбран ближайший.
MARK = {
 'ded_led_late_01': ('ataka', ''), 'ded_led_late_02': ('ataka', ''),
 'ded_led_steal_01': ('podskazka', 'шайбу отобрали: команда'), 'ded_led_steal_02': ('podskazka', 'шайбу отобрали: команда'),
 'ded_led_far_01': ('podskazka', 'бросок издалека: команда'), 'ded_led_far_02': ('podskazka', 'бросок издалека: команда'),
 'ded_led_conceded_01': ('propustili', 'после пропущенной, слова-команда: подбадривает, но твёрдо'),
 'ded_led_conceded_02': ('propustili', ''), 'ded_led_conceded_03': ('propustili', ''),
 'ded_led_conceded_04': ('propustili', 'после пропущенной, слова-команда: подбадривает, но твёрдо'),
 'ded_led_conceded_05': ('propustili', ''),
 'ded_led_hot_01': ('podskazka', ''), 'ded_led_hot_02': ('podskazka', ''),
 'ded_led_tired_01': ('ataka', 'момент для броска'),
 'ded_led_r12_01': ('podskazka', 'неочевидно: строгий выговор, ближе к команде'),
 'ded_led_r12_02': ('podskazka', 'неочевидно: строгое предупреждение, ближе к команде'),
 'ded_led_r12_03': ('podskazka', 'команда партнёрам'), 'ded_led_r12_04': ('podskazka', ''),
 'ded_flash_06': ('golos', 'неочевидно: вспышка-воспоминание; по смыслу подбадривает'),
 'ded_kviz_lost_01': ('kviz_mimo', 'серия прервалась'), 'ded_kviz_lost_02': ('kviz_mimo', 'серия прервалась'),
 'ded_kviz_supWin_01': ('kviz_verno', 'ставка сыграла'), 'ded_kviz_supWin_02': ('kviz_verno', 'ставка сыграла'),
 'ded_kviz_supLose_01': ('kviz_mimo', 'ставка сгорела'), 'ded_kviz_supLose_02': ('kviz_mimo', 'ставка сгорела'),
 'ded_kviz_end_01': ('propustili', 'неочевидно: итог квиза с ошибками'),
 'ded_kviz_end_02': ('propustili', 'неочевидно: итог квиза, есть над чем работать'),
 'ded_kviz_end_03': ('zabili', 'неочевидно: итог квиза, хороший'),
 'ded_kviz_end_04': ('zabili', 'неочевидно: итог квиза, хороший'),
}
PREFIX = [('ded_tip_', 'podskazka', ''), ('ded_flash_', 'golos', 'неочевидно: вспышка-воспоминание во время матча'),
          ('ded_kviz_think_', 'kviz_vopros', 'неочевидно: игрок думает'),
          ('ded_kviz_truefalse_', 'kviz_vopros', 'неочевидно: вопрос'), ('ded_kviz_order_', 'kviz_vopros', 'неочевидно: вопрос'),
          ('ded_kviz_number_', 'kviz_vopros', 'неочевидно: вопрос'), ('ded_kviz_hard_', 'kviz_vopros', 'неочевидно: трудный вопрос'),
          ('ded_kviz_sup_', 'kviz_vopros', 'неочевидно: главный вопрос'),
          ('ded_kviz_ok_', 'kviz_verno', ''), ('ded_kviz_back_', 'kviz_verno', 'верно после ошибки'),
          ('ded_kviz_bad_', 'kviz_mimo', ''), ('ded_kviz_time_', 'kviz_mimo', 'время вышло'),
          ('ded_inner_', 'golos', 'неочевидно: внутренний лёд, голос в голове')]


def kind_of(lid):
    base = lid.replace('ded_ledalt_', 'ded_led_')
    if base in MARK:
        return MARK[base]
    for p, t, n in PREFIX:
        if base.startswith(p):
            return t, n
    raise KeyError(lid)


KEEP_CAP = {'Характер', 'Малой'}
# где общее правило звучит хуже, текст задан вручную (как в пробе варианта 2 или с «!» на месте восклицания)
OVERRIDE = {
 'ded_kviz_time_01': 'Сирена! Думал дольше, чем я шнурую!',
 'ded_kviz_back_01': 'Вот! Вернулся в игру!',
 'ded_kviz_back_02': 'Ошибся, забыл, сыграл дальше! Так!',
}


def fast_text(say):
    """Как в варианте 2: точки и двоеточия внутри -> запятые (короткие) или «!» (длинные, несколько фраз), конец «!».
    Слова те же. «?» остаётся."""
    s = say.strip().replace('«', '').replace('»', '')
    words = len(oz.words_of(s))
    long_ = words > 12
    out = []
    parts = re.split(r'([.!:?]+)', s)
    for i in range(0, len(parts), 2):
        frag = parts[i].strip()
        if not frag:
            continue
        p = parts[i + 1] if i + 1 < len(parts) else ''
        last = all(not parts[j].strip() for j in range(i + 2, len(parts), 2))
        if out and out[-1].endswith(','):
            w0 = frag.split()[0]
            if w0 not in KEEP_CAP:
                frag = frag[0].lower() + frag[1:]
        if '?' in p:
            out.append(frag + '?')
        elif last:
            out.append(frag + '!')
        elif ':' in p:
            out.append(frag + ',')
        elif long_:
            out.append(frag + '!')
        else:
            out.append(frag + ',')
    return ' '.join(out)


def group_ids():
    md = open(os.path.join(HERE, '..', 'ded-gruppy-18dec.md')).read().split('## (б)')[0]
    return re.findall(r'^- `(ded_[^`]+)`', md, re.M)


def plan():
    man = {l['id']: l for l in json.load(open(os.path.join(HERE, '..', '..', 'manifest.json')))['lines']}
    rows = []
    for lid in group_ids():
        l = man[lid]
        t, note = kind_of(lid)
        tag = T[t][1] + (SOFT if lid.startswith('ded_ledalt_') else '')
        if lid in ('ded_ledalt_late_02', 'ded_ledalt_tired_01'):
            # с «как тренер у борта в разгар матча» Дед трижды читал подсказку вслух: для этих двух короче (вторая серия попыток)
            tag = ATAKA_SOFT
        if lid.startswith('ded_ledalt_'):
            note = ('запасной, сдержаннее' + ('; ' + note if note else ''))
        rows.append({'id': lid, 'text': l['text'], 'say_base': l['say'], 'where': l['where'], 'place': l.get('place', ''),
                     'type': t, 'type_name': T[t][0], 'note': note, 'tag': tag, 'say': '[%s] %s' % (tag, OVERRIDE.get(lid) or fast_text(l['say']))})
    return rows


def razmetka(rows):
    L = ['# Дед в динамике игры, версия 1: разметка по типу момента (18.12.2026)', '',
         'Основа: вариант 2 проб (тот же голос и модель, стабильность 0, точки и двоеточия внутри заменены на запятые и «!», слова те же).',
         'Новое: подсказка подачи по смыслу момента (уточнение владельца). Запись не ускорялась и не растягивалась.',
         'Пометка «неочевидно»: тип выбран ближайший. Запасные спокойные варианты криков (ded_ledalt_*) с той же подачей, но «чуть сдержаннее».', '',
         '## Подача по типам', '', '| Тип | Подсказка подачи |', '|---|---|']
    for k, (n, tag) in T.items():
        L.append('| %s | [%s] |' % (n, tag))
    cnt = {}
    for r in rows:
        cnt[r['type_name']] = cnt.get(r['type_name'], 0) + 1
    L += ['', '## Сколько по типам', ''] + ['- %s: %d' % kv for kv in cnt.items()] + ['', '## Все реплики (%d)' % len(rows), '',
          '| № | id | Текст | Где звучит | Тип | Пометка | Что отправлено на запись (подсказка подачи и текст) |', '|---|---|---|---|---|---|---|']
    for i, r in enumerate(rows, 1):
        where = (r['where'] + (': ' + r['place'] if r['place'] else '')).replace('|', '/')
        L.append('| %d | `%s` | %s | %s | %s | %s | %s |' % (i, r['id'], r['text'], where, r['type_name'], r['note'], r['say']))
    open(os.path.join(HERE, 'razmetka.md'), 'w').write('\n'.join(L) + '\n')


# ---------- запись ----------
def tts(text, wav):
    body = json.dumps({'text': text, 'model_id': MODEL, 'language_code': 'ru', 'voice_settings': SET}).encode()
    pcm = oz._req('%s/text-to-speech/%s?output_format=pcm_44100' % (oz.API, VOICE), body, {'Content-Type': 'application/json'})
    w = wave.open(wav, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(oz.SR); w.writeframes(pcm); w.close()


def keep(path, sub=''):
    """Сразу сохранить копию в закрытый репозиторий (без перезаписи)."""
    if PRIV:
        d = os.path.join(PRIV, sub); os.makedirs(d, exist_ok=True)
        dst = os.path.join(d, os.path.basename(path))
        if not os.path.exists(dst):
            shutil.copy2(path, dst)


def raw_tail_db(wav):
    """Уровень последних 40 мс сырой записи (до среза тишины) к пику: если громко, речь оборвана."""
    x = oz.read_wav(wav)
    env = oz.rms_env(x, int(0.005 * oz.SR))
    return float(20 * np.log10(env[-8:].mean() / env.max() + 1e-9))


def edges(mp3, rec, raw_db):
    """Тишина в начале (с) и проверка конца: сырая запись кончается тишиной, последнее слово не упирается в конец."""
    x = oz.decode(mp3)
    hop = int(0.005 * oz.SR)
    env = oz.rms_env(x, hop)
    thr = env.max() * 10 ** (-40 / 20)
    idx = np.where(env > thr)[0]
    lead = idx[0] * hop / oz.SR if len(idx) else 99
    dur = len(x) / oz.SR
    tail_db = raw_db
    last_end = rec[-1]['end'] if rec else 0
    notes = []
    if lead > 0.3:
        notes.append('тишина в начале %.2f с' % lead)
    if tail_db > -15:
        notes.append('конец громкий (%.0f дБ), похоже обрезан' % tail_db)
    if rec and last_end > dur - 0.04:
        notes.append('последнее слово упирается в конец файла')
    return round(lead, 3), round(float(tail_db), 1), notes


def one(r, log, out_rows):
    lid = r['id']
    final = os.path.join(HERE, lid + '.mp3')
    if os.path.exists(final):
        return
    work = os.path.join(HERE, '_work'); os.makedirs(work, exist_ok=True)
    for k in range(1, 4):
        with LK:
            if log['chars'] + len(r['say']) > CAP:
                print(lid, 'стоп: потолок знаков', flush=True); return
            log['chars'] += len(r['say'])
        n = 1
        while os.path.exists(os.path.join(DRAFT, '%s-popytka%d.mp3' % (lid, n))) or (PRIV and os.path.exists(os.path.join(PRIV, 'chernoviki', '%s-popytka%d.mp3' % (lid, n)))):
            n += 1
        name = '%s-popytka%d.mp3' % (lid, n)
        tmp = os.path.join(work, name)
        wav = tmp + '.wav'
        try:
            tts(r['say'], wav)
        except Exception as e:
            print(lid, 'ошибка записи', e, flush=True); continue
        raw_db = raw_tail_db(wav)
        y, _, _ = oz.level(oz.trim_edges(oz.read_wav(wav)))
        lu, tp = oz.final_mp3(y, wav + '.t.wav', tmp)
        rec = oz.stt(tmp)
        m, diffs = oz.align(oz.words_of(r['say_base']), rec)
        notes = [d[2] for d in diffs] + (['не все слова распознаны'] if any(v is None for v in m) and not diffs else [])
        lead, tail_db, en = edges(tmp, rec, raw_db)
        notes += en
        vv = vysota.measure(tmp)
        ok = not notes
        if ok:
            shutil.move(tmp, final); keep(final); fname = lid + '.mp3'
        else:
            os.makedirs(DRAFT, exist_ok=True)
            dst = os.path.join(DRAFT, name); shutil.move(tmp, dst); keep(dst, 'chernoviki'); fname = 'chernoviki/' + name
        heard = ' '.join(x['w'] for x in rec)
        with LK:
            log['takes'].append({'file': fname, 'line': lid, 'say': r['say'], 'ok': ok, 'notes': notes, 'heard': heard,
                                 'dur': vv['dur'], 'f0': vv['f0'], 'lufs': lu, 'peak': tp, 'lead': lead, 'tail_db': tail_db})
            if ok:
                out_rows[lid] = {'id': lid, 'text': r['text'], 'type': r['type_name'], 'file': fname, 'dur': vv['dur'], 'attempt': n}
            json.dump(log, open(LOG, 'w'), ensure_ascii=False, indent=1)
        print(fname, 'ok' if ok else 'НЕТ: ' + '; '.join(notes) + ' | ' + heard, '%.2f c' % vv['dur'], flush=True)
        if ok:
            return


def main():
    rows = plan()
    razmetka(rows)
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if '--razmetka' in sys.argv:
        print('разметка готова,', len(rows)); return
    log = json.load(open(LOG)) if os.path.exists(LOG) else {'chars': 0, 'takes': []}
    prev = json.load(open(MAN)) if os.path.exists(MAN) else []
    out = {p['id']: p for p in prev}
    todo = [r for r in rows if (not args or r['id'] in args)]
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(lambda r: one(r, log, out), todo))
    res = [out[r['id']] for r in rows if r['id'] in out]
    json.dump(res, open(MAN, 'w'), ensure_ascii=False, indent=1)
    shutil.rmtree(os.path.join(HERE, '_work'), ignore_errors=True)
    print('готово', len(res), 'из', len(rows), '| знаков всего', log['chars'])


if __name__ == '__main__':
    main()
