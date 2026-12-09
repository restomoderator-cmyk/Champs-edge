  /* ---------- Аэрохоккей во дворе. Телефон лежит между игроками: красный снизу, синий сверху. Свой холст и свой цикл ----------
     Правило головы объявлено до игры: пропустил шайбу, голова греется, бита становится меньше. Подержал палец на месте одну секунду (выдох): голова остывает.
     Игра идёт до пяти. Второй режим честно подписан: «играешь с компьютером». */
  var AIR = null, ARAF = 0;
  var AW = 320, AH = 440, AGX0 = 105, AGX1 = 215, AWALL = 10, APR = 8;
  function airR(h) { return 18 - 7 * h; }
  function airIntro(m) {
    S.tips = S.tips || {}; S.tips.air = 1; save(); view = 'airintro';
    screen('ДВОР', '<span class="tag">КАК ИГРАТЬ</span><h1 class="h1">АЭРОХОККЕЙ ВО ДВОРЕ</h1>' +
      '<p class="lead">' + (m === 'ai' ? 'Ты играешь с компьютером: за Штангу водит игра. Твоя половина нижняя.' : 'Телефон лежит между вами. Красный играет снизу, синий сверху.') + ' Води своего вратаря пальцем и отбивай шайбу в чужие ворота. Игра до пяти.</p>' +
      '<section class="panel panel--hot"><h2 class="h2">ГОЛОВА</h2><p>Пропустил: голова греется, и твой вратарь становится меньше. Подержи палец на месте одну секунду: это выдох, голова остывает, вратарь растёт обратно.</p></section>' +
      '<p class="note">Правило одно для обоих. Никто не подкручивает игру.</p>',
      '<button class="btn" type="button" data-act="air" data-m="' + esc(m) + '">ПОНЯТНО, ИГРАТЬ</button><button class="btn btn--ghost" type="button" data-act="friend">НАЗАД</button>');
  }
  function airStart(mode) {
    view = 'air'; cancelAnimationFrame(ARAF);
    AIR = { mode: mode, sc: [0, 0], heat: [0, 0], still: [0, 0], cool: [0, 0], m: [{ x: 160, y: 370, vx: 0, vy: 0, tx: 160, ty: 370, id: null }, { x: 160, y: 70, vx: 0, vy: 0, tx: 160, ty: 70, id: null }],
      p: { x: 160, y: 250, vx: 0, vy: 0 }, ph: 'ready', t: 1.2, serve: 0, flash: 0, who: -1, last: performance.now(), hits: 0, T: 0, bots: {}, net: mode === 'net' };
    screen('ДВОР', '<canvas id="air" width="640" height="880" style="display:block;margin:0 auto;width:100%;max-width:calc((100vh - 176px) * 0.727);min-width:220px;height:auto;touch-action:none;background:#dfe9f5"></canvas>', mode === 'net' ? netFoot() : '<button class="opt" type="button" data-act="friend"><b>ВЫЙТИ</b></button>');
    var c = document.getElementById('air');
    function pos(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * AW, (e.clientY - r.top) / r.height * AH]; }
    function side(q) { return q[1] > AH / 2 ? 0 : 1; }
    c.addEventListener('pointerdown', function (e) { e.preventDefault(); var a = AIR; if (!a) return; try { c.setPointerCapture(e.pointerId); } catch (x) {}
      if (a.ph === 'end') { if (a.t <= 0) airDone(); return; }
      var q = pos(e), s = a.net ? 0 : side(q); if (a.mode === 'ai' && s === 1) return; var m = a.m[s]; if (m.id != null) return; m.id = e.pointerId; m.tx = q[0]; m.ty = q[1]; });
    c.addEventListener('pointermove', function (e) { var a = AIR; if (!a) return; for (var s = 0; s < 2; s++) if (a.m[s].id === e.pointerId) { var q = pos(e); a.m[s].tx = q[0]; a.m[s].ty = q[1]; } });
    function up(e) { var a = AIR; if (!a) return; for (var s = 0; s < 2; s++) if (a.m[s].id === e.pointerId) a.m[s].id = null; }
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    ARAF = requestAnimationFrame(airLoop);
  }
  // один шаг игры: вынесен отдельно, чтобы его могла гонять автопроверка
  function airStep(a, dt) {
    var s, m, p = a.p, k; a.T += dt; a.t -= dt; if (a.flash > 0) a.flash -= dt;
    if (a.mode === 'ai') airBotSide(a, 1, dt); if (a.sim) airBotSide(a, 0, dt);
    for (s = 0; s < 2; s++) {
      m = a.m[s]; var r = airR(a.heat[s]), x0 = AWALL + r, x1 = AW - AWALL - r, y0 = s ? AWALL + r : AH / 2 + r, y1 = s ? AH / 2 - r : AH - AWALL - r;
      var tx = Math.max(x0, Math.min(x1, m.tx)), ty = Math.max(y0, Math.min(y1, m.ty)), dx = tx - m.x, dy = ty - m.y, d = Math.sqrt(dx * dx + dy * dy), mx = 900 * dt, ox = m.x, oy = m.y;
      if (d > mx) { m.x += dx / d * mx; m.y += dy / d * mx; } else { m.x = tx; m.y = ty; }
      m.vx = (m.x - ox) / dt; m.vy = (m.y - oy) / dt;
      // выдох: палец на бите и бита стоит на месте
      var held = a.bots[s] ? a.bots[s].rest : m.id != null, slow = Math.abs(m.vx) + Math.abs(m.vy) < 30;
      if (held && slow) { a.still[s] += dt; if (a.still[s] > 1 && a.heat[s] > 0) { a.heat[s] = Math.max(0, a.heat[s] - dt * 0.5); a.cool[s] = 0.3; } } else a.still[s] = 0;
      if (a.cool[s] > 0) a.cool[s] -= dt;
    }
    if (a.ph === 'ready') { if (a.t <= 0) a.ph = 'play'; return; }
    if (a.ph === 'goal') { if (a.t <= 0) { if (a.sc[0] >= 5 || a.sc[1] >= 5) { a.ph = 'end'; a.t = 0.8; } else { a.ph = 'ready'; a.t = 0.9; p.x = 160; p.y = a.serve ? 170 : 270; p.vx = 0; p.vy = 0; } } return; }
    if (a.ph !== 'play') return;
    for (k = 0; k < 4; k++) {
      var h = dt / 4; p.x += p.vx * h; p.y += p.vy * h;
      if (p.x < AWALL + APR) { p.x = AWALL + APR; p.vx = Math.abs(p.vx) * 0.92; } if (p.x > AW - AWALL - APR) { p.x = AW - AWALL - APR; p.vx = -Math.abs(p.vx) * 0.92; }
      var inGoal = p.x > AGX0 + APR - 2 && p.x < AGX1 - APR + 2;
      if (p.y < AWALL + APR) { if (inGoal) { if (p.y < -APR) return airGoal(a, 0); } else { p.y = AWALL + APR; p.vy = Math.abs(p.vy) * 0.92; } }
      if (p.y > AH - AWALL - APR) { if (inGoal) { if (p.y > AH + APR) return airGoal(a, 1); } else { p.y = AH - AWALL - APR; p.vy = -Math.abs(p.vy) * 0.92; } }
      for (s = 0; s < 2; s++) {
        m = a.m[s]; var rr = airR(a.heat[s]) + APR, ex = p.x - m.x, ey = p.y - m.y, dd = Math.sqrt(ex * ex + ey * ey);
        if (dd < rr) { if (dd < 0.01) { ex = 0; ey = s ? 1 : -1; dd = 1; } var nx = ex / dd, ny = ey / dd; p.x = m.x + nx * rr; p.y = m.y + ny * rr;
          var rv = (p.vx - m.vx) * nx + (p.vy - m.vy) * ny; if (rv < 0) { p.vx -= 1.9 * rv * nx; p.vy -= 1.9 * rv * ny; a.hits++; a.hitS = s; a.hitAt = a.T; if (!a.sim && a.T - (a.hitT || 0) > 0.08) { a.hitT = a.T; SX.dShot(); buzz(8); } }
          var cx0 = Math.max(AWALL + APR, Math.min(AW - AWALL - APR, p.x)), gl = p.x > AGX0 + APR - 2 && p.x < AGX1 - APR + 2, cy0 = gl ? p.y : Math.max(AWALL + APR, Math.min(AH - AWALL - APR, p.y));
          if (cx0 !== p.x || cy0 !== p.y) { p.x = cx0; p.y = cy0; ex = p.x - m.x; ey = p.y - m.y; dd = Math.sqrt(ex * ex + ey * ey) || 1; if (dd < rr) { m.x = p.x - ex / dd * rr; m.y = p.y - ey / dd * rr; } } }
      }
    }
    var f = Math.pow(0.72, dt); p.vx *= f; p.vy *= f; var sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy); if (sp > 720) { p.vx *= 720 / sp; p.vy *= 720 / sp; }
  }
  function airGoal(a, who) {
    a.sc[who]++; var lost = 1 - who; a.heat[lost] = Math.min(1, a.heat[lost] + 0.34); a.serve = lost; a.who = who; a.ph = 'goal'; a.t = 1.1; a.flash = 0.5; a.p.vx = 0; a.p.vy = 0; a.p.x = -50;
    if (!a.sim) { SX.dGoal(); buzz(30); }
  }
  // компьютер за сторону s: встаёт между шайбой и своими воротами, бьёт, когда шайба на его половине, после удара отходит. После пропущенной сам делает выдох
  function airBotSide(a, s, dt) {
    var b = a.bots[s] || (a.bots[s] = { t: 0, err: 0 }), m = a.m[s], p = a.p, F = function (y) { return s ? y : AH - y; }, py = F(p.y), my = F(m.y), pvy = s ? p.vy : -p.vy, tx, ty; b.t -= dt; b.rest = false;
    if (a.ph !== 'play') { tx = 160; ty = 60; b.rest = a.heat[s] > 0 && Math.abs(m.x - 160) < 3; }
    else if (a.heat[s] > 0.3 && py > AH / 2 + 40 && pvy >= -40) { tx = m.x; ty = my; b.rest = true; }
    else {
      if (b.t <= 0) { b.t = 0.22 + Math.random() * 0.14; b.err = (Math.random() - 0.5) * 70; }
      var back = a.hitS === s && a.T - a.hitAt < 0.35;
      if (back) { tx = 160 + (p.x - 160) * 0.4; ty = 56; }
      else if (py < AH / 2 + 6) { if (py > my + 4) { tx = p.x + b.err * 0.4; ty = py + 6; } else if (py < AWALL + APR + 26) { tx = p.x; ty = py; } else { tx = p.x + (p.x < 160 ? 26 : -26); ty = Math.max(AWALL + 20, py - 30); } }
      else { tx = 160 + (p.x - 160) * 0.4 + b.err; ty = 58; }
    }
    var lim = (a.botV || 300) * dt, dx = tx - m.x, dy = F(ty) - m.y, d = Math.sqrt(dx * dx + dy * dy); if (d > lim) { m.tx = m.x + dx / d * lim; m.ty = m.y + dy / d * lim; } else { m.tx = tx; m.ty = F(ty); }
  }
  function airLoop(now) {
    var a = AIR; if (!a || view !== 'air' || !document.getElementById('air')) return; var dt = Math.min(0.033, (now - a.last) / 1000); a.last = now;
    if (dt > 0) { if (a.net) netAirTick(a, dt); else airStep(a, dt); } airPaint(a); ARAF = requestAnimationFrame(airLoop);
  }
  // вратарь для аэрохоккея: рисуется один раз на свой холст, потом ставится на лёд нужного размера
  var AKC = {};
  function airKeeper(kc) {
    if (AKC[kc]) return AKC[kc]; var c = document.createElement('canvas'); c.width = 60; c.height = 40; var x = c.getContext('2d'), gx = 31, gy = 5;
    function B(cl, rx, ry, w, h) { x.fillStyle = cl; x.fillRect(rx, ry, w, h); }
    B('#181425', gx - 18, gy + 6, 36, 22); B(kc, gx - 16, gy + 8, 32, 12); B('#f4f4f4', gx - 16, gy + 16, 32, 2);
    B('#181425', gx - 20, gy + 18, 13, 12); B('#f4f4f4', gx - 19, gy + 19, 11, 10); B(kc, gx - 19, gy + 22, 11, 2); B('#181425', gx + 7, gy + 18, 13, 12); B('#f4f4f4', gx + 8, gy + 19, 11, 10); B(kc, gx + 8, gy + 22, 11, 2);
    B('#181425', gx - 24, gy + 8, 8, 10); B('#c0cbdc', gx - 23, gy + 9, 6, 8); B('#181425', gx + 16, gy + 6, 9, 9); B('#b86f50', gx + 17, gy + 7, 7, 7);
    B('#181425', gx - 7, gy - 2, 14, 11); B('#f4f4f4', gx - 6, gy - 1, 12, 9); B(kc, gx - 6, gy + 1, 12, 2); B('#181425', gx - 4, gy + 4, 8, 3); B('#8b9bb4', gx - 3, gy + 5, 2, 1); B('#8b9bb4', gx + 1, gy + 5, 2, 1);
    B('#b86f50', gx - 26, gy + 16, 2, 14); B('#b86f50', gx - 30, gy + 28, 6, 3);
    return (AKC[kc] = c);
  }
  function airPaint(a) {
    var c = document.getElementById('air'); if (!c) return; var x = c.getContext('2d'), col = ['#e43b44', '#3b55b8'], dk = ['#9e2835', '#262b44'], s, i, two = a.mode === 'pvp'; if (a.net && NETW.role === 'g') col.reverse();
    x.setTransform(2, 0, 0, 2, 0, 0); x.imageSmoothingEnabled = false;
    function B(cl, bx, by, w, h) { x.fillStyle = cl; x.fillRect(Math.round(bx), Math.round(by), w, h); }
    function disc(cl, cx0, cy0, r) { r = Math.round(r); for (var yy = -r; yy <= r; yy++) { var w = Math.round(Math.sqrt(r * r - yy * yy)); B(cl, cx0 - w, cy0 + yy, w * 2, 1); } }
    function tx(t, px, py, cl, flip, sz) { x.save(); x.translate(px, py); if (flip) x.rotate(Math.PI); x.font = (sz || 8) + 'px "Press Start 2P", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = cl; x.fillText(tr(t), 0, 0); x.restore(); }
    // двор: лёд, сугробы вместо бортов, ворота из двух ботинок
    B('#dfe9f5', 0, 0, AW, AH); for (i = 0; i < 26; i++) B('#cfdcec', (i * 71) % 300 + 10, (i * 113) % 420 + 10, 14 + (i * 7) % 22, 1);
    B('#e43b44', AWALL, AH / 2 - 1, AW - 2 * AWALL, 2); x.strokeStyle = '#8fb8e0'; x.lineWidth = 2; x.beginPath(); x.arc(160, AH / 2, 34, 0, 6.3); x.stroke();
    x.beginPath(); x.arc(160, AWALL, 48, 0, Math.PI); x.stroke(); x.beginPath(); x.arc(160, AH - AWALL, 48, Math.PI, 0); x.stroke();
    B('#ffffff', 0, 0, AW, AWALL); B('#ffffff', 0, AH - AWALL, AW, AWALL); B('#ffffff', 0, 0, AWALL, AH); B('#ffffff', AW - AWALL, 0, AWALL, AH);
    for (i = 0; i < 22; i++) { B('#c0cbdc', i * 15 + 3, AWALL - 2, 9, 2); B('#c0cbdc', i * 15 + 6, AH - AWALL, 9, 2); B('#c0cbdc', AWALL - 2, i * 21 + 4, 2, 12); B('#c0cbdc', AW - AWALL, i * 21 + 9, 2, 12); }
    B('#181425', AGX0, 0, AGX1 - AGX0, AWALL); B('#181425', AGX0, AH - AWALL, AGX1 - AGX0, AWALL);
    [[AGX0 - 8, 1], [AGX1, 1], [AGX0 - 8, AH - 9], [AGX1, AH - 9]].forEach(function (q) { B('#181425', q[0], q[1], 8, 8); B('#733e39', q[0] + 1, q[1] + 1, 6, 6); B('#b86f50', q[0] + 1, q[1] + 1, 6, 2); });
    if (a.flash > 0) { x.globalAlpha = Math.min(0.5, a.flash); B(col[a.who], 0, 0, AW, AH); x.globalAlpha = 1; }
    // шкала головы и счёт у каждого игрока со своей стороны
    for (s = 0; s < 2; s++) {
      var hy = s ? 16 : AH - 22, h = a.heat[s], hc = h > 0.66 ? '#e43b44' : h > 0.3 ? '#feae34' : '#2ce8f5';
      B('#181425', s ? 228 : 14, hy, 78, 6); B(hc, s ? 229 + Math.round(76 * (1 - h)) : 15, hy + 1, Math.round(76 * h), 4);
      tx(a.cool[s] > 0 ? 'ВЫДОХ' : h > 0.66 ? 'ГОЛОВА ГОРИТ' : h > 0.05 ? 'ГОЛОВА ГРЕЕТСЯ' : 'ГОЛОВА ХОЛОДНАЯ', s ? 267 : 53, s ? 30 : AH - 30, a.cool[s] > 0 ? '#0099db' : '#5a6988', !!s && two, 6);
      tx(String(a.sc[s]), s ? 30 : AW - 30, s ? AH / 2 - 26 : AH / 2 + 26, col[s], !!s && two, 24);
    }
    // биты и шайба
    // игроки: два вратаря вместо бит. Размер вратаря равен кругу, которым он отбивает шайбу: голова греется, вратарь меньше
    for (s = 0; s < 2; s++) { var m = a.m[s], r = airR(a.heat[s]); x.globalAlpha = 0.22; disc('#181425', m.x + 1, m.y + 2, r); x.globalAlpha = 1;
      var k = (2 * r + 10) / 56, g = airKeeper(col[s]); x.save(); x.translate(Math.round(m.x), Math.round(m.y)); if (s) x.rotate(Math.PI); x.drawImage(g, 0, 0, 60, 40, -30 * k, -19 * k, 60 * k, 40 * k); x.restore();
      if (a.cool[s] > 0) { x.strokeStyle = '#2ce8f5'; x.lineWidth = 2; x.beginPath(); x.arc(m.x, m.y, r + 5 + (0.3 - a.cool[s]) * 20, 0, 6.3); x.stroke(); } }
    if (a.p.x > -20) { x.globalAlpha = 0.25; disc('#181425', a.p.x + 1, a.p.y + 2, APR); x.globalAlpha = 1; disc('#181425', a.p.x, a.p.y, APR); disc('#3a4466', a.p.x, a.p.y - 1, APR - 2); }
    if (a.ph === 'ready') { tx(a.sc[0] + a.sc[1] === 0 ? 'ДО ПЯТИ' : 'ИГРАЕМ', 160, AH / 2 + 52, '#181425', false, 10); if (two) tx(a.sc[0] + a.sc[1] === 0 ? 'ДО ПЯТИ' : 'ИГРАЕМ', 160, AH / 2 - 52, '#181425', true, 10); }
    if (a.ph === 'goal') { tx('ГОЛ', 160, AH / 2 + 52, col[a.who], false, 16); if (two) tx('ГОЛ', 160, AH / 2 - 52, col[a.who], true, 16); }
    if (a.net) { if (a.gIn) tx(NGEST[a.gIn.k], 160, 60, col[1], false, 9); if (a.gOut) tx(NGEST[a.gOut.k], 160, AH - 60, col[0], false, 9); tx('ДРУГ', 290, AH / 2 - 10, col[1], false, 6); tx('ТЫ', 296, AH / 2 + 10, col[0], false, 6); }
    if (a.ph === 'end') { x.fillStyle = 'rgba(24,20,37,.92)'; x.fillRect(0, 150, AW, 140); var w = a.sc[0] > a.sc[1] ? 0 : 1; tx(a.net ? (a.left ? 'ДРУГ ВЫШЕЛ' : w ? 'ПОБЕДИЛ ДРУГ' : 'ТЫ ПОБЕДИЛ') : a.mode === 'ai' ? (w ? 'ШТАНГА ПОБЕДИЛ' : 'ТЫ ПОБЕДИЛ') : (w ? 'ПОБЕДИЛ СИНИЙ' : 'ПОБЕДИЛ КРАСНЫЙ'), 160, 200, col[w], false, 12); tx(a.sc[0] + ' : ' + a.sc[1], 160, 232, '#ffffff', false, 20); tx('НАЖМИ, ЧТОБЫ ПРОДОЛЖИТЬ', 160, 268, '#8b9bb4', false, 7); }
  }
  function airDone() {
    var a = AIR; cancelAnimationFrame(ARAF); if (!a) return friendScreen(); var w = a.sc[0] > a.sc[1] ? 0 : 1, ai = a.mode === 'ai'; view = 'airend'; AIR = null;
    S.air = S.air || { n: 0, w: 0 }; S.air.n++; if (ai && w === 0) S.air.w++; save();
    if (a.net) { netLeave(); return screen('ПО СЕТИ', '<span class="tag">АЭРОХОККЕЙ ПО СЕТИ</span><div class="final">' + a.sc[0] + ' : ' + a.sc[1] + '<small>ТЫ · ДРУГ</small></div>' +
      '<p class="lead">' + (a.left ? 'Друг вышел из игры. Партия не доиграна.' : w ? 'Победил друг. Сумку с формой несёшь ты.' : 'Ты победил. Сумку с формой несёт друг.') + '</p>' +
      '<p class="note">' + (a.left ? 'Так бывает: пропала связь или друг закрыл игру.' : a.heat[1 - w] > 0.5 ? 'Проигравший доигрывал с горячей головой: вратарь был меньше. Секунда на месте, и он бы вырос.' : 'Оба держали голову холодной. Так и надо.') + '</p>',
      '<button class="btn" type="button" data-act="nethub">ЕЩЁ ИГРА ПО СЕТИ</button><button class="opt" type="button" data-act="friend"><b>НАЗАД</b></button><button class="opt" type="button" data-act="home"><b>В РАЗДЕВАЛКУ</b></button>'); }
    screen('ДВОР', '<span class="tag">АЭРОХОККЕЙ ВО ДВОРЕ</span><div class="final">' + a.sc[0] + ' : ' + a.sc[1] + '<small>' + (ai ? 'ТЫ · ШТАНГА' : 'КРАСНЫЙ · СИНИЙ') + '</small></div>' +
      '<p class="lead">' + (ai ? (w ? 'Штанга: «Сумку несёшь ты. Реванш?»' : 'Штанга: «Сумку несу я. Реванш!»') : (w ? 'Победил синий.' : 'Победил красный.') + ' Кто проиграл, тот тащит сумку с формой.') + '</p>' +
      '<p class="note">' + (a.heat[1 - w] > 0.5 ? 'Проигравший доигрывал с горячей головой: вратарь был меньше. Секунда на месте, и он бы вырос.' : 'Оба держали голову холодной. Так и надо.') + '</p>',
      '<button class="btn" type="button" data-act="air" data-m="' + a.mode + '">РЕВАНШ</button><button class="opt" type="button" data-act="friend"><b>НАЗАД</b></button><button class="opt" type="button" data-act="home"><b>В РАЗДЕВАЛКУ</b></button>');
  }
  function airAct(a, el) {
    if (a !== 'air') return false; var m = el.getAttribute('data-m') === 'ai' ? 'ai' : 'pvp';
    if (!(S.tips && S.tips.air)) { airIntro(m); return true; }
    ft('air'); airStart(m); return true;
  }
  // автопроверка: компьютер играет сам с собой заданное число партий без рисования
  function airSim(n) {
    var out = { n: 0, top: 0, bottom: 0, goals: 0, sec: 0, hung: 0 }, g, i;
    for (g = 0; g < n; g++) {
      var a = { mode: 'ai', sim: 1, sc: [0, 0], heat: [0, 0], still: [0, 0], cool: [0, 0], m: [{ x: 160, y: 370, vx: 0, vy: 0, tx: 160, ty: 370, id: null }, { x: 160, y: 70, vx: 0, vy: 0, tx: 160, ty: 70, id: null }], p: { x: 160, y: 250, vx: 0, vy: 0 }, ph: 'ready', t: 0.2, serve: 0, flash: 0, who: -1, hits: 0, T: 0, bots: {} };
      for (i = 0; i < 60 * 600 && a.ph !== 'end'; i++) {
        airStep(a, 1 / 60);
      }
      out.n++; if (a.ph !== 'end') out.hung++; else if (a.sc[1] > a.sc[0]) out.top++; else out.bottom++; out.goals += a.sc[0] + a.sc[1]; out.sec += a.T;
    }
    return out;
  }
  if (typeof window !== 'undefined') window.__air = { sim: airSim, a: function () { return AIR; } };
