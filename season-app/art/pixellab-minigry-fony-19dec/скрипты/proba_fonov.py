#!/usr/bin/env python3
"""Пробная копия игры с новыми фонами сцен: проверка, как фигуры встают на фон. Игру (season-app) НЕ меняет.
Запуск: python3 proba_fonov.py <папка с bg_*.png> <куда положить test-fony.html>
Правки ниже это готовый рецепт для встройки: те же замены сделать в scenes-next.js (ACAM, artCam, ALT.*, камера камня)."""
import sys, os, json, base64, re
SRC = "/home/user/Champs-edge/season-app/test-next.html"
adir, out = sys.argv[1], sys.argv[2]
s = open(SRC, encoding="utf-8").read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:60], s.count(a))
    s = s.replace(a, b)
# 1. камеры новых фонов. z: наезд, ox/oy: левый верхний угол кадра, fy: на сколько опустить фигуры, stand: все стоят
CAM = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "kamery.json")))
cam_js = ", ".join("%s: %s" % (k, json.dumps(v)) for k, v in CAM.items() if k != "stone")
rep("bus: { z: 1.5, ox: 85, oy: 8 } };", cam_js + " }, ACAM0 = { bus: { z: 1.5, ox: 85, oy: 8 } }, ASTONE = " + json.dumps(CAM["stone"]) + ";")
rep("function artCam(alt) { var q = ACAM[alt]; return q && (!q.f || (typeof AS !== 'undefined' && AS[q.f] && img(q.f))) ? q : null; }",
    "function artCam(alt) { var q = ACAM[alt]; return q && (!q.f || (typeof AS !== 'undefined' && AS[q.f] && img(q.f))) ? q : (ACAM0[alt] || null); }\n    function artHas(n) { return typeof AS !== 'undefined' && !!AS[n] && !!img(n); }")
# 2. фон: рисунок вместо кода
rep("bus: function (c, fx) { var t = fx ? fx.t : 0, k, x;", "bus: function (c, fx) { if (artBg(c, 'bg_bus.png')) return; var t = fx ? fx.t : 0, k, x;")
rep("office: function (c) { var k;", "office: function (c) { if (artBg(c, 'bg_office.png')) return; var k;")
rep("officeFront: function (c) { ", "officeFront: function (c) { if (artHas('bg_office.png')) return; ")
rep("home: function (c, fx) { var k, t = fx ? fx.t : 0;", "home: function (c, fx) { if (artBg(c, 'bg_home_ded.png')) return; var k, t = fx ? fx.t : 0;")
rep("homeFront: function (c) { ", "homeFront: function (c) { if (artHas('bg_home_ded.png')) return; ")
rep("flat: function (c, fx) { var k, t = fx ? fx.t : 0;", "flat: function (c, fx) { if (artBg(c, 'bg_flat_king.png')) return; var k, t = fx ? fx.t : 0;")
rep("flatFront: function (c) { ", "flatFront: function (c) { if (artHas('bg_flat_king.png')) return; ")
rep("rink: function (c, fx) { ALT.ice(c, fx, 1); },", "rink: function (c, fx) { if (artBg(c, 'bg_rink_side.png')) return; ALT.ice(c, fx, 1); },")
rep("stone: function (c, fx) { var k, t = fx ? fx.t : 0;", "stone: function (c, fx) { if (artBg(c, 'bg_stone.png')) return; var k, t = fx ? fx.t : 0;")
# 3. камень: своя камера, места людей, головы Деда и медалей
rep("on.forEach(function (q, j) { st[q].x = (isStone ? [50, 100, 150] : [46, 108, 170])[j] || 170; });",
    "on.forEach(function (q, j) { st[q].x = (isStone ? (artHas('bg_stone.png') ? ASTONE.xs : [50, 100, 150]) : [46, 108, 170])[j] || 170; });")
rep("st.ded.x = 205; st.ded.y = 176;", "st.ded.x = artHas('bg_stone.png') ? ASTONE.ded[0] : 205; st.ded.y = artHas('bg_stone.png') ? ASTONE.ded[1] : 176;")
rep("var acam = key && alt ? artCam(alt) : null;", "var acam = key && alt ? artCam(alt) : null; if (isStone && artHas('bg_stone.png')) { ZM = { z: ASTONE.z, ox: ASTONE.ox, oy: ASTONE.oy }; for (k in st) if (st[k].y != null && !st[k].ghost) st[k].y += ASTONE.fy; }")
rep("[[206, '#fee761'], [220, '#fee761'], [234, '#fee761']].forEach(function (m) { R(c, '#e43b44', m[0] + 1, 339, 4, 6); R(c, INK, m[0] - 1, 343, 8, 8); R(c, m[1], m[0], 344, 6, 6); R(c, '#ffffff', m[0] + 1, 345, 2, 2); });",
    "[[206, '#fee761'], [220, '#fee761'], [234, '#fee761']].forEach(function (m) { var ax = artHas('bg_stone.png') ? ASTONE.med[0] - 206 : 0, ay = artHas('bg_stone.png') ? ASTONE.med[1] - 339 : 0; R(c, '#e43b44', m[0] + 1 + ax, 339 + ay, 4, 6); R(c, INK, m[0] - 1 + ax, 343 + ay, 8, 8); R(c, m[1], m[0] + ax, 344 + ay, 6, 6); R(c, '#ffffff', m[0] + 1 + ax, 345 + ay, 2, 2); });")
# 4. вшить фоны
add = {}
for f in sorted(os.listdir(adir)):
    if f.startswith("bg_") and f.endswith(".png"):
        add[f] = "data:image/png;base64," + base64.b64encode(open(os.path.join(adir, f), "rb").read()).decode()
rep("window.__assets = {", "window.__assets = {" + json.dumps(add)[1:-1] + ", ")
open(out, "w", encoding="utf-8").write(s)
print("готово", out, "фонов", len(add))
