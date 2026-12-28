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

Режим «картинки отдельными файлами» (19.12.2026): SEASON_FILES=1 python3 tools/vykladka/mk_tester.py 100 <папка>
Пишет <папка>/index.html, <папка>/img/ (картинки и атласы) и <папка>/fonts/; те же проверки плюс:
в html нет data: картинок и шрифтов, все пути из таблицы картинок есть в папке, файлов не больше 255,
всего меньше 256 МБ. Публикуется index.html, а img/ и fonts/ идут через files.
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
    files = os.environ.get('SEASON_FILES') == '1'
    env.pop('ONLY_P2', None); env.pop('SEASON_EN', None); env.pop('SEASON_GIFT_TEST', None)
    subprocess.check_call([sys.executable, os.path.join(app, 'build_next.py')], env=env, cwd=app)
    page = open(os.path.join(out, 'season-next.html'), encoding='utf-8').read()
    # тестерам всё открыто сразу (решение владельца 27.12.2026): клюшки и краги нырка без условий; двор открыт флагом YD_ALL
    g0 = 'function dv6Open1(it) { return !it.need || dv6Have(it.need[0]) >= it.need[1]; }'
    gear = g0 in page
    page = page.replace(g0, 'function dv6Open1(it) { return true; }')
    extra = []
    if files:
        # текстуры моделей нырка (Blender) вшиты в таблицу DVBL как data:, выносим в img/bl-NN.png: код нырка берёт их через im.src
        import base64
        def _out(m):
            name = 'img/bl-%02d.png' % len(extra); extra.append(name)
            open(os.path.join(out, name), 'wb').write(base64.b64decode(m.group(1).replace(' ', '')))
            return '"' + name + '"'
        page = re.sub(r'"data:image/png;base64,([A-Za-z0-9+/= ]+)"', _out, page)
        print('текстуры нырка отдельными файлами:', len(extra))
    bad = []
    if not gear: bad.append('не нашёл условие открытия клюшек и краг')
    if 'var YD_ALL = true;' not in page: bad.append('двор не открыт (YD_ALL)')
    if 'var VER5 = %s,' % ver not in page: bad.append('нет VER5 = %s в сборке' % ver)
    if 'function dedOpen() { return false; }' not in page: bad.append('путь Деда не закрыт (нет ONLY_P3)')
    if 'var TP2 = true,' not in page: bad.append('наборы пути 2 для тестеров выключены')
    if not re.search(r'DN_SERVER = \{\s*ready: false', page): bad.append('сервер «Матча дня» подключён')
    if '\u2014' in page: bad.append('длинное тире')
    size = len(page.encode('utf-8'))
    if size >= 32 * 1024 * 1024: bad.append('больше 32 МБ')
    if files:
        if re.search(r'data:(image|font)/', page): bad.append('в html остались data: картинки или шрифты')
        import json
        m = re.search(r'window\.__assets = (\{.*?\});\nwindow\.__assetsPack = (\[.*?\]);</script>', page)
        if not m: bad.append('нет таблицы картинок')
        else:
            paths = set(json.loads(m.group(1)).values()) | {a['f'] for a in json.loads(m.group(2))}
            paths |= set(re.findall(r'url\("(fonts/[^"]+)"\)', page))
            paths |= set(extra)
            miss = [q for q in paths if not os.path.exists(os.path.join(out, q))]
            if miss: bad.append('нет файлов: ' + ', '.join(miss[:5]))
            if len(paths) > 255: bad.append('файлов больше 255: %d' % len(paths))
            size += sum(os.path.getsize(os.path.join(out, q)) for q in paths if os.path.exists(os.path.join(out, q)))
            if size >= 256 * 1024 * 1024: bad.append('больше 256 МБ')
    if bad: sys.exit('НЕ ГОТОВО: ' + '; '.join(bad))
    if files:
        for f in ('season-next.html', 'test-next.html', 'check-next.js'):
            if os.path.exists(os.path.join(out, f)): os.remove(os.path.join(out, f))
        dst = os.path.join(out, 'index.html'); open(dst, 'w', encoding='utf-8').write(page)
        print('готово:', dst, '+ img/ и fonts/: %d файлов, всего %.2f МБ' % (len(paths) + 1, size / 1048576)); return
    dst = os.path.join(out, 'tester-%s.html' % ver)
    open(dst, 'w', encoding='utf-8').write(page)
    print('готово:', dst, '%.2f МБ' % (size / 1048576))

if __name__ == '__main__':
    main()
