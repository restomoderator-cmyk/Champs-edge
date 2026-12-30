  // ===== волна 4: коронный финт, планшет тренера, дуэль буллитов, вызов по коду =====
  var DEKES = [['lac', 'ЛАКРОСС', 7, 'Объезжаешь ворота по дуге, поднимаешь шайбу на крюк и из-за ворот кладёшь её под перекладину у дальней штанги, над плечом вратаря. Кнопка работает из любой точки зоны соперника: герой сам объедет ворота.'], ['spin', 'СПИНОРАМА', 12, 'Защитник идёт на тебя, ты разворачиваешься вокруг него и бросаешь в ближний угол.'], ['fake', 'ЛОЖНЫЙ ЗАМАХ', 16, 'Замах в один угол. Вратарь падает туда, а шайба уходит в другой.']],
    DNAMES = ['МОЛНИЯ', 'ТИХИЙ ЛЁД', 'ДЕВЯТКА', 'СЕВЕРНЫЙ', 'ШЁПОТ', 'ХОЛОДНЫЙ'], PNAMES = ['ВЕЕР', 'КРЮК', 'ЗА ВОРОТА', 'ДАЛЬНЯЯ ШТАНГА', 'ТИХАЯ', 'СЕВЕР'],
    DKB = { x: function () { return S.lefty ? CB.x() + CB.w + 6 : CB.x() - 6 - 84; }, y: 396, w: 84, h: 44 }; // кнопка стоит у середины нижнего края, вплотную к «Характеру»: большой палец движения там не лежит
  // кружок джойстика не рисуется поверх кнопки «ФИНТ»: если палец встал рядом, кружок показан сбоку от неё (управление то же)
  function fx4Joy(x, y) { var g = G; if (!g || SIM || !dekeOn(g)) return [x, y]; var x0 = DKB.x() - 27, x1 = DKB.x() + DKB.w + 27, y0 = DKB.y - 27; if (x <= x0 || x >= x1 || y <= y0) return [x, y]; var dl = x - x0, dr = x1 - x, du = y - y0; return du <= dl && du <= dr ? [x, y0] : dl <= dr ? [x0, y] : [x1, y]; }
  function dekeOpen(d) { return !!S.done[d[2]]; }
  function dekeCur() { var c = null; DEKES.forEach(function (d) { if (dekeOpen(d) && (!c || S.deke === d[0])) c = d; }); return c; }
  function dekeLabel() { var d = dekeCur(); return d ? d[1] : ''; } /* V124: заголовок и подписи называют само движение. Старое своё имя (S.dekeName) в сохранении лежит, но нигде не показывается: оно могло совпасть с названием другого финта */
  function dekeOn(g) { return !SIM && !!dekeCur() && !g.dekeUsed && !g.so && !g.soPend && !g.fight && !g.play && !g.inner && !g.dedSc && !g.rew && g.pause <= 0 && g.puck.s === 'ready' && inZone() && g.lesson >= 9; }
  // Коронный финт это зрелищный гол. Круг 11 (решение владельца): финт всегда идёт прямо на площадке, как пас или бросок: отдельного окна с картинкой в матче больше нет.
  // Герой сам проезжает фигуру (около двух секунд), остальные в это время почти стоят, камера чуть наезжает на ворота, вратарь отвечает на финт.
  // Условие честное: один раз за период, голова холодная, фокус полный. Закипел: финта нет.
  // Исход решается в момент нажатия: подписи и вратарь показывают то, что будет на самом деле (V127).
  // Лакросс (круг 13): из любой точки зоны, герой объезжает ворота по дуге, вратарь едет следом и приходит к дальней штанге. С холодной головой шайба идёт над его плечом под перекладину. С тёплой (от 20%) объезд медленнее: вратарь успевает поднять ловушку, причина пишется.
  // Спинорама и ложный замах: первый раз за матч вратарь их не ждёт, дальше берёт через раз и чаще. Счёт идёт по каждому финту отдельно (V126)
  function dekeBehind(g) { return WH() > H ? g.py < 72 : g.py < 118 && (g.px < NET_L - 6 || g.px > NET_R + 6); } /* за линией ворот; на короткой площадке за ворота не заехать, там это место у штанги сбоку */
  function dekeNeed(g) { return ''; } /* круг 12: лакросс начинается из любой точки зоны соперника, герой сам объезжает ворота */
  function dekeUse(g, warm) {
    var d = dekeCur(), k = d[0], mir = k === 'lac' && g.px < 160, kn = g.dkK = g.dkK || {}, seenN = kn[k] || 0, sv = false, why = '', q, i, bd = -1, bl = 1e9;
    if (!g.empty) { if (k === 'lac') { sv = !!warm; why = 'ГОЛОВА ТЁПЛАЯ: ОБЪЕЗД ВЫШЕЛ МЕДЛЕННЫМ, ВРАТАРЬ УСПЕЛ ПОДНЯТЬ ЛОВУШКУ'; } else { sv = seenN > 0 && (window.__dkRnd ? window.__dkRnd() : Math.random()) < (seenN === 1 ? 0.5 : 0.75); why = 'ВРАТАРЬ УЖЕ ВИДЕЛ ЭТОТ ФИНТ В ЭТОМ МАТЧЕ: ОН ЕГО ЖДАЛ'; } }
    kn[k] = seenN + 1; g.dkPre = { sv: sv, why: sv ? why : '' };
    g.dekeUsed = true; g.dekeN = (g.dekeN || 0) + 1; g.dekeK = k; g.dekeNo = 0;
    q = g.dkI = { k: k, t: 0, D: k === 'lac' ? (warm ? 2.7 : 2.1) : 1.9, snd: 0, mir: mir, sv: sv, warm: !!warm, x0: g.px, y0: g.py, seg: g.seg, gx0: g.gx, cap: '', pk: [g.px + 20, g.py + 20, 0], o: {}, gx: g.gx, dn: 0, qm: 0, dq: 0 };
    if (k === 'lac') { q.z = 1.6; q.far = true; q.path = dkLacPath(q.x0, q.y0, mir); q.len = q.path[q.path.length - 1][2]; q.mv = Math.max(1.5, Math.min(3.2, q.len / 170)) * (warm ? 1.25 : 1); q.D = q.mv + 0.8; q.fl = !mir; } /* круг 13: объезд по дуге вокруг ворот, одинаковый на любой площадке и с любой стороны; скорость ровная */
    else if (k === 'fake') { q.tx = Math.max(128, Math.min(192, g.px)); q.ty = Math.max(150, Math.min(196, g.py - 60)); }
    else { q.cx = Math.max(70, Math.min(250, g.px)); q.cy = Math.max(150, Math.min(300, g.py - 34)); q.side = g.px < 160 ? 1 : -1; q.R = 36; q.oth = [];
      /* круг 13: разворот идёт вокруг защитника, который стоит между героем и воротами и не дальше 110 точек. Остальные защитники и опекун рядом с кругом разъезжаются в стороны: герой не проезжает сквозь второго игрока */
      for (i = 0; i < g.defs.length; i++) { var dl = Math.hypot(g.defs[i].x + 25 - q.cx, g.defs[i].y + 15 - q.cy); if (g.defs[i].y + 15 < g.py + 12 && dl < bl) { bl = dl; bd = i; } } q.di = bl < 110 ? bd : -1; if (q.di >= 0) { q.dx0 = g.defs[q.di].x; q.dy0 = g.defs[q.di].y; }
      for (i = 0; i < g.defs.length; i++) if (i !== q.di) dkAside(q, g.defs[i], 25, 15, 0); if (g.ch) dkAside(q, g.ch, 0, 0, 1); if (q.oth.length) q.R = 42; }
    g.msgT = 0; g.sub = ''; g.wrapSaid = 1; g.grace = Math.max(g.grace || 0, q.D + 0.4); breathSound(false); g.breathing = false; S.dkSeen = S.dkSeen || {}; S.dkSeen[k] = 1;
    PL = PR = null; buzz([15, 30, 15]); S.dekes = (S.dekes || 0) + 1; log(M.id, 'deke', { k: k, ice: 1, warm: warm ? 1 : 0, sv: sv ? 1 : 0 });
  }
  // конец финта: настоящая шайба влетает под перекладину, дальше гол считает сама игра
  function dekeShot(g, k, mir) {
    var tx = k === 'lac' ? (mir ? NET_R - 8 : NET_L + 8) : NET_L + 8; g.trail = []; g.dkGoal = { n: g.goals, t: 1.5 }; var pre = g.dkPre || {}, dkS = !g.empty && !!pre.sv; g.dkWhy = dkS ? pre.why : ''; g.dkPre = null; if (!g.empty) g.gx = dkS ? Math.max(NET_L, Math.min(NET_R - GW, tx - GW / 2)) : k === 'lac' ? (mir ? NET_R - GW : NET_L) : NET_R - GW - 4; /* круг 13: в лакроссе вратарь успевает к дальней штанге, шайба идёт над его плечом */
    g.puck = { s: 'fly', x: tx, y: GOAL_Y + 10, vx: 0, vy: -FLY, dkS: dkS, sure: !dkS, open: !dkS, one: false, pierce: 0, skip: 0, slap: false, from: 200, top: true, breath: true, wide: false, first: false, press: false, assist: false, deke: true, vx0: k === 'lac' ? 0 : DKIN /* сдвиг только для рисунка */ };
  }
  // круг 13: путь лакросса. Герой объезжает ворота по дуге: сбоку от ближней штанги, за воротами по льду между сеткой и бортом, к дальней штанге. Ни одна точка пути не лежит на штанге или сетке
  function dkLacPath(x0, y0, mir) {
    var sg = mir ? -1 : 1, pts = [[94, 62], [94, 26], [66, 6], [0, 3], [-66, 6], [-88, 22], [-86, 40]].map(function (p) { return [160 + sg * p[0], p[1]]; });
    if (y0 < 70) pts.shift(); if (y0 < 30) pts.shift(); if (y0 < 30 && (x0 - 160) * sg < 66) pts.shift();
    return dkCurve([[x0, y0]].concat(pts)); }
  // гладкая кривая через точки: [x, y, пройденная длина]. Касательная в точке смотрит от предыдущей точки к следующей, её длина равна длине отрезка: петель и выбросов нет
  function dkCurve(P) {
    var out = [[P[0][0], P[0][1], 0]], i, j, L = 0, lx = P[0][0], ly = P[0][1];
    function dir(k) { var a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
    for (i = 0; i < P.length - 1; i++) { var p1 = P[i], p2 = P[i + 1], ch = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), d1 = dir(i), d2 = dir(i + 1), n = Math.max(6, Math.round(ch / 8));
      for (j = 1; j <= n; j++) { var t = j / n, t2 = t * t, t3 = t2 * t, h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2, x = h00 * p1[0] + h10 * d1[0] * ch + h01 * p2[0] + h11 * d2[0] * ch, y = h00 * p1[1] + h10 * d1[1] * ch + h01 * p2[1] + h11 * d2[1] * ch; L += Math.hypot(x - lx, y - ly); lx = x; ly = y; out.push([x, y, L]); } }
    return out; }
  function dkAt(path, e) { var i = 1; while (i < path.length - 1 && path[i][2] < e) i++; var a = path[i - 1], b = path[i], k = b[2] > a[2] ? Math.max(0, Math.min(1, (e - a[2]) / (b[2] - a[2]))) : 1; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, b[0] - a[0]]; }
  // ровная скорость с коротким разгоном и торможением
  function dkRamp(v) { var a = 0.14; v = Math.max(0, Math.min(1, v)); return v < a ? v * v / (2 * a * (1 - a)) : v > 1 - a ? 1 - (1 - v) * (1 - v) / (2 * a * (1 - a)) : (v - a / 2) / (1 - a); }
  // спинорама: игрок рядом с кругом разворота отъезжает в сторону (если борт близко, назад, за спину героя)
  function dkAside(q, d, ox, oy, isCh) { var x = d.x + ox, y = d.y + oy, dl = Math.hypot(x - q.cx, y - q.cy); if (dl >= 96) return; var s = x >= q.cx ? 1 : -1, tx = q.cx + s * 102, ty = y; if (tx < 34 - EX || tx > W - 34 + EX) { tx = x; ty = q.cy + 104; } q.oth.push({ d: d, x0: d.x, y0: d.y, tx: tx - ox, ty: ty - oy, c: isCh }); }
  function dkL(a, b, v) { return a + (b - a) * Math.max(0, Math.min(1, v)); }
  function dkE(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  // где крюк клюшки у фигуры poseFig (z = 1.9): нужно, чтобы шайба лежала точно на крюке
  function dkBlade(g, o) { var z = (g.dkI && g.dkI.z) || 1.9, lf = o.arms === 'lift' ? Math.max(0, Math.min(1, o.lift || 0)) : 0, rx = o.arms === 'lift' ? 26 + 4 * lf : o.arms === 'shoot' ? 30 : 26, ry = o.arms === 'lift' ? 27 - 19 * lf : 27; return [g.px + (o.flip ? -1 : 1) * (rx - 17) * z, g.py + 27 - 15 * z + (ry - 18) * z]; }
  // тест 29 декабря: в спинораме и ложном замахе нарисованная шайба летит внутрь ворот, на DKIN точек дальше от штанги, чем считает игра (NET_L + 8). Только картинка: место шайбы в расчёте, исход и шансы прежние
  var DKIN = 14;
  // финт на льду: герой сам проезжает фигуру, пальцы в это время не ведут. Сорвался розыгрыш (сирена, свисток): финт пропал
  function dekeIce(g, dt) {
    var q = g.dkI; if (g.puck.s !== 'ready' || g.seg !== q.seg || g.pause > 0 || g.fight || g.so) { g.dkI = null; return; }
    q.t += dt; PL = PR = null; var u = Math.min(1, q.t / q.D), o = { legs: figStride(q.t, 12), arms: 'stick', smile: 0 }, pk, a, e, gL = NET_L, gR = NET_R - GW, gC = 160 - GW / 2;
    g.vx = 0; g.vy = 0; g.grace = Math.max(g.grace || 0, 0.4); if (g.clock < 2) g.clock = 2; q.qm = 0; q.dq = 0; q.arc = null; q.aimL = null;
    if (q.k === 'lac') {
      // 1) объезд ворот по дуге к дальней штанге, шайба поднимается на крюк, вратарь едет следом; 2) разворот к воротам; 3) шайба с крюка над плечом вратаря под перекладину
      var near = q.mir ? gL : gR, far = q.mir ? gR : gL, um = Math.min(1, q.t / q.mv), sh = Math.max(0, (q.t - q.mv) / (q.D - q.mv)), end = q.path[q.path.length - 1];
      if (g.segLen && g.seg < 3 && g.segLen - g.t < 0.3) g.t = g.segLen - 0.3; /* сирена ждёт конца финта */
      if (um < 1) { var at = dkAt(q.path, dkRamp(um) * q.len); g.px = at[0]; g.py = at[1]; if (at[2] < -0.05) q.fl = true; else if (at[2] > 0.05) q.fl = false;
        o.flip = q.fl; o.arms = 'lift'; o.lift = dkE((um - 0.42) / 0.3); o.rot = (o.flip ? -0.1 : 0.1); q.cap = um < 0.5 ? 'ОБЪЕЗЖАЕШЬ ВОРОТА ПО ДУГЕ' : 'ШАЙБА НА КРЮКЕ'; pk = dkBlade(g, o); pk[2] = o.lift > 0.3 ? 1 : 0; }
      else if (sh < 0.3) { g.px = end[0]; g.py = end[1]; o.legs = 'glide'; o.flip = !!q.mir; o.arms = 'lift'; o.lift = 1; q.cap = 'ШАЙБА НА КРЮКЕ'; pk = dkBlade(g, o); pk[2] = 1; }
      else { g.px = end[0]; g.py = end[1]; o.legs = 'glide'; o.flip = !!q.mir; o.arms = 'lift'; a = dkE((sh - 0.3) / 0.5); o.lift = dkL(1, 0.45, a); o.rot = (q.mir ? -1 : 1) * 0.2 * a; var b0 = dkBlade(g, { arms: 'lift', lift: 1, flip: o.flip }), cxN = q.sv ? (q.mir ? NET_R - 20 : NET_L + 20) : (q.mir ? NET_R - 9 : NET_L + 9); pk = [dkL(b0[0], cxN, a), dkL(b0[1], q.sv ? 68 : 52, a) - Math.sin(a * Math.PI) * 8, 1]; q.cap = q.sv ? 'ВРАТАРЬ УСПЕЛ ПОДНЯТЬ ЛОВУШКУ' : 'НАД ПЛЕЧОМ ВРАТАРЯ, ПОД ПЕРЕКЛАДИНУ'; if (!q.sv) o.smile = 1; }
      q.gx = dkL(q.gx0, near, dkE(um / 0.3)); if (um > 0.4) q.gx = dkL(near, far, dkE((um - 0.4) / 0.58)); q.qm = 0;
    } else if (q.k === 'fake') {
      // 1) выход на бросок; 2) замах в правый угол, вратарь падает туда; 3) шайба убрана влево; 4) бросок в пустой угол
      if (u < 0.3) { a = dkE(u / 0.3); g.px = dkL(q.x0, q.tx, a); g.py = dkL(q.y0, q.ty, a); o.rot = 0.06; pk = dkBlade(g, o); pk[2] = 0; q.cap = 'ВЫХОДИШЬ НА БРОСОК'; q.gx = dkL(q.gx0, gC, a); }
      else if (u < 0.6) { a = (u - 0.3) / 0.3; g.px = q.tx; g.py = q.ty; o.legs = 'glide'; o.arms = 'lift'; o.lift = Math.sin(Math.min(1, a * 1.25) * Math.PI) * 0.8; o.rot = dkL(0, 0.22, a * 2); pk = [g.px + dkL(18, 30, a * 2), g.py + 22, 0]; q.aimL = [pk[0], pk[1], NET_R - 10, GOAL_Y + 2, a]; q.cap = 'ЗАМАХ В ПРАВЫЙ УГОЛ'; if (!q.sv) { q.gx = dkL(gC, gR, dkE((a - 0.2) / 0.5)); q.dn = dkE((a - 0.55) / 0.3); } else q.gx = gC; }
      else if (u < 0.84) { a = dkE((u - 0.6) / 0.2); g.px = dkL(q.tx, q.tx - 12, a); g.py = q.ty; o.legs = 'glide'; o.flip = a > 0.45; o.rot = dkL(0.22, -0.16, a); pk = [g.px + dkL(30, -32, a), g.py + 22 + Math.sin(a * Math.PI) * 5, 1]; q.cap = q.sv ? 'ВРАТАРЬ НЕ ПОВЕРИЛ ЗАМАХУ' : 'ВРАТАРЬ УПАЛ. ШАЙБУ ВЛЕВО'; if (!q.sv) { q.gx = gR; q.dn = 1; q.qm = a > 0.3 ? 1 : 0; } else q.gx = dkL(gC, gL + 4, a); }
      else { a = (u - 0.84) / 0.16; g.px = q.tx - 12; g.py = q.ty; o.legs = 'glide'; o.flip = true; o.arms = 'shoot'; o.rot = 0.14; pk = [dkL(g.px - 32, NET_L + 8 + DKIN, a), dkL(g.py + 22, GOAL_Y + 12, a), 1]; q.cap = q.sv ? 'ВРАТАРЬ НЕ ПОВЕРИЛ ЗАМАХУ' : 'БРОСОК В ПУСТОЙ УГОЛ'; if (!q.sv) { q.gx = gR; q.dn = 1; q.qm = 1; o.smile = 1; } else q.gx = gL + 4; }
    } else {
      // 1) защитник идёт на тебя; 2) разворот вокруг него; 3) бросок в ближний угол
      var R0 = q.R || 36, sd = q.side, d = q.di >= 0 ? g.defs[q.di] : null; (q.oth || []).forEach(function (w) { var wa = dkE(u / 0.24); w.d.x = dkL(w.x0, w.tx, wa); w.d.y = dkL(w.y0, w.ty, wa); if (!w.c) w.d.hold = 1.1; });
      if (u < 0.26) { a = dkE(u / 0.26); g.px = dkL(q.x0, q.cx, a); g.py = dkL(q.y0, q.cy + R0, a); o.rot = 0.06 * sd; o.flip = sd < 0; pk = dkBlade(g, o); pk[2] = 0; q.cap = d ? 'ЗАЩИТНИК ИДЁТ НА ТЕБЯ' : 'РАЗГОН'; if (d) { d.x = dkL(q.dx0, q.cx - 25, a); d.y = dkL(q.dy0, q.cy - 15, a); } q.gx = dkL(q.gx0, gC, a); }
      else if (u < 0.72) { a = (u - 0.26) / 0.46; e = Math.PI / 2 - sd * Math.PI * dkE(a); g.px = q.cx + Math.cos(e) * R0 * 1.25; g.py = q.cy + Math.sin(e) * R0; o.legs = 'glide'; o.flip = Math.floor(a * 5) % 2 === (sd > 0 ? 1 : 0); o.rot = Math.sin(a * Math.PI * 2) * 0.28 * sd; pk = [g.px + Math.cos(e - sd * 1.2) * 20, g.py + 20 + Math.sin(e - sd * 1.2) * 8, 1]; q.arc = [q.cx, q.cy + 20, R0, e, sd]; q.cap = d ? 'РАЗВОРОТ ВОКРУГ ЗАЩИТНИКА' : 'РАЗВОРОТ'; q.dq = a > 0.35 ? 1 : 0; if (d) { d.x = q.cx - 25 + sd * dkL(0, -10, a * 2); d.y = q.cy - 15; d.hold = 1.1; } q.gx = gC; }
      else { a = (u - 0.72) / 0.28; g.px = q.cx; g.py = q.cy - R0; o.legs = 'glide'; o.flip = true; o.arms = a > 0.3 ? 'shoot' : 'stick'; o.rot = a > 0.3 ? 0.14 : 0; var b1 = dkBlade(g, { arms: 'stick', flip: true }); pk = a < 0.4 ? [b1[0], b1[1], 1] : [dkL(b1[0], NET_L + 8 + DKIN, (a - 0.4) / 0.6), dkL(b1[1], GOAL_Y + 12, (a - 0.4) / 0.6), 1]; q.cap = q.sv ? 'БРОСОК. ВРАТАРЬ ЕГО ЖДАЛ' : 'БРОСОК В БЛИЖНИЙ УГОЛ'; q.dq = 1; if (d) { d.x = q.cx - 25 - sd * 10; d.y = q.cy - 15; d.hold = 1.1; } if (q.sv) q.gx = dkL(gC, gL + 4, dkE(a * 1.6)); else { q.gx = dkL(gC, gR - 4, dkE(a * 1.4)); q.qm = a > 0.5 ? 1 : 0; if (a > 0.5) o.smile = 1; } }
    }
    q.o = o; q.pk = pk; if (!g.empty) { g.gx = q.gx; g.gkDn = q.dn; }
    g.dkFx = Math.max(118, Math.min(202, (g.px + 160) / 2)); g.dkFy = (g.py + GOAL_Y) / 2 + 6;
    if (!q.snd && q.t > 0.2) { q.snd = 1; (SX[q.k] || SX.lac)(); }
    if (q.t >= q.D) { g.dkI = null; g.gkHold = 0.5; dekeShot(g, q.k, q.mir); }
  }
  // рисунок героя во время финта на льду (вместо обычной фигурки): шайба нарисована отдельно и крупно, чтобы финт читался на телефоне
  function dkIceDraw(g, jy) {
    var q = g.dkI, z = q.z || 1.9, fy = g.py + 27 - jy, o = {}, k, pk = q.pk, i; for (k in q.o) o[k] = q.o[k]; o.z = z;
    function B(cl, x, y, w, h) { cx.fillStyle = cl; cx.fillRect(Math.round(x), Math.round(y), w, h); }
    function qm(x, y) { cx.save(); cx.font = '14px "Press Start 2P", monospace'; cx.textAlign = 'center'; cx.fillStyle = OUT; cx.fillText('?', x + 2, y + 2); cx.fillStyle = '#fee761'; cx.fillText('?', x, y); cx.restore(); }
    if (q.arc) { cx.strokeStyle = 'rgba(44,232,245,.8)'; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(q.arc[0], q.arc[1], q.arc[2] * 1.25, q.arc[2], 0, Math.PI / 2, q.arc[3], q.arc[4] > 0); cx.stroke(); }
    if (q.aimL) { cx.save(); cx.strokeStyle = 'rgba(254,231,97,.9)'; cx.lineWidth = 2; cx.setLineDash([5, 4]); cx.beginPath(); cx.moveTo(q.aimL[0], q.aimL[1]); cx.lineTo(dkL(q.aimL[0], q.aimL[2], q.aimL[4] * 2), dkL(q.aimL[1], q.aimL[3], q.aimL[4] * 2)); cx.stroke(); cx.restore(); }
    if (typeof iceSpray === 'function' && (o.legs !== 'glide')) iceSpray(cx, g.px - (o.flip ? -14 : 14), fy - 4, o.flip ? 1 : -1, q.t * 2.2, 8, 3);
    cx.fillStyle = 'rgba(58,68,102,.28)'; cx.fillRect(Math.round(g.px - 20), Math.round(fy - 2), 40, 5); poseFig(cx, g.px, fy - 15 * z, o);
    if (pk) { q.tr = q.tr || []; if (pk[2]) { q.tr.push([pk[0], pk[1]]); if (q.tr.length > 7) q.tr.shift(); for (i = 0; i < q.tr.length - 1; i++) { cx.fillStyle = 'rgba(44,232,245,' + (0.14 + i * 0.09).toFixed(2) + ')'; cx.fillRect(Math.round(q.tr[i][0] - 4), Math.round(q.tr[i][1] - 3), 8, 5); } } else q.tr.length = 0;
      B(OUT, pk[0] - 6, pk[1] - 4, 12, 7); B('#3a4466', pk[0] - 5, pk[1] - 3, 10, 3); if (pk[2]) { B('#2ce8f5', pk[0] - 9, pk[1] - 7, 2, 2); B('#2ce8f5', pk[0] + 7, pk[1] - 8, 2, 2); B('#ffffff', pk[0] - 1, pk[1] - 9, 2, 2); } }
    if (q.qm && !g.empty) qm(g.gx + GW / 2, q.dn > 0.5 ? 56 : 34);
    if (q.dq && q.di >= 0 && g.defs[q.di]) qm(g.defs[q.di].x + 25 - (q.side || 1) * 34, g.defs[q.di].y - 14);
  }
  // подпись шага финта: внизу льда, над кнопками, площадку не закрывает
  function dkCapDraw(g) { var q = g.dkI; if (!q) return; cx.save(); cx.textAlign = 'center'; cx.textBaseline = 'top'; cx.font = '10px "Press Start 2P", monospace'; var t1 = tr(dekeLabel()), t2 = tr(hands(q.cap || '')), w = Math.max(cx.measureText(t1).width + 20, 120); cx.font = '8px "Press Start 2P", monospace'; w = Math.min(W - 8, Math.max(w, cx.measureText(t2).width + 18));
    cx.globalAlpha = 0.92; var y0 = q.k === 'lac' && (q.far || WH() === H) ? 346 : 8; /* на короткой площадке ворота вверху экрана, плашка их не закрывает */ R(OUT, W / 2 - w / 2 - 2, y0, w + 4, 40); R('#124e89', W / 2 - w / 2, y0 + 2, w, 36); cx.globalAlpha = 1; R('#2ce8f5', W / 2 - w / 2, y0 + 2, w, 2); cx.font = '10px "Press Start 2P", monospace'; cx.fillStyle = '#2ce8f5'; cx.fillText(t1, W / 2, y0 + 8); cx.font = '8px "Press Start 2P", monospace'; cx.fillStyle = q.sv && q.t / q.D > 0.6 ? '#ff8a90' : '#ffffff'; cx.fillText(t2, W / 2, y0 + 24, W - 16); cx.restore(); }
  function dkSlow() { var g = G; return g && !SIM && g.dkI ? 0.3 : 1; }
  function fx4Hold(dt) {
    var g = G; if (g && !SIM && g.cn) { if (g.msgT > 0) { g.uiMsg = [g.msg, g.msgC, g.msgT, g.sub, g.subK]; g.msgT = 0; } g.cn.t += dt; if (g.cn.t >= g.cn.D) { g.cn = null; g.celA = Math.min(g.celA || 0, 0.25); if (g.uiMsg) { g.msg = g.uiMsg[0]; g.msgC = g.uiMsg[1]; g.msgT = g.uiMsg[2]; g.sub = g.uiMsg[3]; g.subK = g.uiMsg[4]; g.uiMsg = null; } } return true; }
    if (g && !SIM) { g.dkZ = (g.dkZ || 0) + ((g.dkI ? 1 : 0) - (g.dkZ || 0)) * Math.min(1, dt * (g.dkI ? 7 : 4)); if (!g.dkI) { if (g.gkHold > 0) g.gkHold -= dt; else if (g.gkDn > 0) g.gkDn = Math.max(0, g.gkDn - dt * 3); } }
    if (g && !SIM && g.dkI) dekeIce(g, dt);
    return false;
  }
  // T3: лакросс с тёплой головой (от 20% до половины шкалы) и полным фокусом выполняется, но медленно: вратарь успевает. Выше половины финт срывается, как раньше
  function dekeWarm(g) { var d = dekeCur(); return !!d && d[0] === 'lac' && g.heat >= 0.2 && g.heat < 0.5 && g.breath >= 0.95; }
  function fx4Down(q) {
    var g = G; if (!g || SIM) return false; if (g.cn) { if (g.cn.t > 0.5) g.cn.t = g.cn.D; return true; } if (g.dkI) return true; if (!dekeOn(g)) return false; var x = DKB.x(); if (q[0] < x || q[0] > x + DKB.w || q[1] < DKB.y || q[1] > DKB.y + DKB.h) return false;
    if (dekeNeed(g)) { g.dekeNo = 2.4; g.dekeWhy = 'need'; buzz(20); if (!(g.dekeNeedT > g.T)) { g.dekeNeedT = g.T + 6; log(M.id, 'deke_need', {}); } return true; } /* лакросс только из-за ворот: кнопка объясняет, что сделать */
    g.dekeWhy = '';
    if (g.heat < 0.2 && g.breath >= 0.95) { dekeUse(g); return true; }
    if (dekeWarm(g)) { dekeUse(g, true); return true; }
    if (g.heat >= 0.2 && !(g.dekeCd > 0)) { g.dekeCd = 8; g.dekeFail = (g.dekeFail || 0) + 1; log(M.id, 'dekefail', { h: +g.heat.toFixed(2) });
      g.dekeNo = 2.2; g.shake = Math.max(g.shake || 0, 0.25); SFX.bad(); buzz(40); g.barkCd = 0; bark('ШТАНГА', ['На горячую не выйдет!', 'Остынь, потом фокусы!', 'Я так два раза упал!']); /* срыв без окна: причина пишется на льду */
      return true; }
    if (!(g.dekeNo > 0)) g.dekeNo = 1.6; return false;
  }
  // рисует сцену финта в своей системе координат 320 на 340: годится и для льда, и для тренировки со Штангой
  var DKTR = [], DKMIR = false, DKSV = false, DKHEAT = 0, DKLAB = null; /* DKSV: вратарь этот финт возьмёт, вставка кончается его сейвом */
  function dkPaint(c, k, t, D, name, practice, fail) {
    DKSV = !practice && !!(G && G.dk && G.dk.sv); DKHEAT = (!practice && G && G.dk && G.dk.h) || 0;
    var mir = DKMIR && k === 'lac', u = fail ? Math.min(t, 1) / 3.4 : Math.max(0, Math.min(1, t / D)), me = spr.me, i, sl = fail ? Math.max(0, t - 1) : 0;
    function B(cl, x, y, w, h) { c.fillStyle = cl; c.fillRect(Math.round(x), Math.round(y), w, h); }
    function L(a, b, v) { return a + (b - a) * Math.max(0, Math.min(1, v)); }
    function seg(a, b) { return (u - a) / (b - a); }
    function man(x, y, ph, o) { if (typeof poseFig === 'function') { var mq = {}, mk2; for (mk2 in (o || {})) mq[mk2] = o[mk2]; if (!mq.legs) mq.legs = ['a', 'glide', 'b', 'glide'][Math.floor(ph) % 4]; c.fillStyle = 'rgba(58,68,102,.28)'; c.fillRect(Math.round(x - 17), Math.round(y + 26), 34, 4); return poseFig(c, x, y, mq); } if (!me) return B('#e43b44', x - 8, y - 14, 16, 28); var f = me.fr ? me.fr[[1, 0, 2, 0][Math.floor(ph) % 4]] : me; c.drawImage(f, Math.round(x - 25), Math.round(y - 27), 51, 54); }
    function puck(x, y, hi) { x += sl * 70; y += sl * 46; if (t < 0.06) DKTR.length = 0; if (hi) { DKTR.push([x, y]); if (DKTR.length > 9) DKTR.shift(); for (var j = 0; j < DKTR.length - 1; j++) { c.fillStyle = 'rgba(44,232,245,' + (0.12 + j * 0.07).toFixed(2) + ')'; c.fillRect(Math.round(DKTR[j][0] - 3), Math.round(DKTR[j][1] - 2), 6, 4); } } B('#181425', x - 5, y - 3, 10, 6); B('#3a4466', x - 4, y - 2, 8, 3); if (hi) { B('#2ce8f5', x - 7, y - 6, 2, 2); B('#2ce8f5', x + 6, y - 7, 2, 2); B('#ffffff', x, y - 8, 2, 2); } }
    function keeper(x, y, down, lost) { var q = x - 22, d = y - 96, O = '#181425', gc = practice ? '#b86f50' : '#3b55b8'; c.save(); if (down) { c.translate(0, y); c.scale(1.15, 0.55); c.translate(-x * 0.13, -y); }
      B(O, q - 4, 80 + d, 4, 22); B('#b86f50', q - 3, 81 + d, 2, 20); B(O, q - 4, 98 + d, 20, 5); B('#b86f50', q - 3, 99 + d, 18, 3);
      B(O, q - 1, 66 + d, 46, 30); B(gc, q, 67 + d, 44, 14); B('#ffffff', q, 81 + d, 44, 14); B('#feae34', q, 79 + d, 44, 2); B(O, q + 21, 81 + d, 2, 14); B('#c0cbdc', q + 2, 92 + d, 17, 2); B('#c0cbdc', q + 25, 92 + d, 17, 2);
      B(O, q - 8, 70 + d, 10, 15); B('#feae34', q - 7, 71 + d, 8, 13); B(O, q + 42, 68 + d, 11, 12); B('#c0cbdc', q + 43, 69 + d, 9, 10);
      B(O, q + 13, 53 + d, 18, 16); B('#f4f4f4', q + 14, 54 + d, 16, 14); B(gc, q + 14, 54 + d, 16, 3); B(O, q + 16, 59 + d, 12, 7); B('#8b9bb4', q + 17, 60 + d, 10, 5); B(O, q + 17, 62 + d, 10, 1); B(O, q + 20, 60 + d, 1, 5); B(O, q + 23, 60 + d, 1, 5); c.restore();
      if (lost) { c.save(); if (mir) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); } c.fillStyle = '#181425'; c.fillText('?', x + 1, y - (down ? 40 : 62) + 1); c.fillStyle = '#fee761'; c.fillText('?', x, y - (down ? 40 : 62)); c.restore(); } }
    c.imageSmoothingEnabled = false; c.textAlign = 'center'; c.textBaseline = 'top'; c.font = '8px "Press Start 2P", monospace';
    // лёд крупным планом
    var cfx, cfy, cz, e1 = function (v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
    if (k === 'lac') { cfx = L(200, 182, e1(u / 0.34)) + L(0, -30, e1((u - 0.34) / 0.28)); cfy = L(170, 74, e1(u / 0.4)); cz = L(1.25, 1.7, e1(u / 0.4)); }
    else if (k === 'spin') { cfx = 160; cfy = L(226, 112, e1((u - 0.56) / 0.2)); cz = 1.7; }
    else { cfx = 164; cfy = L(196, 150, e1(u / 0.3)); cz = 1.5; }
    B('#0e0c18', 0, 0, 320, 340); c.save(); c.beginPath(); c.rect(8, 34, 304, 272); c.clip(); c.translate(160, 170); c.scale(mir ? -cz : cz, cz); c.translate(-Math.round(cfx), -Math.round(cfy));
    B('#dfe9f5', -200, 34, 720, 420); B('#c0cbdc', -200, 22, 720, 14); B('#3a4466', -200, -60, 720, 82); for (i = 0; i < 40; i++) B(['#e43b44', '#feae34', '#f4f4f4', '#2ce8f5'][i % 4], -196 + i * 18 + (i % 3) * 3, 2 + (i % 2) * 8 - (u > 0.86 ? (i % 3) * 2 : 0), 6, 7); B('#e43b44', -200, 96, 720, 2);
    c.strokeStyle = '#8fb8d8'; c.lineWidth = 2; c.beginPath(); c.arc(160, 96, 34, 0, Math.PI); c.stroke();
    var bul = u > 0.86 ? 3 : 0; B('#ffffff', 130, 66 - bul, 60, 30 + bul); for (i = 0; i < 6; i++) B('#c0cbdc', 132 + i * 10, 66 - bul, 1, 30 + bul); for (i = 0; i < 3; i++) B('#c0cbdc', 130, 72 + i * 8, 60, 1);
    B('#e43b44', 128, 64 - bul, 64, 3); B('#e43b44', 128, 64 - bul, 3, 32 + bul); B('#e43b44', 189, 64 - bul, 3, 32 + bul);
    var cap = '', px, py, kx = 160, kd = false, kl = false, qx, qy, hi = false, ph = t * 9, mo = {}, spr2 = null, cel2 = u > 0.86 ? Math.abs(Math.sin((u - 0.86) * 40)) * 5 : 0;
    if (k === 'lac') {
      // объезд ворот, шайба на крюке, под перекладину из-за ворот
      if (!DKLAB) DKLAB = dkCurve([[226, 104], [226, 62], [204, 34], [160, 26], [116, 34], [100, 52], [104, 62]]);
      kx = u < 0.4 ? L(160, 178, seg(0.1, 0.3)) : L(178, 146, e1(seg(0.4, 0.62)));
      if (u < 0.3) { px = L(244, 226, seg(0, 0.3)); py = L(250, 104, seg(0, 0.3)); qx = px - 15; qy = py + 13; cap = 'ОБЪЕЗЖАЕШЬ ВОРОТА ПО ДУГЕ'; mo = { flip: 1, arms: 'stick', rot: -0.1 }; }
      else if (u < 0.62) { var a = seg(0.3, 0.62), la = dkAt(DKLAB, a * DKLAB[DKLAB.length - 1][2]); px = la[0]; py = la[1]; var lf2 = Math.max(0, Math.min(1, seg(0.42, 0.58))); qx = px - (9 + 4 * lf2) * 1.5; qy = py + (9 - 19 * lf2) * 1.5 - 1; hi = u > 0.46; cap = 'ЗА ВОРОТАМИ: ШАЙБА НА КРЮКЕ'; ph = t * 6; mo = { flip: 1, arms: 'lift', lift: lf2 }; if (u < 0.38) spr2 = [px + 14, py + 24, 1, seg(0.3, 0.38)]; }
      else if (u < 0.84) { px = 104; py = 62; qx = L(123, 137, seg(0.62, 0.84)); qy = L(46, 70, seg(0.62, 0.84)) - Math.sin(Math.max(0, Math.min(1, seg(0.62, 0.84))) * Math.PI) * 6; hi = true; cap = 'НАД ПЛЕЧОМ ВРАТАРЯ, ПОД ПЕРЕКЛАДИНУ'; ph = 1; mo = { arms: 'lift', lift: L(1, 0.25, seg(0.62, 0.72)), rot: L(0, 0.16, seg(0.62, 0.72)), legs: 'glide' }; }
      else { px = 104; py = 62 - cel2; qx = 137; qy = 72; ph = 1; mo = { arms: 'up', smile: 1, legs: cel2 > 2 ? 'tuck' : 'stand' }; }
      if (DKSV && u >= 0.62 && u < 0.84) cap = 'ВРАТАРЬ УСПЕЛ ПОДНЯТЬ ЛОВУШКУ';
      if (u >= 0.3 && py < 70) man(px, py, ph, mo); keeper(kx, 112, false, false); if (u < 0.3 || py >= 70) man(px, py, ph, mo); puck(qx, qy, hi);
    } else if (k === 'spin') {
      // разворот вокруг защитника и бросок в ближний угол
      var dx = 160, dy = 206;
      if (u < 0.28) { px = 160; py = L(300, 246, seg(0, 0.28)); qx = px + 15; qy = py + 13; cap = 'ЗАЩИТНИК ИДЁТ НА ТЕБЯ'; mo = { arms: 'stick', rot: 0.06 }; }
      else if (u < 0.62) { var b = L(Math.PI / 2, Math.PI * 1.5, seg(0.28, 0.62)); px = dx + Math.cos(b) * 40; py = dy + Math.sin(b) * 40; qx = px + Math.cos(b + 1.4) * 14; qy = py + 10 + Math.sin(b + 1.4) * 6; cap = 'РАЗВОРОТ'; ph = t * 14; mo = { arms: 'stick', flip: Math.sin(b * 2.5) > 0 ? 1 : 0, rot: Math.cos(b) * 0.22, legs: 'glide' }; spr2 = [px, py + 24, Math.cos(b) > 0 ? 1 : -1, seg(0.28, 0.62) * 2];
        c.strokeStyle = 'rgba(44,232,245,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(dx, dy, 40, Math.PI / 2, b); c.stroke(); }
      else if (u < 0.84) { px = 160; py = L(166, 150, seg(0.62, 0.84)); kx = L(160, 168, seg(0.62, 0.84)); qx = L(170, 138, seg(0.66, 0.84)); qy = L(160, 74, seg(0.66, 0.84)); hi = u > 0.66; cap = 'БРОСОК'; ph = 1; mo = { flip: 1, arms: u > 0.66 ? 'shoot' : 'stick', rot: u > 0.66 ? -0.14 : 0.06, legs: 'glide' }; }
      else { px = 160; py = 150 - cel2; kx = 168; kl = true; qx = 138; qy = 74; ph = 1; mo = { flip: 1, arms: 'up', smile: 1, legs: cel2 > 2 ? 'tuck' : 'stand' }; }
      if (DKSV && u >= 0.62) { kl = false; kx = L(160, 144, seg(0.62, 0.8)); if (u < 0.84) cap = 'БРОСОК. ВРАТАРЬ ЕГО ЖДАЛ'; }
      keeper(kx, 112, false, kl);
      var df = spr.def, dyy = L(190, 214, seg(0, 0.3)); if (typeof poseFig === 'function') { c.fillStyle = 'rgba(58,68,102,.28)'; c.fillRect(dx - 17, Math.round(dyy + 26), 34, 4); poseFig(c, dx + (u > 0.4 ? L(0, 14, seg(0.4, 0.6)) : 0), dyy, { jersey: '#3b55b8', dark: '#1b2a6b', trim: '#feae34', flip: 1, legs: u < 0.3 ? ['a', 'glide', 'b', 'glide'][Math.floor(t * 8) % 4] : 'a', arms: u > 0.36 ? 'shoot' : 'stick', rot: u > 0.4 ? L(0, -0.3, seg(0.4, 0.6)) : 0 }); if (u > 0.5) { c.fillStyle = '#181425'; c.fillText('?', dx + 15, dyy - 49); c.fillStyle = '#fee761'; c.fillText('?', dx + 14, dyy - 50); } } else if (df) { var f2 = df.fr ? df.fr[0] : df; c.drawImage(f2, dx - 25, Math.round(dyy - 27), 51, 54); } else B('#3a4466', dx - 8, dyy - 14, 16, 28);
      man(px, py, ph, mo); puck(qx, qy, hi);
    } else {
      // замах в один угол, вратарь падает, шайба в другой
      if (u < 0.22) { px = 160; py = L(270, 220, seg(0, 0.22)); qx = px + 15; qy = py + 13; cap = 'ВЫХОД ОДИН НА ОДИН'; mo = { arms: 'stick', rot: 0.06 }; }
      else if (u < 0.52) { px = 160; py = 220; qx = L(174, 196, seg(0.22, 0.4)); qy = 216; kx = L(160, 184, seg(0.3, 0.5)); kd = u > 0.44; cap = 'ЗАМАХ ВПРАВО'; ph = 1; mo = { arms: 'shoot', rot: L(0, 0.2, seg(0.22, 0.36)), legs: 'glide' }; if (u < 0.32) spr2 = [px - 12, py + 24, -1, seg(0.22, 0.32)];
        c.strokeStyle = 'rgba(44,232,245,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(176, 214); c.lineTo(L(176, 214, seg(0.22, 0.4)), 196); c.stroke(); }
      else if (u < 0.84) { px = L(160, 150, seg(0.52, 0.66)); py = 216; kx = 184; kd = true; kl = u > 0.6; qx = L(196, 138, seg(0.52, 0.84)); qy = L(216, 76, seg(0.62, 0.84)); hi = u > 0.62; cap = 'ВРАТАРЬ УПАЛ. В ДРУГОЙ УГОЛ'; ph = 1; mo = { flip: 1, arms: u > 0.62 ? 'shoot' : 'stick', rot: L(0.2, -0.14, seg(0.52, 0.64)), legs: 'glide' }; }
      else { px = 150; py = 216 - cel2; kx = 184; kd = true; kl = true; qx = 138; qy = 76; ph = 1; mo = { flip: 1, arms: 'up', smile: 1, legs: cel2 > 2 ? 'tuck' : 'stand' }; }
      if (DKSV) { kd = false; kl = false; if (u >= 0.52) { kx = L(184, 146, seg(0.52, 0.8)); if (u < 0.84) cap = 'ВРАТАРЬ НЕ ПОВЕРИЛ ЗАМАХУ'; } }
      keeper(kx, 112, kd, kl); man(px, py, ph, mo); puck(qx, qy, hi);
    }
    if (spr2 && typeof iceSpray === 'function') iceSpray(c, spr2[0], spr2[1], spr2[2], spr2[3], 10, 5);
    c.restore();
    // рамка кино и подписи
    B('#0e0c18', 0, 0, 320, 34); B('#0e0c18', 0, 306, 320, 34); c.fillStyle = '#2ce8f5'; c.font = '10px "Press Start 2P", monospace'; if (fail && sl > 0) c.fillStyle = '#e43b44'; c.fillText(tr('«' + name + '»'), 160, 12);
    c.font = '8px "Press Start 2P", monospace'; c.fillStyle = sl > 0 ? '#e43b44' : u > 0.86 ? '#fee761' : '#c0cbdc'; c.fillText(tr(sl > 0 ? 'СОРВАЛСЯ: ГОЛОВА ' + (DKHEAT || 20) + '%, НУЖНО НИЖЕ 20%' : u > 0.86 ? 'ГОЛ!' : cap), 160, 318, 308);
    if (!fail && u > 0.86) { c.font = '24px "Press Start 2P", monospace'; c.fillStyle = '#181425'; var gy2 = k === 'lac' ? 240 : k === 'spin' ? 268 : 140; c.fillText(tr('ГОЛ!'), 162, gy2 + 2); c.fillStyle = '#fee761'; c.fillText(tr('ГОЛ!'), 160, gy2); c.font = '8px "Press Start 2P", monospace'; }
    if (!fail && u < 0.84 && !practice) { c.fillStyle = '#5a6988'; c.textAlign = 'left'; c.fillText(tr('ЗАМЕДЛЕНИЕ'), 12, 294); c.textAlign = 'center'; }
    if (sl > 0 && sl < 0.25) { c.fillStyle = 'rgba(228,59,68,.35)'; c.fillRect(0, 34, 320, 272); }
    if (u > 0.84 && u < 0.92) { c.fillStyle = 'rgba(255,255,255,' + (0.8 * (1 - (u - 0.84) / 0.08)).toFixed(2) + ')'; c.fillRect(0, 34, 320, 272); }
  }
  // комбинация с планшета: партнёр едет по нарисованной линии, пока шайба у тебя
  // V131: окно празднования (вставка с ареной, игра стоит) выходит редко: первое исполнение этого празднования вообще, гол на последних шести секундах периода,
  // гол, который выводит вперёд в третьем периоде. И не чаще одного раза за период. Во дворе и до выбора празднования окна нет. В остальных случаях герой празднует прямо на льду, игра идёт
  function celWin(g) {
    var c = g.cele; if (!c || c.w5) { if (g.cn && !g.cn.ok) g.cn = null; return; } c.w5 = 1; var k = g.celK || 'knee', first = !(S.celSeen && S.celSeen[k]);
    var want = !g.night && !g.so && !!(S.cele || S.celeAsk) && g.cnSeg !== g.seg && typeof celPaint === 'function' && g.riv - g.you < 2 && !(g.dkWinT != null && g.T - g.dkWinT < 8) /* V132: осталось от окна финта; с круга 11 окна финта нет, условие всегда истинно */ && (first || g.segLen - g.t <= 6 || (g.seg === 2 && g.you - g.riv === 1));
    if (!want) { g.cn = null; return; }
    g.cn = { k: k, t: 0, D: 2.8, ok: 1 }; g.cnSeg = g.seg; if (first) { S.celSeen = S.celSeen || {}; S.celSeen[k] = 1; save(); }
  }
  function fx4Post(dt) {
    var g = G; if (!g || SIM) return; if (g.dekeNo > 0) g.dekeNo -= dt; if (g.dekeCd > 0) g.dekeCd -= dt;
    if (g.dekeSeg !== g.seg) { g.dekeSeg = g.seg; if (g.seg <= 2) g.dekeUsed = false; } // финт возвращается в начале каждого периода
    if (g.night) { g.bark = null; g.barkCd = 9; g.cn = null; if (g.dekeUsed && g.puck.s === 'ready') { g.dkYard = (g.dkYard || 0) + dt; if (g.dkYard > 10) { g.dkYard = 0; g.dekeUsed = false; } } } /* T6: во дворе никто не говорит под руку и окна празднования нет; период там один, поэтому финт возвращается через десять секунд */
    if (g.dkWhy && g.msgT > 0 && g.sub && String(g.sub).indexOf('ВРАТАРЬ УЖЕ ВИДЕЛ') === 0) { g.sub = hands(g.dkWhy); g.dkWhy = ''; } /* V126: причина сейва после финта говорит то, что было: тёплая голова у лакросса или финт, который вратарь в этом матче уже видел */
    if (g.dkI) { var qi = g.dkI; if (!g.empty) g.gx = qi.gx; }
    celWin(g);
    if (g.dkGoal) { g.dkGoal.t -= dt; if (g.goals > g.dkGoal.n) { g.dkGoal = null; g.dekeGoal = 1; g.dekeG = (g.dekeG || 0) + 1; say('«' + dekeLabel() + '»!', '#2ce8f5', 2.2, 'КОРОННЫЙ ФИНТ. ХОЛОДНАЯ ГОЛОВА'); g.barkCd = 0; bark('ШТАНГА', ['Моя школа!', 'Видали?! Это я его научил!', 'Запишите на видео!']); } else if (g.dkGoal.t <= 0) g.dkGoal = null; }
    var pl = g.play; if (!pl || !S.pd || S.pd.length < 2 || pl.pass || g.puck.s !== 'ready' || g.pause > 0 || (!pl.rt && g.py > 440)) return;
    if (!pl.rt) { pl.rt = { d: 0, pts: [[g.mate.x, g.mate.y]].concat(S.pd.map(function (p) { return [Math.max(44, Math.min(276, p[0])), Math.max(170, Math.min(400, p[1]))]; })) }; g.pdN = (g.pdN || 0) + 1; }
    var R0 = pl.rt, left = (R0.d += 150 * dt), P = R0.pts, i, x = P[P.length - 1][0], y = P[P.length - 1][1];
    for (i = 1; i < P.length; i++) { var L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) || 1; if (left <= L) { x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * left / L; y = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * left / L; break; } left -= L; }
    g.mate.x = x; g.mate.y = y;
  }
  function fx4Draw(g) {
    var c = g.cam || 0, pl = g.play, i; if (typeof chrStrip === 'function') chrStrip(g);
    if (pl && pl.rt && !pl.pass) { var P = pl.rt.pts; cx.save(); cx.setLineDash([4, 4]); cx.lineWidth = 2; cx.strokeStyle = 'rgba(44,232,245,.75)'; cx.beginPath(); cx.moveTo(P[0][0] + 20, P[0][1] + 20 - c); for (i = 1; i < P.length; i++) cx.lineTo(P[i][0] + 20, P[i][1] + 20 - c); cx.stroke(); cx.setLineDash([]);
      cx.restore(); u3Hint('combo', tr(S.pdName || 'КОМБИНАЦИЯ'), '#262b44', '#2ce8f5'); }
    if (g.cn) { cx.save(); cx.globalAlpha = 1; cx.fillStyle = 'rgba(14,12,24,.96)'; cx.fillRect(-EX, 0, W + 2 * EX, H); cx.translate(0, 64); celPaint(cx, g.cn.k, g.cn.t, g.cn.D, CELN[g.cn.k] || ''); cx.restore(); return; }
    if (g.dkI) dkCapDraw(g);
    if (dekeOn(g)) { var x = DKB.x(), need = dekeNeed(g), ok = !need && g.heat < 0.2 && g.breath >= 0.95, hot = g.heat >= 0.2; cx.save(); cx.font = '10px "Press Start 2P", monospace'; cx.textAlign = 'center'; R(OUT, x - 3, DKB.y - 3, DKB.w + 6, DKB.h + 6);
      R(ok ? '#124e89' : '#262b44', x, DKB.y, DKB.w, DKB.h); R(ok ? '#2ce8f5' : g.dekeNo > 0 ? '#e43b44' : '#5a6988', x, DKB.y, DKB.w, 2); if (ok && Math.floor(g.T * 4) % 2) { R('#ffffff', x - 2, DKB.y - 2, DKB.w + 4, 2); R('#ffffff', x - 2, DKB.y + DKB.h, DKB.w + 4, 2); R('#ffffff', x - 2, DKB.y, 2, DKB.h); R('#ffffff', x + DKB.w, DKB.y, 2, DKB.h); }
      cx.fillStyle = ok ? '#ffffff' : need ? '#8b9bb4' : '#c0cbdc'; cx.fillText(tr('ФИНТ'), x + DKB.w / 2, DKB.y + 7); cx.font = '8px "Press Start 2P", monospace';
      if (need) { var nw = tr(need).split(' '), n1 = nw.slice(0, Math.ceil(nw.length / 2)).join(' '), n2 = nw.slice(Math.ceil(nw.length / 2)).join(' '); cx.fillStyle = '#fee761'; cx.fillText(n1, x + DKB.w / 2, DKB.y + 22, DKB.w - 4); cx.fillText(n2, x + DKB.w / 2, DKB.y + 33, DKB.w - 4); }
      else { cx.fillStyle = ok ? '#2ce8f5' : hot ? '#ff8a90' : '#c0cbdc'; cx.fillText(tr(ok ? 'ЖМИ' : dekeWarm(g) ? 'ТЕПЛО: РИСК' : hot ? 'ОСТЫНЬ' : 'ЖДИ ФОКУС'), x + DKB.w / 2, DKB.y + 27, DKB.w - 6); }
      cx.restore(); if (g.dekeNo > 0) u3Hint('deke', tr(g.dekeWhy === 'need' && need ? 'ЛАКРОСС ДЕЛАЮТ ИЗ-ЗА ВОРОТ: ' + need : hot ? 'ГОЛОВА ' + Math.round(g.heat * 100) + '%: ФИНТУ НУЖНО НИЖЕ 20%' : 'СНАЧАЛА ПОЛНЫЙ ФОКУС'), '#262b44', g.dekeWhy === 'need' && need ? '#fee761' : '#ff8a90'); }
  }
  function fx4Result(g, r, m) {
    if (SIM) return ''; var h = '';
    if (g.dekeN) h += '<p class="line">Коронный финт «' + esc(dekeLabel()) + '»: попыток ' + g.dekeN + ', голов ' + (g.dekeG || 0) + '. ' + (g.dekeK === 'lac' ? 'С холодной головой шайба проходит над плечом вратаря. С тёплой (от 20%) объезд медленнее, и вратарь успевает поднять ловушку.' : 'Первый раз за матч вратарь его не ждёт. Дальше он его уже видел и может взять.') + '</p>';
    else if (g.dekeFail) h += '<p class="line">Финт «' + esc(dekeLabel()) + '» сорвался: голова была теплее 20%. Сначала остынь (фокус или «Характер»), потом жми.</p>';
    if (g.pdN) h += '<p class="line">Партнёр ' + g.pdN + ' ' + (g.pdN === 1 ? 'раз' : g.pdN < 5 ? 'раза' : 'раз') + ' сыграл по твоему рисунку «' + esc(S.pdName || 'Комбинация') + '».</p>';
    var nd = null; DEKES.forEach(function (d) { if (d[2] === m.id) nd = d; }); if (nd) h += '<section class="panel"><p class="lead">' + shtNm() + ': «Покажу один трюк. ' + nd[1] + '. ' + nd[3] + ' Только он не выходит, когда голова кипит».</p><p class="note">Финт уже в планшете: там его можно посмотреть и выбрать. На льду кнопка «ФИНТ» стоит внизу, рядом с «Характером», и загорается в зоне соперника.' + (nd[0] === 'lac' ? ' Лакросс можно начать из любой точки зоны соперника: герой сам объедет ворота.' : '') + ' Финт ты делаешь прямо на площадке, игра не останавливается.</p></section>';
    return h;
  }
  function fx4Home() { return typeof tsetPanel === 'function' ? tsetPanel() : ''; }

  // --- экран «Планшет и финты»
  function labScreen() {
    view = 'lab'; if (typeof tsetMark === 'function') tsetMark('lab'); var cur = dekeCur(), h = '<span class="tag">КОРОННЫЙ ФИНТ</span>';
    if (!LABK || (cur && LABSET)) LABK = cur ? cur[0] : DEKES[0][0]; LABSET = false;
    h += DEKES.map(function (d) { var op = dekeOpen(d), on = cur && cur[0] === d[0], see = LABK === d[0]; return '<button class="opt" type="button" data-act="' + (op ? 'dekeset' : 'dekeprev') + '" data-k="' + d[0] + '"' + (see ? ' style="border-color:#2ce8f5"' : op ? '' : ' style="opacity:.75"') + '><b>' + (on ? '● ' : '') + d[1] + (op ? '' : ' · ОТКРОЕТСЯ ПОСЛЕ МАТЧА ' + d[2]) + (see ? ' · НА ЭКРАНЕ ▼' : ' · ПОСМОТРЕТЬ') + '</b><span>' + d[3] + '</span></button>'; }).join('');
    h += '<canvas id="labdk" width="640" height="680" style="display:block;width:100%;max-width:300px;margin:6px auto;image-rendering:pixelated;border:3px solid #3a4466" role="img" aria-label="Ролик финта"></canvas><p class="note">Раз в период, с холодной головой (ниже 20%) и полным фокусом. На льду герой делает финт сам, прямо на площадке. Лакросс начинается из любой точки зоны соперника: герой объезжает ворота по дуге, вратарь едет за ним к дальней штанге. С холодной головой шайба проходит над его плечом, с тёплой он успевает поднять ловушку. Спинорама и ложный замах: первый раз за матч вратарь их не ждёт, дальше может взять.</p>';
    /* O7, V124: выбора названия финта нет: у финта своё название. Старое своё название (S.dekeName) лежит в сохранении, но не показывается */
    h += '<span class="tag">ПЛАНШЕТ ТРЕНЕРА</span><p class="note">' + (S.pd ? 'Твоя комбинация «' + esc(S.pdName || 'Комбинация') + '» в игре: в выходах 2 в 1 и 2 в 0 партнёр едет по твоей линии.' : 'Нарисуй, куда ехать партнёру в выходах 2 в 1 и 2 в 0. На льду он поедет именно так.') + '</p><button class="opt" type="button" data-act="pdraw"><b>' + (S.pd ? 'ПЕРЕРИСОВАТЬ КОМБИНАЦИЮ ▶' : 'НАРИСОВАТЬ КОМБИНАЦИЮ ▶') + '</b></button>' + (S.pd ? '<button class="opt" type="button" data-act="pdel"><b>УБРАТЬ КОМБИНАЦИЮ</b></button>' : '');
    screen('ПЛАНШЕТ', h, '<button class="btn" type="button" data-act="home">В РАЗДЕВАЛКУ</button>');
    if (LABY) { var st0 = document.getElementById('stage'); if (st0) st0.scrollTop = LABY; LABY = 0; }
    labLoop();
  }
  // ролик на планшете: тот финт, который выбран в списке
  var LABK = null, LABSET = false, LABY = 0, LABRAF = 0;
  function labLoop() {
    if (typeof requestAnimationFrame !== 'function') return; cancelAnimationFrame(LABRAF);
    if (!spr.me) spr.me = mk({ jersey: '#e43b44', jerseyDark: '#9e2835', trim: '#ffffff', beard: null, letter: null }); if (!spr.def) spr.def = mk({ jersey: '#3b55b8', jerseyDark: '#1b2a6b', trim: '#feae34', beard: null, letter: null });
    var t0 = 0;
    function fr(now) { var c = document.getElementById('labdk'); if (!c || view !== 'lab') return; if (!t0) t0 = now; var D = 3.6, t = ((now - t0) / 1000) % (D + 1.2), d = null; DEKES.forEach(function (q) { if (q[0] === LABK) d = q; });
      var x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); if (d) dkPaint(x, d[0], Math.min(t, D), D, d[1], true); LABRAF = requestAnimationFrame(fr); }
    LABRAF = requestAnimationFrame(fr);
  }
  var PD = null, PDPZ = false; /* PDPZ: планшет открыт из паузы матча, «Сохранить» и «Назад» возвращают в паузу */
  function pdPaint() {
    var c = document.getElementById('pdcv'); if (!c || !PD) return; var d = c.getContext('2d'), i; d.setTransform(2, 0, 0, 2, 0, 0); d.fillStyle = '#dfe9f5'; d.fillRect(0, 0, 320, 320); d.fillStyle = '#b9c9dd'; for (i = 0; i < 320; i += 16) d.fillRect(i, 0, 1, 320);
    d.fillStyle = '#e43b44'; d.fillRect(0, 8, 320, 2); d.fillRect(128, 8, 64, 3); d.fillRect(128, 8, 3, 20); d.fillRect(189, 8, 3, 20); d.fillStyle = '#3b55b8'; d.fillRect(143, 14, 34, 12);
    d.strokeStyle = '#e43b44'; d.lineWidth = 1; d.beginPath(); d.arc(160, 180, 42, 0, 6.3); d.stroke();
    d.font = '8px "Press Start 2P", monospace'; d.textAlign = 'center'; d.textBaseline = 'top';
    var pk0 = typeof figKit === 'function' ? figKit() : { j: '#e43b44', d: '#9e2835' };
    d.fillStyle = pk0.j; d.fillRect(150, 262, 20, 20); d.fillStyle = '#181425'; d.fillText('ТЫ', 160, 286);
    d.fillStyle = pk0.d; d.fillRect(48, 232, 20, 20); d.fillStyle = '#181425'; d.fillText('ПАРТНЁР', 62, 256);
    var P = PD.pts; if (P.length) { d.strokeStyle = '#124e89'; d.lineWidth = 3; d.setLineDash([6, 4]); d.beginPath(); d.moveTo(58, 242); for (i = 0; i < P.length; i++) d.lineTo(P[i][0], P[i][1]); d.stroke(); d.setLineDash([]); var e = P[P.length - 1]; d.fillStyle = '#124e89'; d.fillRect(e[0] - 5, e[1] - 5, 10, 10); }
    else { d.fillStyle = '#5a6988'; d.fillText('ВЕДИ ПАЛЬЦЕМ ОТ ПАРТНЁРА', 160, 120); d.fillText('ТУДА, ГДЕ ОН ЖДЁТ ПАС', 160, 134); }
  }
  function pdScreen() {
    view = 'pdraw'; PD = { pts: [], down: false, name: S.pdName || PNAMES[0] };
    screen('ПЛАНШЕТ', '<p class="note" style="margin:0 0 6px">Синяя линия: путь партнёра. Ворота соперника сверху.' + (PDPZ ? ' Матч на паузе: новая линия заработает со следующего выхода 2 в 1 или 2 в 0.' : '') + '</p><canvas id="pdcv" width="640" height="640" style="display:block;margin:0 auto;width:100%;max-width:calc(100vh - 318px);min-width:200px;height:auto;touch-action:none;border:2px solid #3a4466;box-sizing:border-box"></canvas><div style="margin-top:4px"><button class="opt" type="button" style="display:inline-block;width:auto;margin:3px;padding:8px 10px;min-height:0" data-act="pdclr"><b>СТЕРЕТЬ</b></button><button class="opt" type="button" style="display:inline-block;width:auto;margin:3px;padding:8px 10px;min-height:0" data-act="lab"><b>НАЗАД</b></button></div><span class="tag">НАЗВАНИЕ</span><div id="pdnames"></div>',
      '<button class="btn" type="button" data-act="pdsave">СОХРАНИТЬ</button>');
    var c = document.getElementById('pdcv'); function pos(e) { var r = c.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 320), Math.round((e.clientY - r.top) / r.height * 320)]; }
    c.addEventListener('pointerdown', function (e) { e.preventDefault(); PD.down = true; PD.pts = [pos(e)]; pdPaint(); });
    c.addEventListener('pointermove', function (e) { if (!PD.down) return; var q = pos(e), l = PD.pts[PD.pts.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) >= 12 && PD.pts.length < 40) { PD.pts.push(q); pdPaint(); } });
    c.addEventListener('pointerup', function () { PD.down = false; }); c.addEventListener('pointercancel', function () { PD.down = false; });
    pdNames(); pdPaint();
  }
  function pdNames() { var b = document.getElementById('pdnames'); if (b) b.innerHTML = hx(PNAMES.map(function (n) { return '<button class="opt" type="button" style="display:inline-block;width:auto;margin:3px;padding:8px 10px;min-height:0" data-act="pdname" data-n="' + n + '"><b>' + (PD.name === n ? '● ' : '') + n + '</b></button>'; }).join('')); }
  // планшет 320x320 показывает зону: лёд от y 150 до y 430
  function pdSave() { if (!PD || PD.pts.length < 2) { var b = document.getElementById('pdnames'); if (b) b.insertAdjacentHTML('beforeend', hx('<p class="note">Сначала проведи линию.</p>')); return; } S.pd = PD.pts.map(function (p) { return [p[0] - 20, Math.round(150 + p[1] * 0.875) - 20]; }); S.pdName = PD.name; save(); if (PDPZ) { PDPZ = false; if (G) G.pdNew = 1; log(M ? M.id : 0, 'pause_pd', { n: S.pd.length }); view = 'quit'; return quit(); } labScreen(); }

  // --- дуэль буллитов. Свой холст и свой цикл: матч в это время не идёт
  var DU = null, DRAF = 0, DABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', DZX = [112, 136, 160, 184, 208];
  function codeMake(z, goals) { var v = 0, i; for (i = 0; i < 5; i++) v = v * 8 + z[i]; v = v * 8 + goals; var ck = (Math.imul(v + 7919, 2654435761) >>> 0) % 4096, n = v * 4096 + ck, s = ''; for (i = 0; i < 6; i++) { s = DABC[n % 32] + s; n = Math.floor(n / 32); } return s; }
  function codeRead(s) { s = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (s.length !== 6) return null; var n = 0, i; for (i = 0; i < 6; i++) { var k = DABC.indexOf(s[i]); if (k < 0) return null; n = n * 32 + k; } var ck = n % 4096, v = Math.floor(n / 4096); if ((Math.imul(v + 7919, 2654435761) >>> 0) % 4096 !== ck) return null; var goals = v % 8, z = []; v = Math.floor(v / 8); for (i = 0; i < 5; i++) { z.unshift(v % 8); v = Math.floor(v / 8); } if (goals > 5 || z.some(function (q) { return q > 4; })) return null; return { z: z, goals: goals, code: s }; }
  function friendScreen(msg) {
    view = 'friend'; cancelAnimationFrame(DRAF); DU = null; cancelAnimationFrame(ARAF); AIR = null;
    screen('С ДРУГОМ', '<span class="tag">БЕЗ ЧАТА, БЕЗ РЕГИСТРАЦИИ</span><h1 class="h1">ИГРАТЬ С ДРУГОМ</h1>' +
      '<button class="opt" type="button" data-act="air" data-m="pvp"><b>АЭРОХОККЕЙ ВО ДВОРЕ НА ОДНОМ ТЕЛЕФОНЕ ▶</b><span>Телефон лежит между вами. Оба играют сразу, каждый своим вратарём. До пяти голов.</span></button>' +
      '<button class="opt" type="button" data-act="nethub"><b>АЭРОХОККЕЙ ПО СЕТИ НА ДВУХ ТЕЛЕФОНАХ ▶</b><span>Друг далеко: один создаёт игру, второй вводит код из четырёх цифр.</span></button>' +
      '<button class="opt" type="button" data-act="air" data-m="ai"><b>АЭРОХОККЕЙ ПРОТИВ ШТАНГИ ▶</b><span>Друга рядом нет: играешь с компьютером.</span></button>' +
      '<button class="opt" type="button" data-act="duel" data-m="make"><b>СОЗДАТЬ ВЫЗОВ ПО КОДУ ▶</b><span>Пять буллитов. Игра выдаст код из шести знаков: скажи его другу.</span></button>' +
      (S.myCode ? '<p class="note">Твой последний код: <b>' + S.myCode + '</b></p>' : '') +
      '<section class="panel"><p class="lead">КОД ДРУГА</p><p class="note">Подходит любой код: буллиты или вызов на матч.</p><input id="dcode" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Код друга, шесть знаков" style="width:100%;font:16px monospace;letter-spacing:6px;padding:10px;text-transform:uppercase;background:#181425;color:#fee761;border:2px solid #3a4466;text-align:center"><button class="opt" type="button" data-act="dcodego"><b>ПРИНЯТЬ ВЫЗОВ ▶</b></button>' + (msg ? '<p class="note">' + msg + '</p>' : '') + '</section>',
      '<button class="btn" type="button" data-act="home">В РАЗДЕВАЛКУ</button>');
  }
  function duelStart(mode, ch) {
    view = 'duel'; DU = { mode: mode, ch: ch || null, n: 0, tot: mode === 'pvp' ? 10 : mode === 'play' ? 10 : 5, sc: [0, 0], ph: 'ready', t: 1.3, mk: 160, dir: 1, hold: 0, down: false, gx: 160, gt: 160, gd: 1, puck: null, nz: 0, nzLeft: 2, z: [], msg: '', last: 0 };
    screen('БУЛЛИТЫ', '<canvas id="duel" width="640" height="880" style="display:block;margin:0 auto;width:100%;max-width:calc((100vh - 176px) * 0.727);min-width:220px;height:auto;touch-action:none;background:#dfe9f5"></canvas>', '<button class="opt" type="button" data-act="friend"><b>ВЫЙТИ</b></button>');
    var c = document.getElementById('duel'); function pos(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 320, (e.clientY - r.top) / r.height * 440]; }
    c.addEventListener('pointerdown', function (e) { e.preventDefault(); var q = pos(e), d = DU; if (!d) return; try { c.setPointerCapture(e.pointerId); } catch (x) {}
      if (d.ph === 'swap' || d.ph === 'end') { if (d.t <= 0) { if (d.ph === 'swap') { d.ph = 'ready'; d.t = 1.3; } else duelDone(); } return; }
      if (duelKeeper(d) === 'human' && !duelShooterHuman(d)) { d.gid = e.pointerId; d.gt = q[0]; return; }
      if (duelKeeper(d) === 'human' && q[1] < 220) { if (q[0] < 70 && q[1] < 40) { if (d.ph === 'aim' && d.nzLeft > 0) { d.nzLeft--; d.nz = 0.7; } } else { d.gid = e.pointerId; d.gt = q[0]; } return; }
      if (duelShooterHuman(d) && d.ph === 'aim') { d.down = true; d.sid = e.pointerId; } });
    c.addEventListener('pointermove', function (e) { var d = DU; if (d && d.gid === e.pointerId) d.gt = pos(e)[0]; });
    function up(e) { var d = DU; if (!d) return; if (d.gid === e.pointerId) d.gid = null; else if (d.down && d.sid === e.pointerId) { d.down = false; if (d.ph === 'aim') duelShoot(d, d.mk); } }
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    DU.last = performance.now(); cancelAnimationFrame(DRAF); DRAF = requestAnimationFrame(duelLoop);
  }
  // кто бросает: pvp 0-4 красный, 5-9 синий; play: 0-4 бросает запись автора, 5-9 ты; make: всегда ты
  function duelShooterHuman(d) { return d.mode !== 'play' || d.n >= 5; }
  function duelKeeper(d) { return d.mode === 'pvp' || (d.mode === 'play' && d.n < 5) ? 'human' : 'ai'; }
  function duelSide(d) { return d.n < 5 ? 0 : 1; }
  function duelShoot(d, x) { d.ph = 'fly'; d.t = 0.36; d.sx = x; d.z.push(Math.max(0, Math.min(4, Math.round((x - 112) / 24)))); SX.dShot(); }
  function duelLoop(now) {
    var d = DU; if (!d || view !== 'duel' || !document.getElementById('duel')) return; var dt = Math.min(0.05, (now - d.last) / 1000); d.last = now; d.t -= dt;
    var solo = duelKeeper(d) === 'ai';
    if (d.ph === 'ready' && d.t <= 0) { d.ph = 'aim'; d.t = 7; d.hold = 0; d.mk = 112 + Math.random() * 96; d.nzLeft = 2; d.nz = 0; if (!duelShooterHuman(d)) { d.ai = 1.4 + Math.random() * 1.6; d.aim = DZX[d.ch.z[d.n]] + (Math.random() * 12 - 6); } }
    if (d.ph === 'aim') {
      if (duelShooterHuman(d)) { d.hold = d.down ? Math.min(1, d.hold + dt / 1.4) : Math.max(0, d.hold - dt * 2); if (d.nz > 0) { d.nz -= dt; d.hold = Math.max(0, d.hold - dt * 0.9); }
        d.mk += d.dir * (250 - 190 * d.hold) * dt + (d.nz > 0 ? (Math.random() - 0.5) * 30 * (1 - 0.6 * d.hold) : 0); if (d.mk > 212) { d.mk = 212; d.dir = -1; } if (d.mk < 108) { d.mk = 108; d.dir = 1; } if (d.t <= 0) duelShoot(d, d.mk); }
      else { d.mk += (d.aim - d.mk) * Math.min(1, dt * (d.ai < 0.6 ? 7 : 1.2)) + Math.sin(now / 130) * 0.8; d.ai -= dt; if (d.ai <= 0) duelShoot(d, d.mk); }
      if (solo) { var cen = d.mode === 'play' ? d.ch.z.reduce(function (a, b) { return a + DZX[b]; }, 0) / 5 : 160, amp = d.mode === 'play' ? 34 : 50; d.gx += d.gd * 78 * dt; if (d.gx > cen + amp) d.gd = -1; if (d.gx < cen - amp) d.gd = 1; }
    }
    if (!solo && d.ph !== 'swap' && d.ph !== 'end') { var dx = Math.max(112, Math.min(208, d.gt)) - d.gx; d.gx += Math.max(-170 * dt, Math.min(170 * dt, dx)); }
    if (d.ph === 'fly' && d.t <= 0) { var goal = Math.abs(d.gx - d.sx) > 19; d.res = goal; if (goal) { d.sc[duelSide(d)]++; SX.dGoal(); } else SX.dSave(); d.ph = 'res'; d.t = 1.2; buzz(goal ? 30 : 15); }
    if (d.ph === 'res' && d.t <= 0) { d.n++; if (d.n >= d.tot) { d.ph = 'end'; d.t = 0.8; } else if (d.n === 5 && d.tot === 10) { d.ph = 'swap'; d.t = 0.8; if (d.mode === 'play') d.z = []; } else { d.ph = 'ready'; d.t = 1.1; } }
    duelPaint(d); DRAF = requestAnimationFrame(duelLoop);
  }
  function duelPaint(d) {
    var c = document.getElementById('duel'), x = c.getContext('2d'), side = duelSide(d), col = ['#e43b44', '#3b55b8'], pvp = d.mode === 'pvp', i;
    function tx(t, px, py, cl, flip) { x.fillStyle = cl; if (flip) { x.save(); x.translate(px, py); x.rotate(Math.PI); x.fillText(tr(t), 0, -8); x.restore(); } else x.fillText(tr(t), px, py); }
    x.setTransform(2, 0, 0, 2, 0, 0); x.fillStyle = '#dfe9f5'; x.fillRect(0, 0, 320, 440); x.fillStyle = '#e43b44'; x.fillRect(0, 60, 320, 2); x.strokeStyle = '#e43b44'; x.lineWidth = 1; x.beginPath(); x.arc(160, 250, 44, 0, 6.3); x.stroke();
    x.fillStyle = '#9e2835'; x.fillRect(96, 36, 128, 3); x.fillRect(96, 36, 3, 26); x.fillRect(221, 36, 3, 26); x.fillStyle = 'rgba(58,68,102,.18)'; x.fillRect(99, 39, 122, 21);
    x.font = '8px "Press Start 2P", monospace'; x.textAlign = 'center'; x.textBaseline = 'top';
    var kc = pvp ? col[1 - side] : d.mode === 'play' && d.n < 5 ? col[1] : '#3a4466', gxr = Math.round(d.gx), gi = img('duel_goalie.png'), si = img('duel_shooter.png');
    function B(cl, rx, ry, w, h) { x.fillStyle = cl; x.fillRect(rx, ry, w, h); }
    if (gi) x.drawImage(gi, gxr - 21, 34); else { var gy = 38;
      B('#181425', gxr - 18, gy + 6, 36, 22); B(kc, gxr - 16, gy + 8, 32, 12); B('#f4f4f4', gxr - 16, gy + 16, 32, 2);
      B('#181425', gxr - 20, gy + 18, 13, 12); B('#f4f4f4', gxr - 19, gy + 19, 11, 10); B(kc, gxr - 19, gy + 22, 11, 2); B('#181425', gxr + 7, gy + 18, 13, 12); B('#f4f4f4', gxr + 8, gy + 19, 11, 10); B(kc, gxr + 8, gy + 22, 11, 2);
      B('#181425', gxr - 24, gy + 8, 8, 10); B('#c0cbdc', gxr - 23, gy + 9, 6, 8); B('#181425', gxr + 16, gy + 6, 9, 9); B('#b86f50', gxr + 17, gy + 7, 7, 7);
      B('#181425', gxr - 7, gy - 2, 14, 11); B('#f4f4f4', gxr - 6, gy - 1, 12, 9); B(kc, gxr - 6, gy + 1, 12, 2); B('#181425', gxr - 4, gy + 4, 8, 3); B('#8b9bb4', gxr - 3, gy + 5, 2, 1); B('#8b9bb4', gxr + 1, gy + 5, 2, 1);
      B('#b86f50', gxr - 26, gy + 16, 2, 14); B('#b86f50', gxr - 30, gy + 28, 6, 3); }
    var sc = pvp ? col[side] : duelShooterHuman(d) ? col[d.mode === 'play' ? 1 : 0] : col[0], lean = d.ph === 'fly' ? -3 : Math.round(d.hold * 2);
    if (si) x.drawImage(si, 142, 330); else { var sy = 338 + lean;
      B('#181425', 150, sy + 22, 8, 12); B('#262b44', 151, sy + 23, 6, 9); B('#181425', 162, sy + 22, 8, 12); B('#262b44', 163, sy + 23, 6, 9); B('#c0cbdc', 149, sy + 33, 10, 2); B('#c0cbdc', 161, sy + 33, 10, 2);
      B('#181425', 147, sy + 7, 26, 17); B(sc, 148, sy + 8, 24, 15); B('#f4f4f4', 148, sy + 19, 24, 2); B('#f4f4f4', 156, sy + 10, 3, 7); B('#f4f4f4', 161, sy + 10, 3, 7);
      B('#181425', 153, sy - 3, 14, 11); B('#f4f4f4', 154, sy - 2, 12, 9); B(sc, 154, sy + 1, 12, 2);
      B('#181425', 171, sy + 9, 7, 7); B(sc, 172, sy + 10, 5, 5); B('#b86f50', 176, sy - 6, 2, 18); B('#b86f50', 166, sy - 9, 12, 3); B('#181425', 166, sy - 10, 12, 1); }
    if (d.ph === 'aim' || d.ph === 'ready') { x.fillStyle = '#181425'; x.fillRect(167, 324 + Math.round(d.hold * 2), 5, 4); }
    if (d.ph === 'aim') { var jx = Math.round(d.mk); x.fillStyle = d.hold >= 1 ? '#63c74d' : '#feae34'; x.fillRect(jx - 2, 22, 5, 10); x.fillRect(jx - 6, 30, 13, 3); x.fillStyle = '#262b44'; x.fillRect(100, 384, 120, 6); x.fillStyle = d.hold >= 1 ? '#63c74d' : '#2ce8f5'; x.fillRect(100, 384, Math.round(120 * d.hold), 6); }
    if (d.ph === 'fly') { var k = 1 - Math.max(0, d.t) / 0.36; x.fillStyle = '#181425'; x.fillRect(Math.round(169 + (d.sx - 169) * k) - 2, Math.round(324 - 268 * k), 5, 5); }
    if (d.ph === 'res') { x.font = '16px "Press Start 2P", monospace'; tx(d.res ? 'ГОЛ' : 'СЕЙВ', 160, 190, d.res ? '#3e8948' : '#9e2835'); x.font = '8px "Press Start 2P", monospace'; }
    x.fillStyle = 'rgba(24,20,37,.86)'; x.fillRect(0, 404, 320, 36);
    var who = pvp ? (side ? 'БРОСАЕТ СИНИЙ' : 'БРОСАЕТ КРАСНЫЙ') : d.mode === 'play' && d.n < 5 ? 'ТЫ ВРАТАРЬ: ВЕДИ ЕГО ПАЛЬЦЕМ' : 'ДЕРЖИ ПАЛЕЦ: ФОКУС. ОТПУСТИ: БРОСОК';
    tx(who, 160, 410, '#fee761'); tx((pvp ? 'КРАСНЫЙ ' + d.sc[0] + ' : ' + d.sc[1] + ' СИНИЙ' : d.mode === 'play' ? 'ОН ЗАБИЛ ' + d.sc[0] + ' · ТЫ ЗАБИЛ ' + d.sc[1] : 'ЗАБИТО ' + d.sc[0]) + ' · БРОСОК ' + Math.min(d.tot, d.n + 1) + '/' + d.tot, 160, 424, '#c0cbdc');
    if (pvp && d.ph !== 'swap' && d.ph !== 'end') { tx('ВРАТАРЬ: ВЕДИ ПАЛЬЦЕМ', 190, 6, '#5a6988', true); x.fillStyle = d.nzLeft > 0 && d.ph === 'aim' ? '#9e2835' : '#8b9bb4'; x.fillRect(4, 4, 62, 30); tx('ШУМ ' + d.nzLeft, 35, 15, '#ffffff', true); if (d.nz > 0) { x.fillStyle = 'rgba(228,59,68,.14)'; x.fillRect(0, 220, 320, 184); } }
    if (d.ph === 'swap' || d.ph === 'end') { x.fillStyle = 'rgba(24,20,37,.92)'; x.fillRect(0, 130, 320, 170); var L = d.ph === 'swap' ? (pvp ? ['СМЕНА', 'ПОВЕРНИТЕ ТЕЛЕФОН', 'ТЕПЕРЬ БРОСАЕТ СИНИЙ', 'КРАСНЫЙ В ВОРОТАХ'] : ['ТЕПЕРЬ БРОСАЕШЬ ТЫ', 'ЕГО ВРАТАРЬ ЖДЁТ ТАМ,', 'КУДА БРОСАЛ ОН САМ', '']) : ['СЕРИЯ ОКОНЧЕНА', '', '', '']; x.font = '16px "Press Start 2P", monospace'; tx(L[0], 160, 150, '#fee761'); x.font = '8px "Press Start 2P", monospace'; for (i = 1; i < 4; i++) tx(L[i], 160, 178 + i * 16, '#ffffff'); if (d.t <= 0) tx('КОСНИСЬ ЭКРАНА', 160, 268, '#2ce8f5'); }
  }
  function duelDone() {
    var d = DU, h, ft = '<button class="btn" type="button" data-act="friend">ЕЩЁ РАЗ</button><button class="opt" type="button" data-act="home"><b>В РАЗДЕВАЛКУ</b></button>'; cancelAnimationFrame(DRAF); DU = null; view = 'duelres';
    if (d.mode === 'pvp') h = '<span class="tag">ДУЭЛЬ БУЛЛИТОВ</span><div class="final">' + d.sc[0] + ' : ' + d.sc[1] + '<small>КРАСНЫЙ · СИНИЙ</small></div><p class="lead">' + (d.sc[0] === d.sc[1] ? 'Ничья. Вратари сегодня сильнее.' : 'Победил ' + (d.sc[0] > d.sc[1] ? 'красный' : 'синий') + '.') + '</p><p class="note">Шум мешает, только если бросающий не держит фокус. Кто держал палец ровно, тот и забил.</p>';
    else { var code = codeMake(d.z.slice(-5), Math.min(5, d.mode === 'play' ? d.sc[1] : d.sc[0])); S.myCode = code; save();
      h = d.mode === 'make' ? '<span class="tag">ВЫЗОВ СОЗДАН</span><div class="final">' + code + '<small>ТВОЙ КОД · ЗАБИТО ' + d.sc[0] + ' ИЗ 5</small></div><p class="lead">Скажи этот код другу. Он попробует отбить твои пять бросков, а потом перебросать тебя.</p><p class="note">В коде только твои пять бросков. Ни имени, ни других данных в нём нет.</p>'
        : '<span class="tag">ВЫЗОВ ' + d.ch.code + '</span><div class="final">' + d.sc[1] + ' : ' + d.sc[0] + '<small>ТЫ · АВТОР КОДА</small></div><p class="lead">' + (d.sc[1] > d.sc[0] ? 'Ты перебросал автора кода.' : d.sc[1] < d.sc[0] ? 'Автор кода сильнее. Пока.' : 'Ничья.') + ' Ты отбил ' + (5 - d.sc[0]) + ' из 5 его бросков. Своему вратарю он забил ' + d.ch.goals + ' из 5.</p><div class="final">' + code + '<small>ТВОЙ ОТВЕТНЫЙ КОД</small></div><p class="note">Скажи его другу: пусть попробует отбить твои.</p>'; }
    screen('БУЛЛИТЫ', h, ft);
  }
  // T5, V125: экрана «ФИНТ · тренировка» больше нет. Он повторял ролик из планшета и молча менял выбранный финт
  function fx4Act(a, el) {
    if (a === 'dkshow') { LABK = el.getAttribute('data-k'); labScreen(); return true; } /* T5: отдельной тренировки финта нет, финт смотрят и выбирают в планшете */
    if (a === 'friend') { friendScreen(); return true; }
    if (a === 'duel') { duelStart(el.getAttribute('data-m')); return true; }
    if (a === 'dcodego') { var inp = document.getElementById('dcode'), ch = codeRead(inp ? inp.value : ''); if (!ch) friendScreen('Такого кода нет. Проверь шесть знаков: в коде не бывает букв I и O и цифр 0 и 1.'); else duelStart('play', ch); return true; }
    if (a === 'lab') { if (PDPZ) { PDPZ = false; view = 'quit'; quit(); return true; } labScreen(); return true; }
    if (a === 'pzpd') { PDPZ = true; pdScreen(); return true; }
    if (a === 'dekeset' || a === 'dekeprev') { var st1 = document.getElementById('stage'); LABY = st1 ? st1.scrollTop : 0; LABK = el.getAttribute('data-k'); if (a === 'dekeset') { S.deke = LABK; S.dekeName = null; save(); } labScreen(); return true; }
    if (a === 'dekename') { S.dekeName = el.getAttribute('data-n'); save(); labScreen(); return true; }
    if (a === 'pdraw') { pdScreen(); return true; }
    if (a === 'pdel') { S.pd = null; save(); labScreen(); return true; }
    if (a === 'pdclr') { if (PD) { PD.pts = []; pdPaint(); } return true; }
    if (a === 'pdname') { if (PD) { PD.name = el.getAttribute('data-n'); pdNames(); } return true; }
    if (a === 'pdsave') { pdSave(); return true; }
    return false;
  }
