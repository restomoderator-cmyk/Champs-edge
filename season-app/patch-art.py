# Рисунки художницы (сдачи 14 и 15 декабря): подключает art-next.js и ставит его крючки в собранный текст.
# Запускается из build_next.py во временной папке последним, поверх patch-r14.py.
import os as _os
p='mvp2.html';s=open(p,encoding='utf-8').read()
def fin(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
_d = _os.path.dirname(_os.path.abspath(__file__))
_mod = open(_d + '/art-next.js', encoding='utf-8').read()
_k2 = s.rfind("\n  pxHomeFix();\n  home();\n"); _k = _k2 if _k2 >= 0 else s.rindex("\n  home();\n")
s = s[:_k] + "\n" + _mod + s[_k:]
# лёд длинной площадки: рисунок вместо разметки кодом
_a = "      R('#dfe9f5', 8 - EX, -28, W - 16 + 2 * EX, WH() + 20); for (var my = 300;"
_b = "cx.arc(160, 137, 30, 0.25, 2.89); cx.stroke();\n"
assert s.count(_a) == 1 and s.count(_b) == 1 and s.index(_a) < s.index(_b)
s = s.replace(_a, "      if (!(typeof artRink === 'function' && artRink(g))) {\n" + _a).replace(_b, _b + "      }\n")
fin("var rk = img('rink.png'); if (rk) cx.drawImage(rk, -EX, 0, W + 2 * EX, H);", "var rk = typeof artRk === 'function' ? artRk(g, nk) : img('rink.png'); if (rk) cx.drawImage(rk, -EX, 0, W + 2 * EX, H);")
# замах перед броском: свой кадр художницы
fin("cx.drawImage(swk >= 0.35 && him.sh ? him.sh : him, -25,", "cx.drawImage(swk >= 0.35 && him.sh ? him.sh : (him.wu || him), -25,")
# шайба лежит на крюке нарисованной клюшки
fin("if (p.s === 'ready') { if (!g.dkI) puckAt(s[0], s[1]);", "if (p.s === 'ready') { if (!g.dkI) puckAt(s[0], s[1] + (typeof artPuckDy === 'function' ? artPuckDy() : 0));")
# значки навыков от художницы: слева от названия навыка
fin("'\"><div class=\"grow\"><b>' + q[1].toUpperCase() + (isRec ?", "'\">' + (typeof artSk === 'function' ? artSk(q[0]) : '') + '<div class=\"grow\"><b>' + q[1].toUpperCase() + (isRec ?")
fin("</style>", """
/* ===== рисунки художницы: значки ===== */
.hart, .hart16, .skic { image-rendering: pixelated; image-rendering: crisp-edges; flex: none; }
.hart16 { display: inline-block; vertical-align: middle; margin-right: 3px; }
.skic { width: 48px; height: 48px; margin-right: 10px; align-self: center; border: 2px solid #181425; box-sizing: content-box; }
@media (max-width: 379px) { .skic { width: 24px; height: 24px; margin-right: 7px; align-self: flex-start; } }
</style>""")
# находка 118: кнопка «Характер» не закрывает игроков. Пока под ней кто-то есть и нажимать её не пора, она просвечивает
fin("cx.globalAlpha = cbOn ? 1 : 0.6;", "cx.globalAlpha = (cbOn ? 1 : 0.6) * (!cbOn && typeof artUnder === 'function' ? artUnder(g, cbx, CB.y, CB.w, CB.h) : 1);")
open(p,'w',encoding='utf-8').write(s)
