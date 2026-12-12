# Круг 12, заход 1: правки поверх patch-next.py (запускается из build_next.py во временной папке).
# Подключает r12-next.js (механики пути 3 и финал) и ставит его крючки в собранный текст. В сборке без путей 2 и 3 ничего не делает.
import os as _os
p='mvp2.html';s=open(p,encoding='utf-8').read()
def fin(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
if "  pxHomeFix();\n  home();" in s:
    _d = _os.path.dirname(_os.path.abspath(__file__))
    fin("  pxHomeFix();\n  home();", open(_d + '/r12-next.js', encoding='utf-8').read() + open(_d + '/r12c-next.js', encoding='utf-8').read() + "  pxHomeFix();\n  home();")
    # заход 3: древо навыков по путям (мелкие деления, откат красным, кнопка починки), значки подарков, плашка «навык» под вариантом решения
    fin("</style>", ".pips--s { gap: 3px; }\n.pips--s i { width: 9px; }\n.pips i.dm { background: #5a1f2b; border-color: #e43b44; }\n.skrow--dm { border-color: #e43b44; }\n.skrow .grow span.skdm { color: #ff7a82; }\n.skbtn.skbtn--fix { background: #e43b44; color: #ffffff; box-shadow: inset 0 3px 0 #ff7a82, inset 0 -3px 0 #9e2835; }\n.skbtn.skbtn--fix:disabled { background: #3a4466; color: #8b9bb4; box-shadow: none; }\n.itic { width: 48px; height: 48px; flex: 0 0 48px; align-self: flex-start; image-rendering: pixelated; image-rendering: crisp-edges; background: #3a4466; border: 2px solid #5a6988; }\n.skrow--old { opacity: .82; }\n</style>")
    fin("ml: S.p3 ? S.p3.mal || 0 : 0 }; }", "ml: S.p3 ? S.p3.mal || 0 : 0, sd: typeof skDmgAll === 'function' ? skDmgAll() : 0 }; }")
    fin("mt('ДОВЕРИЕ МАЛОГО', a.ml - b.ml);", "mt('ДОВЕРИЕ МАЛОГО', a.ml - b.ml); if (a.sd > b.sd) chip('dn', 'НАВЫК ▼ −' + (a.sd - b.sd));")
    fin("lsTick(g, dt); if (g.pause > 0 || g.fight) return;\n    var teaching", "lsTick(g, dt); if (g.pause > 0 || g.fight) return; if (typeof r12Tick === 'function' && r12Tick(g, dt)) return;\n    var teaching")
    fin("screen('ИТОГ', '<i class=\"resmark\" hidden></i>", "screen('ИТОГ', (typeof r12Fin === 'function' ? r12Fin(m, r, first) : '') + '<i class=\"resmark\" hidden></i>")
    fin("who = uiWho(who); if (!who || alone()) return;", "who = uiWho(who); if (!who || alone()) return; if (typeof r12Bark === 'function') { who = r12Bark(who); if (!who) return; }")
    fin("hotS: !sure && p3Cold(g),", "hotS: !sure && (typeof r12Cap === 'function' && r12Cap(g) ? 2 : p3Cold(g)),")
    fin("p.hotS ? 'ЭТОГО ВРАТАРЯ ПРОБИВАЕТ ТОЛЬКО ХОЛОДНАЯ ГОЛОВА: СНАЧАЛА ФОКУС'", "p.hotS === 2 ? 'ВЕДЁШЬ В ДВЕ ШАЙБЫ: ИХ ВРАТАРЬ СЕЙЧАС БЕРЁТ ВСЁ' : p.hotS ? 'ЭТОГО ВРАТАРЯ ПРОБИВАЕТ ТОЛЬКО ХОЛОДНАЯ ГОЛОВА: СНАЧАЛА ФОКУС'")
    fin("M.about + pxAbout() + p3About()", "M.about + pxAbout() + p3About() + (typeof r12About === 'function' ? r12About() : '')")
open(p,'w',encoding='utf-8').write(s)
