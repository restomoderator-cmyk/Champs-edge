"""Сборка страницы для тестеров (ссылка тестеров, артефакт MFMwjio7ZN91VzFVXVsjYm).

Как было с версиями 96 и 99: тестерская страница это обычная сборка ONLY_P3=1
(пути 1-3, без пути Деда) без всякой дополнительной обёртки. Сохранение в облако
(window.claude.use('db')), выгрузка файла (downloads), игра по сети (room) и имя
игрока (user) живут в самой игре (fx5-next.js, net-next.js и др.); возможности
db/downloads/room/user уже объявлены у артефакта и при публикации без
capabilities сохраняются. Проверено 18 декабря 2026: опубликованная версия 99
совпадает с `ONLY_P3=1 python3 build_next.py` на коммите b9571fc байт в байт
(кроме перевода строки в конце).

Запуск:  python3 tools/vykladka/mk_tester.py 100 <папка>
Пишет <папка>/tester-<версия>.html и проверяет:
  - номер версии VER5 в fx5-next.js совпадает с заданным (его видно в журнале теста
    и он пишется в сохранение, отзывы и короткий код);
  - путь Деда закрыт (dedOpen() { return false; }), наборы пути 2 включены;
  - сервер «Матча дня» не подключён (DN_SERVER ready: false);
  - нет длинного тире, размер меньше 32 МБ.
Публикация: Artifact publish, url тестеров, БЕЗ capabilities и contract.
"""
import os, re, subprocess, sys

here = os.path.dirname(os.path.abspath(__file__))
app = os.path.dirname(os.path.dirname(here))  # season-app

def main():
    if len(sys.argv) < 3:
        sys.exit('python3 tools/vykladka/mk_tester.py <версия> <папка>')
    ver, out = sys.argv[1], os.path.abspath(sys.argv[2])
    os.makedirs(out, exist_ok=True)
    fx5 = open(os.path.join(app, 'fx5-next.js'), encoding='utf-8').read()
    m = re.search(r'var VER5 = (\d+)', fx5)
    if not m or m.group(1) != ver:
        sys.exit('VER5 в fx5-next.js = %s, а выкладываем %s: сначала поправь номер' % (m and m.group(1), ver))
    env = dict(os.environ, ONLY_P3='1', SEASON_OUT=out)
    env.pop('ONLY_P2', None); env.pop('SEASON_EN', None); env.pop('SEASON_GIFT_TEST', None)
    subprocess.check_call([sys.executable, os.path.join(app, 'build_next.py')], env=env, cwd=app)
    page = open(os.path.join(out, 'season-next.html'), encoding='utf-8').read()
    bad = []
    if 'var VER5 = %s,' % ver not in page: bad.append('нет VER5 = %s в сборке' % ver)
    if 'function dedOpen() { return false; }' not in page: bad.append('путь Деда не закрыт (нет ONLY_P3)')
    if 'var TP2 = true,' not in page: bad.append('наборы пути 2 для тестеров выключены')
    if not re.search(r'DN_SERVER = \{\s*ready: false', page): bad.append('сервер «Матча дня» подключён')
    if '\u2014' in page: bad.append('длинное тире')
    size = len(page.encode('utf-8'))
    if size >= 32 * 1024 * 1024: bad.append('больше 32 МБ')
    if bad: sys.exit('НЕ ГОТОВО: ' + '; '.join(bad))
    dst = os.path.join(out, 'tester-%s.html' % ver)
    open(dst, 'w', encoding='utf-8').write(page)
    print('готово:', dst, '%.2f МБ' % (size / 1048576))

if __name__ == '__main__':
    main()
