# -*- coding: utf-8 -*-
"""Вставки живой арены (season-app/dive7-next.js) в слой нырка (season-app/dive-next.js). Один список на двоих: песочница (sborka.py) и сборка игры (patch-dive.py).
Каждая метка обязана встретиться ровно один раз: пропала или стала не одна, сборка останавливается с сообщением."""

# вставки живой арены в слой нырка: (что найти, на что заменить). Каждая метка обязана встретиться ровно один раз
HOOKS = [
    ("if (!yd && BL['fans_' + b]) L.push('fans_' + b);",
     "if (!yd && BL['fans_' + b]) L.push('fans_' + b); if (!yd) lvNeed(b, L);"),
    ("function blFree() { if (!MD) return;",
     "function blFree() { if (!MD) return; lvFree(MD);"),
    ("if (guest && rv) { recol(da, pa.w, m.club, tri(rv), 0, pa.h);",
     "if (guest && rv) { if (!lvRecol(da, b, m, rv)) recol(da, pa.w, m.club, tri(rv), 0, pa.h);"),
    ("MD = o; o.atlas = mipTex(da, pa.w, pa.h, id);",
     "MD = o; o.atlas = lvAtlas(da, pa, A) || mipTex(da, pa.w, pa.h, id);"),
    ("ARX = [(152 + view.EX) / 152, (view.WH - 8 + 28) / 820]; CP = A.anchors.critic; }",
     "ARX = [(152 + view.EX) / 152, (view.WH - 8 + 28) / 820]; CP = A.anchors.critic; lvInit(o, A, b, view); }"),
    ("TX.ground = tex(gc);",
     "TX.ground = lvGround(gc, view) || tex(gc);"),
    ("if (pass && (c.blend || c.k === 'mod' && !c.id)) continue;",
     "if (pass && (c.blend || MODK[c.k] && !c.id)) continue;"),
    ("if (c.k !== cur) { if (c.k === 'mod') {",
     "if (c.k !== cur) { if (MODK[c.k]) {"),
    ("else if (cur === 'mod') { gl.disableVertexAttribArray(3); gl.disableVertexAttribArray(4); } cur = c.k;",
     "else if (MODK[cur]) { gl.disableVertexAttribArray(3); gl.disableVertexAttribArray(4); } cur = c.k;"),
    ("if (c.k === 'tex') { var cnt = c.n == null ? c.b.n : c.n; if (!cnt) continue; if (c.blend) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false); }",
     "if (c.k === 'tex' || c.k === 'ice' || c.k === 'shd') { var cnt = c.n == null ? c.b.n : c.n; if (!cnt) continue; if (c.pre) c.pre(U, c); if (c.blend) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, c.add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false); }"),
    ("gl.uniformMatrix4fv(U.uM, false, ID4); bindBatch(c.b);",
     "gl.uniformMatrix4fv(U.uM, false, c.M2 || ID4); bindBatch(c.b);"),
    ("else if (c.k === 'mod') { vb1 = c.vb || c.m.vb;",
     "else if (MODK[c.k]) { if (c.pre) c.pre(U, c); vb1 = c.vb || c.m.vb;"),
    ("      if (cur === 'mod') { gl.disableVertexAttribArray(3); gl.disableVertexAttribArray(4); }",
     "      if (MODK[cur]) { gl.disableVertexAttribArray(3); gl.disableVertexAttribArray(4); }"),
    ("var lf = [NEAR, 1 / Math.log(FAR / NEAR)], pass;",
     "var lf = [NEAR, 1 / Math.log(FAR / NEAR)], pass; lvFrame(view, g, cmds, cam, k2, rdt, lf, sh, [ex, ey, fwd, bf]);"),
    ("bn = view.bench || null; REP = view.rep || null;",
     "bn = view.bench || null; REP = view.rep || null; lvTick(view, g, rdt);"),
]

