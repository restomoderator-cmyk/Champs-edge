#!/usr/bin/env python3
"""Пробная копия игры с новыми фонами мест: проверка, как фигуры встают на фон. Игру (season-app) НЕ меняет.
Запуск: python3 proba.py <куда положить test-mesta.html>. Замены ниже это готовый рецепт встройки в scenes-next.js."""
import sys, os, json, base64
SRC = "/home/user/Champs-edge/season-app/test-next.html"; AD = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/assets/"
s = open(SRC, encoding="utf-8").read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:60], s.count(a)); s = s.replace(a, b)
# 1. «Трибуна» (30b и путь Деда): рисунок вместо кода, камера прежняя
rep("stands: function (c, fx) { var k, r, t = fx ? fx.t : 0;", "stands: function (c, fx) { if (artBg(c, 'bg_stands.png')) return; var k, r, t = fx ? fx.t : 0;")
# 2. уличные сцены: служебный вход (40c, 60c) и стена с афишей (7a, 11a); нет файла, остаётся общая улица
rep("else if (artBg(c, 'bg_street.png')) { if (key === '11a') poster(c); }",
    "else if (artBg(c, /^(40c|60c)$/.test(key) ? 'bg_service.png' : /^(7a|11a)$/.test(key) ? 'bg_poster.png' : 'bg_street.png') || artBg(c, 'bg_street.png')) { if (key === '11a') poster(c); }")
add = {f: "data:image/png;base64," + base64.b64encode(open(AD + f, "rb").read()).decode() for f in ("bg_stands.png", "bg_service.png", "bg_poster.png")}
rep("window.__assets = {", "window.__assets = {" + json.dumps(add)[1:-1] + ", ")
open(sys.argv[1], "w", encoding="utf-8").write(s); print("готово", sys.argv[1])
