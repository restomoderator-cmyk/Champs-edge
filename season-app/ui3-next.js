  // ===== третий круг правок: надписи на льду не ложатся друг на друга, стрелка «ТЫ», особенность вратаря, подписи крупнее =====
  // Места надписей: в начале кадра записываются занятые прямоугольники (заголовок события, жёлтая подсказка, кнопки),
  // каждая следующая надпись спрашивает свободное место рядом со своим и занимает его. Времени показа это не меняет.
  var U3S = [], U3DY = 0;
  function u3F(px) { return px + 'px "Press Start 2P", monospace'; }
  function u3Font(t, maxW) { cx.font = u3F(10); if (cx.measureText(t).width > maxW) cx.font = u3F(8); }
  function u3Hit(x, y, w, h) { for (var i = 0; i < U3S.length; i++) { var r = U3S[i]; if (x < r[2] && x + w > r[0] && y < r[3] && y + h > r[1]) return r; } return null; }
  function u3Put(x, y, w, h) { U3S.push([x, y, x + w, y + h]); }
  // свободная высота для надписи: от желаемой вниз (dir 1) или вверх (dir -1). -999: места нет, в этом кадре надпись не рисуется
  function u3Y(x, y, w, h, dir) { if (SIM) return y; var n = 0, r; while ((r = u3Hit(x, y, w, h)) && n++ < 12) y = dir < 0 ? r[1] - h - 2 : r[3] + 2; if (r || y < 2 || y + h > H - 2) return -999; u3Put(x, y, w, h); return y; }
  function u3Card(g) { return !!g && g.pause > 0 && !!g.pauseText; }
  function u3Cam(g) { return WH() > H && g.cam != null ? Math.round(g.cam) : 0; }
  function u3Dom(el) { try { if (!el || el.hidden || !cv) return; var r = el.getBoundingClientRect(), c = cv.getBoundingClientRect(); if (!r.height || !c.height || !c.width) return; var kx = c.width / (W + 2 * EX), ky = c.height / H; u3Put((r.left - c.left) / kx - EX - 2, (r.top - c.top) / ky - 2, r.width / kx + 4, r.height / ky + 4); } catch (e) {} }
  function u3Begin(g) {
    U3S = []; if (SIM || !g || !M) return;
    var now = performance.now(), d = Math.max(0, Math.min(0.1, (now - (g.u3n || now)) / 1000)); g.u3n = now;
    if (!(g.pause > 0) && !g.fight && !g.cn && !g.dk && !g.so) { if (g.u3seg !== g.seg) { g.u3you = g.u3seg == null ? 4.5 : 2.5; g.u3seg = g.seg; } if (g.u3you > 0) g.u3you -= d; }
    if (g.pause > 0) { if (g.wipe > 0 && g.pauseText) g.wipe = 0; return; } // карточка открылась в момент смены кадра: белая заливка не прячет каток под ней
    U3DY = 0; u3Dom(els.coach); if (U3S.length && U3S[0][3] > 142 && U3S[0][1] < 200) { U3DY = Math.round(U3S[0][3] - 142); if (U3DY > 70) U3DY = U3S[0][1] - 72 > 4 ? Math.round(U3S[0][1] - 72 - 146) : 70; } /* большая карточка с картинкой: заголовок встаёт над ней */ if (g.strip) u3Put(8, 406, W - 16, 30); /* жёлтая подсказка дошла до заголовка события: заголовок встаёт под неё */
    if (g.msgT > 0 && !g.dk && !g.cn) u3Put(-EX, 146 + U3DY, W + 2 * EX, g.sub ? (g.subK ? 86 : 64) : 20);
    u3Dom(document.getElementById('metbtn')); u3Dom(document.getElementById('metcap'));
    if (SID(M.id) >= 2 && S.values.length > 0 && !g.fight && !g.so && !g.inner && !g.calm) u3Put(CB.x() - 3, CB.y - 3, CB.w + 6, CB.h + 6);
    if (passOn() || backOn()) u3Put(PB.x() - 3, PB.y - 3, PB.w + 6, PB.h + 6);
    if (typeof lsBtnOn === 'function' && !g.so && lsBtnOn()) u3Put(LSB.x() - 3, LSB.y - 3, LSB.w + 6, LSB.h + 6);
    if (typeof dekeOn === 'function' && dekeOn(g)) u3Put(DKB.x() - 3, DKB.y - 3, DKB.w + 6, DKB.h + 6);
    if (SID(M.id) >= 2 && S.values.length && !g.core && !M.noHints) u3Put(-EX, g.strip ? 370 : 442, W + 2 * EX, 22);
    if (typeof lsOf === 'function' && g.ls) { var k = lsOf(M); if (k === 'task' || (k === 'provok' && g.ls.pp > 0) || (k === 'dirty' && g.ls.five > 0)) u3Put(W / 2 - 118, 4, 236, 26); }
    if (g.rew) u3Put(-EX, 4, W + 2 * EX, 22);
    if (g.so) u3Put(W / 2 - 100, 4, 200, 66);
  }
  // подпись над головой героя: прижата к внутреннему краю катка, не рисуется под заголовком события и под карточкой
  function u3Head(g, t, y, col) {
    if (u3Card(g) || g.cn || g.dk) return; if (g.mate && !g.so && Math.abs(g.px - g.mate.x) < 96 && y > g.mate.y + 16 && y < g.mate.y + 52) return;
    cx.font = u3F(10); cx.textAlign = 'center'; var w = cx.measureText(t).width, x = Math.round(Math.max(12 - EX + w / 2, Math.min(W + EX - 12 - w / 2, g.px))), sy = y - u3Cam(g);
    if (!u3Hit(x - w / 2, sy - 1, w, 12)) { u3Put(x - w / 2, sy - 1, w, 12); cx.fillStyle = OUT; cx.fillText(t, x + 1, y + 1); cx.fillStyle = col; cx.fillText(t, x, y); }
    cx.textAlign = 'left'; }
  // стрелка «ТЫ»: первые секунды матча и коротко в начале каждого периода
  function u3You(g, jy) {
    if (SIM || !(g.u3you > 0) || g.so || g.fight || g.pause > 0 || g.cn || g.dk || (g.daily && g.daily.ded) || (g.cele && g.celA > 0)) return;
    var t = tr('ТЫ'), b = Math.round(Math.abs(Math.sin(g.T * 6)) * 3), x = Math.round(g.px), y = Math.round(g.py - 50 - jy) - (g.heat >= 0.33 && !M.blind ? 42 : 28) - b; cx.font = u3F(10); cx.textAlign = 'center'; var w = Math.round(cx.measureText(t).width) + 10;
    R(OUT, x - w / 2 - 2, y - 2, w + 4, 18); R(OUT, x - 7, y + 16, 14, 3); R(OUT, x - 5, y + 19, 10, 3); R(OUT, x - 3, y + 22, 6, 2);
    R('#fee761', x - w / 2, y, w, 14); R('#fee761', x - 5, y + 14, 10, 3); R('#fee761', x - 3, y + 17, 6, 3); R('#fee761', x - 1, y + 20, 2, 2); cx.fillStyle = OUT; cx.fillText(t, x, y + 2); cx.textAlign = 'left'; }
  // особенность вратаря из карточки матча: коротко над воротами, пока идёт игра. Только то, что уже работает в матче
  function u3GkText(g) {
    if (!M || !(M.id > 20) || g.daily || g.so || g.empty) return ''; var mg = g.mg || M.g || {}, nm = String(M.rival || 'ВРАТАРЬ').toUpperCase(), sg = M.segG;
    if (typeof p3On === 'function' && typeof P3FIN !== 'undefined' && p3On() && M.id === P3FIN) return nm + ': БЕЙ С ХОЛОДНОЙ ГОЛОВОЙ';
    if (sg && sg[0] && sg[2] && sg[2].gain > sg[0].gain) return g.seg >= 2 ? nm + ' УСТАЛ: БРОСАЙ' : nm + ' УСТАНЕТ К 3-МУ ПЕРИОДУ';
    if (mg.mirror) return nm + ' ЕДЕТ ЗА ПРИЦЕЛОМ';
    if (mg.clock) return nm + ' ЗАМИРАЕТ У ШТАНГИ';
    if (g.know) return nm + ' ЖДЁТ БРОСОК ' + (g.know > 0 ? 'ВПРАВО' : 'ВЛЕВО');
    return ''; }
  function u3Gk(g) {
    if (SIM || g.pause > 0 || g.fight || g.cn || g.dk || g.calm || g.dedSc || g.inner) return; var t = u3GkText(g); if (!t) return; t = tr(t); u3Font(t, W - 28 + 2 * EX); cx.textAlign = 'center';
    var w = Math.round(cx.measureText(t).width) + 12, sy = u3Y(W / 2 - w / 2, 4, w, 16, 1), y = sy + u3Cam(g); if (sy < -99 || sy > 90) { cx.textAlign = 'left'; return; }
    R('rgba(24,20,37,.9)', W / 2 - w / 2, y, w, 16); cx.fillStyle = '#fee761'; cx.fillText(t, W / 2, y + 4); cx.textAlign = 'left'; }
  // плашка с текстом по центру на свободной высоте (подсказки «жми характер», слово тренера и похожие)
  function u3Plate(t, y, dir, bg, fg) { u3Font(t, W - 28 + 2 * EX); cx.textAlign = 'center'; var w = Math.round(cx.measureText(t).width) + 14, yy = u3Y(W / 2 - w / 2 - 2, y, w + 4, 22, dir); if (yy > -99) { R(OUT, W / 2 - w / 2 - 2, yy, w + 4, 22); R(bg, W / 2 - w / 2, yy + 2, w, 18); cx.fillStyle = fg; cx.fillText(t, W / 2, yy + 7); } cx.textAlign = 'left'; }
  function u3Chips(o) { try { return typeof chipsOf === 'function' ? '<div class="u3ch">' + chipsOf(o) + '</div>' : ''; } catch (e) { return ''; } }
  // буллиты: крупный счёт серии, чья попытка и кружки по каждой попытке (зелёный: гол, красный: нет, пустой: ещё не бросали)
  function u3So(g) {
    if (SIM || !g || !g.so || g.cn || g.dk) return; var so = g.so, h = so.h || [], n = Math.max(3, h.length + (g.done ? 0 : 1)), i, x0 = W / 2 - 96, live = !(g.pause > 0) || !g.pauseText;
    cx.save(); cx.textBaseline = 'top'; R(OUT, x0 - 2, 6, 196, 62); R('#262b44', x0, 8, 192, 58);
    cx.textAlign = 'center'; cx.font = u3F(14); cx.fillStyle = '#fee761'; cx.fillText(tr('БУЛЛИТЫ') + ' ' + so.you + ':' + so.riv, W / 2, 12);
    cx.font = u3F(8); cx.textAlign = 'left';
    [[tr(live && !g.done ? 'ТЫ БРОСАЕШЬ' : 'ТЫ'), 0, 32], [tr('СОПЕРНИК'), 1, 48]].forEach(function (q) { cx.fillStyle = q[1] === 0 && live && !g.done ? '#fee761' : '#ffffff'; cx.fillText(q[0], x0 + 8, q[2] + 2); for (i = 0; i < n; i++) { var v = h[i] ? h[i][q[1]] : null, bx = x0 + 108 + i * 16; if (bx > x0 + 176) break; R(OUT, bx, q[2], 12, 12); R(v == null ? '#3a4466' : v ? '#63c74d' : '#e43b44', bx + 2, q[2] + 2, 8, 8); if (v == null && i === h.length && q[1] === 0 && live && Math.floor(g.T * 3) % 2) R('#fee761', bx + 2, q[2] + 2, 8, 8); } });
    cx.restore(); cx.textAlign = 'left'; }
