/* Песочница арены (31 декабря 2026). Обвязка страницы: вместо матча даёт слою нырка DV3 простое «состояние матча»
   (счёт, часы периода, настроение трибун, вратарь, три игрока на коньках) и кнопки. Сам рисунок делает слой игры (dive-next.js + dive7-next.js). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var W = 320, WH = 800, GOAL_Y = 84, NET_L = 110, NET_R = 210, GW = 44, SEGLEN = 35, HERO = [176, 560];
  var Q = { look: 'v', lang: 'ru', res: 2, you: 0, riv: 0, seg: 0, t: 0, T: 0, cw: 0, cwT: 0, net: 0, faceT: 0, move: true, cam: 'game', free: null, spr: null, sprN: 16, sprFps: 10, sprK: 1, gx: 138, ms: [], fr: 0, bad: 0 };
  Q.ar = 'zvezda'; Q.pal = 0; Q.warm = false;
  /* герои: у v5.2 и v5.4 свой счёт, оба идут по одному пути и с одним управлением; 'old' старый Малой из игры. Q.hero на экране, Q.side рядом с ним слева ('' никого) */
  var MLS = { v54: MALOY(MDATA.v54), v52: MALOY(MDATA.v52) }, VN = { v54: 'v5.4', v52: 'v5.2', old: 'старый' }, SHOW = { puck: true, trace: true, scale: 1 }, ML, MM; Q.hero = 'v54'; Q.side = 'v52'; ML = MLS.v54; MM = ML.M; Q.who = 'm'; Q.ptr = 'skate'; Q.rest = false; Q.follow = false;
  var IM = {}, FEET = new Map(), GKC = {};
  var CAMS = { top: { x: 160, y: 556, z: 425, yaw: 0, pitch: 62, fov: 75, gd: 226 }, side: { x: 160, y: 480, z: 50, yaw: 0, pitch: 9, fov: 75, gd: 155 }, board: { x: 22, y: 430, z: 46, yaw: 38, pitch: 7, fov: 75 }, goal: { x: 160, y: 118, z: 54, yaw: 180, pitch: 8, fov: 75 }, stand: { x: -70, y: 560, z: 150, yaw: 42, pitch: 24, fov: 75 }, proba: { x: 176, y: 560, z: 49.5, yaw: 0, pitch: 9.17, fov: 75 } };
  var KIT = { j: '#e43b44', d: '#9e2835', t: '#ffffff' }, RV = { j: '#3b55b8', d: '#26336e', t: '#ffffff' };
  /* арены: в памяти одна. Модель лежит в странице куском текста, разбирается при выборе, прежняя убирается */
  var AR = {}; ARENAS.list.forEach(function (a) { AR[a.id] = a; }); AR.zvezda.kit = KIT; AR.zvezda.rv = RV;
  function mkey() { return Q.ar + { v: '_v', pix: '_pix', now: '' }[Q.look]; }
  function part(id) { return JSON.parse($('M_' + id).textContent); }
  function take(key) { DV3.lvDrop(key); if (!DVBL['arena_' + key]) { DVBL['arena_' + key] = part('arena_' + key); DVBL['crowd_' + key] = part('crowd_' + Q.ar); if (AR[Q.ar].fans) DVBL['fans_' + key] = part('fans_' + Q.ar); } }
  /* точка «С трибуны» по размеру зала: на низких катках ниже и ближе; где слева трибуны нет, смотрим с правой */
  function camOf(k) { var c = CAMS[k], a = AR[Q.ar], z; if (k !== 'stand') return c; z = Math.min(150, Math.round(a.roof * 0.63)); return { x: a.west ? Math.max(-70, a.hall[0] + 24) : Math.min(390, a.hall[2] - 24), y: 560, z: z, yaw: a.west ? 42 : 318, pitch: Math.round(24 * z / 150), fov: 75 }; }
  // игроки: кто, по какой дорожке катается. Первый (ближний круг) уступает место своему спрайту
  var SK = [
    { who: 'b', path: function (T) { var a = T * 0.55; return [160 + Math.cos(a) * 84, 330 + Math.sin(a) * 96]; } },
    { who: 'd', path: function (T) { var a = T * 0.38 + 2; return [160 + Math.sin(a) * 110, 215 + Math.sin(a * 2) * 62]; } },
    { who: 'k', path: function (T) { var a = T * 0.3 + 4; return [70 + Math.sin(a * 2) * 26, 300 + Math.cos(a) * 150]; } }
  ];
  var HAVE = { b: 'n ne nw r s se sw w', d: 'n ne nw r s se sw', k: 'e n ne nw s se sw w' };

  function load(done) { var ks = Object.keys(SBA), left = ks.length; ks.forEach(function (k) { var im = new Image(); im.onload = im.onerror = function () { if (!--left) done(); }; im.src = SBA[k]; IM[k] = im; }); }
  /* где у кадра ноги: нижняя непрозрачная строка ленты. По ней фигура встаёт на лёд, без зазора между коньками и тенью */
  function feet(im) { var v = FEET.get(im); if (v != null) return v; var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height; v = h;
    try { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); var d = x.getImageData(0, 0, w, h).data, y, i, row; for (y = h - 1; y > 0; y--) { row = false; for (i = 0; i < w; i++) if (d[(y * w + i) * 4 + 3] > 40) { row = true; break; } if (row) break; } v = y + 1; } catch (e) {}
    FEET.set(im, v); return v; }
  function dirOf(dx, dy, who) { var a = Math.atan2(dy, dx), n = ['e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne'][((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8], h = ' ' + HAVE[who] + ' ';
    if (h.indexOf(' ' + n + ' ') >= 0) return n; if (n === 'e' && h.indexOf(' r ') >= 0) return 'r'; if (n === 'w') return dy > 0 ? 'sw' : 'nw'; return dy > 0 ? 's' : 'n'; }
  function gkImg() { var mv = Q.move, k = mv ? Math.floor(Q.T * 9) % 4 : 0, n = 'goalie_cool_' + (mv ? 'move' : 'stand') + '_s', key = n + k, c = GKC[key]; if (!c) { c = GKC[key] = document.createElement('canvas'); c.width = 62; c.height = 61; c.getContext('2d').drawImage(IM[n], k * 64 + 1, 0, 62, 61, 0, 0, 62, 61); } return c; }
  function ground(c2, y0) { c2.setTransform(1, 0, 0, 1, 0, -y0); c2.imageSmoothingEnabled = false; c2.fillStyle = '#181425'; c2.fillRect(0, y0, W, c2.canvas.height); c2.fillStyle = '#dfe9f5'; c2.fillRect(8, -28, W - 16, WH + 20);
    var im = IM.rink_long, hh = Math.min(im.naturalHeight - 4, WH - 10); c2.drawImage(im, 8, 2, 304, hh, 8, 2, 304, hh); c2.fillRect(104, 40, 112, 38); }

  function view() {
    var cv = $('base'), aa = AR[Q.ar], rec = [], T = Q.T, face = Q.faceT > 0;
    rec.push(['gk', gkImg(), Math.round(Q.gx - 9), 42, 62, 61, 1]);
    var cards = null, cardSh = null; if (Q.who === 'm') { cards = []; cardSh = []; maloy(cards, cardSh); }
    if (Q.who !== 'm' || Q.rest) SK.forEach(function (s, i) { var p = s.path(T), p2 = s.path(T + 0.05), im, n, fw, fh, k, sc = 1, fps = 10;
      if (i === 0 && Q.spr) { im = Q.spr; n = Math.max(1, Q.sprN); fps = Q.sprFps; sc = Q.sprK; } else { im = IM['ice_' + s.who + '_skate_' + dirOf(p2[0] - p[0], p2[1] - p[1], s.who)]; n = 16; }
      var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; fw = Math.max(1, Math.floor(iw / n)); fh = Math.min(ih, feet(im)); k = Math.floor(T * fps) % n;
      rec.push(['sk', im, p[0] - fw * sc / 2, p[1] - fh * sc, fw * sc, fh * sc, 1, k * fw, 0, fw, fh]); });
    /* состояние матча одно на всю работу страницы, как в игре: слой следит за ним от кадра к кадру (счёт вырос: гол) */
    var g = Object.assign(Q.g || (Q.g = {}), { puck: { s: Q.free || face ? 'in' : 'ready', t: 2, x: HERO[0], y: HERO[1] }, you: Q.you, riv: Q.riv, heat: 0, breath: 0, wasFull: false, T: T, shake: 0, clock: 9, empty: false, net: Q.net, gheat: 0, cw: Q.cw, pause: 0, gx: Q.gx, gdir: 1, gfreeze: 0, trail: null,
      t: Math.min(Q.t, SEGLEN), segLen: SEGLEN, seg: Q.seg, noise: 0, jump: 0, core: false, faceoff: face });
    return { cv: cv, g: g, EX: 0, W: W, H: 692, WH: WH, cam: 0, s: HERO, A: null, want: false, ok: true, hard: false, rec: rec, PRon: false, GOAL_Y: GOAL_Y, NET_L: NET_L, NET_R: NET_R, CLOCK: 9, pdy: 0, kit: aa.kit, blind: false,
      key: 'pes|' + mkey() + (aa.guest ? '|' + Q.pal : ''), ground: ground, crowd: function () {}, net: IM.rink_long, warm: true, yard: false, yardLen: 0, yardY: -28, quiet: true, noCrit: true, dark: null, parts: null, zoneA: 0, GW: GW, gold: false, hudY: 372, ghostT: '', labels: [], mate: null,
      arena: mkey(), rv: aa.guest ? ARENAS.pal[Q.pal] : aa.rv, noisy: false, hands: true, fx: 1, lefty: false, defs: null, ch: null, calm: null, critT: null, ded: null, early: false, etx: 160, et: -1, egk: null, pks: [], pass: null, oneK: 0, oneT: '', tun: false, tapN: 0, cover: null, gkT: '',
      cnHold: 0, goalT: null, sv: 0, riv: Q.riv, wk: null, bz: 0, dk: null, bench: null, mem: null, les: -1, pro: true, gear: null, ads: null,
      /* карточки с опорой, их тени и следы коньков (kartochki.js) */ cards: cards, cardSh: cardSh, marks: Q.who === 'm' && SHOW.trace ? marks() : null, /* добавки живой арены: кто гость и слово «ГОЛ» на языке игры */ away: false, sbGoal: Q.lang === 'en' ? 'GOAL' : 'ГОЛ' };
  }

  /* Малой: один по центру маршрута; при показе двоих оба раздвинуты поровну, рядом стоящий слева */
  function both() { return Q.side ? [Q.side, Q.hero] : [Q.hero]; }
  function eng(k) { return MLS[k] || ML; }   // старому Малому счёт даёт та же копия, что ведёт главного
  function gap() { return Q.side === 'old' || Q.hero === 'old' ? 27 : 30; }   // у v5.2 и v5.4 клюшка с шайбой длиннее: чтобы не задевали друг друга
  function sideV(k) { var y = MM.yaw || 0, d = Q.side ? gap() * SHOW.scale * (k === Q.side ? -1 : 1) : 0; return [Math.cos(y) * d, Math.sin(y) * d]; }
  function maloy(cards, sh) { var s = SHOW.scale;
    var add = function (im, sx, sy, sw, shh, ax, ay, x, y) { cards.push({ im: im, sx: sx, sy: sy, sw: sw, sh: shh, ax: ax, ay: ay, x: x, y: y, s: s, dx: 0, dy: 0 }); var r = ['sk', im, x - ax * s, y - (ay + 1) * s, 2 * ax * s, (ay + 1) * s, 1, sx, sy, 2 * ax, ay + 1]; if (ax * 2 !== sw) { r[2] = x - sw * s / 2; r[4] = sw * s; r[9] = sw; } r.far = 1; sh.push(r); };
    Q.at = []; both().forEach(function (k) { var d = eng(k).draw(), c = d.c, o = sideV(k), x = d.x + o[0], y = d.y + o[1], p; Q.at.push([x, y]);
      if (k === 'old') { add(IM[d.old.sheet], d.old.k * 64, 0, 64, 64, d.old.ax, 61, x, y); return; }
      p = { im: IM.mpuck, sx: 0, sy: 0, sw: 10, sh: 6, ax: 0, ay: 0, x: x, y: y, s: s, dx: d.puck[0], dy: d.puck[1], puck: 1, under: d.under };
      if (SHOW.puck && d.under) cards.push(p); add(IM[d.sheet], c[0], c[1], c[2], c[3], c[4], c[5], x, y); if (SHOW.puck && !d.under) cards.push(p); }); }
  /* следы хранятся вместе со сдвигом того времени, когда лёг след; старые бледнеют, предварительная разметка чуть бледнее */
  function marks() { var L = []; both().forEach(function (k) { if (k === 'old') return; var M = MLS[k].M; M.marks.forEach(function (m) { var age = (M.tick - m.t) / ML.HZ; L.push({ a: m.a, b: m.b, w: 1.1 * SHOW.scale, k: (m.pre ? 0.5 : 0.75) * Math.max(0, 1 - age / 7) }); }); }); return L; }
  Object.keys(MLS).forEach(function (k) { MLS[k].M.spot = function (q, dx, dy) { var o = sideV(k); return DV3.pkSpot({ x: q.x + o[0], y: q.y + o[1], s: q.s }, dx, dy); }; });
  function each(f) { f(MLS.v54); f(MLS.v52); }
  function mstep(dt) { if (Q.who !== 'm') return; var yaw = Q.free ? Q.free.yaw * Math.PI / 180 : DV3.pkCam ? DV3.pkCam.yaw : 0, inp = joyVec(), pad = Q.side ? (gap() + 3) * SHOW.scale : 0; each(function (X) { X.M.yaw = yaw; X.M.inp = inp; X.M.pad = pad; X.advance(dt); });
    if (Q.free && Q.follow) { var d = ML.draw(), a = Q.free.yaw * Math.PI / 180, gd = Q.free.gd || 160; Q.free.x = Q.cam === 'top' ? 160 : d.x - Math.sin(a) * gd; Q.free.y = d.y + Math.cos(a) * gd; } }
  var KEY = {}, JOY = null;
  function joyVec() { var x = 0, y = 0; if (MM.mode !== 'free') return null; if (JOY) { x = JOY[0]; y = JOY[1]; } else { x = (KEY.r ? 1 : 0) - (KEY.l ? 1 : 0); y = (KEY.d ? 1 : 0) - (KEY.u ? 1 : 0); } var L = Math.hypot(x, y); return L < 0.22 ? null : [Math.atan2(y, x), Math.min(1, L)]; }
  function mtext() { var P = function (n) { return (n < 10 ? ' ' : '') + n; }, L = both();
    return L.slice().reverse().map(function (k) { var s = eng(k).state(), d, v = L.length > 1 ? VN[k] + ' · ' : ''; if (k === 'old') { d = eng(k).draw().old; return (v || 'сторона ') + d.sheet.slice(15).toUpperCase() + ' · кадр ' + P(d.k + 1) + ' из 16'; }
      return (v || 'сторона ') + s.dir + (s.body !== s.dir ? ' (ноги ' + s.body + ')' : '') + ' · фаза ' + P(s.phase) + ' из 16\n' + (s.pair === '-' ? 'без перехода' : s.pair + ', строка ' + P(s.step) + ' из ' + s.rows + (s.back ? ', обратно' : '')); }).join('\n'); }
  function tags() { var st = $('stage'), L = both(), o = (DV3.pkOut || []).filter(function (q) { return !q.puck; }), two = Q.who === 'm' && Q.side && o.length === 2; ['told', 'tnew'].forEach(function (id, i) { var e = $(id), q = o[i]; if (!two) { e.style.display = 'none'; return; } e.textContent = VN[L[i]]; e.style.display = 'block'; var k = st.clientWidth / q.w; e.style.transform = 'translate(' + Math.round(q.x * k) + 'px,' + Math.round(q.y * k + q.px * k * 13) + 'px) translate(-50%,0)'; }); }

  function fail(t) { var m = $('msg'); m.textContent = t; m.style.display = 'flex'; }
  function step(dt) {
    mstep(dt); Q.T += Q.move ? dt : 0; Q.t += dt; if (Q.t >= SEGLEN + 2) period();
    if (Q.cwT > 0) { Q.cwT -= dt; if (Q.cwT <= 0) Q.cw = 0; } if (Q.net > 0) Q.net = Math.max(0, Q.net - dt); if (Q.faceT > 0) Q.faceT -= dt;
    if (Q.move) Q.gx = 138 + Math.sin(Q.T * 0.7) * 24;
    // листы модели раскодируются доли секунды: пока сцена не собрана, камера не опускается (так слой собирает сцену с моделью, как на прогреве матча)
    var want = mkey(), wk = want + '|' + Q.pal; if (Q.lookWas !== wk) { Q.lookWas = wk; Q.waitN = 0; take(want); Q.warm = false; try { DV3.stop(); } catch (e) {} }
    var ready = (DV3.bl().model === want && Q.warm) || ++Q.waitN > 400; if (!ready && Q.waitN > 1 && DV3.bl().model === want) Q.warm = true; DV3.opt.hold = ready ? 1 : null; DV3.opt.finish = true; DV3.opt.camFree = Q.free ? { x: Q.free.x, y: Q.free.y, z: Q.free.z, yaw: Q.free.yaw * Math.PI / 180, pitch: Q.free.pitch * Math.PI / 180, fov: Q.free.fov } : null;
    var t0 = performance.now(), hc = null, err = '';
    try { hc = DV3.frame(view()); } catch (e) { err = String(e && e.stack || e); }
    var ms = performance.now() - t0; Q.fr++;
    if (err) { Q.err = err; if (++Q.bad > 3) fail('Песочница остановилась из-за ошибки рисования. Обновите страницу. Если повторится, пришлите снимок этого экрана.\n\n' + err.slice(0, 300)); return; }
    if (!hc) { if (!ready && DV3.ok !== false) return; if (DV3.ok === false && (DV3.why || Q.fr > 30)) fail('Этот браузер не дал включить объёмную графику (WebGL). Попробуйте другой браузер или включите аппаратное ускорение в настройках.'); else if (DV3.lost) fail('Браузер отключил графику (так бывает, когда страница долго висит в фоне). Обновите страницу.'); return; }
    if (Q.who === 'm') { $('mst').textContent = mtext(); } tags();
    Q.ms.push(ms); if (Q.ms.length > 60) Q.ms.shift();
  }
  function avg() { var a = Q.ms; return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : 0; }
  function status() {
    var st = DV3.stat(), lv = DV3.lv(), a = avg(), names = { v: 'В, гладкая', pix: 'Б, пиксельная', now: 'как сейчас в игре' };
    $('ms').textContent = Math.round(Q.fps || 0) + ' к/с  ' + a.toFixed(1) + ' мс';
    var L = ['Кадров в секунду: ' + Math.round(Q.fps || 0) + ' (больше 60 экран не показывает)', 'Подготовка кадра: ' + a.toFixed(2) + ' мс (среднее за 60 кадров)', 'Треугольников в кадре: ' + Math.round(st.tris) + (lv.st.rtris ? ', из них на отражение ' + Math.round(lv.st.rtris) : ''), 'Арена: ' + AR[Q.ar].name + ', вид ' + names[Q.look] + (Q.look !== 'now' && !lv.on ? ' (готовится)' : '')];
    if (Q.look !== 'now') { L.push('Отражение: ' + (lv.autoLite ? 'выключилось само: кадры шли медленно' : lv.lite ? 'выключено (упрощённый путь)' : lv.rfBad ? 'устройство не дало буфер, выключено' : $('c_refl').checked ? 'есть' : 'выключено')); L.push('Теней по форме: ' + lv.st.shad + ', ореолов: ' + lv.st.halo + ', флагов: ' + lv.st.flags + ', износ льда: ' + Math.round(lv.wear * 100) + '%'); if (!lv.ok) L.push('Живая арена отключилась, рисуется прежним способом: ' + lv.why.slice(0, 200)); }
    else L.push('В этом виде отражения, теней по форме, ореолов и табло нет: так арена выглядит в игре сейчас.');
    $('st').textContent = L.join('\n'); if ($('c_wearauto').checked) { $('s_wear').value = Math.round(lv.wear * 100); $('o_wear').textContent = Math.round(lv.wear * 100) + '%'; }
  }
  var last = 0, stN = 0;
  function loop(now) { requestAnimationFrame(loop); if (Q.manual) return; var dt = last ? Math.min(0.1, (now - last) / 1000) : 0; if (last) Q.fps = (Q.fps || 60) * 0.9 + 0.1 * 1000 / Math.max(1, now - last); last = now; step(dt); if (stN-- <= 0) { stN = 15; status(); } }

  function goal() { Q.you++; Q.cw = 1; Q.cwT = 3.4; Q.net = 0.7; }
  function miss() { Q.riv++; Q.cw = -1; Q.cwT = 3.4; }
  function period() { Q.seg = (Q.seg + 1) % 3; Q.t = 0; }
  function setRes() { var cv = $('base'), r = [[320, 692], [390, 844], [780, 1688]][Q.res - 1]; cv.width = r[0]; cv.height = r[1]; Q.ms = []; }
  function outs() { $('o_mk').textContent = $('s_mk').value + '%'; $('o_yaw').textContent = $('s_yaw').value + '°'; $('o_pitch').textContent = $('s_pitch').value + '°'; $('o_z').textContent = $('s_z').value; $('o_scale').textContent = $('s_scale').value + '%'; if (!$('c_wearauto').checked) $('o_wear').textContent = $('s_wear').value + '%'; }
  function setCam(k) { Q.cam = k; camSel(); if (k === 'game') { Q.free = null; $('s_yaw').value = 0; $('s_pitch').value = 9; $('s_z').value = 49; } else { var c = camOf(k); Q.free = { x: c.x, y: c.y, z: c.z, yaw: c.yaw, pitch: c.pitch, fov: c.fov, gd: c.gd }; Q.follow = k === 'side' || (k === 'top' && MM.mode === 'free' && Q.who === 'm'); $('c_follow').checked = Q.follow; $('s_yaw').value = Math.round(c.yaw > 180 ? c.yaw - 360 : c.yaw); $('s_pitch').value = Math.round(c.pitch); $('s_z').value = Math.round(c.z); } outs(); }
  function camSel() { [].forEach.call(document.querySelectorAll('#cams button'), function (b) { b.classList.toggle('sel', b.getAttribute('data-cam') === Q.cam); }); }
  function arSel(id) { if (id) { Q.ar = id; Q.ms = []; if (Q.cam === 'stand') setCam('stand'); } var g = AR[Q.ar].guest; [].forEach.call(document.querySelectorAll('#arenas button'), function (b) { b.classList.toggle('sel', b.getAttribute('data-a') === Q.ar); });
    $('pals').style.display = g ? '' : 'none'; [].forEach.call(document.querySelectorAll('#pals button'), function (b, i) { b.classList.toggle('sel', i === Q.pal); }); $('b_goal').textContent = g ? 'Гол хозяев' : 'Гол своих'; $('b_miss').textContent = g ? 'Гол гостей' : 'Гол соперника'; }
  /* кого показываем: главный и рядом. Одинаковых двоих не бывает */
  function heroSel() { if (Q.side === Q.hero) Q.side = ''; ML = eng(Q.hero); MM = ML.M; window.__sb.ML = ML; each(function (X) { X.M.marks = []; X.M.foot = { L: null, R: null }; }); [['#heroes', 'data-h', Q.hero], ['#sides', 'data-s', Q.side]].forEach(function (z) { [].forEach.call(document.querySelectorAll(z[0] + ' button'), function (b) { var v = b.getAttribute(z[1]); b.classList.toggle('sel', v === z[2]); if (z[0] === '#sides') b.style.display = v === Q.hero ? 'none' : ''; }); }); }
  function routeSel(m) { each(function (X) { X.setMode(m); }); if (m === 'free' && Q.cam === 'top') { Q.follow = true; $('c_follow').checked = true; } else if (Q.cam === 'top') setCam('top'); [].forEach.call(document.querySelectorAll('#routes button'), function (b) { b.classList.toggle('sel', b.getAttribute('data-r') === m); }); }
  function pauseSel() { $('b_mpause').classList.toggle('sel', MM.pause); $('b_mpause').textContent = MM.pause ? 'Дальше' : 'Пауза'; }
  function mopts() { SHOW.puck = $('c_mpuck').checked; SHOW.trace = $('c_mtrace').checked; SHOW.scale = +$('s_mk').value / 100; each(function (X) { var M = X.M; M.trans = $('c_mtrans').checked; M.trace = SHOW.trace; M.scale = SHOW.scale; if (!M.trace) M.marks = []; }); Q.rest = $('c_mrest').checked; Q.follow = $('c_follow').checked; if (Q.follow && !Q.free) setCam('side'); outs(); }
  function slide() { if (!Q.free) Q.free = { x: HERO[0], y: HERO[1], z: 49.5, yaw: 0, pitch: 9.17, fov: 75 }; Q.cam = 'free'; camSel(); Q.free.yaw = +$('s_yaw').value; Q.free.pitch = +$('s_pitch').value; Q.free.z = +$('s_z').value; outs(); }
  function opts() { var o = DV3.opt.lv; o.refl = $('c_refl').checked; o.shad = $('c_shad').checked; o.halo = $('c_halo').checked; o.bake = $('c_bake').checked; o.crowd = $('c_crowd').checked; o.lite = $('c_lite').checked; o.auto = $('c_auto').checked; o.wear = $('c_wearauto').checked ? null : +$('s_wear').value / 100; Q.move = $('c_move').checked; Q.ms = []; outs(); }
  function sprite(file) { if (!file) return; var rd = new FileReader(); rd.onload = function () { var im = new Image(); im.onload = function () { var n = Math.max(1, +$('n_fr').value || 1), w = im.naturalWidth, h = im.naturalHeight; if (w / n < 1) { n = 1; $('n_fr').value = 1; } Q.spr = im; sprSet(); $('sprinfo').textContent = 'лента ' + w + ' x ' + h + ', кадр ' + Math.floor(w / n) + ' x ' + h; };
      im.onerror = function () { $('sprinfo').textContent = 'файл не открылся: нужен рисунок PNG'; }; im.src = rd.result; }; rd.onerror = function () { $('sprinfo').textContent = 'файл не прочитался'; }; rd.readAsDataURL(file); }
  function sprSet() { Q.sprN = Math.max(1, Math.min(64, Math.round(+$('n_fr').value || 1))); Q.sprFps = Math.max(1, Math.min(30, +$('n_fps').value || 10)); Q.sprK = +$('s_scale').value / 100; outs(); if (Q.spr) $('sprinfo').textContent = 'лента ' + Q.spr.naturalWidth + ' x ' + Q.spr.naturalHeight + ', кадр ' + Math.floor(Q.spr.naturalWidth / Q.sprN) + ' x ' + Q.spr.naturalHeight; }

  function bind() {
    ARENAS.list.forEach(function (a) { var b = document.createElement('button'); b.textContent = a.name; b.setAttribute('data-a', a.id); b.onclick = function () { arSel(a.id); }; $('arenas').appendChild(b); });
    ARENAS.pal.forEach(function (p, i) { var b = document.createElement('button'); b.textContent = p.name; b.style.borderLeft = '12px solid ' + p.j; b.onclick = function () { Q.pal = i; Q.ms = []; arSel(); }; $('pals').appendChild(b); });
    $('b_goal').onclick = goal; $('b_miss').onclick = miss; $('b_face').onclick = function () { Q.faceT = 2.6; }; $('b_wave').onclick = function () { DV3.lvWave(); }; $('b_per').onclick = function () { $('c_wearauto').checked = true; opts(); period(); }; $('b_zero').onclick = function () { Q.you = Q.riv = 0; };
    [].forEach.call(document.querySelectorAll('input[name=look]'), function (r) { r.onchange = function () { if (r.checked) { Q.look = r.value; Q.ms = []; } }; });
    [].forEach.call(document.querySelectorAll('input[name=lang]'), function (r) { r.onchange = function () { if (r.checked) Q.lang = r.value; }; });
    [].forEach.call(document.querySelectorAll('input[name=res]'), function (r) { r.onchange = function () { if (r.checked) { Q.res = +r.value; setRes(); } }; });
    [].forEach.call(document.querySelectorAll('#cams button'), function (b) { b.onclick = function () { setCam(b.getAttribute('data-cam')); }; });
    ['s_yaw', 's_pitch', 's_z'].forEach(function (id) { $(id).oninput = slide; });
    ['c_refl', 'c_shad', 'c_halo', 'c_bake', 'c_crowd', 'c_move', 'c_lite', 'c_auto', 'c_wearauto'].forEach(function (id) { $(id).onchange = opts; });
    $('s_wear').oninput = function () { $('c_wearauto').checked = false; opts(); };
    $('f_spr').onchange = function (e) { sprite(e.target.files && e.target.files[0]); }; $('n_fr').oninput = sprSet; $('n_fps').oninput = sprSet; $('s_scale').oninput = sprSet; $('b_sprdef').onclick = function () { Q.spr = null; $('f_spr').value = ''; $('sprinfo').textContent = ''; };
    $('b_full').onclick = function () { document.body.classList.add('full'); }; $('b_exit').onclick = function (e) { e.stopPropagation(); document.body.classList.remove('full'); };
    [].forEach.call(document.querySelectorAll('input[name=who]'), function (r) { r.onchange = function () { if (r.checked) { Q.who = r.value; document.body.classList.toggle('m0', Q.who !== 'm'); $('mst').style.display = Q.who === 'm' ? '' : 'none'; setCam(Q.who === 'm' ? 'top' : 'game'); } }; });
    [].forEach.call(document.querySelectorAll('#routes button'), function (b) { b.onclick = function () { routeSel(b.getAttribute('data-r')); }; });
    [].forEach.call(document.querySelectorAll('#heroes button'), function (b) { b.onclick = function () { var v = b.getAttribute('data-h'); if (Q.side === v) Q.side = Q.hero; Q.hero = v; heroSel(); }; });
    [].forEach.call(document.querySelectorAll('#sides button'), function (b) { b.onclick = function () { Q.side = b.getAttribute('data-s'); heroSel(); }; });
    [].forEach.call(document.querySelectorAll('input[name=spd]'), function (r) { r.onchange = function () { if (r.checked) each(function (X) { X.M.spd = +r.value; }); }; });
    [].forEach.call(document.querySelectorAll('input[name=ptr]'), function (r) { r.onchange = function () { if (r.checked) Q.ptr = r.value; }; });
    $('b_mpause').onclick = function () { var p = !MM.pause; each(function (X) { X.M.pause = p; }); pauseSel(); }; $('b_mstep').onclick = function () { each(function (X) { X.stepOne(); }); pauseSel(); };
    ['c_mtrans', 'c_mpuck', 'c_mtrace', 'c_mrest', 'c_follow'].forEach(function (id) { $(id).onchange = mopts; }); $('s_mk').oninput = mopts;
    var KM = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd' }, keyf = function (on) { return function (e) { var k = KM[e.code], t = e.target && e.target.type; if (!k || Q.who !== 'm' || MM.mode !== 'free' || t === 'range' || t === 'number' || t === 'radio') return; KEY[k] = on; e.preventDefault(); }; }; window.addEventListener('keydown', keyf(true)); window.addEventListener('keyup', keyf(false)); window.addEventListener('blur', function () { KEY = {}; });
    // «Веду сам»: круг появляется там, где палец лёг на картинку, направление по сдвигу от этого места
    var jid = null, j0 = null, joyEl = $('joy'), rel = function (e) { var b = $('stage').getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }, jend = function (e) { if (jid == null || (e && e.pointerId !== jid)) return; jid = null; JOY = null; joyEl.style.display = 'none'; };
    $('stage').addEventListener('pointerdown', function (e) { if (Q.who !== 'm' || Q.ptr !== 'skate' || jid != null || e.target.id === 'b_exit') return; if (MM.mode !== 'free') routeSel('free'); jid = e.pointerId; j0 = rel(e); JOY = [0, 0]; joyEl.style.left = j0[0] + 'px'; joyEl.style.top = j0[1] + 'px'; joyEl.style.display = 'block'; joyEl.firstChild.style.transform = ''; });
    window.addEventListener('pointermove', function (e) { if (jid == null || e.pointerId !== jid) return; var p = rel(e), x = (p[0] - j0[0]) / 44, y = (p[1] - j0[1]) / 44, L = Math.hypot(x, y); if (L > 1) { x /= L; y /= L; } JOY = [x, y]; joyEl.firstChild.style.transform = 'translate(' + x * 30 + 'px,' + y * 30 + 'px)'; }); window.addEventListener('pointerup', jend); window.addEventListener('pointercancel', jend);
    // поворот камеры пальцем или мышью по картинке
    var drag = null, stg = $('stage'); stg.addEventListener('pointerdown', function (e) { if (Q.who === 'm' && Q.ptr === 'skate') return; drag = [e.clientX, e.clientY, +$('s_yaw').value, +$('s_pitch').value, false]; });
    window.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag[0], dy = e.clientY - drag[1]; if (!drag[4] && Math.abs(dx) + Math.abs(dy) < 8) return; drag[4] = true; var y = drag[2] - dx * 0.35; y = ((y + 180) % 360 + 360) % 360 - 180; $('s_yaw').value = Math.round(y); $('s_pitch').value = Math.max(-30, Math.min(80, Math.round(drag[3] + dy * 0.2))); slide(); });
    window.addEventListener('pointerup', function () { drag = null; }); window.addEventListener('pointercancel', function () { drag = null; });
    stg.style.touchAction = 'none';
  }

  window.DV3 = DV3; window.__sb = { arSel: arSel, AR: AR, mkey: mkey, ML: ML, MLS: MLS, IM: IM, heroSel: heroSel, view: view, routeSel: routeSel, Q: Q, step: step, goal: goal, miss: miss, period: period, setCam: setCam, status: status, avg: avg };
  DV3.opt.sound = function () { return false; };
  bind(); heroSel(); arSel(); setRes(); outs(); opts(); routeSel('cw'); setCam('top'); mopts();
  load(function () { if (document.fonts && document.fonts.load) document.fonts.load('16px "Press Start 2P"', 'ГОЛ GOAL 0:0'); requestAnimationFrame(loop); });
})();
