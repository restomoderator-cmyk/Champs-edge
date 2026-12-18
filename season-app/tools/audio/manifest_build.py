"""Собирает список реплик для озвучки из кода игры: season-app/audio-draft/manifest.json.

Тексты берутся из собранной игры (check-next.js: всё из *-next.js) и из quiz-next.js разбором кода
(tools/perevod/extract.js), а не из старых документов. Уже записанные строки (статус, мерки) при пересборке
сохраняются, если текст не изменился; изменился текст: строка помечается «текст изменился» и ждёт перезаписи.
Запуск: python3 season-app/tools/audio/manifest_build.py
"""
import os, re, sys, json, subprocess, tempfile, hashlib

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.normpath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(APP, 'audio-draft', 'manifest.json')
EXTRACT = os.path.join(APP, 'tools', 'perevod', 'extract.js')
TMP = tempfile.mkdtemp()


def items_of(path, strip=False):
    src = open(path, encoding='utf-8').read()
    if strip:
        src = re.sub(r'data:[a-z]+/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+', '', src)
    p = os.path.join(TMP, os.path.basename(path)); open(p, 'w', encoding='utf-8').write(src)
    o = p + '.json'
    subprocess.run(['node', EXTRACT, p, o], check=True, capture_output=True)
    return json.load(open(o)), src


IT, CODE = items_of(os.path.join(APP, 'check-next.js'), True)
QZ, _ = items_of(os.path.join(APP, 'quiz-next.js'))

DED = {'stern': 'твёрдо, но с теплом', 'smirk': 'с хитрой полуулыбкой', 'joy': 'тепло, с улыбкой', 'sad': 'негромко, с теплом',
       'wow': 'удивлённо', 'norm': 'тепло'}
KID = {'stern': 'с вызовом', 'smirk': 'с усмешкой', 'joy': 'радостно, со смехом', 'sad': 'тихо, с досадой',
       'wow': 'поражённо', 'norm': 'живо'}
TITLES = {}
for i in IT:
    pp = i['propPath']
    if len(pp) >= 3 and pp[0] == 'var DATA' and pp[-1] == 'title':
        TITLES[pp[1]] = i['txt']

LINES, SKIP, seen = [], [], {}


def say_of(t):
    s = t.replace('«', '').replace('»', '')
    s = re.sub(r'№\s*(\d+)', lambda m: 'номер ' + m.group(1), s)
    return re.sub(r'\s+', ' ', s).strip()


DUP = {}


def add(who, sec, key, text, where, place, prio, tag, shout=False, grp=None, say=None):
    if (who, text) in DUP:                                # та же реплика в другом месте игры: один файл на оба места
        DUP[(who, text)].setdefault('also', []).append(where + ' | ' + place)
        return
    n = seen.get((who, sec, key), 0) + 1; seen[(who, sec, key)] = n
    lid = '%s_%s%s_%02d' % (who, sec, ('_' + key) if key else '', n)
    LINES.append({'id': lid, 'who': who, 'text': text, 'say': say or say_of(text), 'tag': tag, 'where': where, 'place': place,
                  'priority': prio, 'shout': shout, 'grp': grp or '%s_%s_%s' % (who, sec, key),
                  'file': 'voice/ru/%s/%s.mp3' % (who, lid), 'status': 'нет'})
    DUP[(who, text)] = LINES[-1]


def emo_of(i, sp):
    m = re.match(r"\s*,\s*'([^']*)'", CODE[i['end']:i['end'] + 160])
    if m:
        e = re.search(r'\b%s=(\w+)' % sp, m.group(1))
        if e:
            return e.group(1)
    return 'norm'


def whole(t):
    return bool(re.match(r'^[«А-ЯЁ]', t)) and bool(re.search(r'[.!?»…]$', t)) and '\x01' not in t and '<' not in t


def path_of(key):
    return (int(re.match(r'\d+', key).group()) - 1) // 20 + 1


