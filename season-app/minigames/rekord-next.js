  /* ---------- Двор на рекорд с мишенями. Самостоятельный модуль: игру не трогает и от неё не зависит ----------
     Механика взята из «Двор на рекорд» (night3, yardShot): палец держится ровно, идёт выдох, линия броска сужается; отпустил палец, бросок.
     Идеальный бросок, как в игре: узкая линия (до 14 точек) и выдох (от половины). Голова та же: 0.66 и выше значит «горит».
     Новое: мишени в углах старых ворот. Банки стоят в нижних углах, снежки лежат на стойках. Попал: мишень сбита со звуком.
     Каждые 5 бросков мишени меняются. Серию рвёт промах (ни одна мишень не сбита) или бросок с горячей головы.
     Голову греет промах и бросок без выдоха. Остужает только выдох. Конец виден по фонарю: он мигает и гаснет.

     Вход один: rekordRun(opts) -> { stop(), state() }. Модуль сам рисует в mount правило, двор и итог.
       mount   элемент, в который встаёт модуль (обязателен)
       rec     текущий рекорд серии (хранит тот, кто вызывает; в игре это S.yardRec)
       rule    true: перед первым заходом показать правило
       limit   секунды до фонаря (по умолчанию 60)
       sound   true/false или функция, которая отвечает, включён ли звук
       sfx     свои звуки { shot, can, snow, full, cut, end }: в игре сюда ставятся звуки игры
       buzz    function (ms), tr функция перевода надписей
       onDone  function (result) после каждого захода, onExit function () при выходе
     result: { best, rec, isRec, shots, hits, ideal, hotCuts, missCuts, sec }

     Подключить во двор потом одной строкой, например:
       rekordRun({ mount: el, rec: S.yardRec || 0, rule: !(S.tips && S.tips.rekord), sound: function () { return S.sound; }, tr: tr,
                   onDone: function (r) { if (r.isRec) { S.yardRec = r.rec; save(); } }, onExit: yardScreen }); */
  var RKW = 320, RKH = 500, RKNL = 96, RKNR = 224, RKGY = 82, RKSY = 408, RKFLY = 640, RKHOT = 0.66, RKBT = 1.0, RKTOP = 0.9, RKEACH = 5;
  // места мишеней: банки в нижних углах, снежки на стойках. hw: полуширина мишени
  var RKSLOT = { canL: { k: 'can', x: 110, y: 72, hw: 6 }, canR: { k: 'can', x: 210, y: 72, hw: 6 }, snowL: { k: 'snow', x: 97, y: 37, hw: 5 }, snowR: { k: 'snow', x: 223, y: 37, hw: 5 } };
  var RKLAY = [['canL', 'canR'], ['snowL', 'snowR'], ['canL', 'snowR'], ['snowL', 'canR'], ['canL', 'canR', 'snowL', 'snowR'], ['snowL', 'canL', 'canR'], ['canL', 'canR', 'snowR']];
  var RKPX = [160, 134, 186, 148, 172, 160, 140, 180];
  function rkLayout(q) {
    var i = q.layI < 5 ? q.layI : -1; if (i < 0) { do i = Math.floor(q.rnd() * RKLAY.length); while (i === q.layK); }
    q.layK = i; q.tg = RKLAY[i].map(function (id) { var s = RKSLOT[id]; return { id: id, k: s.k, x: s.x, y: s.y, hw: s.hw, up: true, f: 0, pop: 0.3 }; });
    q.px = RKPX[q.layI % RKPX.length]; q.layI++; q.layN = 0; q.ax = 160;
  }
  function rkNew(o) {
    o = o || {}; var q = { T: 0, left: o.limit || 60, limit: o.limit || 60, heat: 0, breath: 0, wasFull: false, over: 0, breathing: false, held: false, fx: 160, mv: 0, sp: 0, ax: 160, px: 160,
      puck: { s: 'ready', t: 0 }, n: 0, best: 0, shots: 0, hits: 0, ideal: 0, hotCuts: 0, missCuts: 0, changes: 0, resets: 0, layI: 0, layK: -1, layN: 0, tg: [], parts: [], msg: null, ph: 'play', endT: 0, shake: 0,
      rec: o.rec || 0, rnd: o.rnd || Math.random, ev: o.ev || null, sim: o.sim ? 1 : 0 };
    rkLayout(q); return q;
  }
  function rkEv(q, k, x) { if (q.ev) q.ev(k, x); }
  function rkSpread(q) { var b = Math.min(1, q.breath), e = 1 - (1 - b) * (1 - b); return Math.max(0.008, (0.05 + q.heat * 0.5) * (1 - 0.85 * e * (1 - 0.6 * q.heat))); }
  function rkAim(q) { return Math.atan2(q.ax - q.px, RKSY - RKGY); }
  function rkAx(fx) { return Math.max(80, Math.min(240, 160 + (fx - 160) * 0.8)); }
  function rkDown(q, x) { if (q.ph !== 'play') return; q.held = true; q.fx = x; q.mv = 0; q.sp = 0; q.ax = rkAx(x); }
  function rkMove(q, x, y) { if (!q.held) return; q.mv += Math.abs(x - q.fx) + Math.abs(y || 0); q.fx = x; q.ax = rkAx(x); }
  function rkUp(q) { if (!q.held) return; q.held = false; if (q.ph === 'play' && q.puck.s === 'ready') rkShoot(q); }
  function rkSay(q, t, c, sub) { q.msg = { t: t, c: c, sub: sub || '', l: 1.5 }; }
  function rkShoot(q) {
    var b = Math.min(1, q.breath), withBreath = b >= 0.5, sp = rkSpread(q), a = rkAim(q), ang = a + (q.rnd() * 2 - 1) * sp, dy = RKSY - RKGY, spx = Math.tan(sp) * dy / Math.cos(a), X = q.px + Math.tan(ang) * dy;
    var hot = q.heat >= RKHOT, hit = null, i, best = 99;
    for (i = 0; i < q.tg.length; i++) { var t = q.tg[i], d = Math.abs(X - t.x); if (t.up && d <= t.hw + 3 && d < best) { best = d; hit = t; } }
    q.shots++; q.layN++;
    q.puck = { s: 'fly', t: 0, T: Math.sqrt(dy * dy + (X - q.px) * (X - q.px)) / RKFLY, x0: q.px, y0: RKSY, x1: X, y1: hit ? hit.y : X > RKNL + 2 && X < RKNR - 2 ? RKGY - 14 : RKGY - 60, hit: hit, hot: hot, ideal: spx <= 14 && withBreath, breath: withBreath, inNet: X > RKNL + 2 && X < RKNR - 2 };
    q.breath = 0; q.over = 0; q.wasFull = false; q.breathing = false; rkEv(q, 'shot');
  }
  function rkLand(q) {
    var p = q.puck, t = p.hit, i;
    if (t) { t.up = false; t.f = 0.6; q.hits++; rkEv(q, t.k); for (i = 0; i < 9; i++) q.parts.push({ x: t.x, y: t.y, vx: (q.rnd() - 0.5) * 150, vy: -40 - q.rnd() * 130, l: 0.5, c: t.k === 'can' ? (i % 2 ? '#feae34' : '#c0cbdc') : '#ffffff' }); }
    if (t && !p.hot) { q.n++; if (q.n > q.best) q.best = q.n; if (p.ideal) q.ideal++; rkSay(q, p.ideal ? 'ИДЕАЛЬНО' : 'СБИЛ', p.ideal ? '#fee761' : '#63c74d', p.ideal ? 'УЗКАЯ ЛИНИЯ И ВЫДОХ' : ''); }
    else {
      var why = p.hot ? 'ГОЛОВА ГОРЕЛА' : p.inNet ? 'МИМО МИШЕНИ' : 'МИМО ВОРОТ'; if (p.hot) q.hotCuts++; else q.missCuts++;
      rkSay(q, q.n > 0 ? 'СЕРИЯ ОБОРВАЛАСЬ' : p.hot ? 'НЕ В СЧЁТ' : 'МИМО', '#feae34', why); q.cut = q.n; q.n = 0; q.shake = 0.25; rkEv(q, 'cut');
      if (!t) q.heat = Math.min(1, q.heat + 0.34);
    }
    if (!p.breath) q.heat = Math.min(1, q.heat + 0.14);
    q.puck = { s: 'wait', t: 0.32 };
  }
  // один шаг: вынесен отдельно, чтобы его могла гонять автопроверка
  function rkStep(q, dt) {
    var p = q.puck, i; q.T += dt; if (q.shake > 0) q.shake -= dt; if (q.msg && (q.msg.l -= dt) <= 0) q.msg = null;
    for (i = q.parts.length - 1; i >= 0; i--) { var w = q.parts[i]; w.l -= dt; w.x += w.vx * dt; w.y += w.vy * dt; w.vy += 420 * dt; if (w.l <= 0) q.parts.splice(i, 1); }
    for (i = 0; i < q.tg.length; i++) { if (q.tg[i].f > 0) q.tg[i].f -= dt; if (q.tg[i].pop > 0) q.tg[i].pop -= dt; }
    if (q.ph === 'end') { q.endT -= dt; if (q.endT <= 0) q.ph = 'done'; return; }
    if (q.ph !== 'play') return;
    q.left -= dt;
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
      if (q.layN >= RKEACH) { rkLayout(q); q.changes++; rkEv(q, 'change'); }
      else { var any = false; for (i = 0; i < q.tg.length; i++) if (q.tg[i].up) any = true; if (!any) { for (i = 0; i < q.tg.length; i++) { q.tg[i].up = true; q.tg[i].pop = 0.3; } q.resets++; } }
      q.puck = { s: 'ready', t: 0 }; } }
    if (q.left <= 0 && q.puck.s === 'ready') { q.ph = 'end'; q.endT = 1.3; q.held = false; rkEv(q, 'end'); }
  }
  // бот для автопроверки. calm: целится в мишень и ждёт полный выдох. mid: целится неточно, бросает с половины выдоха. rush: целится, но бросает сразу. wild: бросает в середину ворот
  function rkBot(q, style, b) {
    if (q.ph !== 'play' || q.puck.s !== 'ready') return;
    if (!q.held) { var t = null, i; for (i = 0; i < q.tg.length; i++) if (q.tg[i].up && (!t || q.rnd() < 0.5)) t = q.tg[i]; b.tx = style === 'wild' || !t ? 160 : t.x + (q.rnd() - 0.5) * (style === 'mid' ? 22 : 3); rkDown(q, 160 + (b.tx - 160) / 0.8); return; }
    if (style === 'calm' || (style === 'mid' && q.heat >= 0.4) ? q.wasFull : q.breath >= (style === 'mid' ? 0.55 : 0.12)) rkUp(q);
  }
  function rekordSim(n, style, o) {
    o = o || {}; var out = { n: 0, hung: 0, best: 0, sumBest: 0, shots: 0, hits: 0, ideal: 0, hotCuts: 0, missCuts: 0, changes: 0, resets: 0, cans: 0, snows: 0, sec: 0 }, g, i;
    for (g = 0; g < n; g++) {
      var q = rkNew({ sim: 1, limit: o.limit, ev: function (k) { if (k === 'can') out.cans++; if (k === 'snow') out.snows++; } }), b = {};
      for (i = 0; i < 60 * 300 && q.ph !== 'done'; i++) { rkBot(q, style || 'calm', b); rkStep(q, 1 / 60); }
      out.n++; if (q.ph !== 'done') out.hung++; out.best = Math.max(out.best, q.best); out.sumBest += q.best; out.shots += q.shots; out.hits += q.hits; out.ideal += q.ideal; out.hotCuts += q.hotCuts; out.missCuts += q.missCuts; out.changes += q.changes; out.resets += q.resets; out.sec += q.T;
    }
    return out;
  }
  function rkPaint(q, c, tr) {
    var x = c.getContext('2d'), i, sh = q.shake > 0 ? Math.round((Math.random() - 0.5) * 4) : 0, lamp = q.ph === 'done' ? 0 : q.ph === 'end' ? (Math.sin(q.T * 38) > 0 ? 1 : 0.15) : q.left < 8 && Math.sin(q.T * (q.left < 3 ? 26 : 12)) > 0.6 ? 0.45 : 1;
    x.setTransform(2, 0, 0, 2, sh * 2, 0); x.imageSmoothingEnabled = false;
    function B(cl, bx, by, w, h) { x.fillStyle = cl; x.fillRect(Math.round(bx), Math.round(by), w, h); }
    function disc(cl, cx0, cy0, r) { r = Math.round(r); for (var yy = -r; yy <= r; yy++) { var w = Math.round(Math.sqrt(r * r - yy * yy)); B(cl, cx0 - w, cy0 + yy, w * 2, 1); } }
    function tx(t, px, py, cl, sz, al) { x.font = (sz || 8) + 'px "Press Start 2P", monospace'; x.textAlign = al || 'center'; x.textBaseline = 'middle'; x.fillStyle = cl; x.fillText(tr(t), px, py); }
    function plate(t, py, cl, sz) { x.font = (sz || 8) + 'px "Press Start 2P", monospace'; var w = Math.ceil(x.measureText(tr(t)).width) + 14; B('rgba(14,12,24,.82)', 160 - w / 2, py - 8, w, 16); tx(t, 160, py + 1, cl, sz || 8); }
    // двор ночью: гаражи, фонарь, снег, старые ворота
    B('#0e1424', -4, 0, RKW + 8, RKH); B('#151d36', -4, 0, RKW + 8, 30);
    for (i = 0; i < 4; i++) { B('#1f2a48', i * 84 - 6, 4, 76, 28); B('#2a3760', i * 84 - 6, 4, 76, 3); B('#172039', i * 84 + 4, 12, 26, 20); B('#172039', i * 84 + 36, 12, 26, 20); }
    B('#1b2a4c', -4, 32, RKW + 8, RKH - 32); B('#22355e', -4, 32, RKW + 8, 2);
    var lg = x.createRadialGradient(290, 14, 10, 230, 120, 300); lg.addColorStop(0, 'rgba(254,231,97,' + (0.3 * lamp).toFixed(3) + ')'); lg.addColorStop(0.45, 'rgba(254,231,97,' + (0.1 * lamp).toFixed(3) + ')'); lg.addColorStop(1, 'rgba(254,231,97,0)'); x.fillStyle = lg; x.fillRect(-4, 32, RKW + 8, RKH - 32);
    for (i = 0; i < 34; i++) B(i % 3 ? '#2a3d6b' : '#33497c', (i * 67) % 304 + 6, (i * 131) % 430 + 46, 10 + (i * 7) % 18, 1);
    B('#e8eef8', -4, 88, 34, 8); B('#c0cbdc', -4, 94, 40, 4); B('#e8eef8', 292, 100, 32, 8); B('#c0cbdc', 286, 106, 38, 4); B('#e8eef8', 272, 300, 52, 9); B('#c0cbdc', 264, 307, 60, 4);
    B('#3a4466', 300, 6, 3, 96); B('#3a4466', 288, 6, 14, 3); B(lamp > 0.5 ? '#fee761' : '#5a6988', 286, 9, 8, 6); if (lamp > 0.5) B('#ffffff', 288, 10, 4, 3);
    // ворота: сетка, стойки, перекладина
    B('#131b33', RKNL, 48, RKNR - RKNL, 34); for (i = RKNL + 8; i < RKNR; i += 8) B('#3a4466', i, 48, 1, 34); for (i = 56; i < 82; i += 8) B('#3a4466', RKNL, i, RKNR - RKNL, 1);
    B('#9e2835', RKNL - 4, 44, 4, 38); B('#9e2835', RKNR, 44, 4, 38); B('#e43b44', RKNL - 4, 44, RKNR - RKNL + 8, 4); B('#e8eef8', RKNL + 14, 42, 30, 2); B('#e8eef8', RKNR - 52, 42, 22, 2);
    // мишени
    for (i = 0; i < q.tg.length; i++) { var t = q.tg[i], py = t.y - (t.pop > 0 ? Math.round(t.pop * 20) : 0);
      if (t.up) { if (t.k === 'can') { B('#181425', t.x - 7, py - 9, 14, 18); B('#c0cbdc', t.x - 6, py - 8, 12, 16); B('#e43b44', t.x - 6, py - 4, 12, 7); B('#ffffff', t.x - 6, py - 8, 3, 16); B('#8b9bb4', t.x - 6, py - 8, 12, 2); }
        else { disc('#181425', t.x, py, 7); disc('#ffffff', t.x, py, 6); B('#c0cbdc', t.x - 3, py + 2, 7, 2); B('#c0cbdc', t.x + 2, py, 3, 2); } }
      else if (t.f > 0 && t.k === 'can') { var k = 0.6 - t.f, fx = t.x + (t.x < 160 ? -1 : 1) * k * 46, fy = t.y - 70 * k + 190 * k * k; B('#181425', fx - 9, fy - 7, 18, 14); B('#c0cbdc', fx - 8, fy - 6, 16, 12); B('#e43b44', fx - 4, fy - 6, 7, 12); } }
    for (i = 0; i < q.parts.length; i++) B(q.parts[i].c, q.parts[i].x - 1, q.parts[i].y - 1, 3, 3);
    // линия броска: сужается от выдоха, расходится от горячей головы
    var p = q.puck, sx = q.px, a = rkAim(q), sp = rkSpread(q), dy = RKSY - RKGY - 2;
    if (p.s === 'ready' && q.ph === 'play') {
      var hot = q.heat * (1 - 0.85 * Math.min(1, q.breath)), jit = hot > 0.2 ? (Math.random() - 0.5) * hot * 0.05 : 0, x1 = sx + Math.tan(a - sp + jit) * dy, x2 = sx + Math.tan(a + sp + jit) * dy, xc = sx + Math.tan(a) * dy;
      var col = q.heat >= RKHOT ? '228,59,68' : q.heat >= 0.33 ? '254,174,52' : '99,199,77', al = q.held ? 1 : 0.35;
      x.fillStyle = 'rgba(' + col + ',' + (0.28 * al) + ')'; x.beginPath(); x.moveTo(sx - 2, RKSY); x.lineTo(x1, RKGY + 2); x.lineTo(x2, RKGY + 2); x.lineTo(sx + 2, RKSY); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(' + col + ',' + (0.95 * al) + ')'; x.lineWidth = 2; x.beginPath(); x.moveTo(sx, RKSY); x.lineTo(x1, RKGY + 2); x.moveTo(sx, RKSY); x.lineTo(x2, RKGY + 2); x.stroke();
      if (q.held) { B('#181425', xc - 1, RKGY + 4, 3, 9); B('#ffffff', xc, RKGY + 5, 1, 7); if (q.breath > 0.03) { x.strokeStyle = q.wasFull ? '#2ce8f5' : '#ffffff'; x.lineWidth = 3; x.beginPath(); x.arc(sx, RKSY, 28 - 21 * Math.min(1, q.breath), 0, 6.3); x.stroke(); } }
    }
    // герой со спины и клюшка
    var hx = sx - 16, hy = RKSY + 8;
    x.globalAlpha = 0.3; B('#000000', hx - 12, hy + 44, 26, 4); x.globalAlpha = 1;
    B('#181425', hx - 9, hy + 26, 8, 18); B('#181425', hx + 1, hy + 26, 8, 18); B('#3a4466', hx - 8, hy + 27, 6, 14); B('#3a4466', hx + 2, hy + 27, 6, 14); B('#181425', hx - 10, hy + 42, 9, 4); B('#181425', hx + 1, hy + 42, 9, 4);
    B('#181425', hx - 11, hy + 6, 22, 22); B('#e43b44', hx - 10, hy + 7, 20, 20); B('#9e2835', hx - 10, hy + 22, 20, 5); B('#ffffff', hx - 4, hy + 11, 8, 2); B('#ffffff', hx - 1, hy + 11, 2, 8);
    B('#181425', hx - 7, hy - 7, 14, 14); B('#e43b44', hx - 6, hy - 6, 12, 8); B('#ffffff', hx - 6, hy - 1, 12, 2); B('#b86f50', hx - 5, hy + 2, 10, 4); B('#ffffff', hx - 2, hy - 9, 4, 3);
    B('#181425', hx + 9, hy + 10, 6, 6); B('#b86f50', hx + 10, hy + 11, 4, 4);
    x.strokeStyle = '#181425'; x.lineWidth = 4; x.beginPath(); x.moveTo(hx + 12, hy + 13); x.lineTo(sx - 2, RKSY + 5); x.stroke(); x.strokeStyle = '#b86f50'; x.lineWidth = 2; x.beginPath(); x.moveTo(hx + 12, hy + 13); x.lineTo(sx - 2, RKSY + 5); x.stroke(); B('#181425', sx - 6, RKSY + 3, 12, 5); B('#b86f50', sx - 5, RKSY + 4, 10, 3);
    // шайба
    var ux = sx, uy = RKSY, show = p.s !== 'wait';
    if (p.s === 'fly') { var u = Math.min(1, p.t / p.T); ux = p.x0 + (p.x1 - p.x0) * u; uy = p.y0 + (p.y1 - p.y0) * u; }
    if (show && q.ph !== 'done') { B('#181425', ux - 5, uy - 3, 10, 6); B('#5a6988', ux - 4, uy - 3, 8, 2); }
    // серия, рекорд, сколько бросков до смены мишеней
    plate(tr('СЕРИЯ ') + q.n + tr(' · РЕКОРД ') + Math.max(q.rec, q.best), 14, q.n >= 3 ? '#fee761' : '#ffffff');
    for (i = 0; i < RKEACH; i++) { B('#181425', 160 - 22 + i * 9, 26, 8, 8); B(i < q.layN ? '#5a6988' : '#fee761', 161 - 22 + i * 9, 27, 6, 6); }
    if (q.msg) { plate(q.msg.t, 122, q.msg.c, 10); if (q.msg.sub) plate(q.msg.sub, 142, '#c0cbdc', 6); }
    else if (q.shots < 2 && q.ph === 'play') { plate(q.held ? 'ДЕРЖИ РОВНО: ИДЁТ ВЫДОХ' : 'ПОСТАВЬ ПАЛЕЦ И ВЕДИ ЛИНИЮ', 122, '#ffffff', 7); plate(q.held ? 'ОТПУСТИ ПАЛЕЦ: БРОСОК' : 'МИШЕНИ В УГЛАХ ВОРОТ', 142, '#c0cbdc', 6); }
    // голова
    var h = q.heat, hc = h >= RKHOT ? '#e43b44' : h > 0.3 ? '#feae34' : '#2ce8f5';
    B('#181425', 14, RKH - 22, 122, 8); B(hc, 15, RKH - 21, Math.round(120 * h), 6); B('#ffffff', 15 + Math.round(120 * RKHOT), RKH - 24, 1, 12);
    tx(q.breathing ? 'ВЫДОХ' : q.wasFull ? 'ПОЛНЫЙ ВЫДОХ' : h >= RKHOT ? 'ГОЛОВА ГОРИТ' : h > 0.05 ? 'ГОЛОВА ГРЕЕТСЯ' : 'ГОЛОВА ХОЛОДНАЯ', 14, RKH - 34, q.breathing || q.wasFull ? '#2ce8f5' : h >= RKHOT ? '#e43b44' : '#8b9bb4', 6, 'left');
    tx(q.ph === 'play' ? (q.left < 8 ? 'ФОНАРЬ МИГАЕТ' : '') : 'ФОНАРЬ МИГНУЛ', RKW - 14, RKH - 18, '#feae34', 6, 'right');
    if (lamp < 1) { x.globalAlpha = (1 - lamp) * 0.55; B('#05070f', -4, 0, RKW + 8, RKH); x.globalAlpha = 1; }
  }
  var RKCSS = '.rk{position:relative;width:100%;height:100%;min-height:0;display:flex;flex-direction:column;background:#181425;color:#fff;font:19px/1.12 "Handjet","Arial Narrow",sans-serif;letter-spacing:.03em;-webkit-user-select:none;user-select:none}' +
    '.rk *{box-sizing:border-box}.rk-body{flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 8px;display:flex;flex-direction:column;gap:10px}.rk-foot{flex:none;padding:8px 14px calc(12px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:7px;border-top:3px solid #3a4466;background:#262b44}' +
    '.rk-tag{align-self:flex-start;background:#fee761;color:#181425;font:8px "Press Start 2P",monospace;padding:5px 7px}.rk h1{font:14px/1.35 "Press Start 2P",monospace;margin:0;color:#fee761}.rk h2{font:9px/1.3 "Press Start 2P",monospace;margin:0 0 6px;color:#c0cbdc}.rk p{margin:0;color:#c0cbdc}' +
    '.rk-panel{background:#262b44;box-shadow:inset 0 0 0 2px #3a4466;padding:10px 12px}.rk-panel--hot{box-shadow:inset 0 0 0 2px #e43b44}.rk-note{color:#8b9bb4!important;font-size:17px}.rk-lead{font-size:21px;color:#fff!important}' +
    '.rk-btn{min-height:54px;border:0;background:#fee761;color:#181425;font:11px/1.3 "Press Start 2P",monospace;box-shadow:inset 0 -5px 0 #feae34;cursor:pointer;padding:6px 8px}.rk-opt{min-height:42px;border:0;background:#181425;color:#fff;box-shadow:inset 0 0 0 2px #5a6988;font:18px "Handjet","Arial Narrow",sans-serif;letter-spacing:.04em;cursor:pointer}' +
    '.rk-final{font:44px "Press Start 2P",monospace;text-align:center;color:#fff;padding:10px 0 2px}.rk-final small{display:block;font:8px/1.5 "Press Start 2P",monospace;color:#8b9bb4;margin-top:10px}' +
    '.rk-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;text-align:center}.rk-grid div{background:#262b44;box-shadow:inset 0 0 0 2px #3a4466;padding:9px 4px}.rk-grid b{display:block;font:14px "Press Start 2P",monospace;font-weight:400;color:#fee761;margin-bottom:6px}.rk-grid span{font-size:16px;color:#c0cbdc;line-height:1}' +
    '.rk-yard{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;background:#0e1424}.rk-yard canvas{display:block;touch-action:none;background:#1b2a4c}' +
    '.rk-exit{flex:none;height:44px;border:0;border-top:3px solid #3a4466;background:#262b44;color:#c0cbdc;font:17px "Handjet","Arial Narrow",sans-serif;letter-spacing:.05em;cursor:pointer;padding-bottom:env(safe-area-inset-bottom,0px)}';
  function rekordRun(opts) {
    var mount = opts.mount, tr = opts.tr || function (t) { return t; }, Q = null, raf = 0, cv = null, dead = false, view = '', AC = null, rec = opts.rec || 0, last = 0, bot = opts.bot || '', botS = {};
    if (typeof document !== 'undefined' && !document.getElementById('rkcss')) { var st = document.createElement('style'); st.id = 'rkcss'; st.textContent = RKCSS; document.head.appendChild(st); }
    function sndOn() { return typeof opts.sound === 'function' ? !!opts.sound() : opts.sound !== false; }
    function ac() { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; }
    function beep(notes, vol) { if (!sndOn()) return; try { var A = ac(), t = A.currentTime; notes.forEach(function (n) { var o = A.createOscillator(), g = A.createGain(); o.type = n[2] || 'square'; o.frequency.setValueAtTime(n[0], t); if (n[3]) o.frequency.exponentialRampToValueAtTime(n[3], t + n[1]); g.gain.setValueAtTime(vol || 0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + n[1]); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + n[1] + 0.02); t += n[1]; }); } catch (e) {} }
    function noise(sec, freq, vol) { if (!sndOn()) return; try { var A = ac(), n = Math.floor(A.sampleRate * sec), buf = A.createBuffer(1, n, A.sampleRate), d = buf.getChannelData(0), i; for (i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); var s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(A.destination); s.start(); } catch (e) {} }
    var X = opts.sfx || {}, SFX = {
      shot: X.shot || function () { beep([[520, 0.07, 'square', 140]], 0.05); noise(0.1, 2200, 0.05); },
      can: X.can || function () { beep([[1480, 0.03, 'square'], [990, 0.04, 'square'], [1320, 0.05, 'triangle'], [760, 0.1, 'triangle', 420]], 0.07); noise(0.12, 3800, 0.09); },
      snow: X.snow || function () { noise(0.22, 700, 0.22); beep([[300, 0.09, 'sine', 110]], 0.07); },
      full: X.full || function () { beep([[784, 0.07, 'sine'], [1175, 0.14, 'sine']], 0.06); }, cut: X.cut || function () { beep([[220, 0.12, 'sawtooth', 110]], 0.05); },
      end: X.end || function () { beep([[392, 0.12, 'triangle'], [330, 0.12, 'triangle'], [262, 0.3, 'triangle']], 0.06); } };
    function buzz(ms) { if (opts.buzz) opts.buzz(ms); else if (sndOn()) try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }
    function ev(k) { if (SFX[k]) SFX[k](); if (k === 'can' || k === 'snow') buzz(20); else if (k === 'full') buzz(15); else if (k === 'cut') buzz(40); }
    function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    function T(t) { return esc(tr(t)); }
    function scr(v, html, foot) { view = v; cancelAnimationFrame(raf); Q = null; cv = null; mount.innerHTML = '<div class="rk" data-view="' + v + '"><div class="rk-body">' + html + '</div><div class="rk-foot">' + foot + '</div></div>'; }
    function rule() {
      scr('rule', '<span class="rk-tag">' + T('КАК ИГРАТЬ') + '</span><h1>' + T('ДВОР НА РЕКОРД') + '</h1>' +
        '<p class="rk-lead">' + T('Фонарь, снег, старые ворота. В углах мишени: банки внизу, снежки на стойках. Сбивай их подряд, пока не мигнёт фонарь.') + '</p>' +
        '<section class="rk-panel"><h2>' + T('БРОСОК') + '</h2><p>' + T('Поставь палец и веди линию к мишени. Держи палец ровно: идёт выдох, линия сужается. Отпусти палец: бросок.') + '</p></section>' +
        '<section class="rk-panel rk-panel--hot"><h2>' + T('СЕРИЯ И ГОЛОВА') + '</h2><p>' + T('Серию рвёт промах или бросок с горячей головы. Голову греют промах и бросок без выдоха. Остужает её только выдох.') + '</p></section>' +
        '<p class="rk-note">' + T('Каждые 5 бросков мишени меняются. Счёт идёт на рекорд серии.') + '</p>',
        '<button class="rk-btn" type="button" data-rk="go">' + T('ПОНЯТНО, БРОСАТЬ') + '</button><button class="rk-opt" type="button" data-rk="exit">' + T('ВЫЙТИ') + '</button>');
    }
    function fit() { if (!cv) return; var box = cv.parentNode, w = box.clientWidth, h = box.clientHeight, k = Math.min(w / RKW, h / RKH); if (!(k > 0)) k = 1; cv.style.width = Math.floor(RKW * k) + 'px'; cv.style.height = Math.floor(RKH * k) + 'px'; }
    function yard() {
      cancelAnimationFrame(raf); view = 'yard'; Q = rkNew({ rec: rec, limit: opts.limit, ev: ev, rnd: opts.rnd }); last = performance.now(); botS = {};
      mount.innerHTML = '<div class="rk" data-view="yard"><div class="rk-yard"><canvas width="640" height="1000"></canvas></div><button class="rk-exit" type="button" data-rk="quit">' + T('ЗАКОНЧИТЬ') + '</button></div>';
      cv = mount.querySelector('canvas'); fit(); var c = cv, pid = null;
      function pos(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * RKW, (e.clientY - r.top) / r.height * RKH]; }
      c.addEventListener('pointerdown', function (e) { e.preventDefault(); if (!Q || pid != null) return; try { c.setPointerCapture(e.pointerId); } catch (x) {} pid = e.pointerId; var p = pos(e); c._y = p[1]; rkDown(Q, p[0]); });
      c.addEventListener('pointermove', function (e) { if (!Q || e.pointerId !== pid) return; var p = pos(e); rkMove(Q, p[0], p[1] - (c._y || p[1])); c._y = p[1]; });
      c.addEventListener('pointerup', function (e) { if (e.pointerId !== pid) return; pid = null; if (Q) rkUp(Q); });
      c.addEventListener('pointercancel', function (e) { if (e.pointerId !== pid) return; pid = null; if (Q) { Q.held = false; } });
      raf = requestAnimationFrame(loop);
    }
    function loop(now) {
      var q = Q; if (dead || !q || view !== 'yard' || !cv || !cv.isConnected) return; var dt = Math.min(0.033, (now - last) / 1000); last = now;
      if (dt > 0) { if (bot) rkBot(q, bot, botS); rkStep(q, dt); } rkPaint(q, cv, tr); if (q.ph === 'done') return finish(); raf = requestAnimationFrame(loop);
    }
    function finish() {
      var q = Q; cancelAnimationFrame(raf); if (!q) return; var old = rec, isRec = q.best > old; if (isRec) rec = q.best; Q = null; cv = null;
      var res = { best: q.best, rec: rec, isRec: isRec, shots: q.shots, hits: q.hits, ideal: q.ideal, hotCuts: q.hotCuts, missCuts: q.missCuts, sec: Math.round(q.T) };
      var tip = q.hotCuts > q.missCuts ? 'Серию чаще рвала горячая голова. Полный выдох остужает её сразу.' : q.missCuts > 2 ? 'Серию чаще рвал промах. Подожди, пока линия станет узкой.' : q.best >= 5 ? 'Голова была холодной. Так и держи.' : 'Узкая линия и выдох: так серия растёт.';
      scr('end', '<span class="rk-tag">' + T('ДВОР НА РЕКОРД') + '</span><h1>' + T(isRec ? 'НОВЫЙ РЕКОРД' : 'ФОНАРЬ МИГНУЛ') + '</h1><div class="rk-final">' + q.best + '<small>' + T('МИШЕНЕЙ ПОДРЯД') + '</small></div>' +
        '<p class="rk-lead" style="text-align:center">' + T(isRec ? 'Прошлый рекорд: ' : 'Твой рекорд: ') + old + '.</p>' +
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
  var REKORD = { run: rekordRun, sim: rekordSim, make: rkNew, step: rkStep, down: rkDown, move: rkMove, up: rkUp, bot: rkBot, slots: RKSLOT, layouts: RKLAY, each: RKEACH, hot: RKHOT };
  if (typeof window !== 'undefined') window.__rekord = REKORD;
  if (typeof module !== 'undefined' && module.exports) module.exports = REKORD;
