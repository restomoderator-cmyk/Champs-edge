# Английская версия (17 декабря): словарь en-data.json и модуль en-next.js встают в сборку, язык выбирается сам и запоминается.
# Запускается из build_next.py последним. Сборка только по-русски (как раньше): SEASON_EN=0 python3 build_next.py.
import os as _os, json as _json
p='mvp2.html';s=open(p,encoding='utf-8').read()
def fin(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
_d = _os.path.dirname(_os.path.abspath(__file__))
if _os.environ.get('SEASON_EN', '1') != '0':
    _e = open(_d + '/en-next.js', encoding='utf-8').read(); assert chr(8212) not in _e
    _a = s.index("  function tr(t) {\n    if (S.lang !== 'en' || !t) return t; t = String(t); if (TRC[t] != null)"); _b = s.index("  function hx(html) {", _a)
    s = s[:_a] + _e + s[_b:]
    fin("    if (S.lang === 'en') S.lang = 'ru';\n", "    if (S.lang !== 'en' && S.lang !== 'ru') { S.lang = enAuto(); enApply(); }\n")
    fin("if (tk === 'lang') S.lang = S.lang === 'en' ? 'ru' : 'en'; else", "if (tk === 'lang') { S.lang = S.lang === 'en' ? 'ru' : 'en'; enApply(); } else")
    fin("\n  pxHomeFix();\n  home();\n})();", "\n  enInit();\n  pxHomeFix();\n  home();\n})();")
    # сцены: реплика переводится целиком до разбивки на строки облачка и до «печатной машинки»
    fin("    function text(key, i) { return DATA[key].lines[i][1].replace('{name}', S.name ? S.name + '.' : 'Меня зовут...'); }",
        "    function text(key, i) { return tr(DATA[key].lines[i][1]).replace('{name}', S.name ? S.name + '.' : tr('Меня зовут...')); }")
    fin("    function bubble(c, text, name, hx, hy, kind, fs, low) {\n", "    function bubble(c, text, name, hx, hy, kind, fs, low) {\n      text = tr(text); name = tr(name);\n")
    fin("    function bubbleN(c, text, fs) { var n = 0, line = '';", "    function bubbleN(c, text, fs) { text = tr(text); var n = 0, line = '';")
    # даты: по-английски сначала месяц («December 17», вопрос переводчика UI-0926)
    fin("  function dayName(k) { return (k % 100) + ' ' + DMON[Math.floor(k / 100) % 100 - 1]; }", "  function dayName(k) { var m = Math.floor(k / 100) % 100 - 1; return S.lang === 'en' ? DMONE[m] + ' ' + (k % 100) : (k % 100) + ' ' + DMON[m]; }")
    # подпись под крупной надписью на льду: сначала перевод, потом разбивка на строки
    fin("  function uiSub(t) { cx.font", "  function uiSub(t) { t = tr(t); cx.font")
    # табличка «ВЫХОД НА ЛЁД» нарисована художницей по-русски: в английском поверх неё пишем TO THE ICE
    fin("if (!key && (im = img('room_sign_ru.png'))) c.drawImage(im, 97, 344);", "if (!key && (im = img('room_sign_ru.png'))) { c.drawImage(im, 97, 344); if (S.lang === 'en') { c.fillStyle = '#63c74d'; c.fillRect(100, 346, 120, 12); c.fillStyle = '#181425'; c.font = '8px \"Press Start 2P\", monospace'; c.textBaseline = 'top'; c.textAlign = 'center'; c.fillText('TO THE ICE', 160.5, 348); c.textAlign = 'left'; } }")
    # реклама на бортах нарисована по-русски («ГРАНИ ЧЕМПИОНОВ»): в английском вместо рисунка пишем текст CHAMPION'S EDGE
    fin("  function spImg(pos) { var q = SPONSOR[pos]; return q && q.img", "  function spImg(pos) { var q = SPONSOR[pos]; if (pos === 'boards' && S.lang === 'en') return null; return q && q.img")
    # рисунки с переносом строк: сначала перевод всей фразы, потом разбивка на строки (иначе в перевод попадают обрывки)
    fin("  function uiLines(text, maxW) { var ls = []; String(text == null ? '' : text).split(", "  function uiLines(text, maxW) { var ls = []; tr(String(text == null ? '' : text)).split(")
    fin("    function fit(s) { var ws = s.split(' '), L = [], cur = '', i, c;", "    function fit(s) { s = tr(s); var ws = s.split(' '), L = [], cur = '', i, c;")
    fin("    function wr(t, y, lh, mw) { var line = ''; t.split(' ')", "    function wr(t, y, lh, mw) { t = tr(t); var line = ''; t.split(' ')")
    fin("    function wrap(t, w, sz) { x.font = sz + 'px \"Press Start 2P\", monospace'; var ws = t.split(' ')", "    function wrap(t, w, sz) { t = tr(t); x.font = sz + 'px \"Press Start 2P\", monospace'; var ws = t.split(' ')")
    fin("  function wrap(text, x, y, maxW, lh) { var line = ''; text.split(' ')", "  function wrap(text, x, y, maxW, lh) { text = tr(text); var line = ''; text.split(' ')")
    # страх на льду и кричалка трибун режутся на слова и слоги: сначала перевод, потом разрезка
    fin("t = (i != null && FEARS[i] ? FEARS[i] : 'НЕ СПРАВЛЮСЬ').split(' ')", "t = tr(i != null && FEARS[i] ? FEARS[i] : 'НЕ СПРАВЛЮСЬ').split(' ')")
    fin("if (c === 'МАЛОЙ') c = 'МА-ЛОЙ'; c = c.split('-').filter(Boolean);", "if (c === 'МАЛОЙ') c = 'МА-ЛОЙ'; c = tr(c).split('-').filter(Boolean);")
    # режим одного пальца: подмена фраз управления работает и по-английски (по переводам тех же фраз)
    fin("  function oneTxt(t) { t = String(t); ONE.forEach(function (p) { if (t.indexOf(p[0]) >= 0) t = t.split(p[0]).join(p[1]); }); return t; }", "  function oneTxt(t) { t = String(t); ONE.forEach(function (p) { if (t.indexOf(p[0]) >= 0) t = t.split(p[0]).join(p[1]); if (S.lang === 'en') { var a = tr(p[0]); if (a !== p[0] && t.indexOf(a) >= 0) t = t.split(a).join(tr(p[1])); } }); return t; }")
    # диктор арены говорит голосом телефона: по-английски английским голосом
    fin("var u = new SpeechSynthesisUtterance('Гол! Номер ' + (S.num || '9') + ', ' + nickNow() + '!'); u.lang = 'ru-RU';", "var u = new SpeechSynthesisUtterance(S.lang === 'en' ? 'Goal! Number ' + (S.num || '9') + ', ' + tr(nickNow()) + '!' : 'Гол! Номер ' + (S.num || '9') + ', ' + nickNow() + '!'); u.lang = S.lang === 'en' ? 'en-US' : 'ru-RU';")
    # выбор языка: первой строкой в настройках
    fin("screen('НАСТРОЙКИ', '<span class=\"tag\">НАСТРОЙКИ</span>' + tg('sound'", "screen('НАСТРОЙКИ', '<span class=\"tag\">НАСТРОЙКИ</span>' + enLangBtn() + tg('sound'")
    _data = open(_d + '/en-data.json', encoding='utf-8').read(); assert chr(8212) not in _data
    _k = s.rindex('<script>')
    s = s[:_k] + '<script>window.__enData = ' + _data.replace('</', '<\\/') + ';</script>\n' + s[_k:]
assert chr(8212) not in s
open(p,'w',encoding='utf-8').write(s)