# ---------- 1. Дед на льду: крики со скамейки ----------
BARKS = [
    ('late', 'бросок опоздал', ['Бросай, не тяни!', 'Быстрее решай!']),
    ('steal', 'шайбу отобрали', ['Не возись с шайбой!', 'Двигайся! Не стой!']),
    ('far', 'бросок издалека, вратарь поймал', ['Ближе подойди!', 'Заедь в зону!']),
    ('conceded', 'после пропущенной шайбы', ['Голову остуди!', 'Забыли! Играем!', 'Ведём. Играем дальше!', 'Фокус, я сказал!', 'Не кисни! Работай!']),
    ('hot', 'голова кипит дольше 8 секунд', ['Голова кипит! Жми «Характер»!', 'Голова кипит! Замри перед броском!']),
    ('tired', 'вратарь устал (три броска мимо)', ['Вратарь устал. Бросай, зайдёт.']),
]
for k, wh, ls in BARKS:
    for t in ls:
        assert ("'" + t + "'") in CODE, t
        add('ded', 'led', k, t, 'На льду: крик Деда со скамейки', 'bark(«ДЕД»): ' + wh, 1, 'громко, со скамейки, бодро', True, 'ded_led_kriki_' + ('a' if k in ('late', 'steal', 'far') else 'b'))
R12 = ['Я тебя предупреждал. Сиди и остывай, команда пока сыграет без тебя.', 'Ещё раз так сделаешь, и пойдёшь остывать на скамейку штрафников.',
       'Малой сорвался. Теперь выручайте его все вместе.', 'Голова у тебя кипит. Задержи фокус подольше, и она остынет.']
for t in R12:
    assert t in CODE, t
    add('ded', 'led', 'r12', t, 'На льду: слова тренера (срыв, горячая голова)', 'r12Say(...)', 1, 'со скамейки, твёрдо, но по-доброму')

# ---------- 2. Подсказки на льду ----------
for i in IT:
    if i['callee'] == 'coach' and len(i['txt']) > 30:
        add('ded', 'tip', 'urok', i['txt'], 'На льду: уроки первого матча', 'coach(...) в первом матче, строка %d check-next.js' % i['line'], 1, 'бодро, подбадривая')
for i in IT:
    pp = i['propPath']
    if pp[:1] == ['var TIPS'] and len(i['txt']) > 30:
        add('ded', 'tip', pp[1], i['txt'], 'На льду: подсказка о новом приёме', 'TIPS.%s (tipOnce)' % pp[1], 1, 'бодро, подбадривая')

# ---------- 3. Перед матчем, путь 1 ----------
RULES = {int(i['propPath'][1]): i['txt'] for i in IT if i['propPath'][:1] == ['var RULES'] and len(i['propPath']) == 2 and len(i['txt']) > 20}
MS = json.load(open(os.path.join(HERE, 'matches-put1.json'), encoding='utf-8'))
for m in MS:
    t = RULES.get(m['oid'] or m['id']) or m['about']
    add('ded', 'pre', 'm%02d' % m['id'], t, 'Перед матчем %d «%s»' % (m['id'], m['name']),
        ('RULES[%d]' % (m['oid'] or m['id']) if (m['oid'] or m['id']) in RULES else 'MATCHES[%d].about' % m['id']) + ', карточка матча и пауза перед первой сменой', 1, 'уверенно, с теплом')

# ---------- 4. Сцены ----------
def scene_lines(sp):
    for i in IT:
        if i['speaker'] != sp or i['arrIdx'] != 1 or i['skip']:
            continue
        yield i


for i in scene_lines('ded'):
    t, key = i['txt'], i['sceneKey']
    fn = (i['funcs'] or [''])[0]
    if 'var DSTORY' in i['propPath']:
        continue
    if not whole(t):
        if '\x01' in t or len(t) > 12:
            SKIP.append({'who': 'ded', 'text': re.sub('\x01(\\d+)\x02', '{…}', t), 'where': 'сцена ' + str(key or fn), 'why': 'в реплике переменная часть (слово или число игрока) или это кусок составной фразы'})
        continue
    if key:
        p = path_of(key)
        add('ded', 'sc', key, t, 'Сцена %s%s (путь %d)' % (key, ': ' + TITLES[key] if key in TITLES else '', p), "сцена '%s', строка %d check-next.js" % (key, i['line']), 2, DED[emo_of(i, 'ded')])
    elif fn == 'homeLines':
        add('ded', 'home', '', t, 'Раздевалка между матчами (короткие сцены)', 'homeLines(), строка %d' % i['line'], 1, DED[emo_of(i, 'ded')])
    elif fn == 'chain20':
        add('ded', 'sc', 'chain20', t, 'Сцены перед матчами 7, 9, 15, 18 (chain20)', 'chain20(), строка %d' % i['line'], 2, DED[emo_of(i, 'ded')])
    else:
        add('ded', 'sc', 'x', t, 'Сцена (%s)' % fn, 'строка %d check-next.js' % i['line'], 2, DED[emo_of(i, 'ded')])

