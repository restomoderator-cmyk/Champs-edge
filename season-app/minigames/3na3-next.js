  /* ---------- Матч 3 на 3 во дворе. Самостоятельный модуль: игру не трогает и от неё не зависит ----------
     Ночной каток за гаражами, фонарь, валенки вместо штанг, вратаря нет. Маленький матч до 5 голов.
     Управление как в обычном матче (engine-next.js): левый палец ведёт героя, правый палец держит выдох (линия броска сужается, голова остывает),
     ведёшь правый палец вбок: прицел едет по воротам, отпустил: бросок. Быстрый тап правым: пас. Числа те же: скорость 190, полёт шайбы 620, выдох 0.9 с,
     разброс и «горячая голова» (0.66 и выше) считаются той же формулой, что spreadA в игре.

     Дворовые правила (R3RULES): до пяти; ворота два валенка, вратаря нет; гол только с чужой половины; от сугроба шайба отскакивает;
     пропустил: начинаешь с шайбой; фонарь мигнул: победил тот, кто впереди, при ничьей валенки шире и игра до гола; победил: остаёшься на льду.

     Серия побед подряд, соперники крепчают (R3TIER): свой двор, соседний двор, старшие ребята, дворники с мётлами. Дальше дворники выходят новыми сменами, каждая сильнее.
     Команда игрока: герой и двое ребят двора (Штанга, Валенок, Пушка, Рикошет, Юла), пара меняется от матча к матчу (R3PAIRS). Трое остальных: соперники «своего двора», потом зрители.
     Герой рисуется только спрайтами художника (ch_hero_stand, ch_hero_up), без перекраски. Ребята и соперники временно рисуются кодом, как в живом дворе (dvKid).

     Вход один: run3na3(opts) -> { stop(), state(), view() }. Модуль сам рисует в mount экран перед матчем, каток и итог.
       mount   элемент, в который встаёт модуль (обязателен)
       state   объект прогресса, хранит тот, кто вызывает: { streak, best, n, tip }. Модуль меняет его и зовёт save()
       save    function (): сохранить state
       hero, heroUp  картинки героя ch_hero_stand.png и ch_hero_up.png (Image). Нет: модуль сам грузит их из папки art (по умолчанию '../assets/')
       lang    'ru' | 'en'; tr функция перевода игры (если её нет или она не знает строку, модуль берёт свой словарь R3EN)
       lefty   true: пальцы меняются местами, как в игре
       sound   true/false или функция, которая отвечает, включён ли звук
       sfx     свои звуки { shot, pass, goal, rival, post, block, steal, lost, full, lamp, win, lose }
       buzz    function (ms)
       onDone  function (result) после каждого матча, onExit function () при выходе
     result: { win, sc: [ты, соперник], how: 'five' | 'lamp' | 'gold' | 'quit', level, rival, streak, best, isRec, sec, shots, goals, mateGoals, passes, steals, lost, hotShots, topShots }

     Подключить во двор потом одной строкой, например:
       run3na3({ mount: el, state: S.r3 || (S.r3 = {}), save: save, hero: img('ch_hero_stand.png'), heroUp: img('ch_hero_up.png'), lang: LANG, tr: tr,
                 sound: function () { return S.sound; }, onExit: yardScreen }); */
  var R3W = 320, R3H = 500, R3XL = 18, R3XR = 302, R3YT = 104, R3YB = 456, R3MID = 280, R3GH = 27, R3GHW = 46, R3TO = 5, R3LAMP = 150;
  var R3FLY = 620, R3PASSV = 400, R3SPEED = 190, R3BREATH = 0.9, R3BT = 1.0, R3HOT = 0.66, R3AIMK = 1.15, R3QUICK = 0.22, R3OUT = '#181425';
  /* Соперники по ступеням серии. bot: v скорость, kv скорость сторожа у валенок, kd как далеко сторож выходит от ворот, read насколько сторож читает прицел,
     steal отборов в секунду вплотную, guard как бережёт шайбу от героя, slop как неточно стоит сторож, sd где стоит второй защитник, iq как часто бьёт мимо сторожа, reach длина клюшки (у дворников метла), err ошибка броска, range дальность броска, tick как часто думает, pass охота пасовать, pow сила броска */
  var R3TIER = [
    { id: 'own', name: 'СВОЙ ДВОР', short: 'СВОИ', hi: 'Свои своих не жалеют. Играем!', win: 'Свой двор обыгран. Соседи уже лезут через сугроб.', lose: 'Свои обыграли. Бывает. Ещё раз?',
      bot: { v: 116, kv: 70, kd: 28, sd: 60, slop: 8, read: 0, steal: 0.3, guard: 0.7, reach: 9.5, err: 0.2, range: 120, tick: 0.5, pass: 0.4, pow: 0.8, iq: 0.2 } },
    { id: 'next', name: 'СОСЕДНИЙ ДВОР', short: 'СОСЕДИ', hi: 'Ваш каток будет наш.', win: 'Соседи ушли к себе. Каток наш.', lose: 'Соседний двор сегодня сильнее.', g: 'Наш двор сильнее!',
      bot: { v: 122, kv: 82, kd: 30, sd: 64, slop: 8, read: 0.04, steal: 0.42, guard: 0.7, reach: 10, err: 0.19, range: 130, tick: 0.4, pass: 0.5, pow: 0.86, iq: 0.25 } },
    { id: 'big', name: 'СТАРШИЕ РЕБЯТА', short: 'СТАРШИЕ', hi: 'Малышня, на пять минут. Потом лёд наш.', win: 'Старшие молча ушли. Такого двор не видел.', lose: 'Старшие забрали лёд. Вернём.', g: 'Учись, малышня.',
      bot: { v: 132, kv: 94, kd: 32, sd: 66, slop: 9, read: 0.06, steal: 0.6, guard: 0.72, reach: 10, err: 0.15, range: 145, tick: 0.3, pass: 0.55, pow: 0.94, iq: 0.4 } },
    { id: 'jan', name: 'ДВОРНИКИ С МЁТЛАМИ', short: 'ДВОРНИКИ', hi: 'Нам лёд чистить. Проиграете: берёте лопаты!', win: 'Дворники сняли шапки. Лёд ваш до утра.', lose: 'Дворники победили. Лопаты в руки.', g: 'Чисто сработано!',
      bot: { v: 142, kv: 104, kd: 34, sd: 68, slop: 8, read: 0.1, steal: 0.72, guard: 0.75, reach: 10.5, err: 0.12, range: 160, tick: 0.3, pass: 0.7, pow: 1, iq: 0.5 } }
  ];
  /* Ребята двора, одна компания на всё (решение владельца). Фигурки один в один из minigames/dvor-next.js (DVKIDS) и rekord-next.js (RKKIDS).
     trait: чем хорош на льду (к общим числам R3MATE) */
  var R3KIDS = {
    sht: { id: 'sht', big: 1, hat: 'none', hair: '#fee761', coat: '#2ce8f5', coat2: '#0099db', scarf: '#ffffff', pants: '#262b44', boots: '#181425', mit: '#e43b44', grin: 1, stick: 1, name: 'ШТАНГА', what: 'бьёт прямо и честно', trait: { err: 0.07, pow: 1 },
      g: 'Штанга! И в ворота.', c: 'Вот это бросок!' },
    val: { id: 'val', hat: 'ush', hatc: '#5a6988', hat2: '#8b9bb4', hair: '#733e39', coat: '#3e8948', coat2: '#265c42', scarf: '#feae34', pants: '#3a4466', boots: '#8b9bb4', mit: '#733e39', stick: 1, name: 'ВАЛЕНОК', what: 'стоит у валенок как шкаф', trait: { kv: 112, reach: 14, v: 128, keeper: 1 },
      g: 'Я никуда не спешил.', c: 'Наш человек!' },
    push: { id: 'push', hat: 'ush', hatc: '#3a4466', hat2: '#5a6988', hair: '#3e2731', coat: '#f77622', coat2: '#be4a2f', scarf: '#fee761', pants: '#262b44', boots: '#181425', mit: '#181425', stick: 1, name: 'ПУШКА', what: 'бьёт издалека и сильно', trait: { range: 180, pow: 1.2, err: 0.13 },
      g: 'Ба-бах!', c: 'Ба-бах! Вот так!' },
    rik: { id: 'rik', hat: 'pom', hatc: '#262b44', hat2: '#5a6988', hair: '#181425', coat: '#b55088', coat2: '#68386c', scarf: '#2ce8f5', pants: '#3a4466', boots: '#733e39', mit: '#2ce8f5', stick: 1, name: 'РИКОШЕТ', what: 'хитро пасует', trait: { pass: 0.95, tick: 0.2 },
      g: 'От сугроба и в угол.', c: 'В самый угол!' },
    yula: { id: 'yula', small: 1, hat: 'pom', hatc: '#ffffff', hat2: '#c0cbdc', hair: '#feae34', coat: '#0099db', coat2: '#124e89', scarf: '#fee761', pants: '#262b44', boots: '#ffffff', mit: '#fee761', braids: 1, skates: 1, stick: 1, name: 'ЮЛА', what: 'самая быстрая во дворе', trait: { v: 176, steal: 1.3 },
      g: 'Уже там!', c: 'Ещё! Ещё!' }
  };
  var R3IDS = ['sht', 'val', 'push', 'rik', 'yula'], R3PAIRS = [['sht', 'val'], ['push', 'yula'], ['rik', 'val'], ['sht', 'yula'], ['push', 'rik']];
  var R3MATE = { v: 144, kv: 96, kd: 30, sd: 64, slop: 8, read: 0, steal: 0.6, guard: 0, reach: 11, err: 0.17, range: 130, tick: 0.3, pass: 0.6, pow: 0.95, iq: 0.3 }, R3ME = { v: R3SPEED, reach: 12 };
  // временные фигурки соперников: тем же кодом, что ребята двора. У дворников жилет и метла
  var R3LOOK = {
    next: [{ hat: 'pom', hatc: '#e43b44', hat2: '#a22633', hair: '#3e2731', coat: '#e43b44', coat2: '#a22633', scarf: '#ffffff', pants: '#262b44', boots: '#181425', mit: '#ffffff', stick: 1 },
      { hat: 'ush', hatc: '#733e39', hat2: '#b86f50', hair: '#181425', coat: '#fee761', coat2: '#feae34', scarf: '#e43b44', pants: '#3a4466', boots: '#181425', mit: '#e43b44', stick: 1 },
      { hat: 'pom', hatc: '#63c74d', hat2: '#3e8948', hair: '#feae34', coat: '#ffffff', coat2: '#c0cbdc', scarf: '#63c74d', pants: '#262b44', boots: '#733e39', mit: '#63c74d', stick: 1, grin: 1 }],
    big: [{ big: 1, tall: 1, hat: 'ush', hatc: '#181425', hat2: '#3a4466', hair: '#181425', coat: '#3a4466', coat2: '#262b44', scarf: '#e43b44', pants: '#181425', boots: '#181425', mit: '#e43b44', stick: 1 },
      { big: 1, tall: 1, hat: 'none', hair: '#733e39', coat: '#68386c', coat2: '#3e2731', scarf: '#c0cbdc', pants: '#262b44', boots: '#181425', mit: '#c0cbdc', stick: 1, grin: 1 },
      { big: 1, tall: 1, hat: 'pom', hatc: '#124e89', hat2: '#0099db', hair: '#3e2731', coat: '#124e89', coat2: '#0c2a52', scarf: '#fee761', pants: '#181425', boots: '#733e39', mit: '#fee761', stick: 1 }],
    jan: [{ big: 1, tall: 1, hat: 'ush', hatc: '#5a6988', hat2: '#8b9bb4', hair: '#8b9bb4', coat: '#f77622', coat2: '#be4a2f', scarf: '#3a4466', pants: '#3a4466', boots: '#8b9bb4', mit: '#733e39', broom: 1, vest: 1 },
      { big: 1, tall: 1, hat: 'ush', hatc: '#733e39', hat2: '#b86f50', hair: '#181425', coat: '#f77622', coat2: '#be4a2f', scarf: '#262b44', pants: '#262b44', boots: '#181425', mit: '#181425', broom: 1, vest: 1, grin: 1 },
      { big: 1, tall: 1, hat: 'pom', hatc: '#3a4466', hat2: '#5a6988', hair: '#c0cbdc', coat: '#f77622', coat2: '#be4a2f', scarf: '#fee761', pants: '#3a4466', boots: '#8b9bb4', mit: '#fee761', broom: 1, vest: 1 }]
  };
  // дворовые правила: коротко, чтобы понял ребёнок 8–14 лет
  var R3RULES = ['Трое на трое, до пяти голов.', 'Ворота: два валенка. Вратаря нет, ворота бережёт вся тройка.', 'Гол считается только с чужой половины. Через весь каток не считается.',
    'От сугроба шайба отскакивает. Игра не стоит.', 'Пропустил: начинаешь с шайбой.', 'Фонарь мигнул: победил тот, кто впереди. Ничья: валенки шире, играем до гола.', 'Победил: остаёшься на льду. Выходит команда сильнее.'];
  var R3SAD = ['Ничего. Выдохни.', 'Отыграемся.', 'Остуди голову.'];
  // расстановка от своих ворот: с шайбой (первый с шайбой) и без шайбы (первый сторож у валенок). У героя в защите место третье: сторожит партнёр
  var R3ATT = [[160, 100], [92, 130], [226, 44]], R3DEF = [[160, 30], [122, 86], [204, 124]];

  function r3Rng(s) { return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function r3Hyp(x, y) { return Math.sqrt(x * x + y * y); }
  function r3Cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  // ступень серии -> числа соперника. После дворников каждая новая смена чуть сильнее
  function r3Cfg(level) {
    var i = Math.min(level, R3TIER.length - 1), b = R3TIER[i].bot, c = {}, k, x = Math.min(5, level - i);
    for (k in b) c[k] = b[k];
    if (x > 0) { c.v += 5 * x; c.kv += 7 * x; c.steal += 0.1 * x; c.guard += 0.03 * x; c.read += 0.04 * x; c.iq += 0.08 * x; c.reach += 0.4 * x; c.err *= Math.pow(0.9, x); c.range += 4 * x; c.slop = Math.max(0, c.slop - x); }
    return c;
  }
  function r3TierOf(level) { return R3TIER[Math.min(level, R3TIER.length - 1)]; }
  function r3Shift(level) { return Math.max(1, level - R3TIER.length + 2); }
  function r3Rest(pair) { return R3IDS.filter(function (id) { return pair.indexOf(id) < 0; }); }
  function r3New(o) {
    o = o || {}; var lv = o.level || 0, tier = r3TierOf(lv), pair = o.pair || R3PAIRS[0], rest = r3Rest(pair), rc = r3Cfg(lv), i, k, q;
    q = { T: 0, left: o.lamp || R3LAMP, lamp: o.lamp || R3LAMP, level: lv, tier: tier.id, to: o.to || R3TO, sc: [0, 0], ph: 'ready', phT: 1.2, gold: false, gh: R3GH, win: null, how: '',
      heat: 0, breath: 0, wasFull: false, over: 0, breathing: false, PR: null, ix: 0, iy: 0, aimX: null, aim: { x: 160, a: 0, armed: false }, call: 0, pend: null,
      s: [], puck: { own: 0, x: 160, y: 330, vx: 0, vy: 0, shot: false, pass: -1, by: 0, who: 0, fromY: 330, top: false, gone: false }, roleT: 0, scorer: -1, scT: -1,
      msg: null, bub: [], parts: [], shake: 0, pair: pair, rest: rest, tipT: o.tip ? 7 : 0,
      st: { shots: 0, goals: 0, mate: 0, passes: 0, steals: 0, lost: 0, hot: 0, top: 0, blocks: 0, noGoal: 0, posts: 0, rivShots: 0 }, rnd: o.rnd || Math.random, ev: o.ev || null, sim: o.sim ? 1 : 0 };
    for (i = 0; i < 6; i++) {
      var s = { i: i, t: i < 3 ? 0 : 1, man: i === 0, x: 0, y: 0, vx: 0, vy: 0, tvx: 0, tvy: 0, fx: 0, fy: i < 3 ? -1 : 1, role: '', think: 0, prot: 0, stun: 0, noPick: 0, carry: 0, side: i % 2 ? 1 : -1, st: i * 1.3, up: 0, id: '', look: null, cfg: null };
      if (i === 0) { s.id = 'hero'; s.cfg = R3ME; }
      else if (i < 3) { var kid = R3KIDS[pair[i - 1]]; s.id = kid.id; s.look = kid; s.cfg = {}; for (k in R3MATE) s.cfg[k] = R3MATE[k]; for (k in kid.trait) s.cfg[k] = kid.trait[k]; }
      else { s.cfg = rc; if (tier.id === 'own') { s.id = rest[i - 3]; s.look = R3KIDS[s.id]; } else { s.id = tier.id + (i - 3); s.look = R3LOOK[tier.id][i - 3]; } }
      q.s.push(s);
    }
    r3Place(q, 0); return q;
  }
  // расстановка: шайба у команды team (в начале у героя, потом у того, кто пропустил)
  function r3Place(q, team) {
    var p = q.puck, i, s;
    for (i = 0; i < 6; i++) { s = q.s[i]; var mine = s.t === team, j = i % 3, a = mine ? R3ATT : R3DEF, kp = q.s[1].cfg.keeper ? 1 : 0;
      if (s.t === 0) j = mine ? (i === 0 ? 0 : i === 1 ? 1 + kp : 2 - kp) : (i === 0 ? 2 : i === 1 ? 1 - kp : kp);
      s.x = a[j][0]; s.y = s.t ? R3YT + a[j][1] : R3YB - a[j][1]; s.vx = s.vy = s.tvx = s.tvy = 0; s.fx = 0; s.fy = s.t ? 1 : -1; s.prot = 1.6; s.stun = 0; s.slop = 0; s.slopT = 0; s.noPick = 0; s.carry = 0; s.think = 0.3 + 0.1 * i; s.role = ''; s.up = 0; }
    p.own = team ? 3 : 0; p.vx = p.vy = 0; p.shot = false; p.pass = -1; p.by = team; p.who = p.own; p.gone = false; p.top = false; s = q.s[p.own]; p.x = s.x; p.y = s.y + s.fy * 6; p.fromY = s.y;
    q.breath = 0; q.wasFull = false; q.over = 0; q.breathing = false; q.aimX = null; q.call = 0; q.pend = null; q.roleT = 0; q.scorer = -1;
  }
  function r3Ev(q, k, x) { if (q.ev) q.ev(k, x); }
  function r3Say(q, t, c, sec, sub) { q.msg = { a: t, b: sub || '', c: c || '#fee761', t: sec || 1.6 }; }
  function r3Bub(q, who, t) { if (q.sim) return; q.bub = q.bub.filter(function (b) { return b.who !== who; }); q.bub.push({ who: who, x: t, t: 2.2 }); }
  function r3HeatUp(q, v) { q.heat = Math.min(1, q.heat + v); q.shake = 0.25; }
  function r3Spread(q) { var b = Math.min(1, q.breath), e = (1 - (1 - b) * (1 - b)) * (q.s[0].y < R3MID ? 1 : 0.5); return Math.max(0.008, (0.035 + q.heat * 0.5) * (1 - 0.85 * e * (1 - 0.6 * q.heat))); }
  function r3Top(q) { return q.wasFull && q.over <= R3BT && q.s[0].y < R3MID; }
  // прицел: как aim() в игре. Палец не ведёшь: бросок в центр ворот. Ведёшь вбок: метка едет по воротам
  function r3Aim(q) {
    var h = q.s[0], P = q.PR, tx = 160, armed = false;
    if (P) { var ax = P.x - P.ox; if (Math.abs(ax) >= 4 || q.T - P.t0 > 0.2) { var ax2 = Math.abs(ax) < 4 ? 0 : ax - (ax > 0 ? 4 : -4); tx = r3Cl(160 + ax2 * R3AIMK, 160 - q.gh - 14, 160 + q.gh + 14); q.aimX = q.aimX == null ? tx : q.aimX + (tx - q.aimX) * 0.4; tx = q.aimX; armed = true; } else q.aimX = null; } else q.aimX = null;
    q.aim = { x: tx, a: Math.atan2(tx - h.x, Math.max(8, h.y - 8 - R3YT)), armed: armed }; return q.aim;
  }
  /* пальцы. Левый: r3Stick(ix, iy) от -1 до 1. Правый: r3Down, r3Move, r3Up */
  function r3Stick(q, ix, iy) { q.ix = ix; q.iy = iy; }
  function r3Down(q, x, y) { q.PR = { ox: x, oy: y, x: x, y: y, mv: 0, sp: 0, t0: q.T }; }
  function r3Move(q, x, y) { var P = q.PR; if (!P) return; P.mv += r3Hyp(x - P.x, y - P.y); P.x = x; P.y = y; }
  function r3Up(q, cancel) {
    var P = q.PR; if (!P) return ''; var quick = q.T - P.t0 < R3QUICK, r = '';
    if (!cancel && q.ph === 'play') { r3Aim(q); r = quick ? r3Tap(q) : r3Shoot(q); }
    q.PR = null; q.aimX = null; return r;
  }
  // быстрый тап: с шайбой пас партнёру, без шайбы «дай пас!»
  function r3Tap(q) {
    var p = q.puck; if (p.own === 0) return r3HeroPass(q) ? 'pass' : '';
    if (p.own > 0 && p.own < 3) { q.call = 1; return 'call'; } return '';
  }
  function r3Release(q, k, dx, dy, v, o) {
    var p = q.puck, s = q.s[k]; p.own = -1; p.x = r3Cl(s.x + dx * 9, R3XL + 3, R3XR - 3); p.y = r3Cl(s.y + dy * 9, R3YT + 2, R3YB - 2); p.vx = dx * v; p.vy = dy * v; p.shot = !!o.shot; p.pass = o.pass == null ? -1 : o.pass; p.by = s.t; p.who = k; p.fromY = s.y; p.top = !!o.top;
    s.noPick = 0.35; s.carry = 0; s.fx = dx; s.fy = dy;
  }
  function r3Shoot(q) {
    var h = q.s[0], p = q.puck; if (p.own !== 0 || q.ph !== 'play') return '';
    var A = q.aim, b = Math.min(1, q.breath), top = r3Top(q), sp = top ? 0 : r3Spread(q), ang = A.a + (q.rnd() * 2 - 1) * sp;
    q.pend = { breath: b >= 0.5, top: top, hot: q.heat >= R3HOT, far: h.y >= R3MID };
    r3Release(q, 0, Math.sin(ang), -Math.cos(ang), R3FLY * (top ? 1.25 : 1), { shot: 1, top: top });
    q.st.shots++; if (top) q.st.top++; if (q.heat >= R3HOT) q.st.hot++; q.breath = 0; q.over = 0; q.wasFull = false; q.breathing = false; r3Ev(q, 'shot'); return 'shot';
  }
  // расстояние от точки до отрезка
  function r3Seg(px, py, ax, ay, bx, by) { var dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? r3Cl(((px - ax) * dx + (py - ay) * dy) / l, 0, 1) : 0; return r3Hyp(px - ax - dx * t, py - ay - dy * t); }
  function r3Open(q, s, tx, ty, add) { for (var i = 0; i < 6; i++) { var o = q.s[i]; if (o.t === s.t || o.stun > 0) continue; if (r3Seg(o.x, o.y, s.x, s.y, tx, ty) < o.cfg.reach + (add || 3)) return false; } return true; }
  function r3Near(q, s) { var b = null, bd = 1e9; for (var i = 0; i < 6; i++) { var o = q.s[i]; if (o.t === s.t) continue; var d = r3Hyp(o.x - s.x, o.y - s.y); if (d < bd) { bd = d; b = o; } } return { s: b, d: bd }; }
  function r3PassGo(q, s, m) {
    var lx = m.x + m.vx * 0.22 - s.x, ly = m.y + m.vy * 0.22 - s.y, d = r3Hyp(lx, ly) || 1;
    r3Release(q, s.i, lx / d, ly / d, R3PASSV, { pass: m.i }); r3Ev(q, 'pass');
  }
  function r3HeroPass(q) {
    var h = q.s[0], ix = q.ix, iy = q.iy, im = r3Hyp(ix, iy), best = null, bs = -1e9, i;
    for (i = 1; i < 3; i++) { var m = q.s[i], dx = m.x - h.x, dy = m.y - h.y, d = r3Hyp(dx, dy) || 1, sc = (h.y - m.y) * 0.4 - d * 0.1 + (r3Open(q, h, m.x, m.y) ? 40 : 0); if (im > 0.3) sc += (dx * ix + dy * iy) / d / im * 70; if (sc > bs) { bs = sc; best = m; } }
    if (!best) return false; r3PassGo(q, h, best); q.st.passes++; q.pend = null; return true;
  }
  // шайбу взял игрок k
  function r3Take(q, k, how) {
    var p = q.puck, s = q.s[k], was = p.by; r3ShotEnd(q, false);
    if (how === 'icept' && s.man) { q.st.steals++; r3Ev(q, 'steal'); }
    p.own = k; p.shot = false; p.pass = -1; p.vx = p.vy = 0; p.by = s.t; s.prot = how === 'block' ? 1.2 : 0.7; s.clear = how === 'block' ? 1 : 0; s.carry = 0; s.side = q.rnd() < 0.5 ? -1 : 1; s.think = Math.min(s.think, 0.25); q.roleT = 0;
    if (s.man) { q.breath = 0; q.wasFull = false; q.over = 0; } return was;
  }
  // бросок героя кончился: гол или мимо. Мимо без выдоха греет голову сильнее
  function r3ShotEnd(q, goal) { var e = q.pend; if (!e) return; q.pend = null; if (goal) { q.heat = Math.max(0, q.heat - (e.breath ? 0.12 : 0.04)); return; } r3HeatUp(q, e.breath ? 0.05 : 0.13); }
  function r3Goal(q, team) {
    var p = q.puck, i, sc = q.s[p.who], tier = r3TierOf(q.level), mine = team === 0;
    var top = !!(q.pend && q.pend.top); q.lastT = team; q.sc[team]++; p.gone = true; p.vx = p.vy = 0; p.shot = false; p.pass = -1; q.ph = 'goal'; q.phT = 3; q.scorer = sc && sc.t === team ? sc.i : -1; q.scT = q.T; q.PR = null; q.aimX = null; q.breath = 0; q.wasFull = false; q.breathing = false;
    for (i = 0; i < 6; i++) if (q.s[i].t === team) q.s[i].up = 2.2;
    if (mine) { var byMe = q.scorer === 0; r3ShotEnd(q, byMe); if (byMe) q.st.goals++; else q.st.mate++; r3Say(q, 'ГОЛ!', '#fee761', 2, byMe ? (top ? 'ИДЕАЛЬНЫЙ БРОСОК' : '') : sc && sc.look && q.scorer > 0 ? sc.look.name : '');
      if (q.scorer > 0) r3Bub(q, q.scorer, q.s[q.scorer].look.g); else { var m = q.s[1 + Math.floor(q.rnd() * 2)]; r3Bub(q, m.i, m.look.c); } r3Ev(q, 'goal'); }
    else { q.pend = null; r3HeatUp(q, 0.25); r3Say(q, 'ПРОПУСТИЛИ', '#e43b44', 2, 'ВЫДОХНИ: ГОЛОВА ОСТЫНЕТ'); var r = q.scorer >= 3 ? q.scorer : 3; r3Bub(q, r, q.s[r].look.g || tier.g || 'Гол!'); r3Bub(q, 1, R3SAD[Math.floor(q.rnd() * R3SAD.length)]); r3Ev(q, 'rival'); }
    for (i = 0; i < 14; i++) q.parts.push({ x: p.x, y: mine ? R3YT : R3YB, vx: -90 + q.rnd() * 180, vy: (mine ? 1 : -1) * (30 + q.rnd() * 120), l: 0.6, c: i % 2 ? '#ffffff' : mine ? '#fee761' : '#e43b44' });
    if (q.sc[team] >= q.to || q.gold) { q.win = mine; q.how = q.gold ? 'gold' : 'five'; }
  }
  function r3End(q, win, how) { q.win = win; q.how = how; q.ph = 'end'; q.phT = 2.4; q.PR = null; r3Say(q, win ? 'ПОБЕДА' : 'ПОРАЖЕНИЕ', win ? '#fee761' : '#e43b44', 3, how === 'lamp' ? 'ФОНАРЬ МИГНУЛ: ПО ДОМАМ' : ''); r3Ev(q, win ? 'win' : 'lose'); }
  // роли тех, кого ведёт игра. С шайбой: car ведёт, wing открывается, back страхует. Без шайбы: keep сторожит валенки, chase идёт в отбор, cover закрывает пас
  function r3Roles(q) {
    var p = q.puck, own = p.own, ot = own >= 0 ? q.s[own].t : -1, t;
    function dist(s, x, y) { return r3Hyp(s.x - x, s.y - y); }
    for (t = 0; t < 2; t++) {
      var a = q.s.filter(function (s) { return s.t === t && !s.man; }), gy = t ? R3YT : R3YB, ay = t ? R3YB : R3YT, hero = t === 0 ? q.s[0] : null, rest, k;
      a.forEach(function (s) { s.role = ''; });
      if (ot === t) {
        rest = a.filter(function (s) { if (s.i === own) { s.role = 'car'; return false; } return true; }).sort(function (u, v) { return dist(u, 160, ay) + (u.cfg.keeper ? 200 : 0) - dist(v, 160, ay) - (v.cfg.keeper ? 200 : 0); });
        if (rest.length === 2) { rest[0].role = 'wing'; rest[1].role = 'back'; } else if (rest.length === 1) rest[0].role = hero && own !== 0 ? 'back' : 'wing';
      } else if (ot >= 0) {
        var c = q.s[own]; rest = a.slice().sort(function (u, v) { return dist(u, 160, gy) - (u.cfg.keeper ? 90 : 0) - dist(v, 160, gy) + (v.cfg.keeper ? 90 : 0); });
        k = rest.shift(); k.role = q.gold ? 'chase' : 'keep'; rest.sort(function (u, v) { return dist(u, c.x, c.y) - dist(v, c.x, c.y); });
        if (rest[0]) rest[0].role = 'chase'; if (rest[1]) rest[1].role = q.gold ? 'chase' : 'cover';
      } else {
        rest = a.slice(); if (p.pass >= 0 && q.s[p.pass].t === t && !q.s[p.pass].man) { q.s[p.pass].role = 'recv'; rest = rest.filter(function (s) { return s.i !== p.pass; }); }
        var mineP = p.pass >= 0 && q.s[p.pass].t === t;
        rest.sort(function (u, v) { return dist(u, p.x, p.y) - dist(v, p.x, p.y); });
        if (rest.length && !mineP) { var g = rest[0], hd = hero ? dist(hero, p.x, p.y) : 1e9; if (!hero || dist(g, p.x, p.y) < hd - 20 || hd > 110 || (p.y - R3MID) * (t ? -1 : 1) > 60) { g.role = 'get'; rest.shift(); } }
        rest.sort(function (u, v) { return dist(u, 160, gy) - (u.cfg.keeper ? 90 : 0) - dist(v, 160, gy) + (v.cfg.keeper ? 90 : 0); });
        if (rest[0]) rest[0].role = mineP ? 'wing' : q.gold ? 'cover' : 'keep'; if (rest[1]) rest[1].role = mineP ? 'back' : 'cover';
      }
    }
  }
  // куда едет игрок, которого ведёт игра
  function r3Go(q, s) {
    var p = q.puck, c = s.cfg, dir = s.t ? 1 : -1, ag = s.t ? R3YB : R3YT, og = s.t ? R3YT : R3YB, tx = s.x, ty = s.y, v = c.v, car = p.own >= 0 ? q.s[p.own] : null, n, dx, dy, d;
    if (s.role === 'car') { tx = 160 + s.side * 34; ty = ag - dir * 80; n = r3Near(q, s); if (n.s && n.d < 48 && (n.s.y - s.y) * dir > -8) tx += (s.x >= n.s.x ? 1 : -1) * 62; v *= 0.9; }
    else if (s.role === 'wing') { tx = (car ? car.x : p.x) > 160 ? 98 : 222; ty = ag - dir * 72; }
    else if (s.role === 'back') { dx = p.x - 160; dy = p.y - og; d = r3Hyp(dx, dy) || 1; var bd = Math.min(96, Math.max(c.kd, d * 0.4)); tx = 160 + dx / d * bd; ty = og + dy / d * bd; }
    else if (s.role === 'keep') {
      dx = p.x - 160; dy = p.y - og; d = r3Hyp(dx, dy) || 1; tx = 160 + dx / d * c.kd + s.slop; ty = og + dy / d * c.kd; if (r3Hyp(tx - s.x, ty - s.y) < 26) v = c.kv;
      if (s.t === 1 && p.own === 0 && q.aim.armed) tx += c.read * (q.aim.x - 160) * 1.4;
      tx = r3Cl(tx, 160 - q.gh - 8, 160 + q.gh + 8);
      if (p.own < 0 && !p.shot && r3Hyp(p.x - s.x, p.y - s.y) < 46) { tx = p.x; ty = p.y; v = c.v; }
    }
    else if (s.role === 'chase' && car) { tx = car.x + car.vx * 0.15; ty = car.y + car.vy * 0.15; }
    else if (s.role === 'cover') { dx = p.x - 160; dy = p.y - og; d = r3Hyp(dx, dy) || 1; var cd = Math.min(c.sd || 66, d * 0.6); tx = 160 + dx / d * cd; ty = og + dy / d * cd; }
    else if (s.role === 'get' || s.role === 'recv') { tx = p.x + p.vx * 0.12; ty = p.y + p.vy * 0.12; }
    dx = tx - s.x; dy = ty - s.y; d = r3Hyp(dx, dy);
    if (d < 3) { s.tvx = 0; s.tvy = 0; } else { var k = d < 14 ? d / 14 : 1; s.tvx = dx / d * v * k; s.tvy = dy / d * v * k; }
  }
  // решение того, кто с шайбой: бросить, отдать или ехать дальше
  function r3Think(q, s) {
    var p = q.puck; if (p.own !== s.i) return; var c = s.cfg, dir = s.t ? 1 : -1, ag = s.t ? R3YB : R3YT, d = r3Hyp(160 - s.x, ag - s.y), inHalf = (s.y - R3MID) * dir > 10, n = r3Near(q, s), h = q.s[0], i;
    if (s.t === 0 && q.call > 0) { q.call = 0; r3PassGo(q, s, h); return; }
    // у своих ворот под давлением или после пойманного броска: пас вперёд, а если некому, выброс к сугробу
    var og = s.t ? R3YT : R3YB, dOwn = r3Hyp(s.x - 160, s.y - og);
    if (dOwn < 100 && (n.d < 44 || s.clear)) {
      s.clear = 0; var fw = null, fd = dOwn + 36; for (i = 0; i < 6; i++) { var w = q.s[i]; if (w.t !== s.t || w === s) continue; var wd = r3Hyp(w.x - 160, w.y - og) + (w.man ? 30 : 0); if (wd > fd && r3Open(q, s, w.x, w.y)) { fd = wd; fw = w; } }
      if (fw) { r3PassGo(q, s, fw); return; }
      var cx = s.x < 160 ? R3XL + 20 : R3XR - 20, cy = R3MID + dir * 40, cl = r3Hyp(cx - s.x, cy - s.y) || 1; r3Release(q, s.i, (cx - s.x) / cl, (cy - s.y) / cl, 430, {}); r3Ev(q, 'pass'); return;
    }
    function shoot() {
      var k = null, kd = 1e9; for (i = 0; i < 6; i++) { var o = q.s[i]; if (o.t === s.t) continue; var e = r3Hyp(o.x - 160, o.y - ag); if (e < kd) { kd = e; k = o; } }
      var ax = q.rnd() < (c.iq || 0) ? 160 + (k && k.x > 160 ? -1 : 1) * (q.gh - 8) * (0.4 + 0.6 * q.rnd()) : 160 + (q.rnd() * 2 - 1) * (q.gh - 6), a = Math.atan2(ax - s.x, Math.abs(ag - s.y)) + (q.rnd() * 2 - 1) * c.err;
      r3Release(q, s.i, Math.sin(a), dir * Math.cos(a), R3FLY * (c.pow || 0.9), { shot: 1 }); if (s.t) q.st.rivShots++; r3Ev(q, 'shot');
    }
    if (inHalf && (d < c.range || q.gold)) { var open = r3Open(q, s, 160, ag, 1); if (q.rnd() < (open ? 0.75 : 0.22) || s.carry > 3) return shoot(); }
    if (inHalf && s.carry > 4.5) return shoot();
    var want = (n.d < 36 && q.rnd() < c.pass) || s.carry > 6;
    if (s.t === 0 && s.carry > 1 && r3Hyp(160 - h.x, ag - h.y) < d - 24 && r3Open(q, s, h.x, h.y) && q.rnd() < 0.55) { r3PassGo(q, s, h); return; }
    if (want) { var best = null, bs = -1e9; for (i = 0; i < 6; i++) { var m = q.s[i]; if (m.t !== s.t || m === s || !r3Open(q, s, m.x, m.y)) continue; var sc = (m.y - s.y) * dir + (m.man ? 30 : 0) + q.rnd() * 20; if (sc > bs) { bs = sc; best = m; } } if (best) r3PassGo(q, s, best); }
  }
  // один шаг игры: вынесен отдельно, чтобы его могла гонять автопроверка
  function r3Step(q, dt) {
    var p = q.puck, i, j, s, o, d, h = q.s[0];
    q.T += dt; if (q.msg && (q.msg.t -= dt) <= 0) q.msg = null; if (q.shake > 0) q.shake -= dt; if (q.tipT > 0) q.tipT -= dt; if (q.call > 0) q.call -= dt;
    for (i = q.bub.length - 1; i >= 0; i--) if ((q.bub[i].t -= dt) <= 0) q.bub.splice(i, 1);
    for (i = q.parts.length - 1; i >= 0; i--) { var pa = q.parts[i]; pa.l -= dt; pa.x += pa.vx * dt; pa.y += pa.vy * dt; if (pa.l <= 0) q.parts.splice(i, 1); }
    if (q.ph === 'done') return;
    if (q.ph === 'ready') { if (q.sc[0] + q.sc[1]) q.left -= dt; if ((q.phT -= dt) <= 0) { q.ph = 'play'; if (q.PR) q.PR.t0 = q.T - 1; } r3Aim(q); return; }
    if (q.ph === 'end') { if ((q.phT -= dt) <= 0) q.ph = 'done'; return; }
    if (q.ph === 'goal') {
      q.phT -= dt; q.left -= dt; for (i = 0; i < 6; i++) { s = q.s[i]; s.vx *= Math.pow(0.05, dt); s.vy *= Math.pow(0.05, dt); s.x = r3Cl(s.x + s.vx * dt, R3XL + 6, R3XR - 6); s.y = r3Cl(s.y + s.vy * dt, R3YT + 6, R3YB - 2); if (s.up > 0) s.up -= dt; }
      if (q.phT <= 0) { if (q.win != null) r3End(q, q.win, q.how); else { r3Place(q, q.lastT === 0 ? 1 : 0); q.ph = 'ready'; q.phT = 1.3; } }
      return;
    }
    // фонарь: время идёт и в игре, и пока команды встают после гола
    q.left -= dt;
    if (q.left <= 0 && !q.gold) {
      if (q.sc[0] !== q.sc[1]) return r3End(q, q.sc[0] > q.sc[1], 'lamp');
      q.gold = true; q.gh = R3GHW; r3Say(q, 'НИЧЬЯ', '#fee761', 2.6, 'ВАЛЕНКИ ШИРЕ. ИГРАЕМ ДО ГОЛА'); r3Ev(q, 'lamp');
    }
    if (q.gold) q.gh = Math.min(120, q.gh + (q.left < -8 ? 6 : 2) * dt); // ничья затянулась: валенки едут всё шире
    if (q.left < -90) return r3End(q, false, 'lamp');
    // герой: левый палец
    var ix = q.ix, iy = q.iy, im = r3Hyp(ix, iy); if (im > 1) { ix /= im; iy /= im; } if (im < 0.18) { ix = 0; iy = 0; }
    var hk = h.stun > 0 ? 0.35 : 1; h.tvx = ix * R3SPEED * hk; h.tvy = iy * R3SPEED * hk;
    // остальные
    if ((q.roleT -= dt) <= 0) { q.roleT = 0.2; r3Roles(q); }
    for (i = 1; i < 6; i++) { s = q.s[i]; r3Go(q, s); if (s.stun > 0) { s.tvx *= 0.3; s.tvy *= 0.3; } if ((s.slopT -= dt) <= 0) { s.slopT = 0.7 + 0.6 * q.rnd(); s.slop = (q.rnd() * 2 - 1) * (s.cfg.slop || 0); } if ((s.think -= dt) <= 0) { s.think = s.cfg.tick * (0.7 + 0.6 * q.rnd()); if (p.own === s.i && s.prot <= 0.35) r3Think(q, s); } }
    for (i = 0; i < 6; i++) {
      s = q.s[i]; var kk = Math.min(1, dt * 9); s.vx += (s.tvx - s.vx) * kk; s.vy += (s.tvy - s.vy) * kk;
      s.x = r3Cl(s.x + s.vx * dt, R3XL + 6, R3XR - 6); s.y = r3Cl(s.y + s.vy * dt, R3YT + 6, R3YB - 2);
      var sp = r3Hyp(s.vx, s.vy); s.spd = sp; s.st += sp * dt * 0.09; if (sp > 25) { var fk = Math.min(1, dt * 10); s.fx += (s.vx / sp - s.fx) * fk; s.fy += (s.vy / sp - s.fy) * fk; }
      if (s.prot > 0) s.prot -= dt; if (s.stun > 0) s.stun -= dt; if (s.noPick > 0) s.noPick -= dt; if (s.up > 0) s.up -= dt; if (p.own === i) s.carry += dt;
    }
    for (i = 0; i < 6; i++) for (j = i + 1; j < 6; j++) { s = q.s[i]; o = q.s[j]; var ex = o.x - s.x, ey = o.y - s.y; d = r3Hyp(ex, ey); if (d < 15 && d > 0.01) { var push = (15 - d) / 2; ex /= d; ey /= d; s.x -= ex * push; s.y -= ey * push; o.x += ex * push; o.y += ey * push; } }
    // выдох: правый палец держится ровно. Голова остывает только так
    var P = q.PR;
    if (P) {
      P.sp = P.sp * 0.75 + (P.mv / dt) * 0.25; P.mv = 0;
      var steady = r3Cl(1 - (P.sp - 25) / 90, 0, 1), rate = steady * (0.85 + 0.45 * Math.min(1, h.spd / 170));
      if (P.sp > 140) { q.breath = Math.max(0, q.breath - 2 * dt); q.wasFull = false; q.over = 0; q.breathing = false; }
      else if (q.wasFull) { q.over += dt; q.breath = q.over <= R3BT ? 1 : Math.max(0.5, 1 - (q.over - R3BT) * 0.5); q.breathing = false; }
      else if (rate > 0.05) { q.breathing = true; q.breath += rate * dt / R3BREATH; q.heat = Math.max(0, q.heat - 0.08 * rate * dt); if (q.breath >= 1) { q.breath = 1; q.wasFull = true; q.over = 0; q.heat = Math.max(0, q.heat - 0.3); r3Ev(q, 'full'); } }
      else q.breathing = false;
    } else { q.breath = Math.max(0, q.breath - 3 * dt); q.wasFull = false; q.over = 0; q.breathing = false; }
    r3Aim(q);
    // шайба
    if (p.own >= 0) {
      var c = q.s[p.own]; p.x = r3Cl(c.x + c.fx * 8, R3XL + 3, R3XR - 3); p.y = r3Cl(c.y + c.fy * 6 - 1, R3YT + 2, R3YB - 2);
      if (c.prot <= 0) for (i = 0; i < 6; i++) {
        o = q.s[i]; if (o.t === c.t || o.stun > 0) continue; d = r3Hyp(o.x - c.x, o.y - c.y); if (d > o.cfg.reach + 7) continue;
        var rate2 = o.man ? 5 * (1 - (c.cfg.guard || 0)) : o.cfg.steal * (c.man ? 1 + q.heat * 0.8 : 1.15);
        if (q.rnd() < rate2 * dt) { p.own = -1; r3Take(q, i, 'steal'); c.stun = 0.45; if (c.man) { q.st.lost++; r3HeatUp(q, 0.1); r3Ev(q, 'lost'); r3Say(q, 'ОТОБРАЛИ', '#e43b44', 1.1); } if (o.man) { q.st.steals++; r3Ev(q, 'steal'); } break; }
      }
      return;
    }
    for (var k = 0; k < 4; k++) {
      var hh = dt / 4, gy; p.x += p.vx * hh; p.y += p.vy * hh;
      if (p.x < R3XL + 3) { p.x = R3XL + 3; p.vx = Math.abs(p.vx) * 0.6; } if (p.x > R3XR - 3) { p.x = R3XR - 3; p.vx = -Math.abs(p.vx) * 0.6; }
      if (p.y < R3YT || p.y > R3YB) {
        var topG = p.y < R3YT, team = topG ? 0 : 1, gx = Math.abs(p.x - 160), okFrom = topG ? p.fromY < R3MID : p.fromY > R3MID;
        if (gx < q.gh - 2 && okFrom) return r3Goal(q, team);
        gy = topG ? R3YT : R3YB; p.y = gy; p.vy = (topG ? 1 : -1) * Math.abs(p.vy) * 0.55;
        if (gx < q.gh - 2) { q.st.noGoal++; p.vy = (topG ? 1 : -1) * Math.max(60, Math.abs(p.vy)); p.vx *= 0.5; r3Say(q, 'НЕ СЧИТАЕТСЯ', '#feae34', 1.8, 'ГОЛ ТОЛЬКО С ЧУЖОЙ ПОЛОВИНЫ'); r3Ev(q, 'post'); }
        else if (gx < q.gh + 4) { q.st.posts++; p.vx += (p.x < 160 ? -1 : 1) * 60 * (gx < q.gh ? -1 : 1); r3Say(q, 'ВАЛЕНОК!', '#feae34', 1.1); r3Ev(q, 'post'); }
        if (p.shot) { p.shot = false; if (p.who === 0) r3ShotEnd(q, false); }
      }
      var v = r3Hyp(p.vx, p.vy);
      for (i = 0; i < 6; i++) {
        s = q.s[i]; if (s.stun > 0 || s.noPick > 0) continue; d = r3Hyp(p.x - s.x, p.y - s.y + 2);
        if (p.shot && v > 250) { if (s.t === p.by || d >= s.cfg.reach * (p.top ? 0.5 : 1) * (s.role === 'keep' || s.man ? 1 : 0.7)) continue; if (s.man) q.st.blocks++; r3Ev(q, 'block'); if (q.rnd() < (s.role === 'keep' ? 0.6 : 0.35)) { r3Take(q, i, 'block'); return; } p.vx = (p.vx > 0 ? -1 : 1) * (q.rnd() < 0.75 ? 1 : -1) * (170 + q.rnd() * 150); p.vy = -p.vy * 0.2; p.shot = false; s.noPick = 0.3; if (p.who === 0) r3ShotEnd(q, false); break; }
        if (p.pass >= 0 && v > 150) { if (i === p.pass) { if (d < 15) { r3Take(q, i, 'recv'); return; } } else if (s.t !== p.by && d < s.cfg.reach - 1) { r3Take(q, i, 'icept'); return; } continue; }
        if (d < 12) { r3Take(q, i, s.t !== p.by ? 'icept' : 'get'); return; }
      }
    }
    var f = Math.pow(p.shot ? 0.72 : 0.4, dt); p.vx *= f; p.vy *= f; if (p.shot && r3Hyp(p.vx, p.vy) < 250) { p.shot = false; if (p.who === 0) r3ShotEnd(q, false); }
  }
  /* Боты для автопроверки. Играют теми же «пальцами», что и человек (r3Stick, r3Down, r3Up).
     ace: едет к воротам, всегда выдыхает до конца, целит точно в угол от сторожа, зовёт пас, идёт в отбор. Так не играет никто, это верхняя планка.
     good: то же, но как хороший игрок: прицел гуляет на несколько точек, каждый четвёртый бросок без полного выдоха.  mid: едет и бросает без выдоха и без прицела, в отбор идёт лениво.
     rush: бросает сразу, откуда угодно.  idle: стоит.
     У ботов есть задержка, как у живых пальцев: шайба сменила хозяина, и бот соображает 0.35 с (ace), 0.45 с (good) или 0.6 с (mid, rush) */
  function r3Bot(q, style, b) { r3BotGo(q, style, b); b.lx = q.ix; b.ly = q.iy; }
  function r3BotGo(q, style, b) {
    var h = q.s[0], p = q.puck, P = q.PR, i, o; q.ix = q.iy = 0;
    if (q.ph !== 'play') { if (P) r3Up(q, true); b.t = 0; return; }
    if (style === 'idle') return;
    var key = p.own === 0 ? 4 : p.own < 0 ? 3 : p.own < 3 ? 2 : 1, ace = style === 'ace', lag = ace ? 0.35 : style === 'good' ? 0.45 : 0.6; if (ace) style = 'good'; if (b.key !== key) { b.key = key; b.keyT = q.T; }
    if (q.T - b.keyT < lag) { q.ix = b.lx || 0; q.iy = b.ly || 0; return; }
    function go(x, y, k) { var dx = x - h.x, dy = y - h.y, d = r3Hyp(dx, dy); if (d > 4) { q.ix = dx / d * (k || 1); q.iy = dy / d * (k || 1); } }
    var n = r3Near(q, h), kp = null, kd = 1e9; for (i = 3; i < 6; i++) { o = q.s[i]; var e = r3Hyp(o.x - 160, o.y - R3YT); if (e < kd) { kd = e; kp = o; } }
    if (p.own === 0) {
      if (style === 'rush') { go(160, R3YT + 70); if (!P) { r3Down(q, 240, 400); b.t = q.T; } else if (q.T - b.t > 0.26) r3Up(q); return; }
      if (!b.side) b.side = kp.x > 160 ? -1 : 1;
      var sx = 160 + b.side * 44, sy = R3YT + 92; if (n.d < 46 && n.s.y < h.y + 8) sx += (h.x >= n.s.x ? 1 : -1) * 64;
      go(sx, sy, style === 'mid' ? 0.85 : 1);
      var inR = h.y < R3MID - 34 && r3Hyp(160 - h.x, R3YT - h.y) < 150;
      if (style === 'good') {
        if (inR && !P) { r3Down(q, 240, 400); b.t = q.T; b.jit = ace ? 0 : (q.rnd() * 2 - 1) * 8; b.part = !ace && q.rnd() < 0.25; }
        if (P) { var tx = 160 + (kp.x > 160 ? -1 : 1) * (q.gh - 9) + b.jit, off = (tx - 160) / R3AIMK; P.x = P.ox + off + (off > 0 ? 4 : -4);
          if (q.wasFull || (b.part && q.breath > 0.6) || (n.d < 20 && q.T - b.t > 0.35)) { r3Up(q); b.side = 0; } }
        else if (!inR && n.d < 24 && h.y > R3MID - 20 && q.T - (b.pt || -9) > 1.5) { b.pt = q.T; r3Down(q, 240, 400); r3Up(q); }
      } else { if (inR && !P) { r3Down(q, 240, 400); b.t = q.T; } if (P && q.T - b.t > 0.3) { r3Up(q); b.side = 0; } }
      return;
    }
    b.side = 0;
    if (style === 'rush') { if (P) r3Up(q, true); if (p.own < 0) go(p.x, p.y); else if (p.own >= 3) go(q.s[p.own].x, q.s[p.own].y); return; }
    var k = style === 'mid' ? 0.75 : 1;
    if (style === 'good') { if (!P && q.heat > 0.3 && p.own >= 3) { r3Down(q, 240, 400); b.t = q.T; } else if (P && (q.wasFull || q.heat < 0.05)) r3Up(q, true); } else if (P) r3Up(q, true);
    if (p.own < 0) { if (p.pass < 0 || p.pass === 0 || q.s[p.pass].t === 1) go(p.x + p.vx * 0.1, p.y + p.vy * 0.1, k); else go(q.s[p.pass].x > 160 ? 110 : 210, R3YT + 96, k); }
    else if (p.own < 3) { var m = q.s[p.own]; go(m.x > 160 ? 112 : 208, R3YT + 92, k); if (style === 'good' && !P && h.y < R3MID && q.T - (b.ct || -9) > 1.2) { b.ct = q.T; r3Down(q, 240, 400); r3Up(q); } }
    else { var c = q.s[p.own]; go(c.x + c.vx * 0.18, c.y + c.vy * 0.18, k); }
  }
  // один матч без рисования
  function r3Match(style, level, o) {
    o = o || {}; var q = r3New({ sim: 1, level: level, pair: o.pair || R3PAIRS[(o.n || 0) % R3PAIRS.length], rnd: o.rnd, lamp: o.lamp, to: o.to }), b = {}, n = 0, dt = 1 / 60;
    while (q.ph !== 'done' && n++ < 60 * 400) { r3Bot(q, style, b); r3Step(q, dt); }
    return { win: q.win === true, hung: q.ph !== 'done', sec: q.T, sc: q.sc.slice(), how: q.how, st: q.st, heat: q.heat };
  }
  // n матчей на одной ступени
  function r3Sim(n, style, level, o) {
    var r = { n: n, wins: 0, hung: 0, sec: 0, minSec: 1e9, maxSec: 0, gf: 0, ga: 0, five: 0, lamp: 0, gold: 0, in90: 0, shots: 0, goals: 0, mate: 0, passes: 0, steals: 0, lost: 0, hot: 0, top: 0, noGoal: 0, posts: 0, blocks: 0, secs: [] }, i, m;
    for (i = 0; i < n; i++) {
      m = r3Match(style, level, { n: i, rnd: o && o.rnd }); if (m.hung) r.hung++; if (m.win) r.wins++; r.sec += m.sec; r.secs.push(Math.round(m.sec)); r.minSec = Math.min(r.minSec, m.sec); r.maxSec = Math.max(r.maxSec, m.sec); r.gf += m.sc[0]; r.ga += m.sc[1]; r[m.how]++;
      if (m.sec >= 90 && m.sec <= 180) r.in90++; r.shots += m.st.shots; r.goals += m.st.goals; r.mate += m.st.mate; r.passes += m.st.passes; r.steals += m.st.steals; r.lost += m.st.lost; r.hot += m.st.hot; r.top += m.st.top; r.noGoal += m.st.noGoal; r.posts += m.st.posts; r.blocks += m.st.blocks;
    }
    return r;
  }
  // n серий: играем, пока не проиграем
  function r3Series(n, style, cap, rnd) {
    var r = { n: n, sum: 0, max: 0, hist: [] }, i, lv; for (i = 0; i < n; i++) { lv = 0; while (lv < (cap || 12) && r3Match(style, lv, { n: lv + i, rnd: rnd }).win) lv++; r.sum += lv; r.max = Math.max(r.max, lv); r.hist[lv] = (r.hist[lv] || 0) + 1; }
    return r;
  }

  /* ---------- рисование ---------- */
  function r3Pen(c) {
    function B(col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
    function D(col, cx, cy, rx, ry) { c.fillStyle = col; for (var dy = -ry; dy <= ry; dy++) { var w = Math.round(rx * Math.sqrt(1 - (dy * dy) / ((ry + 0.5) * (ry + 0.5)))); if (w > 0) c.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1); } }
    return { B: B, D: D };
  }
  /* Фигурка двора: код из minigames/dvor-next.js (dvKid). Добавлено для катка: шаг на коньках (k.step), поднятые руки (k.up), метла и жилет дворника, тень убрана (её рисует каток) */
  function r3Kid(p, k, t, say) {
    var B = p.B, s = k.big ? 1 : 0, sm = k.small ? 1 : 0, bw = 12 + s * 2 - sm * 2, x0 = Math.round(k.x - bw / 2), y = k.y, stp = k.step ? 1 : 0;
    var legs = 5 + s - sm * 2, coatH = 12 + s * 2 - sm * 2, hw = 10 + s - sm, hh = 9 + s - sm, bob = k.step != null ? stp : Math.sin(t * 2.1 + k.ph) > 0.55 ? 1 : 0, blink = ((t + k.ph * 3) % 3.4) < 0.13;
    var coatTop = y - 4 - legs - coatH, headTop = coatTop - hh + 1 - bob, hx = Math.round(k.x - hw / 2), ey = headTop + 4 + s;
    if (k.broom) { B('#b86f50', x0 - 5, coatTop - 2, 1, y - coatTop); B('#feae34', x0 - 8, y - 4, 7, 2); B('#f77622', x0 - 9, y - 2, 9, 3); }
    else if (k.stick) { B('#b86f50', x0 - 4, coatTop + 5, 1, y - coatTop - 6); B('#262b44', x0 - 9, y - 2, 6, 2); }
    B(k.boots, x0 + 1, y - 4 - stp, 4 + s, 4); B(k.boots, x0 + bw - 5 - s, y - 4 - (k.step === 0 ? 1 : 0), 4 + s, 4);
    if (k.skates) { B('#8b9bb4', x0, y - stp, 6, 1); B('#8b9bb4', x0 + bw - 6, y - (k.step === 0 ? 1 : 0), 6, 1); }
    B(k.pants, x0 + 2, y - 4 - legs, 3 + s, legs); B(k.pants, x0 + bw - 5 - s, y - 4 - legs, 3 + s, legs);
    if (k.up) { var wl = Math.floor(t * 6) % 2; B(k.coat2, x0 - 2 - wl, coatTop - 5, 3, 8); B(k.mit, x0 - 2 - wl, coatTop - 8, 3, 3); }
    else { B(k.coat2, x0 - 2, coatTop + 1, 3, coatH - 4); B(k.mit, x0 - 2, coatTop + coatH - 3, 3, 3); }
    if (say || k.up) { var wv = Math.floor(t * 6) % 2; B(k.coat2, x0 + bw - 1 + wv, coatTop - 5, 3, 8); B(k.mit, x0 + bw - 1 + wv, coatTop - 8, 3, 3); }
    else { B(k.coat2, x0 + bw - 1, coatTop + 1, 3, coatH - 4); B(k.mit, x0 + bw - 1, coatTop + coatH - 3, 3, 3); }
    B(k.coat, x0, coatTop, bw, coatH); B(k.coat2, x0, coatTop + coatH - 2, bw, 2); B(k.coat2, Math.round(k.x), coatTop + 2, 1, coatH - 4);
    if (k.vest) { B('#fee761', x0, coatTop + 4, bw, 2); B('#c0cbdc', x0, coatTop + 8, bw, 1); }
    B(k.scarf, x0 + 1, coatTop - 1, bw - 2, 3); B(k.scarf, x0 + 2, coatTop + 2, 3, 4);
    if (k.braids) { B(k.hair, hx - 2, headTop + 4, 2, 9); B(k.hair, hx + hw, headTop + 4, 2, 9); B('#fee761', hx - 2, headTop + 11, 2, 1); B('#fee761', hx + hw, headTop + 11, 2, 1); }
    B('#e8b796', hx, headTop, hw, hh); B('#e4a672', hx, headTop + hh - 1, hw, 1);
    B('#181425', hx + 2, ey, 2, blink ? 1 : 2); B('#181425', hx + hw - 4, ey, 2, blink ? 1 : 2);
    B('#f6757a', hx + 1, ey + 2, 1, 1); B('#f6757a', hx + hw - 2, ey + 2, 1, 1);
    if (say) B('#a22633', Math.round(k.x) - 1, ey + 3, 3, 1 + Math.floor(t * 7) % 2);
    else if (k.grin) { B('#ffffff', Math.round(k.x) - 3, ey + 3, 6, 2); B('#a22633', Math.round(k.x) - 3, ey + 5, 6, 1); }
    else B('#733e39', Math.round(k.x) - 2, ey + 3, 4, 1);
    if (k.hat === 'none') { B(k.hair, hx - 1, headTop - 3, hw + 2, 5); B(k.hair, hx - 1, headTop + 2, 2, 3); B(k.hair, hx + hw - 1, headTop + 2, 2, 3); B(k.hair, hx + 1, headTop - 5, 3, 2); B(k.hair, hx + 5, headTop - 6, 3, 3); B(k.hair, hx + 9, headTop - 4, 2, 1); B('#feae34', hx - 1, headTop + 1, hw + 2, 1); }
    else if (k.hat === 'ush') { B(k.hatc, hx - 1, headTop - 3, hw + 2, 5); B(k.hat2, hx + 1, headTop - 1, hw - 2, 2); B(k.hatc, hx - 2, headTop + 1, 2, 7); B(k.hatc, hx + hw, headTop + 1, 2, 7); B(k.hair, hx, headTop + 2, hw, 1); }
    else { B(k.hair, hx, headTop + 2, hw, 1); B(k.hatc, hx - 1, headTop - 3, hw + 2, 4); B(k.hat2, hx - 1, headTop + 1, hw + 2, 2); B(k.hat2, Math.round(k.x) - 2, headTop - 6, 4, 3); B(k.hatc, Math.round(k.x) - 1, headTop - 6, 2, 1); }
  }
  var R3YH = [[58, 74, 30, '#1d2140', '#2a3058'], [138, 86, 36, '#241c33', '#3a2c4d'], [230, 88, 28, '#1a2a3c', '#27405a']];
  // ночной двор: дома, гаражи, сугробы, лёд. Рисуется один раз
  function r3Back() {
    var c = document.createElement('canvas'), x, p, B, i, r, k; c.width = R3W * 2; c.height = R3H * 2; x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); p = r3Pen(x); B = p.B;
    B('#080b22', 0, 0, R3W, 46); for (i = 0; i < 16; i++) B(i % 4 ? '#8b9bb4' : '#ffffff', (i * 67 + 23) % R3W, 2 + (i * 37) % 22, 1, 1);
    R3YH.forEach(function (h, hi) { var hx = h[0], hy = 42 - h[2], cols = Math.floor((h[1] - 8) / 12), rows = Math.floor((h[2] - 4) / 11);
      B('#0c0e1e', hx - 1, hy - 1, h[1] + 2, h[2] + 1); B(h[3], hx, hy, h[1], h[2]); B(h[4], hx, hy, 3, h[2]); B('#dfe9f5', hx - 2, hy - 3, h[1] + 4, 3); B('#ffffff', hx + 6, hy - 5, 20, 2);
      for (r = 0; r < rows; r++) for (k = 0; k < cols; k++) { var wx = hx + 7 + k * 12, wy = hy + 5 + r * 11, w = (hi * 31 + r * 17 + k * 7 + r * k * 3) % 9;
        if (w < 4) { B(w === 1 ? '#feae34' : w === 3 ? '#f6ca9f' : '#fee761', wx, wy, 6, 6); B('#b86f50', wx, wy + 3, 6, 1); } else B('#0e1228', wx, wy, 6, 6); B('#0c0e1e', wx + 3, wy, 1, 6); } });
    for (i = 0; i < 6; i++) { var gx = -2 + i * 54, gy = 42 + (i % 2) * 2, dk = i % 3;
      B('#12152a', gx, gy, 52, 34); B(dk === 0 ? '#3f2832' : dk === 1 ? '#253a5e' : '#3e3546', gx + 2, gy + 6, 48, 28); B('#181425', gx + 7, gy + 12, 38, 22); B(dk === 0 ? '#5d3a47' : dk === 1 ? '#3a5a80' : '#5a4f66', gx + 8, gy + 13, 36, 21);
      B('#181425', gx + 25, gy + 13, 1, 21); B('#181425', gx + 8, gy + 24, 36, 1); B('#c0cbdc', gx + 39, gy + 23, 2, 3);
      B('#dfe9f5', gx - 1, gy, 54, 5); B('#ffffff', gx + 3, gy - 2, 20, 3); B('#ffffff', gx + 29, gy - 1, 16, 2); B('#c0cbdc', gx + 40, gy + 5, 2, 4); }
    // сугроб за воротами, лёд, сугроб внизу
    B('#c0cbdc', 0, 76, R3W, 28); B('#ffffff', 0, 74, R3W, 22); B('#dfe9f5', 24, 72, 44, 3); B('#dfe9f5', 230, 72, 52, 3); B('#dfe9f5', 0, 94, R3W, 6); B('#c0cbdc', 0, 100, R3W, 4);
    B('#4b5270', R3XL - 2, R3YT, R3XR - R3XL + 4, R3YB - R3YT); B('#8b9bb4', R3XL - 2, R3YT, R3XR - R3XL + 4, 1);
    for (i = 0; i < 46; i++) B(i % 3 ? '#555c7b' : '#5f6788', (i * 67) % 250 + 26, (i * 131) % 330 + 112, 8 + (i * 7) % 20, 1);
    // середина катка прочерчена коньком
    for (i = 0; i < 24; i++) B('#6b4a5e', R3XL + 2 + i * 12, R3MID, 8, 1);
    x.strokeStyle = 'rgba(107,74,94,.6)'; x.lineWidth = 1; x.beginPath(); x.arc(160, R3MID, 34, 0, 6.3); x.stroke(); B('#6b4a5e', 158, R3MID - 2, 4, 4);
    x.strokeStyle = 'rgba(139,155,180,.35)'; x.beginPath(); x.arc(160, R3YT, 62, 0, Math.PI); x.stroke(); x.beginPath(); x.arc(160, R3YB, 62, Math.PI, 0); x.stroke();
    B('#c0cbdc', 0, R3YB, R3W, 6); B('#ffffff', 0, R3YB + 4, R3W, R3H - R3YB - 4); B('#dfe9f5', 0, R3YB + 14, R3W, 3); B('#c0cbdc', 40, R3YB + 24, 60, 2); B('#c0cbdc', 200, R3YB + 30, 80, 2);
    // сугробы вдоль катка
    B('#c0cbdc', 0, R3YT, R3XL - 2, R3YB - R3YT); B('#c0cbdc', R3XR + 2, R3YT, R3W - R3XR - 2, R3YB - R3YT);
    for (i = 0; i < 12; i++) { var by = 100 + i * 31; B('#ffffff', 0, by, 13 + (i % 3) * 2, 20); B('#dfe9f5', 2, by + 14, 9, 4); B('#ffffff', R3W - 13 - ((i + 1) % 3) * 2, by + 12, 16, 20); B('#dfe9f5', R3W - 10, by + 26, 8, 4); }
    B('#8b9bb4', R3XL - 2, R3YT, 1, R3YB - R3YT); B('#8b9bb4', R3XR + 1, R3YT, 1, R3YB - R3YT);
    // фонарь
    B('#0c0e1e', 299, 30, 4, 74); B('#262b44', 300, 30, 2, 74); B('#0c0e1e', 284, 28, 18, 3); B('#262b44', 285, 29, 16, 1); B('#0c0e1e', 280, 30, 10, 5); B('#ffffff', 292, 98, 18, 8);
    return c;
  }
  function r3LampLight() {
    var c = document.createElement('canvas'), x; c.width = R3W; c.height = R3H; x = c.getContext('2d');
    var g = x.createRadialGradient(285, 40, 4, 230, 210, 300); g.addColorStop(0, 'rgba(254,231,97,.5)'); g.addColorStop(0.5, 'rgba(254,231,97,.14)'); g.addColorStop(1, 'rgba(254,231,97,0)');
    x.fillStyle = g; x.fillRect(0, 30, R3W, R3H - 30); return c;
  }
  function r3Paint(q, c, V) {
    var x = c.getContext('2d'), tr = V.tr, i, T = q.T, sh = q.shake > 0 ? Math.round((Math.random() - 0.5) * 4) : 0, p = q.puck, h = q.s[0];
    var lamp = q.ph === 'end' && q.how === 'lamp' ? (Math.sin(T * 38) > 0 ? 1 : 0.15) : q.ph === 'play' && !q.gold && q.left < 10 && Math.sin(T * (q.left < 4 ? 26 : 12)) > 0.6 ? 0.45 : 1;
    x.setTransform(2, 0, 0, 2, sh * 2, 0); x.imageSmoothingEnabled = false; x.globalAlpha = 1;
    var P = r3Pen(x), B = P.B, D = P.D;
    function tx(t, px, py, cl, sz, al) { x.font = (sz || 8) + 'px "Press Start 2P", monospace'; x.textAlign = al || 'center'; x.textBaseline = 'middle'; x.fillStyle = cl; x.fillText(t, px, py); }
    function tw(t, sz) { x.font = (sz || 8) + 'px "Press Start 2P", monospace'; return Math.ceil(x.measureText(t).width); }
    function plate(t, py, cl, sz, cxp) { var w = tw(t, sz) + 12, px = Math.round((cxp == null ? 160 : cxp) - w / 2); px = r3Cl(px, 2, R3W - w - 2); B('rgba(14,12,24,.86)', px, py - 8, w, 16); tx(t, px + w / 2, py + 1, cl, sz || 8); }
    function boot(bx, by) { B(R3OUT, bx - 4, by - 11, 8, 12); B(R3OUT, bx - 4, by - 4, 11, 5); B('#8b9bb4', bx - 3, by - 10, 6, 10); B('#c0cbdc', bx - 3, by - 10, 2, 9); B('#8b9bb4', bx - 3, by - 3, 9, 3); B('#262b44', bx - 3, by, 9, 1); B('#5a6988', bx - 3, by - 10, 6, 1); }
    x.drawImage(V.back, 0, 0, R3W, R3H);
    B(['#2ce8f5', '#0099db', '#8be9fd', '#3a5a80'][Math.floor(T * 5) % 4], 169, 22, 6, 6);
    // свет фонаря
    B(lamp > 0.5 ? '#fee761' : '#5a6988', 281, 34, 8, 3); if (lamp > 0.5) B('#ffffff', 283, 34, 4, 2);
    x.globalAlpha = lamp; x.drawImage(V.light, 0, 0); x.globalAlpha = 1;
    // зрители на сугробе: те из ребят, кто сейчас не на льду
    if (q.tier !== 'own') q.rest.forEach(function (id, n) { var kd = R3KIDS[id], o = {}, a; for (a in kd) o[a] = kd[a]; o.x = n === 1 ? 309 : 11; o.y = n === 0 ? 214 : n === 1 ? 250 : 322; o.ph = n * 2.1; o.stick = 0; o.up = q.ph === 'goal' && q.scorer >= 0 && q.scorer < 3 ? 1 : 0;
      D('rgba(58,68,102,.3)', o.x, o.y, 9, 2); r3Kid(P, o, T, q.bub.some(function (b) { return b.who === id; })); });
    // ворота: два валенка
    B('rgba(228,59,68,.55)', 160 - q.gh, R3YT + 1, q.gh * 2, 1); B('rgba(44,232,245,.55)', 160 - q.gh, R3YB - 1, q.gh * 2, 1);
    boot(160 - q.gh, R3YT + 3); boot(160 + q.gh, R3YT + 3);
    // игроки по порядку сверху вниз
    var ord = q.s.slice().sort(function (a, b) { return a.y + (a.man ? 16 : 0) - b.y - (b.man ? 16 : 0); }); // героя не закрывают те, кто стоит вплотную
    var hx0 = Math.round(h.x), hy0 = Math.round(h.y);
    // линия броска героя: как в игре, сужается на выдохе
    if (p.own === 0 && q.ph === 'play') {
      var A = q.aim, spr = r3Top(q) ? 0.004 : r3Spread(q), dy = h.y - 8 - R3YT, col = q.heat >= R3HOT ? '228,59,68' : q.heat >= 0.33 ? '254,174,52' : '99,199,77', al = q.PR ? 1 : 0.3;
      var x1 = h.x + Math.tan(A.a - spr) * dy, x2 = h.x + Math.tan(A.a + spr) * dy, xc = h.x + Math.tan(A.a) * dy;
      x.fillStyle = 'rgba(' + col + ',' + (0.16 * al) + ')'; x.beginPath(); x.moveTo(h.x, h.y - 8); x.lineTo(x1, R3YT); x.lineTo(x2, R3YT); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(' + col + ',' + (0.85 * al) + ')'; x.lineWidth = 1; x.beginPath(); x.moveTo(h.x, h.y - 8); x.lineTo(x1, R3YT); x.moveTo(h.x, h.y - 8); x.lineTo(x2, R3YT); x.stroke();
      if (q.PR) { B(R3OUT, xc - 3, R3YT - 6, 7, 7); B(r3Top(q) ? '#ffffff' : '#fee761', xc - 2, R3YT - 5, 5, 5); }
      if (h.y >= R3MID && q.PR) plate(tr('СО СВОЕЙ ПОЛОВИНЫ ГОЛ НЕ СЧИТАЕТСЯ'), R3MID - 14, '#feae34', 6);
    }
    ord.forEach(function (s) {
      var sx = Math.round(s.x), sy = Math.round(s.y), mine = s.t === 0, has = p.own === s.i;
      D('rgba(14,12,24,.35)', sx, sy, 10, 3);
      x.strokeStyle = s.man ? '#fee761' : mine ? '#2ce8f5' : '#e43b44'; x.lineWidth = s.man || has ? 2 : 1; x.beginPath(); x.ellipse(sx, sy, 10, 4, 0, 0, 6.3); x.stroke();
      if (s.man) {
        var im = s.up > 0 ? V.heroUp : V.hero, bob = s.spd > 30 ? Math.floor(s.st) % 2 : 0;
        // клюшка героя рисуется отдельно, спрайт художника не меняется
        B('#b86f50', sx + 9, sy - 22, 1, 20); B('#262b44', sx + 6, sy - 3, 6, 2);
        if (im && im.complete !== false && (im.naturalWidth || im.width)) x.drawImage(im, sx - 10, sy - 41 - bob, 20, 42);
        if (q.PR && q.ph === 'play') { var br = Math.min(1, q.breath); x.strokeStyle = q.wasFull ? '#ffffff' : '#2ce8f5'; x.lineWidth = 2; x.beginPath(); x.arc(sx, sy - 20, 17, -1.57, -1.57 + 6.283 * br); x.stroke(); }
        var by0 = sy - 48 - bob + (Math.floor(T * 3) % 2); B(R3OUT, sx - 4, by0 - 1, 9, 3); B(R3OUT, sx - 2, by0 + 2, 5, 2); B(R3OUT, sx, by0 + 4, 1, 1); B('#fee761', sx - 3, by0, 7, 1); B('#fee761', sx - 2, by0 + 1, 5, 1); B('#fee761', sx - 1, by0 + 2, 3, 1); B('#fee761', sx, by0 + 3, 1, 1);
      } else {
        var sc = s.look.tall ? 1.45 : 1.3, o = {}, a; for (a in s.look) o[a] = s.look[a]; o.x = 0; o.y = 0; o.ph = s.i * 1.9; o.step = s.spd > 30 ? Math.floor(s.st) % 2 : null; o.up = s.up > 0 ? 1 : 0;
        x.save(); x.translate(sx, sy); x.scale(sc, sc); r3Kid(P, o, T, q.bub.some(function (b) { return b.who === s.i; })); x.restore();
        if (s.stun > 0) { B('#ffffff', sx - 6, sy - 44, 2, 2); B('#ffffff', sx + 5, sy - 46, 2, 2); }
      }
    });
    boot(160 - q.gh, R3YB + 4); boot(160 + q.gh, R3YB + 4);
    // шайба
    if (!p.gone) { var px = Math.round(p.x), py = Math.round(p.y), pc = p.own >= 0 ? q.s[p.own] : null; if (pc) { px = Math.round(pc.x + (pc.man ? 9 : -(pc.look.tall ? 14 : 12))); py = Math.round(pc.y - 1); } /* у того, кто ведёт, шайба лежит на крюке клюшки */ B('#ffffff', px - 4, py - 3, 9, 6); B('#c0cbdc', px - 4, py + 2, 9, 1); B(R3OUT, px - 3, py - 2, 7, 4); B('#3a4466', px - 2, py - 2, 5, 1); if (p.own < 0 && p.shot) B('rgba(255,255,255,.5)', px - Math.sign(p.vx) * 4 - 1, py - Math.sign(p.vy) * 6, 2, 2); }
    q.parts.forEach(function (a) { B(a.c, a.x, a.y, 2, 2); });
    // реплики
    q.bub.forEach(function (b) {
      var bx, by, s = null; if (typeof b.who === 'number') { s = q.s[b.who]; bx = s.x; by = s.y - (s.man ? 52 : 46); } else { var n = q.rest.indexOf(b.who); bx = n === 1 ? 309 : 11; by = (n === 0 ? 214 : n === 1 ? 250 : 322) - 36; }
      var t = tr(b.x), w = tw(t, 6) + 8, lx = r3Cl(Math.round(bx - w / 2), 2, R3W - w - 2); by = Math.max(46, by);
      B(R3OUT, lx - 1, by - 7, w + 2, 14); B('#ffffff', lx, by - 6, w, 12); B('#ffffff', r3Cl(bx, lx + 3, lx + w - 5), by + 6, 3, 2); tx(t, lx + w / 2, by + 1, R3OUT, 6);
    });
    // табло: голова слева, счёт по центру, фонарь под счётом. Правый верхний угол свободен под кнопку «двор»
    var hc = q.heat >= R3HOT ? '#e43b44' : q.heat > 0.3 ? '#feae34' : '#2ce8f5';
    B('rgba(14,12,24,.86)', 3, 4, 82, 30); B(R3OUT, 7, 8, 74, 8); B('#262b44', 8, 9, 72, 6); B(hc, 8, 9, Math.round(72 * q.heat), 6); B('#e43b44', 8 + Math.round(72 * R3HOT), 8, 1, 8);
    tx(tr(q.breathing ? 'ВЫДОХ' : q.wasFull ? 'ПОЛНЫЙ ВЫДОХ' : q.heat >= R3HOT ? 'ГОЛОВА ГОРИТ' : q.heat > 0.05 ? 'ГОЛОВА ГРЕЕТСЯ' : 'ГОЛОВА ХОЛОДНАЯ'), 7, 26, q.breathing || q.wasFull ? '#2ce8f5' : q.heat >= R3HOT ? '#e43b44' : '#c0cbdc', 5, 'left');
    B('rgba(14,12,24,.86)', 88, 4, 160, 30);
    tx(tr('ТЫ'), 126, 14, '#2ce8f5', 6, 'right'); tx(q.sc[0] + ':' + q.sc[1], 156, 14, '#ffffff', 12); tx(tr(r3TierOf(q.level).short), 188, 14, '#e43b44', 6, 'left');
    var lf = Math.max(0, Math.ceil(q.left)), lt = q.gold ? tr('ДО ГОЛА') : tr('ФОНАРЬ') + ' ' + Math.floor(lf / 60) + ':' + ('0' + lf % 60).slice(-2);
    tx(lt, 168, 28, q.gold || q.left < 15 ? '#feae34' : '#8b9bb4', 5);
    // подсказки в начале первого матча
    if (q.tipT > 0 && q.ph !== 'goal' && !q.msg) { plate(tr(V.lefty ? 'ПРАВЫЙ ПАЛЕЦ ВЕДЁТ' : 'ЛЕВЫЙ ПАЛЕЦ ВЕДЁТ'), R3YB + 12, '#2ce8f5', 6, V.lefty ? 236 : 84); plate(tr('ДЕРЖИ: ВЫДОХ'), R3YB + 4, '#fee761', 6, V.lefty ? 84 : 236); plate(tr('ОТПУСТИ: БРОСОК'), R3YB + 20, '#fee761', 6, V.lefty ? 84 : 236); plate(tr('ТАП: ПАС'), R3YB + 36, '#fee761', 6, V.lefty ? 84 : 236); }
    else if (p.own > 0 && p.own < 3 && q.ph === 'play') plate(tr('ТАП: ДАЙ ПАС!'), R3YB + 20, '#2ce8f5', 6, V.lefty ? 84 : 236);
    // левый палец: кольцо, как в игре
    if (V.PL) { x.strokeStyle = 'rgba(0,153,219,.8)'; x.lineWidth = 2; x.beginPath(); x.arc(V.PL.ox, V.PL.oy, 22, 0, 6.3); x.stroke(); var lx2 = V.PL.x - V.PL.ox, ly2 = V.PL.y - V.PL.oy, ll = r3Hyp(lx2, ly2) || 1, lk = Math.min(1, 22 / ll); x.fillStyle = 'rgba(0,153,219,.8)'; x.beginPath(); x.arc(V.PL.ox + lx2 * lk, V.PL.oy + ly2 * lk, 8, 0, 6.3); x.fill(); }
    if (q.ph === 'ready') plate(tr(q.sc[0] + q.sc[1] ? 'ИГРАЕМ!' : 'ДО ПЯТИ ГОЛОВ'), R3MID - 40, '#ffffff', 8);
    if (q.msg) { plate(tr(q.msg.a), R3MID - 40, q.msg.c, 12); if (q.msg.b) plate(tr(q.msg.b), R3MID - 20, '#ffffff', 6); }
  }

  /* ---------- английский словарь модуля ---------- */
  var R3EN = {
    'СВОЙ ДВОР': 'HOME YARD', 'СВОИ': 'HOME', 'СОСЕДНИЙ ДВОР': 'THE NEXT YARD', 'СОСЕДИ': 'NEXT YARD', 'СТАРШИЕ РЕБЯТА': 'THE BIG KIDS', 'СТАРШИЕ': 'BIG KIDS', 'ДВОРНИКИ С МЁТЛАМИ': 'JANITORS WITH BROOMS', 'ДВОРНИКИ': 'JANITORS',
    'Свои своих не жалеют. Играем!': 'No mercy among friends. Game on!', 'Свой двор обыгран. Соседи уже лезут через сугроб.': 'The home yard is beaten. The next yard is already climbing over the snowbank.', 'Свои обыграли. Бывает. Ещё раз?': 'Your own yard beat you. It happens. Again?',
    'Ваш каток будет наш.': 'Your rink will be ours.', 'Соседи ушли к себе. Каток наш.': 'The next yard went home. The rink is ours.', 'Соседний двор сегодня сильнее.': 'The next yard is stronger today.', 'Наш двор сильнее!': 'Our yard is stronger!',
    'Малышня, на пять минут. Потом лёд наш.': 'Five minutes, little ones. Then the ice is ours.', 'Старшие молча ушли. Такого двор не видел.': 'The big kids left without a word. The yard has never seen that.', 'Старшие забрали лёд. Вернём.': 'The big kids took the ice. We will take it back.', 'Учись, малышня.': 'Watch and learn, little ones.',
    'Нам лёд чистить. Проиграете: берёте лопаты!': 'We have ice to clear. Lose, and you take the shovels!', 'Дворники сняли шапки. Лёд ваш до утра.': 'The janitors took their hats off. The ice is yours till morning.', 'Дворники победили. Лопаты в руки.': 'The janitors won. Grab the shovels.', 'Чисто сработано!': 'A clean job!',
    'ШТАНГА': 'POSTY', 'ВАЛЕНОК': 'BOOTS', 'ПУШКА': 'CANNON', 'РИКОШЕТ': 'RICOCHET', 'ЮЛА': 'WHIRL',
    'бьёт прямо и честно': 'shoots straight and fair', 'стоит у валенок как шкаф': 'stands at the boots like a wardrobe', 'бьёт издалека и сильно': 'shoots hard from far away', 'хитро пасует': 'passes cleverly', 'самая быстрая во дворе': 'the fastest in the yard',
    'Штанга! И в ворота.': 'Off the post! And in.', 'Вот это бросок!': 'What a shot!', 'Я никуда не спешил.': 'I was in no hurry.', 'Наш человек!': 'One of us!', 'Ба-бах!': 'Ka-boom!', 'Ба-бах! Вот так!': 'Ka-boom! Just like that!',
    'От сугроба и в угол.': 'Off the snowbank and into the corner.', 'В самый угол!': 'Right in the corner!', 'Уже там!': 'Already there!', 'Ещё! Ещё!': 'More! More!', 'Гол!': 'Goal!',
    'Ничего. Выдохни.': 'It is fine. Breathe out.', 'Отыграемся.': 'We will get it back.', 'Остуди голову.': 'Cool your head.',
    'Трое на трое, до пяти голов.': 'Three on three, first to five goals.', 'Ворота: два валенка. Вратаря нет, ворота бережёт вся тройка.': 'The goal is two felt boots. No goalie: all three guard the goal.',
    'Гол считается только с чужой половины. Через весь каток не считается.': 'A goal counts only from the other half. Across the whole rink does not count.', 'От сугроба шайба отскакивает. Игра не стоит.': 'The puck bounces off the snowbank. The game does not stop.',
    'Пропустил: начинаешь с шайбой.': 'Let one in: you start with the puck.', 'Фонарь мигнул: победил тот, кто впереди. Ничья: валенки шире, играем до гола.': 'The lamp blinks: whoever leads wins. A tie: boots wider, next goal wins.',
    'Победил: остаёшься на льду. Выходит команда сильнее.': 'Win: you stay on the ice. A stronger team comes out.',
    'ГОЛ!': 'GOAL!', 'ИДЕАЛЬНЫЙ БРОСОК': 'PERFECT SHOT', 'ПРОПУСТИЛИ': 'THEY SCORED', 'ВЫДОХНИ: ГОЛОВА ОСТЫНЕТ': 'BREATHE OUT: YOUR HEAD WILL COOL', 'ПОБЕДА': 'WIN', 'ПОРАЖЕНИЕ': 'LOSS', 'ФОНАРЬ МИГНУЛ: ПО ДОМАМ': 'THE LAMP BLINKED: TIME TO GO HOME',
    'НИЧЬЯ': 'TIE', 'ВАЛЕНКИ ШИРЕ. ИГРАЕМ ДО ГОЛА': 'BOOTS WIDER. NEXT GOAL WINS', 'ОТОБРАЛИ': 'PUCK LOST', 'НЕ СЧИТАЕТСЯ': 'NO GOAL', 'ГОЛ ТОЛЬКО С ЧУЖОЙ ПОЛОВИНЫ': 'GOALS COUNT ONLY FROM THE OTHER HALF', 'ВАЛЕНОК!': 'OFF THE BOOT!',
    'СО СВОЕЙ ПОЛОВИНЫ ГОЛ НЕ СЧИТАЕТСЯ': 'NO GOAL FROM YOUR OWN HALF', 'ВЫДОХ': 'BREATHE', 'ПОЛНЫЙ ВЫДОХ': 'FULL BREATH', 'ГОЛОВА ГОРИТ': 'HEAD ON FIRE', 'ГОЛОВА ГРЕЕТСЯ': 'HEAD WARMING', 'ГОЛОВА ХОЛОДНАЯ': 'COOL HEAD',
    'ТЫ': 'YOU', 'ДО ГОЛА': 'NEXT GOAL WINS', 'ФОНАРЬ': 'LAMP', 'ПРАВЫЙ ПАЛЕЦ ВЕДЁТ': 'RIGHT FINGER MOVES', 'ЛЕВЫЙ ПАЛЕЦ ВЕДЁТ': 'LEFT FINGER MOVES', 'ДЕРЖИ: ВЫДОХ': 'HOLD: BREATHE', 'ОТПУСТИ: БРОСОК': 'RELEASE: SHOOT', 'ТАП: ПАС': 'TAP: PASS', 'ТАП: ДАЙ ПАС!': 'TAP: PASS TO ME!',
    'ИГРАЕМ!': 'PLAY!', 'ДО ПЯТИ ГОЛОВ': 'FIRST TO FIVE',
    '3 НА 3 ВО ДВОРЕ': '3 ON 3 IN THE YARD', 'КАТОК ЗА ГАРАЖАМИ': 'THE RINK BEHIND THE GARAGES', 'Ночь, фонарь, валенки вместо штанг. Победил: остаёшься на льду, а соперник выходит сильнее.': 'Night, a street lamp, felt boots for goalposts. Win and you stay on the ice, and a stronger team comes out.',
    'ПОБЕД ПОДРЯД': 'WINS IN A ROW', 'РЕКОРД СЕРИИ': 'BEST STREAK', 'КТО ВЫХОДИТ': 'WHO IS NEXT', 'СЕЙЧАС': 'NOW', 'ПОБИТЫ': 'BEATEN', 'СМЕНА ': 'SHIFT ', 'С ТОБОЙ НА ЛЬДУ': 'ON THE ICE WITH YOU',
    'ПРАВИЛА ДВОРА': 'YARD RULES', 'КАК ИГРАТЬ': 'HOW TO PLAY', 'Левый палец ведёт героя.': 'The left finger moves the hero.', 'Правый палец ведёт героя.': 'The right finger moves the hero.',
    'Правый палец: держи, идёт выдох, линия броска сужается. Веди вбок: прицел. Отпусти: бросок.': 'Right finger: hold to breathe out, the shot line narrows. Slide sideways to aim. Release to shoot.',
    'Левый палец: держи, идёт выдох, линия броска сужается. Веди вбок: прицел. Отпусти: бросок.': 'Left finger: hold to breathe out, the shot line narrows. Slide sideways to aim. Release to shoot.',
    'Быстрый тап: пас. Шайба у партнёра: тап, и он отдаст тебе.': 'A quick tap is a pass. If a teammate has the puck, tap and they pass to you.', 'Без шайбы въезжай в соперника: шайба твоя.': 'Without the puck, skate into the rival: the puck is yours.',
    'Горячая голова мажет. Пропустил или потерял шайбу: выдохни.': 'A hot head misses. Let one in or lost the puck: breathe out.',
    'НА ЛЁД': 'ONTO THE ICE', 'ВЫЙТИ': 'EXIT', 'ЗАКОНЧИТЬ МАТЧ': 'END THE MATCH', 'ЕЩЁ РАЗ': 'AGAIN', 'ДАЛЬШЕ: ': 'NEXT: ', 'СЕРИЯ ОБОРВАЛАСЬ': 'THE STREAK IS OVER', 'НОВЫЙ РЕКОРД СЕРИИ': 'NEW BEST STREAK',
    'Серия: ': 'Streak: ', 'Рекорд: ': 'Record: ', 'Было побед подряд: ': 'Wins in a row before: ', 'бросков': 'shots', 'твоих голов': 'your goals', 'голов ребят': 'goals by the kids', 'пасов': 'passes', 'отборов': 'steals', 'потерь': 'pucks lost',
    'По пяти голам.': 'First to five.', 'Фонарь мигнул: впереди был ты.': 'The lamp blinked: you were ahead.', 'Фонарь мигнул: впереди были они.': 'The lamp blinked: they were ahead.', 'Ничья, играли до гола.': 'A tie, next goal won it.', 'Ты ушёл с катка. Это поражение.': 'You left the rink. That is a loss.',
    'Голова горела: бросков с горячей головы ': 'Your head was on fire: hot-headed shots ', '. Держи правый палец до полного выдоха.': '. Hold the right finger for a full breath.',
    'Шайбу часто отбирали. Не стой с ней: отдай пас быстрым тапом.': 'The puck was stolen a lot. Do not stand with it: pass with a quick tap.', 'Бросай с выдохом: линия уже, шайба точнее.': 'Shoot with a breath: the line is narrower, the puck is more accurate.',
    'Ребята забили больше тебя. Зови пас тапом и бросай сам.': 'The kids scored more than you. Call for a pass with a tap and shoot yourself.', 'Сторож закрывает середину. Веди палец вбок и бей в угол.': 'The guard covers the middle. Slide your finger sideways and hit the corner.', 'Голова была холодной. Так и держи.': 'Your head stayed cool. Keep it that way.',
    'Выйти сейчас: матч проигран, серия оборвётся.': 'Leave now: the match is lost and the streak ends.', 'УЙТИ С КАТКА': 'LEAVE THE RINK', 'ИГРАТЬ ДАЛЬШЕ': 'KEEP PLAYING'
  };
  var R3CSS = '.r3{position:relative;width:100%;height:100%;min-height:0;display:flex;flex-direction:column;background:#181425;color:#fff;font:19px/1.12 "Handjet","Arial Narrow",sans-serif;letter-spacing:.03em;-webkit-user-select:none;user-select:none}' +
    '.r3 *{box-sizing:border-box}.r3-body{flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 8px;display:flex;flex-direction:column;gap:8px}.r3-foot{flex:none;padding:8px 14px calc(12px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:7px;border-top:3px solid #3a4466;background:#262b44}' +
    '.r3-tag{align-self:flex-start;background:#fee761;color:#181425;font:8px "Press Start 2P",monospace;padding:5px 7px;margin-right:96px}.r3 h1{font:14px/1.35 "Press Start 2P",monospace;margin:0;color:#fee761}.r3 h2{font:9px/1.3 "Press Start 2P",monospace;margin:0 0 5px;color:#c0cbdc}.r3 p{margin:0;color:#c0cbdc}' +
    '.r3-panel{background:#262b44;box-shadow:inset 0 0 0 2px #3a4466;padding:9px 12px}.r3-panel--gold{box-shadow:inset 0 0 0 2px #feae34}.r3-panel--hot{box-shadow:inset 0 0 0 2px #e43b44}.r3-note{color:#8b9bb4!important;font-size:17px}.r3-lead{font-size:20px;color:#fff!important}' +
    '.r3-btn{min-height:54px;border:0;background:#fee761;color:#181425;font:11px/1.3 "Press Start 2P",monospace;box-shadow:inset 0 -5px 0 #feae34;cursor:pointer;padding:6px 8px}.r3-opt{min-height:42px;border:0;background:#181425;color:#fff;box-shadow:inset 0 0 0 2px #5a6988;font:18px "Handjet","Arial Narrow",sans-serif;letter-spacing:.04em;cursor:pointer}' +
    '.r3-two{display:flex;gap:7px}.r3-two div{flex:1 1 0;background:#262b44;box-shadow:inset 0 0 0 2px #3a4466;padding:8px 6px;text-align:center;color:#c0cbdc;font-size:17px;line-height:1}.r3-two b{display:block;font:16px "Press Start 2P",monospace;font-weight:400;color:#fee761;margin-bottom:6px}' +
    '.r3-lad{display:flex;flex-direction:column;gap:4px}.r3-riv{display:flex;align-items:center;gap:8px;padding:6px 9px;background:#262b44;box-shadow:inset 0 0 0 2px #3a4466;color:#8b9bb4}.r3-riv i{flex:none;width:18px;font:9px "Press Start 2P",monospace;font-style:normal}.r3-riv span{flex:1 1 auto;line-height:1}.r3-riv em{flex:none;font:7px "Press Start 2P",monospace;font-style:normal}' +
    '.r3-riv.on{box-shadow:inset 0 0 0 2px #fee761;color:#fff}.r3-riv.on em{color:#fee761}.r3-riv.ok{color:#63c74d}.r3 ol{margin:0;padding-left:22px;color:#c0cbdc}.r3 li{margin:0 0 3px;line-height:1.05}' +
    '.r3-final{font:40px "Press Start 2P",monospace;text-align:center;color:#fff;padding:8px 0 2px}.r3-final small{display:block;font:8px/1.5 "Press Start 2P",monospace;color:#8b9bb4;margin-top:10px}' +
    '.r3-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;text-align:center}.r3-grid div{background:#262b44;box-shadow:inset 0 0 0 2px #3a4466;padding:8px 4px}.r3-grid b{display:block;font:14px "Press Start 2P",monospace;font-weight:400;color:#fee761;margin-bottom:6px}.r3-grid span{font-size:16px;color:#c0cbdc;line-height:1}' +
    '.r3-rink{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;background:#080b22}.r3-rink canvas{display:block;touch-action:none;background:#4b5270}' +
    '.r3-exit{flex:none;height:44px;border:0;border-top:3px solid #3a4466;background:#262b44;color:#c0cbdc;font:17px "Handjet","Arial Narrow",sans-serif;letter-spacing:.05em;cursor:pointer;padding-bottom:env(safe-area-inset-bottom,0px)}' +
    '.r3-ask{position:absolute;left:0;right:0;bottom:0;padding:12px 14px calc(12px + env(safe-area-inset-bottom,0px));background:#262b44;border-top:3px solid #e43b44;display:flex;flex-direction:column;gap:7px}';

  function run3na3(opts) {
    var mount = opts.mount, en = opts.lang === 'en', Q = null, raf = 0, cv = null, dead = false, view = '', AC = null, last = 0, bot = opts.bot || '', botS = {}, V = null, lefty = !!opts.lefty, KEYS = {}, paused = false;
    var S = opts.state || {}; S.streak = S.streak || 0; S.best = S.best || 0; S.n = S.n || 0;
    function save() { if (opts.save) opts.save(); }
    function tr(t) { var r = opts.tr ? opts.tr(t) : t; return en && r === t && R3EN[t] != null ? R3EN[t] : r; }
    if (typeof document !== 'undefined' && !document.getElementById('r3css')) { var st = document.createElement('style'); st.id = 'r3css'; st.textContent = R3CSS; document.head.appendChild(st); }
    function img(v, name) { if (v) return v; var im = new Image(); im.src = (opts.art || '../assets/') + name; return im; }
    function sndOn() { return typeof opts.sound === 'function' ? !!opts.sound() : opts.sound !== false; }
    function ac() { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; }
    function beep(notes, vol) { if (!sndOn()) return; try { var A = ac(), t = A.currentTime; notes.forEach(function (n) { var o = A.createOscillator(), g = A.createGain(); o.type = n[2] || 'square'; o.frequency.setValueAtTime(n[0], t); if (n[3]) o.frequency.exponentialRampToValueAtTime(n[3], t + n[1]); g.gain.setValueAtTime(vol || 0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + n[1]); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + n[1] + 0.02); t += n[1]; }); } catch (e) {} }
    function noise(sec, freq, vol) { if (!sndOn()) return; try { var A = ac(), n = Math.floor(A.sampleRate * sec), buf = A.createBuffer(1, n, A.sampleRate), d = buf.getChannelData(0), i; for (i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); var s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(A.destination); s.start(); } catch (e) {} }
    var X = opts.sfx || {}, SFX = {
      shot: X.shot || function () { beep([[520, 0.07, 'square', 140]], 0.05); noise(0.1, 2200, 0.05); },
      pass: X.pass || function () { beep([[660, 0.05, 'triangle', 440]], 0.05); },
      goal: X.goal || function () { beep([[523, 0.08, 'square'], [659, 0.08, 'square'], [784, 0.08, 'square'], [1047, 0.22, 'square']], 0.06); noise(0.5, 1400, 0.05); },
      rival: X.rival || function () { beep([[330, 0.12, 'sawtooth'], [247, 0.14, 'sawtooth'], [196, 0.24, 'sawtooth']], 0.05); },
      post: X.post || function () { beep([[240, 0.08, 'triangle', 120]], 0.07); noise(0.1, 600, 0.12); },
      block: X.block || function () { noise(0.1, 500, 0.16); },
      steal: X.steal || function () { beep([[880, 0.04, 'square'], [1175, 0.07, 'square']], 0.05); },
      lost: X.lost || function () { beep([[220, 0.12, 'sawtooth', 110]], 0.05); },
      full: X.full || function () { beep([[784, 0.07, 'sine'], [1175, 0.14, 'sine']], 0.06); },
      lamp: X.lamp || function () { beep([[1568, 0.05, 'triangle'], [0.01, 0.05, 'sine'], [1568, 0.05, 'triangle']], 0.05); },
      win: X.win || function () { beep([[523, 0.09, 'square'], [659, 0.09, 'square'], [784, 0.09, 'square'], [1047, 0.12, 'square'], [784, 0.08, 'square'], [1047, 0.3, 'square']], 0.06); },
      lose: X.lose || function () { beep([[392, 0.12, 'triangle'], [330, 0.12, 'triangle'], [262, 0.3, 'triangle']], 0.06); } };
    function buzz(ms) { if (opts.buzz) opts.buzz(ms); else if (sndOn()) try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }
    function ev(k) { if (SFX[k]) SFX[k](); if (k === 'goal' || k === 'rival') buzz(40); else if (k === 'full' || k === 'steal') buzz(15); else if (k === 'lost' || k === 'post') buzz(25); }
    function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    function T(t) { return esc(tr(t)); }
    function rivName(lv) { var n = tr(r3TierOf(lv).name), sh = r3Shift(lv); return sh > 1 ? n + '. ' + tr('СМЕНА ') + sh : n; }
    function pairOf() { return R3PAIRS[S.n % R3PAIRS.length]; }
    function scr(v, html, foot) { view = v; cancelAnimationFrame(raf); Q = null; cv = null; paused = false; mount.innerHTML = '<div class="r3" data-view="' + v + '"><div class="r3-body">' + html + '</div><div class="r3-foot">' + foot + '</div></div>'; }
    function rulesHtml() { return '<section class="r3-panel r3-panel--gold" data-r3-rules="1"><h2>' + T('ПРАВИЛА ДВОРА') + '</h2><ol>' + R3RULES.map(function (r) { return '<li>' + T(r) + '</li>'; }).join('') + '</ol></section>'; }
    function howHtml() {
      return '<section class="r3-panel"><h2>' + T('КАК ИГРАТЬ') + '</h2><p>' + T(lefty ? 'Правый палец ведёт героя.' : 'Левый палец ведёт героя.') + ' ' + T(lefty ? 'Левый палец: держи, идёт выдох, линия броска сужается. Веди вбок: прицел. Отпусти: бросок.' : 'Правый палец: держи, идёт выдох, линия броска сужается. Веди вбок: прицел. Отпусти: бросок.') + ' ' +
        T('Быстрый тап: пас. Шайба у партнёра: тап, и он отдаст тебе.') + ' ' + T('Без шайбы въезжай в соперника: шайба твоя.') + '</p></section><section class="r3-panel r3-panel--hot"><p>' + T('Горячая голова мажет. Пропустил или потерял шайбу: выдохни.') + '</p></section>';
    }
    // экран перед матчем: серия, кто выходит, кто с тобой, правила
    function pre(full) {
      var lv = S.streak, i, lad = '', pr = pairOf(), tier = r3TierOf(lv), cur = Math.min(lv, R3TIER.length - 1);
      for (i = 0; i < R3TIER.length; i++) lad += '<div class="r3-riv' + (i === cur ? ' on' : i < cur ? ' ok' : '') + '" data-r3-riv="' + i + '"><i>' + (i + 1) + '</i><span>' + (i === cur ? esc(rivName(lv)) : T(R3TIER[i].name)) + '</span><em>' + (i === cur ? T('СЕЙЧАС') : i < cur ? T('ПОБИТЫ') : '') + '</em></div>';
      scr('pre', '<span class="r3-tag">' + T('КАТОК ЗА ГАРАЖАМИ') + '</span><h1>' + T('3 НА 3 ВО ДВОРЕ') + '</h1>' +
        (full ? '<p class="r3-lead">' + T('Ночь, фонарь, валенки вместо штанг. Победил: остаёшься на льду, а соперник выходит сильнее.') + '</p>' : '') +
        '<div class="r3-two"><div><b data-r3-streak="1">' + S.streak + '</b>' + T('ПОБЕД ПОДРЯД') + '</div><div><b data-r3-best="1">' + S.best + '</b>' + T('РЕКОРД СЕРИИ') + '</div></div>' +
        '<h2 style="margin:4px 0 0">' + T('КТО ВЫХОДИТ') + '</h2><div class="r3-lad">' + lad + '</div><p class="r3-note">«' + T(tier.hi) + '»</p>' +
        '<section class="r3-panel"><h2>' + T('С ТОБОЙ НА ЛЬДУ') + '</h2><p>' + pr.map(function (id) { return '<span style="color:#fff">' + T(R3KIDS[id].name) + '</span>: ' + T(R3KIDS[id].what); }).join('. ') + '.</p></section>' +
        (full ? rulesHtml() + howHtml() : ''),
        '<button class="r3-btn" type="button" data-r3="go">' + T('НА ЛЁД') + '</button><div style="display:flex;gap:7px">' + (full ? '' : '<button class="r3-opt" style="flex:1" type="button" data-r3="rules">' + T('ПРАВИЛА ДВОРА') + '</button>') + '<button class="r3-opt" style="flex:1" type="button" data-r3="exit">' + T('ВЫЙТИ') + '</button></div>');
    }
    function fit() { if (!cv) return; var box = cv.parentNode, w = box.clientWidth, h = box.clientHeight, k = Math.min(w / R3W, h / R3H); if (!(k > 0)) k = 1; cv.style.width = Math.floor(R3W * k) + 'px'; cv.style.height = Math.floor(R3H * k) + 'px'; }
    function rink() {
      cancelAnimationFrame(raf); view = 'rink'; paused = false; Q = r3New({ level: S.streak, pair: pairOf(), ev: ev, rnd: opts.rnd, lamp: opts.lamp, to: opts.to, tip: !S.tip }); last = performance.now(); botS = {}; KEYS = {};
      if (!S.tip) { S.tip = 1; save(); }
      if (!V) V = { tr: tr, back: r3Back(), light: r3LampLight(), hero: img(opts.hero, 'ch_hero_stand.png'), heroUp: img(opts.heroUp, 'ch_hero_up.png'), PL: null, lefty: lefty };
      V.PL = null;
      mount.innerHTML = '<div class="r3" data-view="rink"><div class="r3-rink"><canvas width="640" height="1000"></canvas></div><button class="r3-exit" type="button" data-r3="quit">' + T('ЗАКОНЧИТЬ МАТЧ') + '</button></div>';
      cv = mount.querySelector('canvas'); fit(); var c = cv, rid = null;
      function pos(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * R3W, (e.clientY - r.top) / r.height * R3H]; }
      // левая половина льда: палец ведёт героя. Правая: выдох, прицел, бросок, быстрый тап пас
      c.addEventListener('pointerdown', function (e) { e.preventDefault(); if (!Q || paused) return; var p = pos(e); try { c.setPointerCapture(e.pointerId); } catch (x) {}
        if ((p[0] < R3W / 2) !== lefty) { if (!V.PL) V.PL = { id: e.pointerId, ox: p[0], oy: p[1], x: p[0], y: p[1] }; }
        else if (rid == null) { rid = e.pointerId; r3Down(Q, p[0], p[1]); } });
      c.addEventListener('pointermove', function (e) { if (!Q) return; var p = pos(e); if (V.PL && V.PL.id === e.pointerId) { V.PL.x = p[0]; V.PL.y = p[1]; } else if (rid === e.pointerId) r3Move(Q, p[0], p[1]); });
      function up(e, cancel) { if (V.PL && V.PL.id === e.pointerId) V.PL = null; else if (rid === e.pointerId) { rid = null; if (Q) r3Up(Q, cancel); } }
      c.addEventListener('pointerup', function (e) { e.preventDefault(); up(e, false); }); c.addEventListener('pointercancel', function (e) { up(e, true); }); c.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      raf = requestAnimationFrame(loop);
    }
    function stick() {
      var q = Q, ix = 0, iy = 0, L = V.PL;
      if (L) { var dx = L.x - L.ox, dy = L.y - L.oy, d = r3Hyp(dx, dy); if (d > 34) { L.ox = L.x - dx / d * 34; L.oy = L.y - dy / d * 34; } ix = (L.x - L.ox) / 34; iy = (L.y - L.oy) / 34; }
      if (KEYS.l) ix -= 1; if (KEYS.r) ix += 1; if (KEYS.u) iy -= 1; if (KEYS.d) iy += 1; r3Stick(q, ix, iy);
    }
    function loop(now) {
      var q = Q; if (dead || !q || view !== 'rink' || !cv || !cv.isConnected) return; var dt = Math.min(0.033, (now - last) / 1000); last = now;
      if (dt > 0 && !paused) { if (bot) r3Bot(q, bot, botS); else stick(); r3Step(q, dt); } r3Paint(q, cv, V); if (q.ph === 'done') return finish(); raf = requestAnimationFrame(loop);
    }
    function finish(quit) {
      var q = Q; cancelAnimationFrame(raf); if (!q) return; Q = null; cv = null; paused = false;
      var win = !quit && q.win === true, how = quit ? 'quit' : q.how, lv = q.level, old = S.streak, oldBest = S.best, s = q.st, tier = r3TierOf(lv);
      S.n++; if (win) { S.streak = old + 1; if (S.streak > S.best) S.best = S.streak; } else S.streak = 0; save();
      var isRec = S.best > oldBest, res = { win: win, sc: q.sc.slice(), how: how, level: lv, rival: tier.id, streak: S.streak, best: S.best, isRec: isRec, sec: Math.round(q.T), shots: s.shots, goals: s.goals, mateGoals: s.mate, passes: s.passes, steals: s.steals, lost: s.lost, hotShots: s.hot, topShots: s.top };
      var why = how === 'quit' ? 'Ты ушёл с катка. Это поражение.' : how === 'five' ? 'По пяти голам.' : how === 'gold' ? 'Ничья, играли до гола.' : win ? 'Фонарь мигнул: впереди был ты.' : 'Фонарь мигнул: впереди были они.';
      var tip = s.hot >= 2 ? T('Голова горела: бросков с горячей головы ') + s.hot + T('. Держи правый палец до полного выдоха.') : s.lost >= 5 ? T('Шайбу часто отбирали. Не стой с ней: отдай пас быстрым тапом.') : s.shots >= 4 && s.goals * 3 < s.shots ? T(s.top ? 'Сторож закрывает середину. Веди палец вбок и бей в угол.' : 'Бросай с выдохом: линия уже, шайба точнее.') : s.mate > s.goals + 1 ? T('Ребята забили больше тебя. Зови пас тапом и бросай сам.') : T('Голова была холодной. Так и держи.');
      scr('end', '<span class="r3-tag">' + T('3 НА 3 ВО ДВОРЕ') + '</span><h1>' + T(win ? (isRec ? 'НОВЫЙ РЕКОРД СЕРИИ' : 'ПОБЕДА') : 'СЕРИЯ ОБОРВАЛАСЬ') + '</h1><div class="r3-final" data-r3-win="' + (win ? 1 : 0) + '">' + q.sc[0] + ':' + q.sc[1] + '<small>' + esc(rivName(lv)) + '</small></div>' +
        '<p class="r3-lead" style="text-align:center">' + T(why) + '</p><p class="r3-note" style="text-align:center">«' + T(win ? tier.win : tier.lose) + '»</p>' +
        '<div class="r3-two"><div><b>' + (win ? S.streak : old) + '</b>' + T(win ? 'ПОБЕД ПОДРЯД' : 'Было побед подряд: ').replace(': ', '') + '</div><div><b>' + S.best + '</b>' + T('РЕКОРД СЕРИИ') + '</div></div>' +
        '<div class="r3-grid"><div><b>' + s.goals + '</b><span>' + T('твоих голов') + '</span></div><div><b>' + s.mate + '</b><span>' + T('голов ребят') + '</span></div><div><b>' + s.shots + '</b><span>' + T('бросков') + '</span></div><div><b>' + s.passes + '</b><span>' + T('пасов') + '</span></div><div><b>' + s.steals + '</b><span>' + T('отборов') + '</span></div><div><b>' + s.lost + '</b><span>' + T('потерь') + '</span></div></div>' +
        '<p class="r3-note">' + tip + '</p>',
        '<button class="r3-btn" type="button" data-r3="next">' + (win ? T('ДАЛЬШЕ: ') + esc(rivName(S.streak)) : T('ЕЩЁ РАЗ')) + '</button><button class="r3-opt" type="button" data-r3="exit">' + T('ВЫЙТИ') + '</button>');
      if (opts.onDone) opts.onDone(res);
    }
    function ask() {
      if (!Q || paused) return; paused = true; var el = document.createElement('div'); el.className = 'r3-ask'; el.setAttribute('data-r3-ask', '1');
      el.innerHTML = '<p>' + T('Выйти сейчас: матч проигран, серия оборвётся.') + '</p><button class="r3-btn" type="button" data-r3="stay">' + T('ИГРАТЬ ДАЛЬШЕ') + '</button><button class="r3-opt" type="button" data-r3="leave">' + T('УЙТИ С КАТКА') + '</button>'; mount.firstChild.appendChild(el);
    }
    function exit() { stop(); if (opts.onExit) opts.onExit(); }
    function stop() { dead = true; cancelAnimationFrame(raf); Q = null; mount.removeEventListener('click', click); window.removeEventListener('resize', fit); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); mount.innerHTML = ''; }
    function click(e) {
      var el = e.target.closest ? e.target.closest('[data-r3]') : null; if (!el || dead) return; var k = el.getAttribute('data-r3');
      if (k === 'go' || k === 'next') rink(); else if (k === 'rules') pre(true); else if (k === 'exit') exit();
      else if (k === 'quit') { if (Q && (Q.sc[0] + Q.sc[1] > 0 || Q.T > 12) && Q.ph !== 'end') ask(); else if (Q && Q.ph === 'end') finish(); else exit(); }
      else if (k === 'stay') { var a = mount.querySelector('[data-r3-ask]'); if (a) a.parentNode.removeChild(a); paused = false; last = performance.now(); }
      else if (k === 'leave') finish(true);
    }
    // клавиатура для компьютера: стрелки или WASD ведут, пробел как правый палец
    var KMAP = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd' };
    function kd(e) { if (view !== 'rink' || !Q) return; if (KMAP[e.code]) { KEYS[KMAP[e.code]] = true; e.preventDefault(); } else if (e.code === 'Space') { e.preventDefault(); if (!e.repeat && !Q.PR) r3Down(Q, 240, 400); } }
    function ku(e) { if (KMAP[e.code]) KEYS[KMAP[e.code]] = false; else if (e.code === 'Space' && Q && view === 'rink') r3Up(Q); }
    mount.addEventListener('click', click); window.addEventListener('resize', fit); window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    if (opts.rule || !S.tip) pre(true); else pre(false);
    return { stop: stop, state: function () { return Q; }, view: function () { return view; }, finish: finish, go: rink };
  }
  var R3NA3 = { run: run3na3, sim: r3Sim, series: r3Series, match: r3Match, make: r3New, step: r3Step, bot: r3Bot, stick: r3Stick, down: r3Down, move: r3Move, up: r3Up, place: r3Place, cfg: r3Cfg, tierOf: r3TierOf, shift: r3Shift, rest: r3Rest, spread: r3Spread, take: r3Take,
    rng: r3Rng, en: R3EN, tiers: R3TIER, mate: R3MATE, kids: R3KIDS, pairs: R3PAIRS, rules: R3RULES, look: R3LOOK, W: R3W, H: R3H, yt: R3YT, yb: R3YB, mid: R3MID, gh: R3GH, ghw: R3GHW, to: R3TO, lamp: R3LAMP, hot: R3HOT };
  if (typeof window !== 'undefined') { window.__r3na3 = R3NA3; window.run3na3 = run3na3; }
  if (typeof module !== 'undefined' && module.exports) module.exports = R3NA3;