# только песочница: карточки Малого и следы (kartochki.js), свободная камера. В игру не идут
PESOCHNICA = [
    ("lvFrame(view, g, cmds, cam, k2, rdt, lf, sh, [ex, ey, fwd, bf]);",
     "pkCards(view, cmds, cam, sh); lvFrame(view, g, cmds, cam, k2, rdt, lf, sh, [ex, ey, fwd, bf]); pkAfter(cmds);"),
    # свободная камера песочницы (в игре не нужна): место, поворот, наклон и угол зрения задаёт страница
    ("lerp(th0, th1, e)); if (g.shake > 0 && k2 > 0.5) {",
     "lerp(th0, th1, e)); if (DIVE.opt.camFree) { var cF = DIVE.opt.camFree; cam = camOf(cF.x, cF.y, cF.z, cF.yaw, cF.pitch, Math.tan(cF.fov * PI / 360)); } if (g.shake > 0 && k2 > 0.5) {"),
]

# только игра: выбор между видом В и нынешней моделью, чистка памяти, добавки в dvSplit и в запись повтора гола
IGRA = [
    # в памяти одна арена: вместе с прежней ареной убираются её карты света и доли цветов
    ("if (/^(arena|crowd|fans)_/.test(q) && q.slice(q.indexOf('_') + 1) !== b) delete PIXC[q]; });",
     "if (/^(arena|crowd|fans|lm|lq|wm)_/.test(q) && q.slice(q.indexOf('_') + 1) !== b) delete PIXC[q]; });"),
    # какая модель арены в этом матче: вид В или нынешняя (запасной путь)
    ("blCritic(); if (view.hands) blHands(); var mdl = blArena(view),",
     "blCritic(); if (view.hands) blHands(); lvPick(view); var mdl = blArena(view),"),
    # чей счёт слева на табло и слово на табло на языке игры. Выезд: тот же признак, по которому игра выбирает арену
    ("riv: g.riv || 0, wk: dvWink(g),",
     "riv: g.riv || 0, away: dvAway(g), sbGoal: tr('ГОЛ'), wk: dvWink(g),"),
    ("  function dvArena(g) {",
     "  function dvAway(g) { return typeof pl2Away1 === 'function' && dvArena(g) !== 'ded' && !!pl2Away1(M); }   // герой играет в гостях\n  function dvArena(g) {"),
    # огоньки телефонов в игре реже, чем в песочнице: не чаще трёх в секунду и на гол. Лёд на 2% светлее (iceK 1 вместо 0,98): на «Сталеварах» вывески отражались так, что лёд не проходил проверку светлого льда
    ("  DV3.opt.sound = function () { return !!S.sound; };",
     "  DV3.opt.lv.flR = 1.8; DV3.opt.lv.iceK = 1; DV3.opt.sound = function () { return !!S.sound; };"),
    ("window.__dive = { on: dvOn,",
     "window.__dive = { lv: function () { return DV3.lv(); }, lvo: DV3.opt.lv, lvAway: function () { return dvAway(G); }, on: dvOn,"),
]
# повтор гола (dive3-next.js): табло и износ льда показывают время того броска
IGRA3 = [
    ("f.g = { puck: { s: p.s, x: p.x, y: p.y, top: p.top, t: p.t }, T: g.T,",
     "f.g = { t: g.t, segLen: g.segLen, seg: g.seg, puck: { s: p.s, x: p.x, y: p.y, top: p.top, t: p.t }, T: g.T,"),
]
PLACE = "    DIVE.frame = function (view) {"


def vstavki(text, hooks):
    for a, b in hooks:
        assert text.count(a) == 1, 'метка не найдена или не одна: ' + a[:70]
        text = text.replace(a, b)
    return text


def modul(layer, live):
    """Текст модуля встаёт внутрь DV3, перед кадром."""
    assert layer.count(PLACE) == 1
    return layer.replace(PLACE, live.rstrip('\n') + '\n' + PLACE)