FLASH = [i['txt'] for i in IT if i['propPath'][:1] == ['var FLASH']]
for t in FLASH:
    add('ded', 'flash', '', t, 'Пути 2 и 3: голос Деда в голове (вспышка на льду)', 'FLASH, pxFlash()', 2, 'тепло, как воспоминание')

# ---------- 5. Малой ----------
for i in scene_lines('you'):
    t, key = i['txt'], i['sceneKey']
    fn = (i['funcs'] or [''])[0]
    if key and path_of(key) != 1:
        continue
    if not key and fn != 'chain20':
        continue
    if not whole(t):
        if '\x01' in t or len(t) > 12:
            SKIP.append({'who': 'maloy', 'text': re.sub('\x01(\\d+)\x02', '{…}', t), 'where': 'сцена ' + str(key or fn), 'why': 'переменная часть или кусок составной фразы'})
        continue
    key = key or 'chain20'
    add('maloy', 'sc', key, t, 'Сцена %s%s (путь 1): герой' % (key, ': ' + TITLES[key] if key in TITLES else ''), "сцена '%s', реплика героя (you), строка %d" % (key, i['line']), 3, KID[emo_of(i, 'you')])
for i in scene_lines('mal'):
    t, key = i['txt'], i['sceneKey']
    fn = (i['funcs'] or [''])[0]
    if 'var DSTORY' in i['propPath'] or not whole(t):
        continue
    key = key or fn
    add('maloy', 'p3', key, t, 'Путь 3, сцена %s: новый Малой (мальчик, которого растит герой)' % key, "сцена '%s', реплика mal, строка %d" % (key, i['line']), 3, KID[emo_of(i, 'mal')])

