import json, re, os, glob, math, collections, html as H
T = os.path.dirname(os.path.abspath(__file__))
D = '/home/user/Champs-edge/season-app/'
R = json.load(open(T + '/raw.json'))
regs = json.load(open(T + '/regions.json'))
EN = json.load(open(T + '/en.json'))
CAP = json.load(open(T + '/cap.json')) if os.path.exists(T + '/cap.json') else {}
CYR = re.compile('[А-Яа-яЁё]')
MK = re.compile('\u0001(\\d+)\u0002')

def mod(o):
    for s, e, n in regs:
        if s <= o < e: return n
    return 'engine-next.js'

# ---------- источники ----------
SRCF = {}
for f in sorted(glob.glob(D + '*-next.js')) + [D + 'base.html', D + 'patch2.py', D + 'patch-next.py', D + 'retext.py']:
    n = os.path.basename(f)
    if n == 'check-next.js': continue
    t = open(f, encoding='utf-8').read(); SRCF[n] = (t, [0] + [m.end() for m in re.finditer('\n', t)])
def lineof(n, pos):
    import bisect
    return bisect.bisect_right(SRCF[n][1], pos)
def keyfrag(raw):
    inner = raw[1:-1] if raw[:1] in '\'"`' else raw
    runs = re.split(r'\\.|[\'"`]', inner)
    runs = [r for r in runs if CYR.search(r)]
    if not runs: return None
    r = max(runs, key=len)
    return r[:60] if len(r) > 60 else r
def where_src(item):
    m = mod(item['start']); hits = []
    order = [m] + (['base.html'] if m == 'engine-next.js' else []) + ['patch-next.py', 'patch2.py']
    for raw in sorted(item['raw'], key=len, reverse=True)[:1]:
        k = keyfrag(raw)
        if not k: continue
        for n in order:
            t = SRCF[n][0]; p = t.find(k)
            if p >= 0 and (n not in ('patch-next.py', 'patch2.py') or len(k) >= 14 or not hits):
                hits.append('%s:%d' % (n, lineof(n, p)))
                if len(hits) >= 2: break
        if not hits:
            for n in SRCF:
                p = SRCF[n][0].find(k)
                if p >= 0: hits.append('%s:%d' % (n, lineof(n, p))); break
    if not hits:
        words = re.findall('[А-Яа-яЁё]+', ' '.join(r[1:-1] for r in item['raw']))
        for wn in (4, 3, 2):
            for i in range(len(words) - wn + 1):
                k = ' '.join(words[i:i + wn])
                for n in order + [x for x in SRCF if x not in order]:
                    p = SRCF[n][0].find(k)
                    if p >= 0: return '%s:%d (часть слов при сборке меняет retext.py)' % (n, lineof(n, p))
        return 'retext.py или patch-next.py: строка собирается при сборке'
    return '; '.join(hits)

# ---------- разбивка на куски по разметке ----------
INLINE = re.compile(r'^</?(b|i|em|strong|u|br)\b', re.I)
def segs(txt):
    out = []; cur = ''; pos = 0; tag = ''; curtag = ''
    for m in re.finditer(r'<[^<>]*>', txt):
        cur += txt[pos:m.start()]; t = m.group(0); pos = m.end()
        if INLINE.match(t): cur += re.sub(r'\s+\w+(-\w+)*="[^"]*"', '', t); continue
        for a, v in re.findall(r'(aria-label|placeholder|title|alt)="([^"]*)"', t):
            if CYR.search(v): out.append(('attr:' + a, v, t))
        out.append(('t', cur, curtag)); cur = ''
        curtag = t if not t.startswith('</') else ''
    cur += txt[pos:]; out.append(('t', cur, curtag))
    return out

