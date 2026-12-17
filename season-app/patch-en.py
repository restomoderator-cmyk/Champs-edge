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
    # выбор языка: первой строкой в настройках
    fin("screen('НАСТРОЙКИ', '<span class=\"tag\">НАСТРОЙКИ</span>' + tg('sound'", "screen('НАСТРОЙКИ', '<span class=\"tag\">НАСТРОЙКИ</span>' + enLangBtn() + tg('sound'")
    _data = open(_d + '/en-data.json', encoding='utf-8').read(); assert chr(8212) not in _data
    _k = s.rindex('<script>')
    s = s[:_k] + '<script>window.__enData = ' + _data.replace('</', '<\\/') + ';</script>\n' + s[_k:]
assert chr(8212) not in s
open(p,'w',encoding='utf-8').write(s)
