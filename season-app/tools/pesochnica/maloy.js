/* Малой v5.2 и v5.4 в песочнице (31 декабря 2026, v5.4 добавлен 2 января 2027).
   На каждую версию свой счёт: MALOY(данные версии). cell: ячейка основной ленты и опора в ней; pre: приставка имён листов.
   Только счёт, без рисования: маршрут или живое управление, ритм, переходы, шайба, следы коньков.
   Время идёт тактами по 1/32 игровой секунды, поэтому результат не зависит от частоты кадров экрана.
   Данные: art/maloy-katanie-v52 и v54 (order.json и blade_contacts_v1.json), правила из START.md и reference/README.md пакета. */
var MALOY = function (D) {
  'use strict';
  var CE = D.cell || [64, 64, 32, 60], PRE = D.pre || 'm', UNDER = D.order.puck_layer === 'under_sprite', LMAX = 0;
  var HZ = D.order.hz, N8 = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'], PI = Math.PI;
  // такт цикла (0..31): номер фазы (1..16)
  var PH = []; D.order.phase_ticks.forEach(function (n, i) { while (n--) PH.push(i + 1); });
  /* кольцо поз: восемь основных сторон по часовой стрелке, между соседями все строки перехода по порядку. Поворот это шаг по кольцу: соседние позы всегда рядом,
     прервать переход или повернуть назад можно в любой строке, и чужого кадра не будет */
  var RING = [], NODE = {}; N8.forEach(function (a, i) { var b = N8[(i + 1) % 8], fw = D.order.turns[a + '-' + b], key = fw ? a + '-' + b : b + '-' + a, L = D.order.turns[key], n = L.length; NODE[a] = RING.length; RING.push({ node: a });
    for (var j = 0; j < n; j++) { var st = fw ? j : n - 1 - j; RING.push({ pair: key, step: st + 1, rows: n, back: !fw, body: L[st].body, puck: L[st].puck_topleft, from: a, to: b }); } });
  var RN = RING.length; Object.keys(D.order.turns).forEach(function (k) { LMAX = Math.max(LMAX, (D.order.turns[k].length - 1) / 2); });
  function between(a, b) { var i = N8.indexOf(a), j = N8.indexOf(b), d = (j - i + 8) % 8; return Math.min(d, 8 - d); }
  function lead(a, b) { var L = D.order.turns[a + '-' + b] || D.order.turns[b + '-' + a]; return L ? (L.length - 1) / 2 : 4; }   // v5.2: 9, 5 и 4 такта, v5.4: от 7 до 10; середина перехода приходится на смену курса
  function sector(h) { return N8[(((Math.round(h / (PI / 4)) + 2) % 8) + 8) % 8]; }   // h: угол на экране, 0 вправо, растёт по часовой стрелке
  function wrap(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }

  /* маршруты: отрезки и дуги, скорость в точках льда за такт */
  function track(x, y, h, v, segs) { var L = [], len = 0; segs.forEach(function (s) { var q = { x: x, y: y, h: h, s: s, d0: len }; if (s[0] === 'line') { q.n = s[1]; x += Math.cos(h) * s[1]; y += Math.sin(h) * s[1]; } else if (s[0] === 'turn') { h += s[1]; q.h = h; q.n = 0; } else { var r = s[1], a = s[2]; q.n = r * Math.abs(a); q.w = a > 0 ? 1 : -1; q.cx = x - Math.sin(h) * r * q.w; q.cy = y + Math.cos(h) * r * q.w; h += a; x = q.cx + Math.sin(h) * r * q.w; y = q.cy - Math.cos(h) * r * q.w; } len += q.n; if (q.n) L.push(q); });
    return { len: len, v: v, at: function (n) { var d = ((n * v) % len + len) % len, q = L[0], i; for (i = 0; i < L.length; i++) if (d >= L[i].d0) q = L[i]; d -= q.d0; if (q.s[0] === 'line') return [q.x + Math.cos(q.h) * d, q.y + Math.sin(q.h) * d, q.h]; var h2 = q.h + q.w * d / q.s[1]; return [q.cx + Math.sin(h2) * q.s[1] * q.w, q.cy - Math.cos(h2) * q.s[1] * q.w, h2]; } }; }
  var R = 108, CV = 2 * PI * R / 192, T4 = PI / 4;   // круг как в показе пакета: радиус 108, один оборот за 6 секунд
  var ROUTES = { cw: track(160, 330 - R, 0, CV, [['arc', R, 2 * PI]]), ccw: track(160, 330 + R, 0, CV, [['arc', R, -2 * PI]]), eight: track(160, 330, 0, CV, [['arc', 78, 2 * PI], ['arc', 78, -2 * PI]]),
    snap: track(241, 265, PI, 2.5, [['line', 60], ['turn', -T4], ['line', 60], ['turn', T4], ['line', 60], ['arc', 44, -PI], ['line', 60], ['turn', -T4], ['line', 60], ['turn', T4], ['line', 60], ['arc', 44, -PI]]) };

  var M = { mode: 'cw', tick: 0, frac: 0, spd: 1, pause: false, trans: true, puck: true, trace: true, old: true, scale: 1, inp: null, u: NODE.E, tgt: 'E', dirn: 1, mul: 1, turnT: 0, p: [160, 330 - R], pp: [160, 330 - R], v: [0, 0], cyc: 0, h: 0, oldD: 'e', oldH: 0, marks: [], foot: { L: null, R: null }, still: false, log: null };
  function route(n) { var q = ROUTES[M.mode].at(n), a = M.mode === 'snap' ? M.yaw || 0 : 0; if (!a) return q; var dx = q[0] - 160, dy = q[1] - 330, c = Math.cos(a), s = Math.sin(a); return [160 + dx * c - dy * s, 330 + dx * s + dy * c, q[2] + a]; }
  function autoDir(n) { return sector(wrap(route(n + 0.01)[2] - (M.yaw || 0))); }
  function autoWant(n) { var A = autoDir(n), L, B; for (L = 1; L <= LMAX; L++) { B = autoDir(n + L); if (B !== A) return lead(A, B) >= L ? B : A; } return A; }
  function aim(w) { if (w === M.tgt) return; M.tgt = w; var t = NODE[w], f = (t - M.u + RN) % RN, b = RN - f, s = RING[M.u], near = s.node ? between(s.node, w) <= 1 : s.from === w || s.to === w; M.dirn = f === b ? M.dirn : f < b ? 1 : -1; if (near && !s.node) M.dirn = s.to === w ? 1 : -1;
    M.mul = near ? 1 : Math.max(1, Math.ceil(Math.min(f, b) / 14)); }   // соседняя сторона: строка за такт, как велит пакет; дальний разворот вживую листается быстрее, до 4 строк за такт (в v5.4 строк больше, до 6), чтобы не отставать от пальца
  function turn() { var t = NODE[M.tgt], i; if (!M.trans) { M.u = t; return; } for (i = 0; i < M.mul && M.u !== t; i++) M.u = (M.u + M.dirn + RN) % RN; }
  function setMode(m) { M.mode = m; M.tick = 0; M.frac = 0; M.cyc = 0; M.marks = []; M.foot = { L: null, R: null }; M.v = [0, 0]; M.still = false; if (m !== 'free') { var q = route(0); M.p = q.slice(0, 2); M.pp = M.p.slice(); M.tgt = autoDir(-1); M.u = NODE[M.tgt]; M.oldD = M.tgt.toLowerCase(); M.oldH = null; } else M.pp = M.p.slice(); }
  function clampP(p) { p[0] = Math.max(24 + (M.pad || 0), Math.min(296 - (M.pad || 0), p[0])); p[1] = Math.max(125, Math.min(770, p[1])); }
  /* один такт */
  function step1() { M.pp = M.p.slice(); M.tick++; var h = null, k, yaw = M.yaw || 0;
    if (M.mode === 'free') { var I = M.inp, dt = 1 / HZ, V = CV * HZ; if (I) { var a = I[0] + yaw, sp = V * (0.45 + 0.55 * I[1]); k = 1 - Math.exp(-dt / 0.14); M.v[0] += (Math.cos(a) * sp - M.v[0]) * k; M.v[1] += (Math.sin(a) * sp - M.v[1]) * k; h = I[0]; } else { k = Math.exp(-dt / 0.45); M.v[0] *= k; M.v[1] *= k; }
      M.p = [M.p[0] + M.v[0] * dt, M.p[1] + M.v[1] * dt]; var q0 = M.p.slice(); clampP(M.p); if (q0[0] !== M.p[0]) M.v[0] = 0; if (q0[1] !== M.p[1]) M.v[1] = 0; M.still = !I && Math.hypot(M.v[0], M.v[1]) < 16;
      if (h != null) { var c = (N8.indexOf(M.tgt) - 2) * T4; if (Math.abs(wrap(h - c)) > PI / 8 + 0.09) aim(sector(h)); } }
    else { var q = route(M.tick); M.p = [q[0], q[1]]; h = wrap(q[2] - yaw); M.still = false; aim(M.trans ? autoWant(M.tick) : autoDir(M.tick)); }
    if (!M.still) M.cyc = (M.cyc + 1) % PH.length; turn();
    // старый Малой: сторона по правилу игры (смена, когда угол ушёл от середины больше чем на 30 градусов), без переходов
    if (h != null) { var oc = M.oldH == null ? 9 : Math.abs(wrap(h - M.oldH)); if (oc > PI / 6) { M.oldD = sector(h).toLowerCase(); M.oldH = (N8.indexOf(sector(h)) - 2) * T4; } }
    feet(); if (M.log) M.log.push(state()); }
  function state() { var r = RING[M.u], ph = PH[M.cyc]; return { tick: M.tick, dir: r.node || (M.tgt), body: r.node || r.body, phase: ph, pair: r.pair || '-', step: r.step || 0, rows: r.rows || 0, back: r.pair ? (M.dirn > 0) === r.back : false, x: M.p[0], y: M.p[1] }; }
  /* следы: выбор записи по стороне ног и фазе, в переходе ноги берутся из body той же строки. След рвётся при отрыве, при смене стороны ног и при скачке точки; левая и правая нога никогда не соединяются */
  function feet() { var r = RING[M.u], ph = PH[M.cyc], b = r.node || r.body, F = D.feet[b][ph - 1], q = { x: M.p[0], y: M.p[1], s: M.scale }; ['L', 'R'].forEach(function (k, i) { var f = F[i], was = M.foot[k]; if (!f || M.still) { M.foot[k] = null; return; } var pt = M.spot(q, f[0] + 0.5 - CE[2], f[1] + 0.5 - CE[3]), pos = { p: pt, b: b, o: f };
      if (M.trace && was && was.b === b && Math.hypot(was.p[0] - pt[0], was.p[1] - pt[1]) < 11 * M.scale) M.marks.push({ a: was.p, b: pt, t: M.tick, pre: f[2], ft: k }); M.foot[k] = pos; });
    while (M.marks.length && M.tick - M.marks[0].t > 7 * HZ) M.marks.shift(); while (M.marks.length > 700) M.marks.shift(); }
  M.spot = function (q, dx, dy) { return [q.x + dx * q.s, q.y + dy * q.s]; };
  function advance(dt) { if (M.pause) return 0; M.frac += dt * M.spd * HZ; var n = 0; while (M.frac >= 1 - 1e-9 && n < 64) { M.frac = Math.max(0, M.frac - 1); step1(); n++; } return n; }
  function stepOne() { M.pause = true; M.frac = 0; step1(); M.pp = M.p.slice(); }
  /* что рисовать: место между тактами сглажено, поза меняется строго по тактам */
  function draw(side) { var k = M.pause && !M.frac ? 1 : M.frac, x = M.pp[0] + (M.p[0] - M.pp[0]) * k, y = M.pp[1] + (M.p[1] - M.pp[1]) * k, r = RING[M.u], ph = PH[M.cyc], out = { x: x, y: y, ph: ph, under: UNDER };
    if (r.node) { out.sheet = PRE + 'b_' + r.node.toLowerCase(); out.c = [(ph - 1) * CE[0], 0, CE[0], CE[1], CE[2], CE[3]]; var b = D.order.base[r.node][ph - 1]; out.puck = [b[0] - CE[2], b[1] - CE[3]]; }
    else { out.sheet = PRE + 't_' + r.pair; out.c = [(ph - 1) * 88, (r.step - 1) * 84, 88, 84, 44, 68]; out.puck = [r.puck[ph - 1][0] - 44, r.puck[ph - 1][1] - 68]; }
    out.old = { sheet: 'ice_hero_skate_' + M.oldD, k: M.still ? 0 : Math.floor((M.tick + M.frac) / HZ * 1000 / 70) % 16, ax: D.oldAx[M.oldD] }; return out; }
  return { M: M, advance: advance, stepOne: stepOne, step1: step1, setMode: setMode, state: state, draw: draw, route: route, RING: RING, NODE: NODE, PH: PH, N8: N8, sector: sector, aim: aim, turn: turn, HZ: HZ };
};
if (typeof module !== 'undefined') module.exports = MALOY;
