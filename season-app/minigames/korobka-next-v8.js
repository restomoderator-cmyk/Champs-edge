/* ---------- Проба «Двор с коробкой» (22.12.2026): дворовый хоккей 3 на 3 в хоккейной коробке. Отдельный модуль: игру и нынешний дворовый 3 на 3 не трогает ----------
   Из нынешнего двора (3na3-next.js) взяты дух и состав: ребята с характерами, двое партнёров из пяти, серия из четырёх команд, снежок, шапка на глаза, куча-мала, мама, собака, погода, наклейки, матч до 5 голов или до фонаря.
   Из пробы «матч с защитой» (3x3m-next.js) взяты идеи, код свой: у каждого свой соперник, «терпеть или бросаться», холодная и горячая голова, причина пропущенного гола, партнёры открываются.
   Новое: коробка с бортами (отскок, пас от борта, обводка через борт, прижать, перелететь через борт, шайба за бортом), место за воротами, у каждой команды свои ворота, управление кнопками.
   Сцена 320 на 608, лёд 24..296 на 100..566, наши (команда 0) атакуют вверх. Игроки: 0 Малой, 1 и 2 партнёры, 3..5 соперники, 6 и 7 вратари (только со «старшими»). Малой держит соперника 3: он «ТВОЙ».
   Вход: runKorobka(opts) -> { stop(), m, ... }. Для замеров: KOR.sim(n, style, tier, opts). Описание и замеры: docs/dvor-korobka-proba-22dec.md */
