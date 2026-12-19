# Графика PixelLab (19 декабря 2026): подключает pl-next.js и ставит его крючки в собранный текст.
# Запускается из build_next.py во временной папке после patch-gift.py. Файлы в assets/ кладёт tools/pl_install.py.
import os as _os, json as _json
p='mvp2.html';s=open(p,encoding='utf-8').read()
def fin(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
_d = _os.path.dirname(_os.path.abspath(__file__))
_mod = open(_d + '/pl-next.js', encoding='utf-8').read(); assert chr(8212) not in _mod
# точки крюка в кадрах лент финтов (tools/finty/kryuk.py пишет assets/*.kryuk.json): [x, y шайбы, 1 если кадр спиной]
import glob as _glob
_hk = {}
for _f in sorted(_glob.glob((_os.environ.get('SEASON_ASSETS') or _d + '/assets') + '/*.kryuk.json')):
    _j = _json.load(open(_f, encoding='utf-8')); _n = _j['lenta'][:-4]
    if not _j['frames'] or not all(_q.get('est') for _q in _j['frames']): continue
    _hk[_n] = [[_q['shayba'][0], _q['shayba'][1], 1 if _q.get('za_spinoy') else 0] for _q in _j['frames']]
assert _mod.count('/*PLHK*/{}') == 1
_mod = _mod.replace('/*PLHK*/{}', _json.dumps(_hk, separators=(',', ':')))
_k2 = s.rfind("\n  pxHomeFix();\n  home();\n"); _k = _k2 if _k2 >= 0 else s.rindex("\n  home();\n")
s = s[:_k] + "\n" + _mod + s[_k:]
# ---- финты лентами: на льду и на планшете (шайба на крюке кадра) ----
fin("cx.fillRect(Math.round(g.px - 20), Math.round(fy - 2), 40, 5); poseFig(cx, g.px, fy - 15 * z, o);", "cx.fillRect(Math.round(g.px - 20), Math.round(fy - 2), 40, 5); q.plPk = null; q.plHide = 0; if (!(typeof plDkIce === 'function' && plDkIce(g, q, o, g.px, fy - 15 * z, z))) poseFig(cx, g.px, fy - 15 * z, o);")
fin("    if (pk) { q.tr = q.tr || [];", "    if (q.plHide) pk = null; else if (q.plPk) pk = q.plPk;\n    if (pk) { q.tr = q.tr || [];")
fin("var mir = DKMIR && k === 'lac', u = fail ? Math.min(t, 1) / 3.4 : Math.max(0, Math.min(1, t / D)), me = spr.me, i, sl = fail ? Math.max(0, t - 1) : 0;", "var mir = DKMIR && k === 'lac', u = fail ? Math.min(t, 1) / 3.4 : Math.max(0, Math.min(1, t / D)), me = spr.me, i, sl = fail ? Math.max(0, t - 1) : 0; if (typeof plDkPad === 'function') plDkPad(k, t, u, mir, fail, sl);")
fin("function man(x, y, ph, o) { if (typeof poseFig === 'function') {", "function man(x, y, ph, o) { if (typeof plDkMan === 'function' && plDkMan(c, x, y, o)) return; if (typeof poseFig === 'function') {")
fin("function puck(x, y, hi) { x += sl * 70; y += sl * 46;", "function puck(x, y, hi) { var plq = typeof plDkPuck === 'function' ? plDkPuck() : null; if (plq && plq.hide) return; if (plq) { x = plq[0]; y = plq[1]; } x += sl * 70; y += sl * 46;")
# ---- игроки: кто едет (сторона, торможение) ----
fin("d.x, d.y - 12, d.ph || 0, !(d.hold > 0), d.y * 0.013);", "d.x, d.y - 12, d.ph || 0, !(d.hold > 0), d.y * 0.013, d);")
fin("g.ch.x - 25, g.ch.y - 27, (g.an && g.an.ch.ph) || 0, !!(g.an && g.an.ch.on));", "g.ch.x - 25, g.ch.y - 27, (g.an && g.an.ch.ph) || 0, !!(g.an && g.an.ch.on), 0, g.an ? g.an.ch : null);")
fin("g.mate.x - 25, g.mate.y - 27, (g.an && g.an.mate.ph) || 0, !!(g.an && g.an.mate.on), 0.6);", "g.mate.x - 25, g.mate.y - 27, (g.an && g.an.mate.ph) || 0, !!(g.an && g.an.mate.on), 0.6, g.an ? g.an.mate : null);")
fin("else skater(him, g.px - 25, g.py - 27 - jy - cj, ha.ph || 0, !!ha.on); }", "else skater(him, g.px - 25, g.py - 27 - jy - cj, ha.ph || 0, !!ha.on, 0, ha); }")
# бросок: лента кадров
fin("if (g.swing > 0) { var swk = 1 - g.swing / 0.26,", "if (g.swing > 0 && typeof plShot === 'function' && plShot(g, him, g.px - 25, g.py - 27 - jy - cj)) { } else if (g.swing > 0) { var swk = 1 - g.swing / 0.26,")
# празднование гола: лента вместо фигуры из кода
fin("co.z = cz2; poseFig(cx, g.px + cox, ffy - 15 * cz2 - cj, co); }", "co.z = cz2; if (!(typeof plFig === 'function' && plFig(cx, g.px + cox, ffy - 15 * cz2 - cj, co))) poseFig(cx, g.px + cox, ffy - 15 * cz2 - cj, co); }")
# заставка празднования гола: герой и партнёр лентами
fin("mq.trim = mk3.t; poseFig(c, mate[0], mate[1], mq); }\n    poseFig(c, px, py, o);", "mq.trim = mk3.t; if (!(typeof plFig === 'function' && plFig(c, mate[0], mate[1], mq))) poseFig(c, mate[0], mate[1], mq); }\n    if (!(typeof plFig === 'function' && plFig(c, px, py, o))) poseFig(c, px, py, o);")
# праздник победы: свои игроки лентами
fin("B('rgba(58,68,102,.28)', m.x - 12, m.y + 25, 26, 4); if (typeof poseFig === 'function') poseFig(c, m.x, m.y, o); else {", "B('rgba(58,68,102,.28)', m.x - 12, m.y + 25, 26, 4); if (typeof plFig === 'function' && plFig(c, m.x, m.y, o)) { } else if (typeof poseFig === 'function') poseFig(c, m.x, m.y, o); else {")
# буллиты: вратарь рисунком
fin("if (gi) x.drawImage(gi, gxr - 21, 34); else { var gy = 38;", "if (gi) x.drawImage(gi, gxr - 21, 34); else if (typeof plDuelGk === 'function' && plDuelGk(x, kc, gxr)) { } else { var gy = 38;")
# плашка реплики и имя говорящего: рамки 9-срезом
fin("R(c, '#0e0c18', 10, by + 2, 304, bh); R(c, col, 8, by, 304, bh);", "var plb = typeof plBubble === 'function' && plBubble(c, col, 8, by, 304, bh); if (!plb) { R(c, '#0e0c18', 10, by + 2, 304, bh); R(c, col, 8, by, 304, bh); }")
fin("R(c, '#0e0c18', 8, by - 13, nw / 2 + 2, 14); R(c, '#2ce8f5', 8, by - 13, nw / 2, 13);", "if (!(typeof plNameTag === 'function' && plNameTag(c, 8, by - 13, Math.round(nw / 2), 13))) { R(c, '#0e0c18', 8, by - 13, nw / 2 + 2, 14); R(c, '#2ce8f5', 8, by - 13, nw / 2, 13); }")
# ---- вратарь: позы ----
fin("var gi = img(gh >= 0.66 ? 'goalie_hot.png'", "var gi = (typeof plGoalie === 'function' && plGoalie(g, gh)) || img(gh >= 0.66 ? 'goalie_hot.png'")
fin("if (g.gkDn > 0.02) { cx.translate(gxx + GW / 2, 102);", "if (g.gkDn > 0.02 && !(typeof plGkFlat === 'function' && plGkFlat(g))) { cx.translate(gxx + GW / 2, 102);")
# ---- эффекты ----
fin("if (p.s === 'fly') { g.trail.forEach(function (q, k) {", "if (p.s === 'fly') { if (!(typeof plTrail === 'function' && plTrail(g, p))) g.trail.forEach(function (q, k) {")
fin("g.parts.forEach(function (q) { R(q.c, q.x, q.y, 3, 3); });", "g.parts.forEach(function (q) { R(q.c, q.x, q.y, 3, 3); }); if (typeof plFxDraw === 'function') plFxDraw(g);")
fin("    if (cup) for (i = 0; i < 70; i++) { var cyq =", "    if (typeof plParty === 'function' && plParty(c, t, cup, Hh)) { } else if (cup) for (i = 0; i < 70; i++) { var cyq =")
# ---- сцены: говорящий рот ----
fin("o.talk = k === who && fx.typing && Math.floor(", "o.speak = k === who && !!fx.typing; o.talk = k === who && fx.typing && Math.floor(")
fin("if (!AS[fn] && FACE_WAIT[fn]) fn = FACE_WAIT[fn]; if (!img(fn)) fn = 'fc_' + base + '_norm_c.png';", "if (!AS[fn] && FACE_WAIT[fn]) fn = FACE_WAIT[fn]; if (!img(fn)) fn = 'fc_' + base + '_norm_c.png'; var plm = typeof plMouth === 'function' ? plMouth(base, emo, o) : ''; if (plm) fn = plm;")
# новое строгое лицо героя читается как решимость: подмена «строгое -> грустное» нужна только старым рисункам
_h = "if (base === 'hero' && emo === 'stern') emo = 'sad';"
assert s.count(_h) >= 1; s = s.replace(_h, "if (base === 'hero' && emo === 'stern' && !(typeof AS !== 'undefined' && AS['fc_hero_norm_rot_small_open.png'])) emo = 'sad';")
# ---- сцены: шесть фонов сюжета (рецепт art/pixellab-minigry-fony-19dec/скрипты/proba_fonov.py) ----
CAM = _json.load(open(_d + '/art/pixellab-minigry-fony-19dec/скрипты/kamery.json', encoding='utf-8'))
cam_js = ", ".join("%s: %s" % (k, _json.dumps(v)) for k, v in CAM.items() if k != "stone")
fin("var ACAM = { away: { f: 'bg_away.png', z: 1.35, ox: 62, oy: 62, fy: 45 }, hall: { f: 'bg_corridor.png', z: 1.2, ox: 34, oy: 80, fy: 216, stand: 1 }, myroom: { f: 'bg_night.png', z: 1.2, ox: 26, oy: 80, fy: 190 }, bus: { z: 1.5, ox: 85, oy: 8 } };",
    "var ACAM = { " + cam_js + " }, ACAM0 = { bus: { z: 1.5, ox: 85, oy: 8 } }, ASTONE = " + _json.dumps(CAM["stone"]) + ";")
fin("function artCam(alt) { var q = ACAM[alt]; return q && (!q.f || (typeof AS !== 'undefined' && AS[q.f] && img(q.f))) ? q : null; }",
    "function artCam(alt) { var q = ACAM[alt]; return q && (!q.f || (typeof AS !== 'undefined' && AS[q.f] && img(q.f))) ? q : (ACAM0[alt] || null); }\n    function artHas(n) { return typeof AS !== 'undefined' && !!AS[n] && !!img(n); }")
fin("bus: function (c, fx) { var t = fx ? fx.t : 0, k, x;", "bus: function (c, fx) { if (artBg(c, 'bg_bus.png')) return; var t = fx ? fx.t : 0, k, x;")
fin("office: function (c) { var k;", "office: function (c) { if (artBg(c, 'bg_office.png')) return; var k;")
fin("officeFront: function (c) { ", "officeFront: function (c) { if (artHas('bg_office.png')) return; ")
fin("home: function (c, fx) { var k, t = fx ? fx.t : 0;", "home: function (c, fx) { if (artBg(c, 'bg_home_ded.png')) return; var k, t = fx ? fx.t : 0;")
fin("homeFront: function (c) { ", "homeFront: function (c) { if (artHas('bg_home_ded.png')) return; ")
fin("flat: function (c, fx) { var k, t = fx ? fx.t : 0;", "flat: function (c, fx) { if (artBg(c, 'bg_flat_king.png')) return; var k, t = fx ? fx.t : 0;")
fin("flatFront: function (c) { ", "flatFront: function (c) { if (artHas('bg_flat_king.png')) return; ")
fin("rink: function (c, fx) { ALT.ice(c, fx, 1); },", "rink: function (c, fx) { if (artBg(c, 'bg_rink_side.png')) return; ALT.ice(c, fx, 1); },")
fin("stone: function (c, fx) { var k, t = fx ? fx.t : 0;", "stone: function (c, fx) { if (artBg(c, 'bg_stone.png')) return; var k, t = fx ? fx.t : 0;")
fin("on.forEach(function (q, j) { st[q].x = (isStone ? [50, 100, 150] : [46, 108, 170])[j] || 170; });",
    "on.forEach(function (q, j) { st[q].x = (isStone ? (artHas('bg_stone.png') ? ASTONE.xs : [50, 100, 150]) : [46, 108, 170])[j] || 170; });")
fin("st.ded.x = 205; st.ded.y = 176;", "st.ded.x = artHas('bg_stone.png') ? ASTONE.ded[0] : 205; st.ded.y = artHas('bg_stone.png') ? ASTONE.ded[1] : 176;")
fin("var acam = key && alt ? artCam(alt) : null;", "var acam = key && alt ? artCam(alt) : null; if (isStone && artHas('bg_stone.png')) { ZM = { z: ASTONE.z, ox: ASTONE.ox, oy: ASTONE.oy }; for (k in st) if (st[k].y != null && !st[k].ghost) st[k].y += ASTONE.fy; }")
fin("[[206, '#fee761'], [220, '#fee761'], [234, '#fee761']].forEach(function (m) { R(c, '#e43b44', m[0] + 1, 339, 4, 6); R(c, INK, m[0] - 1, 343, 8, 8); R(c, m[1], m[0], 344, 6, 6); R(c, '#ffffff', m[0] + 1, 345, 2, 2); });",
    "[[206, '#fee761'], [220, '#fee761'], [234, '#fee761']].forEach(function (m) { var ax = artHas('bg_stone.png') ? ASTONE.med[0] - 206 : 0, ay = artHas('bg_stone.png') ? ASTONE.med[1] - 339 : 0; R(c, '#e43b44', m[0] + 1 + ax, 339 + ay, 4, 6); R(c, INK, m[0] - 1 + ax, 343 + ay, 8, 8); R(c, m[1], m[0] + ax, 344 + ay, 6, 6); R(c, '#ffffff', m[0] + 1 + ax, 345 + ay, 2, 2); });")
open(p,'w',encoding='utf-8').write(s)
# ---- подарок: золотая шайба и показ шайбы рисунком ----
s=open(p,encoding='utf-8').read()
fin("var k = Math.floor(((G && G.T) || 0) * 5) % 9;\n", "var k = Math.floor(((G && G.T) || 0) * 5) % 9; if (typeof plGoldPuck === 'function' && plGoldPuck(x, y, k)) return;\n")
fin("  function gfPuckPic(gold) {\n", "  function gfPuckPic(gold) {\n    var plp = typeof plPuckPic === 'function' ? plPuckPic(gold) : ''; if (plp) return plp;\n")
open(p,'w',encoding='utf-8').write(s)
