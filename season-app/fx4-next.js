  // ===== волна 4: коронный финт, планшет тренера, дуэль буллитов, вызов по коду =====
  var DEKES = [['lac', 'ЛАКРОСС', 7, 'Объезжаешь ворота, поднимаешь шайбу на крюк и кладёшь её в дальний угол под перекладину из-за спины вратаря.'], ['spin', 'СПИНОРАМА', 12, 'Защитник идёт на тебя, ты разворачиваешься вокруг него и бросаешь в ближний угол.'], ['fake', 'ЛОЖНЫЙ ЗАМАХ', 16, 'Замах в один угол. Вратарь падает туда, а шайба уходит в другой.']],
    DNAMES = ['МОЛНИЯ', 'ТИХИЙ ЛЁД', 'ДЕВЯТКА', 'СЕВЕРНЫЙ', 'ШЁПОТ', 'ХОЛОДНЫЙ'], PNAMES = ['ВЕЕР', 'КРЮК', 'ЗА ВОРОТА', 'ДАЛЬНЯЯ ШТАНГА', 'ТИХАЯ', 'СЕВЕР'],
    DKB = { x: function () { return S.lefty ? CB.x() + CB.w + 6 : CB.x() - 6 - 84; }, y: 396, w: 84, h: 44 }; // кнопка стоит у середины нижнего края, вплотную к «Характеру»: большой палец движения там не лежит
  // кружок джойстика не рисуется поверх кнопки «ФИНТ»: если палец встал рядом, кружок показан сбоку от неё (управление то же)
  function fx4Joy(x, y) { var g = G; if (!g || SIM || !dekeOn(g)) return [x, y]; var x0 = DKB.x() - 27, x1 = DKB.x() + DKB.w + 27, y0 = DKB.y - 27; if (x <= x0 || x >= x1 || y <= y0) return [x, y]; var dl = x - x0, dr = x1 - x, du = y - y0; return du <= dl && du <= dr ? [x, y0] : dl <= dr ? [x0, y] : [x1, y]; }
  function dekeOpen(d) { return !!S.done[d[2]]; }
  function dekeCur() { var c = null; DEKES.forEach(function (d) { if (dekeOpen(d) && (!c || S.deke === d[0])) c = d; }); return c; }
  function dekeLabel() { var d = dekeCur(); return d ? d[1] : ''; } /* V124: заголовок и подписи называют само движение. Старое своё имя (S.dekeName) в сохранении лежит, но нигде не показывается: оно могло совпасть с названием другого финта */
  function dekeOn(g) { return !SIM && !!dekeCur() && !g.dekeUsed && !g.so && !g.soPend && !g.fight && !g.play && !g.inner && !g.dedSc && !g.rew && g.pause <= 0 && g.puck.s === 'ready' && inZone() && g.lesson >= 9; }
  // Коронный финт это зрелищный гол: короткая сцена в замедлении, потом шайба в сетке.
  // Условие честное: один раз за период, голова холодная, фокус полный. Закипел: финта нет.
  // Исход решается в момент нажатия, до вставки: вставка и подпись показывают то, что будет на самом деле (V127).
  // Лакросс (T3): с холодной головой вратарь не успевает за объездом, гол в дальний угол. С тёплой (от 20%) объезд медленнее: вратарь успевает, причина пишется.
  // Спинорама и ложный замах: первый раз за матч вратарь их не ждёт, дальше берёт через раз и чаще. Счёт идёт по каждому финту отдельно (V126)
  function dekeUse(g, warm) {
    var d = dekeCur(), k = d[0], mir = k === 'lac' && g.px + 20 < 160, kn = g.dkK = g.dkK || {}, seenN = kn[k] || 0, sv = false, why = '';
    if (!g.empty) { if (k === 'lac') { sv = !!warm; why = 'ГОЛОВА ТЁПЛАЯ: ОБЪЕЗД ВЫШЕЛ МЕДЛЕННЫМ, ВРАТАРЬ УСПЕЛ К ШТАНГЕ'; } else { sv = seenN > 0 && (window.__dkRnd ? window.__dkRnd() : Math.random()) < (seenN === 1 ? 0.5 : 0.75); why = 'ВРАТАРЬ УЖЕ ВИДЕЛ ЭТОТ ФИНТ В ЭТОМ МАТЧЕ: ОН ЕГО ЖДАЛ'; } }
    kn[k] = seenN + 1; g.dkPre = { sv: sv, why: sv ? why : '' }; var big = !warm && dekeBig(g, k); if (big) g.dkWinSeg = g.seg; g.dkWinT = g.T;
    g.dekeUsed = true; g.dekeN = (g.dekeN || 0) + 1; g.dekeK = k; g.dekeNo = 0;
    if (big) { g.dk = { k: k, t: 0, D: 3.4, snd: 0, mir: mir, sv: sv }; g.tip = null; g.tipQ = []; coach(null); breathSound(false); g.breathing = false; S.dkSeen = S.dkSeen || {}; S.dkSeen[k] = 1; }
    else { var tx = k === 'lac' ? (mir ? NET_L - 44 : NET_R + 4) : k === 'spin' ? Math.max(100, Math.min(180, g.px)) : 140, ty = k === 'lac' ? 84 : k === 'spin' ? Math.max(124, Math.min(170, g.py - 60)) : 130; g.dkI = { k: k, t: 0, D: warm ? 1.7 : 1.15, snd: 0, mir: mir, x0: g.px, y0: g.py, tx: tx, ty: ty, seg: g.seg, dir: g.px < 160 ? 1 : -1 }; g.grace = Math.max(g.grace || 0, 1.4); breathSound(false); g.breathing = false; }
    PL = PR = null; buzz([15, 30, 15]); S.dekes = (S.dekes || 0) + 1; log(M.id, 'deke', { k: k, ice: big ? 0 : 1, warm: warm ? 1 : 0, sv: sv ? 1 : 0 });
  }
  // O8: окно-вставка с картинкой только при первом исполнении каждого финта, на последних секундах периода и когда гол решает матч. В остальных случаях финт идёт прямо на льду, игра не встаёт
  function dekeBig(g, k) { if (g.dkWinSeg === g.seg) return false; /* не чаще одного окна за период */ if (g.night) return false; /* во дворе вставок нет */ if (!(S.dkSeen && S.dkSeen[k])) return true; if (g.segLen - g.t <= 6) return true; var df = g.you - g.riv; return g.seg >= 2 && (df === 0 || df === -1); }
  // конец финта (и в окне, и на льду): настоящая шайба влетает под перекладину, дальше гол считает сама игра
  function dekeShot(g, k, mir) {
    var tx = k === 'lac' ? (mir ? NET_R - 8 : NET_L + 8) : NET_L + 8; g.trail = []; g.dkGoal = { n: g.goals, t: 1.5 }; var pre = g.dkPre || {}, dkS = !g.empty && !!pre.sv; g.dkWhy = dkS ? pre.why : ''; g.dkPre = null; if (!g.empty) g.gx = dkS ? Math.max(NET_L, Math.min(NET_R - GW, tx - GW / 2)) : k === 'lac' && mir ? NET_L + 4 : NET_R - GW - 4;
    g.puck = { s: 'fly', x: tx, y: GOAL_Y + 10, vx: 0, vy: -FLY, dkS: dkS, sure: !dkS, open: !dkS, one: false, pierce: 0, skip: 0, slap: false, from: 200, top: true, breath: true, wide: false, first: false, press: false, assist: false, deke: true };
  }
  // финт на льду: герой сам проезжает короткую фигуру к воротам (чуть больше секунды), пальцы в это время не ведут. Сорвался розыгрыш (сирена, свисток): финт пропал
  function dekeIce(g, dt) {
    var q = g.dkI; if (g.puck.s !== 'ready' || g.seg !== q.seg || g.pause > 0 || g.fight || g.so) { g.dkI = null; return; }
    q.t += dt; PL = PR = null; var u = Math.min(1, q.t / q.D), e = u * u * (3 - 2 * u);
    g.px = q.x0 + (q.tx - q.x0) * e + (q.k === 'spin' ? Math.sin(u * Math.PI) * 24 * q.dir : q.k === 'fake' ? Math.sin(u * Math.PI * 2) * 10 * q.dir : 0); g.py = q.y0 + (q.ty - q.y0) * e; g.vx = 0; g.vy = 0; g.grace = Math.max(g.grace || 0, 0.3); if (g.clock < 2) g.clock = 2;
    if (!q.snd && q.t > 0.2) { q.snd = 1; (SX[q.k] || SX.lac)(); }
    if (q.t >= q.D) { g.dkI = null; dekeShot(g, q.k, q.mir); }
  }
  // рисунок героя во время финта на льду (вместо обычной фигурки): лакросс несёт шайбу на крюке, спинорама крутится, ложный замах машет в одну сторону и бросает в другую
  function dkIceDraw(g, jy) {
    var q = g.dkI, u = Math.min(1, q.t / q.D), z = 1.9, fy = g.py + 27 - jy, o = { z: z, legs: figStride(q.t, 12), arms: 'stick', smile: 1 }, i;
    if (q.k === 'spin') { o.legs = 'glide'; o.flip = Math.floor(u * 6) % 2 === 1; o.rot = Math.sin(u * Math.PI * 2) * 0.3; cx.strokeStyle = 'rgba(44,232,245,.8)'; cx.lineWidth = 3; for (i = 0; i < 2; i++) { cx.beginPath(); cx.arc(g.px, fy - 26, 26 + i * 8, u * 12.6 + i * 3.1, u * 12.6 + i * 3.1 + 2.2); cx.stroke(); } }
    else if (q.k === 'fake') { if (u < 0.55) { o.arms = 'pump'; o.pump = 1; o.rot = -0.16 * q.dir; o.flip = q.dir < 0; } else { o.arms = 'shoot'; o.rot = 0.18 * q.dir; o.flip = q.dir > 0; } }
    else { o.arms = 'lift'; o.lift = Math.sin(u * Math.PI); o.rot = (q.tx < q.x0 ? -0.14 : 0.14); o.flip = q.tx < q.x0; }
    for (i = 1; i <= 3; i++) { var ub = Math.max(0, u - i * 0.07), eb = ub * ub * (3 - 2 * ub); cx.fillStyle = 'rgba(44,232,245,' + (0.22 - i * 0.05).toFixed(2) + ')'; cx.fillRect(Math.round(q.x0 + (q.tx - q.x0) * eb - 9), Math.round(q.y0 + (q.ty - q.y0) * eb - 12), 18, 34); }
    if (typeof iceSpray === 'function') iceSpray(cx, g.px - q.dir * 14, fy - 4, -q.dir, q.t * 2.2, 8, 3);
    cx.fillStyle = 'rgba(58,68,102,.28)'; cx.fillRect(Math.round(g.px - 20), Math.round(fy - 2), 40, 5); poseFig(cx, g.px, fy - 15 * z, o);
  }
  function fx4Hold(dt) {
    var g = G; if (g && !SIM && g.cn) { if (g.msgT > 0) { g.uiMsg = [g.msg, g.msgC, g.msgT, g.sub, g.subK]; g.msgT = 0; } g.cn.t += dt; if (g.cn.t >= g.cn.D) { g.cn = null; g.celA = Math.min(g.celA || 0, 0.25); if (g.uiMsg) { g.msg = g.uiMsg[0]; g.msgC = g.uiMsg[1]; g.msgT = g.uiMsg[2]; g.sub = g.uiMsg[3]; g.subK = g.uiMsg[4]; g.uiMsg = null; } } return true; }
    if (g && !SIM && g.dkI) { dekeIce(g, dt); return false; }
    if (!g || SIM || !g.dk) return false; var d = g.dk; d.t += dt;
    if (d.fail) { // горячая голова: финт срывается на глазах. Шайба остаётся у игрока, попытка не сгорает
      if (!d.snd && d.t > 1) { d.snd = 1; SFX.bad(); buzz(40); }
      if (d.t >= d.D) { g.dk = null; g.dekeNo = 2.2; g.barkCd = 0; bark('ШТАНГА', ['На горячую не выйдет!', 'Остынь, потом фокусы!', 'Я так два раза упал!']); }
      return true; }
    if (!d.snd && d.t > 0.25) { d.snd = 1; (SX[d.k] || SX.lac)(); }
    if (d.t >= d.D * 0.84) { // сцена кончилась: настоящая шайба влетает под перекладину, дальше гол считает сама игра
      g.dk = null; dekeShot(g, d.k, d.mir);
    }
    return true;
  }
  // T3: лакросс с тёплой головой (от 20% до половины шкалы) и полным фокусом выполняется, но медленно: вратарь успевает. Выше половины финт срывается, как раньше
  function dekeWarm(g) { var d = dekeCur(); return !!d && d[0] === 'lac' && g.heat >= 0.2 && g.heat < 0.5 && g.breath >= 0.95; }
  function fx4Down(q) {
    var g = G; if (!g || SIM) return false; if (g.cn) { if (g.cn.t > 0.5) g.cn.t = g.cn.D; return true; } if (g.dk || g.dkI) return true; if (!dekeOn(g)) return false; var x = DKB.x(); if (q[0] < x || q[0] > x + DKB.w || q[1] < DKB.y || q[1] > DKB.y + DKB.h) return false;
    if (g.heat < 0.2 && g.breath >= 0.95) { dekeUse(g); return true; }
    if (dekeWarm(g)) { dekeUse(g, true); return true; }
    if (g.heat >= 0.2 && !(g.dekeCd > 0)) { g.dekeCd = 8; g.dekeFail = (g.dekeFail || 0) + 1; log(M.id, 'dekefail', { h: +g.heat.toFixed(2) });
      if (!(S.dkSeen && S.dkSeen.fail)) { S.dkSeen = S.dkSeen || {}; S.dkSeen.fail = 1; g.dk = { k: dekeCur()[0], t: 0, D: 2.1, snd: 0, fail: 1, h: Math.round(g.heat * 100) }; PL = PR = null; coach(null); breathSound(false); g.breathing = false; }
      else { g.dekeNo = 2.2; g.shake = Math.max(g.shake || 0, 0.25); SFX.bad(); buzz(40); g.barkCd = 0; bark('ШТАНГА', ['На горячую не выйдет!', 'Остынь, потом фокусы!', 'Я так два раза упал!']); } /* O8: срыв в окне показан один раз, дальше причина пишется на льду */
      return true; }
    if (!(g.dekeNo > 0)) g.dekeNo = 1.6; return false;
  }
  // рисует сцену финта в своей системе координат 320 на 340: годится и для льда, и для тренировки со Штангой
  var DKTR = [], DKMIR = false, DKSV = false, DKHEAT = 0; /* DKSV: вратарь этот финт возьмёт, вставка кончается его сейвом */
  function dkPaint(c, k, t, D, name, practice, fail) {
    DKSV = !practice && !!(G && G.dk && G.dk.sv); DKHEAT = (!practice && G && G.dk && G.dk.h) || 0;
    var mir = DKMIR && k === 'lac', u = fail ? Math.min(t, 1) / 3.4 : Math.max(0, Math.min(1, t / D)), me = spr.me, i, sl = fail ? Math.max(0, t - 1) : 0;
    function B(cl, x, y, w, h) { c.fillStyle = cl; c.fillRect(Math.round(x), Math.round(y), w, h); }
    function L(a, b, v) { return a + (b - a) * Math.max(0, Math.min(1, v)); }
    function seg(a, b) { return (u - a) / (b - a); }
    function man(x, y, ph, o) { if (typeof poseFig === 'function') { var mq = {}, mk2; for (mk2 in (o || {})) mq[mk2] = o[mk2]; if (!mq.legs) mq.legs = ['a', 'glide', 'b', 'glide'][Math.floor(ph) % 4]; c.fillStyle = 'rgba(58,68,102,.28)'; c.fillRect(Math.round(x - 17), Math.round(y + 26), 34, 4); return poseFig(c, x, y, mq); } if (!me) return B('#e43b44', x - 8, y - 14, 16, 28); var f = me.fr ? me.fr[[1, 0, 2, 0][Math.floor(ph) % 4]] : me; c.drawImage(f, Math.round(x - 25), Math.round(y - 27), 51, 54); }
    function puck(x, y, hi) { x += sl * 70; y += sl * 46; if (t < 0.06) DKTR.length = 0; if (hi) { DKTR.push([x, y]); if (DKTR.length > 9) DKTR.shift(); for (var j = 0; j < DKTR.length - 1; j++) { c.fillStyle = 'rgba(44,232,245,' + (0.12 + j * 0.07).toFixed(2) + ')'; c.fillRect(Math.round(DKTR[j][0] - 3), Math.round(DKTR[j][1] - 2), 6, 4); } } B('#181425', x - 5, y - 3, 10, 6); B('#3a4466', x - 4, y - 2, 8, 3); if (hi) { B('#2ce8f5', x - 7, y - 6, 2, 2); B('#2ce8f5', x + 6, y - 7, 2, 2); B('#ffffff', x, y - 8, 2, 2); } }
    function keeper(x, y, down, lost) { var q = x - 22, d = y - 96, O = '#181425', gc = practice ? '#b86f50' : '#3b55b8'; c.save(); if (down) { c.translate(0, y); c.scale(1.15, 0.55); c.translate(-x * 0.13, -y); }
      B(O, q - 4, 80 + d, 4, 22); B('#b86f50', q - 3, 81 + d, 2, 20); B(O, q - 4, 98 + d, 20, 5); B('#b86f50', q - 3, 99 + d, 18, 3);
      B(O, q - 1, 66 + d, 46, 30); B(gc, q, 67 + d, 44, 14); B('#ffffff', q, 81 + d, 44, 14); B('#feae34', q, 79 + d, 44, 2); B(O, q + 21, 81 + d, 2, 14); B('#c0cbdc', q + 2, 92 + d, 17, 2); B('#c0cbdc', q + 25, 92 + d, 17, 2);
      B(O, q - 8, 70 + d, 10, 15); B('#feae34', q - 7, 71 + d, 8, 13); B(O, q + 42, 68 + d, 11, 12); B('#c0cbdc', q + 43, 69 + d, 9, 10);
      B(O, q + 13, 53 + d, 18, 16); B('#f4f4f4', q + 14, 54 + d, 16, 14); B(gc, q + 14, 54 + d, 16, 3); B(O, q + 16, 59 + d, 12, 7); B('#8b9bb4', q + 17, 60 + d, 10, 5); B(O, q + 17, 62 + d, 10, 1); B(O, q + 20, 60 + d, 1, 5); B(O, q + 23, 60 + d, 1, 5); c.restore();
      if (lost) { c.save(); if (mir) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); } c.fillStyle = '#181425'; c.fillText('?', x + 1, y - (down ? 40 : 62) + 1); c.fillStyle = '#fee761'; c.fillText('?', x, y - (down ? 40 : 62)); c.restore(); } }
    c.imageSmoothingEnabled = false; c.textAlign = 'center'; c.textBaseline = 'top'; c.font = '8px "Press Start 2P", monospace';
    // лёд крупным планом
    var cfx, cfy, cz, e1 = function (v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
    if (k === 'lac') { cfx = L(200, 182, e1(u / 0.34)) + L(0, -30, e1((u - 0.34) / 0.28)); cfy = L(170, 76, e1(u / 0.4)); cz = L(1.25, 1.9, e1(u / 0.4)); }
    else if (k === 'spin') { cfx = 160; cfy = L(226, 112, e1((u - 0.56) / 0.2)); cz = 1.7; }
    else { cfx = 164; cfy = L(196, 150, e1(u / 0.3)); cz = 1.5; }
    B('#0e0c18', 0, 0, 320, 340); c.save(); c.beginPath(); c.rect(8, 34, 304, 272); c.clip(); c.translate(160, 170); c.scale(mir ? -cz : cz, cz); c.translate(-Math.round(cfx), -Math.round(cfy));
    B('#dfe9f5', -200, 34, 720, 420); B('#c0cbdc', -200, 22, 720, 14); B('#3a4466', -200, -60, 720, 82); for (i = 0; i < 40; i++) B(['#e43b44', '#feae34', '#f4f4f4', '#2ce8f5'][i % 4], -196 + i * 18 + (i % 3) * 3, 2 + (i % 2) * 8 - (u > 0.86 ? (i % 3) * 2 : 0), 6, 7); B('#e43b44', -200, 96, 720, 2);
    c.strokeStyle = '#8fb8d8'; c.lineWidth = 2; c.beginPath(); c.arc(160, 96, 34, 0, Math.PI); c.stroke();
    var bul = u > 0.86 ? 3 : 0; B('#ffffff', 130, 66 - bul, 60, 30 + bul); for (i = 0; i < 6; i++) B('#c0cbdc', 132 + i * 10, 66 - bul, 1, 30 + bul); for (i = 0; i < 3; i++) B('#c0cbdc', 130, 72 + i * 8, 60, 1);
    B('#e43b44', 128, 64 - bul, 64, 3); B('#e43b44', 128, 64 - bul, 3, 32 + bul); B('#e43b44', 189, 64 - bul, 3, 32 + bul);
    var cap = '', px, py, kx = 160, kd = false, kl = false, qx, qy, hi = false, ph = t * 9, mo = {}, spr2 = null, cel2 = u > 0.86 ? Math.abs(Math.sin((u - 0.86) * 40)) * 5 : 0;
    if (k === 'lac') {
      // объезд ворот, шайба на крюке, под перекладину из-за ворот
      if (u < 0.34) { px = L(244, 232, seg(0, 0.34)); py = L(250, 92, seg(0, 0.34)); kx = L(160, 178, seg(0.1, 0.34)); qx = px - 15; qy = py + 13; cap = 'УХОДИШЬ ЗА ВОРОТА'; mo = { flip: 1, arms: 'stick', rot: -0.1 }; }
      else if (u < 0.62) { var a = seg(0.34, 0.62); px = L(232, 124, a); py = L(92, 48, a * 2.4); kx = 178; var lf2 = Math.max(0, Math.min(1, seg(0.4, 0.6))); qx = px - (9 + 4 * lf2) * 1.5; qy = py + (9 - 19 * lf2) * 1.5 - 1; hi = u > 0.44; cap = 'ЗА ВОРОТАМИ: ШАЙБА НА КРЮКЕ'; ph = t * 6; mo = { flip: 1, arms: 'lift', lift: lf2 }; if (u < 0.42) spr2 = [px + 14, py + 24, 1, seg(0.34, 0.42)]; }
      else if (u < 0.84) { px = 124; py = 48; kx = 178; kl = true; qx = L(104, 138, seg(0.62, 0.84)); qy = L(32, 70, seg(0.62, 0.84)); hi = true; cap = 'В ДАЛЬНИЙ УГОЛ, ПОД ПЕРЕКЛАДИНУ'; ph = 1; mo = { arms: 'lift', lift: L(1, 0.25, seg(0.62, 0.72)), rot: L(0, 0.16, seg(0.62, 0.72)), legs: 'glide' }; }
      else { px = 124; py = 48 - cel2; kx = 178; kl = true; qx = 138; qy = 72; ph = 1; mo = { arms: 'up', smile: 1, legs: cel2 > 2 ? 'tuck' : 'stand' }; }
      if (DKSV && u >= 0.62) { kl = false; kx = L(178, 146, seg(0.62, 0.8)); if (u < 0.84) cap = 'ВРАТАРЬ УСПЕЛ К ШТАНГЕ'; }
      if (u >= 0.34) man(px, py, ph, mo); keeper(kx, 112, false, kl); if (u < 0.34) man(px, py, ph, mo); puck(qx, qy, hi);
    } else if (k === 'spin') {
      // разворот вокруг защитника и бросок в ближний угол
      var dx = 160, dy = 206;
      if (u < 0.28) { px = 160; py = L(300, 246, seg(0, 0.28)); qx = px + 15; qy = py + 13; cap = 'ЗАЩИТНИК ИДЁТ НА ТЕБЯ'; mo = { arms: 'stick', rot: 0.06 }; }
      else if (u < 0.62) { var b = L(Math.PI / 2, Math.PI * 1.5, seg(0.28, 0.62)); px = dx + Math.cos(b) * 40; py = dy + Math.sin(b) * 40; qx = px + Math.cos(b + 1.4) * 14; qy = py + 10 + Math.sin(b + 1.4) * 6; cap = 'РАЗВОРОТ'; ph = t * 14; mo = { arms: 'stick', flip: Math.sin(b * 2.5) > 0 ? 1 : 0, rot: Math.cos(b) * 0.22, legs: 'glide' }; spr2 = [px, py + 24, Math.cos(b) > 0 ? 1 : -1, seg(0.28, 0.62) * 2];
        c.strokeStyle = 'rgba(44,232,245,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(dx, dy, 40, Math.PI / 2, b); c.stroke(); }
      else if (u < 0.84) { px = 160; py = L(166, 150, seg(0.62, 0.84)); kx = L(160, 168, seg(0.62, 0.84)); qx = L(170, 138, seg(0.66, 0.84)); qy = L(160, 74, seg(0.66, 0.84)); hi = u > 0.66; cap = 'БРОСОК'; ph = 1; mo = { flip: 1, arms: u > 0.66 ? 'shoot' : 'stick', rot: u > 0.66 ? -0.14 : 0.06, legs: 'glide' }; }
      else { px = 160; py = 150 - cel2; kx = 168; kl = true; qx = 138; qy = 74; ph = 1; mo = { flip: 1, arms: 'up', smile: 1, legs: cel2 > 2 ? 'tuck' : 'stand' }; }
      if (DKSV && u >= 0.62) { kl = false; kx = L(160, 144, seg(0.62, 0.8)); if (u < 0.84) cap = 'БРОСОК. ВРАТАРЬ ЕГО ЖДАЛ'; }
      keeper(kx, 112, false, kl);
      var df = spr.def, dyy = L(190, 214, seg(0, 0.3)); if (typeof poseFig === 'function') { c.fillStyle = 'rgba(58,68,102,.28)'; c.fillRect(dx - 17, Math.round(dyy + 26), 34, 4); poseFig(c, dx + (u > 0.4 ? L(0, 14, seg(0.4, 0.6)) : 0), dyy, { jersey: '#3b55b8', dark: '#1b2a6b', trim: '#feae34', flip: 1, legs: u < 0.3 ? ['a', 'glide', 'b', 'glide'][Math.floor(t * 8) % 4] : 'a', arms: u > 0.36 ? 'shoot' : 'stick', rot: u > 0.4 ? L(0, -0.3, seg(0.4, 0.6)) : 0 }); if (u > 0.5) { c.fillStyle = '#181425'; c.fillText('?', dx + 15, dyy - 49); c.fillStyle = '#fee761'; c.fillText('?', dx + 14, dyy - 50); } } else if (df) { var f2 = df.fr ? df.fr[0] : df; c.drawImage(f2, dx - 25, Math.round(dyy - 27), 51, 54); } else B('#3a4466', dx - 8, dyy - 14, 16, 28);
      man(px, py, ph, mo); puck(qx, qy, hi);
    } else {
      // замах в один угол, вратарь падает, шайба в другой
      if (u < 0.22) { px = 160; py = L(270, 220, seg(0, 0.22)); qx = px + 15; qy = py + 13; cap = 'ВЫХОД ОДИН НА ОДИН'; mo = { arms: 'stick', rot: 0.06 }; }
      else if (u < 0.52) { px = 160; py = 220; qx = L(174, 196, seg(0.22, 0.4)); qy = 216; kx = L(160, 184, seg(0.3, 0.5)); kd = u > 0.44; cap = 'ЗАМАХ ВПРАВО'; ph = 1; mo = { arms: 'shoot', rot: L(0, 0.2, seg(0.22, 0.36)), legs: 'glide' }; if (u < 0.32) spr2 = [px - 12, py + 24, -1, seg(0.22, 0.32)];
        c.strokeStyle = 'rgba(44,232,245,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(176, 214); c.lineTo(L(176, 214, seg(0.22, 0.4)), 196); c.stroke(); }
      else if (u < 0.84) { px = L(160, 150, seg(0.52, 0.66)); py = 216; kx = 184; kd = true; kl = u > 0.6; qx = L(196, 138, seg(0.52, 0.84)); qy = L(216, 76, seg(0.62, 0.84)); hi = u > 0.62; cap = 'ВРАТАРЬ УПАЛ. В ДРУГОЙ УГОЛ'; ph = 1; mo = { flip: 1, arms: u > 0.62 ? 'shoot' : 'stick', rot: L(0.2, -0.14, seg(0.52, 0.64)), legs: 'glide' }; }
      else { px = 150; py = 216 - cel2; kx = 184; kd = true; kl = true; qx = 138; qy = 76; ph = 1; mo = { flip: 1, arms: 'up', smile: 1, legs: cel2 > 2 ? 'tuck' : 'stand' }; }
      if (DKSV) { kd = false; kl = false; if (u >= 0.52) { kx = L(184, 146, seg(0.52, 0.8)); if (u < 0.84) cap = 'ВРАТАРЬ НЕ ПОВЕРИЛ ЗАМАХУ'; } }
      keeper(kx, 112, kd, kl); man(px, py, ph, mo); puck(qx, qy, hi);
    }
    if (spr2 && typeof iceSpray === 'function') iceSpray(c, spr2[0], spr2[1], spr2[2], spr2[3], 10, 5);
    c.restore();
    // рамка кино и подписи
    B('#0e0c18', 0, 0, 320, 34); B('#0e0c18', 0, 306, 320, 34); c.fillStyle = '#2ce8f5'; c.font = '10px "Press Start 2P", monospace'; if (fail && sl > 0) c.fillStyle = '#e43b44'; c.fillText(tr('«' + name + '»'), 160, 12);
    c.font = '8px "Press Start 2P", monospace'; c.fillStyle = sl > 0 ? '#e43b44' : u > 0.86 ? '#fee761' : '#c0cbdc'; c.fillText(tr(sl > 0 ? 'СОРВАЛСЯ: ГОЛОВА ' + (DKHEAT || 20) + '%, НУЖНО НИЖЕ 20%' : u > 0.86 ? 'ГОЛ!' : cap), 160, 318, 308);
    if (!fail && u > 0.86) { c.font = '24px "Press Start 2P", monospace'; c.fillStyle = '#181425'; var gy2 = k === 'lac' ? 240 : k === 'spin' ? 268 : 140; c.fillText(tr('ГОЛ!'), 162, gy2 + 2); c.fillStyle = '#fee761'; c.fillText(tr('ГОЛ!'), 160, gy2); c.font = '8px "Press Start 2P", monospace'; }
    if (!fail && u < 0.84 && !practice) { c.fillStyle = '#5a6988'; c.textAlign = 'left'; c.fillText(tr('ЗАМЕДЛЕНИЕ'), 12, 294); c.textAlign = 'center'; }
    if (sl > 0 && sl < 0.25) { c.fillStyle = 'rgba(228,59,68,.35)'; c.fillRect(0, 34, 320, 272); }
    if (u > 0.84 && u < 0.92) { c.fillStyle = 'rgba(255,255,255,' + (0.8 * (1 - (u - 0.84) / 0.08)).toFixed(2) + ')'; c.fillRect(0, 34, 320, 272); }
  }
  // комбинация с планшета: партнёр едет по нарисованной линии, пока шайба у тебя
  // V131: окно празднования (вставка с ареной, игра стоит) выходит редко: первое исполнение этого празднования вообще, гол на последних шести секундах периода,
  // гол, который выводит вперёд в третьем периоде. И не чаще одного раза за период. Во дворе и до выбора празднования окна нет. В остальных случаях герой празднует прямо на льду, игра идёт
  function celWin(g) {
    var c = g.cele; if (!c || c.w5) { if (g.cn && !g.cn.ok) g.cn = null; return; } c.w5 = 1; var k = g.celK || 'knee', first = !(S.celSeen && S.celSeen[k]);
    var want = !g.night && !g.so && !!(S.cele || S.celeAsk) && g.cnSeg !== g.seg && typeof celPaint === 'function' && g.riv - g.you < 2 && !(g.dkWinT != null && g.T - g.dkWinT < 8) /* V132: за один гол одно окно: после вставки финта окна празднования нет */ && (first || g.segLen - g.t <= 6 || (g.seg === 2 && g.you - g.riv === 1));
    if (!want) { g.cn = null; return; }
    g.cn = { k: k, t: 0, D: 2.8, ok: 1 }; g.cnSeg = g.seg; if (first) { S.celSeen = S.celSeen || {}; S.celSeen[k] = 1; save(); }
  }
  function fx4Post(dt) {
    var g = G; if (!g || SIM) return; if (g.dekeNo > 0) g.dekeNo -= dt; if (g.dekeCd > 0) g.dekeCd -= dt;
    if (g.dekeSeg !== g.seg) { g.dekeSeg = g.seg; if (g.seg <= 2) g.dekeUsed = false; } // финт возвращается в начале каждого периода
    if (g.night) { g.bark = null; g.barkCd = 9; g.cn = null; if (g.dekeUsed && g.puck.s === 'ready') { g.dkYard = (g.dkYard || 0) + dt; if (g.dkYard > 10) { g.dkYard = 0; g.dekeUsed = false; } } } /* T6: во дворе никто не говорит под руку и окна празднования нет; период там один, поэтому финт возвращается через десять секунд */
    if (g.dkWhy && g.msgT > 0 && g.sub && String(g.sub).indexOf('ВРАТАРЬ УЖЕ ВИДЕЛ') === 0) { g.sub = hands(g.dkWhy); g.dkWhy = ''; } /* V126: причина сейва после финта говорит то, что было: тёплая голова у лакросса или финт, который вратарь в этом матче уже видел */
    celWin(g);
    if (g.dkGoal) { g.dkGoal.t -= dt; if (g.goals > g.dkGoal.n) { g.dkGoal = null; g.dekeGoal = 1; g.dekeG = (g.dekeG || 0) + 1; say('«' + dekeLabel() + '»!', '#2ce8f5', 2.2, 'КОРОННЫЙ ФИНТ. ХОЛОДНАЯ ГОЛОВА'); g.barkCd = 0; bark('ШТАНГА', ['Моя школа!', 'Видали?! Это я его научил!', 'Запишите на видео!']); } else if (g.dkGoal.t <= 0) g.dkGoal = null; }
    var pl = g.play; if (!pl || !S.pd || S.pd.length < 2 || pl.pass || g.puck.s !== 'ready' || g.pause > 0 || (!pl.rt && g.py > 440)) return;
    if (!pl.rt) { pl.rt = { d: 0, pts: [[g.mate.x, g.mate.y]].concat(S.pd.map(function (p) { return [Math.max(44, Math.min(276, p[0])), Math.max(170, Math.min(400, p[1]))]; })) }; g.pdN = (g.pdN || 0) + 1; }
    var R0 = pl.rt, left = (R0.d += 150 * dt), P = R0.pts, i, x = P[P.length - 1][0], y = P[P.length - 1][1];
    for (i = 1; i < P.length; i++) { var L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) || 1; if (left <= L) { x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * left / L; y = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * left / L; break; } left -= L; }
    g.mate.x = x; g.mate.y = y;
  }
  function fx4Draw(g) {
    var c = g.cam || 0, pl = g.play, i; if (typeof chrStrip === 'function') chrStrip(g);
    if (pl && pl.rt && !pl.pass) { var P = pl.rt.pts; cx.save(); cx.setLineDash([4, 4]); cx.lineWidth = 2; cx.strokeStyle = 'rgba(44,232,245,.75)'; cx.beginPath(); cx.moveTo(P[0][0] + 20, P[0][1] + 20 - c); for (i = 1; i < P.length; i++) cx.lineTo(P[i][0] + 20, P[i][1] + 20 - c); cx.stroke(); cx.setLineDash([]);
      cx.restore(); u3Hint('combo', tr(S.pdName || 'КОМБИНАЦИЯ'), '#262b44', '#2ce8f5'); }
    if (g.cn) { cx.save(); cx.globalAlpha = 1; cx.fillStyle = 'rgba(14,12,24,.96)'; cx.fillRect(-EX, 0, W + 2 * EX, H); cx.translate(0, 64); celPaint(cx, g.cn.k, g.cn.t, g.cn.D, CELN[g.cn.k] || ''); cx.restore(); return; }
    if (g.dk) { cx.save(); cx.globalAlpha = 1; cx.fillStyle = 'rgba(14,12,24,.96)'; cx.fillRect(-EX, 0, W + 2 * EX, H); cx.translate(0, 64); DKMIR = !!g.dk.mir; dkPaint(cx, g.dk.k, g.dk.t, g.dk.D, dekeLabel(), false, g.dk.fail); DKMIR = false; cx.restore(); return; }
    if (dekeOn(g)) { var x = DKB.x(), ok = g.heat < 0.2 && g.breath >= 0.95, hot = g.heat >= 0.2; cx.save(); cx.font = '10px "Press Start 2P", monospace'; cx.textAlign = 'center'; R(OUT, x - 3, DKB.y - 3, DKB.w + 6, DKB.h + 6);
      R(ok ? '#124e89' : '#262b44', x, DKB.y, DKB.w, DKB.h); R(ok ? '#2ce8f5' : g.dekeNo > 0 ? '#e43b44' : '#5a6988', x, DKB.y, DKB.w, 2); if (ok && Math.floor(g.T * 4) % 2) { R('#ffffff', x - 2, DKB.y - 2, DKB.w + 4, 2); R('#ffffff', x - 2, DKB.y + DKB.h, DKB.w + 4, 2); R('#ffffff', x - 2, DKB.y, 2, DKB.h); R('#ffffff', x + DKB.w, DKB.y, 2, DKB.h); }
      cx.fillStyle = ok ? '#ffffff' : '#c0cbdc'; cx.fillText(tr('ФИНТ'), x + DKB.w / 2, DKB.y + 8); cx.font = '8px "Press Start 2P", monospace'; cx.fillStyle = ok ? '#2ce8f5' : hot ? '#ff8a90' : '#c0cbdc'; cx.fillText(tr(ok ? 'ЖМИ' : dekeWarm(g) ? 'ТЕПЛО: РИСК' : hot ? 'ОСТЫНЬ' : 'ЖДИ ФОКУС'), x + DKB.w / 2, DKB.y + 27, DKB.w - 6);
      cx.restore(); if (g.dekeNo > 0) u3Hint('deke', tr(hot ? 'ГОЛОВА ' + Math.round(g.heat * 100) + '%: ФИНТУ НУЖНО НИЖЕ 20%' : 'СНАЧАЛА ПОЛНЫЙ ФОКУС'), '#262b44', '#ff8a90'); }
  }
  function fx4Result(g, r, m) {
    if (SIM) return ''; var h = '';
    if (g.dekeN) h += '<p class="line">Коронный финт «' + esc(dekeLabel()) + '»: попыток ' + g.dekeN + ', голов ' + (g.dekeG || 0) + '. ' + (g.dekeK === 'lac' ? 'С холодной головой вратарь не успевает за объездом. С тёплой (от 20%) успевает.' : 'Первый раз за матч вратарь его не ждёт. Дальше он его уже видел и может взять.') + '</p>';
    else if (g.dekeFail) h += '<p class="line">Финт «' + esc(dekeLabel()) + '» сорвался: голова была теплее 20%. Сначала остынь (фокус или «Характер»), потом жми.</p>';
    if (g.pdN) h += '<p class="line">Партнёр ' + g.pdN + ' ' + (g.pdN === 1 ? 'раз' : g.pdN < 5 ? 'раза' : 'раз') + ' сыграл по твоему рисунку «' + esc(S.pdName || 'Комбинация') + '».</p>';
    var nd = null; DEKES.forEach(function (d) { if (d[2] === m.id) nd = d; }); if (nd) h += '<section class="panel"><p class="lead">' + shtNm() + ': «Покажу один трюк. ' + nd[1] + '. ' + nd[3] + ' Только он не выходит, когда голова горит».</p><p class="note">Финт уже в планшете: там его можно посмотреть и выбрать. На льду кнопка «ФИНТ» стоит внизу, рядом с «Характером», и загорается в зоне соперника.</p></section>';
    return h;
  }
  function fx4Home() { return typeof tsetPanel === 'function' ? tsetPanel() : ''; }

  // --- экран «Планшет и финты»
  function labScreen() {
    view = 'lab'; if (typeof tsetMark === 'function') tsetMark('lab'); var cur = dekeCur(), h = '<span class="tag">КОРОННЫЙ ФИНТ</span>';
    if (!LABK || (cur && LABSET)) LABK = cur ? cur[0] : DEKES[0][0]; LABSET = false;
    h += DEKES.map(function (d) { var op = dekeOpen(d), on = cur && cur[0] === d[0], see = LABK === d[0]; return '<button class="opt" type="button" data-act="' + (op ? 'dekeset' : 'dekeprev') + '" data-k="' + d[0] + '"' + (see ? ' style="border-color:#2ce8f5"' : op ? '' : ' style="opacity:.75"') + '><b>' + (on ? '● ' : '') + d[1] + (op ? '' : ' · ОТКРОЕТСЯ ПОСЛЕ МАТЧА ' + d[2]) + (see ? ' · НА ЭКРАНЕ ▼' : ' · ПОСМОТРЕТЬ') + '</b><span>' + d[3] + '</span></button>'; }).join('');
    h += '<canvas id="labdk" width="640" height="680" style="display:block;width:100%;max-width:300px;margin:6px auto;image-rendering:pixelated;border:3px solid #3a4466" role="img" aria-label="Ролик финта"></canvas><p class="note">Раз в период, с холодной головой (ниже 20%) и полным фокусом. Лакросс: с холодной головой вратарь не успевает за объездом; с тёплой успевает. Спинорама и ложный замах: первый раз за матч вратарь их не ждёт, дальше может взять.</p>';
    /* O7, V124: выбора названия финта нет: у финта своё название. Старое своё название (S.dekeName) лежит в сохранении, но не показывается */
    h += '<span class="tag">ПЛАНШЕТ ТРЕНЕРА</span><p class="note">' + (S.pd ? 'Твоя комбинация «' + esc(S.pdName || 'Комбинация') + '» в игре: в выходах 2 в 1 и 2 в 0 партнёр едет по твоей линии.' : 'Нарисуй, куда ехать партнёру в выходах 2 в 1 и 2 в 0. На льду он поедет именно так.') + '</p><button class="opt" type="button" data-act="pdraw"><b>' + (S.pd ? 'ПЕРЕРИСОВАТЬ КОМБИНАЦИЮ ▶' : 'НАРИСОВАТЬ КОМБИНАЦИЮ ▶') + '</b></button>' + (S.pd ? '<button class="opt" type="button" data-act="pdel"><b>УБРАТЬ КОМБИНАЦИЮ</b></button>' : '');
    screen('ПЛАНШЕТ', h, '<button class="btn" type="button" data-act="home">В РАЗДЕВАЛКУ</button>');
    if (LABY) { var st0 = document.getElementById('stage'); if (st0) st0.scrollTop = LABY; LABY = 0; }
    labLoop();
  }
  // ролик на планшете: тот финт, который выбран в списке
  var LABK = null, LABSET = false, LABY = 0, LABRAF = 0;
  function labLoop() {
    if (typeof requestAnimationFrame !== 'function') return; cancelAnimationFrame(LABRAF);
    if (!spr.me) spr.me = mk({ jersey: '#e43b44', jerseyDark: '#9e2835', trim: '#ffffff', beard: null, letter: null }); if (!spr.def) spr.def = mk({ jersey: '#3b55b8', jerseyDark: '#1b2a6b', trim: '#feae34', beard: null, letter: null });
    var t0 = 0;
    function fr(now) { var c = document.getElementById('labdk'); if (!c || view !== 'lab') return; if (!t0) t0 = now; var D = 3.6, t = ((now - t0) / 1000) % (D + 1.2), d = null; DEKES.forEach(function (q) { if (q[0] === LABK) d = q; });
      var x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); if (d) dkPaint(x, d[0], Math.min(t, D), D, d[1], true); LABRAF = requestAnimationFrame(fr); }
    LABRAF = requestAnimationFrame(fr);
  }
  var PD = null;
  function pdPaint() {
    var c = document.getElementById('pdcv'); if (!c || !PD) return; var d = c.getContext('2d'), i; d.setTransform(2, 0, 0, 2, 0, 0); d.fillStyle = '#dfe9f5'; d.fillRect(0, 0, 320, 320); d.fillStyle = '#b9c9dd'; for (i = 0; i < 320; i += 16) d.fillRect(i, 0, 1, 320);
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
    screen('ПЛАНШЕТ', '<p class="note" style="margin:0 0 6px">Синяя линия: путь партнёра. Ворота соперника сверху.</p><canvas id="pdcv" width="640" height="640" style="display:block;margin:0 auto;width:100%;max-width:calc(100vh - 318px);min-width:200px;height:auto;touch-action:none;border:2px solid #3a4466;box-sizing:border-box"></canvas><div style="margin-top:4px"><button class="opt" type="button" style="display:inline-block;width:auto;margin:3px;padding:8px 10px;min-height:0" data-act="pdclr"><b>СТЕРЕТЬ</b></button><button class="opt" type="button" style="display:inline-block;width:auto;margin:3px;padding:8px 10px;min-height:0" data-act="lab"><b>НАЗАД</b></button></div><span class="tag">НАЗВАНИЕ</span><div id="pdnames"></div>',
      '<button class="btn" type="button" data-act="pdsave">СОХРАНИТЬ</button>');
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
    view = 'friend'; cancelAnimationFrame(DRAF); DU = null; cancelAnimationFrame(ARAF); AIR = null;
    screen('С ДРУГОМ', '<span class="tag">БЕЗ ЧАТА, БЕЗ РЕГИСТРАЦИИ</span><h1 class="h1">ИГРАТЬ С ДРУГОМ</h1>' +
      '<button class="opt" type="button" data-act="air" data-m="pvp"><b>АЭРОХОККЕЙ ВО ДВОРЕ НА ОДНОМ ТЕЛЕФОНЕ ▶</b><span>Телефон лежит между вами. Оба играют сразу, каждый своим вратарём. До пяти голов.</span></button>' +
      '<button class="opt" type="button" data-act="nethub"><b>АЭРОХОККЕЙ ПО СЕТИ НА ДВУХ ТЕЛЕФОНАХ ▶</b><span>Друг далеко: один создаёт игру, второй вводит код из четырёх цифр.</span></button>' +
      '<button class="opt" type="button" data-act="air" data-m="ai"><b>АЭРОХОККЕЙ ПРОТИВ ШТАНГИ ▶</b><span>Друга рядом нет: играешь с компьютером.</span></button>' +
      '<button class="opt" type="button" data-act="duel" data-m="make"><b>СОЗДАТЬ ВЫЗОВ ПО КОДУ ▶</b><span>Пять буллитов. Игра выдаст код из шести знаков: скажи его другу.</span></button>' +
      (S.myCode ? '<p class="note">Твой последний код: <b>' + S.myCode + '</b></p>' : '') +
      '<section class="panel"><p class="lead">КОД ДРУГА</p><p class="note">Подходит любой код: буллиты или вызов на матч.</p><input id="dcode" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Код друга, шесть знаков" style="width:100%;font:16px monospace;letter-spacing:6px;padding:10px;text-transform:uppercase;background:#181425;color:#fee761;border:2px solid #3a4466;text-align:center"><button class="opt" type="button" data-act="dcodego"><b>ПРИНЯТЬ ВЫЗОВ ▶</b></button>' + (msg ? '<p class="note">' + msg + '</p>' : '') + '</section>',
      '<button class="btn" type="button" data-act="home">В РАЗДЕВАЛКУ</button>');
  }
  function duelStart(mode, ch) {
    view = 'duel'; DU = { mode: mode, ch: ch || null, n: 0, tot: mode === 'pvp' ? 10 : mode === 'play' ? 10 : 5, sc: [0, 0], ph: 'ready', t: 1.3, mk: 160, dir: 1, hold: 0, down: false, gx: 160, gt: 160, gd: 1, puck: null, nz: 0, nzLeft: 2, z: [], msg: '', last: 0 };
    screen('БУЛЛИТЫ', '<canvas id="duel" width="640" height="880" style="display:block;margin:0 auto;width:100%;max-width:calc((100vh - 176px) * 0.727);min-width:220px;height:auto;touch-action:none;background:#dfe9f5"></canvas>', '<button class="opt" type="button" data-act="friend"><b>ВЫЙТИ</b></button>');
    var c = document.getElementById('duel'); function pos(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 320, (e.clientY - r.top) / r.height * 440]; }
    c.addEventListener('pointerdown', function (e) { e.preventDefault(); var q = pos(e), d = DU; if (!d) return; try { c.setPointerCapture(e.pointerId); } catch (x) {}
      if (d.ph === 'swap' || d.ph === 'end') { if (d.t <= 0) { if (d.ph === 'swap') { d.ph = 'ready'; d.t = 1.3; } else duelDone(); } return; }
      if (duelKeeper(d) === 'human' && !duelShooterHuman(d)) { d.gid = e.pointerId; d.gt = q[0]; return; }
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
  function duelShoot(d, x) { d.ph = 'fly'; d.t = 0.36; d.sx = x; d.z.push(Math.max(0, Math.min(4, Math.round((x - 112) / 24)))); SX.dShot(); }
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
    if (d.ph === 'fly' && d.t <= 0) { var goal = Math.abs(d.gx - d.sx) > 19; d.res = goal; if (goal) { d.sc[duelSide(d)]++; SX.dGoal(); } else SX.dSave(); d.ph = 'res'; d.t = 1.2; buzz(goal ? 30 : 15); }
    if (d.ph === 'res' && d.t <= 0) { d.n++; if (d.n >= d.tot) { d.ph = 'end'; d.t = 0.8; } else if (d.n === 5 && d.tot === 10) { d.ph = 'swap'; d.t = 0.8; if (d.mode === 'play') d.z = []; } else { d.ph = 'ready'; d.t = 1.1; } }
    duelPaint(d); DRAF = requestAnimationFrame(duelLoop);
  }
  function duelPaint(d) {
    var c = document.getElementById('duel'), x = c.getContext('2d'), side = duelSide(d), col = ['#e43b44', '#3b55b8'], pvp = d.mode === 'pvp', i;
    function tx(t, px, py, cl, flip) { x.fillStyle = cl; if (flip) { x.save(); x.translate(px, py); x.rotate(Math.PI); x.fillText(tr(t), 0, -8); x.restore(); } else x.fillText(tr(t), px, py); }
    x.setTransform(2, 0, 0, 2, 0, 0); x.fillStyle = '#dfe9f5'; x.fillRect(0, 0, 320, 440); x.fillStyle = '#e43b44'; x.fillRect(0, 60, 320, 2); x.strokeStyle = '#e43b44'; x.lineWidth = 1; x.beginPath(); x.arc(160, 250, 44, 0, 6.3); x.stroke();
    x.fillStyle = '#9e2835'; x.fillRect(96, 36, 128, 3); x.fillRect(96, 36, 3, 26); x.fillRect(221, 36, 3, 26); x.fillStyle = 'rgba(58,68,102,.18)'; x.fillRect(99, 39, 122, 21);
    x.font = '8px "Press Start 2P", monospace'; x.textAlign = 'center'; x.textBaseline = 'top';
    var kc = pvp ? col[1 - side] : d.mode === 'play' && d.n < 5 ? col[1] : '#3a4466', gxr = Math.round(d.gx), gi = img('duel_goalie.png'), si = img('duel_shooter.png');
    function B(cl, rx, ry, w, h) { x.fillStyle = cl; x.fillRect(rx, ry, w, h); }
    if (gi) x.drawImage(gi, gxr - 21, 34); else { var gy = 38;
      B('#181425', gxr - 18, gy + 6, 36, 22); B(kc, gxr - 16, gy + 8, 32, 12); B('#f4f4f4', gxr - 16, gy + 16, 32, 2);
      B('#181425', gxr - 20, gy + 18, 13, 12); B('#f4f4f4', gxr - 19, gy + 19, 11, 10); B(kc, gxr - 19, gy + 22, 11, 2); B('#181425', gxr + 7, gy + 18, 13, 12); B('#f4f4f4', gxr + 8, gy + 19, 11, 10); B(kc, gxr + 8, gy + 22, 11, 2);
      B('#181425', gxr - 24, gy + 8, 8, 10); B('#c0cbdc', gxr - 23, gy + 9, 6, 8); B('#181425', gxr + 16, gy + 6, 9, 9); B('#b86f50', gxr + 17, gy + 7, 7, 7);
      B('#181425', gxr - 7, gy - 2, 14, 11); B('#f4f4f4', gxr - 6, gy - 1, 12, 9); B(kc, gxr - 6, gy + 1, 12, 2); B('#181425', gxr - 4, gy + 4, 8, 3); B('#8b9bb4', gxr - 3, gy + 5, 2, 1); B('#8b9bb4', gxr + 1, gy + 5, 2, 1);
      B('#b86f50', gxr - 26, gy + 16, 2, 14); B('#b86f50', gxr - 30, gy + 28, 6, 3); }
    var sc = pvp ? col[side] : duelShooterHuman(d) ? col[d.mode === 'play' ? 1 : 0] : col[0], lean = d.ph === 'fly' ? -3 : Math.round(d.hold * 2);
    if (si) x.drawImage(si, 142, 330); else { var sy = 338 + lean;
      B('#181425', 150, sy + 22, 8, 12); B('#262b44', 151, sy + 23, 6, 9); B('#181425', 162, sy + 22, 8, 12); B('#262b44', 163, sy + 23, 6, 9); B('#c0cbdc', 149, sy + 33, 10, 2); B('#c0cbdc', 161, sy + 33, 10, 2);
      B('#181425', 147, sy + 7, 26, 17); B(sc, 148, sy + 8, 24, 15); B('#f4f4f4', 148, sy + 19, 24, 2); B('#f4f4f4', 156, sy + 10, 3, 7); B('#f4f4f4', 161, sy + 10, 3, 7);
      B('#181425', 153, sy - 3, 14, 11); B('#f4f4f4', 154, sy - 2, 12, 9); B(sc, 154, sy + 1, 12, 2);
      B('#181425', 171, sy + 9, 7, 7); B(sc, 172, sy + 10, 5, 5); B('#b86f50', 176, sy - 6, 2, 18); B('#b86f50', 166, sy - 9, 12, 3); B('#181425', 166, sy - 10, 12, 1); }
    if (d.ph === 'aim' || d.ph === 'ready') { x.fillStyle = '#181425'; x.fillRect(167, 324 + Math.round(d.hold * 2), 5, 4); }
    if (d.ph === 'aim') { var jx = Math.round(d.mk); x.fillStyle = d.hold >= 1 ? '#63c74d' : '#feae34'; x.fillRect(jx - 2, 22, 5, 10); x.fillRect(jx - 6, 30, 13, 3); x.fillStyle = '#262b44'; x.fillRect(100, 384, 120, 6); x.fillStyle = d.hold >= 1 ? '#63c74d' : '#2ce8f5'; x.fillRect(100, 384, Math.round(120 * d.hold), 6); }
    if (d.ph === 'fly') { var k = 1 - Math.max(0, d.t) / 0.36; x.fillStyle = '#181425'; x.fillRect(Math.round(169 + (d.sx - 169) * k) - 2, Math.round(324 - 268 * k), 5, 5); }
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
  // T5, V125: экрана «ФИНТ · тренировка» больше нет. Он повторял ролик из планшета и молча менял выбранный финт
  function fx4Act(a, el) {
    if (a === 'dkshow') { LABK = el.getAttribute('data-k'); labScreen(); return true; } /* T5: отдельной тренировки финта нет, финт смотрят и выбирают в планшете */
    if (a === 'friend') { friendScreen(); return true; }
    if (a === 'duel') { duelStart(el.getAttribute('data-m')); return true; }
    if (a === 'dcodego') { var inp = document.getElementById('dcode'), ch = codeRead(inp ? inp.value : ''); if (!ch) friendScreen('Такого кода нет. Проверь шесть знаков: в коде не бывает букв I и O и цифр 0 и 1.'); else duelStart('play', ch); return true; }
    if (a === 'lab') { labScreen(); return true; }
    if (a === 'dekeset' || a === 'dekeprev') { var st1 = document.getElementById('stage'); LABY = st1 ? st1.scrollTop : 0; LABK = el.getAttribute('data-k'); if (a === 'dekeset') { S.deke = LABK; S.dekeName = null; save(); } labScreen(); return true; }
    if (a === 'dekename') { S.dekeName = el.getAttribute('data-n'); save(); labScreen(); return true; }
    if (a === 'pdraw') { pdScreen(); return true; }
    if (a === 'pdel') { S.pd = null; save(); labScreen(); return true; }
    if (a === 'pdclr') { if (PD) { PD.pts = []; pdPaint(); } return true; }
    if (a === 'pdname') { if (PD) { PD.name = el.getAttribute('data-n'); pdNames(); } return true; }
    if (a === 'pdsave') { pdSave(); return true; }
    return false;
  }