# ---------- описания мест ----------
MODDESC = {
 'air-next.js': 'Аэрохоккей во дворе', 'char-next.js': 'Характер героя (Капитан, Мастер, Боец)', 'daily-next.js': 'Матч дня, вызов другу, карточка результата',
 'ded-next.js': 'Путь Деда', 'extras-next.js': 'Раздевалка и её экраны', 'fx-next.js': 'Фишки на льду: зона, судья, свет, диктор, сирена, газета',
 'fx2-next.js': 'Карточка гола, перемотка «А если бы», фильм сезона', 'fx3-next.js': 'Внутренний лёд, «Теперь ты Дед», ночной двор',
 'fx4-next.js': 'Коронный финт, планшет тренера, дуэль буллитов, вызов по коду', 'fx5-next.js': 'Подсказки к фишкам, сообщить о проблеме, ход теста, книга находок',
 'fx6-next.js': 'Пролог и наборы для теста', 'fx7-next.js': 'Празднования гола', 'lessons-next.js': 'Уроки перед матчами путей 2 и 3',
 'net-next.js': 'Игра по сети с другом', 'p3-next.js': 'Механика третьего пути', 'paths-next.js': 'Пути 2 и 3', 'scenes-next.js': 'Сцены между матчами',
 'scenes23-next.js': 'Сцены путей 2 и 3', 'season-next.js': 'Режим «Сезон за сезоном» после сюжета', 'show-next.js': 'Картинки-подсказки вместо текста',
 'show2-next.js': 'Картинки-подсказки: характер, правила матчей, разбор', 'ui3-next.js': 'Надписи на льду', 'week-next.js': 'Моя неделя и двор на рекорд',
 'engine-next.js': 'Игра'}
