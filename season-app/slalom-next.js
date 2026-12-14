  /* ---------- Слалом по пруду. Самостоятельный модуль: игру не трогает и от неё не зависит ----------
     Камера со спины, герой едет к горизонту. Сверху 30% экрана пейзаж: 7 видов по дням недели, свет по часам телефона.
     Палец ведёт героя влево и вправо, короткий тап даёт прыжок. Три жизни, заезд идёт до потери всех трёх.
     Прыжком берутся ветки, трещины и санки. Сугробы, полыньи, собаку и рыбака надо объезжать.

     Вход один: slalomRun(opts) -> { stop(), state() }. Всё нужное приходит в opts, итог уходит в opts.onDone(result):
       mount   элемент, в который встаёт холст (обязателен)
       hero    картинка героя ch_hero_stand.png (Image). Нет картинки: герой рисуется простыми фигурами
       colors  { shirt, hair }: цвета героя из игры (шапка, шарф и варежки берут shirt)
       rec     текущий рекорд дальности в метрах (хранит тот, кто вызывает)
       rule    true: перед заездом показать правило
       sound   true/false или функция, которая отвечает, включён ли звук
       sfx     свои звуки { coin, jump, hit, bark, start, end }: в игре сюда ставятся звуки игры
       day     0..6 (0 воскресенье), tod 'morning' | 'day' | 'evening' | 'night': если не заданы, берутся из часов телефона
       seed    число: трасса собирается из него (для Матча дня у всех одна)
       limit   секунды: заезд с финишем (в запасе для Матча дня, во дворе не задаётся)
       tr      функция перевода надписей
       onDone  function (result), onExit function ()
     result: { score, dist, coins, hits, clean, cleanParts, bonus, sec, rec, finished }

     Подключить во двор потом одной строкой, например:
       slalomRun({ mount: el, hero: img('ch_hero_stand.png'), colors: YOU, rec: S.slalomRec || 0, rule: !(S.tips && S.tips.slalom), sound: function () { return S.sound; }, tr: tr,
                   onDone: function (r) { if (r.dist > (S.slalomRec || 0)) S.slalomRec = r.dist; save(); ... } }); */
  var SLW = 320, SLRW = 138, SLD = 10, SLZF = 90, SLV0 = 13, SLJD = 0.62, SLHW = 0.12, SLLAT = 2.6, SLPART = 100;
  var SLDAYS = ['ЗАКАТ', 'ГОРЫ НА РАССВЕТЕ', 'СОСНОВЫЙ ЛЕС', 'ДЕРЕВНЯ', 'СЕВЕРНОЕ СИЯНИЕ', 'ОГНИ ГОРОДА', 'МЕТЕЛЬ'];
  var SLTODS = ['morning', 'day', 'evening', 'night'];
  // помехи: полуширина в долях пруда (пруд от -1 до 1), low: берётся прыжком, t: с какой секунды появляется
  var SLK = {
    branch: { hw: 0.22, low: 1, t: 0 }, crack: { hw: 0.42, low: 1, t: 10 }, drift: { hw: 0.19, low: 0, t: 20 }, fisher: { hw: 0.2, low: 0, t: 25 },
    sled: { hw: 0.15, low: 1, t: 30 }, hole: { hw: 0.18, low: 0, t: 35 }, dog: { hw: 0.12, low: 0, t: 45 }
  };
  function slRng(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function slClamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function slTod(h) { return h >= 6 && h < 10 ? 'morning' : h >= 10 && h < 17 ? 'day' : h >= 17 && h < 21 ? 'evening' : 'night'; }

  /* ===== сложность: скорость и плотность ===== */
  // до сотой секунды скорость растёт до 200% от стартовой, дальше круто вверх: бесконечно ехать нельзя.
  // Подобрано ботами (slalomcheck.js): средний заезд около 80 секунд, очень сильный около двух с половиной минут, дольше трёх с половиной не едет никто
  function slSpeed(t) { return SLV0 * (1 + 0.01 * Math.min(t, 100) + (t > 100 ? 0.06 * (t - 100) : 0)); }
  // пауза между рядами помех, секунды: с 1,2 до 0,7 к сотой секунде, потом до 0,4
  function slGap(t) { return t < 100 ? 1.2 - 0.5 * t / 100 : Math.max(0.4, 0.7 - 0.005 * (t - 100)); }

  function slNew(o) {
    o = o || {};
    return { t: 0, dist: 0, v: SLV0, x: 0, tx: 0, vx: 0, jt: -1, lives: 3, coins: 0, hits: 0, fall: 0, inv: 0, ph: 'play', objs: [], next: 14, rnd: slRng(o.seed == null ? Math.floor(Math.random() * 1e9) : o.seed),
      limit: o.limit || 0, clean0: 0, parts: 0, pops: [], ev: [], st: { jumped: 0, dodged: 0, jumps: 0, by: {} }, sim: o.sim || 0, over: 0, endT: 0, fx: [] };
  }
  function slAir(a) { return a.jt > 0.07 && a.jt < SLJD - 0.07; }
  function slJump(a) { if (a.ph !== 'play' || a.fall > 0 || a.jt >= 0) return false; a.jt = 0; a.st.jumps++; a.ev.push('jump'); return true; }

  // один ряд помех на горизонте
  function slRow(a) {
    var R = a.rnd, t = a.t, z = SLZF, list = [], k, w = [['coins', t < 20 ? 3 : 1.6]], sum = 0, i, r, x, sg;
    for (k in SLK) if (t >= SLK[k].t) w.push([k, k === 'branch' ? 3 : k === 'crack' ? 2 : k === 'drift' ? 2.6 : k === 'hole' ? 2 : k === 'sled' ? 1.6 : k === 'dog' ? 1.4 : 1.2]);
    function pick() { sum = 0; for (i = 0; i < w.length; i++) sum += w[i][1]; r = R() * sum; for (i = 0; i < w.length; i++) { r -= w[i][1]; if (r <= 0) return w[i][0]; } return w[0][0]; }
    function coin(cx, cz, air) { list.push({ k: 'coin', x: slClamp(cx, -0.92, 0.92), z: cz, hw: 0.1, air: air ? 1 : 0 }); }
    function add(kind, ax) {
      var q = SLK[kind], o = { k: kind, x: ax, z: z, hw: q.hw, low: q.low, vx: 0 };
      if (kind === 'crack') { o.hw = 0.34 + R() * 0.16; o.x = R() < 0.6 ? (R() < 0.5 ? -1 : 1) * (1 - o.hw) : (R() - 0.5) * 0.5; }
      if (kind === 'sled') { sg = R() < 0.5 ? -1 : 1; o.x = -sg * (0.3 + R() * 0.6); o.vx = sg * (0.16 + R() * 0.2); }
      if (kind === 'dog') { sg = R() < 0.5 ? -1 : 1; o.x = -sg * 1.3; o.dir = sg; o.go = 0.9 + R() * 0.8; o.sp = 1.3 + R() * 0.4; }
      if (kind === 'fisher') { o.x = (R() < 0.5 ? -1 : 1) * (0.35 + R() * 0.5); o.flip = R() < 0.5 ? 1 : 0; }
      if (kind === 'hole') { sg = o.x > 0 ? -1 : 1; for (i = -1; i <= 1; i++) coin(o.x + sg * 0.4, z + i * 5, 0); }
      if (kind === 'branch' && R() < 0.5) coin(o.x, z, 1);
      if (kind === 'crack' && R() < 0.5) { coin(o.x - 0.15, z, 1); coin(o.x + 0.15, z, 1); }
      list.push(o); return o;
    }
    k = pick(); x = (R() * 2 - 1) * 0.85;
    if (k === 'coins') { var n = 3 + Math.floor(R() * 3), bend = (R() - 0.5) * 0.5; for (i = 0; i < n; i++) coin(x + bend * Math.sin(i / (n - 1) * 3.14), z + i * 5, 0); }
    else {
      var o1 = add(k, x);
      // после минуты всё чаще вторая помеха в том же ряду, но проезд остаётся всегда
      if (t > 40 && R() < Math.min(0.6, (t - 40) / 120) && k !== 'dog' && k !== 'sled') {
        var k2 = ['branch', 'drift', 'hole'][Math.floor(R() * 3)], x2 = o1.x + (o1.x > 0 ? -1 : 1) * (o1.hw + SLK[k2].hw + 0.5 + R() * 0.3);
        if (t >= SLK[k2].t && Math.abs(x2) < 0.9) add(k2, x2);
      }
    }
    for (i = 0; i < list.length; i++) a.objs.push(list[i]);
  }

  function slHit(a, o) {
    a.lives--; a.hits++; a.fall = 0.95; a.inv = 2.2; a.jt = -1; a.clean0 = a.dist; a.st.by[o.k] = (a.st.by[o.k] || 0) + 1; a.ev.push('hit'); a.hitK = o.k;
    a.pops.push({ t: 0.9, txt: ['БУМ!', 'ОЙ!', 'ШЛЁП!'][a.hits % 3], c: '#e43b44' });
    if (a.lives <= 0) { a.over = 1; }
  }
  // один шаг заезда: без рисования, его гоняют и игра, и боты
  function slStep(a, dt) {
    var i, o, d;
    for (i = a.pops.length - 1; i >= 0; i--) { a.pops[i].t -= dt; if (a.pops[i].t <= 0) a.pops.splice(i, 1); }
    if (a.ph === 'end') { a.endT += dt; return; }
    if (a.ph !== 'play') return;
    a.t += dt; a.v = slSpeed(a.t) * (a.fall > 0 ? 0.35 : a.inv > 1.4 ? 0.35 + 0.65 * (2.2 - a.inv) / 0.8 : 1);
    d = a.v * dt; a.dist += d;
    if (a.fall > 0) { a.fall -= dt; if (a.fall <= 0 && a.over) { a.ph = 'end'; a.endT = 0; a.ev.push('end'); return; } }
    if (a.inv > 0) a.inv -= dt;
    if (a.jt >= 0) { a.jt += dt; if (a.jt >= SLJD) { a.jt = -1; a.ev.push('land'); } }
    // герой плавно едет за пальцем
    if (a.fall <= 0) { var want = slClamp(a.tx, -1, 1) - a.x, mv = slClamp(want * 14 * dt, -SLLAT * dt, SLLAT * dt); if (Math.abs(mv) > Math.abs(want)) mv = want; a.x += mv; a.vx += (mv / dt - a.vx) * Math.min(1, dt * 10); } else a.vx *= 0.9;
    // чистые отрезки: каждые сто метров без удара
    while (a.dist - a.clean0 >= SLPART) { a.clean0 += SLPART; a.parts++; }
    a.next -= d; if (a.next <= 0 && !a.over) { slRow(a); a.next += slGap(a.t) * slSpeed(a.t); }
    for (i = a.objs.length - 1; i >= 0; i--) {
      o = a.objs[i]; var z0 = o.z; o.z -= d;
      if (o.k === 'sled') { o.x += o.vx * dt; if (o.x > 0.9 && o.vx > 0 || o.x < -0.9 && o.vx < 0) o.vx = -o.vx; }
      if (o.k === 'dog') { if (!o.run && o.z / slSpeed(a.t) < o.go) { o.run = 1; o.vx = o.dir * o.sp; a.ev.push('bark'); } if (o.run) o.x += o.vx * dt; }
      if (o.z < -4) { a.objs.splice(i, 1); continue; }
      if (o.done || z0 <= -0.9 || o.z > 0.9) continue;
      var dx = Math.abs(o.x - a.x);
      if (o.k === 'coin') { if (dx < o.hw + SLHW + 0.04 && a.fall <= 0 && (!o.air || slAir(a))) { o.done = 1; a.coins++; a.ev.push('coin'); a.fx.push({ x: o.x, t: 0.35, air: o.air }); a.objs.splice(i, 1); } continue; }
      if (dx < o.hw + SLHW) {
        if (o.low && slAir(a)) { o.done = 1; a.st.jumped++; continue; }
        if (a.inv > 0 || a.fall > 0) continue;
        o.done = 1; slHit(a, o);
      } else if (o.z <= 0 && z0 > 0) { o.done = 1; if (!o.low || !slAir(a)) a.st.dodged++; }
    }
    if (a.limit && a.t >= a.limit && !a.over) { a.ph = 'end'; a.fin = 1; a.endT = 0; a.ev.push('end'); }
  }
  function slResult(a, rec) {
    var dist = Math.floor(a.dist), bonus = a.parts * 10 + (a.fin && a.hits === 0 ? 100 : 0);
    return { score: dist + a.coins * 5 + bonus, dist: dist, coins: a.coins, hits: a.hits, clean: a.hits === 0, cleanParts: a.parts, bonus: bonus, sec: Math.round(a.t * 10) / 10, rec: dist > (rec || 0), finished: !!a.fin };
  }

  /* ===== боты для автопроверки. Человек замечает помеху не сразу, ведёт палец неточно и иногда зевает ===== */
  var SLBOTS = {
    avg: { look: 1.5, react: 0.34, noise: 0.07, lapse: 0.064, jit: 0.07 },
    strong: { look: 2.2, react: 0.2, noise: 0.03, lapse: 0.008, jit: 0.03 },
    perfect: { look: 4, react: 0, noise: 0, lapse: 0, jit: 0 },
    nojump: { look: 4, react: 0, noise: 0, lapse: 0, jit: 0, nojump: 1 },
    still: { still: 1 }
  };
  function slBot(a, P, R) {
    if (P.still || a.ph !== 'play' || a.fall > 0) return;
    var v = slSpeed(a.t), i, o, near = [], g1 = [], g2 = [], coinX = null, coinZ = 1e9, k = Math.pow(v / SLV0, 1.4);
    for (i = 0; i < a.objs.length; i++) {
      o = a.objs[i]; if (o.z < -0.9 || o.done) continue; var tta = o.z / v; if (tta > P.look) continue;
      if (o.k === 'coin') { if (!o.air && o.z > 2 && o.z < coinZ) { coinZ = o.z; coinX = o.x; } continue; }
      if (o.bs == null) { o.bs = a.t; o.bl = R() < P.lapse * k; o.be = (R() - 0.5) * 2 * P.noise; o.bj = (R() - 0.5) * 2 * P.jit; }
      if (o.bl || a.t - o.bs < P.react) continue; near.push(o);
    }
    near.sort(function (p, q) { return p.z - q.z; });
    for (i = 0; i < near.length; i++) { if (near[i].z - near[0].z < 4) g1.push(near[i]); else if (!g2.length || near[i].z - g2[0].z < 4) g2.push(near[i]); }
    function px(o) { var tta = Math.max(0, o.z) / v; if (o.k === 'dog') return o.run ? o.x + o.vx * tta : 9; if (o.k === 'sled') return slClamp(o.x + o.vx * tta, -0.9, 0.9); return o.x; }
    function test(x, g) { var r = 0, j; for (j = 0; j < g.length; j++) { var q = g[j], m = q.vx || q.k === 'dog' ? 0.12 : 0.05; if (Math.abs(x - px(q)) < q.hw + SLHW + m) { if (q.low && !P.nojump) r = Math.max(r, 1); else return 2; } } return r; }
    var best = a.x, bc = 1e9, x, c;
    if (g1.length) {
      for (x = -0.95; x <= 0.951; x += 0.05) {
        var b1 = test(x, g1); if (b1 === 2) continue; var b2 = g2.length ? test(x, g2) : 0;
        c = Math.abs(x - a.x) + (b1 ? 0.3 : 0) + (b2 === 2 ? 0.25 : 0) + (coinX != null ? Math.abs(x - coinX) * 0.1 : 0) + Math.abs(x) * 0.05;
        if (c < bc) { bc = c; best = x; }
      }
      a.tx = best + g1[0].be;
      for (i = 0; i < g1.length; i++) { o = g1[i]; if (o.low && !P.nojump && Math.abs(a.x - px(o)) < o.hw + SLHW + 0.08 && o.z / v < SLJD * 0.5 + o.bj) slJump(a); }
    } else if (coinX != null) a.tx = coinX;
  }
  // заезды ботов без рисования: slSim(число, вид бота, зерно)
  function slSim(n, kind, seed) {
    var P = SLBOTS[kind] || SLBOTS.avg, R = slRng((seed || 1) * 7919), out = { n: 0, hung: 0, secs: [], dist: 0, coins: 0, jumped: 0, dodged: 0, jumps: 0, parts: 0, by: {} }, g, i, k;
    for (g = 0; g < n; g++) {
      var a = slNew({ seed: (seed || 1) * 1000 + g, sim: 1 });
      for (i = 0; i < 60 * 900 && a.ph === 'play'; i++) { slBot(a, P, R); slStep(a, 1 / 60); a.ev.length = 0; a.fx.length = 0; }
      out.n++; if (a.ph !== 'end') out.hung++; out.secs.push(Math.round(a.t)); out.dist += a.dist; out.coins += a.coins; out.jumped += a.st.jumped; out.dodged += a.st.dodged; out.jumps += a.st.jumps; out.parts += a.parts;
      for (k in a.st.by) out.by[k] = (out.by[k] || 0) + a.st.by[k];
    }
    var s = out.secs.slice().sort(function (p, q) { return p - q; }), sum = 0; for (i = 0; i < s.length; i++) sum += s[i];
    out.avg = Math.round(sum / s.length); out.med = s[s.length >> 1]; out.min = s[0]; out.max = s[s.length - 1]; out.p90 = s[Math.floor(s.length * 0.9)]; out.dist = Math.round(out.dist / n); out.coins = Math.round(out.coins / n);
    return out;
  }

  /* ===== звук: короткие синтезированные сигналы, как в остальных дворовых играх ===== */
  var SLAC = null;
  function slBeep(notes, vol) {
    try { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; SLAC = SLAC || new AC(); if (SLAC.state === 'suspended') SLAC.resume(); var a = SLAC, at = a.currentTime + 0.01;
      notes.forEach(function (n) { var o = a.createOscillator(), g = a.createGain(); o.type = n[2] || 'square'; o.frequency.setValueAtTime(n[0], at); if (n[3]) o.frequency.exponentialRampToValueAtTime(n[3], at + n[1]);
        g.gain.setValueAtTime((vol || 0.05) * 0.5, at); g.gain.exponentialRampToValueAtTime(0.0001, at + n[1]); o.connect(g); g.connect(a.destination); o.start(at); o.stop(at + n[1] + 0.02); at += n[1] * 0.85; });
    } catch (e) {}
  }
  var SLSFX = {
    coin: function () { slBeep([[1319, 0.05, 'triangle'], [1760, 0.09, 'triangle']], 0.07); },
    jump: function () { slBeep([[330, 0.12, 'square', 660]], 0.05); },
    land: function () { slBeep([[160, 0.05, 'triangle', 110]], 0.06); },
    hit: function () { slBeep([[200, 0.1, 'triangle', 90], [120, 0.16, 'sawtooth', 60]], 0.09); },
    bark: function () { slBeep([[420, 0.05, 'square', 300], [460, 0.07, 'square', 280]], 0.05); },
    start: function () { slBeep([[392, 0.1, 'triangle'], [523, 0.1, 'triangle'], [784, 0.22, 'triangle']], 0.08); },
    end: function () { slBeep([[523, 0.12], [392, 0.12], [330, 0.12], [262, 0.3]], 0.06); },
    rec: function () { slBeep([[523, 0.08, 'triangle'], [659, 0.08, 'triangle'], [784, 0.08, 'triangle'], [1047, 0.3, 'triangle']], 0.08); }
  };

  /* ===== рисунки: всё кодом, в палитре игры ===== */
  function slCan(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function slSpr(w, h, fn) { var c = slCan(w, h), x = c.getContext('2d'); fn(function (cl, bx, by, bw, bh) { x.fillStyle = cl; x.fillRect(bx, by, bw, bh); }, x); return c; }
  function slEll(B, cl, cx, cy, rx, ry) { for (var y = -ry; y <= ry; y++) { var w = Math.round(rx * Math.sqrt(Math.max(0, 1 - y * y / (ry * ry + 0.01)))); if (w > 0) B(cl, cx - w, cy + y, w * 2, 1); } }
  // красит непрозрачные точки холста умножением на цвет (свет времени суток)
  function slTint(c, col) { if (!col) return; var t = slCan(c.width, c.height), x = t.getContext('2d'); x.drawImage(c, 0, 0); var g = c.getContext('2d'); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(t, 0, 0); g.globalCompositeOperation = 'source-over'; }
  var SLSP = null;
  function slSprites() {
    if (SLSP) return SLSP; var S = {};
    S.branch = slSpr(66, 16, function (B) { B('#3e2731', 2, 9, 62, 4); B('#733e39', 2, 8, 62, 3); B('#b86f50', 4, 8, 40, 1); B('#733e39', 14, 3, 3, 6); B('#733e39', 12, 2, 3, 2); B('#733e39', 40, 4, 3, 5); B('#733e39', 43, 2, 3, 3); B('#733e39', 54, 11, 8, 2); B('#733e39', 60, 13, 4, 2);
      B('#265c42', 9, 0, 5, 3); B('#3e8948', 10, 1, 3, 1); B('#265c42', 45, 0, 5, 3); B('#3e8948', 46, 1, 3, 1); B('#ffffff', 20, 7, 12, 1); B('#ffffff', 48, 7, 6, 1); B('#181425', 0, 9, 2, 3); B('#181425', 64, 9, 2, 3); });
    S.drift = slSpr(66, 38, function (B) { slEll(B, '#8fb8e0', 33, 34, 33, 4); slEll(B, '#c7dcf0', 33, 22, 30, 15); slEll(B, '#ffffff', 31, 20, 27, 14); slEll(B, '#ffffff', 20, 12, 12, 9); slEll(B, '#c7dcf0', 46, 26, 12, 6); slEll(B, '#ffffff', 44, 24, 11, 5); B('#8fb8e0', 6, 33, 54, 1);
      B('#733e39', 49, 2, 2, 14); B('#733e39', 51, 5, 3, 1); B('#733e39', 46, 8, 3, 1); B('#eaf3fb', 14, 8, 2, 1); B('#eaf3fb', 26, 14, 2, 1); B('#2ce8f5', 36, 12, 1, 1); B('#2ce8f5', 12, 20, 1, 1); });
    S.hole = slSpr(58, 26, function (B) { slEll(B, '#ffffff', 29, 13, 29, 12); slEll(B, '#8fb8e0', 29, 13, 26, 10); slEll(B, '#124e89', 29, 14, 23, 8); slEll(B, '#181425', 29, 15, 19, 6); B('#0099db', 14, 12, 8, 1); B('#0099db', 30, 17, 10, 1); B('#2ce8f5', 20, 15, 4, 1);
      B('#ffffff', 36, 11, 6, 2); B('#c7dcf0', 37, 13, 4, 1); B('#ffffff', 8, 14, 3, 2); });
    S.fisher = slSpr(64, 66, function (B) {
      slEll(B, '#8fb8e0', 14, 59, 13, 5); slEll(B, '#124e89', 14, 60, 10, 3); slEll(B, '#181425', 14, 60, 7, 2);
      B('#181425', 34, 44, 24, 16); B('#733e39', 35, 45, 22, 14); B('#b86f50', 35, 45, 22, 3); B('#3e2731', 45, 50, 2, 6);
      B('#181425', 28, 20, 26, 28); B('#265c42', 29, 21, 24, 26); B('#3e8948', 29, 21, 4, 22); B('#193c3e', 47, 23, 6, 24);
      B('#181425', 22, 44, 18, 10); B('#3a4466', 23, 45, 16, 8); B('#181425', 16, 52, 12, 8); B('#3e2731', 17, 53, 10, 6);
      B('#181425', 31, 5, 20, 17); B('#733e39', 32, 6, 18, 8); B('#b86f50', 32, 6, 18, 2); B('#733e39', 46, 12, 5, 8); B('#e8b796', 32, 13, 14, 8); B('#c98a5e', 32, 19, 8, 2); B('#181425', 35, 15, 2, 2); B('#f4f4f4', 32, 18, 9, 4);
      B('#181425', 20, 27, 12, 6); B('#265c42', 21, 28, 11, 4); B('#e43b44', 18, 28, 4, 4);
      B('#3e2731', 4, 12, 16, 1); B('#3e2731', 8, 13, 12, 1); B('#3e2731', 12, 14, 8, 15); B('#733e39', 4, 11, 1, 2); B('#c0cbdc', 4, 13, 1, 44); B('#e43b44', 3, 54, 3, 3);
      B('#181425', 54, 50, 9, 10); B('#5a6988', 55, 51, 7, 8); B('#c0cbdc', 55, 51, 7, 1); });
    function sled(fr) { return slSpr(48, 36, function (B) {
      B('#181425', 4, 26, 42, 4); B('#b86f50', 5, 27, 40, 2); B('#5a6988', 2, 33, 44, 2); B('#5a6988', 44, 29, 2, 5); B('#5a6988', 8, 29, 2, 4); B('#5a6988', 34, 29, 2, 4); B('#5a6988', 0, 31, 3, 2);
      B('#181425', 14, 10, 20, 17); B('#f77622', 15, 11, 18, 15); B('#feae34', 15, 11, 4, 12); B('#181425', 30, 20, 14, 7); B('#3a4466', 31, 21, 12, 5); B('#181425', 40, 20, 6, 6);
      B('#181425', 16, 0, 16, 12); B('#0099db', 17, 1, 14, 5); B('#2ce8f5', 17, 1, 14, 2); B('#e8b796', 21, 6, 10, 5); B('#181425', 27, 7, 2, 2); B('#ffffff', 22, -1 + (fr ? 1 : 0), 4, 2); B('#e43b44', 14, 9, 18, 3); B('#e43b44', 10 - (fr ? 2 : 0), 10, 5, 2);
      B('#181425', 30, 13, 9, 5); B('#f77622', 31, 14, 7, 3); B('#e43b44', 37, 13 - (fr ? 3 : 0), 4, 4); }); }
    S.sled = [sled(0), sled(1)];
    function dog(fr) { return slSpr(44, 30, function (B) {
      B('#181425', 8, 9, 26, 12); B('#b86f50', 9, 10, 24, 10); B('#733e39', 9, 10, 24, 3); B('#f4f4f4', 26, 16, 7, 4);
      B('#181425', 30, 2, 13, 12); B('#b86f50', 31, 3, 11, 10); B('#733e39', 31, 1, 4, 6); B('#181425', 38, 6, 2, 2); B('#181425', 41, 8, 3, 3); B('#f4f4f4', 36, 10, 6, 3); B('#e43b44', 38, 13, 3, 3 + fr);
      B('#181425', 2, fr ? 4 : 7, 8, 4); B('#b86f50', 3, fr ? 5 : 8, 7, 2); B('#f4f4f4', 2, fr ? 5 : 8, 2, 2);
      if (fr) { B('#733e39', 6, 20, 4, 8); B('#733e39', 14, 20, 4, 5); B('#733e39', 24, 20, 4, 5); B('#733e39', 34, 18, 4, 8); B('#f4f4f4', 4, 26, 4, 2); B('#f4f4f4', 36, 25, 4, 2); }
      else { B('#733e39', 11, 20, 4, 9); B('#733e39', 16, 20, 4, 8); B('#733e39', 24, 20, 4, 8); B('#733e39', 29, 20, 4, 9); B('#f4f4f4', 11, 27, 4, 2); B('#f4f4f4', 29, 27, 4, 2); } }); }
    S.dog = [dog(0), dog(1)];
    S.coin = [14, 10, 4, 10].map(function (w, i) { return slSpr(16, 16, function (B) { var x0 = 8 - w / 2; if (w > 4) { slEll(B, '#b86f50', 8, 8, w / 2 + 1, 8); slEll(B, '#feae34', 8, 8, w / 2, 7); slEll(B, '#fee761', 8, 7, Math.max(1, w / 2 - 2), 5); B('#ffffff', x0 + 2, 4, 2, 2); if (w > 10) { B('#feae34', 6, 6, 4, 4); B('#b86f50', 7, 7, 2, 2); } } else { B('#b86f50', 6, 0, 4, 16); B('#feae34', 7, 1, 2, 14); B('#fee761', 7, 2, 1, 8); } }); });
    S.puck = slSpr(16, 12, function (B) { slEll(B, '#ffffff', 8, 7, 8, 4); slEll(B, '#ffffff', 8, 4, 8, 4); slEll(B, '#3a4466', 8, 7, 7, 3); B('#3a4466', 1, 4, 14, 4); slEll(B, '#8b9bb4', 8, 4, 7, 3); slEll(B, '#c0cbdc', 8, 4, 5, 2); B('#ffffff', 5, 3, 4, 1); });
    S.puck0 = slSpr(16, 12, function (B) { slEll(B, '#5a6988', 8, 6, 8, 5); slEll(B, '#181425', 8, 6, 7, 4); B('#5a6988', 5, 5, 6, 1); B('#5a6988', 7, 3, 1, 5); });
    S.fir = slSpr(44, 78, function (B) { B('#3e2731', 20, 62, 5, 14); var y, w; for (var t = 0; t < 5; t++) for (y = 0; y < 16; y++) { w = Math.round((y + 2) * (0.75 + t * 0.2)); B(y > 12 ? '#193c3e' : '#265c42', 22 - w, 4 + t * 12 + y, w * 2, 1); if (y < 4) B('#ffffff', 22 - w, 4 + t * 12 + y, Math.max(2, w + 2), 1); }
      B('#ffffff', 21, 2, 3, 3); slEll(B, '#ffffff', 22, 76, 18, 2); });
    function flag(cl, dk) { return slSpr(22, 46, function (B) { slEll(B, '#c7dcf0', 6, 43, 6, 2); B('#181425', 4, 2, 3, 42); B('#c0cbdc', 5, 3, 1, 40); for (var i = 0; i < 7; i++) { B('#181425', 7, 3 + i, 14 - i * 2, 1); B('#181425', 7, 16 - i, 14 - i * 2, 1); } for (i = 0; i < 6; i++) { B(cl, 7, 4 + i, 12 - i * 2, 1); B(dk, 7, 15 - i, 12 - i * 2, 1); } B('#181425', 3, 0, 5, 3); B('#fee761', 4, 1, 3, 1); }); }
    S.flagR = flag('#e43b44', '#9e2835'); S.flagB = flag('#0099db', '#124e89');
    S.reeds = slSpr(40, 34, function (B) { slEll(B, '#c7dcf0', 20, 28, 20, 6); slEll(B, '#ffffff', 19, 26, 17, 5); var xs = [8, 13, 17, 22, 27, 31], hs = [16, 22, 12, 24, 18, 13]; for (var i = 0; i < 6; i++) { B('#b86f50', xs[i], 26 - hs[i], 1, hs[i]); B('#733e39', xs[i] - 1, 24 - hs[i], 3, 6); } B('#ead4aa', 10, 16, 1, 9); B('#ead4aa', 25, 12, 1, 12); });
    function lamp(on) { return slSpr(22, 84, function (B) { B('#181425', 9, 14, 4, 68); B('#3a4466', 10, 14, 2, 68); B('#181425', 6, 80, 10, 4); B('#181425', 4, 4, 14, 12); B(on ? '#fee761' : '#8b9bb4', 6, 6, 10, 8); if (on) B('#ffffff', 8, 8, 6, 4); B('#181425', 2, 2, 18, 3); B('#181425', 8, 0, 6, 2); B('#ffffff', 3, 1, 16, 1); }); }
    S.lamp = [lamp(0), lamp(1)];
    return (SLSP = S);
  }

  /* ===== пейзаж: слои рисуются один раз на вид и время суток, живые мелочи каждый кадр ===== */
  var SLSKY = {
    morning: ['#5a4a7c', '#8a5a8c', '#c9708a', '#f09c88', '#f7c9a0', '#fbe6c0'],
    day: ['#2f7fc4', '#4496d6', '#63ade3', '#8cc6ee', '#b9def6', '#e2f2fb'],
    evening: ['#262b44', '#4a3560', '#8a3f6c', '#d0573f', '#f08a3a', '#fbc266'],
    night: ['#0b0a16', '#11112a', '#161a38', '#1c2346', '#243058', '#2e3f6c']
  };
  var SLLIGHT = { morning: { bg: '#f3c9cc', gr: '#ffe3de' }, day: { bg: '', gr: '' }, evening: { bg: '#c9826e', gr: '#f2b9a2' }, night: { bg: '#39416f', gr: '#6470b4' } };
  function slScene(scene, tod, HZ) {
    var LW = SLW + 64, R = slRng(scene * 97 + 13), i, x, y, emit = { smoke: [], blink: [], stars: [], lamps: [] }, night = tod === 'night', dusk = tod === 'evening', lit = night || dusk, name = SLDAYS[scene], mist = name === 'МЕТЕЛЬ';
    var sky = slCan(LW, HZ), far = slCan(LW, HZ), near = slCan(LW, HZ + 6), sx = sky.getContext('2d'), fx = far.getContext('2d'), nx = near.getContext('2d');
    function mk(c) { return function (cl, bx, by, bw, bh) { c.fillStyle = cl; c.fillRect(Math.round(bx), Math.round(by), Math.round(bw), Math.round(bh)); }; }
    var Bs = mk(sx), Bf = mk(fx), Bn = mk(nx);
    // небо полосами, между полосами шахматная строка
    var pal = SLSKY[tod].slice(); if (mist) pal = { morning: ['#6c6f86', '#8b8fa3', '#a6abbb', '#bcc2cf', '#cdd3dd', '#dde2e9'], day: ['#7f8ea6', '#96a4b8', '#abb8c8', '#bfcad6', '#d0d9e2', '#e0e7ed'], evening: ['#34344e', '#4b4962', '#665f78', '#857688', '#a08a92', '#b79c9a'], night: ['#0d0d18', '#131424', '#191b30', '#20233c', '#282c48', '#313654'] }[tod];
    if (name === 'ЗАКАТ' && tod === 'day') pal = ['#3d6fb0', '#6f8fc4', '#a9a4c8', '#e0a9a0', '#f6b77c', '#fbd28a'];
    var bh = Math.ceil(HZ / pal.length); for (i = 0; i < pal.length; i++) { Bs(pal[i], 0, i * bh, LW, bh); if (i) for (x = 0; x < LW; x += 4) { Bs(pal[i], x, i * bh - 2, 2, 2); Bs(pal[i - 1], x + 2, i * bh, 2, 2); } }
    // звёзды
    if (night || dusk) { var ns = night ? 90 : 16; for (i = 0; i < ns; i++) { x = R() * LW; y = R() * HZ * (night ? 0.8 : 0.35); var big = R() < 0.14; if (mist && R() < 0.8) continue; Bs(R() < 0.25 ? '#8b9bb4' : '#ffffff', x, y, 1, 1); if (big) { Bs('#ffffff', x - 1, y, 3, 1); Bs('#ffffff', x, y - 1, 1, 3); emit.stars.push([Math.round(x), Math.round(y), R() * 6]); } } }
    // солнце или луна
    var sun = { morning: [118, HZ - 34, 13, '#fee761', '#feae34'], day: [270, 46, 11, '#ffffff', '#fee761'], evening: [250, HZ - 26, 15, '#feae34', '#f77622'], night: [96, 52, 12, '#f4f4f4', '#c0cbdc'] }[tod];
    if (name === 'ГОРЫ НА РАССВЕТЕ' && tod === 'morning') sun = [246, Math.round(HZ * 0.52), 13, '#fee761', '#feae34'];
    if (name === 'ЗАКАТ' && !night) sun = [192, HZ - 56, 26, tod === 'day' ? '#fee761' : '#feae34', tod === 'day' ? '#feae34' : '#e43b44'];
    if (mist) { sun[3] = night ? '#8b9bb4' : '#dfe6ee'; sun[4] = night ? '#5a6988' : '#c0cbdc'; }
    var glow = night ? 'rgba(192,203,220,' : tod === 'day' ? 'rgba(255,255,255,' : 'rgba(254,231,97,';
    function disc(B, cl, cx, cy, r) { slEll(B, cl, cx, cy, r, r); }
    if (!mist) { disc(Bs, glow + '0.10)', sun[0], sun[1], sun[2] + 14); disc(Bs, glow + '0.14)', sun[0], sun[1], sun[2] + 7); }
    disc(Bs, sun[4], sun[0], sun[1], sun[2]); disc(Bs, sun[3], sun[0] - 1, sun[1] - 1, sun[2] - 2);
    if (night && !mist) { Bs('#c0cbdc', sun[0] - 5, sun[1] - 4, 4, 3); Bs('#c0cbdc', sun[0] + 2, sun[1] + 2, 5, 4); Bs('#c0cbdc', sun[0] - 2, sun[1] + 5, 2, 2); Bs('#c0cbdc', sun[0] + 4, sun[1] - 6, 2, 2); }
    // облака
    var cc = { morning: ['#fbe6c0', '#f09c88'], day: ['#ffffff', '#d5e8f6'], evening: ['#f08a3a', '#8a3f6c'], night: ['#243058', '#161a38'] }[tod], ncl = [3, 2, 3, 4, 1, 3, 0][scene];
    for (i = 0; i < ncl; i++) { x = 20 + R() * (LW - 80); y = 24 + R() * (HZ * 0.45); var w = 30 + R() * 40; Bs(cc[1], x + 4, y + 4, w, 4); Bs(cc[0], x, y, w, 5); Bs(cc[0], x + 8, y - 4, w * 0.5, 4); Bs(cc[0], x + w * 0.3, y + 5, w * 0.5, 2); }

    // общие кисти
    function ridge(B, col, base, amp, step, seed, shade, capC, capH) { var r = slRng(seed), h = base, tgt = base, px, top = [], sm = capC || shade ? 1 : step / 9; for (px = 0; px < LW; px += step) { if (r() < 0.3 * sm) tgt = base + (r() - 0.3) * amp; h += (tgt - h) * 0.4 * sm + (r() - 0.5) * amp * 0.12 * sm; var hh = Math.max(4, Math.round(h)); top.push(hh); B(col, px, HZ - hh, step, hh); }
      for (px = 0; px < top.length; px++) { var up = top[px], prev = top[px - 1] || up; if (shade && up < prev) B(shade, px * step, HZ - up, step, up); if (capC && up > base + amp * 0.12) { var ch = Math.min(capH, up - base - amp * 0.1) + (px % 3); B(capC, px * step, HZ - up, step, ch); emit.caps = emit.caps || []; emit.caps.push([px * step, HZ - up, step, Math.max(2, ch - 2), up < prev]); } } return top; }
    function fir(B, cx, by, h, col, snow) { var w, yy; B('#3e2731', cx, by - 3, 1, 3); for (yy = 0; yy < h; yy++) { w = Math.round((yy % Math.max(4, Math.round(h / 3)) + 1) * 0.6 + yy * 0.18); B(col, cx - w, by - h + yy - 2, w * 2 + 1, 1); } if (snow) { B('#ffffff', cx - 1, by - h - 2, 2, 2); B('#ffffff', cx - 2, by - h + Math.round(h / 3) - 2, 3, 1); B('#ffffff', cx - 3, by - h + Math.round(h * 2 / 3) - 2, 4, 1); } }
    function house(B, hx, by, w, h, wall, win) { B('#181425', hx - 1, by - h - 1, w + 2, h + 1); B(wall, hx, by - h, w, h); B('#3e2731', hx, by - h, w, 2); var rh = Math.round(w * 0.36); for (var k = 0; k < rh; k++) { B('#181425', hx - 3 + k * 1.3, by - h - 1 - k, w + 6 - k * 2.6, 1); B(k < 2 ? '#c7dcf0' : '#ffffff', hx - 2 + k * 1.3, by - h - 2 - k, w + 4 - k * 2.6, 1); }
      B('#181425', hx + w - 9, by - h - rh - 5, 5, 8); B('#733e39', hx + w - 8, by - h - rh - 4, 3, 7); B('#ffffff', hx + w - 9, by - h - rh - 6, 5, 2); emit.smoke.push([hx + w - 7, by - h - rh - 8]);
      B('#181425', hx + 4, by - h + 5, 8, 8); B('#3a4466', hx + 5, by - h + 6, 6, 6); win.push([hx + 5, by - h + 6, 6, 6]); if (w > 26) { B('#181425', hx + w - 14, by - h + 5, 8, 8); B('#3a4466', hx + w - 13, by - h + 6, 6, 6); win.push([hx + w - 13, by - h + 6, 6, 6]); } B('#ffffff', hx - 2, by - 2, w + 4, 2); }
    var wins = [];
    if (name === 'ГОРЫ НА РАССВЕТЕ') { ridge(Bf, '#9aa9c4', HZ * 0.42, HZ * 0.5, 4, 11, '#7f8fb0', '#ffffff', 16); ridge(Bf, '#5a6988', HZ * 0.2, HZ * 0.34, 3, 12, '#3a4466', '#eaf3fb', 9); ridge(Bn, '#3a4466', 14, 14, 3, 13, null); for (i = 0; i < 46; i++) fir(Bn, R() * LW, HZ + 1, 8 + R() * 9, R() < 0.5 ? '#265c42' : '#193c3e', R() < 0.4); }
    else if (name === 'СОСНОВЫЙ ЛЕС') { ridge(Bf, '#8b9bb4', HZ * 0.2, HZ * 0.14, 3, 21, null); for (i = 0; i < 70; i++) fir(Bf, R() * LW, HZ - 8 - R() * 10, 16 + R() * 14, '#3a5f6a', 0); for (i = 0; i < 46; i++) fir(Bf, R() * LW, HZ - 2 - R() * 5, 24 + R() * 20, '#265c42', R() < 0.5); for (i = 0; i < 20; i++) fir(Bn, i * 20 + R() * 12, HZ + 2, 38 + R() * 34, '#193c3e', 1); }
    else if (name === 'ДЕРЕВНЯ') { ridge(Bf, '#aebbd0', HZ * 0.24, HZ * 0.1, 2, 31, null); for (i = 0; i < 30; i++) fir(Bf, R() * LW, HZ - 10 - R() * 8, 12 + R() * 12, '#3a5f6a', 0); ridge(Bf, '#ffffff', 12, 8, 2, 32, null);
      var hs = [[18, 30, 22, '#733e39'], [64, 26, 18, '#b86f50'], [104, 36, 24, '#8b9bb4'], [158, 28, 20, '#733e39'], [204, 34, 22, '#b86f50'], [258, 26, 18, '#9e2835'], [300, 32, 24, '#733e39'], [346, 26, 19, '#b86f50']];
      hs.forEach(function (q) { house(Bn, q[0], HZ - 2, q[1], q[2], q[3], wins); });
      Bn('#181425', 143, HZ - 58, 9, 56); Bn('#c0cbdc', 144, HZ - 57, 7, 55); Bn('#181425', 141, HZ - 64, 13, 7); Bn('#ffffff', 142, HZ - 66, 11, 3); Bn('#733e39', 146, HZ - 74, 3, 9); Bn('#fee761', 146, HZ - 77, 3, 3); wins.push([146, HZ - 50, 3, 5]); Bn('#3a4466', 146, HZ - 50, 3, 5);
      for (x = 0; x < LW; x += 7) { Bn('#733e39', x, HZ - 8, 2, 7); } Bn('#b86f50', 0, HZ - 6, LW, 1); for (i = 0; i < 8; i++) fir(Bn, 46 + i * 44 + R() * 8, HZ + 1, 14 + R() * 10, '#265c42', 1); }
    else if (name === 'СЕВЕРНОЕ СИЯНИЕ') { ridge(Bf, '#aebbd0', HZ * 0.16, HZ * 0.1, 3, 41, null); ridge(Bf, '#dfe9f5', 14, 10, 2, 42, null); for (i = 0; i < 14; i++) fir(Bn, R() * LW, HZ + 1, 9 + R() * 12, '#193c3e', 1);
      Bn('#181425', 219, HZ - 15, 22, 14); Bn('#733e39', 220, HZ - 14, 20, 12); for (i = 0; i < 6; i++) Bn('#ffffff', 217 + i * 1.6, HZ - 16 - i, 26 - i * 3.2, 1); Bn('#3a4466', 224, HZ - 10, 5, 5); wins.push([224, HZ - 10, 5, 5]); emit.smoke.push([236, HZ - 22]); Bn('#733e39', 235, HZ - 22, 3, 6);
      emit.aurora = 1; }
    else if (name === 'ОГНИ ГОРОДА') { var r2 = slRng(51); for (x = 0; x < LW;) { var bw2 = 10 + Math.floor(r2() * 16), bh2 = 20 + Math.floor(r2() * HZ * 0.3); Bf('#8b9bb4', x, HZ - bh2 - 8, bw2, bh2 + 8); for (y = HZ - bh2 - 4; y < HZ - 12; y += 5) for (i = x + 2; i < x + bw2 - 2; i += 4) if (r2() < 0.45) wins.push([i, y, 2, 2, 1]); x += bw2 + Math.floor(r2() * 5); }
      for (x = -4; x < LW;) { var bw3 = 16 + Math.floor(r2() * 22), bh3 = 18 + Math.floor(r2() * HZ * 0.42); Bn('#181425', x - 1, HZ - bh3 - 1, bw3 + 2, bh3 + 1); Bn(r2() < 0.5 ? '#5a6988' : '#3a4466', x, HZ - bh3, bw3, bh3); Bn('#ffffff', x, HZ - bh3 - 1, bw3, 1); if (r2() < 0.3) { Bn('#181425', x + 4, HZ - bh3 - 7, 2, 6); if (r2() < 0.5) emit.blink.push([x + 4, HZ - bh3 - 8, '#e43b44']); }
        for (y = HZ - bh3 + 4; y < HZ - 10; y += 6) for (i = x + 3; i < x + bw3 - 3; i += 5) { Bn('#262b44', i, y, 3, 3); if (r2() < 0.55) wins.push([i, y, 3, 3, 2]); } x += bw3 + 2 + Math.floor(r2() * 8); }
      Bf('#181425', 180, HZ * 0.16, 2, HZ * 0.84); Bf('#5a6988', 177, HZ * 0.42, 8, 5); Bf('#5a6988', 179, HZ * 0.3, 4, HZ * 0.6); emit.blink.push([180, HZ * 0.16 - 2, '#e43b44']); emit.blink.push([180, HZ * 0.42 - 2, '#e43b44']);
      Bn('#181425', 300, HZ - 46, 6, 44); Bn('#733e39', 301, HZ - 45, 4, 43); Bn('#ffffff', 300, HZ - 47, 6, 2); emit.smoke.push([302, HZ - 50]); for (x = 6; x < LW; x += 30) { Bn('#181425', x, HZ - 12, 1, 11); Bn('#181425', x - 1, HZ - 13, 3, 2); emit.lamps.push([x, HZ - 12]); } Bn('#3a4466', 0, HZ - 3, LW, 3); emit.cityGlow = 1; }
    else if (name === 'МЕТЕЛЬ') { ridge(Bf, '#b3bccb', HZ * 0.22, HZ * 0.12, 3, 61, null); for (i = 0; i < 50; i++) fir(Bf, R() * LW, HZ - 4 - R() * 8, 18 + R() * 16, '#8795a8', 0); for (i = 0; i < 16; i++) fir(Bn, i * 25 + R() * 14, HZ + 2, 26 + R() * 22, '#5a6f7a', 1); emit.blizzard = 1; }
    else { ridge(Bf, '#8b9bb4', HZ * 0.24, HZ * 0.2, 3, 71, null); ridge(Bf, '#5a6988', HZ * 0.12, HZ * 0.14, 2, 72, null); ridge(Bn, '#3a4466', 10, 10, 2, 73, null);
      // одинокое дерево и мельница
      var tx0 = 86, ty = HZ - 12; Bn('#181425', tx0, ty - 34, 3, 36); Bn('#181425', tx0 - 10, ty - 30, 10, 2); Bn('#181425', tx0 - 12, ty - 36, 2, 7); Bn('#181425', tx0 + 3, ty - 26, 11, 2); Bn('#181425', tx0 + 13, ty - 34, 2, 9); Bn('#181425', tx0 - 4, ty - 44, 2, 12); Bn('#181425', tx0 + 4, ty - 42, 2, 9); Bn('#181425', tx0 - 6, ty - 20, 6, 2);
      Bn('#181425', 286, HZ - 34, 14, 28); Bn('#3a4466', 287, HZ - 33, 12, 26); Bn('#181425', 284, HZ - 38, 18, 5); Bn('#181425', 292, HZ - 56, 2, 40); Bn('#181425', 274, HZ - 38, 38, 2); for (i = 0; i < 16; i++) fir(Bn, R() * LW, HZ + 1, 8 + R() * 8, '#262b44', 0); }
    // берег: снежная полоса и камыши (в ближнем слое)
    Bn('#c7dcf0', 0, HZ - 4, LW, 4); Bn('#ffffff', 0, HZ - 5, LW, 3); for (i = 0; i < 26; i++) { x = R() * LW; var rh2 = 4 + R() * 6; Bn('#b86f50', x, HZ - 4 - rh2, 1, rh2 + 2); Bn('#733e39', x - 1, HZ - 5 - rh2, 3, 3); } for (x = 0; x < LW; x += 9) Bn('#8fb8e0', x + (x * 7 % 5), HZ - 1, 5, 1);
    Bn('#8fb8e0', 0, HZ, LW, 1);
    // фонари на берегу
    var lp = [40, 150, 236, 344]; lp.forEach(function (lx) { Bn('#181425', lx, HZ - 26, 2, 24); Bn('#181425', lx - 2, HZ - 30, 6, 5); Bn('#8b9bb4', lx - 1, HZ - 29, 4, 3); Bn('#ffffff', lx - 3, HZ - 31, 8, 1); emit.lamps.push([lx + 1, HZ - 28, 1]); });
    // свет времени суток, потом всё, что светится само
    var L = SLLIGHT[tod]; slTint(far, L.bg); slTint(near, L.bg); if (mist) { fx.fillStyle = night ? 'rgba(20,22,40,.35)' : 'rgba(220,226,234,.5)'; fx.globalCompositeOperation = 'source-atop'; fx.fillRect(0, 0, LW, HZ); fx.globalCompositeOperation = 'source-over'; }
    if (emit.caps && tod !== 'day') { var cg = { morning: ['#ffd0bc', '#f09c88'], evening: ['#f8b07c', '#c9708a'], night: ['#9aa8d8', '#5a6aa0'] }[tod]; emit.caps.forEach(function (q) { Bf(cg[q[4] ? 1 : 0], q[0], q[1], q[2], q[3]); }); }
    if (emit.caps && tod === 'day' && name === 'ГОРЫ НА РАССВЕТЕ') emit.caps.forEach(function (q) { if (!q[4]) Bf('#ffe9e0', q[0], q[1], q[2], Math.min(3, q[3])); });
    var wOn = tod === 'night' ? 0.75 : tod === 'evening' ? 0.9 : tod === 'morning' ? 0.35 : 0, wr = slRng(scene + 5);
    wins.forEach(function (q) { if (wr() > wOn) return; var B = q[4] === 1 ? Bf : Bn, c = wr() < 0.8 ? '#fee761' : '#feae34'; B(c, q[0], q[1], q[2], q[3]); if (q[3] > 4) { B('#feae34', q[0], q[1] + q[3] - 2, q[2], 2); B('#181425', q[0] + Math.floor(q[2] / 2), q[1], 1, q[3]); nx.fillStyle = 'rgba(254,231,97,.16)'; nx.fillRect(q[0] - 2, q[1] - 2, q[2] + 4, q[3] + 4); } if (q[4] && wr() < 0.05) emit.blink.push([q[0], q[1], c, q[2]]); });
    if (lit) emit.lamps.forEach(function (q) { Bn('#fee761', q[0] - (q[2] ? 2 : 1), q[1] - (q[2] ? 1 : 0), q[2] ? 4 : 2, q[2] ? 3 : 2); nx.fillStyle = 'rgba(254,231,97,.14)'; for (var r = 3; r <= 9; r += 3) slEll(function (c, bx, by, w2, h2) { nx.fillRect(bx, by, w2, h2); }, '', q[0], q[1], r, r); });
    if (emit.cityGlow && lit) { fx.globalCompositeOperation = 'destination-over'; for (i = 0; i < 4; i++) { fx.fillStyle = 'rgba(247,118,34,' + (0.07 + i * 0.05) + ')'; fx.fillRect(0, HZ - 80 + i * 18, LW, 80 - i * 18); } fx.globalCompositeOperation = 'source-over'; }
    return { sky: sky, far: far, near: near, emit: emit, sun: sun, tod: tod, scene: scene, name: name, lit: lit, night: night, mist: mist };
  }

  /* ===== герой: спрайт игры со спины. Шапка, шарф, варежки и клюшка дорисованы поверх, сам спрайт не перекрашен ===== */
  function slHero(x, a, T, img, col, px, py) {
    var B = function (cl, bx, by, w, h) { x.fillStyle = cl; x.fillRect(bx, by, w, h); }, shirt = (col && col.shirt) || '#e43b44', dk = '#9e2835', air = a.jt >= 0 ? Math.sin(Math.PI * a.jt / SLJD) : 0, fall = a.fall > 0 ? 1 - a.fall / 0.95 : -1;
    var ph = T * (5 + a.v / SLV0 * 2), st = Math.sin(ph), bob = air > 0 || fall >= 0 ? 0 : Math.round(Math.abs(st) * 1.5), lean = slClamp(a.vx * 0.09, -0.2, 0.2), jy = Math.round(air * 40);
    // тень
    x.globalAlpha = 0.25; slEll(B, '#181425', px, py + 1, Math.round(19 - air * 7), 3); x.globalAlpha = 1;
    x.save(); x.translate(px, py - jy);
    if (fall >= 0) { var bounce = Math.abs(Math.sin(fall * Math.PI * 2)) * (1 - fall) * 22; x.translate(0, -bounce - 14 * Math.min(1, fall * 3)); x.rotate((fall < 0.75 ? fall / 0.75 : 1) * Math.PI * 2.5 * (a.hits % 2 ? 1 : -1)); x.translate(0, 30); }
    else x.transform(1, 0, -lean, 1, 0, 0);
    if (a.inv > 0 && a.fall <= 0 && Math.floor(T * 12) % 2) x.globalAlpha = 0.45;
    var lL = air > 0 ? -5 : st > 0.3 ? -2 : 0, lR = air > 0 ? -5 : st < -0.3 ? -2 : 0, oy = -84 - bob;
    // клюшка: в правой руке, крюк на льду
    for (var i = 0; i < 13; i++) { B('#733e39', 14 + i, -24 + i * 2 - bob - (air > 0 ? 6 : 0), 3, 2); B('#b86f50', 14 + i, -24 + i * 2 - bob - (air > 0 ? 6 : 0), 1, 2); }
    B('#181425', 25, -4 - (air > 0 ? 6 : 0), 15, 4); B('#733e39', 26, -3 - (air > 0 ? 6 : 0), 13, 2); B('#181425', 31, -3 - (air > 0 ? 6 : 0), 2, 2); B('#181425', 35, -3 - (air > 0 ? 6 : 0), 2, 2);
    if (img && img.complete && img.naturalWidth) {
      x.drawImage(img, 0, 73, 20, 11, -20 - (lL ? 1 : 0), -11 + lL, 20, 11); x.drawImage(img, 20, 73, 20, 11, 0 + (lR ? 1 : 0), -11 + lR, 20, 11); x.drawImage(img, 0, 0, 40, 73, -20, oy, 40, 73);
    } else { B('#3a4466', -13, -11 + lL, 10, 7); B('#3a4466', 3, -11 + lR, 10, 7); B('#181425', -14, -5 + lL, 12, 5); B('#181425', 3, -5 + lR, 12, 5); B('#3a4466', -20, oy + 43, 40, 30); B('#3a4466', -9, oy + 40, 18, 4); }
    // лезвия коньков
    B('#c0cbdc', -15 - (lL ? 1 : 0), lL, 13, 1); B('#c0cbdc', 2 + (lR ? 1 : 0), lR, 13, 1);
    // спина куртки: молнии сзади нет, есть капюшон
    B('#3a4466', -1, oy + 43, 2, 24); B('#262b44', -9, oy + 45, 18, 1); B('#262b44', -10, oy + 46, 1, 7); B('#262b44', 9, oy + 46, 1, 7); B('#262b44', -9, oy + 53, 3, 1); B('#262b44', 6, oy + 53, 3, 1); B('#262b44', -6, oy + 54, 12, 1); B('#465176', -8, oy + 46, 16, 2);
    // затылок
    B('#3c1c0f', -12, oy + 22, 23, 14); B('#4c3426', -12, oy + 22, 2, 12); B('#4c3426', 9, oy + 22, 2, 12); B('#3c1c0f', -10, oy + 36, 20, 3); B('#4c3426', -4, oy + 30, 1, 5); B('#4c3426', 3, oy + 29, 1, 6);
    // шарф: обёрнут вокруг шеи, хвост сзади полощется на ветру
    var sw = Math.round(Math.sin(T * 9) * 2), sw2 = Math.round(Math.sin(T * 9 + 1) * 2);
    B('#181425', -13, oy + 36, 26, 9); B(shirt, -12, oy + 37, 24, 7); B(dk, -12, oy + 42, 24, 2); B('#ffffff', -6, oy + 37, 2, 5); B('#ffffff', 2, oy + 37, 2, 5);
    B('#181425', 5 + sw, oy + 43, 8, 9); B(shirt, 6 + sw, oy + 43, 6, 8); B('#181425', 6 + sw + sw2, oy + 51, 8, 8); B(shirt, 7 + sw + sw2, oy + 51, 6, 6); B('#ffffff', 7 + sw + sw2, oy + 55, 6, 1); B(dk, 7 + sw + sw2, oy + 57, 2, 2); B(dk, 11 + sw + sw2, oy + 57, 2, 2);
    // шапка с помпоном
    B('#181425', -8, oy + 9, 16, 2); B('#181425', -11, oy + 11, 22, 2); B('#181425', -13, oy + 13, 26, 10); B(shirt, -7, oy + 10, 14, 2); B(shirt, -10, oy + 12, 20, 2); B(shirt, -12, oy + 14, 24, 8); B(dk, -12, oy + 17, 24, 2); B('#ffffff', -12, oy + 15, 24, 1);
    B('#181425', -15, oy + 21, 30, 6); B('#ffffff', -14, oy + 22, 28, 4); B('#c0cbdc', -14, oy + 25, 28, 1); for (i = -12; i < 14; i += 4) B('#c0cbdc', i, oy + 22, 1, 3);
    B('#181425', -4, oy + 3, 8, 8); B('#ffffff', -3, oy + 4, 6, 6); B('#c0cbdc', -3, oy + 8, 6, 2); B('#ffffff', -4, oy + 5, 8, 3);
    // варежки
    B('#181425', -21, oy + 66, 9, 9); B(shirt, -20, oy + 67, 8, 7); B('#ffffff', -20, oy + 66, 8, 2); B('#181425', 12, oy + 66, 9, 9); B(shirt, 12, oy + 67, 8, 7); B('#ffffff', 12, oy + 66, 8, 2);
    x.restore(); x.globalAlpha = 1;
    // звёздочки после удара
    if (a.fall > 0) for (i = 0; i < 4; i++) { var an = T * 8 + i * 1.57, sx2 = px + Math.cos(an) * 22, sy2 = py - 50 + Math.sin(an) * 7; B('#fee761', Math.round(sx2) - 1, Math.round(sy2), 3, 1); B('#fee761', Math.round(sx2), Math.round(sy2) - 1, 1, 3); }
  }

  /* ===== один кадр ===== */
  function slPaint(V) {
    var a = V.a, c = V.c, x = c.getContext('2d'), H = V.H, HZ = V.HZ, HY = V.HY, CX = SLW / 2, T = V.T, sc = V.scene, SP = slSprites(), i, o, s, tr = V.tr, font = V.font;
    x.setTransform(V.k, 0, 0, V.k, 0, 0); x.imageSmoothingEnabled = false; x.globalAlpha = 1;
    function B(cl, bx, by, w, h) { x.fillStyle = cl; x.fillRect(Math.round(bx), Math.round(by), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }
    function tx(t, px, py, cl, sz, al, raw) { x.font = (sz || 8) + 'px ' + font; x.textAlign = al || 'center'; x.textBaseline = 'middle'; t = raw ? t : tr(t); x.fillStyle = '#181425'; x.fillText(t, px + 1, py + 1); x.fillStyle = cl; x.fillText(t, px, py); }
    var hx = a.x, par = function (kk) { return Math.round(-32 - hx * kk); };
    // пейзаж
    x.drawImage(sc.sky, par(3), 0);
    for (i = 0; i < sc.emit.stars.length; i++) { o = sc.emit.stars[i]; if (Math.sin(T * 2.2 + o[2]) > 0.55) B(sc.night ? '#0b0a16' : '#262b44', o[0] + par(3) - 1, o[1] - 1, 3, 3), B('#ffffff', o[0] + par(3), o[1], 1, 1); }
    if (sc.emit.aurora) {
      if (sc.lit) { for (i = 0; i < SLW; i += 4) { var w1 = Math.sin(i * 0.035 + T * 0.5), w2 = Math.sin(i * 0.011 - T * 0.3 + 2), top = HZ * 0.2 + w1 * 14 + w2 * 18, hh = 34 + Math.sin(i * 0.05 + T * 0.8) * 16 + w2 * 10, al = (sc.night ? 0.3 : 0.16) * (0.6 + 0.4 * Math.sin(i * 0.09 + T * 1.3));
          x.globalAlpha = al; B('#b55088', i, top - 6, 4, 6); x.globalAlpha = al * 1.5; B('#63c74d', i, top, 4, hh * 0.55); x.globalAlpha = al; B('#2ce8f5', i, top + hh * 0.55, 4, hh * 0.3); x.globalAlpha = al * 0.5; B('#2ce8f5', i, top + hh * 0.85, 4, hh * 0.3);
          if (i % 12 === 0) { x.globalAlpha = al * 0.7; B('#ffffff', i + 1, top - 2, 1, hh * 0.5); } } x.globalAlpha = 1; }
      else { var su = sc.sun, sx0 = su[0] + par(3); x.globalAlpha = 0.5; B('#ffffff', sx0 - 34, su[1] - 3, 3, 7); B('#fee761', sx0 - 35, su[1] - 1, 1, 3); B('#ffffff', sx0 + 31, su[1] - 3, 3, 7); B('#fee761', sx0 + 34, su[1] - 1, 1, 3); x.globalAlpha = 0.25; for (i = 0; i < 40; i++) { var an0 = Math.PI + i / 39 * Math.PI; B('#ffffff', sx0 + Math.cos(an0) * 33, su[1] + Math.sin(an0) * 33, 2, 2); } x.globalAlpha = 1; }
    }
    x.drawImage(sc.far, par(8), 0); x.drawImage(sc.near, par(16), 0);
    // дым из труб и мигающие огни
    for (i = 0; i < sc.emit.smoke.length; i++) { o = sc.emit.smoke[i]; for (var p = 0; p < 6; p++) { var age = (T * 0.35 + p / 6 + i * 0.13) % 1, sy = o[1] - age * 34, sxx = o[0] + par(16) + age * age * 16 + Math.sin(age * 9 + i) * 2, sz = 2 + age * 5; x.globalAlpha = (1 - age) * (sc.night ? 0.35 : 0.6); B(sc.night ? '#5a6988' : sc.tod === 'evening' ? '#e8b796' : '#ffffff', sxx, sy, sz, sz * 0.7); } }
    x.globalAlpha = 1;
    if (sc.lit) for (i = 0; i < sc.emit.blink.length; i++) { o = sc.emit.blink[i]; if (o[2] === '#e43b44') { if (Math.sin(T * 3 + i) > 0) { B('#e43b44', o[0] + par(o[3] ? 8 : 16), o[1], 2, 2); x.globalAlpha = 0.3; B('#e43b44', o[0] + par(16) - 1, o[1] - 1, 4, 4); x.globalAlpha = 1; } } else if (Math.sin(T * 0.7 + i * 2.1) > 0.6) B('#3a4466', o[0] + par(8), o[1], o[3], o[3]); }

    // лёд: полосами от горизонта, ближе темнее
    var ice = ['#f3f8fc', '#e9f1f9', '#dfe9f5', '#d6e3f2', '#cfdcec'], gh = H - HZ;
    for (i = 0; i < 5; i++) { var y0 = HZ + 1 + Math.round(gh * [0, 0.06, 0.16, 0.34, 0.6][i]); B(ice[i], 0, y0, SLW, H - y0); if (i) for (var dxx = 0; dxx < SLW; dxx += 4) B(ice[i], dxx + (i % 2) * 2, y0 - 1, 2, 1); }
    function proj(z) { return SLD / (z + SLD); }
    // отражение солнца или луны
    if (!sc.mist) { var rx = sc.sun[0] + par(3), rc = sc.sun[3]; for (i = 0; i < 12; i++) { x.globalAlpha = 0.4 * (1 - i / 12); var rw = sc.sun[2] * (0.5 + (i % 3) * 0.25) + i; B(rc, rx - rw / 2 + Math.sin(T * 2 + i) * 2, HZ + 3 + i * (3 + i * 0.5), rw, 1 + (i > 8 ? 1 : 0)); } x.globalAlpha = 1; }
    // царапины и снежные намёты на льду: едут навстречу, по ним видна скорость
    for (i = 0; i < 34; i++) { var z = ((i * 2.9 + (i * 7919 % 13) * 0.21 - a.dist) % 98 + 98) % 98 - 4; s = proj(z); var lx = ((i * 137) % 200 - 100) / 100 * 1.5, py0 = HZ + (HY - HZ) * s; if (py0 > H) continue; if (i % 5 === 0) { B('#ffffff', CX + lx * SLRW * s - 16 * s, py0, 32 * s, Math.max(1, 3 * s)); } else B(i % 2 ? '#b9cde4' : '#ffffff', CX + lx * SLRW * s - 9 * s, py0, 18 * s + 1, Math.max(1, s * 1.4)); }
    // всё, что стоит на льду: дальние сначала, герой на своём месте
    var list = [], n = a.objs.length;
    for (i = 0; i < n; i++) list.push(a.objs[i]);
    for (i = 0; i < 7; i++) { var zz = ((i * 14 - a.dist) % 98 + 98) % 98 - 4; list.push({ k: ['flagR', 'reeds', 'lamp', 'flagB', 'drift2', 'lamp', 'reeds'][i], x: (i % 2 ? 1 : -1) * (i % 3 === 0 ? 1.5 : 1.36), z: zz, side: 1 }); list.push({ k: ['reeds', 'lamp', 'flagB', 'drift2', 'lamp', 'flagR', 'reeds'][i], x: (i % 2 ? -1 : 1) * (i % 3 === 1 ? 1.52 : 1.38), z: zz + 5, side: 1 }); }
    list.push({ k: 'hero', z: 0, x: a.x }); list.sort(function (p1, p2) { return p2.z - p1.z; });
    var glows = [], nightK = sc.night ? 1 : sc.tod === 'evening' ? 0.5 : 0, heroAt = -1;
    function spr(im, px, py, s2, flip) { var w = im.width * s2, h = im.height * s2; if (flip) { x.save(); x.translate(Math.round(px), 0); x.scale(-1, 1); x.drawImage(im, Math.round(-w / 2), Math.round(py - h), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); x.restore(); } else x.drawImage(im, Math.round(px - w / 2), Math.round(py - h), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }
    for (i = 0; i < list.length; i++) {
      o = list[i]; if (o.k === 'hero') { heroAt = i; break; }
      slObj(o);
    }
    function slObj(o) {
      var s = proj(o.z), px = CX + o.x * SLRW * s, py = HZ + (HY - HZ) * s; if (py > H + 90 * s) return; x.globalAlpha = slClamp((s - 0.1) / 0.05, 0, 1); if (o.side && o.z < 0) x.globalAlpha = 1;
      if (o.k === 'coin') { var f = Math.floor(T * 8 + o.z * 0.3) & 3; x.globalAlpha *= 0.2; slEll(B, '#181425', px, py, 6 * s, 2 * s); x.globalAlpha = slClamp((s - 0.1) / 0.05, 0, 1); spr(SP.coin[f], px, py - (o.air ? 44 : 5) * s, s); if (nightK) glows.push([px, py - (o.air ? 50 : 12) * s, 9 * s, '#fee761', 0.12]); }
      else if (o.k === 'crack') { var hw = o.hw * SLRW * s, n2 = Math.max(4, Math.round(o.hw * 22)), seg = hw * 2 / n2, th = Math.max(1, 3 * s); for (var j = 0; j < n2; j++) { var yy = py + ((j * 7 + Math.round(o.x * 10)) % 3 - 1) * 3 * s; B('#ffffff', px - hw + j * seg, yy - th, seg + 1, th); B('#124e89', px - hw + j * seg, yy, seg + 1, th); B('#181425', px - hw + j * seg, yy + th * 0.3, seg + 1, Math.max(1, th * 0.5)); if (j % 3 === 1) B('#124e89', px - hw + j * seg, yy - 5 * s, Math.max(1, 2 * s), 5 * s); if (j % 4 === 2) B('#124e89', px - hw + j * seg, yy + th, Math.max(1, 2 * s), 6 * s); } }
      else if (o.k === 'sled') { x.globalAlpha *= 0.25; slEll(B, '#181425', px, py, 22 * s, 3 * s); x.globalAlpha = slClamp((s - 0.1) / 0.05, 0, 1); spr(SP.sled[Math.floor(T * 5) & 1], px, py, s, o.vx < 0); }
      else if (o.k === 'dog') { x.globalAlpha *= 0.25; slEll(B, '#181425', px, py, 18 * s, 3 * s); x.globalAlpha = slClamp((s - 0.1) / 0.05, 0, 1); spr(SP.dog[o.run ? Math.floor(T * 12) & 1 : 0], px, py + (o.run ? 0 : 1), s, o.dir < 0); if (o.run && o.z > 0 && o.z < 60) { var ex = px + o.dir * -4 * s; tx('!', ex, py - 36 * s - 4, '#e43b44', 8, 'center', 1); } }
      else if (o.k === 'fisher') { x.globalAlpha *= 0.22; slEll(B, '#181425', px + 8 * s, py, 26 * s, 4 * s); x.globalAlpha = slClamp((s - 0.1) / 0.05, 0, 1); spr(SP.fisher, px, py + 2 * s, s, o.flip); }
      else if (o.k === 'lamp') { spr(SP.lamp[sc.lit ? 1 : 0], px, py, s); if (sc.lit) { glows.push([px, py - 72 * s, 16 * s, '#fee761', 0.2]); glows.push([px - (o.x > 0 ? 1 : -1) * 26 * s, py + 2 * s, 54 * s, '#feae34', 0.1, 0.36]); } }
      else if (o.k === 'drift2') spr(SP.drift, px, py + 3 * s, s);
      else if (SP[o.k]) spr(SP[o.k], px, py + (o.k === 'hole' ? 12 : o.k === 'branch' ? 3 : 3) * s, s);
      x.globalAlpha = 1;
    }
    var hpy = HY, hpx = CX + a.x * SLRW;
    slHero(x, a, T, V.hero, V.colors, Math.round(hpx), hpy);
    for (i = heroAt + 1; i < list.length; i++) slObj(list[i]);
    // искры от собранных шайб
    for (i = a.fx.length - 1; i >= 0; i--) { o = a.fx[i]; var ft2 = 1 - o.t / 0.35, fxp = CX + o.x * SLRW, fyp = HY - (o.air ? 60 : 24) - ft2 * 26; for (var q = 0; q < 6; q++) B(q % 2 ? '#fee761' : '#ffffff', fxp + Math.cos(q) * ft2 * 18, fyp + Math.sin(q) * ft2 * 12, 2, 2); tx('+5', fxp, fyp - 8, '#fee761', 8, 'center', 1); }
    // свет времени суток на льду и на всём, что на нём стоит
    var L = SLLIGHT[sc.tod].gr; if (L) { x.globalCompositeOperation = 'multiply'; x.fillStyle = L; x.fillRect(0, HZ + 1, SLW, H - HZ); if (sc.night) { x.fillStyle = '#39416f'; var hy0 = HY - 96; x.fillRect(Math.round(hpx) - 26, Math.max(0, hy0 - 44), 52, Math.max(0, HZ + 1 - Math.max(0, hy0 - 44))); } x.globalCompositeOperation = 'source-over'; }
    // фонари и шайбы светятся поверх темноты
    if (glows.length) { x.globalCompositeOperation = 'lighter'; for (i = 0; i < glows.length; i++) { o = glows[i]; x.fillStyle = o[3]; for (var rr = 1; rr <= 3; rr++) { x.globalAlpha = o[4] * nightK; slEll(function (cl, bx, by, w, h) { x.fillRect(bx, by, w, h); }, '', Math.round(o[0]), Math.round(o[1]), Math.max(1, Math.round(o[2] * rr / 3)), Math.max(1, Math.round(o[2] * rr / 3 * (o[5] || 1)))); } } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
    // дымка у горизонта
    for (i = 0; i < 5; i++) { x.globalAlpha = (sc.mist ? 0.5 : 0.22) * (1 - i / 5); B(sc.night ? '#243058' : sc.tod === 'evening' ? '#f0b48c' : sc.tod === 'morning' ? '#fbe0d0' : '#ffffff', 0, HZ + 1 + i * 4, SLW, 4); } x.globalAlpha = 1;
    // снег в воздухе
    var nf = sc.mist ? 260 : 34, wind = sc.mist ? 170 : 14, fall = sc.mist ? 120 : 38;
    for (i = 0; i < nf; i++) { var fx0 = ((i * 97.3 + T * (wind + (i % 5) * 12) + Math.sin(T + i) * 6) % (SLW + 20) + SLW + 20) % (SLW + 20) - 10, fy0 = ((i * 53.7 + T * (fall + (i % 7) * 9)) % H + H) % H, big = i % 6 === 0; x.globalAlpha = sc.mist ? 0.85 : 0.7; B('#ffffff', fx0, fy0, big ? 2 : 1, big ? 2 : 1); if (sc.mist && i % 2 === 0) { x.globalAlpha = 0.4; B('#ffffff', fx0 - 5, fy0 - 3, 5, 1); B('#ffffff', fx0 - 9, fy0 - 6, 4, 1); } }
    x.globalAlpha = 1; if (sc.mist) { x.globalAlpha = 0.1 + 0.06 * Math.sin(T * 0.9); B('#ffffff', 0, 0, SLW, H); x.globalAlpha = 1; }

    // шапка: жизни, дальность, шайбы
    x.fillStyle = 'rgba(24,20,37,.82)'; x.fillRect(0, 0, SLW, 26); B('#5a6988', 0, 26, SLW, 1);
    for (i = 0; i < 3; i++) x.drawImage(i < a.lives ? SP.puck : SP.puck0, 7 + i * 20, 7);
    tx(Math.floor(a.dist) + tr(' М'), CX, 10, '#ffffff', 10, 'center', 1); tx(tr('РЕКОРД ') + Math.max(V.rec, 0), CX, 21, a.dist > V.rec && V.rec > 0 ? '#fee761' : '#8b9bb4', 5, 'center', 1);
    x.drawImage(SP.coin[0], SLW - 22, 5); tx(String(a.coins), SLW - 26, 13, '#fee761', 10, 'right', 1);
    for (i = 0; i < a.pops.length; i++) { o = a.pops[i]; tx(o.txt, slClamp(hpx, 50, SLW - 50), HY - 104 - (0.9 - o.t) * 20, o.c, 12); }
    if (V.ph === 'go') { tx(V.goT > 0.5 ? 'НА СТАРТ' : 'ПОЕХАЛИ', CX, HZ + 60, '#ffffff', 14); }

    function panel(py, ph) { x.fillStyle = 'rgba(24,20,37,.93)'; x.fillRect(14, py, SLW - 28, ph); B('#fee761', 14, py, SLW - 28, 3); B('#5a6988', 14, py + ph - 2, SLW - 28, 2); }
    if (V.ph === 'rule') {
      var py1 = Math.max(34, Math.round(H * 0.16)); panel(py1, 316); tx('СЛАЛОМ ПО ПРУДУ', CX, py1 + 24, '#fee761', 12);
      tx('ВЕДИ ПАЛЬЦЕМ ВЛЕВО И ВПРАВО', CX, py1 + 52, '#ffffff', 7); tx('ТАП ПО ЭКРАНУ: ПРЫЖОК', CX, py1 + 68, '#ffffff', 7);
      B('#262b44', 24, py1 + 84, SLW - 48, 74); tx('ПЕРЕПРЫГНИ', CX, py1 + 96, '#63c74d', 8); spr(SP.branch, 72, py1 + 132, 0.8); B('#124e89', 136, py1 + 122, 48, 3); B('#ffffff', 136, py1 + 120, 48, 2); B('#124e89', 150, py1 + 116, 2, 5); B('#124e89', 168, py1 + 124, 2, 6); spr(SP.sled[0], 248, py1 + 136, 0.8);
      tx('ВЕТКА', 72, py1 + 148, '#c0cbdc', 5); tx('ТРЕЩИНА', 160, py1 + 148, '#c0cbdc', 5); tx('САНКИ', 248, py1 + 148, '#c0cbdc', 5);
      B('#262b44', 24, py1 + 166, SLW - 48, 92); tx('ОБЪЕЗЖАЙ', CX, py1 + 178, '#e43b44', 8); spr(SP.drift, 56, py1 + 232, 0.7); spr(SP.hole, 120, py1 + 232, 0.8); spr(SP.dog[0], 186, py1 + 232, 0.8); spr(SP.fisher, 256, py1 + 234, 0.66);
      tx('СУГРОБ', 56, py1 + 247, '#c0cbdc', 5); tx('ПОЛЫНЬЯ', 120, py1 + 247, '#c0cbdc', 5); tx('СОБАКА', 186, py1 + 247, '#c0cbdc', 5); tx('РЫБАК', 256, py1 + 247, '#c0cbdc', 5);
      tx('ТРИ ЖИЗНИ. СОБИРАЙ ШАЙБЫ.', CX, py1 + 276, '#ffffff', 7); if (Math.floor(T * 2) % 2) tx('НАЖМИ, ЧТОБЫ ЕХАТЬ', CX, py1 + 298, '#fee761', 8);
    }
    if (a.ph === 'end' && a.endT > 0.25) {
      var r = slResult(a, V.rec), py2 = Math.round(H * 0.24); panel(py2, 250); tx(a.fin ? 'ФИНИШ' : 'ЗАЕЗД ОКОНЧЕН', CX, py2 + 26, '#fee761', 12);
      var rows = [['ДАЛЬНОСТЬ', r.dist + tr(' М'), r.dist], ['ШАЙБЫ', r.coins + ' x 5', r.coins * 5], ['БЕЗ УДАРОВ', r.cleanParts + ' x 100' + tr(' М'), r.bonus]];
      for (i = 0; i < 3; i++) { tx(rows[i][0], 28, py2 + 62 + i * 26, '#c0cbdc', 7, 'left'); tx(rows[i][1], 190, py2 + 62 + i * 26, '#8b9bb4', 6, 'center', 1); tx('+' + rows[i][2], SLW - 28, py2 + 62 + i * 26, '#ffffff', 8, 'right', 1); }
      B('#5a6988', 28, py2 + 132, SLW - 56, 1); tx('ОЧКИ', 28, py2 + 152, '#ffffff', 10, 'left'); tx(String(r.score), SLW - 28, py2 + 152, '#fee761', 14, 'right', 1);
      tx(r.rec ? 'НОВЫЙ РЕКОРД ДАЛЬНОСТИ!' : tr('РЕКОРД ДАЛЬНОСТИ: ') + V.rec + tr(' М'), CX, py2 + 186, r.rec ? '#63c74d' : '#8b9bb4', 7, 'center', !r.rec);
      if (a.endT > 0.9 && Math.floor(T * 2) % 2) tx('НАЖМИ, ЧТОБЫ ПРОДОЛЖИТЬ', CX, py2 + 222, '#ffffff', 7);
    }
  }

  /* ===== вход: один заезд. Возвращает { stop, state } ===== */
  function slalomRun(opts) {
    opts = opts || {}; var mount = opts.mount, now = new Date(), day = opts.day == null ? now.getDay() : opts.day, tod = opts.tod || slTod(now.getHours());
    var c = document.createElement('canvas'), V = { c: c, T: 0, ph: opts.rule ? 'rule' : 'go', goT: 1.1, rec: opts.rec || 0, hero: opts.hero || null, colors: opts.colors || null, tr: opts.tr || function (t) { return t; }, font: opts.font || '"Press Start 2P", monospace' }, raf = 0, last = 0, dead = false, sent = false;
    var a = V.a = slNew({ seed: opts.seed, limit: opts.limit }); a.ph = 'wait';
    function snd() { return typeof opts.sound === 'function' ? !!opts.sound() : opts.sound !== false; }
    function sfx(n) { if (!snd()) return; var f = (opts.sfx && opts.sfx[n]) || SLSFX[n]; if (f) try { f(); } catch (e) {} }
    function buzz(ms) { try { if (snd() && navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }
    function fit() {
      var r = mount.getBoundingClientRect(), w = r.width || 320, h = r.height || 560, H = slClamp(Math.round(SLW * h / w), 440, 760), k = 2;
      var cw = Math.min(w, h * SLW / H); c.width = SLW * k; c.height = H * k; c.style.width = Math.floor(cw) + 'px'; c.style.height = Math.floor(cw * H / SLW) + 'px';
      V.H = H; V.k = k; V.HZ = Math.round(H * 0.3); V.HY = Math.round(H * 0.8); V.scene = slScene(day, tod, V.HZ);
    }
    c.style.cssText = 'display:block;margin:0 auto;touch-action:none;image-rendering:pixelated;background:#181425'; c.id = 'slalom'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Слалом по пруду');
    mount.innerHTML = ''; mount.appendChild(c); fit();
    // палец: ведёт героя (сдвиг пальца двигает героя), короткий тап или второй палец дают прыжок
    var ptr = {}, lead = null;
    function down(e) { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (x) {}
      if (V.ph === 'rule') { V.ph = 'go'; V.goT = 1.1; sfx('start'); return; }
      if (a.ph === 'end') return; // итог закрывается по click (ниже): иначе нажатие провалится в экран под холстом
      ptr[e.pointerId] = { x: e.clientX, y: e.clientY, t: performance.now(), mv: 0 };
      if (lead == null) lead = e.pointerId; else jump(); }
    function move(e) { var p = ptr[e.pointerId]; if (!p) return; var r = c.getBoundingClientRect(), dx = (e.clientX - p.x) / r.width * SLW; p.mv += Math.abs(dx) + Math.abs(e.clientY - p.y) / r.width * SLW; p.x = e.clientX; p.y = e.clientY;
      if (e.pointerId === lead && a.ph === 'play') a.tx = slClamp(slClamp(a.tx, -1, 1) + dx / SLRW * 1.25, -1, 1); }
    function up(e) { var p = ptr[e.pointerId]; if (!p) return; delete ptr[e.pointerId]; if (e.pointerId === lead) { lead = null; for (var k in ptr) { lead = +k; break; } if (performance.now() - p.t < 260 && p.mv < 10) jump(); } }
    function jump() { if (slJump(a)) { } }
    function key(e) { if (dead) return; var k = e.key; if (V.ph === 'rule' && (k === ' ' || k === 'Enter')) { V.ph = 'go'; V.goT = 1.1; return; } if (a.ph === 'end' && a.endT > 0.9 && (k === ' ' || k === 'Enter')) return done(); if (k === 'ArrowLeft') a.tx = slClamp(a.tx, -1, 1) - 0.3; else if (k === 'ArrowRight') a.tx = slClamp(a.tx, -1, 1) + 0.3; else if (k === ' ' || k === 'ArrowUp') { e.preventDefault(); jump(); } }
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('click', function () { if (a.ph === 'end' && a.endT > 0.9) done(); }); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    window.addEventListener('keydown', key); window.addEventListener('resize', fit);
    function done() { if (sent) return; sent = true; var r = slResult(a, V.rec); stop(); if (opts.onDone) opts.onDone(r); }
    function stop() { dead = true; cancelAnimationFrame(raf); window.removeEventListener('keydown', key); window.removeEventListener('resize', fit); }
    function events() { for (var i = 0; i < a.ev.length; i++) { var e = a.ev[i]; if (e === 'coin') sfx('coin'); else if (e === 'jump') sfx('jump'); else if (e === 'land') sfx('land'); else if (e === 'hit') { sfx('hit'); buzz(40); } else if (e === 'bark') sfx('bark'); else if (e === 'end') { var r = slResult(a, V.rec); sfx(r.rec ? 'rec' : 'end'); } } a.ev.length = 0; for (i = a.fx.length - 1; i >= 0; i--) { a.fx[i].t -= V.dt; if (a.fx[i].t <= 0) a.fx.splice(i, 1); } }
    function tick(dt) { V.dt = dt; V.T += dt; if (V.ph === 'go') { V.goT -= dt; if (V.goT <= 0) { V.ph = 'play'; a.ph = 'play'; } } if (opts.bot && a.ph === 'play') slBot(a, SLBOTS[opts.bot] || SLBOTS.avg, V.botR || (V.botR = slRng(5))); slStep(a, dt); events(); }
    function loop(t) { if (dead || !c.isConnected) { stop(); return; } var dt = Math.min(0.033, (t - last) / 1000); last = t; if (dt > 0) tick(dt); slPaint(V); raf = requestAnimationFrame(loop); }
    last = performance.now(); slPaint(V); raf = requestAnimationFrame(loop);
    return { stop: stop, state: function () { return a; }, view: V, jump: jump, tick: function (dt) { tick(dt); slPaint(V); }, finish: done };
  }
  var SLALOM = { run: slalomRun, sim: slSim, step: slStep, make: slNew, jump: slJump, bot: slBot, bots: SLBOTS, result: slResult, speed: slSpeed, gap: slGap, tod: slTod, days: SLDAYS, tods: SLTODS, kinds: SLK };
  if (typeof window !== 'undefined') window.__slalom = SLALOM;
  if (typeof module !== 'undefined' && module.exports) module.exports = SLALOM;