# ---------- 6. Остальное ----------
PROS = [i['txt'] for i in IT if i['propPath'][:1] == ['var PROS'] and len(i['txt']) > 12]
for n, t in enumerate(PROS):
    last = n == len(PROS) - 1
    add('maloy' if last else 'ded', 'pro', '', t, 'Пролог (четыре сцены до первого матча)', 'PROS, кадр %d' % (n // 2 + 1), 4,
        'упрямо, с вызовом' if last else 'негромко, как рассказчик, с теплом')
MISC = [
    ('Чего ты боишься на льду? Скажи честно. Это останется между нами.', 'Вопрос Деда о страхе', 'fearPanel()', 'тихо, доверительно'),
    ('Вот тут ты закипел.', 'Разбор матча: Дед ставит запись на паузу', 'fx2Result()', 'спокойно, по-доброму'),
    ('Три матча с холодной головой. Держи.', 'Дед даёт ключ от двора', 'introNext(), вариант с Дедом', 'тепло, с улыбкой'),
    ('Двор за гаражами. Мы там начинали, когда борта были из снега. Счёта там нет. Трибун тоже. Сходи, побросай для себя.', 'Дед даёт ключ от двора', 'introNext(), вариант с Дедом', 'тепло, с улыбкой'),
    ('Сядь. Смотри на Новенького. Теперь Малой он. Скажи ему то, что нужно.', 'Сцена Деда в матче 18: «Теперь ты Дед»', 'dedShow()', 'тихо, доверительно'),
    ('Звони, когда проиграешь. Когда выиграешь, я и так узнаю.', 'Мультик «Семь лет»: вокзал', 'REEL1, кадр «Вокзал»', 'негромко, с теплом'),
    ('Я ращу не чемпионов. Я ращу разных.', 'Блокнот Деда, последняя страница', 'dedScreen()', 'негромко, с теплом'),
]
for t, wh, pl, tg in MISC:
    assert t.split('.')[0] in CODE, t
    add('ded', 'misc', '', t, wh, pl, 4, tg, grp='ded_misc_' + hashlib.sha1(wh.encode()).hexdigest()[:4])
QT = {'think': ('игрок думает над вопросом', 'спокойно, с улыбкой'), 'truefalse': ('вопрос «правда или байка»', 'заговорщически'), 'order': ('вопрос «что раньше»', 'заговорщически'),
      'number': ('вопрос «угадай число»', 'заговорщически'), 'hard': ('трудный вопрос', 'заговорщически'), 'sup': ('суперигра', 'торжественно, с азартом'),
      'ok': ('верный ответ', 'радостно, одобряя'), 'back': ('верный ответ после ошибки', 'радостно, одобряя'), 'bad': ('неверный ответ', 'по-доброму, подбадривая'),
      'lost': ('серия прервалась', 'по-доброму, подбадривая'), 'time': ('время вышло', 'посмеиваясь'), 'supWin': ('ставка сыграла', 'радостно, с азартом'),
      'supLose': ('ставка сгорела', 'по-доброму, подбадривая'), 'end': ('итог квиза', 'тепло')}
for i in QZ:
    pp = i['propPath']
    if 'ru' not in pp or pp[-1] not in QT or len(i['txt']) < 9 or i['txt'].isupper():
        continue
    rest = pp[pp.index('ru') + 1:]
    if not (rest in (['think'], ['end']) or (len(rest) == 2 and rest[0] in ('ask', 'say'))):
        continue                                          # выкрики ребят из зала и подписи: не Дед
    if '{' in i['txt']:
        SKIP.append({'who': 'ded', 'text': i['txt'], 'where': 'Квиз Деда: серия ответов', 'why': 'в реплике число {n}: нужна запись на каждое число или реплика без числа'})
        continue
    add('ded', 'kviz', pp[-1], i['txt'], 'Матч дня и двор: Квиз Деда, ' + QT[pp[-1]][0], 'quiz-next.js, T.ru.%s' % '.'.join(pp[pp.index('ru') + 1:]), 4, QT[pp[-1]][1])
# проба пути «Ты теперь Дед»: пролог первой истории (рассказчик: герой в пятьдесят лет)
n = 0
for i in IT:
    if i['speaker'] == 'ded' and i['arrIdx'] == 1 and i['propPath'][:2] == ['var DSTORY', 'pro'] and n < 5:
        n += 1
        add('ded', 'tyded', 'proba', i['txt'], '«Ты теперь Дед», история «Тихий», пролог (ПРОБА: голосом Деда говорит герой в 50 лет)', 'DSTORY[0].pro, строка %d' % i['line'], 5, 'негромко, как рассказчик, с теплом')

# ---------- 7. Дед после матча, итог дня, неделя, внутренний лёд (добавлено вторым кругом) ----------
POSLE = ['Ты кипел полматча. В концовке посидишь.', 'Голова холодная, задание выполнил. Концовка твоя.', 'Счёт не наш. Но голова была холодная, и задание ты выполнил. Так и держи.']
for t in POSLE:
    assert t in CODE, t
    add('ded', 'posle', '', t, 'После матча: слово Деда (доверие)', "worldAfter(): ch('trust', 'Доверие', ..., 'Дед', ...)", 1, 'тепло, с улыбкой' if 'Концовка твоя' in t else 'твёрдо, но с теплом')
DEN = [('Такие дни помнят. Запомни, как ты его сделал.', 'радостно, с гордостью'), ('Вот это день. Голова работала.', 'радостно, одобряя'), ('Крепко. Завтра добавим.', 'тепло'),
       ('Рабочий день. Так и растут.', 'тепло, подбадривая'), ('Размялся. Завтра выйдешь снова.', 'по-доброму, подбадривая')]
for t, tg in DEN:
    assert t in CODE, t
    add('ded', 'den', '', t, 'Матч дня: слово Деда на итоговой карточке дня', 'dnDed(t, mx), карточка dnCard', 4, tg)
NED = ['На прошлой неделе тебя на льду не было. Бывает. Лёд на месте.', 'Голова кипела меньше, чем неделей раньше.', 'Голова грелась чаще, чем неделей раньше. Выдох перед броском, помнишь?',
       'Голова почти не грелась.', 'Три из трёх. Так и держи.', 'И дело в жизни сделал. Это я ценю больше голов.']
for t in NED:
    assert t in CODE, t
    add('ded', 'ned', '', t, 'Экран недели: слово Деда (фраза собирается из кусков)', 'wkLine(p): куски фразы Деда; начало «N матчей за неделю» с числом не записано', 4, 'тепло, подбадривая')
SKIP.append({'who': 'ded', 'text': '{N} матчей за неделю.', 'where': 'Экран недели', 'why': 'в реплике число'})
SKIP.append({'who': 'ded', 'text': 'Выпускаю тебя против их лучшей пятёрки... / Могу ставить тебя против их первого звена... / Дам тебе смену полегче...', 'where': 'Предложение Деда перед матчем (offerAsk)', 'why': 'текст собирается из многих кусков по условиям; записать, когда тексты предложений устоятся'})
INNER = [('ЭТО ВНУТРЕННИЙ ЛЁД.', 'Это внутренний лёд.'), ('ОТБИТЬ ГОЛОС НЕЛЬЗЯ.', 'Отбить голос нельзя.'), ('ЕГО МОЖНО ПЕРЕДЫШАТЬ.', 'Его можно передышать.'), ('В СЛЕДУЮЩИЙ РАЗ ДЕРЖИ ПАЛЕЦ И ДЫШИ', 'В следующий раз держи палец и дыши.')]
for t, sy in INNER:
    assert t in CODE, t
    add('ded', 'inner', '', t, 'Внутренний лёд: слова Деда', 'innerDraw(), innerEnd(): строки после «ДЕД:»', 4, 'негромко, с теплом', say=sy)

# ---------- 8. Крики со скамейки, второй вариант подачи для сравнения (вопрос владельцу: какой оставить) ----------
for k, wh, ls in BARKS:
    for t in ls:
        n = seen.get(('ded', 'ledalt', k), 0) + 1; seen[('ded', 'ledalt', k)] = n
        lid = 'ded_ledalt_%s_%02d' % (k, n)
        LINES.append({'id': lid, 'who': 'ded', 'text': t, 'say': say_of(t), 'tag': 'говорит громко и бодро, не кричит', 'where': 'На льду: те же крики, вариант спокойнее (для сравнения)',
                      'place': 'bark(«ДЕД»): ' + wh + '. Запасной вариант: в игру идёт один из двух', 'priority': 5, 'shout': True,
                      'grp': 'ded_ledalt_' + ('a' if k in ('late', 'steal', 'far') else 'b'), 'file': 'voice/ru/ded/%s.mp3' % lid, 'status': 'нет', 'variant': True})

# ---------- группы запросов: подряд идущие реплики одной сцены, не длиннее 330 знаков и 6 реплик ----------
cur, size, cnt, gi = None, 0, 0, 0
for l in LINES:
    n = len(l['say']) + len(l['tag']) + 4
    if l['grp'] != cur or size + n > 330 or cnt >= 6 or n > 170:
        gi += 1; size = 0; cnt = 0; cur = l['grp']
    l['group'] = '%s#%d' % (l['grp'], gi); size += n; cnt += 1
    if n > 170:
        cur = None
for l in LINES:
    del l['grp']

old = {}
if os.path.exists(OUT):
    om = json.load(open(OUT, encoding='utf-8'))
    old = {l['id']: l for l in om['lines']}
    meta = om['meta']
else:
    meta = {'credits': 0, 'requests': 0}
for k, l in enumerate(LINES):
    o = old.get(l['id'])
    if o and o.get('status', 'нет') != 'нет':
        if o['text'] == l['text'] and o.get('say') == l['say']:
            keep = dict(o); keep.update(where=l['where'], place=l['place'], priority=l['priority'], group=l['group']); LINES[k] = keep
        else:
            l['note'] = 'текст в игре изменился после записи: было «%s»' % o['text']
meta.update({'what': 'Озвучка игры «Сезон», русский: Дед и Малой. Черновик на прослушивание, в игру не встроено.',
             'voices': {'ded': '6qsoFrRpZ35qnJOdDpOD', 'maloy': 'g1G73EpCIdK4HUyDiLYF'}, 'model': 'eleven_v3', 'lang': 'ru',
             'ref_f0': {'ded': 116.5}, 'format': 'mp3 моно 64 кбит/с 44,1 кГц, -16 LUFS, пик не выше -1,5 dBTP'})
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump({'meta': meta, 'lines': LINES, 'skipped': SKIP}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
from collections import Counter
print(len(LINES), 'реплик;', sum(len(l['say']) for l in LINES), 'знаков; пропущено', len(SKIP))
c = Counter((l['who'], l['priority']) for l in LINES); ch = Counter()
for l in LINES: ch[(l['who'], l['priority'])] += len(l['say'])
for k in sorted(c): print(k, c[k], ch[k])