FDESC = {
 'fmt': 'Журнал теста (Настройки → ЖУРНАЛ ТЕСТА): строка события', 'logs': 'Экран «ЖУРНАЛ ТЕСТА»', 'update': 'На льду: надписи и подсказки во время матча',
 'between': 'Скамейка между периодами', 'benchFirst': 'Скамейка: первый период герой сидит', 'miss': 'На льду: реплика после промаха', 'fightDraw': 'Стычка на льду (шуточная драка)',
 'fightTap': 'Стычка на льду', 'fightStep': 'Стычка на льду', 'useCore': 'На льду: кнопка «Характер»', 'segNote': 'Карточка перед периодом', 'playStep': 'На льду: игровая ситуация (выход 2 в 0, 2 в 1, добивание)',
 'playAnn': 'На льду: объявление игровой ситуации', 'playStart': 'На льду: начало игровой ситуации', 'playPass': 'На льду: пас в игровой ситуации', 'playDraw': 'На льду: метки игровой ситуации',
 'playBack': 'На льду: игровая ситуация', 'wrapStep': 'На льду: объезд ворот', 'rebStart': 'На льду: добивание', 'soShot': 'Буллиты', 'soResult': 'Буллиты: итог', 'setSeg': 'Начало периода: большинство, меньшинство, пустые ворота',
 'shoot': 'На льду: бросок', 'deed': 'На льду: заряд характера', 'matchTips': 'Подсказки перед матчем', 'capSit': 'На льду: подпись ситуации', 'capSer': 'Подпись серии', 'nvMissed': 'На льду: подсказка новичку',
 'useWord': 'На льду: «своё слово»', 'celeAsk': 'После первого гола: выбор празднования', 'draw': 'На льду: надписи на площадке', 'startMatch': 'Начало матча', 'marks0': 'Итог матча: отметки', 'rebuildMatchDom': 'На льду: табло и шкалы',
 'uiMatchDom': 'На льду: табло', 'uiWho': 'На льду: кто кричит со скамейки', 'uiWordWho': 'На льду: чьё слово', 'uiCoachName': 'Имя тренера на льду', 'barkDraw': 'На льду: крик со скамейки', 'coachDraw': 'На льду: тренер у борта',
 'iceDraw': 'Решение прямо на льду', 'icePick': 'Решение прямо на льду: итог', 'lastAttack': 'Последняя атака матча', 'crowdNick': 'Трибуны кричат прозвище', 'nickChant': 'Трибуны кричат прозвище по слогам',
 'settingsDraw': 'Экран «НАСТРОЙКИ»', 'settings': 'Экран «НАСТРОЙКИ»', 'finish': 'Экран итога матча', 'brief': 'Карточка перед матчем', 'life': 'Экран «В НАСТОЯЩЕЙ ЖИЗНИ»', 'worldAfter': 'Между матчами: что изменилось',
 'worldLines': 'Шкалы мира (доверие, раздевалка, репутация)', 'pathEnd': 'Итог пути', 'pre1a': 'Первый запуск: выбор игрока', 'matchList': 'Список матчей', 'world': 'Экран «МЕЖДУ МАТЧАМИ»', 'saveCode': 'Экран переноса прогресса',
 'parentInfo': 'Экран «ДЛЯ РОДИТЕЛЕЙ»', 'parentGate': 'Вход в экран «ДЛЯ РОДИТЕЛЕЙ»', 'quit': 'Пауза в матче', 'skAfter': 'После матча: совет по навыкам', 'decide': 'Экран решения', 'chose': 'После решения',
 'values': 'Выбор черт характера', 'review': 'Разбор матча', 'starsScreen': 'Экран «ШКАФЧИК»', 'home': 'Раздевалка (главное меню)', 'offerAsk': 'Предложение Деда перед матчем', 'chain20': 'Матч на следующий день',
 'chipsOf': 'Значки шкал', 'leagueTable': 'Таблица лиги', 'pathEndNew': 'Итог пути', 'nickWhy': 'Почему у героя такое прозвище', 'lossWhy': 'Почему проиграли', 'storyHtml': 'Экран «ИСТОРИЯ» (ролики и сцены)',
 'keepNote': 'Уговор перед матчем', 'invHtml': 'Шкафчик: вещи', 'notesHtml': 'Блокнот', 'skills': 'Экран навыков', 'hud': 'Верхняя строка экрана', 'pzList': 'Пауза: список', 'pzRows': 'Пауза: финт и празднование',
 'hornScreen': 'Экран «СИРЕНА»', 'paperMake': 'Утренняя газета', 'paperScreen': 'Утренняя газета', 'paperImg': 'Утренняя газета (картинка)', 'filmCards': 'Фильм сезона', 'rewEnd': 'Перемотка «А если бы»',
 'calmDraw': 'Пауза-передышка на льду', 'innerDraw': 'Внутренний лёд', 'nightAsk': 'Ночной двор', 'nightEnd': 'Ночной двор', 'duelDone': 'Дуэль буллитов: итог', 'duelPaint': 'Дуэль буллитов', 'dkPaint': 'Коронный финт (показ)',
 'friendScreen': 'Экран «С ДРУГОМ»', 'labScreen': 'Экран финтов', 'bookScreen': 'Книга находок', 'introNext': 'Знакомство с героями', 'testScreen': 'Экран «ХОД ТЕСТА»', 'dedScreen': 'Путь Деда: экран истории', 'dedHubScreen': 'Путь Деда: выбор истории',
 'airDone': 'Аэрохоккей: итог', 'airPaint': 'Аэрохоккей: надписи', 'airIntro': 'Аэрохоккей: вход', 'dailyScreen': 'Матч дня', 'dailyEnd': 'Матч дня: итог', 'chrScreen': 'Экран «ХАРАКТЕР»', 'chrCard': 'Карточка характера',
 'weekScreen': 'Экран «НЕДЕЛЯ»', 'wkLine': 'Неделя: реплики', 'yardEnd': 'Двор на рекорд: итог', 'tsetGo': 'Наборы для теста', 'tsetAsk': 'Вопросы тестеру после набора', 'tsetAns': 'Вопросы тестеру', 'anyScreen': 'Экран «ДЛЯ ТЕСТА: ЛЮБОЙ МАТЧ»',
 'proPaint': 'Пролог (мультик до первого матча)', 'proPlay': 'Ролик между путями', 'u3GkText': 'На льду: подпись вратаря', 'u3So': 'Буллиты: табло', 'simRun': 'Боты-тестировщики (служебное)'}
