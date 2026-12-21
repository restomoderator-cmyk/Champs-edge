/* ---------- Вторая проба: матч 3 на 3 с вратарями на площадке поменьше (22.12.2026). Отдельный модуль: игру и пробу 5 на 5 не трогает ----------
   Сделана из пробы 5 на 5 (5na5-next.js). Описание и замеры: docs/match-3na3-proba2-22dec.md. С дворовым «3 на 3» (3na3-next.js) не связана.
   Лёд 320 на 880, наши (команда 0) атакуют вверх. В тройке: 0 защитник (Штанга), 1 центр (Малой), 2 нападающий. Каждый держит своего: защитник их нападающего, Малой их центра, нападающий их защитника.
   Вход: run3x3m(opts) -> { stop(), m }. Для замеров: M3.sim(n, style, opts). */
(function (root) {
  'use strict';
  var W = 320, L = 880, XL = 10, XR = 310, YT = 4, YB = 876, GT = 78, GB = 802, CX = 160, CY = 440, BT = 360, BB = 520, NS = 3, NT = 4, NP = 8;
  var LEN = GB - GT, OBL = 282, OB = LEN - 282, RED = LEN / 2, GHW = 50, GKC = 26, CORN = 44;
  function tune(o) { if (o.SHX != null) SHX = o.SHX; if (o.GKV != null) GKV = o.GKV; if (o.GKC != null) GKC = o.GKC; if (o.SHS != null) SHS = o.SHS; if (o.PSM != null) PSM = o.PSM; if (o.GKR != null) GKR = o.GKR; if (o.FARSH != null) FARSH = o.FARSH; if (o.EVA != null) EVA = o.EVA; if (o.SETN != null) SETN = o.SETN; if (o.EVC != null) EVC = o.EVC; if (o.RSP != null) RSP = o.RSP; if (o.REV != null) REV = o.REV; if (o.RC1 != null) RC1 = o.RC1; if (o.RQ1 != null) RQ1 = o.RQ1; if (o.RCV != null) RCV = o.RCV; if (o.MQ != null) MQ = o.MQ; if (o.RSN != null) RSN = o.RSN; if (o.RQ2 != null) RQ2 = o.RQ2; if (o.RS2 != null) RS2 = o.RS2; if (o.RC2 != null) RC2 = o.RC2; if (o.RCP != null) RCP = o.RCP; if (o.GKQ != null) GKQ = o.GKQ; if (o.HOB != null) HOB = o.HOB; }
  var SPEED = 178, ACC = 560, PASSV = 420, FLY = 620, BREATH = 0.9, HOT = 0.66, COOL = 0.33;
  var POKE = 34, POKEFAR = 27, PICK = 14, SHIFT = 20, SHIFTMAX = 60, BENCH = 6, BENCHK = 2.5, PER = 60, RET = 5;
  var SHX = 0.12, GKV = 260, SHS = 1.15, PSM = 46, GKR = 0.09, FARSH = 0.08, EVA = 0.8, SETN = 0.5, EVC = 0.5, RSP = 1.02, REV = 0.88, MQ = 0.1, RSN = 0.2, RCV = 1.06, RQ1 = 0.9, RQ2 = 0, RS2 = 1.6, RC1 = 0.6, RC2 = 2.6, RCP = 45, GKQ = 0.18, HOB = 30;
  var D8 = ['e', 'ne', 'n', 'nw', 'w', 'sw', 's', 'se'];
  // где шайба у крюка относительно коньков, по сторонам (среднее по кадрам катания, art/pixellab-match-8storon-19dec/assets/match8.json). Хват левый
  var HK = [[21, -4], [-21, -8], [-21, -5], [-20, -6], [-23, -3], [16, -3], [15, -4], [17, -4]];
  var ROLE = ['З', 'Ц', 'Н', 'ВР'];

  function rng(s) { s = (s >>> 0) || 1; return function () { s += 0x6D2B79F5; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hyp(x, y) { return Math.sqrt(x * x + y * y); }
  function dist(a, b) { return hyp(a.x - b.x, a.y - b.y); }
  function prog(t, y) { return t === 0 ? GB - y : y - GT; }          // сколько пройдено от своих ворот к чужим
  function yOf(t, p) { return t === 0 ? GB - p : GT + p; }
  function xOf(t, lx) { return t === 0 ? CX + lx : CX - lx; }          // lx: вбок от середины, минус это левый край команды
  function lat(t, x) { return t === 0 ? x - CX : CX - x; }
  function goalY(t) { return t === 0 ? GT : GB; }                      // ворота, в которые бьёт команда t
  function gauss(m) { return (m.rnd() + m.rnd() + m.rnd() + m.rnd() - 2) * 0.87; }

  /* ---------- матч ---------- */
  function mk(o) {
    o = o || {}; var m = { T: 0, per: 1, clock: PER, sc: [0, 0], ph: 'face', phT: 1.2, pl: [], rnd: o.rnd || rng(o.seed || (Date.now() & 0xffff) + 1),
      opt: { off: !!o.off, ice: !!o.ice, manner: o.manner === 'press' ? 'press' : 'wait' }, heat: 0.2, trust: 0.6, bench: 0, evq: [], view: !!o.view,
      bot: o.bot || '', inp: { jx: 0, jy: 0 }, hold: 0, aim: 0, err: null, errFail: -99, pr: [null, null], ch: [null, null], lastEv: 0, fo: null, foEarly: false, ded: '', dedN: 0, log: [],
      st: { shots: [0, 0], sog: [0, 0], hg: 0, ha: 0, pass: 0, passOk: 0, steal: 0, pokeMiss: 0, chk: 0, chkMiss: 0, give: 0, ret: 0, retFail: 0, cut: 0, benchGF: 0, benchGA: 0, off: 0, ice: 0, why: [], mine: 0, touch: 0, holdS: 0, stuck: 0, fow: 0, fo: 0 } };
    for (var t = 0; t < 2; t++) for (var r = 0; r < NT; r++) m.pl.push({ t: t, role: r, i: m.pl.length, x: CX, y: CY, vx: 0, vy: 0, wx: 0, wy: 0, d8: t === 0 ? 2 : 6, max: SPEED, gk: r === NS,
      commit: 0, dashT: 0, dashCd: 0, dekeT: 0, dekeCd: 0, tele: 0, act: '', actT: 0, nt: 0, setT: 0, holdT: 0, ev: EVA, ox: 0, oy: 0, call: 0, rt: 0, slow: 0, down: 0, mv: 0, ax: CX, ay: CY });
    m.allAI = o.bot === 'ai'; for (t = NT; t < NT + NS; t++) { m.pl[t].max = SPEED * RSP; m.pl[t].ev = REV; } m.pl[NT + 1].max = SPEED * RSP * RCV; m.pl[NT + 1].ev = 0.93; m.hero = m.pl[1]; m.hero.hero = true; m.hero.max = SPEED + 6; m.hero.shT = 0;
    m.puck = { x: CX, y: CY, vx: 0, vy: 0, own: null, mode: 'free', last: null, lastT: -1, to: null, noT: 0, y0: CY, rel: null, idle: 0, gkT: 0 };
    faceoff(m, CX, CY); return m;
  }
  function ev(m, k, a, b) { if (m.view) m.evq.push({ k: k, a: a, b: b, T: m.T }); m.lastEv = m.T; }
  function gkOf(t) { return t * NT + NS; }
  function markOf(m, p) { return m.pl[(1 - p.t) * NT + (2 - p.role)]; }       // кого держит игрок: защитник их нападающего, центр центра, нападающий защитника
  function heroOn(m) { return m.bench <= 0 && !m.allAI; }                     // Малой на льду (иначе на его месте запасной, ведёт игра)
  function human(m, p) { return p.hero && heroOn(m); }

  function faceoff(m, x, y, why) {
    var pk = m.puck, i, p; m.ph = 'face'; m.phT = why ? 1.5 : 1.2; m.foWhy = why || ''; m.fo = null; m.foEarly = false; m.foTap = false; m.foX = x; m.foY = y;
    pk.x = x; pk.y = y; pk.vx = pk.vy = 0; pk.own = null; pk.mode = 'free'; pk.to = null; pk.last = null; pk.lastT = -1; pk.rel = null; pk.idle = 0; m.err = m.err && m.err.t > 0 ? m.err : null; m.hold = 0;
    for (i = 0; i < NP; i++) { p = m.pl[i]; var own = p.t === 0 ? 1 : -1, sx = p.t === 0 ? 1 : -1;
      if (p.gk) { p.x = CX; p.y = p.t === 0 ? GB - 12 : GT + 12; }
      else if (p.role === 1) { p.x = x; p.y = y + own * 13; }
      else if (p.role === 2) { p.x = cl(x + sx * 66, XL + 20, XR - 20); p.y = y + own * 12; }
      else { p.x = cl(x - sx * 34, XL + 30, XR - 30); p.y = y + own * 105; }
      p.y = cl(p.y, GT + 18, GB - 18); p.vx = p.vy = p.wx = p.wy = 0; p.commit = p.dashT = p.dekeT = p.tele = p.actT = p.setT = p.down = 0; p.act = ''; p.d8 = p.t === 0 ? 2 : 6; p.call = 0; }
  }
  function spot(x, y) {   // ближайшая точка вбрасывания
    var S = [[CX, CY], [84, 300], [236, 300], [84, 580], [236, 580], [84, 386], [236, 386], [84, 494], [236, 494]], b = S[0], bd = 1e9, i; for (i = 0; i < S.length; i++) { var d = hyp(S[i][0] - x, S[i][1] - y); if (d < bd) { bd = d; b = S[i]; } } return b; }
  function whistle(m, txt, x, y) { m.ph = 'wh'; m.phT = 1.1; m.whTxt = txt; var s = spot(x, y); m.whX = s[0]; m.whY = s[1]; ev(m, 'wh', txt); }

  /* ---------- шайба ---------- */
  function take(m, p, how) {
    var pk = m.puck, was = pk.lastT, from = pk.last; pk.own = p; pk.mode = 'held'; pk.vx = pk.vy = 0; pk.idle = 0; p.holdT = 0; p.from = how === 'pass' ? from : null; p.rcvT = m.T; p.zoneT = 0;
    if (how === 'pass' && from && from.t === p.t && from !== p) { m.as = from; if (from.hero && heroOn(m)) { m.st.passOk++; m.trust = cl(m.trust + 0.015, 0.1, 1); } ev(m, 'rcv', p); }
    else if (from && from.t !== p.t) { m.as = null;
      if (how === 'pass' || how === 'cut') { ev(m, 'cut', p); if (human(m, p)) { m.st.cut++; m.trust = cl(m.trust + 0.03, 0.1, 1); } if (pk.rel === 'pass' && from.hero && heroOn(m)) giveaway(m, 'give'); } }
    else if (!from || from === p) m.as = null;
    if (p.hero && heroOn(m)) { m.st.touch++; if (m.err) m.err = null; }
    if (m.err && p.t === 0) { m.err = null; }
    pk.last = p; pk.lastT = p.t; pk.to = null; pk.rel = null; m.lastEv = m.T; if (was !== p.t) for (var i = 0; i < NP; i++) m.pl[i].setT = 0;
  }
  function giveaway(m, why) { m.st.give++; heat(m, 0.14); m.trust = cl(m.trust - 0.08, 0.1, 1); m.err = { t: RET, why: why, ok: 0 }; ev(m, 'err', why); }
  function heat(m, d) { m.heat = cl(m.heat + d, 0, 1); }
  function release(m, p, tx, ty, v, mode, to) {
    var pk = m.puck, dx = tx - pk.x, dy = ty - pk.y, d = hyp(dx, dy) || 1; pk.own = null; pk.mode = mode; pk.vx = dx / d * v; pk.vy = dy / d * v; pk.last = p; pk.lastT = p.t; pk.to = to || null; pk.noT = 0.25; pk.y0 = pk.y; pk.rel = mode; pk.idle = 0; pk.touched = false; m.lastEv = m.T;
    pk.pd = 1e9;
  }
  function lead(p, from, v) { var d = dist(p, from), t = d / v * 0.85; return [cl(p.x + p.vx * t, XL + 12, XR - 12), cl(p.y + p.vy * t, YT + 14, YB - 14)]; }
  function passTo(m, p, to, errA) {
    var q = lead(to, m.puck, PASSV), a = Math.atan2(q[1] - m.puck.y, q[0] - m.puck.x) + (errA || 0), d = hyp(q[0] - m.puck.x, q[1] - m.puck.y);
    p.act = 'pass'; p.actT = 0.36; release(m, p, m.puck.x + Math.cos(a) * d, m.puck.y + Math.sin(a) * d, PASSV, 'pass', to); ev(m, 'pass', p, to); if (p.hero && heroOn(m)) m.st.pass++;
  }
  // зазор на линии паса: насколько ближайший соперник не достаёт до шайбы, пока она летит (больше нуля: дойдёт)
  function lane(m, x0, y0, x1, y1, t, v) {
    var dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, len = Math.sqrt(l2), best = 999, i;
    for (i = 0; i < NP; i++) { var o = m.pl[i]; if (o.t === t || o.gk || o.commit > 0 || o.down > 0) continue; var s = cl(((o.x - x0) * dx + (o.y - y0) * dy) / l2, 0, 1), d = hyp(o.x - (x0 + dx * s), o.y - (y0 + dy * s)), c = d - 12 - 95 * (s * len / v) * 0.6; if (c < best) best = c; }
    return best; }
  function nearOpp(m, t, x, y, skip) { var b = 999, i; for (i = 0; i < NP; i++) { var o = m.pl[i]; if (o.t === t || o.gk || o.commit > 0 || o.down > 0 || o === skip) continue; var d = hyp(o.x - x, o.y - y); if (d < b) b = d; } return b; }
  // оценка броска с места (0..0.85): чем ближе, чем дальше вратарь от угла и чем чище линия, тем выше
  function xg(m, t, x, y) {
    var gy = goalY(t), dy = Math.abs(gy - y), g = m.pl[gkOf(1 - t)]; if (prog(t, y) > LEN - 6) return 0;
    var best = 0, k, s; for (k = -1; k <= 1; k += 2) { var tx = CX + k * (GHW - 9), d = hyp(tx - x, dy), af = Math.max(0.4, dy / d), tA = d / FLY, reach = GKC + Math.max(0, tA - GKR - 0.02) * GKV, open = Math.max(0, Math.abs(tx - g.x) * af - (reach - GKC)), sg = 5 + d * 0.065;
      s = (1 - cl(1 - (open - (GKC - 9)) / 26, 0.04, 1) * 0.9) * cl(1 - sg / 40, 0.25, 1) * (d > 260 ? 0.3 : 1); if (s > 0.02 && lane(m, x, y, tx, gy, t, FLY) < -4) s *= 0.35; if (s > best) best = s; }
    return best; }
  function shoot(m, p, tx, sg, one) {
    var pk = m.puck, gy = goalY(p.t), g = m.pl[gkOf(1 - p.t)], x = tx + gauss(m) * sg, scr = 0, i;
    for (i = 0; i < NP; i++) { var o = m.pl[i]; if (o.gk || o === p || o.t !== p.t) continue; if (Math.abs(o.y - gy) < 70 && Math.abs(o.x - CX) < 40 && Math.abs(o.y - gy) < Math.abs(pk.y - gy) - 10) scr = 1; }
    p.act = 'shot'; p.actT = 0.3; m.st.shots[p.t]++; pk.q = cl((p.hero && heroOn(m) ? p.shQ || 0 : p.t === 1 ? (p.role === 1 ? RQ1 : RQ2) : MQ) + (one ? 0.2 : 0) + scr * 0.15, 0, 1); g.rt = GKR + scr * 0.08 + m.rnd() * 0.04 + (one ? 0.05 : 0);
    var hd = dist(m.hero, p), nearest = true; for (i = 0; i < NS; i++) if (m.pl[i] !== m.hero && dist(m.pl[i], p) < hd) nearest = false;
    m.lastShot = { by: p, T: m.T, heroD: hd, heroAhead: prog(0, m.hero.y) - prog(0, pk.y), heroNear: nearest, one: one, scr: scr, from: p.from, fromT: p.rcvT, slot: p.t === 1 && Math.abs(pk.x - CX) < 72 && prog(0, pk.y) < 190 };
    release(m, p, x, gy + (p.t === 0 ? -6 : 6), FLY, 'shot'); ev(m, 'shot', p, one);
  }
  function loose(m, vx, vy, by) { var pk = m.puck; pk.own = null; pk.mode = 'free'; pk.vx = vx; pk.vy = vy; pk.to = null; pk.noT = 0.2; pk.rel = null; if (by) { pk.last = by; pk.lastT = by.t; } pk.idle = 0; }
  function goal(m, t) {
    var sh = m.lastShot, by = m.puck.last && m.puck.last.t === t ? m.puck.last : null, why = '';
    m.sc[t]++; m.ph = 'goal'; m.phT = 2.0; m.goalT = t; m.goalBy = by;
    if (t === 0) { if (heroOn(m)) { if (by && by.hero) { m.st.hg++; heat(m, -0.1); m.trust = cl(m.trust + 0.1, 0.1, 1); } else if (m.as && m.as.hero) { m.st.ha++; m.trust = cl(m.trust + 0.08, 0.1, 1); } } else m.st.benchGF++; }
    else { if (!heroOn(m)) { why = 'bench'; m.st.benchGA++; }
      else if (m.err || m.T - m.errFail < 4) { why = (m.err ? m.err.why : m.errWhy) || 'give'; heat(m, 0.25); m.trust = cl(m.trust - 0.06, 0.1, 1); }
      else if (sh && sh.by === m.pl[NT + 1]) { why = sh.heroD > 36 || sh.heroAhead > 12 ? 'man' : 'duel'; heat(m, why === 'man' ? 0.18 : 0.08); }
      else if (m.T - (m.helpT || -9) < 4) { why = 'beaten'; heat(m, 0.15); }
      else if (sh && sh.from === m.pl[NT + 1] && sh.T - sh.fromT < 1.6) { why = 'lane'; heat(m, 0.1); }
      else { why = 'team'; heat(m, 0.05); }
      m.st.why.push(why); if (why !== 'team' && why !== 'bench') m.st.mine++; m.err = null; }
    m.goalWhy = why; for (var i = 0; i < NP; i++) { var p = m.pl[i]; p.wx = p.wy = 0; p.act = p.t === t && !p.gk ? 'joy' : ''; p.actT = 2; }
    m.log.push({ per: m.per, clock: Math.ceil(m.clock), t: t, hero: !!(by && by.hero && heroOn(m)), why: why }); ev(m, 'goal', t, why);
    if (m.per > 3) { m.ph = 'goal'; m.over = true; }
  }

  /* ---------- куда ехать без шайбы: расстановка ---------- */
  function poss(m) { var pk = m.puck; return pk.own ? pk.own.t : pk.mode === 'pass' && pk.to ? pk.to.t : -1; }
  function anchors(m, t, att) {
    var pk = m.puck, pp = prog(t, pk.y), plx = lat(t, pk.x), side = plx >= 0 ? 1 : -1, inZ = pp >= OB - 6, press = t === 1 && m.opt.manner === 'press', i;
    for (i = 0; i < NS; i++) { var p = m.pl[t * NT + i], r = p.role, a, lx, fs = lat(t, m.pl[t * NT + 2].x) >= 0 ? 1 : -1;
      if (att) {
        if (inZ) { if (r === 0) { a = OB + 34; lx = plx * 0.3; } else if (r === 1) { a = LEN - 135; lx = plx * 0.2 - side * 26; } else { a = pk.own === p ? LEN - 90 : LEN - 60; lx = -side * 50; } }
        else { if (r === 0) { a = Math.max(45, Math.min(pp - 100, OB - 140)); lx = -side * 52; } else if (r === 1) { a = Math.min(pp + 62, OB - 12); lx = -fs * 44; } else { a = Math.min(pp + 130, OB - 12); lx = fs * 96; } }
      } else {
        if (pp < OBL + 40) { if (r === 0) { a = cl(pp - 34, 36, 130); lx = plx * 0.5; } else if (r === 1) { a = cl(pp - 48, 70, 150); lx = plx * 0.3; } else { a = cl(pp + 10, 150, 230); lx = plx * 0.5; } }
        else if (pp < OB) { if (r === 0) { a = Math.max(70, pp - 140); lx = plx * 0.3; } else if (r === 1) { a = pp - 70; lx = plx * 0.5; } else { a = pp - 40; lx = plx * 0.8; } }
        else if (press) { if (r === 0) { a = RED + 30; lx = plx * 0.3; } else if (r === 1) { a = pp - 105; lx = plx * 0.5; } else { a = pp - 65; lx = plx * 0.8; } }
        else { if (r === 0) { a = RED - 30; lx = plx * 0.2; } else if (r === 1) { a = OB - 40; lx = plx * 0.4; } else { a = OB - 60; lx = plx * 0.7; } }
      }
      p.ax = cl(xOf(t, lx), XL + 14, XR - 14); p.ay = cl(yOf(t, a), GT + 8, GB - 8); }
  }
  function route(p, tx, ty) {   // объехать ворота, если они на пути
    var k, gy, q = null; for (k = 0; k < 2; k++) { gy = k ? GB : GT; var s1 = p.y - gy, s2 = ty - gy; if ((s1 > 0) !== (s2 > 0) || Math.abs(s1) < 4) { var f = Math.abs(s1) / (Math.abs(s1) + Math.abs(s2) || 1), cxx = p.x + (tx - p.x) * f; if (cxx > 98 && cxx < 222) q = [(tx + p.x) / 2 < CX ? 90 : 230, gy + (s1 > 0 ? 5 : -5)]; } }
    return q; }
  function goTo(p, tx, ty, k, stop) {
    var q = route(p, tx, ty); if (q && hyp(q[0] - p.x, q[1] - p.y) > 10) { tx = q[0]; ty = q[1]; stop = false; } var dx = tx - p.x, dy = ty - p.y, d = hyp(dx, dy), sp = p.max * (k || 1);
    if (d < 2.5) { p.wx = p.wy = 0; return; } if (stop !== false) sp *= Math.min(1, d / 22 + 0.15); p.wx = dx / d * sp; p.wy = dy / d * sp; }

  /* ---------- игрок с шайбой, которого ведёт игра ---------- */
  function bestPass(m, p, flat) {
    var t = p.t, pp = prog(t, p.y), pk = m.puck, best = null, i;
    for (i = 0; i < NS; i++) { var q = m.pl[t * NT + i]; if (q === p || q.commit > 0 || q.down > 0) continue; var pq = prog(t, q.y), d = dist(p, q); if (d < 44 || d > 430) continue;
      if (pq > OB + 4 && pp < OB - 2) continue;                        // партнёр уже в зоне, а шайба нет: офсайд, не отдаём
      var c = lane(m, pk.x, pk.y, q.x, q.y, t, PASSV); if (c < 6) continue;
      var gain = pq - pp, v = (gain > 0 ? Math.min(gain, 240) * 0.25 : gain * 0.15) + Math.min(60, nearOpp(m, t, q.x, q.y)) * 0.5 + Math.min(c, 20) * 0.3 - d * 0.03;
      if (pq > OB + 40) v += xg(m, t, q.x, q.y) * 170;
      if (pp < OBL && pq < pp && Math.abs(q.x - CX) < 50) v -= 30; if (t === 1 && q.role === 1) v += RCP; if (q === p.from && m.T - p.rcvT < 1.5) v -= 30;        // назад через свой пятак не отдаём
      if (!flat && t === 0 && human(m, q)) { v = v * (0.7 + 0.6 * m.trust) - (m.heat >= HOT ? 18 : 0) + (q.call > 0 ? 50 : 0) + (m.hold > 0 ? 14 : 0) + (nearOpp(m, t, q.x, q.y) > 42 ? HOB * m.trust + 6 : 0); }
      if (!best || v > best.v) best = { to: q, v: v, c: c }; }
    return best; }
  function frontOpp(m, p) {     // ближайший соперник между игроком и чужими воротами
    var t = p.t, b = null, bd = 999, i, gy = goalY(t), ux = CX - p.x, uy = gy - p.y, ul = hyp(ux, uy) || 1; ux /= ul; uy /= ul;
    for (i = 0; i < NS; i++) { var o = m.pl[(1 - t) * NT + i]; if (o.commit > 0 || o.down > 0) continue; var dx = o.x - p.x, dy = o.y - p.y, d = hyp(dx, dy); if (d < bd && (dx * ux + dy * uy) > d * 0.3) { bd = d; b = o; } }
    return b ? { o: b, d: bd } : null; }
  function aiShot(m, p, one) { p.act = 'wind'; p.actT = one ? 0.13 : 0.28; p.one = !!one; }
  function aiFire(m, p) {
    var t = p.t, g = m.pl[gkOf(1 - t)], k = g.x > CX ? -1 : 1, pk = m.puck, d = hyp(CX - pk.x, goalY(t) - pk.y); if (Math.abs(g.x - CX) < 6) k = pk.x > CX ? -1 : 1;
    shoot(m, p, CX + k * (GHW - 9), (5 + d * 0.065) * SHS * (t === 1 && p.role !== 1 ? RS2 : 1), p.one); }
  function carry(m, p) {
    var t = p.t, pk = m.puck, pp = prog(t, p.y), gy = goalY(t), dO = nearOpp(m, t, pk.x, pk.y), fo = frontOpp(m, p), bp = bestPass(m, p), x = 0, think = m.T >= p.nt;
    if (p.act === 'wind') { p.wx *= 0.9; p.wy *= 0.9; return; }
    if (think) { p.nt = m.T + 0.12 + m.rnd() * 0.06; p.pt = bp ? bp.to : null;
      if (pp > OB + 50) { x = xg(m, t, pk.x, pk.y); var sx = SHX * (t === 1 ? (p.role === 1 ? RC1 : RC2) : 1), fk = t === 1 && p.role !== 1 ? 0.25 : 1;
        if (x > sx || (x > sx * 0.4 && (dO < 30 || p.zoneT > 1.5)) || (p.zoneT > 4 && x > 0.01) || (x > 0.004 && hyp(CX - pk.x, gy - pk.y) < 240 && m.rnd() < (dO < 30 && !bp ? 0.5 : FARSH) * fk)) { aiShot(m, p, m.T - p.rcvT < 0.5 && x > sx); return; } }
      if (t === 0 && bp && human(m, bp.to) && bp.to.call > 0 && !bp.to.callDone) { bp.to.callDone = true; if (m.rnd() < (0.35 + 0.65 * m.trust) * (m.heat >= HOT ? 0.6 : 1)) { passTo(m, p, bp.to); return; } }
      var cv = (fo ? Math.min(fo.d, 150) : 150) * 0.35 + (pp > OB ? x * 170 : 0) + (pp < OB ? 12 : 0);
      var fresh = m.T - p.rcvT < 0.8;
      if (bp && ((dO < 34 && bp.v > -8 && (!fresh || dO < 22)) || (!fresh && bp.v > cv + PSM) || (p.holdT > 4 && bp.v > 0))) { passTo(m, p, bp.to, gauss(m) * 0.04); return; }
      if (fo && fo.d < 38 && p.dekeCd <= 0 && p.tele <= 0 && m.rnd() < 0.1) { p.tele = 0.3; p.dekeS = (lat(t, p.x) > 0 ? -1 : 1) * (m.rnd() < 0.7 ? 1 : -1) * (t === 0 ? 1 : -1); p.dekeCd = 2.6; ev(m, 'tele', p); }
      if (!bp && dO < 30 && pp < OBL + 60 && p.holdT > 0.5) { release(m, p, xOf(t, lat(t, p.x) > 0 ? 138 : -138), yOf(t, Math.min(pp + 250, RED + 150)), 330, 'free'); p.act = 'pass'; p.actT = 0.36; ev(m, 'clear', p); return; }   // выброс по борту, до красной линии недалеко: проброса нет
      // куда везти
      var tx, ty; if (pp < OB) { var c0 = p.x, bx = c0, bs = -1, k; for (k = -1; k <= 1; k++) { var cxx = cl(c0 + k * 52, XL + 30, XR - 30), sc = nearOpp(m, t, cxx, yOf(t, pp + 85)) - Math.abs(k) * 6 - Math.abs(cxx - CX) * 0.05; if (sc > bs) { bs = sc; bx = cxx; } } tx = bx; ty = yOf(t, pp + 110); }
      else { var sd = p.x >= CX ? 1 : -1; tx = CX + sd * 42; ty = yOf(t, LEN - 92); if (fo && fo.d < 44) tx += (p.x > fo.o.x ? 1 : -1) * 46; if (pp > LEN - 30) { ty = yOf(t, LEN - 60); } }
      p.tx = tx; p.ty = ty; }
    if (p.tx != null) goTo(p, p.tx, p.ty, p.tele > 0 ? 0.5 : 1, false);
  }
  /* ---------- оборона: один держит игрока с шайбой, остальные своё место и своего ---------- */
  function tryPoke(m, p) { if (p.act === 'poke' || p.commit > 0) return; p.act = 'poke'; p.actT = 0.1; p.pokeD0 = dist(p, m.puck); var pk = m.puck, d = p.pokeD0 || 1, k = p.hero && heroOn(m) && m.heat >= HOT ? 190 : 90; p.vx += (pk.x - p.x) / d * k; p.vy += (pk.y - p.y) / d * k; ev(m, 'poke', p); }
  function pokeEnd(m, p) {
    var pk = m.puck, c = pk.own, d = dist(p, pk), me = human(m, p), ok = false;
    if (!c) { if (pk.mode !== 'shot' && d < POKE && hyp(pk.vx, pk.vy) < 380) { take(m, p, 'cut'); } return; }
    if (c.t === p.t || c.gk) return;
    if (d <= POKE && c.dekeT <= 0) {
      if (c.tele > 0 || c.act === 'wind') ok = true;
      else if (dist(p, c) + 7 < d) ok = false;                              // шайба за корпусом
      else if (human(m, c)) ok = true;
      else ok = m.rnd() >= c.ev * (p.pokeD0 > POKEFAR ? 1 : EVC) * (me ? (m.heat < COOL ? 0.75 : m.heat >= HOT ? 1.2 : 1) : 1); }
    if (ok) { c.act = ''; c.tele = 0; c.slow = 0.35; if (human(m, c)) giveaway(m, 'lost'); pk.last = c; pk.lastT = c.t; take(m, p, 'poke'); ev(m, 'steal', p); if (me) { m.st.steal++; m.trust = cl(m.trust + 0.03, 0.1, 1); heat(m, -0.04); } }
    else { p.commit = me && m.heat >= HOT ? 0.75 : 0.45; if (!human(m, c) && c.dekeT <= 0 && d <= POKE + 8) { c.dekeT = 0.28; var sx = c.x - p.x, sy = c.y - p.y, sl = hyp(sx, sy) || 1; c.dkx = sx / sl * 0.5 + (CX - c.x) / 200; c.dky = (goalY(c.t) > c.y ? 1 : -1); }
      ev(m, 'miss', p); if (me) { m.st.pokeMiss++; heat(m, 0.16); if (prog(0, pk.y) < RED + 80) { m.err = { t: RET, why: 'poke', ok: 0 }; ev(m, 'err', 'poke'); } } }
  }
  function defend(m, t, c) {
    var pk = m.puck, i, p, gy = t === 0 ? GB : GT, pp = prog(t, c.y), passive = (t === 0 || m.opt.manner !== 'press') && pp > OB;
    var mkr = c.gk ? null : m.pl[t * NT + (2 - c.role)], beaten = !mkr || mkr.commit > 0 || mkr.down > 0 || prog(t, mkr.y) > pp + 26 || dist(mkr, c) > 120, pr = mkr, bs = 1e9;
    if (beaten && pp < RED + 60) { for (i = 0; i < NS; i++) { p = m.pl[t * NT + i]; if (p === mkr || human(m, p) || p.commit > 0 || p.down > 0) continue; var sc = dist(p, c) + (prog(t, p.y) > pp ? 70 : 0); if (sc < bs) { bs = sc; pr = p; } }
      if (pr !== mkr && mkr && human(m, mkr) && c === pk.own) m.helpT = m.T; }
    m.pr[t] = pr; if (t === 0) m.myMan = heroOn(m) && mkr === m.hero ? c : null;
    for (i = 0; i < NS; i++) { p = m.pl[t * NT + i]; if (human(m, p) || p.commit > 0) continue;
      if (p === pr || (p === mkr && !pr)) { var ux = CX - c.x, uy = gy - c.y, ul = hyp(ux, uy) || 1, gap = passive ? 58 : 22, d = dist(p, pk); goTo(p, c.x + ux / ul * gap + c.vx * 0.12, c.y + uy / ul * gap + c.vy * 0.12, 1, false);
        if (d < 44) p.setT += m.dt; else p.setT = 0;
        if (!passive && m.T >= p.nt && c === pk.own) { p.nt = m.T + 0.1; if (d < 25 && p.setT > (p.setN || 0.4)) { p.setN = (t === 1 ? RSN : SETN) + m.rnd() * 0.6; p.setT = 0; tryPoke(m, p); } }
        continue; }
      if (p === mkr) { goTo(p, c.x + (CX - c.x) * 0.3, c.y + (gy - c.y) * 0.3, 1, false); continue; }       // обыграли: назад, к воротам
      var o = markOf(m, p), tx = p.ax, ty = p.ay; if (prog(t, o.y) < RED + 50) { tx = o.x + (CX - o.x) * 0.2 + (pk.x - o.x) * 0.12; ty = o.y + (gy - o.y) * 0.2 + (pk.y - o.y) * 0.12; }
      goTo(p, tx, ty, 1); }
  }
  function offense(m, t) {
    var pk = m.puck, c = pk.own, i; for (i = 0; i < NS; i++) { var p = m.pl[t * NT + i]; if (human(m, p) || p.commit > 0) continue;
      if (p === c) { carry(m, p); continue; }
      if (pk.mode === 'pass' && pk.to === p) { var tt = Math.min(0.3, dist(p, pk) / PASSV); goTo(p, pk.x + pk.vx * tt, pk.y + pk.vy * tt, 1, false); continue; }
      if (m.T >= p.nt && c) { p.nt = m.T + 0.25 + m.rnd() * 0.1; var best = 0, bs = -1e9, k; if (prog(t, pk.y) > OB - 40 && p.role >= 1) { for (k = -1; k <= 1; k++) { var x = cl(p.ax + k * 30, XL + 16, XR - 16), s = Math.min(lane(m, pk.x, pk.y, x, p.ay, t, PASSV), 25) + Math.min(nearOpp(m, t, x, p.ay), 50) * 0.5 - Math.abs(k) * 4 + (k === p.okk ? 5 : 0); if (s > bs) { bs = s; best = k; } } } p.okk = best; p.ox = best * 30; }
      goTo(p, cl(p.ax + (p.ox || 0), XL + 14, XR - 14), p.ay, 1); }
  }
  function chase(m, t) {
    var pk = m.puck, best = null, bd = 1e9, i; for (i = 0; i < NS; i++) { var p = m.pl[t * NT + i]; if (p.commit > 0 || p.down > 0 || (pk.noT > 0 && pk.last === p) || human(m, p)) continue; var d = dist(p, pk) - (p === m.ch[t] ? 18 : 0); if (d < bd) { bd = d; best = p; } }
    m.ch[t] = best; m.chD[t] = bd; if (t === 0) m.chH = heroOn(m) && m.hero.commit <= 0 && dist(m.hero, pk) < bd + 10; return best; }
  function teamAI(m, t) {
    var pk = m.puck, ps = poss(m), i, p;
    if (pk.mode === 'gk') { anchors(m, t, pk.own.t === t); for (i = 0; i < NS; i++) { p = m.pl[t * NT + i]; if (!human(m, p) && p.commit <= 0) goTo(p, p.ax, p.ay, 0.85); } return; }
    if (ps === t) { anchors(m, t, true); offense(m, t); return; }
    if (ps === 1 - t) { anchors(m, t, false); defend(m, t, pk.own || pk.to); return; }
    var ch = chase(m, t), att = m.chD[t] < m.chD[1 - t] + 14; anchors(m, t, att);
    for (i = 0; i < NS; i++) { p = m.pl[t * NT + i]; if (human(m, p) || p.commit > 0) continue;
      if (p === ch) { var tt = Math.min(0.45, dist(p, pk) / 200); goTo(p, cl(pk.x + pk.vx * tt, XL + 6, XR - 6), cl(pk.y + pk.vy * tt, YT + 6, YB - 6), 1, false); if (dist(p, pk) < POKE && dist(p, pk) > PICK && m.T >= p.nt) { p.nt = m.T + 0.3; tryPoke(m, p); } }
      else goTo(p, p.ax, p.ay, 1); }
  }
  function goalie(m, g, dt) {
    var pk = m.puck, gy = g.t === 0 ? GB : GT, tx, sp = 92, toward = g.t === 0 ? pk.vy > 250 : pk.vy < -250;
    if (pk.mode === 'gk' && pk.own === g) { tx = g.x; }
    else if (toward && !pk.own) { var k = (gy - pk.y) / pk.vy, cxx = pk.x + pk.vx * k; if (g.rt > 0) { g.rt -= dt; tx = g.x; } else { tx = cl(cxx, CX - GHW + 4, CX + GHW - 4); sp = GKV; } }
    else { var dy = Math.abs(pk.y - gy), f = dy < 20 ? 0.8 : 0.42; tx = CX + cl((pk.x - CX) * f, -(GHW - 16), GHW - 16); if (dy > 520) tx = CX; }
    var d = tx - g.x, s = sp * dt; g.mv = Math.abs(d) > 1.5 ? 0.2 : Math.max(0, g.mv - dt); g.x += Math.abs(d) <= s ? d : (d > 0 ? s : -s); g.y = g.t === 0 ? GB - 12 : GT + 12; g.vx = g.vy = 0;
    g.face = pk.x - g.x < -60 ? -1 : pk.x - g.x > 60 ? 1 : 0; if (g.poseT > 0) g.poseT -= dt;
  }

  /* ---------- Малой: что делает правый палец ---------- */
  function ctx(m) { var pk = m.puck, h = m.hero; if (!heroOn(m)) return 'bench'; if (m.ph === 'face' || m.fo) return 'face'; if (pk.own === h) return 'puck'; var ps = poss(m); return ps === 0 ? 'mate' : ps === 1 ? 'opp' : 'loose'; }
  function heroPass(m) {
    var h = m.hero, pk = m.puck, jx = m.inp.jx, jy = m.inp.jy, jl = hyp(jx, jy), best = null, bs = -1e9, i;
    for (i = 0; i < NS; i++) { var q = m.pl[i]; if (q === h) continue; var d = dist(h, q) || 1, c = lane(m, pk.x, pk.y, q.x, q.y, 0, PASSV), v = Math.min(c, 20) * 1.2 + Math.min(50, nearOpp(m, 0, q.x, q.y)) * 0.4 + (prog(0, q.y) - prog(0, h.y)) * 0.08 - d * 0.03 + (c < 0 ? -25 : 0);
      if (jl > 0.35) v += ((q.x - h.x) * jx + (q.y - h.y) * jy) / d / jl * 45; if (prog(0, q.y) > OB + 40) v += xg(m, 0, q.x, q.y) * 90; if (v > bs) { bs = v; best = q; } }
    if (best) { passTo(m, h, best, m.heat >= HOT ? gauss(m) * 0.2 : gauss(m) * 0.025); m.hold = 0; } }
  function tap(m) {
    var c = ctx(m), h = m.hero, pk = m.puck; if (c === 'bench' || h.commit > 0 || (m.ph !== 'play' && m.ph !== 'face')) return;
    if (c === 'face') { if (m.fo) m.foTap = true; else if (m.phT > 0.12) { m.foEarly = true; ev(m, 'early'); } else m.foTap = true; return; }
    if (c === 'puck') heroPass(m);
    else if (c === 'mate') { h.call = 1.2; h.callDone = false; ev(m, 'call', h); if (pk.own) pk.own.nt = Math.min(pk.own.nt, m.T + 0.08); }
    else tryPoke(m, h);
  }
  function holdOn(m) { if (!heroOn(m) || m.hero.commit > 0 || m.ph !== 'play') return; if (m.hold <= 0) { m.hold = 0.001; m.aim = 0; m.one = false; } }
  function holdOff(m) {
    var h = m.hero, pk = m.puck, t = m.hold; m.hold = 0; if (!heroOn(m) || t <= 0) return;
    if (pk.own === h) { var f = focus(m), d = hyp(CX - pk.x, GT - pk.y), sg = (5 + d * 0.065) * (1.9 - 1.25 * f) * (m.heat >= HOT ? 1.5 : 1); h.shQ = f * (m.heat >= HOT ? 0.5 : 1); shoot(m, h, CX + m.aim * (GHW + 4), sg, m.one && t < 0.7); m.shotF = f; }
  }
  function focus(m) { var k = m.heat < COOL ? 0.7 : 1; return cl((m.hold + (m.one ? 0.4 : 0)) / (BREATH * k), 0, 1); }
  function swipe(m, dx, dy) {
    var h = m.hero, c = ctx(m), d = hyp(dx, dy) || 1; if (c === 'bench' || c === 'face' || h.commit > 0 || m.ph !== 'play') return; dx /= d; dy /= d;
    if (c === 'puck') { if (h.dekeCd > 0) return; h.dekeT = 0.32; h.dkx = dx; h.dky = dy; h.dekeCd = m.heat >= HOT ? 2.4 : 1.6; h.vx = dx * 300; h.vy = dy * 300; m.hold = 0; ev(m, 'deke', h); }
    else { if (h.dashCd > 0) return; h.dashT = 0.3; h.dashCd = 2.2; h.vx = dx * 330; h.vy = dy * 330; h.chk = c === 'opp'; h.hit = false; m.hold = 0; if (h.chk) m.st.chk++; ev(m, 'dash', h); }
  }
  function heroStep(m, dt) {
    var h = m.hero, pk = m.puck, jx = m.inp.jx, jy = m.inp.jy, jl = hyp(jx, jy), sp = h.max;
    if (jl > 1) { jx /= jl; jy /= jl; jl = 1; } if (jl < 0.12) jx = jy = 0;
    if (m.hold > 0) { m.hold += dt; m.st.holdS += dt; sp *= pk.own === h ? 0.6 : 0.55; heat(m, -0.11 * dt); }
    if (m.ph !== 'play') { h.wx = h.wy = 0; return; }
    h.wx = jx * sp; h.wy = jy * sp;
    if (m.hold > 0.17 && pk.own === h) { var an = Math.atan2(-(GT - h.y), CX + m.aim * (GHW + 4) - h.x); h.d8 = ((Math.round(an / (Math.PI / 4)) % 8) + 8) % 8; h.aimD = 0.1; }
    if (h.dashT > 0 && h.chk && !h.hit) { var c = pk.own; if (c && c.t === 1 && !c.gk && dist(h, c) < 17) { h.hit = true; if (c.dekeT > 0) { } else { var vx = h.vx * 0.5 + (m.rnd() - 0.5) * 80, vy = h.vy * 0.5 + (m.rnd() - 0.5) * 80; c.down = 0.6; c.vx = h.vx * 0.4; c.vy = h.vy * 0.4; loose(m, vx, vy, c); h.slow = 0.3; ev(m, 'hit', h); m.st.steal++; } } }
  }

  /* ---------- шаг расчёта ---------- */
  function movePl(m, p, dt) {
    var pk = m.puck, k = (pk.own === p ? 0.92 : 1) * (p.slow > 0 ? 0.6 : 1), wx = p.wx * k, wy = p.wy * k;
    if (p.down > 0) { p.down -= dt; var f = Math.exp(-4 * dt); p.vx *= f; p.vy *= f; }
    else if (p.commit > 0) { p.commit -= dt; var f2 = Math.exp(-2.2 * dt); p.vx *= f2; p.vy *= f2; }
    else if (p.dashT > 0) { p.dashT -= dt; if (p.dashT <= 0 && p.hero && p.chk && !p.hit) { p.commit = m.heat >= HOT ? 0.9 : 0.6; m.st.chkMiss++; heat(m, 0.2); ev(m, 'miss', p); if (prog(0, pk.y) < RED + 80 && poss(m) === 1) { m.err = { t: RET, why: 'check', ok: 0 }; ev(m, 'err', 'check'); } } }
    else if (p.dekeT > 0) { p.dekeT -= dt; if (!p.hero) { var sp = p.max * 1.3, dl = hyp(p.dkx, p.dky) || 1; p.vx = p.dkx / dl * sp; p.vy = p.dky / dl * sp; } }
    else { var dx = wx - p.vx, dy = wy - p.vy, d = hyp(dx, dy), a = ACC * dt * (p.hero && heroOn(m) && m.heat >= HOT ? 0.7 : 1); if (d <= a) { p.vx = wx; p.vy = wy; } else { p.vx += dx / d * a; p.vy += dy / d * a; } }
    if (p.slow > 0) p.slow -= dt; if (p.dashCd > 0) p.dashCd -= dt; if (p.dekeCd > 0) p.dekeCd -= dt; if (p.call > 0) p.call -= dt;
    if (p.tele > 0) { p.tele -= dt; if (p.tele <= 0 && pk.own === p) { p.dekeT = 0.4; p.dkx = p.dekeS; p.dky = (goalY(p.t) > p.y ? 1 : -1) * 0.8; } }
    p.brake = hyp(p.vx, p.vy) > 90 && (p.wx * p.vx + p.wy * p.vy) < 0 ? 0.3 : Math.max(0, (p.brake || 0) - dt);
    p.x += p.vx * dt; p.y += p.vy * dt; bound(p, 9, true);
    var sp2 = hyp(p.vx, p.vy); if (p.aimD > 0) p.aimD -= dt; else if (sp2 > 24) { var an = Math.atan2(-p.vy, p.vx), c0 = p.d8 * Math.PI / 4, df = Math.atan2(Math.sin(an - c0), Math.cos(an - c0)); if (Math.abs(df) > Math.PI / 6) p.d8 = ((Math.round(an / (Math.PI / 4)) % 8) + 8) % 8; }
    if (p.actT > 0) { p.actT -= dt; if (p.actT <= 0) { var a0 = p.act; p.act = ''; if (a0 === 'poke') pokeEnd(m, p); else if (a0 === 'wind') { if (pk.own === p) aiFire(m, p); } } }
  }
  function bound(o, r, isPl) {
    var hit = 0, x0 = XL + r, x1 = XR - r, y0 = YT + r, y1 = YB - r, c = CORN;
    if (o.x < x0) { o.x = x0; if (o.vx < 0) { o.vx = isPl ? 0 : -o.vx * 0.6; hit = 1; } } else if (o.x > x1) { o.x = x1; if (o.vx > 0) { o.vx = isPl ? 0 : -o.vx * 0.6; hit = 1; } }
    if (o.y < y0) { o.y = y0; if (o.vy < 0) { o.vy = isPl ? 0 : -o.vy * 0.6; hit = 1; } } else if (o.y > y1) { o.y = y1; if (o.vy > 0) { o.vy = isPl ? 0 : -o.vy * 0.6; hit = 1; } }
    var ccx = o.x < XL + c ? XL + c : o.x > XR - c ? XR - c : 0, ccy = o.y < YT + c ? YT + c : o.y > YB - c ? YB - c : 0;
    if (ccx && ccy) { var dx = o.x - ccx, dy = o.y - ccy, d = hyp(dx, dy), R = c - r; if (d > R) { var nx = dx / d, ny = dy / d; o.x = ccx + nx * R; o.y = ccy + ny * R; var vn = o.vx * nx + o.vy * ny; if (vn > 0) { if (isPl) { o.vx -= vn * nx; o.vy -= vn * ny; } else { o.vx -= 1.6 * vn * nx; o.vy -= 1.6 * vn * ny; } hit = 1; } } }
    if (isPl && !o.gk) { var k, gy; for (k = 0; k < 2; k++) { gy = k ? GB : GT; var bx0 = 104, bx1 = 216, by0 = k ? gy + 1 : gy - 34, by1 = k ? gy + 34 : gy - 1; if (o.x > bx0 && o.x < bx1 && o.y > by0 && o.y < by1) { var dl = o.x - bx0, dr = bx1 - o.x, du = o.y - by0, dd = by1 - o.y, mn = Math.min(dl, dr, du, dd); if (mn === dl) o.x = bx0; else if (mn === dr) o.x = bx1; else if (mn === du) o.y = by0; else o.y = by1; } } }
    return hit; }
  function puckStep(m, dt) {
    var pk = m.puck, i, p;
    if (pk.noT > 0) pk.noT -= dt;
    if (pk.own) { p = pk.own; if (p.gk) { pk.x = p.x; pk.y = p.y + (p.t === 0 ? -8 : 8); pk.gkT -= dt; if (pk.gkT <= 0) { var best = null, bs = -1e9; for (i = 0; i < NS; i++) { var q = m.pl[p.t * NT + i], s = Math.min(lane(m, pk.x, pk.y, q.x, q.y, p.t, PASSV), 30) + Math.min(nearOpp(m, p.t, q.x, q.y), 80) * 0.5 - dist(q, p) * 0.05 - (q.role > 1 ? 6 : 0); if (s > bs) { bs = s; best = q; } } pk.mode = 'held'; passTo(m, p, best); } return; }
      var hk = HK[p.d8], k = Math.min(1, dt * 22); pk.x += (p.x + hk[0] - pk.x) * k; pk.y += (p.y + hk[1] - pk.y) * k; pk.vx = p.vx; pk.vy = p.vy; p.holdT += dt; if (prog(p.t, p.y) > OB) p.zoneT = (p.zoneT || 0) + dt; else p.zoneT = 0;
      if (p.down > 0) loose(m, p.vx, p.vy, p); return; }
    var px = pk.x, py = pk.y, sp = hyp(pk.vx, pk.vy), f = Math.exp(-(pk.mode === 'shot' ? 0.2 : 0.6) * dt); pk.vx *= f; pk.vy *= f; pk.x += pk.vx * dt; pk.y += pk.vy * dt;
    // линия ворот: спереди между штангами
    for (i = 0; i < 2; i++) { var gy = i ? GB : GT, cross = i ? (py < gy && pk.y >= gy) : (py > gy && pk.y <= gy);
      if (cross) { var kx = (gy - py) / ((pk.y - py) || 1), x = px + (pk.x - px) * kx, g = m.pl[gkOf(i ? 0 : 1)], att = i ? 1 : 0;
        if (Math.abs(x - CX) < GHW - 2) { var af = Math.max(0.4, Math.abs(pk.vy) / (sp || 1)); if (pk.mode === 'shot') m.st.sog[att]++;
          var gap = Math.abs(g.x - x) * af, ps = cl(1 - (gap - (GKC - 9)) / 26, 0.04, 1) * (1 - GKQ * (pk.q || 0)); if (sp < 260 && Math.abs(g.x - x) < 30) ps = 1;
          if (m.rnd() < ps) { ev(m, 'save', g); g.pose = gap < 9 ? 'butterfly' : (x < g.x) === (g.t === 1) ? 'glove' : 'pad'; g.poseT = 0.6; if (sp > 300 && m.rnd() < 0.33) { var a = (m.rnd() - 0.5) * 2.2, v = 150 + m.rnd() * 90; pk.x = x; pk.y = gy + (i ? -5 : 5); loose(m, Math.sin(a) * v, (i ? -1 : 1) * Math.cos(a) * v, g); } else { pk.own = g; pk.mode = 'gk'; pk.gkT = 0.75; pk.last = g; pk.lastT = g.t; pk.to = null; pk.rel = null; m.lastEv = m.T; } return; }
          pk.x = x; pk.y = gy + (i ? 8 : -8); pk.vx = pk.vy = 0; g.pose = 'lost'; g.poseT = 1.8; goal(m, att); return; }
        if (Math.abs(Math.abs(x - CX) - GHW) <= 3) { pk.x = x; pk.y = gy + (i ? -3 : 3); pk.vy = -pk.vy * 0.45; pk.vx = pk.vx * 0.5 + (m.rnd() - 0.5) * 120; pk.mode = 'free'; ev(m, 'post'); return; }
        if (m.opt.ice && pk.rel && !pk.touched && pk.lastT === att && prog(att, pk.y0) < RED && Math.abs(x - CX) > GHW) { m.st.ice++; var by = pk.last; whistle(m, 'ПРОБРОС', x < CX ? 84 : 236, att === 0 ? 580 : 300); if (by && by.hero && heroOn(m)) m.whMe = true; return; } }
      // сетка ворот сзади и с боков твёрдая
      var bx0 = CX - GHW - 2, bx1 = CX + GHW + 2, by0 = i ? gy + 0.5 : gy - 30, by1 = i ? gy + 30 : gy - 0.5;
      if (pk.x > bx0 && pk.x < bx1 && pk.y > by0 && pk.y < by1) { var dl = pk.x - bx0, dr = bx1 - pk.x, du = pk.y - by0, dd = by1 - pk.y, mn = Math.min(dl, dr, du, dd); if (mn === dl) { pk.x = bx0 - 1; pk.vx = -Math.abs(pk.vx) * 0.5; } else if (mn === dr) { pk.x = bx1 + 1; pk.vx = Math.abs(pk.vx) * 0.5; } else if (mn === du) { pk.y = by0 - 1; pk.vy = -Math.abs(pk.vy) * 0.5; } else { pk.y = by1 + 1; pk.vy = Math.abs(pk.vy) * 0.5; } if (pk.mode === 'shot') pk.mode = 'free'; } }
    if (bound(pk, 3, false)) { if (pk.mode === 'shot') pk.mode = 'free'; ev(m, 'board'); }
    sp = hyp(pk.vx, pk.vy); if (sp < 6) { pk.vx = pk.vy = 0; } if (pk.mode === 'shot' && sp < 300) pk.mode = 'free';
    if (pk.mode === 'pass') { var rd = pk.to ? dist(pk.to, pk) : 0; if (sp < 130 || !pk.to || (rd > 34 && rd > pk.pd + 0.5 && pk.noT <= 0)) { pk.mode = 'free'; pk.to = null; } pk.pd = rd; }
    // офсайд: шайба входит в зону, а партнёр атакующих уже там
    if (pk.lastT >= 0) { var t = pk.lastT, p0 = prog(t, py), p1 = prog(t, pk.y); if (p0 < OB && p1 >= OB && m.opt.off) { for (i = 0; i < NS; i++) { var q2 = m.pl[t * NT + i]; if (prog(t, q2.y) > OB + 7) { m.st.off++; m.whMe = human(m, q2); whistle(m, 'ОФСАЙД', pk.x, yOf(t, OB - 26)); return; } } } }
    // подбор, перехват, блок
    var bp = null, bd = 1e9; for (i = 0; i < NP; i++) { p = m.pl[i]; if (p.commit > 0 || p.down > 0 || (pk.noT > 0 && p === pk.last)) continue; var d = hyp(p.x + HK[p.d8][0] * 0.6 - pk.x, p.y - 2 - pk.y), R;
      if (p.gk) { if (pk.mode === 'shot') continue; R = sp < 220 ? 24 : 0; d = dist(p, pk); }
      else if (pk.mode === 'shot') R = p.t === pk.lastT ? 0 : human(m, p) && m.hold > 0 ? 13 : 8;
      else if (pk.mode === 'pass' && pk.to === p) R = 18;
      else if (pk.mode === 'pass' && p.t !== pk.lastT) R = human(m, p) && m.hold > 0 ? 21 : 12;
      else R = sp > 380 ? 10 : PICK + (human(m, p) ? 3 : 0);
      if (d < R && d < bd) { bd = d; bp = p; } }
    if (bp) { pk.touched = true; if (bp.gk) { pk.own = bp; pk.mode = 'gk'; pk.gkT = 0.75; pk.last = bp; pk.lastT = bp.t; pk.to = null; pk.rel = null; m.lastEv = m.T; ev(m, 'save', bp); }
      else if (pk.mode === 'shot') { var a2 = m.rnd() * 6.28; loose(m, Math.cos(a2) * 120, Math.sin(a2) * 120, bp); ev(m, 'block', bp); if (human(m, bp)) { m.st.cut++; m.trust = cl(m.trust + 0.05, 0.1, 1); } }
      else { var hw = human(m, bp), md = pk.mode; take(m, bp, md === 'pass' ? 'pass' : 'pick'); if (hw && m.hold > 0 && md === 'pass') { m.one = true; m.hold = 0.001; m.aim = 0; } if (!hw && md === 'pass' && bp.t === pk.lastT) bp.nt = m.T + 0.05; } }
  }
  function collide(m) {
    var i, j; for (i = 0; i < NP; i++) for (j = i + 1; j < NP; j++) { var a = m.pl[i], b = m.pl[j], dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy), R = a.gk || b.gk ? 18 : 15; if (d < R && d > 0.01) { var k = (R - d) / d, wa = a.gk ? 0 : b.gk ? 1 : 0.5; if ((a.dekeT > 0 || b.dekeT > 0) && a.t !== b.t) k *= 0.25; a.x -= dx * k * wa; a.y -= dy * k * wa; b.x += dx * k * (1 - wa); b.y += dy * k * (1 - wa); } }
  }
  var DED = { lead: ['Ведём. Не лезь вперёд, играй проще.', 'Счёт наш. Теперь главное не привезти.'], trail: ['Горим. Не геройствуй: отдал, открылся, получил.', 'Один гол отыграем. Сначала свою зону закрой.'], tie: ['Ровно идём. Терпи, он сам ошибётся.', 'Не бросайся. Стой между ним и воротами.'],
    hot: ['Голова кипит. Подыши, пока сидишь.', 'Остынь. Горячим ты им только помогаешь.'], err: ['Привёз, бывает. Вернулся назад: и нет ошибки.', 'Потерял: беги домой, а не за шайбой.'], good: ['Вот так и держи. Партнёры тебе верят.', 'Хорошая смена. Дыши, сейчас опять твоя.'] };
  function dedSay(m) { var k = m.heat >= HOT ? 'hot' : m.benchErr ? 'err' : m.sc[0] > m.sc[1] ? (m.trust > 0.75 ? 'good' : 'lead') : m.sc[0] < m.sc[1] ? 'trail' : 'tie', a = DED[k]; m.ded = a[(m.dedN++) % a.length]; m.benchErr = false; }
  // смена только в остановку игры (после гола или свистка), если Малой на льду уже 20 секунд: 8 игровых секунд на скамейке
  function toBench(m) { var h = m.hero; if (!heroOn(m) || m.allAI || h.shT < SHIFT || m.per > 3 || m.clock < BENCH + 4) return; m.bench = BENCH; m.hold = 0; m.benchErr = m.T - m.errFail < 8 || m.goalWhy && m.goalWhy !== 'team'; m.err = null; h.nt = 0; dedSay(m); ev(m, 'bench'); }
  function rules(m, dt) {
    var h = m.hero, pk = m.puck;
    // смены Малого
    if (m.bench > 0) { m.bench -= dt; heat(m, -0.4 / BENCH * dt); if (m.bench <= 0) { m.bench = 0; h.shT = 0; ev(m, 'on'); } }
    else h.shT += dt;
    // после ошибки: 5 секунд на возврат
    if (m.err && heroOn(m)) { var e = m.err; e.t -= dt; var back = prog(0, h.y) < prog(0, pk.y) - 6 && dist(h, pk) < 115;
      if (poss(m) === 0) m.err = null;
      else if (back) { e.ok += dt; if (e.ok > 0.4) { m.err = null; m.st.ret++; heat(m, -0.2); m.trust = cl(m.trust + 0.06, 0.1, 1); ev(m, 'ret'); } }
      else if (e.t <= 0) { m.err = null; m.errFail = m.T; m.errWhy = e.why; m.st.retFail++; heat(m, 0.1); m.trust = cl(m.trust - 0.1, 0.1, 1); ev(m, 'retFail'); } }
    heat(m, -0.012 * dt);
    // шайба застряла или игра встала
    if (!pk.own && hyp(pk.vx, pk.vy) < 8) pk.idle += dt; else pk.idle = 0;
    if (!m.wd || hyp(pk.x - m.wd[0], pk.y - m.wd[1]) > 60 || m.ph !== 'play') m.wd = [pk.x, pk.y, m.T];
    if (pk.idle > 4 || m.T - m.wd[2] > 10) { m.wd = null; m.st.stuck++; if (m.dbg) m.dbg(m); pk.idle = 0; m.lastEv = m.T; whistle(m, 'ВБРАСЫВАНИЕ', pk.x, pk.y); }
  }
  function step(m, dt) {
    var i, pk = m.puck; m.dt = dt; m.T += dt; if (!m.view) m.evq.length = 0; m.chD = m.chD || [0, 0];
    if (m.ph === 'end') return;
    if (m.ph === 'face') { m.phT -= dt; if (m.bot) botStep(m, dt); if (m.phT <= 0) { m.ph = 'play'; m.fo = { t: 0, r: 0.15 + m.rnd() * 0.24 }; if (!heroOn(m)) m.fo.w = m.rnd() < 0.5 ? 0 : 1; ev(m, 'drop'); } for (i = 0; i < NP; i++) if (m.pl[i].gk) goalie(m, m.pl[i], dt); return; }
    if (m.ph === 'goal' || m.ph === 'wh' || m.ph === 'break') { m.phT -= dt; for (i = 0; i < NP; i++) { var q = m.pl[i]; q.wx = q.wy = 0; if (!q.gk) movePl(m, q, dt); }
      if (m.phT <= 0) { if (m.ph === 'goal') { if (m.over) { m.ph = 'end'; ev(m, 'end'); } else { faceoff(m, CX, CY); toBench(m); } } else if (m.ph === 'wh') { faceoff(m, m.whX, m.whY, m.whTxt); m.whMe = false; toBench(m); } else { m.per++; m.clock = PER; m.hero.shT = 0; if (m.bench > 0) { m.bench = 0; ev(m, 'on'); } heat(m, -0.15); faceoff(m, CX, CY); } } return; }
    // вбрасывание: кто первый
    if (m.fo) { var fo = m.fo, w = -1; fo.t += dt; if (m.bot) botStep(m, dt); if (fo.w != null) w = fo.w; else if (m.foTap && !m.foEarly) w = 0; else if (fo.t >= fo.r) w = 1;
      if (w >= 0) { m.fo = null; m.st.fo++; if (w === 0) m.st.fow++; var c = m.pl[w * NT + 1], d = m.pl[w * NT]; pk.last = c; pk.lastT = w; release(m, c, d.x, d.y, 250, 'pass', d); ev(m, 'fo', w); } else { for (i = 0; i < NP; i++) if (m.pl[i].gk) goalie(m, m.pl[i], dt); return; } }
    m.clock -= dt;
    if (m.clock <= 0) { m.clock = 0; if (m.per >= 3 && (m.sc[0] !== m.sc[1] || m.per >= 4)) { m.ph = 'end'; ev(m, 'end'); return; } m.ph = 'break'; m.phT = 2.6; dedSay(m); ev(m, 'horn'); return; }
    if (m.bot && heroOn(m)) botStep(m, dt);
    teamAI(m, 0); teamAI(m, 1);
    if (heroOn(m)) heroStep(m, dt);
    for (i = 0; i < NP; i++) { var p = m.pl[i]; if (p.gk) goalie(m, p, dt); else movePl(m, p, dt); if (m.ph !== 'play') return; }
    collide(m); puckStep(m, dt); if (m.ph !== 'play') return; rules(m, dt);
  }
  function result(m) { var s = m.st; return { sc: m.sc.slice(), win: m.sc[0] > m.sc[1], draw: m.sc[0] === m.sc[1], ot: m.per > 3, st: s, log: m.log, heat: m.heat, trust: m.trust }; }

  /* ---------- бот вместо игрока: idle стоит, smart играет разумно, rush бросается на всё ---------- */
  function botStep(m, dt) {
    var h = m.hero, pk = m.puck, st = m.bot, b = m.bs || (m.bs = { t: 0, cd: 0 }), I = m.inp; I.jx = I.jy = 0; b.cd -= dt;
    if (st === 'idle' || st === 'ai') return;
    function go(x, y, slow) { var rq = route(h, x, y); if (rq && hyp(rq[0] - h.x, rq[1] - h.y) > 10) { x = rq[0]; y = rq[1]; slow = false; } var dx = x - h.x, dy = y - h.y, d = hyp(dx, dy); if (d < 4) return; var k = slow ? Math.min(1, d / 30) : 1; I.jx = dx / d * k; I.jy = dy / d * k; }
    if (m.ph === 'face') return; if (m.fo) { if (b.fo == null) b.fo = (st === 'smart' ? 0.15 : 0.2) + m.rnd() * 0.22; if (m.fo.t >= b.fo && !m.foTap) { tap(m); b.fo = null; } return; }
    var c = ctx(m), pp = prog(0, h.y), dO = nearOpp(m, 0, pk.x, pk.y), x;
    if (c === 'puck') { x = xg(m, 0, pk.x, pk.y);
      if (st === 'rush') { if (m.hold > 0) { if (m.hold > 0.18) holdOff(m); } else if (pp > OB + 20) holdOn(m); go(CX, GT + 40); return; }
      if (m.hold > 0) { var g = m.pl[gkOf(1)]; m.aim = g.x > CX ? -0.82 : 0.82; if (Math.abs(g.x - CX) < 6) m.aim = pk.x > CX ? -0.82 : 0.82; if (m.hold >= 0.6 || (dO < 27 && m.hold > 0.22) || (m.one && m.hold > 0.12)) holdOff(m); go(CX + (h.x > CX ? 30 : -30), GT + 70); return; }
      if (pp > OB + 50 && (x > 0.17 || (h.zoneT > 3 && x > 0.08))) { holdOn(m); return; }
      var bp = bestPass(m, h, true), fo = frontOpp(m, h);
      if (bp && b.cd <= 0 && ((dO < 40 && bp.v > -8) || (bp.v > 62 && h.holdT > 0.5) || h.holdT > 4)) { m.inp.jx = m.inp.jy = 0; var d0 = dist(h, bp.to); I.jx = (bp.to.x - h.x) / d0; I.jy = (bp.to.y - h.y) / d0; tap(m); b.cd = 0.3; return; }
      if (fo && fo.d < 34 && h.dekeCd <= 0) { swipe(m, h.x > fo.o.x ? 1 : -1, -0.6); return; }
      var tx = pp > OB ? CX + (h.x >= CX ? 40 : -40) : h.x + (fo && fo.d < 70 ? (h.x > fo.o.x ? 40 : -40) : 0); go(cl(tx, 40, 280), pp > OB ? GT + 92 : h.y - 100); return; }
    if (c === 'mate') { if (st === 'rush') { go(CX, GT + 60); if (b.cd <= 0) { tap(m); b.cd = 0.8; } if (prog(0, pk.y) < OB && pp > OB - 14) go(h.x, BT + 16); return; }
      go(h.ax, h.ay, true); var cr = pk.own; if (cr && b.cd <= 0 && pp > OB + 40 && lane(m, pk.x, pk.y, h.x, h.y, 0, PASSV) > 6 && xg(m, 0, h.x, h.y) > 0.12) { tap(m); b.cd = 1; }
      if (pk.mode === 'pass' && pk.to === h) { go(pk.x + pk.vx * 0.15, pk.y + pk.vy * 0.15); if (pp > OB + 50 && xg(m, 0, h.x, h.y) > 0.15) holdOn(m); } else if (m.hold > 0) m.hold = 0; return; }
    if (c !== 'opp' && m.hold > 0) m.hold = 0;
    if (c === 'opp') { var cr2 = pk.own || pk.to; if (!cr2 || cr2.gk) { if (m.hold > 0) m.hold = 0; go(h.ax, h.ay, true); return; } var d = dist(h, pk);
      if (st === 'rush') { if (m.hold > 0) m.hold = 0; go(pk.x, pk.y); if (d < 46 && b.cd <= 0) { tap(m); b.cd = 0.55; } else if (d > 44 && d < 95 && h.dashCd <= 0) swipe(m, cr2.x - h.x, cr2.y - h.y); return; }
      var my = m.pl[NT + 1];
      if (cr2 === my || (m.err && d < 160)) { if (m.hold > 0) m.hold = 0; var ux = CX - cr2.x, uy = GB - cr2.y, ul = hyp(ux, uy) || 1; go(cr2.x + ux / ul * 21 + cr2.vx * 0.12, cr2.y + uy / ul * 21 + cr2.vy * 0.12); if (d < 44) b.t += dt; else b.t = 0;
        if (b.cd <= 0 && pk.own === cr2 && (((cr2.tele > 0 || cr2.act === 'wind') && d < 31) || (d < 25 && b.t > 0.35))) { tap(m); b.cd = 0.7; b.t = 0; } }
      else { var mx = my.x + (CX - my.x) * 0.2 + (pk.x - my.x) * 0.14, myy = my.y + (GB - my.y) * 0.2 + (pk.y - my.y) * 0.14; if (prog(0, my.y) > RED + 50) { mx = h.ax; myy = h.ay; } go(mx, myy, true); if (hyp(mx - h.x, myy - h.y) < 16 && pk.own) holdOn(m); else if (m.hold > 0) m.hold = 0; } return; }
    if (st === 'rush' || m.chH) { var tt = Math.min(0.4, dist(h, pk) / 200); go(pk.x + pk.vx * tt, pk.y + pk.vy * tt); if (dist(h, pk) < POKE - 4 && b.cd <= 0) { tap(m); b.cd = 0.4; } } else go(h.ax, h.ay, true);
  }
  function match(style, o) { o = o || {}; o.bot = style; var m = mk(o), n = 0; while (m.ph !== 'end' && n++ < 200000) step(m, 1 / 60); var r = result(m); r.steps = n; r.sec = m.T; return r; }
  function sim(n, style, o) {
    var a = { n: n, w: 0, d: 0, l: 0, gf: 0, ga: 0, sh: [0, 0], sog: [0, 0], hg: 0, ha: 0, steal: 0, miss: 0, give: 0, ret: 0, retFail: 0, touch: 0, stuck: 0, bGF: 0, bGA: 0, off: 0, ice: 0, why: {}, mine: 0, zero: 0, max: 0, ot: 0, fow: 0, fo: 0, list: [] }, i;
    for (i = 0; i < n; i++) { var oo = {}, k; for (k in (o || {})) oo[k] = o[k]; oo.seed = (o && o.seed || 1000) + i * 7919; var r = match(style, oo), s = r.st; if (r.win) a.w++; else if (r.draw) a.d++; else a.l++; a.gf += r.sc[0]; a.ga += r.sc[1]; a.sh[0] += s.shots[0]; a.sh[1] += s.shots[1]; a.sog[0] += s.sog[0]; a.sog[1] += s.sog[1];
      a.hg += s.hg; a.ha += s.ha; a.steal += s.steal; a.miss += s.pokeMiss + s.chkMiss; a.give += s.give; a.ret += s.ret; a.retFail += s.retFail; a.touch += s.touch; a.mine += s.mine; a.stuck += s.stuck; a.bGF += s.benchGF; a.bGA += s.benchGA; a.off += s.off; a.ice += s.ice; a.fow += s.fow; a.fo += s.fo; if (r.ot) a.ot++;
      s.why.forEach(function (w) { a.why[w] = (a.why[w] || 0) + 1; }); if (r.sc[0] + r.sc[1] === 0) a.zero++; a.max = Math.max(a.max, r.sc[0] + r.sc[1]); a.list.push(r.sc[0] + ':' + r.sc[1]); }
    return a; }

  var M3 = { tune: tune, mk: mk, step: step, sim: sim, match: match, result: result, rng: rng, tap: tap, holdOn: holdOn, holdOff: holdOff, swipe: swipe, ctx: ctx, focus: focus, xg: xg, poss: poss, prog: prog, heroOn: heroOn,
    K: { W: W, L: L, GT: GT, GB: GB, CX: CX, CY: CY, BT: BT, BB: BB, GHW: GHW, HOT: HOT, COOL: COOL, SHIFT: SHIFT, SHIFTMAX: SHIFTMAX, BENCH: BENCH, BENCHK: BENCHK, PER: PER, RET: RET, D8: D8, HK: HK, OB: OB, OBL: OBL, ROLE: ROLE } };
  /* ---------- картинка, пальцы, звук: только в браузере ---------- */
  var WHY = { bench: 'Ты был на скамейке.', give: 'Твоя потеря, и ты не успел вернуться.', lost: 'У тебя отобрали шайбу, и ты не успел вернуться.', poke: 'Ты бросился в отбор и проехал мимо.', check: 'Ты пошёл в силовой и промахнулся.', man: 'Забил твой игрок: ты его отпустил.', duel: 'Забил твой игрок: ты был рядом, но не помешал.', beaten: 'Твой игрок ушёл от тебя, партнёр бросил своего и не успел.', lane: 'Пас отдал твой игрок: линию ты не перекрыл.', team: 'Пятёрка не удержала. Твоей ошибки тут нет.' };
  var WHYS = { bench: 'был на скамейке', give: 'потеря и не вернулся', lost: 'отобрали и не вернулся', poke: 'бросился в отбор, мимо', check: 'силовой мимо', man: 'отпустил своего', duel: 'свой пробил из-под тебя', beaten: 'свой ушёл от тебя', lane: 'не перекрыл пас своего', team: 'ошибки Малого нет' };
  function run3x3m(o) {
    var mount = o.mount, m = null, cv = document.createElement('canvas'), cx = cv.getContext('2d'), VH = 560, Z = 2, cssW = 320, cssH = 560, cam = CY - 280, raf = 0, last = 0, acc = 0, dead = false, T = 0;
    var A = o.art, atlas = null, atlas2 = null, rink = null, joy = null, act = null, keys = {}, fl = [], ban = null, fx = [], AC = null, stat = { frames: 0, ms: 0, worst: 0, t0: 0 }, over = null;
    mount.innerHTML = ''; mount.style.position = 'relative'; cv.style.cssText = 'display:block;width:100%;height:100%;image-rendering:pixelated;touch-action:none'; mount.appendChild(cv);
    function sndOn() { return typeof o.sound === 'function' ? o.sound() : o.sound !== false; }
    function beep(f, d, type, v, sl) { if (!sndOn()) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var os = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; os.type = type || 'square'; os.frequency.setValueAtTime(f, t); if (sl) os.frequency.exponentialRampToValueAtTime(sl, t + d); g.gain.setValueAtTime(v || 0.05, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); os.connect(g); g.connect(AC.destination); os.start(t); os.stop(t + d); } catch (e) {} }
    function fit() { var r = mount.getBoundingClientRect(); cssW = Math.max(200, r.width); cssH = Math.max(300, r.height); VH = cl(Math.round(W * cssH / cssW), 420, 780); Z = cl(Math.ceil(cssW * (window.devicePixelRatio || 1) / W), 1, 3); cv.width = W * Z; cv.height = VH * Z; cx.imageSmoothingEnabled = false; }
    function load(cb) { var im = new Image(); im.onload = function () { atlas = im; try { var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; var x = c.getContext('2d'); x.drawImage(im, 0, 0); var id = x.getImageData(0, 0, c.width, c.height), d = id.data, i;
          for (i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; if (d[i] === 0x17 && d[i + 1] === 0xa7 && d[i + 2] === 0xb8) { d[i] = 0xe4; d[i + 1] = 0x3b; d[i + 2] = 0x44; } else if (d[i] === 0x0b && d[i + 1] === 0x5f && d[i + 2] === 0x6b) { d[i] = 0x9e; d[i + 1] = 0x28; d[i + 2] = 0x35; } else if (d[i] === 0x2c && d[i + 1] === 0xe8 && d[i + 2] === 0xf5) { d[i] = 0xfe; d[i + 1] = 0xae; d[i + 2] = 0x34; } }
          x.putImageData(id, 0, 0); atlas2 = c; } catch (e) { atlas2 = im; }
        var q = A.map.rink_long; if (q) { rink = document.createElement('canvas'); rink.width = W; rink.height = L; var rx = rink.getContext('2d'); rx.drawImage(im, q[0], q[1], W, 360, 0, 0, W, 360); rx.drawImage(im, q[0], q[1] + 480, W, 160, 0, 360, W, 160); rx.save(); rx.translate(0, L); rx.scale(1, -1); rx.drawImage(im, q[0], q[1], W, 360, 0, 0, W, 360); rx.restore(); rx.fillStyle = '#2a7fc4'; rx.fillRect(8, BT - 1, W - 16, 2); rx.fillRect(8, BB - 1, W - 16, 2); }
        cb(); }; im.onerror = function () { cb(); }; im.src = A.src; }
    function spr(a, n, k, x, y) { var q = A.map[n]; if (!q || !a) return false; var nf = Math.max(1, Math.round(q[2] / 64)); k = cl(k | 0, 0, nf - 1); cx.drawImage(a, q[0] + k * 64, q[1], 64, 64, Math.round(x) - (q[4] || 32), Math.round(y) - 61, 64, 64); return true; }
    function nfr(n) { var q = A.map[n]; return q ? Math.max(1, Math.round(q[2] / 64)) : 1; }
    function pic(n, x, y, fw, k) { var q = A.map[n]; if (!q || !atlas) return; var w = fw || q[2]; cx.drawImage(atlas, q[0] + (k || 0) * w, q[1], w, q[3], Math.round(x), Math.round(y), w, q[3]); }
    function txt(s, x, y, c, f, al) { cx.font = f || '8px "Press Start 2P", monospace'; cx.textAlign = al || 'center'; cx.fillStyle = '#181425'; cx.fillText(s, x + 1, y + 1); cx.fillStyle = c || '#fff'; cx.fillText(s, x, y); }
    function body(s, x, y, c, al, sz) { txt(s, x, y, c, (sz || 15) + 'px "Handjet", "Arial Narrow", sans-serif', al); }
    function wrap(s, x, y, c, mw, lh) { cx.font = '15px "Handjet", "Arial Narrow", sans-serif'; var ws = s.split(' '), ln = '', i; for (i = 0; i < ws.length; i++) { var t = ln ? ln + ' ' + ws[i] : ws[i]; if (cx.measureText(t).width > mw && ln) { body(ln, x, y, c); y += lh || 15; ln = ws[i]; } else ln = t; } if (ln) body(ln, x, y, c); return y; }
    function start() { m = mk({ off: o.off, ice: o.ice, manner: o.manner, view: true, bot: o.bot, seed: o.seed }); cam = CY - VH / 2; fl = []; fx = []; ban = null; over = null; acc = 0; stat = { frames: 0, ms: 0, worst: 0, t0: performance.now() }; api.m = m; if (ov) { ov.remove(); ov = null; } }
    function say(s, p, c, big) { fl.push({ s: s, x: p.x, y: p.y - 58, c: c || '#fee761', t: 0, big: big }); }
    function events() { var i, e, h = m.hero; for (i = 0; i < m.evq.length; i++) { e = m.evq[i];
        if (e.k === 'shot') { beep(180, 0.09, 'sawtooth', 0.07, 60); }
        else if (e.k === 'pass') beep(520, 0.04, 'square', 0.03);
        else if (e.k === 'rcv') beep(380, 0.03, 'square', 0.025);
        else if (e.k === 'save') { beep(120, 0.12, 'triangle', 0.08); say('СЕЙВ', e.a, '#c0cbdc'); }
        else if (e.k === 'post') { beep(1400, 0.2, 'triangle', 0.06); say('ШТАНГА!', m.puck, '#fff'); }
        else if (e.k === 'board') beep(90, 0.04, 'triangle', 0.04);
        else if (e.k === 'steal') { beep(700, 0.06, 'square', 0.04); if (e.a.hero && heroOn(m)) say('ОТБОР!', e.a, '#63c74d', 1); }
        else if (e.k === 'hit') { beep(70, 0.15, 'sawtooth', 0.09); say('СИЛОВОЙ!', e.a, '#63c74d', 1); }
        else if (e.k === 'miss') { if (e.a.hero && heroOn(m)) { say('МИМО!', e.a, '#e43b44', 1); beep(200, 0.12, 'sawtooth', 0.04, 90); } }
        else if (e.k === 'cut') { if (e.a.hero && heroOn(m)) say('ПЕРЕХВАТ!', e.a, '#63c74d', 1); }
        else if (e.k === 'block') { if (e.a.hero && heroOn(m)) say('БЛОК!', e.a, '#63c74d', 1); beep(100, 0.06, 'triangle', 0.06); }
        else if (e.k === 'err') { say(e.a === 'poke' || e.a === 'check' ? 'ПРОЕХАЛ МИМО: НАЗАД!' : 'ПОТЕРЯ: НАЗАД!', h, '#e43b44', 1); beep(240, 0.2, 'square', 0.05, 160); }
        else if (e.k === 'ret') { say('ВЕРНУЛСЯ!', h, '#63c74d', 1); beep(660, 0.1, 'square', 0.04, 880); }
        else if (e.k === 'retFail') say('НЕ УСПЕЛ', h, '#e43b44', 1);
        else if (e.k === 'call') say('ДАЙ!', h, '#fff');
        else if (e.k === 'early') say('РАНО!', h, '#e43b44', 1);
        else if (e.k === 'fo') { beep(300, 0.05, 'square', 0.04); if (heroOn(m)) say(e.a === 0 ? 'ВЫИГРАЛ!' : 'ПРОИГРАЛ', h, e.a === 0 ? '#63c74d' : '#c0cbdc'); }
        else if (e.k === 'wh') { beep(2300, 0.35, 'square', 0.05, 2000); ban = { s: e.a, s2: m.whMe ? 'Это твой.' : '', t: 1.1, c: '#fee761' }; }
        else if (e.k === 'horn') { beep(160, 0.8, 'sawtooth', 0.08); ban = { s: m.per >= 3 ? 'ОВЕРТАЙМ' : 'ПЕРЕРЫВ', s2: m.per >= 3 ? 'Играем до гола, одна минута.' : 'Дед: ' + m.ded, t: 2.6, c: '#fee761' }; }
        else if (e.k === 'goal') { beep(440, 0.5, 'square', 0.07, e.a === 0 ? 990 : 150); var by = m.goalBy; ban = { s: e.a === 0 ? 'ГОЛ!' : 'ПРОПУСТИЛИ', c: e.a === 0 ? '#fee761' : '#e43b44', t: 2, s2: e.a === 0 ? (!heroOn(m) ? 'Забили без тебя.' : by && by.hero ? 'Твой гол!' : m.as && m.as.hero ? 'Твоя передача!' : 'Забили партнёры.') : WHY[e.b] || '' }; fx.push({ x: m.puck.x, y: e.a === 0 ? GT - 10 : GB + 10, t: 0 }); }
        else if (e.k === 'bench') { beep(500, 0.08, 'square', 0.04, 300); }
        else if (e.k === 'on') { say('НА ЛЁД!', h, '#fee761', 1); beep(300, 0.08, 'square', 0.04, 500); }
        else if (e.k === 'end') finish(); }
      m.evq.length = 0; }
    /* --- рисование --- */
    function figure(p) {
      var a = p.t === 0 ? atlas : atlas2, d = D8[p.d8], set = p.hero && heroOn(m) ? 'hero' : p.t === 0 && p.role === 0 ? 'b' : 'f', pre = 'ice_' + set + '_', n, k = 0, sp = hyp(p.vx, p.vy), y = p.y + 3;
      if (p.gk && p.t === 1 && p.poseT > 0 && A.map['goalie_base_' + p.pose]) { var gq = A.map['goalie_base_' + p.pose]; cx.drawImage(a, gq[0], gq[1], 62, 52, Math.round(p.x) - 31, Math.round(p.y) + 6 - 52, 62, 52); return; }
      if (p.gk) { var dd = p.t === 0 ? (p.face < 0 ? 'nw' : p.face > 0 ? 'ne' : 'n') : (p.face < 0 ? 'sw' : p.face > 0 ? 'se' : 's'), mv = p.mv > 0; n = 'goalie_base_' + (mv ? 'move' : 'stand') + '_' + dd; spr(a, n, mv ? Math.floor(T * 9) % 4 : 0, p.x, p.y + (p.t === 0 ? 14 : 6)); return; }
      if (p.act === 'wind' || (p.hero && m.hold > 0.17 && m.puck.own === p && heroOn(m))) { n = pre + 'shot_' + d; k = nfr(n) > 6 ? 5 : 1; }
      else if (p.act === 'shot') { n = pre + 'shot_' + d; var nn = nfr(n), b0 = nn > 6 ? 6 : 2; k = b0 + Math.min(nn - 1 - b0, Math.floor((1 - p.actT / 0.3) * (nn - b0))); }
      else if (p.act === 'pass' || p.act === 'poke') { n = pre + 'pass_' + d; k = p.act === 'poke' ? 2 : Math.min(3, Math.floor((0.36 - p.actT) / 0.09)); }
      else if (p.act === 'joy') { n = pre + 'joy_' + d; k = 1 + Math.floor(T * 11 + p.i) % 9; }
      else if (p.down > 0 || p.commit > 0 || p.brake > 0) { n = pre + 'stop_' + d; k = p.brake > 0 && p.commit <= 0 && p.down <= 0 ? Math.min(4, Math.floor((0.3 - p.brake) / 0.06)) : 3; }
      else { n = pre + 'skate_' + d; k = sp > 20 ? Math.floor(T * 1000 / 70 + p.i * 5) % 16 : 0; }
      if (!spr(a, n, k, p.x, y)) spr(a, pre + 'skate_' + d, 0, p.x, y);
    }
    function ring(p) { var me = p.hero && heroOn(m), c = me ? '#fee761' : p.t === 0 ? '#2ce8f5' : '#e43b44'; cx.strokeStyle = c; cx.globalAlpha = me ? 1 : m.puck.own === p ? 0.9 : 0.5; cx.lineWidth = me ? 2 : 1; cx.beginPath(); cx.ellipse(p.x, p.y + 1, me ? 12 : 10, me ? 6 : 5, 0, 0, 6.3); cx.stroke(); if (me) { cx.beginPath(); cx.ellipse(p.x, p.y + 1, 16, 8, 0, 0, 6.3); cx.globalAlpha = 0.45 + 0.3 * Math.sin(T * 6); cx.stroke(); } cx.globalAlpha = 1; }
    function arrowUp(x, y, c, up, s) { cx.fillStyle = '#181425'; cx.beginPath(); cx.moveTo(x, y + (up ? -s - 2 : s + 2)); cx.lineTo(x - s - 1, y + (up ? 2 : -2)); cx.lineTo(x + s + 1, y + (up ? 2 : -2)); cx.fill(); cx.fillStyle = c; cx.beginPath(); cx.moveTo(x, y + (up ? -s : s)); cx.lineTo(x - s + 1, y); cx.lineTo(x + s - 1, y); cx.fill(); }
    function draw() {
      var pk = m.puck, h = m.hero, i, p, on = heroOn(m), cool = m.heat < COOL, hot = m.heat >= HOT;
      cx.setTransform(Z, 0, 0, Z, 0, 0); cx.fillStyle = '#181425'; cx.fillRect(0, 0, W, VH);
      var cy = Math.round(cam); cx.save(); cx.translate(0, -cy);
      if (rink) cx.drawImage(rink, 0, 0); else { cx.fillStyle = '#dfe9f5'; cx.fillRect(0, 0, W, L); }
      if (cy < 0) { pic('ar_shkola_crowd_calm', 0, -64); pic('ar_shkola_board_top', 0, -8); }
      // подсказки холодной головы: куда соперник отдаст и начало его финта
      var c = pk.own; if (on && cool && c && c.t === 1 && !c.gk && c.pt) { cx.strokeStyle = 'rgba(228,59,68,.55)'; cx.lineWidth = 1; cx.setLineDash([3, 4]); cx.beginPath(); cx.moveTo(pk.x, pk.y); cx.lineTo(c.pt.x, c.pt.y); cx.stroke(); cx.setLineDash([]); }
      // прицел броска
      if (on && pk.own === h && m.hold > 0.17) { var f = focus(m), d = hyp(CX - pk.x, GT - pk.y), sg = (5 + d * 0.065) * (1.9 - 1.25 * f) * (hot ? 1.5 : 1) * 1.3, ax = CX + m.aim * (GHW + 4); cx.strokeStyle = f >= 1 ? '#fee761' : hot ? '#e43b44' : '#ffffff'; cx.globalAlpha = 0.8; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(pk.x, pk.y); cx.lineTo(ax - sg, GT); cx.moveTo(pk.x, pk.y); cx.lineTo(ax + sg, GT); cx.stroke(); cx.globalAlpha = 1; cx.fillStyle = cx.strokeStyle; cx.fillRect(ax - sg, GT - 2, sg * 2, 2); }
      if (on && m.hold > 0.17 && pk.own !== h) { cx.strokeStyle = '#fee761'; cx.globalAlpha = 0.6; cx.lineWidth = 1; cx.beginPath(); cx.arc(h.x, h.y - 2, 21, 0, 6.3); cx.stroke(); cx.globalAlpha = 1; }
      for (i = 0; i < NP; i++) if (!m.pl[i].gk) ring(m.pl[i]);
      var my = m.pl[NT + 1]; if (on && !hot && poss(m) === 1) { cx.strokeStyle = '#fee761'; cx.lineWidth = 1; cx.setLineDash([3, 3]); cx.beginPath(); cx.ellipse(my.x, my.y + 1, 14, 7, 0, 0, 6.3); cx.stroke(); cx.setLineDash([]); txt('ТВОЙ', my.x, my.y + 16, '#fee761', '6px "Press Start 2P", monospace'); }
      var ord = m.pl.slice().sort(function (a, b) { return a.y - b.y; }), pd = false;
      for (i = 0; i < NP; i++) { p = ord[i]; if (!pd && pk.y < p.y - 1 && !(pk.own === p)) { puck(); pd = true; } figure(p); if (pk.own === p && !pd) { puck(); pd = true; } }
      if (!pd) puck();
      for (i = 0; i < NP; i++) { p = m.pl[i]; if (p.tele > 0 && on && cool) txt('!', p.x, p.y - 56, '#e43b44', '10px "Press Start 2P", monospace'); if (p.act === 'poke' && p.t === 1 && on && cool && pk.own === h) txt('!', p.x, p.y - 56, '#feae34'); if (p.act === 'wind' && p.t === 1 && on && cool) txt('БРОСОК!', cl(p.x, 40, W - 40), p.y - 56, '#e43b44', '7px "Press Start 2P", monospace'); }
      if (on) arrowUp(h.x, h.y - 56 - Math.round(Math.abs(Math.sin(T * 5)) * 2), '#fee761', false, 5);
      for (i = fx.length - 1; i >= 0; i--) { var g = fx[i]; g.t += 1 / 60; var k = Math.floor(g.t / 0.07); if (k > 11) { fx.splice(i, 1); continue; } pic('fx_goal', g.x - 32, g.y - 32, 64, k); }
      for (i = fl.length - 1; i >= 0; i--) { var q = fl[i]; q.t += 1 / 60; if (q.t > 1.1) { fl.splice(i, 1); continue; } cx.globalAlpha = q.t > 0.8 ? (1.1 - q.t) / 0.3 : 1; txt(q.s, cl(q.x, 44, W - 44), q.y - q.t * 16, q.c, q.big ? '8px "Press Start 2P", monospace' : '6px "Press Start 2P", monospace'); cx.globalAlpha = 1; }
      cx.restore();
      // стрелки: кто за краем экрана
      for (i = 0; i < NP; i++) { p = m.pl[i]; if (p.gk) continue; var sy = p.y - cy, me = p.hero && on; if (sy < 44) arrowUp(cl(p.x, 12, W - 12), 52, me ? '#fee761' : p.t === 0 ? '#2ce8f5' : '#e43b44', true, me ? 6 : 4); else if (sy > VH + 30) arrowUp(cl(p.x, 12, W - 12), VH - 26, me ? '#fee761' : p.t === 0 ? '#2ce8f5' : '#e43b44', false, me ? 6 : 4); }
      hud(); }
    function puck() { var pk = m.puck; cx.fillStyle = 'rgba(24,20,37,.35)'; cx.fillRect(Math.round(pk.x) - 4, Math.round(pk.y) - 1, 9, 4); cx.fillStyle = '#181425'; cx.fillRect(Math.round(pk.x) - 4, Math.round(pk.y) - 3, 8, 4); cx.fillStyle = '#3a4466'; cx.fillRect(Math.round(pk.x) - 3, Math.round(pk.y) - 3, 6, 1); }
    function bar(x, y, w, v, c, lab) { cx.fillStyle = '#181425'; cx.fillRect(x, y, w, 5); cx.fillStyle = c; cx.fillRect(x + 1, y + 1, Math.round((w - 2) * cl(v, 0, 1)), 3); txt(lab, x, y - 2, '#c0cbdc', '6px "Press Start 2P", monospace', 'left'); }
    function hud() {
      var h = m.hero, on = heroOn(m), hot = m.heat >= HOT, cool = m.heat < COOL, c = ctx(m), s;
      cx.fillStyle = 'rgba(24,20,37,.86)'; cx.fillRect(0, 0, W, 41);
      txt('МЫ ' + m.sc[0] + ':' + m.sc[1] + ' ОНИ', 8, 14, '#fff', '8px "Press Start 2P", monospace', 'left');
      var sec = Math.ceil(m.clock); txt((m.per > 3 ? 'ОТ ' : 'П' + m.per + ' ') + Math.floor(sec / 60) + ':' + (sec % 60 < 10 ? '0' : '') + sec % 60, W - 56, 14, m.clock < 10 ? '#e43b44' : '#fee761', '8px "Press Start 2P", monospace', 'right');
      bar(8, 31, 96, m.heat, hot ? '#e43b44' : cool ? '#2ce8f5' : '#feae34', hot ? 'ГОЛОВА КИПИТ' : cool ? 'ГОЛОВА ХОЛОДНАЯ' : 'ГОЛОВА');
      bar(122, 31, 76, m.trust, '#63c74d', 'ДОВЕРИЕ');
      bar(216, 31, 96, on ? 1 - h.shT / SHIFT : 1 - m.bench / BENCH, on ? '#fee761' : '#5a6988', on ? (h.shT >= SHIFT ? 'СМЕНА В ПАУЗУ' : 'СИЛЫ') : 'ОТДЫХ');
      if (m.err && on) { var e = m.err; cx.fillStyle = 'rgba(228,59,68,.9)'; cx.fillRect(60, 46, 200, 20); cx.fillStyle = '#181425'; cx.fillRect(62, 61, 196, 3); cx.fillStyle = '#fee761'; cx.fillRect(62, 61, Math.round(196 * cl(e.t / RET, 0, 1)), 3); txt('ВЕРНИСЬ НАЗАД! ' + Math.max(0, e.t).toFixed(1), W / 2, 58, '#fff', '7px "Press Start 2P", monospace'); }
      if (!on) { cx.fillStyle = 'rgba(24,20,37,.93)'; cx.fillRect(0, VH - 150, W, 96); txt('СКАМЕЙКА  ▶▶', W / 2, VH - 132, '#fee761'); body('Игра идёт без тебя. Голова остывает.', W / 2, VH - 114, '#c0cbdc'); txt('ДЕД:', W / 2, VH - 96, '#feae34', '6px "Press Start 2P", monospace'); wrap(m.ded, W / 2, VH - 80, '#fff', 290); }
      if (ban) { cx.fillStyle = 'rgba(24,20,37,.8)'; cx.fillRect(0, VH * 0.36 - 26, W, ban.s2 ? 60 : 40); txt(ban.s, W / 2, VH * 0.36, ban.c, '14px "Press Start 2P", monospace'); if (ban.s2) wrap(ban.s2, W / 2, VH * 0.36 + 20, '#fff', 300); }
      if (m.ph === 'face' && on) { txt(m.foWhy || 'ВБРАСЫВАНИЕ', W / 2, VH * 0.36 - 44, '#fff', '7px "Press Start 2P", monospace'); body(m.foEarly ? 'Рано нажал: это вбрасывание проиграно.' : 'Жди шайбу и сразу жми правым пальцем.', W / 2, VH * 0.36 - 30, m.foEarly ? '#e43b44' : '#c0cbdc'); }
      if (m.fo && on && !m.foEarly) txt('ЖМИ!', W / 2, VH * 0.36 - 40, '#fee761', '14px "Press Start 2P", monospace');
      // что сейчас делает правый палец
      s = c === 'puck' ? 'ТАП: ПАС · ДЕРЖИ: БРОСОК · МАЗОК: ФИНТ' : c === 'mate' ? 'ТАП: ДАЙ ПАС · ДЕРЖИ: С ЛЁТА · МАЗОК: РЫВОК' : c === 'opp' ? 'ТАП: ТЫЧОК · ДЕРЖИ: ЛИНИЯ ПАСА · МАЗОК: СИЛОВОЙ' : c === 'loose' ? 'ТАП: ДОСТАТЬ ШАЙБУ · МАЗОК: РЫВОК' : c === 'face' ? 'ТАП В МОМЕНТ ВБРАСЫВАНИЯ' : '';
      if (s) { cx.fillStyle = 'rgba(24,20,37,.7)'; cx.fillRect(0, VH - 18, W, 18); txt(s, W / 2, VH - 6, c === 'opp' ? '#ff9aa0' : c === 'puck' ? '#fee761' : '#ffffff', '6px "Press Start 2P", monospace'); }
      if (joy) { var jx = (joy.x0 - rect.left) / cssW * W, jy = (joy.y0 - rect.top) / cssH * VH; cx.strokeStyle = 'rgba(255,255,255,.35)'; cx.lineWidth = 1; cx.beginPath(); cx.arc(jx, jy, 22, 0, 6.3); cx.stroke(); cx.fillStyle = 'rgba(254,231,97,.55)'; cx.beginPath(); cx.arc(jx + m.inp.jx * 20, jy + m.inp.jy * 20, 8, 0, 6.3); cx.fill(); }
    }
    /* --- итог --- */
    var ov = null;
    function finish() { if (over) return; over = result(m); var r = over, s = r.st, cnt = {}, i, why = ''; s.why.forEach(function (w) { cnt[w] = (cnt[w] || 0) + 1; }); for (i in cnt) why += '<li>' + WHYS[i] + ': ' + cnt[i] + '</li>';
      ov = document.createElement('div'); ov.style.cssText = 'position:absolute;inset:0;background:rgba(24,20,37,.93);overflow:auto;padding:16px 14px;display:flex;flex-direction:column;gap:10px;font:19px Handjet,"Arial Narrow",sans-serif;color:#c0cbdc;letter-spacing:.03em';
      ov.innerHTML = '<div style="font:15px \'Press Start 2P\',monospace;color:' + (r.win ? '#fee761' : r.draw ? '#fff' : '#e43b44') + '">' + (r.win ? 'ПОБЕДА' : r.draw ? 'НИЧЬЯ' : 'ПОРАЖЕНИЕ') + (r.ot ? ' В ОВЕРТАЙМЕ' : '') + '</div><div style="font:22px \'Press Start 2P\',monospace;color:#fff">' + r.sc[0] + ' : ' + r.sc[1] + '</div>' +
        '<div id="m5-res" style="background:#262b44;box-shadow:inset 0 0 0 2px #3a4466;padding:10px;line-height:1.15">Малой: голов ' + s.hg + ', передач ' + s.ha + '<br>Отборов и перехватов: ' + (s.steal + s.cut) + ', мимо: ' + (s.pokeMiss + s.chkMiss) + '<br>Потерь: ' + s.give + ', успел вернуться: ' + s.ret + ', не успел: ' + s.retFail + '<br>Пропущено по твоей вине: ' + s.mine + ' из ' + s.why.length + '<br>Броски: мы ' + s.shots[0] + ', они ' + s.shots[1] + '<br>Голова в конце: ' + (r.heat >= HOT ? 'кипит' : r.heat < COOL ? 'холодная' : 'тёплая') + ', доверие ' + Math.round(r.trust * 100) + '%</div>' +
        (s.why.length ? '<div style="background:#262b44;box-shadow:inset 0 0 0 2px #3a4466;padding:10px;line-height:1.15">Пропущенные голы:<ul style="margin:4px 0 0;padding-left:20px">' + why + '</ul></div>' : '') + (r.draw ? '<div>Буллитов в пробе нет: ничья остаётся ничьей.</div>' : '') +
        '<button id="m5-again" type="button" style="min-height:58px;border:0;background:#fee761;color:#181425;font:13px \'Press Start 2P\',monospace;box-shadow:inset 0 -5px 0 #feae34">ЕЩЁ РАЗ</button><button id="m5-exit" type="button" style="min-height:44px;border:0;background:none;color:#c0cbdc;box-shadow:inset 0 0 0 2px #5a6988;font:19px Handjet,sans-serif">В МЕНЮ</button>';
      mount.appendChild(ov); ov.querySelector('#m5-again').addEventListener('click', function () { start(); if (o.onAgain) o.onAgain(); }); ov.querySelector('#m5-exit').addEventListener('click', function () { if (o.onExit) o.onExit(r); }); if (o.onDone) o.onDone(r); }
    /* --- пальцы и клавиши --- */
    var rect = { left: 0, top: 0 };
    function now() { return performance.now() / 1000; }
    function down(e) { e.preventDefault(); rect = cv.getBoundingClientRect(); if (AC && AC.state === 'suspended') AC.resume(); var left = (e.clientX - rect.left < cssW / 2) !== !!o.lefty;
      if (left && !joy) { joy = { id: e.pointerId, x0: e.clientX, y0: e.clientY }; } else if (!left && !act) { act = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t0: now(), held: false, sw: false }; } try { cv.setPointerCapture(e.pointerId); } catch (er) {} }
    function move(e) { if (joy && e.pointerId === joy.id) { var k = W / cssW; m.inp.jx = cl((e.clientX - joy.x0) * k / 30, -1, 1); m.inp.jy = cl((e.clientY - joy.y0) * k / 30, -1, 1); }
      else if (act && e.pointerId === act.id) { act.x = e.clientX; act.y = e.clientY; var dx = (act.x - act.x0) * W / cssW, dy = (act.y - act.y0) * W / cssW; if (!act.held && !act.sw && hyp(dx, dy) > 26 && now() - act.t0 < 0.22) { act.sw = true; swipe(m, dx, dy); } else if (act.held) m.aim = cl(dx / 42, -1, 1); } }
    function up(e) { if (joy && e.pointerId === joy.id) { joy = null; m.inp.jx = m.inp.jy = 0; } else if (act && e.pointerId === act.id) { var a = act; act = null; if (a.sw) return; if (a.held) holdOff(m); else tap(m); } }
    function actTick() { if (act && !act.held && !act.sw && now() - act.t0 >= 0.17) { act.held = true; holdOn(m); if (m.hold > 0 && m.hold < 0.17) m.hold = 0.17; } }
    function kd(e) { var k = e.key.toLowerCase(); if (keys[k]) return; keys[k] = 1; if (k === ' ' || k === 'j') { e.preventDefault(); if (!act) act = { id: 'k', x0: 0, y0: 0, x: 0, y: 0, t0: now(), held: false, sw: false, key: 1 }; } if (k === 'k' || k === 'shift') { var jx = m.inp.jx, jy = m.inp.jy; if (!jx && !jy) jy = -1; swipe(m, jx, jy); } }
    function ku(e) { var k = e.key.toLowerCase(); keys[k] = 0; if ((k === ' ' || k === 'j') && act && act.key) { var a = act; act = null; if (a.held) holdOff(m); else tap(m); } }
    function keyTick(dt) { if (joy) return; var x = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0), y = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0); if (x || y || m.inp.kb) { m.inp.jx = x; m.inp.jy = y; m.inp.kb = !!(x || y); } if (act && act.key && act.held && m.puck.own === m.hero) m.aim = cl(m.aim + x * dt * 2.6, -1, 1); }
    function loop(t) { if (dead) return; raf = requestAnimationFrame(loop); var dt = Math.min(0.05, (t - last) / 1000 || 0); last = t; var t0 = performance.now(); T += dt;
      if (!o.bot) { actTick(); keyTick(dt); } acc += dt * (m.bench > 0 ? BENCHK : 1) * (o.speed || 1); var n = 0; while (acc >= 1 / 60 && n++ < 240) { step(m, 1 / 60); acc -= 1 / 60; if (ban && (ban.t -= 1 / 60) <= 0) ban = null; events(); if (m.ph === 'end') break; }
      var hy = m.hero.y, py = m.puck.y + m.puck.vy * 0.12, ty = heroOn(m) ? cl(hy * 0.55 + py * 0.45 - VH * 0.5, hy - VH + 96, hy - 120) : py - VH * 0.5; ty = cl(ty, -64, L - VH + 20); cam += (ty - cam) * Math.min(1, dt * 5); draw();
      var ms = performance.now() - t0; stat.frames++; stat.ms += ms; if (ms > stat.worst) stat.worst = ms; }
    var api = { m: null, stop: function () { dead = true; cancelAnimationFrame(raf); window.removeEventListener('resize', fit); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); mount.innerHTML = ''; }, stat: function () { var s = (performance.now() - stat.t0) / 1000; return { fps: stat.frames / s, ms: stat.ms / Math.max(1, stat.frames), worst: stat.worst, frames: stat.frames }; }, view: function () { return { VH: VH, Z: Z, cam: cam, cssW: cssW, cssH: cssH, over: !!over, art: !!atlas, rink: !!rink }; }, restart: start };
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); window.addEventListener('resize', fit); window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    fit(); start(); load(function () { if (dead) return; last = performance.now(); raf = requestAnimationFrame(loop); });
    return api;
  }
  M3.run = run3x3m; if (typeof window !== 'undefined') window.run3x3m = run3x3m;
  if (typeof module !== 'undefined' && module.exports) module.exports = M3; else root.M3 = M3;
})(typeof window !== 'undefined' ? window : this);
