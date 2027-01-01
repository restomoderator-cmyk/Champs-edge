# Нырок камеры (25 декабря 2026): модуль dive-next.js встаёт в сборку. Когда в матче начинается прицеливание, камера уходит из вида сверху
# в голову героя; после броска возвращается. Только картинка: правила, время и управление не меняются (update() не трогается).
# Запускается из build_next.py после patch-pl2.py и до patch-en.py. Сборка без нырка, как раньше: SEASON_DIVE=0 python3 build_next.py.
# Описание и список исправленных ошибок: docs/nyrok-kamery-25dec.md. Проверка: node divecheck.js.
import os as _os
p='mvp2.html';s=open(p,encoding='utf-8').read()
def fin(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
_d = _os.path.dirname(_os.path.abspath(__file__))
if _os.environ.get('SEASON_DIVE', '1') != '0':
    # вид В семи арен (1 января 2027): живая арена dive7-next.js по общему с песочницей списку вставок tools/pesochnica/vstavki.py. SEASON_LV=0 (по умолчанию, пока владелец не решит): не подключается, сборка прежняя байт в байт; v: гладкий вид В; pix: пиксельный вид Б
    _lv = _os.environ.get('SEASON_LV', '0') or '0'; assert _lv in ('0', 'v', 'pix'), 'SEASON_LV: 0, v или pix'
    _all = ('shkola', 'ded', 'medved', 'stal', 'zvezda', 'gosti_a', 'gosti_b'); _lva = [x for x in _os.environ.get('SEASON_LV_ARENY', ','.join(_all)).replace(' ', '').split(',') if x]; assert not set(_lva) - set(_all), 'SEASON_LV_ARENY: ' + ','.join(_all)
    if _os.environ.get('SEASON_BL', '1') == '0' or not _lva: _lv = '0'   # без моделей из Blender живой арене не на чем стоять
    _m1, _m3 = open(_d + '/dive-next.js', encoding='utf-8').read(), open(_d + '/dive3-next.js', encoding='utf-8').read()
    if _lv != '0':
        import sys as _sys; _sys.dont_write_bytecode = True; _sys.path.insert(0, _d + '/tools/pesochnica'); import vstavki as _vs
        _m1 = _vs.modul(_vs.vstavki(_m1, _vs.HOOKS + _vs.IGRA), open(_d + '/dive7-next.js', encoding='utf-8').read()); _m3 = _vs.vstavki(_m3, _vs.IGRA3)
    _m = _m1 + _m3 + open(_d + '/dive4-next.js', encoding='utf-8').read() + open(_d + '/dive5-next.js', encoding='utf-8').read() + open(_d + '/dive6-next.js', encoding='utf-8').read(); assert chr(8212) not in _m and '</script' not in _m   # часть 3 (волна 3): скамейка, вспышки памяти, экраны после матча; часть 4 (волна 4А): ночной каток и «3 на 3» от первого лица; часть 5 (волна 4Б): «Буллит дня», «Играй за Штангу», режим мастера
    # волна 4А: лёд ночного катка для слоя рисуется теми же строками, что у игры в виде сверху (разметка кодом). Строки берутся из игры как есть, игра не меняется
    _i0 = s.index("      R('#dfe9f5', 8 - EX, -28, W - 16 + 2 * EX, WH() + 20); for (var my = 300;"); _i1 = s.index("\n      }\n      if (typeof spIce === 'function') spIce(g); bench(g);", _i0)
    _j0 = s.index("    R('#dfe9f5', 8 - EX, 8, W - 16 + 2 * EX, (WH() > H ? 300 : H) - 16);"); _j1 = s.index("\n", _j0)
    assert 0 < _i1 - _i0 < 2500 and 0 < _j1 - _j0 < 800 and _m.count('/*DVN-ICE*/') == 1; _m = _m.replace('/*DVN-ICE*/', s[_i0:_i1].strip() + '\n    ' + s[_j0:_j1].strip())
    # волна 1: записанная реплика Деда «Голову остуди!» вшивается в модуль (12 КБ). Нет файла: реплика идёт только текстом
    _v = _d + '/audio-draft/voice/ru/ded/ded_led_conceded_01.mp3'
    if _os.path.exists(_v):
        import base64 as _b64
        _z = _b64.b64encode(open(_v, 'rb').read()).decode()
        for _w in ('NHL', 'KHL'): _z = _z.replace(_w, _w[0] + ' ' + _w[1:])   # в записи случайно сложились буквы названия лиги (их ловит textcheck.py): пробел разрывает их, при чтении записи пробелы пропускаются
        assert _m.count("'/*DEDMP3*/'") == 1; _m = _m.replace("'/*DEDMP3*/'", "'" + _z + "'")
    # волна 2А: модели из Blender (blender/out/*.js) вшиваются в модуль одним словарём, без полей, нужных только просмотрщику. Нет файлов: нырок рисует прежнюю сцену
    import json as _json, re as _re
    def _bl(k):
        f = _d + '/blender/out/' + k + '.js'
        if not _os.path.exists(f): return None
        t = open(f, encoding='utf-8').read(); return _json.loads(t[t.index(']=') + 2:].rstrip().rstrip(';'))
    def _pick(d, ks): return {k: d[k] for k in ks if k in d}
    _B, _tex = {}, lambda d: {'main': list(d['tex'].values())[0]}
    for _a in ('shkola', 'ded', 'medved', 'stal', 'zvezda', 'gosti_a', 'gosti_b'):
        _A, _C, _F = _bl('arena_' + _a), _bl('crowd_' + _a), _bl('fans_' + _a) if _a in ('shkola', 'ded', 'medved') else None
        if not _A or not _C: continue
        _q = _pick(_A, ('scale', 'uvScale', 'parts', 'vb', 'ib')); _q['tex'] = _tex(_A); _q['anchors'] = _pick(_A['anchors'], ('critic',) + (('fans',) if _F else ()))
        _q['meta'] = _pick(_A['meta'], ('hall', 'roof', 'trusses', 'lamps', 'reg', 'club', 'away', 'north')); _q['meta']['big'] = _A['meta']['size'] == 'большая'
        _B['arena_' + _a] = _q; _B['crowd_' + _a] = dict(_pick(_C, ('w', 'h', 'cols', 'cellW', 'cellH', 'moodH')), tex=_tex(_C))
        # вид В: вторая модель той же арены. Нынешняя остаётся запасной: к ней слой возвращается на слабом устройстве (lvPick)
        _V = _bl('arena_%s_%s' % (_a, _lv)) if _lv != '0' and _a in _lva else None
        if _V:
            _w = _pick(_V, ('scale', 'uvScale', 'parts', 'vb', 'ib')); _w['tex'] = _tex(_V); _w['anchors'] = _pick(_V['anchors'], ('critic', 'lights', 'cube', 'wallboard', 'seats', 'seatsA')); _w['anchors'].update(_pick(_q['anchors'], ('fans',)))
            _w['meta'] = _pick(_V['meta'], ('hall', 'roof', 'trusses', 'lamps', 'reg', 'club', 'away', 'north', 'look', 'lmax', 'lm', 'lmRect', 'lq', 'wm', 'sq', 'shl')); _w['meta']['big'] = _q['meta']['big']; _B['arena_' + _a + '_v'] = _w
        if _F: _B['fans_' + _a] = dict(_pick(_F, ('w', 'h', 'cellW', 'cellH', 'people')), tex=_tex(_F))
    for _k, _ks in (('goal', ('scale', 'uvScale', 'parts', 'vb', 'ib')), ('hands', ('scale', 'uvScale', 'parts', 'vb', 'ib', 'poses')), ('critic', ('w', 'h', 'cellW', 'cellH'))):
        _x = _bl(_k)
        if _x: _B[_k] = dict(_pick(_x, _ks), tex=_tex(_x))
    if _lv != '0': _k = 'goal_zv' + ('_pix' if _lv == 'pix' else ''); _B[_k] = {'tex': _tex(_bl(_k))}   # ворота вида В
    for _k in ('yard', 'yard_night'):   # волна 4А: двор в сумерках («3 на 3») и ночной каток. Часть ice модели не нужна: лёд рисует игра
        _x = _bl(_k)
        if _x: _B[_k] = dict(_pick(_x, ('scale', 'uvScale', 'parts', 'vb', 'ib', 'anchors')), tex=_tex(_x), meta=_pick(_x['meta'], ('rect', 'sky')))
    if _os.environ.get('SEASON_BL', '1') != '0' and 'goal' in _B:
        _z = _json.dumps(_B, ensure_ascii=False, separators=(',', ':'))
        for _w in ('NHL', 'KHL', 'USD'): _z = _z.replace(_w, _w[0] + ' ' + _w[1:])   # как в записи голоса: случайные сочетания букв разрываются пробелом, при чтении он пропускается
        assert '</script' not in _z and chr(8212) not in _z and _m.count('/*DVBL*/null') == 1; _m = _m.replace('/*DVBL*/null', _z); print('модели из Blender в нырке: %d, %d КБ' % (len(_B), len(_z) // 1024))
    # модуль встаёт последним: его обёртка над рисованием игрока должна быть самой внешней
    # итоговая проверка: на английском в шапке ночного катка оставалось название рекордного матча «PRACTICE: RECORD» (подмена искала только русское слово). Вход на каток есть лишь с нырком, поэтому правка здесь
    fin("/ТРЕНИРОВКА/.test(hl[j].textContent)) hl[j].textContent = 'ДВОР ЗА ГАРАЖАМИ';", "/ТРЕНИРОВКА|PRACTICE/.test(hl[j].textContent)) hl[j].textContent = S.lang === 'en' ? 'BACKYARD' : 'ДВОР ЗА ГАРАЖАМИ';")
    fin("\n  pxHomeFix();\n  home();\n})();", "\n" + _m + "\n  pxHomeFix();\n  home();\n})();")
    # начало кадра: запись того, что игра рисует; если прошлый кадр оборвался, холст возвращается на место
    fin("    recFrame(G); u3Begin(G);\n", "    if (DVBASE) { cx = DVBASE; DVBASE = null; } DVREC = dvOn() ? [] : null; DVA = null; DVL = [];\n    recFrame(G); u3Begin(G);\n")
    # прицел: те же числа, что игра только что посчитала для вида сверху
    fin("var x1 = s[0] + Math.tan(A.a - sp + jit) * dy, x2 = s[0] + Math.tan(A.a + sp + jit) * dy, xc = s[0] + Math.tan(A.a) * dy;",
        "var x1 = s[0] + Math.tan(A.a - sp + jit) * dy, x2 = s[0] + Math.tan(A.a + sp + jit) * dy, xc = s[0] + Math.tan(A.a) * dy; DVA = { a: A.a, sp: sp, top: top, x1: x1, x2: x2, xc: xc, armed: A.armed, lb: null, blocked: false, mxc: null };")
    fin("g.heat >= 0.33 ? '254,174,52' : '99,199,77', al = PR ? 1 : 0.35;", "g.heat >= 0.33 ? '254,174,52' : '99,199,77', al = PR ? 1 : 0.35; DVA.col = col;")
    fin("var lb = laneBlocked(s, A.a, top, laneFs(A)); if (lb) {", "var lb = laneBlocked(s, A.a, top, laneFs(A)); DVA.lb = lb; if (lb) {")
    fin("var mxc = Math.max(NET_L - 12, Math.min(NET_R + 12, xc)), myc = GOAL_Y - 14;", "var mxc = Math.max(NET_L - 12, Math.min(NET_R + 12, xc)), myc = GOAL_Y - 14; DVA.blocked = blocked; DVA.mxc = mxc;")
    # вратарь: тот же кадр, что нарисован сверху
    fin("if (gi) { cx.drawImage(gi, Math.round(gxx - 9), 51, 62, 52);", "if (gi) { if (DVREC) DVREC.push(['gk', gi, Math.round(gxx - 9) + glx, 51 + gout + gly, 62, 52, g.empty ? 0 : 1]); cx.drawImage(gi, Math.round(gxx - 9), 51, 62, 52);")
    # лёд и игроки нарисованы, дальше надписи и кнопки: здесь решается, ныряет ли камера
    fin("    if (cam) cx.translate(0, cam);\n    if (zmK) { cx.translate(zmX, zmY); cx.scale(1 / zmS, 1 / zmS); cx.translate(-zmX, -zmY); }\n",
        "    if (cam) cx.translate(0, cam);\n    if (zmK) { cx.translate(zmX, zmY); cx.scale(1 / zmS, 1 / zmS); cx.translate(-zmX, -zmY); }\n    dvSplit(g, cam);\n")
    fin("    u3Flush(g); u3So(g); uiDrawEnd(g);\n", "    u3Flush(g); u3So(g); uiDrawEnd(g);\n    if (DVBASE) { cx = DVBASE; DVBASE = null; } dvPeek(g);\n")
    fin("cv = document.getElementById('rink'); cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;", "cv = document.getElementById('rink'); cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false; dvHook(cx);")
    # подписи над героем сверху не нужны, пока камера в его голове
    fin("  function u3Head(g, t, y, col) {\n    if (u3Card(g) || g.cn || g.dk) return;", "  function u3Head(g, t, y, col) {\n    if (DVDEEP || u3Card(g) || g.cn || g.dk) return;")
    fin("  function u3You(g, jy) {\n    if (SIM || ", "  function u3You(g, jy) {\n    if (DVDEEP || SIM || ")
    # разбор: где вратарь окажется к моменту броска
    fin("cx.strokeRect(Math.round(fx), 66, GW, 30);", "cx.strokeRect(Math.round(fx), 66, GW, 30); if (DVA) DVA.ghost = fx;")
    # надписи с отложенным рисованием: привязанные к месту экрана помечаются и остаются в нырке, привязанные ко льду пропускаются
    fin("  function u3Later(fn) { if (SIM) return; U3Q.push([cx.getTransform ? cx.getTransform() : null, fn]); }", "  function u3Later(fn, scr) { if (SIM) return; U3Q.push([cx.getTransform ? cx.getTransform() : null, fn, scr]); }")
    fin("else u3Line(tr(t), U3TOP, 'rgba(24,20,37,.92)', '#fee761'); }); }", "else u3Line(tr(t), U3TOP, 'rgba(24,20,37,.92)', '#fee761'); }, 1); }")
    # затемнения вокруг героя (зона, горячая голова, матч в темноте) и кольцо тишины: от первого лица центр у клюшки, а не там, где герой стоял в виде сверху
    fin("    var cy = g.py - (g.cam || 0) + 10, cxp = g.px + 12, vg;", "    var cy = g.py - (g.cam || 0) + 10, cxp = g.px + 12, vg, dvz = DVDEEP ? dvNet() : null; if (DVDEEP) { cxp = W / 2; cy = Math.round(H * 0.66); }")
    # «Зона»: всё, кроме ворот, темнеет. Красную рамку горячей головы в нырке рисует сам слой, плавно по шкале головы
    fin("vg = cx.createRadialGradient(cxp, cy, 45, cxp, cy, 210); vg.addColorStop(0, 'rgba(8,12,34,0)');", "vg = dvz ? cx.createRadialGradient(dvz[0], dvz[1], 34, dvz[0], dvz[1], 180) : cx.createRadialGradient(cxp, cy, 45, cxp, cy, 210); vg.addColorStop(0, 'rgba(8,12,34,0)');")
    fin("    if (g.heat >= 0.66 && !M.blind && g.pause <= 0 && !g.so) {\n      var hk = (g.heat - 0.66) / 0.34,", "    if (g.heat >= 0.66 && !M.blind && g.pause <= 0 && !g.so && !DVDEEP) {\n      var hk = (g.heat - 0.66) / 0.34,")
    # плашка «Характер готов» в нырке прозрачнее, чтобы не закрывать руки с клюшкой; когда её пора жать, она яркая, место нажатия то же
    fin("cx.globalAlpha = (cbOn ? 1 : 0.6) *", "cx.globalAlpha = (cbOn ? 1 : DVDEEP ? 0.28 : 0.6) *")
    # подписи комбинаций, имя и шкала головы партнёра: в нырке слой ставит их над партнёром и у своей клюшки
    fin("    function tagAt(x, y, t, c) { cx.font", "    function tagAt(x, y, t, c) { if (DVREC) DVL.push(['tag', Math.abs(x - g.px) < 1 ? 'me' : 'mate', tr(t), c]); cx.font")
    fin("cx.fillText(mtn, g.mate.x, g.mate.y + 30); cx.textAlign = 'left'; }", "cx.fillText(mtn, g.mate.x, g.mate.y + 30); cx.textAlign = 'left'; if (DVREC) DVL.push(['name', mtn]); }")
    fin("      if (M.mateHead) { R(OUT, g.mate.x - 18,", "      if (M.mateHead) { if (DVREC) DVL.push(['mh', g.mheat || 0]); R(OUT, g.mate.x - 18,")
    fin("cx.arc(g.px, g.py - (g.cam || 0), 20 + hk * 300, 0, 6.3); cx.stroke(); }", "cx.arc(DVDEEP ? W / 2 : g.px, DVDEEP ? Math.round(H * 0.8) : g.py - (g.cam || 0), 20 + hk * 300, 0, 6.3); cx.stroke(); }")
    # линии и рамки вида сверху, которым от первого лица нет места: путь комбинации, тень «а если бы», рамка над партнёром
    fin("if (pl && pl.rt && !pl.pass) { var P = pl.rt.pts; cx.save();", "if (pl && pl.rt && !pl.pass) { var P = pl.rt.pts; cx.save(); if (DVDEEP) cx.globalAlpha = 0;")
    fin("if (q) { cx.globalAlpha = 0.34; skater(", "if (q && !DVDEEP) { cx.globalAlpha = 0.34; skater(")
    fin("if (M.mateHead && g.mcoolT > 0 && g.mate) { var my0", "if (M.mateHead && g.mcoolT > 0 && g.mate && !DVDEEP) { var my0")
    fin("if (M.mateHead && g.mate && g.mheat >= 0.5 && !g.r12out) { var mx = g.mate.x, my = g.mate.y - cam - 58;", "if (M.mateHead && g.mate && g.mheat >= 0.5 && !g.r12out && !DVDEEP) { var mx = g.mate.x, my = g.mate.y - cam - 58;")
    fin("if (g.play && !g.play.pass && g.puck.s === 'ready' && g.mate && M.mateHead && r12Ask() && g.mheat < 0.5) { var ax =", "if (g.play && !g.play.pass && g.puck.s === 'ready' && g.mate && M.mateHead && r12Ask() && g.mheat < 0.5 && !DVDEEP) { var ax =")
    # настройки: выключатель
    fin("tg('short', !S.short, 'ПЛОЩАДКА: ДЛИННАЯ. Камера едет за игроком', 'ПЛОЩАДКА: КОРОТКАЯ, как раньше') +", "tg('short', !S.short, 'ПЛОЩАДКА: ДЛИННАЯ. Камера едет за игроком', 'ПЛОЩАДКА: КОРОТКАЯ, как раньше') + dvSetBtn() + dv6SetBtn() +")
    # ---------- волна 1 «Голова от первого лица» (25 декабря 2026): только картинка, звук и подсказки ----------
    # общий выход звука: на выдохе в нырке глохнет весь звук игры сразу
    fin("function ac() { if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();", "function ac() { if (!audio) { audio = new (window.AudioContext || window.webkitAudioContext)(); dvMaster(audio); }")
    # вибрация: выключатель в настройках; удар в штангу (гол и стук сердца: гол вибрирует в игре и так, сердце делает слой)
    fin("function buzz(ms) { try { if (S.sound && navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }", "function buzz(ms) { try { if (S.sound && S.vib !== false && navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }")
    fin("if (soft) SFX.post(); else SFX.bad(); nextPuck(soft ? 1.6 : 1.9);", "if (soft) SFX.post(); else SFX.bad(); if (kind === 'post') buzz([24, 40, 18]); nextPuck(soft ? 1.6 : 1.9);")
    # «Стоп, дышим» застал в нырке: вместо тёмного экрана выдох идёт внутри нырка (правила и времена те же, меняется только рисунок)
    fin("    if (g.calm) calmDraw(g);\n", "    if (g.calm) { if (dvCalmIn(g)) dvCalmDraw(g); else calmDraw(g); }\n")
    # шум чужих трибун: в виде сверху трибуны на это время целиком красные (рисунок «трибуны свистят»). От первого лица красная стена на весь кадр слишком сильна:
    # в рисунок трибун для нырка красный рисунок ложится поверх спокойного наполовину. Вид сверху и сам шум не тронуты
    fin("    if (nzOn) strip(boo, -(Math.floor((g.nzT || 0) / 0.225) % 2) * 2, 1);", "    if (nzOn && DVCRW) { strip(calm, 0, 1); strip(boo, -(Math.floor((g.nzT || 0) / 0.225) % 2) * 2, 0.34); } else if (nzOn) strip(boo, -(Math.floor((g.nzT || 0) / 0.225) % 2) * 2, 1);")
    # настройки: сила эффектов (три значения по кругу) и «нырок только на полном фокусе»
    fin("var tk = el.getAttribute('data-k'); if (tk === 'lang')", "var tk = el.getAttribute('data-k'); if (tk === 'dvpro') S.dvPro = !S.dvPro; else if (tk === 'dvhands') S.dvHands = +S.dvHands === 1 ? 0 : 1; else if (tk === 'dvfx') S.dvFx = ((S.dvFx == null ? 1 : +S.dvFx) + 1) % 3; else if (tk === 'dvfull') S.dvFull = !S.dvFull; else if (tk === 'dvcalm') S.dvCalm = S.dvCalm === false; else if (tk === 'dvintro') S.dvIntro = S.dvIntro === false; else if (tk === 'dvdeke') S.dvDeke = S.dvDeke !== true; else if (tk === 'lang')")
    # плашки у нижнего края в нырке полупрозрачные, как «ХАРАКТЕР»: строка «заряд характера» и кнопка «ФИНТ», пока её рано жать. Места нажатия те же
    fin("R('#181425', 8 - EX, hy, w, 29); R('#2ce8f5', 8 - EX, hy, w, 1); cx.fillStyle = '#2ce8f5';", "if (DVDEEP) { cx.globalAlpha = 0.4; R('#181425', 8 - EX, hy, w, 29); R('#2ce8f5', 8 - EX, hy, w, 1); cx.globalAlpha = 0.85; cx.fillStyle = '#181425'; ls.forEach(function (l, i) { cx.fillText(l, W / 2 + 1, hy + (ls.length === 1 ? 10 : 4 + i * 13) + 1, w - 6); }); cx.globalAlpha = 1; } else { R('#181425', 8 - EX, hy, w, 29); R('#2ce8f5', 8 - EX, hy, w, 1); } cx.fillStyle = '#2ce8f5';")
    fin("cx.save(); cx.font = '10px \"Press Start 2P\", monospace'; cx.textAlign = 'center'; R(OUT, x - 3, DKB.y - 3, DKB.w + 6, DKB.h + 6);", "cx.save(); cx.font = '10px \"Press Start 2P\", monospace'; cx.textAlign = 'center'; if (DVDEEP && !ok) cx.globalAlpha = 0.34; R(OUT, x - 3, DKB.y - 3, DKB.w + 6, DKB.h + 6);")
    # ---------- волна 2Б «Моменты» (25 декабря 2026): только картинка ----------
    # игроки в нырке повёрнуты к камере: слой узнаёт, какую ленту и какой кадр игра только что поставила
    fin("function p8Put(n, k, kit, px, fy) { var st = p8Strip(n, kit), q = P8[n]; if (!st || !q) return false; k = Math.max(0, Math.min(q[0] - 1, k));",
        "function p8Put(n, k, kit, px, fy) { var st = p8Strip(n, kit), q = P8[n]; if (!st || !q) return false; k = Math.max(0, Math.min(q[0] - 1, k)); DVP8 = DVREC ? [n, k, kit] : null;")
    # шайба в пасе (свой пас, пас на приём, отскок): слой ставит её на те же места
    fin("function puckAt(x, y) { var pi = img('puck.png');", "function puckAt(x, y) { if (DVREC) DVPK.push([x, y]); var pi = img('puck.png');")
    # гол от первого лица: вставка празднования (её рисуют два места) первые 0,75 с не рисуется, если камера была в голове героя; потом празднование идёт целиком за оставшееся время. Часы вставки и пропуск касанием не тронуты
    fin("cx.save(); cx.globalAlpha = 1; cx.fillStyle = 'rgba(14,12,24,.96)'; cx.fillRect(-EX, 0, W + 2 * EX, H); cx.translate(0, 64); celPaint(cx, g.cn.k, g.cn.t, g.cn.D, CELN[g.cn.k] || ''); cx.restore();",
        "if (!dvCnHold(g)) { cx.save(); cx.globalAlpha = 1; cx.fillStyle = 'rgba(14,12,24,.96)'; cx.fillRect(-EX, 0, W + 2 * EX, H); cx.translate(0, 64); celPaint(cx, g.cn.k, dvCnT(g), g.cn.D, CELN[g.cn.k] || ''); cx.restore(); }", 2)
    # белая вспышка гола с сиреной: игра на время вставки стоит, вспышка не гаснет. Под вставкой её не видно, а при показе гола из головы она висела бы все 0,75 с: там она гаснет по часам вставки
    fin("if (g.flash > 0) { cx.fillStyle = 'rgba(255,255,255,' + (g.flash * (g.night ? 0.4 : 1.4)).toFixed(2) + ')';",
        "if (g.flash > 0) { cx.fillStyle = 'rgba(255,255,255,' + (g.flash * dvFlashK(g) * (g.night ? 0.4 : 1.4)).toFixed(2) + ')';")
    # крупная надпись события от первого лица закрывала ворота: в нырке она встаёт под ворота, подложки полупрозрачные. Вид сверху не тронут
    fin("cx.save(); cx.translate(0, U3DY); cx.font = '14px \"Press Start 2P\", monospace'; if (cx.measureText(g.msg).width > W - 8 + 2 * EX) cx.font = '10px \"Press Start 2P\", monospace'; if (typeof u3MsgPlate === 'function') u3MsgPlate(g);",
        "cx.save(); cx.translate(0, DVDEEP ? dvMsgDy(g) : U3DY); cx.font = '14px \"Press Start 2P\", monospace'; if (cx.measureText(g.msg).width > W - 8 + 2 * EX) cx.font = '10px \"Press Start 2P\", monospace'; if (DVDEEP) dvMsgPlate(g); else if (typeof u3MsgPlate === 'function') u3MsgPlate(g);")
    fin("var sw = Math.min(W - 8 + 2 * EX, w + 14); R('#181425', W / 2 - sw / 2, 172, sw, 8 + lh * ls.length);", "var sw = Math.min(W - 8 + 2 * EX, w + 14); R(DVDEEP ? 'rgba(24,20,37,.7)' : '#181425', W / 2 - sw / 2, 172, sw, 8 + lh * ls.length);")
    # ---------- волна 3 «Вне броска» (25 декабря 2026): только картинка и необязательные экраны после матча ----------
    # скамейка между периодами: карточку «СКАМЕЙКА» в нырке рисует связка (вид с лавки, тренер, та же строка); пауза, её длительность и всё остальное прежние
    fin("    uiCutTop(g); if (g.pause > 0 && g.pauseText) uiCard(g);\n", "    uiCutTop(g); if (g.pause > 0 && g.pauseText) { if (dvBenchIn(g)) dvBenchDraw(g); else uiCard(g); }\n")
    # экран итога: необязательные кнопки «Что было в голове» и «Повтор гола от первого лица» (очков и наград не дают)
    fin("      resMore(uiPlanQuiet(g, r, m) + fxResult(g, r, m) +", "      dvResult(g, r, m) + resMore(uiPlanQuiet(g, r, m) + fxResult(g, r, m) +")
    fin("    if (p3Act(a) || giftAct(a, el) ||", "    if (dvAct(a, el) || p3Act(a) || giftAct(a, el) ||")
    # ---------- волна 4А «Двор» (25 декабря 2026): ночной каток и «3 на 3» от первого лица. Только картинка и вход со двора ----------
    # строка «Ночной каток» под двором на экране «Выйти во двор» (все игры двора живут там). Видна, только когда нырок включён
    fin("YD.el.className = 'ydov ydov--' + kind;", "YD.el.className = 'ydov ydov--' + kind + (kind === 'yard' && dvnShow() ? ' ydov--dvn' : '');")
    fin("ydSync().length + '</button></div>' + (YDT ?", "ydSync().length + '</button></div>' + dvnRow() + (YDT ?")
    fin("if (kind === 'yard') { document.getElementById('ydexit').onclick = ydExit;", "if (kind === 'yard') { dvnBind(); document.getElementById('ydexit').onclick = ydExit;")
    fin("</style>", """
/* ===== ночной каток под двором (нырок, волна 4А) ===== */
.ydov--dvn #ydmount, .ydov--dvn .ydbar { width: min(100%, 430px, calc((100vh - 154px) * 0.6667)); width: min(100%, 430px, calc((100dvh - 154px) * 0.6667)); }
.ydbar--dvn { padding-top: 0; }
.ydbar--dvn button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; text-align: center; overflow: hidden; padding: 0; min-width: 0; letter-spacing: 0; }
.ydbar--dvn button b { font: 400 7px/1.2 "Press Start 2P", monospace; color: #fee761; max-width: 100%; }
.ydbar--dvn button span { font-size: 13px; line-height: 0.95; color: #c0cbdc; white-space: nowrap; max-width: 100%; }
/* телефон боком (итоговая проверка): игра идёт вертикально. Во дворе строка новых режимов убирается, двор в прежнем размере; сами режимы открывают экран игры «ПОВЕРНИ ТЕЛЕФОН» и стоят на паузе */
@media (orientation: landscape) and (max-height: 500px) and (min-width: 560px) {
  .ydov--dvn #ydmount, .ydov--dvn .ydbar { width: min(100%, 430px, calc((100vh - 60px) * 0.6667)); width: min(100%, 430px, calc((100dvh - 60px) * 0.6667)); }
  .ydov .ydbar--dvn { display: none; }
  .dv5 { opacity: 0; pointer-events: none; }
}
/* ===== «Буллит дня» и «Играй за Штангу» (нырок, волна 4Б): свой экран поверх двора ===== */
.dv5 { position: fixed; inset: 0; z-index: 395; background: #0e0c18; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #fff; font-family: var(--body); }
.dv5-top, .dv5-box { width: min(100%, 430px, calc((100vh - 44px) * 0.64)); width: min(100%, 430px, calc((100dvh - 44px) * 0.64)); }
.dv5-top { height: 44px; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 0 0 8px; }
.dv5-top b { font: 400 8px/1.4 "Press Start 2P", monospace; color: #fee761; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.dv5-top button { flex: 0 0 44px; width: 44px; height: 44px; border: 0; background: #262b44; color: #fff; box-shadow: inset 0 0 0 2px #5a6988; font: 400 10px/1 "Press Start 2P", monospace; }
.dv5-box { position: relative; aspect-ratio: 320 / 500; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; }
.dv5-box canvas#dv5c { display: block; width: 100%; height: 100%; image-rendering: pixelated; }
.dv5-card { position: absolute; inset: 0; z-index: 6; background: rgba(14,12,24,.88); display: flex; flex-direction: column; align-items: stretch; justify-content: center; gap: 8px; padding: 12px 16px; overflow: auto; text-align: center; touch-action: manipulation; }
.dv5-card[hidden] { display: none; }
.dv5-card h3 { font: 400 13px/1.5 "Press Start 2P", monospace; color: #fee761; margin: 0; }
.dv5-card p { margin: 0; font-size: 19px; line-height: 1.1; color: #dfe9f5; }
.dv5-card p b { font-weight: 400; color: #2ce8f5; }
.dv5-card p.dv5-date { font: 400 9px/1.4 "Press Start 2P", monospace; color: #c0cbdc; }
.dv5-card p.dv5-dim { font-size: 16px; color: #8b9bb4; }
.dv5-card p.dv5-train { color: #feae34; }
.dv5-big { font: 400 20px/1.5 "Press Start 2P", monospace; color: #c0cbdc; }
.dv5-big--goal, .dv5-big--post { color: #63c74d; } .dv5-big--save { color: #2ce8f5; } .dv5-big--dpost { color: #feae34; }
.dv5-face { width: 72px; height: 72px; image-rendering: pixelated; align-self: center; }
.dv5-card .btn { min-height: 46px; padding: 10px 12px; flex: 0 0 auto; }
/* ===== «Клюшка и краги» и «Холодная голова» (нырок, волна 5) ===== */
/* строка под двором: с четвёртой кнопкой («Холодная голова») рамка кнопок в один размер рисунка (была вдвое толще), подпись на точку мельче: четыре кнопки стоят в ту же строку той же высоты, двор не уменьшается */
.ydbar--dvn { gap: 4px; }
.ydbar--dvn button { border-width: 10px !important; }
.ydbar--dvn button span { font-size: 12px; }
.ydbar--dvn #ydhead b { color: #2ce8f5; }
.dv6 .dv5-card { gap: 5px; padding: 8px 16px; }
.dv6 .dv5-card .btn { min-height: 44px; padding: 8px 12px; }
.dv6-gear { position: absolute; left: 0; right: 0; top: 0; height: 58%; z-index: 6; background: rgba(14,12,24,.93); display: flex; flex-direction: column; gap: 4px; padding: 6px 8px; touch-action: manipulation; box-shadow: 0 2px 0 #3a4466; }
.dv6-gear[hidden] { display: none; }
.dv6-cols { flex: 1 1 auto; min-height: 0; display: flex; gap: 8px; }
.dv6-col { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.dv6-col h4 { margin: 0; font: 400 8px/1.5 "Press Start 2P", monospace; color: #fee761; text-align: center; }
.dv6-it { flex: 1 1 0; min-height: 0; max-height: 44px; display: flex; align-items: center; gap: 6px; padding: 0 6px; border: 0; background: #262b44; color: #fff; box-shadow: inset 0 0 0 2px #3a4466; text-align: left; overflow: hidden; }
.dv6-it canvas { flex: 0 0 22px; width: 22px; height: 22px; image-rendering: pixelated; }
.dv6-it span { font: 400 7px/1.3 "Press Start 2P", monospace; min-width: 0; }
.dv6-it--lock { background: #181425; } .dv6-it--lock span { color: #8b9bb4; } .dv6-it--lock canvas { opacity: .55; }
.dv6-it--try { box-shadow: inset 0 0 0 2px #2ce8f5; }
.dv6-it[aria-pressed="true"] { box-shadow: inset 0 0 0 2px #63c74d; } .dv6-it[aria-pressed="true"] span { color: #fee761; }
.dv6-info { flex: 0 0 auto; margin: 0; min-height: 34px; font-size: 16px; line-height: 1.05; color: #c0cbdc; text-align: center; }
.dv6-info b { font-weight: 400; color: #fee761; } .dv6-info i { font-style: normal; color: #feae34; }
</style>""")
    # ночной каток: пока слой нырка на экране, дома, гаражи, сугробы и фонарь вида сверху не рисуются (они стоят в модели), остаётся снег
    fin("  function nightDraw(g) {\n", "  function nightDraw(g) {\n    if (dvNightHud(g)) return;\n")
    # после ночного катка, открытого со двора, кнопка ведёт обратно во двор
    fin("Или чтобы она такой стала».') + '</p>',\n      '<button class=\"btn\" type=\"button\" data-act=\"home\">В РАЗДЕВАЛКУ</button>');", "Или чтобы она такой стала».') + '</p>',\n      dvnEndBtn());")
    # 3 на 3 во дворе: после рисования кадра мост нырка рисует свой слой поверх холста; когда матч уходит с экрана, слой снимается. Шаги матча, ввод и случайные числа 3 на 3 не трогаются
    fin("actBtn(); r3Paint(q, cv, V); if (q.ph === 'done') return finish(); raf = requestAnimationFrame(loop);", "actBtn(); r3Paint(q, cv, V); if (window.__r3dive) window.__r3dive(q, cv, V, paused); if (q.ph === 'done') return finish(); raf = requestAnimationFrame(loop);")
    fin("var q = Q; cancelAnimationFrame(raf); if (!q) return; Q = null; cv = null; paused = false;", "var q = Q; cancelAnimationFrame(raf); if (window.__r3dive) window.__r3dive(null); if (!q) return; Q = null; cv = null; paused = false;")
    fin("function stop() { if (dead) return; keep(); dead = true; cancelAnimationFrame(raf); Q = null;", "function stop() { if (dead) return; keep(); dead = true; cancelAnimationFrame(raf); if (window.__r3dive) window.__r3dive(null); Q = null;")
assert chr(8212) not in s
open(p,'w',encoding='utf-8').write(s)