FDESC.update({'pxTalk2': 'Раздевалка путей 2 и 3: разговоры героев перед следующим матчем', 'pxHub': 'Раздевалка путей 2 и 3', 'pxFinFix': 'Итог финального матча пути 2', 'reelPaint': 'Мультик между путями', 'homeLines': 'Раздевалка: реплики героев', 'px39Vouch': 'Матч 39: Шеф спрашивает про Штангу', 'ask': 'Решение на скамейке', 'px40End': 'Финал пути 2, матч 40', 'pxFameTxt': 'Шкала славы', 'pxAbout': 'Карточка перед матчем', 'scnInset': 'Сцена: вставка-подсказка', 'pxWho': 'Кто предлагает (плашка)', 'heroNick': 'Прозвище героя', 'p3Sum': 'Итог пути 3', 'fx3Result': 'Итог матча: внутренний лёд', 'worldBrief': 'Карточка перед матчем: с чем ты выходишь', 'modeNote0': 'Итог матча: четвёртая звезда', 'pxNick': 'Прозвище героя', 'pxSerTxt': 'Серия: подпись', 'mirLine': 'Экран «ЗЕРКАЛО»', 'go': 'Начало периода', 'px32Txt': 'Карточка перед матчем 32', 'story912': 'Карточки матчей 9-12', 'p3GoalSay': 'На льду: гол в пути 3', 'p3Meteor': 'На льду: кнопка «Метеор»', 'p3About': 'Карточка перед матчем пути 3', 'p3BtnCap': 'На льду: подпись кнопки «Метеор»', 'netNick': 'Игра по сети: имя игрока', 'netTabHtml': 'Игра по сети: таблица', 'px40Why': 'Итог матча 40: почему так вышло', 'pxStatRow': 'Итог пути: строки статистики', 'pxDoorTag': 'Матч 40: плашка', 'pxBarkL': 'На льду: кто кричит со скамейки', 'pxGiftRows': 'Слава: подарки', 'pxScaleFix': 'Шкалы: подписи', 'px40Goals': 'Итог матча 40', 'pxFameRow': 'Слава: строка', 'scnDecided': 'Сцена: после решения', 'hub': 'Раздевалка', 'cineShow': 'Сцена: подсказка', 'scnShow': 'Сцена: подсказка', 'coachNm': 'Имя тренера', 'extrasRun': 'Итог матча: значки', 'm.pre': 'Перед матчем: решение', 'm9.pre': 'Перед матчем: решение'})
VARDESC = {'TRUTH39': 'Матч 39: правда в раздевалке', 'REEL1': 'Мультик между путями', 'REEL2': 'Мультик между путями', 'REEL3': 'Мультик между путями', 'SKILLS': 'Навыки', 'ITEMS': 'Шкафчик: подарки', 'CITY': 'Города клубов', 'TIPS': 'Подсказки на льду', 'PLAYTIP': 'Игровые ситуации: подсказки', 'ONE': 'Обучение управлению',
 'VALUES': 'Черты характера', 'DEEDS': 'Черты характера по поступкам', 'HINT': 'Как зарядить характер', 'SHORT': 'Как зарядить характер (коротко)', 'GEST': 'Сброс: движение', 'WORD': 'Сброс: слово', 'CELE': 'Празднования гола',
 'PZC': 'Празднования: описание', 'REV': 'Разбор матча', 'MATCHES': 'Матчи', 'GKKIND': 'Типы вратарей', 'VMEAN': 'Черты характера: что значит', 'DSTORY': 'Путь Деда', 'DWCAP': 'Путь Деда: подписи к фото', 'DEDQ': 'Мини-сцена «Теперь ты Дед»: подсказки Новенькому со скамейки',
 'FEARS': 'Страхи (внутренний лёд)', 'NIGHTS': 'Ночной двор: находки', 'DEKES': 'Финты', 'DNAMES': 'Названия своего финта', 'PNAMES': 'Названия схем планшета', 'FTN': 'Ход теста: названия фишек', 'FB5': 'Сообщить о проблеме: варианты',
 'TSETS': 'Наборы для теста', 'TANS': 'Анкета тестера: ответы', 'TTRY': 'Наборы для теста: «попробуй»', 'TNOTE': 'Наборы для теста: пояснение', 'PROS': 'Пролог', 'TSP2': 'Наборы для теста пути 2', 'CELN': 'Празднования гола',
 'LSRULE': 'Уроки путей 2 и 3: правило', 'LSAUTO': 'Уроки: подсказка', 'LSWHY': 'Уроки: зачем это было', 'SHOWS': 'Картинки-подсказки', 'SHTIP': 'Картинки-подсказки', 'RULES': 'Правила матчей (картинки)', 'LIFEF': '«В настоящей жизни»',
 'PXSYL': 'Прозвища по слогам', 'PXB': 'Крики со скамейки', 'PXSHEF': 'Крики тренера Шефа', 'GIFTS': 'Подарки славы', 'FLASH': 'Вспышки памяти', 'PXREC': 'Рекорды', 'ROUND': 'Раунды плей-офф', 'LOSTWHY': 'Почему проиграли',
 'SKIPWHY': 'Почему пропустил', 'SZL': 'Лиги режима «Сезон за сезоном»', 'SZT': 'Команды режима «Сезон за сезоном»', 'SZEV': 'События режима «Сезон за сезоном»', 'CHR': 'Характеры героя', 'CHV': 'Черты и характеры', 'DMON': 'Месяцы (дата)',
 'NGEST': 'Сеть: жесты сопернику', 'HORN': 'Сирена: звуки', 'star3': 'Условие третьей звезды'}
