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
  // ===== круг 4 (O2): одна система мест. У каждого вида сообщения своё постоянное место, в зоне в кадре одно сообщение: чьё, решает u3Zones по приоритету =====
  //  ВЕРХНЯЯ СТРОКА (y 4):  справки матча. Табло буллитов > полоса урока > «а если бы» > роль («ТЫ В ЗАЩИТЕ») > «соперник завёлся» и особенность вратаря (чередуются по 4 с) > «зона»
  //  РЕПЛИКА (y 30..92, от левого борта): тренер или скамейка, всегда здесь; слово тренера («ЗДЕСЬ!») тоже здесь, когда реплики нет
  //  ПОДСКАЗКА (y 110, одна строка): крик трибун в уроке «Что слышать» > «жми характер» > отказ финта > жест партнёра > название комбинации > «выдох» > скандирование трибун
  //  СОБЫТИЕ (y 146..232): заголовок события и причина промаха (одно сообщение, новое заменяет старое)
  // Поверх вставок, паузы, стычки, «стопа» Деда и внутреннего льда зоны молчат.
  var U3Z = { top: '', hint: '', ov: true }, U3TOP = 4, U3SAY = 30, U3HY = 110;
  function u3Zones(g) {
    var z = U3Z, L = g.ls, k = typeof lsOf === 'function' && L ? lsOf(M) : ''; z.top = ''; z.hint = ''; z.ov = !!(g.calm || g.inner || g.dedSc || g.fight || g.cn || g.dk || g.dkI || g.la || g.pause > 0); if (typeof p3Frame === 'function') p3Frame(g, !!(g.calm || g.inner || g.dedSc || g.fight || g.cn || (g.pause > 0 && g.pauseText))); if (z.ov) return;
    z.top = g.so ? 'so' : ((typeof soloOn === 'function' && soloOn()) || (k === 'task' && !(L.done && !(L.doneT > 0))) || (k === 'provok' && L.pp > 0) || (k === 'dirty' && L.five > 0) || (k === 'hear' && L.hw)) ? 'ls' : g.rew ? 'rew' : g.u4role > 0 ? 'role' : '';
    if (!z.top) { var sh = !!(g.shadow && g.u3shT > 0 && M.id >= 4 && !g.night), gk = !!u3GkText(g); z.top = sh && gk ? (Math.floor(g.T / 4) % 2 ? 'gk' : 'shadow') : sh ? 'shadow' : gk ? 'gk' : g.zoneA > 0 ? 'zone' : ''; }
    z.hint = k === 'hear' && L.hw && !L.hw.end ? 'hear' : g.nudge > 0 && g.core ? 'nudge' : g.dekeNo > 0 && typeof dekeOn === 'function' && dekeOn(g) ? 'deke' : k === 'gesture' && L.gw > 0 && !S.one ? 'gesture' : g.play && g.play.rt && !g.play.pass ? 'combo' : g.exh > 0.05 ? 'exh' : g.noise > 0 ? 'chant' : '';
  }
  function u3Is(zone, kind) { return !SIM && !U3Z.ov && U3Z[zone] === kind; }
  // одна строка в верхней зоне и одна строка в зоне подсказки: общий вид (тёмная рамка, 10 px, по центру)
  function u3Line(t, y, bg, fg) { var sp = typeof p3Span === 'function' ? p3Span(y, 22) : [2 - EX, W - 2 + EX], full = sp[1] - sp[0] >= W + 2 * EX - 6, mw = full ? W - 28 + 2 * EX : sp[1] - sp[0] - 18, xc = full ? W / 2 : (sp[0] + sp[1]) / 2; u3Font(t, mw); cx.textAlign = 'center'; var w = Math.min(Math.round(cx.measureText(t).width), Math.round(mw)) + 14; R(OUT, xc - w / 2 - 2, y, w + 4, 22); R(bg, xc - w / 2, y + 2, w, 18); cx.fillStyle = fg; cx.fillText(t, xc, y + 7, w - 10); cx.textAlign = 'left'; u3Put(xc - w / 2 - 2, y, w + 4, 22); } /* круг 11: рядом с кнопкой «Метеор» строка встаёт сбоку от неё */
  function u3Hint(kind, t, bg, fg) { if (u3Is('hint', kind)) u3Line(t, U3HY, bg || '#262b44', fg || '#fee761'); }
  // слово тренера одной строкой в зоне реплики (когда самой реплики на экране нет)
  function u3Say(g, t) { if (SIM || U3Z.ov || g.so || (g.bark && g.bark.t > 0)) return; u3Line(t, U3SAY + 8, '#fee761', OUT); }
  function u3BarkOn(g) { return !!(g.bark && g.bark.t > 0) || g.dedT > 0; }
  // ===== O17: герой-защитник начинает каждую атаку от своих ворот =====
  function u4IsD() { return S.role === 'D'; } // в матче 40 роль меняется перед третьим периодом (S.roleTmp хранит прежнюю), поэтому зона и подпись пересчитываются в начале каждого периода
  // своя зона добавляется к длинному льду: не в первом матче-обучении, не на тренировке на рекорд и не во дворе
  function u4Zone(m) { return u4IsD() && !S.short && m && SID(m.id) !== 1 && !m.record ? 200 : 0; }
  // свои ворота и свой вратарь у нижнего борта (координаты льда, камера уже учтена)
  function u4OwnNet(g) {
    var b = WH(), y = b - 80, gx = 138, gy = y - 40; R('#bcd3ee', 102, y - 56, 116, 54); R('#e43b44', 102, y - 56, 116, 2); R('#e43b44', 102, y - 56, 2, 54); R('#e43b44', 216, y - 56, 2, 54); R('#e43b44', 8 - EX, y - 3, W - 16 + 2 * EX, 3);
    R(OUT, NET_L - 4, y - 2, NET_R - NET_L + 8, 38); R('#ffffff', NET_L, y, NET_R - NET_L, 32); for (var i = NET_L + 8; i < NET_R; i += 10) R('#c0cbdc', i, y, 1, 32); for (var j = y + 8; j < y + 32; j += 8) R('#c0cbdc', NET_L, j, NET_R - NET_L, 1);
    R('#e43b44', NET_L - 4, y - 2, 4, 38); R('#e43b44', NET_R, y - 2, 4, 38); R('#e43b44', NET_L - 4, y + 32, NET_R - NET_L + 8, 4);
    R(OUT, gx - 1, gy - 1, GW + 2, 32); R('#e43b44', gx, gy, GW, 14); R('#ffffff', gx, gy + 14, GW, 16); R(OUT, gx + 21, gy + 14, 2, 16); R(OUT, gx + 13, gy - 14, 18, 15); R('#f4f4f4', gx + 14, gy - 13, 16, 13); R('#e43b44', gx + 14, gy - 13, 16, 3); R(OUT, gx - 8, gy + 3, 10, 14); R('#feae34', gx - 7, gy + 4, 8, 12); R(OUT, gx + GW - 2, gy + 2, 11, 12); R('#c0cbdc', gx + GW - 1, gy + 3, 9, 10);
  }
  // O2: подписи зон рисуются последним проходом кадра (поверх игроков и затемнений), место под них занимается сразу
  var U3Q = [];
  function u3Later(fn) { if (SIM) return; U3Q.push([cx.getTransform ? cx.getTransform() : null, fn]); }
  function u3Flush(g) { var q = U3Q; U3Q = []; if (SIM || !g || g.pause > 0 || g.fight || g.cn || g.dk) return; for (var i = 0; i < q.length; i++) { cx.save(); if (q[i][0]) cx.setTransform(q[i][0]); cx.globalAlpha = 1; cx.textBaseline = 'top'; q[i][1](); cx.restore(); } cx.textAlign = 'left'; }
  // подпись не ложится на других игроков: прямоугольник в координатах катка
  // заголовок события лёг на игрока: под ним тёмная плашка, как под второй строкой. Плашка держится, пока сообщение на экране
  function u3MsgPlate(g) { var w = cx.measureText(g.msg).width, x = W / 2 - w / 2, y = 146 + U3DY + u3Cam(g); if (g.u3pl !== g.msg) { if (!(u3OnMan(g, x, y, w, 20) || (x < g.px + 26 && x + w > g.px - 25 && y < g.py + 27 && y + 20 > g.py - 27))) return; g.u3pl = g.msg; } R('rgba(24,20,37,.86)', x - 6, 145, w + 12, 23); }
  function u3OnMan(g, x, y, w, h) { function hit(bx, by) { return x < bx + 50 && x + w > bx && y < by + 52 && y + h > by; } var i, d = g.defs || []; for (i = 0; i < d.length; i++) if (hit(d[i].x, d[i].y - 12)) return true; if (g.ch && hit(g.ch.x - 25, g.ch.y - 27)) return true;
    return !!(g.mate && !g.so && !(g.night && g.night.solo) && !(typeof soloOn === 'function' && soloOn()) && hit(g.mate.x - 25, g.mate.y - 27)); }
  function u3Begin(g) {
    U3Q = []; U3S = []; U3Z.top = ''; U3Z.hint = ''; U3Z.ov = true; U3HY = 110; if (SIM || !g || !M) return;
    var now = performance.now(), d = Math.max(0, Math.min(0.1, (now - (g.u3n || now)) / 1000)); g.u3n = now;
    if (!(g.pause > 0) && !g.fight && !g.cn && !g.dk && !g.so) { if (g.shadow && !g.u3sh) { g.u3sh = 1; if (g.u3shSeg == null) { g.u3shSeg = g.seg; g.u3shT = 6; } /* V110: плашка опеки один раз за матч */ } else if (!g.shadow) { g.u3sh = 0; g.u3shT = 0; } if (g.u3shT > 0) g.u3shT -= d; if (g.gkHitT > 0) g.gkHitT -= d; if (g.u3gkT > 0) g.u3gkT -= d; if (g.u3ghT > 0 && u3Cam(g) < 40) g.u3ghT -= d; if (g.u3seg !== g.seg) { g.u3gkT = g.u3seg == null ? 7 : 4; g.u3you = g.u3seg == null ? 4.5 : 2.5; g.u3seg = g.seg; g.u4role = u4IsD() && !g.night && !(g.daily && g.daily.ded) ? 4 : 0; } if (g.u3you > 0) g.u3you -= d; if (g.u4role > 0) g.u4role -= d; }
    if (g.pause > 0) { if (g.wipe > 0 && g.pauseText) g.wipe = 0; return; } // карточка открылась в момент смены кадра: белая заливка не прячет каток под ней
    U3DY = 0; u3Dom(els.coach); if (U3S.length && U3S[0][3] > 142 && U3S[0][1] < 200) { U3DY = Math.round(U3S[0][3] - 142); if (U3DY > 70) U3DY = U3S[0][1] - 72 > 4 ? Math.round(U3S[0][1] - 72 - 146) : 70; } /* большая карточка с картинкой: заголовок встаёт над ней */ if (g.strip) u3Put(8, 406, W - 16, 30); /* жёлтая подсказка дошла до заголовка события: заголовок встаёт под неё */
    if (WH() > H && !g.so) { var gb3 = 114 - u3Cam(g); if (146 + U3DY < gb3 + 4 && 146 + U3DY + 24 > 40 - u3Cam(g)) U3DY = gb3 + 4 - 146; } /* O2: ворота на экране под заголовком события: заголовок встаёт под ворота */
    u3Zones(g); if (U3S.length && U3S[0][1] < U3HY + 22 && U3S[0][3] > U3HY) U3HY = Math.round(U3S[0][3]) + 4; /* жёлтая подсказка обучения заняла строку подсказки: строка встаёт сразу под неё */
    if (U3Z.hint && U3HY + 24 > 146 + U3DY) { if (U3HY > 176) U3Z.hint = ''; else U3DY = U3HY + 24 - 146; }
    if (g.msgT > 0 && !g.dk && !g.cn) u3Put(-EX, 146 + U3DY, W + 2 * EX, g.sub ? (g.subK ? 100 : 78) : 20);
    u3Dom(document.getElementById('metbtn')); u3Dom(document.getElementById('metcap'));
    if (SID(M.id) >= 2 && S.values.length > 0 && !g.fight && !g.so && !g.inner && !g.calm) u3Put(CB.x() - 3, CB.y - 3, CB.w + 6, CB.h + 6);
    if (passOn() || backOn()) u3Put(PB.x() - 3, PB.y - 3, PB.w + 6, PB.h + 6);
    if (typeof lsBtnOn === 'function' && !g.so && lsBtnOn()) u3Put(LSB.x() - 3, LSB.y - 3, LSB.w + 6, LSB.h + 6);
    if (typeof dekeOn === 'function' && dekeOn(g)) u3Put(DKB.x() - 3, DKB.y - 3, DKB.w + 6, DKB.h + 6);
    if (SID(M.id) >= 2 && S.values.length && !g.core && !M.noHints) u3Put(-EX, g.strip ? 370 : 442, W + 2 * EX, 22);
    if (typeof lsOf === 'function' && g.ls) { var k = lsOf(M); if ((k === 'task' && !(g.ls.done && !(g.ls.doneT > 0))) || (k === 'provok' && g.ls.pp > 0) || (k === 'dirty' && g.ls.five > 0)) u3Put(W / 2 - 118, 4, 236, 26); }
    if (typeof soloOn === 'function' && soloOn()) u3Put(W / 2 - 118, 4, 236, 26);
    if (g.rew) u3Put(-EX, 4, W + 2 * EX, 22);
    if (g.so) u3Put(W / 2 - 100, 4, 200, 66);
  }
  // подпись над головой героя: прижата к внутреннему краю катка, не рисуется под заголовком события и под карточкой
  function u3Head(g, t, y, col) {
    if (u3Card(g) || g.cn || g.dk) return;
    cx.font = u3F(10); cx.textAlign = 'center'; var w = cx.measureText(t).width, x = Math.round(Math.max(12 - EX + w / 2, Math.min(W + EX - 12 - w / 2, g.px)));
    if (u3OnMan(g, x - w / 2, y - 1, w, 12)) { y = Math.round(g.py + 30); if (u3OnMan(g, x - w / 2, y - 1, w, 12)) { cx.textAlign = 'left'; return; } } /* O2: над головой стоит другой игрок: подпись уходит под героя или пропускает кадр */
    var sy = y - u3Cam(g); cx.textAlign = 'left';
    if (g.msgT > 0 && sy > 136 && sy < 240) return; /* круг 11: подпись про голову не ложится поверх крупной надписи события */
    if (!u3Hit(x - w / 2, sy - 1, w, 12)) { u3Put(x - w / 2, sy - 1, w, 12); u3Later(function () { cx.font = u3F(10); cx.textAlign = 'center'; cx.fillStyle = OUT; cx.fillText(t, x + 1, y + 1); cx.fillStyle = col; cx.fillText(t, x, y); }); } }
  // стрелка «ТЫ»: первые секунды матча и коротко в начале каждого периода
  function u3You(g, jy) {
    if (SIM || !(g.u3you > 0) || g.r12b || g.so || g.fight || g.pause > 0 || g.cn || g.dk || (g.daily && g.daily.ded) || (g.cele && g.celA > 0)) return;
    var t = tr('ТЫ'), b = Math.round(Math.abs(Math.sin(g.T * 6)) * 3), x = Math.round(g.px), y = Math.round(g.py - 50 - jy) - (g.heat >= 0.33 && !M.blind ? 42 : 28) - b; cx.font = u3F(10); cx.textAlign = 'center'; var w = Math.round(cx.measureText(t).width) + 10; cx.textAlign = 'left';
    if (u3OnMan(g, x - w / 2 - 2, y - 2, w + 4, 26)) return;
    u3Later(function () { cx.font = u3F(10); cx.textAlign = 'center'; R(OUT, x - w / 2 - 2, y - 2, w + 4, 18); R(OUT, x - 7, y + 16, 14, 3); R(OUT, x - 5, y + 19, 10, 3); R(OUT, x - 3, y + 22, 6, 2);
      R('#fee761', x - w / 2, y, w, 14); R('#fee761', x - 5, y + 14, 10, 3); R('#fee761', x - 3, y + 17, 6, 3); R('#fee761', x - 1, y + 20, 2, 2); cx.fillStyle = OUT; cx.fillText(t, x, y + 2); }); }
  // особенность вратаря из карточки матча: коротко над воротами, пока идёт игра. Только то, что уже работает в матче
  function u3GkText(g) {
    if (!M || !(M.id > 20) || g.daily || g.so || (typeof soloOn === 'function' && soloOn())) return ''; if (g.empty) return g.u3gkT > 0 ? 'ВРАТАРЯ НЕТ: ИХ ВОРОТА ПУСТЫЕ' : ''; /* V84 */ var mg = g.mg || M.g || {}, nm = 'ВРАТАРЬ', sg = M.segG, hit = g.gkHitT > 0, on = g.u3gkT > 0 || hit;
    /* V160: вратарь меняет цвет, когда греется. В путях 2 и 3 это объясняется на льду один раз за матч на каждую ступень: оранжевый медленнее, красный ошибается */
    var gl = g.gheat >= 0.66 ? 2 : g.gheat >= 0.33 ? 1 : 0; if (gl > (g.u3gh || 0)) { g.u3gh = gl; g.u3ghT = 4.5; g.u3ghL = gl; } var ght = g.u3ghT > 0 && !hit && u3Cam(g) < 40 ? (g.u3ghL === 2 ? 'КРАСНЫЙ ВРАТАРЬ КИПИТ И ОШИБАЕТСЯ' : 'ОРАНЖЕВЫЙ ВРАТАРЬ МЕДЛЕННЕЕ') : ''; /* строка ждёт, пока ворота будут в кадре */
    if (g.know && !mg.mirror && !mg.clock && !(sg && sg[0] && sg[2] && sg[2].gain > sg[0].gain) && !(typeof p3On === 'function' && typeof P3FIN !== 'undefined' && p3On() && M.id === P3FIN)) { if (hit && g.gkHit === (g.know > 0 ? 1 : -1)) return 'ВРАТАРЬ ЖДАЛ ТЕБЯ ' + (g.know > 0 ? 'СПРАВА: БЕЙ ВЛЕВО' : 'СЛЕВА: БЕЙ ВПРАВО'); return g.u3gkT > 0 ? 'ВРАТАРЬ ЖДЁТ БРОСОК ' + (g.know > 0 ? 'ВПРАВО' : 'ВЛЕВО') : ght; }
    if (!on) return ght;
    if (typeof p3On === 'function' && typeof P3FIN !== 'undefined' && p3On() && M.id === P3FIN) return nm + ': БЕЙ С ХОЛОДНОЙ ГОЛОВОЙ';
    if (sg && sg[0] && sg[2] && sg[2].gain > sg[0].gain) return g.seg >= 2 ? nm + ' УСТАЛ: БРОСАЙ' : nm + ' УСТАНЕТ К 3-МУ ПЕРИОДУ';
    if (mg.mirror) return nm + ' ЕДЕТ ЗА ПРИЦЕЛОМ';
    if (mg.clock) return nm + ' ЗАМИРАЕТ У ШТАНГИ';
    return ght; }
  function u3Gk(g) {
    if (SIM || U3Z.ov) return; var top = U3Z.top, t = top === 'role' ? 'ТЫ В ЗАЩИТЕ' : top === 'gk' ? u3GkText(g) : ''; if (!t) return; var c = u3Cam(g); u3Put(W / 2 - 118, U3TOP, 236, 22);
    u3Later(function () { cx.translate(0, c); if (top === 'role') u3Line(tr(t), U3TOP, '#fee761', OUT); else u3Line(tr(t), U3TOP, 'rgba(24,20,37,.92)', '#fee761'); }); }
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
