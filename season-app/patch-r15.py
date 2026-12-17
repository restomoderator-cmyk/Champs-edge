# Новый «Матч дня» (16 декабря): слалом -> квиз -> матч с заданием -> итог дня. Сам режим лежит в daily-next.js (его подключает patch-next.py).
# Этот файл запускается из build_next.py после patch-r14.py и добавляет в сборку готовые модули слалома и квиза, банк вопросов, стили и три мелких крючка.
import os as _os, json as _json, glob as _glob, re as _re
p='mvp2.html';s=open(p,encoding='utf-8').read()
def fin(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
_d = _os.path.dirname(_os.path.abspath(__file__)); _m = _d + '/minigames'
# банк вопросов квиза: все файлы quiz-questions*.json, как в minigames/build_quiz.py
_num = lambda q: int((_re.search(r'batch(\d+)', q) or [0, 0])[1])
_files = ['quiz-questions.json'] + [_os.path.basename(q) for q in sorted(_glob.glob(_m + '/quiz-questions-batch*.json'), key=_num)]
# 17 декабря: если есть список банка minigames/quiz-bank.json (его пишет build_quiz.py), в игру идут только файлы из него.
# Так новая пачка вопросов не попадает в игру сама, пока её не встроили командой build_quiz.py (пачка 4 ждёт читки владельца).
try:
    _bl = _json.load(open(_m + '/quiz-bank.json', encoding='utf-8')).get('files') or []
    if _bl and all(_os.path.exists(_m + '/' + q) for q in _bl): _files = _bl
except Exception: pass
_qs, _seen = [], set()
for _n in _files:
    _part = _json.load(open(_m + '/' + _n, encoding='utf-8')); _part = _part['questions'] if isinstance(_part, dict) else _part
    for _q in _part:
        assert _q['id'] not in _seen, _q['id']; _seen.add(_q['id']); _qs.append(_q)
_bank = _json.dumps({'files': _files, 'questions': _qs}, ensure_ascii=False).replace('</', '<\\/')
_sl = open(_d + '/slalom-next.js', encoding='utf-8').read(); _qz = open(_d + '/quiz-next.js', encoding='utf-8').read()
for _t in (_sl, _qz, _bank): assert chr(8212) not in _t
# модули самостоятельные: встают отдельным блоком перед кодом игры. Слалом завёрнут в функцию, чтобы его имена не пересеклись с игрой
_k = s.rindex('<script>')
s = s[:_k] + '<script>window.__quizQuestions = ' + _bank + ';\n(function () {\n' + _sl + '\n})();\n' + _qz + '</script>\n' + s[_k:]
# пока идёт слалом или квиз, музыка раздевалки молчит
fin("  function musicTick() {\n    if (musicFile()) return;", "  function musicTick() {\n    if (typeof dnMute === 'function' && dnMute()) { musicStop(); return; }\n    if (musicFile()) return;")
# поле «Код друга» принимает и новый код дня из восьми знаков (XXXX-XXXX)
fin('<input id="dcode" maxlength="6"', '<input id="dcode" maxlength="9"')
fin('aria-label="Код друга, шесть знаков"', 'aria-label="Код друга"')
fin('style="width:100%;font:16px monospace;letter-spacing:6px;', 'style="width:100%;font:16px monospace;letter-spacing:4px;')
fin("<p class=\"note\">Подходит любой код: буллиты или вызов на матч.</p>", "<p class=\"note\">Подходит любой код: буллиты, вызов на матч или код дня из восьми знаков.</p>")
# решение владельца 16 декабря: слалом и квиз Матча дня открыты с первого дня игры (сам матч подключается после четвёртого матча сезона).
# Поэтому шторка «С другом» и кнопка «Матч дня» больше не под замком; остальные кнопки шторки закрыты своими замками, как были
for _a, _b in (("S.done[2] ? '' : 'после матча 2', nw.daily || nw.friendNew", "'', nw.daily || nw.friendNew"), ("lock: S.done[4] ? '' : 'после матча 4', chip: dd ?", "lock: '', chip: dd ?"), ("q.daily = !!S.done[4] && !(S.daily || {})[day];", "q.daily = !(S.daily || {})[day];")):
    if _a in s: fin(_a, _b)
    else: print('patch-r15: не найдено место в раздевалке:', _a[:50])
# пауза в матче дня: выход ставит матч на паузу до полуночи, поэтому слова про «счёт не сохранится» там другие
_q = "Если выйдешь, счёт этого матча не сохранится.</p>'"
if s.count(_q) == 1: fin(_q, "' + (G && G.daily && G.daily.dn && G.daily.score ? 'Если выйдешь, матч дня встанет на паузу: доиграть его можно до полуночи. Не доиграешь: засчитается счёт на момент выхода.' : 'Если выйдешь, счёт этого матча не сохранится.') + '</p>'")
else: print('patch-r15: не найден текст паузы')
# подпись кнопки в шторке «С другом»
if "'один матч в сутки, общая таблица'" in s: fin("'один матч в сутки, общая таблица'", "'слалом, квиз и матч: день один на всех'")
fin("</style>", r"""
/* ===== новый «Матч дня» ===== */
.dnplan { padding: 6px 10px; }
.dnrow { display: flex; align-items: center; gap: 10px; padding: 8px 2px; border-bottom: 2px solid #3a4466; }
.dnrow:last-child { border-bottom: 0; }
.dnrow--hot { background: rgba(254,231,97,.08); }
.dnic { flex: none; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; border: 3px solid currentColor; font-family: "Press Start 2P", monospace; font-size: 12px; }
.dnnm { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.dnnm b { font-weight: 400; font-size: 19px; letter-spacing: .03em; color: #fff; }
.dnnm small { font-size: 16px; line-height: 1.05; color: #c0cbdc; }
.dnpt { flex: none; font-family: "Press Start 2P", monospace; font-size: 11px; white-space: nowrap; }
.dnrow--lock b { color: #8b9bb4; } .dnrow--lock small { color: #8b9bb4; }
.dnask { position: absolute; inset: 0; z-index: 5; background: rgba(24,20,37,.86); display: flex; align-items: center; justify-content: center; padding: 16px; }
.dnask__in { width: 100%; max-width: 320px; background: #262b44; border: 3px solid #fee761; padding: 14px; display: flex; flex-direction: column; gap: 10px; font-family: var(--body, sans-serif); }
.dnask__in p { margin: 0 0 4px; font-size: 21px; line-height: 1.1; color: #fff; text-align: center; }
.dnask__in button { min-height: 48px; border: 0; background: #feae34; color: #181425; font-family: "Press Start 2P", monospace; font-size: 12px; box-shadow: inset 0 -4px 0 #b86f50; }
.dnask__in .dnask__go { background: none; box-shadow: none; border: 2px solid #3a4466; color: #c0cbdc; }
.dnfun { display: flex; gap: 6px; } .dnfun .opt { flex: 1 1 0; min-width: 0; }
.dntext { margin: 6px 0; padding: 8px; background: #181425; color: #fff; font: 15px/1.35 monospace; white-space: pre-wrap; word-break: break-word; -webkit-user-select: text; user-select: text; }
.dnov { position: fixed; inset: 0; z-index: 400; background: #181425; display: flex; align-items: center; justify-content: center; }
.dnov #dnmount { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
.dnov--qz #dnmount { display: block; overflow: auto; }
.dnov #dnexit { position: absolute; right: 8px; bottom: max(10px, env(safe-area-inset-bottom, 0px)); z-index: 2; min-height: 34px; padding: 0 10px; border: 2px solid #3a4466; background: rgba(24,20,37,.8); color: #c0cbdc; font-family: var(--body); font-size: 15px; letter-spacing: .04em; }
.dnov #dnexit.on { border-color: #e43b44; color: #fff; background: #e43b44; }
.dngate { position: fixed; inset: 0; z-index: 500; background: rgba(24,20,37,.92); display: flex; align-items: center; justify-content: center; padding: 16px; }
.dngate__in { width: 100%; max-width: 320px; background: #262b44; border: 3px solid #3a4466; padding: 14px; display: flex; flex-direction: column; gap: 10px; font-family: var(--body); color: #fff; }
.dngate__in p { margin: 0; font-size: 18px; line-height: 1.1; color: #c0cbdc; }
.dngate__q { text-align: center; font-family: "Press Start 2P", monospace; font-size: 18px; color: #fee761; padding: 8px 0; }
.dngate__q b { font-weight: 400; }
.dngate__k { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.dngate__k button, .dngate__c { min-height: 44px; border: 0; background: #3a4466; color: #fff; font-family: "Press Start 2P", monospace; font-size: 13px; box-shadow: inset 0 -4px 0 #181425; }
.dngate__c { background: none; box-shadow: none; color: #8b9bb4; font-family: var(--body); font-size: 17px; }
.dnfx { position: fixed; inset: 0; z-index: 30; pointer-events: none; }
.dnfx--dark { background: #05040a; opacity: 0; animation: dnfxdark 17s steps(1) infinite; }
@keyframes dnfxdark { 0%, 52% { opacity: 0; } 53% { opacity: .5; } 54% { opacity: 0; } 55% { opacity: .55; } 56% { opacity: .1; } 57%, 69% { opacity: .82; } 70%, 100% { opacity: 0; } }
.dnfx--snow { background-image: radial-gradient(#fff 1.5px, transparent 2px), radial-gradient(#fff 1px, transparent 1.5px); background-size: 46px 46px, 29px 29px; background-position: 0 0, 13px 7px; opacity: .55; animation: dnfxsnow 3.2s linear infinite; }
@keyframes dnfxsnow { to { background-position: 23px 92px, 28px 65px; } }
.dnfx--fog { background: linear-gradient(180deg, rgba(220,230,240,.55), rgba(220,230,240,.2) 45%, rgba(220,230,240,.5)); animation: dnfxfog 9s ease-in-out infinite; }
@keyframes dnfxfog { 0%, 100% { opacity: .9; } 50% { opacity: .35; } }
</style>""")
assert chr(8212) not in s
open(p,'w',encoding='utf-8').write(s)
