# Круг 13 (решения владельца 12 декабря по тесту версии 97): правки поверх patch-r12.py (запускается из build_next.py во временной папке).
# Подключает r13-next.js и ставит его крючки в собранный текст.
import os as _os
p='mvp2.html';s=open(p,encoding='utf-8').read()
def fin(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
_d = _os.path.dirname(_os.path.abspath(__file__))
P23 = "  pxHomeFix();\n  home();" in s
# 1. Часы матча стоят всё празднование гола (большая вставка, проезд на колене, проезд вдоль скамейки). Давление соперника в это время стояло и раньше (версия 83).
#    Пока герой празднует или делает финт, соперник забить не может, даже если шкалу давления подняло решение или потеря.
fin("var live = WH() === H || g.puck.s !== 'in' || !!g.puck.go;", "var live = (WH() === H || g.puck.s !== 'in' || !!g.puck.go) && !g.cele;")
fin("if (inPlay) g.press = Math.min(g.press, 0.96);", "if (inPlay || g.dkI || (typeof r13Calm === 'function' && r13Calm(g))) g.press = Math.min(g.press, 0.96);")
fin("if (g.press >= 1 && !g.so && !g.soPend) { g.press = 0; g.flow = 0;", "if (g.press >= 1 && !g.so && !g.soPend && !g.cele && !g.dkI) { g.press = 0; g.flow = 0;")
# Часы стоят в празднование: живого времени в периоде стало больше, и счёт вырос у обеих сторон (у отличника соперник забивал на четверть больше).
# Поэтому период на длинной площадке короче: 20 секунд вместо 24 (везде, где есть празднования). Прогон ботов: счёт соперника не выше прежнего.
_rv = _os.environ.get('R13RV', '1.04')
fin("g.press += g.rate * ", "g.press += g.rate * (SID(M.id) > 20 ? " + _rv + " : 1) * ") # пути 2 и 3: крепкий бот от короткого периода выигрывал заметно чаще прежнего, давление соперника растёт чуть быстрее
fin("if (WH() > H && i < 3) g.segLen = Math.round(g.segLen * T.cleanK);", "if (WH() > H && i < 3) g.segLen = Math.round(g.segLen * T.cleanK * (SID(M.id) > 1 ? 0.845 : 1)); /* круг 13: в матче 1 празднований нет, его период прежний */")
if P23:
    fin("  pxHomeFix();\n  home();", open(_d + '/r13-next.js', encoding='utf-8').read() + "  pxHomeFix();\n  home();")
# 3. Метеор: карточка цены рисуется своей рамкой; «Характер» шесть секунд после Метеора не остужает; остановка «голова красная» ждёт конца расплаты
fin("    var pt = g.pauseText, psh = pt[2] && SHOWS[pt[2]] ? pt[2] : null, hold = !!g.pauseHold,", "    if (g.r13card && typeof r13CardDraw === 'function' && r13CardDraw(g)) return;\n    var pt = g.pauseText, psh = pt[2] && SHOWS[pt[2]] ? pt[2] : null, hold = !!g.pauseHold,")
fin("    if (g.heat < 0.33) return say('ГОЛОВА ХОЛОДНАЯ', '#63c74d', 1.4, 'ХАРАКТЕР ОСТАЛСЯ ПРИ ТЕБЕ');", "    if (g.heat < 0.33) return say('ГОЛОВА ХОЛОДНАЯ', '#63c74d', 1.4, 'ХАРАКТЕР ОСТАЛСЯ ПРИ ТЕБЕ');\n    if (typeof r13CoreLock === 'function' && r13CoreLock(g)) return;")
fin("if (g.calmPend && free) { var cm = g.calmPend;", "if (g.calmPend && free && !(typeof r13Calm === 'function' && r13Calm(g))) { var cm = g.calmPend;")
# 4. Пауза: после выбора финта или празднования игрок остаётся в списке (выбор отмечен точкой), выходит кнопкой «Назад».
#    Строка «ПРАЗДНОВАНИЕ» в паузе есть всегда, когда празднования уже идут. Полный планшет тактики открывается из паузы.
fin("    if (a === 'pzset') { pzSet(el.getAttribute('data-k'), el.getAttribute('data-v')); view = 'quit'; return quit(); }",
    "    if (a === 'pzset') { var pzK = el.getAttribute('data-k'), pzS = document.getElementById('stage'), pzY = pzS ? pzS.scrollTop : 0; pzSet(pzK, el.getAttribute('data-v')); pzList(pzK); pzS = document.getElementById('stage'); if (pzS) pzS.scrollTop = pzY; return; }")
fin("screen('ПАУЗА', h + '<p class=\"note\">Выбери: вернёшься на экран паузы. Матч пойдёт, когда нажмёшь «Продолжить матч».</p>',",
    "screen('ПАУЗА', h + '<p class=\"note\">Твой выбор отмечен точкой и уже работает. Можно выбрать другой. Вернуться к паузе: кнопка «Назад».</p>',")
fin("function pzCeles() { return typeof CELE !== 'undefined' && (S.celeAsk || S.cele) ? CELE : []; }",
    "function pzCeles() { return typeof CELE !== 'undefined' && (S.celeAsk || S.cele || (G && G.lesson >= 9 && WH() > H)) ? CELE : []; }")
fin("} else S.cele = v; save(); log(M ? M.id : 0, 'pause_set', { k: k, v: v }); }",
    "} else { S.cele = v; S.celeAsk = 1; /* выбрал в паузе: вопрос «как будешь праздновать» после первого гола уже не нужен */ } save(); log(M ? M.id : 0, 'pause_set', { k: k, v: v }); }")
fin("    if (cs.length) h += '<button class=\"opt\" type=\"button\" data-act=\"pzlist\" data-k=\"cele\">",
    "    if (S.done[4] && typeof pdScreen === 'function' && !G.daily && !G.night) h += '<button class=\"opt\" type=\"button\" data-act=\"pzpd\"><b>ПЛАНШЕТ: ' + (S.pd ? 'КОМБИНАЦИЯ «' + esc(S.pdName || 'Комбинация') + '»' : 'КОМБИНАЦИИ НЕТ') + '</b><span>' + (G.pdNew ? 'Новая линия сохранена. Она заработает со следующего выхода 2 в 1 или 2 в 0.' : 'Нарисовать партнёру новую линию. Она заработает со следующего выхода 2 в 1 или 2 в 0.') + '</span></button>';\n    if (cs.length) h += '<button class=\"opt\" type=\"button\" data-act=\"pzlist\" data-k=\"cele\">")
fin("(pzr ? 'Здесь можно сменить финт, празднование и звук. ' : 'Здесь можно включить или выключить звук. ')",
    "(pzr ? 'Здесь можно сменить ' + [pzr.indexOf('data-k=\"deke\"') >= 0 ? 'финт' : '', pzr.indexOf('pzpd') >= 0 ? 'комбинацию на планшете' : '', pzr.indexOf('data-k=\"cele\"') >= 0 ? 'празднование' : ''].filter(function (q) { return q; }).join(', ') + ' и звук. ' : 'Здесь можно включить или выключить звук. ')")
fin("case 'pause_set': x = 'в паузе сменил '", "case 'pause_pd': x = 'в паузе нарисовал новую линию на планшете'; break;\n      case 'r13_card': x = 'карточка «Цена Метеора»: Метеор № ' + r.n + (r.goal ? ', гол' : ', без гола'); break;\n      case 'last_choice': x = 'последняя атака финала: ' + (r.pick === 'pass' ? 'отдал пас' : 'бросил сам'); break;\n      case 'restart': x = 'НАЧАТО ЗАНОВО: прогресс сброшен, журнал сохранён'; break;\n      case 'pause_set': x = 'в паузе сменил '")
# журнал: строка без времени (поле c занято часами матча), итог пути 3 без «баллов 1», сброс прогресса не стирает журнал
fin("var t = r.c || (Math.floor(r.t / 60)", "var t = (typeof r.c === 'string' && /^[0-9]/.test(r.c) ? r.c : '') || (Math.floor(r.t / 60)")
fin("case 'path_end': x = 'ИТОГ ПУТИ, баллов ' + r.sc; break;", "case 'path_end': x = r.m === 60 ? 'ИТОГ ПУТИ 3: путь пройден' : 'ИТОГ ПУТИ, баллов ' + r.sc; break;")
fin("if (a === 'wipe') { S = blank(); LOG = []; try { localStorage.removeItem(LOGKEY); } catch (x) {} save(); return home(); }", "if (a === 'wipe') { S = blank(); save(); log(0, 'restart'); return home(); }")
# 6. «ПЕРЕИГРАТЬ» не показывается на итоге выигранного финала пути (матчи 20 и 60): праздник не перебивается второй кнопкой
fin(": SID(m.id) === 40 && m.stepBack ? '<p class=\"note\">Финал сыгран, и его итог остаётся в истории.", ": (SID(m.id) === 20 || SID(m.id) === 60) && r.you > r.riv ? '<p class=\"note\">Финал выигран, и его итог остаётся в истории.</p>' : SID(m.id) === 40 && m.stepBack ? '<p class=\"note\">Финал сыгран, и его итог остаётся в истории.")
# 7. Драка: герой и соперник в форме матча, а не всегда красный против синего
_a = s.index("  function fightDraw() {"); _b = s.index("  function draw() {", _a); _f = s[_a:_b]
assert _f.count("'#e43b44', '#9e2835'") >= 6 and _f.count("'#3b55b8', '#1b2a6b'") >= 6
_f = _f.replace("'#e43b44', '#9e2835'", "FKM.j, FKM.d").replace("'#3b55b8', '#1b2a6b'", "FKR.j, FKR.d")
_f = _f.replace("  function fightDraw() { var g = G, f = g.fight,", "  function fightDraw() { var g = G, f = g.fight, FKM = (g.kit && g.kit.me) || { j: '#e43b44', d: '#9e2835' }, FKR = (g.kit && g.kit.rv) || { j: '#3b55b8', d: '#1b2a6b' },")
s = s[:_a] + _f + s[_b:]
# 8. Звук: состояние «прерван» после блокировки экрана тоже будится (r13-next.js будит звук по касанию и при возврате на страницу)
fin("if (audio.state === 'suspended') audio.resume(); return audio; }", "if (audio.state !== 'running') { try { audio.resume(); } catch (e) {} } return audio; }")
open(p,'w',encoding='utf-8').write(s)
