  // ===== волна 4: коронный финт, планшет тренера, дуэль буллитов, вызов по коду =====
  var DEKES = [['lac', 'ЛАКРОСС', 7, 'Шайба на крюке, из-за ворот под перекладину.'], ['spin', 'СПИНОРАМА', 12, 'Разворот вокруг себя, вратарь теряет шайбу.'], ['fake', 'ЛОЖНЫЙ ЗАМАХ', 16, 'Замах, пауза. Вратарь уже лёг.']],
    DNAMES = ['МОЛНИЯ', 'ТИХИЙ ЛЁД', 'ДЕВЯТКА', 'СЕВЕРНЫЙ', 'ШЁПОТ', 'ХОЛОДНЫЙ'], PNAMES = ['ВЕЕР', 'КРЮК', 'ЗА ВОРОТА', 'ДАЛЬНЯЯ ШТАНГА', 'ТИХАЯ', 'СЕВЕР'],
    DKB = { x: function () { return S.lefty ? W - 118 + EX : 10 - EX; }, y: 396, w: 108, h: 44 };
  function dekeOpen(d) { return !!S.done[d[2]]; }
  function dekeCur() { var c = null; DEKES.forEach(function (d) { if (dekeOpen(d) && (!c || S.deke === d[0])) c = d; }); return c; }
  function dekeLabel() { var d = dekeCur(); return d ? (S.dekeName || d[1]) : ''; }
  function dekeOn(g) { return !SIM && !!dekeCur() && !g.dekeUsed && !g.so && !g.soPend && !g.fight && !g.play && !g.inner && !g.dedSc && !g.rew && g.pause <= 0 && g.puck.s === 'ready' && inZone() && g.lesson >= 9; }
  function dekeUse(g) { g.dekeUsed = true; g.dekeN = 1; g.gfreeze = 1.5; g.dekeT = 1; say(dekeLabel(), '#2ce8f5', 1.2, 'ВРАТАРЬ ПОЙМАН. БРОСАЙ'); SFX.full(); buzz([15, 30, 15]); S.dekes = (S.dekes || 0) + 1; log(M.id, 'deke', { k: dekeCur()[0] }); }
  function fx4Down(q) {
    var g = G; if (!g || SIM || !dekeOn(g)) return false; var x = DKB.x(); if (q[0] < x || q[0] > x + DKB.w || q[1] < DKB.y || q[1] > DKB.y + DKB.h) return false;
    if (g.heat < 0.2 && g.breath >= 0.95) { dekeUse(g); return true; } g.dekeNo = 1; return false;
  }
  // комбинация с планшета: партнёр едет по нарисованной линии, пока шайба у тебя
  function fx4Post(dt) {
    var g = G; if (!g || SIM) return; if (g.dekeT > 0) g.dekeT -= dt; if (g.dekeNo > 0) g.dekeNo -= dt;
    var pl = g.play; if (!pl || !S.pd || S.pd.length < 2 || pl.pass || g.puck.s !== 'ready' || g.pause > 0 || (!pl.rt && g.py > 440)) return;
    if (!pl.rt) { pl.rt = { d: 0, pts: [[g.mate.x, g.mate.y]].concat(S.pd.map(function (p) { return [Math.max(44, Math.min(276, p[0])), Math.max(170, Math.min(400, p[1]))]; })) }; g.pdN = (g.pdN || 0) + 1; }
    var R0 = pl.rt, left = (R0.d += 150 * dt), P = R0.pts, i, x = P[P.length - 1][0], y = P[P.length - 1][1];
    for (i = 1; i < P.length; i++) { var L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) || 1; if (left <= L) { x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * left / L; y = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * left / L; break; } left -= L; }
    g.mate.x = x; g.mate.y = y;
  }
  function fx4Draw(g) {
    var c = g.cam || 0, pl = g.play, i;
    if (pl && pl.rt && !pl.pass) { var P = pl.rt.pts; cx.save(); cx.setLineDash([4, 4]); cx.lineWidth = 2; cx.strokeStyle = 'rgba(44,232,245,.75)'; cx.beginPath(); cx.moveTo(P[0][0] + 20, P[0][1] + 20 - c); for (i = 1; i < P.length; i++) cx.lineTo(P[i][0] + 20, P[i][1] + 20 - c); cx.stroke(); cx.setLineDash([]);
      cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center'; cx.fillStyle = '#2ce8f5'; cx.fillText(tr(S.pdName || 'КОМБИНАЦИЯ'), 160, 92); cx.restore(); }
    if (g.dekeT > 0) { var k = 1 - g.dekeT, a0 = k * 9; cx.save(); cx.lineWidth = 3; cx.strokeStyle = 'rgba(44,232,245,' + Math.min(1, g.dekeT * 2).toFixed(2) + ')'; cx.beginPath(); cx.arc(g.px, g.py - c, 26 + 10 * k, a0, a0 + 4.2); cx.stroke(); cx.restore(); }
    if (dekeOn(g)) { var x = DKB.x(), ok = g.heat < 0.2 && g.breath >= 0.95, hot = g.heat >= 0.2; cx.save(); cx.font = '8px "Press Start 2P", monospace'; cx.textAlign = 'center';
      R(ok ? 'rgba(18,78,137,.92)' : 'rgba(38,43,68,.8)', x, DKB.y, DKB.w, DKB.h); R(ok ? '#2ce8f5' : g.dekeNo > 0 ? '#e43b44' : '#5a6988', x, DKB.y, DKB.w, 2);
      cx.fillStyle = ok ? '#ffffff' : '#8b9bb4'; cx.fillText(tr('ФИНТ'), x + DKB.w / 2, DKB.y + 10); cx.fillStyle = ok ? '#2ce8f5' : hot ? '#e43b44' : '#8b9bb4'; cx.fillText(tr(ok ? 'ЖМИ' : hot ? 'ГОЛОВА ГОРИТ' : 'НУЖЕН ФОКУС'), x + DKB.w / 2, DKB.y + 26); cx.restore(); }
  }
  function fx4Result(g, r, m) {
    if (SIM) return ''; var h = '';
    if (g.dekeN) h += '<p class="line">Коронный финт «' + esc(dekeLabel()) + '» сработал. Он получается только с холодной головой и полным фокусом.</p>';
    if (g.pdN) h += '<p class="line">Партнёр ' + g.pdN + ' ' + (g.pdN === 1 ? 'раз' : g.pdN < 5 ? 'раза' : 'раз') + ' сыграл по твоему рисунку «' + esc(S.pdName || 'Комбинация') + '».</p>';
    var nd = null; DEKES.forEach(function (d) { if (d[2] === m.id && r.you > r.riv) nd = d; }); if (nd) h += '<section class="panel"><p class="lead">Штанга: «Покажу один трюк. ' + nd[1] + '. ' + nd[3] + ' Только он не выходит, когда голова горит».</p><p class="note">Новый финт ждёт в раздевалке: «Планшет и финты».</p></section>';
    return h;
  }
  function fx4Home() { return '<button class="opt" type="button" data-act="friend"><b>ИГРАТЬ С ДРУГОМ ▶</b></button>' + (S.done[4] ? '<button class="opt" type="button" data-act="lab"><b>ПЛАНШЕТ И ФИНТЫ ▶</b></button>' : ''); }

  // --- экран «Планшет и финты»
  function labScreen() {
    view = 'lab'; var cur = dekeCur(), h = '<span class="tag">КОРОННЫЙ ФИНТ</span>';
    h += DEKES.map(function (d) { var op = dekeOpen(d), on = cur && cur[0] === d[0]; return '<button class="opt" type="button" ' + (op ? 'data-act="dekeset" data-k="' + d[0] + '"' : 'disabled') + '><b>' + (on ? '● ' : '') + d[1] + (op ? '' : ' · ОТКРОЕТСЯ ПОСЛЕ МАТЧА ' + d[2]) + '</b><span>' + d[3] + '</span></button>'; }).join('');
    h += '<p class="note">Финт: один раз за матч, в зоне соперника. Работает только с холодной головой и полным фокусом. Кнопка появляется на льду со стороны пальца, который ведёт игрока.</p>';
    if (cur) h += '<span class="tag">ИМЯ ФИНТА</span><div>' + [cur[1]].concat(DNAMES).map(function (n, i) { var on = (S.dekeName || cur[1]) === n; return '<button class="opt" type="button" style="display:inline-block;width:auto;margin:3px;padding:8px 10px;min-height:0" data-act="dekename" data-n="' + n + '"><b>' + (on ? '● ' : '') + n + '</b></button>'; }).join('') + '</div>';
    h += '<span class="tag">ПЛАНШЕТ ТРЕНЕРА</span><p class="note">' + (S.pd ? 'Твоя комбинация «' + esc(S.pdName || 'Комбинация') + '» в игре: в выходах 2 в 1 и 2 в 0 партнёр едет по твоей линии.' : 'Нарисуй, куда ехать партнёру в выходах 2 в 1 и 2 в 0. На льду он поедет именно так.') + '</p><button class="opt" type="button" data-act="pdraw"><b>' + (S.pd ? 'ПЕРЕРИСОВАТЬ КОМБИНАЦИЮ ▶' : 'НАРИСОВАТЬ КОМБИНАЦИЮ ▶') + '</b></button>' + (S.pd ? '<button class="opt" type="button" data-act="pdel"><b>УБРАТЬ КОМБИНАЦИЮ</b></button>' : '');
    screen('ПЛАНШЕТ', h, '<button class="btn" type="button" data-act="home">В РАЗДЕВАЛКУ</button>');
  }
  var PD = null;
  function pdPaint() {
    var c = document.getElementById('pdcv'); if (!c || !PD) return; var d = c.getContext('2d'), i; d.fillStyle = '#dfe9f5'; d.fillRect(0, 0, 320, 320); d.fillStyle = '#b9c9dd'; for (i = 0; i < 320; i += 16) d.fillRect(i, 0, 1, 320);
    d.fillStyle = '#e43b44'; d.fillRect(0, 8, 320, 2); d.fillRect(128, 8, 64, 3); d.fillRect(128, 8, 3, 20); d.fillRect(189, 8, 3, 20); d.fillStyle = '#3b55b8'; d.fillRect(143, 14, 34, 12);
    d.strokeStyle = '#e43b44'; d.lineWidth = 1; d.beginPath(); d.arc(160, 180, 42, 0, 6.3); d.stroke();
    d.font = '8px "Press Start 2P", monospace'; d.textAlign = 'center'; d.textBaseline = 'top';
    d.fillStyle = '#e43b44'; d.fillRect(150, 262, 20, 20); d.fillStyle = '#181425'; d.fillText('ТЫ', 160, 286);
    d.fillStyle = '#9e2835'; d.fillRect(48, 232, 20, 20); d.fillStyle = '#181425'; d.fillText('ПАРТНЁР', 62, 256);
    var P = PD.pts; if (P.length) { d.strokeStyle = '#124e89'; d.lineWidth = 3; d.setLineDash([6, 4]); d.beginPath(); d.moveTo(58, 242); for (i = 0; i < P.length; i++) d.lineTo(P[i][0], P[i][1]); d.stroke(); d.setLineDash([]); var e = P[P.length - 1]; d.fillStyle = '#124e89'; d.fillRect(e[0] - 5, e[1] - 5, 10, 10); }
    else { d.fillStyle = '#5a6988'; d.fillText('ВЕДИ ПАЛЬЦЕМ ОТ ПАРТНЁРА', 160, 120); d.fillText('ТУДА, ГДЕ ОН ЖДЁТ ПАС', 160, 134); }
  }
  function pdScreen() {
    view = 'pdraw'; PD = { pts: [], down: false, name: S.pdName || PNAMES[0] };
    screen('ПЛАНШЕТ', '<p class="note">Синяя линия: путь партнёра. Ворота соперника сверху.</p><canvas id="pdcv" width="320" height="320" style="width:100%;height:auto;image-rendering:pixelated;touch-action:none;border:2px solid #3a4466"></canvas><span class="tag">НАЗВАНИЕ</span><div id="pdnames"></div>',
      '<button class="btn" type="button" data-act="pdsave">СОХРАНИТЬ</button><button class="opt" type="button" data-act="pdclr"><b>СТЕРЕТЬ</b></button><button class="opt" type="button" data-act="lab"><b>НАЗАД</b></button>');
    var c = document.getElementById('pdcv'); function pos(e) { var r = c.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 320), Math.round((e.clientY - r.top) / r.height * 320)]; }
    c.addEventListener('pointerdown', function (e) { e.preventDefault(); PD.down = true; PD.pts = [pos(e)]; pdPaint(); });
    c.addEventListener('pointermove', function (e) { if (!PD.down) return; var q = pos(e), l = PD.pts[PD.pts.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) >= 12 && PD.pts.length < 40) { PD.pts.push(q); pdPaint(); } });
    c.addEventListener('pointerup', function () { PD.down = false; }); c.addEventListener('pointercancel', function () { PD.down = false; });
    pdNames(); pdPaint();
  }
  function pdNames() { var b = document.getElementById('pdnames'); if (b) b.innerHTML = hx(PNAMES.map(function (n) { return '<button class="opt" type="button" style="display:inline-block;width:auto;margin:3px;padding:8px 10px;min-height:0" data-act="pdname" data-n="' + n + '"><b>' + (PD.name === n ? '● ' : '') + n + '</b></button>'; }).join('')); }
  // планшет 320x320 показывает зону: лёд от y 150 до y 430
  function pdSave() { if (!PD || PD.pts.length < 2) { var b = document.getElementById('pdnames'); if (b) b.insertAdjacentHTML('beforeend', hx('<p class="note">Сначала проведи линию.</p>')); return; } S.pd = PD.pts.map(function (p) { return [p[0] - 20, Math.round(150 + p[1] * 0.875) - 20]; }); S.pdName = PD.name; save(); labScreen(); }

  // --- дуэль буллитов. Свой холст и свой цикл: матч в это время не идёт
  var DU = null, DRAF = 0, DABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', DZX = [112, 136, 160, 184, 208];
  function codeMake(z, goals) { var v = 0, i; for (i = 0; i < 5; i++) v = v * 8 + z[i]; v = v * 8 + goals; var ck = (Math.imul(v + 7919, 2654435761) >>> 0) % 4096, n = v * 4096 + ck, s = ''; for (i = 0; i < 6; i++) { s = DABC[n % 32] + s; n = Math.floor(n / 32); } return s; }
  function codeRead(s) { s = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (s.length !== 6) return null; var n = 0, i; for (i = 0; i < 6; i++) { var k = DABC.indexOf(s[i]); if (k < 0) return null; n = n * 32 + k; } var ck = n % 4096, v = Math.floor(n / 4096); if ((Math.imul(v + 7919, 2654435761) >>> 0) % 4096 !== ck) return null; var goals = v % 8, z = []; v = Math.floor(v / 8); for (i = 0; i < 5; i++) { z.unshift(v % 8); v = Math.floor(v / 8); } if (goals > 5 || z.some(function (q) { return q > 4; })) return null; return { z: z, goals: goals, code: s }; }
  function friendScreen(msg) {
    view = 'friend'; cancelAnimationFrame(DRAF); DU = null;
    screen('С ДРУГОМ', '<span class="tag">БЕЗ СЕТИ, БЕЗ ЧАТА, БЕЗ РЕГИСТРАЦИИ</span><h1 class="h1">ИГРАТЬ С ДРУГОМ</h1>' +
      '<button class="opt" type="button" data-act="duel" data-m="pvp"><b>ДУЭЛЬ БУЛЛИТОВ НА ОДНОМ ТЕЛЕФОНЕ ▶</b><span>Телефон лежит между вами. Один бросает снизу, другой сверху играет за вратаря. По пять бросков.</span></button>' +
      '<button class="opt" type="button" data-act="duel" data-m="make"><b>СОЗДАТЬ ВЫЗОВ ПО КОДУ ▶</b><span>Пять буллитов. Игра выдаст код из шести знаков: скажи его другу.</span></button>' +
      (S.myCode ? '<p class="note">Твой последний код: <b>' + S.myCode + '</b></p>' : '') +
      '<section class="panel"><p class="lead">КОД ДРУГА</p><input id="dcode" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Код друга, шесть знаков" style="width:100%;font:16px monospace;letter-spacing:6px;padding:10px;text-transform:uppercase;background:#181425;color:#fee761;border:2px solid #3a4466;text-align:center"><button class="opt" type="button" data-act="dcodego"><b>ПРИНЯТЬ ВЫЗОВ ▶</b></button>' + (msg ? '<p class="note">' + msg + '</p>' : '') + '</section>',
      '<button class="btn" type="button" data-act="home">В РАЗДЕВАЛКУ</button>');
  }
  function duelStart(mode, ch) {
    view = 'duel'; DU = { mode: mode, ch: ch || null, n: 0, tot: mode === 'pvp' ? 10 : mode === 'play' ? 10 : 5, sc: [0, 0], ph: 'ready', t: 1.3, mk: 160, dir: 1, hold: 0, down: false, gx: 160, gt: 160, gd: 1, puck: null, nz: 0, nzLeft: 2, z: [], msg: '', last: 0 };
    screen('БУЛЛИТЫ', '<canvas id="duel" width="320" height="440" style="width:100%;height:auto;image-rendering:pixelated;touch-action:none;background:#dfe9f5"></canvas>', '<button class="opt" type="button" data-act="friend"><b>ВЫЙТИ</b></button>');
    var c = document.getElementById('duel'); function pos(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 320, (e.clientY - r.top) / r.height * 440]; }
    c.addEventListener('pointerdown', function (e) { e.preventDefault(); var q = pos(e), d = DU; if (!d) return; try { c.setPointerCapture(e.pointerId); } catch (x) {}
      if (d.ph === 'swap' || d.ph === 'end') { if (d.t <= 0) { if (d.ph === 'swap') { d.ph = 'ready'; d.t = 1.3; } else duelDone(); } return; }
      if (duelKeeper(d) === 'human' && q[1] < 220 && !duelShooterHuman(d)) { d.gid = e.pointerId; d.gt = q[0]; return; }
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
  function duelShoot(d, x) { d.ph = 'fly'; d.t = 0.36; d.sx = x; d.z.push(Math.max(0, Math.min(4, Math.round((x - 112) / 24)))); SFX.shot(); }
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
    if (d.ph === 'fly' && d.t <= 0) { var goal = Math.abs(d.gx - d.sx) > 19; d.res = goal; if (goal) { d.sc[duelSide(d)]++; SFX.goal(1); } else SFX.bad(); d.ph = 'res'; d.t = 1.2; buzz(goal ? 30 : 15); }
    if (d.ph === 'res' && d.t <= 0) { d.n++; if (d.n >= d.tot) { d.ph = 'end'; d.t = 0.8; } else if (d.n === 5 && d.tot === 10) { d.ph = 'swap'; d.t = 0.8; if (d.mode === 'play') d.z = []; } else { d.ph = 'ready'; d.t = 1.1; } }
    duelPaint(d); DRAF = requestAnimationFrame(duelLoop);
  }
  function duelPaint(d) {
    var c = document.getElementById('duel'), x = c.getContext('2d'), side = duelSide(d), col = ['#e43b44', '#3b55b8'], pvp = d.mode === 'pvp', i;
    function tx(t, px, py, cl, flip) { x.fillStyle = cl; if (flip) { x.save(); x.translate(px, py); x.rotate(Math.PI); x.fillText(tr(t), 0, -8); x.restore(); } else x.fillText(tr(t), px, py); }
    x.fillStyle = '#dfe9f5'; x.fillRect(0, 0, 320, 440); x.fillStyle = '#e43b44'; x.fillRect(0, 60, 320, 2); x.strokeStyle = '#e43b44'; x.lineWidth = 1; x.beginPath(); x.arc(160, 250, 44, 0, 6.3); x.stroke();
    x.fillStyle = '#9e2835'; x.fillRect(96, 36, 128, 3); x.fillRect(96, 36, 3, 26); x.fillRect(221, 36, 3, 26); x.fillStyle = 'rgba(58,68,102,.18)'; x.fillRect(99, 39, 122, 21);
    x.font = '8px "Press Start 2P", monospace'; x.textAlign = 'center'; x.textBaseline = 'top';
    var kc = pvp ? col[1 - side] : d.mode === 'play' && d.n < 5 ? col[1] : '#3a4466'; x.fillStyle = kc; x.fillRect(Math.round(d.gx) - 17, 46, 34, 20); x.fillStyle = '#f4f4f4'; x.fillRect(Math.round(d.gx) - 6, 40, 12, 8);
    var sc = pvp ? col[side] : duelShooterHuman(d) ? col[d.mode === 'play' ? 1 : 0] : col[0]; x.fillStyle = sc; x.fillRect(150, 344, 20, 24); x.fillStyle = '#f4f4f4'; x.fillRect(154, 336, 12, 9);
    if (d.ph === 'aim' || d.ph === 'ready') { x.fillStyle = '#181425'; x.fillRect(158, 330, 5, 4); }
    if (d.ph === 'aim') { var jx = Math.round(d.mk); x.fillStyle = d.hold >= 1 ? '#63c74d' : '#feae34'; x.fillRect(jx - 2, 22, 5, 10); x.fillRect(jx - 6, 30, 13, 3); x.fillStyle = '#262b44'; x.fillRect(100, 384, 120, 6); x.fillStyle = d.hold >= 1 ? '#63c74d' : '#2ce8f5'; x.fillRect(100, 384, Math.round(120 * d.hold), 6); }
    if (d.ph === 'fly') { var k = 1 - Math.max(0, d.t) / 0.36; x.fillStyle = '#181425'; x.fillRect(Math.round(160 + (d.sx - 160) * k) - 2, Math.round(330 - 276 * k), 5, 5); }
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
  function fx4Act(a, el) {
    if (a === 'friend') { friendScreen(); return true; }
    if (a === 'duel') { duelStart(el.getAttribute('data-m')); return true; }
    if (a === 'dcodego') { var inp = document.getElementById('dcode'), ch = codeRead(inp ? inp.value : ''); if (!ch) friendScreen('Такого кода нет. Проверь шесть знаков: в коде не бывает букв I и O и цифр 0 и 1.'); else duelStart('play', ch); return true; }
    if (a === 'lab') { labScreen(); return true; }
    if (a === 'dekeset') { S.deke = el.getAttribute('data-k'); S.dekeName = null; save(); labScreen(); return true; }
    if (a === 'dekename') { S.dekeName = el.getAttribute('data-n'); save(); labScreen(); return true; }
    if (a === 'pdraw') { pdScreen(); return true; }
    if (a === 'pdel') { S.pd = null; save(); labScreen(); return true; }
    if (a === 'pdclr') { if (PD) { PD.pts = []; pdPaint(); } return true; }
    if (a === 'pdname') { if (PD) { PD.name = el.getAttribute('data-n'); pdNames(); } return true; }
    if (a === 'pdsave') { pdSave(); return true; }
    return false;
  }