(function (root) {
  'use strict';
  var W = 320, H = 640, XL = 8, XR = 312, YT = 60, YB = 550, CX = 160, CY = 305, GLT = 72, GLB = 538, CORN = 30, GD = 12, BOT = 90;
  // версия 2: лёд во весь экран. Высота сцены H подгоняется под окно (540..720), ворота у самого борта
  function setBox(h) { H = Math.max(540, Math.min(720, Math.round(h || 640))); YB = H - BOT; CY = Math.round((YT + YB) / 2); GLT = YT + GD; GLB = YB - GD; }
  var FLY = 600, PASSV = 430, HSPEED = 158, BREATH = 0.9, HOT = 0.66, COOL = 0.33, PICK = 16, PICKH = 20, RECV = 20, RECVH = 24, TO = 5, LAMP = 150, FIN = 30;
  /* версия 5: ТЕМП. Общий множитель времени матча: 1 как в версии 4, 0.85 медленнее на 15%. Часы фонаря на экране идут по настоящим секундам */
  var TEMPO = 0.85;
  /* версия 8: SLOWK — во сколько раз игра замедляется в «момент решения» (холодная голова SLOW_C секунд настоящего времени, средняя SLOW_M, горячая: нет), не чаще раза в SLOW_CD секунд */
  var SLOWK = 0.4, SLOW_C = 0.6, SLOW_M = 0.35, SLOW_CD = 2.5, G_TAP1 = 0.22, G_WIND0 = 0.16, G_WIND = 0.35;
  var POKEN = 21, POKEF = 40, DASHCD = 3, DEKECD = 2.2;
  /* Команды серии. v скорость, err разброс броска (радианы), wind замах перед броском, teleP сколько видно пас заранее, pass охота пасовать, hold сколько держит шайбу до паса,
     steal удача тычка вплотную, pokeE пауза между тычками, deke как часто уходит финтом, thr с какого шанса бьёт, press как близко садится на игрока с шайбой, sag насколько свободный защитник оттянут к воротам,
     reach длина клюшки (у дворников метла), cut удача перехвата паса, rough толкается ли, guard как трудно отнять у него шайбу */
  var TIERS = [
    { id: 'own', name: 'СВОЙ ДВОР', short: 'СВОИ', goal: { kind: 'real', hw: 21, net: 1, gk: { sp: 74, a: 8, b: 13, c: 18, id: 'next1' } }, hi: 'Свои своих не жалеют. Играем!', win: 'Свой двор обыгран. Соседи уже лезут через борт.', lose: 'Свои обыграли. Бывает. Ещё раз?',
      how: 'В воротах соседский мальчишка: ловит плохо. Свои возятся с шайбой и почти не пасуют: дождись и отбирай вплотную.', stk: { id: 'kor_own', name: 'ДВА ВАЛЕНКА' },
      cfg: { v: 140, err: 0.15, wind: 0.45, teleP: 0.45, pass: 0.4, hold: 0.8, steal: 0.48, pokeE: 1.3, deke: 0.18, thr: 0.16, press: 26, sag: 0.9, reach: 9, cut: 0.4, rough: 0, guard: 0.12, pow: 0.85 } },
    { id: 'next', name: 'СОСЕДНИЙ ДВОР', short: 'СОСЕДИ', goal: { kind: 'real', hw: 21, net: 1, gk: { sp: 96, a: 8, b: 14, c: 19, id: 'next1' } }, hi: 'Ваша коробка будет наша.', win: 'Соседи ушли к себе. Коробка наша.', lose: 'Соседний двор сегодня сильнее.',
      how: 'Вратарь у них получше. Соседи играют в быстрый пас и показывают ложный: держи ОТБОР, перекрывай линию. Могут натянуть шапку на глаза.', stk: { id: 'kor_next', name: 'КОРОБКА НАША' },
      cfg: { v: 146, err: 0.085, wind: 0.42, teleP: 0.36, pass: 1.2, hold: 0.4, steal: 0.5, pokeE: 1.0, deke: 0.18, thr: 0.36, press: 22, sag: 0.74, reach: 10, cut: 0.7, rough: 0, guard: 0.34, pow: 0.9, fake: 0.25, hat: 1, patient: 0.5 } },
    { id: 'big', name: 'СТАРШИЕ РЕБЯТА', short: 'СТАРШИЕ', goal: { kind: 'real', hw: 21, net: 1, gk: { sp: 100, a: 8, b: 14, c: 19, id: 'gk' } }, hi: 'Малышня, на пять минут. Потом лёд наш.', win: 'Старшие молча ушли. Такого двор не видел.', lose: 'Старшие забрали лёд. Вернём.',
      how: 'В воротах настоящий вратарь: издалека ловит, бей вблизи, после паса поперёк или с лёта. Старшие идут напролом и толкают у борта.', stk: { id: 'kor_big', name: 'МАЛЫШНЯ СИЛЬНЕЕ' },
      cfg: { v: 155, err: 0.12, wind: 0.36, teleP: 0.3, pass: 0.5, hold: 0.7, steal: 0.65, pokeE: 0.9, deke: 0.28, thr: 0.2, press: 20, sag: 0.15, reach: 10, cut: 0.6, rough: 1, guard: 0.45, pow: 1.1, patient: 0.9 } },
    { id: 'jan', name: 'ДВОРНИКИ С МЁТЛАМИ', short: 'ДВОРНИКИ', goal: { kind: 'real', hw: 21, net: 1, gk: { sp: 72, a: 12, b: 17, c: 21, shov: 1, id: 'jan1' } }, hi: 'Нам лёд чистить. Проиграете: берёте лопаты!', win: 'Дворники сняли шапки. Лёд ваш до утра.', lose: 'Дворники победили. Лопаты в руки.',
      how: 'В воротах дворник с лопатой: широкий, но медленный. Раскачай его пасом поперёк. Мётлы у дворников длинные: пас напрямую перехватят, отдавай от борта.', stk: { id: 'kor_jan', name: 'ЗОЛОТАЯ МЕТЛА' },
      cfg: { v: 158, err: 0.075, wind: 0.3, teleP: 0.24, pass: 0.8, hold: 0.55, steal: 0.8, pokeE: 0.9, deke: 0.25, thr: 0.3, press: 20, sag: 0.6, reach: 15, cut: 0.8, rough: 0, guard: 0.52, pow: 1, sweep: 1, patient: 1 } }
  ];
  // ребята двора: характер к общим числам партнёра MATE
  var KIDS = {
    sht: { id: 'sht', name: 'ШТАНГА', what: 'шайбу не отнять, толкает через борт', tr: { guard: 0.5, strong: 1, v: 138, err: 0.12 } },
    val: { id: 'val', name: 'ВАЛЕНОК', what: 'сторож: стоит у ворот как шкаф', tr: { sag: 0.95, reach: 14, v: 126, cut: 0.85, thr: 0.5 } },
    push: { id: 'push', name: 'ПУШКА', what: 'бьёт сам, издалека и сильно', tr: { pow: 1.2, err: 0.11, pass: 0.2, thr: 0.17, hold: 0.9 } },
    rik: { id: 'rik', name: 'РИКОШЕТ', what: 'хитрит: пас от борта, точный бросок', tr: { err: 0.08, wall: 1, pass: 1, hold: 0.6 } },
    yula: { id: 'yula', name: 'ЮЛА', what: 'самая быстрая, сразу отдаёт', tr: { v: 168, steal: 0.7, pass: 1.1, hold: 0.55, guard: -0.1 } }
  };
  var IDS = ['sht', 'val', 'push', 'rik', 'yula'];
  var MATE = { v: 144, err: 0.14, wind: 0.36, teleP: 0.2, pass: 0.7, hold: 0.85, steal: 0.5, pokeE: 1.2, deke: 0.2, thr: 0.3, press: 22, sag: 0.4, reach: 11, cut: 0.6, rough: 0, guard: 0.15, pow: 1 };
  var WHY = { let: 'Забил твой: ты его отпустил.', near: 'Твой бросил у тебя из-под носа. Вплотную и тычок в замах.', pass: 'Пас отдал твой: линию не перекрыл.', lunge: 'Ты бросился и провалился. Терпи и тычь вплотную.',
    give: 'Ты потерял шайбу, отсюда и гол.', out: 'Тебя перекинули через борт: втроём против двоих.', pile: 'Из кучи-малы они встали первыми.', team: 'Твоей ошибки нет: не удержал ' };
  var WEATHER = { clear: 'ясно', snow: 'снегопад: шайба вязнет', frost: 'мороз: лёд скользкий' };

  function rng(s) { s = (s >>> 0) || 1; return function () { s += 0x6D2B79F5; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hyp(x, y) { return Math.sqrt(x * x + y * y); }
  function dist(a, b) { return hyp(a.x - b.x, a.y - b.y); }
  function gauss(m) { return (m.rnd() + m.rnd() + m.rnd() + m.rnd() - 2) * 0.87; }
  function seg(px, py, ax, ay, bx, by) { var dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? cl(((px - ax) * dx + (py - ay) * dy) / l, 0, 1) : 0; return hyp(px - ax - dx * t, py - ay - dy * t); }
  function ev(m, k, a, b) { if (m.view) m.evq.push({ k: k, a: a, b: b, T: m.T }); }

  /* ---------- ворота. t: чья команда их защищает. n смотрит за ворота (к торцевому борту), d вдоль створа ---------- */
  function mkGoal(t, sp) {
    var a = sp.tilt || 0, off = sp.off || 0, s = t ? 1 : -1;
    return { t: t, kind: sp.kind, hw: sp.hw, net: !!sp.net, dep: 10, cx: CX + off * s, cy: t ? GLT : GLB, dx: Math.cos(a) * s, dy: Math.sin(a) * s, nx: Math.sin(a) * s, ny: -Math.cos(a) * s, shift: 0 };
  }
  function gU(g, x, y) { return (x - g.cx) * g.dx + (y - g.cy) * g.dy; }
  function gS(g, x, y) { return (x - g.cx) * g.nx + (y - g.cy) * g.ny; }
  function gP(g, u, s) { return [g.cx + g.dx * u + g.nx * s, g.cy + g.dy * u + g.ny * s]; }

  /* ---------- матч ---------- */
  function mk(o) {
    o = o || {}; setBox(o.H); var ti = cl(o.tier | 0, 0, 3), T = TIERS[ti], pair = o.pair && o.pair.length === 2 && o.pair[0] !== o.pair[1] && KIDS[o.pair[0]] && KIDS[o.pair[1]] ? o.pair : ['sht', 'yula'], rest = IDS.filter(function (k) { return pair.indexOf(k) < 0; }), i, k;
    var m = { T: 0, ph: 'start', phT: 1.1, sc: [0, 0], tier: ti, tr: T, pl: [], gk: [null, null], G: [mkGoal(0, T.goal), mkGoal(1, T.goal)], rnd: o.rnd || rng(o.seed || (Date.now() & 0xffffff) + 1), view: !!o.view, bot: o.bot || '', evq: [],
      heat: 0.2, inp: { jx: 0, jy: 0 }, hold: 0, cover: false, one: false, callT: -9, help: [null, null], weather: WEATHER[o.weather] ? o.weather : 'clear', pile: null, pileCd: 8, dog: null, snow: 1, hats: 2, rude: 0, ball: null,
      t0: 0, stDown: null, tut: null, g1: !!o.g1, slowOn: !!o.slow, slowT: 0, slowCd: 0, slowK: 1, g: null, noPassT: -9, flipN: 0, hadP: false, RT: 0, jH: [], lastGive: -99, lastLunge: -99, lastOut: -99, lastPile: -99, decider: false, why: '', ms: '', plan: [], lastSh: null, idle: 0,
      st: { shots: [0, 0], touch: 0, poke: 0, pokeOk: 0, pokeMiss: 0, shove: 0, over: [0, 0], pass: [0, 0], passOk: [0, 0], bank: 0, cut: 0, steal: 0, hg: 0, ha: 0, why: [], mine: 0, outs: 0, pile: 0, stuck: 0, give: 0, sv: [0, 0], deke: 0, mg: 0, aDash: 0, aShove: 0, aDeke: 0, slowN: 0, slowSec: 0, burn: 0 } };
    for (i = 0; i < 6; i++) { var t = i < 3 ? 0 : 1, kk = i % 3, c = {}, id, nm;
      if (i === 0) { for (k in MATE) c[k] = MATE[k]; c.v = HSPEED; c.reach = 11; id = 'hero'; nm = 'МАЛОЙ'; }
      else if (t === 0) { var kid = KIDS[pair[kk - 1]]; for (k in MATE) c[k] = MATE[k]; for (k in kid.tr) c[k] = kid.tr[k]; if (c.strong) c.rough = 1; id = kid.id + '_me'; nm = kid.name; }
      else { for (k in T.cfg) c[k] = T.cfg[k]; if (ti === 0) { id = rest[kk] + '_riv'; nm = KIDS[rest[kk]].name; var tr = KIDS[rest[kk]].tr; if (tr.strong) { c.strong = 1; c.rough = 1; } if (tr.wall) c.wall = 1; } else { id = T.id + kk; nm = T.short; } if (kk === 0) c.v *= 1.04; if (kk !== 2) c.sag *= 0.3; }
      if (t === 0 && kk === 1) c.sag *= 0.3;
      if (o.cfg && t === 1) for (k in o.cfg) c[k] = o.cfg[k]; if (o.mcfg && t === 0 && i > 0) for (k in o.mcfg) c[k] = o.mcfg[k];
      m.pl.push({ i: i, t: t, k: kk, id: id, name: nm, cfg: c, hero: i === 0, x: CX, y: CY, vx: 0, vy: 0, wx: 0, wy: 0, fx: 0, fy: t ? 1 : -1, max: c.v, st: 0, stun: 0, fall: 0, commit: 0, out: 0, blind: 0, pile: 0, dekeT: 0, dekeCd: 0, dashT: 0, dashCd: 0, pokeCd: 0, tele: null, holdT: 0, think: 0, spot: null, spotT: 0, act: '', actT: 0, nb: null, nbT: 0, hat: 0 }); }
    if (T.goal.gk) for (i = 0; i < 2; i++) { var g = m.G[i]; m.gk[i] = { i: 6 + i, t: i, gk: true, u: 0, x: g.cx, y: g.cy, fx: 0, fy: i ? 1 : -1, vx: 0, vy: 0, holdT: 0, act: '', actT: 0, name: 'ВРАТАРЬ', id: i === 0 ? (ti === 0 ? 'next2' : rest[0] + '_me') : T.goal.gk.id, gc: T.goal.gk, cfg: { reach: 9 }, stun: 0, fall: 0, out: 0, pile: 0, commit: 0 }; }
    m.hero = m.pl[0];
    m.puck = { x: CX, y: CY, vx: 0, vy: 0, own: null, mode: 'free', to: null, by: null, byT: -1, noP: null, noT: 0, tested: {}, out: 0, shot: null, prev: null, bank: 0 };
    m.fr = m.weather === 'snow' ? 1.5 : m.weather === 'frost' ? 0.6 : 0.95;
    if (!o.calm) { if (m.rnd() < 0.45) m.plan.push({ k: 'mom', T: 35 + m.rnd() * 70 }); if (m.rnd() < 0.45) m.plan.push({ k: 'dog', T: 20 + m.rnd() * 95 }); }
    place(m, -1); return m;
  }
  function all(m) { return m.gk[0] ? m.pl.concat(m.gk) : m.pl; }
  function markOf(m, p) { return m.pl[(1 - p.t) * 3 + p.k]; }
  function busy(p) { return p.stun > 0 || p.fall > 0 || p.out > 0 || p.pile > 0; }
  function poss(m) { var pk = m.puck; return pk.own ? pk.own.t : pk.mode === 'pass' && pk.to ? pk.to.t : -1; }
  function slowGo(m, why) { if (!m.slowOn || m.allAI || m.tut || m.slowCd > 0 || m.slowT > 0 || m.ph !== 'play' || hot(m)) return; m.slowT = m.heat < COOL ? SLOW_C : SLOW_M; m.slowCd = SLOW_CD + m.slowT; m.slowWhy = why; m.st.slowN++; ev(m, 'slow', why); }
  function slowEnd(m) { if (m.slowT > 0) m.slowT = 0; }
  function heat(m, d) { m.heat = cl(m.heat + d, 0, 1); }
  function hot(m) { return m.heat >= HOT; }
  function place(m, t) {   // расстановка: t начинает с шайбой (пропустил: начинаешь с шайбой), -1: шайба в центре
    var P = CORR ? [[0, 70], [-100, 112], [100, 150]] : [[0, 70], [-92, 120], [80, 165]], i;
    for (i = 0; i < 6; i++) { var p = m.pl[i], s = p.t ? -1 : 1; p.x = CX + P[p.k][0] * s; p.y = CY + P[p.k][1] * s; p.vx = p.vy = 0; p.fx = 0; p.fy = -s; p.stun = p.fall = p.commit = p.out = p.pile = p.blind = 0; p.tele = null; p.act = ''; p.spot = null; p.pokeCd = 0.8; p.holdT = 0; p.home = 0; }
    for (i = 0; i < 2; i++) if (m.gk[i]) { m.gk[i].u = 0; m.gk[i].holdT = 0; }
    var pk = m.puck; pk.own = null; pk.mode = 'free'; pk.vx = pk.vy = 0; pk.x = CX; pk.y = CY; pk.to = null; pk.out = 0; pk.shot = null; pk.tested = {}; pk.noT = 0;
    m.pile = null; m.dog = null; m.ball = null; m.hold = 0; m.one = false; m.cover = false; m.help = [null, null];
    if (t >= 0) { var c = m.pl[t * 3]; c.x = CX; c.y = CY + (t ? -1 : 1) * 96; take(m, c, 'start'); }
  }

  /* ---------- шайба: взять, отпустить, пас, бросок ---------- */
  function take(m, p, how) {
    var pk = m.puck, was = pk.by; pk.own = p; pk.mode = 'own'; pk.to = null; pk.vx = pk.vy = 0; pk.shot = null; pk.tested = {}; p.holdT = 0; p.tele = null;
    if (was && was !== p && was.t === p.t && how === 'pass') { p.from = was; p.fromT = m.T; p.nb = was; p.nbT = m.T + 2.4; m.st.passOk[p.t]++; } else if (!was || was.t !== p.t) { p.from = null; if (was && how !== 'start') { m.help = [null, null]; if (p.hero) m.st.steal++; } }
    pk.by = p; pk.byT = m.T; if (p.hero) { if (how !== 'start') slowGo(m, 'got'); if (how !== 'pass' && how !== 'start' && how !== 'x') m.noPassT = (m.RT || 0) + 0.2; m.st.touch++; m.cover = false; if (m.one && how === 'pass') { m.one = false; heroShot(m, 0.75, true); } m.one = false; }
    if (!p.gk) p.gkFrom = null;
  }
  function loose(m, vx, vy, by) { var pk = m.puck; if (pk.own) { pk.x = pk.own.x + pk.own.fx * 9; pk.y = pk.own.y + pk.own.fy * 9; } pk.own = null; pk.mode = 'free'; pk.vx = vx; pk.vy = vy; pk.to = null; pk.shot = null; pk.tested = {}; if (by) { pk.noP = by; pk.noT = 0.3; } }
  function release(m, p, tx, ty, v, mode, to) { var pk = m.puck; pk.x = p.x + p.fx * 6; pk.y = p.y + p.fy * 6; var d = hyp(tx - pk.x, ty - pk.y) || 1; pk.own = null; pk.mode = mode; pk.to = to || null; pk.vx = (tx - pk.x) / d * v; pk.vy = (ty - pk.y) / d * v; pk.by = p; pk.byT = m.T; pk.noP = p; pk.noT = 0.3; pk.tested = {}; pk.bank = 0; pk.ox = p.x; pk.oy = p.y; p.fx = (tx - p.x) / (hyp(tx - p.x, ty - p.y) || 1); p.fy = (ty - p.y) / (hyp(tx - p.x, ty - p.y) || 1); }
  // свободна ли линия от (ax,ay) до (bx,by) для команды t
  function lane(m, t, ax, ay, bx, by, add) { for (var i = 0; i < 6; i++) { var o = m.pl[i]; if (o.t === t || busy(o) || o.commit > 0.3) continue; if (seg(o.x, o.y, ax, ay, bx, by) < (o.cfg.reach || 10) + (add || 2) + (o.hero && m.cover ? 9 : 0)) return false; } return true; }
  function nearOpp(m, t, x, y) { var b = 999, i; for (i = 0; i < 6; i++) { var o = m.pl[i]; if (o.t === t || busy(o)) continue; var d = hyp(o.x - x, o.y - y); if (d < b) b = d; } return b; }
  // куда отдать: напрямую или от бокового борта (зеркало цели). Отдаёт [tx, ty, от борта?] или null
  function passLine(m, p, to, wall) {
    var lt = cl(dist(p, to) / PASSV, 0, 0.6) * 0.8, tx = cl(to.x + to.vx * lt, XL + 10, XR - 10), ty = cl(to.y + to.vy * lt, YT + 10, YB - 10);
    if (lane(m, p.t, p.x, p.y, tx, ty)) return [tx, ty, 0];
    for (var s = 0; s < 2; s++) { var bx = s ? XR - 2 : XL + 2, mx = 2 * bx - tx, k = (bx - p.x) / ((mx - p.x) || 1), hy = p.y + (ty - p.y) * k; if (k <= 0.08 || k >= 0.92 || hy < YT + CORN || hy > YB - CORN) continue; if (hyp(mx - p.x, ty - p.y) > 330) continue;
      if (lane(m, p.t, p.x, p.y, bx, hy, wall ? 0 : 2) && lane(m, p.t, bx, hy, tx, ty, wall ? 0 : 2)) return [mx, ty, 1]; }
    return null;
  }
  function passTo(m, p, to, line, errA) {
    line = line || passLine(m, p, to) || [to.x, to.y, 0]; var a = Math.atan2(line[1] - p.y, line[0] - p.x) + (errA || 0) * gauss(m), d = hyp(line[0] - p.x, line[1] - p.y);
    release(m, p, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, PASSV * (line[2] ? 1.12 : 1) * (m.weather === 'snow' ? 1.08 : 1), 'pass', to); m.puck.bank = line[2]; m.st.pass[p.t]++; if (line[2]) m.st.bank++; p.act = 'pass'; p.actT = 0.25; ev(m, 'pass', p, line[2]);
  }
  /* шанс гола с места (x,y) для команды t: попасть в створ (ширина видна под углом), не попасть в защитника, обыграть вратаря */
  function xg(m, t, x, y, sig, one) {
    var g = m.G[1 - t], s = gS(g, x, y), d = hyp(g.cx - x, g.cy - y) || 1; if (s > -3 || (t === 0 ? y > CY : y < CY)) return 0; var hwE = g.hw * (-s / d) - 1.5; if (hwE <= 0.5) return 0;
    var hit = cl(Math.atan(hwE / d) / ((sig || 0.14) * 1.15), 0, 0.96), ln = 1, i, o;
    for (i = 0; i < 6; i++) { o = m.pl[i]; if (o.t === t || busy(o)) continue; var ds = seg(o.x, o.y, x, y, g.cx, g.cy); if (ds < 9) ln *= 0.4; else if (ds < 15) ln *= 0.75; }
    for (i = 0; i < 6; i++) { o = m.pl[i]; if (o.t === t || busy(o) || hyp(o.x - g.cx, o.y - g.cy) > 32) continue; ln *= cl(0.22 + (70 - d) / 110 + (one ? 0.2 : 0) + Math.abs(gU(g, x, y) - gU(g, o.x, o.y)) / 90, 0.12, 1); break; }
    var gk = m.gk[1 - t], pg = gk ? cl(0.16 + (95 - d) / 150 + (one ? 0.25 : 0) + Math.abs(gU(g, x, y) - gk.u) / 120, 0.08, 0.8) : 1;
    return hit * ln * pg * (d > 150 ? cl(1 - (d - 150) / 260, 0.25, 1) : 1);
  }
  // точка прицела: угол подальше от вратаря и защитников
  function aimAt(m, p, side) {
    var g = m.G[1 - p.t], best = 0, bv = -9, k, gk = m.gk[1 - p.t], lim = Math.max(1, g.hw - 5);
    if (side) best = side * lim; else for (k = -1; k <= 1; k++) { var u = k * lim, q = gP(g, u, 0), v = -Math.abs(k) * 0.15, i; if (gk) v += Math.abs(u - gk.u) / 20;
      for (i = 0; i < 6; i++) { var o = m.pl[i]; if (o.t === p.t || busy(o)) continue; var ds = seg(o.x, o.y, p.x, p.y, q[0], q[1]); if (ds < 12) v -= (12 - ds) / 6; } if (v > bv) { bv = v; best = u; } }
    return gP(g, best, 2);
  }
  function shoot(m, p, tx, ty, sig, pow, one) {
    var no = nearOpp(m, p.t, p.x, p.y); if (no < 17) sig *= 1.5; else if (no < 27) sig *= 1.2; var a = Math.atan2(ty - p.y, tx - p.x) + sig * gauss(m); release(m, p, p.x + Math.cos(a) * 100, p.y + Math.sin(a) * 100, FLY * (pow || 1), 'shot', null);
    m.puck.shot = { by: p, one: !!one, T: m.T, from: p.from && m.T - p.fromT < 6 ? p.from : null, hd: dist(m.hero, p) }; m.st.shots[p.t]++; p.act = 'shot'; p.actT = 0.3; p.tele = null; ev(m, 'shot', p, one);
  }
  function focusOf(m) { return cl(m.hold / (BREATH * (m.heat < COOL ? 0.75 : hot(m) ? 1.35 : 1)), 0, 1); }   // фокус при удержании: холодная голова быстрее, горячая медленнее
  function heroShot(m, focus, one, pow) {
    var h = m.hero, a = aimAt(m, h, m.aimSide || 0); m.aimSide = 0; m.lastAim = a[0];
    var sig = (0.34 - 0.24 * focus) * (1 + m.heat * 0.7) * (hot(m) ? 1.25 : 1) * (one ? 0.7 : 1); heat(m, -0.1 * focus); shoot(m, h, a[0], a[1], sig, pow || 1, one); m.hold = 0; m.shotQ = focus;
  }

  /* ---------- действия Малого ---------- */
  function ctx(m) { var pk = m.puck, h = m.hero; if (m.ph !== 'play' && m.ph !== 'start') return 'wait'; if (h.pile > 0) return 'pile'; if (h.out > 0) return 'out'; if (h.fall > 0 || h.stun > 0) return 'down'; if (pk.own === h) return 'puck'; var ps = poss(m); return ps === 0 ? (pk.mode === 'pass' && pk.to === h ? 'recv' : 'mate') : ps === 1 ? 'opp' : 'loose'; }
  function nearestOpp(m, p, needPuck) { var b = null, bd = 999, i; for (i = 3; i < 6; i++) { var o = m.pl[i]; if (o.out > 0 || o.pile > 0 || (needPuck && m.puck.own !== o)) continue; var d = dist(o, p); if (d < bd) { bd = d; b = o; } } return b ? { p: b, d: bd } : null; }
  /* кому уйдёт пас Малого: партнёр в стороне джойстика; джойстик не тронут: лучший открытый впереди. ln: линия (напрямую или от борта), null: перекрыто */
  function passPick(m) {
    var h = m.hero, jx = m.inp.jx, jy = m.inp.jy, jl = hyp(jx, jy), best = null, bv = -9, i;
    for (i = 1; i < 3; i++) { var o = m.pl[i]; if (busy(o)) continue; var ln = passLine(m, h, o, 1), d = dist(o, h) || 1, cs = jl > 0.3 ? ((o.x - h.x) * jx + (o.y - h.y) * jy) / d / jl : 0;
      var v = (ln ? 1 : -0.8) + (jl > 0.3 ? (cs > 0.15 ? cs * 1.6 : -0.6) : (h.y - o.y) / 260 + xg(m, 0, o.x, o.y, o.cfg.err, 1) + Math.min(nearOpp(m, 0, o.x, o.y), 50) / 100) - (d < 26 ? 0.6 : 0); if (v > bv) { bv = v; best = { to: o, ln: ln }; } }
    return best;
  }
  function press(m, id) {
    var h = m.hero, pk = m.puck, c = ctx(m), i, o, n;
    if (id !== 'tap') slowEnd(m);
    if (id === 'g') { if (c === 'pile' || c === 'out') return press(m, 'tap'); m.g = { t0: m.RT || 0, burn: false, wind: 0 }; return; }
    if (id === 'steal') { m.stDown = m.RT || 0; return; }
    if (id === 'tap') { if (h.pile > 0) { h.pile = Math.max(0.05, h.pile - 0.14); m.pile && (m.pile.taps = (m.pile.taps || 0) + 1); } else if (h.out > 0 && !h.home) h.out = Math.max(0.05, h.out - 0.16); return; }
    if (m.ph !== 'play' || busy(h) || h.commit > 0) return;
    if (id === 'pass' && c === 'puck') { if ((m.RT || 0) < m.noPassT) return; var pp = passPick(m); if (pp) passTo(m, h, pp.to, pp.ln, hot(m) ? 0.09 : 0.012); m.hold = 0; }
    else if (id === 'shot' && c === 'puck') { var spk = cl((h.sp || 0) / (h.max || HSPEED), 0, 1), no1 = nearOpp(m, 0, h.x, h.y); heroShot(m, cl(0.58 - 0.3 * spk + (m.heat < COOL ? 0.12 : 0), 0.2, 0.85), false, cl(1.04 - 0.1 * spk - (no1 < 22 ? 0.08 : 0), 0.85, 1.04)); }   // версия 5: одно нажатие, цель сама; точнее стоя и с холодной головой
    else if (id === 'aim' && c === 'puck') { if (m.hold <= 0) m.hold = 0.001; }
    else if (id === 'deke' && c === 'puck' && h.dekeCd <= 0) heroDeke(m);
    else if (id === 'call' && c === 'mate') { m.callT = m.T + 1.3; ev(m, 'call', h); }
    else if (id === 'one' && c === 'recv') { m.one = true; }
    else if (id === 'dash' && h.dashCd <= 0) { var jx = m.inp.jx, jy = m.inp.jy, l = hyp(jx, jy); if (l < 0.3) { jx = pk.x - h.x; jy = pk.y - h.y; l = hyp(jx, jy) || 1; } h.vx = jx / l * 300; h.vy = jy / l * 300; h.dashT = 0.26; h.dashCd = DASHCD; h.act = 'dash'; h.actT = 0.26; ev(m, 'dash', h); }
    else if (id === 'poke' && c === 'opp' && h.pokeCd <= 0) heroPoke(m);
    else if (id === 'cover' && c === 'opp') m.cover = true;
    else if (id === 'shove') { n = nearestOpp(m, h); if (n && n.d < 50) { var dd = n.d || 1; h.vx = (n.p.x - h.x) / dd * 300; h.vy = (n.p.y - h.y) / dd * 300; h.commit = 0.24; h.shv = { p: n.p, d0: n.d }; h.act = 'shove'; h.actT = 0.3; m.st.shove++; ev(m, 'shv', h); } }
    else if (id === 'snow' && m.snow > 0 && pk.own && pk.own.t === 1) { m.snow--; m.ball = { x: 60 + m.rnd() * 200, y: YT - 14, to: pk.own, t: 0.45, d: 0.45 }; ev(m, 'ball', pk.own); }
    else if (id === 'hat' && m.hats > 0) { n = nearestOpp(m, h); if (n && n.d < 44 && pk.own !== n.p) { m.hats--; n.p.blind = 2.6; n.p.hat = 2.6; ev(m, 'hat', n.p, h); } }
  }
  // ОТБОР один и умный: вплотную на скорости толчок, иначе тычок; партнёр с шайбой: «дай!»; пас летит тебе: бью с лёта
  // автоотбор: ОТБОР зажат. Малой сам едет к шайбе и отбирает. Сам тычок: когда дотянулся
  function autoSteal(m) {
    var h = m.hero, pk = m.puck, c = ctx(m); if (m.ph !== 'play' || busy(h) || h.commit > 0) return;
    if (c === 'mate') { if (m.callT < m.T) press(m, 'call'); return; }
    if (c === 'opp' && pk.own && !pk.own.gk && h.pokeCd <= 0 && hyp(pk.x - h.x, pk.y - h.y) <= POKEN) { if (m.g1 && atBoard(pk.own) && (h.sp || 0) > 95 && dist(h, pk.own) < 27 && hyp(pk.x - h.x, pk.y - h.y) > 12) { m.autoT = 0; m.st.aShove++; ev(m, 'auto', 'shove'); return press(m, 'shove'); } m.autoT = (m.autoT || 0) + 1 / 60; if (m.autoT >= 0.28) { m.autoT = 0; heroPoke(m, 0.72); } } else m.autoT = 0;   // дотянулся: четверть секунды замаха, потом тычок
  }
  function autoAim(m) {   // куда едет Малой при автоотборе: если он не со стороны своих ворот, сначала заезжает
    var h = m.hero, pk = m.puck, c = ctx(m), o = pk.own; if (c === 'loose' || c === 'recv') return [pk.x + pk.vx * 0.18, pk.y + pk.vy * 0.18];
    if (c !== 'opp' || !o || o.gk) return null; var g = m.G[0], gx = g.cx - o.x, gy = g.cy - 8 - o.y, gd = hyp(gx, gy) || 1, side = ((h.x - o.x) * gx + (h.y - o.y) * gy) / gd / (dist(h, o) || 1);
    if (side < 0.25 && dist(h, o) < 90) return [o.x + gx / gd * 26 + o.vx * 0.25, o.y + gy / gd * 26 + o.vy * 0.25]; return [pk.x + o.vx * 0.12, pk.y + o.vy * 0.12];
  }
  function atBoard(p) { return p.x < XL + 36 || p.x > XR - 36 || p.y < YT + 36 || p.y > YB - 36; }
  function stealTap(m) {
    var h = m.hero, pk = m.puck, c = ctx(m), n;
    if (c === 'mate') return press(m, 'call'); if (c === 'recv') return press(m, 'one');
    if (c === 'opp' && pk.own) { var o = pk.own, d = dist(h, o) || 1, cs = (h.vx * (o.x - h.x) + h.vy * (o.y - h.y)) / d; if (!o.gk && d < 27 && cs > 105 && hyp(pk.x - h.x, pk.y - h.y) > 15 && (!m.g1 || atBoard(o))) { if (m.g1) { m.st.aShove++; ev(m, 'auto', 'shove'); } return press(m, 'shove'); } return press(m, 'poke'); }
    if ((c === 'loose' || c === 'opp') && !m.g1) { n = nearestOpp(m, h); if (n && n.d < 44) press(m, 'shove'); }
  }
  // что сейчас на двух постоянных кнопках и на маленькой третьей
  function pad(m) {
    var c = ctx(m), h = m.hero, n, C = null, no = h.commit > 0;
    if (c === 'pile' || c === 'out') return { mode: 'tap', a: { id: 'tap', t: c === 'pile' ? 'ТАПАЙ!' : 'ВЫЛЕЗАЙ!', on: 1 }, b: { id: 'tap', t: c === 'pile' ? 'ТАПАЙ!' : 'ВЫЛЕЗАЙ!', on: 1 }, c: null };
    if (c === 'puck') { n = nearestOpp(m, h); if ((n && n.d < 80) || h.x < XL + 34 || h.x > XR - 34) C = { id: 'deke', t: 'ФИНТ', on: h.dekeCd <= 0 }; return { mode: 'puck', a: { id: 'pass', t: 'ПАС', on: 1 }, b: { id: 'shot', t: 'БРОСОК', on: 1, x: h.y > CY ? 1 : 0, sub: h.y > CY ? 'своя половина' : '' }, c: C }; }
    var w = c === 'wait' || c === 'down'; n = w ? null : nearestOpp(m, h, true);
    if (!w && m.snow > 0 && n && n.d > 80 && !m.ball) C = { id: 'snow', t: 'СНЕЖОК', on: 1 }; else if (!w && m.hats > 0) { n = nearestOpp(m, h); if (n && n.d < 44 && m.puck.own !== n.p && !(n.p.blind > 0)) C = { id: 'hat', t: 'ШАПКА', on: !no }; }
    return { mode: 'free', a: { id: 'steal', t: c === 'mate' ? 'ДАЙ!' : c === 'recv' ? 'С ЛЁТА' : 'ОТБОР', ic: c === 'mate' ? 'call' : c === 'recv' ? 'shot' : 'steal', hold: 1, on: !w && !no, sub: c === 'mate' || c === 'recv' ? '' : 'держи: сам' }, b: { id: c === 'recv' ? 'one' : 'dash', t: c === 'recv' ? 'С ЛЁТА' : 'РЫВОК', ic: c === 'recv' ? 'shot' : 'dash', on: !w && !no && (c === 'recv' ? !m.one : h.dashCd <= 0) }, c: C };
  }
  /* версия 8, схема «одна кнопка»: коротко — пас / тычок / «дай!» / с лёта; держишь — бросок (замах G_WIND) или автоотбор. Смена владения «сжигает» нажатие: пока не отпустишь, кнопка молчит */
  function gShot(m) { var h = m.hero, g = m.g, spk = cl((h.sp || 0) / (h.max || HSPEED), 0, 1), no1 = nearOpp(m, 0, h.x, h.y), fr = g && g.wind ? cl(((m.RT || 0) - g.wind) / G_WIND, 0, 1) : 0; heroShot(m, cl(0.56 - 0.3 * spk + (m.heat < COOL ? 0.12 : 0) + 0.14 * fr, 0.2, 0.85), false, cl(1.04 - 0.1 * spk - (no1 < 22 ? 0.08 : 0), 0.85, 1.04)); if (g) g.burn = true; }
  function gStep(m) { var g = m.g; if (!g || g.burn || m.ph !== 'play') return; var held = m.RT - g.t0, c = ctx(m), h = m.hero;
    if (c === 'puck') { if (h.y <= CY && held >= G_WIND0 && !busy(h)) { if (!g.wind) { g.wind = m.RT; m.hold = 0.001; slowEnd(m); } if (m.RT - g.wind >= G_WIND) gShot(m); } }
    else if (c !== 'wait' && c !== 'down' && c !== 'pile' && c !== 'out' && held >= 0.18 && m.stDown == null) m.stDown = m.RT - 0.2; }
  function gUp(m) { var g = m.g; m.g = null; if (!g) return; if (m.stDown != null) { m.stDown = null; m.auto = false; } if (g.burn) { m.hold = 0; return; } var c = ctx(m);
    if (g.wind) { if (c === 'puck' && m.ph === 'play') gShot(m); m.hold = 0; return; } if (m.RT - g.t0 >= G_TAP1 + 0.08) return;
    if (c === 'puck') press(m, 'pass'); else stealTap(m); }
  /* само, без кнопок (только в схеме «одна кнопка»): рывок на ничью шайбу или за убегающим, финт при резком повороте перед соперником */
  function autoActs(m) { var h = m.hero, pk = m.puck, c = ctx(m), jx = m.inp.jx, jy = m.inp.jy, jl = hyp(jx, jy), H = m.jH; H.push([jx, jy]); if (H.length > 9) H.shift(); if (m.ph !== 'play' || busy(h) || h.commit > 0 || m.tut) return;
    if (h.dashCd <= 0 && h.dashT <= 0 && (jl > 0.95 || m.auto) && (c === 'loose' || c === 'opp')) { var tx = pk.x, ty = pk.y, d = hyp(tx - h.x, ty - h.y) || 1, ok = false, o = pk.own;
      if (c === 'loose') ok = d > 50 && d < 170; else if (o && !o.gk) ok = d > 42 && d < 150 && (o.vx * (o.x - h.x) + o.vy * (o.y - h.y)) / d > 55;
      if (ok && (m.auto || (jx * (tx - h.x) + jy * (ty - h.y)) / d / jl > 0.8)) { var sj = [m.inp.jx, m.inp.jy]; m.inp.jx = (tx - h.x) / d; m.inp.jy = (ty - h.y) / d; var cd = h.dashCd; press(m, 'dash'); m.inp.jx = sj[0]; m.inp.jy = sj[1]; if (h.dashCd > cd) { m.st.aDash++; ev(m, 'auto', 'dash'); } } }
    if (c === 'puck' && h.dekeCd <= 0 && jl > 0.8 && H.length > 6) { var p0 = H[0], pl = hyp(p0[0], p0[1]), n = nearestOpp(m, h); if (n && n.d < 36 && pl > 0.6 && ((n.p.x - h.x) * p0[0] + (n.p.y - h.y) * p0[1]) / n.d / pl > 0.35 && (jx * p0[0] + jy * p0[1]) / jl / pl < 0.35) { m.dekeDir = [jx / jl, jy / jl]; heroDeke(m); m.st.aDeke++; H.length = 0; ev(m, 'auto', 'deke'); } } }
  function unpress(m, id) {
    if (id === 'g') return gUp(m);
    if (id === 'steal') { var t0 = m.stDown, au = m.auto; m.stDown = null; m.auto = false; if (!au && t0 != null && (m.RT || 0) - t0 < 0.3) stealTap(m); return; }
    if (id === 'shot') { if (m.hold > 0 && m.puck.own === m.hero && m.ph === 'play') heroShot(m, focusOf(m)); m.hold = 0; }
    if (id === 'cover') m.cover = false;
  }
  function heroDeke(m) {
    var h = m.hero, jx = m.dekeDir ? m.dekeDir[0] : m.inp.jx, jy = m.dekeDir ? m.dekeDir[1] : m.inp.jy, l = hyp(jx, jy), n = nearestOpp(m, h), wall = h.x < XL + 34 ? -1 : h.x > XR - 34 ? 1 : 0;
    h.dekeCd = DEKECD; m.st.deke++; m.dekeDir = null;
    if (wall && n && n.d < 60 && n.p.y < h.y + 10) {   // обводка через борт: шайба от борта вперёд, сам мимо соперника
      var pk = m.puck; release(m, h, wall < 0 ? XL + 1 : XR - 1, h.y - 30, 330, 'free', null); pk.noP = null; pk.self = m.T + 0.9; h.vx = -wall * 120; h.vy = -250; h.dashT = 0.3; h.dekeT = 0.4; m.st.bank++; ev(m, 'wall', h); return; }
    if (l < 0.3) { if (n) { jx = -(n.p.y - h.y); jy = n.p.x - h.x; if (jx * (CX - h.x) < 0) { jx = -jx; jy = -jy; } } else { jx = 1; jy = 0; } l = hyp(jx, jy) || 1; }
    h.vx = h.vx * 0.4 + jx / l * 250; h.vy = h.vy * 0.4 + jy / l * 250; h.dekeT = hot(m) ? 0.22 : 0.34; h.dashT = 0.18; h.act = 'deke'; h.actT = 0.3; ev(m, 'deke', h);
  }
  /* тычок: вплотную надёжен, издалека нет; в замах соперника проходит всегда; после промаха проносит мимо */
  function heroPoke(m, kAuto) {
    var h = m.hero, pk = m.puck, c = pk.own; if (!c) return; var d = hyp(pk.x - h.x, pk.y - h.y), wind = c.tele && c.tele.k === 'shot', p, H = hot(m);
    m.st.poke++; h.act = 'poke'; h.actT = 0.3; h.pokeCd = 0.5; h.fx = (pk.x - h.x) / (d || 1); h.fy = (pk.y - h.y) / (d || 1);
    if (d > POKEF) p = 0; else if (c.dekeT > 0) p = 0; else if (wind && d <= 30) p = 1; else if (d <= POKEN) p = (H ? 0.5 : m.heat < COOL ? 0.9 : 0.75) * (1 - (c.cfg.guard || 0)); else p = 0.14 * (1 - (c.cfg.guard || 0));
    var og = m.G[0], vx1 = h.x - c.x, vy1 = h.y - c.y, vx2 = og.cx - c.x, vy2 = og.cy - c.y, cg = (vx1 * vx2 + vy1 * vy2) / ((hyp(vx1, vy1) || 1) * (hyp(vx2, vy2) || 1)); if (cg < 0.15 && (h.sp || 0) > 110 && !wind) p *= 0.35; if (kAuto) p *= kAuto;   // сбоку или сзади на скорости: мимо
    if (m.rnd() < p) { m.st.pokeOk++; heat(m, -0.07); c.stun = 0.35; c.tele = null; if (d <= POKEN + 4 && m.rnd() < 0.7) take(m, h, 'steal'); else { loose(m, h.fx * 90 + gauss(m) * 60, h.fy * 90 + gauss(m) * 60, c); m.st.steal++; } ev(m, 'pokeOk', h); }
    else { m.st.pokeMiss++; heat(m, 0.11); var k = H ? 300 : 230; h.vx = h.fx * k; h.vy = h.fy * k; h.commit = H ? 1.25 : 0.95; h.pokeCd = 1.4; m.lastLunge = m.T; m.cover = false; c.boost = 1.6; ev(m, 'pokeMiss', h); }
  }
  /* толчок дошёл до соперника: у борта прижал, сильный у борта: через борт в сугроб */
  function shoveHit(m, a, b, strong) {
    var pk = m.puck, had = pk.own === b, dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || 1, wx = b.x < XL + 22 ? -1 : b.x > XR - 22 ? 1 : 0, wy = b.y < YT + 22 ? -1 : b.y > YB - 22 ? 1 : 0, toW = wx * dx / d + wy * dy / d;
    if (b.dekeT > 0) { a.stun = 0.7; a.act = 'miss'; a.actT = 0.7; if (a.hero) { heat(m, 0.08); m.lastLunge = m.T; } ev(m, 'shvMiss', a); return; }
    if (had) { loose(m, dx / d * 110 + gauss(m) * 50, dy / d * 110 + gauss(m) * 50, b); if (a.hero) m.st.steal++; }
    if (a.hero && !had) { m.rude++; if (m.rude === 2) ev(m, 'warn'); else if (m.rude >= 3) { m.rude = 0; ev(m, 'foul'); if (pk.own && pk.own.t === 0) { loose(m, 0, 0, pk.own); } var o = m.pl[3]; if (!busy(o) && !pk.own) { pk.x = o.x; pk.y = o.y; take(m, o, 'foul'); } } }
    if ((wx || wy) && toW > 0.35 && (strong || a.cfg.strong) && !(b.cfg.guard >= 0.5) && pileTry(m, b.x, b.y) === false) { overBoard(m, b, wx, wy, a); return; }
    b.vx = dx / d * 150; b.vy = dy / d * 150; b.stun = (wx || wy) && toW > 0.2 ? 0.85 : 0.5; b.tele = null; ev(m, 'shvOk', b, (wx || wy) ? 1 : 0);
  }
  function overBoard(m, b, wx, wy, by) { b.out = b.hero ? 2.3 : 2.6; b.ox = wx ? (wx < 0 ? XL - 1 : XR + 1) : cl(b.x, XL + 20, XR - 20); b.oy = wx ? cl(b.y, YT + 24, YB - 24) : (wy < 0 ? YT - 6 : YB + 6); b.vx = b.vy = 0; b.tele = null; b.home = 0; m.st.over[b.t]++; if (b.hero) m.lastOut = m.T; ev(m, 'over', b, by); }
  function pileTry(m, x, y) {   // куча-мала у борта: трое и больше рядом
    if (m.pileCd > 0 || m.pile) return false; var near = [], i; for (i = 0; i < 6; i++) { var p = m.pl[i]; if (p.out > 0) continue; if (hyp(p.x - x, p.y - y) < 34) near.push(p); } if (near.length < 3) return false;
    var pk = m.puck; if (hyp(pk.x - x, pk.y - y) > 60) return false; if (pk.own) loose(m, 0, 0, null); pk.vx = pk.vy = 0; pk.x = cl(x, XL + 8, XR - 8); pk.y = cl(y, YT + 8, YB - 8); pk.mode = 'pile';
    m.pile = { x: pk.x, y: pk.y, taps: 0, who: near }; m.pileCd = 30; m.st.pile++;
    for (i = 0; i < near.length; i++) { p = near[i]; p.pile = p.hero ? 1.75 : p.t === 0 ? 1.5 + m.rnd() * 0.2 : 1.52 - m.tier * 0.09 + m.rnd() * 0.2; p.tele = null; p.vx = p.vy = 0; p.stun = 0; p.commit = 0; p.x += (pk.x - p.x) * 0.5; p.y += (pk.y - p.y) * 0.5; }
    m.cover = false; m.hold = 0; ev(m, 'pile'); return true;
  }

  /* ---------- игра команд ---------- */
  var CUR = null;
  function go(p, tx, ty, k, stop) {
    // ворота с сеткой на пути: объехать через ближний к цели край
    if (CUR) for (var gi = 0; gi < 2; gi++) { var g = CUR.G[gi]; if (!g.net) continue; var u0 = gU(g, p.x, p.y), s0 = gS(g, p.x, p.y), u1 = gU(g, tx, ty), s1 = gS(g, tx, ty), md = g.dep / 2;
      if ((s0 - md) * (s1 - md) < 0 || (Math.abs(s0 - md) < md + 8 && Math.abs(s1 - md) < md + 8 && u0 * u1 < 0)) { var kk = (md - s0) / ((s1 - s0) || 1), uc = Math.abs(s1 - s0) < 1 ? 0 : u0 + (u1 - u0) * kk; if (Math.abs(uc) < g.hw + 9) { var sd = Math.abs(u1) > 4 ? (u1 < 0 ? -1 : 1) : (u0 < 0 ? -1 : 1), q = gP(g, sd * (g.hw + 15), Math.abs(u0) < g.hw + 10 ? (s0 < md ? -8 : g.dep + 12) : md); if (hyp(q[0] - p.x, q[1] - p.y) > 5) { tx = q[0]; ty = q[1]; stop = 1; } } } }
    var dx = tx - p.x, dy = ty - p.y, d = hyp(dx, dy); if (d < (stop || 4)) { p.wx = p.wy = 0; return d; } var s = p.max * (k || 1) * Math.min(1, d / 14 + 0.25); p.wx = dx / d * s; p.wy = dy / d * s; return d; }
  function aiPoke(m, q, c) {
    var d = hyp(m.puck.x - q.x, m.puck.y - q.y), dx = (m.puck.x - q.x) / (d || 1), dy = (m.puck.y - q.y) / (d || 1); q.act = 'poke'; q.actT = 0.3; q.pokeCd = q.cfg.pokeE * (0.7 + m.rnd() * 0.6); q.fx = dx; q.fy = dy;
    var p = d > 27 || c.dekeT > 0 ? 0 : q.cfg.steal * (1 - (c.cfg.guard || 0)) * (c.hero && hot(m) ? 1.25 : 1) * (c.tele ? 1.3 : 1); if (p > 0 && c.hero && m.hold > 0.2) p = Math.max(p, 0.8);
    if (m.rnd() < p) { c.stun = 0.3; c.tele = null; if (c.hero) { m.st.give++; m.lastGive = m.T; heat(m, 0.1); m.hold = 0; } if (m.rnd() < 0.6) take(m, q, 'steal'); else loose(m, dx * 80 + gauss(m) * 60, dy * 80 + gauss(m) * 60, c); ev(m, 'aiPoke', q, c); }
    else { q.vx = dx * 210; q.vy = dy * 210; q.commit = 0.75; if (c.hero) heat(m, -0.03); ev(m, 'aiMiss', q, c); }
  }
  function carry(m, p) {
    var c = p.cfg, g = m.G[1 - p.t], dG = hyp(g.cx - p.x, g.cy - p.y), q0 = xg(m, p.t, p.x, p.y, c.err), i, o, tick = 0.12;
    p.think -= 1 / 60; if (p.tele || p.think > 0) return; p.think = tick;
    var s = gS(g, p.x, p.y), no = nearOpp(m, p.t, p.x, p.y), best = null, bv = -9, need = p.t === 0 && m.callT > m.T;
    // бросок: шанс хороший, или держит слишком долго
    if (p.holdT > 0.25 && !need && (q0 > c.thr * (p.holdT > 3 ? 0.6 : 1) || (p.holdT > 5.5 && s < -10 && Math.abs(p.y - g.cy) < 150))) { var hx = m.hero; if (!(p.t === 0 && !busy(hx) && xg(m, 0, hx.x, hx.y, 0.1) > q0 + 0.08 && passLine(m, p, hx) && q0 < 0.5)) { var a = aimAt(m, p, 0); p.tele = { k: 'shot', t: c.wind, d: c.wind, tx: a[0], ty: a[1] }; ev(m, 'wind', p); if (p.t === 1 && (p === m.pl[3] || dist(p, m.hero) < 60)) slowGo(m, 'opp'); return; } }
    for (i = 0; i < 3; i++) { o = m.pl[p.t * 3 + i]; if (o === p || busy(o)) continue; var ln = passLine(m, p, o, c.wall || c.sweep); if (!ln) continue; if (ln[2] && !(c.wall || c.sweep || o.hero || m.rnd() < 0.5)) continue;
      var v = xg(m, p.t, o.x, o.y, o.hero ? 0.1 : o.cfg.err, 1) * 1.7 + (gS(g, o.x, o.y) - s) / 420 + Math.min(nearOpp(m, p.t, o.x, o.y), 50) / 130 - (p.nb === o && p.nbT > m.T ? 0.55 : 0) - (ln[2] ? 0.08 : 0) + (o.hero ? 0.12 + (need ? 2 : 0) : 0);
      if (v > bv) { bv = v; best = [o, ln]; } }
    var cv = q0 * 1.7 + 0.42 - (no < 32 ? (ZONES ? 0.5 : 0.25) : 0) - (p.holdT > 3.5 ? 0.3 : 0) - c.pass * 0.12;
    if (best && (need && best[0].hero || (bv > cv && p.holdT >= c.hold))) {
      if (c.fake && !p.faked && m.rnd() < c.fake) { p.faked = 1; p.tele = { k: 'fake', t: c.teleP, d: c.teleP, to: best[0] }; return; }
      p.faked = 0; p.tele = { k: 'pass', t: need ? 0.12 : c.teleP, d: c.teleP, to: best[0], ln: best[1] }; return; }
    // дворники: под нажимом на своей половине выметают шайбу вдоль борта
    if (c.sweep && no < 26 && s < -250 && p.holdT > 0.3) { var sx = p.x < CX ? XL + 2 : XR - 2; release(m, p, sx, p.y + (p.t ? 1 : -1) * 90, 380, 'free', null); m.puck.noT = 0.5; ev(m, 'sweep', p); return; }
    if (no < 34 && p.dekeCd <= 0 && m.rnd() < c.deke) { var n = null, nd = 99; for (i = 0; i < 6; i++) { o = m.pl[i]; if (o.t !== p.t && !busy(o) && dist(o, p) < nd) { nd = dist(o, p); n = o; } } if (n) { var px = -(n.y - p.y), py = n.x - p.x, l = hyp(px, py) || 1; if (px * (CX - p.x) < 0) { px = -px; py = -py; } p.vx += px / l * 200; p.vy += py / l * 200; p.dekeT = 0.3; p.dekeCd = 2.6; p.tell = 0.18; ev(m, 'aiDeke', p); } }
  }
  function carryMove(m, p) {
    var g = m.G[1 - p.t], side = p.x < g.cx ? -1 : 1, s = gS(g, p.x, p.y), tp = gP(g, side * (s > -90 ? 12 : s > -200 ? 46 : 80) * (g.dx > 0 ? 1 : -1), s < -200 ? -150 : -44), dx = tp[0] - p.x, dy = tp[1] - p.y, d = hyp(dx, dy) || 1, i;
    if (s > -6) { tp = gP(g, side * (g.hw + 34) * (g.dx > 0 ? 1 : -1), -30); dx = tp[0] - p.x; dy = tp[1] - p.y; d = hyp(dx, dy) || 1; }
    dx /= d; dy /= d; for (i = 0; i < 6; i++) { var o = m.pl[i]; if (o.t === p.t || busy(o)) continue; var ox = p.x - o.x, oy = p.y - o.y, od = hyp(ox, oy) || 1; if (od < 52) { var w = (52 - od) / 52 * 1.5, cr = dx * oy - dy * ox; dx += (ox / od * 0.5 + (cr > 0 ? -dy : dy) * 0.8) * w; dy += (oy / od * 0.5 + (cr > 0 ? dx : -dx) * 0.8) * w; } }
    d = hyp(dx, dy) || 1; var k = p.tele ? (p.tele.k === 'shot' ? 0.3 : 0.75) : d < 0.2 ? 0 : 0.96; if (hyp(tp[0] - p.x, tp[1] - p.y) < 8 && !p.tele) k = 0.2; p.wx = dx / d * p.max * k; p.wy = dy / d * p.max * k;
  }
  // партнёр без шайбы ищет открытое место: линия от хозяина шайбы свободна, рядом никого, оттуда можно забить
  var ZONES = true;   // версия 4: расстановка по зонам (false: как в версии 3, для сравнения)
  var SPOTS = [[-96, -44], [96, -44], [-70, -110], [70, -110], [-112, -160], [112, -160], [0, -78], [-118, -14], [118, -14]];
  function openSpot(m, p, c) {
    if (p.spot && p.spotT > m.T) return p.spot; var g = m.G[1 - p.t], best = null, bv = -9, i, other = null;
    for (i = 0; i < 3; i++) { var o = m.pl[p.t * 3 + i]; if (o !== p && o !== c) other = o; }
    for (i = 0; i < SPOTS.length; i++) { var q = gP(g, SPOTS[i][0], SPOTS[i][1]); q[0] = cl(q[0], XL + 12, XR - 12); q[1] = cl(q[1], YT + 12, YB - 12);
      var v = (lane(m, p.t, c.x, c.y, q[0], q[1], 3) ? 1 : 0) + Math.min(nearOpp(m, p.t, q[0], q[1]), 60) / 70 + xg(m, p.t, q[0], q[1], p.cfg.err, 1) * 1.6 - hyp(q[0] - p.x, q[1] - p.y) / 260 - (hyp(q[0] - c.x, q[1] - c.y) < 70 ? 1 : 0) + m.rnd() * 0.25;
      if (other && other.spot && hyp(other.spot[0] - q[0], other.spot[1] - q[1]) < 80) v -= 1; if (other && hyp(other.x - q[0], other.y - q[1]) < 70) v -= 0.8; if (p.spot && p.spot[2] === i) v += 0.3; if (v > bv) { bv = v; best = [q[0], q[1], i]; } }
    p.spot = best; p.spotT = m.T + 0.7 + m.rnd() * 0.5; return best;
  }
  function defend(m, t) {
    var pk = m.puck, c = pk.own && pk.own.t !== t ? pk.own : pk.mode === 'pass' && pk.to && pk.to.t !== t ? pk.to : null, g = m.G[t], gf = gP(g, 0, -10), i, p, hp = m.help[t];
    // твоего обыграли: ближний партнёр бросает своего и идёт на шайбу
    if (c && !c.gk) { var mk = m.pl[t * 3 + c.k], beat = busy(mk) || mk.commit > 0.25 || (hyp(mk.x - gf[0], mk.y - gf[1]) > hyp(c.x - gf[0], c.y - gf[1]) + 14 && dist(mk, c) > 24);
      if (beat && !hp) { var b = null, bd = 9e9; for (i = 0; i < 3; i++) { p = m.pl[t * 3 + i]; if (p === mk || p.hero || busy(p)) continue; var d = dist(p, c) + hyp(p.x - gf[0], p.y - gf[1]) * 0.3; if (d < bd) { bd = d; b = p; } } if (b) { m.help[t] = hp = b; hp.helpC = c; hp.helpT = m.T; } }
      else if (hp && (!beat && m.T - hp.helpT > 0.6 || busy(hp) || hp.helpC !== c)) m.help[t] = hp = null; } else m.help[t] = hp = null;
    // версия 6: встречает игрока с шайбой тот, кто ближе и со стороны своих ворот, а не «его» опекун через пол-площадки. Подопечного Малого встречает Малой
    var pr = null; if (CORR && c && !c.gk && !(t === 0 && c.k === 0 && !m.allAI)) { var pb = 9e9, cg0 = hyp(c.x - gf[0], c.y - gf[1]); for (i = 0; i < 3; i++) { p = m.pl[t * 3 + i]; if (p.hero && !m.allAI || busy(p) || p.commit > 0) continue; var pv = dist(p, c) + (hyp(p.x - gf[0], p.y - gf[1]) > cg0 ? 45 : 0) - (p.prC === c && m.T - p.prT < 0.3 ? 28 : 0); if (pv < pb) { pb = pv; pr = p; } } if (pr) { pr.prC = c; pr.prT = m.T; } }
    for (i = 0; i < 3; i++) { p = m.pl[t * 3 + i]; if (p.hero && !m.allAI || busy(p) || p.commit > 0) continue;
      var mkp = pr ? (p === pr ? c : markOf(m, p) === c ? markOf(m, pr) : markOf(m, p)) : hp === p ? c : markOf(m, p), onC = mkp === c && c, gx = gf[0] - mkp.x, gy = gf[1] - mkp.y, gd = hyp(gx, gy) || 1, gap = onC ? p.cfg.press : CORR ? 42 : 20, tx, ty, eng = false;
      if (mkp.out > 0) { mkp = c || mkp; onC = !!c; gx = gf[0] - mkp.x; gy = gf[1] - mkp.y; gd = hyp(gx, gy) || 1; }
      gap = Math.min(gap, gd * 0.6); tx = mkp.x + gx / gd * gap + mkp.vx * 0.12; ty = mkp.y + gy / gd * gap + mkp.vy * 0.12;
      if (onC) p.dz = m.T;
      else if (ZONES && c && !c.gk) {   // зоны: нижний держит опасного у ворот, второй закрывает середину и линию паса; за своим через всю площадку не бегут
        var f = t ? -1 : 1, oth = null, j, ch = pr || hp || m.pl[t * 3 + c.k]; for (j = 0; j < 3; j++) { var q = m.pl[t * 3 + j]; if (q !== p && q !== ch) oth = q; }
        var low = !oth || oth === ch ? true : oth.hero && !m.allAI ? Math.abs(oth.y - g.cy) > 130 : Math.abs(p.y - g.cy) < Math.abs(oth.y - g.cy) - (p.zl ? -24 : 24), A = [], dng = null, far = null; p.zl = low ? 1 : 0;
        for (j = 0; j < 3; j++) { q = m.pl[(1 - t) * 3 + j]; if (q !== c && !(q.out > 0)) A.push(q); } A.sort(function (u, v) { return Math.abs(u.y - g.cy) - Math.abs(v.y - g.cy); }); dng = A[0]; far = A[1] || A[0];
        if (low) { if (dng && Math.abs(dng.y - g.cy) < 150) { var ux = g.cx - dng.x, uy = g.cy - dng.y, ud = hyp(ux, uy) || 1, gp2 = Math.min(CORR ? 38 : 18, ud * 0.5); tx = cl(dng.x + ux / ud * gp2, CX - 84, CX + 84); ty = dng.y + uy / ud * gp2; var cdg = hyp(c.x - g.cx, c.y - g.cy); if (cdg < 170) { var wS = cl((170 - cdg) / 110, 0, 0.7), lx2 = g.cx + (c.x - g.cx) / cdg * 34, ly2 = g.cy + (c.y - g.cy) / cdg * 34; tx += (lx2 - tx) * wS; ty += (ly2 - ty) * wS; if (cdg < 100 && pk.own === c && !hp) { eng = true; p.dz = m.T; tx = c.x + (g.cx - c.x) / cdg * 16; ty = c.y + (g.cy - c.y) / cdg * 16; } } } else { tx = g.cx + cl((pk.x - g.cx) * 0.35, -40, 40); ty = g.cy - f * -1 * 0 + (t ? 46 : -46); } }
        else { var rc = far || c; tx = rc.x + (c.x - rc.x) * 0.38; ty = rc.y + (c.y - rc.y) * 0.38; tx += (CX - tx) * 0.25; ty = t ? Math.min(ty, CY - 6) : Math.max(ty, CY + 6); ty += (g.cy + (t ? 80 : -80) - ty) * 0.25; var cd3 = hyp(c.x - g.cx, c.y - g.cy); if (cd3 < 130) { var w3 = cl((130 - cd3) / 90, 0, 0.6), mx3 = (c.x + g.cx) / 2, my3 = (c.y + g.cy) / 2; tx += (mx3 - tx) * w3; ty += (my3 - ty) * w3; } }
        var dc = hyp(tx - ch.x, ty - ch.y); if (dc < 46) { var sx2 = tx - ch.x || (p.x < ch.x ? -1 : 1), sy2 = ty - ch.y, sd2 = hyp(sx2, sy2) || 1; tx = ch.x + sx2 / sd2 * 46; ty = ch.y + sy2 / sd2 * 46; }
        if (oth && !low && hyp(tx - oth.x, ty - oth.y) < 44) tx += (tx < oth.x ? -1 : 1) * 30; tx = cl(tx, XL + 14, XR - 14); ty = cl(ty, YT + 16, YB - 16); }
      else if (!onC) { var sag = p.cfg.sag * cl((gd - 60) / 120, 0, 1), kp = gP(g, cl(gU(g, pk.x, pk.y) * 0.4, -g.hw, g.hw), -12); tx += (kp[0] - tx) * sag; ty += (kp[1] - ty) * sag; if (c) { tx += (c.x - tx) * 0.12; ty += (c.y - ty) * 0.12; } }
      if (onC && pk.own === c) { if (gS(m.G[c.t], c.x, c.y) > -8 || c.holdT > 4.5) { tx = pk.x; ty = pk.y; } else if ((c.sp || 0) < 40) { tx = pk.x + gx / gd * 10; ty = pk.y + gy / gd * 10; } }   // стоит с шайбой или спрятался за своими воротами: идти прямо на шайбу
      go(p, tx, ty, 1, 3);
      // сторож: бросок летит, а он у своих ворот: шагает под шайбу
      if (pk.mode === 'shot' && pk.by.t !== t && hyp(p.x - g.cx, p.y - g.cy) < 36) { var vs = pk.vx * g.nx + pk.vy * g.ny, s0 = gS(g, pk.x, pk.y); if (vs > 1 && s0 < 0) { var cu = cl(gU(g, pk.x + pk.vx * (-s0 / vs), pk.y + pk.vy * (-s0 / vs)), -g.hw, g.hw), kq = gP(g, cu, -6); go(p, kq[0], kq[1], 1, 1); } }
      if ((onC || eng) && pk.own === c && !p.tele && p.pokeCd <= 0) { var dp = hyp(pk.x - p.x, pk.y - p.y);
        if (p.cfg.rough && dp < 24 && (c.x < XL + 30 || c.x > XR - 30 || c.y < YT + 30 || c.y > YB - 30) && m.rnd() < 0.05) p.tele = { k: 'shove', t: 0.36, d: 0.36, c: c };
        else if (dp < 23 && m.rnd() < (c.tele ? 0.2 : 0.07)) p.tele = { k: 'poke', t: 0.26, d: 0.26, c: c }; }
      else if (!onC && c && pk.own === c && !p.tele && p.pokeCd <= 0 && (c.tele && c.tele.k === 'shot' || c.hero && m.hold > 0.15) && hyp(pk.x - p.x, pk.y - p.y) < 21 && m.rnd() < 0.12) p.tele = { k: 'poke', t: 0.2, d: 0.2, c: c };
      // соседи: шапка на глаза Малому, раз за матч
      if (p.cfg.hat && !m.hatDone && m.T > 18 && pk.own !== m.hero && !busy(m.hero) && dist(p, m.hero) < 17 && m.rnd() < 0.03) { m.hatDone = 1; m.hero.blind = 1.9; m.hero.hat = 1.9; ev(m, 'hat', m.hero, p); }
    }
  }
  /* расстановка в атаке: один с шайбой, второй на другом краю или у дальней штанги, третий страхует сзади у центральной линии. px, py: где шайба; c: кто с ней (или кто идёт на неё) */
  function attackShape(m, t, c, px, py) {
    var g = m.G[1 - t], f = t ? -1 : 1, i, p, oth = [], back, wing, hum = function (q) { return q.hero && !m.allAI; }, dep = function (q) { return Math.abs(q.y - m.G[t].cy); };
    for (i = 0; i < 3; i++) { p = m.pl[t * 3 + i]; if (p !== c) oth.push(p); } if (oth.length < 2) return;
    var a = oth[0], b = oth[1]; if (hum(a) || hum(b)) { var h = hum(a) ? a : b, o = hum(a) ? b : a; if (dep(h) < Math.abs(py - m.G[t].cy) - 50) { back = h; wing = o; } else { back = o; wing = h; } }
    else { back = a.k === 2 ? a : b.k === 2 ? b : dep(a) < dep(b) ? a : b; wing = back === a ? b : a; }
    var cu = px - CX, side = cu > 25 ? -1 : cu < -25 ? 1 : wing.zs || (wing.x < CX ? -1 : 1), dG = Math.abs(py - g.cy), wide = Math.abs(cu) > 60; wing.zs = side;
    // крайний: далеко от ворот — широко по другому краю чуть впереди шайбы; близко — к дальней штанге. Малой ушёл на край: закрыть середину
    var c1 = dG < 140 ? [CX + side * (CORR && Math.abs(cu) < 50 ? 92 : 40), g.cy + f * 40] : [CX + side * (wide ? 60 : 104), (t ? Math.min : Math.max)(py - f * 36, g.cy + f * 52)], c2 = dG < 140 ? [CX + side * 96, g.cy + f * 78] : [CX + side * 104, (t ? Math.min : Math.max)(py - f * 80, g.cy + f * 52)];
    var o1 = lane(m, t, px, py, c1[0], c1[1], 3), o2 = lane(m, t, px, py, c2[0], c2[1], 3), pick = wing.zp && m.T < wing.zpT ? wing.zp : !o1 && o2 ? 2 : 1; if (pick !== wing.zp) { wing.zp = pick; wing.zpT = m.T + 0.9; } wing.zt = pick === 2 ? c2 : c1;
    // страхующий: позади шайбы, у центральной линии, сдвинут в сторону шайбы
    var by = t ? Math.max(py - 105, Math.min(CY - 12, py - 60)) : Math.min(py + 105, Math.max(CY + 12, py + 60)); back.zt = [CORR ? (Math.abs(cu) > 50 ? CX : CX - side * 96) : CX + cu * 0.45, cl(by, YT + 50, YB - 50)];
    for (i = 0; i < 2; i++) { p = oth[i]; if (hum(p) || busy(p) || p.commit > 0) continue; if (m.puck.mode === 'pass' && m.puck.to === p) continue; go(p, cl(p.zt[0], XL + 14, XR - 14), p.zt[1], 0.95, 5); }
  }
  function offense(m, t) {
    var pk = m.puck, c = pk.own && pk.own.t === t ? pk.own : pk.to, i, p; if (!c) return;
    for (i = 0; i < 3; i++) { p = m.pl[t * 3 + i]; if (p.hero && !m.allAI || busy(p) || p.commit > 0) continue;
      if (p === pk.own) { p.dz = m.T; carry(m, p); if (pk.own === p) carryMove(m, p); continue; }
      if (pk.mode === 'pass' && pk.to === p) { p.dz = m.T; var k = ((p.x - pk.x) * pk.vx + (p.y - pk.y) * pk.vy) / (pk.vx * pk.vx + pk.vy * pk.vy || 1); if (pk.bank === 1) go(p, p.x, p.y, 0); else go(p, pk.x + pk.vx * Math.max(0, k), pk.y + pk.vy * Math.max(0, k), 1, 2); continue; }
      if (!ZONES) { if (p.k === 2) { var og = m.G[t], hq = gP(og, cl(gU(og, pk.x, pk.y) * 0.6, -90, 90), -(Math.abs(CY - og.cy) + 10 - p.cfg.sag * 60)); go(p, hq[0], hq[1], 0.9, 4); continue; } var s = openSpot(m, p, c.gk ? p : c); go(p, s[0], s[1], 0.95, 5); } }
    if (ZONES) { if (c.gk) { var g0 = m.G[t], f0 = t ? 1 : -1; for (i = 0; i < 3; i++) { p = m.pl[t * 3 + i]; if (p.hero && !m.allAI || busy(p) || p.commit > 0 || (pk.mode === 'pass' && pk.to === p)) continue; go(p, CX + (p.k === 1 ? -96 : p.k === 2 ? 96 : 0), g0.cy + f0 * (p.k === 0 ? 150 : 90), 0.9, 6); } } else attackShape(m, t, c, c.x, c.y); }
  }
  function chase(m) {   // шайба ничья: от каждой команды на неё идёт один, остальные занимают зоны
    var pk = m.puck, t, i, p, lead = 0.25, px = cl(pk.x + pk.vx * lead, XL + 4, XR - 4), py = cl(pk.y + pk.vy * lead, YT + 4, YB - 4);
    for (t = 0; t < 2; t++) { var b = null, bd = 9e9; for (i = 0; i < 3; i++) { p = m.pl[t * 3 + i]; if (busy(p) || p.commit > 0) continue; var d = hyp(p.x - px, p.y - py) / p.max - (p.zc === 1 && m.T - p.zcT < 0.2 ? 0.15 : 0); if (d < bd) { bd = d; b = p; } }
      var hb = b && b.hero && !m.allAI, b2 = null; if (hb && bd > 0.5) { var d2 = 9e9; for (i = 1; i < 3; i++) { p = m.pl[i]; if (!busy(p) && hyp(p.x - px, p.y - py) < d2) { d2 = hyp(p.x - px, p.y - py); b2 = p; } } }   // Малой далеко: подстраховать ближним партнёром
      for (i = 0; i < 3; i++) { p = m.pl[t * 3 + i]; p.zc = 0; if (p.hero && !m.allAI || busy(p) || p.commit > 0) continue; if (p === b || p === b2) { p.zc = 1; p.zcT = m.T; p.dz = m.T; go(p, px, py, 1, 1); }
        else if (!ZONES) { var g = m.G[t], own = gS(g, pk.x, pk.y) > -230, q = own ? gP(g, (p.k === 1 ? -1 : 1) * 60, -56) : gP(m.G[1 - t], (p.k === 1 ? -1 : 1) * 96, -90 - p.k * 30); go(p, q[0], q[1], 0.85, 6); } }
      if (ZONES && b) { var mine = t === 0 ? py < CY : py > CY; if (mine) attackShape(m, t, b2 || b, px, py); else { var g2 = m.G[t], sd = px < CX ? 1 : -1, lowP = null, ld = 9e9; for (i = 0; i < 3; i++) { p = m.pl[t * 3 + i]; if (p === b || p === b2) continue; if (Math.abs(p.y - g2.cy) < ld) { ld = Math.abs(p.y - g2.cy); lowP = p; } }
          for (i = 0; i < 3; i++) { p = m.pl[t * 3 + i]; if (p === b || p === b2 || p.hero && !m.allAI || busy(p) || p.commit > 0) continue; if (p === lowP) go(p, g2.cx + (px - CX) * 0.3, g2.cy + (t ? 48 : -48), 0.9, 5); else go(p, CX + sd * 64, g2.cy + (t ? 120 : -120), 0.9, 5); } } } }
  }
  /* версия 6: КОРИДОРЫ И ДИСТАНЦИЯ (CORR = false: как в версии 5, для сравнения).
     К шайбе от команды идёт один («ведущий»: с шайбой, принимает пас, идёт на ничью шайбу или встречает соперника). Остальные:
     не ближе MATE_D к партнёру, не ближе PUCK_D к шайбе, не ближе OPP_D к чужому игроку без шайбы, каждый в своём продольном коридоре (левый, середина, правый). */
  var FIG = 0.88, CORR = true, MATE_D = 80, PUCK_D = 70, OPP_D = 42, OPP_2 = 60, LANE = 100;
  function laneOf(x) { return x < CX - LANE / 2 ? 0 : x > CX + LANE / 2 ? 2 : 1; }
  function space(m) {
    var pk = m.puck, t, i, j, p, q; if (pk.mode === 'pile' || pk.mode === 'dog') return;
    for (t = 0; t < 2; t++) {
      var act = null, ad = 9e9, free = [], used = [0, 0, 0], poss2 = poss(m) === t;
      if (pk.own && pk.own.t === t && !pk.own.gk) act = pk.own; else if (pk.mode === 'pass' && pk.to && pk.to.t === t && !pk.to.gk) act = pk.to;
      else for (i = 0; i < 3; i++) { p = m.pl[t * 3 + i]; if (p.out > 0 || p.pile > 0) continue; var hm = p.hero && !m.allAI, d0 = hyp(p.x - pk.x, p.y - pk.y); if ((p.dz === m.T || (hm && d0 < 46)) && d0 < ad) { ad = d0; act = p; } }
      m.act = m.act || [null, null]; m.act[t] = act;
      for (i = 0; i < 3; i++) { p = m.pl[t * 3 + i]; if (p.out > 0 || p.pile > 0) continue; if (p === act || (p.hero && !m.allAI)) used[laneOf(p.x)]++; else if (!busy(p) && !(p.commit > 0)) free.push(p); }
      // коридоры свободным: те, что не заняты ведущим и Малым; ближний, с запасом за тот, что уже держит
      var av = [0, 1, 2].filter(function (l) { return !used[l]; }); if (av.length < free.length) av = [0, 1, 2];
      if (free.length === 1) { p = free[0]; var bl = av[0], bc = 9e9; for (j = 0; j < av.length; j++) { var c1 = Math.abs(p.x - (CX + (av[j] - 1) * LANE)) - (p.ln === av[j] ? 30 : 0); if (c1 < bc) { bc = c1; bl = av[j]; } } p.ln = bl; }
      else if (free.length >= 2) { var best = null, bv = 9e9, a2, b2, c2; for (a2 = 0; a2 < av.length; a2++) for (b2 = 0; b2 < av.length; b2++) { if (a2 === b2) continue; for (c2 = 0; c2 < (free.length > 2 ? av.length : 1); c2++) { if (free.length > 2 && (c2 === a2 || c2 === b2)) continue; var L3 = [av[a2], av[b2], av[c2]], v = 0; for (j = 0; j < free.length; j++) v += Math.abs(free[j].x - (CX + (L3[j] - 1) * LANE)) - (free[j].ln === L3[j] ? 30 : 0); if (v < bv) { bv = v; best = L3; } } } for (j = 0; j < free.length; j++) free[j].ln = best[j]; }
      for (i = 0; i < free.length; i++) { p = free[i]; if (pk.mode === 'shot' && pk.by && pk.by.t !== t && hyp(p.x - m.G[t].cx, p.y - m.G[t].cy) < 40) continue;   // сторож шагает под бросок
        var wx = p.wx, wy = p.wy, mx = p.max, src = [], k;
        if (!(pk.mode === 'out' || pk.out > 0)) { src.push([pk.x, pk.y, poss2 ? MATE_D : PUCK_D, 1.4]); if (pk.mode === 'pass' && pk.to && !pk.to.gk) src.push([pk.to.x, pk.to.y, poss2 ? MATE_D : PUCK_D, 1.4]); else if (pk.own && !pk.own.gk) src.push([pk.x + pk.own.vx * 0.3, pk.y + pk.own.vy * 0.3, poss2 ? MATE_D : PUCK_D, 1.4]); }
        for (j = 0; j < 3; j++) { q = m.pl[t * 3 + j]; if (q !== p && !(q.out > 0) && !(q.pile > 0)) src.push([q.x, q.y, MATE_D, q === act || (q.hero && !m.allAI) ? 1.4 : 1]); }
        for (j = 0; j < 3; j++) { q = m.pl[(1 - t) * 3 + j]; if (!(q.out > 0) && !(q.pile > 0) && pk.own !== q) { var dq = dist(p, q), dbl = false, r3; for (r3 = 0; r3 < 3; r3++) { var tm = m.pl[t * 3 + r3]; if (tm !== p && !(tm.out > 0) && dist(tm, q) < dq) dbl = true; } src.push([q.x, q.y, dbl ? OPP_2 : OPP_D, dbl ? 1 : 0.7]); } }   // у чужого игрока уже стоит мой партнёр: вторым не подходить
        for (k = 0; k < src.length; k++) { var S = src[k], dx = p.x - S[0], dy = p.y - S[1], d = hyp(dx, dy); if (d >= S[2]) continue; if (d < 0.5) { dx = p.i % 2 ? 1 : -1; dy = t ? -1 : 1; d = hyp(dx, dy); } dx /= d; dy /= d; var vin = wx * dx + wy * dy; if (vin < 0) { wx -= dx * vin; wy -= dy * vin; } var f = mx * S[3] * Math.min(1, (S[2] - d) / 22 + 0.1); wx += dx * f; wy += dy * f; }
        // свой коридор: в атаке всегда, в обороне когда в том же коридоре на той же высоте стоит партнёр
        var lx = CX + (p.ln - 1) * LANE, off = lx - p.x, clash = false; for (j = 0; j < 3; j++) { q = m.pl[t * 3 + j]; if (q !== p && !(q.out > 0) && laneOf(q.x) === laneOf(p.x) && Math.abs(q.y - p.y) < 110) clash = true; }
        if (Math.abs(off) > (poss2 ? 34 : 46) && (poss2 || clash)) { var lf = mx * (clash ? 0.9 : 0.6) * (off > 0 ? 1 : -1); if (wx * lf < 0) wx = 0; wx += lf; }
        var wl = hyp(wx, wy), cap = mx * 1.12; if (wl > cap) { wx *= cap / wl; wy *= cap / wl; } if (wl < mx * 0.12) wx = wy = 0; p.wx = wx; p.wy = wy; }
    }
  }
  // не больше двух из одной команды рядом с шайбой: лишний (не тот, кто с шайбой, идёт на неё или встречает) отходит на своё место
  function uncrowd(m) {
    var pk = m.puck, t, i, p; if (pk.mode === 'pile') return;
    for (t = 0; t < 2; t++) { var n = 0, ex = []; for (i = 0; i < 3; i++) { p = m.pl[t * 3 + i]; if (p.out > 0 || p.pile > 0) continue; var d = hyp(p.x - pk.x, p.y - pk.y); if (d < 50) { n++; if (!(p.hero && !m.allAI) && !busy(p) && !(p.commit > 0) && p.dz !== m.T && pk.own !== p) ex.push([d, p]); } }
      ex.sort(function (a, b) { return a[0] - b[0]; }); while (n > 2 && ex.length) { var e = ex.pop(); p = e[1]; var dd = e[0] || 1, ax = (p.x - pk.x) / dd, ay = (p.y - pk.y) / dd; if (p.zt) { ax += (p.zt[0] - p.x) / 80; ay += (p.zt[1] - p.y) / 80; } go(p, p.x + ax * 50, p.y + ay * 50, 1, 1); n--; } }
  }
  function teleStep(m, p, dt) {
    var tl = p.tele, pk = m.puck; if (!tl) return; tl.t -= dt; if (tl.k === 'shot' || tl.k === 'pass' || tl.k === 'fake') { if (pk.own !== p) { p.tele = null; return; } }
    if (tl.t > 0) return; p.tele = null;
    if (tl.k === 'shot') shoot(m, p, tl.tx, tl.ty, p.cfg.err, p.cfg.pow, false);
    else if (tl.k === 'pass') { if (!busy(tl.to)) { var ln = passLine(m, p, tl.to, 1); passTo(m, p, tl.to, ln || tl.ln, 0.03); } }
    else if (tl.k === 'fake') { p.think = 0.25; p.holdT = Math.max(p.holdT, 0.3); }
    else if (tl.k === 'poke') { if (pk.own === tl.c && !(hyp(pk.x - p.x, pk.y - p.y) > 27 && m.rnd() < (p.cfg.patient || 0))) aiPoke(m, p, tl.c); else p.pokeCd = 0.4; }
    else if (tl.k === 'shove') { var c = tl.c; if (pk.own === c && dist(p, c) < 26 && !busy(c)) { p.act = 'shove'; p.actT = 0.3; p.pokeCd = 1.6; if (c.dekeT > 0) { p.stun = 0.7; ev(m, 'shvMiss', p); } else { if (c.hero) { m.st.give++; m.lastGive = m.T; heat(m, 0.12); m.hold = 0; } shoveHit(m, p, c, m.rnd() < 0.55); } } }
  }
  function goalie(m, g, dt) {
    var gl = m.G[g.t], pk = m.puck, lim = gl.hw - 6, tu;
    if (pk.own === g) { g.holdT -= dt; if (g.holdT <= 0) { var b = null, bv = -9, i; for (i = 0; i < 3; i++) { var o = m.pl[g.t * 3 + i]; if (busy(o)) continue; var v = nearOpp(m, g.t, o.x, o.y) - dist(o, g) * 0.15 + (lane(m, g.t, g.x, g.y, o.x, o.y) ? 40 : 0); if (v > bv) { bv = v; b = o; } } if (b) passTo(m, g, b, [b.x, b.y, 0], 0.02); else loose(m, 0, gl.ny * -120, g); } return; }
    if (pk.mode === 'shot' && pk.shot && m.T - pk.shot.T > 0.09) { var s0 = gS(gl, pk.x, pk.y), vs = pk.vx * gl.nx + pk.vy * gl.ny; tu = vs > 1 ? gU(gl, pk.x + pk.vx * (-s0 / vs), pk.y + pk.vy * (-s0 / vs)) : g.u; }
    else tu = gU(gl, pk.x, pk.y) * cl(1 - (-gS(gl, pk.x, pk.y)) / 260, 0.25, 0.8);
    tu = cl(tu, -lim, lim); var sp = g.gc.sp * dt; g.mv = Math.abs(tu - g.u) > 1 ? (tu > g.u ? 1 : -1) : 0; g.u += cl(tu - g.u, -sp, sp); var q = gP(gl, g.u, -5); g.x = q[0]; g.y = q[1];
  }

  /* ---------- движение ---------- */
  function movePl(m, p, dt) {
    p.ppx = p.x; p.ppy = p.y;
    if (p.out > 0) { p.out -= dt; if (p.out <= 0) { p.x = cl(p.ox, XL + 10, XR - 10); p.y = cl(p.oy, YT + 10, YB - 10); p.vx = p.vy = 0; p.stun = 0.25; p.home = 0; ev(m, 'back', p); } return; }
    if (p.pile > 0) { p.pile -= dt; if (p.pile <= 0 && m.pile && m.puck.mode === 'pile') { m.puck.mode = 'free'; m.puck.x = p.x; m.puck.y = p.y; take(m, p, 'pile'); if (p.t === 1) m.lastPile = m.T; ev(m, 'pileUp', p); } return; }
    var H = p.hero && !m.allAI, acc = H ? (m.weather === 'frost' ? 2600 : 1e6) : m.weather === 'frost' ? 380 : 560, mx = p.max, has = m.puck.own === p;
    if (p.stun > 0 || p.fall > 0) { p.stun -= dt; p.fall -= dt; p.wx = p.wy = 0; acc = 420; }
    if (has) mx *= H ? 0.88 : 0.9; if (p.boost > 0) { p.boost -= dt; if (has) mx *= 1.25; } if (H) { if (m.hold > 0) mx *= 0.45; if (m.cover) mx *= 0.62; if (p.blind > 0) mx *= 0.7; var jl = hyp(m.inp.jx, m.inp.jy), jk = jl > 1 ? 1 / jl : 1, bx = 0, by = 0; if (p.blind > 0) { bx = Math.sin(m.T * 5) * 0.6; by = Math.cos(m.T * 3.7) * 0.6; } var ux = m.inp.jx * jk + bx, uy = m.inp.jy * jk + by, pk2 = m.puck, aa = m.auto ? autoAim(m) : null, tq = null;
      if (aa) { var ad = hyp(aa[0] - p.x, aa[1] - p.y) || 1; ux = (aa[0] - p.x) / ad; uy = (aa[1] - p.y) / ad; if (ad < 3) ux = uy = 0; }
      else if (!pk2.own && (pk2.mode === 'free' || (pk2.mode === 'pass' && pk2.to === p)) && !(pk2.noP === p && pk2.noT > 0)) {   // шайба рядом или пас идёт тебе: курс доворачивается к ней
        var v2 = pk2.vx * pk2.vx + pk2.vy * pk2.vy, kk = v2 > 400 ? cl(((p.x - pk2.x) * pk2.vx + (p.y - pk2.y) * pk2.vy) / v2, 0, 0.6) : 0; tq = [pk2.x + pk2.vx * kk, pk2.y + pk2.vy * kk]; var td = hyp(tq[0] - p.x, tq[1] - p.y) || 1, rng = pk2.mode === 'pass' ? 70 : 46, ul = hyp(ux, uy);
        if (td < rng && td > 2) { var tx = (tq[0] - p.x) / td, ty = (tq[1] - p.y) / td; if (ul < 0.15) { if (pk2.mode === 'pass' || td < 26) { var gk2 = Math.min(1, td / 12); ux = tx * gk2; uy = ty * gk2; } } else if ((ux * tx + uy * ty) / ul > 0.2) { var w = (pk2.mode === 'pass' ? 0.7 : 0.55) * cl(((ux * tx + uy * ty) / ul - 0.2) / 0.5, 0, 1); ux = ux * (1 - w) + tx * ul * w; uy = uy * (1 - w) + ty * ul * w; } } }
      p.wx = ux * mx; p.wy = uy * mx; if (p.stun > 0 || m.ph !== 'play') p.wx = p.wy = 0; }
    else if (p.blind > 0) { p.wx = Math.sin(m.T * 4 + p.i) * mx * 0.5; p.wy = Math.cos(m.T * 3 + p.i * 2) * mx * 0.5; }
    if (p.commit > 0) { p.commit -= dt; var dr = Math.exp(-1.6 * dt); p.vx *= dr; p.vy *= dr; }
    else if (p.dashT > 0) { p.dashT -= dt; }
    else { var dvx = p.wx - p.vx, dvy = p.wy - p.vy, dv = hyp(dvx, dvy), st = acc * dt; if (dv <= st) { p.vx = p.wx; p.vy = p.wy; } else { p.vx += dvx / dv * st; p.vy += dvy / dv * st; } }
    p.x += p.vx * dt; p.y += p.vy * dt; var sp = hyp(p.vx, p.vy); p.st += sp * dt; p.sp = sp;
    if (sp > 22 && !(p.actT > 0) && !(H && (m.hold > 0 || m.cover))) { var k = H ? 1 : Math.min(1, dt * 12); p.fx += (p.vx / sp - p.fx) * k; p.fy += (p.vy / sp - p.fy) * k; }
    else if ((H && (m.hold > 0 || m.cover)) || (p.tele && p.tele.k === 'shot')) { var tx = H && m.hold > 0 ? m.G[1].cx : p.tele ? p.tele.tx : m.puck.x, ty = H && m.hold > 0 ? m.G[1].cy : p.tele ? p.tele.ty : m.puck.y, dd = hyp(tx - p.x, ty - p.y) || 1; p.fx += ((tx - p.x) / dd - p.fx) * 0.3; p.fy += ((ty - p.y) / dd - p.fy) * 0.3; }
    var fl = hyp(p.fx, p.fy) || 1; p.fx /= fl; p.fy /= fl;
    if (p.dekeT > 0) p.dekeT -= dt; if (p.dekeCd > 0) p.dekeCd -= dt; if (p.dashCd > 0) p.dashCd -= dt; if (p.pokeCd > 0) p.pokeCd -= dt; if (p.actT > 0) p.actT -= dt; if (p.blind > 0) p.blind -= dt; if (p.hat > 0) p.hat -= dt; if (p.tell > 0) p.tell -= dt;
    bound(p, 7, 0);
    // чужие ворота с сеткой: не проехать насквозь
    for (var gi = 0; gi < 2; gi++) { var g = m.G[gi]; if (!g.net) continue; var u = gU(g, p.x, p.y), s = gS(g, p.x, p.y); if (Math.abs(u) < g.hw + 5 && s > -4 && s < g.dep + 5) { var eu = g.hw + 5 - Math.abs(u), e0 = s + 4, e1 = g.dep + 5 - s, q; if (eu < e0 && eu < e1) q = gP(g, (u < 0 ? -1 : 1) * (g.hw + 5), s); else if (e0 < e1) q = gP(g, u, -4); else q = gP(g, u, g.dep + 5); p.x = q[0]; p.y = q[1]; } }
  }
  // борт коробки: прямые стенки и скруглённые углы. Отдаёт скорость удара о борт (0: не задел)
  function bound(o, r, rest) {
    var hit = 0, cx = o.x < XL + CORN ? XL + CORN : o.x > XR - CORN ? XR - CORN : 0, cy = o.y < YT + CORN ? YT + CORN : o.y > YB - CORN ? YB - CORN : 0, vn;
    if (cx && cy) { var dx = o.x - cx, dy = o.y - cy, d = hyp(dx, dy), R = CORN - r; if (d > R) { dx /= d; dy /= d; o.x = cx + dx * R; o.y = cy + dy * R; vn = o.vx * dx + o.vy * dy; if (vn > 0) { o.vx -= (1 + rest) * vn * dx; o.vy -= (1 + rest) * vn * dy; hit = vn; } } return hit; }
    if (o.x < XL + r) { o.x = XL + r; if (o.vx < 0) { hit = -o.vx; o.vx = -o.vx * rest; } } else if (o.x > XR - r) { o.x = XR - r; if (o.vx > 0) { hit = o.vx; o.vx = -o.vx * rest; } }
    if (o.y < YT + r) { o.y = YT + r; if (o.vy < 0) { hit = Math.max(hit, -o.vy); o.vy = -o.vy * rest; } } else if (o.y > YB - r) { o.y = YB - r; if (o.vy > 0) { hit = Math.max(hit, o.vy); o.vy = -o.vy * rest; } }
    return hit;
  }
  function collide(m) {
    var i, j, a, b; for (i = 0; i < 6; i++) { a = m.pl[i]; if (a.out > 0 || a.pile > 0) continue; for (j = i + 1; j < 6; j++) { b = m.pl[j]; if (b.out > 0 || b.pile > 0) continue; var dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy); if (d < 13 && d > 0.01) { var k = (13 - d) / 2 / d; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; } } }
    var h = m.hero; if (h.shv && h.commit > 0) { var t = h.shv.p, dd = dist(h, t); if (dd < 15 && !busy(t)) { var strong = h.shv.d0 > 20 || !!h.cfg.strong; h.shv = null; h.commit = 0; h.vx *= 0.3; h.vy *= 0.3; shoveHit(m, h, t, strong); } } else if (h.shv) { h.shv = null; h.stun = 0.45; heat(m, 0.05); ev(m, 'shvMiss', h); }
  }
  function goalIn(m, g, u) {
    var pk = m.puck, t = 1 - g.t, sh = pk.shot, by = sh ? sh.by : pk.by, gk = m.gk[g.t];
    if (gk && pk.own !== gk) { var gap = Math.abs(u - gk.u), gc = gk.gc, ps = gap < gc.a ? 0.94 : gap < gc.b ? 0.6 : gap < gc.c ? 0.22 : 0; if (sh && sh.one) ps *= 0.8; if (hyp(pk.vx, pk.vy) < 200) ps = gap < gc.b ? 1 : ps;
      if (m.rnd() < ps) { m.st.sv[g.t]++; gk.act = gap < gc.a ? 'pad' : 'glove'; gk.actT = 0.5; ev(m, 'save', gk, by); if (sh && sh.by.hero) heat(m, 0.03); if (m.rnd() < 0.55) { pk.x = gk.x; pk.y = gk.y; take(m, gk, 'save'); gk.holdT = 0.7; } else { var sp = 150 + m.rnd() * 90, a = (m.rnd() - 0.5) * 2.2; loose(m, -g.nx * sp * Math.cos(a) + g.dx * sp * Math.sin(a), -g.ny * sp * Math.cos(a) + g.dy * sp * Math.sin(a), null); var q = gP(g, u, -6); pk.x = q[0]; pk.y = q[1]; pk.noP = gk; } return; } gk.act = 'lost'; gk.actT = 1.2; }
    if (pk.ox != null && (t === 0 ? pk.oy > CY : pk.oy < CY)) { m.st.far = (m.st.far || 0) + 1; ev(m, 'far', by); if (gk) { pk.x = gk.x; pk.y = gk.y; take(m, gk, 'save'); gk.holdT = 0.9; } else loose(m, -g.nx * 120, -g.ny * 120, null); return; }   // бросок со своей половины не считается
    m.sc[t]++; m.ph = 'goal'; m.phT = 2; m.goalT = t; m.scorer = by; pk.vx *= 0.15; pk.vy *= 0.15; pk.mode = 'in'; m.hold = 0; m.cover = false;
    if (t === 0) { if (by && by.hero) { m.st.hg++; heat(m, -0.18); } else { m.st.mg++; if (sh && sh.from && sh.from.hero) m.st.ha++; heat(m, -0.08); } m.why = ''; }
    else { var w = 'team', h = m.hero, mine = m.pl[3], near = null; if (m.T - m.lastOut < 4 || h.out > 0) w = 'out'; else if (m.T - m.lastPile < 4) w = 'pile'; else if (m.T - m.lastLunge < 3.2) w = 'lunge'; else if (m.T - m.lastGive < 5) w = 'give'; else if (by === mine) w = sh && sh.hd < 32 ? 'near' : 'let'; else if (sh && sh.from === mine) w = 'pass';
      if (w === 'team') { var mk = by && by.t === 1 && !by.gk ? m.pl[by.k] : m.pl[1]; near = mk.hero ? m.pl[1].name : mk.name; }
      m.why = WHY[w] + (w === 'team' ? near + '.' : ''); m.st.why.push(w); if (w !== 'team') m.st.mine++; heat(m, w === 'team' ? 0.12 : 0.24); }
    ev(m, 'goal', t, by);
  }
  function puckStep(m, dt) {
    var pk = m.puck, i, p, g, gi, A = all(m);
    if (pk.out > 0) { pk.out -= dt; if (pk.out <= 0) { var ix = cl(pk.x, XL + 20, XR - 20), iy = cl(pk.y, YT + 20, YB - 20); var d = hyp(CX - ix, CY - iy) || 1; pk.x = ix; pk.y = iy; pk.vx = (CX - ix) / d * 170 + gauss(m) * 60; pk.vy = (CY - iy) / d * 170 + gauss(m) * 60; pk.mode = 'free'; pk.tested = {}; pk.noP = null; ev(m, 'thrown'); } return; }
    if (pk.mode === 'pile' || pk.mode === 'in' || pk.mode === 'dog') return;
    if (pk.own) { p = pk.own; pk.x = p.x + p.fx * 9; pk.y = p.y + p.fy * 9; pk.vx = p.vx; pk.vy = p.vy; if (!p.gk) p.holdT += dt; if (busy(p)) loose(m, p.vx * 0.5, p.vy * 0.5, p);
      // завёз шайбу в ворота сам
      for (gi = 0; gi < 2; gi++) { g = m.G[gi]; if (pk.own && !pk.own.gk && pk.px != null) { var s0 = gS(g, pk.px, pk.py), s1 = gS(g, pk.x, pk.y); if (s0 <= 0 && s1 > 0 && Math.abs(gU(g, pk.x, pk.y)) < g.hw - 1 && !m.gk[gi]) { var by = pk.own; loose(m, 0, 0, null); pk.by = by; goalIn(m, g, gU(g, pk.x, pk.y)); } } }
      pk.px = pk.x; pk.py = pk.y; return; }
    if (pk.noT > 0) pk.noT -= dt;
    var x0 = pk.x, y0 = pk.y; pk.x += pk.vx * dt; pk.y += pk.vy * dt;
    var f = Math.exp(-(pk.mode === 'shot' ? 0.55 : m.fr * (pk.mode === 'pass' ? 0.45 : 1)) * dt); pk.vx *= f; pk.vy *= f;
    var sp = hyp(pk.vx, pk.vy);
    // ворота: гол, сетка сзади и сбоку, штанги
    for (gi = 0; gi < 2; gi++) { g = m.G[gi]; var a0 = gS(g, x0, y0), a1 = gS(g, pk.x, pk.y), u = gU(g, pk.x, pk.y), q;
      if (a0 <= 0 && a1 > 0) { var k = a0 === a1 ? 0 : -a0 / (a1 - a0), uc = gU(g, x0 + (pk.x - x0) * k, y0 + (pk.y - y0) * k); if (Math.abs(uc) < g.hw - 1.5) { goalIn(m, g, uc); if (m.ph === 'goal') return; continue; } if (Math.abs(uc) < g.hw + 2.5) { pk.vx = -pk.vx * 0.5 + g.dx * (uc < 0 ? -1 : 1) * sp * 0.4; pk.vy = -pk.vy * 0.5 + g.dy * (uc < 0 ? -1 : 1) * sp * 0.4; pk.x = x0; pk.y = y0; if (pk.mode === 'shot') { pk.mode = 'free'; ev(m, 'post'); } pk.tested = {}; continue; } }
      if (g.net && Math.abs(u) < g.hw + 1 && a1 > 0 && a1 < g.dep) { var eu = g.hw + 1 - Math.abs(u), eb = a1 + 1; if (eu < eb) { q = gP(g, (u < 0 ? -1 : 1) * (g.hw + 1.5), a1); var vu = pk.vx * g.dx + pk.vy * g.dy; pk.vx -= 1.5 * vu * g.dx; pk.vy -= 1.5 * vu * g.dy; } else { q = gP(g, u, -1.5); pk.vx = -g.nx * 60; pk.vy = -g.ny * 60; } pk.x = q[0]; pk.y = q[1]; if (pk.mode !== 'free') { pk.mode = 'free'; pk.to = null; } } }
    // борт: отскок; сильный бросок мимо ворот иногда улетает за борт
    var hit = bound(pk, 3, pk.mode === 'shot' ? 0.45 : 0.72);
    if (hit > 0) { if (pk.mode === 'shot') { if (hit > 330 && m.rnd() < 0.16) { pk.out = 1.5; pk.mode = 'out'; pk.vx = pk.vy = 0; pk.y += pk.y < CY ? -14 : 14; if (pk.x < XL + 8) pk.x -= 14; else if (pk.x > XR - 8) pk.x += 14; m.st.outs++; ev(m, 'out'); return; } pk.mode = 'free'; pk.shot = null; ev(m, 'board'); } else if (hit > 120) ev(m, 'board'); pk.tested = {}; if (pk.mode === 'pass') pk.bank = 2; }
    if (pk.mode === 'shot' && sp < 200) pk.mode = 'free'; if (pk.mode === 'pass' && sp < 110) { pk.mode = 'free'; pk.to = null; }
    // кто дотянулся
    var best = null, bd = 99;
    for (i = 0; i < A.length; i++) { p = A[i]; if (busy(p) || (p === pk.noP && pk.noT > 0) || pk.tested[p.i]) continue; var d2 = Math.min(seg(p.x, p.y, x0, y0, pk.x, pk.y), p.ppx != null ? seg(pk.x, pk.y, p.ppx, p.ppy, p.x, p.y) : 99), H = p.hero && !m.allAI, rc = p.cfg.reach || 10;
      if (p.gk) { if (pk.mode !== 'shot' && d2 < 10 && sp < 260) { take(m, p, 'gk'); p.holdT = 0.6; return; } continue; }
      if (pk.self > m.T && !p.hero && d2 < 30) continue;
      if (pk.mode === 'pass') { if (p === pk.to) { if (d2 < (p.hero ? RECVH : RECV) && !(p.blind > 0 && m.rnd() < 0.5)) { take(m, p, 'pass'); return; } }
        else if (p.t !== pk.by.t) { var r = H ? (m.cover ? 22 : 11) : rc; if (d2 < r) { pk.tested[p.i] = 1; if (m.rnd() < (H ? (m.cover ? 0.95 : 0.6) : p.commit > 0 ? 0.15 : p.cfg.cut)) { if (pk.by.hero) { m.st.give++; m.lastGive = m.T; heat(m, 0.1); } if (H) { m.st.cut++; heat(m, -0.06); } take(m, p, 'cut'); ev(m, 'cut', p); return; } } }
        else if (d2 < 8) { take(m, p, 'pass'); return; } }
      else if (pk.mode === 'shot') { var kp = hyp(p.x - m.G[p.t].cx, p.y - m.G[p.t].cy) < 32; if (p.t !== pk.by.t && d2 < (H && m.cover ? 14 : kp ? 12 : 9.5)) { pk.tested[p.i] = 1; if (m.rnd() < (H ? (m.cover ? 0.85 : 0.5) : kp ? 0.85 : 0.8)) { var a = m.rnd() * 6.28; pk.mode = 'free'; pk.vx = Math.cos(a) * 120; pk.vy = Math.sin(a) * 120; pk.shot = null; pk.tested = {}; ev(m, 'block', p); if (H) heat(m, -0.05); return; } } }
      else if (d2 < (p.hero ? PICKH : pk.by && pk.by.hero && pk.by !== p && p.t === 1 && m.T - pk.byT < 0.5 ? 11 : PICK) + (p.dashT > 0 ? 4 : 0) && d2 < bd && !(p.commit > 0.3)) { if (sp > 520 && !p.hero && m.rnd() < 0.4) { pk.tested[p.i] = 1; continue; } bd = d2; best = p; } }
    if (best) take(m, best, 'free');
  }
  /* ---------- двор: мама, собака, снежок ---------- */
  function yard(m, dt) {
    var i, pk = m.puck; if (m.pileCd > 0) m.pileCd -= dt;
    for (i = 0; i < m.plan.length; i++) { var e = m.plan[i]; if (e.done || m.T < e.T || m.ph !== 'play') continue; e.done = 1;
      if (e.k === 'mom') { var c = [1, 2, 4, 5].filter(function (k) { return !busy(m.pl[k]) && pk.own !== m.pl[k]; }); if (c.length) { var p = m.pl[c[Math.floor(m.rnd() * c.length)]]; p.out = 7.5; p.home = 1; p.ox = p.x < CX ? XL - 1 : XR + 1; p.oy = cl(p.y, YT + 30, YB - 30); p.tele = null; ev(m, 'mom', p); } }
      else if (e.k === 'dog') { m.dog = { x: CX + (m.rnd() - 0.5) * 120, y: YB + 20, t: 6, has: 0, fx: 0, fy: -1 }; ev(m, 'dog'); } }
    var dg = m.dog; if (dg) { dg.t -= dt; var tx, ty; if (dg.has > 0) { dg.has -= dt; tx = dg.tx; ty = dg.ty; pk.x = dg.x + dg.fx * 8; pk.y = dg.y + dg.fy * 8; if (dg.has <= 0) { pk.mode = 'free'; pk.vx = pk.vy = 0; pk.tested = {}; pk.noP = null; dg.t = Math.min(dg.t, 1.5); dg.done = 1; ev(m, 'dogDrop'); } } else if (dg.done || dg.t < 1.5) { tx = dg.x; ty = YB + 40; } else { tx = pk.x; ty = pk.y; }
      var d = hyp(tx - dg.x, ty - dg.y) || 1; dg.fx = (tx - dg.x) / d; dg.fy = (ty - dg.y) / d; dg.x += dg.fx * 215 * dt; dg.y += dg.fy * 215 * dt;
      if (!dg.has && !dg.done && dg.t >= 1.5 && d < 10 && pk.mode !== 'pile' && pk.mode !== 'out' && !(pk.own && pk.own.gk) && m.ph === 'play') { if (pk.own) loose(m, 0, 0, null); pk.mode = 'dog'; pk.to = null; pk.shot = null; dg.has = 1.5; dg.tx = cl(CX + (m.rnd() - 0.5) * 180, XL + 20, XR - 20); dg.ty = cl(CY + (m.rnd() - 0.5) * 200, YT + 30, YB - 30); m.hold = 0; ev(m, 'dogGot'); }
      if (dg.t <= 0 && !(dg.has > 0)) m.dog = null; }
    var b = m.ball; if (b) { b.t -= dt; if (b.t <= 0) { m.ball = null; var o = b.to; if (!busy(o)) { o.stun = 1; o.tele = null; if (pk.own === o) loose(m, gauss(m) * 70, gauss(m) * 70, o); ev(m, 'ballHit', o); } } }
  }
  function step(m, dt) {
    var i, p, pk = m.puck, A; m.RT = (m.RT || 0) + dt; if (m.slowT > 0) { m.slowT -= dt; m.st.slowSec += dt; } if (m.slowCd > 0) m.slowCd -= dt; m.slowK += ((m.slowT > 0 ? SLOWK : 1) - m.slowK) * Math.min(1, dt * 16); if (m.ph !== 'play') { m.slowT = 0; }
    var hasP = pk.own === m.hero; if (hasP !== m.hadP) { m.hadP = hasP; m.flipN++; if (m.stDown != null) { m.stDown = null; m.auto = false; } if (m.g && !m.g.burn) { m.g.burn = true; m.hold = 0; m.st.burn++; ev(m, 'burn'); } }
    if (m.g && !m.allAI) gStep(m); if (m.g1 && !m.allAI) autoActs(m);
    if (!m.allAI && m.ph === 'play' && hasP && m.slowOn && m.slowCd <= 0) { var nq = nearOpp(m, 0, m.hero.x, m.hero.y); if (nq < 30 || (nq < 44 && xg(m, 0, m.hero.x, m.hero.y, 0.15) > 0.2)) slowGo(m, 'press'); }
    dt *= TEMPO * m.slowK; m.T += dt; CUR = m;
    if (m.ph === 'end') return;
    if (m.ph === 'start') { m.phT -= dt; if (m.phT <= 0) m.ph = 'play'; }
    if (m.ph === 'goal') { m.phT -= dt; for (i = 0; i < 6; i++) { p = m.pl[i]; p.wx = p.wy = 0; p.vx *= 0.9; p.vy *= 0.9; p.x += p.vx * dt; p.y += p.vy * dt; bound(p, 7, 0); if (p.out > 0) p.out -= dt; } if (m.phT <= 0) { if (m.sc[0] >= TO || m.sc[1] >= TO || m.decider || m.T - m.t0 >= LAMP) { if (m.sc[0] !== m.sc[1]) { m.ph = 'end'; ev(m, 'end'); return; } m.decider = true; } place(m, 1 - m.goalT); m.ph = 'start'; m.phT = 0.9; } return; }
    if (m.ph === 'play' && m.T - m.t0 >= LAMP && !m.decider && !m.tut) { if (m.sc[0] !== m.sc[1]) { m.ph = 'end'; m.lamp = 1; ev(m, 'end'); return; } m.decider = true; ev(m, 'decider'); }
    if (m.bot && !m.allAI) botStep(m, dt);
    var H = !m.allAI; if (H) { if (m.hold > 0) { if (pk.own === m.hero) { m.hold += dt; heat(m, -0.05 * dt); } else m.hold = 0; } if (m.cover) { if (poss(m) === 1 && !busy(m.hero)) heat(m, -0.07 * dt); else m.cover = false; } heat(m, -0.012 * dt); }
    if (m.ph === 'play') { var ps = poss(m); if (pk.mode === 'pile' || pk.mode === 'dog' || pk.mode === 'out') { for (i = 0; i < 6; i++) { p = m.pl[i]; if (!(p.hero && H) && !busy(p)) go(p, p.x, p.y, 0); } } else if (m.tut) { for (i = 1; i < 6; i++) { p = m.pl[i]; if (pk.mode === 'pass' && pk.to === p && pk.bank !== 1 && !busy(p)) { var tk = ((p.x - pk.x) * pk.vx + (p.y - pk.y) * pk.vy) / (pk.vx * pk.vx + pk.vy * pk.vy || 1); go(p, pk.x + pk.vx * Math.max(0, tk), pk.y + pk.vy * Math.max(0, tk), 1, 2); } else go(p, p.x, p.y, 0); } } else if (ps < 0) { chase(m); if (ZONES) uncrowd(m); if (CORR) space(m); } else { offense(m, ps); defend(m, 1 - ps); if (ZONES) uncrowd(m); if (CORR) space(m); }
      for (i = 0; i < 6; i++) teleStep(m, m.pl[i], dt); } else for (i = 0; i < 6; i++) { m.pl[i].wx = m.pl[i].wy = 0; }
    for (i = 0; i < 6; i++) movePl(m, m.pl[i], dt); collide(m);
    for (i = 0; i < 2; i++) if (m.gk[i]) { goalie(m, m.gk[i], dt); if (m.gk[i].actT > 0) m.gk[i].actT -= dt; }
    if (m.pile) { var any = false; for (i = 0; i < 6; i++) if (m.pl[i].pile > 0) any = true; if (!any || pk.mode !== 'pile') { if (pk.mode === 'pile') pk.mode = 'free'; for (i = 0; i < 6; i++) if (m.pl[i].pile > 0) { m.pl[i].pile = Math.min(m.pl[i].pile, 0.5); } if (!any) m.pile = null; } }
    m.auto = m.stDown != null && m.RT - m.stDown >= 0.18; if (m.auto) autoSteal(m);
    // замер кучи: сколько полевых рядом с шайбой, как далеко друг от друга партнёры, как широко стоит команда
    if (m.ph === 'play' && !m.tut && !m.pile && (m.zc = (m.zc || 0) + 1) % 6 === 0) { var Z = m.st.z || (m.st.z = { n: 0, all: 0, team: 0, dist: 0, wid: 0, all70: 0 }), n0 = 0, n1 = 0, n70 = 0, t2; Z.n++;
      for (i = 0; i < 6; i++) { p = m.pl[i]; if (p.out > 0) continue; var zd = hyp(p.x - pk.x, p.y - pk.y); if (zd < 70) n70++; if (zd < 45) { if (p.t) n1++; else n0++; } } if (n70 > 4) Z.all70++; if (n0 + n1 > 3) Z.all++; if (n0 > 2 || n1 > 2) Z.team++;
      var L6 = m.pl.filter(function (q) { return !(q.out > 0); }), n60 = 0, tri = false, a3, b3, c3; for (i = 0; i < L6.length; i++) if (hyp(L6[i].x - pk.x, L6[i].y - pk.y) < 60) n60++; if (n60 > 2) Z.p2 = (Z.p2 || 0) + 1; if (n60 > 3) Z.p3 = (Z.p3 || 0) + 1;
      for (a3 = 0; a3 < L6.length && !tri; a3++) for (b3 = a3 + 1; b3 < L6.length && !tri; b3++) for (c3 = b3 + 1; c3 < L6.length; c3++) { var mx3 = (L6[a3].x + L6[b3].x + L6[c3].x) / 3, my3 = (L6[a3].y + L6[b3].y + L6[c3].y) / 3; if (hyp(L6[a3].x - mx3, L6[a3].y - my3) < 40 && hyp(L6[b3].x - mx3, L6[b3].y - my3) < 40 && hyp(L6[c3].x - mx3, L6[c3].y - my3) < 40) { tri = true; break; } } if (tri) Z.tri = (Z.tri || 0) + 1;
      for (t2 = 0; t2 < 2; t2++) { var T6 = L6.filter(function (q) { return q.t === t2; }), mn = 999, lu = [0, 0, 0]; for (a3 = 0; a3 < T6.length; a3++) { lu[laneOf(T6[a3].x)] = 1; for (b3 = a3 + 1; b3 < T6.length; b3++) mn = Math.min(mn, dist(T6[a3], T6[b3])); } if (T6.length > 1) { Z.mdN = (Z.mdN || 0) + 1; Z.md = (Z.md || 0) + mn; if (mn < 50) Z.mlow = (Z.mlow || 0) + 1; } if (poss(m) === t2 && T6.length === 3) { Z.lnN = (Z.lnN || 0) + 1; if (lu[0] + lu[1] + lu[2] === 3) Z.ln = (Z.ln || 0) + 1; } }
      for (t2 = 0; t2 < 2; t2++) { var q0 = m.pl[t2 * 3], q1 = m.pl[t2 * 3 + 1], q2 = m.pl[t2 * 3 + 2], mx = (q0.x + q1.x + q2.x) / 3; Z.dist += (dist(q0, q1) + dist(q1, q2) + dist(q0, q2)) / 6; Z.wid += Math.sqrt(((q0.x - mx) * (q0.x - mx) + (q1.x - mx) * (q1.x - mx) + (q2.x - mx) * (q2.x - mx)) / 3) / 2; } }
    if (m.ph === 'play') { puckStep(m, dt / 2); if (m.ph === 'play') puckStep(m, dt / 2); if (!m.tut) yard(m, dt);
      // шайба стоит, и никто не едет: подтолкнуть к ближнему (страховка от застревания)
      if (!pk.own && pk.mode === 'free' && hyp(pk.vx, pk.vy) < 8) { m.idle += dt; if (m.idle > 3) { m.idle = 0; m.st.stuck++; if (m.dbg) console.log('stuck', pk.x | 0, pk.y | 0, m.pl.map(function (p) { return (p.x | 0) + ',' + (p.y | 0) + (busy(p) ? 'b' : '') + (p.commit > 0 ? 'c' : ''); }).join(' ')); pk.vx = (CX - pk.x) * 0.8; pk.vy = (CY - pk.y) * 0.8; } } else m.idle = 0; }
  }
  function result(m) { return { sc: m.sc.slice(), win: m.sc[0] > m.sc[1], lamp: !!m.lamp, sec: m.T, st: m.st, heat: m.heat, tier: m.tier }; }

  /* ---------- боты за Малого: «стоит», «разумный», «бросается на всё» ---------- */
  function botStep(m, dt) {
    var h = m.hero, pk = m.puck, c = ctx(m), b = m.bb || (m.bb = { t: 0, tap: 0 }), st = m.bot, g = m.G[1], og = m.G[0], mine = m.pl[3], i, o;
    // схема «одна кнопка»: бот тоже жмёт одну кнопку. Бросок: держит; пас, тычок, «дай!», с лёта: коротко; рывок, финт, толчок: только сами
    function P(mm, id) { if (!m.g1) return press(mm, id); if (id === 'tap') return press(mm, 'tap'); if (id === 'deke' || id === 'dash') return; if (m.g) return; if (id === 'shot') { press(mm, 'g'); b.gUp = m.RT + G_WIND0 + G_WIND + 0.05; } else { press(mm, 'g'); unpress(mm, 'g'); } }
    if (m.g1 && m.g && (b.gUp ? m.RT >= b.gUp : m.g.burn)) { unpress(m, 'g'); b.gUp = 0; }
    m.inp.jx = m.inp.jy = 0; if (st === 'stand') return;
    function to(x, y, stop) { var dx = x - h.x, dy = y - h.y, d = hyp(dx, dy); if (d < (stop || 5)) return; m.inp.jx = dx / d; m.inp.jy = dy / d; }
    if (c === 'pile' || c === 'out') { b.tap -= dt; if (b.tap <= 0) { b.tap = 1 / 6; P(m, 'tap'); } return; }
    if (c === 'wait' || c === 'down') return; b.t -= dt;
    if (st === 'hold') { if (c === 'opp' || c === 'loose') { if (m.g1) { if (!m.g) press(m, 'g'); } else if (m.stDown == null) m.stDown = (m.RT || 0) - 1; return; } if (m.g1) { if (m.g && !b.gUp) unpress(m, 'g'); } else { m.stDown = null; m.auto = false; } }   // «держит ОТБОР»: в защите только автоотбор, в атаке как разумный
    if (st === 'lunge') {
      if (c === 'puck') { if (h.y < CY - 6) { P(m, 'shot'); unpress(m, 'shot'); } else to(g.cx, g.cy + 30); }
      else if (c === 'opp') { to(pk.x, pk.y, 1); var d0 = hyp(pk.x - h.x, pk.y - h.y); if (d0 < 60 && h.pokeCd <= 0 && h.commit <= 0) P(m, 'poke'); else if (d0 < 46 && b.t <= 0 && h.commit <= 0) { b.t = 1.2; P(m, 'shove'); } }
      else { to(pk.x, pk.y, 1); if (c === 'mate' && b.t <= 0) { b.t = 1; P(m, 'call'); } } return; }
    // разумный
    if (c === 'puck') { var q = xg(m, 0, h.x, h.y, 0.15), n = nearestOpp(m, h), best = null, bq = 0;
      if (m.hold > 0) { if (!m.g1 && (m.hold >= 0.5 || (n && n.d < 20))) unpress(m, 'shot'); return; }
      for (i = 1; i < 3; i++) { o = m.pl[i]; if (busy(o)) continue; var oq = xg(m, 0, o.x, o.y, o.cfg.err, 1); if (oq > bq && passLine(m, h, o)) { bq = oq; best = o; } }
      if (q > 0.3 && q >= bq + 0.02 && h.holdT > 0.15) { P(m, 'shot'); return; }
      if (best && bq > q + 0.04 && bq > 0.2 && h.holdT > 0.3) { m.inp.jx = best.x - h.x; m.inp.jy = best.y - h.y; P(m, 'pass'); return; }
      if (n && n.d < 26 && h.dekeCd <= 0 && (n.p.tele && n.p.tele.k !== 'pass' && !hot(m) && !n.p.tele.seen && (n.p.tele.seen = 1) && m.rnd() < 0.35 || m.rnd() < 0.01)) { var sx = h.x < CX ? 1 : -1; m.inp.jx = sx; m.inp.jy = -0.4; P(m, 'deke'); return; }
      if (n && n.d < 22 && h.holdT > 1.2 && best) { m.inp.jx = best.x - h.x; m.inp.jy = best.y - h.y; P(m, 'pass'); return; }
      var tp = gP(g, (h.x < g.cx ? -1 : 1) * 16 * (g.kind === 'shov' ? 0 : 1) - (g.kind === 'shov' ? g.nx * 60 : 0), -42), ax = tp[0] - h.x, ay = tp[1] - h.y, ad = hyp(ax, ay) || 1; ax /= ad; ay /= ad;
      for (i = 3; i < 6; i++) { o = m.pl[i]; if (busy(o)) continue; var ox = h.x - o.x, oy = h.y - o.y, od = hyp(ox, oy) || 1; if (od < 46) { var w = (46 - od) / 46 * 1.4, cr = ax * oy - ay * ox; ax += (ox / od * 0.5 + (cr > 0 ? -ay : ay) * 0.8) * w; ay += (oy / od * 0.5 + (cr > 0 ? ax : -ax) * 0.8) * w; } }
      if (ad > 6) { m.inp.jx = ax; m.inp.jy = ay; } else if (h.holdT > 0.2) P(m, 'shot'); return; }
    if (c === 'recv') { var k = ((h.x - pk.x) * pk.vx + (h.y - pk.y) * pk.vy) / (pk.vx * pk.vx + pk.vy * pk.vy || 1); if (!pk.bank) to(pk.x + pk.vx * Math.max(0, k), pk.y + pk.vy * Math.max(0, k), 2); if (!m.one && xg(m, 0, h.x, h.y, 0.15, 1) > 0.28) P(m, 'one'); return; }
    if (c === 'mate') { var s = openSpot(m, h, pk.own || h); to(s[0], s[1], 6); if (b.t <= 0 && pk.own && !pk.own.gk && xg(m, 0, h.x, h.y, 0.15, 1) > 0.22 && lane(m, 0, pk.own.x, pk.own.y, h.x, h.y)) { b.t = 1.4; P(m, 'call'); } return; }
    if (c === 'loose') { var me = hyp(pk.x - h.x, pk.y - h.y), near = true; for (i = 1; i < 3; i++) if (!busy(m.pl[i]) && hyp(pk.x - m.pl[i].x, pk.y - m.pl[i].y) < me - 20) near = false; if (near) to(pk.x + pk.vx * 0.2, pk.y + pk.vy * 0.2, 1); else { var gs = gP(og, gU(og, mine.x, mine.y) * 0.5, -60); to((gs[0] + mine.x) / 2, (gs[1] + mine.y) / 2); } return; }
    // соперник с шайбой: держать своего со стороны ворот, тычок только вплотную или в замах, пас перекрывать
    var gf = gP(og, 0, -8), car = pk.own, isMine = car === mine || (!car && pk.to === mine), gx = gf[0] - mine.x, gy = gf[1] - mine.y, gd = hyp(gx, gy) || 1, gap = isMine ? 15 : 22;
    var tx = mine.x + gx / gd * gap + mine.vx * 0.15, ty = mine.y + gy / gd * gap + mine.vy * 0.15; if (!isMine && car) { tx += (car.x - tx) * 0.15; ty += (car.y - ty) * 0.15; }
    to(tx, ty, 3);
    if (car === mine) { var dp = hyp(pk.x - h.x, pk.y - h.y), tl = mine.tele && !hot(m) && mine.tele.k === 'shot'; if (b.pk > 0) { b.pk -= dt; if (b.pk <= 0) P(m, 'poke'); } else if (h.pokeCd <= 0 && h.commit <= 0 && (dp <= POKEN - 2 || (tl && dp <= 29))) b.pk = 0.22; if (m.cover) unpress(m, 'cover'); }
    
  }
  function match(style, tier, o) { o = o || {}; o.bot = style; o.tier = tier; var m = mk(o); if (style === 'ai') m.allAI = true; var n = 0; while (m.ph !== 'end' && n++ < 60 * 400 / TEMPO) step(m, 1 / 60); var r = result(m); r.steps = n; r.rsec = m.RT; r.dead = m.ph !== 'end'; return r; }
  function sim(n, style, tier, o) {
    o = o || {}; var a = { n: n, style: style, tier: tier, w: 0, l: 0, gf: 0, ga: 0, sh0: 0, sh1: 0, mine: 0, conc: 0, touch: 0, poke: 0, pokeOk: 0, pokeMiss: 0, shove: 0, hg: 0, ha: 0, mg: 0, sec: 0, lamp: 0, pass0: 0, pass1: 0, bank: 0, over0: 0, over1: 0, outs: 0, pile: 0, stuck: 0, dead: 0, cut: 0, steal: 0, give: 0, why: {}, z: { n: 0, all: 0, team: 0, dist: 0, wid: 0, all70: 0, p2: 0, p3: 0, tri: 0, md: 0, mdN: 0, mlow: 0, ln: 0, lnN: 0 } }, i, k;
    for (i = 0; i < n; i++) { var oo = {}; for (k in o) oo[k] = o[k]; oo.seed = (o.seed || 1000) + i * 7919; if (!o.pair) oo.pair = [['sht', 'yula'], ['push', 'val'], ['rik', 'yula'], ['sht', 'push'], ['val', 'rik']][i % 5]; if (!o.weather) oo.weather = ['clear', 'clear', 'snow', 'frost'][i % 4];
      var r = match(style, tier, oo), s = r.st; if (r.win) a.w++; else a.l++; a.gf += r.sc[0]; a.ga += r.sc[1]; a.sh0 += s.shots[0]; a.sh1 += s.shots[1]; a.mine += s.mine; a.conc += s.why.length; a.touch += s.touch; a.poke += s.poke; a.pokeOk += s.pokeOk; a.pokeMiss += s.pokeMiss; a.shove += s.shove; a.hg += s.hg; a.ha += s.ha; a.mg += s.mg; a.sec += r.sec; a.lamp += r.lamp ? 1 : 0;
      a.pass0 += s.pass[0]; a.pass1 += s.pass[1]; a.bank += s.bank; a.over0 += s.over[0]; a.over1 += s.over[1]; a.outs += s.outs; a.pile += s.pile; a.stuck += s.stuck; a.dead += r.dead ? 1 : 0; a.cut += s.cut; a.steal += s.steal; a.give += s.give; if (s.z) for (var zk in a.z) a.z[zk] += s.z[zk] || 0; a.aDash = (a.aDash || 0) + s.aDash; a.aShove = (a.aShove || 0) + s.aShove; a.aDeke = (a.aDeke || 0) + s.aDeke; a.slowN = (a.slowN || 0) + s.slowN; a.slowSec = (a.slowSec || 0) + s.slowSec; a.rsec = (a.rsec || 0) + r.rsec; a.burn = (a.burn || 0) + s.burn; for (k = 0; k < s.why.length; k++) a.why[s.why[k]] = (a.why[s.why[k]] || 0) + 1; }
    return a;
  }

  var KOR = { TEMPO: TEMPO, W: W, H: H, TIERS: TIERS, KIDS: KIDS, IDS: IDS, WEATHER: WEATHER, mk: mk, step: step, sim: sim, match: match, press: press, unpress: unpress, zones: function (v) { ZONES = !!v; }, corr: function (v) { CORR = !!v; }, pad: pad, stealTap: stealTap, passPick: passPick, passTo: passTo, setBox: setBox, geo: function () { return { H: H, XL: XL, XR: XR, YT: YT, YB: YB, CY: CY, GLT: GLT, GLB: GLB }; }, ctx: ctx, xg: xg, focusOf: focusOf, aimAt: aimAt, SLOWK: SLOWK, result: result, take: take, loose: loose, hot: hot, place: place };
  /* ---------- вид: рисует коробку и двор, слушает пальцы. Кнопки под коробкой: слева джойстик, справа до трёх кнопок действий ---------- */
  var OUT = '#181425', YAY = ['ГОООЛ!', 'Ура-а-а!', 'Красота!'], JEER = ['Мазила!', 'Дырка!', 'Горячая голова!', 'Клюшку переверни!'];
  var TUT = [
    { k: 'move', a: 'ВЕДИ МАЛОГО', b: 'Положи левый палец на лёд слева и тяни: Малой едет туда же.' },
    { k: 'pass', a: 'ПАС', b: 'Шайба у тебя. Зелёное кольцо: кому уйдёт пас. Нажми ПАС.', btn: 'a', ic: 'pass', md: 'puck' },
    { k: 'shot', a: 'БРОСОК', b: 'Нажми БРОСОК один раз: Малой сам бросит в свободный угол. Со своей половины гол не считается.', btn: 'b', ic: 'shot', md: 'puck' },
    { k: 'steal', a: 'ОТБОР ВПЛОТНУЮ', b: 'Шайба у соперника. Подъедь к нему вплотную и нажми ОТБОР.', btn: 'a', ic: 'steal', md: 'free' },
    { k: 'wait', a: 'ДЕРЖИ ОТБОР', b: 'Зажми ОТБОР и не отпускай: Малой сам подъедет со стороны своих ворот и отберёт.', btn: 'a', ic: 'steal', md: 'free' }];
  /* версия 7: три схемы управления. a: кнопки (как в версии 5). b: жесты справа (касание, мазок, удержание). c: как в матче игры (правый палец держит фокус, отпустил: бросок) */
  var CTL = { d: ['ОДНА КНОПКА', 'Коротко — пас, держи — бросок. Без шайбы держи — отбор.'], a: ['КНОПКИ', 'Слева джойстик, справа две кнопки со значками.'], b: ['ЖЕСТЫ', 'Справа: коснись — пас, мазни вверх — бросок, держи — отбор.'], c: ['КАК В МАТЧЕ', 'Справа: держи и отпусти — бросок, коснись — пас.'] };
  var TUTD = [
    { k: 'move', a: 'ВЕДИ МАЛОГО', b: 'Положи левый палец на лёд слева и тяни: Малой едет туда же.' },
    { k: 'pass', a: 'КОРОТКО: ПАС', b: 'Шайба у тебя. Зелёное кольцо: кому уйдёт пас. Коротко нажми кнопку.', btn: 'a', ic: 'pass', md: 'puck' },
    { k: 'shot', a: 'ДЕРЖИ: БРОСОК', b: 'Нажми кнопку и держи: Малой замахнётся и бросит сам. Со своей половины он не бросает.', btn: 'a', ic: 'shot', md: 'puck' },
    { k: 'wait', a: 'БЕЗ ШАЙБЫ ДЕРЖИ: ОТБОР', b: 'Шайба у соперника. Нажми и держи: Малой сам подъедет и отберёт.', btn: 'a', ic: 'steal', md: 'free' }];
  var DED_OK = ['Вот это бросок!', 'Есть!', 'Красиво!'], DED_NO = ['Забыли! Играем!', 'Не кисни! Работай!'];
  var TUTX = { b: { pass: 'Шайба у тебя. Зелёное кольцо: кому уйдёт пас. Коротко коснись правым пальцем справа внизу.', shot: 'Мазни правым пальцем вверх: Малой бросит. Со своей половины гол не считается.', steal: 'Шайба у соперника. Подъедь к нему вплотную и коротко коснись справа.', wait: 'Положи правый палец справа и держи: Малой сам подъедет со стороны своих ворот и отберёт.' },
    c: { pass: 'Шайба у тебя. Зелёное кольцо: кому уйдёт пас. Коротко коснись правым пальцем справа.', shot: 'Положи правый палец справа и держи: линии сужаются. Сошлись — отпусти, это бросок.', steal: 'Шайба у соперника. Подъедь к нему вплотную и коротко коснись справа.', wait: 'Положи правый палец справа и держи: Малой сам подъедет со стороны своих ворот и отберёт.' } };
  var CSS = '.kor{position:relative;width:100%;height:100%;background:#181425;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
    '.kor canvas{position:absolute;top:0;left:50%;transform:translateX(-50%);display:block;image-rendering:pixelated;touch-action:none}' +
    '.kor-joy{position:absolute;width:104px;height:104px;margin:-52px 0 0 -52px;border-radius:50%;background:rgba(38,43,68,.45);box-shadow:inset 0 0 0 3px rgba(192,203,220,.55);pointer-events:none;z-index:3}.kor-joy.rest{opacity:.55}' +
    '.kor-joy i{position:absolute;left:30px;top:30px;width:44px;height:44px;border-radius:50%;background:#fee761;box-shadow:inset 0 -4px 0 #feae34}' +
    '.kor-b{position:absolute;z-index:4;border:0;border-radius:50%;padding:0;font:9px/1.2 "Press Start 2P","Courier New",monospace;touch-action:none;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:.92}' +
    '.kor-b small{display:block;font:12px/1 "Handjet","Arial Narrow",sans-serif;letter-spacing:.02em;margin-top:1px;opacity:.85}.kor-b img{display:block;width:44px;height:44px;image-rendering:pixelated;pointer-events:none;margin-bottom:2px}.kor-b.C img{width:30px;height:30px;margin-bottom:1px}.kor-b{font-size:7px}' +
    '.kor-b.pop{animation:korpop .3s steps(5)}@keyframes korpop{0%{transform:scale(1.25);box-shadow:0 0 0 7px #fff}60%{transform:scale(1.1);box-shadow:0 0 0 3px #fff}100%{transform:scale(1)}}.kor-b.no{filter:grayscale(.55) brightness(.72)}.kor-b.tap{animation:kortap .24s steps(2) infinite}@keyframes kortap{50%{transform:scale(1.08)}}' +
    '.kor-tut img{float:left;width:36px;height:36px;padding:5px;margin:0 9px 0 0;border-radius:50%;image-rendering:pixelated}.kor-tut img.puck{background:#fee761}.kor-tut img.free{background:#e43b44}' +
    '.kor-b.A{width:84px;height:84px;right:10px;bottom:calc(8px + env(safe-area-inset-bottom,0px))}.kor-b.Bb{width:80px;height:80px;right:102px;bottom:calc(18px + env(safe-area-inset-bottom,0px))}.kor-b.C{width:58px;height:58px;right:30px;bottom:calc(100px + env(safe-area-inset-bottom,0px));font-size:6px !important;background:#2ce8f5;color:#181425;box-shadow:inset 0 -4px 0 #0099db}' +
    '.kor-b.A.one{width:98px;height:98px}.kor-b.A.one img{width:52px;height:52px}.kor-b.A.one span{font-size:8px}' +
    '.kor-b.puck{background:#fee761;color:#181425;box-shadow:inset 0 -6px 0 #feae34}.kor-b.free{background:#e43b44;color:#fff;box-shadow:inset 0 -6px 0 #a22633}.kor-b.tap{background:#f77622;color:#fff;box-shadow:inset 0 -6px 0 #be4a2f}' +
    '.kor-b.off{filter:grayscale(.7) brightness(.7)}.kor-b.held{box-shadow:inset 0 6px 0 rgba(0,0,0,.35);transform:translateY(2px)}.kor-b.hid{display:none}.kor-b.blink{animation:korbl .5s steps(2) infinite}@keyframes korbl{50%{box-shadow:0 0 0 6px #fff,inset 0 -6px 0 rgba(0,0,0,.2)}}' +
    '.kor-tut{position:absolute;left:0;right:0;z-index:3;padding:8px 12px;background:rgba(24,20,37,.86);box-shadow:inset 0 3px 0 #fee761;color:#fff;font:20px/1.02 "Handjet","Arial Narrow",sans-serif;letter-spacing:.03em;pointer-events:none}.kor-tut b{display:block;font:11px/1.5 "Press Start 2P",monospace;color:#fee761;font-weight:400}.kor-tut.hid{display:none}' +
    '.kor-zone{position:absolute;right:6px;bottom:calc(6px + env(safe-area-inset-bottom,0px));width:46%;height:150px;border-radius:14px;background:rgba(254,231,97,.10);box-shadow:inset 0 0 0 2px rgba(254,231,97,.45);pointer-events:none;z-index:2}.kor-zone.l{right:auto;left:6px}.kor-zone.hid,.kor-memo.hid{display:none}' +
    '.kor-memo{position:absolute;right:6px;bottom:calc(160px + env(safe-area-inset-bottom,0px));z-index:5;padding:4px 6px 3px;background:rgba(24,20,37,.82);box-shadow:inset 0 0 0 2px #5a6988;color:#fff;font:13px/1 "Handjet","Arial Narrow",sans-serif;letter-spacing:.03em}.kor-memo.l{right:auto;left:6px}.kor-memo div{display:flex;align-items:center;gap:5px;height:21px;white-space:nowrap}.kor-memo img{width:18px;height:18px;image-rendering:pixelated}.kor-memo u{text-decoration:none;color:#8b9bb4;font:6px "Press Start 2P",monospace;display:block;text-align:right;margin-top:2px}' +
    '.kor-gfx{position:absolute;left:0;top:0;width:0;height:0;z-index:6;pointer-events:none}.kor-gfx img{position:absolute;width:48px;height:48px;margin:-66px 0 0 -24px;padding:6px;border-radius:50%;image-rendering:pixelated;animation:korg .45s steps(6) forwards}.kor-gfx img.puck{background:#fee761}.kor-gfx img.free{background:#e43b44}@keyframes korg{0%{transform:scale(.6);opacity:1}40%{transform:scale(1.15);opacity:1}100%{transform:translateY(-16px) scale(1);opacity:0}}' +
    '.kor-ctl{position:absolute;left:4px;z-index:6;min-height:24px;padding:0 7px;border:0;background:#262b44;color:#c0cbdc;box-shadow:inset 0 0 0 2px #5a6988;font:6px "Press Start 2P",monospace}' +
    '.kor-skip{position:absolute;right:6px;z-index:6;min-height:30px;padding:0 10px;border:0;background:#262b44;color:#c0cbdc;box-shadow:inset 0 0 0 2px #5a6988;font:7px "Press Start 2P",monospace}.kor-skip.hid{display:none}' +
    '.kor-end{position:absolute;left:0;right:0;top:0;bottom:0;background:rgba(24,20,37,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:14px;text-align:center;color:#c0cbdc;font:19px/1.1 "Handjet","Arial Narrow",sans-serif;letter-spacing:.03em;z-index:8}' +
    '.kor-end h2{font:16px/1.3 "Press Start 2P",monospace;color:#fee761;margin:0;font-weight:400}.kor-end h3{font:22px/1 "Press Start 2P",monospace;color:#fff;margin:0;font-weight:400}.kor-end button{min-height:52px;width:250px;border:0;background:#fee761;color:#181425;box-shadow:inset 0 -5px 0 #feae34;font:11px "Press Start 2P",monospace}.kor-end button.b2{background:none;color:#c0cbdc;box-shadow:inset 0 0 0 2px #5a6988}.kor-end .stk{background:#0099db;color:#fff;font:8px "Press Start 2P",monospace;padding:7px 9px}';
  var SUB = { shot: 'держи', cover: 'держи' };

  function runKorobka(o) {
    o = o || {}; var mount = o.mount, A = root.__kor || { im: {}, hk: {}, cols: [] }, IM = {}, nIm = 0, okIm = 0, dead = false, raf = 0, m = null, T = 0, last = 0, acc = 0, tier = o.tier | 0;
    if (!document.getElementById('kor-css')) { var stl = document.createElement('style'); stl.id = 'kor-css'; stl.textContent = CSS; document.head.appendChild(stl); }
    mount.innerHTML = '<div class="kor"><canvas></canvas><div class="kor-joy rest"><i></i></div><div class="kor-tut hid"></div><button class="kor-skip hid" type="button">ПРОПУСТИТЬ ОБУЧЕНИЕ</button><button class="kor-b A" type="button"></button><button class="kor-b Bb" type="button"></button><button class="kor-b C hid" type="button"></button><div class="kor-zone hid"></div><div class="kor-memo hid"></div><div class="kor-gfx"></div><button class="kor-ctl" type="button"></button></div>';
    var rootEl = mount.firstChild, cv = rootEl.querySelector('canvas'), x = cv.getContext('2d'), joyEl = rootEl.querySelector('.kor-joy'), knob = joyEl.querySelector('i'), tutEl = rootEl.querySelector('.kor-tut'), skipEl = rootEl.querySelector('.kor-skip'), btnEl = { a: rootEl.querySelector('.A'), b: rootEl.querySelector('.Bb'), c: rootEl.querySelector('.C') }, scl = 1, boxH = 640, tut = null, hsp = null, zoneEl = rootEl.querySelector('.kor-zone'), memoEl = rootEl.querySelector('.kor-memo'), gfxEl = rootEl.querySelector('.kor-gfx'), ctlEl = rootEl.querySelector('.kor-ctl'), ctl = CTL[o.ctl] ? o.ctl : 'd', gs = null, memoOff = false, freeze = 0, shakeA = 4, scB = 0, marks = [], hv = [0, 0], scrT = 0, burnN = 0; function TU() { return ctl === 'd' ? TUTD : TUT; }
    if (o.lefty) { btnEl.a.style.right = 'auto'; btnEl.a.style.left = '10px'; btnEl.b.style.right = 'auto'; btnEl.b.style.left = '102px'; btnEl.c.style.right = 'auto'; btnEl.c.style.left = '30px'; }
    var passTo = null, Z = 2, cssW = 320, cssH = 608, bgA = null, bgB = null, fgB = null, ban = null, why = null, bub = [], parts = [], shake = 0, snowP = [], stat = { frames: 0, ms: 0, worst: 0, t0: 0 }, AC = null, flash = 0, endEl = null, btnSig = '', curB = null, held = {}, joy = null, keys = {}, taps = 0;
    for (var kI in A.im) { nIm++; IM[kI] = new Image(); IM[kI].onload = function () { okIm++; if (okIm === nIm) paintBg(); }; IM[kI].src = A.im[kI]; }
    function ok(n) { var i = IM[n]; return i && i.complete && i.naturalWidth ? i : null; }
    /* манишки: у каждой команды один цвет поверх курток (наши жёлтые, соперник красный). Красится кодом полоса туловища в каждом кадре готового листа */
    var BIB = {}, BIBC = [[[200, 136, 30], [254, 231, 97]], [[150, 30, 46], [255, 84, 84]]];
    function bib(id, team) {
      var key = id + team, c = BIB[key]; if (c) return c; var im = ok(id); if (!im) return null; c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; var q = c.getContext('2d'); q.drawImage(im, 0, 0); BIB[key] = c;
      try { var D = q.getImageData(0, 0, c.width, c.height), p = D.data, Wd = c.width, lo = BIBC[team][0], hi = BIBC[team][1], cx, cy, xx, yy, k, pro = id.slice(0, 2) === 'gk';
        if (pro) { for (k = 0; k < p.length; k += 4) if (p[k + 3] && p[k + 1] > p[k] + 25 && p[k + 2] > p[k] + 25) { var t0 = cl(((p[k + 1] + p[k + 2]) / 2 - 70) / 150, 0, 1); p[k] = lo[0] + (hi[0] - lo[0]) * t0; p[k + 1] = lo[1] + (hi[1] - lo[1]) * t0; p[k + 2] = lo[2] + (hi[2] - lo[2]) * t0; } }
        else for (cy = 0; cy < 9; cy++) for (cx = 0; cx < 16; cx++) { if (cx === 12 || cx === 13) continue; var X0 = cx * 96, Y0 = cy * 80, top = -1, bot = 66;
          for (yy = 0; yy < 66 && top < 0; yy++) for (xx = 30; xx < 66; xx++) if (p[((Y0 + yy) * Wd + X0 + xx) * 4 + 3]) { top = yy; break; } if (top < 0) continue; var hh = bot - top, y1 = Math.round(top + hh * 0.37), y2 = Math.round(top + hh * 0.7), sx = 0, sn = 0;
          for (yy = y1; yy < y2; yy++) for (xx = 28; xx < 68; xx++) if (p[((Y0 + yy) * Wd + X0 + xx) * 4 + 3]) { sx += xx; sn++; } if (!sn) continue; var mx = Math.round(sx / sn), hw = hh > 54 ? 9 : 8;
          for (yy = y1; yy < y2; yy++) for (xx = mx - hw; xx <= mx + hw; xx++) { k = ((Y0 + yy) * Wd + X0 + xx) * 4; if (!p[k + 3]) continue; var lum = (p[k] * 3 + p[k + 1] * 6 + p[k + 2]) / 10; if (lum < 36) continue; var t = cl((lum - 36) / 130, 0, 1); if (yy === y2 - 1) t *= 0.4; p[k] = lo[0] + (hi[0] - lo[0]) * t; p[k + 1] = lo[1] + (hi[1] - lo[1]) * t; p[k + 2] = lo[2] + (hi[2] - lo[2]) * t; } }
        q.putImageData(D, 0, 0); } catch (e) {} return c;
    }
    function sndOn() { return typeof o.sound === 'function' ? o.sound() : o.sound !== false; }
    function nz(d, f, q, v, tp, at) { if (!sndOn() || o.bot) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var n = Math.floor(AC.sampleRate * d), bf = AC.createBuffer(1, n, AC.sampleRate), ch = bf.getChannelData(0), i; for (i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1; var src = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime; src.buffer = bf; fl.type = tp || 'bandpass'; fl.frequency.value = f; fl.Q.value = q || 1; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * (m && m.slowK < 0.8 ? 0.5 : 1), t + (at || 0.005)); g.gain.exponentialRampToValueAtTime(0.0005, t + d); src.connect(fl); fl.connect(g); g.connect(AC.destination); src.start(t); } catch (e) {} }
    function beep(f, d, type, v, sl) { if (!sndOn() || o.bot) return; f = Math.min(f, 330); if (sl) sl = Math.min(sl, 330); type = type === 'sine' ? 'sine' : 'triangle'; v = (v || 0.05) * 1.5 * (m && m.slowK < 0.8 ? 0.5 : 1); try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var os = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; os.type = type || 'square'; os.frequency.setValueAtTime(f, t); if (sl) os.frequency.exponentialRampToValueAtTime(sl, t + d); g.gain.setValueAtTime(v || 0.05, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); os.connect(g); g.connect(AC.destination); os.start(t); os.stop(t + d); } catch (e) {} }
    // лёд от края до края по ширине; высота сцены берётся из настоящей высоты окна (в приложении сверху панель, окно ниже 844)
    function fit(first) {
      var r = mount.getBoundingClientRect(), w = Math.min(r.width || 320, 520), h = r.height || 640, s = w / W; if (h / s < 540) s = h / 540; if (first) boxH = Math.max(540, Math.min(720, Math.floor(h / s))); scl = s; cssW = Math.round(W * s); cssH = Math.round(boxH * s);
      Z = Math.max(2, Math.min(4, Math.ceil(s * (window.devicePixelRatio || 1)))); cv.width = W * Z; cv.height = boxH * Z; cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px'; x.imageSmoothingEnabled = false; jRest();
      tutEl.style.bottom = Math.round(Math.max(118, h - cssH + BOT * s + 6)) + 'px'; skipEl.style.top = Math.round(30 * s) + 'px'; ctlEl.style.top = Math.round(30 * s) + 'px';
    }
    function jRest() { if (joy) return; var r = rootEl.getBoundingClientRect(); joyEl.className = 'kor-joy rest'; joyEl.style.left = (o.lefty ? r.width - 70 : 70) + 'px'; joyEl.style.top = (r.height - 66) + 'px'; knob.style.transform = ''; }
    /* ---------- фон: двор сверху, снег, коробка. Рисуется один раз в три слоя: двор, лёд с бортами, ближний борт поверх игроков ---------- */
    function inset(y, R, top, bot) { var d = y < top + R ? top + R - y : y > bot - R ? y - (bot - R) : 0; return d > 0 ? R - Math.sqrt(Math.max(0, R * R - d * d)) : 0; }
    function paintBg() {
      var c, b, y, i, r = rng(77 + tier), G = m ? m.G : null, BW = 6, FH = 13;
      bgA = document.createElement('canvas'); bgA.width = W; bgA.height = H; c = bgA.getContext('2d'); c.fillStyle = '#dae3eb'; c.fillRect(0, 0, W, H); if (ok('yard')) c.drawImage(IM.yard, 0, -36);
      c.fillStyle = '#dae3eb'; c.fillRect(0, 42, W, H - 42);
      for (i = 0; i < 90; i++) { var sx = Math.floor(r() * W), sy = YB + 14 + Math.floor(r() * (BOT - 16)); c.fillStyle = r() < 0.5 ? '#c4d1de' : r() < 0.6 ? '#ffffff' : '#b9c8d6'; c.fillRect(sx, sy, 2 + Math.floor(r() * 6), 1 + Math.floor(r() * 2)); }
      bgB = document.createElement('canvas'); bgB.width = W; bgB.height = H; b = bgB.getContext('2d');
      // сетка за дальними воротами
      b.fillStyle = 'rgba(58,64,90,.55)'; for (i = 0; i <= 120; i += 4) b.fillRect(CX - 60 + i, YT - FH - 20, 1, 20); for (i = 0; i < 20; i += 4) b.fillRect(CX - 60, YT - FH - 20 + i, 121, 1); b.fillStyle = '#3a4466'; b.fillRect(CX - 62, YT - FH - 22, 2, 24); b.fillRect(CX + 60, YT - FH - 22, 2, 24); b.fillRect(CX - 62, YT - FH - 22, 124, 2);
      // борт: доски по контуру льда
      for (y = YT - BW; y <= YB + BW; y++) { var io = inset(y, CORN + BW, YT - BW, YB + BW), lx = XL - BW + Math.round(io), rx = XR + BW - Math.round(io); b.fillStyle = '#b86f50'; b.fillRect(lx, y, rx - lx, 1); }
      // лёд: тёмный, с ободком
      for (y = YT; y < YB; y++) { var ii = Math.round(inset(y, CORN, YT, YB)); b.fillStyle = '#343a55'; b.fillRect(XL + ii, y, XR - XL - ii * 2, 1); b.fillStyle = '#454b6a'; if (y > YT + 1 && y < YB - 2) b.fillRect(XL + ii + 2, y, XR - XL - ii * 2 - 4, 1); }
      // царапины от коньков: короткие штрихи и дуги
      for (i = 0; i < 300; i++) { var ix = XL + 10 + Math.floor(r() * (XR - XL - 34)), iy = YT + 10 + Math.floor(r() * (YB - YT - 20)); if ((ix < XL + CORN || ix > XR - CORN - 14) && (iy < YT + CORN || iy > YB - CORN)) continue; b.fillStyle = r() < 0.7 ? '#50577a' : '#5b6386'; var ln = 3 + Math.floor(r() * 10); if (r() < 0.35) { var cv2 = r() < 0.5 ? 1 : -1, j2; for (j2 = 0; j2 < ln; j2++) b.fillRect(ix + j2, iy + Math.round(cv2 * j2 * j2 / 14), 1, 1); } else b.fillRect(ix, iy, ln, 1); }
      // дворовая разметка краской: центральная линия, круг и точка вбрасывания, точки у ворот, площадки вратарей
      b.fillStyle = '#8f4a66'; for (i = XL + 3; i < XR - 3; i++) if ((i * 13) % 17 !== 0) b.fillRect(i, CY - 1, 1, 2);
      b.fillStyle = '#5c7fb0'; for (i = 0; i < 96; i++) { var an = i / 96 * 6.283; if (i % 12 === 5) continue; b.fillRect(Math.round(CX + Math.cos(an) * 38), Math.round(CY + Math.sin(an) * 38), 1, 1); } b.fillStyle = '#8f4a66'; b.fillRect(CX - 2, CY - 3, 5, 5);
      for (i = 0; i < 4; i++) { var dx0 = CX + (i % 2 ? 84 : -84), dy0 = i < 2 ? GLT + 84 : GLB - 84; b.fillStyle = '#8f4a66'; b.fillRect(dx0 - 2, dy0 - 2, 4, 4); }
      if (G) for (i = 0; i < 2; i++) { var g = G[i], a; for (a = 0; a <= 48; a++) { var an2 = Math.PI * a / 48, q = gP(g, Math.cos(an2) * (g.hw + 13), -Math.sin(an2) * (g.hw + 4)); b.fillStyle = '#5c7fb0'; b.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1); } b.fillStyle = '#8f4a66'; q = gP(g, -g.hw - 30, 0); b.fillRect(Math.min(q[0], gP(g, g.hw + 30, 0)[0]), Math.round(q[1]), g.hw * 2 + 60, 1); }
      // дальняя стенка борта: видна изнутри, доски стоймя
      for (i = XL + 6; i < XR - 6; i++) { var kx = Math.min(i - XL, XR - i), up = kx < CORN ? Math.round(CORN - Math.sqrt(Math.max(0, CORN * CORN - (CORN - kx) * (CORN - kx)))) : 0, seam = (i - XL) % 12 === 0, tone = Math.floor((i - XL) / 12) % 3;
        b.fillStyle = seam ? '#733e39' : tone === 0 ? '#a05b3f' : tone === 1 ? '#b86f50' : '#a9643f'; b.fillRect(i, YT - FH + up, 1, FH); b.fillStyle = '#e8b796'; b.fillRect(i, YT - FH + up - 2, 1, 2); b.fillStyle = '#733e39'; b.fillRect(i, YT + up - 1, 1, 1); if ((i * 7 + tier) % 23 < 9) { b.fillStyle = '#ffffff'; b.fillRect(i, YT - FH + up - 3, 1, 2); } }
      // боковые борта сверху: швы досок и снег
      for (y = YT + 4; y < YB - 2; y++) { var is = Math.round(inset(y, CORN + BW, YT - BW, YB + BW)), ii2 = Math.round(inset(y, CORN, YT, YB)); b.fillStyle = y % 14 === 0 ? '#733e39' : '#c98a62'; b.fillRect(XL - BW + is, y, BW + ii2 - is, 1); b.fillRect(XR - ii2, y, BW + ii2 - is, 1); b.fillStyle = '#8f563b'; b.fillRect(XL + ii2 - 1, y, 1, 1); b.fillRect(XR - ii2, y, 1, 1); if ((y * 5) % 31 < 8) { b.fillStyle = '#ffffff'; b.fillRect(XL - BW + is, y, 3, 1); b.fillRect(XR + BW - is - 3, y, 3, 1); } }
      // ближний борт: верх и стенка наружу, рисуется поверх игроков
      fgB = document.createElement('canvas'); fgB.width = W; fgB.height = H; var f = fgB.getContext('2d');
      for (i = XL + 2; i < XR - 2; i++) { var kx2 = Math.min(i - XL, XR - i), dn = kx2 < CORN ? Math.round(CORN - Math.sqrt(Math.max(0, CORN * CORN - (CORN - kx2) * (CORN - kx2)))) : 0, seam2 = (i - XL) % 12 === 6; f.fillStyle = '#c98a62'; f.fillRect(i, YB - dn, 1, 4); f.fillStyle = seam2 ? '#3e2731' : '#733e39'; f.fillRect(i, YB - dn + 4, 1, 9); f.fillStyle = '#3e2731'; f.fillRect(i, YB - dn + 13, 1, 1); if ((i * 3) % 19 < 7) { f.fillStyle = '#ffffff'; f.fillRect(i, YB - dn - 1, 1, 2); } }
      // Малой заметнее: куртка жёлтая, штаны светлее (перекраска готового рисунка кодом)
      if (!hsp && ok('hero')) { hsp = {}; ['hero', 'hero_up'].forEach(function (n) { var im = IM[n], cc = document.createElement('canvas'); cc.width = im.naturalWidth; cc.height = im.naturalHeight; var q2 = cc.getContext('2d'); q2.drawImage(im, 0, 0); try { var id = q2.getImageData(0, 0, cc.width, cc.height), p = id.data, k, hh = cc.height;
        for (k = 0; k < p.length; k += 4) { if (!p[k + 3]) continue; var R0 = p[k], G0 = p[k + 1], B0 = p[k + 2], lum = (R0 * 3 + G0 * 6 + B0) / 10, yy = Math.floor(k / 4 / cc.width); if (lum < 34 || (R0 > G0 + 14 && R0 > B0 + 14) || R0 > B0 + 8) continue; var t = cl((lum - 34) / 80, 0, 1);
          if (yy < hh * 0.9 && yy > hh * 0.3) { if (yy < hh * 0.72) { p[k] = 254; p[k + 1] = Math.round(150 + 81 * t); p[k + 2] = Math.round(40 + 57 * t); } else { p[k] = Math.round(70 + 80 * t); p[k + 1] = Math.round(100 + 90 * t); p[k + 2] = Math.round(150 + 80 * t); } } } q2.putImageData(id, 0, 0); } catch (e) {} hsp[n] = cc; }); }
    }
    /* ---------- матч ---------- */
    function start(t, noTut) {
      if (t != null) tier = t; fit(true); m = mk({ tier: tier, pair: o.pair, weather: o.weather, view: true, bot: o.bot || '', seed: o.seed, calm: o.calm, H: boxH, g1: ctl === 'd', slow: typeof o.slow === 'function' ? o.slow() : !!o.slow }); marks = []; freeze = 0; api.m = m; ban = { a: m.tr.name, b: m.tr.hi, c: '#fee761', t: 2.2 }; why = null; bub = []; parts = []; acc = 0; flash = 0; taps = 0; held = {}; joy = null; gs = null; memoShow(); m.inp.jx = m.inp.jy = 0; jRest(); btnSig = '';
      if (endEl) { endEl.remove(); endEl = null; } snowP = []; if (m.weather !== 'clear') for (var i = 0; i < (m.weather === 'snow' ? 70 : 24); i++) snowP.push({ x: Math.random() * W, y: Math.random() * H, v: 30 + Math.random() * 50, d: Math.random() * 6 }); paintBg(); stat.t0 = performance.now(); stat.frames = 0; stat.ms = 0; stat.worst = 0;
      tut = null; tutEl.className = 'kor-tut hid'; skipEl.className = 'kor-skip hid'; if (o.tut && !noTut && !o.bot) tutGo(0);
    }
    /* ---------- обучение перед первым матчем: по одному шагу, каждый ждёт действия. Остальные стоят ---------- */
    function tutGo(i) {
      if (i >= TU().length) { if (o.onTut) o.onTut(); o.tut = false; start(null, true); ban = { a: 'ИГРАЕМ!', b: m.tr.hi, c: '#fee761', t: 2 }; return; }
      var h = m.hero, s = m.st; m.tut = 1; m.ph = 'play'; m.sc = [0, 0]; tut = { i: i, k: TU()[i].k, t: 0, ok: 0, note: '', mv: h.st, pass: s.pass[0], shots: s.shots[0], st: s.pokeOk + s.steal, miss: s.pokeMiss, cov: 0 }; ban = null; why = null; m.pl[3].cfg.guard = 0; m.heat = 0.2;
      tutEl.className = 'kor-tut'; skipEl.className = 'kor-skip'; tutShow(); tutEnsure(true); btnSig = '';
    }
    function tutShow() { var S = TU()[tut.i]; tutEl.innerHTML = (S.ic ? '<img class="' + S.md + '" src="' + icon(S.ic, S.md) + '" alt="">' : '') + '<b>' + (ctl === 'd' ? Math.min(tut.i + 1, 3) + ' ИЗ 3' : (tut.i + 1) + ' ИЗ ' + TU().length) + ' · ' + (tut.ok ? 'ЕСТЬ!' : S.a) + '</b>' + (tut.note || (TUTX[ctl] && TUTX[ctl][S.k]) || S.b); }
    function tutEnsure(force) {   // расставить шаг заново, если шайба ушла не туда
      var h = m.hero, pk = m.puck, k = tut.k, o3 = m.pl[3]; if (m.ph !== 'play' || busy(h)) return; var idle = m.T - pk.byT > 1.1 && pk.mode !== 'shot' && pk.mode !== 'pass';
      if (k === 'move') { if (force) { place(m, -1); take(m, m.pl[2], 'start'); } }
      else if (k === 'pass' || k === 'shot') { if (pk.own !== h && (force || idle)) { if (k === 'shot' && Math.abs(h.y - m.G[1].cy) > 190) { h.x = CX; h.y = m.G[1].cy + 130; h.vx = h.vy = 0; } m.pl[1].x = CX - 90; m.pl[1].y = h.y - 60; pk.x = h.x; pk.y = h.y; take(m, h, 'start'); } }
      else { if (pk.own === o3) { var td = dist(h, o3) || 1; o3.fx = (h.x - o3.x) / td; o3.fy = (h.y - o3.y) / td; } }
      if ((k === 'steal' || k === 'wait') && pk.own !== o3 && (force || idle)) { o3.x = CX + 40; o3.y = CY - 40; o3.stun = 0; if (dist(h, o3) < 70) { h.x = CX - 50; h.y = CY + 70; h.vx = h.vy = 0; } pk.x = o3.x; pk.y = o3.y; take(m, o3, 'start'); }
    }
    function tutTick(dt) {
      if (!tut) return; if (m.ph === 'goal') m.phT = Math.min(m.phT, 0.5); var s = m.st, h = m.hero, k = tut.k, done = false, note = tut.note; tut.t += dt; m.heat = Math.min(m.heat, 0.3); m.sc[0] = m.sc[1] = 0; m.snow = 0; m.hats = 0;
      if (tut.ok) { if ((tut.ok -= dt) <= 0) tutGo(tut.i + 1); return; }
      if (k === 'move') done = h.st - tut.mv > 150;
      else if (k === 'pass') done = s.pass[0] > tut.pass;
      else if (k === 'shot') done = s.shots[0] > tut.shots;
      else if (k === 'steal') { if (s.pokeOk + s.steal > tut.st) done = true; else if (s.pokeMiss > tut.miss) { tut.miss = s.pokeMiss; note = ctl === 'a' ? 'Мимо: далеко. Подъедь к нему вплотную, потом жми ОТБОР.' : 'Мимо: далеко. Подъедь к нему вплотную, потом коротко коснись справа.'; } }
      else if (k === 'wait') { if (m.auto) tut.cov += dt; done = tut.cov > 0.3 && s.pokeOk + s.steal > tut.st; if (!m.auto && tut.cov > 0.3 && !done) note = ctl === 'a' ? 'Не отпускай ОТБОР, пока Малой не отберёт шайбу.' : 'Не отпускай палец, пока Малой не отберёт шайбу.'; }
      if (done) { tut.ok = 0.8; tut.note = ''; tutShow(); beep(784, 0.12); btnSig = ''; return; } if (note !== tut.note) { tut.note = note; tutShow(); } tutEnsure(false);
    }
    function say(who, t) { bub = bub.filter(function (b) { return b.who !== who; }); bub.push({ who: who, x: t, t: 2 }); }
    function fanSay(t) { say('fan' + Math.floor(Math.random() * 3), t); }
    function puff(px, py, n, col) { for (var i = 0; i < n && parts.length < 140; i++) parts.push({ x: px, y: py, vx: (Math.random() - 0.5) * 90, vy: -Math.random() * 70 - 10, t: 0.5 + Math.random() * 0.3, c: col || '#ffffff' }); }
    function hit(sec) { if ((o.speed || 1) <= 1) freeze = Math.max(freeze, sec); }   // стоп-кадр на удар
    function burnFx() { burnN++; popT = T + 0.3; btnSig = ''; beep(110, 0.08, 'sine', 0.05); }
    function juice(dt) {   // следы на льду: резкое торможение и разворот Малого, быстрая шайба
      var h = m.hero, pk = m.puck, i, dv = hyp(h.vx - hv[0], h.vy - hv[1]), ps = hyp(hv[0], hv[1]); if (scrT > 0) scrT -= dt; if (scB > 0) scB -= dt;
      if (m.ph === 'play' && dv > 100 && ps > 90 && !(h.out > 0)) { marks.push({ x: h.x, y: h.y, x2: h.x - hv[0] / ps * 12, y2: h.y - hv[1] / ps * 12, t: 9 }); puff(h.x, h.y - 2, 3, '#dfe9f5'); if (scrT <= 0) { scrT = 0.3; nz(0.12, 900, 0.8, 0.03); } }
      hv[0] = h.vx; hv[1] = h.vy; var sp = hyp(pk.vx, pk.vy); if (m.ph === 'play' && !pk.own && sp > 330 && stat.frames % 3 === 0) marks.push({ x: pk.x, y: pk.y, x2: pk.x - pk.vx / sp * 7, y2: pk.y - pk.vy / sp * 7, t: 4 });
      for (i = marks.length - 1; i >= 0; i--) if ((marks[i].t -= dt) <= 0) marks.splice(i, 1); if (marks.length > 170) marks.splice(0, marks.length - 170); }
    function events() {
      for (var i = 0; i < m.evq.length; i++) { var e = m.evq[i], k = e.k, a = e.a;
        if (k === 'goal') { var our = a === 0, by = e.b; ban = { a: our ? YAY[0] : 'ПРОПУСТИЛИ', b: by ? by.name : '', c: our ? '#fee761' : '#e43b44', t: 1.9 }; flash = our ? 0.5 : 0; shake = 0.4; shakeA = 6; hit(0.12); scB = 0.8; var shg = m.puck.shot, ded = our ? (m.sc[0] > m.sc[1] && Math.random() < 0.3 ? 'Ведём. Играем дальше!' : DED_OK[Math.floor(Math.random() * DED_OK.length)]) : DED_NO[Math.floor(Math.random() * DED_NO.length)]; if (!tut) ban.b = (by ? by.name + '. ' : '') + 'Дед: «' + ded + '»'; if (our && shg && shg.from && shg.from.t === 0 && shg.from !== by) { say(shg.from.i, 'ПАС: ' + shg.from.name); ban.b = (by ? by.name : '') + ', пас: ' + shg.from.name; } puff(m.puck.x, m.puck.y, 12); if (!our && m.why && !tut) why = { x: m.why, t: 3.6 }; if (our) { fanSay(YAY[1 + Math.floor(Math.random() * 2)]); nz(0.9, 650, 0.6, 0.1, 'lowpass', 0.25); beep(196, 0.35, 'triangle', 0.06); setTimeout(function () { beep(262, 0.45, 'triangle', 0.06); }, 140); } else beep(140, 0.45, 'sine', 0.07, 70); if (o.buzz) o.buzz(our ? 40 : 90); }
        else if (k === 'far') { ban = { a: 'НЕ СЧИТАЕТСЯ', b: 'со своей половины гол не считается', c: '#c0cbdc', t: 1.6 }; beep(200, 0.2); }
        else if (k === 'shot') { nz(0.05, 700, 1, a.hero ? 0.14 : 0.08); beep(150, 0.08, 'sine', 0.07, 80); }
        else if (k === 'slow') beep(120, 0.35, 'sine', 0.04, 75);
        else if (k === 'burn') burnFx();
        else if (k === 'auto') { var cr = cv.getBoundingClientRect(); gfx(a, cr.left + m.hero.x * scl, cr.top + (m.hero.y - 34) * scl); say(0, a === 'dash' ? 'Рывок!' : a === 'deke' ? 'Финт!' : 'Толчок!'); }
        else if (k === 'pass') nz(0.04, 500, 1, 0.06);
        else if (k === 'post') { ban = { a: 'ШТАНГА!', b: '', c: '#c0cbdc', t: 0.8 }; beep(300, 0.16, 'triangle', 0.08, 250); shake = 0.12; shakeA = 2; }
        else if (k === 'board') { nz(0.06, 300, 1, 0.1, 'lowpass'); beep(95, 0.06, 'sine', 0.06); }
        else if (k === 'save') { say(a.i, 'Взял!'); beep(200, 0.2, 'sine', 0.08, 105); hit(0.09); puff(m.puck.x, m.puck.y, 4); }
        else if (k === 'pokeOk') { puff(m.puck.x, m.puck.y, 6); nz(0.05, 600, 1, 0.1); hit(0.08); }
        else if (k === 'pokeMiss') { say(0, 'Мимо!'); if (hot(m)) fanSay(JEER[Math.floor(Math.random() * JEER.length)]); beep(180, 0.12, 'sawtooth', 0.04); }
        else if (k === 'aiPoke') { if (e.b && e.b.hero) { say(0, 'Эй!'); beep(200, 0.1, 'sawtooth', 0.04); } }
        else if (k === 'cut') { if (a.hero) say(0, 'Перехват!'); }
        else if (k === 'block') { if (a.hero) say(0, 'Закрыл!'); }
        else if (k === 'shvOk') { puff(a.x, a.y, 8); shake = 0.15; shakeA = 3; hit(0.1); beep(70, 0.16, 'sine', 0.12, 42); nz(0.08, 200, 1, 0.1, 'lowpass'); if (e.b) say(a.i, 'Ой!'); }
        else if (k === 'shvMiss') { if (a.hero) say(0, 'Мимо!'); }
        else if (k === 'over') { puff(a.ox, a.oy, 14); shake = 0.3; say(a.i, a.hero ? 'А-а-а!' : 'Ай!'); fanSay('Через борт!'); beep(90, 0.25, 'triangle', 0.08, 50); if (o.buzz) o.buzz(60); }
        else if (k === 'back') { if (a.hero) say(0, 'Я тут!'); }
        else if (k === 'out') { ban = { a: 'ШАЙБА В СУГРОБЕ', b: 'сейчас выбросят', c: '#c0cbdc', t: 1.3 }; }
        else if (k === 'thrown') fanSay('Лови!');
        else if (k === 'pile') { ban = { a: 'КУЧА-МАЛА!', b: m.hero.pile > 0 ? 'тапай, чтобы встать первым' : '', c: '#fee761', t: 1.5 }; shake = 0.3; beep(100, 0.3, 'sawtooth', 0.05); }
        else if (k === 'pileUp') say(a.i, a.hero ? 'Моя!' : 'Есть!');
        else if (k === 'mom') { ban = { a: 'ДААА-МООООЙ!', b: a.name + (a.t === 0 ? ': нас двое' : ': их двое'), c: '#f77622', t: 2 }; say(a.i, 'Ну ма-ам!'); beep(660, 0.3, 'triangle', 0.05, 440); }
        else if (k === 'dog') { fanSay('Шарик, фу!'); beep(500, 0.06); setTimeout(function () { beep(500, 0.06); }, 110); }
        else if (k === 'dogGot') { ban = { a: 'ШАРИК УНЁС ШАЙБУ', b: '', c: '#c0cbdc', t: 1.3 }; }
        else if (k === 'ball' ) { fanSay('Получай!'); }
        else if (k === 'ballHit') { puff(a.x, a.y - 30, 10); say(a.i, 'Тьфу!'); beep(150, 0.1, 'triangle', 0.06); }
        else if (k === 'hat') { say(a.i, a.hero ? 'Не вижу!' : 'Эй, шапка!'); if (a.hero) ban = { a: 'ШАПКА НА ГЛАЗА', b: '', c: '#e43b44', t: 1.2 }; }
        else if (k === 'warn') { fanSay('Эй, полегче!'); }
        else if (k === 'foul') { ban = { a: 'ГРУБО!', b: 'двор отдал шайбу сопернику', c: '#e43b44', t: 1.6 }; }
        else if (k === 'wall') { say(0, 'От борта!'); }
        else if (k === 'call') { say(0, 'Дай!'); beep(700, 0.05); }
        else if (k === 'decider') { ban = { a: 'ФОНАРЬ МИГНУЛ', b: 'ничья: играем до гола', c: '#fee761', t: 2 }; }
        else if (k === 'end' && !tut) finish(); }
      m.evq.length = 0;
    }
    function finish() {
      var r = result(m), s = m.st, st = o.state || {}, stk = '', T2 = m.tr, next = r.win && tier < 3 ? TIERS[tier + 1] : null;
      if (r.win) { try { var got = JSON.parse(localStorage.getItem('kor_stickers') || '[]'); if (got.indexOf(T2.stk.id) < 0) { got.push(T2.stk.id); localStorage.setItem('kor_stickers', JSON.stringify(got)); stk = T2.stk.name; } } catch (e) {} }
      endEl = document.createElement('div'); endEl.className = 'kor-end';
      endEl.innerHTML = '<h2>' + (r.win ? 'ПОБЕДА' : 'ПОРАЖЕНИЕ') + '</h2><h3>' + r.sc[0] + ' : ' + r.sc[1] + '</h3><div>' + (r.win ? T2.win : T2.lose) + (r.lamp ? ' Фонарь мигнул.' : '') + '</div>' + (stk ? '<div class="stk">НАКЛЕЙКА: ' + stk + '</div>' : '') +
        '<div>Твои голы: ' + s.hg + ', передачи: ' + s.ha + '. Голы партнёров: ' + s.mg + '.<br>Отборы: ' + s.steal + ', перехваты: ' + s.cut + '. Тычков: ' + s.poke + ', мимо: ' + s.pokeMiss + '.<br>' + (s.why.length ? 'Пропущено по твоей ошибке: ' + s.mine + ' из ' + s.why.length + '.' : 'Не пропустили ни разу.') + '</div>' +
        (next ? '<button data-k="next">ДАЛЬШЕ: ' + next.short + '</button>' : '') + '<button data-k="again"' + (next ? ' class="b2"' : '') + '>ЕЩЁ РАЗ</button><button data-k="menu" class="b2">В МЕНЮ</button>';
      rootEl.appendChild(endEl); endEl.addEventListener('click', function (e) { var k = e.target && e.target.getAttribute && e.target.getAttribute('data-k'); if (k === 'again') start(null, true); else if (k === 'next') { start(tier + 1, true); if (o.onTier) o.onTier(tier); } else if (k === 'menu' && o.onExit) o.onExit(); });
      beep(r.win ? 660 : 200, 0.4, 'square', 0.05, r.win ? 990 : 100); if (o.onDone) o.onDone(r);
    }
    /* ---------- рисование ---------- */
    function B(c, px, py, w, h) { x.fillStyle = c; x.fillRect(Math.round(px), Math.round(py), w, h); }
    function txt(s, px, py, c, sz, al, fam) { x.font = (sz || 6) + 'px ' + (fam || '"Press Start 2P", monospace'); x.textAlign = al || 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = OUT; x.fillText(s, px + 1, py + 1); x.fillText(s, px - 1, py + 1); x.fillText(s, px + 1, py - 1); x.fillText(s, px - 1, py - 1); x.fillStyle = c || '#fff'; x.fillText(s, px, py); }
    function ring(px, py, col, rx, dash) { x.fillStyle = col; var n = 28, i; for (i = 0; i < n; i++) { if (dash && (i + Math.floor(T * 8)) % 4 > 1) continue; var a = i / n * 6.283; x.fillRect(Math.round(px + Math.cos(a) * rx), Math.round(py + Math.sin(a) * rx * 0.5), 2, 1); } }
    function rowOf(p) { var a0 = Math.atan2(p.fx, p.fy), c8 = (p.r8 == null ? Math.round(a0 / (Math.PI / 4)) : p.r8) * Math.PI / 4, d8 = Math.atan2(Math.sin(a0 - c8), Math.cos(a0 - c8)); if (p.r8 == null || Math.abs(d8) > Math.PI / 5.2) p.r8 = (Math.round(a0 / (Math.PI / 4)) + 8) % 8; return p.r8; }
    function puckPic(px, py, own) { px = Math.round(px); py = Math.round(py); x.fillStyle = 'rgba(255,255,255,' + (own ? 0.45 + 0.25 * Math.sin(T * 9) : 0.2 + 0.1 * Math.sin(T * 7)) + ')'; x.beginPath(); x.ellipse(px, py, own ? 13 : 11, own ? 9 : 7, 0, 0, 6.283); x.fill(); if (own) { B('#ffffff', px - 7, py - 5, 14, 10); B('#ffffff', px - 6, py - 6, 12, 12); } else if (api) api.pk = { x: px, y: py, own: -1, f: stat.frames, inBody: false }; B(OUT, px - 6, py - 4, 12, 8); B(OUT, px - 5, py - 5, 10, 10); B('#f77622', px - 5, py - 3, 10, 6); B('#f77622', px - 4, py - 4, 8, 8); B('#fee761', px - 4, py - 4, 8, 2); B('#ffffff', px - 3, py - 4, 3, 2); B('#be4a2f', px - 4, py + 2, 8, 2); }
    function drawGoal(g) {
      var p1 = gP(g, -g.hw, 0), p2 = gP(g, g.hw, 0), b1 = gP(g, -g.hw * 0.85, g.dep), b2 = gP(g, g.hw * 0.85, g.dep), i, hgt = 15, lx = Math.min(p1[0], p2[0]), rx = Math.max(p1[0], p2[0]);
      function net() { x.fillStyle = 'rgba(192,203,220,.16)'; x.fillRect(lx, Math.min(p1[1], b1[1]) - (g.t ? hgt : 0), rx - lx, g.dep + (g.t ? hgt : 2)); x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 1; x.beginPath(); for (i = 0; i <= 7; i++) { var k = i / 7; x.moveTo(p1[0] + (p2[0] - p1[0]) * k, p1[1] - hgt); x.lineTo(b1[0] + (b2[0] - b1[0]) * k, b1[1] - 2); } for (i = 1; i <= 3; i++) { var kk = i / 3; x.moveTo(p1[0] + (b1[0] - p1[0]) * kk, p1[1] - hgt + (b1[1] - 2 - p1[1] + hgt) * kk); x.lineTo(p2[0] + (b2[0] - p2[0]) * kk, p2[1] - hgt + (b2[1] - 2 - p2[1] + hgt) * kk); } x.moveTo(p1[0], p1[1]); x.lineTo(b1[0], b1[1]); x.lineTo(b2[0], b2[1]); x.lineTo(p2[0], p2[1]); x.stroke(); }
      function frame() { B(OUT, lx - 2, p1[1] - hgt - 1, 4, hgt + 2); B(OUT, rx - 2, p2[1] - hgt - 1, 4, hgt + 2); B(OUT, lx - 2, p1[1] - hgt - 2, rx - lx + 4, 4); B('#e43b44', lx - 1, p1[1] - hgt, 2, hgt); B('#e43b44', rx - 1, p2[1] - hgt, 2, hgt); B('#e43b44', lx - 1, p1[1] - hgt - 1, rx - lx + 2, 2); B('#ffffff', lx - 1, p1[1] - 5, 2, 2); B('#ffffff', rx - 1, p2[1] - 5, 2, 2); }
      if (g.t === 1) { net(); frame(); } else { frame(); net(); }
    }
    function heroPic(p, sx, sy) {
      var nm = m.ph === 'goal' && m.goalT === 0 ? 'hero_up' : 'hero', im = (hsp && hsp[nm]) || ok(nm), mv = p.sp > 25, bob = mv ? (Math.floor(p.st * 0.09) % 2) : 0, dir = p.fx >= 0 ? 1 : -1, bx = sx + Math.round(p.fx * 13) + (Math.abs(p.fx) < 0.4 ? 8 : 0), by = sy + Math.round(p.fy * 6) + (p.fy < -0.3 ? -5 : 1), hx = sx + 7 * (Math.abs(p.fx) < 0.4 ? 1 : dir), hy = sy - 21 - bob, i, n;
      if (p.fall > 0) { x.save(); x.translate(sx, sy - 7); x.rotate(Math.PI / 2 * dir); if (im) x.drawImage(im, -12, -42, 24, 50); x.restore(); return { px: sx, py: sy, top: sy - 18 }; }
      if (p.actT > 0 && (p.act === 'poke' || p.act === 'pass' || p.act === 'shove')) { bx = sx + Math.round(p.fx * 22); by = sy + Math.round(p.fy * 14); } if (m.hold > 0 && m.puck.own === p) { bx = sx - dir * 15; by = sy - 10 - Math.round(Math.min(1, m.hold / BREATH) * 7); }
      function stick() { n = Math.max(Math.abs(bx - hx), Math.abs(by - hy)) || 1; for (i = 0; i <= n; i++) B(OUT, hx + (bx - hx) * i / n - 1, hy + (by - hy) * i / n - 1, 3, 3); for (i = 0; i <= n; i++) B('#e8b796', hx + (bx - hx) * i / n, hy + (by - hy) * i / n, 1, 1); B(OUT, bx - 4, by - 1, 9, 3); B('#c0cbdc', bx - 3, by, 7, 1); }
      if (p.fy >= 0) stick(); if (im) x.drawImage(im, 0, 0, 40, 84, sx - 12, sy - 49 - bob, 24, 50); if (p.fy < 0) stick();
      if (p.blind > 0) { B(OUT, sx - 8, sy - 47 - bob, 16, 8); B('#e43b44', sx - 7, sy - 46 - bob, 14, 6); }
      return { px: bx, py: by, top: sy - 51 };
    }
    function figPic(p, sx, sy) {
      var at = bib(p.id, p.t), row = rowOf(p), fn = 'stand', C = A.cols, col, cheer = m.ph === 'goal' ? (m.goalT === p.t ? 'cheer' : 'sad') : '', jy = 0;
      if (!at) { B(p.t ? '#e43b44' : '#fee761', sx - 5, sy - 30, 10, 30); return { px: sx + p.fx * 10, py: sy + p.fy * 6, top: sy - 32 }; }
      if (cheer && !(p.fall > 0)) { col = C.indexOf(cheer); if (cheer === 'cheer') jy = Math.abs(Math.sin(T * 9 + p.i)) * 5; x.drawImage(at, col * 96, 640, 96, 80, sx - 48, sy - 66 - Math.round(jy), 96, 80); return { px: sx, py: sy, top: sy - 50 }; }
      if (p.fall > 0) fn = 'fall_7'; else if (p.stun > 0) fn = Math.floor(T * 10) % 2 ? 'fall_3' : 'stand'; else if (p.tele && p.tele.k === 'shot') fn = 'windup'; else if (p.actT > 0 && p.act === 'shot') fn = 'shot'; else if (p.actT > 0 && (p.act === 'pass' || p.act === 'poke' || p.act === 'shove')) fn = 'pass'; else if (p.sp > 20) fn = 'run_' + (Math.floor(p.st * 0.085 * 8) % 8);
      if (p.stun > 0 && fn === 'fall_3') fn = 'stand'; col = C.indexOf(fn); var wob = p.stun > 0 ? Math.round(Math.sin(T * 30) * 1.5) : 0;
      x.drawImage(at, col * 96, row * 80, 96, 80, sx - 48 + wob, sy - 66, 96, 80); var hk = A.hk[p.id] && A.hk[p.id][row], h = hk ? [hk[col * 2], hk[col * 2 + 1]] : [p.fx * 12, p.fy * 6]; if (fn === 'windup' && hk) h = [hk[0], hk[1]];
      if (p.blind > 0) { B(OUT, sx - 7, sy - 50, 14, 6); B('#fee761', sx - 6, sy - 49, 12, 4); }
      return { px: sx + h[0], py: sy + h[1], top: sy - (p.fall > 0 ? 22 : /^(big|jan)/.test(p.id) ? 60 : 50) };
    }
    function outPic(p) {   // за бортом: ноги из сугроба, потом вылезает. Маму послушал: стоит за бортом
      var sx = Math.round(p.ox), sy = Math.round(p.oy), wg = Math.sin(T * 15) > 0 ? 1 : 0, col = p.t ? '#a22633' : '#124e89';
      if (p.home) { var at = bib(p.id, p.t); if (at) x.drawImage(at, A.cols.indexOf('sad') * 96, 640, 96, 80, sx - 48, sy - 60, 96, 80); else if (p.hero && ok('hero')) x.drawImage(IM.hero, sx - 10, sy - 41, 20, 42); return sy - 46; }
      B('#b9c8d6', sx - 9, sy + 1, 18, 5); B('#ffffff', sx - 8, sy - 3, 16, 6); B(OUT, sx - 7 - wg, sy - 22, 6, 19); B(col, sx - 6 - wg, sy - 15, 4, 12); B('#262b44', sx - 6 - wg, sy - 21, 4, 6); B(OUT, sx + 1 + wg, sy - 20, 6, 17); B(col, sx + 2 + wg, sy - 13, 4, 10); B('#262b44', sx + 2 + wg, sy - 19, 4, 6); B('#ffffff', sx - 6, sy - 4, 12, 3); return sy - 26;
    }
    function draw() {
      var SL = m.slowK < 0.85, FH = YB + BOT, i, p, pk = m.puck, h = m.hero, H = hot(m), cold = m.heat < COOL, ents = [], tops = {}, mt = m.T - m.t0, lampOn = tut || !(mt > LAMP - FIN && Math.floor(T * (mt > LAMP - 8 ? 8 : 3)) % 2);
      x.setTransform(Z, 0, 0, Z, 0, 0); x.fillStyle = OUT; x.fillRect(0, 0, W, H); if (!bgA) return;
      var shOn = typeof o.shakeOn === 'function' ? o.shakeOn() : o.shakeOn !== false, sk = shake > 0 && shOn ? Math.round((Math.random() - 0.5) * shakeA) : 0; x.translate(sk, shake > 0 && shOn ? Math.round((Math.random() - 0.5) * shakeA * 0.6) : 0);
      x.drawImage(bgA, 0, 0);
      // малышня за дальним бортом
      for (i = 0; i < 3; i++) { var up = m.ph === 'goal' && m.goalT === 0, fi = ok('fan' + i + (up ? 'u' : 's')), fx = [40, 70, 262][i], fy = YT - 5 - (up ? Math.round(Math.abs(Math.sin(T * 10 + i)) * 4) : 0); if (fi) x.drawImage(fi, fx - (fi.naturalWidth >> 1), fy - fi.naturalHeight); tops['fan' + i] = [fx, fy - 20]; }
      x.drawImage(bgB, 0, 0);
      for (i = 0; i < marks.length; i++) { var mk0 = marks[i], ma = Math.min(1, mk0.t / 3) * 0.3; x.fillStyle = 'rgba(223,233,245,' + ma.toFixed(2) + ')'; for (var mj = 0; mj <= 4; mj++) x.fillRect(Math.round(mk0.x + (mk0.x2 - mk0.x) * mj / 4), Math.round(mk0.y + (mk0.y2 - mk0.y) * mj / 4), 2, 1); }
      if (m.ph === 'goal') { var gg = m.G[1 - m.goalT], gt = 2 - m.phT, top8 = gg.cy < CY, ny = top8 ? gg.cy - 9 : gg.cy + 1; if (gt < 0.7) { x.fillStyle = 'rgba(255,255,255,' + (0.75 * (1 - gt / 0.7) * (0.6 + 0.4 * Math.sin(T * 40))).toFixed(2) + ')'; x.fillRect(gg.cx - gg.hw - 3, ny - 3, gg.hw * 2 + 6, 14); }
        if (gt < 1) for (var nj = -3; nj <= 3; nj++) B('rgba(255,255,255,.7)', gg.cx + nj * 5 + Math.round(Math.sin(T * 34 + nj) * 2 * (1 - gt)), ny + Math.round(Math.cos(T * 30 + nj) * 1.5 * (1 - gt)), 1, 8); }
      // след паса и подсказки холодной головы
      if (m.ph === 'play' || m.ph === 'start') {
        for (i = 3; i < 6; i++) { p = m.pl[i]; if (p.tele && (p.tele.k === 'pass' || p.tele.k === 'fake') && (SL || !H && (cold || p.tele.t < p.tele.d * 0.4))) { var to = p.tele.to, n = 12, j; for (j = 1; j < n; j++) if ((j + Math.floor(T * 14)) % 2) B('#fee761', p.x + (to.x - p.x) * j / n - 1, p.y + (to.y - p.y) * j / n - 1, 3, 2); } }
        if (m.hold > 0 && pk.own === h) { var foc = focusOf(m), sg = (0.34 - 0.24 * foc) * (1 + m.heat * 0.7), aim = aimAt(m, h, 0), a0 = Math.atan2(aim[1] - h.y, aim[0] - h.x), dl = Math.min(230, hyp(aim[0] - h.x, aim[1] - h.y) + 12), s2, j;
          for (s2 = -1; s2 <= 1; s2 += 2) for (j = 2; j < 14; j++) B(foc >= 0.6 ? '#fee761' : '#ffffff', h.x + Math.cos(a0 + sg * s2) * dl * j / 14, h.y + Math.sin(a0 + sg * s2) * dl * j / 14, 2, 2); }
        if (SL) for (i = 3; i < 6; i++) { p = m.pl[i]; if (p.tele && p.tele.k === 'shot') { for (var sj = 1; sj < 12; sj++) if ((sj + Math.floor(T * 14)) % 2) B('#e43b44', p.x + (p.tele.tx - p.x) * sj / 12 - 1, p.y + (p.tele.ty - p.y) * sj / 12 - 1, 3, 2); } }
        if (pk.own === h && h.y <= CY && !busy(h) && (SL || m.hold > 0)) { var ag = aimAt(m, h, 0), gl = 0.5 + 0.5 * Math.sin(T * 12); B('rgba(254,231,97,' + (0.35 + 0.4 * gl).toFixed(2) + ')', ag[0] - 7, ag[1] - 6, 14, 12); B('#ffffff', ag[0] - 3, ag[1] - 2, 6, 4); ring(ag[0], ag[1], '#fee761', 10); }
        if (pk.own === h && !busy(h)) { var pp = KOR.passPick(m); if (pp) { var pc = pp.ln ? '#63c74d' : '#e43b44', tt = pp.to, pts = [[h.x, h.y]], sI, jI; if (pp.ln && pp.ln[2]) { var bxw = pp.ln[0] < CX ? XL + 2 : XR - 2; pts.push([bxw, h.y + (pp.ln[1] - h.y) * (bxw - h.x) / ((pp.ln[0] - h.x) || 1)]); } pts.push([tt.x, tt.y]);
          for (sI = 0; sI < pts.length - 1; sI++) { var d0 = hyp(pts[sI + 1][0] - pts[sI][0], pts[sI + 1][1] - pts[sI][1]), nn = Math.max(2, Math.floor(d0 / 9)); for (jI = 2; jI < nn - 1; jI++) if ((jI + Math.floor(T * 10)) % 2) B(pc, pts[sI][0] + (pts[sI + 1][0] - pts[sI][0]) * jI / nn, pts[sI][1] + (pts[sI + 1][1] - pts[sI][1]) * jI / nn, 2, 2); }
          ring(tt.x, tt.y, pc, 14); ring(tt.x, tt.y + 1, pc, 14); if (SL) { ring(tt.x, tt.y, '#ffffff', 17); ring(tt.x, tt.y + 1, pc, 19); } passTo = tt; } else passTo = null; } else passTo = null;
        if (m.auto && ctx(m) === 'opp') { ring(h.x, h.y, '#ff5454', 20, 1); }
      }
      // игроки, вратари, ворота, собака: по глубине
      for (i = 0; i < 6; i++) { p = m.pl[i]; if (p.pile > 0) continue; ents.push({ y: p.out > 0 ? p.oy : p.y, p: p }); }
      for (i = 0; i < 2; i++) { ents.push({ y: m.G[i].cy + (i ? -m.G[i].dep : m.G[i].dep), g: m.G[i] }); if (m.gk[i]) ents.push({ y: m.gk[i].y + (i ? 1 : -1), k: m.gk[i] }); }
      if (m.dog) ents.push({ y: m.dog.y, d: m.dog }); if (!pk.own && pk.mode !== 'out' && pk.mode !== 'pile') ents.push({ y: pk.y - 2, puck: 1 });
      ents.sort(function (a, b) { return a.y - b.y; });
      var hook = null, ownRing = null;
      for (i = 0; i < ents.length; i++) { var e = ents[i];
        if (e.g) drawGoal(e.g);
        else if (e.puck) { var psp = hyp(pk.vx, pk.vy); if (psp > 150) { B('rgba(254,231,97,.3)', pk.x - pk.vx * 0.045 - 1, pk.y - pk.vy * 0.045 - 1, 3, 3); B('rgba(254,231,97,.55)', pk.x - pk.vx * 0.03 - 2, pk.y - pk.vy * 0.03 - 1, 4, 3); B('rgba(255,255,255,.8)', pk.x - pk.vx * 0.015 - 2, pk.y - pk.vy * 0.015 - 2, 5, 4); } puckPic(pk.x, pk.y); }
        else if (e.d) { var di = ok('dog' + (Math.floor(T * 10) % 2)); x.save(); x.translate(Math.round(e.d.x), Math.round(e.d.y)); if (e.d.fx > 0) x.scale(-1, 1); if (di) x.drawImage(di, -22, -26); else B('#b86f50', -8, -10, 16, 10); x.restore(); tops.dog = [e.d.x, e.d.y - 30]; }
        else if (e.k) { var k = e.k, top = k.t === 1, kx0 = Math.round(k.x), ky0 = Math.round(k.y); ring(k.x, k.y, top ? (m.tr.id === 'jan' ? '#f77622' : '#e43b44') : '#fee761', 11);
          if (k.id === 'gk') { var nm = k.actT > 0 ? (k.act === 'pad' ? 'gk_pad' : k.act === 'glove' ? 'gk_glove' : 'gk_lost') : '', gi = nm && bib(nm, 1); if (gi) x.drawImage(gi, kx0 - 31, ky0 - 47); else { gi = bib(k.mv ? 'gk_ms' : 'gk_s', 1); if (gi) x.drawImage(gi, k.mv ? (Math.floor(T * 8) % 4) * 64 : 0, 0, 64, 64, kx0 - 32, ky0 - 59, 64, 64); } }
          else { var ka = bib(k.id, k.t), kc = A.cols.indexOf(k.actT > 0 && k.act === 'lost' ? 'sad' : k.mv ? 'run_' + (Math.floor(T * 10) % 8) : 'stand'), sad = k.actT > 0 && k.act === 'lost'; if (ka) x.drawImage(ka, kc * 96, sad ? 640 : (top ? 0 : 4) * 80, 96, 80, kx0 - 48, ky0 - 66, 96, 80);
            if (k.gc.shov) { var sy0 = ky0 + (top ? 3 : -6); B(OUT, kx0 - 13, sy0 - 4, 26, 9); B('#8b9bb4', kx0 - 12, sy0 - 3, 24, 7); B('#c0cbdc', kx0 - 12, sy0 - 3, 24, 2); B(OUT, kx0 - 2, sy0 - 16, 4, 13); B('#b86f50', kx0 - 1, sy0 - 15, 2, 12); } }
          tops[k.i] = [k.x, k.y - 58]; if (pk.own === k) { hook = [k.x + 16, k.y + (top ? 8 : -2), k.x, k.y]; ownRing = [k.x, k.y, k]; } }
        else { p = e.p; if (p.out > 0) { tops[p.i] = [p.ox, outPic(p)]; continue; } var sx = Math.round(p.x), sy = Math.round(p.y), col = p.t === 0 ? '#fee761' : '#e43b44';
          if (p.hero) { x.fillStyle = 'rgba(44,232,245,.3)'; x.beginPath(); x.ellipse(sx, sy, 19, 9.5, 0, 0, 6.283); x.fill(); ring(sx, sy, '#ffffff', 19); ring(sx, sy + 1, '#ffffff', 19); ring(sx, sy, '#2ce8f5', 17); ring(sx, sy + 1, '#2ce8f5', 16); } else ring(sx, sy, col, 10); if (p === m.pl[3] && !H && m.ph !== 'goal') ring(sx, sy, '#fee761', 14, 1);
          var r; if (p.hero) r = heroPic(p, sx, sy); else if (p.gk || !CORR) r = figPic(p, sx, sy); else { x.save(); x.translate(sx, sy); x.scale(FIG, FIG); x.translate(-sx, -sy); r = figPic(p, sx, sy); x.restore(); r = { px: sx + (r.px - sx) * FIG, py: sy + (r.py - sy) * FIG, top: sy + (r.top - sy) * FIG }; } tops[p.i] = [sx, r.top];
          /* версия 7.1: шайба у владеющего всегда рядом на льду и не на теле: едет вверх или шайба попала на фигурку — ставим сбоку у ног */
          if (pk.own === p) { var qx = r.px, qy = r.py; if (Math.abs(qx - sx) < 11 && qy < sy + 3) { if (p.fy < -0.3 || qy < sy - 4) { qx = sx + (p.fx >= 0 ? 13 : -13); qy = sy - 3; } else qy = sy + 6; } hook = [qx, qy, sx, sy]; ownRing = [sx, sy, p]; }
          if (p.tele && !H && p.t === 1) { if (p.tele.k === 'shot' && (cold || p.tele.t < p.tele.d * 0.5)) txt('БРОСОК!', sx, r.top - 3, '#e43b44', 6); else if ((p.tele.k === 'poke' || p.tele.k === 'shove') && p.tele.c === h) txt('!', sx, r.top - 2, p.tele.k === 'shove' ? '#e43b44' : '#fee761', 10); }
          if (p.tell > 0 && cold && p.t === 1) txt('!', sx, r.top - 2, '#2ce8f5', 8);
          if (p.dekeT > 0) { B('#ffffff', sx - 14, sy - 2, 4, 1); B('#ffffff', sx + 10, sy - 1, 4, 1); } } }
      if (hook) { var orx = Math.round(hook[2]), ory = Math.round(hook[3]), pu = 0.55 + 0.45 * Math.abs(Math.sin(T * 6)); ring(orx, ory, '#f77622', 13); ring(orx, ory + 1, '#fee761', 13); ring(orx, ory, 'rgba(255,255,255,' + pu.toFixed(2) + ')', 14, 1);
        puckPic(hook[0], hook[1], true); var ot = tops[pk.own.i]; if (ot && !(pk.own.hero)) { var ix = Math.round(ot[0]), iy = Math.round(ot[1]) - 6 - (Math.floor(T * 4) % 2); B(OUT, ix - 4, iy - 3, 8, 6); B('#f77622', ix - 3, iy - 2, 6, 4); B('#fee761', ix - 3, iy - 2, 6, 1); }
        if (api) api.pk = { x: hook[0], y: hook[1], own: pk.own.i, f: stat.frames, inBody: Math.abs(hook[0] - hook[2]) < 9 && hook[1] < hook[3] + 2 && hook[1] > hook[3] - 40 }; }
      if (m.pile) { var P = m.pile; for (i = 0; i < 9; i++) { var a = i * 0.7 + T * 3, rr = 12 + (i % 3) * 5; B(i % 2 ? '#ffffff' : '#c0cbdc', P.x + Math.cos(a) * rr - 5, P.y - 8 + Math.sin(a) * rr * 0.5 - 5, 10, 9); } B(OUT, P.x - 12, P.y - 16, 24, 14); B('#5a6988', P.x - 11, P.y - 15, 22, 12); B('#fee761', P.x - 8 + Math.round(Math.sin(T * 12) * 3), P.y - 22, 4, 7); B('#e43b44', P.x + 5 + Math.round(Math.cos(T * 10) * 3), P.y - 21, 4, 6); txt('КУЧА-МАЛА', P.x < 80 ? 80 : P.x > 240 ? 240 : P.x, P.y - 30, '#fee761', 6); }
      if (m.ball) { var bb = m.ball, kb = 1 - bb.t / bb.d; B(OUT, bb.x + (bb.to.x - bb.x) * kb - 3, bb.y + (bb.to.y - 30 - bb.y) * kb - Math.sin(kb * 3.14) * 26 - 3, 7, 7); B('#ffffff', bb.x + (bb.to.x - bb.x) * kb - 2, bb.y + (bb.to.y - 30 - bb.y) * kb - Math.sin(kb * 3.14) * 26 - 2, 5, 5); }
      x.drawImage(fgB, 0, 0);
      
      // метки
      if (m.ph !== 'goal' && tops[3] && !H && !(m.pl[3].out > 0)) txt('ТВОЙ', tops[3][0], tops[3][1] - (m.pl[3].tele ? 11 : 2), '#fee761', 5);
      if (tops[0] && !(h.out > 0) && !(h.pile > 0)) { var ax = Math.round(tops[0][0]), ay = Math.round(tops[0][1]) - 3 - (Math.floor(T * 3) % 2); txt('ТЫ', ax, ay - 9, '#ffffff', 8); B(OUT, ax - 7, ay - 8, 15, 3); B(OUT, ax - 5, ay - 5, 11, 2); B(OUT, ax - 3, ay - 3, 7, 2); B(OUT, ax - 1, ay - 1, 3, 2); B('#2ce8f5', ax - 6, ay - 7, 13, 1); B('#2ce8f5', ax - 5, ay - 6, 11, 1); B('#2ce8f5', ax - 4, ay - 5, 9, 1); B('#2ce8f5', ax - 3, ay - 4, 7, 1); B('#2ce8f5', ax - 2, ay - 3, 5, 1); B('#2ce8f5', ax - 1, ay - 2, 3, 1); B('#2ce8f5', ax, ay - 1, 1, 1); }
      for (i = 0; i < parts.length; i++) B(parts[i].c, parts[i].x, parts[i].y, 2, 2);
      if (lampOn && ok('light')) { x.globalAlpha = 0.9; x.drawImage(IM.light, A.lightAt ? A.lightAt[0] : 0, (A.lightAt ? A.lightAt[1] : 0) - 44); x.globalAlpha = 1; } if (!lampOn) { x.fillStyle = 'rgba(24,20,37,.28)'; x.fillRect(0, 0, W, H); }
      for (i = 0; i < snowP.length; i++) B('#ffffff', snowP[i].x, snowP[i].y, m.weather === 'snow' && i % 3 === 0 ? 2 : 1, 1);
      if (H) { x.fillStyle = 'rgba(228,59,68,' + (0.1 + 0.05 * Math.sin(T * 8)) + ')'; x.fillRect(0, 0, W, 6); x.fillRect(0, H - 6, W, 6); x.fillRect(0, 0, 6, H); x.fillRect(W - 6, 0, 6, H); }
      if (h.blind > 0) { x.fillStyle = 'rgba(24,20,37,.82)'; x.fillRect(0, 20, W, h.y - 56); x.fillRect(0, h.y + 40, W, H); x.fillRect(0, h.y - 36, h.x - 50, 76); x.fillRect(h.x + 50, h.y - 36, W, 76); }
      for (i = 0; i < bub.length; i++) { var bq = bub[i], tp = tops[bq.who]; if (!tp) continue; x.font = '12px "Handjet", sans-serif'; var tw = Math.ceil(x.measureText(bq.x).width) + 8, bx = cl(Math.round(tp[0] - tw / 2), 2, W - tw - 2), byy = Math.max(26, Math.round(tp[1]) - 14); B(OUT, bx - 1, byy - 1, tw + 2, 14); B('#ffffff', bx, byy, tw, 12); x.fillStyle = OUT; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(bq.x, bx + 4, byy + 10); }
      x.setTransform(Z, 0, 0, Z, 0, 0);
      // шапка: счёт, время до фонаря, голова
      B(OUT, 0, 0, W, 20); B('#262b44', 0, 19, W, 1); txt('МЫ', 132, 9, '#fee761', 6, 'right'); txt(m.sc[0] + ':' + m.sc[1], CX, 17 - (scB > 0 ? Math.round(Math.abs(Math.sin(scB * 16)) * 3) : 0), scB > 0 ? '#fee761' : '#fff', scB > 0 ? 13 : 11); txt(m.tr.short, 190, 9, m.tr.id === 'jan' ? '#f77622' : '#e43b44', 6, 'left');
      var left = Math.max(0, LAMP - mt) / TEMPO, hw2 = 58; B('#3a4466', 4, 3, hw2, 5); B(m.heat >= HOT ? '#e43b44' : m.heat < COOL ? '#2ce8f5' : '#feae34', 4, 3, Math.round(hw2 * m.heat), 5); B('#fff', 4 + Math.round(hw2 * COOL), 2, 1, 7); B('#fff', 4 + Math.round(hw2 * HOT), 2, 1, 7); txt(H ? 'ГОРЯЧАЯ: СПЕШКА' : cold ? (m.slowOn ? 'ХОЛОДНАЯ: ВРЕМЯ' : 'ГОЛОВА ХОЛОДНАЯ') : 'ГОЛОВА', 4, 17, H ? '#e43b44' : cold ? '#2ce8f5' : '#c0cbdc', 5, 'left');
      txt(tut ? 'ОБУЧЕНИЕ' : m.decider ? 'ДО ГОЛА' : 'ФОНАРЬ ' + Math.floor(left / 60) + ':' + ('0' + Math.floor(left % 60)).slice(-2), W - 46, 17, left < FIN ? '#e43b44' : '#c0cbdc', 5, 'right'); txt('ДО ' + TO, 132, 17, '#8b9bb4', 5, 'right');
      if (ban) { var by0 = CY - 70; B('rgba(24,20,37,.72)', 0, by0 - 20, W, ban.b ? 42 : 28); txt(ban.a, CX, by0, ban.c, ban.a.length > 14 ? 9 : 12); if (ban.b) { x.font = '15px "Handjet", sans-serif'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText(ban.b, CX, by0 + 15); } }
      if (why) { var wy = CY - 20; B('rgba(24,20,37,.85)', 8, wy, W - 16, 34); B('#e43b44', 8, wy, 3, 34); txt('ПОЧЕМУ ПРОПУСТИЛИ', 18, wy + 12, '#e43b44', 5, 'left'); x.font = '15px "Handjet", sans-serif'; x.textAlign = 'left'; x.fillStyle = '#fff'; x.fillText(why.x, 18, wy + 27); }
      if (flash > 0) { x.fillStyle = 'rgba(254,231,97,' + Math.min(0.35, flash) + ')'; x.fillRect(0, 0, W, FH); }
      if (m.slowK < 0.97) { var va = ((1 - m.slowK) / (1 - SLOWK) * 0.55).toFixed(2); x.fillStyle = 'rgba(44,232,245,' + va + ')'; x.fillRect(0, 24, W, 5); x.fillRect(0, FH - 5, W, 5); x.fillRect(0, 24, 5, FH); x.fillRect(W - 5, 24, 5, FH); x.fillStyle = 'rgba(44,232,245,' + (va * 0.25).toFixed(2) + ')'; x.fillRect(0, 24, W, FH); if (SL) txt('ХОЛОДНАЯ ГОЛОВА: ЕСТЬ ВРЕМЯ', CX, YT - 6, '#2ce8f5', 6); }
      if (nIm && okIm < nIm) txt('ГРУЖУ ДВОР…', CX, 200, '#fff', 8);
    }
    /* значки кнопок: пиксели 24x24, рисуются кодом. Силуэты разные: пас (шайба, стрелка, партнёр), бросок (ворота и шайба), отбор (клюшка), рывок (конёк), финт (дуга вокруг точки), снежок, шапка, «жми часто» (палец) */
    var ICO = {}, padMode = '', popT = 0, INK = { puck: ['#181425', '#be4a2f'], free: ['#ffffff', '#fee761'], tap: ['#ffffff', '#181425'], c: ['#181425', '#ffffff'] };
    function icon(id, md, no) {
      var key = id + md + (no ? 'x' : ''); if (ICO[key]) return ICO[key]; var c = document.createElement('canvas'), ink = INK[md] || INK.puck, i, j; c.width = c.height = 24; var g = c.getContext('2d');
      function R(a, b, w, h, k) { g.fillStyle = k === 2 ? '#ffffff' : ink[k || 0]; g.fillRect(a, b, w, h); }
      function L(x0, y0, x1, y1, t, k) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1, q; for (q = 0; q <= n; q++) R(Math.round(x0 + (x1 - x0) * q / n), Math.round(y0 + (y1 - y0) * q / n), t, t, k); }
      function man(a, b) { R(a + 2, b, 4, 4); R(a, b + 5, 8, 7); R(a, b + 7, 8, 2, 1); R(a + 1, b + 12, 2, 4); R(a + 5, b + 12, 2, 4); }
      if (id === 'pass') { R(1, 18, 9, 4); R(2, 17, 7, 1); L(8, 14, 11, 11, 2); R(9, 7, 6, 2); R(13, 7, 2, 6); man(16, 0); }
      else if (id === 'call') { man(0, 0); L(9, 8, 13, 12, 2); R(11, 15, 6, 2); R(15, 11, 2, 6); R(13, 20, 10, 4); R(14, 19, 8, 1); }
      else if (id === 'shot' || id === 'one') { R(2, 1, 20, 2); R(2, 1, 2, 12); R(20, 1, 2, 12); for (i = 6; i < 20; i += 3) R(i, 3, 1, 8, 1); R(4, 5, 16, 1, 1); R(4, 8, 16, 1, 1); R(11, 10, 2, 1); R(10, 11, 4, 1); R(9, 12, 6, 1); R(8, 13, 8, 1); R(11, 14, 2, 3); R(8, 19, 8, 4); R(9, 18, 6, 1); }
      else if (id === 'steal' || id === 'poke') { L(20, 0, 11, 12, 2); L(21, 0, 12, 12, 2); R(3, 13, 11, 3); R(3, 12, 3, 1); R(15, 18, 8, 4); R(16, 17, 6, 1); R(11, 18, 2, 2, 1); R(9, 21, 3, 1, 1); R(12, 22, 1, 2, 1); R(7, 18, 2, 1, 1); }
      else if (id === 'dash') { R(10, 3, 7, 10); R(10, 3, 7, 2, 1); R(10, 10, 11, 5); R(21, 11, 1, 4); R(11, 15, 2, 2); R(18, 15, 2, 2); R(8, 17, 15, 2); R(22, 16, 2, 1); R(0, 5, 7, 2, 1); R(2, 10, 6, 2, 1); R(0, 15, 6, 2, 1); }
      else if (id === 'deke') { R(10, 10, 4, 4, 1); R(7, 2, 10, 2); R(5, 4, 2, 2); R(3, 6, 2, 5); R(17, 4, 2, 2); R(19, 6, 2, 10); R(17, 16, 2, 2); R(10, 18, 7, 2); R(8, 15, 2, 8); R(6, 16, 2, 6); R(4, 17, 2, 4); R(2, 18, 2, 2); }
      else if (id === 'snow') { for (j = 4; j < 22; j++) for (i = 3; i < 21; i++) { var dd = (i - 11.5) * (i - 11.5) + (j - 12.5) * (j - 12.5); if (dd < 72) R(i, j, 1, 1, dd > 50 ? 0 : 2); } R(8, 8, 3, 2, 0); R(7, 10, 1, 2, 0); R(21, 3, 2, 2, 2); R(0, 5, 2, 2, 2); R(21, 20, 2, 2, 2); }
      else if (id === 'hat') { R(11, 1, 2, 3); R(8, 3, 8, 2); R(5, 5, 14, 6); R(5, 10, 14, 3, 2); R(5, 10, 14, 1); R(5, 13, 14, 1); R(2, 10, 5, 10); R(17, 10, 5, 10); R(4, 20, 1, 3); R(19, 20, 1, 3); }
      else if (id === 'tap') { R(10, 7, 4, 8); R(7, 13, 11, 8); R(6, 15, 1, 4); R(8, 21, 9, 2, 1); R(11, 0, 2, 4, 1); R(4, 2, 2, 2, 1); R(6, 4, 2, 2, 1); R(18, 2, 2, 2, 1); R(16, 4, 2, 2, 1); }
      else if (id === 'shove') { man(1, 4); R(11, 9, 4, 2, 1); R(13, 6, 2, 2, 1); R(13, 12, 2, 2, 1); man(14, 4); R(22, 0, 2, 24); }
      else { R(8, 8, 8, 8); }
      if (no) { g.fillStyle = '#e43b44'; for (i = 0; i < 22; i++) { g.fillRect(1 + i, 1 + i, 3, 3); g.fillRect(20 - i, 1 + i, 3, 3); } }
      return (ICO[key] = c.toDataURL());
    }
    /* ---------- пальцы: плавающий джойстик слева, две постоянные круглые кнопки справа, маленькая третья для дворового действия ---------- */
    function syncBtns() {
      var p = pad(m), k; if (tut) p.c = null; if (ctl === 'd' && p.mode !== 'tap') { var c8 = ctx(m), bn = m.g && m.g.burn, w8 = c8 === 'wait' || c8 === 'down', own8 = m.hero.y > CY; p.b = null; if (p.c && p.c.id === 'deke') p.c = null;
        p.a = c8 === 'puck' ? { id: 'g', t: m.hold > 0 ? 'БРОСОК' : 'ПАС', ic: m.hold > 0 ? 'shot' : 'pass', hold: 1, on: !bn, sub: bn ? 'отпусти' : own8 ? 'бросок: далеко' : 'держи: бросок' } : c8 === 'mate' ? { id: 'g', t: 'ДАЙ!', ic: 'call', hold: 1, on: !bn, sub: bn ? 'отпусти' : '' } : c8 === 'recv' ? { id: 'g', t: 'С ЛЁТА', ic: 'shot', hold: 1, on: !bn, sub: bn ? 'отпусти' : '' } : { id: 'g', t: 'ОТБОР', ic: 'steal', hold: 1, on: !w8 && !bn, sub: bn ? 'отпусти' : 'держи: сам' }; p.mode = c8 === 'puck' ? 'puck' : 'free'; }
      else if (ctl === 'b' && p.mode !== 'tap') p.a = p.b = null; else if (ctl === 'c' && p.mode !== 'tap') { p.b = null; p.a = p.mode === 'puck' ? { id: 'deke', t: 'ФИНТ', on: m.hero.dekeCd <= 0 } : { id: 'dash', t: 'РЫВОК', on: p.b && p.b.id === 'dash' && p.b.on }; if (p.c && p.c.id === 'deke') p.c = null; } var sig = ctl + p.mode + '|' + ['a', 'b', 'c'].map(function (q) { var v = p[q]; return v ? v.id + v.t + (v.on ? 1 : 0) + (v.x ? 'x' : '') + (v.sub || '') : '-'; }).join('|') + '|' + (p.mode !== padMode ? (padMode = p.mode, popT = T + 0.3, '') : '') + (T < popT ? 'P' : '') + '|' + JSON.stringify(held) + '|' + (tut ? tut.i + '.' + (tut.ok ? 1 : 0) : ''); curB = p;
      for (k in held) if (!p[k] || p[k].id !== held[k]) { if (held[k] === 'steal') { m.stDown = null; m.auto = false; burnFx(); } if (held[k] === 'shot') m.hold = 0; delete held[k]; sig += 'x'; }
      if (sig === btnSig) return; btnSig = sig; var bl = tut && !tut.ok ? TU()[tut.i].btn : '';
      ['a', 'b', 'c'].forEach(function (q) { var v = p[q], el = btnEl[q], base = 'kor-b ' + (q === 'a' ? 'A' : q === 'b' ? 'Bb' : 'C'); if (!v) { el.className = base + ' hid'; el._id = ''; return; } el._id = v.id; el._hold = !!v.hold;
        el.className = base + (q === 'a' && ctl === 'd' ? ' one' : '') + (q === 'c' ? '' : ' ' + p.mode) + (v.on ? '' : ' off') + (held[q] ? ' held' : '') + (bl === q ? ' blink' : '') + (v.x ? ' no' : '') + (T < popT && q !== 'c' ? ' pop' : ''); var sub = v.sub || '', md = q === 'c' ? 'c' : p.mode, key = (v.ic || v.id) + md + (v.x ? 'x' : '') + v.t + sub; if (el._key !== key) { el._key = key; el.innerHTML = '<img src="' + icon(v.ic || v.id, md, v.x) + '" alt=""><span>' + v.t + '</span>' + (sub ? '<small>' + sub + '</small>' : ''); } });
    }
    function bDown(q, e) { if (e) { e.preventDefault(); e.stopPropagation(); } var el = btnEl[q], id = el._id; if (!id || !m || m.ph === 'end') return; if (id === 'tap') taps++; press(m, id); if (el._hold) { held[q] = id; try { if (e && e.pointerId != null) el.setPointerCapture(e.pointerId); } catch (er) {} } btnSig = ''; if (o.buzz) o.buzz(8); }
    function bUp(q, e) { if (e && e.preventDefault) e.preventDefault(); var id = held[q]; if (!id) return; delete held[q]; if (!e || e.type !== 'pointercancel') unpress(m, id); else { if (id === 'shot') m.hold = 0; if (id === 'g') { m.g = null; m.hold = 0; m.stDown = null; m.auto = false; } if (id === 'steal') { m.stDown = null; m.auto = false; } } btnSig = ''; }
    ['a', 'b', 'c'].forEach(function (q) { var el = btnEl[q]; el.addEventListener('pointerdown', function (e) { bDown(q, e); }); el.addEventListener('pointerup', function (e) { bUp(q, e); }); el.addEventListener('pointercancel', function (e) { bUp(q, e); }); el.addEventListener('contextmenu', function (e) { e.preventDefault(); }); });
    skipEl.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); if (tut) tutGo(TU().length); });
    // джойстик появляется там, куда лёг палец (левая часть экрана). Мёртвая зона маленькая, скорость по отклонению
    var JR = 30, JD = 4;   // версия 5: полный ход 30 точек экрана, мёртвая зона 4 точки, центр едет за пальцем
    function jSet(px, py) { var dx = px - joy.ox, dy = py - joy.oy, d = hyp(dx, dy); if (d > JR) { joy.ox += dx * (1 - JR / d); joy.oy += dy * (1 - JR / d); dx *= JR / d; dy *= JR / d; d = JR; joyEl.style.left = (joy.ox - joy.rl) + 'px'; joyEl.style.top = (joy.oy - joy.rt) + 'px'; }
      if (d < JD) { m.inp.jx = m.inp.jy = 0; } else { var g = Math.min(1, (d - JD) / (JR - JD)) / d; m.inp.jx = dx * g; m.inp.jy = dy * g; } knob.style.transform = 'translate(' + Math.round(dx) + 'px,' + Math.round(dy) + 'px)'; }
    /* правая зона в схемах b и c: один палец, жест распознаётся по времени и сдвигу */
    var G_TAP = 180, G_HOLD = 200, G_SW = 24, C_TAP = 220;
    function gfx(id, px, py) { var r = rootEl.getBoundingClientRect(), im = document.createElement('img'), md = id === 'steal' || id === 'dash' || id === 'call' ? 'free' : 'puck'; im.className = md; im.src = icon(id, md); im.style.left = (px - r.left) + 'px'; im.style.top = (py - r.top) + 'px'; gfxEl.appendChild(im); setTimeout(function () { if (im.parentNode) im.parentNode.removeChild(im); }, 480); api.lastG = id; if (o.buzz) o.buzz(8); }
    function gTap(px, py) { var c = ctx(m); if (c === 'pile' || c === 'out') { taps++; press(m, 'tap'); gfx('tap', px, py); return; } if (m.ph !== 'play') return;
      if (c === 'puck') { press(m, 'pass'); gfx('pass', px, py); } else if (c === 'mate') { press(m, 'call'); gfx('call', px, py); } else if (c === 'recv') { press(m, 'one'); gfx('shot', px, py); } else if (c === 'opp' || c === 'loose') { stealTap(m); gfx('steal', px, py); } }
    function gDown(e) { if (gs || !m || m.ph === 'end') return; e.preventDefault(); gs = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t0: performance.now(), fired: false, hold: false, aim: false, c0: ctx(m), flip: m.flipN }; try { rootEl.setPointerCapture(e.pointerId); } catch (er) {}
      if (gs.c0 === 'pile' || gs.c0 === 'out') { gTap(e.clientX, e.clientY); gs.fired = true; } }
    function gMove(e) { if (!gs || e.pointerId !== gs.id) return false; gs.x = e.clientX; gs.y = e.clientY; if (ctl !== 'b' || gs.fired || gs.hold) return true; var dx = gs.x - gs.x0, dy = gs.y - gs.y0, d = hyp(dx, dy); if (d < G_SW) return true; gs.fired = true; var c = ctx(m); if (m.ph !== 'play') return true;
      if (dy < -Math.abs(dx) * 0.58) { if (c === 'puck') { m.aimSide = dx / d < -0.34 ? -1 : dx / d > 0.34 ? 1 : 0; if (m.aimSide) m.aimSide *= m.G[1].dx > 0 ? 1 : -1; press(m, 'shot'); gfx('shot', gs.x, gs.y); } else if (c === 'recv') { press(m, 'one'); gfx('shot', gs.x, gs.y); } }
      else if (c === 'puck') { if (m.hero.dekeCd <= 0) { m.dekeDir = [dx / d, dy / d]; press(m, 'deke'); m.dekeDir = null; gfx('deke', gs.x, gs.y); } } else if (c !== 'wait' && c !== 'down' && m.hero.dashCd <= 0) { press(m, 'dash'); gfx('dash', gs.x, gs.y); } return true; }
    function gTick() { if (!gs || gs.fired) return; var age = performance.now() - gs.t0, c = ctx(m); if (m.ph !== 'play') return;
      if (gs.flip !== m.flipN) { gs.fired = true; gs.burn = true; m.hold = 0; if (m.stDown != null) { m.stDown = null; m.auto = false; } burnFx(); gfx(c === 'puck' ? 'pass' : 'steal', gs.x, gs.y); return; }
      if (ctl === 'c' && c === 'puck' && age >= 110 && m.hold <= 0) { gs.aim = true; press(m, 'aim'); }
      if (!gs.hold && age >= G_HOLD && hyp(gs.x - gs.x0, gs.y - gs.y0) < G_SW) { gs.hold = true; if (c !== 'puck') gfx('steal', gs.x0, gs.y0); }
      if (gs.hold && c !== 'puck' && c !== 'wait' && c !== 'down') { if (m.stDown == null) m.stDown = (m.RT || 0) - 0.2; } else if (gs.hold && m.stDown != null) { m.stDown = null; m.auto = false; } }
    function gEnd(e, cancel) { if (!gs || e.pointerId !== gs.id) return false; var g = gs, age = performance.now() - g.t0, moved = hyp(g.x - g.x0, g.y - g.y0); gs = null; if (m.stDown != null) { m.stDown = null; m.auto = false; }
      if (cancel || !m || m.ph === 'end') { m.hold = 0; return true; }
      if (g.flip !== m.flipN && !g.fired) { m.hold = 0; return true; }
      if (ctl === 'c') { if (g.fired) return true; if (age < C_TAP) { m.hold = 0; gTap(g.x, g.y); } else if (m.hold > 0 && m.puck.own === m.hero) { gfx('shot', g.x, g.y); unpress(m, 'shot'); } else m.hold = 0; return true; }
      if (!g.fired && !g.hold && age < G_TAP + 40 && moved < G_SW) gTap(g.x, g.y); return true; }
    function memoShow() { var gz = ctl === 'b' || ctl === 'c', on = gz && !memoOff && !(m && m.ph === 'end'), L = ctl === 'b' ? [['pass', 'коснись'], ['shot', 'мазни вверх'], ['steal', 'держи']] : [['shot', 'держи, отпусти'], ['pass', 'коснись'], ['steal', 'без шайбы: держи']]; zoneEl.className = 'kor-zone' + (gz ? '' : ' hid') + (o.lefty ? ' l' : ''); memoEl.className = 'kor-memo' + (on ? '' : ' hid') + (o.lefty ? ' l' : '');
      if (on) memoEl.innerHTML = L.map(function (q) { return '<div><img src="' + icon(q[0], 'free') + '" alt="">' + q[1] + '</div>'; }).join('') + '<u>скрыть</u>'; ctlEl.textContent = 'УПР: ' + CTL[ctl][0]; }
    function setCtl(k, quiet) { if (!CTL[k]) return; ctl = k; gs = null; held = {}; if (m) { m.hold = 0; m.stDown = null; m.auto = false; m.aimSide = 0; m.g = null; m.g1 = k === 'd'; if (tut && tut.i >= TU().length) tutGo(TU().length - 1); } btnSig = ''; memoShow(); if (tut) tutShow(); if (!quiet) { ban = { a: CTL[k][0], b: CTL[k][1], c: '#fee761', t: 2.6 }; if (o.onCtl) o.onCtl(k); } }
    memoEl.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); memoOff = true; try { localStorage.setItem('kor_memo_off', '1'); } catch (er) {} memoShow(); });
    ctlEl.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); setCtl(ctl === 'd' ? 'a' : ctl === 'a' ? 'b' : ctl === 'b' ? 'c' : 'd'); });
    try { memoOff = localStorage.getItem('kor_memo_off') === '1' && !o.memo; } catch (er) {}
    function jDown(e) { if (!m || m.ph === 'end' || (e.target && e.target.closest && e.target.closest('button,.kor-memo'))) return; var r = rootEl.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width; if (ctl !== 'a' && (o.lefty ? fx < 0.5 : fx > 0.5)) { gDown(e); return; } if (joy) return; if (ctl === 'a' ? (o.lefty ? fx < 0.42 : fx > 0.58) : false) return; e.preventDefault();
      joy = { id: e.pointerId, ox: e.clientX, oy: e.clientY, rl: r.left, rt: r.top }; joyEl.className = 'kor-joy'; joyEl.style.left = (e.clientX - r.left) + 'px'; joyEl.style.top = (e.clientY - r.top) + 'px'; try { rootEl.setPointerCapture(e.pointerId); } catch (er) {} jSet(e.clientX, e.clientY); }
    function jMove(e) { if (gMove(e)) return; if (joy && e.pointerId === joy.id) { if (e.cancelable) e.preventDefault(); var L = e.getCoalescedEvents ? e.getCoalescedEvents() : null, i; if (L && L.length > 1) for (i = 0; i < L.length; i++) jSet(L[i].clientX, L[i].clientY); else jSet(e.clientX, e.clientY); } }
    function jUp(e) { if (gEnd(e, e.type === 'pointercancel')) return; if (joy && e.pointerId === joy.id) { joy = null; m.inp.jx = m.inp.jy = 0; jRest(); } }
    var NP = { passive: false }; rootEl.addEventListener('pointerdown', jDown, NP); rootEl.addEventListener('pointermove', jMove, NP); if ('onpointerrawupdate' in rootEl) rootEl.addEventListener('pointerrawupdate', jMove, NP); rootEl.addEventListener('touchstart', function (e) { if (e.cancelable && !(e.target && e.target.closest && e.target.closest('.kor-end'))) e.preventDefault(); }, NP); rootEl.addEventListener('touchmove', function (e) { if (e.cancelable) e.preventDefault(); }, NP); rootEl.addEventListener('pointerup', jUp); rootEl.addEventListener('pointercancel', jUp);
    var KEY = { j: 'a', k: 'b', l: 'c', z: 'a', x: 'b', c: 'c', ' ': 'b' };
    function kd(e) { var k = e.key.toLowerCase(); if (keys[k]) return; keys[k] = 1; if (KEY[k]) { if (k === ' ') e.preventDefault(); bDown(KEY[k]); } }
    function ku(e) { var k = e.key.toLowerCase(); keys[k] = 0; if (KEY[k]) bUp(KEY[k]); }
    function keyTick() { if (joy || o.bot) return; var kx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0), ky = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0); if (kx || ky || m.inp.kb) { m.inp.jx = kx; m.inp.jy = ky; m.inp.kb = !!(kx || ky); } }
    function loop(t) {
      if (dead) return; raf = requestAnimationFrame(loop); var dt = Math.min(0.05, (t - last) / 1000 || 0); last = t; var t0 = performance.now(), i; T += dt;
      keyTick(); gTick(); if (freeze > 0) freeze -= dt; else acc += dt * (o.speed || 1); juice(dt); var n = 0; while (acc >= 1 / 60 && n++ < 600) { if (m.ph !== 'end') step(m, 1 / 60); acc -= 1 / 60; events(); if (m.ph === 'end') { acc = 0; break; } }
      tutTick(dt);
      if (ban && (ban.t -= dt) <= 0) ban = null; if (why && (why.t -= dt) <= 0) why = null; if (shake > 0) shake -= dt; if (flash > 0) flash -= dt;
      for (i = bub.length - 1; i >= 0; i--) if ((bub[i].t -= dt) <= 0) bub.splice(i, 1);
      for (i = parts.length - 1; i >= 0; i--) { var q = parts[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 200 * dt; if ((q.t -= dt) <= 0) parts.splice(i, 1); }
      for (i = 0; i < snowP.length; i++) { var s = snowP[i]; s.y += s.v * dt; s.x += Math.sin(T + s.d) * 8 * dt; if (s.y > H) { s.y = 24; s.x = Math.random() * W; } }
      syncBtns(); draw(); var ms = performance.now() - t0; stat.frames++; stat.ms += ms; if (ms > stat.worst) stat.worst = ms;
    }
    var api = { m: null, stop: function () { dead = true; cancelAnimationFrame(raf); window.removeEventListener('resize', onRs); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); mount.innerHTML = ''; },
      stat: function () { var s = (performance.now() - stat.t0) / 1000; return { fps: stat.frames / s, ms: stat.ms / Math.max(1, stat.frames), worst: stat.worst, frames: stat.frames }; },
      view: function () { var c = cv.getBoundingClientRect(), j = joyEl.getBoundingClientRect(), R = rootEl.getBoundingClientRect(), bt = {}; ['a', 'b', 'c'].forEach(function (q) { var el = btnEl[q], r = el.getBoundingClientRect(); bt[q] = { ic: !!el.querySelector('img'), t: el.textContent, id: el._id, cls: el.className, hid: el.className.indexOf('hid') >= 0, r: [r.left, r.top, r.right, r.bottom] }; });
        return { cv: [c.left, c.top, c.right, c.bottom], root: [R.left, R.top, R.right, R.bottom], joy: [j.left, j.top, j.right, j.bottom], joyRest: joyEl.className.indexOf('rest') >= 0, btn: bt, art: nIm > 0 && okIm === nIm, over: !!endEl, taps: taps, tier: tier, slowK: m.slowK, freeze: freeze, burnN: burnN, g: m.g ? (m.g.burn ? 'burn' : m.g.wind ? 'wind' : 'down') : '', hold: m.hold, auto: !!m.auto, flipN: m.flipN, marks: marks.length, pk: api.pk || null, frame: stat.frames, pkMode: m.puck.own ? 'own' : m.puck.mode, pkOut: m.puck.out > 0, ctl: ctl, lastG: api.lastG || '', memo: memoEl.className.indexOf('hid') < 0, Z: Z, H: boxH, scl: scl, geo: KOR.geo(), tut: tut ? { i: tut.i, k: tut.k, ok: tut.ok > 0 } : null, tutText: tutEl.textContent }; },
      tutGo: function (i) { tutGo(i); }, setCtl: setCtl, ctl: function () { return ctl; }, memo: function (v) { memoOff = !v; memoShow(); },
      restart: start, tier: function () { return tier; } };
    function onRs() { fit(false); } window.addEventListener('resize', onRs); window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    start(); last = performance.now(); raf = requestAnimationFrame(loop); if (!nIm) paintBg();
    return api;
  }
  KOR.run = runKorobka; if (typeof window !== 'undefined') window.runKorobka = runKorobka;
  if (typeof module !== 'undefined' && module.exports) module.exports = KOR; else root.KOR = KOR;
})(typeof window !== 'undefined' ? window : this);
