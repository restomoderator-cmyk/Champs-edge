  /* ---------- Аэрохоккей 2.0: подъезд. Самостоятельный модуль: игру не трогает и от неё не зависит ----------
     Основа: air-next.js. Правило головы то же: пропустил шайбу, голова греется, вратарь меньше. Палец на месте одну секунду (выдох): голова остывает.
     Новое: пять соперников со своим стилем и лестница до «чемпиона подъезда», бонусы на столе, игра с другом на одном телефоне осталась.
     Бонус лежит на средней линии, достаётся тому, кто последним ударил по шайбе, задевшей его. Правило одно для обеих сторон.

     Вход один: air2Run(opts) -> { stop(), state() }. Модуль сам рисует в mount свои экраны: лестницу, правило, стол, итог.
       mount   элемент, в который встаёт модуль (обязателен)
       state   объект прогресса, хранит тот, кто вызывает: { beat, champ, streak, best, n, tip }. Модуль меняет его и зовёт save()
       save    function (): сохранить state
       mode    'ladder' (по умолчанию) или 'pvp': сразу игра с другом на одном телефоне
       bonus   false: без бонусов
       sound   true/false или функция, которая отвечает, включён ли звук
       sfx     свои звуки { hit, goal, bonus, win, lose }: в игре сюда ставятся звуки игры
       buzz    function (ms): вибрация
       tr      функция перевода надписей
       onDone  function (result) после каждой партии, onExit function () при выходе
     result: { mode, rival, win, sc: [ты, соперник], sec, champ, streak, best, bonuses }

     Подключить во двор потом одной строкой, например:
       air2Run({ mount: el, state: S.air2 || (S.air2 = {}), save: save, sound: function () { return S.sound; }, tr: tr, onExit: yardScreen }); */
  var A2W = 320, A2H = 440, A2WALL = 10, A2PR = 8, A2GH = 55, A2GN = 34, A2BIG = 6, A2TO = 5;
  // соперники по порядку лестницы. bot: v скорость, gy где стоит в защите, gk как сильно смещается за шайбой, err ошибка, tick как часто передумывает,
  // back сколько отходит после удара, push насколько проходит сквозь шайбу, side смещение удара для отскока от борта, zone до какой линии выходит на шайбу
  var A2RIV = [
    { id: 'shtanga', name: 'ШТАНГА', col: '#3b55b8', style: 'Бьёт прямо и честно.', hi: 'Проиграл: несёшь сумку.', g1: 'Штанга! И в ворота.', g0: 'Ничего. Руки вспомнят.', win: 'Сумку несёшь ты. Реванш?', lose: 'Сумку несу я. Реванш!',
      bot: { v: 290, gy: 58, gk: 0.4, err: 80, tick: 0.24, back: 0.35, push: 6, side: 0, zone: 226 } },
    { id: 'valenok', name: 'ВАЛЕНОК', col: '#3e8948', style: 'Защитник. Стоит в воротах как шкаф.', hi: 'Мимо меня муха не пролетит.', g1: 'Тихо едешь, дальше будешь.', g0: 'Это был сквозняк.', win: 'Я никуда не спешил. И выиграл.', lose: 'Ладно. Шкаф подвинули.',
      bot: { v: 240, gy: 40, gk: 0.6, err: 60, tick: 0.2, back: 0.2, push: 8, side: 0, zone: 200 } },
    { id: 'pushka', name: 'ПУШКА', col: '#f77622', style: 'Нападающий. Бьёт первым и сильно.', hi: 'Я бью первым. Всегда.', g1: 'Ба-бах!', g0: 'Заряжаю ещё.', win: 'Пушка стреляет без промаха.', lose: 'Порох отсырел. Завтра высушу.',
      bot: { v: 350, gy: 96, gk: 0.5, err: 90, tick: 0.2, back: 0.16, push: 26, side: 0, zone: 226 } },
    { id: 'rikoshet', name: 'РИКОШЕТ', col: '#b55088', style: 'Хитрый. Бьёт в борт, а шайба в воротах.', hi: 'Смотри на борт, а не на меня.', g1: 'От борта и в угол.', g0: 'Ты что, тоже так умеешь?', win: 'Геометрия, пятый класс.', lose: 'Борт сегодня кривой.',
      bot: { v: 385, gy: 60, gk: 0.5, err: 40, tick: 0.2, back: 0.3, push: 10, side: 15, zone: 226 } },
    { id: 'yula', name: 'ЮЛА', col: '#0099db', style: 'Самая быстрая во дворе. Моргнёшь, и гол.', hi: 'Моргнёшь, пропустишь.', g1: 'Уже там!', g0: 'Ой. Не успела.', win: 'Быстро? Это я ещё стояла.', lose: 'Ты быстрее. Ты чемпион подъезда!',
      bot: { v: 470, gy: 62, gk: 0.55, err: 110, tick: 0.12, back: 0.22, push: 12, side: 6, zone: 226 } }
  ];
  var A2STAR = '<svg viewBox="0 0 7 7" width="14" height="14" shape-rendering="crispEdges" style="vertical-align:-2px" aria-hidden="true"><path fill="currentColor" d="M3 0h1v2h-1zM0 2h7v1h-7zM1 3h5v1h-5zM2 4h3v1h-3zM1 5h2v1h-2zM4 5h2v1h-2zM1 6h1v1h-1zM5 6h1v1h-1z"/></svg>';
  var A2BON = { two: 'ДВЕ ШАЙБЫ', big: 'БИТА БОЛЬШЕ', gate: 'ВОРОТА УЖЕ' }, A2BK = ['two', 'big', 'gate'];
  function a2R(a, s) { return 18 - 7 * a.heat[s] + (a.big[s] > 0 ? A2BIG : 0); }
  function a2Gh(a, s) { return a.nar[s] > 0 ? A2GN : A2GH; }
  function a2New(mode, riv, o) {
    o = o || {};
    return { mode: mode, riv: riv, sim: o.sim ? 1 : 0, sc: [0, 0], heat: [0, 0], still: [0, 0], cool: [0, 0], big: [0, 0], nar: [0, 0], two: 0, bonOn: o.bonus !== false, bon: null, bonT: 14 + Math.random() * 8, got: [0, 0], bonN: { two: 0, big: 0, gate: 0 },
      m: [{ x: 160, y: 370, vx: 0, vy: 0, tx: 160, ty: 370, id: null }, { x: 160, y: 70, vx: 0, vy: 0, tx: 160, ty: 70, id: null }],
      ps: [{ x: 160, y: 250, vx: 0, vy: 0, hs: -1 }], ph: 'ready', t: o.sim ? 0.2 : 1.6, serve: 0, flash: 0, who: -1, last: 0, hits: 0, T: 0, bots: {},
      cfg: [o.cfg0 || A2RIV[0].bot, (A2RIV[riv] || A2RIV[0]).bot], say: null, note: null, ev: o.ev || null };
  }
  function a2Ev(a, k, x) { if (a.ev) a.ev(k, x); }
  // один шаг игры: вынесен отдельно, чтобы его могла гонять автопроверка
  function a2Step(a, dt) {
    var s, m, k, i, j, p; a.T += dt; a.t -= dt; if (a.flash > 0) a.flash -= dt; if (a.say && (a.say.t -= dt) <= 0) a.say = null; if (a.note && (a.note.t -= dt) <= 0) a.note = null;
    if (a.mode === 'ai') a2Bot(a, 1, dt); if (a.sim) a2Bot(a, 0, dt);
    for (s = 0; s < 2; s++) {
      m = a.m[s]; var r = a2R(a, s), x0 = A2WALL + r, x1 = A2W - A2WALL - r, y0 = s ? A2WALL + r : A2H / 2 + r, y1 = s ? A2H / 2 - r : A2H - A2WALL - r;
      var tx = Math.max(x0, Math.min(x1, m.tx)), ty = Math.max(y0, Math.min(y1, m.ty)), dx = tx - m.x, dy = ty - m.y, d = Math.sqrt(dx * dx + dy * dy), mx = 900 * dt, ox = m.x, oy = m.y;
      if (d > mx) { m.x += dx / d * mx; m.y += dy / d * mx; } else { m.x = tx; m.y = ty; }
      m.vx = (m.x - ox) / dt; m.vy = (m.y - oy) / dt;
      // выдох: палец на бите и бита стоит на месте
      var held = a.bots[s] ? a.bots[s].rest : m.id != null, slow = Math.abs(m.vx) + Math.abs(m.vy) < 30;
      if (held && slow) { a.still[s] += dt; if (a.still[s] > 1 && a.heat[s] > 0) { a.heat[s] = Math.max(0, a.heat[s] - dt * 0.5); a.cool[s] = 0.3; } } else a.still[s] = 0;
      if (a.cool[s] > 0) a.cool[s] -= dt;
    }
    if (a.ph === 'ready') { if (a.t <= 0) a.ph = 'play'; return; }
    if (a.ph === 'goal') { if (a.t <= 0) { if (a.sc[0] >= A2TO || a.sc[1] >= A2TO) { a.ph = 'end'; a.t = 0.8; } else { a.ph = 'ready'; a.t = 0.9; a.two = 0; a.ps = [{ x: 160, y: a.serve ? 170 : 270, vx: 0, vy: 0, hs: -1 }]; } } return; }
    if (a.ph !== 'play') return;
    // бонусы: время идёт только в игре
    for (s = 0; s < 2; s++) { if (a.big[s] > 0) a.big[s] -= dt; if (a.nar[s] > 0) a.nar[s] -= dt; }
    if (a.two > 0) { a.two -= dt; if (a.two <= 0 && a.ps.length > 1) a.ps.length = 1; }
    if (a.bonOn) { if (a.bon) { a.bon.t -= dt; if (a.bon.t <= 0) { a.bon = null; a.bonT = 12 + Math.random() * 8; } } else if ((a.bonT -= dt) <= 0) { a.bon = { k: A2BK[Math.floor(Math.random() * 3)], x: 50 + Math.random() * 220, y: A2H / 2, t: 7 }; if (a.bon.k === 'two' && a.ps.length > 1) a.bon.k = 'big'; a2Ev(a, 'spawn', a.bon.k); } }
    for (i = 0; i < a.ps.length; i++) {
      p = a.ps[i];
      for (k = 0; k < 4; k++) {
        var h = dt / 4; p.x += p.vx * h; p.y += p.vy * h;
        if (p.x < A2WALL + A2PR) { p.x = A2WALL + A2PR; p.vx = Math.abs(p.vx) * 0.92; } if (p.x > A2W - A2WALL - A2PR) { p.x = A2W - A2WALL - A2PR; p.vx = -Math.abs(p.vx) * 0.92; }
        var gT = a2Gh(a, 1), gB = a2Gh(a, 0), inT = p.x > 160 - gT + A2PR - 2 && p.x < 160 + gT - A2PR + 2, inB = p.x > 160 - gB + A2PR - 2 && p.x < 160 + gB - A2PR + 2;
        if (p.y < A2WALL + A2PR) { if (inT) { if (p.y < -A2PR) return a2Goal(a, 0); } else { p.y = A2WALL + A2PR; p.vy = Math.abs(p.vy) * 0.92; } }
        if (p.y > A2H - A2WALL - A2PR) { if (inB) { if (p.y > A2H + A2PR) return a2Goal(a, 1); } else { p.y = A2H - A2WALL - A2PR; p.vy = -Math.abs(p.vy) * 0.92; } }
        for (s = 0; s < 2; s++) {
          m = a.m[s]; var rr = a2R(a, s) + A2PR, ex = p.x - m.x, ey = p.y - m.y, dd = Math.sqrt(ex * ex + ey * ey);
          if (dd < rr) { if (dd < 0.01) { ex = 0; ey = s ? 1 : -1; dd = 1; } var nx = ex / dd, ny = ey / dd; p.x = m.x + nx * rr; p.y = m.y + ny * rr;
            var rv = (p.vx - m.vx) * nx + (p.vy - m.vy) * ny; if (rv < 0) { p.vx -= 1.9 * rv * nx; p.vy -= 1.9 * rv * ny; a.hits++; a.hitS = s; a.hitAt = a.T; p.hs = s; if (a.T - (a.hitT || 0) > 0.08) { a.hitT = a.T; a2Ev(a, 'hit'); } }
            var gl = s ? inT : inB, cx0 = Math.max(A2WALL + A2PR, Math.min(A2W - A2WALL - A2PR, p.x)), cy0 = gl ? p.y : Math.max(A2WALL + A2PR, Math.min(A2H - A2WALL - A2PR, p.y));
            if (cx0 !== p.x || cy0 !== p.y) { p.x = cx0; p.y = cy0; ex = p.x - m.x; ey = p.y - m.y; dd = Math.sqrt(ex * ex + ey * ey) || 1; if (dd < rr) { m.x = p.x - ex / dd * rr; m.y = p.y - ey / dd * rr; } } }
        }
      }
      var f = Math.pow(0.72, dt); p.vx *= f; p.vy *= f; var sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy); if (sp > 720) { p.vx *= 720 / sp; p.vy *= 720 / sp; }
      // шайба задела бонус: он достаётся тому, кто ударил по ней последним
      if (a.bon && p.hs >= 0 && Math.abs(p.x - a.bon.x) < 11 + A2PR && Math.abs(p.y - a.bon.y) < 11 + A2PR) a2Take(a, p.hs, p);
    }
    // две шайбы сталкиваются как равные
    for (i = 0; i < a.ps.length; i++) for (j = i + 1; j < a.ps.length; j++) {
      var q = a.ps[i], w = a.ps[j], bx = w.x - q.x, by = w.y - q.y, bd = Math.sqrt(bx * bx + by * by);
      if (bd < 2 * A2PR && bd > 0.01) { var ux = bx / bd, uy = by / bd, rel = (w.vx - q.vx) * ux + (w.vy - q.vy) * uy; if (rel < 0) { q.vx += rel * ux; q.vy += rel * uy; w.vx -= rel * ux; w.vy -= rel * uy; } var push = (2 * A2PR - bd) / 2; q.x -= ux * push; q.y -= uy * push; w.x += ux * push; w.y += uy * push; }
    }
  }
  function a2Take(a, s, p) {
    var k = a.bon.k, bx = a.bon.x; a.bon = null; a.bonT = 18 + Math.random() * 10; a.got[s]++; a.bonN[k]++;
    if (k === 'big') a.big[s] = 8;
    else if (k === 'gate') a.nar[s] = 10;
    else { a.two = 12; a.ps.push({ x: bx > 160 ? bx - 40 : bx + 40, y: A2H / 2, vx: bx > 160 ? -60 : 60, vy: 0, hs: -1 }); }
    a.note = { k: k, s: s, t: 1.6 }; a2Ev(a, 'bonus', k);
  }
  function a2Goal(a, who) {
    a.sc[who]++; var lost = 1 - who; a.heat[lost] = Math.min(1, a.heat[lost] + 0.34); a.serve = lost; a.who = who; a.ph = 'goal'; a.t = 1.1; a.flash = 0.5; a.ps = []; a.two = 0; a.bon = null; if (a.bonT < 5) a.bonT = 5;
    if (a.mode === 'ai' && a.riv != null && A2RIV[a.riv]) a.say = { x: A2RIV[a.riv][who ? 'g1' : 'g0'], t: 1.9 };
    a2Ev(a, 'goal', who);
  }
  // компьютер за сторону s: встаёт между шайбой и своими воротами, бьёт, когда шайба на его половине, после удара отходит. После пропущенной сам делает выдох.
  // Стиль задаётся числами из A2RIV: кто-то стоит глубоко, кто-то лезет вперёд, кто-то бьёт в борт
  function a2Bot(a, s, dt) {
    var c = a.cfg[s], b = a.bots[s] || (a.bots[s] = { t: 0, err: 0, sd: 1 }), m = a.m[s], F = function (y) { return s ? y : A2H - y; }, p = null, i, tx, ty; b.t -= dt; b.rest = false;
    for (i = 0; i < a.ps.length; i++) if (!p || F(a.ps[i].y) < F(p.y)) p = a.ps[i];
    if (a.ph !== 'play' || !p) { tx = 160; ty = c.gy; b.rest = a.heat[s] > 0 && Math.abs(m.x - 160) < 3; }
    else {
      var py = F(p.y), my = F(m.y), pvy = s ? p.vy : -p.vy;
      if (a.heat[s] > 0.3 && py > A2H / 2 + 40 && pvy >= -40) { tx = m.x; ty = my; b.rest = true; }
      else {
        if (b.t <= 0) { b.t = c.tick + Math.random() * 0.14; b.err = (Math.random() - 0.5) * c.err; b.sd = a.m[1 - s].x > 160 ? 1 : -1; }
        var back = a.hitS === s && a.T - a.hitAt < c.back, slowP = Math.abs(p.vx) + Math.abs(p.vy) < 60;
        if (back) { tx = 160 + (p.x - 160) * c.gk; ty = c.gy; }
        else if (py < c.zone || (py < A2H / 2 + 6 && slowP)) { if (py > my + 4) { tx = p.x + b.err * 0.4 + b.sd * c.side; ty = py + c.push; } else if (py < A2WALL + A2PR + 26) { tx = p.x; ty = py; } else { tx = p.x + (p.x < 160 ? 26 : -26); ty = Math.max(A2WALL + 20, py - 30); } }
        else { tx = 160 + (p.x - 160) * c.gk + b.err; ty = c.gy; }
      }
    }
    var lim = c.v * dt, dx = tx - m.x, dy = F(ty) - m.y, d = Math.sqrt(dx * dx + dy * dy); if (d > lim) { m.tx = m.x + dx / d * lim; m.ty = m.y + dy / d * lim; } else { m.tx = tx; m.ty = F(ty); }
  }
  // вратарь: рисуется один раз на свой холст, потом ставится на лёд нужного размера
  var A2KC = {};
  function a2Keeper(kc) {
    if (A2KC[kc]) return A2KC[kc]; var c = document.createElement('canvas'); c.width = 60; c.height = 40; var x = c.getContext('2d'), gx = 31, gy = 5;
    function B(cl, rx, ry, w, h) { x.fillStyle = cl; x.fillRect(rx, ry, w, h); }
    B('#181425', gx - 18, gy + 6, 36, 22); B(kc, gx - 16, gy + 8, 32, 12); B('#f4f4f4', gx - 16, gy + 16, 32, 2);
    B('#181425', gx - 20, gy + 18, 13, 12); B('#f4f4f4', gx - 19, gy + 19, 11, 10); B(kc, gx - 19, gy + 22, 11, 2); B('#181425', gx + 7, gy + 18, 13, 12); B('#f4f4f4', gx + 8, gy + 19, 11, 10); B(kc, gx + 8, gy + 22, 11, 2);
    B('#181425', gx - 24, gy + 8, 8, 10); B('#c0cbdc', gx - 23, gy + 9, 6, 8); B('#181425', gx + 16, gy + 6, 9, 9); B('#b86f50', gx + 17, gy + 7, 7, 7);
    B('#181425', gx - 7, gy - 2, 14, 11); B('#f4f4f4', gx - 6, gy - 1, 12, 9); B(kc, gx - 6, gy + 1, 12, 2); B('#181425', gx - 4, gy + 4, 8, 3); B('#8b9bb4', gx - 3, gy + 5, 2, 1); B('#8b9bb4', gx + 1, gy + 5, 2, 1);
    B('#b86f50', gx - 26, gy + 16, 2, 14); B('#b86f50', gx - 30, gy + 28, 6, 3);
    return (A2KC[kc] = c);
  }
  function a2Paint(a, c, tr) {
    var x = c.getContext('2d'), R = a.mode === 'ai' ? A2RIV[a.riv] : null, col = ['#e43b44', R ? R.col : '#3b55b8'], s, i, two = a.mode === 'pvp';
    x.setTransform(2, 0, 0, 2, 0, 0); x.imageSmoothingEnabled = false;
    function B(cl, bx, by, w, h) { x.fillStyle = cl; x.fillRect(Math.round(bx), Math.round(by), w, h); }
    function disc(cl, cx0, cy0, r) { r = Math.round(r); for (var yy = -r; yy <= r; yy++) { var w = Math.round(Math.sqrt(r * r - yy * yy)); B(cl, cx0 - w, cy0 + yy, w * 2, 1); } }
    function tx(t, px, py, cl, flip, sz, al) { x.save(); x.translate(px, py); if (flip) x.rotate(Math.PI); x.font = (sz || 8) + 'px "Press Start 2P", monospace'; x.textAlign = al || 'center'; x.textBaseline = 'middle'; x.fillStyle = cl; x.fillText(tr(t), 0, 0); x.restore(); }
    function plate(t, px, py, cl, flip, sz) { x.save(); x.font = (sz || 6) + 'px "Press Start 2P", monospace'; var w = Math.ceil(x.measureText(tr(t)).width) + 12; x.restore(); B('rgba(24,20,37,.88)', px - w / 2, py - 8, w, 16); tx(t, px, py + 1, cl, flip, sz || 6); }
    // подъезд: лёд, сугробы вместо бортов, ворота из двух ботинок
    B('#dfe9f5', 0, 0, A2W, A2H); for (i = 0; i < 26; i++) B('#cfdcec', (i * 71) % 300 + 10, (i * 113) % 420 + 10, 14 + (i * 7) % 22, 1);
    B('#e43b44', A2WALL, A2H / 2 - 1, A2W - 2 * A2WALL, 2); x.strokeStyle = '#8fb8e0'; x.lineWidth = 2; x.beginPath(); x.arc(160, A2H / 2, 34, 0, 6.3); x.stroke();
    x.beginPath(); x.arc(160, A2WALL, 48, 0, Math.PI); x.stroke(); x.beginPath(); x.arc(160, A2H - A2WALL, 48, Math.PI, 0); x.stroke();
    B('#ffffff', 0, 0, A2W, A2WALL); B('#ffffff', 0, A2H - A2WALL, A2W, A2WALL); B('#ffffff', 0, 0, A2WALL, A2H); B('#ffffff', A2W - A2WALL, 0, A2WALL, A2H);
    for (i = 0; i < 22; i++) { B('#c0cbdc', i * 15 + 3, A2WALL - 2, 9, 2); B('#c0cbdc', i * 15 + 6, A2H - A2WALL, 9, 2); B('#c0cbdc', A2WALL - 2, i * 21 + 4, 2, 12); B('#c0cbdc', A2W - A2WALL, i * 21 + 9, 2, 12); }
    for (s = 0; s < 2; s++) { var gh = a2Gh(a, s), gy = s ? 0 : A2H - A2WALL, g0 = 160 - gh, g1 = 160 + gh;
      B('#181425', g0, gy, g1 - g0, A2WALL);
      if (gh < A2GH) { B('#fee761', 160 - A2GH, gy + (s ? A2WALL - 2 : 0), A2GH - gh, 2); B('#fee761', g1, gy + (s ? A2WALL - 2 : 0), A2GH - gh, 2); }
      [[g0 - 8, gy + 1], [g1, gy + 1]].forEach(function (q) { B('#181425', q[0], q[1], 8, 8); B('#733e39', q[0] + 1, q[1] + 1, 6, 6); B('#b86f50', q[0] + 1, q[1] + 1, 6, 2); }); }
    if (a.flash > 0) { x.globalAlpha = Math.min(0.5, a.flash); B(col[a.who], 0, 0, A2W, A2H); x.globalAlpha = 1; }
    // шкала головы, счёт и свой бонус у каждого игрока со своей стороны
    for (s = 0; s < 2; s++) {
      var hy = s ? 16 : A2H - 22, h = a.heat[s], hc = h > 0.66 ? '#e43b44' : h > 0.3 ? '#feae34' : '#2ce8f5', fl = !!s && two;
      B('#181425', s ? 228 : 14, hy, 78, 6); B(hc, s ? 229 + Math.round(76 * (1 - h)) : 15, hy + 1, Math.round(76 * h), 4);
      tx(a.cool[s] > 0 ? 'ВЫДОХ' : h > 0.66 ? 'ГОЛОВА ГОРИТ' : h > 0.05 ? 'ГОЛОВА ГРЕЕТСЯ' : 'ГОЛОВА ХОЛОДНАЯ', s ? 306 : 14, s ? 30 : A2H - 30, a.cool[s] > 0 ? '#0099db' : '#5a6988', fl, 6, s ? (fl ? 'left' : 'right') : 'left');
      tx(String(a.sc[s]), s ? 30 : A2W - 30, s ? A2H / 2 - 26 : A2H / 2 + 26, col[s], fl, 24);
      var bt = a.big[s] > 0 ? tr('БИТА БОЛЬШЕ') + ' ' + Math.ceil(a.big[s]) : '', gt = a.nar[s] > 0 ? tr('ВОРОТА УЖЕ') + ' ' + Math.ceil(a.nar[s]) : '';
      if (bt) tx(bt, s ? 14 : A2W - 14, s ? 44 : A2H - 44, '#b86f50', fl, 6, s ? (fl ? 'right' : 'left') : 'right');
      if (gt) tx(gt, s ? 14 : A2W - 14, s ? (bt ? 56 : 44) : A2H - (bt ? 56 : 44), '#b86f50', fl, 6, s ? (fl ? 'right' : 'left') : 'right');
    }
    if (R) { tx(R.name, 14, 19, R.col, false, 7, 'left'); tx('ТЫ', A2W - 14, A2H - 19, col[0], false, 7, 'right'); }
    // бонус на средней линии
    if (a.bon) { var bb = a.bon, pu = Math.sin(a.T * 7) > 0 ? 1 : 0, bl = bb.t < 2 && Math.sin(a.T * 22) > 0;
      if (!bl) { B('#181425', bb.x - 12 - pu, bb.y - 12 - pu, 24 + 2 * pu, 24 + 2 * pu); B('#fee761', bb.x - 10, bb.y - 10, 20, 20); B('#181425', bb.x - 8, bb.y - 8, 16, 16);
        if (bb.k === 'two') { disc('#fee761', bb.x - 3, bb.y + 2, 3); disc('#ffffff', bb.x + 4, bb.y - 3, 3); }
        else if (bb.k === 'big') { disc('#fee761', bb.x, bb.y, 6); B('#181425', bb.x - 3, bb.y - 1, 6, 2); B('#181425', bb.x - 1, bb.y - 3, 2, 6); }
        else { B('#fee761', bb.x - 6, bb.y - 5, 2, 10); B('#fee761', bb.x + 4, bb.y - 5, 2, 10); B('#ffffff', bb.x - 3, bb.y - 1, 2, 2); B('#ffffff', bb.x + 1, bb.y - 1, 2, 2); } } }
    // игроки: два вратаря вместо бит. Размер вратаря равен кругу, которым он отбивает шайбу: голова греется, вратарь меньше
    for (s = 0; s < 2; s++) { var m = a.m[s], r = a2R(a, s); x.globalAlpha = 0.22; disc('#181425', m.x + 1, m.y + 2, r); x.globalAlpha = 1;
      var k = (2 * r + 10) / 56, g = a2Keeper(col[s]); x.save(); x.translate(Math.round(m.x), Math.round(m.y)); if (s) x.rotate(Math.PI); x.drawImage(g, 0, 0, 60, 40, -30 * k, -19 * k, 60 * k, 40 * k); x.restore();
      if (a.big[s] > 0) { x.strokeStyle = '#fee761'; x.lineWidth = 2; x.beginPath(); x.arc(m.x, m.y, r + 2, 0, 6.3); x.stroke(); }
      if (a.cool[s] > 0) { x.strokeStyle = '#2ce8f5'; x.lineWidth = 2; x.beginPath(); x.arc(m.x, m.y, r + 5 + (0.3 - a.cool[s]) * 20, 0, 6.3); x.stroke(); } }
    for (i = 0; i < a.ps.length; i++) { var p = a.ps[i]; if (i > 0 && a.two < 2 && Math.sin(a.T * 22) > 0) continue; x.globalAlpha = 0.25; disc('#181425', p.x + 1, p.y + 2, A2PR); x.globalAlpha = 1; disc('#181425', p.x, p.y, A2PR); disc(i ? '#b86f50' : '#3a4466', p.x, p.y - 1, A2PR - 2); }
    var first = a.sc[0] + a.sc[1] === 0;
    if (a.ph === 'ready') { tx(first ? 'ДО ПЯТИ' : 'ИГРАЕМ', 160, A2H / 2 + 52, '#181425', false, 10); if (two) tx(first ? 'ДО ПЯТИ' : 'ИГРАЕМ', 160, A2H / 2 - 52, '#181425', true, 10); }
    if (a.ph === 'goal') { tx('ГОЛ', 160, A2H / 2 + 52, col[a.who], false, 16); if (two) tx('ГОЛ', 160, A2H / 2 - 52, col[a.who], true, 16); }
    if (a.note && a.ph === 'play') { var nt = A2BON[a.note.k], ns = a.note.s; if (two) { var nc = ns ? '#8fb8e0' : '#ff8a8f'; plate(nt, 160, A2H / 2 + 26, nc, false, 7); plate(nt, 160, A2H / 2 - 26, nc, true, 7); } else plate(nt + (a.note.k === 'two' ? '' : ns ? ': ' + R.name : ': ТЫ'), 160, ns ? A2H / 2 - 26 : A2H / 2 + 26, '#fee761', false, 7); }
    if (R && a.say && a.ph !== 'end') plate(R.name + ': ' + a.say.x, 160, 86, '#ffffff', false, 6);
    if (a.ph === 'end') { x.fillStyle = 'rgba(24,20,37,.92)'; x.fillRect(0, 150, A2W, 140); var w = a.sc[0] > a.sc[1] ? 0 : 1; tx(R ? (w ? tr('ПОБЕДА: ') + tr(R.name) : 'ТЫ ПОБЕДИЛ') : (w ? 'ПОБЕДИЛ СИНИЙ' : 'ПОБЕДИЛ КРАСНЫЙ'), 160, 200, col[w], false, 12); tx(a.sc[0] + ' : ' + a.sc[1], 160, 232, '#ffffff', false, 20); tx('НАЖМИ, ЧТОБЫ ПРОДОЛЖИТЬ', 160, 268, '#8b9bb4', false, 7); }
  }
  var A2CSS = '.a2{position:relative;width:100%;height:100%;min-height:0;display:flex;flex-direction:column;background:#181425;color:#fff;font:19px/1.12 "Handjet","Arial Narrow",sans-serif;letter-spacing:.03em;-webkit-user-select:none;user-select:none}' +
    '.a2 *{box-sizing:border-box}.a2-body{flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 8px;display:flex;flex-direction:column;gap:9px}.a2-foot{flex:none;padding:8px 14px calc(12px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:7px;border-top:3px solid #3a4466;background:#262b44}' +
    '.a2-tag{align-self:flex-start;background:#fee761;color:#181425;font:8px "Press Start 2P",monospace;padding:5px 7px}.a2 h1{font:14px/1.35 "Press Start 2P",monospace;margin:0;color:#fee761}.a2 h2{font:9px/1.3 "Press Start 2P",monospace;margin:0 0 6px;color:#c0cbdc}.a2 p{margin:0;color:#c0cbdc}' +
    '.a2-panel{background:#262b44;box-shadow:inset 0 0 0 2px #3a4466;padding:10px 12px}.a2-panel--hot{box-shadow:inset 0 0 0 2px #e43b44}.a2-note{color:#8b9bb4!important;font-size:17px}' +
    '.a2-btn{min-height:54px;border:0;background:#fee761;color:#181425;font:11px/1.3 "Press Start 2P",monospace;box-shadow:inset 0 -5px 0 #feae34;cursor:pointer;padding:6px 8px}.a2-opt{min-height:42px;border:0;background:#181425;color:#fff;box-shadow:inset 0 0 0 2px #5a6988;font:18px "Handjet","Arial Narrow",sans-serif;letter-spacing:.04em;cursor:pointer}' +
    '.a2-row{display:flex;gap:7px}.a2-row>*{flex:1 1 0;min-width:0}' +
    '.a2-riv{display:grid;grid-template-columns:34px 1fr auto;gap:10px;align-items:center;width:100%;text-align:left;border:0;background:#262b44;color:#fff;box-shadow:inset 0 0 0 2px #3a4466;padding:8px 10px;font:inherit;letter-spacing:inherit;min-height:56px}' +
    '.a2-riv i{width:34px;height:34px;display:flex;align-items:center;justify-content:center;font:12px "Press Start 2P",monospace;font-style:normal;color:#fff;box-shadow:inset 0 0 0 3px #181425}.a2-riv b{display:block;font:10px/1.3 "Press Start 2P",monospace;font-weight:400}.a2-riv span{display:block;color:#c0cbdc;font-size:17px;line-height:1.05}' +
    '.a2-riv em{font:7px/1.4 "Press Start 2P",monospace;font-style:normal;padding:4px 5px;background:#181425;color:#8b9bb4;text-align:center;white-space:nowrap}.a2-riv.is-now{box-shadow:inset 0 0 0 3px #fee761}.a2-riv.is-now em{background:#fee761;color:#181425}.a2-riv.is-won em{color:#63c74d}.a2-riv.is-lock{opacity:.55}.a2-riv[data-a2]{cursor:pointer}' +
    '.a2-stat{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.a2-stat b{font:13px "Press Start 2P",monospace;font-weight:400;color:#fee761}' +
    '.a2-champ{background:#fee761;color:#181425;font:10px/1.4 "Press Start 2P",monospace;padding:9px 10px;text-align:center;box-shadow:inset 0 -4px 0 #feae34}' +
    '.a2-final{font:34px "Press Start 2P",monospace;text-align:center;color:#fff;padding:8px 0 2px}.a2-final small{display:block;font:8px "Press Start 2P",monospace;color:#8b9bb4;margin-top:8px}.a2-lead{font-size:21px;color:#fff!important}' +
    '.a2-table{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;background:#181425}.a2-table canvas{display:block;touch-action:none;background:#dfe9f5}' +
    '.a2-exit{flex:none;height:44px;border:0;border-top:3px solid #3a4466;background:#262b44;color:#c0cbdc;font:17px "Handjet","Arial Narrow",sans-serif;letter-spacing:.05em;cursor:pointer;padding-bottom:env(safe-area-inset-bottom,0px)}';
  function air2Run(opts) {
    var mount = opts.mount, St = opts.state || {}, tr = opts.tr || function (t) { return t; }, A = null, raf = 0, cv = null, dead = false, view = '', AC = null, startMode = opts.mode === 'pvp' ? 'pvp' : 'ladder', N = A2RIV.length;
    St.beat = St.beat || 0; St.champ = St.champ || 0; St.streak = St.streak || 0; St.best = St.best || 0; St.n = St.n || 0;
    if (typeof document !== 'undefined' && !document.getElementById('a2css')) { var st = document.createElement('style'); st.id = 'a2css'; st.textContent = A2CSS; document.head.appendChild(st); }
    function save() { if (opts.save) opts.save(); }
    function sndOn() { return typeof opts.sound === 'function' ? !!opts.sound() : opts.sound !== false; }
    function beep(notes, vol) { if (!sndOn()) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); var t = AC.currentTime; notes.forEach(function (n) { var o = AC.createOscillator(), g = AC.createGain(); o.type = n[2] || 'square'; o.frequency.setValueAtTime(n[0], t); if (n[3]) o.frequency.exponentialRampToValueAtTime(n[3], t + n[1]); g.gain.setValueAtTime(vol || 0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + n[1]); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + n[1] + 0.02); t += n[1]; }); } catch (e) {} }
    var X = opts.sfx || {}, SFX = {
      hit: X.hit || function () { beep([[520, 0.07, 'square', 140]], 0.05); }, goal: X.goal || function () { beep([[659, 0.06], [880, 0.06], [1319, 0.22]], 0.07); },
      bonus: X.bonus || function () { beep([[880, 0.05], [1175, 0.05], [1568, 0.12]], 0.06); }, win: X.win || function () { beep([[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.3]], 0.07); }, lose: X.lose || function () { beep([[330, 0.14], [262, 0.14], [196, 0.3]], 0.06); } };
    function buzz(ms) { if (opts.buzz) opts.buzz(ms); else if (sndOn()) try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }
    function ev(k, x) { if (k === 'hit') { SFX.hit(); buzz(8); } else if (k === 'goal') { SFX.goal(); buzz(30); } else if (k === 'bonus') { SFX.bonus(); buzz(15); } }
    function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    function T(t) { return esc(tr(t)); }
    function scr(v, html, foot) { view = v; cancelAnimationFrame(raf); A = null; cv = null; mount.innerHTML = '<div class="a2" data-view="' + v + '"><div class="a2-body">' + html + '</div><div class="a2-foot">' + foot + '</div></div>'; }
    function cur() { return Math.min(St.beat, N - 1); }
    function ladder() {
      var h = '<span class="a2-tag">' + T('ДВОР · ПОДЪЕЗД') + '</span><h1>' + T('АЭРОХОККЕЙ') + '</h1>', i, isCh = St.beat >= N;
      if (St.champ > 0) h += '<div class="a2-champ">' + A2STAR + ' ' + T('ЧЕМПИОН ПОДЪЕЗДА') + (St.champ > 1 ? ' x' + St.champ : '') + '</div>';
      else h += '<p>' + T('Пять соперников, у каждого свой стиль. Победи всех по очереди и стань чемпионом подъезда.') + '</p>';
      h += '<section class="a2-panel a2-stat"><span>' + T('ПОБЕД ПОДРЯД') + ': ' + St.streak + '</span><span>' + T('РЕКОРД') + ' <b>' + St.best + '</b></span></section>';
      for (i = 0; i < N; i++) { var R = A2RIV[i], won = i < St.beat, now = !isCh && i === St.beat, lock = i > St.beat, can = !lock;
        h += '<button type="button" class="a2-riv' + (now ? ' is-now' : won ? ' is-won' : ' is-lock') + '"' + (can ? ' data-a2="play" data-r="' + i + '"' : ' disabled') + '><i style="background:' + R.col + '">' + (i + 1) + '</i><div><b>' + T(R.name) + '</b><span>' + T(R.style) + '</span></div><em>' + T(won ? 'ПОБЕЖДЁН' : now ? 'ТВОЙ ХОД' : 'ЗАКРЫТ') + '</em></button>'; }
      if (isCh) h += '<p class="a2-note">' + T('Ты прошёл всех. Играй с любым или пройди лестницу заново: звезда чемпиона остаётся.') + '</p>';
      scr('ladder', h, (isCh ? '<button class="a2-btn" type="button" data-a2="again">' + T('ПРОЙТИ ЛЕСТНИЦУ ЗАНОВО') + '</button>' : '<button class="a2-btn" type="button" data-a2="play" data-r="' + cur() + '">' + T('ИГРАТЬ') + ': ' + T(A2RIV[cur()].name) + '</button>') +
        '<div class="a2-row">' + (opts.noPvp ? '' : '<button class="a2-opt" type="button" data-a2="pvp">' + T('С ДРУГОМ') + '</button>') + '<button class="a2-opt" type="button" data-a2="rule">' + T('ПРАВИЛА') + '</button><button class="a2-opt" type="button" data-a2="exit">' + T('ВЫЙТИ') + '</button></div>');
    }
    function rule(next) {
      St.tip = 1; save(); var pvp = next && next.m === 'pvp';
      scr('rule', '<span class="a2-tag">' + T('КАК ИГРАТЬ') + '</span><h1>' + T('АЭРОХОККЕЙ В ПОДЪЕЗДЕ') + '</h1>' +
        '<p class="a2-lead">' + T(pvp ? 'Телефон лежит между вами. Красный играет снизу, синий сверху. Води своего вратаря пальцем и отбивай шайбу в чужие ворота. Игра до пяти.' : 'Твоя половина нижняя. Води своего вратаря пальцем и отбивай шайбу в чужие ворота. За соперника водит игра. Игра до пяти.') + '</p>' +
        '<section class="a2-panel a2-panel--hot"><h2>' + T('ГОЛОВА') + '</h2><p>' + T('Пропустил: голова греется, и твой вратарь становится меньше. Подержи палец на месте одну секунду: это выдох, голова остывает, вратарь растёт обратно.') + '</p></section>' +
        '<section class="a2-panel"><h2>' + T('БОНУСЫ') + '</h2><p>' + T('Иногда на средней линии появляется жёлтый квадрат. Задел его шайбой: бонус твой. Две шайбы на столе, бита больше или твои ворота уже. Ненадолго.') + '</p></section>' +
        '<p class="a2-note">' + T('Правила одни для обоих. Никто не подкручивает игру.') + '</p>',
        '<button class="a2-btn" type="button" data-a2="' + (next ? 'go' : 'ladder') + '"' + (next ? ' data-m="' + next.m + '" data-r="' + next.r + '"' : '') + '>' + T(next ? 'ПОНЯТНО, ИГРАТЬ' : 'ПОНЯТНО') + '</button>' + (next ? '<button class="a2-opt" type="button" data-a2="' + (startMode === 'pvp' ? 'exit' : 'ladder') + '">' + T('НАЗАД') + '</button>' : ''));
    }
    function fit() { if (!cv) return; var box = cv.parentNode, w = box.clientWidth, h = box.clientHeight, k = Math.min(w / A2W, h / A2H); if (!(k > 0)) k = 1; cv.style.width = Math.floor(A2W * k) + 'px'; cv.style.height = Math.floor(A2H * k) + 'px'; }
    function table(mode, riv) {
      if (!St.tip) return rule({ m: mode, r: riv });
      cancelAnimationFrame(raf); view = 'table'; A = a2New(mode, mode === 'ai' ? riv : null, { bonus: opts.bonus, ev: ev }); A.last = performance.now();
      if (mode === 'ai') A.say = { x: A2RIV[riv].hi, t: 1.6 };
      mount.innerHTML = '<div class="a2" data-view="table"><div class="a2-table"><canvas width="640" height="880"></canvas></div><button class="a2-exit" type="button" data-a2="' + (startMode === 'pvp' ? 'exit' : 'ladder') + '">' + T('ВЫЙТИ') + '</button></div>';
      cv = mount.querySelector('canvas'); fit(); var c = cv;
      function pos(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * A2W, (e.clientY - r.top) / r.height * A2H]; }
      c.addEventListener('pointerdown', function (e) { e.preventDefault(); var a = A; if (!a) return; try { c.setPointerCapture(e.pointerId); } catch (x) {}
        if (a.ph === 'end') { if (a.t <= 0) done(); return; }
        var q = pos(e), s = q[1] > A2H / 2 ? 0 : 1; if (a.mode === 'ai') s = 0; var m = a.m[s]; if (m.id != null) return; m.id = e.pointerId; m.tx = q[0]; m.ty = q[1]; });
      c.addEventListener('pointermove', function (e) { var a = A; if (!a) return; for (var s = 0; s < 2; s++) if (a.m[s].id === e.pointerId) { var q = pos(e); a.m[s].tx = q[0]; a.m[s].ty = q[1]; } });
      function up(e) { var a = A; if (!a) return; for (var s = 0; s < 2; s++) if (a.m[s].id === e.pointerId) a.m[s].id = null; }
      c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
      raf = requestAnimationFrame(loop);
    }
    function loop(now) {
      var a = A; if (dead || !a || view !== 'table' || !cv || !cv.isConnected) return; var dt = Math.min(0.033, (now - a.last) / 1000); a.last = now;
      if (dt > 0) a2Step(a, dt); a2Paint(a, cv, tr); raf = requestAnimationFrame(loop);
    }
    function done() {
      var a = A; cancelAnimationFrame(raf); if (!a) return ladder(); var w = a.sc[0] > a.sc[1] ? 0 : 1, ai = a.mode === 'ai', R = ai ? A2RIV[a.riv] : null, champ = false, up = false, h, foot; A = null; cv = null;
      St.n++;
      if (ai) { if (w === 0) { St.streak++; if (St.streak > St.best) St.best = St.streak; if (a.riv === St.beat) { St.beat++; up = true; if (St.beat >= N) { St.champ++; champ = true; } } } else St.streak = 0; }
      save(); if (ai) (w === 0 ? SFX.win : SFX.lose)();
      var res = { mode: a.mode, rival: R ? R.id : null, win: ai ? w === 0 : null, sc: a.sc.slice(), sec: Math.round(a.T), champ: champ, streak: St.streak, best: St.best, bonuses: a.got.slice() };
      var head = a.heat[1 - w] > 0.5 ? 'Проигравший доигрывал с горячей головой: вратарь был меньше. Секунда на месте, и он бы вырос.' : 'Оба держали голову холодной. Так и надо.';
      h = '<span class="a2-tag">' + T(ai ? 'АЭРОХОККЕЙ · ЛЕСТНИЦА' : 'АЭРОХОККЕЙ С ДРУГОМ') + '</span>' + (champ ? '<div class="a2-champ">' + A2STAR + ' ' + T('ТЫ ЧЕМПИОН ПОДЪЕЗДА') + ' ' + A2STAR + '</div>' : '') +
        '<div class="a2-final">' + a.sc[0] + ' : ' + a.sc[1] + '<small>' + (ai ? T('ТЫ') + ' · ' + T(R.name) : T('КРАСНЫЙ · СИНИЙ')) + '</small></div>';
      if (ai) h += '<p class="a2-lead">' + T(R.name.charAt(0) + R.name.slice(1).toLowerCase()) + ': «' + T(w ? R.win : R.lose) + '»</p>';
      else h += '<p class="a2-lead">' + T((w ? 'Победил синий.' : 'Победил красный.') + ' Кто проиграл, тот тащит сумку с формой.') + '</p>';
      if (champ) h += '<section class="a2-panel"><p>' + T('Все пятеро позади. Звезда чемпиона теперь на двери подъезда.') + '</p></section>';
      else if (up) h += '<section class="a2-panel"><h2>' + T('СЛЕДУЮЩИЙ') + ': ' + T(A2RIV[St.beat].name) + '</h2><p>' + T(A2RIV[St.beat].style) + '</p></section>';
      if (ai) h += '<section class="a2-panel a2-stat"><span>' + T('ПОБЕД ПОДРЯД') + ': ' + St.streak + '</span><span>' + T('РЕКОРД') + ' <b>' + St.best + '</b></span></section>';
      h += '<p class="a2-note">' + T(head) + '</p>';
      if (!ai) foot = '<button class="a2-btn" type="button" data-a2="go" data-m="pvp" data-r="0">' + T('РЕВАНШ') + '</button>';
      else if (up && !champ) foot = '<button class="a2-btn" type="button" data-a2="go" data-m="ai" data-r="' + St.beat + '">' + T('ДАЛЬШЕ') + ': ' + T(A2RIV[St.beat].name) + '</button>';
      else foot = '<button class="a2-btn" type="button" data-a2="go" data-m="ai" data-r="' + a.riv + '">' + T('РЕВАНШ') + '</button>';
      foot += '<div class="a2-row">' + (startMode === 'pvp' ? '' : '<button class="a2-opt" type="button" data-a2="ladder">' + T('К ЛЕСТНИЦЕ') + '</button>') + '<button class="a2-opt" type="button" data-a2="exit">' + T('ВЫЙТИ') + '</button></div>';
      scr('end', h, foot); if (opts.onDone) opts.onDone(res);
    }
    function stop() { dead = true; cancelAnimationFrame(raf); A = null; mount.removeEventListener('click', click); window.removeEventListener('resize', fit); mount.innerHTML = ''; }
    function click(e) {
      var el = e.target.closest ? e.target.closest('[data-a2]') : null; if (!el || dead) return; var k = el.getAttribute('data-a2'), r = +el.getAttribute('data-r') || 0;
      if (k === 'play') { if (r <= St.beat || St.beat >= N) table('ai', Math.min(r, N - 1)); }
      else if (k === 'pvp') table('pvp', 0);
      else if (k === 'go') table(el.getAttribute('data-m') === 'pvp' ? 'pvp' : 'ai', Math.min(r, N - 1));
      else if (k === 'rule') rule(null);
      else if (k === 'ladder') ladder();
      else if (k === 'again') { St.beat = 0; save(); ladder(); }
      else if (k === 'exit') { stop(); if (opts.onExit) opts.onExit(); }
    }
    mount.addEventListener('click', click); window.addEventListener('resize', fit);
    if (startMode === 'pvp') table('pvp', 0); else ladder();
    return { stop: stop, state: function () { return A; }, view: function () { return view; }, finish: done, open: function (m, r) { table(m, r || 0); } };
  }
  // автопроверка: компьютер играет сам с собой заданное число партий без рисования. Низ: обычный игрок (стиль Штанги), верх: соперник riv
  function air2Sim(n, riv, o) {
    o = o || {}; var out = { n: 0, top: 0, bottom: 0, goals: 0, sec: 0, hung: 0, spawn: 0, took: [0, 0], kinds: { two: 0, big: 0, gate: 0 }, twoMax: 1, bigSeen: 0, narSeen: 0 }, g, i;
    for (g = 0; g < n; g++) {
      var a = a2New('ai', riv || 0, { sim: 1, bonus: o.bonus, cfg0: o.cfg0, ev: function (k) { if (k === 'spawn') out.spawn++; } });
      for (i = 0; i < 60 * 600 && a.ph !== 'end'; i++) { a2Step(a, 1 / 60); if (a.ps.length > out.twoMax) out.twoMax = a.ps.length; if (a2R(a, 0) > 18.5 || a2R(a, 1) > 18.5) out.bigSeen = 1; if (a2Gh(a, 0) < A2GH || a2Gh(a, 1) < A2GH) out.narSeen = 1; }
      out.n++; if (a.ph !== 'end') out.hung++; else if (a.sc[1] > a.sc[0]) out.top++; else out.bottom++; out.goals += a.sc[0] + a.sc[1]; out.sec += a.T; out.took[0] += a.got[0]; out.took[1] += a.got[1];
      out.kinds.two += a.bonN.two; out.kinds.big += a.bonN.big; out.kinds.gate += a.bonN.gate;
    }
    return out;
  }
  var AIR2 = { run: air2Run, sim: air2Sim, rivals: A2RIV, bonuses: A2BON, make: a2New, step: a2Step, take: a2Take, R: a2R, gh: a2Gh };
  if (typeof window !== 'undefined') window.__air2 = AIR2;
  if (typeof module !== 'undefined' && module.exports) module.exports = AIR2;