KEYDESC = {'about': 'карточка перед матчем', 'pre': 'перед матчем: сцена или решение', 'post': 'после матча', 'o': 'вариант ответа', 'opts': 'вариант решения', 'q': 'вопрос решения', 'vals': 'варианты',
 'name': 'название', 'team': 'команда соперника', 'rival': 'вратарь соперника', 'apply': 'итог решения (строка в списке изменений)', 'star3': 'условие третьей звезды', 'lines': 'реплика сцены', 'make': 'реплика сцены (зависит от игры)',
 'rule': 'правило', 'fin': 'итог', 'title': 'заголовок', 'label': 'подпись кнопки', 'w': 'после победы', 'l': 'после поражения', 'dots': 'метки над шкалами', 'h': 'заголовок', 'pro': 'пролог истории', 'rv': 'соперник',
 'notes': 'блокнот', 'tag': 'бирка', 'up': 'шкала выросла', 'dn': 'шкала уменьшилась', 'eq': 'шкала не изменилась', 'aDn': 'итог игры', 'aUp': 'итог игры', 'aEq': 'итог игры', 'life': '«В настоящей жизни»', 'why': 'пояснение',
 'how': 'как играть', 'plus': 'плюс', 'minus': 'минус', 'nick': 'прозвище', 'gen': 'прозвище в родительном падеже («у Тихого»)', 'mid': 'середина', 'end': 'конец', 'r': 'реплика', 't': 'заголовок', 'p': 'текст', 'b': 'текст', 'n': 'название'}
SKIND = {'a': 'перед матчем', 'b': 'после матча', 'c': 'после решения в матче', 'm': 'сцена характера к матчу', 'k': 'сцена характера к матчу'}
SPK = {'you': 'Герой (ТЫ)', 'sht': 'Штанга', 'bat': 'Батя', 'ded': 'Дед', 'anya': 'Аня', 'pr': 'Принц', 'kor': 'Король', 'kep': 'Кэп', 'shef': 'Шеф', 'mal': 'Малой (мальчик в пути 3)', 'prez': 'Президент',
       'dt': 'Герой, теперь тренер (ТЫ)', 'otc': 'Отец', 'd0': 'Тихий', 'd1': 'Порох', 'd2': 'Трибуна'}
TESTF = {'fmt', 'logs', 'testScreen', 'tsetGo', 'tsetAsk', 'tsetAns', 'tsetList', 'tsetDue', 'tsetMark', 'anyScreen', 'anyGo', 'simRun', 'cloudNote', 'fbPick', 'fbName', 'fbBox', 'fbOpen', 'ownRow', 'ownLoad', 'ownAdd', 'ownPaint', 'scr5', 'fx5Act'}
TESTV = {'TSETS', 'TANS', 'TTRY', 'TNOTE', 'TSP2', 'TSAVE', 'FB5', 'FTN'}
ICEF = set('''update between benchFirst miss fightDraw fightTap fightStep useCore segNote playStep playAnn playStart playPass playDraw playBack wrapStep rebStart soShot soResult setSeg shoot deed matchTips capSit capSer nvMissed
useWord draw startMatch rebuildMatchDom uiMatchDom uiWho uiWordWho uiCoachName uiCard uiPlanLine uiPlanQuiet barkDraw coachDraw iceDraw icePick lastAttack crowdNick nickChant fxDraw zoneK fxSeg rageTap judgeCall judgeEnd fxGoal
innerDraw innerEnd calmDraw mirUpd mirStart fx2Draw fx3Draw fx3Pre fx4Draw dkPaint dekeUse fx4Hold fx4Down fx4Post u3GkText u3So u3You u3Gk pzList pzRows quit dedDraw dedShow dedEnd fearPanel fearLines rewStart celeAsk kick'''.split())
ICEV = {'TIPS', 'PLAYTIP', 'ONE', 'PXB', 'PXSHEF', 'DEDQ', 'FEARS', 'PZC'}

