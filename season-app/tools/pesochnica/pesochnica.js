/* Песочница арены (31 декабря 2026). Обвязка страницы: вместо матча даёт слою нырка DV3 простое «состояние матча»
   (счёт, часы периода, настроение трибун, вратарь, три игрока на коньках) и кнопки. Сам рисунок делает слой игры (dive-next.js + dive7-next.js). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var W = 320, WH = 800, GOAL_Y = 84, NET_L = 110, NET_R = 210, GW = 44, SEGLEN = 35, HERO = [176, 560];
  var Q = { look: 'v', lang: 'ru', res: 2, you: 0, riv: 0, seg: 0, t: 0, T: 0, cw: 0, cwT: 0, net: 0, faceT: 0, move: true, cam: 'game', free: null, spr: null, sprN: 16, sprFps: 10, sprK: 1, gx: 138, ms: [], fr: 0, bad: 0 };
  var IM = {}, FEET = new Map(), GKC = {};
  var CAMS = { board: { x: 22, y: 430, z: 46, yaw: 38, pitch: 7, fov: 75 }, goal: { x: 160, y: 118, z: 54, yaw: 180, pitch: 8, fov: 75 }, stand: { x: -70, y: 560, z: 150, yaw: 42, pitch: 24, fov: 75 }, proba: { x: 176, y: 560, z: 49.5, yaw: 0, pitch: 9.17, fov: 75 } };
  var KIT = { j: '#e43b44', d: '#9e2835', t: '#ffffff' }, RV = { j: '#3b55b8', d: '#26336e', t: '#ffffff' };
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
    var cv = $('base'), rec = [], T = Q.T, face = Q.faceT > 0;
    rec.push(['gk', gkImg(), Math.round(Q.gx - 9), 42, 62, 61, 1]);
    SK.forEach(function (s, i) { var p = s.path(T), p2 = s.path(T + 0.05), im, n, fw, fh, k, sc = 1, fps = 10;
      if (i === 0 && Q.spr) { im = Q.spr; n = Math.max(1, Q.sprN); fps = Q.sprFps; sc = Q.sprK; } else { im = IM['ice_' + s.who + '_skate_' + dirOf(p2[0] - p[0], p2[1] - p[1], s.who)]; n = 16; }
      var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; fw = Math.max(1, Math.floor(iw / n)); fh = Math.min(ih, feet(im)); k = Math.floor(T * fps) % n;
      rec.push(['sk', im, p[0] - fw * sc / 2, p[1] - fh * sc, fw * sc, fh * sc, 1, k * fw, 0, fw, fh]); });
    /* состояние матча одно на всю работу страницы, как в игре: слой следит за ним от кадра к кадру (счёт вырос: гол) */
    var g = Object.assign(Q.g || (Q.g = {}), { puck: { s: Q.free || face ? 'in' : 'ready', t: 2, x: HERO[0], y: HERO[1] }, you: Q.you, riv: Q.riv, heat: 0, breath: 0, wasFull: false, T: T, shake: 0, clock: 9, empty: false, net: Q.net, gheat: 0, cw: Q.cw, pause: 0, gx: Q.gx, gdir: 1, gfreeze: 0, trail: null,
      t: Math.min(Q.t, SEGLEN), segLen: SEGLEN, seg: Q.seg, noise: 0, jump: 0, core: false, faceoff: face });
    return { cv: cv, g: g, EX: 0, W: W, H: 692, WH: WH, cam: 0, s: HERO, A: null, want: false, ok: true, hard: false, rec: rec, PRon: false, GOAL_Y: GOAL_Y, NET_L: NET_L, NET_R: NET_R, CLOCK: 9, pdy: 0, kit: KIT, blind: false,
      key: 'pes|' + Q.look, ground: ground, crowd: function () {}, net: IM.rink_long, warm: true, yard: false, yardLen: 0, yardY: -28, quiet: true, noCrit: true, dark: null, parts: null, zoneA: 0, GW: GW, gold: false, hudY: 372, ghostT: '', labels: [], mate: null,
      arena: { v: 'zvv', pix: 'zvpix', now: 'zvezda' }[Q.look], rv: RV, noisy: false, hands: true, fx: 1, lefty: false, defs: null, ch: null, calm: null, critT: null, ded: null, early: false, etx: 160, et: -1, egk: null, pks: [], pass: null, oneK: 0, oneT: '', tun: false, tapN: 0, cover: null, gkT: '',
      cnHold: 0, goalT: null, sv: 0, riv: Q.riv, wk: null, bz: 0, dk: null, bench: null, mem: null, les: -1, pro: true, gear: null, ads: null,
      /* добавки живой арены: кто гость и слово «ГОЛ» на языке игры */ away: false, sbGoal: Q.lang === 'en' ? 'GOAL' : 'ГОЛ' };
  }

  function fail(t) { var m = $('msg'); m.textContent = t; m.style.display = 'flex'; }
  function step(dt) {
    Q.T += Q.move ? dt : 0; Q.t += dt; if (Q.t >= SEGLEN + 2) period();
    if (Q.cwT > 0) { Q.cwT -= dt; if (Q.cwT <= 0) Q.cw = 0; } if (Q.net > 0) Q.net = Math.max(0, Q.net - dt); if (Q.faceT > 0) Q.faceT -= dt;
    if (Q.move) Q.gx = 138 + Math.sin(Q.T * 0.7) * 24;
    // листы модели раскодируются доли секунды: пока сцена не собрана, камера не опускается (так слой собирает сцену с моделью, как на прогреве матча)
    var want = { v: 'zvv', pix: 'zvpix', now: 'zvezda' }[Q.look]; if (Q.lookWas !== Q.look) { Q.lookWas = Q.look; Q.waitN = 0; try { DV3.stop(); } catch (e) {} }
    var ready = DV3.bl().model === want || ++Q.waitN > 400; DV3.opt.hold = ready ? 1 : null; DV3.opt.finish = true; DV3.opt.camFree = Q.free ? { x: Q.free.x, y: Q.free.y, z: Q.free.z, yaw: Q.free.yaw * Math.PI / 180, pitch: Q.free.pitch * Math.PI / 180, fov: Q.free.fov } : null;
    var t0 = performance.now(), hc = null, err = '';
    try { hc = DV3.frame(view()); } catch (e) { err = String(e && e.stack || e); }
    var ms = performance.now() - t0; Q.fr++;
    if (err) { Q.err = err; if (++Q.bad > 3) fail('Песочница остановилась из-за ошибки рисования. Обновите страницу. Если повторится, пришлите снимок этого экрана.\n\n' + err.slice(0, 300)); return; }
    if (!hc) { if (!ready && DV3.ok !== false) return; if (DV3.ok === false && (DV3.why || Q.fr > 30)) fail('Этот браузер не дал включить объёмную графику (WebGL). Попробуйте другой браузер или включите аппаратное ускорение в настройках.'); else if (DV3.lost) fail('Браузер отключил графику (так бывает, когда страница долго висит в фоне). Обновите страницу.'); return; }
    Q.ms.push(ms); if (Q.ms.length > 60) Q.ms.shift();
  }
  function avg() { var a = Q.ms; return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : 0; }
  function status() {
    var st = DV3.stat(), lv = DV3.lv(), a = avg(), names = { v: 'В, гладкая', pix: 'Б, пиксельная', now: 'как сейчас в игре' };
    $('ms').textContent = Math.round(Q.fps || 0) + ' к/с  ' + a.toFixed(1) + ' мс';
    var L = ['Кадров в секунду: ' + Math.round(Q.fps || 0) + ' (больше 60 экран не показывает)', 'Подготовка кадра: ' + a.toFixed(2) + ' мс (среднее за 60 кадров)', 'Треугольников в кадре: ' + Math.round(st.tris) + (lv.st.rtris ? ', из них на отражение ' + Math.round(lv.st.rtris) : ''), 'Вид: ' + names[Q.look] + (Q.look !== 'now' && !lv.on ? ' (готовится)' : '')];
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
  function outs() { $('o_yaw').textContent = $('s_yaw').value + '°'; $('o_pitch').textContent = $('s_pitch').value + '°'; $('o_z').textContent = $('s_z').value; $('o_scale').textContent = $('s_scale').value + '%'; if (!$('c_wearauto').checked) $('o_wear').textContent = $('s_wear').value + '%'; }
  function setCam(k) { Q.cam = k; if (k === 'game') { Q.free = null; $('s_yaw').value = 0; $('s_pitch').value = 9; $('s_z').value = 49; } else { var c = CAMS[k]; Q.free = { x: c.x, y: c.y, z: c.z, yaw: c.yaw, pitch: c.pitch, fov: c.fov }; $('s_yaw').value = Math.round(c.yaw > 180 ? c.yaw - 360 : c.yaw); $('s_pitch').value = Math.round(c.pitch); $('s_z').value = Math.round(c.z); } outs(); }
  function slide() { if (!Q.free) Q.free = { x: HERO[0], y: HERO[1], z: 49.5, yaw: 0, pitch: 9.17, fov: 75 }; Q.cam = 'free'; Q.free.yaw = +$('s_yaw').value; Q.free.pitch = +$('s_pitch').value; Q.free.z = +$('s_z').value; outs(); }
  function opts() { var o = DV3.opt.lv; o.refl = $('c_refl').checked; o.shad = $('c_shad').checked; o.halo = $('c_halo').checked; o.bake = $('c_bake').checked; o.crowd = $('c_crowd').checked; o.lite = $('c_lite').checked; o.auto = $('c_auto').checked; o.wear = $('c_wearauto').checked ? null : +$('s_wear').value / 100; Q.move = $('c_move').checked; Q.ms = []; outs(); }
  function sprite(file) { if (!file) return; var rd = new FileReader(); rd.onload = function () { var im = new Image(); im.onload = function () { var n = Math.max(1, +$('n_fr').value || 1), w = im.naturalWidth, h = im.naturalHeight; if (w / n < 1) { n = 1; $('n_fr').value = 1; } Q.spr = im; sprSet(); $('sprinfo').textContent = 'лента ' + w + ' x ' + h + ', кадр ' + Math.floor(w / n) + ' x ' + h; };
      im.onerror = function () { $('sprinfo').textContent = 'файл не открылся: нужен рисунок PNG'; }; im.src = rd.result; }; rd.onerror = function () { $('sprinfo').textContent = 'файл не прочитался'; }; rd.readAsDataURL(file); }
  function sprSet() { Q.sprN = Math.max(1, Math.min(64, Math.round(+$('n_fr').value || 1))); Q.sprFps = Math.max(1, Math.min(30, +$('n_fps').value || 10)); Q.sprK = +$('s_scale').value / 100; outs(); if (Q.spr) $('sprinfo').textContent = 'лента ' + Q.spr.naturalWidth + ' x ' + Q.spr.naturalHeight + ', кадр ' + Math.floor(Q.spr.naturalWidth / Q.sprN) + ' x ' + Q.spr.naturalHeight; }

  function bind() {
    $('b_goal').onclick = goal; $('b_miss').onclick = miss; $('b_face').onclick = function () { Q.faceT = 2.6; }; $('b_wave').onclick = function () { DV3.lvWave(); }; $('b_per').onclick = function () { $('c_wearauto').checked = true; opts(); period(); }; $('b_zero').onclick = function () { Q.you = Q.riv = 0; };
    [].forEach.call(document.querySelectorAll('input[name=look]'), function (r) { r.onchange = function () { if (r.checked) { Q.look = r.value; Q.ms = []; } }; });
    [].forEach.call(document.querySelectorAll('input[name=lang]'), function (r) { r.onchange = function () { if (r.checked) Q.lang = r.value; }; });
    [].forEach.call(document.querySelectorAll('input[name=res]'), function (r) { r.onchange = function () { if (r.checked) { Q.res = +r.value; setRes(); } }; });
    [].forEach.call(document.querySelectorAll('#cams button'), function (b) { b.onclick = function () { setCam(b.getAttribute('data-cam')); }; });
    ['s_yaw', 's_pitch', 's_z'].forEach(function (id) { $(id).oninput = slide; });
    ['c_refl', 'c_shad', 'c_halo', 'c_bake', 'c_crowd', 'c_move', 'c_lite', 'c_auto', 'c_wearauto'].forEach(function (id) { $(id).onchange = opts; });
    $('s_wear').oninput = function () { $('c_wearauto').checked = false; opts(); };
    $('f_spr').onchange = function (e) { sprite(e.target.files && e.target.files[0]); }; $('n_fr').oninput = sprSet; $('n_fps').oninput = sprSet; $('s_scale').oninput = sprSet; $('b_sprdef').onclick = function () { Q.spr = null; $('f_spr').value = ''; $('sprinfo').textContent = ''; };
    $('b_full').onclick = function () { document.body.classList.add('full'); }; $('stage').onclick = function () { document.body.classList.remove('full'); };
    // поворот камеры пальцем или мышью по картинке
    var drag = null, stg = $('stage'); stg.addEventListener('pointerdown', function (e) { drag = [e.clientX, e.clientY, +$('s_yaw').value, +$('s_pitch').value, false]; });
    window.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag[0], dy = e.clientY - drag[1]; if (!drag[4] && Math.abs(dx) + Math.abs(dy) < 8) return; drag[4] = true; var y = drag[2] - dx * 0.35; y = ((y + 180) % 360 + 360) % 360 - 180; $('s_yaw').value = Math.round(y); $('s_pitch').value = Math.max(-30, Math.min(80, Math.round(drag[3] + dy * 0.2))); slide(); });
    window.addEventListener('pointerup', function () { drag = null; }); window.addEventListener('pointercancel', function () { drag = null; });
    stg.style.touchAction = 'none';
  }

  window.__sb = { Q: Q, step: step, goal: goal, miss: miss, period: period, setCam: setCam, status: status, avg: avg };
  DV3.opt.sound = function () { return false; };
  bind(); setRes(); outs(); opts();
  load(function () { try { DVBL.crowd_zvv = DVBL.crowd_zvezda; DVBL.crowd_zvpix = DVBL.crowd_zvezda; } catch (e) {} if (document.fonts && document.fonts.load) document.fonts.load('16px "Press Start 2P"', 'ГОЛ GOAL 0:0'); requestAnimationFrame(loop); });
})();
