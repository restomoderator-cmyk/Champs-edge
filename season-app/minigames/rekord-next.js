  /* ---------- Двор на рекорд. Самостоятельный модуль: игру не трогает и от неё не зависит ----------
     Основа взята из старого двора в игре (nightGo, nightDraw, yardShot): ночной каток за гаражами, фонарь, снег, старые ворота, вратарь.
     Бросок тот же: палец держится ровно, идёт выдох, линия броска сужается; отпустил палец, бросок.
     Идеальный бросок, как в игре: узкая линия (до 14 точек) и выдох (от половины). Голова та же: 0.66 и выше значит «кипит».

     Что нового:
       мишени двигаются, каждые 5 бросков двор сложнее: банки качаются на верёвке, снежки едут по перекладине, мишени меньше;
       в ворота встаёт кто-то из ребят (Валенок, Рикошет, Юла), по льду пробегает собака: надо выбирать момент;
       особые мишени: золотая банка (серия +2), снежная баба, сосулька с гаража (остужает голову), окно соседа (попал: попытка сгорела);
       ребята смотрят и кричат на сериях 5, 10, 15; у Штанги на дощечке свой рекорд, его надо побить;
       заход это 2 попытки, в зачёт идёт лучшая. Попытка идёт, пока серия не оборвётся или не мигнёт фонарь.

     Вход один: rekordRun(opts) -> { stop(), state(), view() }. Модуль сам рисует в mount правило, двор и итог.
       mount    элемент, в который встаёт модуль (обязателен)
       rec      рекорд серии в этой игре (хранит тот, кто вызывает; это НЕ старый S.yardRec, а отдельное число)
       shtRec   рекорд Штанги на дощечке (по умолчанию 12)
       rule     true: перед первым заходом показать правило
       limit    секунды до фонаря на одну попытку (по умолчанию 60)
       tries    сколько попыток в заходе (по умолчанию 2)
       untilCut true (по умолчанию): попытка кончается на обрыве серии. false: попытка идёт до фонаря, обрыв только обнуляет серию
       lang     'ru' | 'en'; tr функция перевода игры (если её нет или она не знает строку, модуль берёт свой словарь RKEN)
       hero     готовая картинка героя из игры (холст или Image, как spr.me). Нет: модуль рисует того же хоккеиста тем же кодом
       sound    true/false или функция, которая отвечает, включён ли звук
       sfx      свои звуки { shot, can, snow, gold, baba, ice, glass, bark, save, cheer, beat, full, cut, end }
       buzz     function (ms)
       onDone   function (result) после захода, onExit function () при выходе
     result: { best, tries: [серия 1, серия 2], rec, isRec, shtRec, beatSht, shots, hits, ideal, hotCuts, missCuts,
               gold, baba, ice, windows, saves, dogs, level, sec }

     Подключить во двор потом одной строкой, например:
       rekordRun({ mount: el, rec: S.rekRec || 0, rule: !(S.tips && S.tips.rekord), hero: spr.me, lang: LANG, tr: tr, sound: function () { return S.sound; },
                   onDone: function (r) { if (r.isRec) { S.rekRec = r.rec; save(); } }, onExit: yardScreen }); */
  var RKW = 320, RKH = 500, RKNL = 92, RKNR = 228, RKBAR = 52, RKGY = 104, RKSY = 424, RKFLY = 820, RKHOT = 0.66, RKBT = 1.0, RKTOP = 0.9, RKEACH = 5;
  var RKSHT = 12, RKFREE = 2, RKDOGY = 122, RKOUT = '#181425';
  // особые места вне ворот: окно соседа, сосулька на гараже, снежная баба
  var RKWIN = { x: 34, y: 53, hw: 13 }, RKICE = { x: 68, y: 54, hw: 3 }, RKBABA = { x: 262, y: 78, hw: 9 };
  var RKPX = [160, 138, 182, 150, 170, 160, 144, 176];
  var RKHC = [8, 8, 8, 7, 6, 6, 5], RKHS = [7, 7, 7, 6, 5, 5, 4];
  /* Ребята двора, одна компания на всё (решение владельца): Штанга, Валенок, Пушка, Рикошет, Юла, те же, что в аэрохоккее (A2RIV).
     Штанга и Валенок один в один из minigames/dvor-next.js (DVKIDS). У Пушки, Рикошета и Юлы готовых фигурок пока нет: они собраны тем же кодом фигурки (rkKid),
     куртка в цвет из аэрохоккея (A2RIV.col). Временно, до рисунков художника. sx, sy: где стоят у катка */
  var RKKIDS = {
    sht: { id: 'sht', sx: 24, sy: 268, big: 1, hat: 'none', hair: '#fee761', coat: '#2ce8f5', coat2: '#1d979f', scarf: '#ffffff', pants: '#3a4466', boots: '#181425', mit: '#e43b44', grin: 1, name: 'ШТАНГА' },
    val: { id: 'val', sx: 26, sy: 350, hat: 'ush', hatc: '#5a6988', hat2: '#8b9bb4', hair: '#733e39', coat: '#3e8948', coat2: '#265c42', scarf: '#feae34', pants: '#3a4466', boots: '#8b9bb4', mit: '#733e39', stick: 1, name: 'ВАЛЕНОК' },
    push: { id: 'push', sx: 296, sy: 262, hat: 'ush', hatc: '#3a4466', hat2: '#5a6988', hair: '#3e2731', coat: '#f77622', coat2: '#be4a2f', scarf: '#fee761', pants: '#262b44', boots: '#181425', mit: '#181425', stick: 1, name: 'ПУШКА' },
    rik: { id: 'rik', sx: 290, sy: 334, hat: 'pom', hatc: '#262b44', hat2: '#5a6988', hair: '#181425', coat: '#b55088', coat2: '#68386c', scarf: '#2ce8f5', pants: '#3a4466', boots: '#733e39', mit: '#2ce8f5', name: 'РИКОШЕТ' },
    yula: { id: 'yula', sx: 292, sy: 398, small: 1, hat: 'pom', hatc: '#ffffff', hat2: '#c0cbdc', hair: '#feae34', coat: '#0099db', coat2: '#124e89', scarf: '#fee761', pants: '#262b44', boots: '#ffffff', mit: '#fee761', braids: 1, skates: 1, name: 'ЮЛА' }
  };
  var RKKEEP = ['val', 'val', 'rik', 'yula'];
  /* Реплики. Всё, что ребята кричат, лежит здесь */
  var RKSAY = {
    m5: [['push', 'Пять подряд!'], ['val', 'Рука пошла.'], ['yula', 'Ещё! Ещё!']],
    m10: [['yula', 'ДЕСЯТЬ!'], ['rik', 'Вот это да!'], ['sht', 'Десять... Ну-ну.']],
    m15: [['push', 'ПЯТНАДЦАТЬ!!!'], ['yula', 'Такого двор не видел!'], ['sht', 'Так. Это уже серьёзно.']],
    tie: [['sht', 'Сравнял. Ещё одна, и дощечка твоя.']],
    beat: [['sht', 'Ладно. Дощечка твоя.'], ['yula', 'Штангу побили!']],
    win: [['nb', 'КТО БРОСИЛ?!'], ['sht', 'Шухер!'], ['rik', 'Это был рикошет!']],
    win2: [['nb', 'ОПЯТЬ?!'], ['sht', 'Бежим!']],
    baba: [['yula', 'Я её полдня лепила!']], baba2: [['yula', 'Опять голова!']],
    gold: [['push', 'Золотая! Ба-бах!']], ice: [['val', 'Дзынь!']],
    dog: [['yula', 'Отдай шайбу!']], dog2: [['rik', 'Она её зароет!']],
    save: { val: ['Поймал!', 'Шкаф на месте.'], rik: ['Не сегодня!', 'Я знал, куда ты бросишь.'], yula: ['Поймала!', 'Уже там!'] },
    keep: { val: 'Я в ворота!', rik: 'Теперь я!', yula: 'Меня не пробьёшь!' },
    cut: [['sht', 'Эх. Бывает.']], hot: [['val', 'Голова кипела.']], lamp: [['sht', 'Фонарь. По домам.']]
  };
  var RKLVL = ['', 'МИШЕНИ КАЧАЮТСЯ', 'СНЕЖОК ЕДЕТ ПО ПЕРЕКЛАДИНЕ', 'МИШЕНИ МЕНЬШЕ. БЕРЕГИСЬ СОБАКИ', 'ДВЕ ЕДУТ ПО ПЕРЕКЛАДИНЕ', 'ЕЩЁ БЫСТРЕЕ'];

  function rkTX(t, time) {
    var d = time - (t.t0 || 0);
    if (t.mv === 'sway') return t.x0 + t.amp * Math.sin(d * 6.2832 / t.per + t.ph);
    if (t.mv === 'ride') { var sp = t.hi - t.lo, u = (d * t.v + t.ph) % (2 * sp); return t.lo + (u < sp ? u : 2 * sp - u); }
    return t.x0;
  }
  function rkGX(q, time) { var g = q.gk; if (!g) return -999; var sp = g.hi - g.lo, u = ((time - g.t0) * g.v + g.ph) % (2 * sp); return g.lo + (u < sp ? u : 2 * sp - u); }
  function rkTarget(q, k, mv, x0, o) {
    var L = Math.min(q.lv, 6), hw = k === 'snow' ? RKHS[L] : RKHC[L], t = { k: k, mv: mv, x0: x0, hw: hw, up: true, f: 0, pop: 0.3, gold: false, t0: q.T, low: mv !== 'ride' && mv !== 'top', amp: 0, per: 1, ph: 0, lo: 0, hi: 0, v: 0 };
    for (var a in (o || {})) t[a] = o[a];
    t.y = mv === 'sway' ? 86 : mv === 'still' ? RKGY - Math.round(1.3 * t.hw) - 1 : k === 'snow' ? RKBAR - t.hw : RKBAR - Math.round(1.3 * t.hw);
    return t;
  }
  // раскладка мишеней на очередные 5 бросков. Чем дальше, тем сложнее
  function rkLayout(q) {
    var L = q.lv, r = q.rnd, a = [], s = L <= 4 ? 1 : Math.min(1.9, 1 + 0.15 * (L - 4)), sp = 116, i;
    function T(k, mv, x0, o) { var t = rkTarget(q, k, mv, x0, o); a.push(t); return t; }
    q.gk = null;
    if (L === 0) { T('can', 'still', 106); T('can', 'still', 214); }
    else if (L === 1) { T('can', 'sway', 126, { amp: 12, per: 2.6 }); T('can', 'sway', 194, { amp: 12, per: 2.6, ph: 3.1416 }); T('snow', 'top', 101); }
    else if (L === 2) { T('can', 'still', 104); T('can', 'still', 216); T('snow', 'ride', 0, { lo: 102, hi: 218, v: 30, ph: r() * sp }); }
    else if (L === 3) { T('can', 'sway', 160, { amp: 26, per: 2.4 }); T('can', 'still', r() < 0.5 ? 104 : 216); T('snow', 'ride', 0, { lo: 102, hi: 218, v: 42, ph: r() * sp }); }
    else {
      var p0 = r() * sp; T('snow', 'ride', 0, { lo: 102, hi: 218, v: 46 * s, ph: p0 }); T('can', 'ride', 0, { lo: 102, hi: 218, v: 38 * s, ph: p0 + sp });
      T('can', 'sway', 160, { amp: 30, per: 2 / s, ph: r() * 6 }); if (L >= 5) T('can', 'still', r() < 0.5 ? 104 : 216);
    }
    if (L >= 2) { var id = RKKEEP[Math.min(RKKEEP.length - 1, L - 2)]; q.gk = { id: id, lo: 112, hi: 208, v: Math.min(62, L === 2 ? 22 : L === 3 ? 28 : L === 4 ? 34 : 40 * s), ph: r() * 96, t0: q.T, say: 0 }; }
    if (L >= 1 && r() < (q.goldN ? 0.4 : 0.75)) { var cs = a.filter(function (t) { return t.k === 'can'; }); if (cs.length) cs[Math.floor(r() * cs.length)].gold = true; }
    if (L >= 1 && !q.ice.up && r() < 0.6) { q.ice.up = true; q.ice.pop = 0.4; }
    if (!q.baba.up) { q.baba.up = true; q.baba.pop = 0.4; q.baba.f = 0; }
    q.dogOn = L >= 3; if (q.dogOn && !q.dog.on) q.dog.next = Math.min(q.dog.next, L === 3 ? 1.2 : 3);
    q.tg = a; q.px = RKPX[L % RKPX.length]; q.lvN = 0;
  }
  function rkNew(o) {
    o = o || {}; var lim = o.limit || 60, q = { T: 0, left: lim, limit: lim, heat: 0, breath: 0, wasFull: false, over: 0, breathing: false, held: false, fx: 160, mv: 0, sp: 0, ax: 160, px: 160, started: false,
      puck: { s: 'ready', t: 0 }, n: 0, best: 0, abest: 0, aHits: 0, free: 0, tries: [], tryN: 1, maxTries: o.tries || 2, untilCut: o.untilCut !== false, lv: 0, lvN: 0, maxLv: 0,
      shots: 0, hits: 0, ideal: 0, hotCuts: 0, missCuts: 0, gold: 0, goldN: 0, babaN: 0, iceN: 0, windows: 0, saves: 0, dogs: 0, changes: 0, resets: 0, ms: {},
      tg: [], gk: null, dogOn: false, dog: { on: false, x: -40, dir: 1, sit: 0, sitAt: null, next: 4, has: false, n: 0 }, baba: { up: true, f: 0, pop: 0 }, ice: { up: false, f: 0, pop: 0 }, win: { broken: 0, t: 0 },
      parts: [], fl: [], bub: [], msg: null, ph: 'play', phT: 0, endT: 0, shake: 0, cheer: 0, why: '',
      rec: o.rec || 0, sht: o.shtRec || RKSHT, beat: false, tied: false, rnd: o.rnd || Math.random, ev: o.ev || null, sim: o.sim ? 1 : 0 };
    q.wasBeat = q.rec > q.sht; rkLayout(q); return q;
  }
  function rkEv(q, k, x) { if (q.ev) q.ev(k, x); }
  function rkSpread(q) { var b = Math.min(1, q.breath), e = 1 - (1 - b) * (1 - b); return Math.max(0.008, (0.05 + q.heat * 0.5) * (1 - 0.85 * e * (1 - 0.6 * q.heat))); }
  function rkAim(q) { return Math.atan2(q.ax - q.px, RKSY - RKGY); }
  function rkAx(fx) { return Math.max(22, Math.min(298, fx)); }
  function rkStartTry(q) {
    q.tryN = q.tries.length + 1; q.n = 0; q.abest = 0; q.aHits = 0; q.free = 0; q.lv = 0; q.left = q.limit; q.started = false; q.ms = {}; q.tied = false; q.msg = null; q.bub = []; q.why = '';
    q.breath = 0; q.over = 0; q.wasFull = false; q.breathing = false; q.held = false; q.puck = { s: 'ready', t: 0 }; q.dog.on = false; q.dog.has = false; q.dog.next = 4; q.ice.up = false; q.baba.up = false; q.win.t = 0;
    rkLayout(q); q.ph = 'play';
  }
  function rkDown(q, x) {
    if (q.ph === 'next') { if (q.phT < 1.9) rkStartTry(q); return; }
    if (q.ph !== 'play') return; q.held = true; q.started = true; q.fx = x; q.mv = 0; q.sp = 0; q.ax = rkAx(x);
  }
  function rkMove(q, x, y) { if (!q.held) return; q.mv += Math.abs(x - q.fx) + Math.abs(y || 0); q.fx = x; q.ax = rkAx(x); }
  function rkUp(q) { if (!q.held) return; q.held = false; if (q.ph === 'play' && q.puck.s === 'ready') rkShoot(q); }
  function rkCancel(q) { q.held = false; }
  function rkMsg(q, t, c, sub, l) { q.msg = { t: t, c: c, sub: sub || '', l: l || 1.5 }; }
  function rkBub(q, who, text, l) { for (var i = q.bub.length - 1; i >= 0; i--) if (q.bub[i].who === who) q.bub.splice(i, 1); q.bub.push({ who: who, text: text, l: l || 1.8 }); }
  function rkTalk(q, key) { var a = RKSAY[key] || []; for (var i = 0; i < a.length; i++) if (!q.gk || q.gk.id !== a[i][0]) rkBub(q, a[i][0], a[i][1], 2 + i * 0.25); }
  function rkBurst(q, x, y, n, cols, sp) { for (var i = 0; i < n; i++) q.parts.push({ x: x, y: y, vx: (q.rnd() - 0.5) * (sp || 150), vy: -40 - q.rnd() * 130, l: 0.45 + q.rnd() * 0.25, c: cols[i % cols.length] }); }
  function rkShoot(q) {
    var b = Math.min(1, q.breath), withBreath = b >= 0.5, sp = rkSpread(q), a = rkAim(q), ang = a + (q.rnd() * 2 - 1) * sp, dy = RKSY - RKGY, spx = Math.tan(sp) * dy / Math.cos(a), X = q.px + Math.tan(ang) * dy;
    var T = Math.sqrt(dy * dy + (X - q.px) * (X - q.px)) / RKFLY, pre = rkFind(q, X, q.T + T);
    q.shots++; q.lvN++;
    q.puck = { s: 'fly', t: 0, T: T, x0: q.px, y0: RKSY, x1: X, y1: pre.y, hot: q.heat >= RKHOT, ideal: spx <= 14 && withBreath, breath: withBreath };
    q.breath = 0; q.over = 0; q.wasFull = false; q.breathing = false; rkEv(q, 'shot');
  }
  // во что прилетит шайба с концом линии X в момент time. Мишени, вратарь и собака двигаются, поэтому решает момент
  function rkFind(q, X, time) {
    var i, best = 99, hit = null, kind = '', inNet = X > RKNL + 2 && X < RKNR - 2, y = inNet ? RKGY - 14 : RKGY - 74;
    for (i = 0; i < q.tg.length; i++) { var t = q.tg[i], d = Math.abs(X - rkTX(t, time)); if (t.up && d <= t.hw + 3 && d < best) { best = d; hit = t; } }
    if (hit) { kind = 'tg'; y = hit.y; }
    else if (Math.abs(X - RKWIN.x) <= RKWIN.hw) { kind = 'win'; y = RKWIN.y; }
    else if (q.ice.up && Math.abs(X - RKICE.x) <= RKICE.hw + 3) { kind = 'ice'; y = RKICE.y; }
    else if (q.baba.up && Math.abs(X - RKBABA.x) <= RKBABA.hw + 2) { kind = 'baba'; y = RKBABA.y; }
    var low = hit ? hit.low : (!kind && inNet), block = '';
    if (low && q.dog.on && !q.dog.has && Math.abs(X - q.dog.x) <= 14) { block = 'dog'; y = RKDOGY - 10; }
    else if (low && q.gk && Math.abs(X - rkGX(q, time)) <= 15) { block = 'save'; y = RKGY - 26; }
    return { hit: hit, kind: kind, block: block, inNet: inNet, y: y };
  }
  function rkScore(q, pts, p, name) {
    var old = q.n, m; q.n += pts; if (q.n > q.abest) q.abest = q.n; if (q.n > q.best) q.best = q.n; q.aHits++; if (p.ideal) q.ideal++;
    rkMsg(q, pts > 1 ? 'ЗОЛОТАЯ БАНКА: +2' : name || (p.ideal ? 'ИДЕАЛЬНО' : 'СБИЛ'), pts > 1 || p.ideal ? '#fee761' : '#63c74d', name ? '' : p.ideal ? 'УЗКАЯ ЛИНИЯ И ВЫДОХ' : '', 1.1);
    for (m = 5; m <= 15; m += 5) if (old < m && q.n >= m && !q.ms[m]) { q.ms[m] = 1; q.cheer = 1.6; q.heat = Math.min(0.6, q.heat + 0.1); rkTalk(q, 'm' + m); rkEv(q, 'cheer', m); rkMsg(q, m + ' ПОДРЯД', '#fee761', 'ДВОР ШУМИТ: ДЫШИ', 1.4); }
    if (!q.wasBeat && !q.beat) {
      if (q.n > q.sht) { q.beat = true; q.cheer = 2.2; rkTalk(q, 'beat'); rkEv(q, 'beat'); rkMsg(q, 'РЕКОРД ШТАНГИ ПОБИТ', '#fee761', 'ДОЩЕЧКА ТВОЯ', 2); }
      else if (q.n === q.sht && !q.tied) { q.tied = true; rkTalk(q, 'tie'); }
    }
  }
  function rkEndTry(q, title, why, key) {
    q.tries.push(q.abest); q.ph = 'cut'; q.phT = 1.9; q.held = false; q.why = why; rkMsg(q, title, '#feae34', why, 1.9); if (key) rkTalk(q, key);
  }
  function rkCut(q, why, kind) {
    if (kind === 'hot') q.hotCuts++; else q.missCuts++; q.shake = 0.25; rkEv(q, 'cut');
    var key = kind === 'hot' ? 'hot' : kind === 'miss' ? 'cut' : '';
    if (!q.untilCut) { rkMsg(q, q.n > 0 ? 'СЕРИЯ ОБОРВАЛАСЬ' : kind === 'hot' ? 'НЕ В СЧЁТ' : 'МИМО', '#feae34', why); if (q.n > 2 && key) rkTalk(q, key); q.n = 0; return; }
    if (q.n === 0 && q.aHits === 0 && q.free < RKFREE && kind !== 'win') { q.free++; rkMsg(q, kind === 'hot' ? 'НЕ В СЧЁТ' : 'МИМО', '#feae34', why + '. ' + (q.free < RKFREE ? 'ПРИСТРЕЛКА' : 'ПОСЛЕДНЯЯ ПРИСТРЕЛКА')); return; }
    rkEndTry(q, q.n > 0 ? 'СЕРИЯ ОБОРВАЛАСЬ' : 'ПОПЫТКА СГОРЕЛА', why, key);
  }
  function rkLand(q) {
    var p = q.puck, X = p.x1, r = rkFind(q, X, q.T), t = r.hit, tx, i;
    q.puck = { s: 'wait', t: 0.32 };
    if (!p.breath) q.heat = Math.min(1, q.heat + 0.14);
    if (r.block === 'dog') { q.dogs++; q.dog.has = true; q.dog.sit = 0; q.dog.sitAt = null; q.heat = Math.min(1, q.heat + 0.34); rkEv(q, 'bark'); rkTalk(q, q.dogs > 1 ? 'dog2' : 'dog'); return rkCut(q, 'СОБАКА УНЕСЛА ШАЙБУ', 'dog'); }
    if (r.block === 'save') { q.saves++; q.gk.say = 1.2; q.heat = Math.min(1, q.heat + 0.34); rkEv(q, 'save'); rkBub(q, 'gk', RKSAY.save[q.gk.id][q.saves % 2], 1.5); return rkCut(q, 'ВРАТАРЬ ПОЙМАЛ', 'save'); }
    if (r.kind === 'win') {
      q.windows++; q.win.broken++; q.win.t = 2.6; q.heat = Math.min(1, q.heat + 0.5); rkEv(q, 'glass'); rkBurst(q, RKWIN.x, RKWIN.y, 14, ['#fee761', '#ffffff', '#8be9fd'], 190); rkTalk(q, q.win.broken > 1 ? 'win2' : 'win');
      return rkCut(q, 'ОКНО СОСЕДА', 'win');
    }
    if (r.kind === 'tg') {
      tx = rkTX(t, q.T); t.up = false; t.f = 0.6; t.fx = tx; q.hits++; rkEv(q, t.gold ? 'gold' : t.k);
      if (t.k === 'can') { q.fl.push({ k: 'can', gold: t.gold, x: tx, y: t.y, vx: (tx < 160 ? -1 : 1) * (60 + q.rnd() * 50), vy: -150, l: 0.9, s: t.hw }); rkBurst(q, tx, t.y, t.gold ? 14 : 7, t.gold ? ['#fee761', '#ffffff', '#feae34'] : ['#feae34', '#c0cbdc']); }
      else rkBurst(q, tx, t.y, 11, ['#ffffff', '#dfe9f5']);
      if (t.gold) { q.gold++; q.goldN++; if (!p.hot) rkTalk(q, 'gold'); }
      if (p.hot) return rkCut(q, 'ГОЛОВА КИПЕЛА', 'hot');
      return rkScore(q, t.gold ? 2 : 1, p);
    }
    if (r.kind === 'ice') {
      q.ice.up = false; q.ice.f = 0.7; q.iceN++; q.hits++; rkEv(q, 'ice'); rkBurst(q, RKICE.x, RKICE.y, 10, ['#8be9fd', '#ffffff'], 90); q.fl.push({ k: 'ice', x: RKICE.x, y: RKICE.y, vx: 0, vy: 0, l: 0.5 });
      if (p.hot) return rkCut(q, 'ГОЛОВА КИПЕЛА', 'hot');
      q.heat = 0; rkTalk(q, 'ice'); rkScore(q, 1, p, 'СОСУЛЬКА: ГОЛОВА ОСТЫЛА'); return;
    }
    if (r.kind === 'baba') {
      q.baba.up = false; q.baba.f = 1; q.babaN++; q.hits++; rkEv(q, 'baba'); rkBurst(q, RKBABA.x, 62, 12, ['#ffffff', '#dfe9f5'], 120);
      q.fl.push({ k: 'head', x: RKBABA.x, y: 62, vx: 46, vy: -120, l: 1.1 }); q.fl.push({ k: 'bucket', x: RKBABA.x, y: 54, vx: -70, vy: -190, l: 1.1 });
      if (p.hot) return rkCut(q, 'ГОЛОВА КИПЕЛА', 'hot');
      rkTalk(q, q.babaN > 1 ? 'baba2' : 'baba'); rkScore(q, 1, p, 'БАБА БЕЗ ГОЛОВЫ'); return;
    }
    q.heat = Math.min(1, q.heat + 0.34);
    rkCut(q, r.inNet ? 'МИМО МИШЕНИ' : 'МИМО ВОРОТ', p.hot ? 'hot' : 'miss');
  }
  // один шаг: вынесен отдельно, чтобы его могла гонять автопроверка
  function rkStep(q, dt) {
    var p = q.puck, i, d = q.dog; q.T += dt; if (q.shake > 0) q.shake -= dt; if (q.cheer > 0) q.cheer -= dt; if (q.msg && (q.msg.l -= dt) <= 0) q.msg = null; if (q.win.t > 0) q.win.t -= dt;
    for (i = q.parts.length - 1; i >= 0; i--) { var w = q.parts[i]; w.l -= dt; w.x += w.vx * dt; w.y += w.vy * dt; w.vy += 420 * dt; if (w.l <= 0) q.parts.splice(i, 1); }
    for (i = q.fl.length - 1; i >= 0; i--) { var f = q.fl[i]; f.l -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 520 * dt; if (f.l <= 0) q.fl.splice(i, 1); }
    for (i = q.bub.length - 1; i >= 0; i--) if ((q.bub[i].l -= dt) <= 0) q.bub.splice(i, 1);
    for (i = 0; i < q.tg.length; i++) { if (q.tg[i].f > 0) q.tg[i].f -= dt; if (q.tg[i].pop > 0) q.tg[i].pop -= dt; }
    if (q.baba.pop > 0) q.baba.pop -= dt; if (q.baba.f > 0) q.baba.f -= dt; if (q.ice.pop > 0) q.ice.pop -= dt; if (q.gk && q.gk.say > 0) q.gk.say -= dt;
    // собака: бежит через каток, иногда садится перед воротами. Схватила шайбу: уносит
    if (d.on) {
      if (d.sit > 0) d.sit -= dt;
      else { d.x += d.dir * (d.has ? 150 : 92) * dt; if (d.sitAt != null && (d.dir > 0 ? d.x >= d.sitAt : d.x <= d.sitAt)) { d.sit = 1.3; d.sitAt = null; } if (d.x < -44 || d.x > RKW + 44) { d.on = false; d.has = false; d.next = 4.5 + q.rnd() * 4.5; } }
    } else if (q.dogOn && q.ph === 'play' && q.started && (d.next -= dt) <= 0) { d.on = true; d.n++; d.dir = q.rnd() < 0.5 ? 1 : -1; d.x = d.dir > 0 ? -40 : RKW + 40; d.sit = 0; d.has = false; d.sitAt = q.rnd() < 0.45 ? 116 + q.rnd() * 88 : null; rkEv(q, 'bark'); }
    if (q.ph === 'end') { q.endT -= dt; if (q.endT <= 0) q.ph = 'done'; return; }
    if (q.ph === 'cut') { q.phT -= dt; if (q.phT <= 0) { if (q.tries.length < q.maxTries) { q.ph = 'next'; q.phT = 2.6; q.msg = null; } else { q.ph = 'end'; q.endT = 1.3; rkEv(q, 'end'); } } return; }
    if (q.ph === 'next') { q.phT -= dt; if (q.phT <= 0) rkStartTry(q); return; }
    if (q.ph !== 'play') return;
    if (q.started) q.left -= dt;
    // выдох: палец держится ровно. Голова остывает только так
    if (q.held && p.s === 'ready') {
      q.sp = q.sp * 0.75 + (q.mv / dt) * 0.25; q.mv = 0; var rate = Math.max(0, Math.min(1, 1 - (q.sp - 25) / 90));
      if (q.sp > 140) { q.breath = Math.max(0, q.breath - 2 * dt); q.wasFull = false; q.over = 0; q.breathing = false; }
      else if (q.wasFull) { q.over += dt; q.breath = q.over <= RKTOP ? 1 : Math.max(0.5, 1 - (q.over - RKTOP) * 0.5); q.breathing = false; }
      else if (rate > 0.05) { q.breathing = true; q.breath += rate * dt / RKBT; q.heat = Math.max(0, q.heat - 0.08 * rate * dt);
        if (q.breath >= 1) { q.breath = 1; q.wasFull = true; q.over = 0; q.heat = Math.max(0, q.heat - 0.3); rkEv(q, 'full'); } }
      else q.breathing = false;
    } else { q.breath = Math.max(0, q.breath - 3 * dt); q.wasFull = false; q.over = 0; q.breathing = false; q.mv = 0; }
    if (p.s === 'fly') { p.t += dt; if (p.t >= p.T) rkLand(q); }
    else if (p.s === 'wait') { p.t -= dt; if (p.t <= 0) {
      if (q.lvN >= RKEACH) { q.lv++; if (q.lv > q.maxLv) q.maxLv = q.lv; rkLayout(q); q.changes++; rkEv(q, 'change'); if (q.gk && q.lv >= 2 && q.lv !== 3 && q.lv <= 5) { rkBub(q, 'gk', RKSAY.keep[q.gk.id], 1.8); q.gk.say = 1.2; } if (!q.msg || q.msg.l < 0.4) rkMsg(q, 'СЛОЖНЕЕ', '#2ce8f5', q.lv === 2 ? 'ВРАТАРЬ В ВОРОТАХ' + '. ' + RKLVL[2] : RKLVL[Math.min(q.lv, RKLVL.length - 1)], 1.7); }
      else { var any = false; for (i = 0; i < q.tg.length; i++) if (q.tg[i].up) any = true; if (!any) { for (i = 0; i < q.tg.length; i++) { q.tg[i].up = true; q.tg[i].pop = 0.3; q.tg[i].gold = false; } q.resets++; } }
      q.puck = { s: 'ready', t: 0 }; } }
    if (q.left <= 0 && q.puck.s === 'ready' && q.ph === 'play') { rkEndTry(q, 'ФОНАРЬ МИГНУЛ', q.untilCut ? 'СЕРИЯ В ЗАЧЁТ' : 'ЛУЧШАЯ СЕРИЯ В ЗАЧЁТ', 'lamp'); }
  }
  /* боты для автопроверки.
     calm: целится в мишень, ждёт полный выдох и момент (мишень придёт под линию, вратарь и собака не мешают).
     mid: целится неточно, бросает с половины выдоха, момент не выбирает. rush: целится, но бросает сразу. wild: бросает в середину ворот.
     window: целится в окно соседа. */
  function rkBot(q, style, b) {
    if (q.ph !== 'play' || q.puck.s !== 'ready') { b.t = null; return; }
    var i, t, ok = [], T = (RKSY - RKGY) / RKFLY;
    if (!q.held) {
      if (b.wait > 0) { b.wait--; return; }
      b.t = null; b.sp = null; b.hold = 0;
      if (style === 'window') b.ax = RKWIN.x;
      else if (style === 'wild') b.ax = 160;
      else {
        for (i = 0; i < q.tg.length; i++) if (q.tg[i].up) ok.push(q.tg[i]);
        var hi = ok.filter(function (t) { return !t.low; }), gold = ok.filter(function (t) { return t.gold; });
        if (style === 'calm' && q.baba.up && (q.gk || q.rnd() < 0.3)) b.sp = 'baba';
        else if (style === 'calm' && q.ice.up && q.rnd() < 0.5) b.sp = 'ice';
        else if (gold.length && q.rnd() < 0.7) b.t = gold[0];
        else if (style === 'calm' && q.gk && hi.length) b.t = hi[Math.floor(q.rnd() * hi.length)];
        else if (ok.length) b.t = ok[Math.floor(q.rnd() * ok.length)];
        t = b.t; b.ax = b.sp === 'baba' ? RKBABA.x : b.sp === 'ice' ? RKICE.x : !t ? 160 : t.mv === 'ride' ? t.lo + (t.hi - t.lo) * (0.25 + q.rnd() * 0.5) : t.x0;
        if (style === 'mid') b.ax += (q.rnd() - 0.5) * 20;
      }
      rkDown(q, b.ax); return;
    }
    b.hold = (b.hold || 0) + 1;
    if (style === 'rush') { if (q.breath >= 0.12) rkUp(q); return; }
    if (style === 'mid') { if (q.heat >= 0.4 ? q.wasFull : q.breath >= 0.55) rkUp(q); return; }
    if (!q.wasFull) return;
    if (style !== 'calm') { rkUp(q); return; }
    t = b.t; var tf = Math.sqrt(Math.pow(RKSY - RKGY, 2) + Math.pow(q.ax - q.px, 2)) / RKFLY, at = q.T + tf, good = true;
    if (t) {
      if (!t.up) good = false; else if (Math.abs(rkTX(t, at) - q.ax) > Math.max(1.5, t.hw - 1.5)) good = false;
      if (t.low && q.gk && Math.abs(rkGX(q, at) - q.ax) < 21) good = false;
      if (t.low && q.dog.on) good = false;
    }
    if (good) { rkUp(q); return; }
    if (q.over > RKTOP - 0.12 || b.hold > 420) { rkCancel(q); b.wait = 2; }
  }
  function rekordSim(n, style, o) {
    o = o || {}; var out = { n: 0, hung: 0, best: 0, sumBest: 0, sumTry: 0, tries: 0, shots: 0, hits: 0, ideal: 0, hotCuts: 0, missCuts: 0, changes: 0, resets: 0, cans: 0, snows: 0, gold: 0, baba: 0, ice: 0, windows: 0, saves: 0, dogs: 0, dogRuns: 0, maxLv: 0, sumLv: 0, cheers: 0, beats: 0, sec: 0 }, g, i;
    for (g = 0; g < n; g++) {
      var q = rkNew({ sim: 1, limit: o.limit, tries: o.tries, untilCut: o.untilCut, shtRec: o.shtRec, ev: function (k) { if (k === 'can') out.cans++; if (k === 'snow') out.snows++; if (k === 'cheer') out.cheers++; if (k === 'beat') out.beats++; } }), b = {};
      for (i = 0; i < 60 * 400 && q.ph !== 'done'; i++) { rkBot(q, style || 'calm', b); rkStep(q, 1 / 60); }
      out.n++; if (q.ph !== 'done') out.hung++; out.best = Math.max(out.best, q.best); out.sumBest += q.best; out.tries += q.tries.length; for (i = 0; i < q.tries.length; i++) out.sumTry += q.tries[i];
      out.shots += q.shots; out.hits += q.hits; out.ideal += q.ideal; out.hotCuts += q.hotCuts; out.missCuts += q.missCuts; out.changes += q.changes; out.resets += q.resets; out.gold += q.gold; out.baba += q.babaN; out.ice += q.iceN;
      out.windows += q.windows; out.saves += q.saves; out.dogs += q.dogs; out.dogRuns += q.dog.n; out.maxLv = Math.max(out.maxLv, q.maxLv); out.sumLv += q.maxLv; out.sec += q.T;
    }
    return out;
  }

  /* ---------- рисунок ---------- */
  function rkPen(c) {
    function B(col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
    function D(col, cx, cy, rx, ry) { c.fillStyle = col; for (var dy = -ry; dy <= ry; dy++) { var w = Math.round(rx * Math.sqrt(1 - (dy * dy) / ((ry + 0.5) * (ry + 0.5)))); if (w > 0) c.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1); } }
    return { B: B, D: D };
  }
  /* Хоккеист: код героя из игры без изменений (drawHockeyPlayer, тот же, что рисует spr.me) */
  function rkHockeyPlayer(c, x, y, path, frame, shoot) {
    function R(col, rx, ry, w, h) { c.fillStyle = col; c.fillRect(x + rx, y + ry, w, h); }
    var K = RKOUT, bob = frame === 1 ? 1 : 0, by = bob, sx = shoot ? 4 : 0;
    for (var i = 0; i < 12; i++) R('#b86f50', 17 + sx + Math.floor(i * 0.6), 15 + by + i, 2, 1);
    R(K, 23 + sx, 26 + by, 7, 4); R('#feae34', 24 + sx, 27 + by, 5, 2);
    var legs = frame === 0 ? [[3, 0], [11, 0]] : [[5, -1], [9, 0]];
    legs.forEach(function (l) { var lx = l[0], ly = 24 + l[1]; R(K, lx - 1, ly, 6, 6); R('#ffffff', lx, ly, 4, 5); R(path.jersey, lx, ly + 2, 4, 1); R(K, lx - 1, ly + 5, 8, 3); R('#c0cbdc', lx - 1, ly + 8, 9, 1); });
    R(K, 2, 19 + by, 13, 7); R('#262b44', 3, 19 + by, 11, 6); R('#3a4466', 3, 19 + by, 11, 1);
    R(K, 1, 9 + by, 15, 11); R(path.jersey, 2, 10 + by, 13, 9); R(path.jerseyDark, 2, 10 + by, 2, 9); R(path.trim, 2, 16 + by, 13, 2);
    R(K, 11, 11 + by, 8 + sx, 6); R(path.jersey, 12, 12 + by, 4 + sx, 4); R('#262b44', 15 + sx, 12 + by, 3, 4);
    R(K, 3, 0 + by, 11, 10); R('#f4f4f4', 4, 1 + by, 9, 5); R(path.jersey, 4, 3 + by, 9, 1); R('#c0cbdc', 4, 5 + by, 4, 3); R('#f2c9a0', 8, 6 + by, 5, 3); R(K, 11, 6 + by, 1, 1); R('#2ce8f5', 9, 5 + by, 5, 1);
  }
  function rkHero(shoot) { var c = document.createElement('canvas'); c.width = 38; c.height = 36; rkHockeyPlayer(c.getContext('2d'), 2, 3, { jersey: '#e43b44', jerseyDark: '#9e2835', trim: '#ffffff' }, 0, shoot); return c; }
  /* Фигурка двора: код из minigames/dvor-next.js (dvKid) без изменений */
  function rkKid(p, k, t, say) {
    var B = p.B, D = p.D, s = k.big ? 1 : 0, sm = k.small ? 1 : 0, bw = 12 + s * 2 - sm * 2, x0 = Math.round(k.x - bw / 2), y = k.y;
    var legs = 5 + s - sm * 2, coatH = 12 + s * 2 - sm * 2, hw = 10 + s - sm, hh = 9 + s - sm, bob = Math.sin(t * 2.1 + k.ph) > 0.55 ? 1 : 0, blink = ((t + k.ph * 3) % 3.4) < 0.13;
    var coatTop = y - 4 - legs - coatH, headTop = coatTop - hh + 1 - bob, hx = Math.round(k.x - hw / 2), ey = headTop + 4 + s;
    D('rgba(58,68,102,.3)', k.x, y, bw / 2 + 3, 2);
    if (k.stick) { B('#b86f50', x0 - 4, coatTop + 5, 1, y - coatTop - 6); B('#262b44', x0 - 9, y - 2, 6, 2); }
    B(k.boots, x0 + 1, y - 4, 4 + s, 4); B(k.boots, x0 + bw - 5 - s, y - 4, 4 + s, 4);
    if (k.skates) { B('#8b9bb4', x0, y, 6, 1); B('#8b9bb4', x0 + bw - 6, y, 6, 1); }
    B(k.pants, x0 + 2, y - 4 - legs, 3 + s, legs); B(k.pants, x0 + bw - 5 - s, y - 4 - legs, 3 + s, legs);
    B(k.coat2, x0 - 2, coatTop + 1, 3, coatH - 4); B(k.mit, x0 - 2, coatTop + coatH - 3, 3, 3);
    if (say) { var wv = Math.floor(t * 6) % 2; B(k.coat2, x0 + bw - 1 + wv, coatTop - 5, 3, 8); B(k.mit, x0 + bw - 1 + wv, coatTop - 8, 3, 3); }
    else { B(k.coat2, x0 + bw - 1, coatTop + 1, 3, coatH - 4); B(k.mit, x0 + bw - 1, coatTop + coatH - 3, 3, 3); }
    B(k.coat, x0, coatTop, bw, coatH); B(k.coat2, x0, coatTop + coatH - 2, bw, 2); B(k.coat2, Math.round(k.x), coatTop + 2, 1, coatH - 4);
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
  /* Собака: код из minigames/dvor-next.js (dvDog) без изменений */
  function rkDog(c, p, d, t) {
    var B = p.B, D = p.D, x = Math.round(d.x), y = Math.round(d.y - d.jump), col = '#b86f50', dk = '#733e39', wag = Math.floor(t * (d.run ? 10 : 6)) % 2, f = Math.floor(t * 9) % 2;
    D('rgba(58,68,102,.3)', x, Math.round(d.y), 9, 2);
    c.save(); c.translate(x, 0); c.scale(d.dir, 1);
    if (d.run || d.jump > 0) {
      B(col, -8, y - 10, 14, 5); B(dk, -5, y - 10, 5, 2); B('#ffffff', 3, y - 7, 3, 2);
      B(col, -7 + (f ? 1 : -1), y - 5, 2, 5); B(col, 3 + (f ? -1 : 1), y - 5, 2, 5); B(dk, -4 + (f ? -1 : 1), y - 5, 2, 4); B(dk, 1 + (f ? 1 : -1), y - 5, 2, 4);
      B(col, -10, y - 13 - wag, 2, 5); B(col, 4, y - 14, 7, 6); B('#e8b796', 9, y - 11, 4, 3); B('#181425', 12, y - 11, 1, 1); B('#181425', 8, y - 12, 1, 1); B(dk, 4, y - 16, 2, 4); B('#e43b44', 4, y - 9, 2, 2);
    } else {
      B(col, -6, y - 9, 9, 9); B(dk, -6, y - 9, 4, 3); B('#ffffff', 1, y - 7, 3, 5); B(col, -8 - wag, y - 3, 3, 2); B(col, 1, y - 3, 2, 3); B(dk, -5, y - 2, 4, 2);
      B(col, -1, y - 16, 7, 7); B('#e8b796', 4, y - 13, 4, 3); B('#181425', 7, y - 13, 1, 1); B('#181425', 3, y - 14, 1, 1); B(dk, -1, y - 18, 2, 4); B('#e43b44', -1, y - 10, 5, 1);
      if (wag && !d.wait) B('#f6757a', 5, y - 10, 2, 2);
    }
    c.restore();
  }
  // неподвижный двор: небо, дома, дом соседа, гаражи, сугробы, лёд. Рисуется один раз. Дома, гаражи и сугробы как в nightDraw и yardHouses игры
  var RKYH = [[60, 74, 30, '#1d2140', '#2a3058'], [140, 86, 36, '#241c33', '#3a2c4d'], [232, 88, 28, '#1a2a3c', '#27405a']];
  function rkBack() {
    var c = document.createElement('canvas'), x, p, B, i, r, k; c.width = RKW * 2; c.height = RKH * 2; x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); p = rkPen(x); B = p.B;
    B('#080b22', 0, 0, RKW, 44); for (i = 0; i < 14; i++) B(i % 4 ? '#8b9bb4' : '#ffffff', (i * 67 + 23) % RKW, 2 + (i * 37) % 22, 1, 1);
    RKYH.forEach(function (h, hi) { var hx = h[0], hy = 42 - h[2], cols = Math.floor((h[1] - 8) / 12), rows = Math.floor((h[2] - 4) / 11);
      B('#0c0e1e', hx - 1, hy - 1, h[1] + 2, h[2] + 1); B(h[3], hx, hy, h[1], h[2]); B(h[4], hx, hy, 3, h[2]); B('#dfe9f5', hx - 2, hy - 3, h[1] + 4, 3); B('#ffffff', hx + 6, hy - 5, 20, 2);
      for (r = 0; r < rows; r++) for (k = 0; k < cols; k++) { var wx = hx + 7 + k * 12, wy = hy + 5 + r * 11, q = (hi * 31 + r * 17 + k * 7 + r * k * 3) % 9;
        if (q < 4) { B(q === 1 ? '#feae34' : q === 3 ? '#f6ca9f' : '#fee761', wx, wy, 6, 6); B('#b86f50', wx, wy + 3, 6, 1); } else B('#0e1228', wx, wy, 6, 6); B('#0c0e1e', wx + 3, wy, 1, 6); } });
    // дом соседа: дощатая стена, крыша в снегу, труба
    B('#0c0e1e', 0, 17, 57, 60); B('#3f2832', 0, 18, 56, 58); for (i = 0; i < 6; i++) B('#2e1c26', 0, 27 + i * 9, 56, 1); B('#5d3a47', 0, 18, 56, 2);
    B('#0c0e1e', 40, 4, 10, 12); B('#5a4f66', 41, 5, 8, 11); B('#dfe9f5', 39, 3, 12, 3);
    B('#dfe9f5', 0, 12, 60, 6); B('#ffffff', 2, 10, 30, 3); B('#c0cbdc', 0, 17, 60, 1);
    // гаражи: стены, ворота, снег на крышах
    for (i = 0; i < 5; i++) { var gx = 58 + i * 54, gy = 40 + (i % 2) * 2, dk = i % 3;
      B('#12152a', gx, gy, 52, 36); B(dk === 0 ? '#3f2832' : dk === 1 ? '#253a5e' : '#3e3546', gx + 2, gy + 6, 48, 30); B('#181425', gx + 7, gy + 12, 38, 24); B(dk === 0 ? '#5d3a47' : dk === 1 ? '#3a5a80' : '#5a4f66', gx + 8, gy + 13, 36, 23);
      B('#181425', gx + 25, gy + 13, 1, 23); B('#181425', gx + 8, gy + 24, 36, 1); B('#c0cbdc', gx + 39, gy + 23, 2, 3);
      B('#dfe9f5', gx - 1, gy, 54, 5); B('#ffffff', gx + 3, gy - 2, 20, 3); B('#ffffff', gx + 29, gy - 1, 16, 2); B('#c0cbdc', gx + 40, gy + 5, 2, 4); }
    // снег за воротами и лёд ночью
    B('#c0cbdc', 0, 74, RKW, 6); B('#ffffff', 0, 72, RKW, 4); B('#dfe9f5', 20, 70, 40, 3); B('#dfe9f5', 236, 70, 50, 3);
    B('#4b5270', 0, 80, RKW, RKH - 80); B('#8b9bb4', 0, 80, RKW, 1);
    for (i = 0; i < 40; i++) B(i % 3 ? '#555c7b' : '#5f6788', (i * 67) % 290 + 14, (i * 131) % 400 + 92, 10 + (i * 7) % 20, 1);
    B('#6b4a5e', 18, RKGY, RKW - 36, 1); x.strokeStyle = 'rgba(107,74,94,.8)'; x.lineWidth = 1; x.beginPath(); x.arc(160, RKGY, 44, 0, Math.PI); x.stroke();
    x.strokeStyle = 'rgba(107,74,94,.5)'; x.beginPath(); x.arc(160, 300, 46, 0, 6.3); x.stroke(); B('#6b4a5e', 158, 298, 4, 4);
    // сугробы вдоль бортов
    for (i = 0; i < 6; i++) { var by = 96 + i * 74; B('#c0cbdc', 0, by + 4, 14, 22); B('#ffffff', 0, by, 10, 10); B('#ffffff', 2, by + 12, 8, 6); B('#c0cbdc', RKW - 14, by + 30, 14, 22); B('#ffffff', RKW - 10, by + 26, 10, 10); B('#ffffff', RKW - 10, by + 38, 8, 6); }
    B('#262b44', 0, 80, 3, RKH - 80); B('#262b44', RKW - 3, 80, 3, RKH - 80);
    return c;
  }
  function rkLampLight() {
    var c = document.createElement('canvas'), x; c.width = RKW; c.height = RKH; x = c.getContext('2d');
    var lx = 302, ly = 50, g = x.createRadialGradient(lx - 14, ly + 6, 4, lx - 60, ly + 150, 270); g.addColorStop(0, 'rgba(254,231,97,.5)'); g.addColorStop(0.5, 'rgba(254,231,97,.15)'); g.addColorStop(1, 'rgba(254,231,97,0)');
    x.fillStyle = g; x.fillRect(0, 40, RKW, RKH - 40); return c;
  }
  function rkPaint(q, c, V) {
    var x = c.getContext('2d'), tr = V.tr, i, T = q.T, sh = q.shake > 0 ? Math.round((Math.random() - 0.5) * 4) : 0;
    var lamp = q.ph === 'done' ? 0 : q.ph === 'end' ? (Math.sin(T * 38) > 0 ? 1 : 0.15) : (q.ph === 'play' && q.left < 8 && Math.sin(T * (q.left < 3 ? 26 : 12)) > 0.6) || (q.ph === 'cut' && q.why === 'СЕРИЯ В ЗАЧЁТ' && Math.sin(T * 30) > 0) ? 0.45 : 1;
    x.setTransform(2, 0, 0, 2, sh * 2, 0); x.imageSmoothingEnabled = false; x.globalAlpha = 1;
    var P = rkPen(x), B = P.B, D = P.D;
    function tx(t, px, py, cl, sz, al) { x.font = (sz || 8) + 'px "Press Start 2P", monospace'; x.textAlign = al || 'center'; x.textBaseline = 'middle'; x.fillStyle = cl; x.fillText(t, px, py); }
    function tw(t, sz) { x.font = (sz || 8) + 'px "Press Start 2P", monospace'; return Math.ceil(x.measureText(t).width); }
    function plate(t, py, cl, sz, left) { var w = tw(t, sz) + 12, px = left != null ? left : Math.round(160 - w / 2); B('rgba(14,12,24,.86)', px, py - 8, w, 16); tx(t, px + w / 2, py + 1, cl, sz || 8); return px + w; }
    /* рисунки PixelLab (19.12.2026): V.a[имя] картинка из assets (rk_*), V.a8 фигурки 3 на 3 (ленты поз лицом). Нет картинки: рисуется кодом, как раньше */
    function I(n) { var a = V.a && V.a[n]; return a && a.complete && a.naturalWidth ? a : null; }
    function fig8(id, pose, fx, fy) { var a8 = V.a8, k = id + '_me', st = a8 && a8.strip[k], fg = a8 && a8.fig.chars[k], pi = a8 ? a8.fig.poses.indexOf(pose) : -1; if (!st || !fg || pi < 0 || !st.complete || !st.naturalWidth) return false; x.drawImage(st, pi * fg.c[0], 0, fg.c[0], fg.c[1], Math.round(fx) - fg.c[2], Math.round(fy) - fg.c[3], fg.c[0], fg.c[1]); return true; }
    function can(cx0, cy0, hw, gold) { var ci = I('rk_can_' + (gold ? 'gold_' : '') + hw); if (ci) { x.drawImage(ci, cx0 - 32, cy0 - 32); if (gold) { var tk0 = Math.floor(T * 8) % 4; B('#ffffff', cx0 + hw + 2 - tk0, cy0 - Math.round(1.3 * hw) - 3 + tk0, 2, 2); B('#fee761', cx0 - hw - 4 + tk0, cy0 + 2 - tk0, 2, 2); } return; } var h = Math.round(1.3 * hw); B(RKOUT, cx0 - hw - 1, cy0 - h - 1, hw * 2 + 2, h * 2 + 2); B(gold ? '#fee761' : '#c0cbdc', cx0 - hw, cy0 - h, hw * 2, h * 2); B(gold ? '#feae34' : '#e43b44', cx0 - hw, cy0 - Math.round(h / 2), hw * 2, h); B('#ffffff', cx0 - hw, cy0 - h, Math.max(2, Math.round(hw / 2.5)), h * 2); B(gold ? '#f77622' : '#8b9bb4', cx0 - hw, cy0 - h, hw * 2, 2);
      if (gold) { var tk = Math.floor(T * 8) % 4; B('#ffffff', cx0 + hw + 2 - tk, cy0 - h - 3 + tk, 2, 2); B('#fee761', cx0 - hw - 4 + tk, cy0 + 2 - tk, 2, 2); B('#ffffff', cx0 + (tk - 2) * 2, cy0 - h - 5, 1, 3); } }
    function ball(cx0, cy0, r) { var si = I('rk_snow_' + r); if (si) { x.drawImage(si, cx0 - 32, cy0 - 32); return; } D(RKOUT, cx0, cy0, r + 1, r + 1); D('#ffffff', cx0, cy0, r, r); B('#c0cbdc', cx0 - Math.round(r / 2), cy0 + Math.round(r / 3), r, 2); }
    function kid(k, fx, fy, say, sc) { x.save(); x.translate(Math.round(fx), Math.round(fy)); x.scale(sc || 1.5, sc || 1.5); var o = {}; for (var a in k) o[a] = k[a]; o.x = 0; o.y = 0; o.ph = k.sx * 0.07; rkKid(P, o, T, say); x.restore(); }
    // двор
    var bkI = I('rk_yard'), im9; x.drawImage(bkI || V.back, 0, 0, RKW, RKH);
    // живое в окнах: телевизор, гирлянда, кот (как в игре)
    B(['#2ce8f5', '#0099db', '#8be9fd', '#3a5a80'][Math.floor(T * 5) % 4], 147 + 24, 6 + 5 + 11, 6, 6);
    var ph = Math.floor(T * 3); B('#0c0e1e', 240, 24, 40, 1); for (i = 0; i < 8; i++) B(['#e43b44', '#63c74d', '#fee761', '#2ce8f5'][(i + ph) % 4], 241 + i * 5, 25 + (i % 2), 2, 2);
    // окно соседа
    var wx = RKWIN.x - 13, wy = RKWIN.y - 13, wb = q.win.broken;
    if ((im9 = I(!wb ? 'rk_win' : q.win.t > 0 ? (Math.floor(T * 9) % 2 ? 'rk_win_man_b' : 'rk_win_man_a') : 'rk_win_planks'))) x.drawImage(im9, RKWIN.x - 32, RKWIN.y - 32); else {
    B(RKOUT, wx - 2, wy - 2, 30, 30); B('#c0cbdc', wx - 1, wy - 1, 28, 28);
    if (!wb) { B('#fee761', wx, wy, 26, 26); B('#feae34', wx, wy + 20, 26, 6); B('#f6ca9f', wx, wy, 6, 26); B('#f6ca9f', wx + 20, wy, 6, 26); B('#e8b796', wx + 5, wy, 1, 26); B('#e8b796', wx + 20, wy, 1, 26); B('#3e8948', wx + 11, wy + 13, 5, 7); B('#265c42', wx + 13, wy + 10, 2, 4); B('#b86f50', wx + 10, wy + 19, 7, 3); }
    else { B('#fee761', wx, wy, 26, 26); B('#0e1228', wx + 5, wy + 4, 16, 17); B('#0e1228', wx + 2, wy + 9, 22, 7); B('#0e1228', wx + 9, wy + 1, 7, 24); B('#ffffff', wx + 4, wy + 3, 2, 2); B('#ffffff', wx + 20, wy + 20, 2, 2); B('#ffffff', wx + 21, wy + 5, 1, 3);
      if (q.win.t > 0) { var fs = Math.floor(T * 9) % 2; B('#181425', wx + 7, wy + 9, 12, 17); B('#e8b796', wx + 8, wy + 10, 10, 9); B('#8b9bb4', wx + 8, wy + 8, 10, 3); B('#181425', wx + 10, wy + 13, 2, 2); B('#181425', wx + 14, wy + 13, 2, 2); B('#a22633', wx + 11, wy + 16, 4, 2); B('#5a6988', wx + 7, wy + 19, 12, 7); B('#e8b796', wx + 19, wy + 2 + fs * 2, 5, 5); B('#5a6988', wx + 20, wy + 7 + fs * 2, 3, 8); }
      else if (wb) { B('#b86f50', wx + 2, wy + 10, 22, 3); B('#b86f50', wx + 11, wy + 2, 3, 22); } }
    B(RKOUT, wx + 12, wy, 1, wb ? 0 : 26); B('#ffffff', wx - 3, wy + 27, 32, 3); B('#dfe9f5', wx - 1, wy + 26, 12, 1); }
    // сосулька на гараже
    B('#8be9fd', 61, 45, 3, 5); B('#ffffff', 61, 45, 1, 4); B('#8be9fd', 74, 45, 2, 4);
    if (q.ice.up && !(q.ice.pop > 0) && (im9 = I('rk_icicle'))) x.drawImage(im9, RKICE.x - 32, 25); else if (q.ice.up) { var il = q.ice.pop > 0 ? Math.round(16 * (1 - q.ice.pop / 0.4)) : 16; B(RKOUT, RKICE.x - 3, 45, 7, Math.min(il, 6) + 1); B('#8be9fd', RKICE.x - 2, 45, 5, Math.min(il, 6)); if (il > 6) { B(RKOUT, RKICE.x - 2, 51, 5, Math.min(il - 6, 6) + 1); B('#8be9fd', RKICE.x - 1, 51, 3, Math.min(il - 6, 6)); } if (il > 12) { B(RKOUT, RKICE.x - 1, 57, 3, il - 11); B('#ffffff', RKICE.x, 57, 1, il - 12); } B('#ffffff', RKICE.x - 2, 45, 1, Math.min(il, 5)); if (Math.floor(T * 2) % 3 === 0) B('#ffffff', RKICE.x + 2, 47, 1, 1); }
    // свет фонаря и сам фонарь
    x.globalAlpha = lamp; x.drawImage((bkI && I('rk_yard_light')) || V.light, 0, 0); x.globalAlpha = 1;
    if ((im9 = I(lamp > 0.5 ? 'rk_lamp_on' : 'rk_lamp_off'))) x.drawImage(im9, 266, -4); else {
    B(RKOUT, 302, 0, 5, 106); B('#3a4466', 303, 0, 2, 104); B(RKOUT, 286, 44, 20, 4); B('#3a4466', 287, 45, 18, 2); B(RKOUT, 282, 47, 12, 7); B(lamp > 0.5 ? '#fee761' : '#5a6988', 283, 49, 10, 4); if (lamp > 0.5) B('#ffffff', 285, 50, 6, 2); }
    // ворота: сетка
    var netI = I('rk_goal_net'), frmI = netI && I('rk_goal_frame'); if (frmI) x.drawImage(netI, 80, 48); else {
    x.globalAlpha = 0.72; B('#131b33', RKNL, RKBAR + 4, RKNR - RKNL, RKGY - RKBAR - 4); x.globalAlpha = 1;
    for (i = RKNL + 8; i < RKNR; i += 8) B('#3a4466', i, RKBAR + 4, 1, RKGY - RKBAR - 4); for (i = RKBAR + 12; i < RKGY; i += 8) B('#3a4466', RKNL, i, RKNR - RKNL, 1); }
    // мишени внизу и на верёвках
    var t, cx0, py;
    for (i = 0; i < q.tg.length; i++) { t = q.tg[i]; if (!t.up || !t.low) continue; cx0 = Math.round(rkTX(t, T)); py = t.y - (t.pop > 0 ? Math.round(t.pop * 20) : 0);
      if (t.mv === 'sway') { x.strokeStyle = '#c0cbdc'; x.lineWidth = 1; x.beginPath(); x.moveTo(t.x0, RKBAR + 4); x.lineTo(cx0, py - Math.round(1.3 * t.hw)); x.stroke(); }
      can(cx0, py, t.hw, t.gold); }
    // вратарь двора: кто-то из ребят. Клюшка и ловушка вратаря как в игре
    if (q.gk) { var gx = Math.round(rkGX(q, T)), gj = Math.floor(T * 9) % 2;
      var gearI = I('rk_keeper_gear'); if (gearI && fig8(q.gk.id, 'stand', gx, RKGY - 1 + gj)) x.drawImage(gearI, gx - 22, RKGY - 50 + gj); else {
      B(RKOUT, gx - 17, RKGY - 25, 4, 22); B('#b86f50', gx - 16, RKGY - 24, 2, 20); B(RKOUT, gx - 17, RKGY - 6, 20, 5); B('#b86f50', gx - 16, RKGY - 5, 18, 3);
      kid(RKKIDS[q.gk.id], gx, RKGY - 1 + gj, q.gk.say > 0);
      B(RKOUT, gx + 10, RKGY - 36, 11, 12); B('#c0cbdc', gx + 11, RKGY - 35, 9, 10); B(RKOUT, gx + 14, RKGY - 33, 4, 5); B('#8b9bb4', gx + 15, RKGY - 32, 2, 3); } }
    // стойки и перекладина, снег на перекладине
    if (frmI) x.drawImage(frmI, 80, 48); else {
    B('#9e2835', RKNL - 4, RKBAR, 4, RKGY - RKBAR); B('#9e2835', RKNR, RKBAR, 4, RKGY - RKBAR); B('#e43b44', RKNL - 4, RKBAR, RKNR - RKNL + 8, 4); B('#f6757a', RKNL - 4, RKBAR, RKNR - RKNL + 8, 1);
    B('#e8eef8', RKNL + 40, RKBAR - 2, 24, 2); B('#e8eef8', RKNR - 30, RKBAR - 2, 16, 2); }
    for (i = 0; i < q.tg.length; i++) { t = q.tg[i]; if (!t.up || t.low) continue; cx0 = Math.round(rkTX(t, T)); py = t.y - (t.pop > 0 ? Math.round(t.pop * 20) : 0);
      if (t.mv === 'ride') { B('#8b9bb4', cx0 - t.hw - 1, RKBAR - 1, t.hw * 2 + 2, 1); }
      if (t.k === 'can') can(cx0, py, t.hw, t.gold); else ball(cx0, py, t.hw); }
    // снежная баба
    var bx = RKBABA.x, bp = q.baba.pop > 0 ? Math.round(q.baba.pop * 20) : 0;
    var babaI = I(q.baba.up ? 'rk_baba' : 'rk_baba_nohead'); if (babaI) x.drawImage(babaI, bx - 32, 40 - bp); else {
    D('rgba(24,20,37,.3)', bx, 101, 14, 2); D(RKOUT, bx, 90 - bp, 12, 11); D('#ffffff', bx, 90 - bp, 11, 10); D(RKOUT, bx, 75 - bp, 9, 8); D('#ffffff', bx, 75 - bp, 8, 7); B('#dfe9f5', bx - 7, 93 - bp, 13, 2); B(RKOUT, bx - 1, 74 - bp, 2, 2); B(RKOUT, bx - 1, 79 - bp, 2, 2); B('#733e39', bx - 15, 72 - bp, 7, 1); B('#733e39', bx + 9, 70 - bp, 7, 1); B('#733e39', bx + 14, 68 - bp, 1, 3);
    if (q.baba.up) { D(RKOUT, bx, 62 - bp, 7, 6); D('#ffffff', bx, 62 - bp, 6, 5); B(RKOUT, bx - 3, 60 - bp, 2, 2); B(RKOUT, bx + 2, 60 - bp, 2, 2); B('#f77622', bx - 1, 62 - bp, 6, 2); B(RKOUT, bx - 6, 50 - bp, 12, 8); B('#5a6988', bx - 5, 51 - bp, 10, 6); B('#8b9bb4', bx - 5, 51 - bp, 10, 1); B(RKOUT, bx - 7, 56 - bp, 14, 2); } }
    // обломки и брызги
    for (i = 0; i < q.fl.length; i++) { var f = q.fl[i];
      if (f.k === 'can') { var rot = Math.floor(f.l * 12) % 2; if (rot) { B(RKOUT, f.x - 9, f.y - 7, 18, 14); B(f.gold ? '#fee761' : '#c0cbdc', f.x - 8, f.y - 6, 16, 12); B(f.gold ? '#feae34' : '#e43b44', f.x - 4, f.y - 6, 7, 12); } else can(Math.round(f.x), Math.round(f.y), f.s || 6, f.gold); }
      else if (f.k === 'head') { var hy = Math.min(f.y, 97); if ((im9 = I('rk_babahead'))) x.drawImage(im9, Math.round(f.x) - 32, Math.round(hy) - 32); else D(RKOUT, f.x, hy, 7, 6); D('#ffffff', f.x, hy, 6, 5); B('#f77622', f.x + 2, hy, 5, 2); }
      else if (f.k === 'bucket') { var uy = Math.min(f.y, 96); if ((im9 = I('rk_bucket'))) x.drawImage(im9, Math.round(f.x) - 32, Math.round(uy) - 32); else B(RKOUT, f.x - 6, uy - 4, 12, 9); B('#5a6988', f.x - 5, uy - 3, 10, 7); }
      else if (f.k === 'ice') { var iy = Math.min(f.y, 78); B('#8be9fd', f.x - 1, iy, 3, 12); B('#ffffff', f.x, iy, 1, 10); } }
    if (!q.baba.up && q.baba.f <= 0 && I('rk_babahead') && I('rk_bucket')) { x.drawImage(I('rk_babahead'), bx + 22 - 32, 97 - 32); x.drawImage(I('rk_bucket'), bx - 24 - 32, 98 - 32); }
    else if (!q.baba.up && q.baba.f <= 0) { D(RKOUT, bx + 22, 97, 7, 6); D('#ffffff', bx + 22, 97, 6, 5); B('#f77622', bx + 24, 97, 5, 2); B(RKOUT, bx - 30, 94, 12, 9); B('#5a6988', bx - 29, 95, 10, 7); B('#8b9bb4', bx - 29, 95, 2, 7); }
    for (i = 0; i < q.parts.length; i++) B(q.parts[i].c, q.parts[i].x - 1, q.parts[i].y - 1, 3, 3);
    // собака
    var d = q.dog; if (d.on) { x.save(); x.translate(Math.round(d.x), RKDOGY); x.scale(1.5, 1.5); rkDog(x, P, { x: 0, y: 0, jump: 0, dir: d.dir, run: d.sit <= 0, wait: 0 }, T); x.restore(); if (d.has) { B(RKOUT, d.x + d.dir * 17 - 4, RKDOGY - 17, 9, 5); B('#5a6988', d.x + d.dir * 17 - 3, RKDOGY - 17, 7, 2); } if (d.sit > 0 || d.n === 1 && !d.has) plate(tr(d.sit > 0 ? 'СОБАКА СЕЛА. ЖДИ' : 'СОБАКА! ЖДИ'), RKDOGY + 14, '#feae34', 6); }
    // линия броска: сужается от выдоха, расходится от горячей головы
    var p = q.puck, sx = q.px, a = rkAim(q), sp = rkSpread(q), dy = RKSY - RKGY - 2;
    if (p.s === 'ready' && q.ph === 'play') {
      var hot = q.heat * (1 - 0.85 * Math.min(1, q.breath)), jit = hot > 0.2 ? (Math.random() - 0.5) * hot * 0.05 : 0, x1 = sx + Math.tan(a - sp + jit) * dy, x2 = sx + Math.tan(a + sp + jit) * dy, xc = sx + Math.tan(a) * dy;
      var col = q.heat >= RKHOT ? '228,59,68' : q.heat >= 0.33 ? '254,174,52' : '99,199,77', al = q.held ? 1 : 0.35;
      x.fillStyle = 'rgba(' + col + ',' + (0.28 * al) + ')'; x.beginPath(); x.moveTo(sx - 2, RKSY); x.lineTo(x1, RKGY + 2); x.lineTo(x2, RKGY + 2); x.lineTo(sx + 2, RKSY); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(' + col + ',' + (0.95 * al) + ')'; x.lineWidth = 2; x.beginPath(); x.moveTo(sx, RKSY); x.lineTo(x1, RKGY + 2); x.moveTo(sx, RKSY); x.lineTo(x2, RKGY + 2); x.stroke();
      if (q.held) { B(RKOUT, xc - 1, RKGY + 4, 3, 9); B('#ffffff', xc, RKGY + 5, 1, 7); if (q.breath > 0.03) { x.strokeStyle = q.wasFull ? '#2ce8f5' : '#ffffff'; x.lineWidth = 3; x.beginPath(); x.arc(sx, RKSY, 28 - 21 * Math.min(1, q.breath), 0, 6.3); x.stroke(); } }
    }
    // ребята смотрят. Дощечка Штанги
    var jump = q.cheer > 0 ? Math.round(Math.abs(Math.sin(T * 11)) * 6) : 0, mine = q.beat || q.wasBeat, num = mine ? Math.max(q.rec, q.best) : q.sht;
    if ((im9 = I(mine ? 'rk_board_gold' : 'rk_board'))) x.drawImage(im9, 32, 204); else {
    B(RKOUT, 62, 240, 4, 30); B('#733e39', 63, 240, 2, 29); B(RKOUT, 40, 212, 48, 30); B(mine ? '#feae34' : '#b86f50', 41, 213, 46, 28); B(mine ? '#f77622' : '#733e39', 41, 238, 46, 3); B(mine ? '#fee761' : '#e4a672', 41, 213, 46, 1); }
    tx(tr(mine ? 'ТЫ' : 'ШТАНГА'), 64, 220, RKOUT, 5); tx(String(num), 64, 231, mine ? RKOUT : '#ffffff', 10); if (!im9) { B('#ffffff', 40, 210, 20, 2); B('#ffffff', 70, 211, 14, 1); }
    for (var id in RKKIDS) { var k = RKKIDS[id]; if (q.gk && q.gk.id === id) continue; var says = false; for (i = 0; i < q.bub.length; i++) if (q.bub[i].who === id) says = true; var up8 = q.cheer > 0 && (id !== 'sht' || q.beat); if (!fig8(id, up8 ? 'cheer' : 'stand', k.sx, k.sy - (id === 'sht' && !q.beat ? 0 : jump))) kid(k, k.sx, k.sy - (id === 'sht' && !q.beat ? 0 : jump), says || up8); }
    // герой и клюшка
    var him = V.hero || (p.s === 'fly' || p.s === 'wait' ? V.me1 : V.me0), hb = q.held && Math.floor(T * 3) % 2 ? 1 : 0;
    x.globalAlpha = 0.3; B('#000000', sx - 40, RKSY + 6, 34, 4); x.globalAlpha = 1;
    if (V.hero) x.drawImage(him, sx - 44, RKSY - 47 + hb, 51, 54); else x.drawImage(him, sx - 44, RKSY - 47 + hb, 57, 54);
    // шайба
    var ux = sx, uy = RKSY, show = p.s !== 'wait';
    if (p.s === 'fly') { var u = Math.min(1, p.t / p.T); ux = p.x0 + (p.x1 - p.x0) * u; uy = p.y0 + (p.y1 - p.y0) * u; B('#8b9bb4', ux - 2, uy + 4, 4, 6); }
    if (show && (q.ph === 'play' || q.ph === 'cut')) { B(RKOUT, ux - 5, uy - 3, 10, 6); if ((typeof window !== 'undefined' && typeof window.__ceGold === 'function' && window.__ceGold())) { B('#feae34', ux - 4, uy - 3, 8, 4); B('#fee761', ux - 4, uy - 3, 8, 2); B('#ffffff', ux - 2, uy - 3, 2, 1); } /* подарок первому составу: золотая шайба */ else B('#5a6988', ux - 4, uy - 3, 8, 2); }
    // снег идёт
    x.fillStyle = 'rgba(255,255,255,.85)'; for (i = 0; i < V.sn.length; i++) { var s = V.sn[i], fy = (s[1] + T * s[2]) % RKH, fx2 = s[0] + Math.sin(fy / 20 + s[3]) * 6; x.fillRect(Math.round(fx2), Math.round(fy), i % 3 ? 2 : 3, i % 3 ? 2 : 3); }
    if (lamp < 1) { x.globalAlpha = (1 - lamp) * 0.55; B('#05070f', -4, 0, RKW + 8, RKH); x.globalAlpha = 1; }
    // реплики
    for (i = 0; i < q.bub.length; i++) { var b = q.bub[i], who = b.who, kd = RKKIDS[who === 'gk' && q.gk ? q.gk.id : who], nm = tr(who === 'nb' ? 'СОСЕД' : kd ? kd.name : ''), txt = tr(b.text);
      if (who === 'gk' && !q.gk) continue; if (who !== 'gk' && who !== 'nb' && q.gk && q.gk.id === who) continue;
      x.font = '14px "Handjet", "Arial Narrow", sans-serif'; var words = txt.split(' '), lines = [''], mw = 0, wi; for (wi = 0; wi < words.length; wi++) { var tryL = lines[lines.length - 1] + (lines[lines.length - 1] ? ' ' : '') + words[wi]; if (x.measureText(tryL).width > 104 && lines[lines.length - 1]) lines.push(words[wi]); else lines[lines.length - 1] = tryL; }
      for (wi = 0; wi < lines.length; wi++) mw = Math.max(mw, Math.ceil(x.measureText(lines[wi]).width)); mw = Math.max(mw, tw(nm, 5)) + 10; var bh = 13 + lines.length * 11, ax0, ay0, tail;
      if (who === 'nb') { ax0 = 52; ay0 = 84; tail = 56; } else if (who === 'gk') { ax0 = Math.max(96, Math.min(224 - mw, Math.round(rkGX(q, T) - mw / 2))); ay0 = 108; tail = -1; } else { ay0 = kd.sy - (kd.big ? 62 : kd.small ? 50 : 56) - bh; ax0 = kd.sx < 160 ? 16 : RKW - 16 - mw; if (who === 'sht') ay0 = Math.min(ay0, 206 - bh); tail = kd.sx < 160 ? ax0 + 8 : ax0 + mw - 12; }
      B(RKOUT, ax0 - 1, ay0 - 1, mw + 2, bh + 2); B('#ffffff', ax0, ay0, mw, bh); if (tail >= 0) { B(RKOUT, tail - 1, who === 'nb' ? ay0 - 4 : ay0 + bh, 6, 4); B('#ffffff', tail, who === 'nb' ? ay0 - 3 : ay0 + bh - 1, 4, 4); }
      tx(nm, ax0 + 5, ay0 + 7, '#e43b44', 5, 'left'); x.font = '14px "Handjet", "Arial Narrow", sans-serif'; x.fillStyle = RKOUT; x.textAlign = 'left'; x.textBaseline = 'middle'; for (wi = 0; wi < lines.length; wi++) x.fillText(lines[wi], ax0 + 5, ay0 + 18 + wi * 11); }
    // счёт слева вверху: правый верхний угол свободен под кнопку «двор»
    var e1 = plate(tr('СЕРИЯ ') + q.n, 14, q.n >= 3 ? '#fee761' : '#ffffff', 10, 6), e3 = plate(tr('РЕКОРД ') + Math.max(q.rec, q.best), 14, '#c0cbdc', 6, e1 + 3);
    var e2 = plate(tr('ПОПЫТКА ') + Math.min(q.tryN, q.maxTries) + tr(' ИЗ ') + q.maxTries, 32, '#c0cbdc', 6, 6);
    for (i = 0; i < RKEACH; i++) { B(RKOUT, e2 + 4 + i * 9, 28, 8, 8); B(i < q.lvN ? '#5a6988' : '#fee761', e2 + 5 + i * 9, 29, 6, 6); } q.hudR = Math.max(e3, e2 + 4 + RKEACH * 9); q.hudB = 40;
    // сообщения
    if (q.ph === 'next') {
      B('rgba(14,12,24,.9)', 30, 150, 260, 132); B('#fee761', 30, 150, 260, 3); tx(tr('ПОПЫТКА ') + q.tries.length + tr(': СЕРИЯ ') + q.tries[q.tries.length - 1], 160, 176, '#ffffff', 9);
      tx(tr(q.tries.length + 1 >= q.maxTries ? 'ПОСЛЕДНЯЯ ПОПЫТКА' : 'СЛЕДУЮЩАЯ ПОПЫТКА'), 160, 206, '#fee761', 11); tx(tr('В ЗАЧЁТ ИДЁТ ЛУЧШАЯ'), 160, 232, '#c0cbdc', 7);
      if (q.phT < 1.9 && Math.floor(T * 3) % 2) tx(tr('НАЖМИ, ЧТОБЫ БРОСАТЬ'), 160, 260, '#2ce8f5', 7);
    }
    else if (q.msg) { plate(tr(q.msg.t), 150, q.msg.c, tw(tr(q.msg.t), 10) > 290 ? 8 : 10); if (q.msg.sub) { var st = q.msg.sub.split('. ').map(tr).join('. '); plate(st, 170, '#c0cbdc', 6); } }
    else if (q.shots < 2 && q.tryN === 1 && q.ph === 'play') { plate(tr(q.held ? 'ДЕРЖИ РОВНО: ИДЁТ ВЫДОХ' : 'ПОСТАВЬ ПАЛЕЦ И ВЕДИ ЛИНИЮ'), 150, '#ffffff', 7); plate(tr(q.held ? 'ОТПУСТИ ПАЛЕЦ: БРОСОК' : 'СБИВАЙ БАНКИ ПОДРЯД'), 170, '#c0cbdc', 6); }
    // голова и фонарь
    var h = q.heat, hc = h >= RKHOT ? '#e43b44' : h > 0.3 ? '#feae34' : '#2ce8f5';
    B('rgba(14,12,24,.6)', 8, RKH - 44, 136, 38); B(RKOUT, 14, RKH - 22, 122, 8); B(hc, 15, RKH - 21, Math.round(120 * h), 6); B('#ffffff', 15 + Math.round(120 * RKHOT), RKH - 24, 1, 12);
    tx(tr(q.breathing ? 'ВЫДОХ' : q.wasFull ? 'ПОЛНЫЙ ВЫДОХ' : h >= RKHOT ? 'ГОЛОВА КИПИТ' : h > 0.05 ? 'ГОЛОВА ГРЕЕТСЯ' : 'ГОЛОВА ХОЛОДНАЯ'), 14, RKH - 34, q.breathing || q.wasFull ? '#2ce8f5' : h >= RKHOT ? '#e43b44' : '#c0cbdc', 6, 'left');
    var lt = q.ph === 'play' ? (q.left < 8 ? 'ФОНАРЬ МИГАЕТ' : '') : q.ph === 'end' || q.ph === 'done' ? 'ФОНАРЬ МИГНУЛ' : ''; if (lt) plate(tr(lt), RKH - 18, '#feae34', 6, RKW - 8 - tw(tr(lt), 6) - 12);
  }
  /* Английские надписи. Модуль сначала спрашивает перевод у игры (tr), а чего она не знает, берёт отсюда */
  var RKEN = {
    'ШТАНГА': 'POSTY', 'ВАЛЕНОК': 'BOOTS', 'ПУШКА': 'CANNON', 'РИКОШЕТ': 'RICOCHET', 'ЮЛА': 'WHIRL', 'СОСЕД': 'NEIGHBOR', 'ТЫ': 'YOU',
    'Пять подряд!': 'Five in a row!', 'Рука пошла.': 'The hand is warm.', 'Ещё! Ещё!': 'More! More!', 'ДЕСЯТЬ!': 'TEN!', 'Вот это да!': 'No way!', 'Десять... Ну-ну.': 'Ten... We\'ll see.',
    'ПЯТНАДЦАТЬ!!!': 'FIFTEEN!!!', 'Такого двор не видел!': 'This backyard never saw that!', 'Так. Это уже серьёзно.': 'OK. Now it\'s serious.', 'Сравнял. Ещё одна, и дощечка твоя.': 'Tied. One more and the board is yours.',
    'Ладно. Дощечка твоя.': 'Fine. The board is yours.', 'Штангу побили!': 'Posty got beat!', 'КТО БРОСИЛ?!': 'WHO SHOT THAT?!', 'Шухер!': 'Scram!', 'Это был рикошет!': 'It was a ricochet!', 'ОПЯТЬ?!': 'AGAIN?!', 'Бежим!': 'Run!',
    'Я её полдня лепила!': 'Took me half a day to build!', 'Опять голова!': 'The head again!', 'Золотая! Ба-бах!': 'Golden! Ka-boom!', 'Дзынь!': 'Clink!', 'Отдай шайбу!': 'Give the puck back!', 'Она её зароет!': 'She\'ll bury it!',
    'Поймал!': 'Got it!', 'Поймала!': 'Got it!', 'Шкаф на месте.': 'The wardrobe stays put.', 'Не сегодня!': 'Not today!', 'Я знал, куда ты бросишь.': 'I knew where you\'d shoot.', 'Уже там!': 'Already there!', 'Я в ворота!': 'I\'m in goal!', 'Теперь я!': 'My turn!', 'Меня не пробьёшь!': 'You won\'t beat me!', 'Эх. Бывает.': 'Ah. It happens.', 'Голова кипела.': 'Head was boiling.', 'Фонарь. По домам.': 'Lamp\'s out. Home time.',
    'МИШЕНИ КАЧАЮТСЯ': 'TARGETS SWING', 'СНЕЖОК ЕДЕТ ПО ПЕРЕКЛАДИНЕ': 'SNOWBALL RIDES THE CROSSBAR', 'МИШЕНИ МЕНЬШЕ': 'SMALLER TARGETS', 'БЕРЕГИСЬ СОБАКИ': 'WATCH THE DOG', 'ДВЕ ЕДУТ ПО ПЕРЕКЛАДИНЕ': 'TWO RIDE THE CROSSBAR', 'ЕЩЁ БЫСТРЕЕ': 'EVEN FASTER',
    'ВРАТАРЬ В ВОРОТАХ': 'A GOALIE STEPS IN', 'СЛОЖНЕЕ': 'HARDER', 'ЗОЛОТАЯ БАНКА: +2': 'GOLDEN CAN: +2', 'ИДЕАЛЬНО': 'PERFECT', 'СБИЛ': 'HIT', 'УЗКАЯ ЛИНИЯ И ВЫДОХ': 'NARROW LINE AND A BREATH',
    ' ПОДРЯД': ' IN A ROW', 'ДВОР ШУМИТ: ДЫШИ': 'THE BACKYARD IS LOUD: BREATHE', 'РЕКОРД ШТАНГИ ПОБИТ': 'POSTY\'S RECORD IS BEATEN', 'ДОЩЕЧКА ТВОЯ': 'THE BOARD IS YOURS',
    'СЕРИЯ ОБОРВАЛАСЬ': 'STREAK BROKEN', 'НЕ В СЧЁТ': 'NO COUNT', 'МИМО': 'MISS', 'ПОПЫТКА СГОРЕЛА': 'TRY IS GONE', 'ПРИСТРЕЛКА': 'WARM-UP SHOT', 'ПОСЛЕДНЯЯ ПРИСТРЕЛКА': 'LAST WARM-UP SHOT',
    'СОБАКА УНЕСЛА ШАЙБУ': 'THE DOG TOOK THE PUCK', 'ВРАТАРЬ ПОЙМАЛ': 'THE GOALIE GOT IT', 'ОКНО СОСЕДА': 'THE NEIGHBOR\'S WINDOW', 'ГОЛОВА КИПЕЛА': 'HEAD WAS BOILING', 'МИМО МИШЕНИ': 'MISSED THE TARGET', 'МИМО ВОРОТ': 'WIDE OF THE NET',
    'СОСУЛЬКА: ГОЛОВА ОСТЫЛА': 'ICICLE: HEAD IS COOL', 'БАБА БЕЗ ГОЛОВЫ': 'SNOWMAN LOST ITS HEAD', 'ФОНАРЬ МИГНУЛ': 'THE LAMP BLINKED', 'СЕРИЯ В ЗАЧЁТ': 'THE STREAK COUNTS', 'ЛУЧШАЯ СЕРИЯ В ЗАЧЁТ': 'BEST STREAK COUNTS',
    'СОБАКА СЕЛА. ЖДИ': 'THE DOG SAT DOWN. WAIT', 'СОБАКА! ЖДИ': 'DOG! WAIT', 'СЕРИЯ ': 'STREAK ', 'РЕКОРД ': 'BEST ', 'ПОПЫТКА ': 'TRY ', ' ИЗ ': ' OF ', ': СЕРИЯ ': ': STREAK ',
    'ПОСЛЕДНЯЯ ПОПЫТКА': 'LAST TRY', 'СЛЕДУЮЩАЯ ПОПЫТКА': 'NEXT TRY', 'В ЗАЧЁТ ИДЁТ ЛУЧШАЯ': 'THE BEST ONE COUNTS', 'НАЖМИ, ЧТОБЫ БРОСАТЬ': 'TAP TO SHOOT',
    'ДЕРЖИ РОВНО: ИДЁТ ВЫДОХ': 'HOLD STEADY: BREATHING OUT', 'ПОСТАВЬ ПАЛЕЦ И ВЕДИ ЛИНИЮ': 'PUT A FINGER DOWN AND AIM', 'ОТПУСТИ ПАЛЕЦ: БРОСОК': 'LIFT THE FINGER: SHOT', 'СБИВАЙ БАНКИ ПОДРЯД': 'KNOCK THE CANS DOWN IN A ROW',
    'ВЫДОХ': 'BREATHING OUT', 'ПОЛНЫЙ ВЫДОХ': 'FULL BREATH', 'ГОЛОВА КИПИТ': 'HEAD BOILING', 'ГОЛОВА ГРЕЕТСЯ': 'HEAD IS WARMING', 'ГОЛОВА ХОЛОДНАЯ': 'COOL HEAD', 'ФОНАРЬ МИГАЕТ': 'THE LAMP FLICKERS',
    'КАК ИГРАТЬ': 'HOW TO PLAY', 'ДВОР НА РЕКОРД': 'BACKYARD: FOR THE RECORD',
    'Ночь, фонарь, старые ворота за гаражами. Сбивай мишени подряд: банки, снежки, всё, что ребята поставили. Каждые 5 бросков двор сложнее.': 'Night, a lamp, the old net behind the garages. Knock targets down in a row: cans, snowballs, whatever the kids set up. Every 5 shots the backyard gets harder.',
    'БРОСОК': 'THE SHOT', 'Поставь палец и веди линию к мишени. Держи палец ровно: идёт выдох, линия сужается. Отпусти палец: бросок.': 'Put a finger down and aim the line at a target. Hold steady: you breathe out and the line narrows. Lift the finger to shoot.',
    'ВЫБИРАЙ МОМЕНТ': 'PICK YOUR MOMENT', 'Мишени качаются и едут по перекладине. В ворота встают ребята, по льду бегает собака. Жди, когда мишень откроется.': 'Targets swing and ride the crossbar. Kids step in goal, the dog runs across the ice. Wait for the target to open up.',
    'ОСОБЫЕ МИШЕНИ': 'SPECIAL TARGETS', 'Золотая банка: серия +2. Снежная баба справа: лёгкая мишень. Сосулька на гараже: остужает голову. Окно соседа: не попади.': 'Golden can: streak +2. The snowman on the right: an easy one. The icicle on the garage: cools your head. The neighbor\'s window: don\'t hit it.',
    'СЕРИЯ И ГОЛОВА': 'STREAK AND HEAD', 'Промах или бросок с горячей головы: серия оборвалась, попытка кончилась. Попыток 2, в зачёт идёт лучшая. Голову греют промах и бросок без выдоха, остужает выдох.': 'A miss or a shot with a hot head breaks the streak and ends the try. You get 2 tries, the best one counts. A miss or a shot without a breath heats your head, a breath cools it.',
    'Промах или бросок с горячей головы обнуляет серию. Попыток 2, каждая до фонаря, в зачёт идёт лучшая серия. Голову греют промах и бросок без выдоха, остужает выдох.': 'A miss or a shot with a hot head resets the streak. You get 2 tries, each until the lamp blinks, the best streak counts. A miss or a shot without a breath heats your head, a breath cools it.',
    'У Штанги на дощечке свой рекорд: ': 'Posty has his own record on the board: ', '. Побей его.': '. Beat it.', 'Дощечка Штанги уже твоя. Теперь бей свой рекорд.': 'Posty\'s board is already yours. Now beat your own record.',
    'ПОНЯТНО, БРОСАТЬ': 'GOT IT, SHOOT', 'ВЫЙТИ': 'EXIT', 'ЗАКОНЧИТЬ': 'FINISH', 'ЕЩЁ РАЗ': 'AGAIN', 'НОВЫЙ РЕКОРД': 'NEW RECORD', 'ЛУЧШАЯ СЕРИЯ': 'BEST STREAK',
    'Прошлый рекорд: ': 'Previous record: ', 'Твой рекорд: ': 'Your record: ', 'Попытка ': 'Try ', 'бросков': 'shots', 'сбито мишеней': 'targets hit', 'идеальных': 'perfect',
    'Ты побил рекорд Штанги. Дощечка твоя.': 'You beat Posty\'s record. The board is yours.', 'До рекорда Штанги не хватило: ': 'Short of Posty\'s record by: ', 'Рекорд Штанги: ': 'Posty\'s record: ', '. Ты с ним сравнялся. Ещё одна.': '. You tied it. One more.',
    'Окно соседа: это всегда обрыв. Целься подальше от него.': 'The neighbor\'s window always ends the streak. Aim away from it.', 'Серию чаще рвала горячая голова. Полный выдох остужает её сразу.': 'A hot head broke the streak most often. A full breath cools it at once.',
    'Вратарь и собака закрывают низ. Снежок на перекладине им не достать.': 'The goalie and the dog cover the low shots. They can\'t reach the snowball on the crossbar.', 'Мишень двигается: поставь линию заранее и жди, пока она сама придёт.': 'The target moves: set the line early and wait for it to come to you.',
    'Голова была холодной. Так и держи.': 'Your head stayed cool. Keep it that way.', 'Узкая линия и выдох: так серия растёт.': 'A narrow line and a breath: that is how the streak grows.'
  };
  var RKCSS = '.rk{position:relative;width:100%;height:100%;min-height:0;display:flex;flex-direction:column;background:#181425;color:#fff;font:19px/1.12 "Handjet","Arial Narrow",sans-serif;letter-spacing:.03em;-webkit-user-select:none;user-select:none}' +
    '.rk *{box-sizing:border-box}.rk-body{flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 8px;display:flex;flex-direction:column;gap:9px}.rk-foot{flex:none;padding:8px 14px calc(12px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:7px;border-top:3px solid #3a4466;background:#262b44}' +
    '.rk-tag{align-self:flex-start;background:#fee761;color:#181425;font:8px "Press Start 2P",monospace;padding:5px 7px}.rk h1{font:14px/1.35 "Press Start 2P",monospace;margin:0;color:#fee761}.rk h2{font:9px/1.3 "Press Start 2P",monospace;margin:0 0 5px;color:#c0cbdc}.rk p{margin:0;color:#c0cbdc}' +
    '.rk-panel{background:#262b44;box-shadow:inset 0 0 0 2px #3a4466;padding:9px 12px}.rk-panel--hot{box-shadow:inset 0 0 0 2px #e43b44}.rk-panel--gold{box-shadow:inset 0 0 0 2px #feae34}.rk-note{color:#8b9bb4!important;font-size:17px}.rk-lead{font-size:20px;color:#fff!important}' +
    '.rk-btn{min-height:54px;border:0;background:#fee761;color:#181425;font:11px/1.3 "Press Start 2P",monospace;box-shadow:inset 0 -5px 0 #feae34;cursor:pointer;padding:6px 8px}.rk-opt{min-height:42px;border:0;background:#181425;color:#fff;box-shadow:inset 0 0 0 2px #5a6988;font:18px "Handjet","Arial Narrow",sans-serif;letter-spacing:.04em;cursor:pointer}' +
    '.rk-final{font:44px "Press Start 2P",monospace;text-align:center;color:#fff;padding:8px 0 2px}.rk-final small{display:block;font:8px/1.5 "Press Start 2P",monospace;color:#8b9bb4;margin-top:10px}' +
    '.rk-tries{display:flex;gap:7px}.rk-tries div{flex:1 1 0;background:#262b44;box-shadow:inset 0 0 0 2px #3a4466;padding:8px 6px;text-align:center;color:#c0cbdc}.rk-tries div.on{box-shadow:inset 0 0 0 2px #fee761;color:#fff}.rk-tries b{font:12px "Press Start 2P",monospace;font-weight:400;color:#fee761;margin-left:6px}' +
    '.rk-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;text-align:center}.rk-grid div{background:#262b44;box-shadow:inset 0 0 0 2px #3a4466;padding:8px 4px}.rk-grid b{display:block;font:14px "Press Start 2P",monospace;font-weight:400;color:#fee761;margin-bottom:6px}.rk-grid span{font-size:16px;color:#c0cbdc;line-height:1}' +
    '.rk-yard{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;background:#080b22}.rk-yard canvas{display:block;touch-action:none;background:#4b5270}' +
    '.rk-exit{flex:none;height:44px;border:0;border-top:3px solid #3a4466;background:#262b44;color:#c0cbdc;font:17px "Handjet","Arial Narrow",sans-serif;letter-spacing:.05em;cursor:pointer;padding-bottom:env(safe-area-inset-bottom,0px)}';
  function rekordRun(opts) {
    var mount = opts.mount, en = opts.lang === 'en', Q = null, raf = 0, cv = null, dead = false, view = '', AC = null, rec = opts.rec || 0, sht = opts.shtRec || RKSHT, last = 0, bot = opts.bot || '', botS = {}, V = null;
    function tr(t) { var r = opts.tr ? opts.tr(t) : t; return en && r === t && RKEN[t] != null ? RKEN[t] : r; }
    if (typeof document !== 'undefined' && !document.getElementById('rkcss')) { var st = document.createElement('style'); st.id = 'rkcss'; st.textContent = RKCSS; document.head.appendChild(st); }
    function sndOn() { return typeof opts.sound === 'function' ? !!opts.sound() : opts.sound !== false; }
    function ac() { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; }
    function beep(notes, vol) { if (!sndOn()) return; try { var A = ac(), t = A.currentTime; notes.forEach(function (n) { var o = A.createOscillator(), g = A.createGain(); o.type = n[2] || 'square'; o.frequency.setValueAtTime(n[0], t); if (n[3]) o.frequency.exponentialRampToValueAtTime(n[3], t + n[1]); g.gain.setValueAtTime(vol || 0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + n[1]); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + n[1] + 0.02); t += n[1]; }); } catch (e) {} }
    function noise(sec, freq, vol) { if (!sndOn()) return; try { var A = ac(), n = Math.floor(A.sampleRate * sec), buf = A.createBuffer(1, n, A.sampleRate), d = buf.getChannelData(0), i; for (i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); var s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(A.destination); s.start(); } catch (e) {} }
    var X = opts.sfx || {}, SFX = {
      shot: X.shot || function () { beep([[520, 0.07, 'square', 140]], 0.05); noise(0.1, 2200, 0.05); },
      can: X.can || function () { beep([[1480, 0.03, 'square'], [990, 0.04, 'square'], [1320, 0.05, 'triangle'], [760, 0.1, 'triangle', 420]], 0.07); noise(0.12, 3800, 0.09); },
      snow: X.snow || function () { noise(0.22, 700, 0.22); beep([[300, 0.09, 'sine', 110]], 0.07); },
      gold: X.gold || function () { beep([[1319, 0.05, 'square'], [1568, 0.05, 'square'], [2093, 0.06, 'square'], [2637, 0.16, 'triangle']], 0.06); noise(0.12, 4200, 0.07); },
      baba: X.baba || function () { noise(0.3, 420, 0.26); beep([[220, 0.1, 'sine', 90], [160, 0.14, 'sine', 70]], 0.08); },
      ice: X.ice || function () { beep([[2400, 0.04, 'triangle'], [3100, 0.05, 'triangle'], [2000, 0.05, 'triangle'], [3500, 0.12, 'sine']], 0.05); },
      glass: X.glass || function () { noise(0.4, 5200, 0.2); beep([[2600, 0.04, 'square'], [1900, 0.05, 'square'], [3200, 0.05, 'square'], [1500, 0.12, 'triangle', 700]], 0.06); },
      bark: X.bark || function () { beep([[420, 0.07, 'sawtooth', 260], [0.01, 0.05, 'sine'], [460, 0.09, 'sawtooth', 250]], 0.06); },
      save: X.save || function () { noise(0.12, 500, 0.2); beep([[180, 0.1, 'square', 120]], 0.05); },
      cheer: X.cheer || function () { beep([[523, 0.07, 'square'], [659, 0.07, 'square'], [784, 0.07, 'square'], [1047, 0.18, 'square']], 0.05); noise(0.5, 1400, 0.05); },
      beat: X.beat || function () { beep([[523, 0.09, 'square'], [659, 0.09, 'square'], [784, 0.09, 'square'], [1047, 0.12, 'square'], [784, 0.08, 'square'], [1047, 0.3, 'square']], 0.06); },
      full: X.full || function () { beep([[784, 0.07, 'sine'], [1175, 0.14, 'sine']], 0.06); }, cut: X.cut || function () { beep([[220, 0.12, 'sawtooth', 110]], 0.05); },
      end: X.end || function () { beep([[392, 0.12, 'triangle'], [330, 0.12, 'triangle'], [262, 0.3, 'triangle']], 0.06); } };
    function buzz(ms) { if (opts.buzz) opts.buzz(ms); else if (sndOn()) try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }
    function ev(k) { if (SFX[k]) SFX[k](); if (k === 'can' || k === 'snow' || k === 'gold' || k === 'baba' || k === 'ice') buzz(20); else if (k === 'full') buzz(15); else if (k === 'cut' || k === 'glass') buzz(40); }
    function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    function T(t) { return esc(tr(t)); }
    function scr(v, html, foot) { view = v; cancelAnimationFrame(raf); Q = null; cv = null; mount.innerHTML = '<div class="rk" data-view="' + v + '"><div class="rk-body">' + html + '</div><div class="rk-foot">' + foot + '</div></div>'; }
    function rule() {
      scr('rule', '<span class="rk-tag">' + T('КАК ИГРАТЬ') + '</span><h1>' + T('ДВОР НА РЕКОРД') + '</h1>' +
        '<p class="rk-lead">' + T('Ночь, фонарь, старые ворота за гаражами. Сбивай мишени подряд: банки, снежки, всё, что ребята поставили. Каждые 5 бросков двор сложнее.') + '</p>' +
        '<section class="rk-panel"><h2>' + T('БРОСОК') + '</h2><p>' + T('Поставь палец и веди линию к мишени. Держи палец ровно: идёт выдох, линия сужается. Отпусти палец: бросок.') + '</p></section>' +
        '<section class="rk-panel"><h2>' + T('ВЫБИРАЙ МОМЕНТ') + '</h2><p>' + T('Мишени качаются и едут по перекладине. В ворота встают ребята, по льду бегает собака. Жди, когда мишень откроется.') + '</p></section>' +
        '<section class="rk-panel rk-panel--gold"><h2>' + T('ОСОБЫЕ МИШЕНИ') + '</h2><p>' + T('Золотая банка: серия +2. Снежная баба справа: лёгкая мишень. Сосулька на гараже: остужает голову. Окно соседа: не попади.') + '</p></section>' +
        '<section class="rk-panel rk-panel--hot"><h2>' + T('СЕРИЯ И ГОЛОВА') + '</h2><p>' + T(opts.untilCut === false ? 'Промах или бросок с горячей головы обнуляет серию. Попыток 2, каждая до фонаря, в зачёт идёт лучшая серия. Голову греют промах и бросок без выдоха, остужает выдох.' : 'Промах или бросок с горячей головы: серия оборвалась, попытка кончилась. Попыток 2, в зачёт идёт лучшая. Голову греют промах и бросок без выдоха, остужает выдох.') + '</p></section>' +
        '<p class="rk-note">' + (rec > sht ? T('Дощечка Штанги уже твоя. Теперь бей свой рекорд.') : T('У Штанги на дощечке свой рекорд: ') + sht + T('. Побей его.')) + '</p>',
        '<button class="rk-btn" type="button" data-rk="go">' + T('ПОНЯТНО, БРОСАТЬ') + '</button><button class="rk-opt" type="button" data-rk="exit">' + T('ВЫЙТИ') + '</button>');
    }
    function fit() { if (!cv) return; var box = cv.parentNode, w = box.clientWidth, h = box.clientHeight, k = Math.min(w / RKW, h / RKH); if (!(k > 0)) k = 1; cv.style.width = Math.floor(RKW * k) + 'px'; cv.style.height = Math.floor(RKH * k) + 'px'; }
    function yard() {
      cancelAnimationFrame(raf); view = 'yard'; Q = rkNew({ rec: rec, shtRec: sht, limit: opts.limit, tries: opts.tries, untilCut: opts.untilCut, ev: ev, rnd: opts.rnd }); last = performance.now(); botS = {};
      if (!V) { V = { tr: tr, a: opts.art || null, a8: opts.art8 || null, back: rkBack(), light: rkLampLight(), hero: opts.hero || null, me0: rkHero(false), me1: rkHero(true), sn: [] }; for (var i = 0; i < 44; i++) V.sn.push([Math.random() * RKW, Math.random() * RKH, 14 + Math.random() * 22, Math.random() * 6]); }
      mount.innerHTML = '<div class="rk" data-view="yard"><div class="rk-yard"><canvas width="640" height="1000"></canvas></div><button class="rk-exit" type="button" data-rk="quit">' + T('ЗАКОНЧИТЬ') + '</button></div>';
      cv = mount.querySelector('canvas'); fit(); var c = cv, pid = null;
      function pos(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * RKW, (e.clientY - r.top) / r.height * RKH]; }
      c.addEventListener('pointerdown', function (e) { e.preventDefault(); if (!Q || pid != null) return; try { c.setPointerCapture(e.pointerId); } catch (x) {} pid = e.pointerId; var p = pos(e); c._y = p[1]; rkDown(Q, p[0]); });
      c.addEventListener('pointermove', function (e) { if (!Q || e.pointerId !== pid) return; var p = pos(e); rkMove(Q, p[0], p[1] - (c._y || p[1])); c._y = p[1]; });
      c.addEventListener('pointerup', function (e) { if (e.pointerId !== pid) return; pid = null; if (Q) rkUp(Q); });
      c.addEventListener('pointercancel', function (e) { if (e.pointerId !== pid) return; pid = null; if (Q) rkCancel(Q); });
      raf = requestAnimationFrame(loop);
    }
    function loop(now) {
      var q = Q; if (dead || !q || view !== 'yard' || !cv || !cv.isConnected) return; var dt = Math.min(0.033, (now - last) / 1000); last = now;
      if (dt > 0) { if (bot) rkBot(q, bot, botS); rkStep(q, dt); } rkPaint(q, cv, V); if (q.ph === 'done') return finish(); raf = requestAnimationFrame(loop);
    }
    function finish() {
      var q = Q; cancelAnimationFrame(raf); if (!q) return; if (q.ph === 'play' || (q.ph === 'cut' && q.tries.length < q.tryN)) { if (q.ph === 'play') q.tries.push(q.abest); }
      var old = rec, isRec = q.best > old, i, th = ''; if (isRec) rec = q.best; Q = null; cv = null;
      var beatSht = q.best > sht, res = { best: q.best, tries: q.tries.slice(), rec: rec, isRec: isRec, shtRec: sht, beatSht: beatSht, shots: q.shots, hits: q.hits, ideal: q.ideal, hotCuts: q.hotCuts, missCuts: q.missCuts,
        gold: q.gold, baba: q.babaN, ice: q.iceN, windows: q.windows, saves: q.saves, dogs: q.dogs, level: q.maxLv + 1, sec: Math.round(q.T) };
      var tip = q.windows ? 'Окно соседа: это всегда обрыв. Целься подальше от него.' : q.hotCuts > q.missCuts ? 'Серию чаще рвала горячая голова. Полный выдох остужает её сразу.' : q.saves + q.dogs > 0 ? 'Вратарь и собака закрывают низ. Снежок на перекладине им не достать.' : q.maxLv >= 1 && q.best < 12 ? 'Мишень двигается: поставь линию заранее и жди, пока она сама придёт.' : q.best >= 5 ? 'Голова была холодной. Так и держи.' : 'Узкая линия и выдох: так серия растёт.';
      var pick = q.tries.indexOf(q.best); for (i = 0; i < q.tries.length; i++) th += '<div class="' + (i === pick ? 'on' : '') + '">' + T('Попытка ') + (i + 1) + '<b>' + q.tries[i] + '</b></div>';
      var shtLine = old > sht ? '' : beatSht ? T('Ты побил рекорд Штанги. Дощечка твоя.') : q.best === sht ? T('Рекорд Штанги: ') + sht + T('. Ты с ним сравнялся. Ещё одна.') : T('До рекорда Штанги не хватило: ') + (sht + 1 - q.best) + '.';
      scr('end', '<span class="rk-tag">' + T('ДВОР НА РЕКОРД') + '</span><h1>' + T(isRec ? 'НОВЫЙ РЕКОРД' : 'ФОНАРЬ МИГНУЛ') + '</h1><div class="rk-final">' + q.best + '<small>' + T('ЛУЧШАЯ СЕРИЯ') + '</small></div>' +
        '<div class="rk-tries">' + th + '</div>' +
        '<p class="rk-lead" style="text-align:center">' + T(isRec ? 'Прошлый рекорд: ' : 'Твой рекорд: ') + old + '.</p>' + (shtLine ? '<section class="rk-panel' + (beatSht ? ' rk-panel--gold' : '') + '"><p data-rk-sht="' + (beatSht ? 1 : 0) + '">' + shtLine + '</p></section>' : '') +
        '<div class="rk-grid"><div><b>' + q.shots + '</b><span>' + T('бросков') + '</span></div><div><b>' + q.hits + '</b><span>' + T('сбито мишеней') + '</span></div><div><b>' + q.ideal + '</b><span>' + T('идеальных') + '</span></div></div>' +
        '<p class="rk-note">' + T(tip) + '</p>',
        '<button class="rk-btn" type="button" data-rk="go">' + T('ЕЩЁ РАЗ') + '</button><button class="rk-opt" type="button" data-rk="exit">' + T('ВЫЙТИ') + '</button>');
      if (opts.onDone) opts.onDone(res);
    }
    function stop() { dead = true; cancelAnimationFrame(raf); Q = null; mount.removeEventListener('click', click); window.removeEventListener('resize', fit); mount.innerHTML = ''; }
    function click(e) {
      var el = e.target.closest ? e.target.closest('[data-rk]') : null; if (!el || dead) return; var k = el.getAttribute('data-rk');
      if (k === 'go') yard(); else if (k === 'quit') { if (Q && Q.shots > 0) finish(); else { stop(); if (opts.onExit) opts.onExit(); } } else if (k === 'exit') { stop(); if (opts.onExit) opts.onExit(); }
    }
    mount.addEventListener('click', click); window.addEventListener('resize', fit);
    if (opts.rule) rule(); else yard();
    return { stop: stop, state: function () { return Q; }, view: function () { return view; }, finish: finish };
  }
  var REKORD = { run: rekordRun, sim: rekordSim, make: rkNew, step: rkStep, down: rkDown, move: rkMove, up: rkUp, cancel: rkCancel, bot: rkBot, layout: rkLayout, target: rkTarget, tx: rkTX, gx: rkGX, find: rkFind, startTry: rkStartTry,
    en: RKEN, say: RKSAY, kids: RKKIDS, win: RKWIN, icicle: RKICE, baba: RKBABA, each: RKEACH, hot: RKHOT, sht: RKSHT, free: RKFREE, sy: RKSY, gy: RKGY, fly: RKFLY };
  if (typeof window !== 'undefined') window.__rekord = REKORD;
  if (typeof module !== 'undefined' && module.exports) module.exports = REKORD;