def varsOf(it): return [p[4:] for p in it['propPath'] if p.startswith('var ')] + [p.split('.')[0].split('[')[0] for p in it['propPath'] if p.endswith('=')]
def keysOf(it): return [p for p in it['propPath'] if not p.startswith('var ') and not p.endswith('=')]

def mid_of(it):
    m = mod(it['start'])
    if m == 'ded-next.js': return None, ''
    for o in it['objs']:
        if isinstance(o.get('id'), int) and 1 <= o['id'] <= 60: return o['id'], 'obj'
    if it['sceneKey']:
        n = int(re.match(r'\d+', it['sceneKey']).group(0))
        if 1 <= n <= 60: return n, 'scene'
    for k in reversed(keysOf(it)):
        if k.isdigit() and 1 <= int(k) <= 60 and not ({'CIDM', 'POOLOPEN', 'INM', 'LAD'} & set(varsOf(it))): return int(k), 'key'
    for v in varsOf(it):
        mm = re.match(r'^(?:m|l|PX|TRUTH|px)(\d+)$', v)
        if mm and 1 <= int(mm.group(1)) <= 60: return int(mm.group(1)), 'cond'
    for f in it['funcs']:
        mm = re.search(r'(\d\d)', f)
        if mm and 21 <= int(mm.group(1)) <= 60: return int(mm.group(1)), 'cond'
    for c in it['condIds']:
        if 1 <= c <= 60: return c, 'cond'
    return None, ''
def path_of(n): return 'Путь 1' if n <= 20 else 'Путь 2' if n <= 40 else 'Путь 3'

def sheet_of(it, text):
    m = mod(it['start']); f = it['funcs'][0] if it['funcs'] else ''; F = set(it['funcs']); V = set(varsOf(it))
    if (F & TESTF) or (V & TESTV) or m == 'fx5-next.js' and ('ХОД ТЕСТА' in text): return 'Тесты и служебное', ''
    if re.search(r'\bТЕСТ|ДЛЯ ТЕСТА|тестиров|тестер|Наблюдатель|ведущ\w+ теста', text) and (F & {'settings', 'settingsDraw', 'tg'} or m in ('fx5-next.js', 'fx6-next.js') or 'ТЕСТ' in text): return 'Тесты и служебное', ''
    if m == 'ded-next.js': return 'Путь Деда', ''
    n, how = mid_of(it)
    if m == 'p3-next.js': return 'Путь 3', ''
    if (F & ICEF or V & ICEV) and how in ('', 'cond') and not it['sceneKey']: return 'Лёд и скамейка', ''
    if n: return path_of(n), ''
    if m == 'scenes-next.js' and (it['sceneKey'] or 'var DATA' in it['propPath'] or it['speaker']): return 'Путь 1', ''
    if m == 'fx6-next.js' and (F & {'proPaint', 'proPlay', 'proDots'} or 'PROS' in V): return 'Путь 1', ''
    if m == 'p3-next.js': return 'Путь 3', ''
    if F & ICEF or V & ICEV: return 'Лёд и скамейка', ''
    if m in ('paths-next.js', 'scenes23-next.js', 'lessons-next.js') and (it['speaker'] or m != 'lessons-next.js'): return 'Интерфейс', 'Раздел не определён: общий код путей 2 и 3.'
    return 'Интерфейс', ''

