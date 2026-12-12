# Круг 12, заход 1: правки поверх patch-next.py (запускается из build_next.py во временной папке).
# Подключает r12-next.js (механики пути 3 и финал) и ставит его крючки в собранный текст. В сборке без путей 2 и 3 ничего не делает.
import os as _os
p='mvp2.html';s=open(p,encoding='utf-8').read()
def fin(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
if "  pxHomeFix();\n  home();" in s:
    fin("  pxHomeFix();\n  home();", open(_os.path.dirname(_os.path.abspath(__file__)) + '/r12-next.js', encoding='utf-8').read() + "  pxHomeFix();\n  home();")
    fin("lsTick(g, dt); if (g.pause > 0 || g.fight) return;\n    var teaching", "lsTick(g, dt); if (g.pause > 0 || g.fight) return; if (typeof r12Tick === 'function' && r12Tick(g, dt)) return;\n    var teaching")
    fin("screen('ИТОГ', '<i class=\"resmark\" hidden></i>", "screen('ИТОГ', (typeof r12Fin === 'function' ? r12Fin(m, r, first) : '') + '<i class=\"resmark\" hidden></i>")
    fin("who = uiWho(who); if (!who || alone()) return;", "who = uiWho(who); if (!who || alone()) return; if (typeof r12Bark === 'function') { who = r12Bark(who); if (!who) return; }")
    fin("hotS: !sure && p3Cold(g),", "hotS: !sure && (typeof r12Cap === 'function' && r12Cap(g) ? 2 : p3Cold(g)),")
    fin("p.hotS ? 'ЭТОГО ВРАТАРЯ ПРОБИВАЕТ ТОЛЬКО ХОЛОДНАЯ ГОЛОВА: СНАЧАЛА ФОКУС'", "p.hotS === 2 ? 'ВЕДЁШЬ В ДВЕ ШАЙБЫ: ИХ ВРАТАРЬ СЕЙЧАС БЕРЁТ ВСЁ' : p.hotS ? 'ЭТОГО ВРАТАРЯ ПРОБИВАЕТ ТОЛЬКО ХОЛОДНАЯ ГОЛОВА: СНАЧАЛА ФОКУС'")
    fin("M.about + pxAbout() + p3About()", "M.about + pxAbout() + p3About() + (typeof r12About === 'function' ? r12About() : '')")
open(p,'w',encoding='utf-8').write(s)
