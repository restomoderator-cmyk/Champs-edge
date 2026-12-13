# Версия 99 (решения владельца 12 декабря): главный экран с нижней панелью и шторками, места под спонсора, журнал «открыл раздел».
# Правки поверх patch-r13.py (запускается из build_next.py во временной папке). Подключает hub-next.js и ставит его крючки в собранный текст.
import os as _os, json as _json
p='mvp2.html';s=open(p,encoding='utf-8').read()
def fin(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
_d = _os.path.dirname(_os.path.abspath(__file__))
# строка «дальше пока ничего нет» та же, что в сборке (в сборках «только путь 2» и «пути 1-3» она своя); раздел «Дед» в этих сборках вырезан
_end = 'Все готовые матчи пройдены. Продолжение в работе.'
for _q in ('Путь 2 пройден. Продолжение в работе.', 'Путь 3 пройден. Продолжение в работе.'):
    if _q in s: _end = _q
_noded = "function dedOpen() { return false; }" in s
_mod = "  var HUB_END = " + _json.dumps(_end, ensure_ascii=False) + ", HUB_NODED = " + ('true' if _noded else 'false') + ";\n" + open(_d + '/hub-next.js', encoding='utf-8').read()
_k = s.rindex("\n  home();\n"); assert s.count("\n  pxHomeFix();\n  home();\n") <= 1
_k2 = s.rfind("\n  pxHomeFix();\n  home();\n"); _k = _k2 if _k2 >= 0 else _k
s = s[:_k] + "\n" + _mod + s[_k:]
# шапка главного экрана своя: номер, прозвище, клуб, настройки и звук значками
fin("function hud(title) { var nb = {", "function hud(title) { if (view === 'home' && typeof hubHud === 'function' && !SIM) return hubHud(); var nb = {")
# нажатия: шторки и запись «открыл раздел»
fin("    SFX.tap();\n    if (a === 'home') return home();", "    SFX.tap();\n    if (typeof hubAct === 'function' && hubAct(a, el)) return;\n    if (a === 'home') return home();")
fin("case 'pause_pd': x = ", "case 'hub_open': x = typeof hubLogText === 'function' ? hubLogText(r) : 'открыл раздел ' + r.k; break;\n      case 'pause_pd': x = ")
# подгонка раздевалки по высоте
fin("  function uiHubFit() {\n    try {", "  function uiHubFit() {\n    try { if (typeof hubFit === 'function' && hubFit()) return;")
# лёд: борта и центр льда с местом под спонсора
if "bench(g); if (g.u4D && typeof u4OwnNet === 'function') u4OwnNet(g); }" in s:
    fin("bench(g); if (g.u4D && typeof u4OwnNet === 'function') u4OwnNet(g); }", "if (typeof spIce === 'function') spIce(g); bench(g); if (g.u4D && typeof u4OwnNet === 'function') u4OwnNet(g); }")
else:
    fin("      bench(g); }", "      if (typeof spIce === 'function') spIce(g); bench(g); }")
# шкалы «Слава» и «Зеркало» (путь 2) встают второй строкой полосы шкал; объяснение не абзацем в карточке, а подсказкой поверх картинки
if "function pxFameRow() {" in s:
    fin("var hp = document.querySelector('.hcard .hpips'); if (!hp || document.getElementById('pxfame')) return;", "var hp = document.querySelector('.hstat .hpips') || document.querySelector('.hcard .hpips'); if (!hp || document.getElementById('pxfame')) return;")
    fin("function pxFameFit() { try { var e = document.getElementById('pxfamep'), dr = document.querySelector('.hub .hdoor'); if (!e || e.hidden || !dr || e.getAttribute('data-act')) return;",
        "function pxFameFit() { try { var e = document.getElementById('pxfamep'), dr = document.querySelector('.hub .hdoor'); if (e && e.closest && e.closest('.hstat')) { if (!e.getAttribute('data-act')) { e.setAttribute('data-act', 'pxfame'); e.insertAdjacentHTML('beforeend', ' <b>Нажми сюда, чтобы скрыть.</b>'); } return; } if (!e || e.hidden || !dr || e.getAttribute('data-act')) return;")
    fin("if (first) { PXFS = 1; pxFameFit(); } }", "if (first) PXFS = 1; pxFameFit(); }")
fin("</style>", r"""
/* ===== версия 99: главный экран с нижней панелью ===== */
.hud--home { gap: 8px; padding-block: 8px 6px; min-height: 58px; }
.hud--home .hsp { flex: 1 1 auto; }
.hud--home .hcard { flex: 1 1 auto; min-width: 0; display: flex; align-items: center; gap: 9px; background: none; border: 0; padding: 0; cursor: pointer; }
.hud--home .hnum { flex: none; font-size: 13px; min-width: 36px; width: 36px; height: 36px; box-shadow: 0 3px 0 #1b9aa3; }
.hud--home .hwho { gap: 3px; min-width: 0; flex: 1 1 auto; }
.hud--home .hnick { font-size: 11px; line-height: 1.1; min-height: 0; padding: 0; }
.hud--home .hrole { font-size: 14px; line-height: 1; }
.hud--home .hline3 { display: flex; align-items: center; gap: 7px; min-width: 0; padding: 2px 2px 0; }
.hud--home .hchr, .hud--home .hchr--none { position: static; flex: none; font-size: 13px; padding: 0 5px 1px; }
.hib { flex: none; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; border: 2px solid var(--steel); background: #262b44; padding: 0; cursor: pointer; }
.hib[aria-pressed="false"] { opacity: .5; }
.hpx { display: block; shape-rendering: crispEdges; flex: none; }
.hface { image-rendering: pixelated; width: auto; }
.hface--lk { filter: grayscale(1); opacity: .45; }
.stage.gut:has(.hub99) { padding: 0; overflow: hidden; }
.stage.stage--hubx:has(.hub99) { overflow-y: auto; }
.stage__in:has(.hub99) { margin: 0; gap: 0; height: 100%; min-height: 0; }
.stage--hubx .stage__in:has(.hub99) { height: auto; }
.hstat { flex: none; position: relative; background: #262b44; border-bottom: 3px solid var(--slate); padding: 5px 12px; }
.hstat .hpips { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 10px; }
.hstat .hpips span { font-family: var(--body); font-size: 14px; line-height: 1; letter-spacing: .03em; color: var(--mist); display: flex; flex-direction: row; align-items: center; gap: 5px; white-space: nowrap; }
.hstat .pips { gap: 3px; }
.hstat .pips i { width: 12px; height: 8px; }
.hstat #pxfamep { position: absolute; left: 0; right: 0; top: 100%; z-index: 6; margin: 0; padding: 8px 12px; background: #262b44; border: 3px solid var(--steel); border-width: 3px 0; font-size: 17px; line-height: 1.1; cursor: pointer; }
.hub.hub99 { flex: 0 1 auto; min-height: 0; width: 100%; margin: 0; border: 0; box-shadow: none; overflow: hidden; }
.stage--hubx .hub.hub99 { flex: none; }
.hubin { position: relative; }
.hs.hz { display: block; min-width: 44px; min-height: 44px; }
.hs.hz span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; padding: 0; box-shadow: none; animation: none; transform: none; }
.hs.hz:active, .hs.hz:focus-visible { box-shadow: inset 0 0 0 3px #2ce8f5; background: rgba(44,232,245,.12); outline: 0; }
.hub99 .hdoor, .hub99 .hded--door { position: absolute; left: 20%; right: 20%; bottom: 5%; margin: 0; }
.hub99 .hded--door { align-self: auto; }
.hub99 .hdone { position: absolute; left: 12%; right: 12%; bottom: 7%; margin: 0; padding: 8px 10px; text-align: center; font-size: 17px; line-height: 1.1; color: #ffffff; background: rgba(24,20,37,.9); box-shadow: 0 0 0 2px var(--steel); }
.hextra { padding-block: 8px; display: flex; flex-direction: column; gap: 8px; }
.foot:has(.hbar) { padding: 0; border-top: 0; gap: 0; }
.hscene { display: flex; align-items: center; gap: 9px; margin: 5px 12px; min-height: 44px; padding: 0 12px; border: 0; background: var(--yellow); color: var(--ink); font-family: var(--body); font-size: 19px; letter-spacing: .04em; box-shadow: inset 0 -4px 0 var(--gold); cursor: pointer; }
.hscene b { font-weight: 400; white-space: nowrap; }
.hscene small { font-size: 15px; opacity: .7; margin-left: auto; white-space: nowrap; }
.hhint { margin: 0; padding: 5px 12px 6px; font-family: var(--body); font-size: 15px; line-height: 1.05; letter-spacing: .02em; text-align: center; color: #8b9bb4; }
.hbarw { position: relative; }
.hbar { position: relative; z-index: 32; display: flex; background: #262b44; border-top: 3px solid var(--slate); padding: 0 4px max(10px, env(safe-area-inset-bottom, 0px)); }
.hbar button { flex: 1 1 0; min-width: 0; height: 62px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; border: 0; background: none; padding: 0; font-family: var(--body); font-size: 13.5px; letter-spacing: .03em; color: var(--mist); position: relative; cursor: pointer; }
.hbar button span { line-height: 1; white-space: nowrap; }
.hbar button.act { color: var(--yellow); background: var(--ink); box-shadow: inset 0 3px 0 var(--yellow); }
.hbar button.lk { color: var(--steel); gap: 4px; cursor: default; }
.hbar button em { font-style: normal; font-size: 10.5px; line-height: 1; color: var(--steel); margin-top: -3px; white-space: nowrap; }
.hbdg { position: absolute; font-style: normal; top: 6px; right: calc(50% - 26px); min-width: 16px; height: 16px; padding: 0 3px; background: var(--yellow); color: var(--ink); font: normal 7px/16px var(--head); text-align: center; box-shadow: 0 0 0 2px var(--ink); }
.hdim { position: fixed; inset: 0; z-index: 30; background: rgba(14,12,24,.72); }
.hdim[hidden], .hsheet[hidden] { display: none; }
.hsheet { position: absolute; left: 0; right: 0; bottom: 100%; z-index: 31; max-height: calc(100dvh - 150px); overflow-y: auto; background: #262b44; border-top: 3px solid var(--yellow); padding: 14px 12px; }
.hsheet h3 { display: flex; align-items: center; justify-content: space-between; margin: -6px 0 4px; font: normal 10px var(--head); color: var(--yellow); }
.hcls { width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; margin-right: -8px; border: 0; background: none; padding: 0; cursor: pointer; }
.hsub { margin: 0 0 10px; font-family: var(--body); font-size: 15px; line-height: 1.1; color: var(--mist); letter-spacing: .02em; }
.hgrid { display: grid; gap: 8px; }
.hbig { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-width: 0; min-height: 88px; padding: 8px 4px; border: 0; background: var(--ink); box-shadow: inset 0 0 0 2px var(--steel); font-family: var(--body); font-size: 16px; letter-spacing: .04em; color: #ffffff; position: relative; text-align: center; cursor: pointer; }
.hbig b { font-weight: 400; line-height: 1.05; }
.hbig small { font-size: 13px; color: #8b9bb4; line-height: 1; }
.hbig--wide { grid-column: 1 / -1; min-height: 76px; }
.hbig--hl { box-shadow: inset 0 0 0 2px var(--yellow); }
.hbig--lk { color: var(--steel); cursor: default; box-shadow: inset 0 0 0 2px #3a4466; }
.hbig--lk small { color: var(--steel); }
.hchip { position: absolute; top: 6px; right: 6px; font-style: normal; font-size: 12px; line-height: 1; letter-spacing: .03em; padding: 3px 6px; background: var(--yellow); color: var(--ink); }
@media (max-width: 359px) { .hbar button { font-size: 12px; } .hbar button em { font-size: 9.5px; } .hstat .hpips span { font-size: 13px; } .hstat .pips i { width: 9px; } }
</style>""")
# 13 декабря, владелец: на его телефоне после выбора трёх черт не видно кнопки «ГОТОВО» внизу. Двойная защита: кнопка ещё и прямо под строкой «Выбрано: 3 из 3», экран сам прокручивается к ней
fin("""'</div><p class="note">Выбрано: ' + n + ' из 3</p>',""", """'</div><p class="note">Выбрано: ' + n + ' из 3</p>' + (n === 3 ? '<button class="btn" type="button" data-act="valdone" id="valdone2" style="margin-top:12px">ГОТОВО ▶</button>' : ''),""")
fin("""      '<button class="btn" type="button" data-act="valdone"' + (n === 3 ? '' : ' disabled') + '>ГОТОВО ▶</button>');
  }""", """      '<button class="btn" type="button" data-act="valdone"' + (n === 3 ? '' : ' disabled') + '>ГОТОВО ▶</button>');
    if (n === 3) setTimeout(function () { try { var b = document.getElementById('valdone2'); if (b && view === 'values') b.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {} }, 60);
  }""")
open(p,'w',encoding='utf-8').write(s)