def where_of(it, sheet):
    m = mod(it['start']); f = it['funcs'][0] if it['funcs'] else ''; V = varsOf(it); K = keysOf(it)
    o0 = {}
    for o in it['objs']:
        for k, v in o.items(): o0.setdefault(k, v)
    role = ''
    for k in reversed(K):
        if k in KEYDESC: role = KEYDESC[k]; break
    if it['dstory']:
        nick = next((o['nick'] for o in it['objs'] if 'nick' in o), '')
        step = next((o['t'] for o in it['objs'] if 't' in o and 'nick' not in o), '')
        r = 'Путь Деда, история «%s»' % nick if nick else 'Путь Деда'
        if step: r += ', игра «%s»' % step
        if K and K[-1] == 'o': r += ', ' + ('вариант ответа тренера' if it['arrIdx'] == 0 else 'что было после этого ответа' if it['arrIdx'] == 3 else 'ответ')
        elif K and K[-1] == 'sc' and it['speaker']: r += ', сцена перед игрой'
        elif role: r += ', ' + role
        return r
    if it['sceneKey']:
        k = it['sceneKey']; n = re.match(r'\d+', k).group(0); s = k[len(n):]
        t = next((o['title'] for o in it['objs'] if 'title' in o), '')
        r = 'Сцена %s%s' % (k, ' «%s»' % t if t else '') + (', %s %s' % (SKIND.get(s[:1], 'к матчу'), n))
        if it['speaker']: r += ', реплика'
        elif role: r += ', ' + role
        return r
    n, how = mid_of(it)
    if n and how == 'obj':
        nm = next((o['name'] for o in it['objs'] if 'name' in o and isinstance(o.get('id'), int)), '')
        r = 'Матч %d%s' % (n, ' «%s»' % nm if nm and nm != it['txt'] else '')
        if role: r += ', ' + role
        if it['speaker']: r += ', реплика'
        return r
    base = FDESC.get(f) or next((VARDESC[v] for v in V if v in VARDESC), '') or (('Экран «%s»' % it['fnScreen']) if it['fnScreen'] else '') or MODDESC.get(m, 'Игра')
    if it['fnScreen'] and FDESC.get(f) and it['fnScreen'] not in base: base += ' (экран «%s»)' % it['fnScreen']
    if n: base += ', матч %d' % n
    if role and role not in base: base += ', ' + role
    return base

def ph_desc(p):
    s = p['src']; lv = p['leaves']
    if lv and p['plural']: return 'окончание или слово по числу: ' + ' / '.join('«%s»' % x for x in lv[:4]) + '. Переводчику достаточно форм one/other'
    if lv: return 'одно из: ' + ' / '.join('«%s»' % x[:40] for x in lv[:5]) + (' и др.' if len(lv) > 5 else '')
    if re.fullmatch(r'\d+(\.\d+)?', s.strip()): return 'число'
    if '?' in s and ':' in s: return 'кусок, который игра вставляет при условии (может быть пустым); его текст дан отдельной строкой'
    if re.search(r'pips|gpips', s): return 'значки шкалы (кружки), не текст'
    if re.search(r'Html|Row\(|Note\(|Lbl\(|cloudNote|Box\(', s): return 'блок, собранный в другом месте; его строки даны отдельно'
    if re.search(r'^p\(|per\b|pct|%', s): return 'проценты, число'
    if re.search(r'CHR\[', s): return 'плюс или минус характера (строки «Характер героя» даны отдельно)'
    if re.search(r'dayName|DMON', s): return 'день или месяц'
    if re.search(r'mirNm', s): return 'название черты в зеркале'
    if re.search(r'\bcode\b', s): return 'код из букв и цифр'
    if re.search(r'^(nm|nk|name|he|who|w)$|\.nick|\.gen|Nick', s.strip()): return 'имя или прозвище героя'
    if re.search(r'(^|\.)(r?id|N|far|nx|i)$|\.id\b', s.strip()): return 'номер матча или порядковый номер'
    rules = [(r'team|TEAM|PX_TOP|PX_LOW|PX_NEW|rv\b', 'название команды'), (r'cityOf', 'город команды, например « из Ледогорска»'), (r'heroNick|nick', 'прозвище героя'),
             (r'S\.name|pick\.name', 'имя, которое ввёл игрок'), (r'S\.num|\.num\b', 'номер игрока'), (r'coachNm|uiCoachName|coach', 'имя тренера (Дед или другой)'),
             (r'\.name\b', 'название (матча, предмета или героя)'), (r'gkKind|rival', 'вратарь соперника'), (r'esc\(|\.t\b|\.txt|\.text|msg|line', 'текст, собранный в другом месте'),
             (r'\.toFixed|Math\.|\bn\b|cnt|count|sec|\.length|\bn\d|score|you|riv|\bw\b|\bl\b|stars|pts', 'число')]
    for rx, d in rules:
        if re.search(rx, s): return d
    return 'подставляет игра (значение из кода: ' + s[:60] + ')'

