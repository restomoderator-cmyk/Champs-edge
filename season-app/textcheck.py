"""Самопроверка текстов копии игры. Запуск: python3 build_next.py && python3 textcheck.py"""
import re, sys
t = open('season-next.html', encoding='utf-8').read()
# вшитые картинки и звуки (base64) текстом не считаются: в них буквы складываются случайно
import re as _re
t = _re.sub(r'data:[a-z]+/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+', '', t)
# слалом и квиз с банком вопросов это отдельные модули (patch-r15.py), у них свои проверки slalomcheck.js и quizcheck.js.
# В квизе имена легенд и турниров разрешены владельцем только текстом, поэтому правила про адреса, лиги и «девятку» идут по игре без этого блока
full = t; t = _re.sub(r'<script>window\.__quizQuestions = .*?</script>', '', t, flags=_re.S)
# двор и мини-игры (patch-dvor.py) тоже отдельный блок. В нём по решению владельца от 14 декабря разрешено одно обращение наружу: погода двора по геолокации
# (после вопроса игроку, грубые координаты, только служба погоды). Всё остальное в игре по-прежнему без сети. Сборка SEASON_GEO=0 идёт без этого куска
_yd = _re.search(r'<script>/\*YARD-MODULES\*/.*?/\*YARD-MODULES-END\*/</script>', t, flags=_re.S); yard = _yd.group(0) if _yd else ''
if _yd: t = t.replace(yard, ''); full = full.replace(yard, '')
js = t[t.index('<script>'):]
bad = 0
def check(name, ok, detail=''):
    global bad
    if not ok: bad += 1
    print(('ok   ' if ok else 'FAIL ') + name + ((' [' + detail + ']') if detail else ''))
check('нет длинного тире', chr(8212) not in full)
check('нет внешних адресов', not re.search(r'https?://', t))
check('нет сетевых вызовов', not re.search(r'fetch\(|XMLHttpRequest|sendBeacon',  full))
check('нет уведомлений и геолокации', not re.search(r'Notification|geolocation',  full))
_urls = re.findall(r'https?://[^\s\'"<>]+', yard); _geo = len(re.findall(r'navigator\.geolocation\.getCurrentPosition', yard))
check('двор: наружу только погода (один адрес службы погоды, одно обращение, один запрос геолокации) или ничего', all(u.startswith('https://api.open-meteo.com/v1/forecast?') for u in _urls) and len(_urls) <= 1 and len(re.findall(r'fetch\(', yard)) <= 1 and _geo <= 1 and not re.search(r'XMLHttpRequest|sendBeacon|Notification', yard), 'погода по геолокации в сборке: ' + ('есть (вопрос юристу открыт)' if _geo else 'нет'))
dev = re.findall(r"[^'\"<>]{0,40}[Дд]евятк[^'\"<>]{0,30}", js)
check('слово «девятка» только про бросок в угол', all('ДЕВЯТКА!' in d or '//' in d for d in dev), '; '.join(d.strip() for d in dev if 'ДЕВЯТКА!' not in d and '//' not in d)[:200])
real = ['НХЛ', 'КХЛ', 'МХЛ', 'ВХЛ', 'NHL', 'KHL', 'Кубок Стэнли', 'Кубок Гагарина', 'Олимпи']
found = [w for w in real if w in js]
check('нет названий реальных лиг и турниров', not found, ', '.join(found))
price = re.findall(r'\d+\s?(?:₽|руб|\$|USD|€|шек)', js)
check('нет цен', not price, ', '.join(price))
teams = sorted(set(re.findall(r"team: '([^']+)'", js) + re.findall(r"pool\(\d+, '[^']+', '([^']+)'", js) + re.findall(r"var TEAM = '([^']+)'", js)))
cities = sorted(set(re.findall(r"': '([А-ЯЁ][а-яё]+(?:[- ][А-ЯЁ][а-яё]+)?)'\s*[,}]", js[js.index('var CITY'):js.index('function cityOf')])))
rivals = sorted(set(re.findall(r"rival: '([^']+)'", js) + re.findall(r"pool\(\d+, '[^']+', '[^']+', '([^']+)'", js) + re.findall(r"name: '(Зеркало|Часы|Стена)'", js)))
open('docs/nazvaniya-komand.md', 'w', encoding='utf-8').write(
    '# Названия в игре: проверить на совпадения\n\nСписок собран автоматически из сборки (`python3 textcheck.py`). Все названия придуманы и не проверялись на совпадение с настоящими командами, включая детские, любительские и зарубежные.\n\n## Команды\n\n'
    + '\n'.join('- ' + x for x in teams) + '\n\n## Города (вымышленные)\n\n' + '\n'.join('- ' + x for x in cities) + '\n\n## Типы вратарей (характеры, не люди)\n\n' + '\n'.join('- ' + x for x in rivals)
    + '\n\n## Что проверить\n\n- Нет ли клуба с таким названием в хоккее, особенно в юношеских лигах.\n- Нет ли настоящего города или посёлка с таким названием.\n- Нет ли зарегистрированного товарного знака в играх и спорте.\n- Не читается ли название как намёк на настоящий клуб.\n- Название самой игры «Сезон» и программы на экране для родителей.\n')
print('команд:', len(teams), '| вратарей:', len(rivals))
print('PASS' if not bad else 'FAIL: %d' % bad); sys.exit(1 if bad else 0)
