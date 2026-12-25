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
    _m = open(_d + '/dive-next.js', encoding='utf-8').read(); assert chr(8212) not in _m and '</script' not in _m
    # модуль встаёт последним: его обёртка над рисованием игрока должна быть самой внешней
    fin("\n  pxHomeFix();\n  home();\n})();", "\n" + _m + "\n  pxHomeFix();\n  home();\n})();")
    # начало кадра: запись того, что игра рисует; если прошлый кадр оборвался, холст возвращается на место
    fin("    recFrame(G); u3Begin(G);\n", "    if (DVBASE) { cx = DVBASE; DVBASE = null; } DVREC = dvOn() ? [] : null; DVA = null; DVL = [];\n    recFrame(G); u3Begin(G);\n")
    # прицел: те же числа, что игра только что посчитала для вида сверху
    fin("var x1 = s[0] + Math.tan(A.a - sp + jit) * dy, x2 = s[0] + Math.tan(A.a + sp + jit) * dy, xc = s[0] + Math.tan(A.a) * dy;",
        "var x1 = s[0] + Math.tan(A.a - sp + jit) * dy, x2 = s[0] + Math.tan(A.a + sp + jit) * dy, xc = s[0] + Math.tan(A.a) * dy; DVA = { a: A.a, sp: sp, top: top, x1: x1, x2: x2, xc: xc, armed: A.armed, lb: null, blocked: false, mxc: null };")
    fin("g.heat >= 0.33 ? '254,174,52' : '99,199,77', al = PR ? 1 : 0.35;", "g.heat >= 0.33 ? '254,174,52' : '99,199,77', al = PR ? 1 : 0.35; DVA.col = col;")
    fin("var lb = laneBlocked(s, A.a, top); if (lb) {", "var lb = laneBlocked(s, A.a, top); DVA.lb = lb; if (lb) {")
    fin("var mxc = Math.max(NET_L - 12, Math.min(NET_R + 12, xc)), myc = GOAL_Y - 14;", "var mxc = Math.max(NET_L - 12, Math.min(NET_R + 12, xc)), myc = GOAL_Y - 14; DVA.blocked = blocked; DVA.mxc = mxc;")
    # вратарь: тот же кадр, что нарисован сверху
    fin("if (gi) { cx.drawImage(gi, Math.round(gxx - 9), 51, 62, 52);", "if (gi) { if (DVREC) DVREC.push(['gk', gi, Math.round(gxx - 9) + glx, 51 + gout + gly, 62, 52, g.empty ? 0 : 1]); cx.drawImage(gi, Math.round(gxx - 9), 51, 62, 52);")
    # лёд и игроки нарисованы, дальше надписи и кнопки: здесь решается, ныряет ли камера
    fin("    if (cam) cx.translate(0, cam);\n    if (zmK) { cx.translate(zmX, zmY); cx.scale(1 / zmS, 1 / zmS); cx.translate(-zmX, -zmY); }\n",
        "    if (cam) cx.translate(0, cam);\n    if (zmK) { cx.translate(zmX, zmY); cx.scale(1 / zmS, 1 / zmS); cx.translate(-zmX, -zmY); }\n    dvSplit(g, cam);\n")
    fin("    u3Flush(g); u3So(g); uiDrawEnd(g);\n", "    u3Flush(g); u3So(g); uiDrawEnd(g);\n    if (DVBASE) { cx = DVBASE; DVBASE = null; }\n")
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
    fin("tg('short', !S.short, 'ПЛОЩАДКА: ДЛИННАЯ. Камера едет за игроком', 'ПЛОЩАДКА: КОРОТКАЯ, как раньше') +", "tg('short', !S.short, 'ПЛОЩАДКА: ДЛИННАЯ. Камера едет за игроком', 'ПЛОЩАДКА: КОРОТКАЯ, как раньше') + dvSetBtn() +")
assert chr(8212) not in s
open(p,'w',encoding='utf-8').write(s)
