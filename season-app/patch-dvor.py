# Живой двор в игре (16 декабря): ставит в сборку модули двора и мини-игр (minigames/dvor, 3na3, air2, rekord) и клей yard-next.js.
# Запускается из build_next.py после patch-r15.py. Чужие файлы не правит: только добавляет блок модулей, клей и несколько крючков.
import os as _os
p='mvp2.html';s=open(p,encoding='utf-8').read()
def fin(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
def soft(a,b,what):
    global s
    if s.count(a)==1: s=s.replace(a,b)
    else: print('patch-dvor: крючок не встал (' + what + '), найдено мест:', s.count(a))
_d = _os.path.dirname(_os.path.abspath(__file__)); _m = _d + '/minigames'
# ПОГОДА ПО ГЕОЛОКАЦИИ (решение владельца 14 декабря; вопрос юристу открыт). На сайте остаётся: двор сам спрашивает игрока, координаты грубые, уходят только в службу погоды.
# Сборка без геолокации (например, для App Store до ответа юриста): SEASON_GEO=0 python3 build_next.py. Тогда кусок кода между метками GEO вырезается целиком.
_geo = _os.environ.get('SEASON_GEO', '1') != '0'
_mods = ''
for _n in ('dvor-next.js', '3na3-next.js', 'air2-next.js', 'rekord-next.js'):
    _t = open(_m + '/' + _n, encoding='utf-8').read(); assert chr(8212) not in _t, _n; assert '</script' not in _t, _n
    if _n == 'dvor-next.js':
        _a = _t.index('/*GEO:'); _b = _t.index('/*GEO-END*/') + len('/*GEO-END*/'); assert _a < _b
        if not _geo: _t = _t[:_a] + 'fail();' + _t[_b:]
    _mods += '(function () {\n' + _t + '\n})();\n'   # каждый модуль в своей функции: имена не пересекаются ни с игрой, ни друг с другом
_k = s.rindex('<script>')
s = s[:_k] + '<script>/*YARD-MODULES*/\n' + _mods + '/*YARD-MODULES-END*/</script>\n' + s[_k:]
_y = open(_d + '/yard-next.js', encoding='utf-8').read(); assert chr(8212) not in _y
if not _geo: assert _y.count('var YD_GEO = true;') == 1; _y = _y.replace('var YD_GEO = true;', 'var YD_GEO = false;')
fin("  function runMatch(id) {", _y + "  function runMatch(id) {")
fin(" || dedAct(a, el) || netAct(a, el)", " || yardAct(a, el) || dedAct(a, el) || netAct(a, el)")
# в мини-играх двора музыка раздевалки молчит (как в слаломе и квизе)
fin("  function musicTick() {\n", "  function musicTick() {\n    if (typeof ydMute === 'function' && ydMute()) { musicStop(); return; }\n")
# слалом и квиз, открытые со двора, возвращают игрока во двор
soft("  function dnStageDone(kind, score, o) {\n", "  function dnStageDone(kind, score, o) {\n    if (!score && typeof ydBack === 'function' && ydBack(kind, o)) return;\n", 'возврат во двор после слалома и квиза')
soft("if (a === 'wipe') { S = blank();", "if (a === 'wipe') { ydWipe(); S = blank();", '«Начать заново» стирает двор')
soft("остаётся на этом телефоне.</p>' + cloudNote() + '</section>'", "остаётся на этом телефоне.</p>' + cloudNote() + ydGeoNote() + '</section>'", 'строка про погоду в разделе для родителей')
# общий альбом на экране «Шкафчик» и выключатель погоды в настройках
soft(" + filmBtn() + bookBtn(), any = false;", " + filmBtn() + bookBtn() + ydAlbumBtn(), any = false;", 'альбом в шкафчике')
soft("'<button class=\"btn btn--ghost\" type=\"button\" data-act=\"savecode\">ПЕРЕНЕСТИ ПРОГРЕСС</button>'", "ydGeoBtn() + '<button class=\"btn btn--ghost\" type=\"button\" data-act=\"savecode\">ПЕРЕНЕСТИ ПРОГРЕСС</button>'", 'погода в настройках')
fin("</style>", r"""
/* ===== живой двор и мини-игры поверх игры ===== */
.ydov { position: fixed; inset: 0; z-index: 390; background: #181425; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: var(--body); color: #fff; }
.ydov #ydmount { width: 100%; height: 100%; max-width: 430px; margin: 0 auto; }
.ydov--yard #ydmount { height: auto; width: min(100%, 430px, calc((100vh - 60px) * 0.6667)); width: min(100%, 430px, calc((100dvh - 60px) * 0.6667)); margin: 0; }
.ydbar { width: min(100%, 430px, calc((100vh - 60px) * 0.6667)); width: min(100%, 430px, calc((100dvh - 60px) * 0.6667)); display: flex; gap: 6px; padding: 6px 6px max(6px, env(safe-area-inset-bottom, 0px)); }
.ydbar button { flex: 1 1 0; min-height: 44px; border: 0; background: #262b44; color: #fff; box-shadow: inset 0 0 0 2px #5a6988; font-family: var(--body); font-size: 19px; letter-spacing: .03em; }
.ydbar #ydalb { color: #fee761; }
.ydtoast { position: absolute; left: 50%; top: 10px; transform: translateX(-50%); margin: 0; padding: 8px 12px; background: #fee761; color: #181425; font-size: 19px; line-height: 1; white-space: nowrap; z-index: 3; }
.ydov--album { justify-content: flex-start; }
.ydov--album #ydmount { overflow: auto; -webkit-overflow-scrolling: touch; }
.ydalb { padding: 10px 12px 24px; }
.ydalb header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.ydalb header b { font: 400 11px/1.3 "Press Start 2P", monospace; color: #fee761; }
.ydalb header button { min-height: 44px; padding: 0 12px; border: 0; background: #fee761; color: #181425; box-shadow: inset 0 -4px 0 #feae34; font: 9px "Press Start 2P", monospace; }
.ydcap { margin: 8px 0 0; min-height: 40px; font-size: 19px; line-height: 1.05; color: #c0cbdc; }
.ydalb h3 { margin: 12px 0 6px; display: flex; justify-content: space-between; align-items: baseline; font: 400 9px "Press Start 2P", monospace; color: #fff; }
.ydalb h3 i { font-style: normal; color: #8b9bb4; }
.ydgrid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.ydst { aspect-ratio: 1; min-height: 44px; border: 0; padding: 4px; background: #262b44; box-shadow: inset 0 0 0 2px #3a4466; display: flex; align-items: center; justify-content: center; }
.ydst canvas { width: 100%; height: 100%; max-width: 60px; max-height: 60px; image-rendering: pixelated; image-rendering: crisp-edges; }
.ydst--no { color: #5a6988; font: 14px "Press Start 2P", monospace; }
.ydst--rare.ydst--no { box-shadow: inset 0 0 0 2px #b86f50; }
.ydst.on { box-shadow: inset 0 0 0 3px #fee761; }
</style>""")
assert chr(8212) not in s
open(p,'w',encoding='utf-8').write(s)