def clean(s):
    s = H.unescape(s)
    s = re.sub(r'^[^<А-Яа-яЁё\u0001]*">', '', s)
    return s.strip()

# ---------- сбор ----------
EN.sort(key=lambda a: -len(a[0]))
def tr(t):
    e = t.strip()
    for k, v in EN:
        if len(k) <= 3:
            if e == k: t = t.replace(k, v); break
        elif k in t: t = v.join(t.split(k))
    return t

U = collections.OrderedDict(); skipped = collections.Counter()
for it in R:
    V = set(varsOf(it))
    if 'EN' in V or 'HP' in V: skipped['словарь EN/HP'] += 1; continue
    if it['skip'] in ('compare', 'search', 'console', 'log'): skipped[it['skip']] += 1; continue
    for kind, s, tag in segs(it['txt']):
        s = clean(s)
        plain = MK.sub('', s)
        if not CYR.search(plain): continue
        if it['skip'] == 'key': skipped['key'] += 1; key_only = True
        else: key_only = False
        phs = it['ph']; used = [int(x) for x in MK.findall(s)]
        names = {}; cnt = collections.Counter()
        for i in used:
            nm = phs[i]['name'];
            nm = re.sub(r'\d+$', '', nm) or 'x'; cnt[nm] += 1; names[i] = nm if cnt[nm] == 1 else nm + str(cnt[nm])
        disp = MK.sub(lambda m: '{' + names[int(m.group(1))] + '}', s)
        key = MK.sub('{}', s)
        rec = U.get(key)
        place = None
        if rec is None:
            sheet, note0 = sheet_of(it, plain)
            rec = U[key] = dict(ru=disp, sheet=sheet, notes=[note0] if note0 else [], where=[], who=set(), src=[], kind=kind, tag=tag, it=it, phs=[(names[i], phs[i]) for i in used], keyonly=key_only, n=0)
        elif rec['keyonly'] and not key_only:
            sheet, note0 = sheet_of(it, plain); rec.update(sheet=sheet, it=it, keyonly=False, tag=tag, kind=kind, notes=[note0] if note0 else [])
        elif not key_only and rec['sheet'] in ('Интерфейс', 'Лёд и скамейка'):
            sheet, note0 = sheet_of(it, plain)
            if sheet.startswith('Путь') or (rec['sheet'] == 'Интерфейс' and sheet != 'Интерфейс'): rec.update(sheet=sheet, notes=[note0] if note0 else [])
        rec['n'] += 1
        if not key_only: rec.setdefault('allsheets', set()).add(sheet_of(it, plain)[0])
        w = where_of(it, rec['sheet'])
        if kind.startswith('attr'): w += ' (подпись для экранного диктора, %s)' % kind[5:]
        if w not in rec['where']: rec['where'].append(w)
        if it['speaker']:
            sp = it['speaker']
            if mod(it['start']) == 'ded-next.js':
                if sp == 'ded': spn = 'Герой, теперь тренер (ТЫ)'
                elif sp == 'mal':
                    nick = next((o['nick'] for o in it['objs'] if 'nick' in o), '')
                    spn = 'Мальчик истории (%s)' % nick if nick else 'Мальчик истории'
                else: spn = SPK.get(sp, sp)
            else: spn = SPK.get(sp, sp)
            rec['who'].add(spn)
        sw = where_src(it)
        if sw not in rec['src']: rec['src'].append(sw)
U = {k: v for k, v in U.items() if not v['keyonly']}
for v in U.values():
    ps = {x for x in v.get('allsheets', ()) if x.startswith('Путь')}
    if len(ps) >= 2:
        v['sheet'] = 'Интерфейс'; v['notes'] = ['Встречается в нескольких путях: ' + ', '.join(sorted(ps)) + '.']
print('уникальных', len(U), 'пропущено', dict(skipped))
json.dump({k: dict(v, it=None, who=sorted(v['who']), allsheets=sorted(v.get('allsheets', ()))) for k, v in U.items()}, open(T + '/u.json', 'w'), ensure_ascii=False)
exec(open(T + '/xlsx_part.py', encoding='utf-8').read())
